package de.fabiseitz.mediahub

import android.Manifest
import android.annotation.SuppressLint
import android.app.UiModeManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebView
import android.widget.FrameLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import de.faserf.androidcore.adb.AdbCommandRouter
import de.faserf.androidcore.adb.AdbRouterActions
import de.faserf.androidcore.updater.AppUpdater
import de.faserf.androidcore.updater.UpdateWorker
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {
    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private lateinit var errorOverlayViews: ErrorOverlayViews
    private lateinit var debugHudView: TextView
    private lateinit var debugReceiver: AdbDebugReceiver
    private lateinit var mediaCmdReceiver: BroadcastReceiver
    private var isTv = false
    private var tvOverride: Boolean? = null
    private var debugOverlayEnabled = false
    private var currentBaseUrl = BuildConfig.DEFAULT_BASE_URL
    private var pageLoadStartMs = 0L
    private val logRing = ArrayDeque<String>()
    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var appUpdater: AppUpdater

    private fun recordLog(tag: String, message: String) {
        Log.i(tag, message)
        if (logRing.size >= 60) logRing.removeFirst()
        logRing.addLast("[$tag] $message")
    }

    inner class ReveraNativeBridge {
        @JavascriptInterface
        fun updatePlayback(title: String, artist: String, playing: Boolean) {
            updatePlaybackService(title, artist, playing)
        }

        @JavascriptInterface
        fun openServerSettings() {
            runOnUiThread { promptServerUrl(initial = false) }
        }

        @JavascriptInterface
        fun openExternalAuth(url: String) {
            runOnUiThread { openExternalAuthUrl(url, ::recordLog) }
        }

        @JavascriptInterface
        fun checkAppUpdate() {
            triggerUpdateCheck(force = true, autoInstall = false)
        }

        @JavascriptInterface
        fun installAppUpdate() {
            activityScope.launch {
                val ok = appUpdater.installLatestNow()
                recordLog(AdbDebugReceiver.TAG, "UPDATE_INSTALL_TRIGGER ok=$ok status=${appUpdater.getStatusJson()}")
            }
        }

        @JavascriptInterface
        fun getAppUpdateStatus(): String = appUpdater.getStatusJson().toString()

        @JavascriptInterface
        fun setAutoUpdate(enabled: Boolean, intervalHours: Int) {
            val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
            val safeHours = intervalHours.coerceIn(1, 168)
            prefs.edit()
                .putBoolean(AppUpdater.KEY_AUTO_UPDATE_ENABLED, enabled)
                .putInt(AppUpdater.KEY_UPDATE_INTERVAL_HOURS, safeHours)
                .apply()
            schedulePeriodicUpdates(enabled, safeHours.toLong())
            recordLog(AdbDebugReceiver.TAG, "UPDATE_CONFIG enabled=$enabled interval_hours=$safeHours")
        }
    }

    private fun schedulePeriodicUpdates(enabled: Boolean, intervalHours: Long) {
        UpdateWorker.schedule(
            context = applicationContext,
            prefsName = "revera_prefs",
            defaultRepo = BuildConfig.UPDATE_REPO,
            assetName = BuildConfig.UPDATE_ASSET_NAME,
            currentVersion = BuildConfig.VERSION_NAME,
            intervalHours = intervalHours,
            enabled = enabled,
            logTag = AdbDebugReceiver.TAG
        )
    }

    private fun triggerUpdateCheck(force: Boolean, autoInstall: Boolean) {
        activityScope.launch {
            val res = appUpdater.checkForUpdates(force = force, autoInstall = autoInstall)
            recordLog(AdbDebugReceiver.TAG, "UPDATE_JSON=${res.toJson()}")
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

        webView = createWebView()
        errorOverlayViews = buildErrorOverlay(
            onRetry = { loadServerUrl(currentBaseUrl) },
            onChangeServer = { promptServerUrl(initial = false) }
        )
        debugHudView = buildDebugHudView()

        rootContainer.addView(webView, FrameLayout.LayoutParams(-1, -1))
        rootContainer.addView(errorOverlayViews.root, FrameLayout.LayoutParams(-1, -1))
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
                    if (webView.canGoBack() && errorOverlayViews.root.visibility != View.VISIBLE) {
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
        appUpdater = AppUpdater(
            context = applicationContext,
            prefsName = "revera_prefs",
            defaultRepo = BuildConfig.UPDATE_REPO,
            assetName = BuildConfig.UPDATE_ASSET_NAME,
            currentVersion = BuildConfig.VERSION_NAME,
            logTag = AdbDebugReceiver.TAG
        )
        schedulePeriodicUpdates(appUpdater.isAutoUpdateEnabled(), appUpdater.intervalHours())
        triggerUpdateCheck(force = false, autoInstall = appUpdater.isAutoUpdateEnabled())
        updateDebugHud()
        registerReceivers()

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

    @SuppressLint("SetJavaScriptEnabled")
    private fun createWebView(): WebView = WebView(this).apply {
        setBackgroundColor(Color.parseColor("#07070B"))
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        addJavascriptInterface(ReveraNativeBridge(), "ReveraNative")
        webViewClient = buildMediaWebViewClient(
            onOpenUri = { reqUri -> startActivity(Intent(Intent.ACTION_VIEW, reqUri)) },
            onPageStart = { url ->
                pageLoadStartMs = System.currentTimeMillis()
                recordLog(AdbDebugReceiver.TAG, "page_start url=$url")
            },
            onPageDone = { url ->
                val elapsed = if (pageLoadStartMs > 0L) System.currentTimeMillis() - pageLoadStartMs else 0L
                recordLog(AdbDebugReceiver.TAG, "page_done url=$url elapsed_ms=$elapsed")
                if (errorOverlayViews.root.visibility != View.VISIBLE) {
                    webView.visibility = View.VISIBLE
                }
            },
            onMainFrameError = { message, url, technical ->
                runOnUiThread { showErrorState(webView, errorOverlayViews, message, url, technical) }
            },
            onLog = ::recordLog
        )
        webChromeClient = buildMediaWebChromeClient(::recordLog)
    }

    private fun registerReceivers() {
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
        errorOverlayViews.root.visibility = View.GONE
        webView.visibility = View.VISIBLE
        webView.loadUrl(claimUrl)
        return true
    }

    override fun onDestroy() {
        activityScope.cancel()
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
        AdbCommandRouter.dispatch(
            intent = intent,
            prefs = prefs,
            defaultTv = isTv,
            logTag = AdbDebugReceiver.TAG,
            updaterStatusProvider = { appUpdater.getStatusJson() },
            actions = AdbRouterActions(
                onLoadUrl = ::loadServerUrl,
                onSetTvMode = { enabled ->
                    tvOverride = enabled
                    loadServerUrl(currentBaseUrl)
                },
                onSetDebugOverlay = { enabled ->
                    debugOverlayEnabled = enabled
                    updateDebugHud()
                },
                onNavigatePath = { clean ->
                    errorOverlayViews.root.visibility = View.GONE
                    webView.visibility = View.VISIBLE
                    webView.loadUrl("${currentBaseUrl.trimEnd('/')}$clean")
                },
                onOpenSettings = { promptServerUrl(initial = false) },
                onReloadCurrent = { loadServerUrl(currentBaseUrl) },
                onClearCache = {
                    webView.clearCache(true)
                    android.webkit.WebStorage.getInstance().deleteAllData()
                    CookieManager.getInstance().removeAllCookies(null)
                    loadServerUrl(currentBaseUrl)
                },
                onEvalJs = { js -> webView.evaluateJavascript(js, ::logEvalResult) },
                onTestNotification = { title, artist, playing ->
                    ReveraNativeBridge().updatePlayback(title, artist, playing)
                },
                onMediaCommand = { action ->
                    val safeCmd = action.replace("'", "")
                    webView.evaluateJavascript(
                        "window.__reveraMediaCommand && window.__reveraMediaCommand('$safeCmd')",
                        null
                    )
                },
                onScheduleUpdates = ::schedulePeriodicUpdates,
                onCheckUpdate = ::triggerUpdateCheck,
                onInstallUpdate = {
                    activityScope.launch {
                        val ok = appUpdater.installLatestNow()
                        recordLog(AdbDebugReceiver.TAG, "UPDATE_INSTALL_TRIGGER ok=$ok status=${appUpdater.getStatusJson()}")
                    }
                },
                onDumpState = {
                    val errVis = errorOverlayViews.root.visibility == View.VISIBLE
                    val json = """{"version":"${BuildConfig.VERSION_NAME}","version_code":${BuildConfig.VERSION_CODE},"server_url":"$currentBaseUrl","is_tv":${effectiveIsTv()},"debug_overlay":$debugOverlayEnabled,"current_url":"${webView.url ?: ""}","error_visible":$errVis,"logs_buffered":${logRing.size},"auto_update":${appUpdater.isAutoUpdateEnabled()}}"""
                    Log.i(AdbDebugReceiver.TAG, "STATE_JSON=$json")
                },
                onDumpLogs = {
                    Log.i(AdbDebugReceiver.TAG, "LOGS_COUNT=${logRing.size}")
                    logRing.forEach { entry -> Log.i(AdbDebugReceiver.TAG, "LOG_ENTRY=$entry") }
                }
            )
        )
    }

    private fun loadServerUrl(baseUrl: String) {
        val clean = baseUrl.trim().trimEnd('/')
        currentBaseUrl = clean
        errorOverlayViews.root.visibility = View.GONE
        webView.visibility = View.VISIBLE
        val target = if (effectiveIsTv()) "$clean/tv" else "$clean/"
        updateDebugHud()
        webView.loadUrl(target)
    }

    private fun promptServerUrl(initial: Boolean) {
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        val current = prefs.getString("server_url", BuildConfig.DEFAULT_BASE_URL) ?: BuildConfig.DEFAULT_BASE_URL
        showServerUrlDialog(this, initial, current) { chosen ->
            prefs.edit().putString("server_url", chosen).apply()
            loadServerUrl(chosen)
        }
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_MENU) {
            promptServerUrl(initial = false)
            return true
        }
        return super.onKeyDown(keyCode, event)
    }
}
