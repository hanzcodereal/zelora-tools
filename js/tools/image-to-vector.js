"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var PRE = { logo: [4, 1600, 8, 20, 2], ilus: [8, 1800, 6, 10, 2], foto: [16, 2000, 4, 6, 2], ultra: [32, 2400, 3, 3, 2] };
    var K = ['ncol', 'det', 'smo', 'spk'], out = '', nama = 'hasil';
    function nilai() { K.forEach(function (k) { $('iv-' + k + 'val').textContent = $('iv-' + k).value; }); }
    K.forEach(function (k) { $('iv-' + k).addEventListener('input', nilai); });
    $('iv-pre').addEventListener('change', function () {
        var v = PRE[this.value];
        K.forEach(function (k, i) { $('iv-' + k).value = v[i]; });
        $('iv-hd').value = v[4];
        nilai();
    });
    $('t-i2v').addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-i2v').hidden = false;
        $('t-i2v').setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-i2v')
            return;
        $('p-i2v').hidden = true;
        $('t-i2v').setAttribute('aria-selected', 'false');
    }, true);
    $('iv-file').addEventListener('change', function () {
        var f = this.files[0];
        if (!f)
            return;
        nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        $('iv-info').textContent = f.name + ' dimuat. Pilih preset lalu tekan Konversi.';
    });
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
    async function akurasi(file, svg) {
        var bmp = await createImageBitmap(file), m = 256 / Math.max(bmp.width, bmp.height), w = Math.max(8, Math.round(bmp.width * m)), h = Math.max(8, Math.round(bmp.height * m));
        var a = pix(bmp, w, h);
        if (bmp.close)
            bmp.close();
        var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        var im = new Image();
        await new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = url; });
        var b = pix(im, w, h);
        URL.revokeObjectURL(url);
        var d = 0;
        for (var i = 0; i < a.length; i += 4)
            d += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
        return Math.max(0, 100 - d / (a.length / 4 * 3 * 255) * 100 * 2);
    }
    $('iv-go').onclick = async function () {
        var f = $('iv-file').files[0], info = $('iv-info');
        ['iv-dl', 'iv-copy', 'iv-xml'].forEach(function (i) { $(i).disabled = true; });
        $('iv-pv').hidden = true;
        if (!f) {
            info.textContent = 'Pilih gambar dulu.';
            return;
        }
        info.textContent = 'Memproses ' + f.name + '... mode HD butuh beberapa detik.';
        await new Promise(function (r) { setTimeout(r, 40); });
        try {
            var V = window.__vec, r = V.tracePhoto(await V.readBitmap(f), { n: +$('iv-ncol').value, detail: +$('iv-det').value, thr: 128,
                smo: +$('iv-smo').value, spk: +$('iv-spk').value, mode: $('iv-mode').value, rmbg: $('iv-rm').checked, tol: 80, hd: +$('iv-hd').value });
            if (!r.out.length)
                throw new Error('Tidak ada bentuk yang terdeteksi. Coba naikkan Warna atau turunkan Buang bintik.');
            out = V.svgDoc(r.out, r.W, r.H);
            $('iv-pv').innerHTML = out;
            $('iv-pv').hidden = false;
            ['iv-dl', 'iv-copy', 'iv-xml'].forEach(function (i) { $(i).disabled = false; });
            var ak = '';
            try {
                ak = ' Akurasi warna sekitar ' + (await akurasi(f, out)).toFixed(1) + '%.';
            }
            catch (e) { }
            info.textContent = 'Selesai: ' + r.out.length + ' layer, ' + Math.ceil(out.length / 1024) + ' KB.' + ak + ' Kurang mirip? Pilih Ultra HD atau naikkan Warna dan Detail.';
        }
        catch (e) {
            info.textContent = e.message || 'Gagal memproses gambar.';
        }
    };
    $('iv-dl').onclick = function () {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([out], { type: 'image/svg+xml' }));
        a.download = nama + '-vector-hd.svg';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    };
    $('iv-copy').onclick = async function () {
        try {
            await navigator.clipboard.writeText(out);
            $('iv-info').textContent = 'Kode SVG disalin.';
        }
        catch (e) {
            $('iv-info').textContent = 'Gagal menyalin. Pakai tombol Unduh.';
        }
    };
    $('iv-xml').onclick = function () {
        var m = out.match(/viewBox="0 0 (\d+) (\d+)"/);
        $('code').value = out;
        $('file').value = '';
        if (m) {
            $('w').value = m[1];
            $('h').value = m[2];
        }
        $('t-conv').click();
        $('go').click();
        $('info').scrollIntoView({ behavior: 'smooth' });
    };
})();
