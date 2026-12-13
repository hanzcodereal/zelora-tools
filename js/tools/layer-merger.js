"use strict";
(function () {
    var NS = 'http://www.w3.org/2000/svg', SHAPE = 'path,rect,circle,ellipse,line,polyline,polygon';
    function parse(t) {
        if (!/\sxmlns\s*=/.test(t))
            t = t.replace(/<svg(?=[\s>])/, '<svg xmlns="' + NS + '"');
        var d = new DOMParser().parseFromString(t, 'image/svg+xml');
        if (d.getElementsByTagName('parsererror').length || d.documentElement.localName !== 'svg')
            throw new Error('SVG tidak valid');
        return d.documentElement;
    }
    function box(r) {
        var v = (r.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        if (v.length === 4 && v[2] > 0 && v[3] > 0)
            return v;
        return [0, 0, parseFloat(r.getAttribute('width')) || 300, parseFloat(r.getAttribute('height')) || 150];
    }
    function str(r) { return new XMLSerializer().serializeToString(r); }
    function blob(t) { return new Blob([t], { type: 'image/svg+xml' }); }
    function unduh(t, n) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob(t)); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    function show(img, t) { if (img.src)
        URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob(t)); }
    function isolate(r, p) {
        var all = [r].concat([].slice.call(r.querySelectorAll('*'))), ids = {};
        all.forEach(function (e) { if (e.id) {
            ids[e.id] = p + e.id;
            e.id = p + e.id;
        } });
        function ref(v) { return v.replace(/url\(\s*(["']?)#([^)"']+)\1\s*\)/g, function (m, q, i) { return ids[i] ? 'url(#' + ids[i] + ')' : m; }); }
        all.forEach(function (e) {
            [].slice.call(e.attributes).forEach(function (a) {
                if (a.localName === 'href' && a.value[0] === '#' && ids[a.value.slice(1)])
                    a.value = '#' + ids[a.value.slice(1)];
                else if (a.value.indexOf('url(') >= 0)
                    a.value = ref(a.value);
            });
            if (e.hasAttribute('class'))
                e.setAttribute('class', e.getAttribute('class').trim().split(/\s+/).map(function (c) { return p + c; }).join(' '));
            if (e.localName === 'style')
                e.textContent = ref(e.textContent).replace(/[^{}]+(?=\{)/g, function (sel) {
                    return sel.replace(/\.(?=[A-Za-z_-])/g, '.' + p).replace(/#([\w-]+)/g, function (m, i) { return ids[i] ? '#' + ids[i] : m; });
                });
        });
    }
    var layers = [], hasil = '';
    function basi() { hasil = ''; $('mg-dl').disabled = $('mg-xml').disabled = true; $('mg-pv').hidden = true; $('mg-info').textContent = ''; }
    function daftar() {
        basi();
        var L = $('mg-list');
        L.textContent = '';
        layers.forEach(function (l, i) {
            var row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-top:8px';
            var n = document.createElement('span');
            n.textContent = (i + 1) + '. ' + l.nama;
            n.style.cssText = 'flex:1;min-width:0;word-break:break-all';
            row.append(n);
            [['↑', 'Naikkan', -1], ['↓', 'Turunkan', 1], ['✕', 'Hapus', 0]].forEach(function (a) {
                var b = document.createElement('button');
                b.textContent = a[0];
                b.setAttribute('aria-label', a[1] + ' ' + l.nama);
                b.style.cssText = 'width:44px;margin:0;padding:8px';
                b.onclick = function () { var j = i + a[2]; if (!a[2])
                    layers.splice(i, 1);
                else if (layers[j]) {
                    layers[i] = layers[j];
                    layers[j] = l;
                } daftar(); };
                row.append(b);
            });
            L.append(row);
        });
        $('mg-go').disabled = layers.length < 2;
    }
    $('mg-file').onchange = async function () {
        var gagal = [];
        for (var f of [].slice.call(this.files)) {
            try {
                var t = await f.text();
                parse(t);
                layers.push({ nama: f.name, teks: t });
            }
            catch (e) {
                gagal.push(f.name);
            }
        }
        this.value = '';
        daftar();
        if (gagal.length)
            $('mg-info').textContent = 'Bukan SVG valid: ' + gagal.join(', ');
    };
    $('mg-go').onclick = function () {
        var R = layers.map(function (l) { return parse(l.teks); }), B = R.map(box);
        var W = Math.max.apply(null, B.map(function (b) { return b[2]; })), H = Math.max.apply(null, B.map(function (b) { return b[3]; }));
        var out = parse('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"></svg>'), doc = out.ownerDocument;
        R.forEach(function (r, i) {
            isolate(r, 'l' + (i + 1) + '-');
            var b = B[i], k = Math.min(W / b[2], H / b[3]), g = doc.createElementNS(NS, 'g');
            g.setAttribute('transform', 'translate(' + ((W - b[2] * k) / 2 - b[0] * k) + ' ' + ((H - b[3] * k) / 2 - b[1] * k) + ') scale(' + k + ')');
            var in_ = doc.createElementNS(NS, 'g');
            [].forEach.call(r.attributes, function (a) { if (!/^(xmlns|viewBox|width|height|x|y|version|preserveAspectRatio)$/.test(a.name) && a.prefix !== 'xmlns')
                in_.setAttributeNS(a.namespaceURI, a.name, a.value); });
            [].forEach.call(r.childNodes, function (c) { in_.appendChild(doc.importNode(c, true)); });
            g.appendChild(in_);
            out.appendChild(g);
        });
        hasil = str(out);
        show($('mg-pv').firstChild, hasil);
        $('mg-pv').hidden = false;
        $('mg-dl').disabled = $('mg-xml').disabled = false;
        $('mg-info').textContent = layers.length + ' layer digabung, kanvas ' + W + ' × ' + H;
    };
    $('mg-dl').onclick = function () { unduh(hasil, 'gabungan.svg'); };
    $('mg-xml').onclick = function () { $('code').value = hasil; $('file').value = ''; $('t-conv').click(); };
    var anim = '';
    function animate(src, fx, d, loop) {
        var r = parse(src), b = box(r), doc = r.ownerDocument, it = loop ? 'infinite' : '1';
        if (!r.hasAttribute('viewBox'))
            r.setAttribute('viewBox', b.join(' '));
        if (!fx)
            return str(r);
        var css = doc.createElementNS(NS, 'style'), run = 'animation:hzfx ' + d + 's ease-in-out ' + it + ' both';
        if (fx === 'draw') {
            css.textContent = '@keyframes hzfx{0%{stroke-dashoffset:1;fill-opacity:0}60%{stroke-dashoffset:0;fill-opacity:0}}';
            [].forEach.call(r.querySelectorAll(SHAPE), function (e) {
                if (e.closest('defs,clipPath,mask,pattern,marker,symbol'))
                    return;
                var f = e.closest('[fill]'), c = e.style.fill || (f && f.getAttribute('fill')) || '#000';
                if (!e.closest('[stroke]') && !e.style.stroke) {
                    e.setAttribute('stroke', c === 'none' ? '#000' : c);
                    e.setAttribute('stroke-width', Math.max(b[2], b[3]) / 200);
                }
                e.setAttribute('pathLength', '1');
                e.setAttribute('style', (e.getAttribute('style') || '') + ';stroke-dasharray:1;' + run);
            });
        }
        else {
            var K = { fade: '0%{opacity:0}', zoom: '0%{transform:scale(0);opacity:0}', spin: 'to{transform:rotate(360deg)}', bounce: '50%{transform:translateY(-' + b[3] * .12 + 'px)}' };
            css.textContent = '@keyframes hzfx{' + K[fx] + '}.hz-fx{transform-box:view-box;transform-origin:' + (b[0] + b[2] / 2) + 'px ' + (b[1] + b[3] / 2) + 'px;' + run + (fx === 'spin' ? ';animation-timing-function:linear' : '') + '}';
            var g = doc.createElementNS(NS, 'g');
            g.setAttribute('class', 'hz-fx');
            while (r.firstChild)
                g.appendChild(r.firstChild);
            r.appendChild(g);
        }
        r.insertBefore(css, r.firstChild);
        return str(r);
    }
    function putar() {
        var src = $('an-code').value.trim();
        if (!src) {
            $('an-info').textContent = 'Pilih file SVG atau tempel kodenya dulu.';
            return;
        }
        try {
            anim = animate(src, $('an-fx').value, $('an-d').value, $('an-loop').checked);
        }
        catch (e) {
            $('an-info').textContent = e.message + '. Periksa lagi kodenya.';
            return;
        }
        $('an-info').textContent = '';
        show($('an-pv'), anim);
        $('an-pv').hidden = false;
        $('an-dl').disabled = false;
    }
    function kosong() { anim = ''; $('an-pv').hidden = true; $('an-dl').disabled = true; $('an-info').textContent = ''; }
    $('an-go').onclick = putar;
    $('an-code').oninput = kosong;
    $('an-file').onchange = async function () { var f = this.files[0]; if (!f)
        return; kosong(); $('an-code').value = await f.text(); putar(); };
    ['an-fx', 'an-loop', 'an-d'].forEach(function (i) { $(i).addEventListener('change', function () { if (anim)
        putar(); }); });
    $('an-d').oninput = function () { $('an-o').textContent = this.value; };
    $('an-dark').onchange = function () { $('an-pv').style.background = this.checked ? '#111' : '#fff'; };
    $('an-dl').onclick = function () { unduh(anim, 'animasi.svg'); };
})();
