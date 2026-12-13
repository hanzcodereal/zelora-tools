"use strict";
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var API = 'https://api.nexadev.my.id/am/send/';
    var KEY = 'hz_am_key', keyEl = $('ap-key'), mail = $('ap-mail'), go = $('ap-go'), info = $('ap-info'), save = $('ap-save');
    if (!keyEl || !go)
        return;
    function say(t, c) { info.textContent = t; info.className = c || ''; }
    function pick(o, k) { if (!o || typeof o !== 'object')
        return; for (var i = 0; i < k.length; i++) {
        var v = o[k[i]];
        if (v !== undefined && v !== null && v !== '')
            return v;
    } }
    try {
        var sv = localStorage.getItem(KEY);
        if (sv) {
            keyEl.value = sv;
            save.checked = true;
        }
    }
    catch (e) { }
    $('ap-eye').onclick = function () { keyEl.type = keyEl.type === 'password' ? 'text' : 'password'; };
    function show(ok, title, msg, raw) {
        $('ap-res').hidden = false;
        $('ap-box').className = 'ap-box ' + (ok ? 'ok' : 'bad');
        $('ap-t').textContent = title;
        $('ap-m').textContent = msg || '';
        $('ap-raw').textContent = raw || '';
    }
    go.onclick = async function () {
        var k = keyEl.value.trim(), m = mail.value.trim();
        if (!k) {
            say('Isi API key dulu.', 'err');
            keyEl.focus();
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) {
            say('Format email tidak valid.', 'err');
            mail.focus();
            return;
        }
        try {
            if (save.checked)
                localStorage.setItem(KEY, k);
            else
                localStorage.removeItem(KEY);
        }
        catch (e) { }
        go.disabled = true;
        go.innerHTML = '<span class="pn-spin"></span>Mengirim…';
        $('ap-res').hidden = true;
        say('Menghubungi API…');
        try {
            var res = await fetch(API + '?key=' + encodeURIComponent(k) + '&email=' + encodeURIComponent(m), { cache: 'no-store' });
            var txt = await res.text(), j = null;
            try {
                j = JSON.parse(txt);
            }
            catch (e) { }
            var raw = j ? JSON.stringify(j, null, 2) : txt.slice(0, 1500);
            var msg = j ? (pick(j, ['message', 'msg', 'result', 'info', 'detail', 'error']) || '') : txt.slice(0, 200);
            if (msg && typeof msg === 'object')
                msg = JSON.stringify(msg);
            var ok = res.ok && !(j && (j.status === false || j.success === false || j.error));
            if (ok) {
                say('Selesai.', 'ok');
                show(true, 'Berhasil dikirim ke ' + m, msg, raw);
            }
            else {
                say('Gagal.', 'err');
                show(false, 'Gagal (HTTP ' + res.status + ')', msg || 'API menolak permintaan.', raw);
            }
        }
        catch (e) {
            say('Gagal terhubung. Kalau diblokir browser, API perlu mengizinkan CORS.', 'err');
            show(false, 'Tidak bisa terhubung', e.message || 'Kesalahan jaringan.', '');
        }
        finally {
            go.disabled = false;
            go.textContent = 'Kirim';
        }
    };
    mail.addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go.click(); });
    document.addEventListener('click', function (e) {
        var tab = e.target.closest && e.target.closest('#t-amp');
        if (!tab)
            return;
        document.querySelectorAll('main>section').forEach(function (sec) { sec.hidden = true; });
        document.querySelectorAll('[role=tab]').forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-amp').hidden = false;
        tab.setAttribute('aria-selected', 'true');
    });
})();
