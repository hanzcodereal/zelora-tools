"use strict";
(function () {
    var G = [].slice.call(document.querySelectorAll('nav[data-grp]')), C = [].slice.call(document.querySelectorAll('#cats button'));
    var RMc = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function stg(n) {
        if (RMc)
            return;
        var bt = [].slice.call(n.querySelectorAll('[role=tab]'));
        n.classList.remove('stg');
        bt.forEach(function (b) { b.style.removeProperty('--si'); });
        void n.offsetWidth;
        bt.forEach(function (b, i) { b.style.setProperty('--si', i); });
        n.classList.add('stg');
    }
    function show(k) { G.forEach(function (n) { var was = n.hidden; n.hidden = n.dataset.grp !== k; if (!n.hidden && was)
        stg(n); }); C.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); }
    C.forEach(function (b) { b.onclick = function () { show(b.dataset.k); }; });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'), n = t && t.closest('nav[data-grp]'); if (n)
        show(n.dataset.grp); }, true);
    show('all');
    var Mc = document.querySelector('main');
    if (Mc)
        new MutationObserver(function () { if (!Mc.hidden) {
            var cur = document.querySelector('nav[data-grp]:not([hidden])');
            if (cur)
                stg(cur);
        } }).observe(Mc, { attributes: true, attributeFilter: ['hidden'] });
})();
