"use strict";
(function () {
    var q = function (i) { return document.getElementById(i); };
    var SEC = q('p-ck'), TAB = q('t-ck'), CH = q('ck-chip');
    var MS = [{ d: 3, n: 'Pemanasan', e: '' }, { d: 7, n: 'Konsisten', e: '' }, { d: 14, n: 'Membara', e: '' }, { d: 30, n: 'Gigih', e: '' }, { d: 100, n: 'Legenda', e: '' }];
    var DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], C = 326.73, mem = {}, who = null, lastDay = '';
    function get(k) { try {
        var v = localStorage.getItem(k);
        return v ? JSON.parse(v) : (mem[k] || null);
    }
    catch (e) {
        return mem[k] || null;
    } }
    function set(k, v) { mem[k] = v; try {
        localStorage.setItem(k, JSON.stringify(v));
    }
    catch (e) { } }
    function del(k) { delete mem[k]; try {
        localStorage.removeItem(k);
    }
    catch (e) { } }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function nm() { var n = who !== null ? who : (q('hi') ? q('hi').textContent.replace(/^Halo,\s*/, '').trim() : ''); return n || 'Tamu'; }
    function key() { return 'ck_' + nm().toLowerCase(); }
    function load() { var s = get(key()); return (s && typeof s === 'object') ? { streak: s.streak | 0, best: s.best | 0, total: s.total | 0, last: s.last || '', days: s.days || {} } : { streak: 0, best: 0, total: 0, last: '', days: {} }; }
    function dayAgo(n) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n); }
    function render() {
        var s = load(), now = new Date(), today = ymd(now), yd = ymd(dayAgo(1));
        lastDay = today;
        var checked = !!s.last && s.last >= today, alive = s.last === yd, st = (checked || alive) ? s.streak : 0;
        var h = now.getHours(), sap = h >= 4 && h < 11 ? 'pagi' : h >= 11 && h < 15 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam';
        var hi = q('ck-hi');
        hi.textContent = '';
        var em = document.createElement('em');
        em.textContent = nm();
        hi.append('Selamat ' + sap + ', ', em);
        var ttl = 'Pendatang baru';
        MS.forEach(function (m) { if (s.best >= m.d)
            ttl = m.n; });
        q('ck-tag').textContent = ttl;
        var nx = null, pv = 0;
        MS.forEach(function (m) { if (m.d <= st)
            pv = m.d;
        else if (!nx)
            nx = m; });
        var frac = nx ? (st - pv) / (nx.d - pv) : 1;
        q('ck-fg').style.strokeDashoffset = String(C * (1 - frac));
        q('ck-n').textContent = st;
        q('ck-num').classList.toggle('on', checked);
        var nxt = nx ? (nx.d - st) + ' hari lagi menuju lencana ' + nx.n + '.' : 'Semua lencana sudah terbuka. Kamu legenda!';
        var ds;
        if (checked)
            ds = 'Sudah check-in hari ini. ' + nxt;
        else if (alive && st > 0)
            ds = 'Check-in hari ini supaya streak ' + st + ' hari tidak putus. ' + nxt;
        else if (s.best > 0)
            ds = 'Streak sempat putus. Mulai lagi hari ini, rekor terbaikmu ' + s.best + ' hari.';
        else
            ds = 'Mulai streak pertamamu hari ini. ' + nxt;
        q('ck-ds').textContent = ds;
        var go = q('ck-go');
        go.disabled = checked;
        go.textContent = checked ? '✓ Sudah check-in hari ini' : 'Check-in hari ini';
        CH.textContent = '' + st + ' hari' + (checked ? ' ✓' : '');
        CH.classList.toggle('on', checked);
        var wk = q('ck-wk');
        wk.textContent = '';
        for (var i = 6; i >= 0; i--) {
            var d = dayAgo(i), k = ymd(d), on = !!s.days[k], c = document.createElement('div');
            c.className = 'ck-d' + (on ? ' on' : '') + (i === 0 ? ' td' : '');
            var lb = document.createElement('span');
            lb.textContent = DAY[d.getDay()];
            var ic = document.createElement('i');
            ic.textContent = on ? '✓' : d.getDate();
            c.append(lb, ic);
            wk.append(c);
        }
        q('ck-s1').textContent = s.best;
        q('ck-s2').textContent = s.total;
        var mo = today.slice(0, 7);
        q('ck-s3').textContent = Object.keys(s.days).filter(function (k) { return k.slice(0, 7) === mo; }).length;
        var bd = q('ck-bd');
        bd.textContent = '';
        MS.forEach(function (m) {
            var b = document.createElement('div');
            b.className = 'ck-b' + (s.best >= m.d ? ' on' : '');
            var e = document.createElement('span');
            e.textContent = m.e;
            var t = document.createElement('b');
            t.textContent = m.n;
            var g = document.createElement('small');
            g.textContent = m.d + ' hari';
            b.append(e, t, g);
            bd.append(b);
        });
    }
    q('ck-go').onclick = function () {
        var s = load(), now = new Date(), today = ymd(now), yd = ymd(dayAgo(1));
        if (s.last && s.last >= today)
            return;
        s.streak = s.last === yd ? s.streak + 1 : 1;
        if (s.streak > s.best)
            s.best = s.streak;
        s.total++;
        s.last = today;
        s.days[today] = 1;
        var ks = Object.keys(s.days).sort();
        if (ks.length > 400)
            ks.slice(0, ks.length - 400).forEach(function (k) { delete s.days[k]; });
        set(key(), s);
        var got = MS.filter(function (m) { return m.d === s.streak; })[0];
        render();
        q('ck-msg').textContent = got ? 'Lencana ' + got.n + ' terbuka!' : 'Check-in tercatat. Streak kamu ' + s.streak + ' hari.';
        var r = q('ck-ring');
        r.classList.remove('ck-pop');
        void r.offsetWidth;
        r.classList.add('ck-pop');
    };
    var armed = 0;
    q('ck-rs').onclick = function () {
        var b = q('ck-rs');
        if (!armed) {
            armed = setTimeout(function () { armed = 0; b.textContent = 'Atur ulang data check-in'; }, 4000);
            b.textContent = 'Ketuk lagi untuk menghapus semua data check-in';
            return;
        }
        clearTimeout(armed);
        armed = 0;
        del(key());
        b.textContent = 'Atur ulang data check-in';
        q('ck-msg').textContent = 'Data check-in diatur ulang.';
        render();
    };
    document.addEventListener('hz-user', function (e) { who = (e && e.detail) || ''; render(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden)
        render(); });
    setInterval(function () { if (ymd(new Date()) !== lastDay)
        render(); }, 60000);
    function open() { TAB.click(); }
    CH.addEventListener('click', open);
    CH.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
    } });
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        q('ck-msg').textContent = '';
        render();
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-ck')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    render();
})();
