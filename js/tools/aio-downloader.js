"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var API = 'https://api.nexadev.my.id/api/aio?url=';
    var tab = $('t-aio'), pan = $('p-aio');
    if (!tab || !pan)
        return;
    var input = $('aio-url'), go = $('aio-go'), info = $('aio-info');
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
    function pick(o, keys) { if (!o || typeof o !== 'object')
        return; for (var i = 0; i < keys.length; i++) {
        var v = o[keys[i]];
        if (v !== undefined && v !== null && v !== '')
            return v;
    } }
    var EXT = /\.(mp4|webm|mov|m4v|mp3|m4a|aac|wav|ogg|jpe?g|png|webp|gif)(\?|#|$)/i;
    function kindOf(key, url) {
        var k = String(key).toLowerCase(), u = url.toLowerCase();
        if (/\.(mp3|m4a|aac|wav|ogg)(\?|#|$)/.test(u) || /audio|music|mp3|sound|song/.test(k))
            return 'audio';
        if (/\.(mp4|webm|mov|m4v)(\?|#|$)/.test(u) || /video|mp4|nowm|wm|play|hd|sd/.test(k))
            return 'video';
        if (/\.(jpe?g|png|webp|gif)(\?|#|$)/.test(u) || /image|img|photo|pic|cover|thumb/.test(k))
            return 'image';
        return 'file';
    }
    function collect(n, path, out, seen) {
        if (n == null)
            return;
        if (typeof n === 'string') {
            if (/^https?:\/\/\S+$/i.test(n) && !seen[n]) {
                seen[n] = 1;
                out.push({ url: n, path: path });
            }
            return;
        }
        if (Array.isArray(n)) {
            n.forEach(function (x, i) { collect(x, path + (path ? '.' : '') + (i + 1), out, seen); });
            return;
        }
        if (typeof n === 'object') {
            for (var k in n)
                collect(n[k], path ? path + '.' + k : k, out, seen);
        }
    }
    function label(m, i) {
        var parts = m.path.split('.').filter(function (p) { return !/^\d+$/.test(p) && !/^(data|result|results|response|medias?|links?|urls?)$/i.test(p); });
        var l = parts.slice(-2).join(' ') || ('file ' + (i + 1));
        return l.charAt(0).toUpperCase() + l.slice(1);
    }
    function fileExt(url, kind) {
        var m = url.match(EXT);
        if (m)
            return m[1].toLowerCase().replace('jpeg', 'jpg');
        return kind === 'audio' ? 'mp3' : kind === 'video' ? 'mp4' : kind === 'image' ? 'jpg' : 'bin';
    }
    async function save(m, i, btn) {
        var old = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Mengunduh…';
        try {
            var r = await fetch(m.url);
            if (!r.ok)
                throw 0;
            var b = await r.blob(), a = document.createElement('a');
            a.href = URL.createObjectURL(b);
            a.download = 'aio-' + (i + 1) + '.' + fileExt(m.url, m.kind);
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }
        catch (e) {
            window.open(m.url, '_blank', 'noopener');
        }
        finally {
            btn.disabled = false;
            btn.textContent = old;
        }
    }
    function render(j, src) {
        $('aio-raw').textContent = JSON.stringify(j, null, 2);
        var d = j && (j.data !== undefined ? j.data : (j.result !== undefined ? j.result : j.results));
        if (d === undefined)
            d = j;
        var o = (d && !Array.isArray(d) && typeof d === 'object') ? d : {};
        var au = pick(o, ['author', 'user', 'owner', 'creator']) || pick(j, ['author', 'user']);
        var by = typeof au === 'string' ? au : (pick(au, ['nickname', 'name', 'full_name', 'username', 'unique_id']) || '');
        var title = pick(o, ['title', 'caption', 'desc', 'description', 'text', 'name']) || pick(j, ['title']) || 'Hasil';
        var all = [];
        collect(d, '', all, {});
        var thumb = '';
        var media = [];
        all.forEach(function (m) {
            if (m.url === src)
                return;
            if (/avatar|profile|icon|logo/i.test(m.path))
                return;
            m.kind = kindOf(m.path, m.url);
            if (m.kind === 'file' && !/download|url|link|src|media|play/i.test(m.path))
                return;
            if (m.kind === 'image' && /cover|thumb/i.test(m.path) && !thumb)
                thumb = m.url;
            media.push(m);
        });
        $('aio-ttl').textContent = String(typeof title === 'string' ? title : JSON.stringify(title)).slice(0, 110);
        $('aio-by').textContent = typeof by === 'string' ? by : '';
        var th = $('aio-th');
        th.src = thumb || (media.filter(function (m) { return m.kind === 'image'; })[0] || {}).url || '';
        th.style.display = th.src ? 'block' : 'none';
        var grid = $('aio-grid');
        grid.textContent = '';
        media.forEach(function (m, i) {
            var card = document.createElement('article');
            card.className = 'aio-card';
            var pv = document.createElement('div');
            pv.className = 'aio-pv';
            if (m.kind === 'video') {
                var v = document.createElement('video');
                v.src = m.url;
                v.controls = true;
                v.playsInline = true;
                v.preload = 'metadata';
                pv.append(v);
            }
            else if (m.kind === 'audio') {
                var a = document.createElement('audio');
                a.src = m.url;
                a.controls = true;
                a.preload = 'none';
                pv.append(a);
            }
            else if (m.kind === 'image') {
                var im = document.createElement('img');
                im.src = m.url;
                im.alt = '';
                im.loading = 'lazy';
                im.referrerPolicy = 'no-referrer';
                im.onerror = function () { pv.textContent = 'Pratinjau tidak tersedia'; };
                pv.append(im);
            }
            else
                pv.textContent = 'File';
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = ({ video: 'Video', audio: 'Audio', image: 'Gambar', file: 'File' })[m.kind] + ' · ' + label(m, i);
            b.onclick = function () { save(m, i, b); };
            card.append(pv, b);
            grid.append(card);
        });
        $('aio-res').hidden = false;
        if (!media.length)
            say('Tidak ada media di respons. Cek respons mentah di bawah.', true);
        else
            say('Berhasil! ' + media.length + ' file tersedia.');
        $('aio-res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('aio-paste').onclick = async function () {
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
            say('Masukkan link dulu.', true);
            input.focus();
            return;
        }
        if (!validUrl(u)) {
            say('Link tidak valid. Harus diawali http:// atau https://', true);
            return;
        }
        go.disabled = true;
        go.textContent = 'Memproses…';
        $('aio-res').hidden = true;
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
                throw new Error((typeof j.message === 'string' && j.message) || (typeof j.error === 'string' && j.error) || ('HTTP ' + res.status));
            render(j, u);
        }
        catch (e) {
            say('Gagal: ' + (e.message || 'kesalahan jaringan') + '. Kalau diblokir browser, API perlu mengizinkan CORS.', true);
        }
        finally {
            go.disabled = false;
            go.textContent = 'Proses';
        }
    };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go.click(); });
})();
