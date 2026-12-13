"use strict";
(function () {
    var KEY = 'vk_theme', root = document.documentElement;
    var ICON = {
        light: '<svg class="vk-sun" viewBox="0 0 24 24" aria-hidden="true"><circle class="vk-core" cx="12" cy="12" r="4"/><g class="vk-rays"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg>',
        dark: '<svg class="vk-moon" viewBox="0 0 24 24" aria-hidden="true"><path class="vk-crescent" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
    };
    function current() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
    function build(box) {
        box.setAttribute('role', 'radiogroup');
        box.setAttribute('aria-label', 'Tema tampilan');
        box.textContent = '';
        [['light', 'Tema terang'], ['dark', 'Tema gelap']].forEach(function (o) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'vk-o';
            b.dataset.t = o[0];
            b.setAttribute('role', 'radio');
            b.setAttribute('aria-label', o[1]);
            b.title = o[1];
            b.innerHTML = ICON[o[0]];
            box.append(b);
        });
    }
    function sync() {
        var t = current();
        [].forEach.call(document.querySelectorAll('.vk-sw'), function (sw) {
            sw.setAttribute('data-v', t);
            [].forEach.call(sw.querySelectorAll('.vk-o'), function (b) {
                var on = b.dataset.t === t;
                b.setAttribute('aria-checked', on ? 'true' : 'false');
                b.tabIndex = on ? 0 : -1;
            });
        });
        var m = document.querySelector('meta[name=theme-color]');
        if (m)
            m.content = t === 'light' ? '#eef3fc' : '#03060f';
    }
    function paint(t) {
        root.dataset.theme = t;
        sync();
        document.dispatchEvent(new CustomEvent('vk-theme', { detail: t }));
    }
    function choose(t, x, y) {
        if (t === current())
            return;
        try {
            localStorage.setItem(KEY, t);
        }
        catch (e) { }
        var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (calm) {
            paint(t);
            return;
        }
        if (!document.startViewTransition) {
            root.classList.add('vk-fade');
            paint(t);
            setTimeout(function () { root.classList.remove('vk-fade'); }, 520);
            return;
        }
        var vt = document.startViewTransition(function () { paint(t); });
        vt.ready.then(function () {
            var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 680, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' });
        }).catch(function () { });
    }
    [].forEach.call(document.querySelectorAll('[data-vk]'), build);
    sync();
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.vk-o');
        if (!b)
            return;
        var r = b.getBoundingClientRect();
        choose(b.dataset.t, r.left + r.width / 2, r.top + r.height / 2);
    });
    document.addEventListener('keydown', function (e) {
        var sw = e.target.closest && e.target.closest('.vk-sw');
        if (!sw)
            return;
        var k = e.key, t = null;
        if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'Home')
            t = 'light';
        else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'End')
            t = 'dark';
        if (!t)
            return;
        e.preventDefault();
        var b = sw.querySelector('.vk-o[data-t=' + t + ']'), r = b.getBoundingClientRect();
        choose(t, r.left + r.width / 2, r.top + r.height / 2);
        b.focus();
    });
    addEventListener('storage', function (e) {
        if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark') && e.newValue !== current())
            paint(e.newValue);
    });
    window.vkTheme = { get: current, set: function (t) { if (t === 'light' || t === 'dark') {
            var r = (document.getElementById('vk-theme') || document.body).getBoundingClientRect();
            choose(t, r.left + r.width / 2, r.top + r.height / 2);
        } } };
})();
