package de.fabiseitz.mediahub

import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.util.Log
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient

internal class DebugCommandActions(
    val onLoadUrl: (String) -> Unit,
    val onSetTvMode: (Boolean) -> Unit,
    val onSetDebugOverlay: (Boolean) -> Unit,
    val onNavigatePath: (String) -> Unit,
    val onOpenSettings: () -> Unit,
    val onReloadCurrent: () -> Unit,
    val onEvalJs: (String) -> Unit,
    val onTestNotification: (String, String, Boolean) -> Unit,
    val onDumpState: () -> Unit,
    val onDumpLogs: () -> Unit
)

internal fun Context.updatePlaybackService(title: String, artist: String, playing: Boolean) {
    val svc = Intent(this, PlaybackKeepAliveService::class.java).apply {
        putExtra("title", title)
        putExtra("artist", artist)
        putExtra("playing", playing)
    }
    if (playing) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) startForegroundService(svc) else startService(svc)
    } else {
        stopService(svc)
    }
}

internal fun Context.openExternalAuthUrl(url: String, onLog: (String, String) -> Unit) {
    runCatching {
        val authIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(authIntent)
    }.onFailure { err ->
        onLog(AdbDebugReceiver.TAG, "external_auth_failed err=${err.message}")
    }
}

internal fun buildMediaWebViewClient(
    onOpenUri: (Uri) -> Unit,
    onPageStart: (String?) -> Unit,
    onPageDone: (String?) -> Unit,
    onMainFrameError: (String, String, String) -> Unit,
    onLog: (String, String) -> Unit
): WebViewClient = object : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
        val reqUri = request?.url ?: return false
        if (reqUri.path?.contains("/oidc/authorize") == true) {
            runCatching { onOpenUri(reqUri) }
            return true
        }
        return false
    }

    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
        onPageStart(url)
    }

    override fun onPageFinished(view: WebView?, url: String?) {
        onPageDone(url)
        runCatching { CookieManager.getInstance().flush() }
    }

    override fun onReceivedError(
        view: WebView?,
        request: WebResourceRequest?,
        error: WebResourceError?
    ) {
        if (request?.isForMainFrame == true) {
            val code = error?.errorCode ?: -1
            val desc = error?.description?.toString() ?: "Network error"
            onLog(AdbDebugReceiver.TAG, "page_error code=$code desc=$desc url=${request.url}")
            onMainFrameError(friendlyWebErrorMessage(code), "${request.url}", "Error $code: $desc")
        }
    }

    override fun onReceivedHttpError(
        view: WebView?,
        request: WebResourceRequest?,
        errorResponse: WebResourceResponse?
    ) {
        if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 200) >= 500) {
            val st = errorResponse?.statusCode ?: 500
            onLog(AdbDebugReceiver.TAG, "http_error status=$st url=${request.url}")
            onMainFrameError(
                "The Media Hub server returned HTTP $st. Check that the add-on is running and reachable.",
                "${request.url}",
                "HTTP $st: ${errorResponse?.reasonPhrase ?: "Server Error"}"
            )
        }
    }
}

internal fun buildMediaWebChromeClient(onLog: (String, String) -> Unit): WebChromeClient =
    object : WebChromeClient() {
        override fun onConsoleMessage(msg: ConsoleMessage?): Boolean {
            if (msg != null) {
                onLog(
                    "ReveraWebConsole",
                    "${msg.messageLevel()} ${msg.sourceId()}:${msg.lineNumber()} ${msg.message()}"
                )
            }
            return true
        }
    }

internal fun dispatchDebugCommand(
    intent: Intent,
    prefs: SharedPreferences,
    webView: WebView,
    defaultTv: Boolean,
    actions: DebugCommandActions
) {
    when (intent.getStringExtra("cmd")) {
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
        "navigate" -> {
            val path = intent.getStringExtra("path") ?: "/"
            val clean = if (path.startsWith("/")) path else "/$path"
            actions.onNavigatePath(clean)
        }
        "open_settings" -> actions.onOpenSettings()
        "clear_cache" -> {
            webView.clearCache(true)
            WebStorage.getInstance().deleteAllData()
            CookieManager.getInstance().removeAllCookies(null)
            actions.onReloadCurrent()
        }
        "eval_js" -> {
            val js = intent.getStringExtra("js") ?: return
            actions.onEvalJs(js)
        }
        "test_notification" -> {
            val title = intent.getStringExtra("title") ?: "Revera Test Track"
            val artist = intent.getStringExtra("artist") ?: "Media Hub"
            val playing = intent.getBooleanExtra("playing", true)
            actions.onTestNotification(title, artist, playing)
        }
        "dump_state" -> actions.onDumpState()
        "dump_logs" -> actions.onDumpLogs()
    }
}

internal fun showErrorState(
    webView: WebView,
    overlay: ErrorOverlayViews,
    message: String,
    url: String,
    technical: String
) {
    webView.visibility = View.GONE
    overlay.descView.text = message
    overlay.urlView.text = url
    overlay.detailsView.text = technical
    overlay.root.visibility = View.VISIBLE
}

internal fun logEvalResult(result: String?) {
    Log.i(AdbDebugReceiver.TAG, "eval_js => $result")
}
