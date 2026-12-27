package com.example.yetalk

import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.provider.ContactsContract
import android.provider.MediaStore
import android.view.View
import android.view.WindowManager
import android.webkit.*
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var isLockAudioKept: Boolean = false
    private var externalWebDialog: android.app.Dialog? = null
    private var externalWebView: WebView? = null
    private var externalTitleView: android.widget.TextView? = null
    private var externalProgressBar: android.widget.ProgressBar? = null

    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var cameraImageUri: Uri? = null
    private var isReturningFromChooser: Boolean = false

    // 🌟 카메라 런타임 권한 요청 런처
    private val requestCameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        // 권한 부여 결과 처리
    }

    private fun checkAndRequestCameraPermission() {
        if (ContextCompat.checkSelfPermission(
                this,
                android.Manifest.permission.CAMERA
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            requestCameraPermissionLauncher.launch(android.Manifest.permission.CAMERA)
        }
    }

    // 🌟 연락처 읽기 권한 런처 (0원 무료 기기 주소록 연동)
    @Volatile
    private var cachedContactsJson: String = "[]"

    private val requestContactsPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            readAndSendContactsToWebView()
        } else {
            runOnUiThread {
                android.widget.Toast.makeText(this, "연락처 접근 권한이 허용되지 않았습니다.", android.widget.Toast.LENGTH_SHORT).show()
                webView.evaluateJavascript("javascript:if(window.onDeviceContactsPermissionDenied) window.onDeviceContactsPermissionDenied();", null)
            }
        }
    }

    private fun readAndSendContactsToWebView() {
        Thread {
            try {
                val contactsList = mutableListOf<Map<String, String>>()
                val cursor = contentResolver.query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    arrayOf(
                        ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                        ContactsContract.CommonDataKinds.Phone.NUMBER
                    ),
                    null,
                    null,
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
                )
                cursor?.use {
                    val nameIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
                    val numIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)
                    val seenNumbers = mutableSetOf<String>()
                    while (it.moveToNext()) {
                        val name = if (nameIdx != -1) it.getString(nameIdx) ?: "이름 없음" else "이름 없음"
                        var num = if (numIdx != -1) it.getString(numIdx) ?: "" else ""
                        num = num.replace(" ", "").replace("-", "")
                        if (num.isNotEmpty() && !seenNumbers.contains(num)) {
                            seenNumbers.add(num)
                            val formattedNum = if (num.length == 11 && num.startsWith("010")) {
                                "${num.substring(0,3)}-${num.substring(3,7)}-${num.substring(7)}"
                            } else {
                                num
                            }
                            contactsList.add(mapOf("name" to name, "phone" to formattedNum))
                        }
                    }
                }
                val jsonArr = org.json.JSONArray()
                for (c in contactsList) {
                    val obj = org.json.JSONObject()
                    obj.put("name", c["name"])
                    obj.put("phone", c["phone"])
                    jsonArr.put(obj)
                }
                val rawJson = jsonArr.toString()
                cachedContactsJson = rawJson
                val base64Json = android.util.Base64.encodeToString(rawJson.toByteArray(Charsets.UTF_8), android.util.Base64.NO_WRAP)
                runOnUiThread {
                    webView.evaluateJavascript("javascript:(function(){ try { if(window.onDeviceContactsLoaded) { var bin = atob('$base64Json'); var bytes = new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i); var decoded = new TextDecoder('utf-8').decode(bytes); window.onDeviceContactsLoaded(decoded); } } catch(e){ console.error(e); } })();", null)
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }.start()
    }

    // 🌟 Chromium 중복 호출 크래시 방지 안전 콜백 전송기
    @Synchronized
    private fun sendFileChooserResult(results: Array<Uri>?) {
        val callback = filePathCallback ?: return
        filePathCallback = null
        try {
            callback.onReceiveValue(results)
        } catch (e: Throwable) {
            e.printStackTrace()
        }
    }

    // 카메라 및 파일 선택 결과 처리 런처
    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        var results: Array<Uri>? = null
        if (result.resultCode == RESULT_OK) {
            val dataUri = result.data?.data
            val clipData = result.data?.clipData

            if (clipData != null && clipData.itemCount > 0) {
                results = Array(clipData.itemCount) { i -> clipData.getItemAt(i).uri }
            } else if (dataUri != null) {
                results = arrayOf(dataUri)
            } else if (cameraImageUri != null) {
                // 카메라로 직접 촬영한 경우
                results = arrayOf(cameraImageUri!!)
            }
        }
        sendFileChooserResult(results)

        if (result.resultCode == RESULT_OK) {
            // AndroidBridge.openCamera() 호출된 경우 웹뷰 JS에 즉시 알림
            webView.evaluateJavascript("javascript:if(window.handleRealCameraResultDirect) window.handleRealCameraResultDirect();", null)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 🌟 100% 엣지-투-엣지 투명 상태표시줄
        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.BLACK
        WindowCompat.setDecorFitsSystemWindows(window, false)

        val insetsController = WindowCompat.getInsetsController(window, window.decorView)
        insetsController.isAppearanceLightStatusBars = false
        insetsController.isAppearanceLightNavigationBars = false

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                        WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContentView(R.layout.activity_main)

        checkAndRequestCameraPermission()

        webView = findViewById(R.id.webView)
        setupWebView()

        // 뒤로가기 버튼 처리: 서브 화면에서는 메인 복귀, 메인에서는 2회 클릭 시 종료
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            private var lastBackTime: Long = 0

            override fun handleOnBackPressed() {
                val script = "(function(){ try { if (window.handleAppBackPress && window.handleAppBackPress()) return 'handled'; return 'not_handled'; } catch(e){ return 'not_handled'; } })()"
                webView.evaluateJavascript(script) { result ->
                    val cleanRes = result?.replace("\"", "")?.trim() ?: "not_handled"
                    if (cleanRes == "handled") {
                        return@evaluateJavascript
                    }

                    val currentUrl = webView.url ?: ""
                    val cleanUrl = currentUrl.substringBefore('?').substringBefore('#')
                    val isAtHome = cleanUrl.endsWith("/assets/index.html") ||
                                   cleanUrl.endsWith("/index.html") ||
                                   cleanUrl == "https://yetalk.cc" ||
                                   cleanUrl == "https://yetalk.cc/" ||
                                   cleanUrl == "https://yetalk.cc/assets" ||
                                   cleanUrl == "https://yetalk.cc/assets/" ||
                                   cleanUrl.isEmpty()

                    // 🌟 [사용자 요청] 다음세대방, 선교전도방, 소모임방에서 뒤로가기 시 해당 상위 부서/선교/소모임 메뉴로 이동
                    if (cleanUrl.endsWith("churchnextgen_board.html")) {
                        webView.loadUrl("https://yetalk.cc/assets/churchnextgen.html")
                        return@evaluateJavascript
                    }

                    if (cleanUrl.endsWith("churchmission_board.html")) {
                        webView.loadUrl("https://yetalk.cc/assets/churchmission.html")
                        return@evaluateJavascript
                    }

                    if (cleanUrl.endsWith("churchmember_board.html")) {
                        webView.loadUrl("https://yetalk.cc/assets/churchmember.html")
                        return@evaluateJavascript
                    }

                    // 🌟 [사용자 요청] 예수동행, 다음세대, 선교전도 등 교회 하위 메뉴에서 나오면 바로 예톡홈으로 가지 않고 교회홈(churchmain.html)으로 복귀!
                    val isChurchSubPage = cleanUrl.endsWith("churchjesuswalking.html") ||
                                          cleanUrl.endsWith("churchnextgen.html") ||
                                          cleanUrl.endsWith("churchmission.html") ||
                                          cleanUrl.endsWith("churchpray.html") ||
                                          cleanUrl.endsWith("churchmember.html")

                    if (isChurchSubPage) {
                        webView.loadUrl("https://yetalk.cc/assets/churchmain.html")
                        return@evaluateJavascript
                    }

                    // 🌟 [사용자 요청] 의원앱과 교회(예톡홈) 완전 분리: 의원앱에서 뒤로가기 시 예톡홈으로 절대 넘어가지 않음
                    if (cleanUrl.endsWith("doctormain.html") || cleanUrl.endsWith("doctoradmin.html")) {
                        webView.loadUrl("https://yetalk.cc/assets/clinic.html")
                        return@evaluateJavascript
                    }
                    if (cleanUrl.endsWith("clinic.html")) {
                        val nowClinic = System.currentTimeMillis()
                        if (nowClinic - lastBackTime < 2000) {
                            finish()
                        } else {
                            lastBackTime = nowClinic
                        }
                        return@evaluateJavascript
                    }

                    // 🌟 서브 화면(예톡TV, 개인홈 등)에서는 뒤로가기 시 예톡 홈을 먼저 거침!
                    if (!isAtHome) {
                        webView.loadUrl("https://yetalk.cc/assets/index.html")
                        return@evaluateJavascript
                    }

                    // 🌟 예톡 홈에 있을 때만 2초 내에 뒤로가기 2회 누르면 바탕화면(종료)
                    val now = System.currentTimeMillis()
                    if (now - lastBackTime < 2000) {
                        finish()
                    } else {
                        lastBackTime = now
                    }
                }
            }
        })

        // 유튜브 150/153 차단 방지 및 고속 재생용 실제 도메인 가상 HTTPS 매핑
        WebView.setWebContentsDebuggingEnabled(true)
        val rawUrl = intent?.dataString
        val targetInitialUrl = resolveYetalkTargetUrl(rawUrl)
        webView.loadUrl(targetInitialUrl)
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        val rawUrl = intent?.dataString
        if (!rawUrl.isNullOrBlank()) {
            val resolvedUrl = resolveYetalkTargetUrl(rawUrl)
            webView.loadUrl(resolvedUrl)
        } else {
            // 앱 아이콘 또는 런처를 통해 재실행되었을 경우 항상 예톡 TV 홈(index.html)으로 시작
            webView.loadUrl("https://yetalk.cc/assets/index.html")
        }
    }

    private fun resolveYetalkTargetUrl(rawUrl: String?): String {
        if (rawUrl.isNullOrBlank()) {
            return "https://yetalk.cc/assets/index.html"
        }
        val trimmed = rawUrl.trim()
        if (trimmed.startsWith("yetalk://") ||
            trimmed == "https://yetalk.cc" || trimmed == "https://yetalk.cc/" ||
            trimmed == "http://yetalk.cc" || trimmed == "http://yetalk.cc/"
        ) {
            return "https://yetalk.cc/assets/index.html"
        }
        if (trimmed.startsWith("https://yetalk.cc/assets/") || trimmed.startsWith("https://yetalk.kr/assets/")) {
            return trimmed
        }
        if (trimmed.startsWith("http://yetalk.cc/assets/") || trimmed.startsWith("http://yetalk.kr/assets/")) {
            return trimmed.replace("http://", "https://")
        }
        if (trimmed.startsWith("https://yetalk.cc/") || trimmed.startsWith("http://yetalk.cc/")) {
            val sub = trimmed.substringAfter("yetalk.cc/").trimStart('/')
            return if (sub.isEmpty()) "https://yetalk.cc/assets/index.html" else "https://yetalk.cc/assets/$sub"
        }
        return trimmed
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true

        // 🌟 [핵심 1] 터치 없이도 첫 영상 즉각 자동 재생 허용 (로딩 지연 및 검은 화면 방지)
        settings.mediaPlaybackRequiresUserGesture = false

        // 🌟 [핵심 2] 그래픽 하드웨어 가속 강제 활성화 (렌더링 렉 제거)
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)

        // 🌟 [핵심 3] 캐시 및 고속 로딩 모드: 외부 리소스(유튜브 플레이어 스크립트 등)는 캐시하여 고속 재생, 앱 재설치/업데이트 시에는 WebView 캐시 자동 초기화
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        try {
            val cachePrefs = getSharedPreferences("yetalk_webview_cache", Context.MODE_PRIVATE)
            val pkgInfo = packageManager.getPackageInfo(packageName, 0)
            val lastUpdate = pkgInfo.lastUpdateTime
            if (cachePrefs.getLong("last_update_time", 0L) != lastUpdate) {
                webView.clearCache(true)
                cachePrefs.edit().putLong("last_update_time", lastUpdate).apply()
            }
        } catch (_: Exception) {}

        // 🌟 [핵심 4] 화면 깜빡임 방지를 위한 배경 투명화
        webView.setBackgroundColor(Color.TRANSPARENT)

        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        settings.textZoom = 100

        // 유튜브 모바일 앱 차단 우회
        val defaultUa = settings.userAgentString
        settings.userAgentString = defaultUa.replace("; wv", "")

        val assetLoaderYetalkCc = WebViewAssetLoader.Builder()
            .setDomain("yetalk.cc")
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        val assetLoaderYetalk = WebViewAssetLoader.Builder()
            .setDomain("yetalk.kr")
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        val assetLoaderDefault = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? {
                val url = request?.url ?: return null
                val path = (url.path ?: "").lowercase()
                val host = (url.host ?: "").lowercase()
                // 🌟 온라인 시 HTML, 사전/주석/교회 JS 및 성경 풀이 JSON은 yetalk.cc 서버 최신본 우선 로드 (오프라인 시 내장 assets 자동 폴백)
                val isDynamicWebAsset = (host == "yetalk.cc" || host == "yetalk.kr") &&
                    (path.endsWith(".html") ||
                        path.endsWith("bible_original_glossary.js") ||
                        path.endsWith("bible_context_notes.js") ||
                        path.endsWith("churchmain.js") ||
                        (path.contains("/commentary/") && path.endsWith(".json")) ||
                        path == "/assets/" || path == "/assets")
                if (isDynamicWebAsset && isNetworkAvailable()) {
                    return null
                }
                val resp = assetLoaderYetalkCc.shouldInterceptRequest(url)
                    ?: assetLoaderYetalk.shouldInterceptRequest(url)
                    ?: assetLoaderDefault.shouldInterceptRequest(url)
                if (resp != null) {
                    val headers = (resp.responseHeaders?.toMutableMap() ?: mutableMapOf())
                    headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
                    headers["Pragma"] = "no-cache"
                    headers["Expires"] = "0"
                    resp.responseHeaders = headers
                    return resp
                }
                return null
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request != null && request.isForMainFrame) {
                    val failingUrl = request.url?.toString() ?: ""
                    val host = (request.url?.host ?: "").lowercase()
                    if ((host == "yetalk.cc" || host == "yetalk.kr") && failingUrl.contains("/assets/")) {
                        val localPath = failingUrl.substringAfter("/assets/")
                        view?.loadUrl("https://appassets.androidplatform.net/assets/$localPath")
                    }
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                if (request != null && !request.isForMainFrame) {
                    return false
                }

                val url = request?.url?.toString() ?: return false

                if (url.startsWith("intent:") || url.startsWith("market:") ||
                    url.startsWith("kakaotalk:") || url.startsWith("instagram:") ||
                    url.startsWith("coupang:") || url.startsWith("naversearchapp:") ||
                    url.startsWith("kbbank:") || url.startsWith("nhapp:") || url.startsWith("kakaobank:")
                ) {
                    try {
                        val intent = Intent.parseUri(url, Intent.URI_INTENT_SCHEME)
                        if (intent != null) {
                            try {
                                startActivity(intent)
                                return true
                            } catch (e: Exception) {
                                val fallbackUrl = intent.getStringExtra("browser_fallback_url")
                                if (!fallbackUrl.isNullOrEmpty()) {
                                    view?.loadUrl(fallbackUrl)
                                    return true
                                }
                                val pkg = intent.`package`
                                if (!pkg.isNullOrEmpty()) {
                                    launchInstalledAppOrMarket(pkg)
                                    return true
                                }
                            }
                        }
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                    return true
                }

                // 앱 내부 도메인 및 가상 자산은 앱 안에서 유지
                if (url.startsWith("https://yetalk.cc") ||
                    url.startsWith("https://yetalk.kr") ||
                    url.startsWith("https://appassets.androidplatform.net")
                ) {
                    return false
                }

                // 유튜브 웹페이지 직접 이동은 외부 브라우저/유튜브 앱으로 열어 예톡 메인 화면 보호
                if (url.contains("youtube.com") || url.contains("youtu.be")) {
                    try {
                        val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(browserIntent)
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                    return true
                }

                // 외부 웹페이지는 앱 내 빠른 뷰어(초기 브라우저 구동 지연 제거)로 열기
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    if (url.contains("play.google.com")) {
                        try {
                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                            return true
                        } catch (e: Exception) {
                            e.printStackTrace()
                        }
                    }
                    openInAppExternalViewer(url)
                    return true
                }

                // 전화/문자 등 기타 스킴은 기본 앱으로 열기
                try {
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                    startActivity(browserIntent)
                    return true
                } catch (e: Exception) {
                    e.printStackTrace()
                }

                return false
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url != null && url.contains("onemain.html")) {
                    if (ContextCompat.checkSelfPermission(this@MainActivity, android.Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED) {
                        readAndSendContactsToWebView()
                    }
                }
                if (externalWebView == null) {
                    view?.postDelayed({ ensureExternalViewerPrepared() }, 800)
                }
                if (url != null && url.startsWith("http") && !url.contains("yetalk.cc") && !url.contains("appassets.androidplatform.net") && !url.contains("youtube.com") && !url.contains("youtu.be") && !url.contains("bskorea.or.kr") && !url.contains("play.google.com")) {
                    val injectHomeBtnJs = """
                        (function(){
                            if(document.getElementById('yetalkExtFloatingHomeBtn')) return;
                            var b = document.createElement('button');
                            b.id = 'yetalkExtFloatingHomeBtn';
                            b.type = 'button';
                            b.innerText = '예톡홈';
                            b.style.cssText = 'position:fixed;right:14px;bottom:24%;z-index:2147483647;width:54px;height:54px;border-radius:50%;background:rgba(15,23,42,0.72);backdrop-filter:blur(4px);color:#ffffff;border:1.5px solid rgba(255,255,255,0.55);font-size:12px;font-weight:900;line-height:1.15;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,0.3);padding:0;margin:0;';
                            b.onclick = function(){ location.href = 'https://yetalk.cc/assets/index.html'; };
                            if(document.body) document.body.appendChild(b);
                        })();
                    """.trimIndent()
                    view?.evaluateJavascript(injectHomeBtnJs, null)
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {

            override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("예톡 알림")
                    .setMessage(message ?: "")
                    .setPositiveButton("확인") { _, _ -> result?.confirm() }
                    .setCancelable(false)
                    .show()
                return true
            }

            override fun onJsConfirm(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                AlertDialog.Builder(this@MainActivity)
                    .setTitle("예톡 확인")
                    .setMessage(message ?: "")
                    .setPositiveButton("확인") { _, _ -> result?.confirm() }
                    .setNegativeButton("취소") { _, _ -> result?.cancel() }
                    .setCancelable(false)
                    .show()
                return true
            }

            override fun onPermissionRequest(request: PermissionRequest?) {
                runOnUiThread {
                    try {
                        request?.grant(request.resources)
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                }
            }

            override fun onShowFileChooser(
                view: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                sendFileChooserResult(null)
                this@MainActivity.filePathCallback = filePathCallback

                try {
                    checkAndRequestCameraPermission()

                    val imageDir = File(cacheDir, "images").apply { if (!exists()) mkdirs() }
                    val photoFile = File(imageDir, "camera_capture_${System.currentTimeMillis()}.jpg")
                    val photoUri = FileProvider.getUriForFile(
                        this@MainActivity,
                        "${applicationContext.packageName}.fileprovider",
                        photoFile
                    )
                    cameraImageUri = photoUri

                    val captureIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                        putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
                        addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }

                    val pickIntent = fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                        type = "image/*"
                        addCategory(Intent.CATEGORY_OPENABLE)
                    }
                    val chooserIntent = Intent(Intent.ACTION_CHOOSER).apply {
                        putExtra(Intent.EXTRA_INTENT, pickIntent)
                        putExtra(Intent.EXTRA_TITLE, "통장 사본 / 계좌 QR 촬영 또는 갤러리 선택")
                        putExtra(Intent.EXTRA_INITIAL_INTENTS, arrayOf(captureIntent))
                    }
                    isReturningFromChooser = true
                    fileChooserLauncher.launch(chooserIntent)
                    return true
                } catch (e: Exception) {
                    e.printStackTrace()
                    this@MainActivity.filePathCallback = null
                    return false
                }
            }
        }
    }

    inner class AndroidBridge {

        @JavascriptInterface
        fun launchApp(target: String) {
            runOnUiThread {
                if (target == "navershop") {
                    try {
                        val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://m.shopping.naver.com")).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        }
                        startActivity(browserIntent)
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                    return@runOnUiThread
                }
                val packageName = when (target) {
                    "kakaotalk" -> "com.kakao.talk"
                    "instagram" -> "com.instagram.android"
                    "coupang" -> "com.coupang.mobile"
                    "naver" -> "com.nhn.android.search"
                    "chatgpt" -> "com.openai.chatgpt"
                    "bible" -> "kr.co.GoodTVBible"
                    else -> null
                }
                if (packageName != null) {
                    launchInstalledAppOrMarket(packageName)
                }
            }
        }

        @JavascriptInterface
        fun launchCoupangDirect() {
            runOnUiThread {
                launchInstalledAppOrMarket("com.coupang.mobile")
            }
        }

        // 🌟 [사용자 요청] 메디게이트 스타일 최신 앱 업데이트 Play 스토어 바로 이동
        @JavascriptInterface
        fun openPlayStore(targetPackage: String?) {
            runOnUiThread {
                val pkg = if (!targetPackage.isNullOrBlank()) targetPackage else applicationContext.packageName
                launchInstalledAppOrMarket(pkg)
            }
        }

        @JavascriptInterface
        fun getAppVersion(): String {
            return try {
                val pInfo = packageManager.getPackageInfo(packageName, 0)
                pInfo.versionName ?: "1.1.2"
            } catch (e: Exception) {
                "1.1.2"
            }
        }

        // 🌟 [사용자 요청] 외부 웹사이트(네이버쇼핑 등)를 브라우저 인텐트로 즉시 실행
        @JavascriptInterface
        fun openBrowser(url: String) {
            runOnUiThread {
                try {
                    val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(browserIntent)
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }

        // 🌟 [핵심 수정] 카카오톡 친구/대화방 선택(피커) 창을 열고, 초대 문구와 yetalk.cc 링크를 온전히 전달
        @JavascriptInterface
        fun shareToKakaoFriends(message: String) {
            shareToKakaoDirect(message)
        }

        @JavascriptInterface
        fun openKakaoTalk(phoneNumber: String?, message: String?) {
            val shareMsg = if (!message.isNullOrBlank()) message else "안녕하세요! 예톡에서 연락드립니다."
            shareToKakaoDirect(shareMsg)
        }

        @JavascriptInterface
        fun shareToKakaoWithQr(message: String, qrUrl: String?) {
            // 카카오톡 ACTION_SEND는 image/* 전송 시 Intent.EXTRA_TEXT(문구 및 링크)를 완전히 무시하고 버립니다.
            // 따라서 친구가 터치했을 때 개인앱이 열리려면 반드시 text/plain 형식으로 링크와 문구가 카톡 방에 전달되어야 합니다.
            shareToKakaoDirect(message)
        }

        private fun shareToKakaoDirect(message: String) {
            runOnUiThread {
                try {
                    // 카카오톡 친구/채팅방 선택 피커 액티비티 직통 호출
                    val kakaoIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, message)
                        setClassName("com.kakao.talk", "com.kakao.talk.activity.RecentExcludeIntentFilterActivity")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(kakaoIntent)
                } catch (e: Exception) {
                    try {
                        val fallbackIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, message)
                            setPackage("com.kakao.talk")
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        }
                        startActivity(fallbackIntent)
                    } catch (e2: Exception) {
                        try {
                            val chooserIntent = Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_TEXT, message)
                            }
                            startActivity(Intent.createChooser(chooserIntent, "예톡 모바일 초청장 보내기"))
                        } catch (e3: Exception) {
                            e3.printStackTrace()
                        }
                    }
                }
            }
        }

        @JavascriptInterface
        fun openUrl(url: String) {
            if (url.isBlank()) return
            runOnUiThread {
                if ((url.startsWith("http://") || url.startsWith("https://")) &&
                    !url.contains("youtube.com") && !url.contains("youtu.be") && !url.contains("play.google.com")
                ) {
                    openInAppExternalViewer(url)
                } else {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                }
            }
        }

        @JavascriptInterface
        fun openInAppViewer(url: String, title: String? = null) {
            if (url.isBlank()) return
            runOnUiThread {
                if ((url.startsWith("http://") || url.startsWith("https://")) &&
                    !url.contains("youtube.com") && !url.contains("youtu.be") && !url.contains("play.google.com")
                ) {
                    openInAppExternalViewer(url, title)
                } else {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                }
            }
        }

        @JavascriptInterface
        fun openCamera() {
            runOnUiThread {
                try {
                    checkAndRequestCameraPermission()

                    val imageDir = File(cacheDir, "images").apply { if (!exists()) mkdirs() }
                    val photoFile = File(imageDir, "camera_capture_${System.currentTimeMillis()}.jpg")
                    val photoUri = FileProvider.getUriForFile(
                        this@MainActivity,
                        "${applicationContext.packageName}.fileprovider",
                        photoFile
                    )
                    cameraImageUri = photoUri

                    val captureIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                        putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
                        addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    isReturningFromChooser = true
                    fileChooserLauncher.launch(captureIntent)
                } catch (e: Exception) {
                    e.printStackTrace()
                    android.widget.Toast.makeText(this@MainActivity, "카메라를 실행할 수 없습니다.", android.widget.Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun shareToKakaoTalk(text: String) {
            runOnUiThread {
                try {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, text)
                        setPackage("com.kakao.talk")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(intent)
                } catch (e: Exception) {
                    launchInstalledAppOrMarket("com.kakao.talk")
                }
            }
        }

        fun copyToClipboard(text: String) {
            runOnUiThread {
                try {
                    val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    val clip = ClipData.newPlainText("예톡 추천", text)
                    clipboard.setPrimaryClip(clip)
                    android.widget.Toast.makeText(this@MainActivity, "추천 문구가 클립보드에 복사되었습니다.", android.widget.Toast.LENGTH_SHORT).show()
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }

        @JavascriptInterface
        fun sendSms(phoneNumber: String, message: String) {
            runOnUiThread {
                try {
                    val intent = Intent(Intent.ACTION_SENDTO).apply {
                        data = Uri.parse("smsto:$phoneNumber")
                        putExtra("sms_body", message)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    startActivity(intent)
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }

        @JavascriptInterface
        fun getCachedDeviceContactsJson(): String {
            return cachedContactsJson
        }

        @JavascriptInterface
        fun requestDeviceContacts() {
            runOnUiThread {
                if (ContextCompat.checkSelfPermission(this@MainActivity, android.Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED) {
                    readAndSendContactsToWebView()
                } else {
                    requestContactsPermissionLauncher.launch(android.Manifest.permission.READ_CONTACTS)
                }
            }
        }

        @JavascriptInterface
        fun setLockKeepAudio(enable: Boolean) {
            runOnUiThread {
                isLockAudioKept = enable
                if (enable) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }
        }

        // 🌟 [사용자 요청] 유튜브 주소 원클릭 즉시 복붙 브릿지 (지우거나 엉키지 않고 바로 가져오기)
        @JavascriptInterface
        fun getClipboardText(): String {
            return try {
                var text = ""
                val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                if (clipboard != null && clipboard.hasPrimaryClip()) {
                    val item = clipboard.primaryClip?.getItemAt(0)
                    text = item?.text?.toString() ?: ""
                }
                text
            } catch (e: Exception) {
                ""
            }
        }
    }

    private fun launchInstalledAppOrMarket(packageName: String) {
        try {
            val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                startActivity(launchIntent)
                return
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }

        try {
            val directIntent = Intent(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
                setPackage(packageName)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
            }
            startActivity(directIntent)
            return
        } catch (e: Exception) {
            e.printStackTrace()
        }

        try {
            val marketIntent = Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$packageName")).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(marketIntent)
        } catch (e: Exception) {
            try {
                val webMarketIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=$packageName")).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                startActivity(webMarketIntent)
            } catch (e2: Exception) {
                e2.printStackTrace()
            }
        }
    }


    override fun onResume() {
        super.onResume()
        webView.onResume()

        if (isReturningFromChooser) {
            isReturningFromChooser = false
            return
        }
    }

    override fun onPause() {
        super.onPause()
        // 🌟 [사용자 요청] 화면을 끌 때(전원 버튼/절전)는 음성이 즉시 꺼지도록 항상 webView.onPause() 호출
        webView.onPause()
    }

    private fun isNetworkAvailable(): Boolean {
        return try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? android.net.ConnectivityManager ?: return false
            val net = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(net) ?: return false
            caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } catch (_: Exception) {
            false
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun ensureExternalViewerPrepared() {
        if (externalWebDialog != null && externalWebView != null) return
        try {
            val dialog = android.app.Dialog(this, android.R.style.Theme_Light_NoTitleBar)
                    val root = android.widget.LinearLayout(this).apply {
                        orientation = android.widget.LinearLayout.VERTICAL
                        setBackgroundColor(Color.WHITE)
                        layoutParams = android.view.ViewGroup.LayoutParams(
                            android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                            android.view.ViewGroup.LayoutParams.MATCH_PARENT
                        )
                    }

                    val topBar = android.widget.LinearLayout(this).apply {
                        orientation = android.widget.LinearLayout.HORIZONTAL
                        gravity = android.view.Gravity.CENTER_VERTICAL
                        setBackgroundColor(Color.parseColor("#F8FAFC"))
                        val padH = (12 * resources.displayMetrics.density).toInt()
                        val padV = (8 * resources.displayMetrics.density).toInt()
                        setPadding(padH, padV, padH, padV)
                        ViewCompat.setOnApplyWindowInsetsListener(this) { v, insets ->
                            val topInset = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()).top
                            v.setPadding(padH, padV + topInset, padH, padV)
                            insets
                        }
                    }

                    fun makeTopPillBg(colorHex: String): android.graphics.drawable.GradientDrawable {
                        return android.graphics.drawable.GradientDrawable().apply {
                            setColor(Color.parseColor(colorHex))
                            cornerRadius = 8 * resources.displayMetrics.density
                        }
                    }

                    val pH = (10 * resources.displayMetrics.density).toInt()
                    val pV = (6 * resources.displayMetrics.density).toInt()
                    val gapPx = (6 * resources.displayMetrics.density).toInt()

                    val backBtn = android.widget.Button(this).apply {
                        text = "< 홈"
                        textSize = 12.5f
                        setTypeface(null, android.graphics.Typeface.BOLD)
                        setTextColor(Color.parseColor("#1E293B"))
                        background = makeTopPillBg("#E2E8F0")
                        setPadding(pH, pV, pH, pV)
                        minWidth = 0
                        minimumWidth = 0
                        minHeight = 0
                        minimumHeight = 0
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT,
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT
                        ).apply { rightMargin = gapPx }
                        setOnClickListener { externalWebDialog?.dismiss() }
                    }

                    val churchAppBtn = android.widget.Button(this).apply {
                        text = "예톡홈교회"
                        textSize = 12.5f
                        setTypeface(null, android.graphics.Typeface.BOLD)
                        setTextColor(Color.parseColor("#FFFFFF"))
                        background = makeTopPillBg("#166534")
                        setPadding(pH, pV, pH, pV)
                        minWidth = 0
                        minimumWidth = 0
                        minHeight = 0
                        minimumHeight = 0
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT,
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT
                        ).apply { rightMargin = gapPx }
                        setOnClickListener {
                            externalWebDialog?.dismiss()
                            webView.evaluateJavascript(
                                "(function(){ var c=(localStorage.getItem('yetalk_registered_home_church')||localStorage.getItem('yetalk_church_name')||localStorage.getItem('yetalkChurchName')||'예톡우리교회').trim(); return encodeURIComponent(c); })()"
                            ) { encoded ->
                                val clean = encoded?.trim('"') ?: ""
                                val target = if (clean.isNotEmpty() && clean != "null") {
                                    "https://yetalk.cc/assets/churchmain.html?churchName=$clean"
                                } else {
                                    "https://yetalk.cc/assets/churchmain.html"
                                }
                                webView.loadUrl(target)
                            }
                        }
                    }

                    val titleTv = android.widget.TextView(this).apply {
                        text = ""
                        visibility = View.GONE
                    }

                    val spacer = View(this).apply {
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            0,
                            1,
                            1f
                        )
                    }

                    val adminBtn = android.widget.Button(this).apply {
                        text = "관리실"
                        textSize = 12.5f
                        setTypeface(null, android.graphics.Typeface.BOLD)
                        setTextColor(Color.parseColor("#FFFFFF"))
                        background = makeTopPillBg("#1E40AF")
                        setPadding(pH, pV, pH, pV)
                        minWidth = 0
                        minimumWidth = 0
                        minHeight = 0
                        minimumHeight = 0
                        visibility = View.GONE
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT,
                            android.view.ViewGroup.LayoutParams.WRAP_CONTENT
                        ).apply {
                            rightMargin = gapPx
                        }
                        setOnClickListener {
                            externalWebDialog?.dismiss()
                            webView.evaluateJavascript(
                                "(function(){ var c=(localStorage.getItem('yetalk_registered_home_church')||localStorage.getItem('yetalk_church_name')||localStorage.getItem('yetalkChurchName')||'예톡우리교회').trim(); return encodeURIComponent(c); })()"
                            ) { encoded ->
                                val clean = encoded?.trim('"') ?: ""
                                val target = if (clean.isNotEmpty() && clean != "null") {
                                    "https://yetalk.cc/assets/churchadmin.html?churchName=$clean"
                                } else {
                                    "https://yetalk.cc/assets/churchadmin.html"
                                }
                                webView.loadUrl(target)
                            }
                        }
                    }

                    val closeBtn = android.widget.Button(this).apply {
                        text = "✕"
                        textSize = 14f
                        setTypeface(null, android.graphics.Typeface.BOLD)
                        setTextColor(Color.parseColor("#475569"))
                        background = makeTopPillBg("#E2E8F0")
                        val cPh = (11 * resources.displayMetrics.density).toInt()
                        setPadding(cPh, pV, cPh, pV)
                        minWidth = 0
                        minimumWidth = 0
                        minHeight = 0
                        minimumHeight = 0
                        setOnClickListener { externalWebDialog?.dismiss() }
                    }

                    topBar.addView(backBtn)
                    topBar.addView(churchAppBtn)
                    topBar.addView(spacer)
                    topBar.addView(adminBtn)
                    topBar.addView(closeBtn)

                    webView.evaluateJavascript(
                        "(function(){ try{ var n=(localStorage.getItem('yetalk_user_name')||localStorage.getItem('yetalkUserName')||'').replace(/\\s+/g,''); var r=(localStorage.getItem('yetalk_user_role')||localStorage.getItem('yetalkUserRole')||''); var g=(localStorage.getItem('yetalk_member_grade')||''); var isAdm=(n==='최베드로'||n==='최웅식'||localStorage.getItem('yetalk_is_church_owner')==='true'||localStorage.getItem('yetalk_is_admin')==='true'||(r.indexOf('목사')>=0&&r.indexOf('부목사')===-1)||r.indexOf('관리자')>=0||r.indexOf('부관리자')>=0||g==='관리자'||g==='부관리자'); return isAdm ? 'true' : 'false'; }catch(e){ return 'false'; } })()"
                    ) { res ->
                        if (res?.contains("true") == true) {
                            adminBtn.visibility = View.VISIBLE
                        }
                    }

                    val progress = android.widget.ProgressBar(
                        this,
                        null,
                        android.R.attr.progressBarStyleHorizontal
                    ).apply {
                        max = 100
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                            (3 * resources.displayMetrics.density).toInt()
                        )
                    }

                    val extWv = WebView(this).apply {
                        layoutParams = android.widget.LinearLayout.LayoutParams(
                            android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                            0,
                            1f
                        )
                        setLayerType(View.LAYER_TYPE_HARDWARE, null)
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.cacheMode = WebSettings.LOAD_DEFAULT
                        settings.useWideViewPort = true
                        settings.loadWithOverviewMode = true
                        settings.setSupportZoom(true)
                        settings.builtInZoomControls = true
                        settings.displayZoomControls = false
                        settings.textZoom = 100
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE

                        webChromeClient = object : WebChromeClient() {
                            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                                progress.progress = newProgress
                                progress.visibility = if (newProgress >= 100) View.GONE else View.VISIBLE
                            }

                            override fun onReceivedTitle(view: WebView?, title: String?) {
                                if (!title.isNullOrBlank()) {
                                    titleTv.text = title
                                }
                            }
                        }

                        webViewClient = object : WebViewClient() {
                            override fun onPageFinished(view: WebView?, url: String?) {
                                super.onPageFinished(view, url)
                                if (url != null && url.contains("bskorea.or.kr")) {
                                    view?.settings?.textZoom = 120
                                    val formatJs = """
                                        (function(){
                                            function formatVerses(){
                                                var nodes = document.querySelectorAll('sup, span');
                                                for (var i = 0; i < nodes.length; i++) {
                                                    var el = nodes[i];
                                                    if (el.getAttribute('data-yt-vbr')) continue;
                                                    var txt = (el.textContent || '').trim();
                                                    if (!/^\d{1,3}$/.test(txt)) continue;
                                                    var n = parseInt(txt, 10);
                                                    if (n < 2 || n > 176) continue;
                                                    if (el.closest('header, nav, button, a, select')) continue;
                                                    var prev = el.previousSibling;
                                                    if (!prev) continue;
                                                    if (prev.nodeType === 1 && prev.tagName === 'BR') continue;
                                                    el.setAttribute('data-yt-vbr', '1');
                                                    var br = document.createElement('br');
                                                    el.parentNode.insertBefore(br, el);
                                                }
                                            }
                                            formatVerses();
                                            setTimeout(formatVerses, 450);
                                            setTimeout(formatVerses, 1200);
                                        })();
                                    """.trimIndent()
                                    view?.evaluateJavascript(formatJs, null)
                                } else {
                                    view?.settings?.textZoom = 100
                                }
                            }

                            override fun shouldOverrideUrlLoading(
                                view: WebView?,
                                request: WebResourceRequest?
                            ): Boolean {
                                val nextUrl = request?.url?.toString() ?: return false
                                if (nextUrl.startsWith("http://") || nextUrl.startsWith("https://")) {
                                    if (nextUrl.contains("youtube.com") || nextUrl.contains("youtu.be")) {
                                        try {
                                            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(nextUrl)))
                                            return true
                                        } catch (_: Exception) {}
                                    }
                                    return false
                                }
                                try {
                                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(nextUrl)))
                                } catch (_: Exception) {}
                                return true
                            }
                        }
                    }

                    root.addView(topBar)
                    root.addView(progress)
                    root.addView(extWv)
                    dialog.setContentView(root)
                    dialog.setOnKeyListener { _, keyCode, event ->
                        if (keyCode == android.view.KeyEvent.KEYCODE_BACK && event.action == android.view.KeyEvent.ACTION_UP) {
                            if (extWv.canGoBack()) {
                                extWv.goBack()
                            } else {
                                dialog.dismiss()
                            }
                            true
                        } else {
                            false
                        }
                    }

                    dialog.setOnDismissListener {
                        try {
                            extWv.stopLoading()
                            extWv.loadUrl("about:blank")
                            extWv.clearHistory()
                        } catch (_: Exception) {}
                    }
                    externalWebDialog = dialog
                    externalWebView = extWv
                    externalTitleView = titleTv
                    externalProgressBar = progress
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun openInAppExternalViewer(url: String, customTitle: String? = null) {
        runOnUiThread {
            try {
                ensureExternalViewerPrepared()
                externalTitleView?.text = if (!customTitle.isNullOrBlank()) customTitle else "불러오는 중..."
                externalProgressBar?.visibility = View.VISIBLE
                externalProgressBar?.progress = 15
                externalWebView?.stopLoading()
                externalWebView?.loadUrl("about:blank")
                externalWebView?.clearHistory()
                externalWebView?.settings?.textZoom = if (url.contains("bskorea.or.kr")) 120 else 100
                externalWebView?.loadUrl(url)
                externalWebDialog?.show()
            } catch (e: Exception) {
                e.printStackTrace()
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (_: Exception) {}
            }
        }
    }

    override fun onDestroy() {
        try {
            externalWebDialog?.dismiss()
            externalWebView?.destroy()
        } catch (_: Exception) {}
        webView.destroy()
        super.onDestroy()
    }
}