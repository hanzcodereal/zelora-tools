"use strict";
(function () {
    'use strict';
    var $ = function (i) { return document.getElementById(i); };
    var MY = ['bhd', 'pal', 'xml'];
    function tampil(n) {
        [].forEach.call(document.querySelectorAll('main>section'), function (s) { s.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        MY.forEach(function (o) { $('p-' + o).hidden = o !== n; $('t-' + o).setAttribute('aria-selected', String(o === n)); });
    }
    MY.forEach(function (n) { $('t-' + n).addEventListener('click', function () { tampil(n); }); });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || /^t-(bhd|pal|xml)$/.test(t.id))
            return;
        MY.forEach(function (o) { $('p-' + o).hidden = true; $('t-' + o).setAttribute('aria-selected', 'false'); });
    }, true);
    var LUT = new Float32Array(256);
    for (var li = 0; li < 256; li++) {
        var lc = li / 255;
        LUT[li] = lc <= .04045 ? lc / 12.92 : Math.pow((lc + .055) / 1.055, 2.4);
    }
    var LL = 0, LA = 0, LB = 0;
    function lf(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
    function lab(r, g, b) {
        var R = LUT[r], G = LUT[g], B = LUT[b];
        var x = lf((R * .4124 + G * .3576 + B * .1805) / .95047), y = lf(R * .2126 + G * .7152 + B * .0722), z = lf((R * .0193 + G * .1192 + B * .9505) / 1.08883);
        LL = 116 * y - 16;
        LA = 500 * (x - y);
        LB = 200 * (y - z);
    }
    function hx(r, g, b) { return '#' + [r, g, b].map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('').toUpperCase(); }
    function toHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
        if (d) {
            s = d / (1 - Math.abs(2 * l - 1));
            if (mx === r)
                h = ((g - b) / d) % 6;
            else if (mx === g)
                h = (b - r) / d + 2;
            else
                h = (r - g) / d + 4;
            h *= 60;
            if (h < 0)
                h += 360;
        }
        return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
    }
    function kode(c, f) {
        if (f === 'rgb')
            return 'rgb(' + c[0] + ', ' + c[1] + ', ' + c[2] + ')';
        if (f === 'hsl') {
            var h = toHsl(c[0], c[1], c[2]);
            return 'hsl(' + h[0] + ', ' + h[1] + '%, ' + h[2] + '%)';
        }
        return hx(c[0], c[1], c[2]);
    }
    function salinFallback(t, cb) {
        var a = document.createElement('textarea');
        a.value = t;
        a.setAttribute('readonly', '');
        a.style.cssText = 'position:fixed;opacity:0;top:0';
        document.body.append(a);
        a.select();
        var ok = false;
        try {
            ok = document.execCommand('copy');
        }
        catch (e) { }
        a.remove();
        cb(ok);
    }
    function salin(t, cb) {
        if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(t).then(function () { cb(true); }, function () { salinFallback(t, cb); });
        else
            salinFallback(t, cb);
    }
    function kartu(c, fmt, sub, aksi) {
        var b = document.createElement('button');
        b.type = 'button';
        var k = document.createElement('span');
        k.className = 'blk';
        k.style.background = hx(c[0], c[1], c[2]);
        var t = document.createElement('span');
        t.className = 'tx';
        t.textContent = kode(c, fmt);
        if (sub) {
            var s = document.createElement('small');
            s.textContent = sub;
            t.append(s);
        }
        b.append(k, t);
        b.setAttribute('aria-label', 'Salin ' + kode(c, fmt));
        b.onclick = function () { aksi(kode(c, fmt)); };
        return b;
    }
    function unduhBlob(blob, nama) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = nama;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }
    function bacaGambar(file, ok, gagal) {
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () { URL.revokeObjectURL(url); ok(im); };
        im.onerror = function () { URL.revokeObjectURL(url); gagal(); };
        im.src = url;
    }
    var S = { file: null, nama: 'foto', w: 0, h: 0, src: null, out: null, man: null, D: null, A: null, R: null, T: null, q: null, seeds: [], auto: [], tok: 0, timer: 0 };
    function info(t) { $('bh-info').textContent = t; }
    function mk(r, g, b) { lab(r, g, b); return { r: r, g: g, b: b, l: LL, a: LA, B: LB }; }
    function bg() { return S.seeds.length ? S.seeds : S.auto; }
    function deteksi() {
        var w = S.w, h = S.h, d = S.src.data, t = Math.max(2, Math.round(Math.min(w, h) * .012)), H = {}, tot = 0;
        var step = Math.max(1, Math.floor(w / 1000));
        function add(x, y) {
            var i = (y * w + x) * 4;
            if (d[i + 3] < 8)
                return;
            var k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3), e = H[k] || (H[k] = { n: 0, r: 0, g: 0, b: 0 });
            e.n++;
            e.r += d[i];
            e.g += d[i + 1];
            e.b += d[i + 2];
            tot++;
        }
        for (var y = 0; y < h; y++) {
            if (y < t || y >= h - t) {
                for (var x = 0; x < w; x += step)
                    add(x, y);
            }
            else {
                for (var a = 0; a < t; a++)
                    add(a, y);
                for (var c = w - t; c < w; c++)
                    add(c, y);
            }
        }
        if (!tot)
            return [mk(255, 255, 255)];
        var arr = Object.keys(H).map(function (k) { return H[k]; }).sort(function (p, q) { return q.n - p.n; }), out = [];
        for (var i = 0; i < arr.length && out.length < 4; i++) {
            var e = arr[i], r = Math.round(e.r / e.n), g = Math.round(e.g / e.n), b = Math.round(e.b / e.n), s = mk(r, g, b);
            if (out.length) {
                if (e.n / tot < .06)
                    break;
                var near = out.some(function (o) { var dl = o.l - s.l, da = o.a - s.a, db = o.B - s.B; return Math.sqrt(dl * dl + da * da + db * db) < 14; });
                if (near)
                    continue;
            }
            out.push(s);
        }
        return out;
    }
    function hitungD() {
        var n = S.w * S.h, d = S.src.data, B = bg(), m = B.length, bl = new Float32Array(m * 3), D = S.D && S.D.length === n ? S.D : new Float32Array(n);
        for (var k = 0; k < m; k++) {
            bl[k * 3] = B[k].l;
            bl[k * 3 + 1] = B[k].a;
            bl[k * 3 + 2] = B[k].B;
        }
        for (var i = 0, p = 0; i < n; i++, p += 4) {
            if (d[p + 3] < 8) {
                D[i] = 0;
                continue;
            }
            lab(d[p], d[p + 1], d[p + 2]);
            var best = 1e9;
            for (var j = 0; j < m; j++) {
                var dl = LL - bl[j * 3], da = LA - bl[j * 3 + 1], db = LB - bl[j * 3 + 2], v = dl * dl + da * da + db * db;
                if (v < best)
                    best = v;
            }
            D[i] = Math.sqrt(best);
        }
        S.D = D;
    }
    function minH(a, o, w, h, r) { for (var y = 0; y < h; y++) {
        var b = y * w;
        for (var x = 0; x < w; x++) {
            var s = x - r < 0 ? 0 : x - r, e = x + r >= w ? w - 1 : x + r, m = 255;
            for (var k = s; k <= e; k++) {
                var v = a[b + k];
                if (v < m)
                    m = v;
            }
            o[b + x] = m;
        }
    } }
    function minV(a, o, w, h, r) { for (var y = 0; y < h; y++) {
        var s = y - r < 0 ? 0 : y - r, e = y + r >= h ? h - 1 : y + r;
        for (var x = 0; x < w; x++) {
            var m = 255;
            for (var k = s; k <= e; k++) {
                var v = a[k * w + x];
                if (v < m)
                    m = v;
            }
            o[y * w + x] = m;
        }
    } }
    function blurH(a, o, w, h, r) {
        for (var y = 0; y < h; y++) {
            var b = y * w, sum = 0, cnt = 0;
            for (var k = 0; k <= Math.min(r, w - 1); k++) {
                sum += a[b + k];
                cnt++;
            }
            for (var x = 0; x < w; x++) {
                o[b + x] = (sum / cnt + .5) | 0;
                var ad = x + r + 1, rm = x - r;
                if (ad < w) {
                    sum += a[b + ad];
                    cnt++;
                }
                if (rm >= 0) {
                    sum -= a[b + rm];
                    cnt--;
                }
            }
        }
    }
    function blurV(a, o, w, h, r) {
        for (var x = 0; x < w; x++) {
            var sum = 0, cnt = 0;
            for (var k = 0; k <= Math.min(r, h - 1); k++) {
                sum += a[k * w + x];
                cnt++;
            }
            for (var y = 0; y < h; y++) {
                o[y * w + x] = (sum / cnt + .5) | 0;
                var ad = y + r + 1, rm = y - r;
                if (ad < h) {
                    sum += a[ad * w + x];
                    cnt++;
                }
                if (rm >= 0) {
                    sum -= a[rm * w + x];
                    cnt--;
                }
            }
        }
    }
    function proses() {
        var w = S.w, h = S.h, n = w * h, sd = S.src.data, od = S.out.data, A = S.A, R = S.R, T = S.T, q = S.q, i, x, y;
        if (!S.D)
            hitungD();
        var D = S.D, tol = +$('bh-tol').value, tr = +$('bh-tr').value, t0 = tol, t1 = tol + Math.max(1, tr), edge = $('bh-mode').value === 'edge';
        R.fill(0);
        if (edge) {
            var qh = 0, qt = 0;
            var push = function (j) { if (!R[j] && D[j] < t1) {
                R[j] = 1;
                q[qt++] = j;
            } };
            for (x = 0; x < w; x++) {
                push(x);
                push((h - 1) * w + x);
            }
            for (y = 0; y < h; y++) {
                push(y * w);
                push(y * w + w - 1);
            }
            while (qh < qt) {
                i = q[qh++];
                x = i % w;
                if (x > 0)
                    push(i - 1);
                if (x < w - 1)
                    push(i + 1);
                if (i >= w)
                    push(i - w);
                if (i < n - w)
                    push(i + w);
            }
        }
        else {
            for (i = 0; i < n; i++)
                R[i] = D[i] < t1 ? 1 : 0;
        }
        var span = t1 - t0;
        for (i = 0; i < n; i++) {
            if (!R[i]) {
                A[i] = 255;
                continue;
            }
            var dv = D[i];
            if (dv <= t0)
                A[i] = 0;
            else if (dv >= t1)
                A[i] = 255;
            else {
                var u = (dv - t0) / span;
                u = u * u * (3 - 2 * u);
                A[i] = Math.round(u * 255);
            }
        }
        od.set(sd);
        if ($('bh-fr').checked) {
            var B = bg(), m = B.length;
            for (i = 0; i < n; i++) {
                var a = A[i];
                if (a === 0 || a === 255)
                    continue;
                var p = i * 4, best = 1e9, bb = B[0];
                for (var k = 0; k < m; k++) {
                    var dr = sd[p] - B[k].r, dg = sd[p + 1] - B[k].g, db = sd[p + 2] - B[k].b, v = dr * dr + dg * dg + db * db;
                    if (v < best) {
                        best = v;
                        bb = B[k];
                    }
                }
                var al = Math.max(a / 255, .08), inv = 1 - a / 255;
                var c0 = (sd[p] - inv * bb.r) / al, c1 = (sd[p + 1] - inv * bb.g) / al, c2 = (sd[p + 2] - inv * bb.b) / al;
                od[p] = c0 < 0 ? 0 : c0 > 255 ? 255 : c0;
                od[p + 1] = c1 < 0 ? 0 : c1 > 255 ? 255 : c1;
                od[p + 2] = c2 < 0 ? 0 : c2 > 255 ? 255 : c2;
            }
        }
        if ($('bh-sp').checked) {
            R.fill(0);
            var thr = Math.max(30, Math.round(n * .0005));
            for (var s = 0; s < n; s++) {
                if (R[s] || A[s] < 16)
                    continue;
                var h0 = 0, t2 = 0;
                R[s] = 1;
                q[t2++] = s;
                while (h0 < t2) {
                    i = q[h0++];
                    x = i % w;
                    var j;
                    if (x > 0) {
                        j = i - 1;
                        if (!R[j] && A[j] >= 16) {
                            R[j] = 1;
                            q[t2++] = j;
                        }
                    }
                    if (x < w - 1) {
                        j = i + 1;
                        if (!R[j] && A[j] >= 16) {
                            R[j] = 1;
                            q[t2++] = j;
                        }
                    }
                    if (i >= w) {
                        j = i - w;
                        if (!R[j] && A[j] >= 16) {
                            R[j] = 1;
                            q[t2++] = j;
                        }
                    }
                    if (i < n - w) {
                        j = i + w;
                        if (!R[j] && A[j] >= 16) {
                            R[j] = 1;
                            q[t2++] = j;
                        }
                    }
                }
                if (t2 < thr)
                    for (var z = 0; z < t2; z++)
                        A[q[z]] = 0;
            }
        }
        var er = +$('bh-er').value, ft = +$('bh-ft').value;
        if (er > 0) {
            minH(A, T, w, h, er);
            minV(T, A, w, h, er);
        }
        if (ft > 0) {
            blurH(A, T, w, h, ft);
            blurV(T, R, w, h, ft);
            for (i = 0; i < n; i++)
                A[i] = A[i] === 0 ? 0 : R[i];
        }
        var man = S.man;
        for (i = 0; i < n; i++) {
            var p2 = i * 4, al2 = A[i], sa = sd[p2 + 3];
            if (sa < 255)
                al2 = al2 * sa / 255;
            od[p2 + 3] = al2;
            var mv = man[i];
            if (mv === 1)
                od[p2 + 3] = 0;
            else if (mv === 2) {
                od[p2] = sd[p2];
                od[p2 + 1] = sd[p2 + 1];
                od[p2 + 2] = sd[p2 + 2];
                od[p2 + 3] = sd[p2 + 3];
            }
        }
        $('bh-cv').getContext('2d').putImageData(S.out, 0, 0);
        $('bh-pv').hidden = false;
        $('bh-dl').disabled = false;
        $('bh-pal').disabled = false;
        info('Selesai: ' + w + ' × ' + h + ' px' + (S.seeds.length ? ' · warna latar manual (' + S.seeds.length + ')' : ' · warna latar otomatis (' + bg().length + ')'));
        swatch();
    }
    function swatch() {
        var box = $('bh-sw');
        box.textContent = '';
        bg().forEach(function (s) { box.append(kartu([s.r, s.g, s.b], 'hex', 'Warna latar', function (t) { salin(t, function (ok) { info(ok ? 'Tersalin: ' + t : 'Gagal menyalin, salin manual: ' + t); }); })); });
    }
    function jalan(tunda) {
        if (!S.src)
            return;
        clearTimeout(S.timer);
        var tok = ++S.tok;
        info('Memproses…');
        S.timer = setTimeout(function () {
            if (tok !== S.tok)
                return;
            try {
                proses();
            }
            catch (e) {
                info('Gagal memproses: ' + e.message + '. Coba kualitas yang lebih rendah.');
            }
        }, tunda || 30);
    }
    function muat(file) {
        info('Membaca foto…');
        bacaGambar(file, function (im) {
            var mx = +$('bh-q').value, k = Math.min(1, mx / Math.max(im.naturalWidth, im.naturalHeight));
            var w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
            var cv = $('bh-cv');
            cv.width = w;
            cv.height = h;
            var cx = cv.getContext('2d', { willReadFrequently: true });
            S.src = S.out = S.D = S.A = S.R = S.T = S.q = S.man = null;
            try {
                cx.clearRect(0, 0, w, h);
                cx.drawImage(im, 0, 0, w, h);
                S.src = cx.getImageData(0, 0, w, h);
                S.out = cx.createImageData(w, h);
                S.A = new Uint8Array(w * h);
                S.R = new Uint8Array(w * h);
                S.T = new Uint8Array(w * h);
                S.q = new Int32Array(w * h);
                S.man = new Uint8Array(w * h);
            }
            catch (e) {
                S.src = null;
                info('Foto terlalu besar untuk perangkat ini. Pilih kualitas Full HD.');
                return;
            }
            S.w = w;
            S.h = h;
            S.seeds = [];
            S.auto = deteksi();
            $('bh-dl').disabled = $('bh-pal').disabled = true;
            jalan();
        }, function () { info('Foto tidak bisa dibaca. Pakai JPG, PNG, atau WebP.'); });
    }
    $('bh-file').onchange = function () {
        var f = this.files[0];
        if (!f)
            return;
        S.file = f;
        S.nama = f.name.replace(/\.[^.]+$/, '') || 'foto';
        muat(f);
    };
    $('bh-q').onchange = function () { if (S.file)
        muat(S.file); };
    [['bh-tol', 'bh-tolv'], ['bh-tr', 'bh-trv'], ['bh-er', 'bh-erv'], ['bh-ft', 'bh-ftv'], ['bh-bs', 'bh-bsv']].forEach(function (p) {
        $(p[0]).addEventListener('input', function () { $(p[1]).textContent = this.value; if (p[0] !== 'bh-bs')
            jalan(280); });
    });
    ['bh-mode', 'bh-fr', 'bh-sp'].forEach(function (i) { $(i).addEventListener('change', function () { jalan(); }); });
    $('bh-view').onchange = function () {
        var v = this.value, pv = $('bh-pv');
        pv.classList.toggle('checker', v === 'checker');
        pv.style.background = v === 'checker' ? '' : v;
    };
    $('bh-reset').onclick = function () { if (!S.src)
        return; S.seeds = []; S.D = null; jalan(); };
    $('bh-clr').onclick = function () { if (!S.src)
        return; S.man.fill(0); jalan(); };
    var PETUNJUK = { view: '', erase: 'Seret jari di gambar untuk menghapus bagian yang masih tersisa.', keep: 'Seret jari di gambar untuk memulihkan bagian yang ikut terhapus.', seed: 'Ketuk bagian latar di gambar untuk menambah warna latar yang dihapus.' };
    $('bh-tool').onchange = function () {
        var m = this.value;
        $('bh-cv').style.touchAction = m === 'view' ? 'auto' : 'none';
        $('bh-cv').style.cursor = m === 'view' ? '' : (m === 'seed' ? 'crosshair' : 'cell');
        if (PETUNJUK[m])
            info(PETUNJUK[m]);
    };
    function koord(e) {
        var cv = $('bh-cv'), r = cv.getBoundingClientRect(), k = cv.width / r.width;
        return [(e.clientX - r.left) * k, (e.clientY - r.top) * (cv.height / r.height), k];
    }
    function stamp(a, b, v, rad) {
        var w = S.w, h = S.h, od = S.out.data, sd = S.src.data, man = S.man;
        var dist = Math.hypot(b[0] - a[0], b[1] - a[1]), step = Math.max(1, rad / 3), cnt = Math.max(1, Math.ceil(dist / step));
        var mnx = w, mny = h, mxx = -1, mxy = -1, r2 = rad * rad;
        for (var s = 0; s <= cnt; s++) {
            var cx = a[0] + (b[0] - a[0]) * s / cnt, cy = a[1] + (b[1] - a[1]) * s / cnt;
            var x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(w - 1, Math.ceil(cx + rad)), y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(h - 1, Math.ceil(cy + rad));
            for (var y = y0; y <= y1; y++)
                for (var x = x0; x <= x1; x++) {
                    var dx = x - cx, dy = y - cy;
                    if (dx * dx + dy * dy > r2)
                        continue;
                    var i = y * w + x;
                    if (man[i] === v)
                        continue;
                    man[i] = v;
                    var p = i * 4;
                    if (v === 1)
                        od[p + 3] = 0;
                    else {
                        od[p] = sd[p];
                        od[p + 1] = sd[p + 1];
                        od[p + 2] = sd[p + 2];
                        od[p + 3] = sd[p + 3];
                    }
                }
            if (x0 < mnx)
                mnx = x0;
            if (y0 < mny)
                mny = y0;
            if (x1 > mxx)
                mxx = x1;
            if (y1 > mxy)
                mxy = y1;
        }
        if (mxx >= mnx && mxy >= mny)
            $('bh-cv').getContext('2d').putImageData(S.out, 0, 0, mnx, mny, mxx - mnx + 1, mxy - mny + 1);
    }
    function ambilSeed(p) {
        var w = S.w, h = S.h, d = S.src.data, cx = Math.round(p[0]), cy = Math.round(p[1]), r = 0, g = 0, b = 0, n = 0;
        for (var y = cy - 2; y <= cy + 2; y++)
            for (var x = cx - 2; x <= cx + 2; x++) {
                if (x < 0 || y < 0 || x >= w || y >= h)
                    continue;
                var i = (y * w + x) * 4;
                if (d[i + 3] < 8)
                    continue;
                r += d[i];
                g += d[i + 1];
                b += d[i + 2];
                n++;
            }
        if (!n) {
            info('Bagian itu sudah transparan. Ketuk bagian lain.');
            return;
        }
        S.seeds.push(mk(Math.round(r / n), Math.round(g / n), Math.round(b / n)));
        if (S.seeds.length > 6)
            S.seeds.shift();
        S.D = null;
        jalan();
    }
    var cvb = $('bh-cv'), turun = false, akhir = null;
    cvb.addEventListener('pointerdown', function (e) {
        if (!S.out)
            return;
        var m = $('bh-tool').value;
        if (m === 'view')
            return;
        e.preventDefault();
        var p = koord(e);
        if (m === 'seed') {
            ambilSeed(p);
            return;
        }
        turun = true;
        akhir = p;
        try {
            cvb.setPointerCapture(e.pointerId);
        }
        catch (x) { }
        stamp(p, p, m === 'erase' ? 1 : 2, +$('bh-bs').value * p[2]);
    });
    cvb.addEventListener('pointermove', function (e) {
        if (!turun)
            return;
        e.preventDefault();
        var p = koord(e);
        stamp(akhir, p, $('bh-tool').value === 'erase' ? 1 : 2, +$('bh-bs').value * p[2]);
        akhir = p;
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { cvb.addEventListener(ev, function () { turun = false; }); });
    $('bh-dl').onclick = function () {
        if (!S.out)
            return;
        var w = S.w, h = S.h, x0 = 0, y0 = 0, x1 = w, y1 = h;
        if ($('bh-crop').checked) {
            var od = S.out.data, mnx = w, mny = h, mxx = -1, mxy = -1;
            for (var y = 0; y < h; y++) {
                var b = y * w * 4 + 3;
                for (var x = 0; x < w; x++) {
                    if (od[b + x * 4] > 8) {
                        if (x < mnx)
                            mnx = x;
                        if (x > mxx)
                            mxx = x;
                        if (y < mny)
                            mny = y;
                        if (y > mxy)
                            mxy = y;
                    }
                }
            }
            if (mxx >= 0) {
                x0 = mnx;
                y0 = mny;
                x1 = mxx + 1;
                y1 = mxy + 1;
            }
        }
        var o = document.createElement('canvas');
        o.width = x1 - x0;
        o.height = y1 - y0;
        o.getContext('2d').putImageData(S.out, -x0, -y0, x0, y0, x1 - x0, y1 - y0);
        o.toBlob(function (bl) { if (!bl) {
            info('Gagal membuat PNG. Coba kualitas yang lebih rendah.');
            return;
        } unduhBlob(bl, S.nama + '-tanpa-latar.png'); info('PNG transparan diunduh: ' + o.width + ' × ' + o.height + ' px'); }, 'image/png');
    };
    $('bh-pal').onclick = function () { if (!S.out)
        return; pakaiPalet($('bh-cv')); $('t-pal').click(); };
    var PL = { pal: [], tot: 0 };
    function pinfo(t) { $('pl-info').textContent = t; }
    function fmt() { return $('pl-f').value; }
    function salinInfo(t) { salin(t, function (ok) { pinfo(ok ? 'Tersalin: ' + t : 'Gagal menyalin, salin manual: ' + t); }); }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function kmeans(L, C, m, k) {
        var rand = rng(20260101), cen = new Float32Array(k * 3), i, j, c;
        var first = Math.floor(rand() * m);
        cen[0] = L[first * 3];
        cen[1] = L[first * 3 + 1];
        cen[2] = L[first * 3 + 2];
        var d2 = new Float32Array(m).fill(1e12);
        for (c = 1; c < k; c++) {
            var sum = 0;
            for (i = 0; i < m; i++) {
                var dl = L[i * 3] - cen[(c - 1) * 3], da = L[i * 3 + 1] - cen[(c - 1) * 3 + 1], db = L[i * 3 + 2] - cen[(c - 1) * 3 + 2], v = dl * dl + da * da + db * db;
                if (v < d2[i])
                    d2[i] = v;
                sum += d2[i];
            }
            var pick = rand() * sum, acc = 0, sel = m - 1;
            for (i = 0; i < m; i++) {
                acc += d2[i];
                if (acc >= pick) {
                    sel = i;
                    break;
                }
            }
            cen[c * 3] = L[sel * 3];
            cen[c * 3 + 1] = L[sel * 3 + 1];
            cen[c * 3 + 2] = L[sel * 3 + 2];
        }
        var asg = new Uint8Array(m), cnt = new Uint32Array(k), sl = new Float64Array(k * 3), sc = new Float64Array(k * 3);
        for (var it = 0; it < 14; it++) {
            cnt.fill(0);
            sl.fill(0);
            sc.fill(0);
            for (i = 0; i < m; i++) {
                var best = 1e12, bi = 0;
                for (j = 0; j < k; j++) {
                    var a = L[i * 3] - cen[j * 3], b = L[i * 3 + 1] - cen[j * 3 + 1], e = L[i * 3 + 2] - cen[j * 3 + 2], v2 = a * a + b * b + e * e;
                    if (v2 < best) {
                        best = v2;
                        bi = j;
                    }
                }
                asg[i] = bi;
                cnt[bi]++;
                sl[bi * 3] += L[i * 3];
                sl[bi * 3 + 1] += L[i * 3 + 1];
                sl[bi * 3 + 2] += L[i * 3 + 2];
                sc[bi * 3] += C[i * 3];
                sc[bi * 3 + 1] += C[i * 3 + 1];
                sc[bi * 3 + 2] += C[i * 3 + 2];
            }
            for (j = 0; j < k; j++)
                if (cnt[j]) {
                    cen[j * 3] = sl[j * 3] / cnt[j];
                    cen[j * 3 + 1] = sl[j * 3 + 1] / cnt[j];
                    cen[j * 3 + 2] = sl[j * 3 + 2] / cnt[j];
                }
        }
        var res = [];
        for (j = 0; j < k; j++)
            if (cnt[j])
                res.push({ n: cnt[j], c: [Math.round(sc[j * 3] / cnt[j]), Math.round(sc[j * 3 + 1] / cnt[j]), Math.round(sc[j * 3 + 2] / cnt[j])] });
        res.sort(function (a, b) { return b.n - a.n; });
        return res;
    }
    function analisis() {
        var cv = $('pl-cv');
        if (!cv.width)
            return;
        var k = Math.min(1, 200 / Math.max(cv.width, cv.height)), w = Math.max(1, Math.round(cv.width * k)), h = Math.max(1, Math.round(cv.height * k));
        var t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        var x = t.getContext('2d', { willReadFrequently: true });
        x.drawImage(cv, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, skip = $('pl-bw').checked, N = w * h, L = new Float32Array(N * 3), C = new Uint8Array(N * 3), m = 0;
        for (var i = 0; i < N; i++) {
            var p = i * 4;
            if (d[p + 3] < 128)
                continue;
            var r = d[p], g = d[p + 1], b = d[p + 2];
            if (skip) {
                var hi = Math.max(r, g, b), lo = Math.min(r, g, b);
                if (lo > 240 || hi < 16)
                    continue;
            }
            lab(r, g, b);
            L[m * 3] = LL;
            L[m * 3 + 1] = LA;
            L[m * 3 + 2] = LB;
            C[m * 3] = r;
            C[m * 3 + 1] = g;
            C[m * 3 + 2] = b;
            m++;
        }
        if (!m) {
            PL.pal = [];
            render();
            pinfo('Tidak ada warna yang bisa diambil. Matikan filter putih/hitam atau pakai gambar lain.');
            return;
        }
        var k2 = Math.min(+$('pl-n').value, m);
        PL.pal = kmeans(L, C, m, k2);
        PL.tot = m;
        render();
        pinfo(PL.pal.length + ' warna dominan ditemukan. Ketuk kotak untuk menyalin.');
    }
    function render() {
        var g = $('pl-grid');
        g.textContent = '';
        PL.pal.forEach(function (e) {
            g.append(kartu(e.c, fmt(), (e.n / PL.tot * 100).toFixed(e.n / PL.tot < .1 ? 1 : 0) + '%', salinInfo));
        });
        $('pl-copy').disabled = $('pl-png').disabled = !PL.pal.length;
    }
    function muatPal(draw, w, h) {
        var k = Math.min(1, 1024 / Math.max(w, h)), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k)), cv = $('pl-cv');
        cv.width = cw;
        cv.height = ch;
        var cx = cv.getContext('2d', { willReadFrequently: true });
        cx.clearRect(0, 0, cw, ch);
        cx.drawImage(draw, 0, 0, cw, ch);
        $('pl-pv').hidden = false;
        $('pl-pick').textContent = '';
        analisis();
    }
    function pakaiPalet(canvas) { muatPal(canvas, canvas.width, canvas.height); }
    $('pl-file').onchange = function () {
        var f = this.files[0];
        if (!f)
            return;
        pinfo('Membaca gambar…');
        bacaGambar(f, function (im) { muatPal(im, im.naturalWidth, im.naturalHeight); }, function () { pinfo('Gambar tidak bisa dibaca. Pakai JPG, PNG, atau WebP.'); });
    };
    var tm = 0;
    $('pl-n').addEventListener('input', function () { $('pl-nv').textContent = this.value; clearTimeout(tm); tm = setTimeout(analisis, 200); });
    $('pl-bw').addEventListener('change', analisis);
    $('pl-f').addEventListener('change', function () {
        render();
        var pk = $('pl-pick');
        if (pk.firstChild && PL.pick) {
            pk.textContent = '';
            pk.append(kartu(PL.pick, fmt(), 'Warna terpilih', salinInfo));
        }
    });
    $('pl-cv').addEventListener('click', function (e) {
        var cv = this, r = cv.getBoundingClientRect();
        var x = Math.min(cv.width - 1, Math.max(0, Math.floor((e.clientX - r.left) * cv.width / r.width))), y = Math.min(cv.height - 1, Math.max(0, Math.floor((e.clientY - r.top) * cv.height / r.height)));
        var d = cv.getContext('2d').getImageData(x, y, 1, 1).data;
        if (d[3] < 10) {
            pinfo('Bagian itu transparan. Ketuk bagian lain.');
            return;
        }
        PL.pick = [d[0], d[1], d[2]];
        var pk = $('pl-pick');
        pk.textContent = '';
        pk.append(kartu(PL.pick, fmt(), 'Warna terpilih', salinInfo));
        salinInfo(kode(PL.pick, fmt()));
    });
    $('pl-copy').onclick = function () {
        if (!PL.pal.length)
            return;
        salinInfo(PL.pal.map(function (e) { return kode(e.c, fmt()); }).join('\n'));
    };
    $('pl-png').onclick = function () {
        if (!PL.pal.length)
            return;
        var n = PL.pal.length, W = 1200, H = 420, c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        var x = c.getContext('2d'), sw = W / n;
        PL.pal.forEach(function (e, i) {
            x.fillStyle = hx(e.c[0], e.c[1], e.c[2]);
            x.fillRect(Math.floor(i * sw), 0, Math.ceil(sw), H);
            var lum = (e.c[0] * 299 + e.c[1] * 587 + e.c[2] * 114) / 1000;
            x.fillStyle = lum > 150 ? '#111' : '#fff';
            x.textAlign = 'center';
            x.font = '700 ' + Math.max(14, Math.min(30, sw / 6)) + 'px system-ui,sans-serif';
            x.fillText(hx(e.c[0], e.c[1], e.c[2]), i * sw + sw / 2, H - 28);
        });
        c.toBlob(function (b) { if (b) {
            unduhBlob(b, 'palet-warna.png');
            pinfo('Palet PNG diunduh.');
        } }, 'image/png');
    };
})();
