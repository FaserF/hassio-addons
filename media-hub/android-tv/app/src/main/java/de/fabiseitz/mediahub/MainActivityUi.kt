package de.fabiseitz.mediahub

import android.app.Dialog
import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView

internal class ErrorOverlayViews(
    val root: LinearLayout,
    val descView: TextView,
    val urlView: TextView,
    val detailsView: TextView
)

internal fun Context.dp(value: Int): Int =
    TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()

internal fun friendlyWebErrorMessage(code: Int): String = when (code) {
    WebViewClient.ERROR_HOST_LOOKUP ->
        "Could not resolve the server hostname. Verify your DNS, Tailscale, or Cloudflare Tunnel URL."
    WebViewClient.ERROR_CONNECT, WebViewClient.ERROR_TIMEOUT ->
        "Connection timed out or refused. Ensure your Revera Media Hub add-on is started."
    WebViewClient.ERROR_FAILED_SSL_HANDSHAKE ->
        "SSL/TLS certificate verification failed for this URL."
    else ->
        "Unable to reach Revera Media Hub. Check your Wi-Fi/mobile connection or use Offline Mode."
}

internal fun Context.makePillButton(label: String, bgHex: String, fgHex: String, onClick: () -> Unit): Button =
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

internal fun Context.buildDebugHudView(): TextView =
    TextView(this).apply {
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

internal fun Context.buildErrorOverlay(
    onRetry: () -> Unit,
    onChangeServer: () -> Unit
): ErrorOverlayViews {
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
    val descView = TextView(this).apply {
        setTextColor(Color.parseColor("#9EA0AD"))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
        gravity = Gravity.CENTER
        setPadding(0, 0, 0, dp(12))
    }
    val urlView = TextView(this).apply {
        setTextColor(Color.parseColor("#1ED760"))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
        setPadding(dp(12), dp(6), dp(12), dp(6))
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#1A1ED760"))
            cornerRadius = dp(999).toFloat()
        }
    }
    val detailsView = TextView(this).apply {
        setTextColor(Color.parseColor("#6B7280"))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
        gravity = Gravity.CENTER
        visibility = View.GONE
        setPadding(0, dp(10), 0, 0)
    }

    val retryBtn = makePillButton("Retry Connection", "#1ED760", "#041108", onRetry)
    val changeBtn = makePillButton("Change Server URL", "#1FFFFFFF", "#FFFFFF", onChangeServer)
    val detailsBtn = makePillButton("Technical Details", "#00000000", "#9EA0AD") {
        detailsView.visibility = if (detailsView.visibility == View.VISIBLE) View.GONE else View.VISIBLE
    }

    card.addView(icon)
    card.addView(title)
    card.addView(descView)
    card.addView(urlView)
    card.addView(retryBtn)
    card.addView(changeBtn)
    card.addView(detailsBtn)
    card.addView(detailsView)

    overlay.addView(card, LinearLayout.LayoutParams(dp(400).coerceAtMost(resources.displayMetrics.widthPixels - dp(32)), -2))
    return ErrorOverlayViews(overlay, descView, urlView, detailsView)
}

internal fun showServerUrlDialog(
    context: Context,
    initial: Boolean,
    currentUrl: String,
    onConnect: (String) -> Unit
) {
    val dialog = Dialog(context)
    dialog.requestWindowFeature(Window.FEATURE_NO_TITLE)
    dialog.setCancelable(!initial)
    dialog.window?.setBackgroundDrawableResource(android.R.color.transparent)

    val card = LinearLayout(context).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(context.dp(24), context.dp(24), context.dp(24), context.dp(24))
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#14141E"))
            cornerRadius = context.dp(24).toFloat()
            setStroke(context.dp(1), Color.parseColor("#2AFFFFFF"))
        }
    }
    val titleView = TextView(context).apply {
        text = "Revera Media Hub"
        setTextColor(Color.WHITE)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
        setPadding(0, 0, 0, context.dp(6))
    }
    val subtitleView = TextView(context).apply {
        text = "Connect to your Media Hub server (LAN IP or public HTTPS URL)"
        setTextColor(Color.parseColor("#9EA0AD"))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
        setPadding(0, 0, 0, context.dp(16))
    }
    val input = EditText(context).apply {
        inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
        setText(currentUrl)
        setTextColor(Color.WHITE)
        setHintTextColor(Color.parseColor("#6B7280"))
        hint = "https://music.example.com"
        setPadding(context.dp(16), context.dp(14), context.dp(16), context.dp(14))
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#0B0B11"))
            cornerRadius = context.dp(14).toFloat()
            setStroke(context.dp(1), Color.parseColor("#33FFFFFF"))
        }
    }
    val btnRow = LinearLayout(context).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.END
        setPadding(0, context.dp(18), 0, 0)
    }
    if (!initial) {
        val cancelBtn = Button(context).apply {
            text = "Cancel"
            isAllCaps = false
            setTextColor(Color.parseColor("#D1D5DB"))
            setPadding(context.dp(16), context.dp(10), context.dp(16), context.dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1FFFFFFF"))
                cornerRadius = context.dp(12).toFloat()
            }
            setOnClickListener { dialog.dismiss() }
        }
        btnRow.addView(cancelBtn)
    }
    val connectBtn = Button(context).apply {
        text = "Connect"
        isAllCaps = false
        setTextColor(Color.parseColor("#041108"))
        setPadding(context.dp(22), context.dp(10), context.dp(22), context.dp(10))
        background = GradientDrawable().apply {
            setColor(Color.parseColor("#1ED760"))
            cornerRadius = context.dp(12).toFloat()
        }
        layoutParams = LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply {
            marginStart = context.dp(10)
        }
        setOnClickListener {
            val chosen = input.text.toString().trim().trimEnd('/')
            if (chosen.isNotBlank()) {
                dialog.dismiss()
                onConnect(chosen)
            }
        }
    }
    btnRow.addView(connectBtn)
    card.addView(titleView)
    card.addView(subtitleView)
    card.addView(input)
    card.addView(btnRow)
    dialog.setContentView(card)
    dialog.window?.setLayout(context.dp(360), ViewGroup.LayoutParams.WRAP_CONTENT)
    dialog.show()
}
