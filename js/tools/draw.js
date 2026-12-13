"use strict";
(() => {
    const board = $("board");
    let W = 1080, H = 1080, tool = "brush", shapes = [], sel = null, drag = null;
    let hist = ["[]"], step = 0;
    const TOOLS = [
        ["brush", "Kuas", '<path d="M3 17c4-8 7 4 11-3s5-7 7-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'],
        ["lasso", "Isi bebas", '<path d="M5 8c3-6 12-4 14 1s-1 11-7 10S2 14 5 8z"/>'],
        ["line", "Garis", '<path d="M5 19L19 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'],
        ["rect", "Kotak", '<path d="M4 5h16v14H4z"/>'],
        ["ellipse", "Bulat", '<circle cx="12" cy="12" r="8"/>'],
        ["triangle", "Segitiga", '<path d="M12 4l9 16H3z"/>'],
        ["star", "Bintang", '<path d="M12 3l2.6 5.8 6.1.6-4.6 4.2 1.3 6.2L12 16.600 6.600 19.800l1.3-6.2-4.6-4.2 6.1-.6z"/>'],
        ["move", "Geser", '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2"/>'],
        ["erase", "Hapus", '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2"/>']
    ];
    const f = p => p[0].toFixed(1) + " " + p[1].toFixed(1);
    const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const box = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))];
    const ellipseD = (cx, cy, rx, ry) => `M${f([cx - rx, cy])}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 1 ${f([cx + rx, cy])}A${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 1 ${f([cx - rx, cy])}Z`;
    function smooth(p) {
        let d = "M" + f(p[0]);
        for (let i = 1; i < p.length - 1; i++)
            d += "Q" + f(p[i]) + " " + f([(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]);
        if (p.length > 1)
            d += "L" + f(p[p.length - 1]);
        return d;
    }
    function shapeD(a, b) {
        const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
        const w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
        if (w < 4 || h < 4)
            return "";
        const cx = x + w / 2, cy = y + h / 2;
        if (tool === "rect")
            return `M${f([x, y])}L${f([x + w, y])}L${f([x + w, y + h])}L${f([x, y + h])}Z`;
        if (tool === "ellipse")
            return ellipseD(cx, cy, w / 2, h / 2);
        if (tool === "triangle")
            return `M${f([cx, y])}L${f([x + w, y + h])}L${f([x, y + h])}Z`;
        return "M" + Array.from({ length: 10 }, (_, i) => {
            const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .45 : 1;
            return f([cx + Math.cos(t) * w / 2 * r, cy + Math.sin(t) * h / 2 * r]);
        }).join("L") + "Z";
    }
    function capsule(a, b, r) {
        const len = dist(a, b), nx = -(b[1] - a[1]) / len * r, ny = (b[0] - a[0]) / len * r;
        const arcTo = p => `A${r} ${r} 0 0 0 ${f(p)}`;
        return `M${f([a[0] + nx, a[1] + ny])}L${f([b[0] + nx, b[1] + ny])}${arcTo([b[0] - nx, b[1] - ny])}L${f([a[0] - nx, a[1] - ny])}${arcTo([a[0] + nx, a[1] + ny])}Z`;
    }
    function rdp(p, eps) {
        if (p.length < 3)
            return p;
        const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        let max = 0, at = 0;
        for (let i = 1; i < p.length - 1; i++) {
            const t = l2 ? Math.max(0, Math.min(1, ((p[i][0] - a[0]) * dx + (p[i][1] - a[1]) * dy) / l2)) : 0;
            const d = Math.hypot(p[i][0] - a[0] - t * dx, p[i][1] - a[1] - t * dy);
            if (d > max) {
                max = d;
                at = i;
            }
        }
        if (max <= eps)
            return [a, b];
        return [...rdp(p.slice(0, at + 1), eps).slice(0, -1), ...rdp(p.slice(at), eps)];
    }
    let EPS = .8, MINA = 0, LOOPS = null;
    function outlineD(loop, corner) {
        let far = 0;
        loop.forEach((q, i) => { if (dist(q, loop[0]) > dist(loop[far], loop[0]))
            far = i; });
        const p = [...rdp(loop.slice(0, far + 1), EPS).slice(0, -1), ...rdp([...loop.slice(far), loop[0]], EPS).slice(0, -1)];
        return p.map((v, i) => {
            const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
            const la = dist(a, v) || 1, lb = dist(v, b) || 1;
            let r = Math.min(la, lb) / 2;
            const cos = ((v[0] - a[0]) * (b[0] - v[0]) + (v[1] - a[1]) * (b[1] - v[1])) / (la * lb);
            if (cos < .75)
                r = Math.min(r, corner);
            const toward = (o, len) => [v[0] + (o[0] - v[0]) * r / len, v[1] + (o[1] - v[1]) * r / len];
            return (i ? "L" : "M") + f(toward(a, la)) + "Q" + f(v) + " " + f(toward(b, lb));
        }).join("") + "Z";
    }
    const SEG = [[], ["LB"], ["BR"], ["LR"], ["RT"], ["RT", "LB"], ["BT"], ["LT"], ["TL"], ["TB"], ["TL", "BR"], ["TR"], ["RL"], ["RB"], ["BL"], []];
    function trace(bb, pad, corner, paint) {
        const x0 = Math.floor(bb[0] - pad) - 2, y0 = Math.floor(bb[1] - pad) - 2;
        const w = Math.ceil(bb[2] + pad) + 2 - x0, h = Math.ceil(bb[3] + pad) + 2 - y0;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.translate(-x0, -y0);
        paint(g);
        const data = g.getImageData(0, 0, w, h).data;
        const A = (x, y) => data[(y * w + x) * 4 + 3];
        const next = new Map();
        for (let y = 0; y < h - 1; y++)
            for (let x = 0; x < w - 1; x++) {
                const k = (A(x, y) > 127) * 8 + (A(x + 1, y) > 127) * 4 + (A(x + 1, y + 1) > 127) * 2 + (A(x, y + 1) > 127) * 1;
                if (k === 0 || k === 15)
                    continue;
                const i = y * w + x;
                const E = { T: i * 2, R: (i + 1) * 2 + 1, B: (i + w) * 2, L: i * 2 + 1 };
                for (const s of SEG[k])
                    next.set(E[s[0]], E[s[1]]);
            }
        const pointOf = key => {
            const i = key >> 1, x = i % w, y = (i - x) / w, vert = key & 1;
            const a = A(x, y), b = vert ? A(x, y + 1) : A(x + 1, y), t = (127.5 - a) / (b - a);
            return [x0 + x + .5 + (vert ? 0 : t), y0 + y + .5 + (vert ? t : 0)];
        };
        let d = "";
        while (next.size) {
            let k = next.keys().next().value;
            const loop = [];
            while (next.has(k)) {
                loop.push(pointOf(k));
                const n = next.get(k);
                next.delete(k);
                k = n;
            }
            if (loop.length > 6 && Math.abs(area(loop)) >= MINA) {
                const o = outlineD(loop, corner);
                d += o;
                if (LOOPS)
                    LOOPS.push({ d: o, a: area(loop) });
            }
        }
        return d;
    }
    function build(p) {
        const w = +$("size").value, a = p[0], b = p[p.length - 1];
        if (tool === "brush") {
            if (p.length < 2)
                return ellipseD(a[0], a[1], w / 2, w / 2);
            return trace(box(p), w / 2, 8, g => {
                g.lineWidth = w;
                g.lineCap = g.lineJoin = "round";
                g.stroke(new Path2D(smooth(p)));
            });
        }
        if (tool === "lasso")
            return p.length < 3 ? "" : trace(box(p), 0, 8, g => g.fill(new Path2D(smooth(p) + "Z")));
        if (p.length < 2 || dist(a, b) < 6)
            return "";
        if (tool === "line")
            return capsule(a, b, w / 2);
        const d = shapeD(a, b);
        if (!d || !$("outline").checked)
            return d;
        return trace(box([a, b]), w * 3, .5, g => { g.lineWidth = w; g.stroke(new Path2D(d)); });
    }
    const tf = s => `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${s.s.toFixed(3)})`;
    function render() {
        board.setAttribute("viewBox", `0 0 ${W} ${H}`);
        board.style.width = `min(100%, ${(58 * W / H).toFixed(1)}vh)`;
        board.style.aspectRatio = `${W} / ${H}`;
        board.innerHTML = `<rect width="${W}" height="${H}" fill="${$("dbg").value}"/>` +
            shapes.map((s, i) => `<path data-i="${i}" d="${s.d}" fill="${s.color}" transform="${tf(s)}" stroke="transparent" stroke-width="24"/>`).join("") +
            '<g id="live" pointer-events="none"></g>';
        if (sel !== null && shapes[sel]) {
            const s = shapes[sel], b = board.querySelector(`[data-i="${sel}"]`).getBBox();
            const r = `x="${s.x + s.s * b.x}" y="${s.y + s.s * b.y}" width="${s.s * b.width}" height="${s.s * b.height}" fill="none" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"`;
            board.insertAdjacentHTML("beforeend", `<rect ${r} stroke="#fff"/><rect ${r} stroke="#000" stroke-dasharray="6 6"/>`);
        }
        $("selbar").hidden = !(tool === "move" && sel !== null);
        $("undo").disabled = step === 0;
        $("redo").disabled = step === hist.length - 1;
    }
    function commit() {
        hist = hist.slice(0, step + 1);
        hist.push(JSON.stringify(shapes));
        if (hist.length > 80)
            hist.shift();
        step = hist.length - 1;
        $("dinfo").textContent = "";
        render();
    }
    function travel(n) {
        if (n < 0 || n >= hist.length)
            return;
        step = n;
        shapes = JSON.parse(hist[n]);
        sel = null;
        render();
    }
    function preview() {
        const p = drag.pts, c = $("color").value, w = +$("size").value;
        const line = d => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        let html = "";
        if (tool === "brush")
            html = line(smooth(p));
        else if (tool === "lasso")
            html = `<path d="${smooth(p)}Z" fill="${c}"/>`;
        else if (p.length > 1 && tool === "line")
            html = line(`M${f(p[0])}L${f(p[1])}`);
        else if (p.length > 1) {
            const d = shapeD(p[0], p[1]);
            html = $("outline").checked ? line(d) : `<path d="${d}" fill="${c}"/>`;
        }
        board.querySelector("#live").innerHTML = html;
    }
    const where = e => {
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse());
        return [p.x, p.y];
    };
    board.onpointerdown = e => {
        if (!e.isPrimary)
            return;
        e.preventDefault();
        const p = where(e), hit = e.target.dataset.i;
        board.setPointerCapture(e.pointerId);
        if (tool === "erase") {
            if (hit !== undefined) {
                shapes.splice(+hit, 1);
                sel = null;
                commit();
            }
        }
        else if (tool === "move") {
            sel = hit === undefined ? null : +hit;
            if (sel !== null)
                drag = { from: p, x: shapes[sel].x, y: shapes[sel].y, moved: false };
            render();
        }
        else
            drag = { pts: [p] };
    };
    board.onpointermove = e => {
        if (!drag || !e.isPrimary)
            return;
        const p = where(e);
        if (tool === "move") {
            shapes[sel].x = drag.x + p[0] - drag.from[0];
            shapes[sel].y = drag.y + p[1] - drag.from[1];
            drag.moved = true;
            render();
            return;
        }
        if (tool === "brush" || tool === "lasso") {
            if (dist(p, drag.pts[drag.pts.length - 1]) < 3)
                return;
            drag.pts.push(p);
        }
        else
            drag.pts[1] = p;
        preview();
    };
    board.onpointerup = e => {
        if (!drag || !e.isPrimary)
            return;
        const done = drag;
        drag = null;
        if (tool === "move") {
            if (done.moved)
                commit();
            return;
        }
        const d = build(done.pts);
        if (d) {
            shapes.push({ d, color: $("color").value, x: 0, y: 0, s: 1 });
            commit();
        }
        else
            render();
    };
    board.onpointercancel = () => { drag = null; travel(step); };
    TOOLS.forEach(([id, label, icon]) => {
        const b = document.createElement("button");
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}`;
        b.setAttribute("aria-pressed", id === tool);
        b.onclick = () => {
            tool = id;
            sel = null;
            drag = null;
            [...$("tools").children].forEach(x => x.setAttribute("aria-pressed", x === b));
            render();
        };
        $("tools").appendChild(b);
    });
    const recolor = () => {
        if (tool === "move" && sel !== null) {
            shapes[sel].color = $("color").value;
            commit();
        }
    };
    ["#222222", "#ffffff", "#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"].forEach(c => {
        const b = document.createElement("button");
        b.style.background = c;
        b.setAttribute("aria-label", "Warna " + c);
        b.onclick = () => { $("color").value = c; recolor(); };
        $("swatches").insertBefore(b, $("color"));
    });
    $("color").onchange = recolor;
    $("selbar").onclick = e => {
        const act = e.target.dataset.act;
        if (!act || sel === null)
            return;
        const s = shapes[sel];
        if (act === "del") {
            shapes.splice(sel, 1);
            sel = null;
        }
        else if (act === "up") {
            shapes.push(...shapes.splice(sel, 1));
            sel = shapes.length - 1;
        }
        else if (act === "down") {
            shapes.unshift(...shapes.splice(sel, 1));
            sel = 0;
        }
        else if (act === "dup") {
            shapes.push({ ...s, x: s.x + 30, y: s.y + 30 });
            sel = shapes.length - 1;
        }
        else {
            const b = board.querySelector(`[data-i="${sel}"]`).getBBox();
            const n = s.s * (act === "big" ? 1.15 : 1 / 1.15);
            s.x += (s.s - n) * (b.x + b.width / 2);
            s.y += (s.s - n) * (b.y + b.height / 2);
            s.s = n;
        }
        commit();
    };
    $("undo").onclick = () => travel(step - 1);
    $("redo").onclick = () => travel(step + 1);
    $("clear").onclick = () => { if (shapes.length) {
        shapes = [];
        sel = null;
        commit();
    } };
    $("size").oninput = () => $("sizeval").textContent = $("size").value;
    $("dbg").oninput = render;
    $("ratio").onchange = () => {
        const [w, h] = $("ratio").value.split("x").map(Number);
        shapes.forEach(s => { s.x += (w - W) / 2; s.y += (h - H) / 2; });
        W = w;
        H = h;
        sel = null;
        hist = [JSON.stringify(shapes)];
        step = 0;
        render();
    };
    const svgDoc = (list, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n` +
        list.map(s => `  <path d="${s.d}" fill="${s.color}"${s.x || s.y || s.s !== 1 ? ` transform="${tf(s)}"` : ""}/>`).join("\n") + "\n</svg>\n";
    const toSVG = () => svgDoc(shapes, W, H);
    const TABS = ["draw", "r2s", "conv", "r2x", "bg", "hd"];
    function tab(name) {
        TABS.forEach(n => {
            $("p-" + n).hidden = n !== name;
            $("t-" + n).setAttribute("aria-selected", n === name);
        });
        if (name === "draw")
            render();
    }
    TABS.forEach(n => { $("t-" + n).onclick = () => tab(n); });
    const empty = () => {
        if (shapes.length)
            return false;
        $("dinfo").textContent = "Kanvas masih kosong. Gambar dulu.";
        return true;
    };
    $("toxml").onclick = () => {
        if (empty())
            return;
        $("code").value = toSVG();
        $("file").value = "";
        $("w").value = W;
        $("h").value = H;
        $("bg").value = $("dbg").value;
        $("holes").checked = true;
        fileName = "gambarku";
        tab("conv");
        $("go").click();
        $("info").scrollIntoView({ behavior: "smooth" });
    };
    $("savesvg").onclick = () => {
        if (empty())
            return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([toSVG()], { type: "image/svg+xml" }));
        a.download = "gambarku.svg";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
    function quantize3(px, n) {
        const N = px.length / 4, lab = new Int8Array(N).fill(-1), ids = [];
        for (let i = 0; i < N; i++)
            if (px[i * 4 + 3] > 127)
                ids.push(i);
        if (!ids.length)
            throw new Error("Gambar ini transparan seluruhnya.");
        const lut = Float32Array.from({ length: 256 }, (_, v) => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; });
        const ft = u => u > .008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116, L = new Float32Array(N * 3);
        for (const i of ids) {
            const r = lut[px[i * 4]], g = lut[px[i * 4 + 1]], b = lut[px[i * 4 + 2]];
            const x = ft((.4124 * r + .3576 * g + .1805 * b) / .95047), y = ft(.2126 * r + .7152 * g + .0722 * b), z = ft((.0193 * r + .1192 * g + .9505 * b) / 1.089);
            L[i * 3] = 116 * y - 16;
            L[i * 3 + 1] = 500 * (x - y);
            L[i * 3 + 2] = 200 * (y - z);
        }
        const st = Math.max(1, Math.floor(ids.length / 60000)), S = ids.filter((_, j) => j % st === 0), M = S.length, k = Math.min(n, M);
        const D = new Float32Array(M).fill(Infinity), C = new Float32Array(k * 3);
        let seed = 7;
        const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
        let pick = S[Math.floor(rnd() * M)];
        for (let c = 0; c < k; c++) {
            C[c * 3] = L[pick * 3];
            C[c * 3 + 1] = L[pick * 3 + 1];
            C[c * 3 + 2] = L[pick * 3 + 2];
            let tot = 0;
            for (let j = 0; j < M; j++) {
                const i = S[j], d = (L[i * 3] - C[c * 3]) ** 2 + (L[i * 3 + 1] - C[c * 3 + 1]) ** 2 + (L[i * 3 + 2] - C[c * 3 + 2]) ** 2;
                if (d < D[j])
                    D[j] = d;
                tot += D[j];
            }
            let r = rnd() * tot, j = 0;
            while (j < M - 1 && (r -= D[j]) > 0)
                j++;
            pick = S[j];
        }
        const nearest = i => {
            let b = 0, bd = Infinity;
            for (let c = 0; c < k; c++) {
                const d = (L[i * 3] - C[c * 3]) ** 2 + (L[i * 3 + 1] - C[c * 3 + 1]) ** 2 + (L[i * 3 + 2] - C[c * 3 + 2]) ** 2;
                if (d < bd) {
                    bd = d;
                    b = c;
                }
            }
            return b;
        };
        for (let it = 0; it < 10; it++) {
            const s = new Float64Array(k * 4);
            for (const i of S) {
                const c = nearest(i);
                s[c * 4] += L[i * 3];
                s[c * 4 + 1] += L[i * 3 + 1];
                s[c * 4 + 2] += L[i * 3 + 2];
                s[c * 4 + 3]++;
            }
            for (let c = 0; c < k; c++)
                if (s[c * 4 + 3]) {
                    C[c * 3] = s[c * 4] / s[c * 4 + 3];
                    C[c * 3 + 1] = s[c * 4 + 1] / s[c * 4 + 3];
                    C[c * 3 + 2] = s[c * 4 + 2] / s[c * 4 + 3];
                }
        }
        const sum = Array.from({ length: k }, () => [0, 0, 0, 0]);
        for (const i of ids) {
            const c = nearest(i);
            lab[i] = c;
            const s = sum[c];
            s[0] += px[i * 4];
            s[1] += px[i * 4 + 1];
            s[2] += px[i * 4 + 2];
            s[3]++;
        }
        return { lab, pal: sum.map(s => s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : [0, 0, 0]) };
    }
    function quantize(px, n, v3) {
        if (v3)
            return quantize3(px, n);
        const lab = new Int8Array(px.length / 4).fill(-1), ids = [];
        for (let i = 0; i < lab.length; i++)
            if (px[i * 4 + 3] > 127)
                ids.push(i);
        if (!ids.length)
            throw new Error("Gambar ini transparan seluruhnya.");
        const lum = i => px[i * 4] * .3 + px[i * 4 + 1] * .6 + px[i * 4 + 2] * .1;
        const sorted = ids.filter((_, j) => j % 16 === 0).sort((a, b) => lum(a) - lum(b));
        let pal = Array.from({ length: n }, (_, j) => {
            const i = sorted[Math.floor((j + .5) * sorted.length / n)];
            return [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]];
        });
        const near = i => {
            let best = 0, bd = Infinity;
            for (let j = 0; j < n; j++) {
                const d = (pal[j][0] - px[i * 4]) ** 2 + (pal[j][1] - px[i * 4 + 1]) ** 2 + (pal[j][2] - px[i * 4 + 2]) ** 2;
                if (d < bd) {
                    bd = d;
                    best = j;
                }
            }
            return best;
        };
        const few = ids.filter((_, j) => j % 4 === 0);
        for (let it = 0; it < 8; it++) {
            const sum = pal.map(() => [0, 0, 0, 0]);
            for (const i of few) {
                const s = sum[near(i)];
                s[0] += px[i * 4];
                s[1] += px[i * 4 + 1];
                s[2] += px[i * 4 + 2];
                s[3]++;
            }
            pal = pal.map((c, j) => sum[j][3] ? [sum[j][0], sum[j][1], sum[j][2]].map(v => v / sum[j][3]) : c);
        }
        for (const i of ids)
            lab[i] = near(i);
        return { lab, pal };
    }
    function soften(a, w, h) {
        const t = new Uint8ClampedArray(a.length), o = new Uint8ClampedArray(a.length);
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                t[i] = (a[i - (x > 0)] + 2 * a[i] + a[i + (x < w - 1)]) / 4;
            }
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                o[i] = (t[i - (y > 0) * w] + 2 * t[i] + t[i + (y < h - 1) * w]) / 4;
            }
        return o;
    }
    function removeBg(px, w, h, tol) {
        const N = w * h, edge = [], hist = new Map();
        for (let x = 0; x < w; x++)
            edge.push(x, (h - 1) * w + x);
        for (let y = 0; y < h; y++)
            edge.push(y * w, y * w + w - 1);
        const solid = edge.filter(i => px[i * 4 + 3] > 127);
        if (solid.length < edge.length / 2)
            return;
        for (const i of solid) {
            const k = (px[i * 4] >> 4) << 8 | (px[i * 4 + 1] >> 4) << 4 | px[i * 4 + 2] >> 4, e = hist.get(k) || [0, 0, 0, 0];
            e[0] += px[i * 4];
            e[1] += px[i * 4 + 1];
            e[2] += px[i * 4 + 2];
            e[3]++;
            hist.set(k, e);
        }
        const top = [...hist.values()].reduce((a, b) => b[3] > a[3] ? b : a);
        const bg = [top[0] / top[3], top[1] / top[3], top[2] / top[3]], t2 = tol * tol;
        const alike = i => px[i * 4 + 3] < 128 || (px[i * 4] - bg[0]) ** 2 + (px[i * 4 + 1] - bg[1]) ** 2 + (px[i * 4 + 2] - bg[2]) ** 2 <= t2;
        const gone = new Uint8Array(N), stack = [];
        for (const i of edge)
            if (!gone[i] && alike(i)) {
                gone[i] = 1;
                stack.push(i);
            }
        while (stack.length) {
            const i = stack.pop(), x = i % w;
            for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
                if (j >= 0 && j < N && !gone[j] && alike(j)) {
                    gone[j] = 1;
                    stack.push(j);
                }
            }
        }
        const a = new Uint8ClampedArray(N);
        for (let i = 0; i < N; i++)
            a[i] = gone[i] ? 0 : 255;
        const soft = soften(a, w, h);
        for (let i = 0; i < N; i++)
            px[i * 4 + 3] = Math.min(px[i * 4 + 3], soft[i]);
    }
    async function readBitmap(file) {
        if (/svg/i.test(file.type) || /\.svg$/i.test(file.name))
            throw new Error("Ini file SVG, bukan raster. Pakai tab SVG ke XML.");
        return createImageBitmap(file).catch(() => { throw new Error("Foto tidak bisa dibaca. Pakai file JPG, PNG, atau WebP."); });
    }
    function scaleTo(src, w, h) {
        let cur = src, cw = src.width, ch = src.height;
        do {
            const nw = w > cw ? Math.min(w, cw * 2) : Math.max(w, Math.ceil(cw / 2)), nh = h > ch ? Math.min(h, ch * 2) : Math.max(h, Math.ceil(ch / 2));
            const c = document.createElement("canvas");
            c.width = nw;
            c.height = nh;
            const g = c.getContext("2d", { willReadFrequently: true });
            g.imageSmoothingQuality = "high";
            g.drawImage(cur, 0, 0, nw, nh);
            cur = c;
            cw = nw;
            ch = nh;
        } while (cw !== w || ch !== h);
        return cur;
    }
    function hdFix(px, w, h, sh, dn) {
        if (!sh && !dn)
            return;
        const src = px.slice(), K = [1, 2, 1, 2, 4, 2, 1, 2, 1], s2 = 2 * dn * dn + 1;
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4;
                let a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0, l0 = 255, l1 = 255, l2 = 255, u0 = 0, u1 = 0, u2 = 0, sw = 0, t = 0;
                for (let dy = -1; dy <= 1; dy++)
                    for (let dx = -1; dx <= 1; dx++, t++) {
                        const j = (Math.min(h - 1, Math.max(0, y + dy)) * w + Math.min(w - 1, Math.max(0, x + dx))) * 4, k = K[t];
                        const r = src[j], g = src[j + 1], b = src[j + 2];
                        const wt = dn ? 1 / (1 + ((r - src[i]) ** 2 + (g - src[i + 1]) ** 2 + (b - src[i + 2]) ** 2) / s2) : (t === 4 ? 1 : 0);
                        sw += wt;
                        a0 += r * wt;
                        a1 += g * wt;
                        a2 += b * wt;
                        b0 += r * k;
                        b1 += g * k;
                        b2 += b * k;
                        if (r < l0)
                            l0 = r;
                        if (r > u0)
                            u0 = r;
                        if (g < l1)
                            l1 = g;
                        if (g > u1)
                            u1 = g;
                        if (b < l2)
                            l2 = b;
                        if (b > u2)
                            u2 = b;
                    }
                const c0 = a0 / sw, c1 = a1 / sw, c2 = a2 / sw;
                px[i] = Math.max(l0, Math.min(u0, c0 + sh * (c0 - b0 / 16)));
                px[i + 1] = Math.max(l1, Math.min(u1, c1 + sh * (c1 - b1 / 16)));
                px[i + 2] = Math.max(l2, Math.min(u2, c2 + sh * (c2 - b2 / 16)));
            }
    }
    function tracePhoto(bmp, o) {
        const n = o.n, up = o.hd || 1, bw = bmp.width, bh = bmp.height, base = o.detail / Math.max(bw, bh);
        const sc = Math.min(base * up, Math.sqrt(3.5e6 / (bw * bh)));
        const w = Math.max(4, Math.round(bw * sc)), h = Math.max(4, Math.round(bh * sc)), N = w * h;
        const CW = o.W || w, CH = o.H || h;
        const g = scaleTo(bmp, w, h).getContext("2d", { willReadFrequently: true });
        if (bmp.close)
            bmp.close();
        const px = g.getImageData(0, 0, w, h).data, specs = [], split = o.mode === "shape", excl = o.mode === "color", kk = Math.max(1, sc / base);
        if (up > 1)
            hdFix(px, w, h, 1, 12);
        if (o.rmbg)
            removeBg(px, w, h, o.tol);
        if (n === 2) {
            const thr = o.thr, dark = new Uint8ClampedArray(N), base = new Uint8ClampedArray(N), lt = new Uint8ClampedArray(N);
            const ds = [0, 0, 0, 0], ls = [0, 0, 0, 0];
            for (let i = 0; i < N; i++) {
                const al = px[i * 4 + 3];
                if (!al)
                    continue;
                const lum = px[i * 4] * .3 + px[i * 4 + 1] * .6 + px[i * 4 + 2] * .1, s = lum < thr ? ds : ls;
                base[i] = al;
                dark[i] = Math.min(al, 127.5 + thr - lum);
                lt[i] = Math.min(al, 127.5 + lum - thr);
                s[0] += px[i * 4];
                s[1] += px[i * 4 + 1];
                s[2] += px[i * 4 + 2];
                s[3]++;
            }
            const avg = (s, d) => s[3] ? hex([s[0] / s[3], s[1] / s[3], s[2] / s[3]]) : d;
            specs.push({ color: avg(ls, "#ffffff"), field: split ? lt : base }, { color: avg(ds, "#000000"), field: dark });
        }
        else {
            const q = quantize(px, n, o.v3), cnt = q.pal.map(() => 0), rank = [];
            q.lab.forEach(l => { if (l >= 0)
                cnt[l]++; });
            let order = q.pal.map((_, j) => j).filter(j => cnt[j]).sort((a, b) => cnt[b] - cnt[a]);
            {
                const keep = [], P = q.pal;
                order.forEach(c => {
                    const col = P[c];
                    let drop = keep.some(a => Math.hypot(col[0] - P[a][0], col[1] - P[a][1], col[2] - P[a][2]) < 32);
                    for (let x = 0; x < keep.length && !drop; x++)
                        for (let y = x + 1; y < keep.length && !drop; y++) {
                            const A = P[keep[x]], B = P[keep[y]], v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1;
                            const t = Math.max(0, Math.min(1, ((col[0] - A[0]) * v[0] + (col[1] - A[1]) * v[1] + (col[2] - A[2]) * v[2]) / l2));
                            const dd = Math.hypot(col[0] - A[0] - t * v[0], col[1] - A[1] - t * v[1], col[2] - A[2] - t * v[2]);
                            if (dd < 40 && t > .1 && t < .9 && cnt[c] < .3 * Math.min(cnt[keep[x]], cnt[keep[y]]))
                                drop = true;
                        }
                    if (!drop)
                        keep.push(c);
                });
                order = keep;
                const mp = P.map(c => order.reduce((b, k) => Math.hypot(c[0] - P[k][0], c[1] - P[k][1], c[2] - P[k][2]) < Math.hypot(c[0] - P[b][0], c[1] - P[b][1], c[2] - P[b][2]) ? k : b, order[0]));
                for (let i = 0; i < q.lab.length; i++)
                    if (q.lab[i] >= 0)
                        q.lab[i] = mp[q.lab[i]];
            }
            order.forEach((col, j) => { rank[col] = j; });
            const m = order.length, pal = order.map(c => q.pal[c]), F = split ? [] : pal.map(() => new Uint8ClampedArray(N));
            if (!split) {
                const d = new Float32Array(m), suf = new Float32Array(m + 1);
                for (let i = 0; i < N; i++) {
                    const al = px[i * 4 + 3], r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2];
                    F[0][i] = al;
                    if (al < 128)
                        continue;
                    for (let t = 0; t < m; t++)
                        d[t] = Math.sqrt((pal[t][0] - r) ** 2 + (pal[t][1] - gg) ** 2 + (pal[t][2] - b) ** 2);
                    suf[m] = 1e9;
                    for (let t = m - 1; t >= 0; t--)
                        suf[t] = Math.min(suf[t + 1], d[t]);
                    let lo = 1e9;
                    for (let t = 1; t < m; t++) {
                        lo = Math.min(lo, d[t - 1]);
                        F[t][i] = Math.min(al, 127.5 + 6 * (excl ? Math.min(lo, suf[t + 1]) - d[t] : lo - suf[t]));
                    }
                }
            }
            if (excl)
                for (let t = 1; t < m; t++) {
                    const A = F[t], B = A.slice();
                    for (let y = 0; y < h; y++)
                        for (let x = 0; x < w; x++) {
                            const i = y * w + x, mx = Math.max(x > 0 ? A[i - 1] : 0, x < w - 1 ? A[i + 1] : 0, y > 0 ? A[i - w] : 0, y < h - 1 ? A[i + w] : 0) * .62;
                            if (mx > B[i])
                                B[i] = mx;
                        }
                    F[t] = B;
                }
            order.forEach((col, j) => specs.push({ color: hex(q.pal[col]), field: split ? null : F[j], make: () => {
                    const a = new Uint8ClampedArray(N);
                    for (let i = 0; i < N; i++)
                        if (q.lab[i] >= 0 && (split ? q.lab[i] === col : rank[q.lab[i]] >= j))
                            a[i] = 255;
                    const s = soften(a, w, h);
                    if (split)
                        for (let i = 0; i < N; i++)
                            s[i] += 60;
                    return s;
                } }));
        }
        const z = Math.min(CW / w, CH / h), out = [], parts = [], ox = (CW - w * z) / 2, oy = (CH - h * z) / 2;
        EPS = o.smo / 10;
        MINA = o.spk * kk * kk;
        try {
            specs.forEach(sp => {
                const m = document.createElement("canvas");
                m.width = w;
                m.height = h;
                const mg = m.getContext("2d"), im = mg.createImageData(w, h), fd = sp.field || sp.make();
                for (let i = 0; i < N; i++)
                    im.data[i * 4 + 3] = fd[i];
                mg.putImageData(im, 0, 0);
                LOOPS = split ? [] : null;
                const d = trace([0, 0, w, h], 0, 2, t => t.drawImage(m, 0, 0));
                if (split) {
                    const top = LOOPS.reduce((b, l) => Math.abs(l.a) > Math.abs(b.a) ? l : b, { a: 0 });
                    LOOPS.forEach(l => { if (Math.sign(l.a) === Math.sign(top.a))
                        parts.push({ d: l.d, a: Math.abs(l.a), color: sp.color }); });
                }
                else if (d)
                    out.push({ d, color: sp.color, x: ox, y: oy, s: z });
            });
        }
        finally {
            EPS = .8;
            MINA = 0;
            LOOPS = null;
        }
        if (split) {
            parts.sort((a, b) => b.a - a.a);
            parts.slice(0, 1500).forEach(q => out.push({ d: q.d, color: q.color, x: ox, y: oy, s: z }));
            return { out, W: CW, H: CH, note: (parts.length > 1500 ? "Dibatasi 1500 objek terbesar. " : "") + "Tiap bentuk jadi objek sendiri, tanpa lubang, urut dari yang terbesar. Terlalu banyak layer? Naikkan Buang bintik." };
        }
        return { out, W: CW, H: CH, note: n === 2 ? "Mode 2 warna: layer pertama adalah latar." : (excl ? "Tiap warna jadi satu objek murni (layer pertama = dasar seluruh gambar)." : "Tiap warna jadi satu layer bertumpuk.") };
    }
    async function importPhoto(file) {
        const r = tracePhoto(await readBitmap(file), {
            n: +$("ncol").value, detail: +$("det").value, thr: +$("thr").value, smo: +$("smo").value, spk: +$("spk").value,
            mode: $("split").value, rmbg: $("rmbg").checked, tol: +$("tol").value, hd: +$("hdx").value, W, H
        });
        return { out: r.out, note: r.note + " Kurang pas? Urungkan, atur slider, unggah lagi." };
    }
    function importSVG(text) {
        const svg = load(text);
        let vb = svg.viewBox.baseVal;
        if (!vb || !vb.width) {
            const sw = svg.getAttribute("width"), sh = svg.getAttribute("height");
            vb = (parseFloat(sw) && parseFloat(sh) && !/%/.test(sw + sh))
                ? { x: 0, y: 0, width: svg.width.baseVal.value, height: svg.height.baseVal.value }
                : svg.getBBox();
            svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.width} ${vb.height}`);
            vb = svg.viewBox.baseVal;
        }
        svg.setAttribute("width", vb.width);
        svg.setAttribute("height", vb.height);
        const z = Math.min(W / vb.width, H / vb.height), cx = vb.x + vb.width / 2, cy = vb.y + vb.height / 2;
        const inv = svg.getScreenCTM().inverse(), out = [];
        const rgb = v => {
            if (v === "none")
                return null;
            if (v.startsWith("url"))
                return "#808080";
            const a = argb(v, 1);
            return a && a.slice(1, 3) !== "00" ? "#" + a.slice(3) : null;
        };
        svg.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon").forEach(el => {
            if (el.closest("defs,clipPath,mask,symbol,pattern,marker"))
                return;
            const st = getComputedStyle(el);
            if (st.visibility === "hidden")
                return;
            for (let n = el; n && n.nodeType === 1; n = n.parentNode)
                if (getComputedStyle(n).display === "none")
                    return;
            const fill = el.localName === "line" ? null : rgb(st.fill), stroke = rgb(st.stroke);
            if (!fill && !stroke)
                return;
            const subs = parsePath(toD(el));
            if (!subs.length)
                return;
            const m = inv.multiply(el.getScreenCTM()), pts = [];
            const tr = ([x, y]) => {
                const p = [(m.a * x + m.c * y + m.e - cx) * z + W / 2, (m.b * x + m.d * y + m.f - cy) * z + H / 2];
                pts.push(p);
                return p;
            };
            const d = subs.map(s => "M" + f(tr(s.start)) + s.segs.map(g => g.c1 ? `C${f(tr(g.c1))} ${f(tr(g.c2))} ${f(tr(g.p))}` : "L" + f(tr(g.p))).join("")).join("");
            if (fill)
                out.push({ d, color: fill, x: 0, y: 0, s: 1 });
            if (stroke) {
                const sw = (parseFloat(st.strokeWidth) || 1) * Math.hypot(m.a, m.b) * z;
                const o = trace(box(pts), sw, 1, g => {
                    g.lineWidth = sw;
                    g.lineJoin = "round";
                    g.lineCap = st.strokeLinecap;
                    g.stroke(new Path2D(d));
                });
                if (o)
                    out.push({ d: o, color: stroke, x: 0, y: 0, s: 1 });
            }
        });
        if (!out.length)
            throw new Error("Tidak ada bentuk yang bisa diimpor dari SVG ini.");
        const note = [];
        if (svg.querySelector("text"))
            note.push("Teks dilewati, ubah jadi path dulu.");
        if (/<image[\s>]/i.test(text))
            note.push("Gambar di dalam SVG dilewati.");
        return { out, note: note.join(" ") };
    }
    $("imp").onchange = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file)
            return;
        $("dinfo").textContent = "Memproses " + file.name + "...";
        await new Promise(r => setTimeout(r, 30));
        try {
            const r = /svg/i.test(file.type) || /\.svg$/i.test(file.name) ? importSVG(await file.text()) : await importPhoto(file);
            shapes.push(...r.out);
            commit();
            $("dinfo").textContent = `${r.out.length} layer ditambahkan. ${r.note}`;
        }
        catch (err) {
            $("dinfo").textContent = err.message || "File tidak bisa dibaca. Coba JPG, PNG, atau SVG.";
        }
    };
    ["ncol", "det", "thr", "smo", "spk", "tol"].forEach(id => { $(id).oninput = () => { $(id + "val").textContent = $(id).value; }; });
    const tick = () => new Promise(r => setTimeout(r, 30));
    const save = (data, type, name) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    const copyText = async (text, info) => {
        try {
            await navigator.clipboard.writeText(text);
            $(info).textContent = "Disalin ke papan klip.";
        }
        catch {
            $(info).textContent = "Gagal menyalin. Pakai tombol Unduh.";
        }
    };
    const baseName = f => f.name.replace(/\.[^.]+$/, "") || "hasil";
    function photoUI(p, split) {
        const sl = (k, label, min, max, val, step = 1) => `<label for="${p}-${k}">${label}: <output id="${p}-${k}val">${val}</output></label><input type="range" id="${p}-${k}" min="${min}" max="${max}" step="${step}" value="${val}">`;
        $(p + "-ui").innerHTML =
            `<div class="row"><div>${sl("ncol", "Warna foto", 2, 16, 2)}</div><div>${sl("det", "Detail foto", 300, 2000, 1200, 100)}</div></div>` +
                `<div class="row"><div>${sl("thr", "Ambang gelap", 40, 220, 128)}</div><div>${sl("smo", "Kehalusan", 1, 20, 6)}</div></div>` +
                sl("spk", "Buang bintik", 0, 400, 12) +
                `<label for="${p}-hd">HD otomatis sebelum trace</label><select id="${p}-hd"><option value="1">Mati</option><option value="2" selected>2x (detail kecil tetap jelas)</option><option value="3">3x</option></select>` +
                `<label for="${p}-split">Mode objek</label><select id="${p}-split"><option value="stack">Satu warna = satu objek (bertumpuk, tanpa celah)</option><option value="color">Satu warna = satu objek (murni, mudah diedit)</option><option value="shape">Tiap bentuk jadi objek (banyak layer, bisa lag)</option></select>`;
        ["ncol", "det", "thr", "smo", "spk"].forEach(k => { $(`${p}-${k}`).oninput = () => { $(`${p}-${k}val`).textContent = $(`${p}-${k}`).value; }; });
    }
    const photoOpts = p => ({
        n: +$(p + "-ncol").value, detail: +$(p + "-det").value, thr: +$(p + "-thr").value,
        smo: +$(p + "-smo").value, spk: +$(p + "-spk").value, mode: $(p + "-split").value, rmbg: false, hd: +$(p + "-hd").value
    });
    photoUI("r2s", false);
    photoUI("r2x", false);
    let r2sOut = "", r2sName = "hasil";
    $("r2s-file").onchange = e => {
        const f = e.target.files[0];
        if (!f)
            return;
        r2sName = baseName(f);
        $("r2s-info").textContent = f.name + " dimuat. Atur slider lalu tekan Konversi ke SVG.";
    };
    $("r2s-go").onclick = async () => {
        const file = $("r2s-file").files[0];
        $("r2s-dl").disabled = $("r2s-copy").disabled = true;
        $("r2s-pv").hidden = true;
        if (!file) {
            $("r2s-info").textContent = "Pilih foto dulu.";
            return;
        }
        $("r2s-info").textContent = "Memproses " + file.name + "...";
        await tick();
        try {
            const r = tracePhoto(await readBitmap(file), photoOpts("r2s"));
            if (!r.out.length)
                throw new Error("Tidak ada bentuk yang terdeteksi. Coba ubah Ambang gelap atau Warna.");
            r2sOut = svgDoc(r.out, r.W, r.H);
            $("r2s-pv").innerHTML = r2sOut;
            $("r2s-pv").hidden = false;
            $("r2s-dl").disabled = $("r2s-copy").disabled = false;
            $("r2s-info").textContent = `Selesai: ${r.out.length} layer, ${Math.ceil(r2sOut.length / 1024)} KB. ${r.note} Kurang pas? Atur slider lalu konversi lagi.`;
        }
        catch (err) {
            $("r2s-info").textContent = err.message || "Gagal memproses foto.";
        }
    };
    $("r2s-dl").onclick = () => save(r2sOut, "image/svg+xml", r2sName + ".svg");
    $("r2s-copy").onclick = () => copyText(r2sOut, "r2s-info");
    let r2xOut = "", r2xName = "hasil";
    $("r2x-file").onchange = e => {
        const f = e.target.files[0];
        if (!f)
            return;
        r2xName = baseName(f);
        $("r2x-info").textContent = f.name + " dimuat. Atur slider lalu tekan Konversi ke XML.";
    };
    $("r2x-go").onclick = async () => {
        const file = $("r2x-file").files[0];
        $("r2x-dl").disabled = $("r2x-copy").disabled = true;
        $("r2x-pv").hidden = true;
        if (!file) {
            $("r2x-info").textContent = "Pilih foto dulu.";
            return;
        }
        $("r2x-info").textContent = "Memproses " + file.name + "...";
        await tick();
        try {
            const [cw, ch] = $("r2x-ratio").value.split("x").map(Number);
            const r = tracePhoto(await readBitmap(file), { ...photoOpts("r2x"), W: cw, H: ch });
            if (!r.out.length)
                throw new Error("Tidak ada bentuk yang terdeteksi. Coba ubah Ambang gelap atau Warna.");
            const x = convert(svgDoc(r.out, cw, ch), {
                W: cw, H: ch, total: Math.round((+$("r2x-dur").value || 5) * 1000),
                bg: $("r2x-bg").value, holes: true, name: r2xName
            });
            r2xOut = x.xml;
            $("r2x-pv").innerHTML = x.preview;
            $("r2x-pv").hidden = false;
            $("r2x-dl").disabled = $("r2x-copy").disabled = false;
            $("r2x-info").textContent = [`Selesai: ${x.count} layer (otomatis dalam 1 grup). Pratinjau adalah perkiraan. ${r.note}`, ...x.warn].join("\n");
        }
        catch (err) {
            $("r2x-info").textContent = err.message || "Gagal memproses foto.";
        }
    };
    $("r2x-dl").onclick = () => save(r2xOut, "application/xml", r2xName + ".xml");
    $("r2x-copy").onclick = () => copyText(r2xOut, "r2x-info");
    const rb = { w: 0, h: 0, px: null, auto: null, key: null, seed: -1, name: "foto", pick: false, timer: 0 };
    const cv = $("rb-cv"), cg = cv.getContext("2d", { willReadFrequently: true });
    function autoKey(px, w, h) {
        const edge = [], hist = new Map();
        for (let x = 0; x < w; x++)
            edge.push(x, (h - 1) * w + x);
        for (let y = 0; y < h; y++)
            edge.push(y * w, y * w + w - 1);
        const solid = edge.filter(i => px[i * 4 + 3] > 127);
        if (solid.length < edge.length / 2)
            return null;
        for (const i of solid) {
            const k = (px[i * 4] >> 4) << 8 | (px[i * 4 + 1] >> 4) << 4 | px[i * 4 + 2] >> 4, e = hist.get(k) || [0, 0, 0, 0];
            e[0] += px[i * 4];
            e[1] += px[i * 4 + 1];
            e[2] += px[i * 4 + 2];
            e[3]++;
            hist.set(k, e);
        }
        const t = [...hist.values()].reduce((a, b) => b[3] > a[3] ? b : a);
        return [t[0] / t[3], t[1] / t[3], t[2] / t[3]];
    }
    function bgMask(px, w, h, tol, mode, key, seed) {
        const N = w * h, t2 = tol * tol, gone = new Uint8Array(N);
        const alike = i => px[i * 4 + 3] < 128 ||
            (key && (px[i * 4] - key[0]) ** 2 + (px[i * 4 + 1] - key[1]) ** 2 + (px[i * 4 + 2] - key[2]) ** 2 <= t2);
        if (mode === "all") {
            for (let i = 0; i < N; i++)
                if (alike(i))
                    gone[i] = 1;
            return gone;
        }
        const stack = new Int32Array(N);
        let sp = 0;
        const add = i => { if (!gone[i] && alike(i)) {
            gone[i] = 1;
            stack[sp++] = i;
        } };
        for (let x = 0; x < w; x++) {
            add(x);
            add((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
            add(y * w);
            add(y * w + w - 1);
        }
        if (seed >= 0)
            add(seed);
        while (sp) {
            const i = stack[--sp], x = i % w;
            if (x > 0)
                add(i - 1);
            if (x < w - 1)
                add(i + 1);
            if (i >= w)
                add(i - w);
            if (i < N - w)
                add(i + w);
        }
        return gone;
    }
    function rbRender() {
        if (!rb.px)
            return;
        const { w, h } = rb, N = w * h, key = rb.key || rb.auto;
        const gone = bgMask(rb.px, w, h, +$("rb-tol").value, $("rb-mode").value, key, rb.seed);
        let a = new Uint8ClampedArray(N), removed = 0;
        for (let i = 0; i < N; i++) {
            if (gone[i])
                removed++;
            else
                a[i] = 255;
        }
        for (let k = +$("rb-erode").value; k > 0; k--) {
            const b = a.slice();
            for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++) {
                    const i = y * w + x;
                    if (a[i] && ((x > 0 && !a[i - 1]) || (x < w - 1 && !a[i + 1]) || (y > 0 && !a[i - w]) || (y < h - 1 && !a[i + w])))
                        b[i] = 0;
                }
            a = b;
        }
        for (let k = +$("rb-soft").value; k > 0; k--)
            a = soften(a, w, h);
        const out = cg.createImageData(w, h);
        out.data.set(rb.px);
        for (let i = 0; i < N; i++)
            out.data[i * 4 + 3] = Math.min(rb.px[i * 4 + 3], a[i]);
        cg.putImageData(out, 0, 0);
        const pct = Math.round(removed * 100 / N);
        $("rb-info").textContent = (pct === 0
            ? "Belum ada latar yang terhapus. Naikkan toleransi atau pilih warna latar manual."
            : `${pct}% area dihapus.`) +
            (key ? ` Warna latar: ${hex(key)}.` : "") + ` Ukuran ${w}×${h}.`;
    }
    const rbLater = () => { clearTimeout(rb.timer); rb.timer = setTimeout(rbRender, 120); };
    $("rb-file").onchange = async (e) => {
        const file = e.target.files[0];
        if (!file)
            return;
        $("rb-dl").disabled = true;
        $("rb-pv").hidden = true;
        $("rb-info").textContent = "Memuat " + file.name + "...";
        await tick();
        try {
            const bmp = await readBitmap(file);
            const sc = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
            const w = Math.max(1, Math.round(bmp.width * sc)), h = Math.max(1, Math.round(bmp.height * sc));
            cv.width = w;
            cv.height = h;
            cg.imageSmoothingQuality = "high";
            cg.drawImage(bmp, 0, 0, w, h);
            if (bmp.close)
                bmp.close();
            rb.px = cg.getImageData(0, 0, w, h).data;
            rb.w = w;
            rb.h = h;
            rb.key = null;
            rb.seed = -1;
            rb.name = baseName(file);
            rb.auto = autoKey(rb.px, w, h);
            $("rb-pv").hidden = false;
            $("rb-dl").disabled = false;
            rbRender();
        }
        catch (err) {
            rb.px = null;
            $("rb-info").textContent = err.message || "Foto tidak bisa dibaca.";
        }
    };
    ["tol", "erode", "soft"].forEach(k => {
        $("rb-" + k).oninput = () => { $(`rb-${k}val`).textContent = $("rb-" + k).value; rbLater(); };
    });
    $("rb-mode").onchange = rbLater;
    $("rb-view").onchange = () => {
        const v = $("rb-view").value;
        $("rb-pv").classList.toggle("checker", v === "checker");
        $("rb-pv").style.background = v === "checker" ? "" : v;
    };
    $("rb-pick").onclick = () => {
        rb.pick = !rb.pick;
        $("rb-pick").setAttribute("aria-pressed", rb.pick);
        cv.classList.toggle("pick", rb.pick);
        if (rb.pick)
            $("rb-info").textContent = "Ketuk bagian latar pada gambar untuk memilih warnanya.";
    };
    $("rb-auto").onclick = () => { rb.key = null; rb.seed = -1; rbRender(); };
    cv.onclick = e => {
        if (!rb.pick || !rb.px)
            return;
        const r = cv.getBoundingClientRect();
        const x = Math.min(rb.w - 1, Math.max(0, Math.floor((e.clientX - r.left) * rb.w / r.width)));
        const y = Math.min(rb.h - 1, Math.max(0, Math.floor((e.clientY - r.top) * rb.h / r.height)));
        const i = y * rb.w + x;
        rb.key = [rb.px[i * 4], rb.px[i * 4 + 1], rb.px[i * 4 + 2]];
        rb.seed = i;
        rb.pick = false;
        $("rb-pick").setAttribute("aria-pressed", false);
        cv.classList.remove("pick");
        rbRender();
    };
    $("rb-dl").onclick = () => cv.toBlob(b => { if (b)
        save(b, "image/png", rb.name + "-tanpa-latar.png"); }, "image/png");
    const hd = { blob: null, name: "foto" };
    $("hd-file").onchange = e => {
        const f = e.target.files[0];
        if (f) {
            hd.name = baseName(f);
            $("hd-info").textContent = f.name + " dimuat. Atur lalu tekan HD-kan foto.";
        }
    };
    ["sh", "dn"].forEach(k => { $("hd-" + k).oninput = () => { $(`hd-${k}val`).textContent = $("hd-" + k).value; }; });
    $("hd-go").onclick = async () => {
        const file = $("hd-file").files[0];
        $("hd-dl").disabled = $("hd-use").disabled = true;
        if (!file) {
            $("hd-info").textContent = "Pilih foto dulu.";
            return;
        }
        $("hd-info").textContent = "Memproses " + file.name + "...";
        await tick();
        try {
            const bmp = await readBitmap(file);
            const sc = Math.min(+$("hd-x").value, 4096 / Math.max(bmp.width, bmp.height), Math.sqrt(1.4e7 / (bmp.width * bmp.height)));
            const w = Math.max(4, Math.round(bmp.width * sc)), h = Math.max(4, Math.round(bmp.height * sc));
            const c = scaleTo(bmp, w, h), g = c.getContext("2d", { willReadFrequently: true });
            if (bmp.close)
                bmp.close();
            const im = g.getImageData(0, 0, w, h);
            hdFix(im.data, w, h, +$("hd-sh").value, +$("hd-dn").value);
            g.putImageData(im, 0, 0);
            $("hd-cv").width = w;
            $("hd-cv").height = h;
            $("hd-cv").getContext("2d").drawImage(c, 0, 0);
            $("hd-pv").hidden = false;
            hd.blob = await new Promise(r => c.toBlob(r, "image/png"));
            $("hd-dl").disabled = $("hd-use").disabled = false;
            $("hd-info").textContent = `Selesai: ${w}×${h} px (${sc.toFixed(1)}x). Langsung pakai di Raster ke SVG supaya detail kecil tetap tajam.`;
        }
        catch (err) {
            $("hd-info").textContent = err.message || "Gagal memproses foto.";
        }
    };
    $("hd-dl").onclick = () => save(hd.blob, "image/png", hd.name + "-hd.png");
    $("hd-use").onclick = () => {
        const dt = new DataTransfer();
        dt.items.add(new File([hd.blob], hd.name + "-hd.png", { type: "image/png" }));
        $("r2s-file").files = dt.files;
        r2sName = hd.name + "-hd";
        $("r2s-hd").value = "1";
        tab("r2s");
        $("r2s-info").textContent = "Foto HD dimuat. Atur slider lalu tekan Konversi ke SVG.";
    };
    window.__vec = { tracePhoto, readBitmap, svgDoc };
    window.onbeforeunload = e => { if (shapes.length) {
        e.preventDefault();
        e.returnValue = "";
    } };
    render();
})();
