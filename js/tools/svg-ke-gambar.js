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
    function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6000); }
    function copy(t, el) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { el.textContent = 'Tersalin ✓'; }, function () { el.textContent = 'Gagal menyalin'; }); }
    (function () {
        var F = $('s2-f');
        if (!F)
            return;
        var st = function (m) { $('s2-s').textContent = m; };
        F.onchange = function () { var f = F.files[0]; if (!f)
            return; var r = new FileReader(); r.onload = function () { $('s2-t').value = r.result; }; r.readAsText(f); };
        $('s2-tr').onchange = function () { $('s2-bg').disabled = this.checked; };
        $('s2-bg').disabled = true;
        $('s2-go').onclick = function () {
            var src = $('s2-t').value.trim();
            if (!src) {
                st('Pilih file SVG atau tempel kodenya dulu.');
                return;
            }
            var doc = new DOMParser().parseFromString(src, 'image/svg+xml'), el = doc.documentElement;
            if (!el || el.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
                st('Kode SVG tidak valid.');
                return;
            }
            var vb = (el.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), bw = 0, bh = 0;
            if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
                bw = vb[2];
                bh = vb[3];
            }
            else {
                bw = parseFloat(el.getAttribute('width')) || 1000;
                bh = parseFloat(el.getAttribute('height')) || 1000;
                el.setAttribute('viewBox', '0 0 ' + bw + ' ' + bh);
            }
            var W = Math.max(16, Math.min(8000, +$('s2-w').value || 1080)), H = Math.round(W * bh / bw);
            el.setAttribute('width', W);
            el.setAttribute('height', H);
            if (!el.getAttribute('xmlns'))
                el.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            var u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(el)], { type: 'image/svg+xml' })), im = new Image();
            im.onload = function () {
                var c = document.createElement('canvas');
                c.width = W;
                c.height = H;
                var g = c.getContext('2d'), fm = $('s2-fm').value;
                if (!$('s2-tr').checked || fm === 'jpeg') {
                    g.fillStyle = $('s2-tr').checked ? '#fff' : $('s2-bg').value;
                    g.fillRect(0, 0, W, H);
                }
                g.drawImage(im, 0, 0, W, H);
                URL.revokeObjectURL(u);
                c.toBlob(function (b) {
                    if (!b) {
                        st('Browser tidak bisa membuat format ini. Coba PNG.');
                        return;
                    }
                    var pv = $('s2-pv');
                    pv.hidden = false;
                    pv.innerHTML = '';
                    var i2 = new Image();
                    i2.src = URL.createObjectURL(b);
                    i2.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh';
                    pv.appendChild(i2);
                    save(b, 'zelora.' + (fm === 'jpeg' ? 'jpg' : fm));
                    st('Selesai: ' + W + ' × ' + H + ' px · ' + Math.round(b.size / 1024) + ' KB');
                }, 'image/' + fm, .95);
            };
            im.onerror = function () { URL.revokeObjectURL(u); st('SVG gagal dirender. Pastikan tidak memuat gambar dari luar.'); };
            im.src = u;
        };
        wire('t-s2p', 'p-s2p');
    })();
    (function () {
        var T = $('tp-t');
        if (!T)
            return;
        var FAM = null, RES = null, st = function (m) { $('tp-s').textContent = m; };
        var SEG = [[], ['LB'], ['BR'], ['LR'], ['RT'], ['RT', 'LB'], ['BT'], ['LT'], ['TL'], ['TB'], ['TL', 'BR'], ['TR'], ['RL'], ['RB'], ['BL'], []];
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
        var n1 = function (v) { return (Math.round(v * 10) / 10) + ''; };
        function loopD(L) {
            var far = 0, i;
            for (i = 0; i < L.length; i++)
                if (Math.hypot(L[i][0] - L[0][0], L[i][1] - L[0][1]) > Math.hypot(L[far][0] - L[0][0], L[far][1] - L[0][1]))
                    far = i;
            var p = rdp(L.slice(0, far + 1), .4).slice(0, -1).concat(rdp(L.slice(far).concat([L[0]]), .4).slice(0, -1)), n = p.length;
            if (n < 3)
                return '';
            var mid = function (a, b) { return n1((a[0] + b[0]) / 2) + ' ' + n1((a[1] + b[1]) / 2); }, d = 'M' + mid(p[n - 1], p[0]);
            for (i = 0; i < n; i++)
                d += 'Q' + n1(p[i][0]) + ' ' + n1(p[i][1]) + ' ' + mid(p[i], p[(i + 1) % n]);
            return d + 'Z';
        }
        function trace(w, h, paint) {
            var c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            var g = c.getContext('2d', { willReadFrequently: true });
            paint(g);
            var data = g.getImageData(0, 0, w, h).data, A = function (x, y) { return data[(y * w + x) * 4 + 3]; }, next = new Map(), x, y;
            for (y = 0; y < h - 1; y++)
                for (x = 0; x < w - 1; x++) {
                    var k = (A(x, y) > 127) * 8 + (A(x + 1, y) > 127) * 4 + (A(x + 1, y + 1) > 127) * 2 + (A(x, y + 1) > 127);
                    if (k === 0 || k === 15)
                        continue;
                    var i = y * w + x, E = { T: i * 2, R: (i + 1) * 2 + 1, B: (i + w) * 2, L: i * 2 + 1 };
                    SEG[k].forEach(function (s) { next.set(E[s[0]], E[s[1]]); });
                }
            var pt = function (key) { var i = key >> 1, x = i % w, y = (i - x) / w, v = key & 1, a = A(x, y), b = v ? A(x, y + 1) : A(x + 1, y), t = (127.5 - a) / (b - a); return [x + .5 + (v ? 0 : t), y + .5 + (v ? t : 0)]; }, d = '';
            while (next.size) {
                var k2 = next.keys().next().value, L = [];
                while (next.has(k2)) {
                    L.push(pt(k2));
                    var nx = next.get(k2);
                    next.delete(k2);
                    k2 = nx;
                }
                if (L.length > 8)
                    d += loopD(L);
            }
            return d;
        }
        $('tp-sz').oninput = function () { $('tp-szv').textContent = this.value; };
        $('tp-ff').onchange = function () {
            var f = this.files[0];
            if (!f)
                return;
            f.arrayBuffer().then(function (buf) { var name = 'VkFont' + Date.now(), ff = new FontFace(name, buf); return ff.load().then(function () { document.fonts.add(ff); FAM = "'" + name + "'"; st('Font dimuat: ' + f.name); }); }).catch(function () { st('Font tidak bisa dibaca.'); });
        };
        $('tp-fo').onchange = function () { FAM = null; };
        $('tp-go').onclick = function () {
            var txt = T.value.replace(/\s+$/, '');
            if (!txt) {
                st('Isi teksnya dulu.');
                return;
            }
            var sz = +$('tp-sz').value, fam = FAM || $('tp-fo').value, font = ($('tp-b').checked ? 'bold ' : '') + sz + 'px ' + fam, lines = txt.split('\n'), lh = Math.round(sz * 1.25), pad = Math.round(sz * .15);
            (document.fonts && document.fonts.load ? document.fonts.load(font, txt) : Promise.resolve()).catch(function () { }).then(function () {
                var m = document.createElement('canvas').getContext('2d');
                m.font = font;
                var w = Math.ceil(Math.max.apply(null, lines.map(function (l) { return m.measureText(l).width; }))) + pad * 2, h = lh * lines.length + pad * 2;
                if (w * h > 36e6) {
                    st('Terlalu besar. Kecilkan ukuran atau teksnya.');
                    return;
                }
                var d = trace(w, h, function (g) { g.font = font; g.fillStyle = '#000'; g.textBaseline = 'alphabetic'; lines.forEach(function (l, i) { g.fillText(l, pad, pad + Math.round(sz * .9) + i * lh); }); });
                if (!d) {
                    st('Tidak ada bentuk yang terdeteksi.');
                    return;
                }
                var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '"><path fill="' + $('tp-c').value + '" fill-rule="evenodd" d="' + d + '"/></svg>';
                RES = { svg: svg, d: d };
                $('tp-o').value = svg;
                var pv = $('tp-pv');
                pv.hidden = false;
                pv.innerHTML = svg;
                st('Selesai: ' + w + ' × ' + h + ' px · ' + Math.round(svg.length / 1024) + ' KB. Impor file SVG ini ke Alight Motion.');
            });
        };
        $('tp-cs').onclick = function () { if (RES)
            copy(RES.svg, this); };
        $('tp-cd').onclick = function () { if (RES)
            copy(RES.d, this); };
        $('tp-dl').onclick = function () { if (RES)
            save(new Blob([RES.svg], { type: 'image/svg+xml' }), 'teks-zelora.svg'); };
        wire('t-t2p', 'p-t2p');
    })();
})();
