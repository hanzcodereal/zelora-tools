"use strict";
(function () {
    var q = function (i) { return document.getElementById(i); };
    var SEC = q('p-dp'), TAB = q('t-dp');
    var pf = 'github', md = 'new', busy = false, seq = 0, dropList = [], dropZips = [];
    var LS = { get: function (k, d) { try {
            var v = localStorage.getItem(k);
            return v ? JSON.parse(v) : d;
        }
        catch (e) {
            return d;
        } }, set: function (k, v) { try {
            localStorage.setItem(k, JSON.stringify(v));
        }
        catch (e) { } }, del: function (k) { try {
            localStorage.removeItem(k);
        }
        catch (e) { } } };
    var NM = { github: 'GitHub', vercel: 'Vercel', netlify: 'Netlify' };
    function say(t, err) { var s = q('dp-st'); s.textContent = t; s.className = err ? 'err' : ''; s.style.whiteSpace = 'pre-line'; }
    function prog(f) { var b = q('dp-bar'); if (f === null) {
        b.hidden = true;
        return;
    } b.hidden = false; q('dp-bi').style.width = Math.max(3, Math.min(100, Math.round(f * 100))) + '%'; }
    function fmt(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
    function slug(s) { s = (s || '').toLowerCase(); s = pf === 'vercel' ? s.replace(/[^a-z0-9._-]+/g, '-') : s.replace(/[^a-z0-9-]+/g, '-'); return s.replace(/^-+|-+$/g, '').replace(/-{3,}/g, '--').slice(0, 52); }
    function b64(u) { var s = '', c = 0x8000; for (var i = 0; i < u.length; i += c)
        s += String.fromCharCode.apply(null, u.subarray(i, i + c)); return btoa(s); }
    async function sha1(d) { if (!(window.crypto && crypto.subtle))
        throw new Error('Peramban ini tidak mendukung hash SHA-1 (butuh https atau buka lewat browser).'); var h = await crypto.subtle.digest('SHA-1', d); return Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
    function wait(ms) { return new Promise(function (z) { setTimeout(z, ms); }); }
    function cleanDir(d) { return String(d || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''); }
    function cleanRepo(r) { return String(r || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, ''); }
    function hint() {
        var p = q('dp-th');
        p.textContent = '';
        var a = document.createElement('a');
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.style.color = 'var(--accent2)';
        if (pf === 'github') {
            a.href = 'https://github.com/settings/personal-access-tokens/new';
            a.textContent = 'github.com/settings/personal-access-tokens';
            p.append('Buat token di ', a, ' dengan izin Contents (Read and write) untuk repo tujuan. Repo harus sudah terhubung ke Vercel atau Netlify (Import Git Repository). Setelah itu, setiap kiriman file ke repo otomatis ter-deploy.');
        }
        else if (pf === 'vercel') {
            a.href = 'https://vercel.com/account/tokens';
            a.textContent = 'vercel.com/account/tokens';
            p.append('Buat token di ', a, '. Token dikirim langsung ke API Vercel, tanpa lewat proxy lain. Setiap update mengganti seluruh isi deploy, jadi unggah semua file.');
        }
        else {
            a.href = 'https://app.netlify.com/user/applications#personal-access-tokens';
            a.textContent = 'app.netlify.com/user/applications';
            p.append('Buat token di ', a, '. Token dikirim langsung ke API Netlify, tanpa lewat proxy lain.');
        }
    }
    function setPf(p) {
        pf = p;
        LS.set('dp_pf', p);
        [].forEach.call(q('dp-pf').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.p === p)); });
        var tk = LS.get('dp_tok_' + p, '');
        if (!tk && p === 'github')
            tk = LS.get('fh_tok', '');
        q('dp-t').value = tk;
        q('dp-tl').textContent = 'Token ' + NM[p];
        q('dp-gh').hidden = p !== 'github';
        q('dp-tw').hidden = p !== 'vercel';
        q('dp-mw').hidden = p !== 'netlify';
        q('dp-tj').hidden = p === 'github';
        var s = q('dp-s');
        s.textContent = '';
        var o = document.createElement('option');
        o.value = '';
        o.textContent = 'Muat daftar dulu';
        s.append(o);
        hint();
        refresh();
    }
    function setMd(m) {
        md = m;
        [].forEach.call(q('dp-md').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
        q('dp-new').hidden = m !== 'new';
        q('dp-old').hidden = m !== 'upd';
    }
    [].forEach.call(q('dp-pf').children, function (b) { b.onclick = function () { if (!busy)
        setPf(b.dataset.p); }; });
    [].forEach.call(q('dp-md').children, function (b) { b.onclick = function () { if (!busy)
        setMd(b.dataset.m); }; });
    q('dp-rm').checked = LS.get('dp_rm', false);
    q('dp-rm').onchange = function () { LS.set('dp_rm', q('dp-rm').checked); if (!q('dp-rm').checked) {
        LS.del('dp_tok_github');
        LS.del('dp_tok_vercel');
        LS.del('dp_tok_netlify');
    } };
    function saveTok() { if (q('dp-rm').checked)
        LS.set('dp_tok_' + pf, q('dp-t').value.trim()); }
    async function unzip(buf) {
        var u = new Uint8Array(buf), v = new DataView(buf), n = u.length, e = -1;
        for (var i = n - 22; i >= Math.max(0, n - 65557); i--) {
            if (v.getUint32(i, true) === 0x06054b50) {
                e = i;
                break;
            }
        }
        if (e < 0)
            throw new Error('File ZIP tidak valid.');
        var cnt = v.getUint16(e + 10, true), off = v.getUint32(e + 16, true), out = [], dec = new TextDecoder();
        for (var k = 0; k < cnt; k++) {
            if (v.getUint32(off, true) !== 0x02014b50)
                break;
            var meth = v.getUint16(off + 10, true), csz = v.getUint32(off + 20, true), nl = v.getUint16(off + 28, true), el = v.getUint16(off + 30, true), cl = v.getUint16(off + 32, true), lo = v.getUint32(off + 42, true);
            var name = dec.decode(u.subarray(off + 46, off + 46 + nl));
            off += 46 + nl + el + cl;
            if (name.slice(-1) === '/')
                continue;
            var st = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = u.subarray(st, st + csz), data;
            if (meth === 0)
                data = raw.slice();
            else if (meth === 8) {
                if (typeof DecompressionStream === 'undefined')
                    throw new Error('Peramban ini belum bisa membuka ZIP. Pilih folder atau file satuan.');
                data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
            }
            else
                throw new Error('Metode kompresi ZIP tidak didukung: ' + name);
            out.push({ path: name, data: data });
        }
        return out;
    }
    function clean(p) { return String(p || '').replace(/\\/g, '/').replace(/^(\.\/|\/)+/, ''); }
    function junk(p) { return /(^|\/)(\.git|node_modules|__MACOSX)\//.test(p) || /(^|\/)(\.DS_Store|Thumbs\.db)$/.test(p); }
    async function collect() {
        var m = new Map();
        function put(list, strip) {
            list = list.map(function (x) { return { path: clean(x.path), data: x.data }; }).filter(function (x) { return x.path && !junk(x.path); });
            if (strip && list.length) {
                var f = list[0].path.split('/')[0];
                if (list.every(function (x) { return x.path.indexOf('/') > 0 && x.path.split('/')[0] === f; }))
                    list.forEach(function (x) { x.path = x.path.slice(f.length + 1); });
            }
            list.forEach(function (x) { m.set(x.path, x.data); });
        }
        var zs = dropZips.slice(), z = q('dp-z').files[0];
        if (z)
            zs.unshift(z);
        for (var a = 0; a < zs.length; a++)
            put(await unzip(await zs[a].arrayBuffer()), true);
        if (dropList.length)
            put(dropList.map(function (x) { return { path: x.path, data: x.data }; }), true);
        var d = q('dp-d').files;
        if (d && d.length) {
            var L = [];
            for (var i = 0; i < d.length; i++)
                L.push({ path: d[i].webkitRelativePath || d[i].name, data: new Uint8Array(await d[i].arrayBuffer()) });
            put(L, true);
        }
        var f = q('dp-f').files;
        if (f && f.length) {
            var M = [];
            for (var j = 0; j < f.length; j++)
                M.push({ path: f[j].name, data: new Uint8Array(await f[j].arrayBuffer()) });
            put(M, false);
        }
        var c = q('dp-c').value;
        if (c.trim())
            put([{ path: 'index.html', data: new TextEncoder().encode(c) }], false);
        return Array.from(m, function (e) { return { path: e[0], data: e[1] }; });
    }
    async function refresh() {
        var my = ++seq, i = q('dp-i'), fl = q('dp-fl');
        try {
            var L = await collect();
            if (my !== seq)
                return;
            if (!L.length) {
                i.textContent = '';
                fl.textContent = '';
                return;
            }
            var tot = L.reduce(function (a, x) { return a + x.data.length; }, 0);
            var hasIdx = L.some(function (x) { return x.path === 'index.html'; });
            i.textContent = L.length + ' file • ' + fmt(tot) + (pf !== 'github' && !hasIdx ? '\nPeringatan: tidak ada index.html di akar, halaman utama bisa menampilkan 404.' : '');
            i.style.whiteSpace = 'pre-line';
            var S = L.slice().sort(function (a, b) { return a.path < b.path ? -1 : 1; }), ln = S.slice(0, 8).map(function (x) { return x.path + '  (' + fmt(x.data.length) + ')'; });
            if (L.length > 8)
                ln.push('+ ' + (L.length - 8) + ' file lainnya');
            fl.textContent = ln.join('\n');
            fl.style.whiteSpace = 'pre-wrap';
        }
        catch (e) {
            if (my === seq) {
                i.textContent = e.message || String(e);
                i.style.whiteSpace = 'pre-line';
                q('dp-fl').textContent = '';
            }
        }
    }
    ['dp-f', 'dp-d', 'dp-z'].forEach(function (id) { q(id).addEventListener('change', refresh); });
    q('dp-c').addEventListener('input', refresh);
    q('dp-cl').onclick = function () { ['dp-f', 'dp-d', 'dp-z'].forEach(function (id) { q(id).value = ''; }); q('dp-c').value = ''; dropList = []; dropZips = []; refresh(); say('Pilihan file dikosongkan.'); };
    var dz = q('dp-dz');
    dz.onclick = function () { q('dp-f').click(); };
    dz.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        q('dp-f').click();
    } };
    ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('on'); }); });
    ['dragleave', 'dragend'].forEach(function (ev) { dz.addEventListener(ev, function () { dz.classList.remove('on'); }); });
    function readEntry(en, path) {
        return new Promise(function (res) {
            if (en.isFile) {
                en.file(function (f) { f.arrayBuffer().then(function (b) { res([{ path: path + f.name, data: new Uint8Array(b) }]); }).catch(function () { res([]); }); }, function () { res([]); });
            }
            else if (/^(\.git|node_modules)$/.test(en.name)) {
                res([]);
            }
            else {
                var rd = en.createReader(), all = [];
                (function more() {
                    rd.readEntries(async function (es) {
                        if (!es.length) {
                            var out = [];
                            for (var i = 0; i < all.length; i++)
                                out = out.concat(await readEntry(all[i], path + en.name + '/'));
                            res(out);
                            return;
                        }
                        all = all.concat([].slice.call(es));
                        more();
                    }, function () { res([]); });
                })();
            }
        });
    }
    dz.addEventListener('drop', async function (e) {
        e.preventDefault();
        dz.classList.remove('on');
        var it = [].slice.call((e.dataTransfer && e.dataTransfer.items) || []), ens = [], fs = [].slice.call((e.dataTransfer && e.dataTransfer.files) || []);
        it.forEach(function (x) { ens.push(x.webkitGetAsEntry ? x.webkitGetAsEntry() : null); });
        say('Membaca file yang ditarik...');
        try {
            if (ens.length && ens.every(Boolean)) {
                for (var i = 0; i < ens.length; i++) {
                    if (ens[i].isFile && /\.zip$/i.test(ens[i].name)) {
                        var zf = await new Promise(function (r, j) { ens[i].file(r, j); });
                        dropZips.push(zf);
                    }
                    else
                        dropList = dropList.concat(await readEntry(ens[i], ''));
                }
            }
            else {
                for (var k = 0; k < fs.length; k++) {
                    if (/\.zip$/i.test(fs[k].name))
                        dropZips.push(fs[k]);
                    else
                        dropList.push({ path: fs[k].name, data: new Uint8Array(await fs[k].arrayBuffer()) });
                }
            }
            say('');
            await refresh();
        }
        catch (er) {
            say(er.message || String(er), true);
        }
    });
    async function api(url, opt) {
        var r;
        try {
            r = await fetch(url, opt);
        }
        catch (e) {
            throw new Error('Tidak bisa terhubung ke server ' + NM[pf] + '. Cek internet, atau buka file ini lewat browser (bukan pratinjau aplikasi).');
        }
        var t = await r.text(), j = null;
        try {
            j = JSON.parse(t);
        }
        catch (e) { }
        if (!r.ok) {
            var m = j && ((j.error && (j.error.message || j.error)) || j.message || (j.errors && JSON.stringify(j.errors))) || t.slice(0, 200) || ('HTTP ' + r.status);
            if (typeof m !== 'string')
                m = JSON.stringify(m);
            if (r.status === 401 || r.status === 403)
                m = 'Token ditolak (' + r.status + '). Cek token dan izinnya. ' + m;
            var er = new Error(m);
            er.status = r.status;
            throw er;
        }
        return j;
    }
    function tkn() { var t = q('dp-t').value.trim(); if (!t)
        throw new Error('Isi token ' + NM[pf] + ' dulu.'); return t; }
    function teamQ() { var t = q('dp-tm').value.trim(); return t ? '&teamId=' + encodeURIComponent(t) : ''; }
    async function listProjects() {
        var tok = tkn(), H = { Authorization: 'Bearer ' + tok };
        if (pf === 'vercel') {
            var j = await api('https://api.vercel.com/v9/projects?limit=100' + teamQ(), { headers: H });
            return (j.projects || []).map(function (p) { return { id: p.name, name: p.name }; });
        }
        var s = await api('https://api.netlify.com/api/v1/sites?filter=all&per_page=100', { headers: H });
        return (s || []).map(function (x) { return { id: x.id, name: x.name }; });
    }
    q('dp-ld').onclick = async function () {
        if (busy)
            return;
        busy = true;
        this.disabled = true;
        say('Memuat daftar project...');
        try {
            var L = await listProjects(), s = q('dp-s');
            s.textContent = '';
            if (!L.length) {
                var o = document.createElement('option');
                o.value = '';
                o.textContent = 'Belum ada project';
                s.append(o);
                say('Belum ada project di akun ini. Pilih "Project baru".');
            }
            else {
                var last = (LS.get('dp_h', []).filter(function (h) { return h.p === pf; })[0] || {}).name;
                L.forEach(function (p) { var o = document.createElement('option'); o.value = p.id; o.textContent = p.name; if (p.name === last)
                    o.selected = true; s.append(o); });
                say(L.length + ' project ditemukan.');
            }
            saveTok();
        }
        catch (e) {
            say(e.message || String(e), true);
        }
        busy = false;
        this.disabled = false;
    };
    async function until(fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) {
        var r = await fn();
        if (r)
            return r;
        await wait(2500);
    } return null; }
    async function deployVercel(tok, L) {
        var name = md === 'upd' ? q('dp-s').value : slug(q('dp-n').value);
        if (!name)
            throw new Error(md === 'upd' ? 'Pilih project yang mau diupdate.' : 'Isi nama project (huruf kecil, angka, tanda -).');
        var tot = L.reduce(function (a, x) { return a + x.data.length; }, 0);
        if (tot > 25 * 1048576)
            throw new Error('Total file ' + fmt(tot) + ' terlalu besar untuk Vercel lewat browser (maks sekitar 25 MB). Kecilkan file, pakai mode GitHub, atau pakai Netlify.');
        say('Mengirim ' + L.length + ' file ke Vercel...');
        prog(.2);
        var H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
        var body = { name: name, target: 'production', projectSettings: { framework: null }, files: L.map(function (x) { return { file: x.path, data: b64(x.data), encoding: 'base64' }; }) };
        var d = await api('https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1' + teamQ(), { method: 'POST', headers: H, body: JSON.stringify(body) });
        say('Vercel sedang membangun...');
        prog(.5);
        var fin = await until(async function () {
            var j = await api('https://api.vercel.com/v13/deployments/' + encodeURIComponent(d.id) + (teamQ() ? '?' + teamQ().slice(1) : ''), { headers: { Authorization: 'Bearer ' + tok } });
            if (j.readyState === 'READY')
                return j;
            if (j.readyState === 'ERROR' || j.readyState === 'CANCELED')
                throw new Error('Build gagal di Vercel' + (j.errorMessage ? ': ' + j.errorMessage : '.') + ' Buka dashboard Vercel untuk melihat log.');
            return null;
        }, 180000);
        if (!fin)
            throw new Error('Deploy belum selesai setelah 3 menit. Cek status di dashboard Vercel.');
        var host = (fin.alias && fin.alias[0]) || fin.url || d.url;
        return { name: name, url: 'https://' + host, label: 'Buka situs' };
    }
    async function deployNetlify(tok, L) {
        var H = { Authorization: 'Bearer ' + tok }, HJ = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
        var site, name;
        if (md === 'upd') {
            var id = q('dp-s').value;
            if (!id)
                throw new Error('Pilih project yang mau diupdate.');
            var sel = q('dp-s');
            name = sel.options[sel.selectedIndex].textContent;
            site = { id: id };
        }
        else {
            name = slug(q('dp-n').value);
            say('Membuat site baru di Netlify...');
            try {
                site = await api('https://api.netlify.com/api/v1/sites', { method: 'POST', headers: HJ, body: JSON.stringify(name ? { name: name } : {}) });
            }
            catch (e) {
                if (e.status === 422)
                    throw new Error('Nama "' + name + '" sudah dipakai di Netlify. Ganti nama project.');
                throw e;
            }
            name = site.name || name;
        }
        say('Menghitung hash ' + L.length + ' file...');
        prog(.1);
        var map = {}, byHash = {};
        for (var i = 0; i < L.length; i++) {
            var h = await sha1(L[i].data);
            map['/' + L[i].path] = h;
            (byHash[h] = byHash[h] || []).push(L[i]);
        }
        if (md === 'upd' && q('dp-mg').checked) {
            say('Menggabungkan dengan file lama...');
            var old = await api('https://api.netlify.com/api/v1/sites/' + site.id + '/files', { headers: H });
            (old || []).forEach(function (f) { var p = f.path && (f.path.charAt(0) === '/' ? f.path : '/' + f.path), s = f.sha || f.id; if (p && s && !(p in map))
                map[p] = s; });
        }
        say('Menyiapkan deploy...');
        prog(.2);
        var dep = await api('https://api.netlify.com/api/v1/sites/' + site.id + '/deploys', { method: 'POST', headers: HJ, body: JSON.stringify({ files: map }) });
        var req = dep.required || [], todo = [];
        req.forEach(function (h) { (byHash[h] || []).forEach(function (f) { todo.push(f); }); });
        for (var k = 0; k < todo.length; k++) {
            say('Mengunggah ' + (k + 1) + '/' + todo.length + ': ' + todo[k].path);
            prog(.2 + .6 * (k + 1) / todo.length);
            await api('https://api.netlify.com/api/v1/deploys/' + dep.id + '/files/' + todo[k].path.split('/').map(encodeURIComponent).join('/'), { method: 'PUT', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/octet-stream' }, body: todo[k].data });
        }
        say('Netlify sedang memproses...');
        prog(.9);
        var fin = await until(async function () {
            var j = await api('https://api.netlify.com/api/v1/deploys/' + dep.id, { headers: H });
            if (j.state === 'ready')
                return j;
            if (j.state === 'error')
                throw new Error('Deploy gagal di Netlify' + (j.error_message ? ': ' + j.error_message : '.'));
            return null;
        }, 180000);
        if (!fin)
            throw new Error('Deploy belum selesai setelah 3 menit. Cek status di dashboard Netlify.');
        return { name: name, url: fin.ssl_url || fin.url || ('https://' + name + '.netlify.app'), label: 'Buka situs' };
    }
    async function gh(path, opt, tok) {
        var o = opt || {}, r;
        try {
            r = await fetch('https://api.github.com' + path, { method: o.method || 'GET', body: o.body, headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } });
        }
        catch (e) {
            throw new Error('Tidak bisa terhubung ke GitHub. Cek internet, atau buka file ini lewat browser (bukan pratinjau aplikasi).');
        }
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok) {
            var m = j.message || ('HTTP ' + r.status);
            if (r.status === 401)
                m = 'Token ditolak. Cek token kamu.';
            else if (r.status === 404)
                m = 'Repo atau branch tidak ditemukan, atau token belum punya izin Contents (Read and write) untuk repo ini.';
            else if (r.status === 403)
                m = 'Akses ditolak atau kena batas GitHub: ' + m;
            else if (r.status === 409)
                m = 'Konflik atau repo masih kosong: ' + m;
            else if (r.status === 422)
                m = 'GitHub menolak data: ' + m;
            throw new Error(m);
        }
        return j;
    }
    q('dp-lr').onclick = async function () {
        if (busy)
            return;
        busy = true;
        this.disabled = true;
        say('Memuat repo...');
        try {
            var tok = tkn(), j = await gh('/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member', {}, tok), dl = q('dp-rl');
            dl.textContent = '';
            j.forEach(function (r) { var o = document.createElement('option'); o.value = r.full_name; dl.append(o); });
            say(j.length + ' repo dimuat. Ketuk kolom repo untuk memilih.');
            saveTok();
        }
        catch (e) {
            say(e.message || String(e), true);
        }
        busy = false;
        this.disabled = false;
    };
    async function deployGithub(tok, L) {
        var repo = cleanRepo(q('dp-rp').value), dir = cleanDir(q('dp-fd').value), br = q('dp-br').value.trim(), msg = q('dp-cm').value.trim() || 'Update web via Zelora Tools', live = q('dp-lv').value.trim();
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo))
            throw new Error('Isi repo dengan format pemilik/nama, contoh: username/nama-repo.');
        if (/[^\w\/.-]/.test(dir) || /(^|\/)\.\.?(\/|$)/.test(dir))
            throw new Error('Nama folder hanya boleh huruf, angka, titik, garis, dan /.');
        if (q('dp-sy').checked && !dir)
            throw new Error('Mode hapus file lama butuh folder tujuan, supaya isi repo lain tidak ikut terhapus.');
        if (live && !/^https?:\/\//i.test(live))
            throw new Error('Alamat situs live harus diawali https://');
        say('Membaca repo ' + repo + '...');
        prog(.05);
        var info = await gh('/repos/' + repo, {}, tok);
        if (info.permissions && info.permissions.push === false)
            throw new Error('Token ini tidak punya izin menulis ke repo tersebut.');
        br = br || info.default_branch || 'main';
        var brEnc = br.split('/').map(encodeURIComponent).join('/');
        var ref = await gh('/repos/' + repo + '/git/ref/heads/' + brEnc, {}, tok), head = ref.object.sha;
        var cm = await gh('/repos/' + repo + '/git/commits/' + head, {}, tok), base = cm.tree.sha;
        var pre = dir ? dir + '/' : '', tree = new Array(L.length), idx = 0, done = 0;
        async function w() {
            while (idx < L.length) {
                var i = idx++;
                var b = await gh('/repos/' + repo + '/git/blobs', { method: 'POST', body: JSON.stringify({ content: b64(L[i].data), encoding: 'base64' }) }, tok);
                tree[i] = { path: pre + L[i].path, mode: '100644', type: 'blob', sha: b.sha };
                done++;
                say('Mengunggah ' + done + '/' + L.length + ' file ke ' + repo + '...');
                prog(.1 + .7 * done / L.length);
            }
        }
        await Promise.all([w(), w(), w()]);
        var removed = 0;
        if (q('dp-sy').checked) {
            say('Mencari file lama untuk dihapus...');
            var t = await gh('/repos/' + repo + '/git/trees/' + base + '?recursive=1', {}, tok);
            if (t.truncated)
                throw new Error('Repo terlalu besar untuk mode hapus file lama.');
            var keep = {};
            tree.forEach(function (x) { keep[x.path] = 1; });
            (t.tree || []).forEach(function (e) {
                if (e.type === 'blob' && e.path.indexOf(pre) === 0 && !keep[e.path] && e.path.indexOf('.github/') !== 0) {
                    tree.push({ path: e.path, mode: '100644', type: 'blob', sha: null });
                    removed++;
                }
            });
        }
        say('Membuat commit...');
        prog(.88);
        var nt = await gh('/repos/' + repo + '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base, tree: tree }) }, tok);
        var nc = await gh('/repos/' + repo + '/git/commits', { method: 'POST', body: JSON.stringify({ message: msg, tree: nt.sha, parents: [head] }) }, tok);
        await gh('/repos/' + repo + '/git/refs/heads/' + brEnc, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) }, tok);
        LS.set('dp_gh', { repo: repo, br: q('dp-br').value.trim(), dir: dir, live: live, msg: msg });
        var cu = 'https://github.com/' + repo + '/commit/' + nc.sha;
        return { name: repo, url: live || cu, label: live ? 'Buka situs' : 'Lihat commit', extra: live ? cu : '', removed: removed, branch: br, auto: true };
    }
    function drawHist() {
        var H = LS.get('dp_h', []), box = q('dp-h');
        box.textContent = '';
        q('dp-hw').hidden = !H.length;
        H.forEach(function (h) {
            var r = document.createElement('div');
            r.className = 'dp-r';
            var a = document.createElement('a');
            a.href = h.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = (h.p === 'vercel' ? '▲ ' : h.p === 'netlify' ? '◆ ' : '⌥ ') + h.name;
            var t = document.createElement('span');
            t.textContent = new Date(h.t).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
            r.append(a, t);
            box.append(r);
        });
    }
    q('dp-hc').onclick = function () { LS.del('dp_h'); drawHist(); };
    q('dp-go').onclick = async function () {
        if (busy)
            return;
        busy = true;
        this.disabled = true;
        q('dp-done').hidden = true;
        prog(0.02);
        try {
            var tok = tkn();
            say('Membaca file...');
            var L = await collect();
            if (!L.length)
                throw new Error('Belum ada file. Tarik file ke kotak di atas, pilih folder/ZIP, atau tempel kode HTML.');
            var r = pf === 'github' ? await deployGithub(tok, L) : pf === 'vercel' ? await deployVercel(tok, L) : await deployNetlify(tok, L);
            saveTok();
            prog(1);
            var lk = q('dp-lk');
            lk.href = r.url;
            lk.textContent = r.label + ' ' + r.url;
            var l2 = q('dp-l2');
            if (r.extra) {
                l2.href = r.extra;
                l2.textContent = 'Lihat commit';
                l2.hidden = false;
            }
            else
                l2.hidden = true;
            q('dp-done').hidden = false;
            say('Selesai! ' + L.length + ' file terkirim ke ' + NM[pf] + (r.removed ? ', ' + r.removed + ' file lama dihapus' : '') + '.' + (r.auto ? '\nKalau repo ini terhubung ke Vercel atau Netlify, deploy otomatis berjalan dan biasanya selesai dalam 30–90 detik.' : ''));
            var H = LS.get('dp_h', []).filter(function (h) { return h.url !== r.url; });
            H.unshift({ p: pf, name: r.name, url: r.url, t: Date.now() });
            LS.set('dp_h', H.slice(0, 8));
            drawHist();
            lk.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        catch (e) {
            say(e.message || String(e), true);
            prog(null);
        }
        busy = false;
        this.disabled = false;
    };
    q('dp-cp').onclick = async function () {
        try {
            await navigator.clipboard.writeText(q('dp-lk').href);
            say('Link disalin.');
        }
        catch (e) {
            say('Tidak bisa menyalin otomatis. Tahan lalu salin link di atas.', true);
        }
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-dp')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    var S0 = LS.get('dp_gh', {});
    q('dp-rp').value = S0.repo || '';
    q('dp-br').value = S0.br || '';
    q('dp-fd').value = S0.dir || '';
    q('dp-lv').value = S0.live || '';
    q('dp-cm').value = S0.msg || 'Update web via Zelora Tools';
    setPf(LS.get('dp_pf', 'github'));
    setMd('new');
    drawHist();
})();
