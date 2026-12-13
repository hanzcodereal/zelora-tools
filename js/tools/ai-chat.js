"use strict";
(function () {
    var g = function (i) { return document.getElementById(i); };
    function ai(t) { var c = new AbortController(), w = setTimeout(function () { c.abort(); }, 45000); return fetch('https://text.pollinations.ai/openai/v1/chat/completions', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', private: true, messages: t }) }).then(function (r) { if (!r.ok)
        throw 0; return r.json(); }).then(function (d) { clearTimeout(w); var a = d.choices[0].message.content; if (!a)
        throw 0; return a; }); }
    var H = [{ role: 'system', content: 'Jawab dalam bahasa Indonesia yang jelas dan jujur.' }];
    var log = g('ai-log'), sc = g('ai-scroll'), inp = g('ai-in'), kirim = g('ai-go'), sesi = 0;
    document.body.append(g('p-ai'));
    function bawah() { sc.scrollTop = sc.scrollHeight; }
    function pesan(t, cls) { var d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = t; log.append(d); g('ai-hello').hidden = true; bawah(); return d; }
    function jawab(d, a) {
        d.textContent = '';
        a.split('```').forEach(function (b, i) { var el; if (i % 2) {
            el = document.createElement('pre');
            el.textContent = b.replace(/^[\w+-]*\n/, '');
        }
        else {
            el = document.createElement('span');
            b.split('**').forEach(function (t, j) { var n = document.createElement(j % 2 ? 'b' : 'span'); n.textContent = t; el.append(n); });
        } d.append(el); });
        var s = document.createElement('button');
        s.textContent = 'Salin';
        s.onclick = function () { navigator.clipboard.writeText(a).then(function () { s.textContent = 'Tersalin'; }, function () { s.textContent = 'Gagal menyalin'; }); };
        d.append(s);
    }
    function tinggi() { inp.style.height = 'auto'; inp.style.height = inp.scrollHeight + 'px'; }
    inp.oninput = tinggi;
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) {
        e.preventDefault();
        kirim.click();
    } };
    var lamp = null, att = g('ai-att'), pilih = g('ai-file');
    function pasang(x) { lamp = x; att.hidden = !x; att.firstChild.textContent = x ? '' + x.nama : ''; pilih.value = ''; }
    g('ai-add').onclick = function () { pilih.click(); };
    att.lastChild.onclick = function () { pasang(null); };
    pilih.onchange = function () {
        var f = pilih.files[0];
        if (!f)
            return;
        if (f.type.indexOf('image/') === 0 && f.type !== 'image/svg+xml') {
            var u = URL.createObjectURL(f), im = new Image();
            im.onload = function () { var k = Math.min(1, 1024 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); pasang({ nama: f.name, img: cv.toDataURL('image/jpeg', .85) }); };
            im.onerror = function () { alert('Gambar tidak bisa dibuka.'); };
            im.src = u;
        }
        else if (f.size > 100000) {
            alert('File teks maksimal 100 KB.');
            pilih.value = '';
        }
        else
            f.text().then(function (t) { pasang({ nama: f.name, teks: t }); });
    };
    kirim.onclick = function () {
        var q = inp.value.trim(), L = lamp;
        if ((!q && !L) || kirim.disabled)
            return;
        q = q || 'Jelaskan lampiran ini.';
        kirim.disabled = true;
        inp.value = '';
        tinggi();
        var u = pesan(q + (L && !L.img ? '\n' + L.nama : ''), 'u');
        if (L && L.img) {
            var im = new Image();
            im.src = L.img;
            im.alt = L.nama;
            u.prepend(im);
        }
        pasang(null);
        var p = pesan('', 'a'), n = sesi, isi = L && L.teks !== undefined ? q + '\n\nIsi file ' + L.nama + ':\n' + L.teks : q, m = { role: 'user', content: L && L.img ? [{ type: 'text', text: q }, { type: 'image_url', image_url: { url: L.img } }] : isi };
        p.innerHTML = '<span class="dots">●●●</span>';
        ai(H.slice(0, 1).concat(H.slice(1).slice(-8), m)).then(function (a) { if (n !== sesi)
            return; H.push({ role: 'user', content: isi }, { role: 'assistant', content: a }); jawab(p, a); }, function () { if (n !== sesi)
            return; p.textContent = 'AI tidak bisa dihubungi. Cek internet atau coba lagi.'; inp.value = q; tinggi(); pasang(L); }).then(function () { if (n === sesi) {
            kirim.disabled = false;
            bawah();
        } });
    };
    g('ai-new').onclick = function () { pasang(null); sesi++; H.length = 1; log.textContent = ''; g('ai-hello').hidden = false; kirim.disabled = false; };
    g('ai-back').onclick = function () { g('t-draw').click(); };
    [].forEach.call(g('ai-tips').children, function (b) { b.onclick = function () { inp.value = b.textContent; kirim.click(); }; });
    var c = g('gm-c'), x = c.getContext('2d'), S, jenis, skor, mati, T = 0;
    function R(a, b, w, h, f) { x.fillStyle = f || '#ff2d46'; x.fillRect(a, b, w, h); }
    function teks(t, a, b, s) { x.fillStyle = '#fff'; x.font = 'bold ' + (s || 18) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a, b); }
    function acak(n) { return Math.random() * n | 0; }
    function kena(a, b, d) { return Math.abs(a.x - b.x) < d && Math.abs(a.y - b.y) < d; }
    var G = {
        ular: { info: 'Ketuk arah belok terhadap kepala ular.', jeda: 8, init: function () { S = { b: [{ x: 9, y: 12 }], d: [1, 0], n: [1, 0], f: { x: 14, y: 12 } }; },
            step: function () { var d = S.d = S.n, h = { x: S.b[0].x + d[0], y: S.b[0].y + d[1] }; if (h.x < 0 || h.y < 0 || h.x > 17 || h.y > 23 || S.b.some(function (p) { return p.x === h.x && p.y === h.y; }))
                return mati = true; S.b.unshift(h); if (h.x === S.f.x && h.y === S.f.y) {
                skor++;
                do
                    S.f = { x: acak(18), y: acak(24) };
                while (S.b.some(function (p) { return p.x === S.f.x && p.y === S.f.y; }));
            }
            else
                S.b.pop(); },
            draw: function () { S.b.forEach(function (p) { R(p.x * 20 + 1, p.y * 20 + 1, 18, 18); }); R(S.f.x * 20 + 4, S.f.y * 20 + 4, 12, 12, '#ffd166'); },
            tap: function (a, b) { var h = S.b[0]; if (S.d[0])
                S.n = [0, b < h.y * 20 + 10 ? -1 : 1];
            else
                S.n = [a < h.x * 20 + 10 ? -1 : 1, 0]; } },
        bata: { info: 'Geser jari untuk menggerakkan papan.', init: function () { S = { p: 180, x: 180, y: 400, u: 3, v: -4, k: [] }; isi(); },
            step: function () { S.x += S.u; S.y += S.v; if (S.x < 7 || S.x > 353)
                S.u *= -1; if (S.y < 7)
                S.v = Math.abs(S.v); if (S.y > 440 && S.y < 455 && S.v > 0 && Math.abs(S.x - S.p) < 45) {
                S.v = -Math.abs(S.v);
                S.u = (S.x - S.p) / 9;
            } if (S.y > 480)
                mati = true; for (var i = 0; i < S.k.length; i++) {
                var k = S.k[i];
                if (S.x > k.x && S.x < k.x + 54 && S.y > k.y && S.y < k.y + 18) {
                    S.k.splice(i, 1);
                    S.v *= -1;
                    skor++;
                    break;
                }
            } if (!S.k.length)
                isi(); },
            draw: function () { R(S.p - 40, 448, 80, 10, '#fff'); R(S.x - 6, S.y - 6, 12, 12, '#ffd166'); S.k.forEach(function (k) { R(k.x, k.y, 54, 18); }); },
            move: function (a) { S.p = a; } },
        pesawat: { info: 'Geser untuk terbang, tembakan otomatis.', init: function () { S = { p: 180, t: [], m: [], n: 0 }; },
            step: function () { S.n++; if (S.n % 12 === 0)
                S.t.push({ x: S.p, y: 420 }); if (S.n % 35 === 0)
                S.m.push({ x: 20 + acak(320), y: -20 }); S.t.forEach(function (t) { t.y -= 8; }); S.m.forEach(function (m) { m.y += 2 + skor / 30; if (m.y > 470 || kena(m, { x: S.p, y: 435 }, 28))
                mati = true; S.t.forEach(function (t) { if (!m.k && t.y > -10 && kena(m, t, 20)) {
                m.k = 1;
                t.y = -99;
                skor++;
            } }); }); S.m = S.m.filter(function (m) { return !m.k; }); S.t = S.t.filter(function (t) { return t.y > -10; }); },
            draw: function () { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(S.p, 415); x.lineTo(S.p + 22, 455); x.lineTo(S.p - 22, 455); x.fill(); S.t.forEach(function (t) { R(t.x - 2, t.y, 4, 10, '#ffd166'); }); S.m.forEach(function (m) { R(m.x - 14, m.y - 14, 28, 28); }); },
            move: function (a) { S.p = a; } },
        susun: { info: 'Ketuk untuk menjatuhkan balok tepat di atas tumpukan.', init: function () { S = { s: [{ x: 90, w: 180 }], x: 0, v: 4 }; },
            step: function () { var w = S.s[S.s.length - 1].w; S.x += S.v; if (S.x < 0 || S.x + w > 360)
                S.v *= -1; },
            draw: function () { var t = S.s.slice(-14); t.forEach(function (b, i) { R(b.x, 456 - i * 24, b.w, 22); }); R(S.x, 456 - t.length * 24, S.s[S.s.length - 1].w, 22, '#ffd166'); },
            tap: function () { var a = S.s[S.s.length - 1], l = Math.max(a.x, S.x), w = Math.min(a.x + a.w, S.x + a.w) - l; if (w <= 0)
                return mati = true; S.s.push({ x: l, w: w }); S.x = 0; S.v = 4 + skor / 6; skor++; } },
        kartu: { info: 'Cari pasangan angka yang sama.', init: function () { var a = [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 6, 7, 8].sort(function () { return Math.random() - .5; }); S = { k: a, o: [], ok: {}, t: 0 }; },
            step: function () { if (S.t && !--S.t)
                S.o = []; },
            draw: function () { S.k.forEach(function (v, i) { var a = i % 4 * 90 + 5, b = (i / 4 | 0) * 115 + 10, buka = S.ok[i] || S.o.indexOf(i) >= 0; R(a, b, 80, 105, buka ? '#7a1020' : '#ff2d46'); teks(buka ? v : '?', a + 40, b + 52, 30); }); },
            tap: function (a, b) { var i = (a / 90 | 0) + 4 * Math.min(3, (b - 10) / 115 | 0); if (i < 0 || S.t || S.ok[i] || S.o.indexOf(i) >= 0)
                return; S.o.push(i); if (S.o.length === 2) {
                if (S.k[S.o[0]] === S.k[S.o[1]]) {
                    S.ok[S.o[0]] = S.ok[S.o[1]] = 1;
                    S.o = [];
                    if (++skor === 8)
                        mati = true;
                }
                else
                    S.t = 40;
            } } },
        xo: { info: 'Kamu X. Buat tiga sejajar.', init: function () { S = { p: ['', '', '', '', '', '', '', '', ''], h: '' }; }, step: function () { },
            draw: function () { S.p.forEach(function (v, i) { var a = i % 3 * 120, b = (i / 3 | 0) * 120 + 60; R(a + 4, b + 4, 112, 112, '#3a0912'); teks(v, a + 60, b + 60, 60); }); teks(S.h, 180, 30, 22); },
            tap: function (a, b) { var i = (a / 120 | 0) + 3 * Math.floor((b - 60) / 120); if (S.h || i < 0 || i > 8 || S.p[i])
                return; S.p[i] = 'X'; if (menang('X'))
                return S.h = 'Kamu menang!'; var k = S.p.map(function (v, n) { return v ? -1 : n; }).filter(function (n) { return n >= 0; }); if (!k.length)
                return S.h = 'Seri'; var pilih = cari('O', k); if (pilih === undefined)
                pilih = cari('X', k); if (pilih === undefined)
                pilih = k.indexOf(4) >= 0 ? 4 : k[acak(k.length)]; S.p[pilih] = 'O'; if (menang('O'))
                S.h = 'Bot menang';
            else if (k.length === 1)
                S.h = 'Seri'; } }
    };
    function isi() { for (var i = 0; i < 30; i++)
        S.k.push({ x: i % 6 * 59 + 5, y: (i / 6 | 0) * 23 + 30 }); }
    function menang(s) { return ['012', '345', '678', '036', '147', '258', '048', '246'].some(function (l) { return l.split('').every(function (n) { return S.p[n] === s; }); }); }
    function cari(s, k) { return k.filter(function (n) { S.p[n] = s; var m = menang(s); S.p[n] = ''; return m; })[0]; }
    function mulai() { jenis = G[g('gm-s').value]; skor = 0; mati = false; T = 0; jenis.init(); g('gm-i').textContent = jenis.info; selesai = false; var o = g('gm-end'); if (o) {
        o.hidden = true;
        g('gm-pad').hidden = jenis !== G.ular;
    } }
    g('gm-s').onchange = g('gm-go').onclick = mulai;
    function pos(e, f) { var r = c.getBoundingClientRect(); if (f && !mati)
        f((e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * 480 / r.height); }
    c.onpointerdown = function (e) { pos(e, jenis.tap); pos(e, jenis.move); };
    c.onpointermove = function (e) { pos(e, jenis.move); };
    var selesai = false, play = document.createElement('div'), menu = document.createElement('div'), wrap = document.createElement('div'), sek = g('p-gm');
    play.id = 'gm-play';
    menu.id = 'gm-menu';
    menu.hidden = true;
    wrap.id = 'gm-w';
    while (sek.firstChild)
        play.append(sek.firstChild);
    sek.append(menu, play);
    c.before(wrap);
    wrap.append(c);
    wrap.insertAdjacentHTML('beforeend', '<div id="gm-end" role="status" hidden><b></b><h2></h2><p></p><button id="gm-lagi">Coba lagi</button><button id="gm-exit">Keluar</button></div>');
    wrap.insertAdjacentHTML('afterend', '<div id="gm-pad"><span></span><button data-a="0,-1" aria-label="Atas">▲</button><span></span><button data-a="-1,0" aria-label="Kiri">◀</button><button data-a="0,1" aria-label="Bawah">▼</button><button data-a="1,0" aria-label="Kanan">▶</button></div>');
    function belok(a, b) { if (jenis === G.ular && a !== -S.d[0] && b !== -S.d[1])
        S.n = [a, b]; }
    g('gm-pad').onpointerdown = function (e) { var t = e.target.closest('[data-a]'); if (t) {
        var d = t.dataset.a.split(',');
        belok(+d[0], +d[1]);
    } };
    g('gm-pad').onclick = function (e) { if (e.detail === 0)
        g('gm-pad').onpointerdown(e); };
    addEventListener('keydown', function (e) { var d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d && c.offsetParent && jenis === G.ular) {
        e.preventDefault();
        belok(d[0], d[1]);
    } });
    G.ular.info = 'Pakai tombol panah untuk belok.';
    delete G.ular.tap;
    [].forEach.call(g('gm-s').options, function (o) { var b = document.createElement('button'); b.textContent = o.text; b.style.animationDelay = o.index * .07 + 's'; b.onclick = function () { g('gm-s').value = o.value; menu.hidden = true; play.hidden = false; mulai(); }; menu.append(b); });
    var pc = document.createElement('canvas');
    pc.id = 'zelora-pesta';
    pc.hidden = true;
    document.body.append(pc);
    var px = pc.getContext('2d'), anim;
    function pesta() {
        if (document.documentElement.classList.contains('zelora-diam'))
            return;
        cancelAnimationFrame(anim);
        pc.hidden = false;
        pc.width = innerWidth;
        pc.height = innerHeight;
        var K = [], n = 0;
        for (var i = 0; i < 220; i++) {
            var a = Math.random() * 6.3, v = Math.random() * 11 + 2;
            K.push({ x: pc.width * (i % 2 ? .25 : .75), y: pc.height * .4, u: Math.cos(a) * v, v: Math.sin(a) * v - 5, w: ['#ff2d46', '#ffd166', '#fff', '#ff7a45'][i % 4], r: Math.random() * 8 + 4 });
        }
        (function f() { px.clearRect(0, 0, pc.width, pc.height); K.forEach(function (k) { k.x += k.u; k.y += k.v; k.v += .22; k.u *= .98; px.fillStyle = k.w; px.fillRect(k.x, k.y, k.r, k.r * Math.abs(Math.sin((n + k.r * 9) / 8)) + 1); }); if (++n < 170)
            anim = requestAnimationFrame(f);
        else
            pc.hidden = true; })();
    }
    function akhir() {
        selesai = true;
        var id = g('gm-s').value, kunci = 'hz_rekor_' + id, r = 0, menang = false, judul = 'Game over', ikon = '';
        try {
            r = +localStorage.getItem(kunci) || 0;
        }
        catch (e) { }
        if (jenis === G.xo) {
            menang = S.h === 'Kamu menang!';
            judul = S.h;
            ikon = menang ? '' : S.h === 'Seri' ? '' : '';
        }
        else if (jenis === G.kartu) {
            menang = true;
            judul = 'Kamu menang!';
            ikon = '';
        }
        else if (skor > r) {
            menang = true;
            judul = 'Rekor baru!';
            ikon = '';
            r = skor;
            try {
                localStorage.setItem(kunci, r);
            }
            catch (e) { }
        }
        var o = g('gm-end');
        o.querySelector('b').textContent = ikon;
        o.querySelector('h2').textContent = judul;
        o.querySelector('p').textContent = jenis === G.xo ? '' : jenis === G.kartu ? 'Semua pasangan ketemu' : 'Skor ' + skor + ' · Rekor ' + r;
        o.hidden = false;
        if (menang)
            pesta();
    }
    g('gm-lagi').onclick = function () { mulai(); };
    g('gm-exit').onclick = function () { play.hidden = true; menu.hidden = false; };
    mulai();
    var lalu = 0;
    (function putar(t) { requestAnimationFrame(putar); if (!c.offsetParent || t - lalu < 16)
        return; lalu = t; if (!mati && ++T % (jenis.jeda || 1) === 0)
        jenis.step(); x.clearRect(0, 0, 360, 480); jenis.draw(); if (jenis !== G.xo)
        teks('Skor ' + skor, 310, 14, 14); if (!selesai && (mati || (jenis === G.xo && S.h)))
        akhir(); })(0);
    var lama = g('qt-go').onclick;
    g('qt-go').onclick = function () {
        var b = this, k = g('qt-k').value;
        b.disabled = true;
        g('qt-box').textContent = 'AI sedang merangkai kata...';
        ai([{ role: 'user', content: 'Buat satu quotes bahasa Indonesia yang baru dan orisinal, kategori ' + k + ', maksimal 20 kata, tanpa tanda kutip dan tanpa nama tokoh. Variasi ' + Math.random() }]).then(function (a) { window.hzQuote(a.trim()); }, function () { lama.call(b); }).then(function () { b.disabled = false; });
    };
})();
