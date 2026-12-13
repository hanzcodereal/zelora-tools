"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-txt'), TAB = $('t-txt');
    if (!SEC || !TAB)
        return;
    var IN = $('tx-in'), mode = 'hit';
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
    function stats() {
        var t = IN.value, w = (t.match(/[^\s]+/g) || []), ch = t.length, ns = t.replace(/\s/g, '').length, se = (t.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter(function (x) { return x.trim(); }).length, pa = t.split(/\n\s*\n/).filter(function (x) { return x.trim(); }).length, li = t ? t.split('\n').length : 0, rt = Math.ceil(w.length / 200), sp = Math.ceil(w.length / 130);
        var G = [[w.length, 'Kata'], [ch, 'Karakter'], [ns, 'Tanpa spasi'], [se, 'Kalimat'], [pa, 'Paragraf'], [li, 'Baris'], [w.length ? rt + ' mnt' : '0', 'Waktu baca'], [w.length ? sp + ' mnt' : '0', 'Waktu bicara']];
        var g = $('tx-g');
        g.textContent = '';
        G.forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'), sp2 = document.createElement('span'); b.textContent = x[0]; sp2.textContent = x[1]; d.appendChild(b); d.appendChild(sp2); g.appendChild(d); });
        var f = {};
        w.forEach(function (x) { x = x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); if (x.length > 3)
            f[x] = (f[x] || 0) + 1; });
        var top = Object.keys(f).sort(function (a, b) { return f[b] - f[a]; }).filter(function (k) { return f[k] > 1; }).slice(0, 6);
        $('tx-kw').textContent = top.length ? 'Kata paling sering: ' + top.map(function (k) { return k + ' (' + f[k] + ')'; }).join(', ') : '';
    }
    function title(t) { return t.toLowerCase().replace(/(^|[\s\-_(])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
    function sent(t) { return t.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
    function words(t) { return t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean); }
    var CS = [['HURUF BESAR', function (t) { return t.toUpperCase(); }], ['huruf kecil', function (t) { return t.toLowerCase(); }], ['Title Case', title], ['Kalimat', sent],
        ['camelCase', function (t) { return words(t).map(function (w, i) { return i ? w[0].toUpperCase() + w.slice(1) : w; }).join(''); }], ['snake_case', function (t) { return words(t).join('_'); }], ['kebab-case', function (t) { return words(t).join('-'); }],
        ['aLtErNaTe', function (t) { var n = 0; return t.replace(/\p{L}/gu, function (c) { return n++ % 2 ? c.toUpperCase() : c.toLowerCase(); }); }], ['Balik teks', function (t) { return Array.from(t).reverse().join(''); }], ['Slug URL', function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }]];
    var TD = [['Hapus spasi ganda', function (t) { return t.replace(/[ \t]+/g, ' ').replace(/^ +| +$/gm, ''); }], ['Hapus baris kosong', function (t) { return t.split('\n').filter(function (l) { return l.trim(); }).join('\n'); }],
        ['Hapus baris duplikat', function (t) { var s = {}; return t.split('\n').filter(function (l) { var k = l.trim(); if (s[k])
                return false; s[k] = 1; return true; }).join('\n'); }],
        ['Urutkan A-Z', function (t) { return t.split('\n').sort(function (a, b) { return a.localeCompare(b, 'id'); }).join('\n'); }], ['Urutkan Z-A', function (t) { return t.split('\n').sort(function (a, b) { return b.localeCompare(a, 'id'); }).join('\n'); }],
        ['Beri nomor baris', function (t) { return t.split('\n').map(function (l, i) { return (i + 1) + '. ' + l; }).join('\n'); }], ['Gabung jadi satu baris', function (t) { return t.split(/\s*\n\s*/).join(' ').trim(); }], ['Acak urutan baris', function (t) { var a = t.split('\n'); for (var i = a.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1)), x = a[i];
                a[i] = a[j];
                a[j] = x;
            } return a.join('\n'); }]];
    function btns(box, list) { list.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.onclick = function () { show(x[1](IN.value)); }; box.appendChild(b); }); }
    btns($('tx-csb'), CS);
    btns($('tx-tdb'), TD);
    function show(t) { $('tx-o').hidden = false; $('tx-r').value = t; }
    $('tx-cp').onclick = function () { copy($('tx-r').value, this, 'Salin'); };
    $('tx-use').onclick = function () { IN.value = $('tx-r').value; upd(); };
    function rng(U, L, D, ex) {
        ex = ex || {};
        return function (t) {
            return Array.from(t).map(function (c) {
                if (ex[c])
                    return ex[c];
                var k = c.charCodeAt(0);
                if (U && k >= 65 && k <= 90)
                    return String.fromCodePoint(U + k - 65);
                if (L && k >= 97 && k <= 122)
                    return String.fromCodePoint(L + k - 97);
                if (D && k >= 48 && k <= 57)
                    return String.fromCodePoint(D + k - 48);
                return c;
            }).join('');
        };
    }
    function mp(map, up) { return function (t) { return Array.from(t).map(function (c) { var l = up ? c.toLowerCase() : c; return map[l] || c; }).join(''); }; }
    var SM = {};
    'a:ᴀ b:ʙ c:ᴄ d:ᴅ e:ᴇ f:ꜰ g:ɢ h:ʜ i:ɪ j:ᴊ k:ᴋ l:ʟ m:ᴍ n:ɴ o:ᴏ p:ᴘ q:ǫ r:ʀ s:ꜱ t:ᴛ u:ᴜ v:ᴠ w:ᴡ x:x y:ʏ z:ᴢ'.split(' ').forEach(function (p) { SM[p[0]] = p[2]; });
    var UD = {};
    'a:ɐ b:q c:ɔ d:p e:ǝ f:ɟ g:ƃ h:ɥ i:ᴉ j:ɾ k:ʞ l:l m:ɯ n:u o:o p:d q:b r:ɹ s:s t:ʇ u:n v:ʌ w:ʍ x:x y:ʎ z:z ?:¿ !:¡ .:˙ ,:\''.split(' ').forEach(function (p) { UD[p[0]] = p[2]; });
    function comb(ch) { return function (t) { return Array.from(t).map(function (c) { return c === ' ' ? c : c + ch; }).join(''); }; }
    var FN = [['Bold', rng(0x1D400, 0x1D41A, 0x1D7CE)], ['Italic', rng(0x1D434, 0x1D44E, 0, { h: '\u210E' })], ['Bold Italic', rng(0x1D468, 0x1D482, 0)],
        ['Script', rng(0x1D49C, 0x1D4B6, 0, { B: '\u212C', E: '\u2130', F: '\u2131', H: '\u210B', I: '\u2110', L: '\u2112', M: '\u2133', R: '\u211B', e: '\u212F', g: '\u210A', o: '\u2134' })], ['Bold Script', rng(0x1D4D0, 0x1D4EA, 0)],
        ['Fraktur', rng(0x1D504, 0x1D51E, 0, { C: '\u212D', H: '\u210C', I: '\u2111', R: '\u211C', Z: '\u2128' })], ['Double-struck', rng(0x1D538, 0x1D552, 0x1D7D8, { C: '\u2102', H: '\u210D', N: '\u2115', P: '\u2119', Q: '\u211A', R: '\u211D', Z: '\u2124' })],
        ['Sans Bold', rng(0x1D5D4, 0x1D5EE, 0x1D7EC)], ['Monospace', rng(0x1D670, 0x1D68A, 0x1D7F6)], ['Bulat', function (t) { return rng(0x24B6, 0x24D0, 0)(t).replace(/[1-9]/g, function (d) { return String.fromCodePoint(0x2460 + +d - 1); }).replace(/0/g, '\u24EA'); }],
        ['Fullwidth', function (t) { return Array.from(t).map(function (c) { var k = c.charCodeAt(0); return k === 32 ? '\u3000' : (k > 32 && k < 127 ? String.fromCharCode(k + 0xFEE0) : c); }).join(''); }], ['Small Caps', mp(SM, true)],
        ['Coret', comb('\u0336')], ['Garis bawah', comb('\u0332')], ['Terbalik', function (t) { return Array.from(t.toLowerCase()).reverse().map(function (c) { return UD[c] || c; }).join(''); }]];
    function fonts() {
        var t = IN.value || 'Zelora Tools', b = $('tx-fl');
        b.textContent = '';
        FN.forEach(function (f) {
            var r = document.createElement('div'), l = document.createElement('small'), v = document.createElement('span'), c = document.createElement('button');
            l.textContent = f[0];
            v.textContent = f[1](t);
            c.type = 'button';
            c.className = 'alt';
            c.textContent = 'Salin';
            c.onclick = function () { copy(v.textContent, c, 'Salin'); };
            r.appendChild(l);
            r.appendChild(v);
            r.appendChild(c);
            b.appendChild(r);
        });
    }
    function upd() { if (mode === 'hit')
        stats();
    else if (mode === 'fn')
        fonts(); }
    $('tx-modes').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b)
            return;
        mode = b.dataset.m;
        [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        ['hit', 'cs', 'tdy', 'fn'].forEach(function (k) { $('tx-' + k).hidden = k !== mode; });
        $('tx-o').hidden = true;
        upd();
    });
    IN.addEventListener('input', upd);
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        upd();
    });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === 't-txt')
        return; SEC.hidden = true; TAB.setAttribute('aria-selected', 'false'); }, true);
    stats();
    window.__vkTxt = { FN: FN, CS: CS, TD: TD };
})();
