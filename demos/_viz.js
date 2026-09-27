// demos/_viz.js — shared chart + control helpers for every demo (Agent Path v2).
// Colours come only from CSS classes in styles.css, so demos match the brand and never hard-code hex:
//   series strokes .s0–.s5 · fills .f0–.f5 · area .area0/.area1 · legend swatches .c0–.c5
//   0 brand blue · 1 violet · 2 red · 3 green · 4 bitcoin orange · 5 ink/grey
import { tex } from "../math.js?v=1";
export { tex };

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const tr = (lang) => (zh, en) => (lang === "en" ? en : zh);

// compact number formatting for axes: 1234 → "1.23k"
export function fmt(v, digits = 3) {
  if (!isFinite(v)) return String(v);
  const a = Math.abs(v);
  if (a === 0) return "0";
  const units = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "k"]];
  for (const [u, s] of units) if (a >= u) return +(v / u).toPrecision(digits) + s;
  if (a >= 1) return String(+v.toPrecision(Math.max(digits, Math.ceil(Math.log10(a + 1)))));
  if (a >= 1e-4) return String(+v.toPrecision(digits));
  return v.toExponential(2);
}
// number → LaTeX (9.54e-7 → 9.54 \times 10^{-7}); use inside tex()
export function texNum(v, digits = 3) {
  if (!isFinite(v)) return String(v);
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) { const [m, e] = v.toExponential(digits - 1).split("e"); return `${+m} \\times 10^{${+e}}`; }
  return String(+v.toPrecision(digits));
}

function ticks(lo, hi, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 0.5) || step0;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toPrecision(12));
  return out;
}
let uidN = 0;
const uid = (p) => `${p}${++uidN}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Line chart.
 * o = { series: [{ points:[[x,y]…] | f:(x)=>y, cls:0-5, label, dashed, area, dots, dotsOnly, r }],
 *       xmin, xmax, ymin, ymax (auto if omitted), logY, W, H, xlabel, ylabel, xfmt, yfmt, xstep, xticks,
 *       markers:[{x, label}], hlines:[{y, label}], points:[{x, y, label, cls}], bands:[{x0, x1, cls, label}], samples }
 * → HTML string <div class="chart">…</div>
 */
export function lineChart(o) {
  const W = o.W || 600, H = o.H || 280, mR = 16, mT = 18, mB = o.xlabel ? 42 : 28;
  const N = o.samples || 160;
  const series = o.series.map((s) => {
    let pts = s.points;
    if (!pts && s.f) { pts = []; for (let i = 0; i <= N; i++) { const x = o.xmin + (o.xmax - o.xmin) * (i / N); pts.push([x, s.f(x)]); } }
    return { ...s, pts: (pts || []).filter(([x, y]) => isFinite(x) && isFinite(y) && (!o.logY || y > 0)) };
  });
  const xs = series.flatMap((s) => s.pts.map((p) => p[0])), ys = series.flatMap((s) => s.pts.map((p) => p[1]));
  let xmin = o.xmin ?? Math.min(...xs), xmax = o.xmax ?? Math.max(...xs);
  let ymin = o.ymin ?? Math.min(...ys, ...(o.hlines || []).map((h) => h.y)), ymax = o.ymax ?? Math.max(...ys, ...(o.hlines || []).map((h) => h.y));
  if (!isFinite(ymin) || !isFinite(ymax)) { ymin = 0; ymax = 1; }
  if (xmin === xmax) xmax = xmin + 1;
  if (o.logY) { ymin = Math.log10(Math.max(ymin, 1e-300)); ymax = Math.log10(ymax); }
  if (ymin === ymax) { ymin -= 1; ymax += 1; }
  if (o.ymin == null && !o.logY) { const pad = (ymax - ymin) * 0.08; ymax += pad; if (ymin !== 0) ymin -= pad; }
  else if (o.ymax == null && !o.logY) ymax += (ymax - ymin) * 0.06;
  const yf0 = o.yfmt || ((v) => fmt(v));
  const ytk = o.logY ? Array.from({ length: Math.floor(ymax) - Math.ceil(ymin) + 1 }, (_, i) => 10 ** (Math.ceil(ymin) + i)) : ticks(ymin, ymax, 5);
  // phones: styles.css enlarges chart labels 11px → 17px (≈ ×1.55), so reserve a wider left margin there
  const narrow = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 640px)").matches;
  const tickW = Math.max(...ytk.map((t) => String(yf0(t)).length), 1) * 6.4 * (narrow ? 1.55 : 1); // widest y tick label
  const mL = Math.max(o.ylabel ? 54 : 42, Math.round(tickW + (o.ylabel ? (narrow ? 34 : 26) : 12)));
  const X = (x) => mL + ((x - xmin) / (xmax - xmin)) * (W - mL - mR);
  const Y = (y) => { const v = o.logY ? Math.log10(y) : y; return H - mB - ((v - ymin) / (ymax - ymin)) * (H - mT - mB); };
  const xf = o.xfmt || ((v) => fmt(v)), yf = o.yfmt || ((v) => fmt(v));
  let g = "";
  for (const b of o.bands || []) g += `<rect class="band${b.cls ?? 0}" x="${X(Math.max(b.x0, xmin))}" y="${mT}" width="${Math.max(0, X(Math.min(b.x1, xmax)) - X(Math.max(b.x0, xmin)))}" height="${H - mT - mB}"/>${b.label ? `<text class="lbl" x="${(X(Math.max(b.x0, xmin)) + X(Math.min(b.x1, xmax))) / 2}" y="${mT + 12}" text-anchor="middle">${esc(b.label)}</text>` : ""}`;
  const xt = o.xstep ? Array.from({ length: Math.floor((xmax - xmin) / o.xstep + 1e-9) + 1 }, (_, i) => xmin + i * o.xstep) : ticks(xmin, xmax, o.xticks || 6);
  for (const t of xt) g += `<line class="grid" x1="${X(t)}" y1="${mT}" x2="${X(t)}" y2="${H - mB}"/><text class="lbl-axis" x="${X(t)}" y="${H - mB + 15}" text-anchor="middle">${esc(xf(t))}</text>`;
  const yt = o.logY ? Array.from({ length: Math.floor(ymax) - Math.ceil(ymin) + 1 }, (_, i) => 10 ** (Math.ceil(ymin) + i)) : ticks(ymin, ymax, 5);
  yt.forEach((t) => { g += `<line class="grid" x1="${mL}" y1="${Y(t)}" x2="${W - mR}" y2="${Y(t)}"/><text class="lbl-axis" x="${mL - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`; });
  g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/><line class="axis" x1="${mL}" y1="${mT}" x2="${mL}" y2="${H - mB}"/>`;
  if (!o.logY && ymin < 0 && ymax > 0) g += `<line class="zero" x1="${mL}" y1="${Y(0)}" x2="${W - mR}" y2="${Y(0)}"/>`;
  for (const h of o.hlines || []) g += `<line class="marker" x1="${mL}" y1="${Y(h.y)}" x2="${W - mR}" y2="${Y(h.y)}"/>${h.label ? `<text class="lbl" x="${W - mR - 4}" y="${Y(h.y) - 5}" text-anchor="end">${esc(h.label)}</text>` : ""}`;
  for (const m of o.markers || []) if (m.x >= xmin && m.x <= xmax) {
    const right = X(m.x) > mL + (W - mL - mR) * 0.75; // near the right edge: label to the left so it can't clip
    g += `<line class="marker" x1="${X(m.x)}" y1="${mT}" x2="${X(m.x)}" y2="${H - mB}"/>${m.label ? `<text class="lbl" x="${X(m.x) + (right ? -4 : 4)}" y="${mT + 11}" text-anchor="${right ? "end" : "start"}">${esc(m.label)}</text>` : ""}`;
  }
  const clip = uid("clip");
  g += `<clipPath id="${clip}"><rect x="${mL}" y="${mT - 4}" width="${W - mL - mR}" height="${H - mT - mB + 8}"/></clipPath><g clip-path="url(#${clip})">`;
  for (const s of series) {
    if (!s.pts.length) continue;
    const d = s.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
    const c = s.cls ?? 0;
    if (s.area) { const base = !o.logY && ymin < 0 && ymax > 0 ? Y(0) : H - mB; g += `<polygon class="area${c % 2}" points="${X(s.pts[0][0])},${base} ${d} ${X(s.pts[s.pts.length - 1][0])},${base}"/>`; }
    if (!s.dotsOnly) g += `<polyline class="s${c}" points="${d}"${s.dashed ? ' stroke-dasharray="6 4"' : ""}/>`;
    if (s.dots || s.dotsOnly) g += s.pts.map(([x, y]) => `<circle class="f${c}" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${s.r || 3}"/>`).join("");
  }
  g += `</g>`;
  for (const p of o.points || []) if (isFinite(p.y)) {
    const right = X(p.x) > mL + (W - mL - mR) * 0.75; // near the right edge: label to the left so it can't clip
    g += `<circle class="f${p.cls ?? 0} dot-ring" cx="${X(p.x)}" cy="${Y(p.y)}" r="5"/>${p.label ? `<text class="lbl" x="${X(p.x) + (right ? -8 : 8)}" y="${Y(p.y) - 8}" text-anchor="${right ? "end" : "start"}">${esc(p.label)}</text>` : ""}`;
  }
  if (o.xlabel) g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 6}" text-anchor="middle">${esc(o.xlabel)}</text>`;
  if (o.ylabel) g += `<text class="lbl-axis" x="12" y="${(mT + H - mB) / 2}" text-anchor="middle" transform="rotate(-90 12 ${(mT + H - mB) / 2})">${esc(o.ylabel)}</text>`;
  const legend = series.filter((s) => s.label).map((s) => `<span><i class="c${s.cls ?? 0}${s.dashed ? " dashed" : ""}"></i>${esc(s.label)}</span>`).join("");
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>${legend ? `<div class="chart-legend">${legend}</div>` : ""}</div>`;
}

/** Bar chart / histogram. o = { bars:[{label, value, cls}], W, H, yfmt, xlabel, highlight, ymax, ymin } (negative values allowed) */
export function barChart(o) {
  const W = o.W || 600, H = o.H || 240, mL = 50, mR = 10, mT = 14, mB = o.xlabel ? 44 : 34;
  const n = o.bars.length, vals = o.bars.map((b) => b.value);
  const max = o.ymax ?? Math.max(...vals, 0), min = o.ymin ?? Math.min(...vals, 0);
  const span = max - min || 1, bw = (W - mL - mR) / n;
  const Y = (v) => H - mB - ((v - min) / span) * (H - mT - mB), yf = o.yfmt || ((v) => fmt(v));
  let g = "";
  for (const t of ticks(min, max, 4)) g += `<line class="grid" x1="${mL}" y1="${Y(t)}" x2="${W - mR}" y2="${Y(t)}"/><text class="lbl-axis" x="${mL - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`;
  const every = Math.max(1, Math.ceil(n / 14));
  o.bars.forEach((b, i) => {
    const x = mL + i * bw + bw * 0.12, y0 = Y(Math.max(0, min)), y1 = Y(b.value);
    const top = Math.min(y0, y1), h = Math.abs(y1 - y0);
    g += `<rect class="f${b.cls ?? (i === o.highlight ? 0 : b.value < 0 ? 2 : 1)}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(bw * 0.76).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${esc(b.label)}: ${esc(yf(b.value))}</title></rect>`;
    if (i % every === 0) g += `<text class="lbl-axis" x="${(x + bw * 0.38).toFixed(1)}" y="${H - mB + 14}" text-anchor="middle">${esc(b.label)}</text>`;
  });
  if (min < 0 && max > 0) g += `<line class="zero" x1="${mL}" y1="${Y(0)}" x2="${W - mR}" y2="${Y(0)}"/>`;
  g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/>`;
  if (o.xlabel) g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 6}" text-anchor="middle">${esc(o.xlabel)}</text>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg></div>`;
}

export const seg = (name, options, active) =>
  `<div class="demo-seg" data-seg="${name}">${options.map(([v, label]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(active) ? "on" : ""}">${label}</button>`).join("")}</div>`;
export function onSeg(root, name, cb) {
  const box = root.querySelector(`[data-seg="${name}"]`);
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    cb(b.dataset.v);
  });
}
/** Slider: label + live value <b id="{id}-v">. Read with root.querySelector('#id').value */
export const slider = (id, label, min, max, step, value) =>
  `<div class="demo-field"><label class="demo-label" for="${id}">${label}: <b id="${id}-v"></b></label><input class="demo-slider" id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
/**
 * Wire a group of sliders: spec = { id: [formatter] }. Calls update(values) on every input with numeric values.
 * Returns a function that re-runs update. Example: bindSliders(root, { "bs-s": (v) => "$" + v }, (v) => draw(v))
 */
export function bindSliders(root, spec, update) {
  const run = () => {
    const vals = {};
    for (const id of Object.keys(spec)) {
      const el = root.querySelector("#" + id); if (!el) continue;
      vals[id] = +el.value;
      const out = root.querySelector(`#${id}-v`); if (out) out.textContent = spec[id] ? spec[id](+el.value) : el.value;
    }
    update(vals);
  };
  for (const id of Object.keys(spec)) root.querySelector("#" + id)?.addEventListener("input", run);
  run();
  return run;
}
/** Stat tiles: items = [[label, value, cls?]] (cls: "pos" | "neg" | "acc") */
export const stats = (items) => `<div class="stat-row">${items.map(([k, v, c]) => `<div class="stat"><div class="k">${k}</div><div class="v${c ? " " + c : ""}">${v}</div></div>`).join("")}</div>`;
/** Legend-free explanation line with inline math */
export const mathLine = (latex) => `<div class="demo-math">${tex(latex, true)}</div>`;

/* ======================= Agent Path additions: protocol & data views ======================= */
const escT = (s) => esc(s == null ? "" : s);

/**
 * Sequence diagram (who sends what to whom, in order) — the picture behind every protocol demo.
 * o = { actors:[{id, label, sub, cls}], msgs:[{from, to, label, sub, cls, dashed, self}], active (index; later steps dimmed),
 *       W (default 640), gap (row height, default 46) }
 * cls for messages: "hl" (brand), "ok", "bad", "blue", "btc", "muted". actors cls: "hl" | "blue" | "ok" | "btc" | "box2" | "" (neutral)
 * → HTML string
 */
export function seqDiagram(o) {
  const W = o.W || 640, gap = o.gap || 46, top = 58, n = o.actors.length;
  const colW = (W - 40) / n, xOf = {};
  o.actors.forEach((a, i) => { xOf[a.id] = 20 + colW * (i + 0.5); });
  const H = top + o.msgs.length * gap + 18, ah = uid("sq");
  let g = `<defs><marker id="${ah}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker><marker id="${ah}h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>`;
  for (const a of o.actors) {
    const x = xOf[a.id], bw = Math.min(colW - 12, 150);
    g += `<line x1="${x}" y1="44" x2="${x}" y2="${H - 8}" class="fx-line-muted fx-dash"/>`;
    g += `<rect x="${x - bw / 2}" y="6" width="${bw}" height="${a.sub ? 38 : 32}" rx="8" class="${a.cls ? "fx-" + a.cls : "fx-box"}"/>`;
    g += `<text x="${x}" y="${a.sub ? 22 : 26}" text-anchor="middle" class="fx-t-b">${escT(a.label)}</text>`;
    if (a.sub) g += `<text x="${x}" y="37" text-anchor="middle" class="fx-t-sm">${escT(a.sub)}</text>`;
  }
  o.msgs.forEach((m, i) => {
    const y = top + i * gap + 22, x1 = xOf[m.from], x2 = xOf[m.to];
    const dim = o.active != null && i > o.active, on = o.active === i;
    const lc = m.cls ? `fx-line-${m.cls}` : "fx-line", tc = m.cls && m.cls !== "muted" ? `fx-t-${m.cls}` : "fx-t";
    g += `<g${dim ? ' opacity="0.22"' : ""}>`;
    if (on) g += `<rect x="16" y="${y - 30}" width="${W - 32}" height="${gap - 4}" rx="8" class="fx-area-hl"/>`;
    if (m.self || x1 === x2) {
      g += `<path d="M${x1},${y - 6} h34 v14 h-30" fill="none" class="${lc}${m.dashed ? " fx-dash" : ""}" marker-end="url(#${on ? ah + "h" : ah})"/>`;
      g += `<text x="${x1 + 40}" y="${y + 2}" class="${tc}">${escT(m.label)}</text>`;
      if (m.sub) g += `<text x="${x1 + 40}" y="${y + 16}" class="fx-t-sm">${escT(m.sub)}</text>`;
    } else {
      const dir = x2 > x1 ? 1 : -1;
      g += `<line x1="${x1}" y1="${y}" x2="${x2 - dir * 3}" y2="${y}" class="${lc}${m.dashed ? " fx-dash" : ""}" marker-end="url(#${on ? ah + "h" : ah})"/>`;
      g += `<text x="${(x1 + x2) / 2}" y="${y - 8}" text-anchor="middle" class="${tc}">${escT(m.label)}</text>`;
      if (m.sub) g += `<text x="${(x1 + x2) / 2}" y="${y + 14}" text-anchor="middle" class="fx-t-sm">${escT(m.sub)}</text>`;
    }
    g += `<text x="10" y="${y + 4}" class="fx-t-sm">${i + 1}</text></g>`;
  });
  return `<div class="chart seq"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg></div>`;
}

/**
 * Box-and-arrow diagram (architectures, graphs, pipelines).
 * o = { nodes:[{id, label, sub, x, y, w, h, cls}], edges:[{from, to, label, cls, dashed, curve}], W, H }
 * Node x,y = centre (default size 120×34, 44 with sub). cls: "hl" | "ok" | "bad" | "blue" | "btc" | "box2" | "fill-ink" … ("" = neutral)
 */
export function flowDiagram(o) {
  const W = o.W || 640, H = o.H || 260, ah = uid("fl"), byId = {};
  o.nodes.forEach((n) => { byId[n.id] = { w: 120, h: n.sub ? 44 : 34, ...n }; });
  let g = `<defs><marker id="${ah}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>`;
  const edgePt = (n, tx, ty) => {
    const dx = tx - n.x, dy = ty - n.y; if (!dx && !dy) return [n.x, n.y];
    const sx = n.w / 2 / Math.abs(dx || 1e-9), sy = n.h / 2 / Math.abs(dy || 1e-9), s = Math.min(sx, sy);
    return [n.x + dx * s, n.y + dy * s];
  };
  for (const e of o.edges || []) {
    const a = byId[e.from], b = byId[e.to]; if (!a || !b) continue;
    const [x1, y1] = edgePt(a, b.x, b.y), [x2, y2] = edgePt(b, a.x, a.y);
    const lc = (e.cls ? `fx-line-${e.cls}` : "fx-line") + (e.dashed ? " fx-dash" : "");
    if (e.curve) {
      const mx = (x1 + x2) / 2 - (y2 - y1) * e.curve, my = (y1 + y2) / 2 + (x2 - x1) * e.curve;
      g += `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" fill="none" class="${lc}" marker-end="url(#${ah})"/>`;
      if (e.label) g += `<text x="${(x1 + 2 * mx + x2) / 4}" y="${(y1 + 2 * my + y2) / 4 - 4}" text-anchor="middle" class="fx-t-sm">${escT(e.label)}</text>`;
    } else {
      g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${lc}" marker-end="url(#${ah})"/>`;
      if (e.label) g += `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}" text-anchor="middle" class="fx-t-sm">${escT(e.label)}</text>`;
    }
  }
  for (const n of Object.values(byId)) {
    const inv = /^fill-(ink|orange|blue|green|red|btc)$/.test(n.cls || "");
    g += `<rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="8" class="${n.cls ? "fx-" + n.cls : "fx-box"}"/>`;
    g += `<text x="${n.x}" y="${n.y + (n.sub ? -3 : 4)}" text-anchor="middle" class="${inv ? "fx-t-inv" : "fx-t-b"}">${escT(n.label)}</text>`;
    if (n.sub) g += `<text x="${n.x}" y="${n.y + 13}" text-anchor="middle" class="${inv ? "fx-t-inv" : "fx-t-sm"}">${escT(n.sub)}</text>`;
  }
  return `<div class="chart flow"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg></div>`;
}

/** Pretty JSON with syntax colours; highlight = keys to mark. → <pre class="code json"> */
export function jsonView(obj, { highlight = [], maxLen = 66 } = {}) {
  const hl = new Set(highlight);
  const str = (v) => { const s = JSON.stringify(v); return s.length > maxLen + 2 ? esc(s.slice(0, maxLen - 8)) + "…" + esc(s.slice(-7)) : esc(s); };
  const walk = (v, ind) => {
    const pad = "  ".repeat(ind);
    if (Array.isArray(v)) return v.length ? "[\n" + v.map((x) => pad + "  " + walk(x, ind + 1)).join(",\n") + "\n" + pad + "]" : "[]";
    if (v && typeof v === "object") {
      const ks = Object.keys(v); if (!ks.length) return "{}";
      return "{\n" + ks.map((k) => `${pad}  <span class="j-k${hl.has(k) ? " j-hl" : ""}">"${esc(k)}"</span>: ${walk(v[k], ind + 1)}`).join(",\n") + "\n" + pad + "}";
    }
    if (typeof v === "string") return `<span class="j-s">${str(v)}</span>`;
    if (typeof v === "number" || typeof v === "bigint") return `<span class="j-n">${esc(String(v))}</span>`;
    if (typeof v === "boolean" || v === null) return `<span class="j-b">${String(v)}</span>`;
    return esc(String(v));
  };
  return `<pre class="code json"><code>${walk(obj, 0)}</code></pre>`;
}

/** Byte view: a hex string split into coloured, labelled fields (calldata, signatures, CIDs, tx). fields = [{hex, label, cls 0–5}] */
export function hexFields(fields, { wrap = 64 } = {}) {
  const clean = (h) => String(h).replace(/^0x/, "");
  const parts = fields.map((f) => { const h = clean(f.hex); const shown = h.length > wrap ? h.slice(0, wrap - 10) + "…" + h.slice(-8) : h; return `<span class="hx hx${f.cls ?? 0}" title="${escT(f.label)} · ${h.length / 2} bytes">${shown}</span>`; }).join("");
  const legend = fields.map((f) => `<span><i class="c${f.cls ?? 0}"></i>${escT(f.label)} <small>(${clean(f.hex).length / 2} B)</small></span>`).join("");
  return `<div class="hexview"><code>${parts}</code><div class="chart-legend">${legend}</div></div>`;
}

/** Step-through controls. stepper(id, n, lang) → HTML; bindStepper(root, id, n, cb(i)) wires ◀ ▶ and dots; returns go(i). */
export const stepper = (id, n, lang = "zh") =>
  `<div class="demo-stepper" id="${id}"><button type="button" class="demo-btn" data-st="prev">${lang === "en" ? "◀ Back" : "◀ 上一步"}</button><span class="st-dots">${Array.from({ length: n }, (_, i) => `<i data-i="${i}"></i>`).join("")}</span><button type="button" class="demo-btn on" data-st="next">${lang === "en" ? "Next ▶" : "下一步 ▶"}</button></div>`;
export function bindStepper(root, id, n, cb) {
  const box = root.querySelector("#" + id); let cur = 0;
  const go = (i) => {
    cur = Math.max(0, Math.min(n - 1, i));
    box.querySelectorAll(".st-dots i").forEach((d, k) => { d.classList.toggle("on", k === cur); d.classList.toggle("past", k < cur); });
    box.querySelector('[data-st="prev"]').disabled = cur === 0;
    box.querySelector('[data-st="next"]').disabled = cur === n - 1;
    cb(cur);
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-st]"), d = e.target.closest(".st-dots i");
    if (b) go(cur + (b.dataset.st === "next" ? 1 : -1)); else if (d) go(+d.dataset.i);
  });
  go(0);
  return go;
}

/** Horizontal meter bars: rows = [[label, value, max, cls 0–5, text]] */
export const meters = (rows) => `<div class="meters">${rows.map(([label, v, max, cls, text]) => `<div class="bar2"><span class="lab">${label}</span><span class="track"><span class="fill f${cls ?? 0}" style="width:${Math.max(0, Math.min(100, (v / (max || 1)) * 100)).toFixed(1)}%"></span></span><span class="val">${text ?? fmt(v)}</span></div>`).join("")}</div>`;

/** Append a line to a .demo-log element (cls "ok" | "bad" | "warn" | ""); keeps at most `keep` lines. */
export function logLine(el, html, cls = "", keep = 60) {
  const d = el.ownerDocument.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; el.appendChild(d);
  while (el.children.length > keep) el.removeChild(el.firstChild);
  el.scrollTop = el.scrollHeight;
}
