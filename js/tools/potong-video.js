"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    function wire(id, secId) {
        var T = $(id), S = $(secId);
        if (!T || !S)
            return;
        T.addEventListener('click', function () {
            [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
            [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
            S.hidden = false;
            T.setAttribute('aria-selected', 'true');
        });
        document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === id)
            return; S.hidden = true; T.setAttribute('aria-selected', 'false'); }, true);
    }
    function save(b, n) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }
    function copy(t, el) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { el.textContent = 'Tersalin ✓'; }, function () { el.textContent = 'Gagal menyalin'; }); }
    (function () {
        var F = $('vt-f');
        if (!F)
            return;
        var V = null, NAME = 'video', st = function (m) { $('vt-st').textContent = m; }, busy = false;
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            NAME = (f.name || 'video').replace(/[.][^.]+$/, '') || 'video';
            V = document.createElement('video');
            V.playsInline = true;
            V.preload = 'auto';
            V.onloadedmetadata = function () { $('vt-e').value = Math.min(V.duration, +$('vt-s').value + 5).toFixed(1); $('vt-go').disabled = false; st('Durasi video: ' + V.duration.toFixed(1) + ' detik'); };
            V.onerror = function () { st('Video tidak bisa dibaca di browser ini.'); };
            V.src = URL.createObjectURL(f);
        };
        $('vt-go').onclick = function () {
            if (!V || busy)
                return;
            if (!V.captureStream && !V.mozCaptureStream) {
                st('Browser ini belum mendukung pemotongan. Pakai Chrome, Edge, atau Firefox.');
                return;
            }
            if (!window.MediaRecorder) {
                st('MediaRecorder tidak tersedia di browser ini.');
                return;
            }
            var t0 = Math.max(0, +$('vt-s').value || 0), t1 = Math.min(V.duration, +$('vt-e').value || 0), rate = +$('vt-x').value, aud = $('vt-m').value === 'a';
            if (t1 - t0 < .2) {
                st('Waktu selesai harus lebih besar dari waktu mulai.');
                return;
            }
            busy = true;
            $('vt-go').disabled = true;
            var done = function (m) { busy = false; $('vt-go').disabled = false; if (m)
                st(m); };
            V.currentTime = t0;
            V.playbackRate = rate;
            V.muted = false;
            V.onseeked = function () {
                V.onseeked = null;
                var cs = (V.captureStream || V.mozCaptureStream).call(V), stream = aud ? new MediaStream(cs.getAudioTracks()) : cs;
                if (aud && !stream.getAudioTracks().length) {
                    done('Video ini tidak punya jalur audio.');
                    return;
                }
                var types = aud ? ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'] : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], mt = '';
                for (var i = 0; i < types.length; i++)
                    if (MediaRecorder.isTypeSupported(types[i])) {
                        mt = types[i];
                        break;
                    }
                var rec, ch = [];
                try {
                    rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined);
                }
                catch (e) {
                    done('Gagal memulai perekaman.');
                    return;
                }
                rec.ondataavailable = function (e) { if (e.data && e.data.size)
                    ch.push(e.data); };
                var fin = false, tick = setInterval(function () { st('Memproses… ' + Math.max(0, Math.round((V.currentTime - t0) / rate)) + ' / ' + Math.round((t1 - t0) / rate) + ' detik (video diputar selama proses)'); if (V.currentTime >= t1 || V.ended)
                    stop(); }, 200);
                function stop() { if (fin)
                    return; fin = true; clearInterval(tick); V.pause(); if (rec.state !== 'inactive')
                    rec.stop(); }
                rec.onstop = function () {
                    var type = (rec.mimeType || mt || 'video/webm').split(';')[0], b = new Blob(ch, { type: type }), ext = type.indexOf('mp4') > -1 ? (aud ? 'm4a' : 'mp4') : 'webm', pv = $('vt-pv'), el = document.createElement(aud ? 'audio' : 'video');
                    el.controls = true;
                    el.src = URL.createObjectURL(b);
                    el.style.cssText = 'display:block;width:100%;max-height:60vh';
                    pv.hidden = false;
                    pv.innerHTML = '';
                    pv.appendChild(el);
                    save(b, NAME + (aud ? '-audio.' : '-potong.') + ext);
                    done('Selesai: ' + (b.size / 1048576).toFixed(2) + ' MB (' + ext + ')');
                };
                rec.start(500);
                V.play().catch(function () { stop(); done('Browser menahan pemutaran. Tap tombolnya lagi.'); });
            };
            if (Math.abs(V.currentTime - t0) < .05)
                V.onseeked();
        };
        wire('t-vtr', 'p-vtr');
    })();
    (function () {
        var M = $('sr-m');
        if (!M)
            return;
        var OUT = '', st = function (m) { $('sr-s').textContent = m; }, p2 = function (n, l) { return ('000' + n).slice(-l); };
        function fmt(ms, sep) { ms = Math.max(0, Math.round(ms)); return p2(Math.floor(ms / 3600000), 2) + ':' + p2(Math.floor(ms / 60000) % 60, 2) + ':' + p2(Math.floor(ms / 1000) % 60, 2) + sep + p2(ms % 1000, 3); }
        var RE = /(\d+):(\d{2}):(\d{2})[,.](\d{1,3})/g;
        function ms(h, m, s, x) { return (+h * 3600 + +m * 60 + +s) * 1000 + +(x + '00').slice(0, 3); }
        M.onchange = function () {
            var m = M.value;
            $('sr-nl').textContent = m === 'mk' ? 'Durasi per baris (detik)' : m === 'sh' ? 'Geser (detik, boleh minus)' : '(tidak dipakai)';
            $('sr-n').value = m === 'mk' ? 2 : 0;
            $('sr-n').disabled = m === 'vt';
            $('sr-o0').disabled = m !== 'mk';
        };
        $('sr-go').onclick = function () {
            var t = $('sr-i').value, m = M.value, n = +$('sr-n').value || 0;
            if (!t.trim()) {
                st('Isi teks atau SRT dulu.');
                return;
            }
            if (m === 'mk') {
                var L = t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean), d = (n > 0 ? n : 2) * 1000, c = (+$('sr-o0').value || 0) * 1000;
                OUT = L.map(function (x, i) { var a = c + i * d; return (i + 1) + '\n' + fmt(a, ',') + ' --> ' + fmt(a + d, ',') + '\n' + x + '\n'; }).join('\n');
                st(L.length + ' subtitle dibuat.');
            }
            else if (m === 'sh') {
                var c2 = 0;
                OUT = t.replace(RE, function (a, h, mi, s, x) { c2++; return fmt(ms(h, mi, s, x) + n * 1000, ','); });
                st(c2 ? c2 + ' penanda waktu digeser ' + n + ' detik.' : 'Tidak ada penanda waktu SRT yang ditemukan.');
            }
            else {
                var c3 = 0;
                OUT = 'WEBVTT\n\n' + t.replace(/\r/g, '').replace(RE, function (a, h, mi, s, x) { c3++; return fmt(ms(h, mi, s, x), '.'); });
                st(c3 ? 'Dikonversi ke VTT.' : 'Tidak ada penanda waktu SRT yang ditemukan.');
            }
            $('sr-o').value = OUT;
        };
        $('sr-cp').onclick = function () { if (OUT)
            copy(OUT, this); };
        $('sr-dl').onclick = function () { if (OUT)
            save(new Blob([OUT], { type: 'text/plain;charset=utf-8' }), M.value === 'vt' ? 'subtitle.vtt' : 'subtitle.srt'); };
        M.onchange();
        wire('t-srt', 'p-srt');
    })();
})();
