package de.faserf.androidcore.adb

import android.content.Intent
import android.content.SharedPreferences
import android.util.Log
import de.faserf.androidcore.updater.AppUpdater
import org.json.JSONObject

class AdbRouterActions(
    val onLoadUrl: (String) -> Unit,
    val onSetTvMode: (Boolean) -> Unit,
    val onSetDebugOverlay: (Boolean) -> Unit,
    val onNavigatePath: (String) -> Unit,
    val onOpenSettings: () -> Unit,
    val onReloadCurrent: () -> Unit,
    val onClearCache: () -> Unit,
    val onEvalJs: (String) -> Unit,
    val onTestNotification: (String, String, Boolean) -> Unit,
    val onMediaCommand: (String) -> Unit,
    val onScheduleUpdates: (Boolean, Long) -> Unit,
    val onCheckUpdate: (Boolean, Boolean) -> Unit,
    val onInstallUpdate: () -> Unit,
    val onDumpState: () -> Unit,
    val onDumpLogs: () -> Unit
)

/**
 * Reusable ADB DEBUG_CMD command dispatcher for FaserF Android apps.
 * Supports full local preference management, updater control, WebView/PWA bridge,
 * media controls, and structured JSON state/prefs dumps.
 */
object AdbCommandRouter {
    fun dispatch(
        intent: Intent,
        prefs: SharedPreferences,
        defaultTv: Boolean,
        logTag: String,
        updaterStatusProvider: () -> JSONObject,
        actions: AdbRouterActions
    ) {
        when (val cmd = intent.getStringExtra("cmd") ?: return) {
            "set_server_url" -> {
                val url = intent.getStringExtra("url")?.trim()?.trimEnd('/') ?: return
                if (url.isNotEmpty()) {
                    prefs.edit().putString("server_url", url).apply()
                    actions.onLoadUrl(url)
                }
            }
            "set_tv_mode" -> {
                val enabled = intent.getBooleanExtra("enabled", defaultTv)
                prefs.edit().putBoolean("tv_mode_override", enabled).apply()
                actions.onSetTvMode(enabled)
            }
            "set_debug_overlay" -> {
                val enabled = intent.getBooleanExtra("enabled", true)
                prefs.edit().putBoolean("debug_overlay", enabled).apply()
                actions.onSetDebugOverlay(enabled)
            }
            "set_pref" -> applyGenericPref(intent, prefs, logTag)
            "reset_prefs" -> {
                prefs.edit().clear().apply()
                Log.i(logTag, "PREFS_RESET=true")
                actions.onReloadCurrent()
            }
            "set_auto_update" -> {
                val edit = prefs.edit()
                if (intent.hasExtra("enabled")) {
                    edit.putBoolean(AppUpdater.KEY_AUTO_UPDATE_ENABLED, intent.getBooleanExtra("enabled", true))
                }
                if (intent.hasExtra("interval_hours")) {
                    edit.putInt(AppUpdater.KEY_UPDATE_INTERVAL_HOURS, intent.getIntExtra("interval_hours", 24).coerceIn(1, 168))
                }
                intent.getStringExtra("repo")?.trim()?.takeIf { it.contains("/") }?.let {
                    edit.putString(AppUpdater.KEY_UPDATE_REPO, it)
                }
                intent.getStringExtra("channel")?.trim()?.takeIf { it.isNotEmpty() }?.let {
                    edit.putString(AppUpdater.KEY_UPDATE_CHANNEL, it)
                }
                edit.apply()
                val en = prefs.getBoolean(AppUpdater.KEY_AUTO_UPDATE_ENABLED, true)
                val hrs = prefs.getInt(AppUpdater.KEY_UPDATE_INTERVAL_HOURS, 24).toLong()
                actions.onScheduleUpdates(en, hrs)
                Log.i(logTag, "UPDATE_JSON=${updaterStatusProvider()}")
            }
            "check_update" -> {
                val force = intent.getBooleanExtra("force", true)
                val autoInstall = intent.getBooleanExtra("auto_install", false)
                actions.onCheckUpdate(force, autoInstall)
            }
            "install_update" -> actions.onInstallUpdate()
            "get_update_status" -> Log.i(logTag, "UPDATE_JSON=${updaterStatusProvider()}")
            "navigate" -> {
                val path = intent.getStringExtra("path") ?: "/"
                actions.onNavigatePath(if (path.startsWith("/")) path else "/$path")
            }
            "open_settings" -> actions.onOpenSettings()
            "open_settings_tab" -> {
                val tab = (intent.getStringExtra("tab") ?: "appearance").replace("'", "")
                actions.onEvalJs("window.__reveraOpenSettingsTab && window.__reveraOpenSettingsTab('$tab')")
            }
            "set_server_pref" -> {
                val key = (intent.getStringExtra("key") ?: return).replace("'", "")
                val value = intent.getStringExtra("value") ?: ""
                actions.onEvalJs("window.__reveraSetPref && window.__reveraSetPref('$key', ${JSONObject.quote(value)})")
            }
            "trigger_sso" -> actions.onEvalJs("window.__reveraTriggerSso && window.__reveraTriggerSso()")
            "logout" -> actions.onEvalJs("window.__reveraLogout && window.__reveraLogout()")
            "media_cmd" -> actions.onMediaCommand(intent.getStringExtra("action") ?: "play_pause")
            "clear_cache" -> actions.onClearCache()
            "eval_js" -> intent.getStringExtra("js")?.let(actions.onEvalJs)
            "test_notification" -> actions.onTestNotification(
                intent.getStringExtra("title") ?: "Test Track",
                intent.getStringExtra("artist") ?: "Media Hub",
                intent.getBooleanExtra("playing", true)
            )
            "dump_prefs" -> dumpPrefs(prefs, logTag)
            "dump_state" -> actions.onDumpState()
            "dump_logs" -> actions.onDumpLogs()
            else -> Log.w(logTag, "UNKNOWN_CMD=$cmd")
        }
    }

    private fun applyGenericPref(intent: Intent, prefs: SharedPreferences, logTag: String) {
        val key = intent.getStringExtra("key")?.takeIf { it.isNotBlank() } ?: return
        val type = intent.getStringExtra("type") ?: "string"
        val raw = intent.getStringExtra("value") ?: ""
        val edit = prefs.edit()
        when (type.lowercase()) {
            "bool", "boolean" -> edit.putBoolean(key, raw.equals("true", true) || raw == "1")
            "int", "integer" -> edit.putInt(key, raw.toIntOrNull() ?: 0)
            "long" -> edit.putLong(key, raw.toLongOrNull() ?: 0L)
            else -> edit.putString(key, raw)
        }
        edit.apply()
        Log.i(logTag, "PREF_SET key=$key type=$type value=$raw")
    }

    private fun dumpPrefs(prefs: SharedPreferences, logTag: String) {
        val obj = JSONObject()
        prefs.all.forEach { (k, v) -> obj.put(k, v ?: JSONObject.NULL) }
        Log.i(logTag, "PREFS_JSON=$obj")
    }
}
