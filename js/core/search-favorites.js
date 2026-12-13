"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var q = $('vk-q'), res = $('vk-res'), star = $('vk-star'), favBox = $('vk-fav'), recBox = $('vk-rec');
    if (!q)
        return;
    var RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function rd(k) { try {
        var a = JSON.parse(localStorage.getItem(k) || '[]');
        return Array.isArray(a) ? a : [];
    }
    catch (e) {
        return [];
    } }
    function wr(k, v) { try {
        localStorage.setItem(k, JSON.stringify(v));
    }
    catch (e) { } }
    var FAV = rd('vk_fav'), REC = rd('vk_rec');
    function tabs() { return [].slice.call(document.querySelectorAll('nav[data-grp] [role=tab]')); }
    function byId(id) { return $(id); }
    function label(t) { return (t.getAttribute('data-name') || t.textContent).replace(/\s+/g, ' ').trim(); }
    function grp(t) { var n = t.closest('nav[data-grp]'); return n ? (n.getAttribute('aria-label') || '') : ''; }
    function norm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function active() { return document.querySelector('nav[data-grp] [role=tab][aria-selected=true]'); }
    function open(t, scroll) { if (!t)
        return; t.click(); if (scroll) {
        setTimeout(function () { var s = document.querySelector('main>section:not([hidden])'); if (s)
            s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }, 60);
    } }
    function chips(box, title, ids) {
        box.textContent = '';
        var n = 0;
        var b = document.createElement('b');
        b.textContent = title;
        box.appendChild(b);
        ids.forEach(function (id) { var t = byId(id); if (!t)
            return; n++; var c = document.createElement('button'); c.type = 'button'; c.textContent = label(t); c.onclick = function () { open(t, true); }; box.appendChild(c); });
        box.hidden = !n;
    }
    function render() { chips(favBox, '\u2B50 FAVORIT', FAV); chips(recBox, '\uD83D\uDD58 TERAKHIR', REC.filter(function (id) { return FAV.indexOf(id) < 0; }).slice(0, 5)); syncStar(); }
    function syncStar() { var a = active(), on = !!a && FAV.indexOf(a.id) >= 0; star.disabled = !a; star.setAttribute('aria-pressed', String(on)); star.innerHTML = on ? '★' : '☆'; star.style.color = on ? '#ffc933' : ''; star.title = on ? 'Lepas dari favorit' : 'Sematkan tool yang sedang dibuka'; }
    function toggle(id) { var i = FAV.indexOf(id); if (i >= 0)
        FAV.splice(i, 1);
    else
        FAV.unshift(id); FAV = FAV.slice(0, 12); wr('vk_fav', FAV); render(); if (!res.hidden)
        find(); }
    star.onclick = function () { var a = active(); if (a)
        toggle(a.id); };
    function find() {
        var v = norm(q.value).trim();
        res.textContent = '';
        if (!v) {
            res.hidden = true;
            return;
        }
        var w = v.split(/\s+/), out = tabs().filter(function (t) { var h = norm(label(t) + ' ' + grp(t) + ' ' + (t.getAttribute('data-kw') || '')); return w.every(function (x) { return h.indexOf(x) >= 0; }); });
        out.sort(function (a, b) { var x = norm(label(a)).indexOf(v) === 0 ? 0 : 1, y = norm(label(b)).indexOf(v) === 0 ? 0 : 1; return x - y; });
        res.hidden = false;
        if (!out.length) {
            var d = document.createElement('div');
            d.className = 'vkf-none';
            d.textContent = 'Tidak ada tool yang cocok. Coba kata lain.';
            res.appendChild(d);
            return;
        }
        out.slice(0, 10).forEach(function (t) {
            var r = document.createElement('div');
            r.className = 'vkf-it';
            var g = document.createElement('button');
            g.type = 'button';
            g.className = 'go';
            g.innerHTML = '<span></span><small></small>';
            g.firstChild.textContent = label(t);
            g.lastChild.textContent = grp(t);
            g.onclick = function () { q.value = ''; res.hidden = true; res.textContent = ''; open(t, true); };
            var s = document.createElement('button');
            s.type = 'button';
            s.className = 'st';
            var on = FAV.indexOf(t.id) >= 0;
            s.setAttribute('aria-pressed', String(on));
            s.setAttribute('aria-label', on ? 'Lepas favorit' : 'Jadikan favorit');
            s.innerHTML = on ? '★' : '☆';
            s.onclick = function () { toggle(t.id); };
            r.appendChild(g);
            r.appendChild(s);
            res.appendChild(r);
        });
    }
    q.addEventListener('input', find);
    q.addEventListener('keydown', function (e) { if (e.key === 'Escape') {
        q.value = '';
        find();
    }
    else if (e.key === 'Enter') {
        var f = res.querySelector('.go');
        if (f) {
            e.preventDefault();
            f.click();
        }
    } });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('nav[data-grp] [role=tab]');
        if (t && t.id) {
            REC = [t.id].concat(REC.filter(function (x) { return x !== t.id; })).slice(0, 8);
            wr('vk_rec', REC);
            setTimeout(render, 30);
        }
        else if (!e.target.closest('#vk-find'))
            res.hidden = true;
        if (t)
            setTimeout(syncStar, 30);
    }, true);
    render();
})();
