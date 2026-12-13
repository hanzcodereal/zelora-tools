"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, S = { svg: '', nama: 'hasil', url: null, mode: 'geser', pct: 50, W: 1, H: 1 };
    var PRE = { logo: [4, 1600, 8, 20, 2], ilus: [8, 1800, 6, 10, 2], foto: [16, 2000, 4, 6, 2], ultra: [32, 2400, 3, 3, 2] }, K = ['ncol', 'det', 'smo', 'spk'];
    var TAB = $('t-iv2'), SEC = $('p-iv2'), stage = $('v2-stage'), hnd = $('v2-h');
    function nilai() { K.forEach(function (k) { $('v2-' + k + 'val').textContent = $('v2-' + k).value; }); }
    K.forEach(function (k) { $('v2-' + k).addEventListener('input', nilai); });
    $('v2-pre').addEventListener('change', function () { var v = PRE[this.value]; K.forEach(function (k, i) { $('v2-' + k).value = v[i]; }); $('v2-hd').value = v[4]; nilai(); });
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-iv2')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    $('v2-file').addEventListener('change', function () {
        var f = this.files[0];
        if (!f)
            return;
        S.nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        $('v2-info').textContent = f.name + ' dimuat. Pilih preset lalu tekan Konversi.';
    });
    function terap() {
        var m = S.mode, p = m === 'asli' ? 100 : m === 'vector' ? 0 : S.pct;
        $('v2-b').style.clipPath = 'inset(0 0 0 ' + p + '%)';
        hnd.style.left = p + '%';
        hnd.hidden = m !== 'geser';
        $('v2-tl').hidden = m === 'vector';
        $('v2-tr').hidden = m === 'asli';
        $('v2-tl').textContent = m === 'asli' ? 'Asli' : 'Sebelum (asli)';
        $('v2-tr').textContent = m === 'vector' ? 'Vector' : 'Sesudah (vector)';
        if (m === 'vector') {
            $('v2-tr').style.right = '8px';
        }
        hnd.setAttribute('aria-valuenow', String(Math.round(S.pct)));
        ['geser', 'asli', 'vector'].forEach(function (k) { $('v2-m-' + k).setAttribute('aria-pressed', String(k === m)); });
    }
    function pos(x) { var r = stage.getBoundingClientRect(); S.pct = Math.max(0, Math.min(100, (x - r.left) / r.width * 100)); terap(); }
    ['geser', 'asli', 'vector'].forEach(function (k) { $('v2-m-' + k).onclick = function () { S.mode = k; terap(); }; });
    var drag = false;
    hnd.addEventListener('pointerdown', function (e) { drag = true; try {
        hnd.setPointerCapture(e.pointerId);
    }
    catch (_) { } e.preventDefault(); e.stopPropagation(); });
    hnd.addEventListener('pointermove', function (e) { if (drag)
        pos(e.clientX); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { hnd.addEventListener(ev, function () { drag = false; }); });
    hnd.addEventListener('click', function (e) { e.stopPropagation(); });
    hnd.addEventListener('keydown', function (e) { var d = e.key === 'ArrowLeft' ? -2 : e.key === 'ArrowRight' ? 2 : 0; if (!d)
        return; S.pct = Math.max(0, Math.min(100, S.pct + d)); terap(); e.preventDefault(); });
    stage.addEventListener('click', function (e) { if (S.mode === 'geser')
        pos(e.clientX); });
    $('v2-zoom').addEventListener('input', function () { var z = +this.value; $('v2-zoomval').textContent = z + 'x'; stage.style.width = z * 100 + '%'; });
    $('v2-bg').addEventListener('change', function () { stage.className = 'v2-stage bg-' + this.value; });
    function pix(src, w, h) {
        var c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true });
        g.fillStyle = '#fff';
        g.fillRect(0, 0, w, h);
        g.drawImage(src, 0, 0, w, h);
        return g.getImageData(0, 0, w, h).data;
    }
    async function acuan(file) {
        var bmp = await createImageBitmap(file), m = 384 / Math.max(bmp.width, bmp.height), w = Math.max(8, Math.round(bmp.width * m)), h = Math.max(8, Math.round(bmp.height * m));
        var a = pix(bmp, w, h);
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
        var b = pix(im, ref.w, ref.h), a = ref.a, d = 0, i;
        for (i = 0; i < a.length; i += 4)
            d += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        return Math.max(0, 100 - d / (a.length / 4 * 3 * 255) * 100);
    }
    function tombol(on) { ['v2-dl', 'v2-ws', 'v2-copy', 'v2-xml'].forEach(function (i) { $(i).disabled = !on; }); }
    $('v2-go').onclick = async function () {
        var f = $('v2-file').files[0], info = $('v2-info'), V = window.__vec, btn = this;
        tombol(false);
        $('v2-cmp').hidden = true;
        if (!f) {
            info.textContent = 'Pilih gambar dulu.';
            return;
        }
        if (!V) {
            info.textContent = 'Mesin trace belum siap. Muat ulang halaman.';
            return;
        }
        btn.disabled = true;
        try {
            info.textContent = 'Memproses ' + f.name + '... mode HD butuh beberapa detik.';
            await new Promise(function (r) { setTimeout(r, 40); });
            var b0 = { n: +$('v2-ncol').value, detail: +$('v2-det').value, smo: +$('v2-smo').value, spk: +$('v2-spk').value, hd: +$('v2-hd').value }, rungs = [b0], ref = await acuan(f), best = null, prev = -1, k, p, r, svg, ac, rm = $('v2-rm').checked, mode = $('v2-mode').value;
            if ($('v2-auto').checked)
                rungs.push({ n: Math.min(48, Math.round(b0.n * 1.5)), detail: Math.min(3000, b0.detail + 400), smo: Math.max(2, b0.smo - 1), spk: Math.max(2, Math.round(b0.spk / 2)), hd: b0.hd }, { n: Math.min(48, b0.n * 2), detail: 3000, smo: 2, spk: 2, hd: b0.hd });
            for (k = 0; k < rungs.length; k++) {
                p = rungs[k];
                if (rungs.length > 1)
                    info.textContent = 'Pass ' + (k + 1) + ' dari maks ' + rungs.length + ': ' + p.n + ' warna, detail ' + p.detail + '\n' + (best ? 'Akurasi terbaik sejauh ini ' + best.ac.toFixed(1) + '% (target 98%)\n' : '') + 'Mode HD butuh beberapa detik.';
                await new Promise(function (r2) { setTimeout(r2, 40); });
                r = V.tracePhoto(await V.readBitmap(f), { n: p.n, detail: p.detail, thr: 128, smo: p.smo, spk: p.spk, mode: mode, rmbg: rm, tol: 80, hd: p.hd });
                if (!r.out.length)
                    continue;
                svg = V.svgDoc(r.out, r.W, r.H);
                ac = await skor(ref, svg);
                if (!best || ac > best.ac)
                    best = { svg: svg, ac: ac, layers: r.out.length, n: p.n, W: r.W, H: r.H, pass: k + 1 };
                if (ac >= 98)
                    break;
                if (k >= 1 && best.ac - prev < 0.1)
                    break;
                prev = best.ac;
            }
            if (!best)
                throw new Error('Tidak ada bentuk yang terdeteksi. Coba naikkan Warna atau turunkan Buang bintik.');
            S.svg = best.svg;
            S.W = best.W;
            S.H = best.H;
            if (S.url)
                URL.revokeObjectURL(S.url);
            S.url = URL.createObjectURL(f);
            var im = new Image();
            im.src = S.url;
            im.alt = 'Gambar asli';
            im.draggable = false;
            $('v2-a').innerHTML = '';
            $('v2-a').append(im);
            $('v2-b').innerHTML = best.svg;
            stage.style.aspectRatio = best.W + ' / ' + best.H;
            S.mode = 'geser';
            S.pct = 50;
            terap();
            $('v2-cmp').hidden = false;
            tombol(true);
            info.textContent = 'Selesai: ' + best.layers + ' layer, ' + best.n + ' warna, ' + Math.ceil(best.svg.length / 1024) + ' KB.\nAkurasi terukur ' + best.ac.toFixed(1) + '% (100 dikurangi rata-rata selisih warna).'
                + (best.pass > 1 ? ' Hasil terbaik dari pass ke-' + best.pass + '.' : '') + '\nGeser garis untuk membandingkan sebelum dan sesudah.'
                + (best.ac < 98 && !$('v2-auto').checked ? ' Kurang mirip? Aktifkan peningkatan otomatis atau pilih Ultra HD.' : '');
            $('v2-cmp').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        catch (e) {
            info.textContent = e.message || 'Gagal memproses gambar.';
        }
        btn.disabled = false;
    };
    $('v2-dl').onclick = function () {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([S.svg], { type: 'image/svg+xml' }));
        a.download = S.nama + '-vector-v2.svg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    };
    $('v2-copy').onclick = async function () { try {
        await navigator.clipboard.writeText(S.svg);
        $('v2-info').textContent = 'Kode SVG disalin.';
    }
    catch (e) {
        $('v2-info').textContent = 'Gagal menyalin. Pakai tombol Unduh.';
    } };
    $('v2-ws').onclick = function () { try {
        $('t-vw').click();
        window.__ws.load(S.svg);
        $('vw-info').textContent = 'Hasil Image to Vector v2 dimuat. Pilih layer untuk mengedit.';
    }
    catch (e) {
        $('v2-info').textContent = e.message || 'Vector Workspace belum siap.';
    } };
    $('v2-xml').onclick = function () {
        var m = S.svg.match(/viewBox="0 0 (\d+) (\d+)"/);
        $('code').value = S.svg;
        $('file').value = '';
        if (m) {
            $('w').value = m[1];
            $('h').value = m[2];
        }
        $('t-conv').click();
        $('go').click();
        $('info').scrollIntoView({ behavior: 'smooth' });
    };
    terap();
})();
