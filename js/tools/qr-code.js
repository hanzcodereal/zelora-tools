"use strict";
(function () {
    const g = id => document.getElementById(id);
    function qrMake(text, e) {
        const ECC = [[0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
            [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
            [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
            [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]];
        const BLK = [[0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
            [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
            [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
            [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]];
        const data = [...new TextEncoder().encode(text)];
        const raw = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) {
            const a = (v / 7 | 0) + 2;
            r -= (25 * a - 10) * a - 55;
            if (v >= 7)
                r -= 36;
        } return r >> 3; };
        const cap = v => raw(v) - ECC[e][v] * BLK[e][v];
        let v = 1;
        for (; v <= 40; v++)
            if (4 + (v < 10 ? 8 : 16) + 8 * data.length <= cap(v) * 8)
                break;
        if (v > 40)
            throw new Error("Teks terlalu panjang untuk QR. Persingkat atau turunkan koreksi error.");
        const bits = [], put = (x, l) => { for (let i = l - 1; i >= 0; i--)
            bits.push((x >>> i) & 1); };
        put(4, 4);
        put(data.length, v < 10 ? 8 : 16);
        data.forEach(b => put(b, 8));
        const cb = cap(v) * 8;
        put(0, Math.min(4, cb - bits.length));
        put(0, (8 - bits.length % 8) % 8);
        for (let p = 236; bits.length < cb; p ^= 236 ^ 17)
            put(p, 8);
        const dc = [];
        for (let i = 0; i < bits.length; i += 8)
            dc.push(parseInt(bits.slice(i, i + 8).join(""), 2));
        const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) {
            z = (z << 1) ^ ((z >>> 7) * 285);
            z ^= ((y >>> i) & 1) * x;
        } return z; };
        const nb = BLK[e][v], eb = ECC[e][v], rw = raw(v), ns = nb - rw % nb, sl = rw / nb | 0;
        const gen = Array(eb).fill(0);
        gen[eb - 1] = 1;
        for (let i = 0, r = 1; i < eb; i++) {
            for (let j = 0; j < eb; j++) {
                gen[j] = mul(gen[j], r);
                if (j + 1 < eb)
                    gen[j] ^= gen[j + 1];
            }
            r = mul(r, 2);
        }
        const blocks = [];
        for (let i = 0, k = 0; i < nb; i++) {
            const d = dc.slice(k, k + sl - eb + (i < ns ? 0 : 1));
            k += d.length;
            const rem = Array(eb).fill(0);
            for (const b of d) {
                const f = b ^ rem.shift();
                rem.push(0);
                gen.forEach((c, j) => rem[j] ^= mul(c, f));
            }
            if (i < ns)
                d.push(0);
            blocks.push(d.concat(rem));
        }
        const out = [];
        for (let i = 0; i < blocks[0].length; i++)
            blocks.forEach((b, j) => { if (i != sl - eb || j >= ns)
                out.push(b[i]); });
        const n = 4 * v + 17, M = Array.from({ length: n }, () => Array(n).fill(false)), F = M.map(r => r.slice());
        const S = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
        for (let i = 0; i < n; i++) {
            S(6, i, i % 2 == 0);
            S(i, 6, i % 2 == 0);
        }
        const fp = (cx, cy) => { for (let dy = -4; dy <= 4; dy++)
            for (let dx = -4; dx <= 4; dx++) {
                const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
                if (x >= 0 && x < n && y >= 0 && y < n)
                    S(x, y, d != 2 && d != 4);
            } };
        fp(3, 3);
        fp(n - 4, 3);
        fp(3, n - 4);
        const na = v > 1 ? (v / 7 | 0) + 2 : 0, st = v == 32 ? 26 : ((4 * v + 2 * na + 1) / (2 * na - 2) | 0) * 2, al = v > 1 ? [6] : [];
        for (let p = n - 7; al.length < na; p -= st)
            al.splice(1, 0, p);
        al.forEach((cy, i) => al.forEach((cx, j) => {
            if ((i == 0 && j == 0) || (i == 0 && j == na - 1) || (i == na - 1 && j == 0))
                return;
            for (let dy = -2; dy <= 2; dy++)
                for (let dx = -2; dx <= 2; dx++)
                    S(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1);
        }));
        const fmt = m => {
            const d = ([1, 0, 3, 2][e] << 3) | m;
            let r = d;
            for (let i = 0; i < 10; i++)
                r = (r << 1) ^ ((r >>> 9) * 1335);
            const b = ((d << 10) | r) ^ 21522, bt = i => ((b >>> i) & 1) == 1;
            for (let i = 0; i <= 5; i++)
                S(8, i, bt(i));
            S(8, 7, bt(6));
            S(8, 8, bt(7));
            S(7, 8, bt(8));
            for (let i = 9; i < 15; i++)
                S(14 - i, 8, bt(i));
            for (let i = 0; i < 8; i++)
                S(n - 1 - i, 8, bt(i));
            for (let i = 8; i < 15; i++)
                S(8, n - 15 + i, bt(i));
            S(8, n - 8, true);
        };
        if (v >= 7) {
            let r = v;
            for (let i = 0; i < 12; i++)
                r = (r << 1) ^ ((r >>> 11) * 7973);
            const b = (v << 12) | r;
            for (let i = 0; i < 18; i++) {
                const t = ((b >>> i) & 1) == 1, a = n - 11 + i % 3, c = i / 3 | 0;
                S(a, c, t);
                S(c, a, t);
            }
        }
        fmt(0);
        let bi = 0;
        const tot = out.length * 8;
        for (let r = n - 1; r >= 1; r -= 2) {
            if (r == 6)
                r = 5;
            for (let vt = 0; vt < n; vt++)
                for (let j = 0; j < 2; j++) {
                    const x = r - j, y = ((r + 1) & 2) == 0 ? n - 1 - vt : vt;
                    if (!F[y][x] && bi < tot) {
                        M[y][x] = ((out[bi >>> 3] >>> (7 - (bi & 7))) & 1) == 1;
                        bi++;
                    }
                }
        }
        const mk = [(x, y) => (x + y) % 2 == 0, (x, y) => y % 2 == 0, (x, y) => x % 3 == 0, (x, y) => (x + y) % 3 == 0, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2 == 0,
            (x, y) => x * y % 2 + x * y % 3 == 0, (x, y) => (x * y % 2 + x * y % 3) % 2 == 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 == 0];
        const ap = m => { for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++)
                if (!F[y][x] && mk[m](x, y))
                    M[y][x] = !M[y][x]; };
        const pen = () => {
            let p = 0, dk = 0;
            for (let t = 0; t < 2; t++)
                for (let a = 0; a < n; a++) {
                    let run = 1;
                    for (let b = 1; b < n; b++) {
                        const c = t ? M[b][a] : M[a][b], d = t ? M[b - 1][a] : M[a][b - 1];
                        if (c == d) {
                            run++;
                            if (run == 5)
                                p += 3;
                            else if (run > 5)
                                p++;
                        }
                        else
                            run = 1;
                    }
                }
            for (let y = 0; y < n; y++)
                for (let x = 0; x < n; x++) {
                    dk += M[y][x];
                    if (y < n - 1 && x < n - 1 && M[y][x] == M[y][x + 1] && M[y][x] == M[y + 1][x] && M[y][x] == M[y + 1][x + 1])
                        p += 3;
                }
            return p + ((Math.abs(dk * 20 - n * n * 10) / (n * n) | 0) * 10);
        };
        let best = 0, bp = 1e9;
        for (let m = 0; m < 8; m++) {
            ap(m);
            fmt(m);
            const p = pen();
            ap(m);
            if (p < bp) {
                bp = p;
                best = m;
            }
        }
        ap(best);
        fmt(best);
        return { m: M, v };
    }
    const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    const ls = { get: k => { try {
            return localStorage.getItem(k) || "";
        }
        catch (_) {
            return "";
        } }, set: (k, v) => { try {
            localStorage.setItem(k, v);
        }
        catch (_) { } } };
    const isUrl = u => /^https?:\/\//i.test(u || "");
    const NEW = ["qr", "dl", "sl", "opt", "mg", "an"], OLD = ["draw", "r2s", "conv", "r2x", "bg", "hd"];
    const show = n => NEW.forEach(x => { g("p-" + x).hidden = x !== n; g("t-" + x).setAttribute("aria-selected", x === n); });
    NEW.forEach(n => g("t-" + n).addEventListener("click", () => { OLD.forEach(o => { g("p-" + o).hidden = true; g("t-" + o).setAttribute("aria-selected", "false"); }); show(n); }));
    OLD.forEach(o => g("t-" + o).addEventListener("click", () => show("")));
    const qc = g("qr-cv"), qi = g("qr-info");
    let qm = null;
    function qrRender() {
        const t = g("qr-text").value;
        g("qr-dl").disabled = g("qr-svg").disabled = true;
        qm = null;
        if (!t) {
            g("qr-pv").hidden = true;
            qi.textContent = "";
            return;
        }
        try {
            qm = qrMake(t, +g("qr-ecc").value);
        }
        catch (err) {
            g("qr-pv").hidden = true;
            qi.textContent = err.message;
            return;
        }
        const m = qm.m, n = m.length, q = 4, s = Math.max(1, Math.floor(+g("qr-size").value / (n + 2 * q)));
        qc.width = qc.height = s * (n + 2 * q);
        const c = qc.getContext("2d");
        c.fillStyle = g("qr-bg").value;
        c.fillRect(0, 0, qc.width, qc.height);
        c.fillStyle = g("qr-fg").value;
        for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++)
                if (m[y][x])
                    c.fillRect((x + q) * s, (y + q) * s, s, s);
        g("qr-pv").hidden = false;
        qi.textContent = "Siap. Versi " + qm.v + " (" + n + "x" + n + " modul). Tes scan dulu sebelum dicetak.";
        g("qr-dl").disabled = g("qr-svg").disabled = false;
    }
    ["qr-text", "qr-ecc", "qr-size", "qr-fg", "qr-bg"].forEach(id => ["input", "change"].forEach(ev => g(id).addEventListener(ev, qrRender)));
    g("qr-dl").onclick = () => qc.toBlob(b => save(b, "qr-code.png"));
    g("qr-svg").onclick = () => {
        if (!qm)
            return;
        const m = qm.m, n = m.length, s = n + 8;
        let d = "";
        for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++)
                if (m[y][x])
                    d += "M" + (x + 4) + " " + (y + 4) + "h1v1h-1z";
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + " " + s + '" width="' + s * 10 + '" height="' + s * 10 + '">\n  <path d="M0 0h' + s + "v" + s + 'H0z" fill="' + g("qr-bg").value + '"/>\n  <path d="' + d + '" fill="' + g("qr-fg").value + '"/>\n</svg>\n';
        save(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
    };
    const di = g("dl-info"), dout = g("dl-out");
    g("dl-api").value = ls.get("hz_cobalt");
    g("dl-key").value = ls.get("hz_cobaltkey");
    g("dl-api").addEventListener("change", e => ls.set("hz_cobalt", e.target.value.trim()));
    g("dl-key").addEventListener("change", e => ls.set("hz_cobaltkey", e.target.value.trim()));
    g("dl-paste").onclick = async () => { try {
        g("dl-url").value = (await navigator.clipboard.readText()).trim();
    }
    catch (_) {
        di.textContent = "Peramban tidak mengizinkan membaca clipboard. Tempel manual di kolom link.";
    } };
    const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    function fileLink(label, url, name, viaApi) {
        const a = document.createElement("a");
        a.className = "lk";
        a.textContent = label;
        a.rel = "noopener noreferrer";
        if (viaApi) {
            a.href = "/api/dl?u=" + encodeURIComponent(url) + "&n=" + encodeURIComponent(name);
            a.download = name;
            a.onclick = () => { di.textContent = "Unduhan dimulai: " + name + "\nKalau tidak muncul, cek folder Download atau notifikasi peramban."; };
            return a;
        }
        a.href = url;
        a.target = "_blank";
        a.onclick = async (e) => {
            e.preventDefault();
            di.textContent = "Mengunduh " + name + "...";
            try {
                const r = await fetch(url);
                if (!r.ok)
                    throw new Error("HTTP " + r.status);
                save(await r.blob(), name);
                di.textContent = "Selesai: " + name;
            }
            catch (_) {
                di.textContent = "Peramban memblokir unduhan langsung, jadi file dibuka di tab baru. Tahan atau klik kanan lalu pilih Simpan.";
                window.open(url, "_blank", "noopener");
            }
        };
        return a;
    }
    const PROXIES = [u => "https://corsproxy.io/?url=" + encodeURIComponent(u), u => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u), u => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u)];
    const withTimeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("waktu habis")), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
    async function net(url, opt) {
        const tries = [url].concat(PROXIES.map(p => p(url)));
        let last;
        for (const t of tries) {
            try {
                const r = await withTimeout(opt ? fetch(t, opt) : fetch(t), 12000);
                if (r.ok)
                    return r;
                last = new Error("HTTP " + r.status);
            }
            catch (e) {
                last = e;
            }
        }
        throw boxed ? new Error(boxMsg) : (last || new Error("Tidak ada respons"));
    }
    const boxed = !/\[native code\]/.test(Function.prototype.toString.call(window.fetch));
    const boxMsg = "Semua koneksi keluar gagal. Halaman ini sepertinya dibuka di pratinjau aplikasi yang memblokir koneksi luar. Buka file HTML ini lewat browser (Chrome/Safari) atau upload ke hosting, lalu coba lagi.";
    const nc = document.getElementById("net-chip");
    const nu = () => { nc.textContent = !navigator.onLine ? "Offline: Unduh Video & Bypass mati" : boxed ? "Pratinjau terbatas: buka di browser" : "Online"; nc.style.color = (!navigator.onLine || boxed) ? "#ffb347" : ""; };
    addEventListener("online", nu);
    addEventListener("offline", nu);
    nu();
    async function ttApi(u) {
        const r = await withTimeout(fetch("/api/tiktok?url=" + encodeURIComponent(u), { cache: "no-store" }), 30000);
        if (!/json/i.test(r.headers.get("content-type") || ""))
            throw new Error("api-tidak-ada");
        return r.json();
    }
    async function tt(u) {
        let j = null, viaApi = false;
        try {
            const x = await ttApi(u);
            if (x && typeof x.code === "number" && x.code !== -2) {
                j = x;
                viaApi = true;
            }
        }
        catch (_) { }
        if (!j) {
            const r = await net("https://www.tikwm.com/api/?hd=1&url=" + encodeURIComponent(u));
            j = await r.json();
        }
        if (j.code !== 0 || !j.data)
            throw new Error("TikTok: " + (j.msg || "link tidak bisa diambil") + ".");
        const d = j.data, a = p => p ? (isUrl(p) ? p : "https://www.tikwm.com" + p) : "";
        const it = [["Video HD tanpa watermark", a(d.hdplay), "mp4"], ["Video tanpa watermark", a(d.play), "mp4"], ["Video dengan watermark", a(d.wmplay), "mp4"], ["Musik MP3", a(d.music), "mp3"]];
        (d.images || []).forEach((p, i) => it.push(["Foto " + (i + 1), a(p), "jpg"]));
        const seen = new Set();
        return { title: d.title || "", viaApi, items: it.filter(x => x[1] && !seen.has(x[1]) && seen.add(x[1])) };
    }
    const COBALT_PUBLIC = ["https://api.cobalt.tools", "https://cobalt-api.kwiatekmiki.com"];
    async function cb(u) {
        const mine = g("dl-api").value.trim().replace(/\/+$/, "");
        if (!/youtu\.?be/i.test(u) && !mine)
            throw new Error("Link tidak dikenali. Pakai link TikTok atau YouTube.");
        const h = { Accept: "application/json", "Content-Type": "application/json" }, k = g("dl-key").value.trim();
        if (k)
            h.Authorization = "Api-Key " + k;
        const body = JSON.stringify({ url: u, videoQuality: g("dl-q").value, downloadMode: g("dl-mode").value, filenameStyle: "basic" });
        const bases = mine ? [mine] : COBALT_PUBLIC;
        let why = "";
        for (let i = 0; i < bases.length; i++) {
            di.textContent = "Mencari server unduhan (" + (i + 1) + "/" + bases.length + ")...";
            try {
                const r = await withTimeout(fetch(bases[i] + "/", { method: "POST", headers: h, body }), 15000);
                const j = await r.json().catch(() => ({}));
                if (!j.status || j.status === "error") {
                    why = (j.error && j.error.code) || "respons tidak dikenali";
                    continue;
                }
                const au = g("dl-mode").value === "audio", m = /\.(\w{2,4})$/.exec(j.filename || ""), ext = m ? m[1] : (au ? "mp3" : "mp4");
                const items = j.status === "picker" ? (j.picker || []).map((p, n) => [(p.type === "photo" ? "Foto " : "Video ") + (n + 1), p.url, p.type === "photo" ? "jpg" : "mp4"]) : [[au ? "Unduh audio" : "Unduh video", j.url, ext]];
                return { title: (j.filename || "").replace(/\.\w{2,4}$/, ""), items };
            }
            catch (e) {
                why = "tidak bisa terhubung";
            }
        }
        if (boxed)
            throw new Error(boxMsg);
        g("p-dl").querySelector("details").open = true;
        throw new Error("Server unduhan menolak (" + why + "). " + (mine ? "Cek alamat instance dan API key di Pengaturan API." : "Server publik sering menutup akses YouTube. Isi alamat instance Cobalt milikmu di Pengaturan API di bawah."));
    }
    g("dl-go").onclick = async () => {
        const u = g("dl-url").value.trim(), btn = g("dl-go");
        dout.textContent = "";
        if (!isUrl(u)) {
            di.textContent = "Tempel link lengkap yang diawali https://";
            return;
        }
        btn.disabled = true;
        di.textContent = "Mengambil data video...";
        try {
            const r = /tiktok\.com/i.test(u) ? await tt(u) : await cb(u);
            const base = slug(r.title).slice(0, 40) || "video", many = r.items.filter(x => isUrl(x[1])).length > 1;
            r.items.forEach(([l, url, ext]) => { if (isUrl(url))
                dout.appendChild(fileLink(l, url, base + (many ? "-" + slug(l) : "") + "." + ext, !!r.viaApi)); });
            di.textContent = dout.children.length ? (r.title ? "Ditemukan: " + r.title : "Video ditemukan.") + "\nPilih format di bawah untuk mengunduh." : "Tidak ada file yang bisa diunduh dari link ini.";
        }
        catch (err) {
            di.textContent = (err instanceof TypeError) ? "Tidak bisa terhubung ke layanan unduhan. Cek internet, atau layanannya memblokir akses dari peramban." : err.message;
        }
        btn.disabled = false;
    };
    ["dl-site-tt", "dl-site-yt"].forEach(id => g(id).addEventListener("click", async () => {
        const v = g("dl-url").value.trim();
        if (!v)
            return;
        try {
            await navigator.clipboard.writeText(v);
            di.textContent = "Link disalin. Tempel di kolom situs yang terbuka.";
        }
        catch (_) { }
    }));
    const si = g("sl-info"), sout = g("sl-out");
    g("sl-api").value = ls.get("hz_bypass");
    g("sl-api").addEventListener("change", e => ls.set("hz_bypass", e.target.value.trim()));
    const pick = j => {
        if (typeof j === "string")
            return j;
        if (!j || typeof j !== "object")
            return "";
        for (const k of ["destination", "result", "bypassed", "url", "link", "target", "data"]) {
            const v = j[k];
            if (typeof v === "string")
                return v;
            if (v && typeof v === "object") {
                const r = pick(v);
                if (r)
                    return r;
            }
        }
        return "";
    };
    g("sl-go").onclick = async () => {
        const u = g("sl-url").value.trim(), btn = g("sl-go");
        sout.textContent = "";
        if (!isUrl(u)) {
            si.textContent = "Tempel link lengkap yang diawali https://";
            return;
        }
        const eps = [g("sl-api").value.trim(), "https://api.bypass.vip/bypass?url={url}"].filter(Boolean);
        btn.disabled = true;
        let dest = "";
        for (let i = 0; i < eps.length && !dest; i++) {
            si.textContent = "Mencari tujuan asli (" + (i + 1) + "/" + eps.length + ")...";
            try {
                const ep = eps[i], r = await net(ep.includes("{url}") ? ep.replace("{url}", encodeURIComponent(u)) : ep + encodeURIComponent(u));
                const t = await r.text();
                let j;
                try {
                    j = JSON.parse(t);
                }
                catch (_) {
                    j = t.trim();
                }
                const d = pick(j);
                if (isUrl(d) && d !== u)
                    dest = d;
            }
            catch (_) { }
        }
        btn.disabled = false;
        if (!dest) {
            g("p-sl").querySelector("details").open = true;
            si.textContent = boxed ? boxMsg : "Gagal mendapatkan tujuan asli. Layanan bypass bawaan mungkin sedang mati atau memblokir akses dari peramban. Isi alamat API bypass milikmu di Pengaturan API.";
            return;
        }
        let host = dest;
        try {
            host = new URL(dest).hostname;
        }
        catch (_) { }
        si.textContent = "Tujuan asli ditemukan: " + host + "\nPeriksa dulu alamatnya sebelum dibuka.";
        const inp = document.createElement("input");
        inp.readOnly = true;
        inp.value = dest;
        inp.style.marginTop = "12px";
        inp.setAttribute("aria-label", "Tujuan asli");
        inp.onfocus = () => inp.select();
        const a = document.createElement("a");
        a.className = "lk";
        a.textContent = "Buka tujuan";
        a.href = dest;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const cp = document.createElement("button");
        cp.className = "alt";
        cp.textContent = "Salin link";
        cp.onclick = async () => { try {
            await navigator.clipboard.writeText(dest);
            cp.textContent = "Tersalin";
        }
        catch (_) {
            inp.select();
            cp.textContent = "Pilih teks lalu salin manual";
        } };
        sout.append(inp, a, cp);
    };
})();
