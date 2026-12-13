"use strict";
(function () {
    var M = document.querySelector('main'), bar = document.getElementById('cats');
    if (!M || !bar)
        return;
    var allBtn = bar.querySelector('[data-k=all]');
    if (!allBtn)
        return;
    var META = { vec: ['Vector', '79,195,181'], am: ['Alight Motion', '242,154,74'], util: ['Utilitas', '122,167,245'], ai: ['AI', '232,127,163'] };
    var GEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';
    var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    var navs = [].slice.call(document.querySelectorAll('nav[data-grp]')), items = [], seen = {};
    navs.forEach(function (nv) {
        [].forEach.call(nv.querySelectorAll('[role=tab]'), function (t) {
            if (!t.id || seen[t.id] || t.hidden)
                return;
            seen[t.id] = 1;
            var sp = t.querySelector('span'), raw = ((sp && sp.textContent) || t.textContent || '').trim(), sv = t.querySelector('svg'), em = null, title = raw, m = raw.match(/^([^\p{L}\p{N}]+)\s*(.+)$/u);
            if (m && !sv) {
                em = m[1].trim();
                title = m[2];
            }
            items.push({ t: t, nv: nv, g: nv.dataset.grp, title: title, svg: sv ? sv.outerHTML : null, em: em });
        });
    });
    if (!items.length || !navs.length)
        return;
    var cat = document.createElement('div');
    cat.id = 'cx';
    cat.hidden = true;
    cat.setAttribute('aria-label', 'Semua tools');
    cat.innerHTML = '<div class="cx-head"><h2>Semua tools</h2><i class="cx-line"></i><span class="cx-n">' + items.length + ' tool</span></div><div class="cx-grid"></div><button type="button" class="cx-more">' + PLUS + '<b></b><em></em></button>';
    navs[navs.length - 1].after(cat);
    var grid = cat.querySelector('.cx-grid'), more = cat.querySelector('.cx-more'), STEP = 12, shown = STEP;
    items.forEach(function (it, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cx-card';
        b.style.setProperty('--c', (META[it.g] || META.ai)[1]);
        var top = document.createElement('div');
        top.className = 'cx-top';
        var ic = document.createElement('span');
        ic.className = 'cx-ic';
        if (it.svg)
            ic.innerHTML = it.svg;
        else if (it.em)
            ic.textContent = it.em;
        else
            ic.innerHTML = GEN;
        var tg = document.createElement('span');
        tg.className = 'cx-tag';
        tg.textContent = (META[it.g] || META.ai)[0];
        top.append(ic, tg);
        var h = document.createElement('h3');
        h.className = 'cx-t';
        h.textContent = it.title;
        var ok = document.createElement('span');
        ok.className = 'cx-ok';
        ok.textContent = 'Siap';
        b.append(top, h, ok);
        b.onclick = function () { it.t.click(); setTimeout(function () { it.nv.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); };
        it.el = b;
        grid.append(b);
    });
    function render() {
        items.forEach(function (it, i) { it.el.hidden = i >= shown; it.el.style.setProperty('--i', i % STEP); });
        var left = items.length - shown;
        more.hidden = left <= 0;
        if (left > 0) {
            more.querySelector('b').textContent = 'Tampilkan ' + Math.min(STEP, left) + ' tool lagi';
            more.querySelector('em').textContent = shown + '/' + items.length;
        }
    }
    more.onclick = function () { shown += STEP; render(); };
    render();
    var was = false;
    function closeAll() { items.forEach(function (it) { var p = document.getElementById('p-' + it.t.id.slice(2)); if (p)
        p.hidden = true; it.t.setAttribute('aria-selected', 'false'); }); }
    function sync() { var on = allBtn.getAttribute('aria-pressed') === 'true'; cat.hidden = !on; if (on && !was)
        closeAll(); was = on; }
    new MutationObserver(sync).observe(bar, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    sync();
})();
