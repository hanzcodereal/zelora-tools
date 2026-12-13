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
    function lsg(k) { try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    } }
    function lss(k, v) { try {
        localStorage.setItem(k, v);
    }
    catch (e) { } }
    function copy(t, el) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { el.textContent = 'Tersalin ✓'; }, function () { el.textContent = 'Gagal'; }); }
    (function () {
        if (!$('as-go'))
            return;
        var PS = ['Jawab dalam bahasa Indonesia yang jelas dan jujur.', 'Kamu asisten ahli Alight Motion: keyframe, easing, efek, import SVG, XML preset, dan ide konten. Jawab dalam bahasa Indonesia, singkat dan praktis, dengan langkah yang bisa langsung dicoba.', 'Kamu penerjemah. Jika teks bahasa Indonesia, terjemahkan ke Inggris; jika bahasa lain, terjemahkan ke Indonesia. Beri hanya hasil terjemahan, lalu satu baris alternatif yang lebih santai.', 'Kamu pembuat caption media sosial. Beri 3 pilihan caption bahasa Indonesia dengan gaya berbeda, lalu 8 hashtag relevan.', 'Kamu guru yang menjelaskan dengan singkat dan mudah dipahami dalam bahasa Indonesia, lengkap dengan satu contoh.'];
        var H = [], busy = false, K = 'vk_as_hist', log = $('as-log'), st = function (m) { $('as-s').textContent = m; };
        function add(role, text) {
            var d = document.createElement('div');
            d.className = 'as-m ' + (role === 'user' ? 'as-u' : 'as-a');
            var t = document.createElement('span');
            t.textContent = text;
            d.appendChild(t);
            if (role !== 'user') {
                var b = document.createElement('button');
                b.type = 'button';
                b.textContent = 'Salin';
                b.onclick = function () { copy(text, b); };
                d.appendChild(document.createElement('br'));
                d.appendChild(b);
            }
            log.appendChild(d);
            log.scrollTop = log.scrollHeight;
            return d;
        }
        function persist() { lss(K, JSON.stringify(H.slice(-30))); }
        try {
            H = JSON.parse(lsg(K) || '[]').filter(function (m) { return m && m.content; });
            H.forEach(function (m) { add(m.role, m.content); });
        }
        catch (e) {
            H = [];
        }
        function ask() {
            busy = true;
            $('as-go').disabled = true;
            var w = add('assistant', '…'), c = new AbortController(), to = setTimeout(function () { c.abort(); }, 45000);
            fetch('https://text.pollinations.ai/openai/v1/chat/completions', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', private: true, messages: [{ role: 'system', content: PS[+$('as-p').value] }].concat(H.slice(-16)) }) })
                .then(function (r) { if (!r.ok)
                throw 0; return r.json(); }).then(function (d) { clearTimeout(to); var a = d.choices[0].message.content; if (!a)
                throw 0; H.push({ role: 'assistant', content: a }); persist(); w.remove(); add('assistant', a); st(''); })
                .catch(function () { clearTimeout(to); w.remove(); st('AI sedang tidak bisa dijangkau. Coba lagi sebentar.'); if (H.length && H[H.length - 1].role === 'user') { } })
                .then(function () { busy = false; $('as-go').disabled = false; });
        }
        function send() { var t = $('as-in').value.trim(); if (!t || busy)
            return; H.push({ role: 'user', content: t }); add('user', t); $('as-in').value = ''; persist(); ask(); }
        $('as-go').onclick = send;
        $('as-in').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 700) {
            e.preventDefault();
            send();
        } });
        $('as-re').onclick = function () { if (busy || !H.length)
            return; if (H[H.length - 1].role === 'assistant') {
            H.pop();
            var l = log.lastChild;
            if (l)
                l.remove();
        } if (H.length && H[H.length - 1].role === 'user') {
            persist();
            ask();
        } };
        $('as-cl').onclick = function () { if (busy)
            return; H = []; log.innerHTML = ''; persist(); st('Chat baru dimulai.'); };
        $('as-m').onchange = function () { var i = this.value === 'i'; $('as-chat').hidden = i; $('as-img').hidden = !i; st(''); };
        $('as-ig').onclick = function () {
            var p = $('as-ip').value.trim();
            if (!p) {
                st('Tulis deskripsi gambar dulu.');
                return;
            }
            var wh = $('as-is').value.split('x'), u = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(p) + '?width=' + wh[0] + '&height=' + wh[1] + '&nologo=true&seed=' + Math.floor(Math.random() * 1e6), pv = $('as-ipv'), im = new Image();
            st('Membuat gambar… bisa sampai 30 detik.');
            im.onload = function () { pv.hidden = false; pv.innerHTML = ''; im.style.cssText = 'display:block;margin:auto;max-width:100%;max-height:60vh'; pv.appendChild(im); $('as-il').href = u; $('as-il').hidden = false; st('Selesai. Tekan lama gambar atau pakai tombol di bawah untuk menyimpan.'); };
            im.onerror = function () { st('Gagal membuat gambar. Coba deskripsi lain.'); };
            im.src = u;
        };
        wire('t-ais', 'p-ais');
    })();
    (function () {
        var SEL = $('gp-s');
        if (!SEL)
            return;
        var box = $('gp-box'), st = function (m) { $('gp-st').textContent = m; }, KEY = function (k) { return 'vk_gp_' + k; };
        function best(k, v, low) { var o = parseFloat(lsg(KEY(k))); if (v != null && (isNaN(o) || (low ? v < o : v > o))) {
            lss(KEY(k), v);
            return v;
        } return isNaN(o) ? null : o; }
        var cleanup = null;
        function start() { if (cleanup)
            cleanup(); cleanup = null; st(''); box.innerHTML = ''; ({ g48: g48, wd: wd, ms: ms, rps: rps, tap: tap, tb: tb, rf: rf, tk: tk, ht: ht })[SEL.value](); }
        SEL.onchange = start;
        function secVis() { return !$('p-gmp').hidden; }
        function g48() {
            var G, sc, over;
            box.innerHTML = '<div class="gp-g" id="g4" style="grid-template-columns:repeat(4,1fr)"></div><div class="gp-ar"><span></span><button data-d="u">▲</button><span></span><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div><button type="button" id="g4n" class="alt">Main lagi</button>';
            function init() { G = []; for (var i = 0; i < 16; i++)
                G.push(0); sc = 0; over = false; put(); put(); draw(); }
            function put() { var e = []; G.forEach(function (v, i) { if (!v)
                e.push(i); }); if (e.length)
                G[e[Math.floor(Math.random() * e.length)]] = Math.random() < .9 ? 2 : 4; }
            function draw() {
                $('g4').innerHTML = G.map(function (v) { return '<div style="' + (v ? 'background:hsl(' + (Math.log2(v) * 32) % 360 + ',70%,' + (v > 4 ? 48 : 62) + '%);color:#fff;font-size:' + (v > 999 ? '.95rem' : '1.2rem') : '') + '">' + (v || '') + '</div>'; }).join('');
                var b = best('g48', over ? sc : null);
                st('Skor: ' + sc + ' · Terbaik: ' + (best('g48') || 0) + (over ? ' · Game over!' : ''));
            }
            function line(a) { var r = a.filter(Boolean), o = [], i; for (i = 0; i < r.length; i++) {
                if (r[i] === r[i + 1]) {
                    o.push(r[i] * 2);
                    sc += r[i] * 2;
                    i++;
                }
                else
                    o.push(r[i]);
            } while (o.length < 4)
                o.push(0); return o; }
            function mv(d) {
                if (over)
                    return;
                var ch = false, i, j, ln, nw;
                for (i = 0; i < 4; i++) {
                    var idx = [];
                    for (j = 0; j < 4; j++)
                        idx.push(d === 'l' ? i * 4 + j : d === 'r' ? i * 4 + 3 - j : d === 'u' ? j * 4 + i : (3 - j) * 4 + i);
                    ln = idx.map(function (k) { return G[k]; });
                    nw = line(ln);
                    idx.forEach(function (k, t) { if (G[k] !== nw[t])
                        ch = true; G[k] = nw[t]; });
                }
                if (ch) {
                    put();
                    if (!G.some(function (v) { return !v; })) {
                        var can = false;
                        for (i = 0; i < 16; i++) {
                            var x = i % 4, y = (i / 4) | 0;
                            if ((x < 3 && G[i] === G[i + 1]) || (y < 3 && G[i] === G[i + 4]))
                                can = true;
                        }
                        if (!can) {
                            over = true;
                        }
                    }
                }
                draw();
            }
            box.onclick = function (e) { var d = e.target.dataset && e.target.dataset.d; if (d)
                mv(d); if (e.target.id === 'g4n')
                init(); };
            var k = function (e) { if (!secVis())
                return; var m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (m) {
                e.preventDefault();
                mv(m);
            } };
            document.addEventListener('keydown', k);
            var sx, sy, g = $('g4');
            g.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
            g.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24)
                return; mv(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); }, { passive: true });
            cleanup = function () { document.removeEventListener('keydown', k); box.onclick = null; };
            init();
        }
        function wd() {
            var W = 'makan minum bunga bulan tidur kerja malam buaya kapal tulis bawah besar dapur hutan jalan kamar lampu mobil nasib pasar rumah tanah udara warna yakin batik cinta depan gelas hijau jahat lapar nyata orang pagar radio sabun tahun ujian wajah bebek cukup dahan gemuk kunci layar mimpi nanas pisau roket sayap tikus ulang waktu zebra'.split(' '), ans = W[Math.floor(Math.random() * W.length)], rows = [], done = false;
            box.innerHTML = '<div class="gp-w" id="wg"></div><div class="row" style="margin-top:12px"><input type="text" id="wi" maxlength="5" placeholder="Tebak 5 huruf" autocomplete="off" autocapitalize="none" spellcheck="false"><button type="button" id="wb" style="margin:0;width:auto;padding:0 18px">Tebak</button></div><button type="button" id="wn" class="alt">Kata baru</button>';
            function draw() { var h = ''; for (var r = 0; r < 6; r++) {
                h += '<div class="gp-wr">';
                for (var c = 0; c < 5; c++) {
                    var x = rows[r], ch = x ? x.w[c] : '', bg = '';
                    if (x) {
                        bg = x.k[c] === 2 ? '#1f9d55' : x.k[c] === 1 ? '#c28a00' : '#3a3a44';
                    }
                    h += '<b style="' + (bg ? 'background:' + bg + ';color:#fff;border-color:transparent' : '') + '">' + ch + '</b>';
                }
                h += '</div>';
            } $('wg').innerHTML = h; }
            function guess() {
                if (done)
                    return;
                var w = $('wi').value.toLowerCase().trim();
                if (!/^[a-z]{5}$/.test(w)) {
                    st('Tulis tepat 5 huruf (a-z).');
                    return;
                }
                var k = [0, 0, 0, 0, 0], pool = ans.split('');
                for (var i = 0; i < 5; i++)
                    if (w[i] === ans[i]) {
                        k[i] = 2;
                        pool[i] = null;
                    }
                for (i = 0; i < 5; i++)
                    if (k[i] !== 2) {
                        var p = pool.indexOf(w[i]);
                        if (p > -1) {
                            k[i] = 1;
                            pool[p] = null;
                        }
                    }
                rows.push({ w: w, k: k });
                $('wi').value = '';
                draw();
                if (w === ans) {
                    done = true;
                    var s = (+lsg(KEY('wd')) || 0) + 1;
                    lss(KEY('wd'), s);
                    st('Benar! Total menang: ' + s + ' kali.');
                }
                else if (rows.length === 6) {
                    done = true;
                    st('Kalah. Jawabannya: ' + ans.toUpperCase());
                }
                else
                    st('');
            }
            $('wb').onclick = guess;
            $('wi').addEventListener('keydown', function (e) { if (e.key === 'Enter')
                guess(); });
            $('wn').onclick = start;
            draw();
            st('Hijau = tepat, kuning = ada di tempat lain. Total menang: ' + (lsg(KEY('wd')) || 0));
        }
        function ms() {
            var N = 9, M = 10, C, started, over, flag = false, t0 = 0, opened;
            box.innerHTML = '<div class="row"><button type="button" id="mf" class="alt" style="margin:0">⚑ Bendera: mati</button><button type="button" id="mn" class="alt" style="margin:0">Main lagi</button></div><div class="gp-g" id="mg" style="grid-template-columns:repeat(9,1fr);margin-top:10px;gap:3px"></div>';
            function init() { C = []; for (var i = 0; i < 81; i++)
                C.push({ m: 0, o: 0, f: 0, n: 0 }); started = false; over = false; opened = 0; draw(); st('Ketuk petak untuk mulai. Rekor tercepat: ' + (best('ms') ? best('ms') + ' dtk' : '-')); }
            function nb(i, f) { var x = i % N, y = (i / N) | 0; for (var dy = -1; dy <= 1; dy++)
                for (var dx = -1; dx <= 1; dx++) {
                    if (!dx && !dy)
                        continue;
                    var a = x + dx, b = y + dy;
                    if (a >= 0 && a < N && b >= 0 && b < N)
                        f(b * N + a);
                } }
            function mines(safe) { var n = 0; while (n < M) {
                var r = Math.floor(Math.random() * 81);
                if (r === safe || C[r].m)
                    continue;
                C[r].m = 1;
                n++;
            } C.forEach(function (c, i) { var k = 0; nb(i, function (j) { k += C[j].m; }); c.n = k; }); }
            function open(i) { var c = C[i]; if (c.o || c.f)
                return; c.o = 1; opened++; if (!c.n && !c.m)
                nb(i, open); }
            function draw() { $('mg').innerHTML = C.map(function (c, i) { var t = c.o ? (c.m ? '●' : (c.n || '')) : (c.f ? '⚑' : ''), bg = c.o ? (c.m ? '#7a1020' : 'rgba(255,255,255,.06)') : ''; return '<button type="button" data-i="' + i + '" style="font-size:.95rem;' + (bg ? 'background:' + bg : '') + '">' + t + '</button>'; }).join(''); }
            $('mg').onclick = function (e) {
                var b = e.target.closest('button');
                if (!b || over)
                    return;
                var i = +b.dataset.i, c = C[i];
                if (flag) {
                    if (!c.o)
                        c.f = !c.f;
                    draw();
                    return;
                }
                if (c.f || c.o) {
                    draw();
                    return;
                }
                if (!started) {
                    started = true;
                    mines(i);
                    t0 = Date.now();
                }
                if (c.m) {
                    over = true;
                    C.forEach(function (x) { if (x.m)
                        x.o = 1; });
                    draw();
                    st('Kena ranjau! Game over.');
                    return;
                }
                open(i);
                draw();
                if (opened === 81 - M) {
                    over = true;
                    var t = Math.round((Date.now() - t0) / 1000);
                    best('ms', t, true);
                    st('Menang! Waktu ' + t + ' dtk. Rekor: ' + best('ms') + ' dtk');
                }
            };
            $('mf').onclick = function () { flag = !flag; this.textContent = '⚑ Bendera: ' + (flag ? 'nyala' : 'mati'); };
            $('mn').onclick = start;
            init();
        }
        function rps() {
            var W = 0, L = 0, D = 0, E = ['Batu', 'Gunting', 'Kertas'];
            box.innerHTML = '<div class="row">' + E.map(function (t, i) { return '<button type="button" data-i="' + i + '" style="margin:0">' + t + '</button>'; }).join('') + '</div><div id="rr" style="text-align:center;font-size:1.1rem;margin-top:14px;min-height:3em"></div>';
            box.onclick = function (e) {
                var b = e.target.closest('button');
                if (!b)
                    return;
                var me = +b.dataset.i, bot = Math.floor(Math.random() * 3), r = me === bot ? 0 : (me - bot + 3) % 3 === 1 ? -1 : 1;
                if (r > 0)
                    W++;
                else if (r < 0)
                    L++;
                else
                    D++;
                var bw = best('rps', W);
                $('rr').innerHTML = E[me] + ' vs ' + E[bot] + '<br><b>' + (r > 0 ? 'Kamu menang!' : r < 0 ? 'Bot menang' : 'Seri') + '</b>';
                st('Menang ' + W + ' · Kalah ' + L + ' · Seri ' + D + ' · Rekor menang: ' + (best('rps') || 0));
            };
            cleanup = function () { box.onclick = null; };
            st('Pilih salah satu.');
        }
        function tap() {
            var n = 0, t = 0, on = false, tm, T = 10;
            box.innerHTML = '<button type="button" id="tb" style="margin:0;padding:46px 0;font-size:1.4rem">Ketuk untuk mulai!</button><div id="tn" style="text-align:center;font-size:2.2rem;font-weight:900;margin-top:12px">0</div>';
            $('tb').onclick = function () { if (!on && !t) {
                on = true;
                t = Date.now();
                n = 0;
                this.textContent = 'KETUK TERUS!';
                tm = setInterval(function () { var left = T - (Date.now() - t) / 1000; if (left <= 0) {
                    clearInterval(tm);
                    on = false;
                    $('tb').textContent = 'Selesai! Main lagi';
                    var s = n;
                    best('tap', s);
                    st('Hasil: ' + s + ' ketukan (' + (s / T).toFixed(1) + '/detik). Rekor: ' + best('tap'));
                    t = 0;
                }
                else
                    st('Sisa ' + left.toFixed(1) + ' detik'); }, 100);
            }
            else if (on) {
                n++;
            } $('tn').textContent = n; };
            cleanup = function () { clearInterval(tm); };
            st('Rekor: ' + (best('tap') || 0) + ' ketukan');
        }
        function tb() {
            var n = 1 + Math.floor(Math.random() * 100), tr = 0, lo = 1, hi = 100, done = false;
            box.innerHTML = '<div style="text-align:center;font-size:1.1rem" id="tbi">Tebak angka antara 1 dan 100</div><div class="row" style="margin-top:12px"><input type="number" id="tbn" inputmode="numeric" min="1" max="100" placeholder="Angkamu"><button type="button" id="tbb" style="margin:0;width:auto;padding:0 18px">Tebak</button></div><button type="button" id="tbr" class="alt">Angka baru</button>';
            function go() {
                if (done)
                    return;
                var v = parseInt($('tbn').value, 10);
                if (!(v >= 1 && v <= 100)) {
                    st('Isi angka 1 sampai 100.');
                    return;
                }
                tr++;
                $('tbn').value = '';
                if (v === n) {
                    done = true;
                    best('tb', tr, true);
                    $('tbi').innerHTML = 'Benar! Angkanya ' + n;
                    st('Berhasil dalam ' + tr + ' tebakan. Rekor: ' + best('tb'));
                }
                else {
                    if (v < n)
                        lo = Math.max(lo, v + 1);
                    else
                        hi = Math.min(hi, v - 1);
                    $('tbi').innerHTML = (v < n ? 'Terlalu kecil' : 'Terlalu besar') + '<br><small>Rentang: ' + lo + ' – ' + hi + '</small>';
                    st('Tebakan ke-' + tr);
                }
            }
            $('tbb').onclick = go;
            $('tbn').addEventListener('keydown', function (e) { if (e.key === 'Enter')
                go(); });
            $('tbr').onclick = start;
            st('Rekor tersedikit: ' + (best('tb') || '-') + ' tebakan');
        }
        function rf() {
            var state = 0, t0 = 0, to;
            box.innerHTML = '<button type="button" id="rb" style="margin:0;padding:70px 0;font-size:1.3rem">Tekan untuk mulai</button>';
            var b = $('rb');
            b.onclick = function () {
                if (state === 0) {
                    state = 1;
                    b.textContent = 'Tunggu sampai hijau…';
                    b.style.background = '#a11';
                    to = setTimeout(function () { state = 2; t0 = Date.now(); b.textContent = 'TEKAN SEKARANG!'; b.style.background = '#1f9d55'; }, 1500 + Math.random() * 3500);
                }
                else if (state === 1) {
                    clearTimeout(to);
                    state = 0;
                    b.textContent = 'Terlalu cepat! Tekan untuk ulangi';
                    b.style.background = '';
                    st('Tunggu sampai berubah hijau.');
                }
                else {
                    var ms2 = Date.now() - t0;
                    state = 0;
                    best('rf', ms2, true);
                    b.textContent = ms2 + ' ms · Tekan untuk ulangi';
                    b.style.background = '';
                    st('Waktu reaksi: ' + ms2 + ' ms. Rekor tercepat: ' + best('rf') + ' ms');
                }
            };
            cleanup = function () { clearTimeout(to); };
            st('Rekor tercepat: ' + (best('rf') ? best('rf') + ' ms' : '-'));
        }
        function tk() {
            var sc = 0, on = false, pos = -1, t0 = 0, tm, mm, T = 30;
            box.innerHTML = '<div class="gp-g" id="tg" style="grid-template-columns:repeat(3,1fr);max-width:300px"></div><button type="button" id="ts">Mulai (30 detik)</button>';
            function draw() { $('tg').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button type="button" data-i="' + i + '" style="font-size:1.8rem">' + (i === pos ? '●' : '○') + '</button>'; }).join(''); }
            function stop() { clearInterval(tm); clearInterval(mm); on = false; pos = -1; draw(); best('tk', sc); st('Waktu habis! Skor ' + sc + '. Rekor: ' + best('tk')); $('ts').disabled = false; }
            $('tg').onclick = function (e) { var b = e.target.closest('button'); if (!b || !on)
                return; if (+b.dataset.i === pos) {
                sc++;
                pos = -1;
                draw();
                st('Skor: ' + sc);
            } };
            $('ts').onclick = function () {
                sc = 0;
                on = true;
                t0 = Date.now();
                this.disabled = true;
                draw();
                mm = setInterval(function () { var p; do {
                    p = Math.floor(Math.random() * 9);
                } while (p === pos); pos = p; draw(); }, 750);
                tm = setInterval(function () { var l = T - (Date.now() - t0) / 1000; if (l <= 0)
                    stop();
                else
                    st('Skor ' + sc + ' · Sisa ' + l.toFixed(0) + ' dtk'); }, 200);
            };
            cleanup = function () { clearInterval(tm); clearInterval(mm); };
            draw();
            st('Rekor: ' + (best('tk') || 0));
        }
        function ht() {
            var sc = 0, on = false, A = 0, Bq = 0, op = '+', t0 = 0, tm, T = 30;
            box.innerHTML = '<div id="hq" style="text-align:center;font-size:2rem;font-weight:900;margin:10px 0">Siap?</div><div class="row"><input type="number" id="ha" inputmode="numeric" placeholder="Jawaban" disabled><button type="button" id="hb" style="margin:0;width:auto;padding:0 18px" disabled>OK</button></div><button type="button" id="hs">Mulai (30 detik)</button>';
            function q() { var o = ['+', '-', '×']; op = o[Math.floor(Math.random() * 3)]; A = 1 + Math.floor(Math.random() * (op === '×' ? 12 : 60)); Bq = 1 + Math.floor(Math.random() * (op === '×' ? 12 : 40)); if (op === '-' && Bq > A) {
                var t = A;
                A = Bq;
                Bq = t;
            } $('hq').textContent = A + ' ' + op + ' ' + Bq + ' = ?'; $('ha').value = ''; $('ha').focus(); }
            function chk() { if (!on)
                return; var v = parseInt($('ha').value, 10), r = op === '+' ? A + Bq : op === '-' ? A - Bq : A * Bq; if (v === r) {
                sc++;
                st('Skor: ' + sc);
                q();
            }
            else {
                $('ha').value = '';
                $('hq').style.color = '#ff8d98';
                setTimeout(function () { $('hq').style.color = ''; }, 250);
            } }
            function end() { clearInterval(tm); on = false; $('ha').disabled = true; $('hb').disabled = true; $('hs').disabled = false; $('hq').textContent = 'Selesai!'; best('ht', sc); st('Skor ' + sc + '. Rekor: ' + best('ht')); }
            $('hb').onclick = chk;
            $('ha').addEventListener('keydown', function (e) { if (e.key === 'Enter')
                chk(); });
            $('hs').onclick = function () { sc = 0; on = true; t0 = Date.now(); this.disabled = true; $('ha').disabled = false; $('hb').disabled = false; q(); tm = setInterval(function () { var l = T - (Date.now() - t0) / 1000; if (l <= 0)
                end();
            else
                st('Skor ' + sc + ' · Sisa ' + l.toFixed(0) + ' dtk'); }, 200); };
            cleanup = function () { clearInterval(tm); };
            st('Rekor: ' + (best('ht') || 0));
        }
        wire('t-gmp', 'p-gmp');
        start();
    })();
})();
