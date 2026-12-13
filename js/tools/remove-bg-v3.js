"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var API = 'https://api.nexadev.my.id/tools/remove/?url=';
    var tab = $('t-rbv3'), pan = $('p-rbv3');
    if (!tab || !pan)
        return;
    var file = $('rv3-file'), urlIn = $('rv3-url'), go = $('rv3-go'), info = $('rv3-info'), pv = $('rv3-pv'), img = $('rv3-img'), dl = $('rv3-dl'), op = $('rv3-open'), view = $('rv3-view');
    var busy = false, resBlob = null, resUrl = '', objUrl = '', base = 'hasil';
    function say(t, bad) { info.textContent = t; info.classList.toggle('err', !!bad); }
    function openTab() {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        pan.hidden = false;
        tab.setAttribute('aria-selected', 'true');
    }
    tab.addEventListener('click', openTab);
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (t && t !== tab) {
            pan.hidden = true;
            tab.setAttribute('aria-selected', 'false');
        }
    }, true);
    function paint() {
        var v = view.value;
        pv.classList.toggle('checker', v === 'checker');
        pv.style.background = v === 'checker' ? '' : v;
    }
    view.addEventListener('change', paint);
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
            throw new Error('Upload ke Catbox gagal atau diblokir peramban. Coba tempel link gambar langsung.');
        }
        var t = (await r.text()).trim();
        if (!r.ok || !/^https?:\/\//.test(t))
            throw new Error('Catbox menolak: ' + t.slice(0, 120));
        return t;
    }
    async function fetchBlob(u) {
        var r = await fetch(u);
        if (!r.ok)
            throw new Error('Gagal mengambil hasil (HTTP ' + r.status + ').');
        return r.blob();
    }
    function show(blob, u) {
        resBlob = blob;
        resUrl = u || '';
        if (objUrl)
            URL.revokeObjectURL(objUrl);
        objUrl = URL.createObjectURL(blob);
        img.src = objUrl;
        pv.hidden = false;
        paint();
        dl.disabled = false;
        op.disabled = false;
    }
    go.onclick = async function () {
        if (busy)
            return;
        var src = urlIn.value.trim(), f = file.files && file.files[0];
        if (!f && !src) {
            say('Pilih foto atau tempel link gambar dulu.', true);
            return;
        }
        if (!f && !validUrl(src)) {
            say('Link gambar tidak valid. Harus diawali http:// atau https://', true);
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
                base = (f.name || 'foto').replace(/\.[^.]+$/, '');
                say('Mengunggah foto…');
                src = await upload(f);
            }
            else {
                try {
                    base = decodeURIComponent(new URL(src).pathname.split('/').pop()).replace(/\.[^.]+$/, '') || 'hasil';
                }
                catch (e) {
                    base = 'hasil';
                }
            }
            say('Menghapus latar…');
            var r;
            try {
                r = await fetch(API + encodeURIComponent(src));
            }
            catch (e) {
                throw new Error('API tidak bisa dijangkau. Cek internet kamu, atau buka file ini lewat browser.');
            }
            if (!r.ok)
                throw new Error('API error (HTTP ' + r.status + ').');
            var ct = (r.headers.get('content-type') || '').toLowerCase();
            if (ct.indexOf('image/') === 0) {
                show(await r.blob(), '');
                say('Selesai. Latar berhasil dihapus.');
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
                show(await fetchBlob(out), out);
            }
            catch (e) {
                img.src = out;
                pv.hidden = false;
                paint();
                resBlob = null;
                resUrl = out;
                dl.disabled = false;
                op.disabled = false;
            }
            say('Selesai. Latar berhasil dihapus.');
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
        a.download = base + '-nobg.png';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    };
    op.onclick = function () { var u = resUrl || objUrl; if (u)
        window.open(u, '_blank', 'noopener'); };
})();
