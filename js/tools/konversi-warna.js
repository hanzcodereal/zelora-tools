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
    function load(f) { return new Promise(function (ok, no) { var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { no(); }; im.src = u; }); }
    function blob(c, t, q) { return new Promise(function (r) { c.toBlob(r, t, q); }); }
    function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    function rng(id, out) { $(id).addEventListener('input', function () { $(out).textContent = this.value; }); }
    (function () {
        var P = $('cl-p');
        if (!P)
            return;
        var g = cv(1, 1).getContext('2d');
        function parse(v) {
            g.fillStyle = '#010203';
            g.fillStyle = v;
            var r = g.fillStyle;
            if (r === '#010203' && v.replace(/\s/g, '').toLowerCase() !== '#010203')
                return null;
            if (r[0] === '#')
                return rgb(r);
            var m = r.match(/[\d.]+/g);
            return m ? [+m[0], +m[1], +m[2]] : null;
        }
        function hsl(r, g2, b) {
            r /= 255;
            g2 /= 255;
            b /= 255;
            var mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
            if (d) {
                s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
                h = mx === r ? (g2 - b) / d + (g2 < b ? 6 : 0) : mx === g2 ? (b - r) / d + 2 : (r - g2) / d + 4;
                h *= 60;
            }
            return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
        }
        function show(c) {
            var hx = '#' + c.map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join('').toUpperCase(), h = hsl(c[0], c[1], c[2]);
            P.value = hx.toLowerCase();
            $('cl-sw').style.background = hx;
            var rows = [['HEX', hx], ['RGB', 'rgb(' + c.map(Math.round).join(', ') + ')'], ['HSL', 'hsl(' + h[0] + ', ' + h[1] + '%, ' + h[2] + '%)'], ['RGB 0-1', c.map(function (x) { return (x / 255).toFixed(3); }).join(', ')], ['Angka (0xRRGGBB)', '0x' + hx.slice(1)], ['Android ARGB', '#FF' + hx.slice(1)]];
            $('cl-rows').innerHTML = rows.map(function (r, i) { return '<button type="button" class="alt" data-i="' + i + '" style="display:flex;justify-content:space-between;gap:10px;text-align:left"><span style="color:var(--soft)">' + r[0] + '</span><b>' + r[1] + '</b></button>'; }).join('');
            [].forEach.call($('cl-rows').children, function (b) { b.onclick = function () { var t = rows[+b.dataset.i][1]; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { $('cl-s').textContent = 'Tersalin: ' + t; }, function () { $('cl-s').textContent = 'Gagal menyalin'; }); }; });
        }
        P.oninput = function () { $('cl-t').value = P.value; show(rgb(P.value)); };
        $('cl-t').oninput = function () { var c = parse(this.value.trim()); if (c) {
            show(c);
            $('cl-s').textContent = '';
        }
        else
            $('cl-s').textContent = 'Format warna tidak dikenali.'; };
        if (window.EyeDropper) {
            var e = $('cl-eye');
            e.hidden = false;
            e.onclick = function () { new EyeDropper().open().then(function (r) { $('cl-t').value = r.sRGBHex; show(rgb(r.sRGBHex)); }, function () { }); };
        }
        show(rgb(P.value));
        wire('t-clr', 'p-clr');
    })();
    (function () {
        var F = $('dt-f');
        if (!F)
            return;
        var IM = null, NAME = 'foto', C = cv(1, 1), st = function (m) { $('dt-s').textContent = m; };
        ['dt-b', 'dt-k', 'dt-p'].forEach(function (id) { rng(id, id + 'v'); });
        function draw() {
            if (!IM)
                return;
            var sc = Math.min(1, 1600 / Math.max(IM.naturalWidth, IM.naturalHeight)), w = Math.round(IM.naturalWidth * sc), h = Math.round(IM.naturalHeight * sc), m = $('dt-m').value;
            C.width = w;
            C.height = h;
            var g = C.getContext('2d', { willReadFrequently: true });
            if (m === 'pix') {
                var b = +$('dt-p').value, t = cv(Math.max(1, Math.round(w / b)), Math.max(1, Math.round(h / b)));
                t.getContext('2d').drawImage(IM, 0, 0, t.width, t.height);
                g.imageSmoothingEnabled = false;
                g.drawImage(t, 0, 0, w, h);
            }
            else
                g.drawImage(IM, 0, 0, w, h);
            var im = g.getImageData(0, 0, w, h), d = im.data, c1 = rgb($('dt-c1').value), c2 = rgb($('dt-c2').value), br = +$('dt-b').value * 2.55, ct = 1 + $('dt-k').value / 100, i, k;
            for (i = 0; i < d.length; i += 4) {
                var r = d[i], gg = d[i + 1], b2 = d[i + 2], L = (.299 * r + .587 * gg + .114 * b2) / 255;
                if (m === 'duo') {
                    r = c1[0] + (c2[0] - c1[0]) * L;
                    gg = c1[1] + (c2[1] - c1[1]) * L;
                    b2 = c1[2] + (c2[2] - c1[2]) * L;
                }
                else if (m === 'bw') {
                    r = gg = b2 = L * 255;
                }
                else if (m === 'sepia') {
                    var R = r, G = gg, B = b2;
                    r = R * .393 + G * .769 + B * .189;
                    gg = R * .349 + G * .686 + B * .168;
                    b2 = R * .272 + G * .534 + B * .131;
                }
                else if (m === 'inv') {
                    r = 255 - r;
                    gg = 255 - gg;
                    b2 = 255 - b2;
                }
                d[i] = (r - 128) * ct + 128 + br;
                d[i + 1] = (gg - 128) * ct + 128 + br;
                d[i + 2] = (b2 - 128) * ct + 128 + br;
            }
            g.putImageData(im, 0, 0);
            var pv = $('dt-pvw');
            pv.hidden = false;
            if (!pv.contains(C)) {
                pv.innerHTML = '';
                pv.appendChild(C);
            }
        }
        ['dt-m', 'dt-c1', 'dt-c2', 'dt-b', 'dt-k', 'dt-p'].forEach(function (id) { $(id).addEventListener('input', draw); $(id).addEventListener('change', draw); });
        $('dt-m').addEventListener('change', function () { $('dt-cw').style.display = this.value === 'duo' ? '' : 'none'; });
        F.onchange = function () {
            var f = F.files[0];
            if (!f)
                return;
            NAME = (f.name || 'foto').replace(/[.][^.]+$/, '') || 'foto';
            load(f).then(function (im) { IM = im; $('dt-go').disabled = false; draw(); st(im.naturalWidth + ' × ' + im.naturalHeight + ' px'); }, function () { st('Foto tidak bisa dibaca.'); });
        };
        $('dt-go').onclick = function () { blob(C, 'image/png').then(function (b) { save(b, NAME + '-efek.png'); }); };
        wire('t-dtn', 'p-dtn');
    })();
    (function () {
        var F = $('sk-f');
        if (!F)
            return;
        var IM = null, OUT = cv(512, 512), st = function (m) { $('sk-s').textContent = m; };
        rng('sk-o', 'sk-ov');
        function draw() {
            if (!IM)
                return;
            var g = OUT.getContext('2d'), r = +$('sk-o').value, m = r + (($('sk-sh').checked) ? 10 : 4);
            g.clearRect(0, 0, 512, 512);
            var sc = Math.min((512 - 2 * m) / IM.naturalWidth, (512 - 2 * m) / IM.naturalHeight), w = IM.naturalWidth * sc, h = IM.naturalHeight * sc, x = (512 - w) / 2, y = (512 - h) / 2;
            if (r > 0 || $('sk-sh').checked) {
                var sil = cv(512, 512), sg = sil.getContext('2d');
                sg.drawImage(IM, x, y, w, h);
                sg.globalCompositeOperation = 'source-in';
                sg.fillStyle = '#fff';
                sg.fillRect(0, 0, 512, 512);
                if ($('sk-sh').checked) {
                    g.save();
                    g.shadowColor = 'rgba(0,0,0,.45)';
                    g.shadowBlur = 8;
                    g.shadowOffsetY = 3;
                    g.drawImage(sil, 0, 0);
                    g.restore();
                }
                for (var a = 0; a < 360; a += 15) {
                    var t = a * Math.PI / 180;
                    for (var q = 1; q <= r; q += Math.max(1, r / 4))
                        g.drawImage(sil, Math.cos(t) * q, Math.sin(t) * q);
                }
            }
            g.drawImage(IM, x, y, w, h);
            var pv = $('sk-pv');
            pv.hidden = false;
            if (!pv.contains(OUT)) {
                pv.innerHTML = '';
                pv.appendChild(OUT);
            }
        }
        $('sk-o').addEventListener('input', draw);
        $('sk-sh').addEventListener('change', draw);
        F.onchange = function () { var f = F.files[0]; if (!f)
            return; load(f).then(function (im) { IM = im; $('sk-go').disabled = false; draw(); st('Siap diunduh.'); }, function () { st('Gambar tidak bisa dibaca.'); }); };
        $('sk-go').onclick = function () {
            var q = .92;
            (function t() {
                blob(OUT, 'image/webp', q).then(function (b) {
                    if (!b || b.type !== 'image/webp') {
                        st('Browser ini tidak bisa membuat WebP. Coba Chrome atau Firefox.');
                        return;
                    }
                    if (b.size > 100 * 1024 && q > .2) {
                        q -= .1;
                        return t();
                    }
                    save(b, 'stiker-zelora.webp');
                    st('Stiker: ' + Math.round(b.size / 1024) + ' KB' + (b.size > 102400 ? ' (masih di atas 100 KB, kecilkan outline)' : ''));
                });
            })();
        };
        wire('t-stk', 'p-stk');
    })();
    (function () {
        var F = $('wm-f');
        if (!F)
            return;
        var st = function (m) { $('wm-s2').textContent = m; };
        rng('wm-s', 'wm-sv');
        rng('wm-a', 'wm-av');
        function mark(im) {
            var w = im.naturalWidth, h = im.naturalHeight, c = cv(w, h), g = c.getContext('2d'), fs = Math.max(10, w * $('wm-s').value / 100), T = $('wm-t').value || ' ', pos = $('wm-pos').value;
            g.drawImage(im, 0, 0);
            g.globalAlpha = $('wm-a').value / 100;
            g.fillStyle = $('wm-c').value;
            g.font = 'bold ' + fs + 'px sans-serif';
            g.textBaseline = 'middle';
            g.shadowColor = 'rgba(0,0,0,.5)';
            g.shadowBlur = fs / 8;
            if (pos === 'tile') {
                g.save();
                g.translate(w / 2, h / 2);
                g.rotate(-Math.PI / 6);
                g.textAlign = 'center';
                var sx = g.measureText(T).width + fs * 2, sy = fs * 3, R = Math.hypot(w, h) / 2;
                for (var y = -R; y < R; y += sy)
                    for (var x = -R; x < R; x += sx)
                        g.fillText(T, x + ((Math.round(y / sy) % 2) ? sx / 2 : 0), y);
                g.restore();
            }
            else if (pos === 'c') {
                g.textAlign = 'center';
                g.fillText(T, w / 2, h / 2);
            }
            else if (pos === 'bl') {
                g.textAlign = 'left';
                g.fillText(T, fs * .6, h - fs);
            }
            else {
                g.textAlign = 'right';
                g.fillText(T, w - fs * .6, h - fs);
            }
            return c;
        }
        function prev() { var f = F.files[0]; if (!f)
            return; load(f).then(function (im) { var c = mark(im), pv = $('wm-pv'); c.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh'; pv.hidden = false; pv.innerHTML = ''; pv.appendChild(c); }, function () { }); }
        ['wm-t', 'wm-pos', 'wm-c', 'wm-s', 'wm-a'].forEach(function (id) { $(id).addEventListener('input', prev); });
        F.onchange = function () { $('wm-go').disabled = !F.files.length; st(F.files.length + ' foto dipilih'); prev(); };
        $('wm-go').onclick = function () {
            var fl = [].slice.call(F.files), n = 0;
            $('wm-go').disabled = true;
            fl.reduce(function (p, f) {
                return p.then(function () {
                    return load(f).then(function (im) {
                        var jp = /jpe?g/i.test(f.type), c = mark(im);
                        return blob(c, jp ? 'image/jpeg' : 'image/png', .93).then(function (b) { save(b, (f.name.replace(/[.][^.]+$/, '') || 'foto') + '-wm.' + (jp ? 'jpg' : 'png')); n++; st('Selesai ' + n + ' / ' + fl.length); return new Promise(function (r) { setTimeout(r, 450); }); });
                    }, function () { });
                });
            }, Promise.resolve())
                .then(function () { $('wm-go').disabled = false; st('Selesai: ' + n + ' dari ' + fl.length + ' foto diunduh. Kalau browser meminta izin unduhan berganda, izinkan.'); });
        };
        wire('t-wm', 'p-wm');
    })();
})();
