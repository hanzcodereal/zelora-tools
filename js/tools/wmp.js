"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var SEC = $('p-wmp'), TAB = $('t-wmp'), url = '';
    var FF = '"Segoe UI",Tahoma,Arial,sans-serif', W = 960, H = 720;
    var TM = {
        biru: { bar: ['#2f7bf0', '#0a3fc4'], bg: ['#7ec0f5', '#d9efff'], ctl: ['#3a78e8', '#1a3fa8'], acc: '#58d34a' },
        perak: { bar: ['#c9ced8', '#8b93a3'], bg: ['#b8bfcc', '#eef0f4'], ctl: ['#9aa3b5', '#5d6679'], acc: '#4a90e2' },
        hijau: { bar: ['#8fb34a', '#4f7a1c'], bg: ['#c5dc9a', '#f3f8e4'], ctl: ['#7da53a', '#3f6314'], acc: '#ffd23f' },
        ungu: { bar: ['#9b6bf2', '#5a2ec2'], bg: ['#d3b8ff', '#f6eeff'], ctl: ['#8657e0', '#47229e'], acc: '#ff7ab8' }
    };
    function say(t) { $('wm-s').textContent = t; }
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function lg(c, x0, y0, x1, y1, a) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a[0]); g.addColorStop(1, a[1]); return g; }
    function limb(c, pts) {
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++)
            c.lineTo(pts[i][0], pts[i][1]);
        c.strokeStyle = '#a9abb3';
        c.lineWidth = 30;
        c.stroke();
        c.strokeStyle = '#e3e4e9';
        c.lineWidth = 24;
        c.stroke();
    }
    function figure(c, cx, by, pose, flip) {
        c.save();
        c.translate(cx, by);
        if (flip)
            c.scale(-1, 1);
        var sh = -250;
        c.fillStyle = 'rgba(0,0,0,.14)';
        c.beginPath();
        c.ellipse(0, 6, 95, 14, 0, 0, 7);
        c.fill();
        limb(c, [[-24, -120], [-30, -60], [-34, -6]]);
        limb(c, [[24, -120], [30, -60], [34, -6]]);
        var g = c.createLinearGradient(-60, 0, 60, 0);
        g.addColorStop(0, '#c9cad2');
        g.addColorStop(.45, '#f4f4f7');
        g.addColorStop(1, '#bfc0c9');
        c.fillStyle = g;
        c.strokeStyle = '#a9abb3';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-52, sh);
        c.quadraticCurveTo(0, sh - 22, 52, sh);
        c.lineTo(36, -110);
        c.quadraticCurveTo(0, -96, -36, -110);
        c.closePath();
        c.fill();
        c.stroke();
        var A = { bahu: [[[-48, sh + 14], [-100, sh + 54], [-150, sh + 8]], [[48, sh + 14], [100, sh + 54], [150, sh + 8]]],
            tunjuk: [[[-48, sh + 14], [-62, sh + 80], [-66, sh + 150]], [[48, sh + 14], [104, sh + 6], [170, sh - 34]]],
            lambai: [[[-48, sh + 14], [-62, sh + 80], [-66, sh + 150]], [[48, sh + 14], [108, sh - 20], [114, sh - 110]]] }[pose];
        limb(c, A[0]);
        limb(c, A[1]);
        var h = c.createRadialGradient(-14, sh - 72, 6, 0, sh - 56, 52);
        h.addColorStop(0, '#fff');
        h.addColorStop(1, '#c3c4cc');
        c.fillStyle = h;
        c.beginPath();
        c.arc(0, sh - 56, 48, 0, 7);
        c.fill();
        c.strokeStyle = '#a9abb3';
        c.stroke();
        c.restore();
    }
    function fit(c, text, maxW, maxH) {
        var par = text.split(/\n|\|/).map(function (x) { return x.trim(); }).filter(Boolean);
        for (var sz = 92; sz >= 26; sz -= 2) {
            c.font = '600 ' + sz + 'px ' + FF;
            var L = [], ok = true;
            par.forEach(function (p) {
                var cur = '';
                p.split(/\s+/).forEach(function (w) {
                    if (c.measureText(w).width > maxW) {
                        ok = false;
                        return;
                    }
                    var t = cur ? cur + ' ' + w : w;
                    if (c.measureText(t).width > maxW) {
                        L.push(cur);
                        cur = w;
                    }
                    else
                        cur = t;
                });
                L.push(cur);
            });
            if (ok && L.length * sz * 1.2 <= maxH)
                return { sz: sz, L: L };
        }
        return null;
    }
    function render() {
        var text = $('wm-t').value.trim();
        if (!text) {
            say('Isi teksnya dulu.');
            return false;
        }
        var T = TM[$('wm-c').value], cv = document.createElement('canvas');
        cv.width = W;
        cv.height = H;
        var c = cv.getContext('2d');
        c.fillStyle = lg(c, 0, 0, 0, H, T.bg);
        c.fillRect(0, 0, W, H);
        var X = 44, Y = 36, WW = W - 88, HH = H - 72;
        c.shadowColor = 'rgba(0,0,0,.35)';
        c.shadowBlur = 30;
        c.shadowOffsetY = 10;
        c.fillStyle = T.bar[1];
        rr(c, X, Y, WW, HH, 16);
        c.fill();
        c.shadowColor = 'transparent';
        c.fillStyle = lg(c, 0, Y, 0, Y + 56, T.bar);
        rr(c, X, Y, WW, 56, 16);
        c.fill();
        c.fillRect(X, Y + 30, WW, 26);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(X + 34, Y + 28, 14, 0, 7);
        c.fill();
        c.fillStyle = T.acc;
        c.beginPath();
        c.moveTo(X + 30, Y + 21);
        c.lineTo(X + 30, Y + 35);
        c.lineTo(X + 42, Y + 28);
        c.fill();
        c.fillStyle = '#fff';
        c.font = '700 24px ' + FF;
        c.textBaseline = 'middle';
        c.textAlign = 'left';
        c.shadowColor = 'rgba(0,0,0,.4)';
        c.shadowBlur = 3;
        c.shadowOffsetY = 1;
        c.fillText($('wm-j').value || 'Pemutar Media', X + 60, Y + 29);
        c.shadowColor = 'transparent';
        [['—', 0], ['□', 1], ['✕', 2]].forEach(function (b) {
            var bx = X + WW - 130 + b[1] * 40;
            c.fillStyle = b[1] === 2 ? '#e2432f' : 'rgba(255,255,255,.22)';
            rr(c, bx, Y + 10, 34, 34, 7);
            c.fill();
            c.strokeStyle = '#fff';
            c.lineWidth = 2;
            c.stroke();
            c.fillStyle = '#fff';
            c.font = '700 18px ' + FF;
            c.textAlign = 'center';
            c.fillText(b[0], bx + 17, Y + 28);
        });
        c.fillStyle = '#f0f0ee';
        c.fillRect(X + 8, Y + 56, WW - 16, 40);
        c.fillStyle = '#111';
        c.font = '20px ' + FF;
        c.textAlign = 'left';
        ['Berkas', 'Tampilan', 'Putar', 'Alat', 'Bantu'].forEach(function (m, i) { c.fillText(m, X + 24 + i * 112, Y + 77); });
        var DX = X + 8, DY = Y + 96, DW = WW - 16, DH = HH - 96 - 150;
        c.fillStyle = '#fff';
        c.fillRect(DX, DY, DW, DH);
        c.strokeStyle = '#8a8a8a';
        c.lineWidth = 3;
        c.strokeRect(DX, DY, DW, DH);
        var right = $('wm-k').checked, tw = DW * .56, tx = right ? DX + 40 : DX + DW - tw - 30;
        var f = fit(c, text, tw - 30, DH - 50);
        if (!f) {
            say('Ada kata yang terlalu panjang, pendekkan teksnya.');
            return false;
        }
        c.fillStyle = '#111';
        c.font = '600 ' + f.sz + 'px ' + FF;
        c.textBaseline = 'alphabetic';
        var y0 = DY + DH / 2 - f.L.length * f.sz * 1.2 / 2 + f.sz * .95;
        f.L.forEach(function (l, i) { c.fillText(l, tx, y0 + i * f.sz * 1.2); });
        var fs = Math.min(1, (DH - 30) / 330);
        c.save();
        c.beginPath();
        c.rect(DX + 2, DY + 2, DW - 4, DH - 4);
        c.clip();
        figure(c, right ? DX + DW - 190 * fs : DX + 190 * fs, DY + DH - 22, $('wm-p').value, !right);
        c.restore();
        var CY = DY + DH + 6, CH = HH - 96 - DH - 14;
        c.fillStyle = lg(c, 0, CY, 0, CY + CH, T.ctl);
        rr(c, DX, CY, DW, CH, 12);
        c.fill();
        var pr = +$('wm-g').value / 100, bx = DX + 150, bw = DW - 300, by = CY + 34;
        c.fillStyle = 'rgba(0,0,0,.35)';
        rr(c, bx, by - 5, bw, 10, 5);
        c.fill();
        c.fillStyle = T.acc;
        rr(c, bx, by - 5, Math.max(10, bw * pr), 10, 5);
        c.fill();
        c.fillStyle = '#fff';
        rr(c, bx + bw * pr - 8, by - 16, 16, 32, 6);
        c.fill();
        var tot = 215, now = Math.round(tot * pr), mm = function (n) { return ('0' + (n / 60 | 0)).slice(-2) + ':' + ('0' + n % 60).slice(-2); };
        c.fillStyle = '#fff';
        c.font = '600 18px ' + FF;
        c.textAlign = 'right';
        c.fillText(mm(now), bx - 14, by + 6);
        c.textAlign = 'left';
        c.fillText(mm(tot), bx + bw + 14, by + 6);
        var py = CY + CH - 52;
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(DX + 60, py, 38, 0, 7);
        c.fill();
        c.fillStyle = T.ctl[1];
        c.beginPath();
        c.moveTo(DX + 50, py - 17);
        c.lineTo(DX + 50, py + 17);
        c.lineTo(DX + 78, py);
        c.fill();
        [[DX + 130, '■'], [DX + 190, '⏮'], [DX + 250, '⏭']].forEach(function (b) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(b[0], py + 6, 24, 0, 7); c.fill(); c.fillStyle = T.ctl[1]; c.font = '20px ' + FF; c.textAlign = 'center'; c.fillText(b[1], b[0], py + 14); });
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.font = '22px ' + FF;
        c.fillText('', DX + DW - 250, py + 10);
        c.fillStyle = 'rgba(0,0,0,.35)';
        rr(c, DX + DW - 215, py + 1, 170, 10, 5);
        c.fill();
        c.fillStyle = T.acc;
        rr(c, DX + DW - 215, py + 1, 120, 10, 5);
        c.fill();
        c.fillStyle = '#fff';
        rr(c, DX + DW - 102, py - 8, 14, 28, 5);
        c.fill();
        url = cv.toDataURL('image/png');
        return true;
    }
    function go() {
        say('Memproses...');
        setTimeout(function () {
            if (!render())
                return;
            $('wm-im').src = url;
            $('wm-pv').hidden = false;
            $('wm-dl').hidden = false;
            say('Selesai ✓');
            $('wm-pv').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 30);
    }
    $('wm-go').onclick = go;
    $('wm-g').oninput = function () { $('wm-gv').textContent = this.value; };
    $('wm-dl').onclick = function () {
        if (!url)
            return;
        var a = document.createElement('a');
        a.href = url;
        a.download = 'wmp.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
    };
    TAB.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; });
        [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); });
        SEC.hidden = false;
        TAB.setAttribute('aria-selected', 'true');
    });
    document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[role=tab]');
        if (!t || t.id === 't-wmp')
            return;
        SEC.hidden = true;
        TAB.setAttribute('aria-selected', 'false');
    }, true);
})();
