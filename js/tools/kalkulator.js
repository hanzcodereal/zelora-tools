"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-calc'), TAB = $('t-calc');
    if (!SEC || !TAB)
        return;
    var inp = $('kc-in'), deg = false, ans = 0, cur = null, HK = 'vk_calc_his';
    function rd() { try {
        var a = JSON.parse(localStorage.getItem(HK) || '[]');
        return Array.isArray(a) ? a : [];
    }
    catch (e) {
        return [];
    } }
    function wr(v) { try {
        localStorage.setItem(HK, JSON.stringify(v));
    }
    catch (e) { } }
    var HIS = rd();
    function prep(s) {
        s = String(s).toLowerCase().replace(/\u00a0/g, ' ').trim();
        s = s.replace(/π/g, 'pi').replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/\*\*/g, '^');
        s = s.replace(/\b(berapa(kah)?|hasil(nya)?|hitung(lah)?|tolong|sama dengan)\b/g, ' ').replace(/[=?]+\s*$/, '').trim();
        s = s.replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g, function (m) { return m.replace(/\./g, ''); });
        s = s.replace(/(\d),(\d)/g, '$1.$2');
        var N = '(\\d+(?:\\.\\d+)?)', P = '\\s*(?:%|persen)\\s*dari\\s*';
        s = s.replace(new RegExp('diskon\\s*' + N + P + N, 'g'), '($2-($1/100)*$2)');
        s = s.replace(new RegExp('(?:ppn|pajak)\\s*' + N + P + N, 'g'), '($2+($1/100)*$2)');
        s = s.replace(new RegExp(N + P, 'g'), '($1/100)*');
        s = s.replace(/(\d)\s*x\s*(?=[\d(.])/g, '$1*').replace(/\)\s*x\s*(?=[\d(.])/g, ')*');
        s = s.replace(/\bakar\s*(?:kuadrat\s*)?(?:dari\s*)?/g, 'sqrt ').replace(/\bakar\s*kubik\s*(?:dari\s*)?/g, 'cbrt ');
        s = s.replace(/(\d+(?:\.\d+)?)\s*kuadrat\b/g, '($1)^2').replace(/(\d+(?:\.\d+)?)\s*kubik\b/g, '($1)^3');
        s = s.replace(/\bpangkat\b/g, '^').replace(/\b(?:di)?kali\b/g, '*').replace(/\b(?:di)?bagi\b/g, '/').replace(/\b(?:di)?tambah\b|\bplus\b/g, '+').replace(/\b(?:di)?kurang(?:i)?\b|\bminus\b/g, '-').replace(/\bpersen\b/g, '%');
        s = s.replace(/:/g, '/');
        return s.trim();
    }
    function tok(s) {
        var T = [], i = 0, m;
        while (i < s.length) {
            var c = s[i];
            if (c === ' ') {
                i++;
                continue;
            }
            if ((m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)))) {
                T.push({ t: 'n', v: parseFloat(m[1]) });
                i += m[1].length;
                continue;
            }
            if ((m = /^[a-z]+/.exec(s.slice(i)))) {
                T.push({ t: 'i', v: m[0] });
                i += m[0].length;
                continue;
            }
            if ('+-*/^%!(),;'.indexOf(c) >= 0) {
                T.push({ t: 'o', v: c });
                i++;
                continue;
            }
            throw new Error('fmt');
        }
        return T;
    }
    function fact(n) { if (n < 0 || n !== Math.floor(n) || n > 170)
        throw new Error('dom'); var r = 1; for (var i = 2; i <= n; i++)
        r *= i; return r; }
    function run(src) {
        var T = tok(src), i = 0;
        function pk() { return T[i]; }
        function isO(v) { return pk() && pk().t === 'o' && pk().v === v; }
        function expr() { var r = term(); while (isO('+') || isO('-')) {
            var op = T[i++].v, t = term(), b = t.pct ? r.v * t.v : t.v;
            r = { v: op === '+' ? r.v + b : r.v - b, pct: false };
        } return r; }
        function term() {
            var r = unary();
            for (;;) {
                var x = pk();
                if (!x)
                    break;
                if (x.t === 'o' && (x.v === '*' || x.v === '/')) {
                    i++;
                    var t = unary();
                    if (x.v === '*')
                        r = { v: r.v * t.v, pct: false };
                    else {
                        if (t.v === 0)
                            throw new Error('nol');
                        r = { v: r.v / t.v, pct: false };
                    }
                }
                else if ((x.t === 'o' && x.v === '(') || x.t === 'i') {
                    var t2 = unary();
                    r = { v: r.v * t2.v, pct: false };
                }
                else
                    break;
            }
            return r;
        }
        function unary() { if (isO('-')) {
            i++;
            var u = unary();
            return { v: -u.v, pct: false };
        } if (isO('+')) {
            i++;
            return unary();
        } return power(); }
        function power() { var b = post(); if (isO('^')) {
            i++;
            var e = unary();
            return { v: Math.pow(b.v, e.v), pct: false };
        } return b; }
        function post() { var p = prim(); for (;;) {
            if (isO('!')) {
                i++;
                p = { v: fact(p.v), pct: false };
            }
            else if (isO('%')) {
                i++;
                p = { v: p.v / 100, pct: true };
            }
            else
                break;
        } return p; }
        function fn(n, x) {
            var d = deg ? Math.PI / 180 : 1;
            switch (n) {
                case 'sqrt':
                    if (x < 0)
                        throw new Error('dom');
                    return Math.sqrt(x);
                case 'cbrt': return Math.cbrt(x);
                case 'abs': return Math.abs(x);
                case 'sin': return Math.sin(x * d);
                case 'cos': return Math.cos(x * d);
                case 'tan': return Math.tan(x * d);
                case 'asin': return Math.asin(x) / d;
                case 'acos': return Math.acos(x) / d;
                case 'atan': return Math.atan(x) / d;
                case 'log':
                    if (x <= 0)
                        throw new Error('dom');
                    return Math.log10(x);
                case 'ln':
                    if (x <= 0)
                        throw new Error('dom');
                    return Math.log(x);
                case 'exp': return Math.exp(x);
                case 'round': return Math.round(x);
                case 'floor': return Math.floor(x);
                case 'ceil': return Math.ceil(x);
                case 'fact': return fact(x);
            }
            throw new Error('fmt');
        }
        var FN = 'sqrt cbrt abs sin cos tan asin acos atan log ln exp round floor ceil fact'.split(' ');
        function prim() {
            var x = T[i++];
            if (!x)
                throw new Error('fmt');
            if (x.t === 'n')
                return { v: x.v, pct: false };
            if (x.t === 'o' && x.v === '(') {
                var e = expr();
                if (!isO(')'))
                    throw new Error('fmt');
                i++;
                return { v: e.v, pct: false };
            }
            if (x.t === 'i') {
                if (x.v === 'pi')
                    return { v: Math.PI, pct: false };
                if (x.v === 'e')
                    return { v: Math.E, pct: false };
                if (x.v === 'ans')
                    return { v: ans, pct: false };
                if (FN.indexOf(x.v) >= 0) {
                    var a;
                    if (isO('(')) {
                        i++;
                        a = expr();
                        if (!isO(')'))
                            throw new Error('fmt');
                        i++;
                    }
                    else
                        a = post();
                    return { v: fn(x.v, a.v), pct: false };
                }
            }
            throw new Error('fmt');
        }
        var r = expr();
        if (i < T.length)
            throw new Error('fmt');
        var v = r.v;
        if (typeof v !== 'number' || isNaN(v))
            throw new Error('dom');
        if (!isFinite(v))
            throw new Error('nol');
        return Number(v.toPrecision(12));
    }
    function fmt(x) {
        var a = Math.abs(x);
        if (a !== 0 && (a >= 1e15 || a < 1e-9))
            return x.toExponential(8).replace(/\.?0+e/, 'e').replace('.', ',');
        return x.toLocaleString('id-ID', { maximumFractionDigits: 10 });
    }
    var SA = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    function tri(n) {
        if (n < 12)
            return SA[n];
        if (n < 20)
            return SA[n - 10] + ' belas';
        if (n < 100)
            return SA[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + SA[n % 10] : '');
        if (n < 200)
            return 'seratus' + (n % 100 ? ' ' + tri(n % 100) : '');
        if (n < 1000)
            return SA[Math.floor(n / 100)] + ' ratus' + (n % 100 ? ' ' + tri(n % 100) : '');
        if (n < 2000)
            return 'seribu' + (n % 1000 ? ' ' + tri(n % 1000) : '');
        return '';
    }
    function say(n) {
        if (n === 0)
            return 'nol';
        var U = [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']], o = [];
        U.forEach(function (u) { if (n >= u[0]) {
            var q = Math.floor(n / u[0]);
            n = n % u[0];
            o.push((u[1] === 'ribu' && q === 1) ? 'seribu' : say(q) + ' ' + u[1]);
        } });
        if (n > 0)
            o.push(tri(n));
        return o.join(' ').replace(/\s+/g, ' ').trim();
    }
    function terbilang(x) {
        if (!isFinite(x) || Math.abs(x) >= 1e15)
            return '';
        var neg = x < 0 ? 'minus ' : '';
        x = Math.abs(x);
        var ip = Math.floor(x), fr = String(Number(x.toFixed(6))).split('.')[1] || '';
        var t = neg + say(ip);
        if (fr) {
            t += ' koma ' + fr.split('').map(function (d) { return d === '0' ? 'nol' : SA[+d]; }).join(' ');
        }
        return t;
    }
    var R = $('kc-res'), EX = $('kc-ex'), TB = $('kc-tb');
    var MSG = { fmt: 'Soal belum bisa dibaca', nol: 'Tidak bisa dibagi nol', dom: 'Angka di luar jangkauan' };
    function calc(commit) {
        var v = inp.value.trim();
        R.className = '';
        if (!v) {
            R.textContent = '0';
            EX.textContent = '';
            TB.textContent = '';
            cur = null;
            return;
        }
        var e = prep(v);
        try {
            var r = run(e);
            cur = r;
            R.textContent = fmt(r);
            EX.textContent = e !== v.toLowerCase() ? 'Dibaca: ' + e.replace(/\*/g, '×').replace(/\//g, '÷') : '';
            TB.textContent = terbilang(r);
            if (commit) {
                HIS = [{ e: v, r: r }].concat(HIS.filter(function (h) { return h.e !== v; })).slice(0, 30);
                wr(HIS);
                ans = r;
                hist();
            }
        }
        catch (x) {
            cur = null;
            TB.textContent = '';
            EX.textContent = '';
            if (commit) {
                R.className = 'err';
                R.textContent = MSG[x.message] || MSG.fmt;
            }
        }
    }
    function hist() {
        var b = $('kc-his');
        b.textContent = '';
        HIS.forEach(function (h) {
            var x = document.createElement('button');
            x.type = 'button';
            var s = document.createElement('span');
            s.textContent = h.e;
            x.appendChild(s);
            x.appendChild(document.createTextNode('= ' + fmt(h.r)));
            x.onclick = function () { inp.value = String(h.r).replace('.', ','); calc(false); };
            b.appendChild(x);
        });
    }
    function ins(t) { var a = inp.selectionStart, b = inp.selectionEnd; if (a == null) {
        inp.value += t;
    }
    else {
        inp.value = inp.value.slice(0, a) + t + inp.value.slice(b);
        var p = a + t.length;
        inp.setSelectionRange(p, p);
    } calc(false); }
    $('kc-fn').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.id === 'kc-deg')
        return; ins(b.dataset.i); });
    $('kc-pad').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b)
            return;
        if (b.dataset.i != null)
            return ins(b.dataset.i);
        if (b.dataset.a === 'ac') {
            inp.value = '';
            calc(false);
        }
        else if (b.dataset.a === 'bs') {
            var a = inp.selectionStart;
            if (a == null || a === 0) {
                inp.value = inp.value.slice(0, -1);
            }
            else {
                inp.value = inp.value.slice(0, a - 1) + inp.value.slice(inp.selectionEnd);
                inp.setSelectionRange(a - 1, a - 1);
            }
            calc(false);
        }
        else if (b.dataset.a === 'eq') {
            calc(true);
            if (cur !== null) {
                inp.value = String(cur).replace('.', ',');
            }
        }
    });
    inp.addEventListener('input', function () { calc(false); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') {
        e.preventDefault();
        calc(true);
        if (cur !== null)
            inp.value = String(cur).replace('.', ',');
    } });
    $('kc-deg').onclick = function () { deg = !deg; this.setAttribute('aria-pressed', String(deg)); this.textContent = deg ? 'DEG' : 'RAD'; calc(false); };
    $('kc-deg').textContent = 'RAD';
    $('kc-cl').onclick = function () { HIS = []; wr(HIS); hist(); };
    $('kc-cp').onclick = function () {
        var b = this;
        if (cur === null)
            return;
        var t = String(cur);
        function ok() { b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = 'Salin hasil'; }, 1400); }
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
    };
    var UN = {
        'Panjang': { m: 1, km: 1000, cm: .01, mm: .001, 'mil': 1609.344, yard: .9144, kaki: .3048, inci: .0254 },
        'Berat': { kg: 1, g: .001, mg: 1e-6, ton: 1000, pon: .45359237, ons: .028349523 },
        'Luas': { 'm²': 1, 'km²': 1e6, hektar: 1e4, are: 100, acre: 4046.8564224, 'cm²': 1e-4 },
        'Volume': { liter: 1, mL: .001, 'm³': 1000, galon: 3.785411784, cangkir: .2365882365 },
        'Waktu': { detik: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800, tahun: 31557600 },
        'Kecepatan': { 'm/s': 1, 'km/jam': 1 / 3.6, mph: .44704, knot: .514444 },
        'Data': { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
        'Suhu': { '°C': 1, '°F': 1, 'K': 1 }
    };
    var K = $('uc-k'), A = $('uc-a'), B = $('uc-b'), V = $('uc-v'), RR = $('uc-r');
    Object.keys(UN).forEach(function (k) { var o = document.createElement('option'); o.value = o.textContent = k; K.appendChild(o); });
    function fill() { var u = Object.keys(UN[K.value]); [A, B].forEach(function (s, j) { s.textContent = ''; u.forEach(function (n) { var o = document.createElement('option'); o.value = o.textContent = n; s.appendChild(o); }); s.selectedIndex = Math.min(j, u.length - 1); }); conv(); }
    function conv() {
        var x = parseFloat(String(V.value).replace(',', '.'));
        if (isNaN(x)) {
            RR.textContent = '-';
            return;
        }
        var k = K.value, r;
        if (k === 'Suhu') {
            var c = A.value === '°C' ? x : A.value === '°F' ? (x - 32) * 5 / 9 : x - 273.15;
            r = B.value === '°C' ? c : B.value === '°F' ? c * 9 / 5 + 32 : c + 273.15;
        }
        else
            r = x * UN[k][A.value] / UN[k][B.value];
        RR.textContent = fmt(Number(r.toPrecision(12))) + ' ' + B.value;
    }
    K.onchange = fill;
    [A, B].forEach(function (s) { s.onchange = conv; });
    V.addEventListener('input', conv);
    fill();
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        hist();
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-calc')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    window.__vkCalc = { prep: prep, run: run, terbilang: terbilang };
})();
