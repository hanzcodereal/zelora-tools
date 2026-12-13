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
    function rng(id) { var o = $(id + 'v'); $(id).addEventListener('input', function () { o.textContent = this.value; }); }
    function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function cover(g, im, x, y, w, h) { var s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); g.restore(); }
    function show(pv, c) { c.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh'; pv.hidden = false; pv.innerHTML = ''; pv.appendChild(c); }
    (function () {
        var F = $('mk-f');
        if (!F)
            return;
        var IM = null, C = null, NAME = 'mockup', st = function (m) { $('mk-s').textContent = m; };
        function draw() {
            if (!IM)
                return;
            var br = $('mk-d').value === 'br', tr = $('mk-t').checked, bg = $('mk-b').value, fc = $('mk-c').value, c, g;
            if (!br) {
                c = cv(1200, 1500);
                g = c.getContext('2d');
                if (!tr) {
                    g.fillStyle = bg;
                    g.fillRect(0, 0, 1200, 1500);
                }
                var w = 560, h = 1150, x = 320, y = 175;
                g.save();
                g.shadowColor = 'rgba(0,0,0,.5)';
                g.shadowBlur = 60;
                g.shadowOffsetY = 24;
                rr(g, x, y, w, h, 84);
                g.fillStyle = fc;
                g.fill();
                g.restore();
                g.save();
                rr(g, x + 18, y + 18, w - 36, h - 36, 66);
                g.clip();
                cover(g, IM, x + 18, y + 18, w - 36, h - 36);
                g.restore();
                rr(g, x + w / 2 - 70, y + 30, 140, 36, 18);
                g.fillStyle = fc;
                g.fill();
            }
            else {
                var pad = 80, W = 1200, iw = W - pad * 2, ih = Math.round(iw * IM.naturalHeight / IM.naturalWidth);
                ih = Math.min(ih, 1600);
                c = cv(W, ih + 64 + pad * 2);
                g = c.getContext('2d');
                if (!tr) {
                    g.fillStyle = bg;
                    g.fillRect(0, 0, c.width, c.height);
                }
                g.save();
                g.shadowColor = 'rgba(0,0,0,.5)';
                g.shadowBlur = 50;
                g.shadowOffsetY = 20;
                rr(g, pad, pad, iw, ih + 64, 22);
                g.fillStyle = fc;
                g.fill();
                g.restore();
                g.save();
                rr(g, pad, pad, iw, ih + 64, 22);
                g.clip();
                g.drawImage(IM, pad, pad + 64, iw, ih);
                g.restore();
                ['#ff5f57', '#febc2e', '#28c840'].forEach(function (col, i) { g.beginPath(); g.arc(pad + 34 + i * 36, pad + 32, 10, 0, 7); g.fillStyle = col; g.fill(); });
                rr(g, pad + 190, pad + 16, iw - 380, 32, 16);
                g.fillStyle = 'rgba(255,255,255,.12)';
                g.fill();
            }
            C = c;
            show($('mk-pv'), c);
        }
        ['mk-d', 'mk-b', 'mk-c', 'mk-t'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });
        F.onchange = function () { var f = F.files[0]; if (!f)
            return; NAME = (f.name || 'mockup').replace(/[.][^.]+$/, '') || 'mockup'; load(f).then(function (im) { IM = im; $('mk-go').disabled = false; draw(); st(''); }, function () { st('Gambar tidak bisa dibaca.'); }); };
        $('mk-go').onclick = function () { if (C)
            blob(C, 'image/png').then(function (b) { save(b, NAME + '-mockup.png'); }); };
        wire('t-mk', 'p-mk');
    })();
    (function () {
        var F = $('b6-f');
        if (!F)
            return;
        var st = function (m) { $('b6-s').textContent = m; };
        F.onchange = function () { var f = F.files[0]; if (!f)
            return; var r = new FileReader(); r.onload = function () { $('b6-t').value = r.result; st('Panjang kode: ' + r.result.length.toLocaleString('id-ID') + ' karakter'); var i = new Image(); i.src = r.result; i.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:50vh'; var pv = $('b6-pv'); pv.hidden = false; pv.innerHTML = ''; pv.appendChild(i); }; r.readAsDataURL(f); };
        $('b6-c').onclick = function () { var t = $('b6-t').value.trim(); if (t)
            copy(t, this); };
        $('b6-d').onclick = function () {
            var t = $('b6-t').value.trim();
            if (!t) {
                st('Tempel kode Base64 dulu.');
                return;
            }
            if (t.indexOf('data:') !== 0)
                t = 'data:image/png;base64,' + t.replace(/\s+/g, '');
            fetch(t).then(function (r) { return r.blob(); }).then(function (b) {
                var ext = (b.type.split('/')[1] || 'png').replace('svg+xml', 'svg').replace('jpeg', 'jpg'), i = new Image();
                i.onerror = function () { st('Kode bukan gambar yang valid.'); };
                i.onload = function () { var pv = $('b6-pv'); pv.hidden = false; pv.innerHTML = ''; i.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:50vh'; pv.appendChild(i); save(b, 'gambar.' + ext); st('Diunduh: ' + Math.round(b.size / 1024) + ' KB'); };
                i.src = URL.createObjectURL(b);
            }).catch(function () { st('Kode Base64 tidak valid.'); });
        };
        wire('t-b64', 'p-b64');
    })();
    (function () {
        var T = $('sp-t');
        if (!T)
            return;
        var SVG = '';
        ['sp-n', 'sp-i', 'sp-r', 'sp-o'].forEach(function (id) { rng(id); $(id).addEventListener('input', gen); });
        T.onchange = gen;
        $('sp-c').oninput = gen;
        var q = function (v) { return Math.round(v * 100) / 100; };
        function gen() {
            var n = +$('sp-n').value, inn = +$('sp-i').value / 100, rot = (+$('sp-r').value - 90) * Math.PI / 180, rd = +$('sp-o').value / 100 * .5, R = 240, cx = 256, cy = 256, d = '', i;
            if (T.value === 'f') {
                var N = 240, pts = [];
                for (i = 0; i < N; i++) {
                    var a = i / N * 2 * Math.PI, r = R * (1 - (1 - inn) * (.5 + .5 * Math.cos(n * a)) * .55);
                    pts.push([cx + Math.cos(a + rot) * r, cy + Math.sin(a + rot) * r]);
                }
                d = 'M' + q((pts[N - 1][0] + pts[0][0]) / 2) + ' ' + q((pts[N - 1][1] + pts[0][1]) / 2);
                for (i = 0; i < N; i++) {
                    var b = pts[(i + 1) % N];
                    d += 'Q' + q(pts[i][0]) + ' ' + q(pts[i][1]) + ' ' + q((pts[i][0] + b[0]) / 2) + ' ' + q((pts[i][1] + b[1]) / 2);
                }
                d += 'Z';
            }
            else {
                var P = [], cnt = inn < 1 ? n * 2 : n;
                for (i = 0; i < cnt; i++) {
                    var a2 = rot + i * 2 * Math.PI / cnt, r2 = inn < 1 && i % 2 ? R * inn : R;
                    P.push([cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2]);
                }
                P.forEach(function (v, k) {
                    var a = P[(k + cnt - 1) % cnt], b = P[(k + 1) % cnt], p1 = [v[0] + (a[0] - v[0]) * rd, v[1] + (a[1] - v[1]) * rd], p2 = [v[0] + (b[0] - v[0]) * rd, v[1] + (b[1] - v[1]) * rd];
                    d += (k ? 'L' : 'M') + q(p1[0]) + ' ' + q(p1[1]);
                    if (rd > 0)
                        d += 'Q' + q(v[0]) + ' ' + q(v[1]) + ' ' + q(p2[0]) + ' ' + q(p2[1]);
                });
                d += 'Z';
            }
            SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><path fill="' + $('sp-c').value + '" d="' + d + '"/></svg>';
            $('sp-x').value = SVG;
            $('sp-pv').innerHTML = SVG;
            $('sp-pv').firstChild.style.cssText = 'display:block;margin:auto;max-width:260px;width:100%;height:auto';
        }
        $('sp-cs').onclick = function () { copy(SVG, this); };
        $('sp-dl').onclick = function () { save(new Blob([SVG], { type: 'image/svg+xml' }), 'bentuk-zelora.svg'); };
        gen();
        wire('t-shp', 'p-shp');
    })();
    (function () {
        var A = $('ba-a'), B = $('ba-b');
        if (!A)
            return;
        var IA = null, IB = null, C = null, st = function (m) { $('ba-s').textContent = m; };
        function lab(g, t, x, y, fs) { g.font = 'bold ' + fs + 'px sans-serif'; g.textBaseline = 'middle'; var w = g.measureText(t).width + fs; g.fillStyle = 'rgba(0,0,0,.6)'; rr(g, x, y, w, fs * 1.8, fs * .9); g.fill(); g.fillStyle = '#fff'; g.fillText(t, x + fs / 2, y + fs * .9); }
        function draw() {
            if (!IA || !IB)
                return;
            var m = $('ba-m').value, L = $('ba-l').checked, c, g, w, h, fs;
            if (m === 's') {
                h = Math.min(1200, IA.naturalHeight);
                var wa = IA.naturalWidth * h / IA.naturalHeight, wb = IB.naturalWidth * h / IB.naturalHeight;
                c = cv(Math.round(wa + wb) + 8, h);
                g = c.getContext('2d');
                g.fillStyle = '#fff';
                g.fillRect(0, 0, c.width, h);
                g.drawImage(IA, 0, 0, wa, h);
                g.drawImage(IB, wa + 8, 0, wb, h);
                w = c.width;
            }
            else if (m === 'v') {
                w = Math.min(1200, IA.naturalWidth);
                var ha = IA.naturalHeight * w / IA.naturalWidth, hb = IB.naturalHeight * w / IB.naturalWidth;
                c = cv(w, Math.round(ha + hb) + 8);
                g = c.getContext('2d');
                g.fillStyle = '#fff';
                g.fillRect(0, 0, w, c.height);
                g.drawImage(IA, 0, 0, w, ha);
                g.drawImage(IB, 0, ha + 8, w, hb);
                h = c.height;
            }
            else {
                var sc = Math.min(1, 1400 / Math.max(IA.naturalWidth, IA.naturalHeight));
                w = Math.round(IA.naturalWidth * sc);
                h = Math.round(IA.naturalHeight * sc);
                c = cv(w, h);
                g = c.getContext('2d');
                cover(g, IA, 0, 0, w, h);
                g.save();
                g.beginPath();
                g.rect(w / 2, 0, w / 2, h);
                g.clip();
                cover(g, IB, 0, 0, w, h);
                g.restore();
                g.fillStyle = '#fff';
                g.fillRect(w / 2 - 2, 0, 4, h);
            }
            fs = Math.max(14, Math.round(Math.min(c.width, c.height) * .035));
            if (L) {
                var t1 = $('ba-la').value, t2 = $('ba-lb').value;
                if (m === 's') {
                    var wa2 = IA.naturalWidth * Math.min(1200, IA.naturalHeight) / IA.naturalHeight;
                    lab(g, t1, fs * .6, fs * .6, fs);
                    lab(g, t2, wa2 + 8 + fs * .6, fs * .6, fs);
                }
                else if (m === 'v') {
                    var ha2 = IA.naturalHeight * w / IA.naturalWidth;
                    lab(g, t1, fs * .6, fs * .6, fs);
                    lab(g, t2, fs * .6, ha2 + 8 + fs * .6, fs);
                }
                else {
                    lab(g, t1, fs * .6, fs * .6, fs);
                    g.font = 'bold ' + fs + 'px sans-serif';
                    lab(g, t2, w - g.measureText(t2).width - fs * 1.6, fs * .6, fs);
                }
            }
            C = c;
            show($('ba-pv'), c);
            $('ba-go').disabled = false;
        }
        ['ba-m', 'ba-l', 'ba-la', 'ba-lb'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });
        function pick(inp, set) { inp.onchange = function () { var f = inp.files[0]; if (!f)
            return; load(f).then(function (im) { set(im); draw(); st(IA && IB ? '' : 'Pilih satu foto lagi.'); }, function () { st('Foto tidak bisa dibaca.'); }); }; }
        pick(A, function (i) { IA = i; });
        pick(B, function (i) { IB = i; });
        $('ba-go').onclick = function () { if (C)
            blob(C, 'image/png').then(function (b) { save(b, 'before-after.png'); }); };
        wire('t-ba', 'p-ba');
    })();
})();
