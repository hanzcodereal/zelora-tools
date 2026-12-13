"use strict";
var TRC = (function () {
    function samples(px) { var n = px.length / 4, st = Math.max(1, Math.floor(n / 30000)), S = []; for (var i = 0; i < n; i += st) {
        var o = i * 4;
        if (px[o + 3] >= 128)
            S.push([px[o], px[o + 1], px[o + 2]]);
    } return S; }
    function avg(b) { var r = 0, g = 0, l = b.length; b.forEach(function (p) { r += p[0]; g += p[1]; }); var bl = 0; b.forEach(function (p) { bl += p[2]; }); return [Math.round(r / l), Math.round(g / l), Math.round(bl / l)]; }
    function medianCut(px, K) {
        var S = samples(px);
        if (!S.length)
            return [];
        var bx = [S];
        while (bx.length < K) {
            var bi = -1, bs = -1, ch = 0;
            bx.forEach(function (b, i) { if (b.length < 2)
                return; for (var c = 0; c < 3; c++) {
                var mn = 255, mx = 0;
                b.forEach(function (p) { if (p[c] < mn)
                    mn = p[c]; if (p[c] > mx)
                    mx = p[c]; });
                var s = (mx - mn) * Math.sqrt(b.length);
                if (s > bs) {
                    bs = s;
                    bi = i;
                    ch = c;
                }
            } });
            if (bi < 0 || bs <= 0)
                break;
            var b = bx[bi];
            b.sort(function (p, q) { return p[ch] - q[ch]; });
            var m = b.length >> 1, d = 0, L = b.length;
            for (; d < L; d++) {
                if (m - d > 0 && b[m - d - 1][ch] !== b[m - d][ch]) {
                    m = m - d;
                    break;
                }
                if (m + d < L && b[m + d - 1][ch] !== b[m + d][ch]) {
                    m = m + d;
                    break;
                }
            }
            bx.splice(bi, 1, b.slice(0, m), b.slice(m));
        }
        return bx.map(avg);
    }
    function kmeans(px, K) {
        var pal = medianCut(px, K), S = samples(px);
        if (!pal.length)
            return pal;
        for (var it = 0; it < 4; it++) {
            var sm = pal.map(function () { return [0, 0, 0, 0]; });
            S.forEach(function (p) { var bd = 1e9, bj = 0; for (var j = 0; j < pal.length; j++) {
                var q = pal[j], d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) + (p[2] - q[2]) * (p[2] - q[2]);
                if (d < bd) {
                    bd = d;
                    bj = j;
                }
            } var a = sm[bj]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; });
            pal = pal.map(function (q, j) { var a = sm[j]; return a[3] ? [Math.round(a[0] / a[3]), Math.round(a[1] / a[3]), Math.round(a[2] / a[3])] : q; });
        }
        return pal;
    }
    function labelCPU(px, pal, N) {
        var lab = new Int16Array(N), cache = new Int16Array(262144).fill(-2);
        for (var i = 0; i < N; i++) {
            var o = i * 4;
            if (px[o + 3] < 128) {
                lab[i] = -1;
                continue;
            }
            var r = px[o], g = px[o + 1], b = px[o + 2], k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2), v = cache[k];
            if (v === -2) {
                var bd = 1e9;
                v = 0;
                for (var j = 0; j < pal.length; j++) {
                    var p = pal[j], d = (r - p[0]) * (r - p[0]) + (g - p[1]) * (g - p[1]) + (b - p[2]) * (b - p[2]);
                    if (d < bd) {
                        bd = d;
                        v = j;
                    }
                }
                cache[k] = v;
            }
            lab[i] = v;
        }
        return lab;
    }
    function box3(f, Wp, Hp) {
        var t = new Float32Array(f.length), o = new Float32Array(f.length), x, y, i;
        for (y = 0; y < Hp; y++)
            for (x = 0; x < Wp; x++) {
                i = y * Wp + x;
                t[i] = ((x > 0 ? f[i - 1] : 0) + f[i] + (x < Wp - 1 ? f[i + 1] : 0)) / 3;
            }
        for (y = 0; y < Hp; y++)
            for (x = 0; x < Wp; x++) {
                i = y * Wp + x;
                o[i] = ((y > 0 ? t[i - Wp] : 0) + t[i] + (y < Hp - 1 ? t[i + Wp] : 0)) / 3;
            }
        return o;
    }
    function field(lv, W, H, k, ge, blur) {
        var Wp = W + 2, Hp = H + 2, f = new Float32Array(Wp * Hp);
        for (var y = 0; y < H; y++) {
            var o = (y + 1) * Wp + 1, s = y * W;
            for (var x = 0; x < W; x++) {
                var v = lv[s + x];
                f[o + x] = (ge ? v >= k : v === k) ? 1 : 0;
            }
        }
        for (var p = 0; p < blur; p++)
            f = box3(f, Wp, Hp);
        return f;
    }
    function contours(f, Wp, Hp, W, H) {
        var N = Wp * Hp * 2, a = new Int32Array(N).fill(-1), b = new Int32Array(N).fill(-1);
        function link(e1, e2) { if (a[e1] < 0)
            a[e1] = e2;
        else
            b[e1] = e2; if (a[e2] < 0)
            a[e2] = e1;
        else
            b[e2] = e1; }
        for (var y = 0; y < Hp - 1; y++)
            for (var x = 0; x < Wp - 1; x++) {
                var i = y * Wp + x, tl = f[i], tr = f[i + 1], bl = f[i + Wp], br = f[i + Wp + 1];
                var c = (tl >= .5 ? 8 : 0) | (tr >= .5 ? 4 : 0) | (br >= .5 ? 2 : 0) | (bl >= .5 ? 1 : 0);
                if (c === 0 || c === 15)
                    continue;
                var T = i * 2, B = (i + Wp) * 2, L = i * 2 + 1, R = (i + 1) * 2 + 1, m = (tl + tr + bl + br) / 4 >= .5;
                switch (c) {
                    case 1:
                        link(L, B);
                        break;
                    case 2:
                        link(B, R);
                        break;
                    case 3:
                        link(L, R);
                        break;
                    case 4:
                        link(T, R);
                        break;
                    case 5:
                        if (m) {
                            link(T, L);
                            link(B, R);
                        }
                        else {
                            link(L, B);
                            link(T, R);
                        }
                        break;
                    case 6:
                        link(T, B);
                        break;
                    case 7:
                        link(T, L);
                        break;
                    case 8:
                        link(T, L);
                        break;
                    case 9:
                        link(T, B);
                        break;
                    case 10:
                        if (m) {
                            link(T, R);
                            link(L, B);
                        }
                        else {
                            link(T, L);
                            link(B, R);
                        }
                        break;
                    case 11:
                        link(T, R);
                        break;
                    case 12:
                        link(L, R);
                        break;
                    case 13:
                        link(B, R);
                        break;
                    case 14:
                        link(L, B);
                        break;
                }
            }
        function pt(e) {
            var v = e & 1, i = e >> 1, x = i % Wp, y = (i / Wp) | 0, A, B, t, px, py;
            if (!v) {
                A = f[i];
                B = f[i + 1];
                t = (.5 - A) / (B - A);
                px = x + t - .5;
                py = y - .5;
            }
            else {
                A = f[i];
                B = f[i + Wp];
                t = (.5 - A) / (B - A);
                px = x - .5;
                py = y + t - .5;
            }
            return [Math.min(W, Math.max(0, px)), Math.min(H, Math.max(0, py))];
        }
        var seen = new Uint8Array(N), rings = [];
        for (var s = 0; s < N; s++) {
            if (a[s] < 0 || seen[s])
                continue;
            var ring = [], prev = -1, cur = s;
            do {
                seen[cur] = 1;
                ring.push(pt(cur));
                var n1 = a[cur], n2 = b[cur], nx = prev === -1 ? n1 : (n1 !== prev ? n1 : n2);
                prev = cur;
                cur = nx;
            } while (cur >= 0 && !seen[cur]);
            if (ring.length >= 3)
                rings.push(ring);
        }
        return rings;
    }
    function area(P) { var s = 0, n = P.length; for (var i = 0; i < n; i++) {
        var p = P[i], q = P[(i + 1) % n];
        s += p[0] * q[1] - q[0] * p[1];
    } return s / 2; }
    function dp(P, eps) {
        var n = P.length;
        if (n <= 4)
            return P;
        var fi = 0, fd = -1, i;
        for (i = 1; i < n; i++) {
            var d = (P[i][0] - P[0][0]) * (P[i][0] - P[0][0]) + (P[i][1] - P[0][1]) * (P[i][1] - P[0][1]);
            if (d > fd) {
                fd = d;
                fi = i;
            }
        }
        var keep = new Uint8Array(n);
        keep[0] = 1;
        keep[fi] = 1;
        var st = [[0, fi], [fi, n]], e2 = eps * eps;
        while (st.length) {
            var r = st.pop(), s = r[0], e = r[1], A = P[s], B = P[e % n], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, md = -1, mi = -1;
            for (i = s + 1; i < e; i++) {
                var p = P[i], dd;
                if (L === 0)
                    dd = (p[0] - A[0]) * (p[0] - A[0]) + (p[1] - A[1]) * (p[1] - A[1]);
                else {
                    var cr = (p[0] - A[0]) * dy - (p[1] - A[1]) * dx;
                    dd = cr * cr / L;
                }
                if (dd > md) {
                    md = dd;
                    mi = i;
                }
            }
            if (md > e2) {
                keep[mi] = 1;
                st.push([s, mi], [mi, e]);
            }
        }
        return P.filter(function (_, i) { return keep[i]; });
    }
    function fx(v) { return Math.round(v * 100) / 100; }
    function bez(P, cosT) {
        var n = P.length, tg = [], cor = [], i;
        for (i = 0; i < n; i++) {
            var p0 = P[(i + n - 1) % n], p = P[i], p1 = P[(i + 1) % n], tx = p1[0] - p0[0], ty = p1[1] - p0[1], l = Math.hypot(tx, ty) || 1;
            tg.push([tx / l, ty / l]);
            var ax = p[0] - p0[0], ay = p[1] - p0[1], bx = p1[0] - p[0], by = p1[1] - p[1], la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
            cor.push((ax * bx + ay * by) / (la * lb) < cosT);
        }
        var d = 'M' + fx(P[0][0]) + ' ' + fx(P[0][1]);
        for (i = 0; i < n; i++) {
            var j = (i + 1) % n, A = P[i], B = P[j], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) / 3;
            if (cor[i] && cor[j]) {
                d += 'L' + fx(B[0]) + ' ' + fx(B[1]);
                continue;
            }
            var c1 = cor[i] ? [A[0] + dx / 3, A[1] + dy / 3] : [A[0] + tg[i][0] * L, A[1] + tg[i][1] * L], c2 = cor[j] ? [B[0] - dx / 3, B[1] - dy / 3] : [B[0] - tg[j][0] * L, B[1] - tg[j][1] * L];
            d += 'C' + fx(c1[0]) + ' ' + fx(c1[1]) + ' ' + fx(c2[0]) + ' ' + fx(c2[1]) + ' ' + fx(B[0]) + ' ' + fx(B[1]);
        }
        return d + 'Z';
    }
    function hex(c) { return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
    async function build(o, tick) {
        var W = o.W, H = o.H, N = W * H, px = o.px, eng = o.eng, i;
        var pal = eng === 'e1' ? kmeans(px, o.K) : medianCut(px, o.K);
        if (!pal.length)
            throw new Error('Gambar kosong atau transparan penuh');
        var lab = null, gpu = false;
        if (eng === 'e3' && o.gpu) {
            try {
                lab = await o.gpu(px, W, H, pal);
                gpu = true;
            }
            catch (e) {
                lab = null;
            }
        }
        if (!lab)
            lab = labelCPU(px, pal, N);
        var cnt = new Float64Array(pal.length), tr = 0;
        for (i = 0; i < N; i++) {
            if (lab[i] < 0)
                tr++;
            else
                cnt[lab[i]]++;
        }
        var ord = [];
        for (i = 0; i < pal.length; i++)
            if (cnt[i] > 0)
                ord.push(i);
        ord.sort(function (a, b) { return cnt[b] - cnt[a]; });
        var lv = lab, layered = eng === 'e3';
        if (layered) {
            var rk = new Int16Array(pal.length).fill(-1);
            ord.forEach(function (c, r) { rk[c] = r; });
            lv = new Int16Array(N);
            for (i = 0; i < N; i++)
                lv[i] = lab[i] < 0 ? -1 : rk[lab[i]];
        }
        var blur = eng === 'e2' ? ({ Quality: 2, Balanced: 1, Fast: 0 }[o.mode]) : 1, fac = eng === 'e2' ? ({ Quality: .6, Balanced: 1, Fast: 1.8 }[o.mode]) : (eng === 'e3' ? .9 : 1), base = (1.6 - o.det * .14) * fac * (1 + (o.simp || 0) * .5) * Math.max(W, H) / 720, lay = [], rect = null;
        for (var q = 0; q < ord.length; q++) {
            if (layered && q === 0 && !tr) {
                rect = hex(pal[ord[0]]);
                continue;
            }
            var f = field(lv, W, H, layered ? q : ord[q], layered, blur), rs = contours(f, W + 2, H + 2, W, H).filter(function (r) { return Math.abs(area(r)) >= o.minA; });
            if (rs.length)
                lay.push({ c: hex(pal[ord[q]]), r: rs });
            if (tick)
                await tick(q + 1, ord.length);
        }
        var cur = lay.map(function (l) { return l.r; }), eps = base, tot = 0, it = 0;
        for (;;) {
            tot = 0;
            cur = cur.map(function (rs) { var o2 = []; rs.forEach(function (r) { var s = dp(r, eps); if (s.length >= 3) {
                o2.push(s);
                tot += s.length;
            } }); return o2; });
            if (!o.maxNodes || tot <= o.maxNodes || it >= 16)
                break;
            eps *= 1.35;
            it++;
        }
        var dropped = 0;
        if (o.maxNodes && tot > o.maxNodes) {
            var fl = [];
            cur.forEach(function (rs, li) { rs.forEach(function (s) { fl.push({ li: li, s: s, a: Math.abs(area(s)) }); }); });
            fl.sort(function (x, y) { return x.a - y.a; });
            var k = 0;
            while (tot > o.maxNodes && k < fl.length - 1) {
                tot -= fl[k].s.length;
                fl[k].s = null;
                k++;
                dropped++;
            }
            cur = cur.map(function () { return []; });
            fl.forEach(function (e) { if (e.s)
                cur[e.li].push(e.s); });
        }
        var out = [], paths = 0;
        if (rect) {
            out.push('<rect width="' + W + '" height="' + H + '" fill="' + rect + '"/>');
            paths++;
        }
        cur.forEach(function (rs, li) {
            if (!rs.length)
                return;
            var d = '';
            rs.forEach(function (s) { d += bez(s, .5); });
            paths++;
            var c = lay[li].c;
            out.push('<path fill="' + c + '" stroke="' + c + '" stroke-width="' + (layered ? '.6' : '.5') + '" stroke-linejoin="round" fill-rule="evenodd" d="' + d + '"/>');
        });
        return { svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + o.iw + '" height="' + o.ih + '" viewBox="0 0 ' + W + ' ' + H + '">' + out.join('') + '</svg>', paths: paths, nodes: tot, colors: ord.length, gpu: gpu, dropped: dropped };
    }
    return { build: build };
})();
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var T = $('t-tr'), S = $('p-tr');
    if (!T || !S)
        return;
    T.addEventListener('click', function () { [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; }); [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); }); S.hidden = false; T.setAttribute('aria-selected', 'true'); });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === 't-tr')
        return; S.hidden = true; T.setAttribute('aria-selected', 'false'); }, true);
    var ED = { e1: 'Segmentasi warna adaptif, rekonstruksi kontur, optimasi kurva Bezier, dan penyederhanaan node. Cocok untuk ilustrasi digital dan motion graphics.',
        e2: 'Rekonstruksi batas subpiksel dengan topologi yang konsisten. Cocok untuk logo, ikon, dan ilustrasi grafis. Pilih mode Quality, Balanced, atau Fast.',
        e3: 'Kuantisasi warna dipercepat GPU (WebGPU, otomatis pindah ke CPU kalau tidak didukung), lalu kontur disusun menjadi jalur SVG berlapis.' };
    var img = null, url = '', nm = 'trace', svg = '';
    function st(t) { $('tr-st').textContent = t; }
    function sync() { $('tr-ed').textContent = ED[$('tr-e').value]; $('tr-mw').style.display = $('tr-e').value === 'e2' ? 'block' : 'none'; }
    $('tr-e').onchange = sync;
    sync();
    var PR = { r: { k: 6, d: 4, s: 6, n: 800, m: 20 }, s: { k: 10, d: 6, s: 4, n: 2000, m: 8 }, d: { k: 16, d: 8, s: 2, n: 6000, m: 4 } };
    function shw(id) { var e = $('tr-' + id); $('tr-' + id + 'o').textContent = (id === 'n' && +e.value === 0) ? 'Tanpa batas' : e.value; }
    ['k', 'd', 's', 'n', 'm'].forEach(function (id) { $('tr-' + id).addEventListener('input', function () { shw(id); $('tr-p').value = 'c'; }); });
    function preset() { var p = PR[$('tr-p').value]; if (!p)
        return; for (var id in p) {
        $('tr-' + id).value = p[id];
        shw(id);
    } }
    $('tr-p').onchange = preset;
    preset();
    $('tr-f').onchange = function () {
        var f = this.files[0];
        if (!f)
            return;
        nm = (f.name || 'trace').replace(/\.[^.]+$/, '') || 'trace';
        var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () { if (url)
            URL.revokeObjectURL(url); url = u; img = im; $('tr-orig').src = u; $('tr-orig').style.display = 'block'; st('Gambar dimuat (' + im.naturalWidth + ' x ' + im.naturalHeight + '). Tekan Mulai Trace.'); };
        im.onerror = function () { URL.revokeObjectURL(u); st('File ini tidak bisa dibaca sebagai gambar.'); };
        im.src = u;
    };
    var WGSL = 'struct U{n:u32,k:u32,a:u32,b:u32};@group(0) @binding(0) var<storage,read> src:array<u32>;@group(0) @binding(1) var<storage,read> pal:array<vec4<f32>>;@group(0) @binding(2) var<storage,read_write> dst:array<u32>;@group(0) @binding(3) var<uniform> u:U;@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){let i=id.x;if(i>=u.n){return;}let c=src[i];if(((c>>24u)&255u)<128u){dst[i]=255u;return;}let p=vec3<f32>(f32(c&255u),f32((c>>8u)&255u),f32((c>>16u)&255u));var best=0u;var bd=1e30;for(var j=0u;j<u.k;j=j+1u){let q=pal[j].xyz;let d=dot(p-q,p-q);if(d<bd){bd=d;best=j;}}dst[i]=best;}';
    async function gpuLabel(px, W, H, pal) {
        if (!navigator.gpu)
            throw 0;
        var ad = await navigator.gpu.requestAdapter();
        if (!ad)
            throw 0;
        var dev = await ad.requestDevice();
        var N = W * H, K = pal.length, i;
        var sb = dev.createBuffer({ size: N * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        dev.queue.writeBuffer(sb, 0, new Uint8Array(px.buffer, px.byteOffset, N * 4));
        var pa = new Float32Array(K * 4);
        pal.forEach(function (p, j) { pa[j * 4] = p[0]; pa[j * 4 + 1] = p[1]; pa[j * 4 + 2] = p[2]; });
        var pb = dev.createBuffer({ size: pa.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        dev.queue.writeBuffer(pb, 0, pa);
        var ob = dev.createBuffer({ size: N * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
        var ub = dev.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        dev.queue.writeBuffer(ub, 0, new Uint32Array([N, K, 0, 0]));
        var rb = dev.createBuffer({ size: N * 4, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        var pl = dev.createComputePipeline({ layout: 'auto', compute: { module: dev.createShaderModule({ code: WGSL }), entryPoint: 'main' } });
        var bg = dev.createBindGroup({ layout: pl.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: sb } }, { binding: 1, resource: { buffer: pb } }, { binding: 2, resource: { buffer: ob } }, { binding: 3, resource: { buffer: ub } }] });
        var en = dev.createCommandEncoder(), ps = en.beginComputePass();
        ps.setPipeline(pl);
        ps.setBindGroup(0, bg);
        ps.dispatchWorkgroups(Math.ceil(N / 64));
        ps.end();
        en.copyBufferToBuffer(ob, 0, rb, 0, N * 4);
        dev.queue.submit([en.finish()]);
        await rb.mapAsync(GPUMapMode.READ);
        var u = new Uint32Array(rb.getMappedRange().slice(0));
        rb.unmap();
        var lab = new Int16Array(N);
        for (i = 0; i < N; i++)
            lab[i] = u[i] === 255 ? -1 : u[i];
        if (dev.destroy)
            dev.destroy();
        return lab;
    }
    $('tr-go').onclick = async function () {
        if (!img) {
            st('Pilih gambar dulu.');
            return;
        }
        var b = this;
        b.disabled = true;
        $('tr-dl').disabled = true;
        $('tr-cp').disabled = true;
        try {
            var t0 = performance.now(), eng = $('tr-e').value, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, sc = Math.min(1, (+$('tr-r').value) / Math.max(iw, ih)), W = Math.max(1, Math.round(iw * sc)), H = Math.max(1, Math.round(ih * sc)), cv = document.createElement('canvas');
            cv.width = W;
            cv.height = H;
            var cx = cv.getContext('2d', { willReadFrequently: true });
            cx.drawImage(img, 0, 0, W, H);
            var px = cx.getImageData(0, 0, W, H).data;
            st('Menyusun palet dan melacak kontur...');
            await new Promise(function (r) { setTimeout(r, 20); });
            var r = await TRC.build({ px: px, W: W, H: H, iw: iw, ih: ih, eng: eng, K: +$('tr-k').value, det: +$('tr-d').value, simp: +$('tr-s').value, maxNodes: +$('tr-n').value, minA: +$('tr-m').value, mode: $('tr-mode').value, gpu: gpuLabel }, function (i, n) { st('Melacak warna ' + i + ' dari ' + n + '...'); return new Promise(function (r2) { setTimeout(r2, 0); }); });
            svg = r.svg;
            $('tr-pv').innerHTML = svg;
            $('tr-pv').hidden = false;
            $('tr-dl').disabled = false;
            $('tr-cp').disabled = false;
            st('Selesai: ' + r.colors + ' warna, ' + r.paths + ' jalur, ' + r.nodes + ' node, ' + Math.round(svg.length / 1024) + ' KB, ' + Math.round(performance.now() - t0) + ' ms' + (r.dropped ? ', ' + r.dropped + ' bentuk kecil dibuang demi batas node' : '') + (eng === 'e3' ? (r.gpu ? ' (GPU)' : ' (CPU)') : '') + '.');
        }
        catch (e) {
            st('Gagal: ' + (e && e.message ? e.message : e));
        }
        b.disabled = false;
    };
    $('tr-dl').onclick = function () { if (!svg)
        return; var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = nm + '-trace.svg'; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); };
    $('tr-cp').onclick = function () { var b = this; if (!svg)
        return; (navigator.clipboard ? navigator.clipboard.writeText(svg) : Promise.reject()).then(function () { b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = 'Salin SVG'; }, 1500); }, function () { b.textContent = 'Gagal menyalin'; setTimeout(function () { b.textContent = 'Salin SVG'; }, 1500); }); };
})();
