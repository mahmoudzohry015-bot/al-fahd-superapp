package com.orderak.delivery

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.WindowCompat
import androidx.fragment.app.FragmentActivity
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.util.Locale

class MainActivity : FragmentActivity() {

    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private var webViewRef: WebView? = null
    private lateinit var backendEngine: LocalBackendEngine
    private var tts: TextToSpeech? = null
    private var ttsReady = false

    private val permLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {}

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.GetMultipleContents()
    ) { uris ->
        fileUploadCallback?.onReceiveValue(if (uris.isNotEmpty()) uris.toTypedArray() else null)
        fileUploadCallback = null
    }

    private val speechLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val spoken = if (result.resultCode == Activity.RESULT_OK) {
            result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() ?: ""
        } else ""
        val quoted = JSONObject.quote(spoken)
        webViewRef?.post {
            webViewRef?.evaluateJavascript("window.__onNativeVoiceResult && window.__onNativeVoiceResult($quoted)", null)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        WebView.setWebContentsDebuggingEnabled(false)
        WindowCompat.setDecorFitsSystemWindows(window, true)
        window.statusBarColor = android.graphics.Color.WHITE
        window.navigationBarColor = android.graphics.Color.WHITE
        WindowCompat.getInsetsController(window, window.decorView)?.apply {
            isAppearanceLightStatusBars = true
            isAppearanceLightNavigationBars = true
        }

        backendEngine = LocalBackendEngine(applicationContext)
        tts = TextToSpeech(applicationContext) { status ->
            if (status == TextToSpeech.SUCCESS) {
                val res = tts?.setLanguage(Locale("ar", "EG"))
                if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts?.setLanguage(Locale("ar"))
                }
                tts?.setSpeechRate(1.02f)
                ttsReady = true
            }
        }

        val perms = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        )
        if (Build.VERSION.SDK_INT >= 33) perms.add(Manifest.permission.POST_NOTIFICATIONS)
        permLauncher.launch(perms.toTypedArray())

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val wv = webViewRef
                if (wv != null) {
                    wv.evaluateJavascript(
                        "(function(){ if(document.getElementById('storyFullscreen') && !document.getElementById('storyFullscreen').classList.contains('hide')){closeStoryViewer();return true;} if(!document.getElementById('modalWrap').classList.contains('hide')){closeModal();return true;} if(!document.getElementById('storeSheet').classList.contains('hide')){closeSheet('storeSheet');return true;} if(!document.getElementById('askSheet').classList.contains('hide')){closeSheet('askSheet');return true;} if(window.STATE && STATE.ctab!=='home'){goTab('home');return true;} return false; })()"
                    ) { handled ->
                        if (handled != "true") {
                            if (wv.canGoBack()) wv.goBack() else finish()
                        }
                    }
                } else {
                    finish()
                }
            }
        })

        setContent {
            OrderakFullAppScreen()
        }
        triggerCloudSyncAsync(false)
    }

    override fun onResume() {
        super.onResume()
        triggerCloudSyncAsync(false)
    }

    private fun triggerCloudSyncAsync(force: Boolean = false) {
        Thread {
            try {
                val res = backendEngine.syncRemoteCatalog(force)
                if (res.optBoolean("updated", false)) {
                    runOnUiThread {
                        webViewRef?.evaluateJavascript("window.__onRemoteSync && window.__onRemoteSync()", null)
                    }
                }
            } catch (_: Exception) {}
        }.start()
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        super.onDestroy()
    }

    inner class NativeBridge(private val wv: WebView) {
        @JavascriptInterface
        fun biometricUnlock() {
            runOnUiThread {
                NativeHardware.authenticateBiometric(
                    this@MainActivity,
                    onSuccess = {
                        wv.evaluateJavascript("window.__onBioResult && window.__onBioResult(true,'')", null)
                    },
                    onError = { err ->
                        val safeErr = err.replace("'", "")
                        wv.evaluateJavascript("window.__onBioResult && window.__onBioResult(false,'$safeErr')", null)
                    }
                )
            }
        }

        @JavascriptInterface
        fun startVoiceCapture() {
            runOnUiThread {
                try {
                    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-EG")
                        putExtra(RecognizerIntent.EXTRA_PROMPT, "اتكلم بالمصري: عايز كشري من وصاية / إيه العروض؟")
                    }
                    speechLauncher.launch(intent)
                } catch (_: Exception) {
                    wv.evaluateJavascript("window.__onNativeVoiceResult && window.__onNativeVoiceResult('')", null)
                }
            }
        }

        @JavascriptInterface
        fun isOnline(): Boolean {
            return try {
                val cm = applicationContext.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
                val net = cm.activeNetwork ?: return false
                val caps = cm.getNetworkCapabilities(net) ?: return false
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            } catch (_: Exception) {
                true
            }
        }

        @JavascriptInterface
        fun speakArabic(text: String) {
            val clean = text
                .replace(Regex("[\\p{So}\\p{Cs}\\uFE0F]+"), " ")
                .replace(Regex("\\s+"), " ")
                .trim()
            if (clean.isBlank()) return
            runOnUiThread {
                try {
                    if (!ttsReady) {
                        tts?.setLanguage(Locale("ar", "EG"))
                        ttsReady = true
                    }
                    tts?.speak(clean, TextToSpeech.QUEUE_FLUSH, null, "orderak_voice")
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun stopSpeaking() {
            runOnUiThread {
                try { tts?.stop() } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun triggerAsyncSync() {
            triggerCloudSyncAsync(true)
        }

        @JavascriptInterface
        fun notify(title: String, message: String) {
            NativeHardware.showOrderNotification(applicationContext, title, message)
        }

        @JavascriptInterface
        fun openExternalUrl(url: String) {
            runOnUiThread {
                try {
                    val uri = Uri.parse(url)
                    val intent = if (url.startsWith("tel:")) {
                        Intent(Intent.ACTION_DIAL, uri)
                    } else {
                        Intent(Intent.ACTION_VIEW, uri)
                    }
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    startActivity(intent)
                } catch (_: Exception) {}
            }
        }
    }

    private fun guessMime(path: String): String {
        val p = path.lowercase()
        return when {
            p.endsWith(".html") -> "text/html"
            p.endsWith(".css") -> "text/css"
            p.endsWith(".js") -> "application/javascript"
            p.endsWith(".json") -> "application/json"
            p.endsWith(".jpg") || p.endsWith(".jpeg") -> "image/jpeg"
            p.endsWith(".png") -> "image/png"
            p.endsWith(".webp") -> "image/webp"
            p.endsWith(".svg") -> "image/svg+xml"
            p.endsWith(".mp4") -> "video/mp4"
            p.endsWith(".webm") -> "video/webm"
            else -> "application/octet-stream"
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Composable
    fun OrderakFullAppScreen() {
        AndroidView(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.White)
                .windowInsetsPadding(WindowInsets.safeDrawing),
            factory = { ctx ->
                val assetLoader = WebViewAssetLoader.Builder()
                    .addPathHandler("/") { reqPath ->
                        val clean = reqPath.trimStart('/').ifBlank { "index.html" }
                        // Locked customer APK: block staff/admin portal scripts unconditionally
                        if (clean.endsWith("staff.js") || clean.endsWith("admin.html") || clean.endsWith("admin.js")) {
                            return@addPathHandler WebResourceResponse(
                                "application/javascript",
                                "utf-8",
                                ByteArrayInputStream("window.ORDERAK_READONLY_LOCKED = true;".toByteArray(Charsets.UTF_8))
                            )
                        }
                        try {
                            val stream = ctx.assets.open("www/$clean")
                            WebResourceResponse(guessMime(clean), "utf-8", stream)
                        } catch (_: Exception) {
                            if (clean.startsWith("reels/") || clean.startsWith("img/")) {
                                try {
                                    val cdnConn = (java.net.URL("https://raw.githubusercontent.com/mahmoudzohry015-bot/al-fahd-superapp/main/public/$clean").openConnection() as java.net.HttpURLConnection).apply {
                                        connectTimeout = 5000
                                        readTimeout = 10000
                                    }
                                    if (cdnConn.responseCode in 200..299) {
                                        return@addPathHandler WebResourceResponse(guessMime(clean), "utf-8", cdnConn.inputStream)
                                    }
                                } catch (_: Exception) {}
                            }
                            WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                        }
                    }
                    .build()

                WebView(ctx).apply {
                    webViewRef = this
                    layoutParams = android.view.ViewGroup.LayoutParams(
                        android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                        android.view.ViewGroup.LayoutParams.MATCH_PARENT
                    )
                    setBackgroundColor(android.graphics.Color.parseColor("#FFFFFF"))
                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        databaseEnabled = true
                        allowFileAccess = false
                        allowContentAccess = false
                        @Suppress("DEPRECATION")
                        allowFileAccessFromFileURLs = false
                        @Suppress("DEPRECATION")
                        allowUniversalAccessFromFileURLs = false
                        setGeolocationEnabled(true)
                        loadsImagesAutomatically = true
                        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                        useWideViewPort = true
                        loadWithOverviewMode = false
                        textZoom = 100
                        builtInZoomControls = false
                        displayZoomControls = false
                        mediaPlaybackRequiresUserGesture = false
                        cacheMode = WebSettings.LOAD_DEFAULT
                    }
                    val bridge = NativeBridge(this)
                    addJavascriptInterface(backendEngine, "OrderakLocalApi")
                    addJavascriptInterface(backendEngine, "AlFahdLocalApi")
                    addJavascriptInterface(bridge, "OrderakNative")
                    addJavascriptInterface(bridge, "AlFahdNative")

                    webChromeClient = object : WebChromeClient() {
                        override fun onGeolocationPermissionsShowPrompt(
                            origin: String?,
                            callback: GeolocationPermissions.Callback?
                        ) {
                            callback?.invoke(origin, true, false)
                        }

                        override fun onPermissionRequest(request: PermissionRequest?) {
                            request?.grant(request.resources)
                        }

                        override fun onShowFileChooser(
                            webView: WebView?,
                            filePathCallback: ValueCallback<Array<Uri>>?,
                            fileChooserParams: FileChooserParams?
                        ): Boolean {
                            fileUploadCallback?.onReceiveValue(null)
                            fileUploadCallback = filePathCallback
                            fileChooserLauncher.launch("image/*")
                            return true
                        }
                    }

                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView?,
                            request: WebResourceRequest
                        ): WebResourceResponse? {
                            if (request.url.host == "appassets.androidplatform.net") {
                                return assetLoader.shouldInterceptRequest(request.url)
                            }
                            return super.shouldInterceptRequest(view, request)
                        }

                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest
                        ): Boolean {
                            val url = request.url.toString()
                            if (request.url.host == "appassets.androidplatform.net") return false
                            try {
                                val intent = if (url.startsWith("tel:")) {
                                    Intent(Intent.ACTION_DIAL, request.url)
                                } else {
                                    Intent(Intent.ACTION_VIEW, request.url)
                                }
                                startActivity(intent)
                            } catch (_: Exception) {}
                            return true
                        }
                    }

                    loadUrl("https://appassets.androidplatform.net/index.html")
                }
            }
        )
    }
}
