"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    function box3(a, w, h) {
        var t = new Uint8Array(a.length), o = new Uint8Array(a.length), x, y, i;
        for (y = 0; y < h; y++)
            for (x = 0; x < w; x++) {
                i = y * w + x;
                t[i] = ((x > 0 ? a[i - 1] : a[i]) + a[i] + (x < w - 1 ? a[i + 1] : a[i])) / 3 | 0;
            }
        for (y = 0; y < h; y++)
            for (x = 0; x < w; x++) {
                i = y * w + x;
                o[i] = ((y > 0 ? t[i - w] : t[i]) + t[i] + (y < h - 1 ? t[i + w] : t[i])) / 3 | 0;
            }
        return o;
    }
    function dil(src, w, h, rx, ry) {
        var t = new Uint8Array(w * h), o = new Uint8Array(w * h), ps = new Int32Array(Math.max(w, h) + 1), x, y, a, b;
        for (y = 0; y < h; y++) {
            ps[0] = 0;
            for (x = 0; x < w; x++)
                ps[x + 1] = ps[x] + src[y * w + x];
            for (x = 0; x < w; x++) {
                a = Math.max(0, x - rx);
                b = Math.min(w, x + rx + 1);
                if (ps[b] - ps[a] > 0)
                    t[y * w + x] = 1;
            }
        }
        for (x = 0; x < w; x++) {
            ps[0] = 0;
            for (y = 0; y < h; y++)
                ps[y + 1] = ps[y] + t[y * w + x];
            for (y = 0; y < h; y++) {
                a = Math.max(0, y - ry);
                b = Math.min(h, y + ry + 1);
                if (ps[b] - ps[a] > 0)
                    o[y * w + x] = 1;
            }
        }
        return o;
    }
    function label(E, M, w, h, minInk) {
        var n = w * h, L = new Int32Array(n), st = new Int32Array(n), out = [], c = 0, i0, sp, i, x, y;
        for (i0 = 0; i0 < n; i0++) {
            if (!M[i0] || L[i0])
                continue;
            c++;
            sp = 0;
            st[sp++] = i0;
            L[i0] = c;
            var x0 = w, y0 = h, x1 = -1, y1 = -1, ink = 0;
            while (sp) {
                i = st[--sp];
                x = i % w;
                y = (i / w) | 0;
                if (E[i]) {
                    ink++;
                    if (x < x0)
                        x0 = x;
                    if (x > x1)
                        x1 = x;
                    if (y < y0)
                        y0 = y;
                    if (y > y1)
                        y1 = y;
                }
                if (x > 0 && M[i - 1] && !L[i - 1]) {
                    L[i - 1] = c;
                    st[sp++] = i - 1;
                }
                if (x < w - 1 && M[i + 1] && !L[i + 1]) {
                    L[i + 1] = c;
                    st[sp++] = i + 1;
                }
                if (y > 0 && M[i - w] && !L[i - w]) {
                    L[i - w] = c;
                    st[sp++] = i - w;
                }
                if (y < h - 1 && M[i + w] && !L[i + w]) {
                    L[i + w] = c;
                    st[sp++] = i + w;
                }
            }
            out[c] = ink >= minInk && x1 >= x0 ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ink: ink, id: c } : null;
        }
        return { L: L, list: out };
    }
    function iou(a, b) {
        var x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h);
        if (x1 <= x0 || y1 <= y0)
            return 0;
        var i = (x1 - x0) * (y1 - y0);
        return i / (a.w * a.h + b.w * b.h - i);
    }
    function hex(r, g, b) { return '#' + [r, g, b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
    function core(d, w, h, P) {
        var n = w * h, R = new Uint8Array(n), G = new Uint8Array(n), B = new Uint8Array(n), i, x, y;
        for (i = 0; i < n; i++) {
            R[i] = d[i * 4];
            G[i] = d[i * 4 + 1];
            B[i] = d[i * 4 + 2];
        }
        if (P.blur) {
            R = box3(R, w, h);
            G = box3(G, w, h);
            B = box3(B, w, h);
        }
        var E = new Uint8Array(n), T = P.t;
        for (y = 1; y < h - 1; y++)
            for (x = 1; x < w - 1; x++) {
                i = y * w + x;
                var dx = Math.max(Math.abs(R[i + 1] - R[i - 1]), Math.abs(G[i + 1] - G[i - 1]), Math.abs(B[i + 1] - B[i - 1]));
                var dy = Math.max(Math.abs(R[i + w] - R[i - w]), Math.abs(G[i + w] - G[i - w]), Math.abs(B[i + w] - B[i - w]));
                if (dx > T || dy > T)
                    E[i] = 1;
            }
        var big = Math.max(w, h), minInk = Math.max(3, Math.round(P.m * .8));
        function e3(px, py) { for (var j = -1; j <= 1; j++) {
            var yy = py + j;
            if (yy < 0 || yy >= h)
                continue;
            for (var k = -1; k <= 1; k++) {
                var xx = px + k;
                if (xx >= 0 && xx < w && E[yy * w + xx])
                    return 1;
            }
        } return 0; }
        function line(px, py, dx, dy, nx, ny, len) {
            var a = Math.floor(len * .15), b = Math.ceil(len * .85), hit = 0, tot = 0, t, k;
            for (t = a; t < b; t++) {
                tot++;
                for (k = 0; k < 3; k++) {
                    var X = px + dx * t + nx * k, Y = py + dy * t + ny * k;
                    if (X >= 0 && X < w && Y >= 0 && Y < h && E[Y * w + X]) {
                        hit++;
                        break;
                    }
                }
            }
            return tot ? hit / tot : 0;
        }
        function isFrame(b) {
            if (b.w < 12 || b.h < 12)
                return false;
            var x0 = b.x, y0 = b.y, x1 = b.x + b.w - 1, y1 = b.y + b.h - 1;
            return line(x0, y0, 1, 0, 0, 1, b.w) >= .6 && line(x0, y1, 1, 0, 0, -1, b.w) >= .6 && line(x0, y0, 0, 1, 1, 0, b.h) >= .6 && line(x1, y0, 0, 1, -1, 0, b.h) >= .6;
        }
        function isEll(b) {
            var mn = Math.min(b.w, b.h), mx = Math.max(b.w, b.h);
            if (mn < 10 || mn / mx < .78)
                return false;
            var cx = b.x + (b.w - 1) / 2, cy = b.y + (b.h - 1) / 2, a = b.w / 2 - 1, bb = b.h / 2 - 1, hit = 0, N = 48, t;
            for (t = 0; t < N; t++) {
                var an = t / N * 6.2832;
                hit += e3(Math.round(cx + a * Math.cos(an)), Math.round(cy + bb * Math.sin(an)));
            }
            return hit / N >= .82;
        }
        function radius(b) {
            var mn = Math.min(b.w, b.h), m = Math.floor(mn / 2), cs = [[b.x, b.y, 1, 1], [b.x + b.w - 1, b.y, -1, 1], [b.x, b.y + b.h - 1, 1, -1], [b.x + b.w - 1, b.y + b.h - 1, -1, -1]], s = 0;
            cs.forEach(function (c) { var k = 0; for (; k < m; k++)
                if (e3(c[0] + c[2] * k, c[1] + c[3] * k))
                    break; s += k; });
            var r = s / 4 * 3.41;
            return r < .05 * mn ? 0 : Math.min(r, mn / 2);
        }
        function cols(b) {
            var step = Math.max(1, Math.floor(Math.sqrt(b.w * b.h / 2500))), hist = new Uint16Array(4096), sm = new Float32Array(4096 * 3), sx, sy, k, cnt = 0, mr = 0, mg = 0, mb = 0, pts = [];
            for (sy = b.y; sy < b.y + b.h; sy += step)
                for (sx = b.x; sx < b.x + b.w; sx += step) {
                    k = (sy * w + sx) * 4;
                    var r = d[k], g = d[k + 1], bl = d[k + 2], q = (r >> 4) << 8 | (g >> 4) << 4 | (bl >> 4);
                    hist[q]++;
                    sm[q * 3] += r;
                    sm[q * 3 + 1] += g;
                    sm[q * 3 + 2] += bl;
                    mr += r;
                    mg += g;
                    mb += bl;
                    cnt++;
                    pts.push(r, g, bl);
                }
            var bq = 0;
            for (k = 1; k < 4096; k++)
                if (hist[k] > hist[bq])
                    bq = k;
            var br = sm[bq * 3] / hist[bq], bg = sm[bq * 3 + 1] / hist[bq], bb = sm[bq * 3 + 2] / hist[bq], fr = 0, fg = 0, fb = 0, fc = 0;
            for (k = 0; k < pts.length; k += 3) {
                if (Math.abs(pts[k] - br) + Math.abs(pts[k + 1] - bg) + Math.abs(pts[k + 2] - bb) > 90) {
                    fr += pts[k];
                    fg += pts[k + 1];
                    fb += pts[k + 2];
                    fc++;
                }
            }
            return { bg: hex(br, bg, bb), fg: fc > 2 ? hex(fr / fc, fg / fc, fb / fc) : hex(br, bg, bb), mean: hex(mr / cnt, mg / cnt, mb / cnt) };
        }
        var cand = [], E2 = E;
        if (P.lv !== 'obj') {
            var Mf = dil(E, w, h, 1, 1), lf = label(E, Mf, w, h, minInk * 2), isF = [], any = false;
            lf.list.forEach(function (b) {
                if (!b || b.w * b.h > .92 * n)
                    return;
                if (b.w < P.m * 2 && b.h < P.m * 2)
                    return;
                var band = 0, tot = 0, x0 = b.x, y0 = b.y, x1 = b.x + b.w - 1, y1 = b.y + b.h - 1, bd = 3;
                for (var yy = y0; yy <= y1; yy++)
                    for (var xx = x0; xx <= x1; xx++) {
                        var ii = yy * w + xx;
                        if (lf.L[ii] === b.id && E[ii]) {
                            tot++;
                            if (xx - x0 < bd || x1 - xx < bd || yy - y0 < bd || y1 - yy < bd)
                                band++;
                        }
                    }
                if (tot && band / tot >= .55 && isFrame(b) && !isEll(b)) {
                    b.lvl = 0;
                    cand.push(b);
                    isF[b.id] = 1;
                    any = true;
                }
            });
            if (any) {
                E2 = new Uint8Array(E);
                for (i = 0; i < n; i++)
                    if (E[i] && isF[lf.L[i]])
                        E2[i] = 0;
            }
        }
        if (P.lv !== 'blk') {
            var g = P.g, Mo = dil(E2, w, h, Math.max(1, Math.round(g * 1.6)), Math.max(1, Math.round(g * .5))), lo = label(E2, Mo, w, h, minInk);
            lo.list.forEach(function (b) {
                if (!b || b.w * b.h > .92 * n)
                    return;
                if (b.w < P.m && b.h < P.m)
                    return;
                if (b.w * b.h > .035 * n && !isEll(b)) {
                    var Ms = new Uint8Array(n), yy, xx;
                    for (yy = b.y; yy < b.y + b.h; yy++)
                        for (xx = b.x; xx < b.x + b.w; xx++) {
                            var q = yy * w + xx;
                            if (lo.L[q] === b.id && E2[q])
                                Ms[q] = 1;
                        }
                    var Md = dil(Ms, w, h, Math.max(1, Math.round(g * .8)), 1), ls = label(Ms, Md, w, h, minInk), sub = 0;
                    ls.list.forEach(function (c) { if (c && !(c.w * c.h > .8 * b.w * b.h) && (c.w >= P.m || c.h >= P.m)) {
                        c.lvl = 1;
                        cand.push(c);
                        sub++;
                    } });
                    if (sub)
                        return;
                }
                b.lvl = 1;
                cand.push(b);
            });
        }
        cand.sort(function (a, b) { return a.lvl - b.lvl || b.ink - a.ink; });
        var keep = [];
        cand.forEach(function (b) { for (var j = 0; j < keep.length; j++)
            if (iou(keep[j], b) > .85)
                return; keep.push(b); });
        keep = keep.filter(function (b) { if (b.lvl === 0 || b.w * b.h < .02 * n)
            return true; var c = 0; keep.forEach(function (o) { if (o !== b && o.x >= b.x - 2 && o.y >= b.y - 2 && o.x + o.w <= b.x + b.w + 2 && o.y + o.h <= b.y + b.h + 2)
            c++; }); return c < 4; });
        if (keep.length > 450) {
            keep.sort(function (a, b) { return b.ink - a.ink; });
            keep = keep.slice(0, 450);
        }
        var out = keep.map(function (b) {
            var mn = Math.min(b.w, b.h), mx = Math.max(b.w, b.h), k, Rr = 0;
            if (isEll(b)) {
                k = 'lingkaran';
                Rr = mn / 2;
            }
            else if (b.lvl === 0 || isFrame(b)) {
                Rr = radius(b);
                if (b.h <= .09 * big && b.w / b.h >= 1.7) {
                    k = 'tombol';
                    if (Rr > .4 * mn)
                        Rr = mn / 2;
                }
                else
                    k = mn > .08 * big ? 'kartu' : 'kotak';
            }
            else if (b.w / b.h >= 2.2 && b.h <= .1 * big || (b.w / b.h >= 1.25 && b.h <= .05 * big))
                k = 'teks';
            else if (mx <= .14 * big)
                k = 'ikon';
            else
                k = 'gambar';
            var c = cols(b), main = k === 'gambar' ? c.mean : (k === 'teks' || k === 'ikon') ? c.fg : c.bg;
            return { x: b.x, y: b.y, w: b.w, h: b.h, k: k, R: Rr, c: main, s: c.fg, bg: c.bg, on: true };
        });
        out.sort(function (a, b) { return b.w * b.h - a.w * a.h; });
        return out;
    }
    var KN = { teks: 'Teks', ikon: 'Ikon', lingkaran: 'Lingkaran', kartu: 'Kartu', tombol: 'Tombol', kotak: 'Kotak', gambar: 'Gambar' };
    var KC = { teks: '#e8c12f', gambar: '#f08a24', kartu: '#1ec8b9', tombol: '#1ec8b9', kotak: '#1ec8b9', lingkaran: '#1ec8b9', ikon: '#1ec8b9' };
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&', '<': '<', '>': '>', '"': '"' }[c]; }); }
    function hh(v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }
    function argb(c, a) { return '#' + hh(a) + c.slice(1); }
    function rr(x, y, w, h, R) {
        var s, g = [];
        R = Math.max(0, Math.min(R, w / 2, h / 2));
        if (R < .5) {
            s = [x, y];
            g = [{ p: [x + w, y] }, { p: [x + w, y + h] }, { p: [x, y + h] }, { p: [x, y] }];
            return { start: s, segs: g };
        }
        var K = .5523 * R;
        s = [x + R, y];
        if (w - 2 * R > .01)
            g.push({ p: [x + w - R, y] });
        g.push({ c1: [x + w - R + K, y], c2: [x + w, y + R - K], p: [x + w, y + R] });
        if (h - 2 * R > .01)
            g.push({ p: [x + w, y + h - R] });
        g.push({ c1: [x + w, y + h - R + K], c2: [x + w - R + K, y + h], p: [x + w - R, y + h] });
        if (w - 2 * R > .01)
            g.push({ p: [x + R, y + h] });
        g.push({ c1: [x + R - K, y + h], c2: [x, y + h - R + K], p: [x, y + h - R] });
        if (h - 2 * R > .01)
            g.push({ p: [x, y + R] });
        g.push({ c1: [x, y + R - K], c2: [x + R - K, y], p: [x + R, y] });
        return { start: s, segs: g };
    }
    function rev(c) {
        var P = [c.start].concat(c.segs.map(function (g) { return g.p; })), o = [], i;
        for (i = c.segs.length; i >= 1; i--) {
            var g = c.segs[i - 1];
            o.push(g.c1 ? { c1: g.c2, c2: g.c1, p: P[i - 1] } : { p: P[i - 1] });
        }
        return { start: P[P.length - 1], segs: o };
    }
    function pstr(c) {
        var f = function (p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); };
        return 'M ' + f(c.start) + c.segs.map(function (g) { return g.c1 ? 'C ' + f(g.c1) + ', ' + f(g.c2) + ', ' + f(g.p) : 'L ' + f(g.p); }).join('');
    }
    function buildXml(B, P) {
        var W = P.W, H = P.H, sc = P.sc, total, items = B.filter(function (b) { return b.on; }), i;
        if (!items.length)
            throw new Error('Tidak ada objek aktif. Ketuk kotak untuk mengaktifkannya lagi.');
        var idx = items.map(function (b, j) { return j; }), cxm = W / 2, cym = H / 2;
        var key = { atas: function (b) { return b.y * 10000 + b.x - b.w * b.h * 1e-6; }, pusat: function (b) { var dx = (b.x + b.w / 2) * sc - cxm, dy = (b.y + b.h / 2) * sc - cym; return dx * dx + dy * dy; }, besar: function (b) { return -b.w * b.h; }, kecil: function (b) { return b.w * b.h; }, sama: function () { return 0; } };
        var rank = [];
        if (P.order === 'acak') {
            var sd = 12345, r = function () { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
            idx.sort(function () { return r() - .5; });
        }
        else
            idx.sort(function (a, b) { return key[P.order](items[a]) - key[P.order](items[b]); });
        idx.forEach(function (it, r) { rank[it] = r; });
        var maxStart = P.order === 'sama' ? 0 : (items.length - 1) * P.delay;
        total = Math.max(1000, Math.round(maxStart + P.hold));
        var nid = 0, L = [], T = [], cnt = {}, stl = [];
        function nxt() { return 100000 + (nid++); }
        function shp(label, d, color, st) { return '  <shape id="' + nxt() + '" label="' + esc(label) + '" startTime="' + st + '" endTime="' + total + '" fillType="color" mediaFillMode="fill">\n    <transform>\n      <location value="' + (W / 2).toFixed(6) + ',' + (H / 2).toFixed(6) + ',0.000000" />\n    </transform>\n    <fillColor value="' + color + '" />\n    <path d="' + d + '" />\n  </shape>'; }
        function txt(label, content, color, cx, cy, size, wrap, st) { return '  <text id="' + nxt() + '" label="' + esc(label) + '" startTime="' + st + '" endTime="' + total + '" fillType="color" mediaFillMode="fill" size="' + size.toFixed(6) + '" font="googlefonts?name=' + esc(P.font || 'Roboto') + '&weight=' + (P.fw || 400) + '" wrapWidth="' + Math.round(wrap) + '" align="center">\n    <transform>\n      <location value="' + cx.toFixed(6) + ',' + cy.toFixed(6) + ',0.000000" />\n    </transform>\n    <fillColor value="' + color + '" />\n    <content>' + esc(content) + '</content>\n  </text>'; }
        items.forEach(function (b, j) {
            var st = P.order === 'sama' ? 0 : rank[j] * P.delay, x = b.x * sc - W / 2, y = b.y * sc - H / 2, w = b.w * sc, h = b.h * sc, R = P.sp === 'kotak' ? 0 : b.R * sc;
            if (P.sp === 'jenis' && b.k === 'lingkaran')
                R = Math.min(w, h) / 2;
            cnt[b.k] = (cnt[b.k] || 0) + 1;
            var nm = KN[b.k] + ' ' + cnt[b.k];
            if (P.fake) {
                var ccx = (b.x + b.w / 2) * sc, ccy = (b.y + b.h / 2) * sc;
                if (b.k === 'teks') {
                    var c = (b.txt && b.txt.trim()) || 'Teks';
                    T.push(txt(nm, c, argb(b.c, 255), ccx, ccy, Math.max(4, h / .85 * (P.tscale || 1)), w * 1.4 + 20, st));
                    return;
                }
                if (b.k === 'ikon' || b.k === 'gambar') {
                    var bl = P.tracer ? P.tracer(b, w, h) : null;
                    if (bl && bl.length) {
                        bl.forEach(function (s, q) { L.push('  ' + s.replace(/id="\d+"/, 'id="' + nxt() + '"').replace(/startTime="\d+" endTime="\d+"/, 'startTime="' + st + '" endTime="' + total + '"').replace(/<location value="[^"]*" \/>/, '<location value="' + ccx.toFixed(6) + ',' + ccy.toFixed(6) + ',0.000000" />')); });
                        return;
                    }
                }
                if (b.k === 'lingkaran')
                    R = Math.min(w, h) / 2;
                L.push(shp(nm, pstr(rr(x, y, w, h, R)), argb(b.c, 255), st));
                return;
            }
            var col = P.st === 'hud' ? KC[b.k] : P.st === 'satu' ? P.one : (P.fm === 'garis' ? b.s : b.c);
            var fillCol = P.st === 'hud' ? KC[b.k] : P.st === 'satu' ? P.one : b.c;
            if (P.fm === 'isi' || P.fm === 'both')
                L.push(shp(nm + (P.fm === 'both' ? ' isi' : ''), pstr(rr(x, y, w, h, R)), argb(fillCol, P.fm === 'both' ? 56 : 255), st));
            if (P.fm === 'garis' || P.fm === 'both') {
                var lw = P.lw * (P.lwScale || 1), o = rr(x, y, w, h, R), d;
                if (Math.min(w, h) <= 2.5 * lw)
                    d = pstr(o);
                else {
                    var inn = rev(rr(x + lw, y + lw, w - 2 * lw, h - 2 * lw, R - lw));
                    o.segs = o.segs.concat([{ p: inn.start }], inn.segs, [{ p: o.start }]);
                    d = pstr(o);
                }
                L.push(shp(nm, d, argb(col, 255), st));
            }
        });
        var all = L.concat(T), gid = 100000 + nid;
        var body = all.join('\n'), bg = argb(P.bg, 255), sc1 = 'width="' + W + '" height="' + H + '" exportWidth="' + W + '" exportHeight="' + H + '" precompose="dynamicResolution"';
        var xml = "<?xml version='1.0' encoding='UTF-8' ?>\n<scene title=\"" + esc(P.name) + '" ' + sc1 + ' bgcolor="' + bg + '" totalTime="' + total + '" fps="60" modifiedTime="' + Date.now() + '" amver="1002592" ffver="106" am="com.alightcreative.motion/5.0.273" amplatform="android" retime="freeze" retimeAdaptFPS="false">\n  <embedScene id="' + gid + '" label="' + esc(P.group) + '" startTime="0" endTime="' + total + '" fillType="intrinsic" mediaFillMode="fill">\n    <transform>\n      <location value="' + (W / 2).toFixed(6) + ',' + (H / 2).toFixed(6) + ',0.000000" />\n    </transform>\n    <fillColor value="#ff000000" />\n    <scene title="" ' + sc1 + ' bgcolor="#00000000" totalTime="' + total + '" fps="60" modifiedTime="0" amver="1002592" ffver="106" am="com.alightcreative.motion/5.0.273" amplatform="android" retime="off" retimeAdaptFPS="false">\n' + body.replace(/^/gm, '    ') + '\n    </scene>\n  </embedScene>\n</scene>\n';
        return { xml: xml, layers: all.length, total: total, starts: rank.map(function (r) { return P.order === 'sama' ? 0 : r * P.delay; }) };
    }
    var SEC = $('p-md'), TAB = $('t-md'), cv = $('md-c'), cx = cv.getContext('2d');
    var busy = false, IMG = null, WK = null, PW = 0, PH = 0, BX = [], ST = [], NAME = 'deteksi', playing = false, pt0 = 0, raf = 0, tmr = 0;
    function say(t) { $('md-s').textContent = t; }
    function info(t) { $('md-i').textContent = t; }
    function P0() { return { t: +$('md-t').value, g: +$('md-g').value, m: +$('md-m').value, blur: $('md-bl').checked, lv: $('md-lv').value }; }
    function XP() {
        var W = Math.max(200, Math.min(4000, +$('md-w').value || 1080));
        return { W: W, H: Math.round(W * PH / PW), sc: W / PW, order: $('md-o').value, delay: +$('md-d').value, hold: +$('md-h').value * 1000, sp: $('md-sp').value, st: $('md-st').value, fm: $('md-fm').value, one: $('md-c1').value, lw: +$('md-lw').value, lwScale: 1, bg: $('md-bg').value, name: NAME, group: 'Deteksi Objek', fake: $('md-md').value === 'fake', font: $('md-fn').value, fw: +$('md-fw').value, tscale: +$('md-ts').value, tracer: tracer };
    }
    function sched() { try {
        var p = XP(), r = buildXml(BX.length ? BX : [{ x: 0, y: 0, w: 1, h: 1, k: 'kotak', R: 0, c: '#fff', s: '#fff', on: true }], p);
        ST = [];
        var it = BX.filter(function (b) { return b.on; }), j = 0;
        BX.forEach(function (b, i) { ST[i] = b.on ? r.starts[j++] : 0; });
    }
    catch (e) {
        ST = [];
    } }
    function draw() {
        if (!IMG)
            return;
        cx.clearRect(0, 0, PW, PH);
        cx.globalAlpha = .42;
        cx.drawImage(IMG, 0, 0, PW, PH);
        cx.globalAlpha = 1;
        var t = playing ? (performance.now() - pt0) : 1e12, st = $('md-st').value, one = $('md-c1').value, lw = Math.max(1.5, PW / 360 * 1.4);
        BX.forEach(function (b, i) {
            if (!b.on) {
                cx.setLineDash([4, 4]);
                cx.strokeStyle = 'rgba(160,160,160,.55)';
                cx.lineWidth = 1;
                cx.strokeRect(b.x + .5, b.y + .5, b.w, b.h);
                cx.setLineDash([]);
                return;
            }
            if (playing && (ST[i] || 0) > t)
                return;
            var col = st === 'hud' ? KC[b.k] : st === 'satu' ? one : b.s;
            cx.strokeStyle = col;
            cx.lineWidth = lw;
            var R = b.k === 'lingkaran' ? Math.min(b.w, b.h) / 2 : b.R;
            cx.beginPath();
            if (cx.roundRect && $('md-sp').value === 'jenis')
                cx.roundRect(b.x, b.y, b.w, b.h, R);
            else
                cx.rect(b.x, b.y, b.w, b.h);
            cx.stroke();
        });
        if (playing) {
            var last = Math.max.apply(null, ST.concat([0]));
            if (t > last + 2200) {
                playing = false;
                $('md-pl').textContent = 'Pratinjau delay';
            }
            else
                raf = requestAnimationFrame(draw);
        }
    }
    function summary() {
        var c = {};
        BX.forEach(function (b) { if (b.on)
            c[b.k] = (c[b.k] || 0) + 1; });
        var a = [];
        for (var k in c)
            a.push(c[k] + ' ' + KN[k].toLowerCase());
        var n = BX.filter(function (b) { return b.on; }).length;
        say(n ? 'Terdeteksi ' + n + ' objek: ' + a.join(', ') + '. Ketuk kotak di gambar untuk menghapus atau mengembalikannya.' : 'Tidak ada objek terdeteksi. Naikkan sensitivitas atau turunkan ukuran minimum.');
        ['md-dl', 'md-cp', 'md-png', 'md-js'].forEach(function (i) { $(i).disabled = !n; });
    }
    function detect() {
        if (!IMG)
            return;
        say('Mendeteksi...');
        setTimeout(function () { try {
            BX = core(WK.data, PW, PH, P0());
        }
        catch (e) {
            BX = [];
            say('Gagal mendeteksi: ' + e.message);
            return;
        } sched(); summary(); draw(); info(''); }, 20);
    }
    function later() { clearTimeout(tmr); tmr = setTimeout(detect, 260); }
    function loadFile(f) {
        NAME = (f.name || 'deteksi').replace(/\.[^.]+$/, '') || 'deteksi';
        var im = new Image();
        im.onload = function () {
            IMG = im;
            var s = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight));
            PW = Math.max(1, Math.round(im.naturalWidth * s));
            PH = Math.max(1, Math.round(im.naturalHeight * s));
            cv.width = PW;
            cv.height = PH;
            var oc = document.createElement('canvas');
            oc.width = PW;
            oc.height = PH;
            var ox = oc.getContext('2d', { willReadFrequently: true });
            ox.drawImage(im, 0, 0, PW, PH);
            WK = ox.getImageData(0, 0, PW, PH);
            var d = WK.data, r = 0, g = 0, b = 0, c = 0, i;
            for (i = 0; i < PW; i++) {
                [i, (PH - 1) * PW + i].forEach(function (p) { r += d[p * 4]; g += d[p * 4 + 1]; b += d[p * 4 + 2]; c++; });
            }
            $('md-bg').value = hex(r / c, g / c, b / c);
            detect();
        };
        im.onerror = function () { say('Gambar tidak bisa dibaca. Coba JPG atau PNG.'); };
        im.src = URL.createObjectURL(f);
    }
    function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
    function gen() { try {
        var r = buildXml(BX, XP());
        info('XML siap: ' + r.layers + ' layer dalam 1 grup, durasi ' + (r.total / 1000).toFixed(1) + ' detik. Impor file XML ini ke Alight Motion sebagai preset atau proyek.');
        return r.xml;
    }
    catch (e) {
        info(e.message);
        return null;
    } }
    function tracer(b, w, h) {
        if (!b.svg || typeof convert !== 'function')
            return null;
        try {
            var r = convert(b.svg, { W: w, H: h, total: 1000, bg: '#000000', holes: true, name: 'i', group: 'i' });
            return r.xml.match(/<shape [\s\S]*?<\/shape>/g) || [];
        }
        catch (e) {
            return null;
        }
    }
    function lum(h) { return .299 * parseInt(h.substr(1, 2), 16) + .587 * parseInt(h.substr(3, 2), 16) + .114 * parseInt(h.substr(5, 2), 16); }
    function loadTess() { return window.Tesseract ? Promise.resolve() : new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js'; s.onload = res; s.onerror = function () { rej(new Error('Library OCR tidak bisa dimuat. Pastikan terhubung internet.')); }; document.head.appendChild(s); }); }
    function cropOf(b, pad, minH) {
        var k = IMG.naturalWidth / PW, sx = Math.max(0, Math.floor((b.x - pad) * k)), sy = Math.max(0, Math.floor((b.y - pad) * k)), sw = Math.min(IMG.naturalWidth - sx, Math.ceil((b.w + 2 * pad) * k)), sh = Math.min(IMG.naturalHeight - sy, Math.ceil((b.h + 2 * pad) * k));
        var z = Math.max(1, Math.min(4, minH / Math.max(1, sh))), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(sw * z));
        c.height = Math.max(1, Math.round(sh * z));
        var g = c.getContext('2d', { willReadFrequently: true });
        g.imageSmoothingQuality = 'high';
        g.drawImage(IMG, sx, sy, sw, sh, 0, 0, c.width, c.height);
        return c;
    }
    async function ocr(list) {
        await loadTess();
        var wk = await Tesseract.createWorker($('md-ol').value);
        try {
            await wk.setParameters({ tessedit_pageseg_mode: '7' });
            for (var i = 0; i < list.length; i++) {
                var b = list[i];
                say('Membaca teks ' + (i + 1) + ' dari ' + list.length + '...');
                try {
                    var c = cropOf(b, 3, 72), g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), d = im.data, inv = lum(b.c) > lum(b.bg || '#000000');
                    for (var p = 0; p < d.length; p += 4) {
                        var v = .299 * d[p] + .587 * d[p + 1] + .114 * d[p + 2];
                        if (inv)
                            v = 255 - v;
                        d[p] = d[p + 1] = d[p + 2] = v;
                    }
                    g.putImageData(im, 0, 0);
                    var r = await wk.recognize(c);
                    b.txt = String(r.data.text || '').replace(/\s+/g, ' ').trim();
                }
                catch (e) {
                    b.txt = '';
                }
            }
        }
        finally {
            await wk.terminate();
        }
    }
    async function traceBox(b) {
        var V = window.__vec;
        if (!V || typeof convert !== 'function') {
            b.svg = '';
            return;
        }
        try {
            var c = cropOf(b, 0, 0), bmp = await createImageBitmap(c), n = b.k === 'gambar' ? 20 : 10, det = Math.max(300, Math.min(1400, Math.round(Math.max(c.width, c.height) * 2.5)));
            var r = V.tracePhoto(bmp, { n: n, detail: det, thr: 128, smo: 4, spk: 6, mode: 'stack', rmbg: false, tol: 80, hd: 1 });
            b.svg = r.out && r.out.length ? V.svgDoc(r.out, r.W, r.H) : '';
        }
        catch (e) {
            b.svg = '';
        }
    }
    function renderList() {
        var T = BX.filter(function (b) { return b.k === 'teks' && b.on && b.txt != null; }), box = $('md-tl');
        box.textContent = '';
        $('md-tld').hidden = !T.length;
        T.slice(0, 80).forEach(function (b, i) { var l = document.createElement('label'); l.textContent = 'Teks ' + (i + 1); var inp = document.createElement('input'); inp.type = 'text'; inp.value = b.txt; inp.addEventListener('input', function () { b.txt = inp.value; }); box.appendChild(l); box.appendChild(inp); });
    }
    async function prep() {
        if (busy || !BX.length)
            return;
        busy = true;
        $('md-rp').disabled = true;
        try {
            var T = BX.filter(function (b) { return b.on && b.k === 'teks' && b.txt == null; }), I = BX.filter(function (b) { return b.on && (b.k === 'ikon' || b.k === 'gambar') && b.svg == null; });
            if (T.length) {
                try {
                    await ocr(T);
                }
                catch (e) {
                    T.forEach(function (b) { if (b.txt == null)
                        b.txt = ''; });
                    info('Teks tidak terbaca otomatis: ' + e.message + ' Kotak teks diisi "Teks", bisa diedit di daftar.');
                }
            }
            for (var i = 0; i < I.length; i++) {
                say('Trace ikon dan gambar ' + (i + 1) + ' dari ' + I.length + '...');
                await new Promise(function (r) { setTimeout(r, 10); });
                await traceBox(I[i]);
            }
            renderList();
            summary();
        }
        finally {
            busy = false;
            $('md-rp').disabled = false;
        }
    }
    $('md-rp').onclick = async function () { await prep(); info('Replika siap. Cek dan edit teks di daftar, lalu unduh XML.'); };
    $('md-ts').addEventListener('input', function () { $('md-tsv').textContent = $('md-ts').value; });
    async function genA() { if ($('md-md').value === 'fake')
        await prep(); return gen(); }
    $('md-f').onchange = function (e) { if (e.target.files[0])
        loadFile(e.target.files[0]); };
    ['md-t', 'md-g', 'md-m', 'md-bl', 'md-lv'].forEach(function (i) { $(i).addEventListener('input', function () { if (IMG)
        later(); }); });
    [['md-t', 'md-tv'], ['md-g', 'md-gv'], ['md-m', 'md-mv'], ['md-lw', 'md-lwv'], ['md-d', 'md-dv'], ['md-h', 'md-hv']].forEach(function (p) { $(p[0]).addEventListener('input', function () { $(p[1]).textContent = $(p[0]).value; }); });
    ['md-o', 'md-d', 'md-sp', 'md-st', 'md-c1'].forEach(function (i) { $(i).addEventListener('input', function () { sched(); draw(); }); });
    $('md-go').onclick = detect;
    $('md-pl').onclick = function () { if (!BX.length)
        return; cancelAnimationFrame(raf); sched(); playing = !playing; $('md-pl').textContent = playing ? 'Hentikan' : 'Pratinjau delay'; pt0 = performance.now(); draw(); };
    cv.addEventListener('click', function (e) {
        if (!BX.length)
            return;
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * PW / r.width, y = (e.clientY - r.top) * PH / r.height, best = -1, ba = 1e18;
        BX.forEach(function (b, i) { if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && b.w * b.h < ba) {
            ba = b.w * b.h;
            best = i;
        } });
        if (best >= 0) {
            BX[best].on = !BX[best].on;
            sched();
            summary();
            draw();
        }
    });
    $('md-dl').onclick = async function () { var x = await genA(); if (x)
        save(new Blob([x], { type: 'application/xml' }), NAME + '-mograph.xml'); };
    $('md-cp').onclick = async function () { var x = await genA(); if (!x)
        return; (navigator.clipboard ? navigator.clipboard.writeText(x) : Promise.reject()).then(function () { info('XML disalin ke clipboard.'); }, function () { info('Salin otomatis gagal. Pakai tombol Unduh XML.'); }); };
    $('md-png').onclick = function () { playing = false; cancelAnimationFrame(raf); draw(); cv.toBlob(function (b) { save(b, NAME + '-deteksi.png'); }); };
    $('md-js').onclick = function () { save(new Blob([JSON.stringify({ lebar: PW, tinggi: PH, objek: BX.filter(function (b) { return b.on; }).map(function (b) { return { jenis: b.k, x: b.x, y: b.y, lebar: b.w, tinggi: b.h, radius: Math.round(b.R), warna: b.c }; }) }, null, 1)], { type: 'application/json' }), NAME + '-deteksi.json'); };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-md')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
        playing = false;
    }, true);
})();
