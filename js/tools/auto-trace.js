"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, NS = 'http://www.w3.org/2000/svg';
    function el(t, a) { var n = document.createElementNS(NS, t); for (var k in a)
        n.setAttribute(k, a[k]); return n; }
    function tick() { return new Promise(function (r) { setTimeout(r, 40); }); }
    function unduh(nama, teks) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([teks], { type: 'image/svg+xml' })); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    function salin(teks, info, ok) { try {
        navigator.clipboard.writeText(teks).then(function () { info.textContent = ok; }, function () { info.textContent = 'Gagal menyalin. Pakai tombol Unduh.'; });
    }
    catch (e) {
        info.textContent = 'Gagal menyalin. Pakai tombol Unduh.';
    } }
    function keXML(svg) {
        var m = svg.match(/<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/);
        $('code').value = svg;
        $('file').value = '';
        if (m) {
            $('w').value = Math.round(m[1]);
            $('h').value = Math.round(m[2]);
        }
        $('t-conv').click();
        $('go').click();
        $('info').scrollIntoView({ behavior: 'smooth' });
    }
    var IDS = ['at', 'at3', 'gn', 'vw'], ws;
    function pindah(k) {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-' + k).hidden = false;
        $('t-' + k).setAttribute('aria-selected', 'true');
    }
    IDS.forEach(function (k) { $('t-' + k).addEventListener('click', function () { pindah(k); if (k === 'vw')
        ws.show(); }); });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t)
            return;
        IDS.forEach(function (k) { if (t.id !== 't-' + k) {
            $('p-' + k).hidden = true;
            $('t-' + k).setAttribute('aria-selected', 'false');
        } });
    }, true);
    var AT = { svg: '', nama: 'hasil', url: null };
    var NAMA = { bw: 'Garis / hitam-putih', logo: 'Logo / ikon', ilus: 'Ilustrasi', foto: 'Foto' };
    function jepit(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function tangga(kind, an) {
        var big = an.big >= 1600 ? 1 : 2, sg = an.sig, T = an.thr, L = [], i, rung;
        var DET = [1600, 1900, 2200, 2500, 2800, 3000], SMO = [6, 5, 4, 3, 3, 2], SPK = [12, 8, 5, 4, 3, 2], NS, TH = [T, T - 18, T + 18, T, T, T];
        if (kind === 'bw') {
            NS = [2, 2, 2, 2, 4, 6];
            DET = [1600, 2200, 2800, 3000, 2800, 3000];
            SMO = [8, 6, 4, 3, 3, 3];
            SPK = [20, 10, 6, 3, 3, 2];
        }
        else if (kind === 'logo')
            NS = [jepit(sg + 1, 4, 8), jepit(sg + 3, 6, 12), 14, 20, 28, 40];
        else if (kind === 'ilus')
            NS = [12, 18, 26, 34, 42, 48];
        else
            NS = [20, 28, 36, 44, 48, 48];
        for (i = 0; i < 6; i++)
            L.push({ n: NS[i], detail: DET[i], thr: jepit(TH[i], 40, 220), smo: SMO[i], spk: SPK[i], hd: big });
        return L;
    }
    async function analisis(file) {
        var bmp = await createImageBitmap(file), m = 160 / Math.max(bmp.width, bmp.height), w = Math.max(8, Math.round(bmp.width * m)), h = Math.max(8, Math.round(bmp.height * m)), c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(bmp, 0, 0, w, h);
        var big = Math.max(bmp.width, bmp.height);
        if (bmp.close)
            bmp.close();
        var d = g.getImageData(0, 0, w, h).data, N = w * h, bins = new Uint32Array(4096), hist = new Uint32Array(256), tr = 0, tot = 0, i, a, r, gg, b;
        for (i = 0; i < N; i++) {
            a = d[i * 4 + 3];
            if (a < 250)
                tr++;
            if (a < 20)
                continue;
            r = ((d[i * 4] * a + 255 * (255 - a)) / 255) | 0;
            gg = ((d[i * 4 + 1] * a + 255 * (255 - a)) / 255) | 0;
            b = ((d[i * 4 + 2] * a + 255 * (255 - a)) / 255) | 0;
            bins[(r >> 4) << 8 | (gg >> 4) << 4 | (b >> 4)]++;
            hist[(r * .3 + gg * .6 + b * .1) | 0]++;
            tot++;
        }
        tot = Math.max(1, tot);
        var sig = 0;
        for (i = 0; i < 4096; i++)
            if (bins[i] >= tot * .006)
                sig++;
        var sum = 0, sumB = 0, wB = 0, best = 0, thr = 128;
        for (i = 0; i < 256; i++)
            sum += i * hist[i];
        for (i = 0; i < 256; i++) {
            wB += hist[i];
            if (!wB)
                continue;
            var wF = tot - wB;
            if (!wF)
                break;
            sumB += i * hist[i];
            var mB = sumB / wB, mF = (sum - sumB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
            if (v > best) {
                best = v;
                thr = i;
            }
        }
        thr = Math.max(60, Math.min(200, thr));
        var R = [], G = [], B = [];
        function s(x, y) { var k = (y * w + x) * 4; if (d[k + 3] >= 250) {
            R.push(d[k]);
            G.push(d[k + 1]);
            B.push(d[k + 2]);
        } }
        for (i = 0; i < w; i++) {
            s(i, 0);
            s(i, h - 1);
        }
        for (i = 0; i < h; i++) {
            s(0, i);
            s(w - 1, i);
        }
        var bg = false, col = '#fff';
        if (tr < N * .02 && R.length > 10) {
            var med = function (q) { q = q.slice().sort(function (x, y) { return x - y; }); return q[q.length >> 1]; }, mr = med(R), mg = med(G), mb = med(B), ok = 0;
            for (i = 0; i < R.length; i++)
                if (Math.abs(R[i] - mr) + Math.abs(G[i] - mg) + Math.abs(B[i] - mb) <= 60)
                    ok++;
            bg = ok / R.length >= .9;
            col = 'rgb(' + mr + ',' + mg + ',' + mb + ')';
        }
        return { sig: sig, thr: thr, bg: bg, bgc: col, alpha: tr >= N * .02, big: big, kind: sig <= 2 ? 'bw' : sig <= 6 ? 'logo' : sig <= 14 ? 'ilus' : 'foto' };
    }
    function pix(src, w, h, fill) {
        var c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true });
        g.fillStyle = fill;
        g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h);
        return g.getImageData(0, 0, w, h).data;
    }
    async function acuan(file, fill) {
        var bmp = await createImageBitmap(file), m = 384 / Math.max(bmp.width, bmp.height), w = Math.max(8, Math.round(bmp.width * m)), h = Math.max(8, Math.round(bmp.height * m));
        var a = pix(bmp, w, h, fill);
        if (bmp.close)
            bmp.close();
        return { a: a, w: w, h: h };
    }
    async function skor(ref, svg) {
        var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), im = new Image();
        try {
            await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = url; });
        }
        finally {
            URL.revokeObjectURL(url);
        }
        var b = pix(im, ref.w, ref.h, ref.fill), a = ref.a, d = 0, i;
        for (i = 0; i < a.length; i += 4)
            d += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        return Math.max(0, 100 - d / (a.length / 4 * 3 * 255) * 100);
    }
    function atBtn(on) { ['at-ws', 'at-dl', 'at-copy', 'at-xml'].forEach(function (i) { $(i).disabled = !on; }); }
    $('at-file').addEventListener('change', function () {
        var f = this.files[0];
        if (!f)
            return;
        AT.nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        $('at-info').textContent = f.name + ' dimuat. Tekan Auto Trace.';
        atBtn(false);
        $('at-cmp').hidden = true;
    });
    $('at-go').onclick = async function () {
        var f = $('at-file').files[0], info = $('at-info'), V = window.__vec;
        atBtn(false);
        $('at-cmp').hidden = true;
        if (!f) {
            info.textContent = 'Pilih gambar dulu.';
            return;
        }
        if (!V) {
            info.textContent = 'Mesin trace belum siap. Muat ulang halaman.';
            return;
        }
        this.disabled = true;
        try {
            info.textContent = 'Menganalisis gambar...';
            await tick();
            var an = await analisis(f), sel = $('at-kind').value, kind = sel === 'auto' ? an.kind : sel, mode = $('at-q').value, target = +$('at-target').value || 98, rm = $('at-rm').checked && an.bg, fill = rm ? an.bgc : '#fff', lad = tangga(kind, an), rungs = mode === 'fast' ? lad.slice(0, 1) : mode === 'max' ? lad.slice(2) : lad.slice(0, 4), ref = await acuan(f, fill), best = null, prev = -1, k, p, r, svg, ac, hist = [];
            ref.fill = fill;
            for (k = 0; k < rungs.length; k++) {
                p = rungs[k];
                info.textContent = 'Pass ' + (k + 1) + ' dari maks ' + rungs.length + ': ' + NAMA[kind] + ', ' + p.n + ' warna, detail ' + p.detail + '\n' + (hist.length ? 'Akurasi terbaik sejauh ini ' + best.ac.toFixed(1) + '% (target ' + target + '%)\n' : '') + 'Mode HD butuh beberapa detik.';
                await tick();
                r = V.tracePhoto(await V.readBitmap(f), { n: p.n, detail: p.detail, thr: p.thr, smo: p.smo, spk: p.spk, mode: 'stack', rmbg: rm, tol: 80, hd: p.hd });
                if (!r.out.length)
                    continue;
                svg = V.svgDoc(r.out, r.W, r.H);
                ac = await skor(ref, svg);
                hist.push(ac);
                if (!best || ac > best.ac)
                    best = { svg: svg, ac: ac, layers: r.out.length, pass: k + 1, n: p.n };
                if (ac >= target)
                    break;
                if (mode === 'auto' && k >= 2 && best.ac - prev < 0.1)
                    break;
                prev = best.ac;
            }
            if (!best)
                throw new Error('Tidak ada bentuk yang terdeteksi. Coba pilih jenis gambar lain atau matikan hapus latar.');
            AT.svg = best.svg;
            if (AT.url)
                URL.revokeObjectURL(AT.url);
            AT.url = URL.createObjectURL(f);
            $('at-a').innerHTML = '';
            var im = new Image();
            im.src = AT.url;
            im.alt = 'Gambar asli';
            $('at-a').append(im);
            $('at-b').innerHTML = best.svg;
            $('at-cmp').hidden = false;
            atBtn(true);
            var cap = best.ac >= target;
            info.textContent = 'Selesai: ' + NAMA[kind] + (sel === 'auto' ? ' (terdeteksi otomatis)' : '') + ', ' + best.n + ' warna, ' + best.layers + ' layer, ' + Math.ceil(best.svg.length / 1024) + ' KB.\nAkurasi terukur ' + best.ac.toFixed(1) + '% (pass ke-' + best.pass + ', target ' + target + '% ' + (cap ? 'tercapai' : 'belum tercapai') + ').'
                + (cap ? '' : '\nCoba mode Presisi, atau pilih jenis gambar yang pas. Foto penuh gradasi memang sulit menyentuh target tinggi dengan jumlah warna terbatas.')
                + (rm ? '\nLatar polos dihapus.' : '') + (best.layers > 500 ? '\nLayer cukup banyak. Di Vector Workspace pakai Gabung warna sama agar ringan di Alight Motion.' : '');
        }
        catch (e) {
            info.textContent = e.message || 'Gagal memproses gambar.';
        }
        this.disabled = false;
    };
    $('at-dl').onclick = function () { unduh(AT.nama + '-autotrace-v2.svg', AT.svg); };
    $('at-copy').onclick = function () { salin(AT.svg, $('at-info'), 'Kode SVG disalin.'); };
    $('at-xml').onclick = function () { keXML(AT.svg); };
    $('at-ws').onclick = function () { try {
        $('t-vw').click();
        ws.load(AT.svg);
        $('vw-info').textContent = 'Hasil Auto Trace dimuat. Pilih layer untuk mengedit.';
    }
    catch (e) {
        $('at-info').textContent = e.message;
    } };
    var AT3 = { svg: '', nama: 'hasil', url: null, mode: 'geser', pct: 50 };
    async function acuan3(file, fill) {
        var bmp = await createImageBitmap(file), m = 512 / Math.max(bmp.width, bmp.height), w = Math.max(8, Math.round(bmp.width * m)), h = Math.max(8, Math.round(bmp.height * m));
        var a = pix(bmp, w, h, fill);
        if (bmp.close)
            bmp.close();
        var e = new Float32Array(w * h), i, l = function (k) { return a[k * 4] * .3 + a[k * 4 + 1] * .6 + a[k * 4 + 2] * .1; };
        for (i = w + 1; i < w * h - w - 1; i++) {
            var gx = l(i + 1) - l(i - 1), gy = l(i + w) - l(i - w);
            e[i] = Math.sqrt(gx * gx + gy * gy);
        }
        return { a: a, w: w, h: h, e: e, fill: fill };
    }
    async function skor3(ref, svg) {
        var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), im = new Image();
        try {
            await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = url; });
        }
        finally {
            URL.revokeObjectURL(url);
        }
        var b = pix(im, ref.w, ref.h, ref.fill), a = ref.a, n = a.length / 4, w = ref.w, d = 0, i, j, q, k, x, t = 0, hit = 0, err = new Uint8ClampedArray(n), o = [0, -1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1], gb = function (p) { return b[p * 4] * .3 + b[p * 4 + 1] * .6 + b[p * 4 + 2] * .1; };
        for (i = 0; i < n; i++) {
            k = i * 4;
            x = (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2])) / 3;
            d += x;
            err[i] = x;
        }
        for (i = w + 1; i < n - w - 2; i++)
            if (ref.e[i] > 40) {
                t++;
                for (q = 0; q < 9; q++) {
                    j = i + o[q];
                    if (j < w || j >= n - w - 1)
                        continue;
                    var gx = gb(j + 1) - gb(j - 1), gy = gb(j + w) - gb(j - w);
                    if (gx * gx + gy * gy > 576) {
                        hit++;
                        break;
                    }
                }
            }
        return { ac: Math.max(0, 100 - d / n / 255 * 100), ed: t ? hit / t * 100 : 100, err: err };
    }
    function peta3(ref, err) {
        var c = $('at3-heat'), g = c.getContext('2d'), im, i, u;
        c.width = ref.w;
        c.height = ref.h;
        im = g.createImageData(ref.w, ref.h);
        for (i = 0; i < err.length; i++) {
            u = Math.min(1, err[i] / 70);
            im.data[i * 4] = 255;
            im.data[i * 4 + 1] = Math.round(220 * (1 - u));
            im.data[i * 4 + 2] = 60;
            im.data[i * 4 + 3] = u < .06 ? 0 : Math.round(60 + 195 * u);
        }
        g.putImageData(im, 0, 0);
    }
    function atBtn3(on) { ['at3-ws', 'at3-dl', 'at3-copy', 'at3-xml'].forEach(function (i) { $(i).disabled = !on; }); }
    var MODES3 = ['geser', 'asli', 'vector', 'selisih'], stg3 = $('at3-stage'), drag3 = false;
    function terap3() {
        var m = AT3.mode, p = AT3.pct;
        $('at3-b').style.clipPath = 'inset(0 0 0 ' + (m === 'asli' || m === 'selisih' ? 100 : m === 'vector' ? 0 : p) + '%)';
        $('at3-a').style.opacity = m === 'selisih' ? .35 : 1;
        $('at3-hw').hidden = m !== 'selisih';
        $('at3-h').hidden = m !== 'geser';
        $('at3-h').style.left = p + '%';
        $('at3-h').setAttribute('aria-valuenow', Math.round(p));
        $('at3-tl').hidden = m === 'vector' || m === 'selisih';
        $('at3-tr').hidden = m === 'asli' || m === 'selisih';
        MODES3.forEach(function (k) { $('at3-m-' + k).setAttribute('aria-pressed', String(k === m)); });
    }
    function ke3(ev) { var r = stg3.getBoundingClientRect(); AT3.pct = jepit((ev.clientX - r.left) / r.width * 100, 0, 100); terap3(); }
    $('at3-h').addEventListener('pointerdown', function (ev) { drag3 = true; this.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    $('at3-h').addEventListener('pointermove', function (ev) { if (drag3)
        ke3(ev); });
    $('at3-h').addEventListener('pointerup', function () { drag3 = false; });
    $('at3-h').addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        AT3.pct = jepit(AT3.pct + (ev.key === 'ArrowLeft' ? -3 : 3), 0, 100);
        terap3();
    } });
    stg3.addEventListener('click', function (ev) { if (AT3.mode === 'geser' && !ev.target.closest('#at3-h'))
        ke3(ev); });
    MODES3.forEach(function (k) { $('at3-m-' + k).onclick = function () { AT3.mode = k; terap3(); }; });
    $('at3-zoom').addEventListener('input', function () { var z = +this.value; $('at3-zoomval').textContent = z + 'x'; stg3.style.width = z * 100 + '%'; });
    $('at3-bg').addEventListener('change', function () { stg3.className = 'v2-stage bg-' + this.value; });
    $('at3-file').addEventListener('change', function () {
        var f = this.files[0];
        if (!f)
            return;
        AT3.nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        $('at3-info').textContent = f.name + ' dimuat. Tekan Auto Trace v3.';
        atBtn3(false);
        $('at3-cmp').hidden = true;
        $('at3-stats').hidden = true;
        $('at3-prog').hidden = true;
    });
    $('at3-go').onclick = async function () {
        var f = $('at3-file').files[0], info = $('at3-info'), V = window.__vec, bar = $('at3-bar'), chips = $('at3-chips');
        atBtn3(false);
        $('at3-cmp').hidden = true;
        $('at3-stats').hidden = true;
        if (!f) {
            info.textContent = 'Pilih gambar dulu.';
            return;
        }
        if (!V) {
            info.textContent = 'Mesin trace belum siap. Muat ulang halaman.';
            return;
        }
        this.disabled = true;
        chips.innerHTML = '';
        bar.style.width = '4%';
        $('at3-prog').hidden = false;
        try {
            info.textContent = 'Menganalisis gambar...';
            await tick();
            var an = await analisis(f), sel = $('at3-kind').value, kind = sel === 'auto' ? an.kind : sel, mode = $('at3-q').value, target = +$('at3-target').value || 98, rm = $('at3-rm').checked && an.bg, fill = rm ? an.bgc : '#fff', lad = tangga(kind, an).map(function (x) { x.v3 = 1; return x; }), rungs = mode === 'fast' ? lad.slice(0, 1) : mode === 'max' ? lad.slice(2) : mode === 'ultra' ? lad : lad.slice(0, 4), ref = await acuan3(f, fill), best = null, prev = -1, k, p, r, svg, s, c;
            for (k = 0; k < rungs.length; k++) {
                p = rungs[k];
                bar.style.width = Math.max(4, k / rungs.length * 100) + '%';
                info.textContent = 'Tahap ' + (k + 1) + ' dari maks ' + rungs.length + ': ' + NAMA[kind] + ', ' + p.n + ' warna, detail ' + p.detail + '\nMode HD butuh beberapa detik.';
                await tick();
                r = V.tracePhoto(await V.readBitmap(f), { n: p.n, detail: p.detail, thr: p.thr, smo: p.smo, spk: p.spk, mode: 'stack', rmbg: rm, tol: 80, hd: p.hd, v3: 1 });
                if (!r.out.length)
                    continue;
                svg = V.svgDoc(r.out, r.W, r.H);
                s = await skor3(ref, svg);
                c = document.createElement('span');
                c.textContent = p.n + ' warna: ' + s.ac.toFixed(1) + '%';
                chips.append(c);
                if (!best || s.ac > best.ac) {
                    best = { svg: svg, ac: s.ac, ed: s.ed, err: s.err, layers: r.out.length, pass: k + 1, n: p.n };
                    [].forEach.call(chips.children, function (x) { x.classList.remove('best'); });
                    c.classList.add('best');
                }
                if (s.ac >= target)
                    break;
                if (mode === 'auto' && k >= 2 && best.ac - prev < 0.1)
                    break;
                prev = best.ac;
            }
            bar.style.width = '100%';
            if (!best)
                throw new Error('Tidak ada bentuk yang terdeteksi. Coba pilih jenis gambar lain atau matikan hapus latar.');
            AT3.svg = best.svg;
            if (AT3.url)
                URL.revokeObjectURL(AT3.url);
            AT3.url = URL.createObjectURL(f);
            $('at3-a').innerHTML = '';
            var im = new Image();
            im.src = AT3.url;
            im.alt = 'Gambar asli';
            $('at3-a').append(im);
            $('at3-b').innerHTML = best.svg;
            stg3.style.aspectRatio = ref.w + '/' + ref.h;
            peta3(ref, best.err);
            AT3.mode = 'geser';
            AT3.pct = 50;
            terap3();
            $('at3-cmp').hidden = false;
            atBtn3(true);
            var cap = best.ac >= target, kb = Math.ceil(best.svg.length / 1024);
            $('at3-stats').innerHTML = '<div><b>' + best.ac.toFixed(1) + '%</b><span>Akurasi warna</span></div><div><b>' + best.ed.toFixed(0) + '%</b><span>Tepi tertangkap</span></div><div><b>' + best.layers + '</b><span>Layer</span></div><div><b>' + kb + ' KB</b><span>Ukuran</span></div>';
            $('at3-stats').hidden = false;
            info.textContent = 'Selesai: ' + NAMA[kind] + (sel === 'auto' ? ' (terdeteksi otomatis)' : '') + ', ' + best.n + ' warna (tahap ke-' + best.pass + '). Target ' + target + '% ' + (cap ? 'tercapai' : 'belum tercapai') + '.'
                + (cap ? '' : '\nCoba mode Presisi atau Ultra, atau pilih jenis gambar yang pas. Foto penuh gradasi memang sulit menyentuh target tinggi dengan jumlah warna terbatas.')
                + (rm ? '\nLatar polos dihapus.' : '') + (best.layers > 500 ? '\nLayer cukup banyak. Di Vector Workspace pakai Gabung warna sama agar ringan di Alight Motion.' : '');
        }
        catch (e) {
            info.textContent = e.message || 'Gagal memproses gambar.';
        }
        this.disabled = false;
    };
    $('at3-dl').onclick = function () { unduh(AT3.nama + '-autotrace-v3.svg', AT3.svg); };
    $('at3-copy').onclick = function () { salin(AT3.svg, $('at3-info'), 'Kode SVG disalin.'); };
    $('at3-xml').onclick = function () { keXML(AT3.svg); };
    $('at3-ws').onclick = function () { try {
        $('t-vw').click();
        ws.load(AT3.svg);
        $('vw-info').textContent = 'Hasil Auto Trace v3 dimuat. Pilih layer untuk mengedit.';
    }
    catch (e) {
        $('at3-info').textContent = e.message;
    } };
    ws = (function () {
        var host = $('vw-host'), sr = host.attachShadow({ mode: 'open' }), svg = el('svg', { preserveAspectRatio: 'xMidYMid meet' }), art = el('g', {}), ov = el('g', { 'pointer-events': 'none' }), doc = { x: 0, y: 0, w: 1080, h: 1080 }, view = { x: 0, y: 0, w: 1080, h: 1080 }, sel = null, mode = 'pick', pen = [], hist = [], hi = -1, bgm = 0, needFit = true, P = {}, G = null;
        svg.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none';
        svg.append(art, ov);
        sr.append(svg);
        var SKIP = /^(defs|style|title|desc|metadata|lineargradient|radialgradient|clippath|mask|filter|symbol|pattern|marker|script|namedview)$/i, SHAPE = 'path,rect,circle,ellipse,polygon,polyline,line,text';
        var ID = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        function r1(n) { return Math.round(n * 10) / 10; }
        function f2(p) { return r1(p[0]) + ' ' + r1(p[1]); }
        function layers() { return [].filter.call(art.children, function (n) { return !SKIP.test(n.localName); }); }
        function info(t) { $('vw-info').textContent = t; }
        function bb(n) { try {
            var b = n.getBBox();
            return b;
        }
        catch (e) {
            return { x: 0, y: 0, width: 0, height: 0 };
        } }
        function mat(n) { try {
            return n.transform && n.transform.baseVal.numberOfItems ? n.transform.baseVal.consolidate().matrix : ID;
        }
        catch (e) {
            return ID;
        } }
        function ap(m, x, y) { return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
        function corners(n) { var b = bb(n), m = mat(n); return [ap(m, b.x, b.y), ap(m, b.x + b.width, b.y), ap(m, b.x + b.width, b.y + b.height), ap(m, b.x, b.y + b.height)]; }
        function hex(c) { var m = /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c || ''); return m ? '#' + [1, 2, 3].map(function (i) { return ('0' + (+m[i]).toString(16)).slice(-2); }).join('') : null; }
        function shapesOf(n) { return new RegExp('^(' + SHAPE.replace(/,/g, '|') + ')$').test(n.localName) ? [n] : [].slice.call(n.querySelectorAll(SHAPE)); }
        function fillOf(n) { var s = shapesOf(n)[0] || n, c = getComputedStyle(s).fill; return c === 'none' ? 'none' : hex(c); }
        function strokeOf(n) { var s = shapesOf(n)[0] || n, c = getComputedStyle(s).stroke; return c === 'none' ? 'none' : hex(c); }
        function bersih(r) {
            [].slice.call(r.querySelectorAll('script,foreignObject,iframe,object,embed')).forEach(function (n) { n.remove(); });
            [].slice.call(r.querySelectorAll('*')).forEach(function (n) {
                if (n.localName === 'style')
                    n.textContent = n.textContent.replace(/@import[^;]*;?/gi, '');
                [].slice.call(n.attributes).forEach(function (a) {
                    var nm = a.name.toLowerCase(), v = a.value;
                    if (nm.slice(0, 2) === 'on' || /^\s*javascript:/i.test(v))
                        n.removeAttribute(a.name);
                    else if ((nm === 'href' || nm === 'xlink:href') && !/^\s*(#|data:image\/)/i.test(v))
                        n.removeAttribute(a.name);
                });
            });
        }
        function S(n) {
            if (n._s)
                return n._s;
            var s = null;
            try {
                s = JSON.parse(n.getAttribute('data-ws'));
            }
            catch (e) { }
            if (!s || typeof s !== 'object') {
                var b = bb(n), c = ap(mat(n), b.x + b.width / 2, b.y + b.height / 2);
                s = { x: 0, y: 0, r: 0, s: 1, o: n.getAttribute('transform') || '', cx: c[0], cy: c[1] };
            }
            n._s = s;
            return s;
        }
        function put(n) {
            var s = S(n);
            n.setAttribute('data-ws', JSON.stringify(s));
            var t = (s.x || s.y || s.r || s.s !== 1) ? 'translate(' + s.x + ' ' + s.y + ') rotate(' + s.r + ' ' + s.cx + ' ' + s.cy + ') translate(' + s.cx + ' ' + s.cy + ') scale(' + s.s + ') translate(' + (-s.cx) + ' ' + (-s.cy) + ') ' : '';
            var all = (t + s.o).trim();
            if (all)
                n.setAttribute('transform', all);
            else
                n.removeAttribute('transform');
        }
        function setView() { svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].join(' ')); drawOv(); }
        function fit() {
            var cw = host.clientWidth, ch = host.clientHeight, r = cw && ch ? cw / ch : 1, w = doc.w * 1.12, h = doc.h * 1.12;
            if (w / h < r)
                w = h * r;
            else
                h = w / r;
            view = { x: doc.x + doc.w / 2 - w / 2, y: doc.y + doc.h / 2 - h / 2, w: w, h: h };
            setView();
        }
        function pt(e) { var m = svg.getScreenCTM(); if (!m)
            return { x: 0, y: 0 }; return new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); }
        function zoomAt(cx, cy, f) {
            var m = svg.getScreenCTM();
            if (!m)
                return;
            var p = new DOMPoint(cx, cy).matrixTransform(m.inverse()), nw = Math.min(doc.w * 40, Math.max(doc.w * .02, view.w * f)), k = nw / view.w;
            view.x = p.x - (p.x - view.x) * k;
            view.y = p.y - (p.y - view.y) * k;
            view.w = nw;
            view.h *= k;
            setView();
        }
        function drawOv() {
            ov.textContent = '';
            var m = svg.getScreenCTM(), px = m && m.a ? 1 / m.a : 1;
            ov.append(el('rect', { x: doc.x, y: doc.y, width: doc.w, height: doc.h, fill: 'none', stroke: '#22d3ee', 'stroke-opacity': .55, 'stroke-dasharray': '8 6', 'vector-effect': 'non-scaling-stroke' }));
            if (sel && sel.parentNode === art) {
                var c = corners(sel).map(f2).join(' ');
                ov.append(el('polygon', { points: c, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke' }), el('polygon', { points: c, fill: 'none', stroke: '#0891b2', 'stroke-width': 1.5, 'stroke-dasharray': '6 5', 'vector-effect': 'non-scaling-stroke' }));
            }
            if (mode === 'pen' && pen.length) {
                if (pen.length > 1)
                    ov.append(el('polyline', { points: pen.map(f2).join(' '), fill: 'none', stroke: '#ff2d46', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
                pen.forEach(function (q, i) { ov.append(el('circle', { cx: q[0], cy: q[1], r: (i ? 5 : 8) * px, fill: i ? '#fff' : '#22d3ee', stroke: '#ff2d46', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' })); });
            }
        }
        function snap() { return { h: art.innerHTML, d: JSON.stringify(doc), si: layers().indexOf(sel) }; }
        function commit() { hist.length = hi + 1; hist.push(snap()); if (hist.length > 60)
            hist.shift(); hi = hist.length - 1; btnUndo(); }
        function btnUndo() { $('vw-undo').disabled = hi <= 0; $('vw-redo').disabled = hi >= hist.length - 1; }
        function restore(i) { var h = hist[i]; if (!h)
            return; hi = i; art.innerHTML = h.h; doc = JSON.parse(h.d); sel = layers()[h.si] || null; pen = []; refresh(); btnUndo(); }
        function refresh() { renderList(); syncProps(); $('vw-cw').value = Math.round(doc.w); $('vw-ch').value = Math.round(doc.h); drawOv(); }
        function renderList() {
            var box = $('vw-layers'), L = layers();
            box.textContent = '';
            $('vw-count').textContent = L.length;
            for (var i = L.length - 1; i >= Math.max(0, L.length - 400); i--)
                (function (n, i) {
                    var row = document.createElement('div'), eye = document.createElement('button'), chip = document.createElement('span'), nm = document.createElement('button'), f = fillOf(n), hid = n.style.display === 'none';
                    row.className = 'vw-row';
                    row.setAttribute('role', 'listitem');
                    eye.className = 'vw-e';
                    eye.textContent = '◉';
                    eye.type = 'button';
                    eye.setAttribute('aria-label', 'Tampilkan atau sembunyikan layer ' + (i + 1));
                    eye.setAttribute('aria-pressed', String(!hid));
                    chip.className = 'vw-chip';
                    chip.style.background = f && f !== 'none' ? f : 'transparent';
                    nm.className = 'vw-n';
                    nm.type = 'button';
                    nm.setAttribute('aria-pressed', String(n === sel));
                    nm.textContent = (i + 1) + '. ' + (n.id || n.localName) + (f && f !== 'none' ? ' ' + f : f === 'none' ? ' (tanpa isi)' : ' (gradien)');
                    eye.onclick = function () { toggleHide(n); };
                    nm.onclick = function () { select(n); };
                    row.append(eye, chip, nm);
                    box.append(row);
                })(L[i], i);
            if (L.length > 400)
                box.append(Object.assign(document.createElement('p'), { textContent: 'Menampilkan 400 layer teratas dari ' + L.length + '.' }));
        }
        function select(n) { sel = n; pen = []; refresh(); if (n) {
            var r = [].find.call($('vw-layers').children, function (x) { var b = x.querySelector('.vw-n'); return b && b.getAttribute('aria-pressed') === 'true'; });
            if (r)
                r.scrollIntoView({ block: 'nearest' });
        } }
        function syncProps() {
            var on = !!sel && sel.parentNode === art;
            $('vw-sel').hidden = !on;
            $('vw-props').hidden = !on;
            if (!on)
                return;
            var f = fillOf(sel), s = strokeOf(sel), st = S(sel), sh = shapesOf(sel)[0] || sel, sw = parseFloat(getComputedStyle(sh).strokeWidth) || 0;
            $('vw-nofill').checked = f === 'none';
            if (f && f !== 'none')
                $('vw-fill').value = f;
            $('vw-usestroke').checked = !!s && s !== 'none';
            if (s && s !== 'none')
                $('vw-stroke').value = s;
            $('vw-sw').value = Math.min(120, Math.round(sw)) || 4;
            $('vw-swv').textContent = $('vw-sw').value;
            var op = Math.round((parseFloat(sel.getAttribute('opacity')) || (sel.hasAttribute('opacity') ? 0 : 1)) * 100);
            $('vw-op').value = op;
            $('vw-opv').textContent = op;
            $('vw-rot').value = Math.round(st.r);
            $('vw-rotv').textContent = Math.round(st.r);
            $('vw-scl').value = Math.round(st.s * 100);
            $('vw-sclv').textContent = Math.round(st.s * 100);
        }
        function paint(n, prop, val) {
            shapesOf(n).forEach(function (s) {
                s.setAttribute(prop, val);
                s.style.removeProperty(prop);
                if (val !== 'none' && /^#/.test(val) && hex(getComputedStyle(s)[prop]) !== val)
                    s.style.setProperty(prop, val);
            });
        }
        function setFill(c) {
            var old = fillOf(sel), targets = [sel];
            if ($('vw-same').checked && old && old !== 'none')
                targets = layers().filter(function (n) { return fillOf(n) === old; });
            targets.forEach(function (n) { paint(n, 'fill', c); });
            renderList();
            drawOv();
        }
        function setStroke() {
            var on = $('vw-usestroke').checked, c = $('vw-stroke').value, w = $('vw-sw').value;
            shapesOf(sel).forEach(function (s) {
                if (on) {
                    s.setAttribute('stroke', c);
                    s.setAttribute('stroke-width', w);
                    s.setAttribute('stroke-linejoin', 'round');
                    s.setAttribute('stroke-linecap', 'round');
                    s.style.removeProperty('stroke');
                    s.style.removeProperty('stroke-width');
                }
                else
                    s.setAttribute('stroke', 'none');
            });
            drawOv();
        }
        function live(id, fn) { var e = $(id); e.addEventListener('input', function () { if (!sel)
            return; fn.call(e); var o = $(id + 'v'); if (o)
            o.textContent = e.value; }); e.addEventListener('change', function () { if (sel)
            commit(); }); }
        live('vw-fill', function () { $('vw-nofill').checked = false; setFill(this.value); });
        $('vw-nofill').addEventListener('change', function () { if (!sel)
            return; if (this.checked)
            paint(sel, 'fill', 'none');
        else
            paint(sel, 'fill', $('vw-fill').value); renderList(); commit(); });
        live('vw-stroke', function () { $('vw-usestroke').checked = true; setStroke(); });
        $('vw-usestroke').addEventListener('change', function () { if (!sel)
            return; setStroke(); commit(); });
        live('vw-sw', function () { $('vw-usestroke').checked = true; setStroke(); });
        live('vw-op', function () { sel.setAttribute('opacity', this.value / 100); });
        live('vw-rot', function () { S(sel).r = +this.value; put(sel); drawOv(); });
        live('vw-scl', function () { S(sel).s = this.value / 100; put(sel); drawOv(); });
        $('vw-props').addEventListener('click', function (e) {
            var b = e.target.closest('[data-n]');
            if (!b || !sel)
                return;
            var k = Math.max(1, Math.round(Math.min(doc.w, doc.h) / 100)), s = S(sel), n = b.dataset.n;
            if (n === 'l')
                s.x -= k;
            if (n === 'r')
                s.x += k;
            if (n === 'u')
                s.y -= k;
            if (n === 'd')
                s.y += k;
            put(sel);
            drawOv();
            commit();
        });
        function toggleHide(n) { n.style.display = n.style.display === 'none' ? '' : 'none'; if (!n.getAttribute('style'))
            n.removeAttribute('style'); renderList(); drawOv(); commit(); }
        function aksi(a) {
            if (!sel || sel.parentNode !== art)
                return;
            if (a === 'up') {
                var nx = sel.nextElementSibling;
                if (nx)
                    art.insertBefore(sel, nx.nextSibling);
            }
            if (a === 'down') {
                var pv = sel.previousElementSibling;
                if (pv)
                    art.insertBefore(sel, pv);
            }
            if (a === 'dup') {
                var c = sel.cloneNode(true), k = Math.max(2, Math.round(Math.min(doc.w, doc.h) / 50));
                art.insertBefore(c, sel.nextSibling);
                var s = S(c);
                s.x += k;
                s.y += k;
                put(c);
                sel = c;
            }
            if (a === 'del') {
                var nx2 = sel.previousElementSibling;
                sel.remove();
                sel = null;
                if (nx2 && !SKIP.test(nx2.localName))
                    sel = nx2;
            }
            if (a === 'hide') {
                toggleHide(sel);
                return;
            }
            if (a === 'center') {
                var q = corners(sel), cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, s2 = S(sel);
                s2.x += doc.x + doc.w / 2 - cx;
                s2.y += doc.y + doc.h / 2 - cy;
                put(sel);
            }
            refresh();
            commit();
        }
        $('vw-sel').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b)
            aksi(b.dataset.a); });
        addEventListener('keydown', function (e) {
            if ($('p-vw').hidden || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''))
                return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault();
                aksi('del');
            }
        });
        function bentuk(k) {
            var c = [doc.x + doc.w / 2, doc.y + doc.h / 2], r = Math.min(doc.w, doc.h) * .15, x = c[0], y = c[1], d;
            if (k === 'rect')
                d = 'M' + f2([x - r, y - r]) + 'h' + r1(2 * r) + 'v' + r1(2 * r) + 'h' + r1(-2 * r) + 'Z';
            if (k === 'circle')
                d = 'M' + f2([x - r, y]) + 'A' + r1(r) + ' ' + r1(r) + ' 0 1 1 ' + f2([x + r, y]) + 'A' + r1(r) + ' ' + r1(r) + ' 0 1 1 ' + f2([x - r, y]) + 'Z';
            if (k === 'tri')
                d = 'M' + f2([x, y - r]) + 'L' + f2([x + r, y + r]) + 'L' + f2([x - r, y + r]) + 'Z';
            if (k === 'star') {
                var p = [];
                for (var i = 0; i < 10; i++) {
                    var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r;
                    p.push(f2([x + q * Math.cos(a), y + q * Math.sin(a)]));
                }
                d = 'M' + p.join('L') + 'Z';
            }
            if (k === 'heart')
                d = 'M' + f2([x, y + r * .9]) + 'C' + f2([x - r * 1.4, y + r * .1]) + ' ' + f2([x - r * 1.1, y - r * .95]) + ' ' + f2([x, y - r * .35]) + 'C' + f2([x + r * 1.1, y - r * .95]) + ' ' + f2([x + r * 1.4, y + r * .1]) + ' ' + f2([x, y + r * .9]) + 'Z';
            var n = el('path', { d: d, fill: $('vw-fill').value });
            art.append(n);
            sel = n;
            refresh();
            commit();
        }
        $('vw-add').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b)
            bentuk(b.dataset.s); });
        function smoothD(p, close) {
            var n = p.length, d = 'M' + f2(p[0]), g = function (i) { return close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; }, cnt = close ? n : n - 1;
            for (var i = 0; i < cnt; i++) {
                var a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
                d += 'C' + f2([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]) + ' ' + f2([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]) + ' ' + f2(c);
            }
            return d + (close ? 'Z' : '');
        }
        function selesaiPena(close) {
            if (pen.length < 2) {
                info('Pena butuh minimal 2 titik. Ketuk kanvas untuk menambah titik.');
                return;
            }
            var d = $('vw-smooth').checked && pen.length > 2 ? smoothD(pen, close) : 'M' + pen.map(f2).join('L') + (close ? 'Z' : ''), c = $('vw-fill').value, n = close ? el('path', { d: d, fill: c }) : el('path', { d: d, fill: 'none', stroke: c, 'stroke-width': Math.max(2, Math.round(doc.w / 150)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
            art.append(n);
            pen = [];
            sel = n;
            refresh();
            commit();
            info('Bentuk dibuat. Ketuk kanvas lagi untuk bentuk berikutnya.');
        }
        $('vw-pend').onclick = function () { selesaiPena(false); };
        $('vw-penc').onclick = function () { selesaiPena(true); };
        $('vw-penx').onclick = function () { pen.pop(); drawOv(); };
        function setMode(m) {
            mode = m;
            pen = [];
            $('vw-pick').setAttribute('aria-pressed', String(m === 'pick'));
            $('vw-pen').setAttribute('aria-pressed', String(m === 'pen'));
            $('vw-penbar').hidden = $('vw-smwrap').hidden = m !== 'pen';
            if (m === 'pen') {
                sel = null;
                refresh();
                info('Mode Pena: ketuk kanvas untuk menaruh titik, geser untuk menggeser tampilan, lalu tekan Selesai.');
            }
            else
                drawOv();
        }
        $('vw-pick').onclick = function () { setMode('pick'); };
        $('vw-pen').onclick = function () { setMode('pen'); };
        function hitEl(t) { while (t && t !== svg) {
            if (t.parentNode === art)
                return t;
            t = t.parentNode;
        } return null; }
        function dist2() { var k = Object.keys(P), a = P[k[0]], b = P[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
        svg.addEventListener('pointerdown', function (e) {
            try {
                svg.setPointerCapture(e.pointerId);
            }
            catch (x) { }
            P[e.pointerId] = { x: e.clientX, y: e.clientY };
            if (Object.keys(P).length === 2) {
                G = { t: 'pinch', l: dist2() };
                return;
            }
            G = { t: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, moved: false };
            if (mode === 'pick') {
                var h = hitEl(e.target);
                if (h) {
                    if (h !== sel)
                        select(h);
                    var p = pt(e), s = S(h);
                    G = { t: 'drag', el: h, px: p.x, py: p.y, x0: s.x, y0: s.y, sx: e.clientX, sy: e.clientY, moved: false };
                }
            }
        });
        svg.addEventListener('pointermove', function (e) {
            if (!P[e.pointerId])
                return;
            P[e.pointerId] = { x: e.clientX, y: e.clientY };
            if (!G)
                return;
            if (G.t === 'pinch' && Object.keys(P).length >= 2) {
                var n = dist2(), m = svg.getScreenCTM();
                if (m && G.l.d > 0 && n.d > 0) {
                    view.x -= (n.x - G.l.x) / m.a;
                    view.y -= (n.y - G.l.y) / m.d;
                    zoomAt(n.x, n.y, G.l.d / n.d);
                }
                G.l = n;
                return;
            }
            if (Math.hypot(e.clientX - G.sx, e.clientY - G.sy) > 4)
                G.moved = true;
            if (G.t === 'drag') {
                if (!G.moved)
                    return;
                var p = pt(e), s = S(G.el);
                s.x = G.x0 + (p.x - G.px);
                s.y = G.y0 + (p.y - G.py);
                put(G.el);
                drawOv();
            }
            else if (G.t === 'pan' && G.moved) {
                var m2 = svg.getScreenCTM();
                if (!m2)
                    return;
                view.x = G.vx - (e.clientX - G.sx) / m2.a;
                view.y = G.vy - (e.clientY - G.sy) / m2.d;
                setView();
            }
        });
        function up(e) {
            var had = !!P[e.pointerId];
            delete P[e.pointerId];
            if (!had || !G)
                return;
            if (G.t === 'pinch') {
                if (Object.keys(P).length < 2)
                    G = null;
                return;
            }
            if (G.t === 'drag' && G.moved)
                commit();
            else if (G.t === 'pan' && !G.moved) {
                if (mode === 'pen') {
                    var p = pt(e);
                    pen.push([r1(p.x), r1(p.y)]);
                    drawOv();
                }
                else if (sel) {
                    sel = null;
                    refresh();
                }
            }
            G = null;
        }
        svg.addEventListener('pointerup', up);
        svg.addEventListener('pointercancel', function (e) { delete P[e.pointerId]; G = null; });
        svg.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false });
        $('vw-zi').onclick = function () { var r = host.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.3); };
        $('vw-zo').onclick = function () { var r = host.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.3); };
        $('vw-fit').onclick = fit;
        addEventListener('resize', function () { if (!$('p-vw').hidden)
            setView(); });
        $('vw-undo').onclick = function () { if (hi > 0)
            restore(hi - 1); };
        $('vw-redo').onclick = function () { if (hi < hist.length - 1)
            restore(hi + 1); };
        $('vw-bgm').onclick = function () { bgm = (bgm + 1) % 3; host.dataset.bg = bgm; this.textContent = 'Latar: ' + ['kotak', 'putih', 'gelap'][bgm]; };
        function load(text) {
            var d = new DOMParser().parseFromString(text, 'image/svg+xml'), r = d.documentElement;
            if (!r || r.localName !== 'svg' || d.querySelector('parsererror'))
                throw new Error('Kode SVG tidak valid.');
            bersih(r);
            var vb = (r.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
            if (vb.length !== 4 || vb.some(isNaN) || vb[2] <= 0 || vb[3] <= 0) {
                var w = parseFloat(r.getAttribute('width')), h = parseFloat(r.getAttribute('height'));
                vb = [0, 0, w > 0 ? w : 1080, h > 0 ? h : 1080];
            }
            doc = { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
            art.textContent = '';
            [].slice.call(r.children).forEach(function (n) { art.appendChild(document.importNode(n, true)); });
            for (var u = 0; u < 3; u++) {
                var L = layers();
                if (L.length !== 1 || L[0].localName !== 'g')
                    break;
                var g = L[0], ok = true;
                [].forEach.call(g.attributes, function (a) { if (!/^(id|transform|data-name|inkscape:.*|xmlns.*)$/i.test(a.name))
                    ok = false; });
                if (!ok)
                    break;
                var t = g.getAttribute('transform') || '';
                [].slice.call(g.children).forEach(function (c) { if (t)
                    c.setAttribute('transform', (t + ' ' + (c.getAttribute('transform') || '')).trim()); art.insertBefore(c, g); });
                g.remove();
            }
            sel = null;
            pen = [];
            hist = [];
            hi = -1;
            setMode('pick');
            refresh();
            commit();
            if ($('p-vw').hidden)
                needFit = true;
            else
                fit();
        }
        function keluar() {
            var c = art.cloneNode(true), root = document.createElementNS(NS, 'svg');
            root.setAttribute('xmlns', NS);
            root.setAttribute('viewBox', [doc.x, doc.y, doc.w, doc.h].map(r1).join(' '));
            root.setAttribute('width', Math.round(doc.w));
            root.setAttribute('height', Math.round(doc.h));
            [].slice.call(c.children).forEach(function (n) {
                if (n.style && n.style.display === 'none' && !SKIP.test(n.localName))
                    return;
                [n].concat([].slice.call(n.querySelectorAll('[data-ws]'))).forEach(function (x) { x.removeAttribute('data-ws'); });
                if (n.getAttribute('style') === '')
                    n.removeAttribute('style');
                root.append(n);
            });
            return new XMLSerializer().serializeToString(root).replace(/\n{2,}/g, '\n');
        }
        function cekAda() { if (!layers().length) {
            info('Workspace masih kosong. Buka SVG atau tambah bentuk dulu.');
            return false;
        } return true; }
        $('vw-file').addEventListener('change', function () {
            var f = this.files[0];
            if (!f)
                return;
            f.text().then(function (t) { try {
                load(t);
                info(f.name + ' dimuat: ' + layers().length + ' layer.');
            }
            catch (e) {
                info(e.message);
            } });
        });
        $('vw-paste').onclick = function () { var h = $('vw-code').hidden; $('vw-code').hidden = $('vw-load').hidden = !h; };
        $('vw-load').onclick = function () { try {
            load($('vw-code').value);
            $('vw-code').hidden = $('vw-load').hidden = true;
            info('Kode dimuat: ' + layers().length + ' layer.');
        }
        catch (e) {
            info(e.message);
        } };
        $('vw-draw').onclick = function () {
            if (typeof toSVG !== 'function' || typeof shapes === 'undefined' || !shapes.length) {
                info('Kanvas di tab Gambar masih kosong. Gambar dulu di sana.');
                return;
            }
            try {
                load(toSVG());
                info('Gambar dari tab Gambar dimuat: ' + layers().length + ' layer.');
            }
            catch (e) {
                info(e.message);
            }
        };
        $('vw-blank').onclick = function () { load('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080"></svg>'); info('Kanvas kosong 1080 × 1080. Tambah bentuk atau pakai Pena.'); };
        $('vw-size').onclick = function () {
            var w = +$('vw-cw').value, h = +$('vw-ch').value;
            if (!(w > 0 && h > 0)) {
                info('Isi lebar dan tinggi dengan angka lebih dari 0.');
                return;
            }
            doc.w = w;
            doc.h = h;
            fit();
            refresh();
            commit();
            info('Ukuran kanvas ' + w + ' × ' + h + '.');
        };
        $('vw-crop').onclick = function () {
            var L = layers().filter(function (n) { return n.style.display !== 'none'; });
            if (!L.length) {
                info('Tidak ada objek untuk dipotong.');
                return;
            }
            var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            L.forEach(function (n) { corners(n).forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
            if (!(x1 > x0 && y1 > y0)) {
                info('Ukuran objek tidak terbaca.');
                return;
            }
            doc = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
            fit();
            refresh();
            commit();
            info('Kanvas dipotong pas ke objek: ' + Math.round(doc.w) + ' × ' + Math.round(doc.h) + '.');
        };
        $('vw-merge').onclick = function () {
            var L = layers(), n = 0, i;
            for (i = L.length - 1; i > 0; i--) {
                var a = L[i - 1], b = L[i];
                if (a.localName === 'path' && b.localName === 'path' && !a.getAttribute('transform') && !b.getAttribute('transform') && !a.getAttribute('style') && !b.getAttribute('style') &&
                    a.getAttribute('fill') === b.getAttribute('fill') && (a.getAttribute('stroke') || 'none') === 'none' && (b.getAttribute('stroke') || 'none') === 'none' &&
                    a.getAttribute('opacity') === b.getAttribute('opacity') && a.getAttribute('fill-rule') === b.getAttribute('fill-rule') && !a.id && !b.id) {
                    a.setAttribute('d', a.getAttribute('d') + ' ' + b.getAttribute('d'));
                    if (sel === b)
                        sel = a;
                    b.remove();
                    n++;
                }
            }
            if (!n) {
                info('Tidak ada layer bersebelahan dengan warna sama yang bisa digabung.');
                return;
            }
            refresh();
            commit();
            info(n + ' layer digabung. Sisa ' + layers().length + ' layer.');
        };
        $('vw-dl').onclick = function () { if (cekAda())
            unduh('workspace.svg', keluar()); };
        $('vw-copy').onclick = function () { if (cekAda())
            salin(keluar(), $('vw-info'), 'Kode SVG disalin.'); };
        $('vw-xml').onclick = function () { if (cekAda())
            keXML(keluar()); };
        btnUndo();
        return { load: load, show: function () { requestAnimationFrame(function () { if (needFit) {
                needFit = false;
                fit();
            }
            else
                setView(); }); } };
    })();
    window.__ws = { load: function (t) { return ws.load(t); } };
})();
