"use strict";
(function () {
    var q = function (i) { return document.getElementById(i); };
    var SEC = q('p-fh'), TAB = q('t-fh'), mt = 'gh', busy = false;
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
    function say(t, err) { var s = q('fh-st'); s.textContent = t; s.className = err ? 'err' : ''; }
    function fmt(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
    function safe(n) {
        var i = n.lastIndexOf('.'), b = i > 0 ? n.slice(0, i) : n, e = i > 0 ? n.slice(i).toLowerCase() : '';
        b = b.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file';
        e = e.replace(/[^\w.]/g, '').slice(0, 10);
        return b + '-' + Math.random().toString(36).slice(2, 8) + e;
    }
    function toB64(f) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = function () { rej(new Error('Gagal membaca ' + f.name)); }; r.readAsDataURL(f); }); }
    async function copy(t, ok) { try {
        await navigator.clipboard.writeText(t);
        say(ok || 'Link disalin.');
    }
    catch (e) {
        say('Tidak bisa menyalin otomatis. Tahan lalu salin manual.', true);
    } }
    function hint() {
        var p = q('fh-gt');
        p.textContent = '';
        var a = document.createElement('a');
        a.href = 'https://github.com/settings/personal-access-tokens/new';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.style.color = 'var(--accent2)';
        a.textContent = 'github.com/settings/personal-access-tokens';
        p.append('Buat repo publik (misalnya hosting-file), lalu buat token di ', a, ' dengan izin Contents: Read and write untuk repo itu. Link permanen selama repo tidak dihapus. Repo publik bisa dilihat siapa saja, jadi jangan upload file rahasia.');
    }
    function setMt(m) {
        mt = m;
        [].forEach.call(q('fh-mt').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
        q('fh-gh').hidden = m !== 'gh';
        q('fh-ct').hidden = m !== 'cb';
    }
    [].forEach.call(q('fh-mt').children, function (b) { b.onclick = function () { if (!busy)
        setMt(b.dataset.m); }; });
    q('fh-rm').checked = LS.get('fh_rm', false);
    q('fh-tk').value = q('fh-rm').checked ? LS.get('fh_tok', '') : '';
    q('fh-rp').value = LS.get('fh_repo', '');
    q('fh-dr').value = LS.get('fh_dir', 'files');
    q('fh-rm').onchange = function () { LS.set('fh_rm', q('fh-rm').checked); if (!q('fh-rm').checked)
        LS.del('fh_tok'); };
    q('fh-f').addEventListener('change', function () {
        var f = q('fh-f').files, t = 0;
        for (var i = 0; i < f.length; i++)
            t += f[i].size;
        q('fh-i').textContent = f.length ? f.length + ' file • ' + fmt(t) : '';
    });
    async function ghUp(f, tok, repo, dir) {
        if (f.size > 25 * 1048576)
            throw new Error(f.name + ' lebih dari 25 MB, terlalu besar untuk GitHub lewat browser. Pakai metode Catbox.');
        var name = safe(f.name), path = (dir ? dir + '/' : '') + name, enc = path.split('/').map(encodeURIComponent).join('/');
        var body = { message: 'Upload ' + name, content: await toB64(f) }, r;
        try {
            r = await fetch('https://api.github.com/repos/' + repo + '/contents/' + enc, { method: 'PUT', headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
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
                m = 'Repo tidak ditemukan, atau token belum punya izin Contents (Read and write) untuk repo itu.';
            else if (r.status === 403)
                m = 'Akses ditolak atau kena batas GitHub: ' + m;
            throw new Error(m);
        }
        var sha = j.commit && j.commit.sha;
        if (!sha)
            throw new Error('GitHub tidak mengembalikan commit untuk ' + f.name + '.');
        return { name: f.name, url: 'https://cdn.jsdelivr.net/gh/' + repo + '@' + sha + '/' + enc, raw: 'https://raw.githubusercontent.com/' + repo + '/' + sha + '/' + enc };
    }
    async function cbUp(f) {
        var fd = new FormData(), r;
        fd.append('reqtype', 'fileupload');
        fd.append('fileToUpload', f, f.name);
        try {
            r = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: fd });
        }
        catch (e) {
            throw new Error('Catbox diblokir peramban atau tidak bisa dijangkau. Pakai metode GitHub.');
        }
        var t = (await r.text()).trim();
        if (!r.ok || !/^https?:\/\//.test(t))
            throw new Error('Catbox menolak: ' + t.slice(0, 120));
        return { name: f.name, url: t };
    }
    function draw() {
        var H = LS.get('fh_h', []), box = q('fh-h');
        box.textContent = '';
        q('fh-hw').hidden = !H.length;
        H.forEach(function (h) {
            var r = document.createElement('div');
            r.className = 'fh-r';
            var d = document.createElement('div'), b = document.createElement('b');
            b.textContent = h.name + ' • ' + new Date(h.t).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
            var a = document.createElement('a');
            a.href = h.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = h.url;
            d.append(b, a);
            if (h.raw) {
                var a2 = document.createElement('a');
                a2.href = h.raw;
                a2.target = '_blank';
                a2.rel = 'noopener noreferrer';
                a2.textContent = h.raw;
                a2.style.fontWeight = '500';
                a2.style.opacity = '.8';
                d.append(a2);
            }
            var c = document.createElement('button');
            c.type = 'button';
            c.className = 'alt';
            c.textContent = 'Salin';
            c.onclick = function () { copy(h.url); };
            r.append(d, c);
            box.append(r);
        });
    }
    q('fh-hc').onclick = function () { LS.del('fh_h'); draw(); say('Riwayat dihapus. File yang sudah di-upload tetap ada di hosting.'); };
    q('fh-ca').onclick = function () { var H = LS.get('fh_h', []); copy(H.map(function (h) { return h.url; }).join('\n'), H.length + ' link disalin.'); };
    q('fh-go').onclick = async function () {
        if (busy)
            return;
        var fs = [].slice.call(q('fh-f').files);
        if (!fs.length) {
            say('Pilih file dulu.', true);
            return;
        }
        var tok = '', repo = '', dir = '';
        if (mt === 'gh') {
            tok = q('fh-tk').value.trim();
            repo = q('fh-rp').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
            dir = q('fh-dr').value.trim().replace(/^\/+|\/+$/g, '');
            if (!tok) {
                say('Isi token GitHub dulu.', true);
                return;
            }
            if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
                say('Isi repo dengan format pemilik/nama, contoh: hanzdev/hosting-file.', true);
                return;
            }
            if (/[^\w\/.-]/.test(dir)) {
                say('Nama folder hanya boleh huruf, angka, titik, garis, dan /.', true);
                return;
            }
        }
        busy = true;
        this.disabled = true;
        var ok = 0, gagal = [];
        for (var i = 0; i < fs.length; i++) {
            say('Mengunggah ' + (i + 1) + '/' + fs.length + ': ' + fs[i].name);
            try {
                var r = mt === 'gh' ? await ghUp(fs[i], tok, repo, dir) : await cbUp(fs[i]);
                var H = LS.get('fh_h', []);
                H.unshift({ name: r.name, url: r.url, raw: r.raw || '', t: Date.now() });
                LS.set('fh_h', H.slice(0, 30));
                draw();
                ok++;
            }
            catch (e) {
                gagal.push(fs[i].name + ': ' + (e.message || e));
            }
        }
        if (mt === 'gh' && ok) {
            LS.set('fh_repo', repo);
            LS.set('fh_dir', dir);
            if (q('fh-rm').checked)
                LS.set('fh_tok', tok);
        }
        say((ok ? 'Selesai: ' + ok + ' file ter-upload. Link ada di bawah.' : 'Tidak ada file yang berhasil.') + (gagal.length ? '\nGagal:\n' + gagal.join('\n') : ''), !ok);
        if (ok)
            q('fh-hw').scrollIntoView({ behavior: 'smooth', block: 'start' });
        busy = false;
        this.disabled = false;
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-fh')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
    hint();
    setMt('gh');
    draw();
})();
