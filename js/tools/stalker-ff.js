"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-ff'), TAB = $('t-ff'), raw = '', KEY = 'ff_api_url', busy = false;
    var DEFAULT_API = 'https://api.nexadev.my.id/api/ff?id={uid}';
    try {
        $('ff-a').value = localStorage.getItem(KEY) || DEFAULT_API;
    }
    catch (e) {
        $('ff-a').value = DEFAULT_API;
    }
    function say(t) { $('ff-s').textContent = t; }
    function nice(k) { return String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-.]+/g, ' ').replace(/^\w/, function (c) { return c.toUpperCase(); }); }
    function flat(v, pre, out, d) {
        if (v === null || v === undefined || v === '')
            return;
        if (typeof v === 'object' && d < 4) {
            if (Array.isArray(v)) {
                v.slice(0, 30).forEach(function (x, i) { flat(x, pre + (pre ? ' ' : '') + (i + 1), out, d + 1); });
            }
            else
                Object.keys(v).forEach(function (k) { flat(v[k], pre ? pre + ' › ' + nice(k) : nice(k), out, d + 1); });
            return;
        }
        out.push([pre, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
    }
    function isImg(v) { return /^https?:\/\/\S+\.(png|jpe?g|webp|gif)(\?\S*)?$/i.test(v); }
    function showRaw(data) {
        var o = $('ff-o');
        o.textContent = '';
        var root = data;
        ['result', 'data', 'response'].forEach(function (k) { if (root && typeof root === 'object' && !Array.isArray(root) && root[k] && typeof root[k] === 'object')
            root = root[k]; });
        var rows = [];
        flat(root, '', rows, 0);
        if (!rows.length) {
            say('API membalas, tapi tidak ada data untuk UID ini.');
            return;
        }
        var box = document.createElement('div');
        box.style.cssText = 'border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel2);margin-top:14px';
        rows.forEach(function (r, i) {
            var row = document.createElement('div');
            row.style.cssText = 'display:flex;gap:12px;justify-content:space-between;align-items:center;padding:10px 14px;font-size:.88rem;' + (i ? 'border-top:1px solid var(--line)' : '');
            var k = document.createElement('span');
            k.style.cssText = 'color:var(--soft);flex:none;max-width:45%';
            k.textContent = r[0];
            var v;
            if (isImg(r[1])) {
                v = document.createElement('img');
                v.src = r[1];
                v.alt = r[0];
                v.referrerPolicy = 'no-referrer';
                v.style.cssText = 'max-width:56px;max-height:56px;border-radius:10px';
            }
            else {
                v = document.createElement('span');
                v.style.cssText = 'text-align:right;font-weight:600;overflow-wrap:anywhere';
                v.textContent = r[1];
            }
            row.append(k, v);
            box.append(row);
        });
        o.append(box);
        o.hidden = false;
        $('ff-cp').hidden = false;
        say('Selesai ✓');
    }
    function mk(t, css, txt) { var n = document.createElement(t); if (css)
        n.style.cssText = css; if (txt !== undefined && txt !== null)
        n.textContent = txt; return n; }
    function pic(u, sz) { if (!/^https?:\/\//i.test(u || ''))
        return null; var i = mk('img', 'width:' + sz + 'px;height:' + sz + 'px;object-fit:contain;border-radius:10px;background:rgba(127,127,127,.12)'); i.src = u; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.onerror = function () { i.remove(); }; return i; }
    function num(v) { return v === null || v === undefined ? '-' : Number(v).toLocaleString('id-ID'); }
    function dl(u, name, btn) {
        var t = btn.textContent;
        btn.textContent = 'Mengunduh...';
        fetch(u, { mode: 'cors' }).then(function (r) { if (!r.ok)
            throw 0; return r.blob(); }).then(function (b) {
            var a = document.createElement('a'), o = URL.createObjectURL(b);
            a.href = o;
            a.download = name + '.png';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(o); }, 4000);
            btn.textContent = 'Tersimpan ✓';
        }).catch(function () { window.open(u, '_blank', 'noopener'); btn.textContent = 'Dibuka di tab baru (tahan gambar → simpan)'; }).then(function () { setTimeout(function () { btn.textContent = t; }, 3500); });
    }
    function tile(u, label, name) {
        var im = pic(u, 104);
        if (!im)
            return null;
        var d = mk('div', 'display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border:1px solid var(--line);border-radius:14px;flex:1;min-width:120px');
        var b = mk('button', 'margin:0;padding:8px 12px;font-size:.8rem', 'Unduh');
        b.className = 'alt';
        b.onclick = function () { dl(u, name, b); };
        d.append(im, mk('div', 'font-size:.8rem;font-weight:600;text-align:center', label), b);
        return d;
    }
    function aset(f) { return f && !/^https?:/i.test(f) ? 'https://adenpedia.my.id/update01/images/avatar/' + f : f; }
    function show(data) {
        var P = data && data.profile;
        if (!P) {
            showRaw(data);
            return;
        }
        var o = $('ff-o');
        o.textContent = '';
        var A = P.avatar || {}, D = P.dates || {}, R = P.ranks || {}, C = P.clan, E = P.estimate || {}, AS = P.assets || {}, br = R.br || {}, cs = R.cs || {};
        var card = mk('div', 'margin-top:14px;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel2)');
        var top = mk('div', 'display:flex;gap:14px;align-items:center;padding:16px;background:linear-gradient(135deg,rgba(255,45,70,.18),transparent)');
        var av = pic(A.url, 72);
        if (av) {
            av.style.borderRadius = '16px';
            top.append(av);
        }
        var nm = mk('div', 'min-width:0;flex:1');
        nm.append(mk('div', 'font-weight:800;font-size:1.15rem;overflow-wrap:anywhere', P.nickname || '-'), mk('div', 'color:var(--soft);font-size:.82rem', 'UID ' + (P.uid || data.uid) + ' · ' + (P.server || P.region || '-')));
        var chips = mk('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px');
        [['Lv.' + num(P.level)], ['' + (P.likesText || num(P.likes))], P.prime ? ['Prime ' + P.prime.level] : null, P.verified ? ['Verified'] : null].forEach(function (c) { if (c)
            chips.append(mk('span', 'font-size:.74rem;padding:3px 10px;border-radius:99px;border:1px solid var(--line)', c[0])); });
        nm.append(chips);
        top.append(nm);
        card.append(top);
        var rows = [
            ['EXP', num(P.exp)], ['Season', P.seasonId], ['Versi', P.releaseVersion],
            ['BR Rank', (br.pointsText || num(br.points)) + ' pts' + (br.tier ? ' · ' + br.tier : '')],
            ['CS Rank', (cs.tier || '-') + (cs.star != null ? ' · ★ ' + cs.star : '') + (cs.points != null ? ' · ' + cs.points + ' pts' : '')],
            ['Booyah Pass', P.booyahPass && P.booyahPass.text],
            ['Credit Score', P.creditScore && P.creditScore.value],
            ['Akun dibuat', D.createdAtText], ['Umur akun', D.accountAgeText], ['Terakhir login', D.lastLoginAtText],
            ['Estimasi nilai akun', E.text],
            ['Clan', C ? C.name + ' (Lv.' + C.level + ') · ' + C.memberNum + '/' + C.capacity : 'Tidak ada clan'],
            ['Pet', P.pet ? 'Lv.' + P.pet.level + (P.pet.selected ? ' · dipakai' : '') : '-']
        ];
        rows.forEach(function (r, i) {
            if (r[1] === null || r[1] === undefined || r[1] === '')
                return;
            var row = mk('div', 'display:flex;gap:12px;justify-content:space-between;align-items:center;padding:10px 16px;font-size:.88rem;border-top:1px solid var(--line)');
            row.append(mk('span', 'color:var(--soft);flex:none', r[0]), mk('span', 'text-align:right;font-weight:600;overflow-wrap:anywhere', String(r[1])));
            card.append(row);
        });
        if (P.signature) {
            var sg = mk('div', 'padding:12px 16px;border-top:1px solid var(--line)');
            sg.append(mk('div', 'color:var(--soft);font-size:.78rem;margin-bottom:4px', 'Signature'), mk('div', 'white-space:pre-line;overflow-wrap:anywhere;font-size:.9rem', P.signature));
            card.append(sg);
        }
        var uid0 = P.uid || data.uid, tl = [
            tile((P.prime && P.prime.image) || (AS.primeImage && AS.primeImage.url), P.prime ? 'Prime Lv.' + P.prime.level : 'Prime', 'prime-' + uid0),
            tile(AS.brRankImage || aset(br.imageUrl) || aset(br.image), 'BR · ' + (br.pointsText || num(br.points)) + ' pts', 'rank-br-' + uid0),
            tile(AS.csRankImage || aset(cs.imageUrl) || aset(cs.image), 'CS · ' + (cs.tier || '-'), 'rank-cs-' + uid0)
        ].filter(Boolean);
        if (tl.length) {
            var gb = mk('div', 'padding:12px 16px;border-top:1px solid var(--line)');
            gb.append(mk('div', 'color:var(--soft);font-size:.78rem;margin-bottom:8px', 'Gambar Prime & Rank'));
            var gw = mk('div', 'display:flex;flex-wrap:wrap;gap:10px');
            tl.forEach(function (x) { gw.append(x); });
            gb.append(gw);
            if (!(AS.brRankImage || br.imageUrl || br.image))
                gb.append(mk('div', 'color:var(--soft);font-size:.76rem;margin-top:8px', 'Gambar rank BR tidak tersedia dari API untuk akun ini.'));
            card.append(gb);
        }
        var items = [].concat(AS.clothes || [], AS.weaponSkins || []);
        if (AS.pet && AS.pet.url)
            items.push(AS.pet);
        var th = items.map(function (x) { return pic(x.url, 56); }).filter(Boolean);
        if (th.length) {
            var gl = mk('div', 'padding:12px 16px;border-top:1px solid var(--line)');
            gl.append(mk('div', 'color:var(--soft);font-size:.78rem;margin-bottom:8px', 'Item terpakai'));
            var gr = mk('div', 'display:flex;flex-wrap:wrap;gap:8px');
            th.forEach(function (i) { gr.append(i); });
            gl.append(gr);
            card.append(gl);
        }
        o.append(card);
        o.hidden = false;
        $('ff-cp').hidden = false;
        say('Selesai ✓');
    }
    function go() {
        if (busy)
            return;
        var uid = $('ff-u').value.trim(), api = $('ff-a').value.trim();
        if (!/^\d{5,15}$/.test(uid)) {
            say('UID harus berupa angka (5–15 digit).');
            return;
        }
        if (!/^https?:\/\//i.test(api) || api.indexOf('{uid}') < 0) {
            say('Isi URL API dulu di Pengaturan API (harus memuat {uid}).');
            $('ff-a').closest('details').open = true;
            return;
        }
        try {
            localStorage.setItem(KEY, api);
        }
        catch (e) { }
        busy = true;
        $('ff-go').disabled = true;
        $('ff-o').hidden = true;
        $('ff-cp').hidden = true;
        say('Mengambil data...');
        var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 20000);
        fetch(api.replace('{uid}', encodeURIComponent(uid)), { signal: c.signal }).then(function (r) {
            if (!r.ok)
                throw new Error('HTTP ' + r.status);
            return r.text();
        }).then(function (tx) {
            var d;
            try {
                d = JSON.parse(tx);
            }
            catch (e) {
                throw new Error('Balasan API bukan JSON.');
            }
            raw = JSON.stringify(d, null, 2);
            show(d);
        }).catch(function (e) {
            say(e.name === 'AbortError' ? 'Waktu habis, coba lagi.' : 'Gagal: ' + (e.message === 'Failed to fetch' ? 'tidak bisa terhubung ke API (cek URL atau izin CORS).' : e.message));
        }).then(function () {
            clearTimeout(t);
            busy = false;
            $('ff-go').disabled = false;
        });
    }
    $('ff-go').onclick = go;
    $('ff-u').addEventListener('keydown', function (e) { if (e.key === 'Enter')
        go(); });
    $('ff-cp').onclick = function () { var b = this; if (navigator.clipboard)
        navigator.clipboard.writeText(raw).then(function () { b.textContent = 'Tersalin ✓'; }, function () { b.textContent = 'Gagal menyalin'; }); };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-ff')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
