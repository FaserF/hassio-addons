package de.fabiseitz.mediahub

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * ADB debug & test command receiver for de.fabiseitz.mediahub.
 * Usage:
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd set_server_url --es url https://music.fabiseitz.de
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd set_tv_mode --ez enabled true
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd set_debug_overlay --ez enabled true
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd navigate --es path /tv
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd open_settings
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd clear_cache
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd eval_js --es js "document.title"
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd test_notification --es title "Test" --es artist "Revera" --ez playing true
 *   adb shell am broadcast -a de.fabiseitz.mediahub.DEBUG_CMD --es cmd dump_state
 */
class AdbDebugReceiver(private val onCommand: (Intent) -> Unit) : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action != ACTION_DEBUG_CMD) return
        Log.i(TAG, "Received DEBUG_CMD cmd=${intent.getStringExtra("cmd")}")
        onCommand(intent)
    }

    companion object {
        const val ACTION_DEBUG_CMD = "de.fabiseitz.mediahub.DEBUG_CMD"
        const val TAG = "ReveraAdbDebug"
    }
}
