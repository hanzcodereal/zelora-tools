"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    function fsz(n) { return n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
    function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }
    function ext(t) { return t === 'image/png' ? 'png' : t === 'image/webp' ? 'webp' : 'jpg'; }
    function toBlob(c, t, q) { return new Promise(function (r) { c.toBlob(r, t, q); }); }
    function wire(id, secId, onShow) {
        var T = $(id), S = $(secId);
        if (!T || !S)
            return;
        T.addEventListener('click', function () {
            [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
            [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
            S.hidden = false;
            T.setAttribute('aria-selected', 'true');
            if (onShow)
                onShow();
        });
        document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === id)
            return; S.hidden = true; T.setAttribute('aria-selected', 'false'); }, true);
    }
    (function () {
        var IMG = null, NAME = 'foto', OSZ = 0, RB = null, RURL = null;
        var F = $('ft-f');
        if (!F)
            return;
        function out() { return $('ft-t').value; }
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            NAME = (f.name || 'foto').replace(/\.[^.]+$/, '') || 'foto';
            OSZ = f.size;
            var im = new Image(), u = URL.createObjectURL(f);
            im.onload = function () { IMG = im; $('ft-oi').src = u; $('ft-o').hidden = false; $('ft-oinfo').innerHTML = 'Asli: <b>' + im.naturalWidth + ' × ' + im.naturalHeight + ' px</b> · <b>' + fsz(f.size) + '</b>'; $('ft-go').disabled = false; $('ft-r').hidden = true; $('ft-s').textContent = ''; };
            im.onerror = function () { $('ft-s').textContent = 'Foto tidak bisa dibaca. Coba JPG, PNG, atau WebP.'; };
            im.src = u;
        };
        $('ft-m').onchange = function () { $('ft-n').disabled = this.value === 'asli'; $('ft-n').value = this.value === 'persen' ? 50 : 1080; };
        $('ft-q').oninput = function () { $('ft-qv').textContent = this.value; };
        $('ft-t').onchange = function () { var png = out() === 'image/png'; $('ft-q').disabled = png; $('ft-k').disabled = png; };
        function dims(sc) {
            var w = IMG.naturalWidth, h = IMG.naturalHeight, m = $('ft-m').value, n = parseFloat($('ft-n').value);
            if (m === 'lebar' && n > 0) {
                h = Math.round(h * n / w);
                w = Math.round(n);
            }
            else if (m === 'persen' && n > 0) {
                w = Math.round(w * n / 100);
                h = Math.round(h * n / 100);
            }
            return [Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc))];
        }
        function paint(w, h) {
            var c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            var g = c.getContext('2d');
            if (out() === 'image/jpeg') {
                g.fillStyle = $('ft-bg').value;
                g.fillRect(0, 0, w, h);
            }
            g.imageSmoothingQuality = 'high';
            g.drawImage(IMG, 0, 0, w, h);
            return c;
        }
        $('ft-go').onclick = async function () {
            if (!IMG)
                return;
            var btn = this;
            btn.disabled = true;
            $('ft-s').textContent = 'Memproses...';
            try {
                var t = out(), q = $('ft-q').value / 100, tk = parseFloat($('ft-k').value) * 1024, sc = 1, d = dims(1), c = paint(d[0], d[1]), b = await toBlob(c, t, q), note = '';
                if (!b)
                    throw new Error('x');
                if (t !== 'image/png' && tk > 0 && b.size > tk) {
                    var lo = .05, hi = q, best = null;
                    for (var n = 0; n < 7; n++) {
                        var mid = (lo + hi) / 2, bb = await toBlob(c, t, mid);
                        if (bb && bb.size <= tk) {
                            best = bb;
                            lo = mid;
                        }
                        else
                            hi = mid;
                    }
                    if (best)
                        b = best;
                    else {
                        for (var k = 0; k < 8 && b.size > tk; k++) {
                            sc *= .85;
                            d = dims(sc);
                            c = paint(d[0], d[1]);
                            b = await toBlob(c, t, .5);
                        }
                        note = ' (dimensi ikut diperkecil)';
                    }
                    if (b.size > tk)
                        note = ' (belum mencapai target, coba target lebih besar)';
                }
                if (b.type && b.type !== t)
                    note += ' (browser ini tidak mendukung format tersebut, hasil memakai ' + b.type.replace('image/', '').toUpperCase() + ')';
                if (RURL)
                    URL.revokeObjectURL(RURL);
                RB = b;
                RURL = URL.createObjectURL(b);
                $('ft-ri').src = RURL;
                $('ft-r').hidden = false;
                var sv = OSZ ? Math.round((1 - b.size / OSZ) * 100) : 0;
                $('ft-rinfo').innerHTML = 'Hasil: <b>' + c.width + ' × ' + c.height + ' px</b> · <b>' + fsz(b.size) + '</b> (' + (sv >= 0 ? 'hemat ' + sv + '%' : 'lebih besar ' + (-sv) + '%') + ')' + note;
                $('ft-s').textContent = '';
            }
            catch (e) {
                $('ft-s').textContent = 'Gagal memproses foto.';
            }
            btn.disabled = false;
        };
        $('ft-dl').onclick = function () { if (RB)
            save(RB, NAME + '-zelora.' + ext(RB.type || out())); };
        wire('t-ft', 'p-ft');
    })();
    (function () {
        var F = $('cr-f');
        if (!F)
            return;
        var SRC = null, NAME = 'foto', R = 0, B = { x: 0, y: 0, w: 0, h: 0 }, cv = $('cr-cv'), bx = $('cr-b'), W = $('cr-w'), drag = null;
        function sc() { return cv.clientWidth / SRC.width; }
        function clamp() { B.w = Math.max(20, Math.min(B.w, SRC.width)); B.h = Math.max(20, Math.min(B.h, SRC.height)); B.x = Math.max(0, Math.min(B.x, SRC.width - B.w)); B.y = Math.max(0, Math.min(B.y, SRC.height - B.h)); }
        function place() { var k = sc(); bx.style.left = B.x * k + 'px'; bx.style.top = B.y * k + 'px'; bx.style.width = B.w * k + 'px'; bx.style.height = B.h * k + 'px'; $('cr-s').textContent = 'Area: ' + Math.round(B.w) + ' × ' + Math.round(B.h) + ' px'; }
        function show() { cv.width = SRC.width; cv.height = SRC.height; cv.getContext('2d').drawImage(SRC, 0, 0); W.hidden = false; $('cr-go').disabled = false; }
        function reset() { B = { x: 0, y: 0, w: SRC.width, h: SRC.height }; if (R)
            ratio();
        else {
            B.x = SRC.width * .1;
            B.y = SRC.height * .1;
            B.w *= .8;
            B.h *= .8;
        } clamp(); place(); }
        function ratio() {
            if (!R)
                return;
            var cx = B.x + B.w / 2, cy = B.y + B.h / 2, w = Math.min(B.w, SRC.width), h = w / R;
            if (h > SRC.height) {
                h = SRC.height;
                w = h * R;
            }
            if (h > B.h * 1.0001 && w > B.w * 1.0001) { }
            B.w = w;
            B.h = h;
            B.x = cx - w / 2;
            B.y = cy - h / 2;
            clamp();
        }
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            NAME = (f.name || 'foto').replace(/\.[^.]+$/, '') || 'foto';
            var im = new Image(), u = URL.createObjectURL(f);
            im.onload = function () { var c = document.createElement('canvas'), m = Math.min(1, 4096 / Math.max(im.naturalWidth, im.naturalHeight)); c.width = Math.round(im.naturalWidth * m); c.height = Math.round(im.naturalHeight * m); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); SRC = c; show(); reset(); URL.revokeObjectURL(u); };
            im.onerror = function () { $('cr-s').textContent = 'Foto tidak bisa dibaca.'; };
            im.src = u;
        };
        $('cr-rat').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b)
            return; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); R = parseFloat(b.dataset.r) || 0; if (SRC) {
            if (R) {
                B.w = Math.max(B.w, SRC.width * .5);
                ratio();
            }
            clamp();
            place();
        } });
        function xform(fn) { if (!SRC)
            return; var c = fn(); SRC = c; show(); R = R ? 1 / R : 0; var cur = document.querySelector('#cr-rat [aria-pressed=true]'); if (R && cur) {
            R = parseFloat(cur.dataset.r) || 0;
        } reset(); }
        $('cr-rl').onclick = function () { xform(function () { var c = document.createElement('canvas'); c.width = SRC.height; c.height = SRC.width; var g = c.getContext('2d'); g.translate(0, c.height); g.rotate(-Math.PI / 2); g.drawImage(SRC, 0, 0); return c; }); };
        $('cr-rr').onclick = function () { xform(function () { var c = document.createElement('canvas'); c.width = SRC.height; c.height = SRC.width; var g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(SRC, 0, 0); return c; }); };
        $('cr-fl').onclick = function () { xform(function () { var c = document.createElement('canvas'); c.width = SRC.width; c.height = SRC.height; var g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(SRC, 0, 0); return c; }); };
        function pt(e) { return { x: e.clientX, y: e.clientY }; }
        bx.addEventListener('pointerdown', function (e) { if (!SRC)
            return; e.preventDefault(); var h = e.target === $('cr-hd'); drag = { m: h ? 'r' : 'm', p: pt(e), b: { x: B.x, y: B.y, w: B.w, h: B.h } }; bx.setPointerCapture && bx.setPointerCapture(e.pointerId); });
        bx.addEventListener('pointermove', function (e) {
            if (!drag)
                return;
            var k = sc(), dx = (e.clientX - drag.p.x) / k, dy = (e.clientY - drag.p.y) / k;
            if (drag.m === 'm') {
                B.x = drag.b.x + dx;
                B.y = drag.b.y + dy;
                clamp();
            }
            else {
                var w = drag.b.w + dx, h = drag.b.h + dy;
                if (R) {
                    h = w / R;
                }
                var mw = SRC.width - drag.b.x, mh = SRC.height - drag.b.y;
                if (w > mw) {
                    w = mw;
                    if (R)
                        h = w / R;
                }
                if (h > mh) {
                    h = mh;
                    if (R)
                        w = h * R;
                }
                B.w = Math.max(20, w);
                B.h = Math.max(20, h);
                if (R && B.h < 20) {
                    B.h = 20;
                    B.w = 20 * R;
                }
                B.x = drag.b.x;
                B.y = drag.b.y;
            }
            place();
        });
        ['pointerup', 'pointercancel'].forEach(function (n) { bx.addEventListener(n, function () { drag = null; }); });
        window.addEventListener('resize', function () { if (SRC)
            place(); });
        $('cr-go').onclick = async function () {
            if (!SRC)
                return;
            var t = $('cr-t').value, c = document.createElement('canvas');
            c.width = Math.round(B.w);
            c.height = Math.round(B.h);
            var g = c.getContext('2d');
            if (t === 'image/jpeg') {
                g.fillStyle = '#fff';
                g.fillRect(0, 0, c.width, c.height);
            }
            g.drawImage(SRC, B.x, B.y, B.w, B.h, 0, 0, c.width, c.height);
            var b = await toBlob(c, t, .92);
            if (b)
                save(b, NAME + '-crop.' + ext(b.type || t));
        };
        wire('t-crop', 'p-crop', function () { if (SRC)
            setTimeout(place, 30); });
    })();
})();
