"use strict";
(function () {
    var NUM = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
    var EDITOR = /inkscape|sodipodi|ns\.adobe\.com|bohemiancoding|serif\.com|purl\.org\/dc|creativecommons|rdf-syntax|vectornator/i;
    function fmt(v, p) { var t = String(+v.toFixed(p)); return t.replace(/^(-?)0\./, '$1.'); }
    function join(a) { return a.reduce(function (o, t) { return o + (o && t[0] !== '-' ? ' ' : '') + t; }, ''); }
    function optPath(d, p) {
        var i = 0, cmd = '', prev = '', out = '', x = 0, y = 0, rx = 0, ry = 0, sx = 0, sy = 0, srx = 0, sry = 0;
        var N = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
        function skip() { while (i < d.length && /[\s,]/.test(d[i]))
            i++; }
        function num(flag) {
            skip();
            if (flag) {
                if (d[i] !== '0' && d[i] !== '1')
                    throw 0;
                return +d[i++];
            }
            var re = new RegExp(NUM.source, 'y');
            re.lastIndex = i;
            var m = re.exec(d);
            if (!m)
                throw 0;
            i = re.lastIndex;
            return +m[0];
        }
        while (skip(), i < d.length) {
            if (/[a-z]/i.test(d[i]))
                cmd = d[i++];
            else if (!cmd || cmd === 'z' || cmd === 'Z')
                throw 0;
            var U = cmd.toUpperCase(), rel = cmd !== U;
            if (!(U in N))
                throw 0;
            if (U === 'Z') {
                out += cmd;
                prev = cmd;
                x = sx;
                y = sy;
                rx = srx;
                ry = sry;
                continue;
            }
            var a = [], k;
            for (k = 0; k < N[U]; k++)
                a.push(num(U === 'A' && (k === 3 || k === 4)));
            var ex = x, ey = y, nrx = rx, nry = ry;
            var r = a.map(function (v, j) {
                var axis = U === 'H' ? 0 : U === 'V' ? 1 : U === 'A' ? (j === 5 ? 0 : j === 6 ? 1 : -1) : j % 2;
                if (axis < 0)
                    return fmt(v, j < 2 ? p : j === 2 ? 3 : 0);
                var abs = rel ? v + (axis ? y : x) : v, q = +abs.toFixed(p), t = rel ? +(q - (axis ? ry : rx)).toFixed(p) : q;
                if (axis) {
                    ey = abs;
                    nry = rel ? ry + t : t;
                }
                else {
                    ex = abs;
                    nrx = rel ? rx + t : t;
                }
                return fmt(t, p);
            });
            x = ex;
            y = ey;
            rx = nrx;
            ry = nry;
            var body = join(r);
            out += (cmd === prev && U !== 'M') ? (body[0] === '-' ? '' : ' ') + body : cmd + body;
            prev = cmd;
            if (U === 'M') {
                sx = x;
                sy = y;
                srx = rx;
                sry = ry;
                cmd = rel ? 'l' : 'L';
                prev = cmd;
            }
        }
        return out;
    }
    function optimize(src, p) {
        var doc = new DOMParser().parseFromString(src, 'image/svg+xml'), root = doc.documentElement;
        if (doc.getElementsByTagName('parsererror').length || root.localName !== 'svg')
            throw new Error('Kode SVG tidak valid');
        var vb = (root.getAttribute('viewBox') || '').match(NUM), size = vb ? Math.max(+vb[2], +vb[3]) : parseFloat(root.getAttribute('width')) || 300;
        if (size < 10)
            p += 3;
        else if (size < 100)
            p += 1;
        var zoom = 1;
        [].forEach.call(doc.querySelectorAll('[transform]'), function (e) {
            var re = /(scale|matrix)\(([^)]*)\)/g, m;
            while ((m = re.exec(e.getAttribute('transform')))) {
                var n = (m[2].match(NUM) || []).map(Number);
                if (m[1] === 'matrix')
                    n = n.slice(0, 4);
                zoom = Math.max(zoom, Math.max.apply(null, n.map(Math.abs).concat(1)));
            }
        });
        p = Math.min(8, p + Math.ceil(Math.log10(zoom)));
        (function walk(node, keep) {
            [].slice.call(node.childNodes).forEach(function (c) {
                if (c.nodeType === 8 || c.nodeType === 7 || c.nodeType === 10) {
                    node.removeChild(c);
                    return;
                }
                if (c.nodeType === 3) {
                    if (!keep && !c.nodeValue.trim())
                        node.removeChild(c);
                    return;
                }
                if (c.nodeType !== 1)
                    return;
                if (c.localName === 'metadata' || EDITOR.test(c.namespaceURI || '')) {
                    node.removeChild(c);
                    return;
                }
                walk(c, keep || /^(text|style|script|foreignObject)$/.test(c.localName) || c.getAttribute('xml:space') === 'preserve');
                if (c.localName === 'defs' && !c.firstChild && !c.attributes.length)
                    node.removeChild(c);
            });
        })(doc, false);
        var all = [root].concat([].slice.call(root.getElementsByTagName('*')));
        all.forEach(function (e) {
            [].slice.call(e.attributes).forEach(function (a) { if (a.prefix !== 'xmlns' && EDITOR.test(a.namespaceURI || ''))
                e.removeAttributeNode(a); });
            if (!/^(path|rect|circle|ellipse|line|polyline|polygon)$/.test(e.localName))
                return;
            if (e.closest('[clipPathUnits=objectBoundingBox],[maskContentUnits=objectBoundingBox],[patternContentUnits=objectBoundingBox]'))
                return;
            if (e.hasAttribute('d'))
                try {
                    e.setAttribute('d', optPath(e.getAttribute('d'), p));
                }
                catch (x) { }
            if (e.hasAttribute('points'))
                e.setAttribute('points', join((e.getAttribute('points').match(NUM) || []).map(function (v) { return fmt(+v, p); })));
            ['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2'].forEach(function (n) {
                var v = e.getAttribute(n);
                if (v !== null)
                    e.setAttribute(n, v.replace(NUM, function (m) { return fmt(+m, p); }));
            });
        });
        all.forEach(function (e) {
            [].slice.call(e.attributes).forEach(function (a) {
                if (a.prefix === 'xmlns' && EDITOR.test(a.value))
                    e.removeAttributeNode(a);
            });
        });
        var out = new XMLSerializer().serializeToString(root);
        return new Blob([out]).size < new Blob([src]).size ? out : src;
    }
    var result = '', name = 'hasil', urls = [];
    function reset() { result = ''; ['dl', 'copy', 'xml'].forEach(function (n) { $('opt-' + n).disabled = true; }); $('opt-pv').hidden = true; $('opt-info').textContent = ''; $('opt-copy').textContent = 'Salin kode SVG'; }
    function kb(n) { return n < 1024 ? n + ' B' : (n / 1024).toFixed(1) + ' KB'; }
    $('opt-file').onchange = async function () { var f = this.files[0]; if (!f)
        return; reset(); name = f.name.replace(/\.svg$/i, ''); $('opt-code').value = await f.text(); };
    $('opt-code').oninput = function () { name = 'hasil'; reset(); };
    $('opt-p').onchange = reset;
    $('opt-go').onclick = function () {
        reset();
        var src = $('opt-code').value.trim();
        if (!/\sxmlns\s*=/.test(src))
            src = src.replace(/<svg(?=[\s>])/, '<svg xmlns="http://www.w3.org/2000/svg"');
        if (!src) {
            $('opt-info').textContent = 'Pilih file SVG atau tempel kodenya dulu.';
            return;
        }
        try {
            result = optimize(src, +$('opt-p').value);
        }
        catch (e) {
            $('opt-info').textContent = e.message + '. Periksa lagi file atau kodenya.';
            return;
        }
        var a = new Blob([src], { type: 'image/svg+xml' }), b = new Blob([result], { type: 'image/svg+xml' });
        $('opt-info').textContent = b.size < a.size ? kb(a.size) + ' jadi ' + kb(b.size) + ' (hemat ' + ((1 - b.size / a.size) * 100).toFixed(1) + '%)' : 'SVG ini sudah ringkas, tidak ada yang diubah.';
        urls.forEach(URL.revokeObjectURL);
        urls = [URL.createObjectURL(a), URL.createObjectURL(b)];
        $('opt-a').src = urls[0];
        $('opt-b').src = urls[1];
        $('opt-pv').hidden = false;
        ['dl', 'copy', 'xml'].forEach(function (n) { $('opt-' + n).disabled = false; });
    };
    $('opt-dl').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([result], { type: 'image/svg+xml' })); a.download = name + '-optimal.svg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); };
    $('opt-copy').onclick = function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText(result) : Promise.reject()).then(function () { b.textContent = 'Tersalin'; }, function () { $('opt-code').value = result; $('opt-code').select(); $('opt-info').textContent = 'Salin manual dari kotak kode.'; }); };
    $('opt-xml').onclick = function () { $('code').value = result; $('file').value = ''; $('t-conv').click(); };
})();
