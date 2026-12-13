"use strict";
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var API = 'https://api.nexadev.my.id/api/ampreset?url=';
    var input = $('ar-url'), go = $('ar-go'), info = $('ar-info');
    if (!input || !go)
        return;
    function say(t, bad) { info.textContent = t; info.classList.toggle('err', !!bad); }
    function validTt(u) { try {
        var x = new URL(u);
        return /^https?:$/.test(x.protocol) && /(^|\.)tiktok\.com$/i.test(x.hostname);
    }
    catch (e) {
        return false;
    } }
    function copy(t, btn) {
        var done = function () { var o = btn.textContent; btn.textContent = 'Tersalin'; setTimeout(function () { btn.textContent = o; }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(t).then(done, fb);
        }
        else
            fb();
        function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try {
            document.execCommand('copy');
            done();
        }
        catch (e) {
            btn.textContent = 'Gagal';
        } ta.remove(); }
    }
    function walk(n, key, urls, facts, seen, depth) {
        if (n == null || depth > 7)
            return;
        if (typeof n === 'string') {
            var m = n.match(/https?:\/\/[^\s"'<>]+/g);
            if (m) {
                m.forEach(function (u) { if (!seen[u]) {
                    seen[u] = 1;
                    urls.push({ u: u, k: key || 'link' });
                } });
            }
            else if (n.length <= 140 && key)
                facts.push([key, n]);
            return;
        }
        if (typeof n === 'number' || typeof n === 'boolean') {
            if (key)
                facts.push([key, String(n)]);
            return;
        }
        if (Array.isArray(n)) {
            n.forEach(function (x, i) { walk(x, key, urls, facts, seen, depth + 1); });
            return;
        }
        if (typeof n === 'object')
            Object.keys(n).forEach(function (k) { walk(n[k], k, urls, facts, seen, depth + 1); });
    }
    function labelKey(k) { var m = { url: 'Link', link: 'Link', preset: 'Preset', download: 'Unduh', cover: 'Cover', thumbnail: 'Thumbnail', video: 'Video', title: 'Judul', author: 'Penulis' }; return m[String(k).toLowerCase()] || String(k); }
    function render(j) {
        var d = (j.data !== undefined ? j.data : (j.result !== undefined ? j.result : (j.results !== undefined ? j.results : j)));
        $('ar-raw').textContent = JSON.stringify(j, null, 2);
        var urls = [], facts = [];
        walk(d, '', urls, facts, {}, 0);
        var skip = { status: 1, success: 1, code: 1, creator: 1, error: 1 };
        var meta = $('ar-meta');
        meta.textContent = '';
        facts.filter(function (f) { return !skip[String(f[0]).toLowerCase()]; }).slice(0, 8).forEach(function (f) {
            var r = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b');
            a.textContent = labelKey(f[0]);
            b.textContent = f[1];
            r.append(a, b);
            meta.appendChild(r);
        });
        meta.style.display = meta.childNodes.length ? 'block' : 'none';
        var box = $('ar-links');
        box.textContent = '';
        var isMain = function (x) { return /alightmotion|alight\.link|preset/i.test(x.u + ' ' + x.k); };
        urls.sort(function (a, b) { return (isMain(b) ? 1 : 0) - (isMain(a) ? 1 : 0); });
        urls.forEach(function (x, i) {
            var c = document.createElement('div');
            c.className = 'ar-link' + (i === 0 && isMain(x) ? ' main' : '');
            var sm = document.createElement('small');
            sm.textContent = labelKey(x.k);
            var code = document.createElement('code');
            code.textContent = x.u;
            var bt = document.createElement('div');
            bt.className = 'ar-btns';
            var cp = document.createElement('button');
            cp.type = 'button';
            cp.textContent = 'Salin';
            cp.onclick = function () { copy(x.u, cp); };
            var op = document.createElement('a');
            op.href = x.u;
            op.target = '_blank';
            op.rel = 'noopener noreferrer';
            op.textContent = 'Buka';
            op.className = 'alt';
            bt.append(cp, op);
            c.append(sm, code, bt);
            box.appendChild(c);
        });
        $('ar-res').hidden = false;
        if (!urls.length && !meta.childNodes.length)
            say('Respons kosong. Cek respons mentah di bawah.', true);
        else
            say('Berhasil.');
        $('ar-res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('ar-paste').onclick = async function () {
        try {
            input.value = (await navigator.clipboard.readText()).trim();
            say(input.value ? 'Link ditempel.' : 'Clipboard kosong.');
        }
        catch (e) {
            say('Clipboard tidak bisa dibaca. Tempel manual ke kolom.', true);
        }
    };
    go.onclick = async function () {
        var u = input.value.trim();
        if (!u) {
            say('Masukkan link TikTok dulu.', true);
            input.focus();
            return;
        }
        if (!validTt(u)) {
            say('Link harus dari tiktok.com (termasuk vt.tiktok.com / vm.tiktok.com).', true);
            return;
        }
        go.disabled = true;
        go.innerHTML = '<span class="pn-spin"></span>Memproses…';
        $('ar-res').hidden = true;
        say('Menghubungkan ke API…');
        try {
            var res = await fetch(API + encodeURIComponent(u), { cache: 'no-store' });
            var txt = await res.text(), j;
            try {
                j = JSON.parse(txt);
            }
            catch (e) {
                throw new Error('Respons bukan JSON.');
            }
            if (!res.ok || j.status === false || j.success === false || j.error)
                throw new Error(j.message || j.error || ('HTTP ' + res.status));
            render(j);
        }
        catch (e) {
            say('Gagal: ' + (e.message || 'kesalahan jaringan') + ' Kalau diblokir browser, API perlu mengizinkan CORS.', true);
        }
        finally {
            go.disabled = false;
            go.textContent = 'Proses';
        }
    };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go.click(); });
    document.addEventListener('click', function (e) {
        var tab = e.target.closest && e.target.closest('#t-apr');
        if (!tab)
            return;
        document.querySelectorAll('main>section').forEach(function (sec) { sec.hidden = true; });
        document.querySelectorAll('[role=tab]').forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-apr').hidden = false;
        tab.setAttribute('aria-selected', 'true');
    });
})();
