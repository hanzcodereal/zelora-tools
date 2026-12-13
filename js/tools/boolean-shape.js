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
    function load(f) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(f); }); }
    function blob(c, t, q) { return new Promise(function (r) { c.toBlob(r, t, q); }); }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function copy(t, el) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { el.textContent = 'Tersalin ✓'; }, function () { el.textContent = 'Gagal menyalin'; }); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    (function () {
        if (!$('bo-go'))
            return;
        var SEG = [[], ['LB'], ['BR'], ['LR'], ['RT'], ['RT', 'LB'], ['BT'], ['LT'], ['TL'], ['TB'], ['TL', 'BR'], ['TR'], ['RL'], ['RB'], ['BL'], []], RES = '', st = function (m) { $('bo-s').textContent = m; };
        function rdp(p, e) {
            if (p.length < 3)
                return p;
            var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, m = 0, at = 0;
            for (var i = 1; i < p.length - 1; i++) {
                var t = l2 ? Math.max(0, Math.min(1, ((p[i][0] - a[0]) * dx + (p[i][1] - a[1]) * dy) / l2)) : 0, d = Math.hypot(p[i][0] - a[0] - t * dx, p[i][1] - a[1] - t * dy);
                if (d > m) {
                    m = d;
                    at = i;
                }
            }
            if (m <= e)
                return [a, b];
            return rdp(p.slice(0, at + 1), e).slice(0, -1).concat(rdp(p.slice(at), e));
        }
        function trace(w, h, paint, mp) {
            var g = cv(w, h).getContext('2d', { willReadFrequently: true });
            paint(g);
            var data = g.getImageData(0, 0, w, h).data, A = function (x, y) { return data[(y * w + x) * 4 + 3]; }, next = new Map(), x, y, d = '';
            for (y = 0; y < h - 1; y++)
                for (x = 0; x < w - 1; x++) {
                    var k = (A(x, y) > 127) * 8 + (A(x + 1, y) > 127) * 4 + (A(x + 1, y + 1) > 127) * 2 + (A(x, y + 1) > 127);
                    if (k === 0 || k === 15)
                        continue;
                    var i = y * w + x, E = { T: i * 2, R: (i + 1) * 2 + 1, B: (i + w) * 2, L: i * 2 + 1 };
                    SEG[k].forEach(function (q) { next.set(E[q[0]], E[q[1]]); });
                }
            var pt = function (key) { var i = key >> 1, x = i % w, y = (i - x) / w, v = key & 1, a = A(x, y), b = v ? A(x, y + 1) : A(x + 1, y), t = (127.5 - a) / (b - a); return [x + .5 + (v ? 0 : t), y + .5 + (v ? t : 0)]; };
            var n2 = function (v) { return Math.round(v * 100) / 100; };
            while (next.size) {
                var k2 = next.keys().next().value, L = [], far = 0, j;
                while (next.has(k2)) {
                    L.push(pt(k2));
                    var nx = next.get(k2);
                    next.delete(k2);
                    k2 = nx;
                }
                if (L.length < 8)
                    continue;
                for (j = 0; j < L.length; j++)
                    if (Math.hypot(L[j][0] - L[0][0], L[j][1] - L[0][1]) > Math.hypot(L[far][0] - L[0][0], L[far][1] - L[0][1]))
                        far = j;
                var q = rdp(L.slice(0, far + 1), .5).slice(0, -1).concat(rdp(L.slice(far).concat([L[0]]), .5).slice(0, -1)).map(mp), n = q.length;
                if (n < 3)
                    continue;
                var md = function (a, b) { return n2((a[0] + b[0]) / 2) + ' ' + n2((a[1] + b[1]) / 2); };
                d += 'M' + md(q[n - 1], q[0]);
                for (j = 0; j < n; j++)
                    d += 'Q' + n2(q[j][0]) + ' ' + n2(q[j][1]) + ' ' + md(q[j], q[(j + 1) % n]);
                d += 'Z';
            }
            return d;
        }
        function getD(t) { t = t.trim(); var r = [], re = /\sd=["']([^"']+)["']/g, m; while ((m = re.exec(t)))
            r.push(m[1]); return r.length ? r.join(' ') : t; }
        $('bo-go').onclick = function () {
            var da = getD($('bo-a').value), db = getD($('bo-b').value);
            if (!da || !db) {
                st('Isi bentuk A dan B dulu.');
                return;
            }
            var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
            sv.style.cssText = 'position:absolute;left:-9999px;width:10px;height:10px';
            var pa = document.createElementNS(NS, 'path'), pb = document.createElementNS(NS, 'path');
            pa.setAttribute('d', da);
            pb.setAttribute('d', db);
            sv.appendChild(pa);
            sv.appendChild(pb);
            document.body.appendChild(sv);
            var ba, bb;
            try {
                ba = pa.getBBox();
                bb = pb.getBBox();
            }
            catch (e) { }
            sv.remove();
            if (!ba || !bb || (!ba.width && !ba.height) || (!bb.width && !bb.height)) {
                st('Path tidak valid. Pastikan isinya data path (d) yang benar.');
                return;
            }
            var x0 = Math.min(ba.x, bb.x), y0 = Math.min(ba.y, bb.y), x1 = Math.max(ba.x + ba.width, bb.x + bb.width), y1 = Math.max(ba.y + ba.height, bb.y + bb.height), bw = x1 - x0, bh = y1 - y0, pad = 4, sc = Math.min(1400 / bw, 1400 / bh), W = Math.ceil(bw * sc) + pad * 2, H = Math.ceil(bh * sc) + pad * 2, op = $('bo-op').value, A, B;
            try {
                A = new Path2D(da);
                B = new Path2D(db);
            }
            catch (e) {
                st('Path tidak valid.');
                return;
            }
            var d = trace(W, H, function (g) {
                g.setTransform(sc, 0, 0, sc, -x0 * sc + pad, -y0 * sc + pad);
                var fa = op === 'ba' ? B : A, fb = op === 'ba' ? A : B;
                g.fill(fa);
                g.globalCompositeOperation = op === 'u' ? 'source-over' : op === 'i' ? 'destination-in' : op === 'x' ? 'xor' : 'destination-out';
                g.fill(fb);
            }, function (q) { return [(q[0] - pad) / sc + x0, (q[1] - pad) / sc + y0]; });
            if (!d) {
                st('Hasilnya kosong (kedua bentuk tidak beririsan untuk operasi ini).');
                return;
            }
            RES = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x0, y0, bw, bh].map(function (v) { return Math.round(v * 100) / 100; }).join(' ') + '"><path fill="#ff2d46" fill-rule="evenodd" d="' + d + '"/></svg>';
            $('bo-o').value = RES;
            var pv = $('bo-pv');
            pv.hidden = false;
            pv.innerHTML = RES;
            st('Selesai. Hasil berupa kurva halus hasil trace, bukan path asli.');
        };
        $('bo-cs').onclick = function () { if (RES)
            copy(RES, this); };
        $('bo-dl').onclick = function () { if (RES)
            save(new Blob([RES], { type: 'image/svg+xml' }), 'boolean-zelora.svg'); };
        wire('t-bool', 'p-bool');
    })();
    (function () {
        var F = $('vg-f');
        if (!F)
            return;
        var VID = null, st = function (m) { $('vg-st').textContent = m; };
        $('vg-r').addEventListener('input', function () { $('vg-rv').textContent = this.value; });
        var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        function lzw(ix) {
            var out = [], acc = 0, nb = 0, cs = 9, nx = 258, dict = new Map(), cur = ix[0], i;
            function emit(c) { acc |= c << nb; nb += cs; while (nb >= 8) {
                out.push(acc & 255);
                acc >>>= 8;
                nb -= 8;
            } }
            emit(256);
            for (i = 1; i < ix.length; i++) {
                var k = ix[i], key = cur * 256 + k, v = dict.get(key);
                if (v !== undefined)
                    cur = v;
                else {
                    emit(cur);
                    if (nx === 4096) {
                        emit(256);
                        dict.clear();
                        nx = 258;
                        cs = 9;
                    }
                    else {
                        if (nx >= (1 << cs))
                            cs++;
                        dict.set(key, nx++);
                    }
                    cur = k;
                }
            }
            emit(cur);
            emit(257);
            if (nb > 0)
                out.push(acc & 255);
            return out;
        }
        function frame(c, w, h, delay) {
            var d = c.getContext('2d').getImageData(0, 0, w, h).data, ix = new Uint8Array(w * h), x, y, p = 0, q = 0;
            for (y = 0; y < h; y++)
                for (x = 0; x < w; x++, p += 4, q++) {
                    var t = (BAY[(y & 3) * 4 + (x & 3)] - 7.5) * 5;
                    var r = Math.max(0, Math.min(5, Math.round((d[p] + t) / 51))), g = Math.max(0, Math.min(6, Math.round((d[p + 1] + t) / 42.5))), b = Math.max(0, Math.min(5, Math.round((d[p + 2] + t) / 51)));
                    ix[q] = r * 42 + g * 6 + b;
                }
            var o = [0x21, 0xF9, 4, 0, delay & 255, delay >> 8, 0, 0, 0x2C, 0, 0, 0, 0, w & 255, w >> 8, h & 255, h >> 8, 0, 8], z = lzw(ix);
            for (var i = 0; i < z.length; i += 255) {
                var n = Math.min(255, z.length - i);
                o.push(n);
                for (var j = 0; j < n; j++)
                    o.push(z[i + j]);
            }
            o.push(0);
            return o;
        }
        function head(w, h) {
            var o = [71, 73, 70, 56, 57, 97, w & 255, w >> 8, h & 255, h >> 8, 0xF7, 0, 0], r, g, b;
            for (r = 0; r < 6; r++)
                for (g = 0; g < 7; g++)
                    for (b = 0; b < 6; b++)
                        o.push(r * 51, Math.round(g * 255 / 6), b * 51);
            while (o.length < 13 + 768)
                o.push(0);
            return o.concat([0x21, 0xFF, 11, 78, 69, 84, 83, 67, 65, 80, 69, 50, 46, 48, 3, 1, 0, 0, 0]);
        }
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            VID = document.createElement('video');
            VID.muted = true;
            VID.playsInline = true;
            VID.preload = 'auto';
            VID.onloadedmetadata = function () { $('vg-go').disabled = false; st('Durasi video: ' + VID.duration.toFixed(1) + ' detik · ' + VID.videoWidth + ' × ' + VID.videoHeight); };
            VID.onerror = function () { st('Video tidak bisa dibaca di browser ini.'); };
            VID.src = URL.createObjectURL(f);
        };
        $('vg-go').onclick = async function () {
            if (!VID)
                return;
            var btn = this;
            btn.disabled = true;
            try {
                var fps = +$('vg-r').value, t0 = Math.max(0, +$('vg-s').value || 0), dur = Math.min(10, +$('vg-d').value || 3, Math.max(.2, VID.duration - t0)), n = Math.max(1, Math.floor(dur * fps)), w = +$('vg-w').value, h = Math.max(2, Math.round(w * VID.videoHeight / VID.videoWidth)), c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }), out = head(w, h), i;
                for (i = 0; i < n; i++) {
                    VID.currentTime = Math.min(VID.duration - .01, t0 + i / fps);
                    await new Promise(function (r) { VID.onseeked = r; });
                    g.drawImage(VID, 0, 0, w, h);
                    out = out.concat(frame(c, w, h, Math.round(100 / fps)));
                    st('Memproses frame ' + (i + 1) + ' / ' + n + '…');
                    if (i % 3 === 2)
                        await wait(0);
                }
                out.push(0x3B);
                var b = new Blob([new Uint8Array(out)], { type: 'image/gif' }), pv = $('vg-pv'), im = new Image();
                im.src = URL.createObjectURL(b);
                im.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh';
                pv.hidden = false;
                pv.innerHTML = '';
                pv.appendChild(im);
                save(b, 'zelora.gif');
                st('Selesai: ' + n + ' frame · ' + Math.round(b.size / 1024) + ' KB');
            }
            catch (e) {
                st('Gagal membuat GIF. Coba kurangi durasi atau lebar.');
            }
            btn.disabled = false;
        };
        wire('t-v2g', 'p-v2g');
    })();
    (function () {
        var F = $('gf-f');
        if (!F)
            return;
        var st = function (m) { $('gf-s').textContent = m; };
        var CT = null;
        function crc(u) { if (!CT) {
            CT = [];
            for (var n = 0; n < 256; n++) {
                var c = n;
                for (var k = 0; k < 8; k++)
                    c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
                CT[n] = c >>> 0;
            }
        } var c2 = -1; for (var i = 0; i < u.length; i++)
            c2 = CT[(c2 ^ u[i]) & 255] ^ (c2 >>> 8); return (c2 ^ -1) >>> 0; }
        function zip(files) {
            var parts = [], cd = [], off = 0;
            files.forEach(function (f) {
                var nm = new TextEncoder().encode(f.n), cr = crc(f.d), h = new DataView(new ArrayBuffer(30));
                h.setUint32(0, 0x04034b50, true);
                h.setUint16(4, 20, true);
                h.setUint32(14, cr, true);
                h.setUint32(18, f.d.length, true);
                h.setUint32(22, f.d.length, true);
                h.setUint16(26, nm.length, true);
                parts.push(new Uint8Array(h.buffer), nm, f.d);
                var c = new DataView(new ArrayBuffer(46));
                c.setUint32(0, 0x02014b50, true);
                c.setUint16(4, 20, true);
                c.setUint16(6, 20, true);
                c.setUint32(16, cr, true);
                c.setUint32(20, f.d.length, true);
                c.setUint32(24, f.d.length, true);
                c.setUint16(28, nm.length, true);
                c.setUint32(42, off, true);
                cd.push(new Uint8Array(c.buffer), nm);
                off += 30 + nm.length + f.d.length;
            });
            var csz = cd.reduce(function (a, x) { return a + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
            e.setUint32(0, 0x06054b50, true);
            e.setUint16(8, files.length, true);
            e.setUint16(10, files.length, true);
            e.setUint32(12, csz, true);
            e.setUint32(16, off, true);
            return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
        }
        F.onchange = function () { $('gf-go').disabled = !F.files.length; st(F.files.length ? F.files[0].name : ''); };
        $('gf-go').onclick = async function () {
            var f = F.files[0], btn = this;
            if (!f)
                return;
            if (!window.ImageDecoder) {
                st('Browser ini belum mendukung pemecah frame. Pakai Chrome atau Edge terbaru.');
                return;
            }
            btn.disabled = true;
            try {
                var dec = new ImageDecoder({ data: await f.arrayBuffer(), type: f.type || 'image/gif' });
                await dec.tracks.ready;
                var n = dec.tracks.selectedTrack.frameCount, files = [], i, base = (f.name.replace(/[.][^.]+$/, '') || 'frame');
                for (i = 0; i < n; i++) {
                    var r = await dec.decode({ frameIndex: i }), im = r.image, c = cv(im.displayWidth, im.displayHeight);
                    c.getContext('2d').drawImage(im, 0, 0);
                    im.close();
                    var b = await blob(c, 'image/png');
                    files.push({ n: base + '-' + String(i + 1).padStart(3, '0') + '.png', d: new Uint8Array(await b.arrayBuffer()) });
                    st('Frame ' + (i + 1) + ' / ' + n + '…');
                    if (i % 4 === 3)
                        await wait(0);
                }
                save(zip(files), base + '-frames.zip');
                st('Selesai: ' + n + ' frame dalam ZIP.');
            }
            catch (e) {
                st('Gagal memecah file. Pastikan GIF/WebP animasi valid.');
            }
            btn.disabled = false;
        };
        wire('t-g2f', 'p-g2f');
    })();
    (function () {
        var F = $('up-f');
        if (!F)
            return;
        var IM = null, NAME = 'foto', st = function (m) { $('up-s').textContent = m; };
        $('up-k').addEventListener('input', function () { $('up-kv').textContent = this.value; });
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            NAME = (f.name || 'foto').replace(/[.][^.]+$/, '') || 'foto';
            load(f).then(function (im) { IM = im; $('up-go').disabled = false; st(im.naturalWidth + ' × ' + im.naturalHeight + ' px'); }, function () { st('Foto tidak bisa dibaca.'); });
        };
        $('up-go').onclick = async function () {
            if (!IM)
                return;
            var btn = this, x = +$('up-x').value, W = IM.naturalWidth * x, H = IM.naturalHeight * x;
            if (W * H > 64e6 || Math.max(W, H) > 12000) {
                st('Hasil terlalu besar (' + W + ' × ' + H + '). Pilih perbesaran lebih kecil atau foto yang lebih kecil.');
                return;
            }
            btn.disabled = true;
            st('Memperbesar…');
            await wait(30);
            try {
                var cur = IM, cw = IM.naturalWidth, ch = IM.naturalHeight;
                while (cw < W || ch < H) {
                    var nw = Math.min(W, cw * 2), nh = Math.min(H, ch * 2), c = cv(Math.round(nw), Math.round(nh)), g = c.getContext('2d');
                    g.imageSmoothingEnabled = true;
                    g.imageSmoothingQuality = 'high';
                    g.drawImage(cur, 0, 0, c.width, c.height);
                    cur = c;
                    cw = c.width;
                    ch = c.height;
                }
                var a = $('up-k').value / 100 * .8;
                if (a > 0) {
                    var g2 = cur.getContext('2d', { willReadFrequently: true }), im = g2.getImageData(0, 0, cw, ch), s = im.data, o = new Uint8ClampedArray(s), w4 = cw * 4, y, xx, k;
                    for (y = 1; y < ch - 1; y++)
                        for (xx = 1; xx < cw - 1; xx++) {
                            var p = y * w4 + xx * 4;
                            for (k = 0; k < 3; k++) {
                                var q = p + k;
                                o[q] = s[q] * (1 + 4 * a) - a * (s[q - 4] + s[q + 4] + s[q - w4] + s[q + w4]);
                            }
                        }
                    g2.putImageData(new ImageData(o, cw, ch), 0, 0);
                }
                var b = await blob(cur, 'image/png'), pv = $('up-pv'), i2 = new Image();
                i2.src = URL.createObjectURL(b);
                i2.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh';
                pv.hidden = false;
                pv.innerHTML = '';
                pv.appendChild(i2);
                save(b, NAME + '-' + x + 'x.png');
                st('Selesai: ' + cw + ' × ' + ch + ' px · ' + (b.size / 1048576).toFixed(1) + ' MB');
            }
            catch (e) {
                st('Gagal memperbesar. Coba perbesaran lebih kecil.');
            }
            btn.disabled = false;
        };
        wire('t-ups', 'p-ups');
    })();
})();
