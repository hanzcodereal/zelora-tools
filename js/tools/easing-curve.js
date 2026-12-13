"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }
    function copy(t, b, label) {
        function ok() { b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = label; }, 1400); }
        function fb() { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try {
            document.execCommand('copy');
            ok();
        }
        catch (e) {
            b.textContent = 'Gagal menyalin';
        } a.remove(); }
        if (navigator.clipboard && window.isSecureContext)
            navigator.clipboard.writeText(t).then(ok, fb);
        else
            fb();
    }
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
    var NS = 'http://www.w3.org/2000/svg';
    (function () {
        var svg = $('ez-svg');
        if (!svg)
            return;
        var X0 = 50, X1 = 250, Y0 = 300, SC = 200, P = [.42, 0, .58, 1], drag = -1, timer = null;
        function mk(n, a) { var e = document.createElementNS(NS, n); for (var k in a)
            e.setAttribute(k, a[k]); return e; }
        function px(x) { return X0 + x * SC; }
        function py(y) { return Y0 - y * SC; }
        var PRE = [['Linear', 0, 0, 1, 1], ['Ease', .25, .1, .25, 1], ['Ease In', .42, 0, 1, 1], ['Ease Out', 0, 0, .58, 1], ['Ease In Out', .42, 0, .58, 1], ['Sine Out', .39, .575, .565, 1], ['Cubic Out', .215, .61, .355, 1], ['Expo Out', .19, 1, .22, 1], ['Expo In Out', 1, 0, 0, 1], ['Back In', .36, 0, .66, -.5], ['Back Out', .34, 1.5, .64, 1], ['Back In Out', .68, -.5, .32, 1.5]];
        (function () { var b = $('ez-pre'); PRE.forEach(function (r) { var x = document.createElement('button'); x.type = 'button'; x.textContent = r[0]; x.onclick = function () { P = r.slice(1); sync(true); }; b.appendChild(x); }); })();
        var g, cv, l1, l2, c1, c2;
        function build() {
            svg.textContent = '';
            for (var i = 0; i <= 4; i++) {
                svg.appendChild(mk('line', { class: 'gr', x1: px(i / 4), y1: py(-.5), x2: px(i / 4), y2: py(1.5) }));
            }
            [-.5, 0, .5, 1, 1.5].forEach(function (v) { svg.appendChild(mk('line', { class: 'gr', x1: X0, y1: py(v), x2: X1, y2: py(v), style: (v === 0 || v === 1) ? 'stroke:var(--soft);opacity:.6' : '' })); });
            cv = mk('path', { class: 'cv' });
            l1 = mk('line', { class: 'hl' });
            l2 = mk('line', { class: 'hl' });
            c1 = mk('circle', { class: 'pt', r: 12 });
            c2 = mk('circle', { class: 'pt', r: 12 });
            [l1, l2, cv, c1, c2].forEach(function (n) { svg.appendChild(n); });
            var t0 = mk('text', { x: X0 - 6, y: py(0) + 14, fill: 'var(--soft)', 'font-size': 11, 'text-anchor': 'end' });
            t0.textContent = '0';
            svg.appendChild(t0);
            var t1 = mk('text', { x: X0 - 6, y: py(1) + 4, fill: 'var(--soft)', 'font-size': 11, 'text-anchor': 'end' });
            t1.textContent = '1';
            svg.appendChild(t1);
        }
        function f(n) { return String(Math.round(n * 100) / 100); }
        function draw() {
            cv.setAttribute('d', 'M' + px(0) + ' ' + py(0) + 'C' + px(P[0]) + ' ' + py(P[1]) + ' ' + px(P[2]) + ' ' + py(P[3]) + ' ' + px(1) + ' ' + py(1));
            l1.setAttribute('x1', px(0));
            l1.setAttribute('y1', py(0));
            l1.setAttribute('x2', px(P[0]));
            l1.setAttribute('y2', py(P[1]));
            l2.setAttribute('x1', px(1));
            l2.setAttribute('y1', py(1));
            l2.setAttribute('x2', px(P[2]));
            l2.setAttribute('y2', py(P[3]));
            c1.setAttribute('cx', px(P[0]));
            c1.setAttribute('cy', py(P[1]));
            c2.setAttribute('cx', px(P[2]));
            c2.setAttribute('cy', py(P[3]));
        }
        function css() { return 'cubic-bezier(' + P.map(f).join(', ') + ')'; }
        function sync(play) {
            P = P.map(function (v, i) { v = Math.round(v * 100) / 100; return i % 2 === 0 ? Math.max(0, Math.min(1, v)) : Math.max(-.5, Math.min(1.5, v)); });
            draw();
            ['1x', '1y', '2x', '2y'].forEach(function (k, i) { $('ez-' + k).value = f(P[i]); });
            $('ez-css').textContent = css();
            $('ez-pc').textContent = 'Titik kontrol (persen): ' + P.map(function (v) { return Math.round(v * 100) + '%'; }).join('  ·  ');
            if (play) {
                clearTimeout(timer);
                timer = setTimeout(go, 120);
            }
        }
        function go() {
            var d = $('ez-dot'), w = d.parentNode.clientWidth - 32, dur = parseFloat($('ez-d').value) * 1000;
            if (!d.animate) {
                d.style.transform = 'translateX(' + w + 'px)';
                return;
            }
            d.getAnimations && d.getAnimations().forEach(function (a) { a.cancel(); });
            d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + w + 'px)' }], { duration: dur, easing: css(), fill: 'both' });
        }
        function pos(e) { var r = svg.getBoundingClientRect(), k = 300 / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; }
        function down(i) { return function (e) { e.preventDefault(); drag = i; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); }; }
        build();
        c1.addEventListener('pointerdown', down(0));
        c2.addEventListener('pointerdown', down(1));
        svg.addEventListener('pointermove', function (e) { if (drag < 0)
            return; var q = pos(e); P[drag * 2] = (q.x - X0) / SC; P[drag * 2 + 1] = (Y0 - q.y) / SC; sync(false); });
        ['pointerup', 'pointercancel'].forEach(function (n) { svg.addEventListener(n, function () { if (drag >= 0) {
            drag = -1;
            sync(true);
        } }); });
        ['1x', '1y', '2x', '2y'].forEach(function (k, i) { $('ez-' + k).addEventListener('change', function () { var v = parseFloat(this.value); if (!isNaN(v)) {
            P[i] = v;
            sync(true);
        } }); });
        $('ez-play').onclick = go;
        $('ez-d').oninput = function () { $('ez-dv').textContent = parseFloat(this.value).toFixed(1); };
        $('ez-d').onchange = go;
        $('ez-cc').onclick = function () { copy(css(), this, 'Salin CSS'); };
        $('ez-cp').onclick = function () { copy(P.map(function (v) { return Math.round(v * 100); }).join(', '), this, 'Salin persen'); };
        sync(false);
        wire('t-ease', 'p-ease', function () { draw(); setTimeout(go, 150); });
    })();
    (function () {
        var L = $('gd-list');
        if (!L)
            return;
        var ST = [{ c: '#22d3ee', p: 0 }, { c: '#7c3aed', p: 100 }];
        function hex() { return '#' + [0, 0, 0].map(function () { return Math.floor(Math.random() * 256).toString(16).padStart(2, '0'); }).join(''); }
        function hsl(h, s, l) { s /= 100; l /= 100; var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12, c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
        function stops() { return ST.slice().sort(function (a, b) { return a.p - b.p; }); }
        function css() {
            var t = $('gd-t').value, a = $('gd-a').value, s = stops().map(function (x) { return x.c + ' ' + x.p + '%'; }).join(', ');
            return t === 'linear' ? 'linear-gradient(' + a + 'deg, ' + s + ')' : t === 'radial' ? 'radial-gradient(circle at center, ' + s + ')' : 'conic-gradient(from ' + a + 'deg at 50% 50%, ' + s + ')';
        }
        function list() {
            L.textContent = '';
            ST.forEach(function (x, i) {
                var r = document.createElement('div');
                r.className = 'gd-st';
                var c = document.createElement('input');
                c.type = 'color';
                c.value = x.c;
                c.setAttribute('aria-label', 'Warna ' + (i + 1));
                c.oninput = function () { x.c = c.value; upd(); };
                var rg = document.createElement('input');
                rg.type = 'range';
                rg.min = 0;
                rg.max = 100;
                rg.value = x.p;
                rg.setAttribute('aria-label', 'Posisi warna ' + (i + 1));
                var o = document.createElement('output');
                o.textContent = x.p + '%';
                rg.oninput = function () { x.p = +rg.value; o.textContent = x.p + '%'; upd(); };
                var d = document.createElement('button');
                d.type = 'button';
                d.textContent = '✕';
                d.setAttribute('aria-label', 'Hapus warna');
                d.disabled = ST.length <= 2;
                d.onclick = function () { ST.splice(i, 1); list(); upd(); };
                r.appendChild(c);
                r.appendChild(rg);
                r.appendChild(o);
                r.appendChild(d);
                L.appendChild(r);
            });
        }
        function upd() {
            var c = css();
            $('gd-prev').style.background = c;
            $('gd-css').textContent = 'background: ' + c + ';';
            var t = $('gd-t').value;
            $('gd-av').textContent = $('gd-a').value;
            $('gd-a').disabled = t === 'radial';
            $('gd-svg').disabled = t === 'conic';
            $('gd-n').textContent = t === 'conic' ? 'SVG tidak mendukung gradient conic. Pakai PNG atau CSS.' : '';
        }
        $('gd-t').onchange = upd;
        $('gd-a').oninput = upd;
        $('gd-add').onclick = function () { if (ST.length >= 6)
            return; ST.push({ c: hex(), p: 100 }); list(); upd(); };
        $('gd-rnd').onclick = function () { var h = Math.floor(Math.random() * 360), n = ST.length; ST = ST.map(function (x, i) { return { c: hsl((h + i * (40 + Math.random() * 50)) % 360, 75 + Math.random() * 15, 50 + Math.random() * 10), p: Math.round(i * 100 / (n - 1)) }; }); $('gd-a').value = Math.floor(Math.random() * 360); list(); upd(); };
        $('gd-cc').onclick = function () { copy('background: ' + css() + ';', this, 'Salin CSS'); };
        function svgDoc() {
            var t = $('gd-t').value, a = $('gd-a').value * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a), n = function (v) { return v.toFixed(4); }, st = stops().map(function (x) { return '<stop offset="' + x.p + '%" stop-color="' + x.c + '"/>'; }).join('');
            var d = t === 'linear' ? '<linearGradient id="g" x1="' + n(.5 - sn / 2) + '" y1="' + n(.5 + cs / 2) + '" x2="' + n(.5 + sn / 2) + '" y2="' + n(.5 - cs / 2) + '">' + st + '</linearGradient>' : '<radialGradient id="g" cx="0.5" cy="0.5" r="0.5">' + st + '</radialGradient>';
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080"><defs>' + d + '</defs><rect width="1080" height="1080" fill="url(#g)"/></svg>';
        }
        $('gd-svg').onclick = function () { save(new Blob([svgDoc()], { type: 'image/svg+xml' }), 'gradient-zelora.svg'); };
        $('gd-png').onclick = function () {
            var c = document.createElement('canvas');
            c.width = c.height = 1080;
            var g = c.getContext('2d'), t = $('gd-t').value, a = $('gd-a').value * Math.PI / 180, gr;
            if (t === 'linear') {
                var sn = Math.sin(a), cs = Math.cos(a);
                gr = g.createLinearGradient(540 - sn * 540, 540 + cs * 540, 540 + sn * 540, 540 - cs * 540);
            }
            else if (t === 'radial')
                gr = g.createRadialGradient(540, 540, 0, 540, 540, 540);
            else if (g.createConicGradient)
                gr = g.createConicGradient(a - Math.PI / 2, 540, 540);
            else {
                $('gd-n').textContent = 'Browser ini belum mendukung PNG conic. Pakai CSS.';
                return;
            }
            stops().forEach(function (x) { gr.addColorStop(Math.max(0, Math.min(1, x.p / 100)), x.c); });
            g.fillStyle = gr;
            g.fillRect(0, 0, 1080, 1080);
            c.toBlob(function (b) { if (b)
                save(b, 'gradient-zelora.png'); });
        };
        list();
        upd();
        wire('t-grad', 'p-grad');
    })();
})();
