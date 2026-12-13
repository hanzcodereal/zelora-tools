"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); }, ST = $('tx-st'), O = $('tx-o'), H = $('tx-h'), L = $('tx-l'), cur = 0, S = 1, tm = 0, stops = [];
    var ac = function () { return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ffc233'; };
    var T = function (ms) { return ms / S; };
    function plain(t) { O.textContent = t; }
    function sp(t, by) { O.textContent = ''; var a = by === 'w' ? t.split(/(\s+)/).filter(Boolean) : Array.from(t); return a.map(function (x) { var s = document.createElement('span'); s.textContent = x; s.style.cssText = 'display:inline-block;white-space:pre'; O.append(s); return s; }); }
    function an(n, kf, o) { return n.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.22,1,.36,1)' }, o)); }
    function tick(fn, ms) { var t0 = performance.now(), id, dead = 0; (function f(now) { if (dead)
        return; var p = Math.min(1, (now - t0) / T(ms)); fn(p); if (p < 1)
        id = requestAnimationFrame(f); })(t0); stops.push(function () { dead = 1; cancelAnimationFrame(id); }); }
    function marker(d) { var c = 'color-mix(in srgb,' + ac() + ' 60%,transparent)'; O.style.backgroundImage = 'linear-gradient(' + c + ',' + c + ')'; O.style.backgroundRepeat = 'no-repeat'; O.style.backgroundPosition = '0 90%'; return an(O, [{ backgroundSize: '0% 48%' }, { backgroundSize: '100% 48%' }], { duration: T(800), delay: T(d || 0), easing: 'cubic-bezier(.7,0,.2,1)' }); }
    function scr(t, ms, done) { var G = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@', a = Array.from(t), n = a.length; tick(function (q) { O.textContent = q === 1 ? t : a.map(function (c, i) { return /\s/.test(c) || q * (n + 4) > i + 4 ? c : G[Math.random() * G.length | 0]; }).join(''); if (q === 1 && done)
        done(); }, ms); }
    function ext(n, c) { var a = []; for (var i = 1; i <= 14; i++) {
        var d = (i * n * .7).toFixed(2);
        a.push(d + 'px ' + d + 'px 0 ' + c);
    } return a.join(','); }
    function outline() { O.style.color = 'transparent'; O.style.webkitTextStroke = '2px ' + getComputedStyle(ST).color; }
    var FX = [
        ['Typewriter', 'Pecah teks per huruf, munculkan satu per satu tiap 2 frame.', function (t) { sp(t).forEach(function (s, i) { an(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: T(i * 70), easing: 'linear' }); }); }],
        ['Fade Up', 'Opacity 0 ke 100 dan Posisi Y +40 ke 0, easing Ease Out, sekitar 24 frame.', function (t) { plain(t); an(O, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: T(900) }); }],
        ['Blur In', 'Efek Blur 18 ke 0 bersama Opacity 0 ke 100, sekitar 20 frame.', function (t) { plain(t); an(O, [{ opacity: 0, filter: 'blur(18px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: T(1000) }); }],
        ['Tracking Expand', 'Jarak antar huruf dari sempit ke normal sambil Opacity 0 ke 100, sekitar 30 frame.', function (t) { plain(t); an(O, [{ opacity: 0, letterSpacing: '-.4em' }, { opacity: 1, letterSpacing: '.02em' }], { duration: T(1300) }); }],
        ['Marker Highlight', 'Taruh kotak berwarna di belakang teks, animasikan Scale X 0 ke 100 dari kiri.', function (t) { plain(t); marker(); }],
        ['Word Stagger', 'Pisah per kata, tiap kata mulai 4 frame setelah sebelumnya (Opacity dan Posisi Y).', function (t) { sp(t, 'w').forEach(function (s, i) { an(s, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: T(700), delay: T(i * 140) }); }); }],
        ['Number Count-up', 'Pakai teks angka, ganti isinya dengan keyframe tiap beberapa frame dari 0 sampai target. Tulis angka di teks, misalnya 2500.', function (t) { var parts = t.split(/(\d[\d.,]*)/); if (parts.length < 2)
                parts = [t + ' ', '2026', '']; O.textContent = ''; parts.forEach(function (p, i) { var s = document.createElement('span'); s.textContent = i % 2 ? '0' : p; s.style.whiteSpace = 'pre'; O.append(s); if (i % 2) {
                var v = parseFloat(p.replace(/[.,]/g, '')) || 0;
                tick(function (q) { s.textContent = q === 1 ? p : Math.round(v * (1 - Math.pow(1 - q, 3))).toLocaleString('id-ID'); }, 1600);
            } }); }],
        ['Scramble Decode', 'Ganti teks dengan huruf acak, lalu kunci huruf dari kiri ke kanan tiap beberapa frame.', function (t) { scr(t, 1500); }],
        ['RGB Glitch', 'Duplikat teks 3 kali (merah, hijau, biru), geser acak sekitar 4 px, blend mode Add.', function (t) { plain(t); an(O, [{ opacity: 0, transform: 'translate(0)', textShadow: '4px 0 #f0f,-4px 0 #0ff' }, { opacity: 1, transform: 'translate(-6px,2px)', textShadow: '-6px 0 #f0f,6px 0 #0ff' }, { opacity: .4, transform: 'translate(5px,-2px)', textShadow: '5px 0 #f0f,-5px 0 #0ff' }, { opacity: 1, transform: 'translate(-3px,0)', textShadow: '3px 0 #f0f,-3px 0 #0ff' }, { transform: 'translate(2px,1px)', textShadow: '-2px 0 #f0f,2px 0 #0ff' }, { opacity: 1, transform: 'none', textShadow: '0 0 #f0f,0 0 #0ff' }], { duration: T(900), easing: 'linear' }); }],
        ['Letter Flip', 'Per huruf: Rotasi X -90 ke 0, jeda 3 frame antar huruf.', function (t) { sp(t).forEach(function (s, i) { an(s, [{ opacity: 0, transform: 'rotateX(-90deg)' }, { opacity: 1, transform: 'none' }], { duration: T(600), delay: T(i * 55) }); }); }],
        ['Sine Wave', 'Per huruf: Posisi Y naik turun, tiap huruf bergeser fase 5 frame, diulang terus.', function (t) { sp(t).forEach(function (s, i) { an(s, [{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(14px)' }, { transform: 'translateY(0)' }], { duration: T(1600), delay: T(i * 90), iterations: Infinity, easing: 'ease-in-out' }); }); }],
        ['Split Reveal', 'Duplikat teks jadi dua, atas dan bawah di-Crop lalu dibuka dari garis tengah.', function (t) { plain(t); an(O, [{ opacity: 0, clipPath: 'inset(50% 0 50% 0)', letterSpacing: '.3em' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', letterSpacing: '0em' }], { duration: T(1100) }); }],
        ['3D Extrude', 'Duplikat teks berlapis, geser 1 px per lapis ke belakang, lalu miringkan sedikit.', function (t) { plain(t); var c = ac(); an(O, [{ textShadow: ext(0, c), transform: 'rotateX(0) rotateY(0)' }, { textShadow: ext(1, c), transform: 'rotateX(16deg) rotateY(-16deg)' }], { duration: T(1100) }); }],
        ['Liquid Fill', 'Teks outline, isi warna naik dari bawah memakai Crop atau Mask yang dianimasikan.', function (t) { plain(t); var c = ac(); outline(); O.style.backgroundImage = 'linear-gradient(' + c + ',' + c + ')'; O.style.backgroundRepeat = 'no-repeat'; O.style.backgroundPosition = '0 100%'; O.style.webkitBackgroundClip = O.style.backgroundClip = 'text'; an(O, [{ backgroundSize: '100% 0%' }, { backgroundSize: '100% 100%' }], { duration: T(1600), easing: 'ease-in-out' }); }],
        ['Decode Marker', 'Gabungkan Scramble Decode, lalu Marker Highlight setelah semua huruf terkunci.', function (t) { scr(t, 1200, function () { marker(); }); }],
        ['Blur Bounce', 'Per huruf: jatuh dari atas dengan Blur 10 ke 0, easing Overshoot atau Bounce.', function (t) { sp(t).forEach(function (s, i) { an(s, [{ opacity: 0, transform: 'translateY(-70px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: T(900), delay: T(i * 60), easing: 'cubic-bezier(.34,1.56,.64,1)' }); }); }],
        ['Zoom Shake', 'Scale 300 ke 100, lalu Posisi X bergoyang sekitar 8 px beberapa frame.', function (t) { plain(t); an(O, [{ opacity: 0, transform: 'scale(3)', offset: 0 }, { opacity: 1, transform: 'scale(1)', offset: .4 }, { transform: 'translateX(-8px)', offset: .5 }, { transform: 'translateX(8px)', offset: .6 }, { transform: 'translateX(-5px)', offset: .7 }, { transform: 'translateX(4px)', offset: .8 }, { transform: 'none', offset: 1 }], { duration: T(1100), easing: 'linear' }); }],
        ['Strike Rotate', 'Garis coret Scale X 0 ke 100, lalu teks berputar -12 derajat ke 0 dengan Overshoot.', function (t) { plain(t); var b = document.createElement('i'); b.style.cssText = 'position:absolute;left:0;right:0;top:54%;height:.09em;background:' + ac() + ';transform-origin:left'; O.append(b); an(b, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: .35 }, { transform: 'scaleX(1)', opacity: 1, offset: .5 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: T(1400), easing: 'linear' }); an(O, [{ transform: 'rotate(0deg)', offset: 0 }, { transform: 'rotate(0deg)', offset: .4 }, { transform: 'rotate(-12deg)', offset: .5 }, { transform: 'rotate(0deg)', offset: 1 }], { duration: T(1400), easing: 'cubic-bezier(.34,1.56,.64,1)' }); }],
        ['Rise Squiggle', 'Per huruf: Posisi Y +30 ke 0 sambil Rotasi bergoyang -10, 8, lalu 0 derajat.', function (t) { sp(t).forEach(function (s, i) { an(s, [{ opacity: 0, transform: 'translateY(34px) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(-6px) rotate(8deg)', offset: .55 }, { transform: 'translateY(2px) rotate(-4deg)', offset: .8 }, { opacity: 1, transform: 'none' }], { duration: T(900), delay: T(i * 45), easing: 'ease-out' }); }); }],
        ['Outline Extrude', 'Teks hanya outline, duplikat berlapis ke belakang untuk ekstrusi, lalu isi warna.', function (t) { plain(t); outline(); var c = ac(); an(O, [{ textShadow: ext(0, c) }, { textShadow: ext(1.2, c) }], { duration: T(1200) }); }]
    ];
    function stopAll() { stops.forEach(function (f) { f(); }); stops = []; clearTimeout(tm); }
    function run() {
        stopAll();
        if ($('p-txa').hidden)
            return;
        O.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
        O.removeAttribute('style');
        FX[cur][2](($('tx-t').value || 'Animasi teks').slice(0, 60));
        H.textContent = 'Di Alight Motion: ' + FX[cur][1];
        if ($('tx-loop').checked && cur !== 10)
            tm = setTimeout(run, T(3200));
    }
    FX.forEach(function (f, i) {
        var li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), t = document.createElement('span');
        b.type = 'button';
        b.className = 'tx-i' + (i ? '' : ' on');
        n.textContent = String(i + 1).padStart(2, '0');
        t.textContent = f[0];
        b.append(n, t);
        b.onclick = function () { cur = i; [].forEach.call(L.children, function (l, j) { l.firstChild.classList.toggle('on', j === i); }); run(); };
        li.append(b);
        L.append(li);
    });
    $('tx-go').onclick = run;
    $('tx-loop').onchange = run;
    $('tx-s').onchange = function () { S = +this.value || 1; run(); };
    var db = 0;
    $('tx-t').addEventListener('input', function () { clearTimeout(db); db = setTimeout(run, 300); });
    $('t-txa').addEventListener('click', function () { [].forEach.call(document.querySelectorAll('main>section'), function (s) { s.hidden = true; }); [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); }); $('p-txa').hidden = false; $('t-txa').setAttribute('aria-selected', 'true'); run(); });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === 't-txa')
        return; $('p-txa').hidden = true; $('t-txa').setAttribute('aria-selected', 'false'); stopAll(); }, true);
})();
