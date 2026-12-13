"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-yt'), TAB = $('t-yt'), busy = false;
    function say(t) { $('yt-s').textContent = t; }
    function slug(t) { return (t || 'video').replace(/[\\/:*?"<>|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'video'; }
    function dur(n) { n = +n || 0; var h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); }
    $('yt-pa').onclick = async function () {
        try {
            var t = await navigator.clipboard.readText();
            if (t) {
                $('yt-u').value = t.trim();
                say('Link ditempel.');
            }
        }
        catch (e) {
            say('Tidak bisa membaca clipboard. Tempel manual di kolom.');
        }
    };
    $('yt-go').onclick = async function () {
        if (busy)
            return;
        var u = $('yt-u').value.trim();
        if (!/^https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(u)) {
            say('Tempel link YouTube lengkap, misalnya https://youtu.be/...');
            return;
        }
        busy = true;
        $('yt-go').disabled = true;
        $('yt-card').hidden = true;
        say('Mengambil data video...');
        var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 40000);
        try {
            var r = await fetch('/api/yt?url=' + encodeURIComponent(u), { cache: 'no-store', signal: ctl.signal });
            var j = await r.json().catch(function () { return null; });
            if (!j)
                throw new Error('Server unduhan (/api/yt) belum terpasang atau tidak merespons. Pasang file api/yt.js di Vercel lalu deploy ulang.');
            if (!r.ok || j.error)
                throw new Error(j && j.error || 'Gagal mengambil video.');
            $('yt-th').src = j.thumb || '';
            $('yt-ti').textContent = j.title || 'Video YouTube';
            $('yt-me').textContent = [j.author, j.seconds ? dur(j.seconds) : ''].filter(Boolean).join(' • ');
            var out = $('yt-out');
            out.textContent = '';
            (j.items || []).forEach(function (it) {
                var a = document.createElement('a');
                a.className = 'lk';
                a.href = '/api/yt?dl=1&url=' + encodeURIComponent(u) + '&itag=' + encodeURIComponent(it.itag) + '&n=' + encodeURIComponent(slug(j.title));
                a.download = slug(j.title) + '.' + it.ext;
                a.textContent = (it.audio ? '' : '') + it.label + ' (.' + it.ext + ')';
                a.style.cssText = 'display:block;text-align:center;padding:12px;border-radius:12px;text-decoration:none;font-weight:700';
                out.appendChild(a);
            });
            if (!out.children.length)
                throw new Error('Tidak ada format yang bisa diunduh dari video ini.');
            $('yt-card').hidden = false;
            say('Pilih format di bawah. Unduhan dimulai setelah server selesai menyiapkan file.');
        }
        catch (e) {
            say(e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : (e.message || String(e)));
        }
        clearTimeout(tm);
        busy = false;
        $('yt-go').disabled = false;
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-yt')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
