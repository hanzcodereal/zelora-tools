"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    $('t-kf').addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (s) { s.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        $('p-kf').hidden = false;
        $('t-kf').setAttribute('aria-selected', 'true');
        main();
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-kf')
            return;
        $('p-kf').hidden = true;
        $('t-kf').setAttribute('aria-selected', 'false');
    }, true);
    var st = document.createElement('style');
    st.textContent = '.kf-stage{position:relative;margin-top:14px;height:240px;border:1px solid var(--line);border-radius:14px;overflow:hidden;display:grid;place-items:center;cursor:pointer;background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/24px 24px,#0f0609}'
        + '.kf-box{position:relative;width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,var(--accent),var(--accent2));box-shadow:0 0 28px var(--glow)}'
        + '.kf-box::after{content:"";position:absolute;left:50%;top:9px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#fff;opacity:.9}'
        + '.kf-tw{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.02)}'
        + '.kf-tb{width:100%;border-collapse:collapse;font:12px/1.3 ui-monospace,Consolas,monospace;white-space:nowrap}'
        + '.kf-tb th,.kf-tb td{padding:7px 9px;text-align:right;border-bottom:1px solid var(--line)}'
        + '.kf-tb th{color:var(--soft);font-weight:700;font-size:11px}'
        + '.kf-tb tr:last-child td{border-bottom:0}'
        + '.kf-tb td:first-child,.kf-tb th:first-child,.kf-tb td:last-child,.kf-tb th:last-child{text-align:left}';
    document.head.append(st);
    var pst = document.createElement('style');
    pst.id = 'kf-prev';
    document.head.append(pst);
    var EZ = { linear: 'linear', in: 'cubic-bezier(.42, 0, 1, 1)', out: 'cubic-bezier(0, 0, .58, 1)', inout: 'cubic-bezier(.42, 0, .58, 1)', back: 'cubic-bezier(.34, 1.56, .64, 1)' };
    var EL = { linear: 'Linear', in: 'Ease in', out: 'Ease out', inout: 'Ease in-out', back: 'Overshoot' };
    function dist(k, dir) { var d = 120 * k; return { kiri: [-d, 0], kanan: [d, 0], atas: [0, -d], bawah: [0, d] }[dir]; }
    var PRE = {
        fadein: { d: .6, e: 'out', f: function () { return [[0, { o: 0 }], [100, { o: 1 }]]; } },
        fadeout: { d: .6, e: 'in', f: function () { return [[0, { o: 1 }], [100, { o: 0 }]]; } },
        slidein: { d: .7, e: 'out', dir: 1, f: function (k, dir) { var v = dist(k, dir); return [[0, { x: v[0], y: v[1], o: 0 }], [100, { o: 1 }]]; } },
        slideout: { d: .7, e: 'in', dir: 1, f: function (k, dir) { var v = dist(k, dir); return [[0, { o: 1 }], [100, { x: v[0], y: v[1], o: 0 }]]; } },
        zoomin: { d: .6, e: 'out', f: function (k) { return [[0, { s: Math.max(0, 1 - k), o: 0 }], [100, { s: 1, o: 1 }]]; } },
        zoomout: { d: .6, e: 'in', f: function (k) { return [[0, { s: 1, o: 1 }], [100, { s: Math.max(0, 1 - k), o: 0 }]]; } },
        pop: { d: .7, e: 'out', f: function (k) { return [[0, { s: 0, o: 0 }], [60, { s: 1 + .2 * k, o: 1 }], [100, { s: 1, o: 1 }]]; } },
        bounce: { d: .9, e: 'out', f: function (k) { var d = 120 * k; return [[0, { y: 0 }, 'out'], [30, { y: -d }, 'in'], [55, { y: 0 }, 'out'], [72, { y: -d * .35 }, 'in'], [86, { y: 0 }, 'out'], [94, { y: -d * .1 }, 'in'], [100, { y: 0 }]]; } },
        shake: { d: .5, e: 'inout', f: function (k) { var a = 30 * k; return [[0, { x: 0 }], [15, { x: -a }], [30, { x: a }], [45, { x: -a * .8 }], [60, { x: a * .8 }], [75, { x: -a * .4 }], [100, { x: 0 }]]; } },
        swing: { d: 1, e: 'inout', f: function (k) { return [[0, { r: 0 }], [20, { r: 15 * k }], [40, { r: -10 * k }], [60, { r: 6 * k }], [80, { r: -3 * k }], [100, { r: 0 }]]; } },
        float: { d: 2, e: 'inout', f: function (k) { return [[0, { y: 0 }], [50, { y: -30 * k }], [100, { y: 0 }]]; } },
        spin: { d: 1, e: 'linear', f: function (k) { return [[0, { r: 0 }], [100, { r: Math.round(360 * k / 15) * 15 }]]; } },
        pulse: { d: .8, e: 'inout', f: function (k) { return [[0, { s: 1 }], [50, { s: 1 + .2 * k }], [100, { s: 1 }]]; } },
        heart: { d: 1, e: 'out', f: function (k) { var b = 1 + .3 * k; return [[0, { s: 1 }], [14, { s: b }], [28, { s: 1 }], [42, { s: b }], [70, { s: 1 }], [100, { s: 1 }]]; } }
    };
    var DEF = { x: 0, y: 0, s: 1, r: 0, o: 1 }, B = null;
    function nm(n, d) { return Number(n.toFixed(d)); }
    function ambil() { return { p: $('kf-p').value, dur: +$('kf-d').value, fps: +$('kf-fps').value, k: +$('kf-k').value / 100, ez: $('kf-ez').value, loop: $('kf-loop').value, alt: $('kf-alt').checked, dir: $('kf-dir').value }; }
    function bangun(o) {
        var P = PRE[o.p], kfs = P.f(o.k, o.dir).map(function (r) {
            var v = Object.assign({}, DEF, r[1]);
            v.x = nm(v.x, 0);
            v.y = nm(v.y, 0);
            v.s = nm(v.s, 2);
            v.r = nm(v.r, 0);
            v.o = nm(v.o, 2);
            return { pct: r[0], v: v, ez: o.ez === 'auto' ? (r[2] || P.e) : o.ez };
        });
        var u = {};
        ['x', 'y', 's', 'r', 'o'].forEach(function (p) { u[p] = kfs.some(function (k) { return k.v[p] !== DEF[p]; }); });
        return { o: o, kfs: kfs, u: u };
    }
    function css(name, b) {
        var o = b.o, u = b.u, L = ['@keyframes ' + name + ' {'];
        b.kfs.forEach(function (k, i) {
            var tr = [];
            if (u.x || u.y)
                tr.push('translate(' + k.v.x + 'px, ' + k.v.y + 'px)');
            if (u.s)
                tr.push('scale(' + k.v.s + ')');
            if (u.r)
                tr.push('rotate(' + k.v.r + 'deg)');
            var d = [];
            if (tr.length)
                d.push('transform: ' + tr.join(' '));
            if (u.o)
                d.push('opacity: ' + k.v.o);
            if (o.ez === 'auto' && i < b.kfs.length - 1)
                d.push('animation-timing-function: ' + EZ[k.ez]);
            L.push('  ' + k.pct + '% { ' + d.join('; ') + '; }');
        });
        L.push('}', '');
        return L.join('\n');
    }
    function anim(name, o) {
        return name + ' ' + o.dur + 's ' + (o.ez !== 'auto' ? EZ[o.ez] + ' ' : '') + o.loop + (o.alt ? ' alternate' : '') + ' both';
    }
    function tabel(b) {
        var o = b.o, u = b.u, cols = [['#', null], ['Waktu (dtk)', null], ['Frame', null]];
        if (u.x)
            cols.push(['X (px)', 'x']);
        if (u.y)
            cols.push(['Y (px)', 'y']);
        if (u.s)
            cols.push(['Skala (%)', 's']);
        if (u.r)
            cols.push(['Rotasi (°)', 'r']);
        if (u.o)
            cols.push(['Opasitas (%)', 'o']);
        cols.push(['Easing', null]);
        var rows = b.kfs.map(function (k, i) {
            var r = [String(i + 1), String(nm(k.pct / 100 * o.dur, 3)), String(Math.round(k.pct / 100 * o.dur * o.fps))];
            cols.forEach(function (c) { if (c[1]) {
                var v = k.v[c[1]];
                r.push(String((c[1] === 's' || c[1] === 'o') ? nm(v * 100, 0) : v));
            } });
            r.push(i === b.kfs.length - 1 ? '—' : EL[k.ez]);
            return r;
        });
        return { cols: cols.map(function (c) { return c[0]; }), rows: rows };
    }
    function gambarTabel(t) {
        var w = $('kf-tw');
        w.textContent = '';
        var tb = document.createElement('table');
        tb.className = 'kf-tb';
        var h = tb.createTHead().insertRow();
        t.cols.forEach(function (c) { var th = document.createElement('th'); th.textContent = c; h.append(th); });
        var bd = tb.createTBody();
        t.rows.forEach(function (r) { var tr = bd.insertRow(); r.forEach(function (v) { tr.insertCell().textContent = v; }); });
        w.append(tb);
    }
    function putar() {
        var box = $('kf-box');
        if (!B)
            return;
        box.style.animation = 'none';
        void box.offsetWidth;
        box.style.animation = anim('kfprev', B.o);
    }
    var tm = 0;
    function hasil(setDur) {
        var o = ambil();
        $('kf-dirw').hidden = !PRE[o.p].dir;
        B = bangun(o);
        $('kf-css').value = css('gerakan', B) + '\n.objek {\n  animation: ' + anim('gerakan', o) + ';\n}\n';
        pst.textContent = css('kfprev', B);
        gambarTabel(tabel(B));
        $('kf-info').textContent = 'Nilai X, Y relatif dari posisi awal objek (Y negatif = naik). Di Alight Motion, geser playhead ke frame yang tertera lalu isi nilainya di Move & Transform.';
        putar();
    }
    function main() { hasil(); }
    [['kf-d', 'kf-dv'], ['kf-k', 'kf-kv']].forEach(function (p) {
        $(p[0]).addEventListener('input', function () { $(p[1]).textContent = this.value; clearTimeout(tm); tm = setTimeout(hasil, 120); });
    });
    ['kf-fps', 'kf-ez', 'kf-loop', 'kf-alt', 'kf-dir'].forEach(function (i) { $(i).addEventListener('change', hasil); });
    $('kf-p').addEventListener('change', function () {
        var d = PRE[this.value].d;
        $('kf-d').value = d;
        $('kf-dv').textContent = d;
        hasil();
    });
    $('kf-replay').onclick = putar;
    $('kf-stage').addEventListener('click', putar);
    $('kf-stage').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        putar();
    } });
    function salin(t, ok) {
        function fb() { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.append(a); a.select(); var r = false; try {
            r = document.execCommand('copy');
        }
        catch (e) { } a.remove(); ok(r); }
        if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(t).then(function () { ok(true); }, fb);
        else
            fb();
    }
    function lapor(r, n) { $('kf-info').textContent = r ? n + ' tersalin.' : 'Gagal menyalin, salin manual.'; }
    $('kf-cc').onclick = function () { salin($('kf-css').value, function (r) { lapor(r, 'Kode CSS'); }); };
    $('kf-ct').onclick = function () {
        if (!B)
            return;
        var t = tabel(B);
        salin([t.cols.join('\t')].concat(t.rows.map(function (r) { return r.join('\t'); })).join('\n'), function (r) { lapor(r, 'Tabel keyframe'); });
    };
    hasil();
})();
