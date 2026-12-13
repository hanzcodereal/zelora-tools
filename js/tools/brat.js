"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-brat'), TAB = $('t-brat'), mode = 'png', url = '', ext = 'png', busy = false;
    var FAM = '"Arial Narrow",Arial,"Helvetica Neue",Helvetica,sans-serif', SIZE = 512;
    var COL = { hijau: ['#8ace00', '#000000'], putih: ['#ffffff', '#000000'], hitam: ['#000000', '#ffffff'], pink: ['#ff8fcf', '#000000'], biru: ['#3b6bff', '#ffffff'] };
    function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    function say(t) { $('br-s').textContent = t; }
    function wrap(ctx, words, maxW) {
        var lines = [], cur = [];
        for (var i = 0; i < words.length; i++) {
            var w = words[i];
            if (ctx.measureText(w).width > maxW)
                return null;
            if (cur.length && ctx.measureText(cur.concat(w).join(' ')).width > maxW) {
                lines.push(cur);
                cur = [w];
            }
            else
                cur.push(w);
        }
        if (cur.length)
            lines.push(cur);
        return lines;
    }
    function render(ctx, words, bg, tx, blur) {
        var W = SIZE, pad = Math.round(W * .06), maxW = W - 2 * pad, maxH = W - 2 * pad, size, lines;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
        ctx.shadowOffsetX = 0;
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, W);
        if (!words.length)
            return;
        for (size = Math.floor(W * .62); size >= 10; size -= 2) {
            ctx.font = '400 ' + size + 'px ' + FAM;
            lines = wrap(ctx, words, maxW);
            if (lines && lines.length * size * 1.02 <= maxH)
                break;
        }
        if (!lines) {
            ctx.font = '400 10px ' + FAM;
            lines = [words];
        }
        var OFF = W * 4, sp = ctx.measureText(' ').width;
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = tx;
        if (blur > 0) {
            ctx.shadowColor = tx;
            ctx.shadowBlur = blur * 2;
            ctx.shadowOffsetX = OFF;
        }
        for (var pass = 0; pass < (blur > 0 ? 2 : 1); pass++) {
            lines.forEach(function (ln, i) {
                var y = pad + i * size * 1.02 + size * .82, x = pad - (blur > 0 ? OFF : 0), last = i === lines.length - 1;
                if (!last && ln.length > 1) {
                    var tw = 0;
                    ln.forEach(function (w) { tw += ctx.measureText(w).width; });
                    var gap = (maxW - tw) / (ln.length - 1);
                    ln.forEach(function (w) { ctx.fillText(w, x, y); x += ctx.measureText(w).width + gap; });
                }
                else {
                    ln.forEach(function (w) { ctx.fillText(w, x, y); x += ctx.measureText(w).width + sp; });
                }
            });
        }
        ctx.shadowBlur = 0;
        ctx.shadowColor = 'transparent';
        ctx.shadowOffsetX = 0;
    }
    function lzw(idx, minCode, out) {
        var clear = 1 << minCode, eoi = clear + 1, bits = minCode + 1, next = eoi + 1, dict = new Map(), cur = 0, cb = 0, buf = [];
        function emit(c) { cur |= c << cb; cb += bits; while (cb >= 8) {
            buf.push(cur & 255);
            cur >>= 8;
            cb -= 8;
        } }
        emit(clear);
        var pre = idx[0];
        for (var i = 1; i < idx.length; i++) {
            var k = idx[i], key = (pre << 8) | k, v = dict.get(key);
            if (v === undefined) {
                emit(pre);
                if (next === 4096) {
                    emit(clear);
                    dict.clear();
                    next = eoi + 1;
                    bits = minCode + 1;
                }
                else {
                    if (next >= (1 << bits))
                        bits++;
                    dict.set(key, next++);
                }
                pre = k;
            }
            else
                pre = v;
        }
        emit(pre);
        emit(eoi);
        if (cb > 0)
            buf.push(cur & 255);
        out.push(minCode);
        for (var p = 0; p < buf.length; p += 255) {
            var n = Math.min(255, buf.length - p);
            out.push(n);
            for (var q = 0; q < n; q++)
                out.push(buf[p + q]);
        }
        out.push(0);
    }
    function makeGif(frames, delays, pal) {
        var o = [], W = SIZE;
        function s(t) { for (var i = 0; i < t.length; i++)
            o.push(t.charCodeAt(i)); }
        function w16(n) { o.push(n & 255, (n >> 8) & 255); }
        s('GIF89a');
        w16(W);
        w16(W);
        o.push(0xF7, 0, 0);
        for (var i = 0; i < 768; i++)
            o.push(pal[i]);
        o.push(0x21, 0xFF, 0x0B);
        s('NETSCAPE2.0');
        o.push(3, 1, 0, 0, 0);
        frames.forEach(function (f, n) {
            o.push(0x21, 0xF9, 4, 0);
            w16(delays[n]);
            o.push(0, 0);
            o.push(0x2C);
            w16(0);
            w16(0);
            w16(W);
            w16(W);
            o.push(0);
            lzw(f, 8, o);
        });
        o.push(0x3B);
        return new Uint8Array(o);
    }
    function quant(data, bg, tx) {
        var dx = tx[0] - bg[0], dy = tx[1] - bg[1], dz = tx[2] - bg[2], den = dx * dx + dy * dy + dz * dz || 1, n = data.length >> 2, out = new Uint8Array(n);
        for (var i = 0; i < n; i++) {
            var t = ((data[i * 4] - bg[0]) * dx + (data[i * 4 + 1] - bg[1]) * dy + (data[i * 4 + 2] - bg[2]) * dz) / den;
            out[i] = Math.round(Math.max(0, Math.min(1, t)) * 255);
        }
        return out;
    }
    function setUrl(blob, e) {
        if (url)
            URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        ext = e;
        $('br-im').src = url;
        $('br-pv').hidden = false;
        $('br-dl').hidden = false;
    }
    async function go() {
        if (busy)
            return;
        var raw = $('br-t').value.trim();
        if (!raw) {
            say('Tulis teksnya dulu.');
            return;
        }
        if ($('br-lo').checked)
            raw = raw.toLowerCase();
        var words = raw.split(/\s+/), col = COL[$('br-c').value] || COL.hijau, blur = +$('br-b').value;
        var cv = document.createElement('canvas');
        cv.width = cv.height = SIZE;
        var ctx = cv.getContext('2d', { willReadFrequently: true });
        busy = true;
        $('br-go').disabled = true;
        try {
            if (mode === 'png') {
                say('Membuat gambar...');
                render(ctx, words, col[0], col[1], blur);
                var b = await new Promise(function (r) { cv.toBlob(r, 'image/png'); });
                if (!b)
                    throw new Error('Gagal membuat PNG');
                setUrl(b, 'png');
                say('Selesai. Ukuran ' + SIZE + '×' + SIZE + ' px.');
            }
            else {
                if (words.length > 40) {
                    words = words.slice(0, 40);
                    say('Dibatasi 40 kata pertama.');
                }
                var bg = rgb(col[0]), tx = rgb(col[1]), pal = new Uint8Array(768), frames = [], delays = [], ms = +$('br-s2').value;
                for (var i = 0; i < 256; i++)
                    for (var c = 0; c < 3; c++)
                        pal[i * 3 + c] = Math.round(bg[c] + (tx[c] - bg[c]) * i / 255);
                for (var k = 1; k <= words.length; k++) {
                    say('Membuat frame ' + k + ' dari ' + words.length + '...');
                    render(ctx, words.slice(0, k), col[0], col[1], blur);
                    frames.push(quant(ctx.getImageData(0, 0, SIZE, SIZE).data, bg, tx));
                    delays.push(Math.max(2, Math.round((k === words.length ? Math.max(ms * 3, 1500) : ms) / 10)));
                    await new Promise(function (r) { setTimeout(r, 0); });
                }
                var g = makeGif(frames, delays, pal);
                setUrl(new Blob([g], { type: 'image/gif' }), 'gif');
                say('Selesai. ' + frames.length + ' frame, ' + Math.round(g.length / 1024) + ' KB.');
            }
            $('br-pv').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        catch (e) {
            say('Gagal: ' + (e.message || e));
        }
        busy = false;
        $('br-go').disabled = false;
    }
    function setMode(m) {
        mode = m;
        $('br-st').setAttribute('aria-pressed', String(m === 'png'));
        $('br-gf').setAttribute('aria-pressed', String(m === 'gif'));
        $('br-sw').hidden = m !== 'gif';
    }
    $('br-st').onclick = function () { setMode('png'); };
    $('br-gf').onclick = function () { setMode('gif'); };
    $('br-b').addEventListener('input', function () { $('br-bv').textContent = this.value; });
    $('br-s2').addEventListener('input', function () { $('br-sv').textContent = this.value; });
    $('br-go').onclick = go;
    $('br-dl').onclick = function () {
        if (!url)
            return;
        var a = document.createElement('a');
        a.href = url;
        a.download = 'brat.' + ext;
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
        if (!t || t.id === 't-brat')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
