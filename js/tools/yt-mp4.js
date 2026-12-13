"use strict";
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var API = 'https://api.nexadev.my.id/api/ytmp4', API3 = 'https://api.nexadev.my.id/api/ytmp3';
    var QV = [['144p', '144p'], ['240p', '240p'], ['360p', '360p'], ['480p', '480p'], ['720p', '720p (HD)'], ['1080p', '1080p (Full HD)']], QA = [['64', '64 kbps'], ['128', '128 kbps'], ['192', '192 kbps'], ['256', '256 kbps'], ['320', '320 kbps']];
    function fillQ() {
        var a = $('ym-f').value === 'audio', L = a ? QA : QV, d = a ? '128' : '720p', q = $('ym-q');
        q.textContent = '';
        L.forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; if (x[0] === d)
            o.selected = true; q.appendChild(o); });
    }
    $('ym-f').onchange = fillQ;
    fillQ();
    var input = $('ym-url'), go = $('ym-go'), info = $('ym-info');
    if (!input || !go)
        return;
    var MEDIA = /^https?:\/\/\S+$/i;
    function say(t, bad) { info.textContent = t; info.classList.toggle('err', !!bad); }
    function pick(o, keys) { if (!o || typeof o !== 'object')
        return; for (var i = 0; i < keys.length; i++) {
        var v = o[keys[i]];
        if (v !== undefined && v !== null && v !== '')
            return v;
    } }
    function validYt(u) { try {
        var x = new URL(u);
        return /^https?:$/.test(x.protocol) && /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(x.hostname);
    }
    catch (e) {
        return false;
    } }
    function dur(v) { if (v === undefined || v === null || v === '')
        return ''; if (typeof v === 'string' && /[:a-z]/i.test(v))
        return v; var s = +v; if (isNaN(s))
        return String(v); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), c = Math.floor(s % 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(c).padStart(2, '0'); }
    function slug(t) { return String(t || 'youtube').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'youtube'; }
    function findDl(n, depth) {
        if (depth > 6 || n == null)
            return;
        if (typeof n === 'string')
            return;
        if (Array.isArray(n)) {
            for (var i = 0; i < n.length; i++) {
                var r = findDl(n[i], depth + 1);
                if (r)
                    return r;
            }
            return;
        }
        if (typeof n === 'object') {
            var u = pick(n, ['download', 'download_url', 'downloadUrl', 'dl', 'url', 'link', 'mp4', 'file']);
            if (typeof u === 'string' && MEDIA.test(u))
                return u;
            var ks = Object.keys(n);
            for (var k = 0; k < ks.length; k++) {
                var r2 = findDl(n[ks[k]], depth + 1);
                if (r2)
                    return r2;
            }
        }
    }
    function row(t, k, v) { var r = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = k; b.textContent = String(v); r.append(a, b); t.appendChild(r); }
    function render(j, q, aud) {
        var d = j.data !== undefined ? j.data : (j.result !== undefined ? j.result : (j.results !== undefined ? j.results : j));
        var o = (d && !Array.isArray(d) && typeof d === 'object') ? d : {};
        $('ym-raw').textContent = JSON.stringify(j, null, 2);
        var url = findDl(d, 0);
        if (!url)
            throw new Error('API tidak mengirim link unduhan. Cek respons mentah.');
        var title = pick(o, ['title', 'name']) || pick(j, ['title']) || 'YouTube Video';
        var thumb = pick(o, ['thumbnail', 'thumb', 'image', 'cover']) || pick(j, ['thumbnail', 'thumb']);
        var th = $('ym-th');
        th.textContent = '';
        var hasT = typeof thumb === 'string' && MEDIA.test(thumb);
        if (aud) {
            th.style.aspectRatio = 'auto';
            th.style.background = 'transparent';
            th.style.padding = '12px';
            th.style.gap = '10px';
            th.style.alignContent = 'center';
            if (hasT) {
                var im = document.createElement('img');
                im.src = thumb;
                im.referrerPolicy = 'no-referrer';
                im.style.cssText = 'width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px';
                th.appendChild(im);
            }
            var au = document.createElement('audio');
            au.src = url;
            au.controls = true;
            au.preload = 'metadata';
            au.style.width = '100%';
            th.appendChild(au);
        }
        else {
            th.style.aspectRatio = '';
            th.style.background = '';
            th.style.padding = '';
            th.style.gap = '';
            th.style.alignContent = '';
            var v = document.createElement('video');
            v.src = url;
            v.controls = true;
            v.playsInline = true;
            v.preload = 'metadata';
            if (hasT)
                v.poster = thumb;
            v.onerror = function () { th.textContent = ''; if (hasT) {
                var im2 = document.createElement('img');
                im2.src = thumb;
                im2.referrerPolicy = 'no-referrer';
                th.appendChild(im2);
            }
            else
                th.textContent = 'Pratinjau tidak tersedia'; };
            th.appendChild(v);
        }
        $('ym-ttl').textContent = String(title).slice(0, 120);
        var ch = pick(o, ['author', 'channel', 'uploader', 'channelTitle']);
        $('ym-sub').textContent = typeof ch === 'string' ? ch : (pick(ch, ['name', 'title']) || '');
        var meta = $('ym-meta');
        meta.textContent = '';
        var rows = [['Kualitas', pick(o, ['quality', 'resolution', 'bitrate']) || pick(j, ['quality']) || (aud ? q + ' kbps' : q)], ['Format', aud ? 'mp3' : (pick(o, ['format', 'ext']) || 'mp4')], ['Durasi', dur(pick(o, ['duration', 'lengthSeconds', 'length']))], ['Ukuran', pick(o, ['size', 'filesize', 'fileSize'])]];
        rows.forEach(function (r) { if (r[1] !== undefined && r[1] !== '' && r[1] !== null)
            row(meta, r[0], typeof r[1] === 'object' ? JSON.stringify(r[1]) : r[1]); });
        meta.style.display = meta.childNodes.length ? 'block' : 'none';
        var a = $('ym-dl');
        a.href = url;
        a.setAttribute('download', slug(title) + (aud ? '.mp3' : '.mp4'));
        a.textContent = aud ? 'Unduh MP3' : 'Unduh MP4';
        $('ym-res').hidden = false;
        say('Berhasil! Ketuk Unduh MP4.');
        $('ym-res').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    $('ym-paste').onclick = async function () {
        try {
            input.value = (await navigator.clipboard.readText()).trim();
            say(input.value ? 'Link ditempel.' : 'Clipboard kosong.');
        }
        catch (e) {
            say('Clipboard tidak bisa dibaca. Tempel manual ke kolom.', true);
        }
    };
    go.onclick = async function () {
        var u = input.value.trim(), q = $('ym-q').value, aud = $('ym-f').value === 'audio';
        if (!u) {
            say('Masukkan link YouTube dulu.', true);
            input.focus();
            return;
        }
        if (!validYt(u)) {
            say('Link harus dari youtube.com atau youtu.be.', true);
            return;
        }
        go.disabled = true;
        go.innerHTML = '<span class="ym-spin"></span>Memproses…';
        $('ym-res').hidden = true;
        say('Menghubungkan ke API… (bisa beberapa detik)');
        var eu = encodeURIComponent(u);
        var tries = aud ? [API + '?url=' + eu + '&type=audio&quality=' + q + 'kbps', API + '?url=' + eu + '&type=audio&quality=' + q, API3 + '?url=' + eu + '&quality=' + q, API3 + '?url=' + eu]
            : [API + '?url=' + eu + '&type=video&quality=' + encodeURIComponent(q)];
        var lastErr = '';
        for (var i = 0; i < tries.length; i++) {
            try {
                if (i > 0)
                    say('Mencoba endpoint alternatif (' + i + '/' + (tries.length - 1) + ')…');
                var res = await fetch(tries[i], { cache: 'no-store' });
                var txt = await res.text(), j;
                try {
                    j = JSON.parse(txt);
                }
                catch (e) {
                    throw new Error('Respons bukan JSON.');
                }
                if (!res.ok || j.status === false || j.success === false || j.error)
                    throw new Error(j.message || j.error || ('HTTP ' + res.status));
                render(j, q, aud);
                lastErr = '';
                break;
            }
            catch (e) {
                lastErr = e.message || 'kesalahan jaringan';
            }
        }
        if (lastErr)
            say('Gagal: ' + lastErr + ' Kalau diblokir browser, API perlu mengizinkan CORS.', true);
        go.disabled = false;
        go.textContent = 'Proses';
    };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go.click(); });
    document.addEventListener('click', function (e) {
        var tab = e.target.closest && e.target.closest('#t-ym');
        if (!tab)
            return;
        document.querySelectorAll('main>section').forEach(function (sec) { sec.hidden = true; });
        document.querySelectorAll('[role=tab]').forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-ym').hidden = false;
        tab.setAttribute('aria-selected', 'true');
    });
})();
