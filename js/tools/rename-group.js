"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, X = { src: '', g: [], nama: 'hasil' }, TAG = /<embedScene\b[^>]*>/g, LAB = /(\slabel=)(?:"([^"]*)"|'([^']*)')/;
    function unesc(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function baca(src) {
        var doc = new DOMParser().parseFromString(src, 'application/xml'), els, tags = src.match(TAG) || [];
        if (doc.getElementsByTagName('parsererror').length)
            throw new Error('XML tidak valid. Pastikan yang dipakai file XML Alight Motion yang utuh.');
        if (!tags.length)
            throw new Error('Tidak ada group di XML ini.');
        els = doc.getElementsByTagName('embedScene');
        return tags.map(function (tg, i) {
            var m = tg.match(LAB), sc = els[i] && els[i].getElementsByTagName('scene')[0];
            return { name: m ? unesc(m[2] !== undefined ? m[2] : m[3]) : '', n: sc ? sc.children.length : 0 };
        });
    }
    function gambar() {
        var h = '';
        X.g.forEach(function (g, i) { h += '<div class="gn-row"><span class="gn-i">' + (i + 1) + '</span><input data-i="' + i + '" value="' + esc(g.name) + '" aria-label="Nama group ' + (i + 1) + '"><small>' + g.n + ' layer</small></div>'; });
        $('gn-list').innerHTML = h;
        [].forEach.call($('gn-list').querySelectorAll('input'), function (x) { x.oninput = function () { X.g[+x.dataset.i].name = x.value; }; });
    }
    function keluar() {
        var i = 0;
        return X.src.replace(TAG, function (tg) {
            var g = X.g[i++];
            if (!g)
                return tg;
            var v = esc(g.name.trim() || 'Group');
            return LAB.test(tg) ? tg.replace(LAB, function (m, a) { return a + '"' + v + '"'; }) : tg.replace('<embedScene', '<embedScene label="' + v + '"');
        });
    }
    function muat(src) {
        var info = $('gn-info');
        $('gn-dl').disabled = $('gn-copy').disabled = true;
        $('gn-batch').hidden = true;
        $('gn-list').innerHTML = '';
        try {
            src = src.trim();
            if (!src) {
                info.textContent = 'Pilih file XML atau tempel kodenya dulu.';
                return;
            }
            X.src = src;
            X.g = baca(src);
            gambar();
            $('gn-batch').hidden = false;
            $('gn-dl').disabled = $('gn-copy').disabled = false;
            info.textContent = 'Ditemukan ' + X.g.length + ' group. Ganti namanya di bawah, lalu unduh XML.';
        }
        catch (e) {
            info.textContent = e.message;
        }
    }
    $('gn-file').addEventListener('change', function () {
        var f = this.files[0];
        if (!f)
            return;
        X.nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        f.text().then(function (s) { $('gn-code').value = s; muat(s); }, function () { $('gn-info').textContent = 'File tidak bisa dibaca.'; });
    });
    $('gn-scan').onclick = function () { muat($('gn-code').value); };
    $('gn-last').onclick = function () {
        if (!window.__xmlOut) {
            $('gn-info').textContent = 'Belum ada hasil. Konversi SVG ke XML dulu di tab SVG ke XML.';
            return;
        }
        $('gn-code').value = window.__xmlOut;
        muat(window.__xmlOut);
    };
    $('gn-num').onclick = function () {
        var b = $('gn-base').value.trim();
        if (!b) {
            $('gn-info').textContent = 'Isi nama dasarnya dulu.';
            return;
        }
        X.g.forEach(function (g, i) { g.name = X.g.length > 1 ? b + ' ' + (i + 1) : b; });
        gambar();
        $('gn-info').textContent = 'Nama group diperbarui.';
    };
    $('gn-fr').onclick = function () {
        var a = $('gn-find').value, b = $('gn-repl').value;
        if (!a) {
            $('gn-info').textContent = 'Isi teks yang dicari dulu.';
            return;
        }
        var c = 0;
        X.g.forEach(function (g) { if (g.name.indexOf(a) >= 0) {
            c++;
            g.name = g.name.split(a).join(b);
        } });
        gambar();
        $('gn-info').textContent = c + ' nama group diganti.';
    };
    $('gn-dl').onclick = function () {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([keluar()], { type: 'application/xml' }));
        a.download = X.nama + '-group.xml';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    };
    $('gn-copy').onclick = function () { try {
        navigator.clipboard.writeText(keluar()).then(function () { $('gn-info').textContent = 'XML disalin.'; }, function () { $('gn-info').textContent = 'Gagal menyalin. Pakai tombol Unduh.'; });
    }
    catch (e) {
        $('gn-info').textContent = 'Gagal menyalin. Pakai tombol Unduh.';
    } };
})();
