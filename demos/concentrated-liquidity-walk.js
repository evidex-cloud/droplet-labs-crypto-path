// concentrated-liquidity-walk — a swap walking across ticks. Four LP positions on HBR/USDC (the ones in Figure 1): full-range LPs,
// Remi $0.01–$0.04, Sam $0.018–$0.0222, a pro LP $0.0195–$0.0205. Inside each segment the swap follows √P' = √P + Δy·γ/L;
// at every range boundary the active L changes. Compared with the launch pool (cpSwap). Illustrative liquidity, simulated.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, fmt } from "./_viz.js";

const P0 = 0.02, G = 0.997;
const POS = [
  { who: ["全区间 LP", "full-range LPs"], Pa: 1e-6, Pb: 1e3, L: 400_000 },
  { who: ["雷米", "Remi"], Pa: 0.01, Pb: 0.04, L: 2_414_213.56 },
  { who: ["萨姆", "Sam"], Pa: 0.018, Pb: 0.0222, L: 688_963.59 },
  { who: ["专业 LP", "pro LP"], Pa: 0.0195, Pb: 0.0205, L: 2_800_000 },
];
const EDGES = [...new Set(POS.flatMap((p) => [p.Pa, p.Pb]))].sort((a, b) => a - b);
const activeL = (P) => POS.reduce((a, p) => a + (P >= p.Pa && P < p.Pb ? p.L : 0), 0);
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

// walk a swap: up = USDC in (price rises), down = HBR in (price falls). Returns output, final price, segments crossed.
function walk(amountIn, up) {
  let s = Math.sqrt(P0), rem = amountIn * G, out = 0;
  const segs = [];
  for (let guard = 0; rem > 1e-12 && guard < 20; guard++) {
    const P = s * s;
    const nextEdge = up ? EDGES.find((e) => e > P * (1 + 1e-12)) : [...EDGES].reverse().find((e) => e < P * (1 - 1e-12));
    if (nextEdge == null) break;
    const mid = up ? Math.sqrt(P * nextEdge) : Math.sqrt(P * nextEdge);
    const L = activeL(mid), sn = Math.sqrt(nextEdge);
    if (L <= 0) break;
    const need = up ? L * (sn - s) : L * (1 / sn - 1 / s); // effective input that reaches the next boundary
    let s1, used;
    if (rem <= need) { s1 = up ? s + rem / L : 1 / (1 / s + rem / L); used = rem; rem = 0; }
    else { s1 = sn; used = need; rem -= need; }
    const got = up ? L * (1 / s - 1 / s1) : L * (s - s1);
    out += got;
    segs.push({ from: s * s, to: s1 * s1, L, used: used / G, got, crossed: s1 === sn });
    s = s1;
  }
  return { out, P1: s * s, segs, leftover: rem / G };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let up = true;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一笔兑换怎样一格一格穿过 tick", "How a swap walks across ticks")}</div>
    <div class="demo-row"><span class="demo-label">${T("方向", "Direction")}</span>
      ${seg("clw-dir", [["up", T("用 USDC 买 HBR（价格上行）", "buy HBR with USDC (price up)")], ["down", T("卖 HBR 换 USDC（价格下行）", "sell HBR for USDC (price down)")]], "up")}</div>
    ${slider("clw-a", T("数量（对数刻度）", "Amount (log scale)"), 2, 5, 0.01, 4.3)}
    <div class="clw-stats"></div>
    <div class="clw-chart"></div>
    <div class="clw-table"></div>
    <p class="demo-tip">${T("看什么：在 0.02 美元附近，四个仓位都在工作，活跃流动性约 630 万；价格一越过 0.0205 美元，专业 LP 那一块就退出，同样多的 USDC 会把价格推得更远。和发行池比一比：这四个仓位合计约 33.3 万美元，是发行池资金的 1.7 倍，在 0.02 美元处的深度却是它的约 9 倍。", "What to notice: near $0.02 all four positions work, with about 6.3 million of active liquidity; once the price passes $0.0205 the pro LP's block drops out and the same USDC pushes the price further. Compare with the launch pool: these four positions hold about $333,000 in total, 1.7 times its capital, yet quote about 9 times its depth at $0.02.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const unit = () => (up ? "USDC" : "HBR");
  let vals = {};
  const draw = () => {
    const amt = 10 ** vals["clw-a"] * (up ? 1 : 50);
    const w = walk(amt, up);
    const v2 = D.cpSwap({ x: 5_000_000, y: 100_000, feeBps: 30 }, amt, up ? "yToX" : "xToY");
    const outUnit = up ? "HBR" : "USDC";
    $(".clw-stats").innerHTML = stats([
      [`${T("付出", "In")} (${unit()})`, num(amt)],
      [`${T("这些仓位给出", "These positions pay")} (${outUnit})`, num(w.out, 0), "acc"],
      [`${T("发行池会给出", "The launch pool would pay")} (${outUnit})`, num(v2.out, 0)],
      [T("价格", "Price"), `$${P0.toFixed(4)} → $${w.P1.toFixed(5)}`],
      [T("穿过的边界", "Boundaries crossed"), `${w.segs.filter((s) => s.crossed).length}`],
    ]);
    const lx = [];
    for (let i = 0; i <= 200; i++) lx.push(-2.3 + (i / 200) * 1.3);
    $(".clw-chart").innerHTML = lineChart({
      series: [{ points: lx.map((l) => [l, activeL(10 ** l) / 1e6]), cls: 0, area: true, label: T("活跃流动性 L（百万）", "active liquidity L (millions)") }],
      xmin: -2.3, xmax: -1, ymin: 0, ymax: 7, H: 230,
      xfmt: (l) => "$" + fmt(10 ** l, 2), yfmt: (y) => fmt(y, 2) + "M",
      xlabel: T("HBR 价格（对数刻度）", "HBR price (log scale)"),
      bands: [{ x0: Math.log10(Math.min(P0, w.P1)), x1: Math.log10(Math.max(P0, w.P1)), cls: 2, label: T("这笔兑换走过的路", "this swap's path") }],
      markers: [{ x: Math.log10(P0) }],
    });
    const rows = w.segs.map((s, i) => `<tr${s.crossed ? "" : ' class="hl"'}><td>${i + 1}</td><td>$${s.from.toFixed(5)} → $${s.to.toFixed(5)}</td><td>${num(s.L, 0)}</td><td>${num(s.used)} ${unit()}</td><td>${num(s.got)} ${outUnit}</td></tr>`).join("");
    $(".clw-table").innerHTML = `<table><thead><tr><th>#</th><th>${T("价格段", "price segment")}</th><th>L</th><th>${T("用掉", "used")}</th><th>${T("得到", "received")}</th></tr></thead><tbody>${rows}</tbody></table>${w.leftover > 1e-6 ? `<p class="demo-warn">${T("超出了所有仓位的范围，剩余未成交：", "Ran past every position; unfilled:")} ${num(w.leftover)} ${unit()}</p>` : ""}`;
  };
  bindSliders(root, { "clw-a": (v) => `${num(10 ** v * (up ? 1 : 50), 0)} ${up ? "USDC" : "HBR"}` }, (v) => { vals = v; draw(); });
  onSeg(root, "clw-dir", (v) => {
    up = v === "up";
    const o = root.querySelector("#clw-a-v"); if (o) o.textContent = `${num(10 ** vals["clw-a"] * (up ? 1 : 50), 0)} ${unit()}`;
    draw();
  });
}
