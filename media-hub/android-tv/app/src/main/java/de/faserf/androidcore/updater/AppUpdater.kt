package de.faserf.androidcore.updater

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.net.HttpURLConnection
import java.net.URL

data class UpdateCheckResult(
    val ok: Boolean,
    val updateAvailable: Boolean,
    val currentVersion: String,
    val latestVersion: String,
    val downloadUrl: String,
    val status: String,
    val error: String = ""
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("ok", ok)
        put("update_available", updateAvailable)
        put("current_version", currentVersion)
        put("latest_version", latestVersion)
        put("download_url", downloadUrl)
        put("status", status)
        if (error.isNotBlank()) put("error", error)
    }
}

/**
 * Reusable dual-mode GitHub Releases APK self-updater for FaserF Android apps.
 * - Android 12+ (API 31+): requests silent self-update via USER_ACTION_NOT_REQUIRED
 *   when the app is self-installed and allowed to install unknown apps.
 * - Android 11 / TV / first-time install: falls back cleanly to a 1-tap system dialog.
 */
class AppUpdater(
    private val context: Context,
    private val prefsName: String,
    private val defaultRepo: String,
    private val assetName: String,
    private val currentVersion: String,
    private val logTag: String = "FaserfUpdater",
    private val resultReceiverClass: Class<*> = UpdateResultReceiver::class.java
) {
    private val prefs get() = context.getSharedPreferences(prefsName, Context.MODE_PRIVATE)

    fun configuredRepo(): String =
        prefs.getString(KEY_UPDATE_REPO, defaultRepo)?.trim()?.takeIf { it.contains("/") } ?: defaultRepo

    fun isAutoUpdateEnabled(): Boolean = prefs.getBoolean(KEY_AUTO_UPDATE_ENABLED, true)

    fun intervalHours(): Long = prefs.getInt(KEY_UPDATE_INTERVAL_HOURS, 24).coerceIn(1, 168).toLong()

    fun getStatusJson(): JSONObject = JSONObject().apply {
        put("current_version", currentVersion)
        put("latest_version", prefs.getString(KEY_LATEST_VERSION, "") ?: "")
        put("download_url", prefs.getString(KEY_LATEST_APK_URL, "") ?: "")
        put("last_check_ms", prefs.getLong(KEY_LAST_CHECK_MS, 0L))
        put("status", prefs.getString(KEY_LAST_STATUS, "idle") ?: "idle")
        put("error", prefs.getString(KEY_LAST_ERROR, "") ?: "")
        put("auto_update_enabled", isAutoUpdateEnabled())
        put("interval_hours", intervalHours())
        put("repo", configuredRepo())
        put("can_request_install", context.packageManager.canRequestPackageInstalls())
    }

    suspend fun checkForUpdates(force: Boolean = false, autoInstall: Boolean = false): UpdateCheckResult =
        withContext(Dispatchers.IO) {
            val now = System.currentTimeMillis()
            val lastCheck = prefs.getLong(KEY_LAST_CHECK_MS, 0L)
            val intervalMs = intervalHours() * 3600_000L
            if (!force && lastCheck > 0L && (now - lastCheck) < intervalMs) {
                val cachedVer = prefs.getString(KEY_LATEST_VERSION, "") ?: ""
                val cachedUrl = prefs.getString(KEY_LATEST_APK_URL, "") ?: ""
                val avail = cachedVer.isNotBlank() && isRemoteNewer(currentVersion, cachedVer) && cachedUrl.isNotBlank()
                return@withContext UpdateCheckResult(
                    ok = true,
                    updateAvailable = avail,
                    currentVersion = currentVersion,
                    latestVersion = cachedVer,
                    downloadUrl = cachedUrl,
                    status = if (avail) "update_available" else "up_to_date"
                )
            }

            val repo = configuredRepo()
            val channel = prefs.getString(KEY_UPDATE_CHANNEL, "stable") ?: "stable"
            val apiUrl = if (channel == "prerelease") {
                "https://api.github.com/repos/$repo/releases?per_page=1"
            } else {
                "https://api.github.com/repos/$repo/releases/latest"
            }

            return@withContext runCatching {
                val conn = (URL(apiUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 10_000
                    readTimeout = 12_000
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("User-Agent", "${context.packageName}/$currentVersion")
                }
                val code = conn.responseCode
                val body = (if (code in 200..299) conn.inputStream else conn.errorStream)
                    ?.bufferedReader()?.use { it.readText() }.orEmpty()
                conn.disconnect()
                if (code !in 200..299) {
                    throw IllegalStateException("GitHub API HTTP $code")
                }

                val release = if (body.trimStart().startsWith("[")) {
                    org.json.JSONArray(body).optJSONObject(0) ?: throw IllegalStateException("No releases found")
                } else {
                    JSONObject(body)
                }

                val tag = release.optString("tag_name", "").trim()
                val assets = release.optJSONArray("assets")
                var apkUrl = ""
                if (assets != null) {
                    for (i in 0 until assets.length()) {
                        val a = assets.optJSONObject(i) ?: continue
                        val name = a.optString("name", "")
                        if (name == assetName || name.endsWith(".apk")) {
                            apkUrl = a.optString("browser_download_url", "")
                            if (name == assetName) break
                        }
                    }
                }

                val avail = tag.isNotBlank() && apkUrl.isNotBlank() && isRemoteNewer(currentVersion, tag)
                val status = if (avail) "update_available" else "up_to_date"
                prefs.edit()
                    .putLong(KEY_LAST_CHECK_MS, now)
                    .putString(KEY_LATEST_VERSION, tag)
                    .putString(KEY_LATEST_APK_URL, apkUrl)
                    .putString(KEY_LAST_STATUS, status)
                    .putString(KEY_LAST_ERROR, "")
                    .apply()

                Log.i(logTag, "UPDATE_CHECK status=$status current=$currentVersion latest=$tag repo=$repo")
                if (avail && autoInstall) {
                    val installOk = downloadAndInstall(apkUrl, tag)
                    return@runCatching UpdateCheckResult(
                        ok = installOk,
                        updateAvailable = true,
                        currentVersion = currentVersion,
                        latestVersion = tag,
                        downloadUrl = apkUrl,
                        status = if (installOk) "installing" else "install_failed",
                        error = prefs.getString(KEY_LAST_ERROR, "") ?: ""
                    )
                }
                UpdateCheckResult(true, avail, currentVersion, tag, apkUrl, status)
            }.getOrElse { err ->
                val msg = err.message ?: "Update check failed"
                prefs.edit()
                    .putLong(KEY_LAST_CHECK_MS, now)
                    .putString(KEY_LAST_STATUS, "error")
                    .putString(KEY_LAST_ERROR, msg)
                    .apply()
                Log.w(logTag, "UPDATE_CHECK_ERROR $msg")
                UpdateCheckResult(false, false, currentVersion, "", "", "error", msg)
            }
        }

    suspend fun installLatestNow(): Boolean = withContext(Dispatchers.IO) {
        val url = prefs.getString(KEY_LATEST_APK_URL, "") ?: ""
        val ver = prefs.getString(KEY_LATEST_VERSION, "") ?: ""
        if (url.isBlank()) {
            val res = checkForUpdates(force = true, autoInstall = false)
            if (!res.updateAvailable || res.downloadUrl.isBlank()) return@withContext false
            return@withContext downloadAndInstall(res.downloadUrl, res.latestVersion)
        }
        downloadAndInstall(url, ver)
    }

    private fun downloadAndInstall(apkUrl: String, versionTag: String): Boolean = runCatching {
        prefs.edit().putString(KEY_LAST_STATUS, "downloading").putString(KEY_LAST_ERROR, "").apply()
        val outDir = File(context.cacheDir, "updates").apply { mkdirs() }
        val apkFile = File(outDir, "update.apk")

        val conn = (URL(apkUrl).openConnection() as HttpURLConnection).apply {
            instanceFollowRedirects = true
            connectTimeout = 15_000
            readTimeout = 60_000
            setRequestProperty("User-Agent", "${context.packageName}/$currentVersion")
        }
        if (conn.responseCode !in 200..299) {
            throw IllegalStateException("APK download HTTP ${conn.responseCode}")
        }
        conn.inputStream.use { input ->
            apkFile.outputStream().use { output -> input.copyTo(output) }
        }
        conn.disconnect()
        if (!apkFile.exists() || apkFile.length() < 100_000L) {
            throw IllegalStateException("Downloaded APK is invalid (${apkFile.length()} bytes)")
        }

        prefs.edit().putString(KEY_LAST_STATUS, "installing").apply()
        commitPackageInstallerSession(apkFile, versionTag)
        true
    }.getOrElse { err ->
        val msg = err.message ?: "APK install failed"
        prefs.edit().putString(KEY_LAST_STATUS, "error").putString(KEY_LAST_ERROR, msg).apply()
        Log.w(logTag, "UPDATE_INSTALL_ERROR $msg")
        false
    }

    private fun commitPackageInstallerSession(apkFile: File, versionTag: String) {
        val installer = context.packageManager.packageInstaller
        val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
            setAppPackageName(context.packageName)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
            }
        }
        val sessionId = installer.createSession(params)
        val session = installer.openSession(sessionId)
        try {
            FileInputStream(apkFile).use { input ->
                session.openWrite("update.apk", 0, apkFile.length()).use { out ->
                    input.copyTo(out)
                    session.fsync(out)
                }
            }
            val callbackIntent = Intent(context, resultReceiverClass).apply {
                action = ACTION_INSTALL_RESULT
                putExtra(EXTRA_PREFS_NAME, prefsName)
                putExtra(EXTRA_LOG_TAG, logTag)
                putExtra(EXTRA_TARGET_VERSION, versionTag)
            }
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            val pi = PendingIntent.getBroadcast(context, sessionId, callbackIntent, flags)
            session.commit(pi.intentSender)
            Log.i(logTag, "UPDATE_COMMITTED session=$sessionId version=$versionTag")
        } finally {
            session.close()
        }
    }

    companion object {
        const val ACTION_INSTALL_RESULT = "de.faserf.androidcore.INSTALL_RESULT"
        const val EXTRA_PREFS_NAME = "prefs_name"
        const val EXTRA_LOG_TAG = "log_tag"
        const val EXTRA_TARGET_VERSION = "target_version"

        const val KEY_AUTO_UPDATE_ENABLED = "auto_update_enabled"
        const val KEY_UPDATE_INTERVAL_HOURS = "update_interval_hours"
        const val KEY_UPDATE_REPO = "update_repo"
        const val KEY_UPDATE_CHANNEL = "update_channel"
        const val KEY_LAST_CHECK_MS = "last_update_check_ms"
        const val KEY_LATEST_VERSION = "latest_remote_version"
        const val KEY_LATEST_APK_URL = "latest_apk_url"
        const val KEY_LAST_STATUS = "last_update_status"
        const val KEY_LAST_ERROR = "last_update_error"

        fun isRemoteNewer(current: String, remote: String): Boolean {
            val cur = parseSemver(current)
            val rem = parseSemver(remote)
            for (i in 0 until 3) {
                if (rem[i] != cur[i]) return rem[i] > cur[i]
            }
            return false
        }

        private fun parseSemver(raw: String): IntArray {
            val clean = raw.trim().removePrefix("v").removePrefix("V").substringBefore("-")
            val parts = clean.split(".")
            return IntArray(3) { idx -> parts.getOrNull(idx)?.toIntOrNull() ?: 0 }
        }
    }
}
