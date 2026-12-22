package de.faserf.androidcore.updater

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import java.util.concurrent.TimeUnit

/**
 * Periodic WorkManager job for autonomous daily GitHub Release APK update checks.
 */
class UpdateWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        val prefsName = inputData.getString(KEY_PREFS_NAME) ?: return Result.failure()
        val defaultRepo = inputData.getString(KEY_DEFAULT_REPO) ?: return Result.failure()
        val assetName = inputData.getString(KEY_ASSET_NAME) ?: return Result.failure()
        val currentVersion = inputData.getString(KEY_CURRENT_VERSION) ?: "1.0.0"
        val logTag = inputData.getString(KEY_LOG_TAG) ?: "FaserfUpdater"

        val updater = AppUpdater(
            context = applicationContext,
            prefsName = prefsName,
            defaultRepo = defaultRepo,
            assetName = assetName,
            currentVersion = currentVersion,
            logTag = logTag
        )
        val res = updater.checkForUpdates(force = true, autoInstall = updater.isAutoUpdateEnabled())
        return if (res.ok) Result.success() else Result.retry()
    }

    companion object {
        private const val UNIQUE_WORK_NAME = "faserf_daily_apk_update"
        private const val KEY_PREFS_NAME = "prefs_name"
        private const val KEY_DEFAULT_REPO = "default_repo"
        private const val KEY_ASSET_NAME = "asset_name"
        private const val KEY_CURRENT_VERSION = "current_version"
        private const val KEY_LOG_TAG = "log_tag"

        fun schedule(
            context: Context,
            prefsName: String,
            defaultRepo: String,
            assetName: String,
            currentVersion: String,
            intervalHours: Long = 24L,
            enabled: Boolean = true,
            logTag: String = "FaserfUpdater"
        ) {
            val wm = WorkManager.getInstance(context)
            if (!enabled) {
                wm.cancelUniqueWork(UNIQUE_WORK_NAME)
                return
            }
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()
            val req = PeriodicWorkRequestBuilder<UpdateWorker>(intervalHours.coerceIn(1L, 168L), TimeUnit.HOURS)
                .setConstraints(constraints)
                .setInputData(
                    workDataOf(
                        KEY_PREFS_NAME to prefsName,
                        KEY_DEFAULT_REPO to defaultRepo,
                        KEY_ASSET_NAME to assetName,
                        KEY_CURRENT_VERSION to currentVersion,
                        KEY_LOG_TAG to logTag
                    )
                )
                .build()
            wm.enqueueUniquePeriodicWork(UNIQUE_WORK_NAME, ExistingPeriodicWorkPolicy.UPDATE, req)
        }
    }
}
