"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, Q = function (s) { return [].slice.call(document.querySelectorAll(s)); }, enc = new TextEncoder(), FILES = [], mode = 'local', ICON = document.createElement('canvas'), ZN = 'proyek-apk.zip';
    var WF = ['name: Build APK', 'on:', '  push:', '    branches: [main, master]', '  workflow_dispatch:', 'jobs:', '  build:', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v4', '      - uses: actions/setup-java@v4', '        with:', '          distribution: temurin', '          java-version: 17', '      - uses: gradle/actions/setup-gradle@v4', '        with:', '          gradle-version: 8.9', '      - name: Siapkan proyek', '        run: |', '          if [ ! -f settings.gradle ]; then unzip -oq ' + ZN + ' -d _proj; echo "DIR=_proj" >> $GITHUB_ENV; else echo "DIR=." >> $GITHUB_ENV; fi', '      - name: Build APK', '        run: gradle assembleDebug --no-daemon', '        working-directory: ${{ env.DIR }}', '      - uses: actions/upload-artifact@v4', '        with:', '          name: apk', '          path: ${{ env.DIR }}/app/build/outputs/apk/debug/*.apk', ''].join('\n');
    var CT = [];
    (function () { for (var n = 0, c, k; n < 256; n++) {
        c = n;
        for (k = 0; k < 8; k++)
            c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        CT[n] = c >>> 0;
    } })();
    function crc(u) { var c = -1; for (var i = 0; i < u.length; i++)
        c = CT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
    function zip(L) {
        var P = [], C = [], off = 0, d = new Date(), dt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
        L.forEach(function (f) {
            var n = enc.encode(f.name), u = f.data, cr = crc(u), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
            h.setUint32(0, 0x04034b50, true);
            h.setUint16(4, 20, true);
            h.setUint16(6, 0x800, true);
            h.setUint16(10, dt, true);
            h.setUint16(12, dd, true);
            h.setUint32(14, cr, true);
            h.setUint32(18, u.length, true);
            h.setUint32(22, u.length, true);
            h.setUint16(26, n.length, true);
            P.push(h.buffer, n, u);
            c.setUint32(0, 0x02014b50, true);
            c.setUint16(4, 20, true);
            c.setUint16(6, 20, true);
            c.setUint16(8, 0x800, true);
            c.setUint16(12, dt, true);
            c.setUint16(14, dd, true);
            c.setUint32(16, cr, true);
            c.setUint32(20, u.length, true);
            c.setUint32(24, u.length, true);
            c.setUint16(28, n.length, true);
            c.setUint32(42, off, true);
            C.push(c.buffer, n);
            off += 30 + n.length + u.length;
        });
        var sz = 0;
        C.forEach(function (x) { sz += x.byteLength; });
        var e = new DataView(new ArrayBuffer(22));
        e.setUint32(0, 0x06054b50, true);
        e.setUint16(8, L.length, true);
        e.setUint16(10, L.length, true);
        e.setUint32(12, sz, true);
        e.setUint32(16, off, true);
        return new Blob(P.concat(C, [e.buffer]), { type: 'application/zip' });
    }
    function dl(n, b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    var T = function (s) { return { name: '', data: enc.encode(s) }; }, ex = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }, ks = function (s) { return s.replace(/[\\"$]/g, '\\$&'); };
    function pilih() { Q('main>section').forEach(function (x) { x.hidden = true; }); Q('[role=tab]').forEach(function (t) { t.setAttribute('aria-selected', 'false'); }); $('p-apk').hidden = false; $('t-apk').setAttribute('aria-selected', 'true'); }
    $('t-apk').addEventListener('click', pilih);
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (t && t.id !== 't-apk') {
        $('p-apk').hidden = true;
        $('t-apk').setAttribute('aria-selected', 'false');
    } }, true);
    Q('#ak-m button').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; Q('#ak-m button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); $('ak-l').hidden = mode !== 'local'; $('ak-u').hidden = mode !== 'url'; }; });
    function info() { var h = FILES.filter(function (f) { return /\.html?$/i.test(f.path); }); $('ak-i').textContent = FILES.length ? FILES.length + ' file dimuat' + (h.length ? '. Halaman utama: ' + (FILES.some(function (f) { return f.path === 'index.html'; }) ? 'index.html' : h[0].path + ' (akan jadi index.html)') : '. Belum ada file .html!') : ''; }
    function baca(inp) { FILES = []; Promise.all([].map.call(inp.files, function (f) { var p = f.webkitRelativePath ? f.webkitRelativePath.split('/').slice(1).join('/') : f.name; return f.arrayBuffer().then(function (b) { FILES.push({ path: p, data: new Uint8Array(b) }); }); })).then(info); }
    $('ak-f').onchange = function () { baca(this); };
    $('ak-d').onchange = function () { baca(this); };
    function def() { var c = ICON.getContext('2d'), s = 512, k = s / 64, g = c.createLinearGradient(0, 0, s, s); ICON.width = ICON.height = s; g.addColorStop(0, '#22d3ee'); g.addColorStop(1, '#7c3aed'); c.fillStyle = '#050b1a'; c.fillRect(0, 0, s, s); c.fillStyle = g; c.beginPath(); [[32, 3], [57, 17.5], [57, 46.5], [32, 61], [7, 46.5], [7, 17.5]].forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k); }); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6 * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(17 * k, 17 * k); c.lineTo(32 * k, 47 * k); c.lineTo(47 * k, 17 * k); c.stroke(); prev(); }
    function prev() { $('ak-ip').getContext('2d').drawImage(ICON, 0, 0, 96, 96); }
    $('ak-ic').onchange = function () { var f = this.files[0]; if (!f)
        return; var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight, m = Math.min(w, h), c = ICON.getContext('2d'); ICON.width = ICON.height = 512; c.drawImage(im, (w - m) / 2, (h - m) / 2, m, m, 0, 0, 512, 512); URL.revokeObjectURL(u); prev(); }; im.onerror = function () { URL.revokeObjectURL(u); $('ak-s').textContent = 'Gambar ikon tidak bisa dibuka.'; }; im.src = u; };
    def();
    var KT = ['package __PKG__', '', 'import android.annotation.SuppressLint', 'import android.app.DownloadManager', 'import android.content.ContentValues', 'import android.content.Intent', 'import android.content.pm.PackageManager', 'import android.net.Uri', 'import android.os.Build', 'import android.os.Bundle', 'import android.os.Environment', 'import android.provider.MediaStore', 'import android.view.WindowManager', 'import android.webkit.*', 'import android.widget.Toast', 'import androidx.activity.OnBackPressedCallback', 'import androidx.activity.result.contract.ActivityResultContracts', 'import androidx.appcompat.app.AppCompatActivity', 'import androidx.core.app.ActivityCompat', 'import androidx.core.content.ContextCompat', 'import androidx.core.view.WindowInsetsCompat', 'import androidx.core.view.WindowInsetsControllerCompat', 'import androidx.webkit.WebViewAssetLoader', '',
        'class MainActivity : AppCompatActivity() {', '    private lateinit var web: WebView', '    private var chooser: ValueCallback<Array<Uri>>? = null', '    private val pick = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->', '        chooser?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r.resultCode, r.data)); chooser = null }', '',
        '    inner class Bridge {', '        @JavascriptInterface fun save(b64: String, name: String, mime: String) {', '            val bytes = android.util.Base64.decode(b64, android.util.Base64.DEFAULT)', '            if (Build.VERSION.SDK_INT >= 29) {', '                val v = ContentValues().apply { put(MediaStore.Downloads.DISPLAY_NAME, name); put(MediaStore.Downloads.MIME_TYPE, mime); put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS) }', '                contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v)?.let { u -> contentResolver.openOutputStream(u)?.use { it.write(bytes) } }', '            } else {', '                java.io.File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), name).writeBytes(bytes)', '            }', '            runOnUiThread { Toast.makeText(this@MainActivity, "Tersimpan di Download: " + name, Toast.LENGTH_LONG).show() }', '        }', '    }', '',
        '    @SuppressLint("SetJavaScriptEnabled")', '    override fun onCreate(savedInstanceState: Bundle?) {', '        super.onCreate(savedInstanceState)', '__FLAGS__', '        web = WebView(this); setContentView(web)', '__FS__', '        val ask = mutableListOf<String>(__PERMS__)', '        if (__DL__ && Build.VERSION.SDK_INT <= 28) ask.add("android.permission.WRITE_EXTERNAL_STORAGE")', '        val need = ask.filter { ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED }', '        if (need.isNotEmpty()) ActivityCompat.requestPermissions(this, need.toTypedArray(), 1)', '',
        '        val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()', '        web.settings.apply {', '            javaScriptEnabled = true; domStorageEnabled = true; allowFileAccess = false', '            mediaPlaybackRequiresUserGesture = false; useWideViewPort = true; loadWithOverviewMode = true', '            setSupportZoom(__ZM__); builtInZoomControls = __ZM__; displayZoomControls = false', '            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE', '        }', '        web.addJavascriptInterface(Bridge(), "AndroidApp")', '        web.webViewClient = object : WebViewClient() {', '            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? = loader.shouldInterceptRequest(request.url)', '            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {', '                val u = request.url; val s = u.scheme ?: ""', '                if (s == "http" || s == "https") { if (!__LOCAL__ || u.host == "appassets.androidplatform.net") return false }', '                try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (e: Exception) { }', '                return true', '            }', '        }', '        web.webChromeClient = object : WebChromeClient() {', '            override fun onShowFileChooser(w: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {', '                chooser?.onReceiveValue(null); chooser = cb', '                return try { pick.launch(p.createIntent()); true } catch (e: Exception) { chooser = null; false }', '            }', '            override fun onPermissionRequest(r: PermissionRequest) { runOnUiThread { r.grant(r.resources) } }', '            override fun onGeolocationPermissionsShowPrompt(o: String, cb: GeolocationPermissions.Callback) { cb.invoke(o, true, false) }', '        }',
        '        if (__DL__) web.setDownloadListener { url, ua, cd, mime, _ ->', '            val name = URLUtil.guessFileName(url, cd, mime)', '            if (url.startsWith("blob:")) {', '                web.evaluateJavascript("(async()=>{const r=await fetch(\'" + url + "\');const b=await r.blob();const f=new FileReader();f.onloadend=()=>AndroidApp.save(f.result.split(\',\')[1],\'" + name + "\',\'" + (b_mime(mime)) + "\');f.readAsDataURL(b)})()", null)', '            } else if (url.startsWith("data:")) {', '                val i = url.indexOf(","); if (i > 0) Bridge().save(url.substring(i + 1), name, mime)', '            } else try {', '                val rq = DownloadManager.Request(Uri.parse(url)); rq.setMimeType(mime); rq.addRequestHeader("User-Agent", ua)', '                rq.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)', '                rq.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name)', '                (getSystemService(DOWNLOAD_SERVICE) as DownloadManager).enqueue(rq)', '                Toast.makeText(this, "Mengunduh " + name, Toast.LENGTH_SHORT).show()', '            } catch (e: Exception) { }', '        }',
        '        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {', '            override fun handleOnBackPressed() { if (web.canGoBack()) web.goBack() else { isEnabled = false; onBackPressedDispatcher.onBackPressed() } }', '        })', '        web.loadUrl("__URL__")', '    }', '',
        '    private fun b_mime(m: String?): String = if (m.isNullOrEmpty()) "application/octet-stream" else m', '    override fun onPause() { super.onPause(); web.onPause() }', '    override fun onResume() { super.onResume(); web.onResume() }', '}', ''].join('\n');
    function ikon(s) { return new Promise(function (ok) { var c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(ICON, 0, 0, s, s); c.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, 'image/png'); }); }
    var RES = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'], SZ = [48, 72, 96, 144, 192], BAD = /^(in|is|as|if|do|for|fun|val|var|try|new|int|null|true|false|when|else|this|super|class|object|package|return|while|break|continue|throw|catch|final|static|public|private|protected|void|long|short|byte|char|float|double|boolean|default|switch|case|import|native|enum|goto|const|assert|abstract|interface|extends|implements|finally|throws|transient|volatile|synchronized|strictfp|instanceof|typeof|typealias)$/;
    function say(t) { $('ak-s').textContent = t; }
    $('ak-go').onclick = async function () {
        var nama = $('ak-n').value.trim(), pkg = $('ak-p').value.trim(), ver = $('ak-v').value.trim(), vc = Math.max(1, parseInt($('ak-vc').value) || 1), url = '', L = mode === 'local', files = [], ok = $('ak-go');
        if (!nama) {
            say('Isi nama aplikasi dulu.');
            return;
        }
        if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg) || pkg.split('.').some(function (x) { return BAD.test(x); })) {
            say('Package name tidak valid. Contoh: com.nama.aplikasi (huruf kecil, minimal 2 bagian, bukan kata terlarang seperti "in" atau "new").');
            return;
        }
        if (!/^[\w.\-]+$/.test(ver)) {
            say('Versi hanya boleh huruf, angka, titik, dan strip.');
            return;
        }
        var web = [];
        if (L) {
            var src = FILES.slice();
            if (!src.length && $('ak-c').value.trim())
                src = [{ path: 'index.html', data: enc.encode($('ak-c').value) }];
            if (!src.length) {
                say('Pilih file HTML, pilih folder, atau tempel kodenya dulu.');
                return;
            }
            if (!src.some(function (f) { return f.path === 'index.html'; })) {
                var h = src.filter(function (f) { return /\.html?$/i.test(f.path); });
                if (!h.length) {
                    say('Tidak ada file .html di sumber ini.');
                    return;
                }
                src = src.map(function (f) { return f === h[0] ? { path: 'index.html', data: f.data } : f; });
            }
            var tot = 0;
            src.forEach(function (f) { tot += f.data.length; });
            if (tot > 80e6) {
                say('Total ukuran file melebihi 80 MB.');
                return;
            }
            web = src;
            url = 'https://appassets.androidplatform.net/assets/www/index.html';
        }
        else {
            url = $('ak-url').value.trim();
            if (!/^https?:\/\/[^\s"]+$/i.test(url)) {
                say('Isi alamat website yang valid, diawali http:// atau https://');
                return;
            }
        }
        ok.disabled = true;
        say('Membuat proyek...');
        try {
            var P = [], add = function (n, s) { P.push({ name: n, data: typeof s === 'string' ? enc.encode(s) : s }); }, B = 'app/src/main/', perms = ['android.permission.INTERNET'], reqs = [], ct = $('ak-ct').value, cs = $('ak-cs').value;
            if ($('ak-cam').checked) {
                perms.push('android.permission.CAMERA');
                reqs.push('android.permission.CAMERA');
            }
            if ($('ak-mic').checked) {
                perms.push('android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS');
                reqs.push('android.permission.RECORD_AUDIO');
            }
            if ($('ak-loc').checked) {
                perms.push('android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION');
                reqs.push('android.permission.ACCESS_FINE_LOCATION');
            }
            var dlx = $('ak-dl').checked;
            if (dlx)
                perms.push('android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28');
            var flags = [];
            if ($('ak-kp').checked)
                flags.push('        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)');
            if ($('ak-sc').checked)
                flags.push('        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)');
            var fs = $('ak-fs').checked ? '        WindowInsetsControllerCompat(window, web).apply { hide(WindowInsetsCompat.Type.systemBars()); systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE }' : '';
            var kt = KT.replace('__PKG__', pkg).replace('__FLAGS__', flags.join('\n')).replace('__FS__', fs).replace('__PERMS__', reqs.map(function (r) { return '"' + r + '"'; }).join(', ')).split('__DL__').join(String(dlx)).split('__ZM__').join(String($('ak-zm').checked)).replace('__LOCAL__', String(L)).replace('__URL__', function () { return ks(url); });
            kt = kt.replace('if (!false || u.host', 'if (!false || u.host');
            add('settings.gradle', "pluginManagement {\n    repositories { google(); mavenCentral(); gradlePluginPortal() }\n}\ndependencyResolutionManagement {\n    repositories { google(); mavenCentral() }\n}\nrootProject.name = 'App'\ninclude ':app'\n");
            add('build.gradle', "plugins {\n    id 'com.android.application' version '8.5.2' apply false\n    id 'org.jetbrains.kotlin.android' version '1.9.24' apply false\n}\n");
            add('gradle.properties', 'org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nandroid.nonTransitiveRClass=true\n');
            add('.gitignore', '.gradle/\nbuild/\nlocal.properties\n.idea/\n*.iml\n');
            add('app/build.gradle', "plugins {\n    id 'com.android.application'\n    id 'org.jetbrains.kotlin.android'\n}\nandroid {\n    namespace '" + pkg + "'\n    compileSdk 34\n    defaultConfig {\n        applicationId '" + pkg + "'\n        minSdk 21\n        targetSdk 34\n        versionCode " + vc + "\n        versionName '" + ver + "'\n    }\n    buildTypes { release { minifyEnabled false } }\n    compileOptions {\n        sourceCompatibility JavaVersion.VERSION_17\n        targetCompatibility JavaVersion.VERSION_17\n    }\n    kotlinOptions { jvmTarget = '17' }\n}\ndependencies {\n    implementation 'androidx.core:core-ktx:1.13.1'\n    implementation 'androidx.appcompat:appcompat:1.7.0'\n    implementation 'androidx.activity:activity-ktx:1.9.0'\n    implementation 'androidx.webkit:webkit:1.11.0'\n}\n");
            add(B + 'AndroidManifest.xml', '<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n' + perms.map(function (p) { return '    <uses-permission android:name="' + p + '" />'; }).join('\n') + '\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <application android:allowBackup="true" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher" android:label="@string/app_name" android:supportsRtl="true" android:theme="@style/AppTheme" android:usesCleartextTraffic="' + (/^http:\/\//i.test(url) ? 'true' : 'false') + '">\n        <activity android:name=".MainActivity" android:exported="true" android:screenOrientation="' + $('ak-o').value + '" android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout|uiMode">\n            <intent-filter>\n                <action android:name="android.intent.action.MAIN" />\n                <category android:name="android.intent.category.LAUNCHER" />\n            </intent-filter>\n        </activity>\n    </application>\n</manifest>\n');
            add(B + 'java/' + pkg.split('.').join('/') + '/MainActivity.kt', kt);
            add(B + 'res/values/strings.xml', '<resources>\n    <string name="app_name">' + ex(nama).replace(/'/g, "\\'") + '</string>\n</resources>\n');
            add(B + 'res/values/colors.xml', '<resources>\n    <color name="theme">' + ct + '</color>\n    <color name="splash">' + cs + '</color>\n</resources>\n');
            add(B + 'res/values/themes.xml', '<resources>\n    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">\n        <item name="android:statusBarColor">@color/theme</item>\n        <item name="android:navigationBarColor">@color/theme</item>\n        <item name="android:windowBackground">@color/splash</item>\n    </style>\n</resources>\n');
            var ic = await Promise.all(SZ.map(ikon));
            RES.forEach(function (r, i) { add(B + 'res/mipmap-' + r + '/ic_launcher.png', ic[i]); });
            web.forEach(function (f) { add(B + 'assets/www/' + f.path, f.data); });
            add('.github/workflows/build-apk.yml', WF);
            add('README.txt', 'Proyek Android (WebView) dibuat oleh Zelora Tools.\nAplikasi: ' + nama + '\nPackage: ' + pkg + '\n\nBuild: buka folder ini di Android Studio lalu Build > Build APK(s), atau pakai GitHub Actions (workflow sudah ada di .github/workflows).\n' + (L ? 'Isi web ada di app/src/main/assets/www/. Ganti file di sana lalu build ulang.\n' : 'Aplikasi memuat: ' + url + '\n'));
            dl(ZN, zip(P));
            $('ak-y').value = WF;
            $('ak-done').hidden = false;
            say('Selesai! ' + P.length + ' file dibuat dan proyek-apk.zip diunduh.');
            $('ak-done').scrollIntoView({ behavior: 'smooth' });
        }
        catch (e) {
            say('Gagal membuat proyek: ' + (e.message || e));
        }
        ok.disabled = false;
    };
    $('ak-yc').onclick = function () { try {
        navigator.clipboard.writeText(WF).then(function () { say('Workflow disalin.'); }, function () { $('ak-y').select(); say('Salin manual: teks sudah dipilih.'); });
    }
    catch (e) {
        $('ak-y').select();
    } };
    $('ak-yd').onclick = function () { dl('build-apk.yml', new Blob([WF], { type: 'text/yaml' })); };
})();
