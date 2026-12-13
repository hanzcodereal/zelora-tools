"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-mo'), TAB = $('t-mo'), cv = $('mo-c'), cx = cv.getContext('2d'), IT = [], playing = true, T0 = performance.now(), cur = 0;
    var PAL = { api: ['#ff2d46', '#ff7a45', '#ffd23f'], laut: ['#22d3ee', '#3b82f6', '#7c3aed'], neon: ['#00f5a0', '#00d9f5', '#ff2bd6'], senja: ['#ff5e62', '#ff9966', '#ffe29f'], mint: ['#d4fc79', '#5eead4', '#2dd4bf'], mono: ['#ffffff', '#9ca3af', '#52525b'] };
    var BG = { api: '#12060a', laut: '#050b1a', neon: '#07070f', senja: '#1c0d1f', mint: '#06201c', mono: '#0a0a0a' };
    function say(t) { $('mo-s2').textContent = t; }
    function hx(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    function col(p, f) {
        var n = p.length - 1, x = Math.min(.9999, Math.max(0, f)) * n, i = x | 0, a = hx(p[i]), b = hx(p[i + 1]), t = x - i;
        return '#' + a.map(function (v, k) { return ('0' + Math.round(v + (b[k] - v) * t).toString(16)).slice(-2); }).join('');
    }
    function F(n) { return n.toFixed(1); }
    function path(sh, x, y, r, rot) {
        if (sh === 'lingkaran')
            return 'M' + F(x - r) + ' ' + F(y) + 'a' + F(r) + ' ' + F(r) + ' 0 1 0 ' + F(2 * r) + ' 0a' + F(r) + ' ' + F(r) + ' 0 1 0 ' + F(-2 * r) + ' 0z';
        if (sh === 'cincin') {
            var q = r * .55;
            return path('lingkaran', x, y, r, 0) + 'M' + F(x - q) + ' ' + F(y) + 'a' + F(q) + ' ' + F(q) + ' 0 1 1 ' + F(2 * q) + ' 0a' + F(q) + ' ' + F(q) + ' 0 1 1 ' + F(-2 * q) + ' 0z';
        }
        var n = { kotak: 4, segitiga: 3, hexagon: 6, bintang: 10 }[sh], d = '', off = sh === 'kotak' ? Math.PI / 4 : -Math.PI / 2;
        for (var i = 0; i < n; i++) {
            var a = rot + off + i * 6.2832 / n, rr = sh === 'bintang' ? (i % 2 ? r * .45 : r) : sh === 'kotak' ? r * 1.15 : r;
            d += (i ? 'L' : 'M') + F(x + Math.cos(a) * rr) + ' ' + F(y + Math.sin(a) * rr);
        }
        return d + 'z';
    }
    function build() {
        var ra = $('mo-r').value.split('x');
        cv.width = +ra[0];
        cv.height = +ra[1];
        var W = cv.width, H = cv.height, m = Math.min(W, H), pat = $('mo-p').value, n = +$('mo-n').value, sz = $('mo-z').value / 100, A = [], i, j;
        var rd = function (k) { var x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
        function add(x, y, r, cell) { A.push({ x: x, y: y, s: r * sz, cell: cell, rd: rd(A.length + 1) }); }
        if (pat === 'grid') {
            var c = n, r = Math.max(1, Math.round(n * H / W)), cl = W * .92 / c;
            for (j = 0; j < r; j++)
                for (i = 0; i < c; i++)
                    add(W / 2 + (i - (c - 1) / 2) * cl, H / 2 + (j - (r - 1) / 2) * cl, cl * .5, cl);
        }
        else if (pat === 'ring') {
            var N = n * 4, R = m * .38;
            for (i = 0; i < N; i++) {
                var a = i * 6.2832 / N - 1.5708;
                add(W / 2 + R * Math.cos(a), H / 2 + R * Math.sin(a), Math.min(Math.PI * R / N * .9, m * .09), Math.PI * R / N * 2);
            }
        }
        else if (pat === 'spiral') {
            var N2 = n * n, R2 = m * .46, c2 = R2 / Math.sqrt(N2);
            for (i = 0; i < N2; i++) {
                var rr = c2 * Math.sqrt(i + .5), th = i * 2.39996;
                add(W / 2 + rr * Math.cos(th), H / 2 + rr * Math.sin(th), c2 * .8, c2 * 1.6);
            }
        }
        else {
            var G = Math.max(2, Math.round(n / 2) + 1), R3 = m * .44;
            add(W / 2, H / 2, R3 / G * .35, R3 / G);
            for (var k = 1; k <= G; k++) {
                var rad = R3 * k / G, cnt = 6 * k;
                for (i = 0; i < cnt; i++) {
                    var a3 = i / cnt * 6.2832 + k * .3, s3 = Math.min(Math.PI * rad / cnt * .9, R3 / G * .45);
                    add(W / 2 + rad * Math.cos(a3), H / 2 + rad * Math.sin(a3), s3, s3 * 2.2);
                }
            }
        }
        var md = 1;
        A.forEach(function (q) { q.u = Math.hypot(q.x - W / 2, q.y - H / 2); md = Math.max(md, q.u); });
        A.forEach(function (q, k) { q.u /= md; q.k = A.length > 1 ? k / (A.length - 1) : 0; q.dg = (q.x / W + q.y / H) / 2; });
        IT = A;
    }
    function frame(t) {
        var D = +$('mo-d').value, an = $('mo-a').value, od = $('mo-o').value, st = $('mo-st').value / 100, pal = PAL[$('mo-pl').value], sh = $('mo-s').value, L = [];
        IT.forEach(function (q) {
            var fr = { urut: q.k, pusat: q.u, diag: q.dg, acak: q.rd, sama: 0 }[od], ph = 6.2832 * (t / D) - 6.2832 * st * fr, w = .5 + .5 * Math.sin(ph), s = q.s, x = q.x, y = q.y, rot = 0;
            if (an === 'skala' || an === 'gabung')
                s = q.s * (.12 + .88 * w);
            if (an === 'putar')
                s = q.s * .9;
            if (an === 'putar' || an === 'gabung')
                rot = ph;
            if (an === 'pantul') {
                y -= Math.abs(Math.sin(ph / 2)) * q.cell * .7;
                s = q.s * .9;
            }
            if (an === 'orbit') {
                x += Math.cos(ph) * q.cell * .35;
                y += Math.sin(ph) * q.cell * .35;
                s = q.s * .85;
            }
            L.push({ d: path(sh, x, y, s, rot), c: col(pal, od === 'acak' ? q.rd : od === 'pusat' ? q.u : od === 'diag' ? q.dg : q.k) });
        });
        return L;
    }
    function draw(t) {
        var L = frame(t), m = Math.min(cv.width, cv.height);
        cx.shadowBlur = 0;
        cx.fillStyle = $('mo-bg').value;
        cx.fillRect(0, 0, cv.width, cv.height);
        if ($('mo-gl').checked)
            cx.shadowBlur = Math.max(8, m * .03);
        L.forEach(function (o) { cx.fillStyle = o.c; cx.shadowColor = o.c; cx.fill(new Path2D(o.d)); });
        cx.shadowBlur = 0;
    }
    function tick(now) {
        if (!SEC.hidden) {
            if (playing)
                cur = ((now - T0) / 1000) % (+$('mo-d').value);
            draw(cur);
        }
        requestAnimationFrame(tick);
    }
    function save(blob, name) { var a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
    var out = [['mo-n', 'mo-nv'], ['mo-z', 'mo-zv'], ['mo-st', 'mo-sv'], ['mo-d', 'mo-dv']];
    out.forEach(function (o) { $(o[0]).addEventListener('input', function () { $(o[1]).textContent = this.value; }); });
    ['mo-p', 'mo-s', 'mo-n', 'mo-z', 'mo-r'].forEach(function (i) { $(i).addEventListener('input', build); });
    $('mo-pl').addEventListener('input', function () { $('mo-bg').value = BG[this.value]; });
    $('mo-pp').onclick = function () { playing = !playing; if (playing)
        T0 = performance.now() - cur * 1000; this.textContent = playing ? 'Jeda' : 'Putar'; };
    $('mo-rd').onclick = function () {
        [['mo-p'], ['mo-s'], ['mo-a'], ['mo-o'], ['mo-pl']].forEach(function (a) { var e = $(a[0]); e.selectedIndex = Math.random() * e.options.length | 0; });
        $('mo-n').value = 5 + (Math.random() * 8 | 0);
        $('mo-z').value = 60 + (Math.random() * 60 | 0);
        $('mo-st').value = Math.random() * 100 | 0;
        $('mo-d').value = [2, 3, 4, 5][Math.random() * 4 | 0];
        out.forEach(function (o) { $(o[1]).textContent = $(o[0]).value; });
        $('mo-bg').value = BG[$('mo-pl').value];
        build();
    };
    $('mo-png').onclick = function () { draw(cur); cv.toBlob(function (b) { save(b, 'mograph.png'); say('PNG tersimpan ✓'); }); };
    $('mo-svg').onclick = function () {
        var L = frame(cur), W = cv.width, H = cv.height;
        var x = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="' + $('mo-bg').value + '"/>' + L.map(function (o) { return '<path d="' + o.d + '" fill="' + o.c + '"/>'; }).join('') + '</svg>';
        save(new Blob([x], { type: 'image/svg+xml' }), 'mograph.svg');
        say('SVG frame saat ini tersimpan ✓ (tiap bentuk jadi layer terpisah)');
    };
    $('mo-rec').onclick = function () {
        var b = this, mt = window.MediaRecorder && cv.captureStream && ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
        if (!mt) {
            say('Browser ini belum mendukung rekam video. Coba Chrome atau Brave terbaru.');
            return;
        }
        var D = +$('mo-d').value, ch = [], rc = new MediaRecorder(cv.captureStream(30), { mimeType: mt, videoBitsPerSecond: 8000000 });
        rc.ondataavailable = function (e) { if (e.data.size)
            ch.push(e.data); };
        rc.onstop = function () { save(new Blob(ch, { type: 'video/webm' }), 'mograph.webm'); say('Video loop ' + D + ' detik tersimpan ✓ (format WebM)'); b.disabled = false; };
        b.disabled = true;
        playing = true;
        $('mo-pp').textContent = 'Jeda';
        T0 = performance.now();
        rc.start();
        say('Merekam ' + D + ' detik...');
        setTimeout(function () { rc.stop(); }, D * 1000 + 80);
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        T0 = performance.now() - cur * 1000;
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-mo')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    build();
    requestAnimationFrame(tick);
})();
