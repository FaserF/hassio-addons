package io.github.faserf.revera

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.app.UiModeManager
import android.content.Intent
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.text.InputType
import android.view.KeyEvent
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private var isTv = false

    inner class ReveraNativeBridge {
        @JavascriptInterface
        fun updatePlayback(title: String, artist: String, playing: Boolean) {
            val svc = Intent(this@MainActivity, PlaybackKeepAliveService::class.java).apply {
                putExtra("title", title)
                putExtra("artist", artist)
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
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val uiModeManager = getSystemService(UI_MODE_SERVICE) as UiModeManager
        isTv = uiModeManager.currentModeType == Configuration.UI_MODE_TYPE_TELEVISION

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            addJavascriptInterface(ReveraNativeBridge(), "ReveraNative")
            webViewClient = object : WebViewClient() {
                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    if (request?.isForMainFrame == true) {
                        promptServerUrl(initial = false)
                    }
                }
            }
            webChromeClient = WebChromeClient()
        }
        setContentView(webView)

        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        val savedUrl = prefs.getString("server_url", null)
        if (savedUrl.isNullOrBlank()) {
            promptServerUrl(initial = true)
        } else {
            loadServerUrl(savedUrl)
        }
    }

    private fun loadServerUrl(baseUrl: String) {
        val clean = baseUrl.trim().trimEnd('/')
        val target = if (isTv) "$clean/tv" else "$clean/"
        webView.loadUrl(target)
    }

    private fun promptServerUrl(initial: Boolean) {
        val prefs = getSharedPreferences("revera_prefs", MODE_PRIVATE)
        val current = prefs.getString("server_url", BuildConfig.DEFAULT_BASE_URL) ?: BuildConfig.DEFAULT_BASE_URL
        val input = EditText(this).apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setText(current)
            hint = "https://music.example.com"
        }
        AlertDialog.Builder(this)
            .setTitle("Revera Media Hub Server URL")
            .setMessage("Enter your Media Hub URL (LAN IP or public HTTPS URL):")
            .setView(input)
            .setCancelable(!initial)
            .setPositiveButton("Connect") { _, _ ->
                val chosen = input.text.toString().trim().trimEnd('/')
                if (chosen.isNotBlank()) {
                    prefs.edit().putString("server_url", chosen).apply()
                    loadServerUrl(chosen)
                }
            }
            .apply {
                if (!initial) {
                    setNegativeButton("Cancel", null)
                }
            }
            .show()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_MENU) {
            promptServerUrl(initial = false)
            return true
        }
        if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
            webView.goBack()
            return true
        }
        return super.onKeyDown(keyCode, event)
    }
}
