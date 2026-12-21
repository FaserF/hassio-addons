package de.fabiseitz.mediahub

import android.Manifest
import android.annotation.SuppressLint
import android.app.Dialog
import android.app.UiModeManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.text.InputType
import android.util.Log
import android.util.TypedValue
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.webkit.ConsoleMessage
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : AppCompatActivity() {
    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorDescView: TextView
    private lateinit var errorUrlView: TextView
    private lateinit var errorDetailsView: TextView
    private lateinit var debugHudView: TextView
    private lateinit var debugReceiver: AdbDebugReceiver
    private lateinit var mediaCmdReceiver: BroadcastReceiver
    private var isTv = false
    private var tvOverride: Boolean? = null
    private var debugOverlayEnabled = false
    private var currentBaseUrl = BuildConfig.DEFAULT_BASE_URL
    private var pageLoadStartMs = 0L
    private val logRing = ArrayDeque<String>()

    private fun recordLog(tag: String, message: String) {
        Log.i(tag, message)
        if (logRing.size >= 60) logRing.removeFirst()
        logRing.addLast("[$tag] $message")
    }

    inner class ReveraNativeBridge {
        @JavascriptInterface
        fun updatePlayback(title: String, artist: String, playing: Boolean) {
            val svc = Intent(this@MainActivity, PlaybackKeepAliveService::class.java).apply {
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

        @JavascriptInterface
        fun openServerSettings() {
            runOnUiThread { promptServerUrl(initial = false) }
        }

        @JavascriptInterface
        fun openExternalAuth(url: String) {
            runOnUiThread {
                runCatching {
                    val authIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(authIntent)
                }.onFailure { err ->
                    recordLog(AdbDebugReceiver.TAG, "external_auth_failed err=${err.message}")
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1001)
        }

        val uiModeManager = getSystemService(UI_MODE_SERVICE) as UiModeManager
        isTv = uiModeManager.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION

        rootContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#07070B"))
        }
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#07070B"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            addJavascriptInterface(ReveraNativeBridge(), "ReveraNative")
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val reqUri = request?.url ?: return false
                    if (reqUri.path?.contains("/oidc/authorize") == true) {
                        runCatching {
                            startActivity(Intent(Intent.ACTION_VIEW, reqUri))
                        }
                        return true
                    }
                    return false
                }

                override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                    pageLoadStartMs = System.currentTimeMillis()
                    recordLog(AdbDebugReceiver.TAG, "page_start url=$url")
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    val elapsed = if (pageLoadStartMs > 0L) System.currentTimeMillis() - pageLoadStartMs else 0L
                    recordLog(AdbDebugReceiver.TAG, "page_done url=$url elapsed_ms=$elapsed")
                    if (errorOverlay.visibility != View.VISIBLE) {
                        webView.visibility = View.VISIBLE
                    }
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
                        recordLog(AdbDebugReceiver.TAG, "page_error code=$code desc=$desc url=${request.url}")
                        showNativeError(friendlyErrorMessage(code), "${request.url}", "Error $code: $desc")
                    }
                }

                override fun onReceivedHttpError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    errorResponse: WebResourceResponse?
                ) {
                    if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 200) >= 500) {
                        val st = errorResponse?.statusCode ?: 500
                        recordLog(AdbDebugReceiver.TAG, "http_error status=$st url=${request.url}")
                        showNativeError(
                            "The Media Hub server returned HTTP $st. Check that the add-on is running and reachable.",
                            "${request.url}",
                            "HTTP $st: ${errorResponse?.reasonPhrase ?: "Server Error"}"
                        )
                    }
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(msg: ConsoleMessage?): Boolean {
                    if (msg != null) {
                        recordLog(
                            "ReveraWebConsole",
                            "${msg.messageLevel()} ${msg.sourceId()}:${msg.lineNumber()} ${msg.message()}"
                        )
                    }
                    return true
                }
            }
        }

        errorOverlay = buildErrorOverlay()
        debugHudView = TextView(this).apply {
            setTextColor(Color.parseColor("#1ED760"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 10f)
            setPadding(dp(10), dp(6), dp(10), dp(6))
            visibility = View.GONE
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#CC0A0A10"))
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), Color.parseColor("#441ED760"))
            }
        }
        rootContainer.addView(webView, FrameLayout.LayoutParams(-1, -1))
        rootContainer.addView(errorOverlay, FrameLayout.LayoutParams(-1, -1))
        rootContainer.addView(
            debugHudView,
            FrameLayout.LayoutParams(-2, -2).apply {
                gravity = Gravity.TOP or Gravity.END
                topMargin = dp(12)
                marginEnd = dp(12)
            }
        )
        setContentView(rootContainer)
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    if (webView.canGoBack() && errorOverlay.visibility != View.VISIBLE) {
                        webView.goBack()
                    } else {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        )

        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        if (prefs.contains("tv_mode_override")) {
            tvOverride = prefs.getBoolean("tv_mode_override", isTv)
        }
        debugOverlayEnabled = prefs.getBoolean("debug_overlay", false)
        updateDebugHud()

        debugReceiver = AdbDebugReceiver { cmdIntent -> runOnUiThread { handleDebugCommand(cmdIntent) } }
        val filter = IntentFilter(AdbDebugReceiver.ACTION_DEBUG_CMD)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(debugReceiver, filter, RECEIVER_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(debugReceiver, filter)
        }

        mediaCmdReceiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, cmdIntent: Intent?) {
                val cmd = cmdIntent?.getStringExtra(PlaybackKeepAliveService.EXTRA_CMD) ?: return
                val safeCmd = cmd.replace("'", "")
                runOnUiThread {
                    webView.evaluateJavascript(
                        "window.__reveraMediaCommand && window.__reveraMediaCommand('$safeCmd')",
                        null
                    )
                }
            }
        }
        val mediaFilter = IntentFilter(PlaybackKeepAliveService.ACTION_MEDIA_CMD)
        ContextCompat.registerReceiver(this, mediaCmdReceiver, mediaFilter, ContextCompat.RECEIVER_NOT_EXPORTED)

        handleIntentExtras(intent)
        val savedUrl = prefs.getString("server_url", null)
        if (handleNativeAuthCallback(intent, savedUrl)) {
            return
        }
        if (savedUrl.isNullOrBlank()) {
            promptServerUrl(initial = true)
        } else {
            loadServerUrl(savedUrl)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntentExtras(intent)
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        handleNativeAuthCallback(intent, prefs.getString("server_url", null))
    }

    private fun handleNativeAuthCallback(intent: Intent?, savedUrl: String?): Boolean {
        val data = intent?.data ?: return false
        if (data.scheme != "revera" || data.host != "auth-callback") return false
        val code = data.getQueryParameter("code")?.takeIf { it.isNotBlank() } ?: return false
        val base = (savedUrl?.takeIf { it.isNotBlank() } ?: currentBaseUrl).trimEnd('/')
        currentBaseUrl = base
        val claimUrl = "$base/api/v1/auth/native-claim?code=${Uri.encode(code)}"
        recordLog(AdbDebugReceiver.TAG, "native_auth_claim base=$base")
        errorOverlay.visibility = View.GONE
        webView.visibility = View.VISIBLE
        webView.loadUrl(claimUrl)
        return true
    }

    override fun onDestroy() {
        runCatching { unregisterReceiver(debugReceiver) }
        runCatching { unregisterReceiver(mediaCmdReceiver) }
        super.onDestroy()
    }

    private fun effectiveIsTv(): Boolean = tvOverride ?: isTv

    private fun updateDebugHud() {
        if (!::debugHudView.isInitialized) return
        if (!debugOverlayEnabled) {
            debugHudView.visibility = View.GONE
            return
        }
        debugHudView.text = "v${BuildConfig.VERSION_NAME} | tv=${effectiveIsTv()} | $currentBaseUrl"
        debugHudView.visibility = View.VISIBLE
    }

    private fun handleIntentExtras(intent: Intent?) {
        if (intent == null) return
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        intent.getStringExtra("server_url")?.trim()?.trimEnd('/')?.takeIf { it.isNotEmpty() }?.let { url ->
            prefs.edit().putString("server_url", url).apply()
            loadServerUrl(url)
        }
        if (intent.hasExtra("tv_mode")) {
            val tv = intent.getBooleanExtra("tv_mode", isTv)
            tvOverride = tv
            prefs.edit().putBoolean("tv_mode_override", tv).apply()
            updateDebugHud()
        }
        if (intent.hasExtra("debug_overlay")) {
            debugOverlayEnabled = intent.getBooleanExtra("debug_overlay", false)
            prefs.edit().putBoolean("debug_overlay", debugOverlayEnabled).apply()
            updateDebugHud()
        }
        if (intent.hasExtra("cmd")) {
            handleDebugCommand(intent)
        }
    }

    private fun handleDebugCommand(intent: Intent) {
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        when (intent.getStringExtra("cmd")) {
            "set_server_url" -> {
                val url = intent.getStringExtra("url")?.trim()?.trimEnd('/') ?: return
                if (url.isNotEmpty()) {
                    prefs.edit().putString("server_url", url).apply()
                    loadServerUrl(url)
                }
            }
            "set_tv_mode" -> {
                val enabled = intent.getBooleanExtra("enabled", isTv)
                tvOverride = enabled
                prefs.edit().putBoolean("tv_mode_override", enabled).apply()
                loadServerUrl(currentBaseUrl)
            }
            "set_debug_overlay" -> {
                debugOverlayEnabled = intent.getBooleanExtra("enabled", true)
                prefs.edit().putBoolean("debug_overlay", debugOverlayEnabled).apply()
                updateDebugHud()
            }
            "navigate" -> {
                val path = intent.getStringExtra("path") ?: "/"
                val clean = if (path.startsWith("/")) path else "/$path"
                errorOverlay.visibility = View.GONE
                webView.visibility = View.VISIBLE
                webView.loadUrl("${currentBaseUrl.trimEnd('/')}$clean")
            }
            "open_settings" -> promptServerUrl(initial = false)
            "clear_cache" -> {
                webView.clearCache(true)
                WebStorage.getInstance().deleteAllData()
                CookieManager.getInstance().removeAllCookies(null)
                loadServerUrl(currentBaseUrl)
            }
            "eval_js" -> {
                val js = intent.getStringExtra("js") ?: return
                webView.evaluateJavascript(js) { res ->
                    Log.i(AdbDebugReceiver.TAG, "eval_js => $res")
                }
            }
            "test_notification" -> {
                val title = intent.getStringExtra("title") ?: "Revera Test Track"
                val artist = intent.getStringExtra("artist") ?: "Media Hub"
                val playing = intent.getBooleanExtra("playing", true)
                ReveraNativeBridge().updatePlayback(title, artist, playing)
            }
            "dump_state" -> {
                val json = """{"version":"${BuildConfig.VERSION_NAME}","server_url":"$currentBaseUrl","is_tv":${effectiveIsTv()},"debug_overlay":$debugOverlayEnabled,"current_url":"${webView.url ?: ""}","error_visible":${errorOverlay.visibility == View.VISIBLE},"logs_buffered":${logRing.size}}"""
                Log.i(AdbDebugReceiver.TAG, "STATE_JSON=$json")
            }
            "dump_logs" -> {
                Log.i(AdbDebugReceiver.TAG, "LOGS_COUNT=${logRing.size}")
                logRing.forEach { entry -> Log.i(AdbDebugReceiver.TAG, "LOG_ENTRY=$entry") }
            }
        }
    }

    private fun friendlyErrorMessage(code: Int): String = when (code) {
        WebViewClient.ERROR_HOST_LOOKUP ->
            "Could not resolve the server hostname. Verify your DNS, Tailscale, or Cloudflare Tunnel URL."
        WebViewClient.ERROR_CONNECT, WebViewClient.ERROR_TIMEOUT ->
            "Connection timed out or refused. Ensure your Revera Media Hub add-on is started."
        WebViewClient.ERROR_FAILED_SSL_HANDSHAKE ->
            "SSL/TLS certificate verification failed for this URL."
        else ->
            "Unable to reach Revera Media Hub. Check your Wi-Fi/mobile connection or use Offline Mode."
    }

    private fun buildErrorOverlay(): LinearLayout {
        val overlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            visibility = View.GONE
            setBackgroundColor(Color.parseColor("#07070B"))
            setPadding(dp(24), dp(24), dp(24), dp(24))
        }

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(28), dp(28), dp(28), dp(28))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#14141E"))
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), Color.parseColor("#2AFFFFFF"))
            }
        }

        val icon = ImageView(this).apply {
            setImageResource(R.mipmap.ic_launcher)
            layoutParams = LinearLayout.LayoutParams(dp(64), dp(64)).apply { bottomMargin = dp(16) }
        }
        val title = TextView(this).apply {
            text = "Unable to connect to Revera Media Hub"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(8))
        }
        errorDescView = TextView(this).apply {
            setTextColor(Color.parseColor("#9EA0AD"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, dp(12))
        }
        errorUrlView = TextView(this).apply {
            setTextColor(Color.parseColor("#1ED760"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setPadding(dp(12), dp(6), dp(12), dp(6))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1A1ED760"))
                cornerRadius = dp(999).toFloat()
            }
        }
        errorDetailsView = TextView(this).apply {
            setTextColor(Color.parseColor("#6B7280"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
            gravity = Gravity.CENTER
            visibility = View.GONE
            setPadding(0, dp(10), 0, 0)
        }

        val retryBtn = makePillButton("Retry Connection", "#1ED760", "#041108") {
            loadServerUrl(currentBaseUrl)
        }
        val changeBtn = makePillButton("Change Server URL", "#1FFFFFFF", "#FFFFFF") {
            promptServerUrl(initial = false)
        }
        val detailsBtn = makePillButton("Technical Details", "#00000000", "#9EA0AD") {
            errorDetailsView.visibility = if (errorDetailsView.visibility == View.VISIBLE) View.GONE else View.VISIBLE
        }

        card.addView(icon)
        card.addView(title)
        card.addView(errorDescView)
        card.addView(errorUrlView)
        card.addView(retryBtn)
        card.addView(changeBtn)
        card.addView(detailsBtn)
        card.addView(errorDetailsView)

        overlay.addView(card, LinearLayout.LayoutParams(dp(400).coerceAtMost(resources.displayMetrics.widthPixels - dp(32)), -2))
        return overlay
    }

    private fun makePillButton(label: String, bgHex: String, fgHex: String, onClick: () -> Unit): Button =
        Button(this).apply {
            text = label
            isAllCaps = false
            setTextColor(Color.parseColor(fgHex))
            setPadding(dp(20), dp(12), dp(20), dp(12))
            background = GradientDrawable().apply {
                setColor(Color.parseColor(bgHex))
                cornerRadius = dp(14).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(10) }
            setOnClickListener { onClick() }
        }

    private fun showNativeError(message: String, url: String, technical: String) {
        runOnUiThread {
            webView.visibility = View.GONE
            errorDescView.text = message
            errorUrlView.text = url
            errorDetailsView.text = technical
            errorOverlay.visibility = View.VISIBLE
        }
    }

    private fun loadServerUrl(baseUrl: String) {
        val clean = baseUrl.trim().trimEnd('/')
        currentBaseUrl = clean
        errorOverlay.visibility = View.GONE
        webView.visibility = View.VISIBLE
        val target = if (effectiveIsTv()) "$clean/tv" else "$clean/"
        updateDebugHud()
        webView.loadUrl(target)
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()

    private fun promptServerUrl(initial: Boolean) {
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        val current = prefs.getString("server_url", BuildConfig.DEFAULT_BASE_URL) ?: BuildConfig.DEFAULT_BASE_URL

        val dialog = Dialog(this)
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)
        dialog.setCancelable(!initial)
        dialog.window?.setBackgroundDrawableResource(android.R.color.transparent)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(24), dp(24), dp(24))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#14141E"))
                cornerRadius = dp(24).toFloat()
                setStroke(dp(1), Color.parseColor("#2AFFFFFF"))
            }
        }
        val titleView = TextView(this).apply {
            text = "Revera Media Hub"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
            setPadding(0, 0, 0, dp(6))
        }
        val subtitleView = TextView(this).apply {
            text = "Connect to your Media Hub server (LAN IP or public HTTPS URL)"
            setTextColor(Color.parseColor("#9EA0AD"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setPadding(0, 0, 0, dp(16))
        }
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setText(current)
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#6B7280"))
            hint = "https://music.example.com"
            setPadding(dp(16), dp(14), dp(16), dp(14))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#0B0B11"))
                cornerRadius = dp(14).toFloat()
                setStroke(dp(1), Color.parseColor("#33FFFFFF"))
            }
        }
        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
            setPadding(0, dp(18), 0, 0)
        }
        if (!initial) {
            val cancelBtn = Button(this).apply {
                text = "Cancel"
                isAllCaps = false
                setTextColor(Color.parseColor("#D1D5DB"))
                setPadding(dp(16), dp(10), dp(16), dp(10))
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#1FFFFFFF"))
                    cornerRadius = dp(12).toFloat()
                }
                setOnClickListener { dialog.dismiss() }
            }
            btnRow.addView(cancelBtn)
        }
        val connectBtn = Button(this).apply {
            text = "Connect"
            isAllCaps = false
            setTextColor(Color.parseColor("#041108"))
            setPadding(dp(22), dp(10), dp(22), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1ED760"))
                cornerRadius = dp(12).toFloat()
            }
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
                marginStart = dp(10)
            }
            setOnClickListener {
                val chosen = input.text.toString().trim().trimEnd('/')
                if (chosen.isNotBlank()) {
                    prefs.edit().putString("server_url", chosen).apply()
                    dialog.dismiss()
                    loadServerUrl(chosen)
                }
            }
        }
        btnRow.addView(connectBtn)
        card.addView(titleView)
        card.addView(subtitleView)
        card.addView(input)
        card.addView(btnRow)
        dialog.setContentView(card)
        dialog.window?.setLayout(dp(360), ViewGroup.LayoutParams.WRAP_CONTENT)
        dialog.show()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_MENU) {
            promptServerUrl(initial = false)
            return true
        }
        return super.onKeyDown(keyCode, event)
    }
}
