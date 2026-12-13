"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-pw'), TAB = $('t-pw'), last = '';
    var SET = { up: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lo: 'abcdefghijklmnopqrstuvwxyz', nu: '0123456789', sy: '!@#$%^&*()-_=+[]{};:,.?/~' };
    var MIRIP = /[O0Il1|]/g;
    function rnd(n) { var m = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do {
        crypto.getRandomValues(a);
    } while (a[0] >= m); return a[0] % n; }
    function gen() {
        var L = +$('pw-len').value, pools = [];
        ['up', 'lo', 'nu', 'sy'].forEach(function (k) { if ($('pw-' + k).checked) {
            var t = SET[k];
            if ($('pw-am').checked)
                t = t.replace(MIRIP, '');
            if (t)
                pools.push(t);
        } });
        if (!pools.length) {
            $('pw-out').textContent = 'Pilih minimal satu jenis karakter';
            $('pw-st').textContent = '';
            $('pw-bar').style.width = '0';
            last = '';
            return;
        }
        var all = pools.join(''), r = [];
        pools.forEach(function (p) { r.push(p[rnd(p.length)]); });
        while (r.length < L)
            r.push(all[rnd(all.length)]);
        r = r.slice(0, Math.max(L, pools.length));
        for (var i = r.length - 1; i > 0; i--) {
            var j = rnd(i + 1), t = r[i];
            r[i] = r[j];
            r[j] = t;
        }
        last = r.join('');
        $('pw-out').textContent = last;
        kuat(last.length, all.length);
        $('pw-copy').textContent = 'Salin';
    }
    function kuat(l, n) {
        var bit = l * Math.log2(n), a, w, c;
        if (bit < 40) {
            a = 'Lemah';
            w = 25;
            c = '#ff453a';
        }
        else if (bit < 60) {
            a = 'Cukup';
            w = 50;
            c = '#ff9f0a';
        }
        else if (bit < 80) {
            a = 'Kuat';
            w = 75;
            c = '#ffd60a';
        }
        else {
            a = 'Sangat kuat';
            w = 100;
            c = '#30d158';
        }
        $('pw-bar').style.width = w + '%';
        $('pw-bar').style.background = c;
        $('pw-st').textContent = a + ' · ±' + Math.round(bit) + ' bit entropi';
    }
    $('pw-len').addEventListener('input', function () { $('pw-lv').textContent = this.value; gen(); });
    ['up', 'lo', 'nu', 'sy', 'am'].forEach(function (k) { $('pw-' + k).addEventListener('change', gen); });
    $('pw-go').onclick = gen;
    $('pw-copy').onclick = function () {
        var b = this;
        if (!last)
            return;
        function ok() { b.textContent = 'Tersalin ✓'; }
        function fb() { var t = document.createElement('textarea'); t.value = last; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try {
            document.execCommand('copy') ? ok() : b.textContent = 'Gagal menyalin';
        }
        catch (e) {
            b.textContent = 'Gagal menyalin';
        } t.remove(); }
        if (navigator.clipboard && window.isSecureContext)
            navigator.clipboard.writeText(last).then(ok, fb);
        else
            fb();
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        if (!last)
            gen();
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-pw')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
