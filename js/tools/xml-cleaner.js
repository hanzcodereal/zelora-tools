"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, nama = 'hasil';
    function info(t) { $('xc-info').textContent = t; }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function escA(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function bersih(src, o) {
        var d = new DOMParser().parseFromString(src, 'application/xml'), er = d.getElementsByTagName('parsererror')[0];
        if (er) {
            var m = (er.textContent || 'XML tidak valid').replace(/Below is a rendering[\s\S]*$/, '').replace(/^This page contains the following errors:\s*/, '').trim().split('\n').filter(function (l) { return l.trim(); }).slice(0, 2).join(' · ');
            throw new Error(m);
        }
        var pretty = o.mode === 'pretty', unit = o.ind === 'tab' ? '\t' : new Array(+o.ind + 1).join(' '), nl = pretty ? '\n' : '';
        function pad(n) { return pretty ? new Array(n + 1).join(unit) : ''; }
        function attrs(el) {
            var a = [].slice.call(el.attributes);
            if (o.empty)
                a = a.filter(function (x) { return x.value !== ''; });
            if (o.sort)
                a.sort(function (x, y) { return x.name < y.name ? -1 : x.name > y.name ? 1 : 0; });
            return a.map(function (x) { return ' ' + x.name + '="' + escA(x.value) + '"'; }).join('');
        }
        function node(n, dp) {
            var t = n.nodeType;
            if (t === 3) {
                var v = pretty ? n.nodeValue.trim() : n.nodeValue.replace(/^\s+|\s+$/g, '');
                return v ? pad(dp) + esc(v) + nl : '';
            }
            if (t === 4)
                return pad(dp) + '<![CDATA[' + n.nodeValue + ']]>' + nl;
            if (t === 8)
                return o.com ? '' : pad(dp) + '<!--' + n.nodeValue + '-->' + nl;
            if (t === 7)
                return pad(dp) + '<?' + n.target + (n.data ? ' ' + n.data : '') + '?>' + nl;
            if (t === 10)
                return new XMLSerializer().serializeToString(n) + nl;
            if (t !== 1)
                return '';
            var tag = n.nodeName, a = attrs(n);
            if (n.getAttribute('xml:space') === 'preserve') {
                var raw = new XMLSerializer().serializeToString(n);
                return pad(dp) + raw + nl;
            }
            var kids = [].slice.call(n.childNodes).filter(function (c) { return !(c.nodeType === 3 && !c.nodeValue.trim()) && !(c.nodeType === 8 && o.com); });
            if (!kids.length)
                return pad(dp) + '<' + tag + a + '/>' + nl;
            if (kids.every(function (c) { return c.nodeType === 3 || c.nodeType === 4; })) {
                var inner = kids.map(function (c) { return c.nodeType === 4 ? '<![CDATA[' + c.nodeValue + ']]>' : esc(c.nodeValue.trim()); }).join('');
                return pad(dp) + '<' + tag + a + '>' + inner + '</' + tag + '>' + nl;
            }
            return pad(dp) + '<' + tag + a + '>' + nl + kids.map(function (c) { return node(c, dp + 1); }).join('') + pad(dp) + '</' + tag + '>' + nl;
        }
        var out = '';
        var dm = /^\s*(<\?xml[^?]*\?>)/.exec(src);
        if (dm && !o.decl)
            out += dm[1] + nl;
        [].forEach.call(d.childNodes, function (c) { out += node(c, 0); });
        return out.replace(/\s+$/, '');
    }
    function jalan() {
        var s = $('xc-in').value;
        if (!s.trim()) {
            info('Tempel kode XML atau pilih file dulu.');
            return;
        }
        try {
            var r = bersih(s, { mode: $('xc-mode').value, ind: $('xc-ind').value, com: $('xc-com').checked, decl: $('xc-decl').checked, empty: $('xc-empty').checked, sort: $('xc-sort').checked });
            $('xc-out').value = r;
            $('xc-copy').disabled = $('xc-dl').disabled = false;
            var a = new Blob([s]).size, b = new Blob([r]).size;
            info('Selesai. ' + a + ' → ' + b + ' byte (' + (a ? Math.round((1 - b / a) * 100) : 0) + '% ' + (b <= a ? 'lebih kecil' : 'lebih besar') + ')');
        }
        catch (e) {
            $('xc-out').value = '';
            $('xc-copy').disabled = $('xc-dl').disabled = true;
            info('XML tidak valid: ' + e.message);
        }
    }
    $('xc-go').onclick = jalan;
    ['xc-mode', 'xc-ind', 'xc-com', 'xc-decl', 'xc-empty', 'xc-sort'].forEach(function (i) { $(i).addEventListener('change', function () { if ($('xc-out').value)
        jalan(); }); });
    $('xc-file').onchange = function () {
        var f = this.files[0];
        if (!f)
            return;
        nama = f.name.replace(/\.[^.]+$/, '') || 'hasil';
        f.text().then(function (t) { $('xc-in').value = t; jalan(); }, function () { info('File tidak bisa dibaca.'); });
    };
    $('xc-copy').onclick = function () {
        var t = $('xc-out').value;
        function fb() { var a = $('xc-out'); a.select(); var ok = false; try {
            ok = document.execCommand('copy');
        }
        catch (e) { } info(ok ? 'Tersalin.' : 'Gagal menyalin, salin manual.'); }
        if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(t).then(function () { info('Tersalin.'); }, fb);
        else
            fb();
    };
    $('xc-dl').onclick = function () {
        var a = document.createElement('a'), u = URL.createObjectURL(new Blob([$('xc-out').value], { type: 'application/xml' }));
        a.href = u;
        a.download = nama + '-rapi.xml';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    };
})();
