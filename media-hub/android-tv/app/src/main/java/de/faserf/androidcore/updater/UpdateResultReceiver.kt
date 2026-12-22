package de.faserf.androidcore.updater

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.util.Log

/**
 * Handles PackageInstaller commit results:
 * - Launches the 1-tap system confirmation dialog when STATUS_PENDING_USER_ACTION is returned.
 * - Persists success/failure outcome into SharedPreferences for ADB and UI inspection.
 */
class UpdateResultReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != AppUpdater.ACTION_INSTALL_RESULT) return
        val prefsName = intent.getStringExtra(AppUpdater.EXTRA_PREFS_NAME) ?: "app_prefs"
        val logTag = intent.getStringExtra(AppUpdater.EXTRA_LOG_TAG) ?: "FaserfUpdater"
        val targetVersion = intent.getStringExtra(AppUpdater.EXTRA_TARGET_VERSION) ?: ""
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        val message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE).orEmpty()
        val prefs = context.getSharedPreferences(prefsName, Context.MODE_PRIVATE)

        when (status) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                val confirmIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableExtra(Intent.EXTRA_INTENT)
                }
                prefs.edit().putString(AppUpdater.KEY_LAST_STATUS, "awaiting_user_confirm").apply()
                Log.i(logTag, "UPDATE_PENDING_USER_ACTION version=$targetVersion")
                if (confirmIntent != null) {
                    confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    runCatching { context.startActivity(confirmIntent) }
                        .onFailure { err -> Log.w(logTag, "Failed launching install prompt: ${err.message}") }
                }
            }
            PackageInstaller.STATUS_SUCCESS -> {
                prefs.edit()
                    .putString(AppUpdater.KEY_LAST_STATUS, "installed")
                    .putString(AppUpdater.KEY_LAST_ERROR, "")
                    .apply()
                Log.i(logTag, "UPDATE_SUCCESS version=$targetVersion")
            }
            else -> {
                prefs.edit()
                    .putString(AppUpdater.KEY_LAST_STATUS, "error")
                    .putString(AppUpdater.KEY_LAST_ERROR, "status=$status $message".trim())
                    .apply()
                Log.w(logTag, "UPDATE_FAILED status=$status version=$targetVersion msg=$message")
            }
        }
    }
}
