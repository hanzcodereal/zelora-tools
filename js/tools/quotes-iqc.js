"use strict";
(function () {
    var g = function (i) { return document.getElementById(i); };
    var SEMUA = ['draw', 'r2s', 'conv', 'r2x', 'bg', 'hd', 'qr', 'dl', 'sl', 'opt', 'mg', 'an', 'qt', 'iqc', 'ai', 'gm'];
    function buka(n) { SEMUA.forEach(function (o) { g('p-' + o).hidden = o !== n; g('t-' + o).setAttribute('aria-selected', String(o === n)); }); if (n === 'iqc')
        gambar(); }
    g('t-qt').onclick = function () { buka('qt'); };
    g('t-iqc').onclick = function () { buka('iqc'); };
    g('t-ai').onclick = function () { buka('ai'); };
    g('t-gm').onclick = function () { buka('gm'); };
    SEMUA.slice(0, 12).forEach(function (n) { g('t-' + n).addEventListener('click', function () { ['qt', 'iqc', 'ai', 'gm'].forEach(function (o) { g('p-' + o).hidden = true; g('t-' + o).setAttribute('aria-selected', 'false'); }); }); });
    var Q = { Motivasi: ['Pelan nggak apa-apa, asal jangan berhenti.', 'Hari ini susah, besok kamu lebih jago.', 'Mulai dulu, rapikan sambil jalan.', 'Gagal itu bahan latihan, bukan vonis.', 'Satu langkah kecil tetap sebuah kemajuan.'],
        Galau: ['Yang ditunggu belum tentu ingat jalan pulang.', 'Aku baik-baik saja, cuma lagi pandai pura-pura.', 'Chat lama masih ada, orangnya yang sudah beda.', 'Rindu itu berat kalau cuma satu arah.', 'Ternyata terbiasa tidak sama dengan melupakan.'],
        Bijak: ['Dengarkan dulu, baru simpulkan.', 'Tenang bukan berarti kalah.', 'Ilmu tumbuh saat dibagikan.', 'Jaga ucapan, bekasnya bisa lama.', 'Bandingkan dirimu dengan dirimu yang kemarin.'],
        Lucu: ['Niat hemat, tapi diskon berkata lain.', 'Aku nggak malas, cuma mode hemat daya.', 'Alarm bunyi, aku negosiasi.', 'Dompetku tipis karena sedang diet.', 'Rencana tidur jam 9, kenyataan jam 9 pagi.'] };
    var last = '';
    window.hzQuote = function (q) { last = q; g('qt-box').textContent = q; };
    g('qt-go').onclick = function () { var l = Q[g('qt-k').value].filter(function (q) { return q !== last; }); last = l[Math.random() * l.length | 0]; var b = g('qt-box'); b.textContent = ''; var i = 0; clearInterval(b.t); b.t = setInterval(function () { b.textContent = last.slice(0, ++i); if (i >= last.length)
        clearInterval(b.t); }, 25); };
    g('qt-copy').onclick = function () { var b = this; if (!last)
        return; if (navigator.clipboard)
        navigator.clipboard.writeText(last).then(function () { b.textContent = 'Tersalin'; }, function () { b.textContent = 'Gagal menyalin'; });
    else
        b.textContent = 'Salin manual dari teks'; };
    g('qt-iqc').onclick = function () { if (!last)
        return; g('iqc-t').value = last; buka('iqc'); };
    var c = g('iqc-c'), x = c.getContext('2d');
    var latar = new Image();
    latar.onload = function () { gambar(); };
    latar.src = 'assets/img/iqc-background.jpg';
    function kotak(a, b, w, h, r, f) { x.fillStyle = f; x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); }
    var E = {}, OP = 'Axis';
    function emo(ch) { if (!E[ch]) {
        var im = E[ch] = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = function () { gambar(); };
        im.src = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/' + Array.from(ch).map(function (k) { return k.codePointAt(0).toString(16).padStart(4, '0'); }).join('-') + '.png';
    } return E[ch].naturalWidth ? E[ch] : null; }
    function tulis(t, a, b, s, f, al) {
        if (window.Intl && Intl.Segmenter && /\p{Extended_Pictographic}/u.test(t)) {
            x.font = s + 'px -apple-system,system-ui,sans-serif';
            x.fillStyle = f || '#fff';
            x.textAlign = 'left';
            Array.from(new Intl.Segmenter().segment(t), function (p) { return p.segment; }).forEach(function (ch) { var im = /\p{Extended_Pictographic}/u.test(ch) && emo(ch), w = x.measureText(ch).width; if (im)
                x.drawImage(im, a, b - s * .86, w, w);
            else
                x.fillText(ch, a, b); a += w; });
            return;
        }
        x.font = s + 'px -apple-system,system-ui,sans-serif';
        x.fillStyle = f || '#fff';
        x.textAlign = al || 'left';
        x.fillText(t, a, b);
    }
    function gambar() {
        x.fillStyle = '#0f1417';
        x.fillRect(0, 0, 720, 1280);
        if (latar.complete && latar.naturalWidth)
            x.drawImage(latar, 0, 0, 720, 1280);
        var j = (g('iqc-j').value || '').trim();
        if (/^\d{1,2}$/.test(j))
            j = j + ':00';
        if (!j) {
            var n0 = new Date();
            j = n0.getHours() + ':' + ('0' + n0.getMinutes()).slice(-2);
        }
        var bt = Math.max(1, Math.min(100, +g('iqc-b').value || 1));
        tulis(j, 36, 60, 32);
        var a = 36 + x.measureText(j).width + 16;
        tulis(OP, a, 59, 25);
        for (var i = 0; i < 4; i++)
            kotak(500 + i * 10, 52 - i * 6, 7, 10 + i * 6, 2, '#fff');
        tulis('5G', 546, 61, 25);
        x.strokeStyle = '#fff';
        x.lineCap = 'round';
        x.lineWidth = 4;
        [8, 16, 24].forEach(function (r) { x.beginPath(); x.arc(608, 61, r, Math.PI * 1.27, Math.PI * 1.73); x.stroke(); });
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(608, 60, 3, 0, 7);
        x.fill();
        kotak(634, 36, 56, 28, 9, 'rgba(255,255,255,.35)');
        x.save();
        x.beginPath();
        x.rect(634, 36, 56 * bt / 100, 28);
        x.clip();
        kotak(634, 36, 56, 28, 9, bt <= 20 ? '#ff453a' : '#fff');
        x.restore();
        kotak(693, 44, 5, 12, 2, 'rgba(255,255,255,.5)');
        x.font = '32px -apple-system,system-ui,sans-serif';
        var L = [], l = '';
        g('iqc-t').value.split('\n').forEach(function (p) { p.split(' ').forEach(function (w) { var coba = l ? l + ' ' + w : w; if (x.measureText(coba).width <= 500) {
            l = coba;
            return;
        } if (l)
            L.push(l); l = ''; Array.from(w).forEach(function (ch) { if (x.measureText(l + ch).width > 500) {
            L.push(l);
            l = '';
        } l += ch; }); }); L.push(l); l = ''; });
        L = L.slice(0, 9);
        var h = L.length * 42 + 70, w = 150;
        L.forEach(function (s) { w = Math.max(w, x.measureText(s).width + 56); });
        var y = Math.max(230, 560 - h / 2);
        kotak(40, y - 110, 590, 86, 43, '#2c2c2e');
        ['👍', '❤️', '😂', '😮', '😢', '🙏'].forEach(function (e, i) { tulis(e, 68 + i * 77, y - 52, 44); });
        x.fillStyle = '#48484a';
        x.beginPath();
        x.arc(578, y - 67, 32, 0, 7);
        x.fill();
        garis('M564 ' + (y - 67) + 'h28M578 ' + (y - 81) + 'v28', '#d1d1d6', 4);
        kotak(40, y, w, h, 28, '#262628');
        L.forEach(function (s, i) { tulis(s, 68, y + 48 + i * 42, 32); });
        tulis(j, 40 + w - 22, y + h - 18, 22, '#98989f', 'right');
        var m = y + h + 20;
        kotak(40, m, 450, 7 * 66, 28, '#2c2c2e');
        ['Balas', 'Teruskan', 'Salin', 'Beri Bintang', 'Sematkan', 'Laporkan', 'Hapus'].forEach(function (s, i) { var f = i === 6 ? '#ff453a' : '#fff'; tulis(s, 68, m + 43 + i * 66, 30, f); x.save(); x.translate(428, m + 16 + i * 66); garis(IKON[i], f, 2.6); x.restore(); if (i) {
            x.fillStyle = '#48484a';
            x.fillRect(40, m + i * 66, 450, 1);
        } });
    }
    var IKON = ['M14 5L3 15l11 10v-6c8 0 13 2 17 8 0-10-6-17-17-17z', 'M20 5l11 10-11 10v-6c-8 0-13 2-17 8 0-10 6-17 17-17z', 'M11 8V3h11l7 7v14H11V8zM22 3v7h7M11 8H5v23h17v-7', 'M17 3l4.2 9 9.8 1.2-7.2 6.7 1.9 9.7L17 24.8l-8.7 4.8 1.9-9.7L3 13.2 12.8 12z', 'M11 3h12M13 3v11l-5 6h18l-5-6V3M17 20v12', 'M17 4L32 30H2zM17 13v8M17 25v1', 'M4 8h26M12 8V4h10v4M7 8l2 23h16l2-23M13 14v11M21 14v11'];
    function garis(p, f, t) { x.strokeStyle = f; x.lineWidth = t; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(new Path2D(p)); }
    var d = new Date();
    g('iqc-j').value = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    ['iqc-t', 'iqc-j', 'iqc-b'].forEach(function (i) { g(i).addEventListener('input', gambar); });
    [].forEach.call(document.querySelectorAll('#iq-op button'), function (b) { b.onclick = function () { OP = b.textContent; [].forEach.call(document.querySelectorAll('#iq-op button'), function (o) { o.setAttribute('aria-pressed', String(o === b)); }); gambar(); }; });
    g('iq-go').onclick = function () { gambar(); g('iq-out').hidden = false; g('iq-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    g('iq-rf').onclick = function () { gambar(); var d = new Date(); g('iq-sb').textContent = 'Siap digunakan · dicek ' + d.toLocaleTimeString('id-ID'); };
    g('iqc-dl').onclick = function () { gambar(); var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'iqc.png'; document.body.append(a); a.click(); a.remove(); };
    document.addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b || b.disabled)
        return; var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, o = document.createElement('span'); o.className = 'riak'; o.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px'; b.append(o); setTimeout(function () { o.remove(); }, 600); });
    gambar();
})();
