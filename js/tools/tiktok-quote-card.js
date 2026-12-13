"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var API = 'https://api.nexadev.my.id/ttqc';
    var tab = $('t-ttq'), pan = $('p-ttq');
    if (!tab || !pan)
        return;
    var file = $('ttq-file'), urlIn = $('ttq-url'), nameIn = $('ttq-name'), textIn = $('ttq-text'), go = $('ttq-go'), info = $('ttq-info'), pv = $('ttq-pv'), img = $('ttq-img'), dl = $('ttq-dl'), op = $('ttq-open');
    var busy = false, resBlob = null, resUrl = '', objUrl = '', ext = 'png';
    function say(t, bad) { info.textContent = t; info.classList.toggle('err', !!bad); }
    tab.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        pan.hidden = false;
        tab.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (t && t !== tab) {
            pan.hidden = true;
            tab.setAttribute('aria-selected', 'false');
        }
    }, true);
    function validUrl(u) { try {
        var x = new URL(u);
        return /^https?:$/.test(x.protocol);
    }
    catch (e) {
        return false;
    } }
    function findImg(n) {
        if (typeof n === 'string')
            return /^https?:\/\/\S+$/i.test(n) ? n : null;
        if (Array.isArray(n)) {
            for (var i = 0; i < n.length; i++) {
                var r = findImg(n[i]);
                if (r)
                    return r;
            }
            return null;
        }
        if (n && typeof n === 'object') {
            var keys = ['url', 'result', 'image', 'output', 'link', 'data', 'download', 'hasil'];
            for (var k = 0; k < keys.length; k++) {
                if (keys[k] in n) {
                    var r2 = findImg(n[keys[k]]);
                    if (r2)
                        return r2;
                }
            }
            for (var key in n) {
                var r3 = findImg(n[key]);
                if (r3)
                    return r3;
            }
        }
        return null;
    }
    async function upload(f) {
        var fd = new FormData();
        fd.append('reqtype', 'fileupload');
        fd.append('fileToUpload', f, f.name || 'foto.png');
        var r;
        try {
            r = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: fd });
        }
        catch (e) {
            throw new Error('Upload ke Catbox gagal atau diblokir peramban. Coba tempel link foto langsung.');
        }
        var t = (await r.text()).trim();
        if (!r.ok || !/^https?:\/\//.test(t))
            throw new Error('Catbox menolak: ' + t.slice(0, 120));
        return t;
    }
    function extOf(type) { return /jpe?g/.test(type) ? 'jpg' : /webp/.test(type) ? 'webp' : 'png'; }
    function show(blob, u) {
        resBlob = blob;
        resUrl = u || '';
        ext = extOf(blob.type || '');
        if (objUrl)
            URL.revokeObjectURL(objUrl);
        objUrl = URL.createObjectURL(blob);
        img.src = objUrl;
        pv.hidden = false;
        dl.disabled = false;
        op.disabled = false;
    }
    go.onclick = async function () {
        if (busy)
            return;
        var src = urlIn.value.trim(), f = file.files && file.files[0], nm = nameIn.value.trim(), tx = textIn.value.trim();
        if (!f && !src) {
            say('Pilih foto profil atau tempel link foto dulu.', true);
            return;
        }
        if (!f && !validUrl(src)) {
            say('Link foto tidak valid. Harus diawali http:// atau https://', true);
            return;
        }
        if (!nm) {
            say('Isi nama dulu.', true);
            nameIn.focus();
            return;
        }
        if (!tx) {
            say('Isi teks kutipan dulu.', true);
            textIn.focus();
            return;
        }
        busy = true;
        go.disabled = true;
        dl.disabled = true;
        op.disabled = true;
        try {
            if (f) {
                if (f.size > 20 * 1048576)
                    throw new Error('Ukuran foto maksimal 20 MB.');
                say('Mengunggah foto…');
                src = await upload(f);
            }
            say('Membuat kartu…');
            var q = API + '?url=' + encodeURIComponent(src) + '&name=' + encodeURIComponent(nm) + '&text=' + encodeURIComponent(tx);
            var r;
            try {
                r = await fetch(q);
            }
            catch (e) {
                throw new Error('API tidak bisa dijangkau. Cek internet kamu, atau buka file ini lewat browser.');
            }
            if (!r.ok)
                throw new Error('API error (HTTP ' + r.status + ').');
            var ct = (r.headers.get('content-type') || '').toLowerCase();
            if (ct.indexOf('image/') === 0) {
                show(await r.blob(), '');
                say('Selesai. Kartu berhasil dibuat.');
                return;
            }
            var txt = await r.text(), j = null;
            try {
                j = JSON.parse(txt);
            }
            catch (e) { }
            var out = j ? findImg(j) : (/^https?:\/\/\S+$/.test(txt.trim()) ? txt.trim() : null);
            if (!out)
                throw new Error('API tidak mengembalikan gambar. Respons: ' + txt.slice(0, 140));
            say('Mengambil hasil…');
            try {
                var rr = await fetch(out);
                if (!rr.ok)
                    throw 0;
                show(await rr.blob(), out);
            }
            catch (e) {
                img.src = out;
                pv.hidden = false;
                resBlob = null;
                resUrl = out;
                dl.disabled = false;
                op.disabled = false;
            }
            say('Selesai. Kartu berhasil dibuat.');
        }
        catch (e) {
            say(e.message || 'Terjadi kesalahan.', true);
        }
        finally {
            busy = false;
            go.disabled = false;
        }
    };
    dl.onclick = function () {
        if (!resBlob && !resUrl)
            return;
        if (!resBlob) {
            window.open(resUrl, '_blank', 'noopener');
            return;
        }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(resBlob);
        a.download = 'tiktok-quote-card.' + ext;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    };
    op.onclick = function () { var u = resUrl || objUrl; if (u)
        window.open(u, '_blank', 'noopener'); };
})();
