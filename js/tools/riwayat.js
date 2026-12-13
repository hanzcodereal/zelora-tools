"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-his'), TAB = $('t-his');
    if (!SEC || !TAB)
        return;
    var MAX_N = 30, MAX_ONE = 25 * 1048576, MAX_ALL = 120 * 1048576, DB = null, urls = [];
    function on() { try {
        return localStorage.getItem('vk_hist_off') !== '1';
    }
    catch (e) {
        return true;
    } }
    function open() {
        return new Promise(function (res) {
            if (DB)
                return res(DB);
            if (!window.indexedDB)
                return res(null);
            try {
                var r = indexedDB.open('vk_hist', 1);
                r.onupgradeneeded = function () { r.result.createObjectStore('items', { keyPath: 'id', autoIncrement: true }); };
                r.onsuccess = function () { DB = r.result; res(DB); };
                r.onerror = function () { res(null); };
            }
            catch (e) {
                res(null);
            }
        });
    }
    function all() { return open().then(function (d) { return d ? new Promise(function (res) { var q = d.transaction('items').objectStore('items').getAll(); q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { res([]); }; }) : []; }); }
    function put(it) { return open().then(function (d) { return d ? new Promise(function (res) { var t = d.transaction('items', 'readwrite'); t.objectStore('items').add(it); t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; }) : false; }); }
    function del(ids) { return open().then(function (d) { return d ? new Promise(function (res) { var t = d.transaction('items', 'readwrite'), o = t.objectStore('items'); ids.forEach(function (i) { o.delete(i); }); t.oncomplete = function () { res(); }; t.onerror = function () { res(); }; }) : 0; }); }
    function trim() { return all().then(function (a) { a.sort(function (x, y) { return y.time - x.time; }); var tot = 0, rm = []; a.forEach(function (x, i) { tot += x.size; if (i >= MAX_N || tot > MAX_ALL)
        rm.push(x.id); }); return rm.length ? del(rm) : 0; }); }
    function fsz(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
    var last = { n: '', s: 0, t: 0 };
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[download]');
        if (!a || a.hasAttribute('data-vk-nohist') || !on())
            return;
        var h = a.href || '';
        if (!/^(blob:|data:)/.test(h))
            return;
        var name = a.getAttribute('download') || 'file';
        fetch(h).then(function (r) { return r.blob(); }).then(function (b) {
            if (!b || !b.size || b.size > MAX_ONE)
                return;
            var now = Date.now();
            if (last.n === name && last.s === b.size && now - last.t < 3000)
                return;
            last = { n: name, s: b.size, t: now };
            return put({ name: name, type: b.type || '', size: b.size, time: now, blob: b }).then(trim).then(function () { if (!SEC.hidden)
                render(); });
        }).catch(function () { });
    }, true);
    function ago(t) { var d = (Date.now() - t) / 1000; if (d < 60)
        return 'baru saja'; if (d < 3600)
        return Math.floor(d / 60) + ' menit lalu'; if (d < 86400)
        return Math.floor(d / 3600) + ' jam lalu'; return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
    function icon(t, n) { if (/svg|xml/.test(t) || /\.(svg|xml)$/i.test(n))
        return 'SVG'; if (/video/.test(t))
        return 'VID'; if (/json|text|zip|pdf/.test(t))
        return 'DOC'; return 'FILE'; }
    function render() {
        var L = $('hs-l');
        urls.forEach(function (u) { URL.revokeObjectURL(u); });
        urls = [];
        all().then(function (a) {
            L.textContent = '';
            a.sort(function (x, y) { return y.time - x.time; });
            $('hs-clr').hidden = !a.length;
            var tot = a.reduce(function (s, x) { return s + x.size; }, 0);
            $('hs-i').textContent = a.length ? a.length + ' file · ' + fsz(tot) + ' (maks ' + MAX_N + ' file terakhir)' : '';
            if (!a.length) {
                var d = document.createElement('div');
                d.className = 'hs-em';
                d.textContent = 'Belum ada riwayat. Unduh hasil dari tool apa pun dan akan muncul di sini.';
                L.appendChild(d);
                return;
            }
            a.forEach(function (x) {
                var r = document.createElement('div');
                r.className = 'hs-it';
                var th = document.createElement('div');
                th.className = 'hs-th';
                if (/^image\//.test(x.type) && x.type !== 'image/svg+xml') {
                    var u = URL.createObjectURL(x.blob);
                    urls.push(u);
                    th.style.backgroundImage = 'url("' + u + '")';
                }
                else
                    th.textContent = icon(x.type, x.name);
                var i = document.createElement('div');
                i.className = 'hs-in';
                var b = document.createElement('b');
                b.textContent = x.name;
                var sm = document.createElement('small');
                sm.textContent = fsz(x.size) + ' · ' + ago(x.time);
                i.appendChild(b);
                i.appendChild(sm);
                var bt = document.createElement('div');
                bt.className = 'hs-bt';
                var dl = document.createElement('button');
                dl.type = 'button';
                dl.textContent = 'Unduh';
                dl.onclick = function () { var u = URL.createObjectURL(x.blob), an = document.createElement('a'); an.href = u; an.download = x.name; an.setAttribute('data-vk-nohist', '1'); document.body.appendChild(an); an.click(); an.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 8000); };
                var rm = document.createElement('button');
                rm.type = 'button';
                rm.className = 'alt';
                rm.textContent = 'Hapus';
                rm.onclick = function () { del([x.id]).then(render); };
                bt.appendChild(dl);
                bt.appendChild(rm);
                r.appendChild(th);
                r.appendChild(i);
                r.appendChild(bt);
                L.appendChild(r);
            });
        });
    }
    $('hs-on').checked = on();
    $('hs-on').onchange = function () { try {
        localStorage.setItem('vk_hist_off', this.checked ? '0' : '1');
    }
    catch (e) { } };
    $('hs-clr').onclick = function () { all().then(function (a) { return del(a.map(function (x) { return x.id; })); }).then(render); };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
        render();
    });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === 't-his')
        return; SEC.hidden = true; TAB.setAttribute('aria-selected', 'false'); }, true);
})();
