"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var T = $('t-rw'), S = $('p-rw');
    if (!T || !S)
        return;
    T.addEventListener('click', function () { [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; }); [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); }); S.hidden = false; T.setAttribute('aria-selected', 'true'); });
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t.id === 't-rw')
        return; S.hidden = true; T.setAttribute('aria-selected', 'false'); }, true);
    var K = ['srv', 'key', 'ses'];
    try {
        K.forEach(function (k) { var v = localStorage.getItem('rw_' + k); if (v)
            $('rw-' + k).value = v; });
    }
    catch (e) { }
    function save() { try {
        K.forEach(function (k) { localStorage.setItem('rw_' + k, $('rw-' + k).value.trim()); });
    }
    catch (e) { } }
    function out(t) { $('rw-out').textContent = t; }
    function base() { return $('rw-srv').value.trim().replace(/\/+$/, ''); }
    function hdr() { var h = { 'Content-Type': 'application/json' }, k = $('rw-key').value.trim(); if (k)
        h['X-Api-Key'] = k; return h; }
    function parse() { var m = $('rw-lnk').value.trim().match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)(?:\/(\d+))?/); return m ? { code: m[1], post: m[2] || '' } : null; }
    $('rw-find').onclick = function () {
        var l = parse(), b = base(), ses = $('rw-ses').value.trim() || 'default';
        if (!b) {
            out('Isi alamat server WAHA dulu.');
            return;
        }
        if (!l) {
            out('Link Saluran tidak valid.');
            return;
        }
        save();
        out('Mencari...');
        fetch(b + '/api/' + encodeURIComponent(ses) + '/channels/' + encodeURIComponent(l.code), { headers: hdr() })
            .then(function (r) { if (!r.ok)
            throw new Error('HTTP ' + r.status); return r.json(); })
            .then(function (d) { var id = d && (d.id || (d._serialized) || (d.id && d.id._serialized)); if (id && typeof id === 'object')
            id = id._serialized; if (!id)
            throw new Error('ID tidak ada di respons'); $('rw-jid').value = id; out('ID Saluran ditemukan: ' + id); })
            .catch(function (e) { out('Gagal mencari ID (' + e.message + '). Isi ID Saluran manual (format 120363...@newsletter), atau cek apakah engine WAHA kamu mendukung Saluran.'); });
    };
    $('rw-go').onclick = function () {
        var l = parse(), b = base(), ses = $('rw-ses').value.trim() || 'default', jid = $('rw-jid').value.trim();
        if (!b) {
            out('Isi alamat server WAHA dulu.');
            return;
        }
        if (!l || !l.post) {
            out('Link harus berisi nomor postingan, contoh: whatsapp.com/channel/kode/123');
            return;
        }
        if (!jid) {
            out('ID Saluran belum ada. Tekan "Cari ID dari link" atau isi manual.');
            return;
        }
        var list = $('rw-emo').value.split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean);
        var emo = list.length ? list[Math.floor(Math.random() * list.length)] : '';
        var btn = this;
        btn.disabled = true;
        save();
        out('Mengirim...');
        fetch(b + '/api/reaction', { method: 'PUT', headers: hdr(), body: JSON.stringify({ session: ses, messageId: 'false_' + jid + '_' + l.post, reaction: emo }) })
            .then(function (r) { return r.text().then(function (t) { if (!r.ok)
            throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 120)); return t; }); })
            .then(function () { out(emo ? 'Reaksi ' + emo + ' terkirim.' : 'Reaksi dihapus.'); })
            .catch(function (e) { out('Gagal: ' + e.message + (/Failed to fetch|NetworkError/i.test(e.message) ? ' (cek alamat server, CORS, atau gunakan https jika halaman ini https)' : '')); })
            .then(function () { btn.disabled = false; });
    };
})();
