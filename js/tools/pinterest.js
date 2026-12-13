"use strict";
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var API = 'https://api.nexadev.my.id/api/pin?url=';
    var input = $('pn-url'), go = $('pn-go'), info = $('pn-info');
    if (!input || !go)
        return;
    var MEDIA = /^https?:\/\/\S+?\.(jpe?g|png|webp|gif|mp4|webm)(\?\S*)?$/i;
    var VID = /\.(mp4|webm)(\?|$)/i;
    function say(t, bad) { info.textContent = t; info.classList.toggle('err', !!bad); }
    function pick(o, keys) { if (!o || typeof o !== 'object')
        return; for (var i = 0; i < keys.length; i++) {
        var v = o[keys[i]];
        if (v !== undefined && v !== null && v !== '')
            return v;
    } }
    function validPin(u) { try {
        var x = new URL(u);
        return /^https?:$/.test(x.protocol) && /(^|\.)(pin\.it|pinterest\.[a-z.]+)$/i.test(x.hostname);
    }
    catch (e) {
        return false;
    } }
    function nice(l) { var m = String(l).toLowerCase(); return (m === 'orig' || m === 'original') ? 'Original' : String(l); }
    function fmtDate(v) { if (!v)
        return ''; var d = new Date(typeof v === 'number' && v < 1e12 ? v * 1000 : v); return isNaN(d) ? String(v) : d.toUTCString().replace('GMT', '+0000'); }
    function collect(n, key, out, seen) {
        if (n == null)
            return;
        if (typeof n === 'string') {
            if (MEDIA.test(n) && !seen[n]) {
                seen[n] = 1;
                out.push({ url: n, label: key || 'file' });
            }
            return;
        }
        if (Array.isArray(n)) {
            n.forEach(function (x) { collect(x, key, out, seen); });
            return;
        }
        if (typeof n === 'object') {
            var u = pick(n, ['url', 'src', 'link', 'download']);
            if (typeof u === 'string' && MEDIA.test(u) && !seen[u]) {
                seen[u] = 1;
                var lb = (n.width && n.height) ? n.width + 'x' + n.height : (pick(n, ['label', 'quality', 'size', 'name']) || key || 'file');
                out.push({ url: u, label: String(lb) });
            }
            Object.keys(n).forEach(function (k) { if (k !== 'url' && k !== 'src')
                collect(n[k], k, out, seen); });
        }
    }
    async function save(url, i, btn) {
        var old = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="pn-spin"></span>';
        var ext = (url.match(/\.(jpe?g|png|webp|gif|mp4|webm)(\?|$)/i) || [0, 'jpg'])[1];
        try {
            var r = await fetch(url);
            if (!r.ok)
                throw 0;
            unduhBlob(await r.blob(), 'pinterest-' + (i + 1) + '.' + ext);
        }
        catch (e) {
            window.open(url, '_blank', 'noopener');
        }
        finally {
            btn.disabled = false;
            btn.innerHTML = old;
        }
    }
    function render(j) {
        var d = (j && (j.data !== undefined ? j.data : (j.result !== undefined ? j.result : j.results)));
        if (d === undefined)
            d = j;
        var info0 = (d && !Array.isArray(d) && typeof d === 'object') ? d : {};
        $('pn-raw').textContent = JSON.stringify(j, null, 2);
        var au = pick(info0, ['author', 'user', 'pinner', 'owner']) || pick(j, ['author', 'user', 'pinner', 'owner']) || '';
        var name = typeof au === 'string' ? au : (pick(au, ['full_name', 'name', 'display_name', 'username']) || '');
        var uname = typeof au === 'object' ? (pick(au, ['username', 'handle']) || '') : '';
        var avatar = typeof au === 'object' ? (pick(au, ['image', 'avatar', 'avatar_url', 'profile_image', 'image_medium_url']) || '') : '';
        var title = pick(info0, ['title', 'name', 'grid_title', 'description']) || pick(j, ['title']) || 'Pinterest';
        var media = [];
        collect(d, '', media, {});
        media = media.filter(function (m) { return m.url !== avatar && !/avatar|profile/i.test(m.label); });
        $('pn-ttl').textContent = String(title).slice(0, 90);
        $('pn-by').textContent = name ? ('' + name + (uname && uname !== name ? ' · @' + String(uname).replace(/^@/, '') : '')) : '';
        var av = $('pn-av');
        av.src = avatar || (media[0] && media[0].url) || '';
        av.style.display = av.src ? 'block' : 'none';
        var type = pick(info0, ['type', 'media_type']) || pick(j, ['type']) || (media.some(function (m) { return VID.test(m.url); }) ? 'video' : 'image');
        var likes = pick(info0, ['likes', 'like_count', 'reaction_count']) || pick(j, ['likes', 'like_count']);
        var cm = pick(info0, ['comments', 'comment_count']) || pick(j, ['comments', 'comment_count']);
        var cr = pick(info0, ['created', 'created_at', 'createdAt', 'date']) || pick(j, ['created', 'created_at']);
        var rows = [['Tipe', type], ['Likes', typeof likes === 'object' ? JSON.stringify(likes) : likes], ['Komentar', typeof cm === 'object' ? JSON.stringify(cm) : cm], ['Dibuat', fmtDate(cr)]]
            .filter(function (r) { return r[1] !== undefined && r[1] !== '' && r[1] !== null; });
        var meta = $('pn-meta');
        meta.textContent = '';
        meta.style.display = rows.length ? 'block' : 'none';
        rows.forEach(function (r) { var row = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = r[0]; b.textContent = String(r[1]); row.append(a, b); meta.appendChild(row); });
        var grid = $('pn-grid');
        grid.textContent = '';
        media.forEach(function (m, i) {
            var card = document.createElement('article');
            card.className = 'pn-card';
            var th = document.createElement('div');
            th.className = 'pn-th';
            if (VID.test(m.url)) {
                var v = document.createElement('video');
                v.src = m.url;
                v.controls = true;
                v.playsInline = true;
                v.preload = 'metadata';
                th.appendChild(v);
            }
            else {
                var im = document.createElement('img');
                im.src = m.url;
                im.alt = 'Pinterest ' + (i + 1);
                im.loading = 'lazy';
                im.referrerPolicy = 'no-referrer';
                im.onerror = function () { th.textContent = 'Pratinjau tidak tersedia'; };
                th.appendChild(im);
            }
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = '' + nice(m.label);
            b.onclick = function () { save(m.url, i, b); };
            card.append(th, b);
            grid.appendChild(card);
        });
        $('pn-res').hidden = false;
        if (!media.length)
            say('Tidak ada media di respons. Cek respons mentah di bawah.', true);
        else
            say('Berhasil! ' + media.length + ' file tersedia.');
        $('pn-res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('pn-paste').onclick = async function () {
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
            say('Masukkan link Pinterest dulu.', true);
            input.focus();
            return;
        }
        if (!validPin(u)) {
            say('Link harus dari pin.it atau pinterest.com.', true);
            return;
        }
        go.disabled = true;
        go.innerHTML = '<span class="pn-spin"></span>Memproses…';
        $('pn-res').hidden = true;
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
            say('Gagal: ' + (e.message || 'kesalahan jaringan') + '. Kalau diblokir browser, API perlu mengizinkan CORS.', true);
        }
        finally {
            go.disabled = false;
            go.textContent = 'Proses';
        }
    };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go.click(); });
    document.addEventListener('click', function (e) {
        var tab = e.target.closest && e.target.closest('#t-pin');
        if (!tab)
            return;
        document.querySelectorAll('main>section').forEach(function (sec) { sec.hidden = true; });
        document.querySelectorAll('[role=tab]').forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-pin').hidden = false;
        tab.setAttribute('aria-selected', 'true');
    });
})();
