// stablecoin-designs-ust — a toy of Terra's algorithmic peg: 1 UST can always be swapped for $1 worth of newly minted LUNA
// (and back). Redeemers sell the new LUNA into a market modeled as a constant-product pool (_defi.cpSwap), so what a UST really
// fetches is the average price of that sale. Exits grow as the realized price falls below $1 (panic), which mints more LUNA, which
// pushes LUNA down: the reflexive loop. UST's $18.77B starting supply is its May 2022 peak; LUNA's supply, price and market depth
// are illustrative. A teaching toy, not a reconstruction of May 2022.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const U0 = 18.77e9, L0 = 350e6, P0 = 80, DAYS = 20;
const PRESETS = { up: { flow: 1, panic: 2 }, leak: { flow: -0.5, panic: 0 }, run: { flow: -5, panic: 3 } };

export function runUst({ flow, panic, depthB }) {
  let U = U0, L = L0, pool = { x: (depthB * 1e9) / P0, y: depthB * 1e9, feeBps: 30 }, p = 1;
  const rows = [{ day: 0, U, L, P: P0, p: 1, cover: (P0 * L) / U }];
  for (let d = 1; d <= DAYS; d++) {
    const P = pool.y / pool.x;
    if (U < U0 * 1e-3 || !(P > 1e-7)) { rows.push({ ...rows[rows.length - 1], day: d }); continue; } // UST is effectively gone
    const exitShare = Math.min(0.3, Math.max(0, -flow) + panic * Math.max(0, 1 - p));
    if (exitShare > 0) {
      const q = exitShare * U;          // UST burned
      const minted = q / P;             // LUNA minted at the oracle (spot) price
      const sw = D.cpSwap(pool, minted, "xToY");
      pool = sw.newPool; U -= q; L += minted; p = Math.max(0, Math.min(1, sw.out / q)); // what one UST actually fetched
    } else {
      const q = flow * U;               // new demand: buy LUNA with dollars, burn it, mint UST
      const sw = D.cpSwap(pool, q, "yToX");
      pool = sw.newPool; U += q; L -= sw.out; p = 1;
    }
    const Pn = pool.y / pool.x;
    rows.push({ day: d, U, L, P: Pn, p, cover: (Pn * L) / U });
  }
  return rows;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("算法稳定币的反身循环：UST 与 LUNA（玩具模型）", "The reflexive loop of an algorithmic stablecoin: UST and LUNA (toy model)")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("sdu-pre", [["up", T("增长期：飞轮向上", "growth: the flywheel up")], ["leak", T("缓慢流出、持有人不慌", "slow leak, calm holders")], ["run", T("挤兑（类似 2022 年 5 月）", "a run (May 2022-style)")]], "run")}</div>
    <div class="demo-grid">
      ${slider("sdu-flow", T("基础日净流量（占 UST 供应 %，负数 = 流出）", "Base daily net flow (% of UST, negative = exits)"), -10, 3, 0.5, -5)}
      ${slider("sdu-panic", T("恐慌系数：每 1 美分脱锚带来的额外流出", "Panic: extra exits per unit of depeg"), 0, 5, 0.1, 3)}
      ${slider("sdu-depth", T("LUNA 市场深度（十亿美元）", "LUNA market depth ($B)"), 1, 30, 1, 10)}
    </div>
    <div class="sdu-math"></div>
    <div class="sdu-stats"></div>
    <div class="sdu-chart"></div>
    <div class="sdu-chart2"></div>
    <p class="demo-meta">${T("起点：UST 供应 187.7 亿美元（2022 年 5 月 7 日的峰值）；LUNA 3.5 亿枚、每枚 80 美元、市场深度可调，均为示意。", "Start: UST supply $18.77B (its peak, 7 May 2022); LUNA 350M tokens at $80 and the market depth are illustrative.")}</p>
    <p class="demo-tip">${T("试试：先选“增长期”——新需求烧掉 LUNA，LUNA 涨，覆盖率越来越好看；再选“挤兑”：每一枚被赎回的 UST 都印出新的 LUNA 砸进市场，LUNA 越跌，赎回一枚 UST 换到的钱越少，恐慌越重。把市场深度调大，只能拖慢，不能改变方向。", "Try it: pick growth first — new demand burns LUNA, LUNA rises and the coverage ratio looks better and better. Then pick the run: every UST redeemed prints new LUNA into the market, the lower LUNA goes the less a redeemed UST fetches, and the panic grows. A deeper market only slows the spiral; it does not change its direction.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const rows = runUst({ flow: vals["sdu-flow"] / 100, panic: vals["sdu-panic"], depthB: vals["sdu-depth"] });
    const last = rows[rows.length - 1], minP = Math.min(...rows.map((r) => r.p)), minC = Math.min(...rows.map((r) => r.cover));
    $(".sdu-math").innerHTML = mathLine(String.raw`\underbrace{q}_{\text{${T("赎回的 UST", "UST redeemed")}}} \;\to\; \underbrace{\frac{q}{P_{\text{LUNA}}}}_{\text{${T("新印的 LUNA", "new LUNA")}}} \;\to\; \text{${T("卖出", "sold")}} \;\to\; \text{${T("覆盖率", "coverage")}}\; c = \frac{P_{\text{LUNA}} \cdot S_{\text{LUNA}}}{S_{\text{UST}}} = ${last.cover.toFixed(3)}`);
    $(".sdu-stats").innerHTML = stats([
      [T("LUNA 价格", "LUNA price"), `${D.fmtUsd(P0, 0)} → ${last.P >= 0.01 ? D.fmtUsd(last.P, 2) : "$" + last.P.toExponential(1)}`, last.P < P0 ? "neg" : "pos"],
      [T("LUNA 供应", "LUNA supply"), `${fmt(L0, 3)} → ${fmt(last.L, 3)}`, last.L > L0 ? "neg" : "pos"],
      [T("UST 供应", "UST supply"), `$${fmt(U0, 3)} → $${fmt(last.U, 3)}`],
      [T("赎回一枚 UST 最低换到", "Lowest a redeemed UST fetched"), "$" + minP.toFixed(3), minP < 0.97 ? "neg" : "pos"],
      [T("最低覆盖率", "Lowest coverage"), minC.toFixed(2) + "×", minC < 1 ? "neg" : "acc"],
    ]);
    $(".sdu-chart").innerHTML = lineChart({
      series: [
        { points: rows.map((r) => [r.day, r.P / P0]), cls: 2, label: T("LUNA 价格（起点 = 1）", "LUNA price (start = 1)") },
        { points: rows.map((r) => [r.day, r.L / L0]), cls: 1, label: T("LUNA 供应（起点 = 1）", "LUNA supply (start = 1)") },
        { points: rows.map((r) => [r.day, r.U / U0]), cls: 0, label: T("UST 供应（起点 = 1）", "UST supply (start = 1)") },
      ],
      logY: true, xmin: 0, xmax: DAYS, ymin: 1e-4, ymax: Math.max(10, ...rows.map((r) => r.L / L0)) * 2, xlabel: T("天", "day"), ylabel: T("相对起点（对数）", "vs start (log)"),
      yfmt: (v) => (v >= 1 ? fmt(v, 3) + "×" : v.toPrecision(1) + "×"),
    });
    $(".sdu-chart2").innerHTML = lineChart({
      series: [{ points: rows.map((r) => [r.day, r.p]), cls: 3, label: T("赎回一枚 UST 实际换到的美元", "dollars a redeemed UST actually fetched"), dots: true }],
      xmin: 0, xmax: DAYS, ymin: Math.max(0, Math.min(0.9, minP - 0.05)), ymax: 1.02, H: 200,
      hlines: [{ y: 1, label: "$1" }], xlabel: T("天", "day"), yfmt: (v) => "$" + v.toFixed(2),
    });
  };
  const run = bindSliders(root, { "sdu-flow": (v) => `${(+v).toFixed(1)}%`, "sdu-panic": (v) => (+v).toFixed(1), "sdu-depth": (v) => `$${v}B` }, (v) => { vals = v; draw(); });
  onSeg(root, "sdu-pre", (k) => { const p = PRESETS[k]; $("#sdu-flow").value = p.flow; $("#sdu-panic").value = p.panic; run(); });
}
