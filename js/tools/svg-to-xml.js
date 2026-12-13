"use strict";
const $ = id => document.getElementById(id);
let xmlOut = "", fileName = "hasil";
$("file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f)
        return;
    const text = await f.text();
    if (!/<svg[\s>]/i.test(text)) {
        e.target.value = "";
        $("code").value = "";
        $("info").textContent = "File ini bukan SVG. Untuk foto JPG/PNG, pakai tab Raster ke SVG atau Raster ke XML.";
        return;
    }
    fileName = f.name.replace(/\.svg$/i, "");
    $("code").value = text;
    $("info").textContent = f.name + " dimuat. Tekan Konversi ke XML.";
};
function parsePath(d) {
    let i = 0;
    const skip = () => { while (i < d.length && /[\s,]/.test(d[i]))
        i++; };
    const num = () => {
        skip();
        const re = /[+-]?(\d*\.\d+|\d+\.?)([eE][+-]?\d+)?/y;
        re.lastIndex = i;
        const m = re.exec(d);
        if (!m)
            throw new Error("Data path rusak");
        i = re.lastIndex;
        return parseFloat(m[0]);
    };
    const flag = () => { skip(); return d[i++] === "1" ? 1 : 0; };
    const subs = [];
    let sub = null, cmd = "", x = 0, y = 0, sx = 0, sy = 0, lc = null, lq = null;
    const open = () => { if (!sub) {
        sub = { start: [x, y], segs: [] };
        subs.push(sub);
    } };
    const line = (nx, ny) => { open(); sub.segs.push({ p: [nx, ny] }); x = nx; y = ny; };
    const cubic = (a, b, c, e, nx, ny) => { open(); sub.segs.push({ c1: [a, b], c2: [c, e], p: [nx, ny] }); x = nx; y = ny; };
    while (true) {
        skip();
        if (i >= d.length)
            break;
        if (/[a-z]/i.test(d[i]))
            cmd = d[i++];
        const C = cmd.toUpperCase(), rel = cmd !== C;
        const ox = rel ? x : 0, oy = rel ? y : 0;
        let nc = null, nq = null;
        if (C === "Z") {
            if (sub && (x !== sx || y !== sy))
                line(sx, sy);
            x = sx;
            y = sy;
            sub = null;
            cmd = "";
        }
        else if (C === "M") {
            x = num() + ox;
            y = num() + oy;
            sx = x;
            sy = y;
            sub = null;
            open();
            cmd = rel ? "l" : "L";
        }
        else if (C === "L")
            line(num() + ox, num() + oy);
        else if (C === "H")
            line(num() + ox, y);
        else if (C === "V")
            line(x, num() + oy);
        else if (C === "C" || C === "S") {
            let a, b;
            if (C === "C") {
                a = num() + ox;
                b = num() + oy;
            }
            else {
                a = lc ? 2 * x - lc[0] : x;
                b = lc ? 2 * y - lc[1] : y;
            }
            const c = num() + ox, e = num() + oy, nx = num() + ox, ny = num() + oy;
            nc = [c, e];
            cubic(a, b, c, e, nx, ny);
        }
        else if (C === "Q" || C === "T") {
            let qx, qy;
            if (C === "Q") {
                qx = num() + ox;
                qy = num() + oy;
            }
            else {
                qx = lq ? 2 * x - lq[0] : x;
                qy = lq ? 2 * y - lq[1] : y;
            }
            const nx = num() + ox, ny = num() + oy;
            nq = [qx, qy];
            cubic(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), nx + 2 / 3 * (qx - nx), ny + 2 / 3 * (qy - ny), nx, ny);
        }
        else if (C === "A") {
            const rx = num(), ry = num(), rot = num(), large = flag(), sweep = flag();
            const nx = num() + ox, ny = num() + oy;
            const curves = arc(x, y, rx, ry, rot, large, sweep, nx, ny);
            if (!curves)
                line(nx, ny);
            else
                curves.forEach(c => cubic(...c));
        }
        else
            throw new Error("Perintah path tidak dikenal: " + cmd);
        lc = nc;
        lq = nq;
    }
    return subs.filter(s => s.segs.length);
}
function arc(x1, y1, rx, ry, deg, large, sweep, x2, y2) {
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    if (!rx || !ry || (x1 === x2 && y1 === y2))
        return null;
    const phi = deg * Math.PI / 180, cs = Math.cos(phi), sn = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
    const px = cs * dx + sn * dy, py = -sn * dx + cs * dy;
    const l = px * px / (rx * rx) + py * py / (ry * ry);
    if (l > 1) {
        rx *= Math.sqrt(l);
        ry *= Math.sqrt(l);
    }
    const den = rx * rx * py * py + ry * ry * px * px;
    const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - den) / den));
    const cxp = k * rx * py / ry, cyp = -k * ry * px / rx;
    const cx = cs * cxp - sn * cyp + (x1 + x2) / 2, cy = sn * cxp + cs * cyp + (y1 + y2) / 2;
    const t1 = Math.atan2((py - cyp) / ry, (px - cxp) / rx);
    let dt = Math.atan2((-py - cyp) / ry, (-px - cxp) / rx) - t1;
    if (!sweep && dt > 0)
        dt -= 2 * Math.PI;
    if (sweep && dt < 0)
        dt += 2 * Math.PI;
    const n = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-6) || 1;
    const step = dt / n, a = 4 / 3 * Math.tan(step / 4);
    const at = (u, v) => [cx + cs * rx * u - sn * ry * v, cy + sn * rx * u + cs * ry * v];
    const out = [];
    for (let j = 0; j < n; j++) {
        const s = t1 + j * step, e = s + step;
        out.push([
            ...at(Math.cos(s) - a * Math.sin(s), Math.sin(s) + a * Math.cos(s)),
            ...at(Math.cos(e) + a * Math.sin(e), Math.sin(e) - a * Math.cos(e)),
            ...(j === n - 1 ? [x2, y2] : at(Math.cos(e), Math.sin(e)))
        ]);
    }
    return out;
}
function toD(el) {
    const v = n => el[n] ? el[n].baseVal.value : 0;
    const ellipse = (cx, cy, rx, ry) => rx > 0 && ry > 0 ?
        `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z` : "";
    switch (el.localName) {
        case "path": return el.getAttribute("d") || "";
        case "circle": return ellipse(v("cx"), v("cy"), v("r"), v("r"));
        case "ellipse": return ellipse(v("cx"), v("cy"), v("rx"), v("ry"));
        case "line": return `M${v("x1")} ${v("y1")}L${v("x2")} ${v("y2")}`;
        case "polyline":
        case "polygon": {
            const p = (el.getAttribute("points") || "").match(/[+-]?(\d*\.\d+|\d+\.?)([eE][+-]?\d+)?/g);
            if (!p || p.length < 4)
                return "";
            return "M" + p.slice(0, p.length - p.length % 2).join(" ") + (el.localName === "polygon" ? "Z" : "");
        }
        case "rect": {
            const x = v("x"), y = v("y"), w = v("width"), h = v("height");
            if (w <= 0 || h <= 0)
                return "";
            let rx = el.hasAttribute("rx") ? v("rx") : v("ry");
            let ry = el.hasAttribute("ry") ? v("ry") : rx;
            rx = Math.min(rx, w / 2);
            ry = Math.min(ry, h / 2);
            if (!rx || !ry)
                return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
            const a = `A${rx} ${ry} 0 0 1`;
            return `M${x + rx} ${y}H${x + w - rx}${a} ${x + w} ${y + ry}V${y + h - ry}${a} ${x + w - rx} ${y + h}H${x + rx}${a} ${x} ${y + h - ry}V${y + ry}${a} ${x + rx} ${y}Z`;
        }
    }
    return "";
}
const points = s => {
    const out = [s.start];
    let a = s.start;
    for (const g of s.segs) {
        if (g.c1)
            for (let k = 1; k <= 8; k++) {
                const t = k / 8, u = 1 - t;
                out.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * g.c1[j] + 3 * u * t * t * g.c2[j] + t * t * t * g.p[j]));
            }
        else
            out.push(g.p);
        a = g.p;
    }
    return out;
};
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const inside = (pt, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[i], b = poly[j];
        if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0])
            c = !c;
    }
    return c;
};
function close(s) {
    const end = s.segs[s.segs.length - 1].p;
    if (Math.hypot(end[0] - s.start[0], end[1] - s.start[1]) > 1e-3)
        s.segs.push({ p: s.start });
    return s;
}
function reverse(s) {
    const from = [s.start, ...s.segs.map(g => g.p)];
    const segs = s.segs.map((g, i) => g.c1 ? { c1: g.c2, c2: g.c1, p: from[i] } : { p: from[i] }).reverse();
    return { start: from[from.length - 1], segs };
}
const contains = (a, b) => b[0] >= a[0] && b[1] >= a[1] && b[2] <= a[2] && b[3] <= a[3];
function bridge(subs) {
    const items = subs.map(s => { close(s); const pts = points(s); return { s, pts, size: Math.abs(area(pts)), parent: null, depth: 0, bb: [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))] }; })
        .sort((a, b) => b.size - a.size);
    items.forEach((it, i) => {
        for (let j = i - 1; j >= 0; j--)
            if (contains(items[j].bb, it.bb) && inside(it.pts[1], items[j].pts)) {
                it.parent = items[j];
                it.depth = items[j].depth + 1;
                break;
            }
    });
    return items.filter(it => it.depth % 2 === 0).map(outer => {
        let res = outer.s;
        const dir = Math.sign(area(outer.pts));
        for (const h of items.filter(it => it.parent === outer)) {
            const hole = Math.sign(area(h.pts)) === dir ? reverse(h.s) : h.s;
            const a = [res.start, ...res.segs.map(g => g.p)];
            const b = hole.segs.map(g => g.p);
            let best = Infinity, ai = 0, bi = 0;
            a.forEach((p, i) => b.forEach((q, j) => {
                const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
                if (d < best) {
                    best = d;
                    ai = i;
                    bi = j;
                }
            }));
            const ring = [...hole.segs.slice(bi + 1), ...hole.segs.slice(0, bi + 1)];
            res = { start: res.start, segs: [
                    ...res.segs.slice(0, ai), { p: b[bi] }, ...ring, { p: a[ai] }, ...res.segs.slice(ai)
                ] };
        }
        return res;
    });
}
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function argb(css, opacity) {
    const m = css.match(/^rgba?\(([^)]+)\)/);
    if (!m)
        return null;
    const [r, g, b, a = 1] = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);
    const hex = n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
    return "#" + hex(a * opacity * 255) + hex(r) + hex(g) + hex(b);
}
function load(text) {
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg")
        throw new Error("Ini bukan SVG yang valid. Pastikan kode diawali <svg dan lengkap sampai </svg>.");
    doc.querySelectorAll("script,foreignObject,image").forEach(n => n.remove());
    doc.querySelectorAll("*").forEach(n => [...n.attributes].forEach(a => {
        if (/^on/i.test(a.name))
            n.removeAttribute(a.name);
    }));
    const svg = document.importNode(doc.documentElement, true);
    if (!$("sandbox").shadowRoot)
        $("sandbox").attachShadow({ mode: "open" });
    $("sandbox").shadowRoot.replaceChildren(svg);
    return svg;
}
function convert(src, o) {
    const svg = load(src);
    const W = o.W, H = o.H, total = o.total;
    let vb = svg.viewBox.baseVal;
    if (!vb || !vb.width) {
        const w = svg.getAttribute("width"), h = svg.getAttribute("height");
        vb = (parseFloat(w) && parseFloat(h) && !/%/.test(w + h))
            ? { x: 0, y: 0, width: svg.width.baseVal.value, height: svg.height.baseVal.value }
            : svg.getBBox();
        svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.width} ${vb.height}`);
        vb = svg.viewBox.baseVal;
    }
    svg.setAttribute("width", vb.width);
    svg.setAttribute("height", vb.height);
    const scale = Math.min(W / vb.width, H / vb.height);
    const midX = vb.x + vb.width / 2, midY = vb.y + vb.height / 2;
    const rootInv = svg.getScreenCTM().inverse();
    const shapes = [], warn = new Set();
    if (svg.querySelector("text"))
        warn.add("Teks dilewati. Ubah teks jadi path dulu di editor SVG.");
    if (svg.querySelector("use"))
        warn.add("Elemen <use> dilewati.");
    if (svg.querySelector("clipPath,mask,filter"))
        warn.add("Clip, mask, dan filter diabaikan.");
    svg.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon").forEach(el => {
        if (el.closest("defs,clipPath,mask,symbol,pattern,marker"))
            return;
        const st = getComputedStyle(el);
        if (st.visibility === "hidden")
            return;
        let op = 1;
        for (let n = el; n && n.nodeType === 1; n = n.parentNode) {
            const s = getComputedStyle(n);
            if (s.display === "none")
                return;
            op *= +s.opacity;
        }
        const paint = (value, alpha) => {
            if (value === "none")
                return null;
            if (value.startsWith("url")) {
                warn.add("Gradien/pola diganti abu-abu.");
                return argb("rgb(128,128,128)", op * alpha);
            }
            return argb(value, op * alpha);
        };
        const fill = el.localName === "line" ? null : paint(st.fill, +st.fillOpacity);
        const stroke = paint(st.stroke, +st.strokeOpacity);
        if (!fill && !stroke)
            return;
        let subs = parsePath(toD(el));
        if (!subs.length)
            return;
        const m = rootInv.multiply(el.getScreenCTM());
        const tr = ([x, y]) => [
            (m.a * x + m.c * y + m.e - midX) * scale,
            (m.b * x + m.d * y + m.f - midY) * scale
        ];
        subs = subs.map(s => ({ start: tr(s.start), segs: s.segs.map(g => g.c1 ? { c1: tr(g.c1), c2: tr(g.c2), p: tr(g.p) } : { p: tr(g.p) }) }));
        if (fill && subs.length > 1 && o.holes) {
            subs = bridge(subs);
            if (stroke)
                warn.add("Garis tepi pada bentuk berlubang bisa memperlihatkan sambungan. Matikan opsi lubang jika mengganggu.");
        }
        if (stroke)
            warn.add("Tebal garis tepi tidak ikut. Atur lagi di Alight Motion.");
        const f = p => p[0].toFixed(2) + " " + p[1].toFixed(2);
        const d = subs.map(s => "M " + f(s.start) + s.segs.map(g => g.c1 ? `C ${f(g.c1)}, ${f(g.c2)}, ${f(g.p)}` : "L " + f(g.p)).join("")).join("");
        shapes.push({ d, fill, stroke, label: el.id || `${el.localName} ${shapes.length + 1}` });
    });
    if (!shapes.length)
        throw new Error("Tidak ada bentuk yang bisa dikonversi di SVG ini.");
    const bg = "#ff" + o.bg.slice(1);
    const body = shapes.map((s, i) => `  <shape id="${100000 + i}" label="${esc(s.label)}" startTime="0" endTime="${total}" fillType="${s.fill ? "color" : "none"}" mediaFillMode="fill">
    <transform>
      <location value="${(W / 2).toFixed(6)},${(H / 2).toFixed(6)},0.000000" />
    </transform>
${s.fill ? `    <fillColor value="${s.fill}" />\n` : ""}${s.stroke ? `    <path-stroke direction="centered" end-size="1.500000">
      <color value="${s.stroke}" />
    </path-stroke>\n` : ""}    <path d="${s.d}" />
  </shape>`).join("\n");
    const xml = `<?xml version='1.0' encoding='UTF-8' ?>
<scene title="${esc(o.name)}" width="${W}" height="${H}" exportWidth="${W}" exportHeight="${H}" precompose="dynamicResolution" bgcolor="${bg}" totalTime="${total}" fps="60" modifiedTime="${Date.now()}" amver="1002592" ffver="106" am="com.alightcreative.motion/5.0.273" amplatform="android" retime="freeze" retimeAdaptFPS="false">
  <embedScene id="${100000 + shapes.length}" label="${esc(o.group || "Group 1")}" startTime="0" endTime="${total}" fillType="intrinsic" mediaFillMode="fill">
    <transform>
      <location value="${(W / 2).toFixed(6)},${(H / 2).toFixed(6)},0.000000" />
    </transform>
    <fillColor value="#ff000000" />
    <scene title="" width="${W}" height="${H}" exportWidth="${W}" exportHeight="${H}" precompose="dynamicResolution" bgcolor="#00000000" totalTime="${total}" fps="60" modifiedTime="0" amver="1002592" ffver="106" am="com.alightcreative.motion/5.0.273" amplatform="android" retime="off" retimeAdaptFPS="false">
${body.replace(/^/gm, "    ")}
    </scene>
  </embedScene>
</scene>
`;
    const css = c => `#${c.slice(3)}${c.slice(1, 3)}`;
    const preview = `<svg viewBox="${-W / 2} ${-H / 2} ${W} ${H}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" fill="${o.bg}"/>` +
        shapes.map(s => `<path d="${s.d}" fill="${s.fill ? css(s.fill) : "none"}" stroke="${s.stroke ? css(s.stroke) : "none"}" stroke-width="2"/>`).join("") + "</svg>";
    return { xml, preview, count: shapes.length, warn: [...warn] };
}
$("go").onclick = () => {
    $("dl").disabled = $("copy").disabled = true;
    $("preview").style.display = "none";
    try {
        const r = convert($("code").value.trim(), {
            W: +$("w").value || 1080, H: +$("h").value || 1080,
            total: Math.round((+$("dur").value || 5) * 1000),
            bg: $("bg").value, holes: $("holes").checked, name: fileName, group: $("gname").value.trim() || "Group 1"
        });
        xmlOut = window.__xmlOut = r.xml;
        $("preview").innerHTML = r.preview;
        $("preview").style.display = "block";
        $("info").textContent = [`Selesai: ${r.count} layer (otomatis dalam 1 grup). Pratinjau di bawah adalah perkiraan.`, ...r.warn].join("\n");
        $("dl").disabled = $("copy").disabled = false;
    }
    catch (e) {
        $("info").textContent = e.message;
    }
};
$("dl").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([xmlOut], { type: "application/xml" }));
    a.download = fileName + ".xml";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("copy").onclick = async () => {
    try {
        await navigator.clipboard.writeText(xmlOut);
        $("info").textContent = "XML disalin.";
    }
    catch {
        $("code").value = xmlOut;
        $("code").select();
        $("info").textContent = "Salin manual dari kotak kode di atas.";
    }
};
