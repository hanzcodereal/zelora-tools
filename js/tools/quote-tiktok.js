"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-qtt'), TAB = $('t-qtt'), img = null, url = '', busy = false;
    var FF = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Color Emoji",sans-serif';
    function say(t) { $('tq-s').textContent = t; }
    $('tq-f').onchange = function () {
        var f = this.files[0];
        img = null;
        $('tq-fs').textContent = '';
        if (!f)
            return;
        if (!/^image\//.test(f.type)) {
            say('File harus berupa gambar.');
            return;
        }
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () { img = im; URL.revokeObjectURL(u); $('tq-fs').textContent = 'Foto: ' + f.name; };
        im.onerror = function () { URL.revokeObjectURL(u); say('Foto tidak bisa dibaca.'); };
        im.src = u;
    };
    function wrap(c, text, maxW) {
        var out = [];
        text.split(/\r?\n/).forEach(function (par) {
            if (!par.trim()) {
                out.push('');
                return;
            }
            var cur = '';
            par.split(' ').forEach(function (w) {
                while (c.measureText(w).width > maxW) {
                    var k = 1;
                    while (k < w.length && c.measureText(w.slice(0, k + 1)).width <= maxW)
                        k++;
                    if (cur) {
                        out.push(cur);
                        cur = '';
                    }
                    out.push(w.slice(0, k));
                    w = w.slice(k);
                }
                var t = cur ? cur + ' ' + w : w;
                if (cur && c.measureText(t).width > maxW) {
                    out.push(cur);
                    cur = w;
                }
                else
                    cur = t;
            });
            out.push(cur);
        });
        return out;
    }
    function rr(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r[0], y);
        c.lineTo(x + w - r[1], y);
        c.arcTo(x + w, y, x + w, y + r[1], r[1]);
        c.lineTo(x + w, y + h - r[2]);
        c.arcTo(x + w, y + h, x + w - r[2], y + h, r[2]);
        c.lineTo(x + r[3], y + h);
        c.arcTo(x, y + h, x, y + h - r[3], r[3]);
        c.lineTo(x, y + r[0]);
        c.arcTo(x, y, x + r[0], y, r[0]);
        c.closePath();
    }
    async function go() {
        if (busy)
            return;
        var msg = $('tq-m').value.trim(), name = $('tq-u').value.trim() || 'username';
        if (!msg) {
            say('Tulis pesannya dulu.');
            return;
        }
        busy = true;
        $('tq-go').disabled = true;
        say('Membuat gambar...');
        try {
            var dark = $('tq-t').value === 'gelap', S = 2, W = 800, pad = 40, AV = 76, fx = pad + AV + 20, maxBW = W - fx - pad, padX = 28, padY = 22, fs = 32, lh = 44;
            var T = dark ? { bg: '#121212', bub: '#2b2b2b', txt: '#ffffff', nm: '#9a9a9a' } : { bg: '#ffffff', bub: '#f1f1f2', txt: '#161823', nm: '#6f7078' };
            var cv = document.createElement('canvas'), c = cv.getContext('2d');
            c.font = '400 ' + fs + 'px ' + FF;
            var lines = wrap(c, msg, maxBW - 2 * padX), tw = 0;
            lines.forEach(function (l) { tw = Math.max(tw, c.measureText(l).width); });
            var bw = Math.ceil(tw) + 2 * padX, bh = lines.length * lh + 2 * padY - 8, by = pad + 38, H = by + bh + pad;
            cv.width = W * S;
            cv.height = H * S;
            c = cv.getContext('2d');
            c.scale(S, S);
            c.fillStyle = T.bg;
            c.fillRect(0, 0, W, H);
            c.save();
            c.beginPath();
            c.arc(pad + AV / 2, pad + AV / 2, AV / 2, 0, Math.PI * 2);
            c.clip();
            if (img) {
                var sc = Math.max(AV / img.width, AV / img.height), dw = img.width * sc, dh = img.height * sc;
                c.drawImage(img, pad + (AV - dw) / 2, pad + (AV - dh) / 2, dw, dh);
            }
            else {
                var g = c.createLinearGradient(pad, pad, pad + AV, pad + AV);
                g.addColorStop(0, '#25f4ee');
                g.addColorStop(1, '#fe2c55');
                c.fillStyle = g;
                c.fillRect(pad, pad, AV, AV);
                c.fillStyle = '#fff';
                c.font = '700 36px ' + FF;
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText(Array.from(name)[0].toUpperCase(), pad + AV / 2, pad + AV / 2 + 2);
                c.textAlign = 'left';
            }
            c.restore();
            c.textBaseline = 'alphabetic';
            c.fillStyle = T.nm;
            c.font = '600 26px ' + FF;
            c.fillText(name, fx, pad + 24);
            c.fillStyle = T.bub;
            rr(c, fx, by, bw, bh, [8, 30, 30, 30]);
            c.fill();
            c.fillStyle = T.txt;
            c.font = '400 ' + fs + 'px ' + FF;
            c.textBaseline = 'middle';
            lines.forEach(function (l, i) { c.fillText(l, fx + padX, by + padY - 4 + i * lh + lh / 2); });
            var b = await new Promise(function (r) { cv.toBlob(r, 'image/png'); });
            if (!b)
                throw new Error('Gagal membuat PNG');
            if (url)
                URL.revokeObjectURL(url);
            url = URL.createObjectURL(b);
            $('tq-im').src = url;
            $('tq-pv').hidden = false;
            $('tq-dl').hidden = false;
            say('Selesai. Ukuran ' + cv.width + '×' + cv.height + ' px.');
            $('tq-pv').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        catch (e) {
            say('Gagal: ' + (e.message || e));
        }
        busy = false;
        $('tq-go').disabled = false;
    }
    $('tq-go').onclick = go;
    $('tq-dl').onclick = function () {
        if (!url)
            return;
        var a = document.createElement('a');
        a.href = url;
        a.download = 'tiktok-quote.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-qtt')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
