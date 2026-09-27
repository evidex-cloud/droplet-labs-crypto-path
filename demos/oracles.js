// oracles — oracle shoot-out under Mallory's manipulation attack. HBR's market price follows a seeded random walk; the
// HBR/USDC pool tracks it (arbitraged every 12-second block) except while Mallory pushes it by a factor m. At the read
// moment a lending market (75% LTV, Mallory posts 1,000,000 HBR) asks four oracles: pool spot, arithmetic TWAP, v3-style
// geometric TWAP, and the median of five sources. Costs from _defi.cpManipulationCost. Simulated, no network.
import * as D from "./_defi.js";
import { rng, normal } from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const BLOCKS = 241, READ = 240, Q = 1_000_000, LTV = 0.75;
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (v) => (v < 0 ? "−$" : "$") + num(Math.abs(v), 0);

// market price and four outside quotes, fixed by a seed
const R = rng(7), TRUE = [0.02], CEX = [];
for (let b = 1; b < BLOCKS; b++) TRUE.push(TRUE[b - 1] * Math.exp(0.0015 * normal(R)));
const ANCHOR = 0.02 / TRUE[READ]; // rescale so the market price is exactly $0.02 at the read, as in the lesson
for (let b = 0; b < BLOCKS; b++) TRUE[b] *= ANCHOR;
for (let b = 0; b < BLOCKS; b++) CEX.push([0, 1, 2, 3].map(() => TRUE[b] * (1 + 0.002 * normal(R))));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "flash", depth = 1, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("预言机大比拼：马洛里操纵池价，借贷市场该信谁？", "Oracle shoot-out: Mallory bends the pool — whom should the lending market trust?")}</div>
    <div class="demo-row"><span class="demo-label">${T("攻击方式", "Attack")}</span>
      ${seg("or-m", [["none", T("不攻击", "none")], ["flash", T("闪电贷，只在一笔交易内", "flash loan, one transaction")], ["hold", T("连续多个区块维持", "hold for several blocks")]], mode)}</div>
    <div class="demo-row"><span class="demo-label">${T("池子深度", "Pool depth")}</span>
      ${seg("or-d", [["1", T("发行池（10 万 USDC）", "launch pool (100k USDC)")], ["10", T("深 10 倍（100 万 USDC）", "10× deeper (1M USDC)")]], "1")}</div>
    <div class="demo-grid-3">
      ${slider("or-x", T("推高倍数 m", "Price multiple m"), 1.2, 5, 0.1, 2)}
      ${slider("or-n", T("维持的区块数", "Blocks held"), 1, 150, 1, 20)}
      ${slider("or-w", T("TWAP 窗口（分钟）", "TWAP window (minutes)"), 2, 30, 1, 30)}
    </div>
    <div class="or-stats"></div>
    <div class="or-table"></div>
    <div class="or-math"></div>
    <div class="or-chart"></div>
    <p class="demo-tip">${T("看什么：闪电贷攻击只骗得过现价——两笔手续费、约 176 美元，就能凭 100 万 HBR 借走 3 万美元。TWAP 和多源中位数几乎不动。改成“连续维持”并拉长区块数：TWAP 终于被推高，但每个区块都要付给套利者一大笔钱；把池子加深 10 倍，代价也涨 10 倍。", "What to notice: a flash-loan attack only fools the spot price — about $176 of fees lets 1,000,000 HBR borrow $30,000. The TWAPs and the median of five sources barely move. Switch to holding and add blocks: the TWAP finally rises, but every block pays arbitrageurs a fortune; make the pool 10× deeper and the bill grows 10×.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const m = vals["or-x"], held = mode === "hold" ? vals["or-n"] : 0, W = vals["or-w"] * 5; // 5 blocks per minute
    const pool = { x: 5_000_000 * depth, y: 100_000 * depth, feeBps: 30 };
    // pool spot per block: arbitraged to the market price, except the blocks Mallory holds
    const spot = TRUE.map((p, b) => (mode === "hold" && b > READ - held && b <= READ ? p * m : p));
    const samples = spot.map((p, b) => ({ t: b * 12, price: p }));
    const now = (READ + 1) * 12;
    const pTrue = TRUE[READ], attacking = mode !== "none";
    const oracles = [
      { name: T("池子现价", "pool spot"), p: attacking ? pTrue * m : pTrue },
      { name: T("算术 TWAP", "arithmetic TWAP"), p: D.twap(samples, W * 12, now) },
      { name: T("几何 TWAP（v3）", "geometric TWAP (v3)"), p: D.geometricTwap(samples, W * 12, now).geometricMean },
      { name: T("五个来源的中位数", "median of 5 sources"), p: D.median([attacking ? pTrue * m : pTrue, ...CEX[READ]]) },
    ];
    // Mallory's cost: flash = one round trip; hold = per-block loss to arbitrageurs × blocks, plus the final round trip
    const c = D.cpManipulationCost({ ...pool, targetPriceMultiple: m });
    const perBlock = c.amountIn - c.amountOut * (pool.y / pool.x);
    const cost = !attacking ? 0 : c.roundTripLoss + held * perBlock;
    const value = Q * pTrue;
    const rows = oracles.map((o) => {
      const borrow = LTV * Q * o.p, gain = Math.max(0, borrow - value), net = attacking ? gain - cost : 0;
      return { ...o, err: o.p / pTrue - 1, borrow, net };
    });
    $(".or-stats").innerHTML = stats([
      [T("真实市场价", "True market price"), `$${pTrue.toFixed(5)}`],
      [T("马洛里的抵押品真实价值", "True value of Mallory's collateral"), `$${num(value, 0)}`],
      [T("所需资金（可闪电贷）", "Capital needed (flash-loanable)"), attacking ? `${num(c.amountIn, 0)} USDC` : "—"],
      [T("攻击成本", "Attack cost"), attacking ? usd(cost) : "—", "neg"],
    ]);
    $(".or-table").innerHTML = `<table><thead><tr><th>${T("预言机", "Oracle")}</th><th>${T("报价", "price")}</th><th>${T("误差", "error")}</th><th>${T("可借（75% LTV）", "borrowable (75% LTV)")}</th><th>${T("马洛里净利", "Mallory's net")}</th></tr></thead><tbody>${rows.map((r) => `<tr${attacking && r.net > 0 ? ' class="hl"' : ""}><td>${r.name}</td><td>$${r.p.toFixed(5)}</td><td>${r.err >= 0 ? "+" : ""}${(r.err * 100).toFixed(2)}%</td><td>$${num(r.borrow, 0)}</td><td>${attacking ? `${usd(r.net)} <span class="tag ${r.net > 0 ? "bad" : "ok"}">${r.net > 0 ? T("攻击得手", "attack pays") : T("不划算", "not worth it")}</span>` : "—"}</td></tr>`).join("")}</tbody></table>`;
    $(".or-math").innerHTML = mathLine(String.raw`\underbrace{\max\big(0,\ 0.75 \cdot Q \cdot P_{\text{oracle}} - Q \cdot P_{\text{true}}\big)}_{\text{${T("骗到的贷款", "value extracted")}}} \;>\; \underbrace{${attacking ? num(cost, 0).replace(/,/g, "{,}") : "0"}}_{\text{${T("攻击成本（美元）", "attack cost, USD")}}}\ ?`);
    const from = 40, pts = (arr) => arr.slice(from).map((p, i) => [from + i, p]);
    const tw = [];
    for (let b = from; b <= READ; b++) tw.push([b, D.twap(samples.slice(0, b + 1), W * 12, (b + 1) * 12)]);
    const med = [];
    for (let b = from; b <= READ; b++) med.push([b, D.median([spot[b], ...CEX[b]])]);
    const bands = mode === "hold" ? [{ x0: READ - held + 1, x1: READ + 1, cls: 2, label: T("被操纵", "held") }] : [];
    $(".or-chart").innerHTML = lineChart({
      series: [
        { points: pts(spot), cls: 2, label: T("池子现价（每个区块末）", "pool spot (end of each block)") },
        { points: pts(TRUE), cls: 5, dashed: true, label: T("真实市场价", "true market price") },
        { points: tw, cls: 0, label: T("算术 TWAP", "arithmetic TWAP") },
        { points: med, cls: 3, label: T("五源中位数", "median of 5") },
      ],
      xmin: from, xmax: READ + 1, H: 260, bands,
      ymin: Math.min(...TRUE.slice(from), ...spot.slice(from)) * 0.98,
      ymax: Math.max(...TRUE.slice(from), ...spot.slice(from), attacking ? pTrue * m : 0) * 1.04,
      markers: [{ x: READ + 1, label: T("读取", "read") }],
      points: attacking ? [{ x: READ + 1, y: pTrue * m, cls: 2, label: T("交易内现价", "in-tx spot") }] : [],
      xfmt: (b) => `${Math.round(((b - READ - 1) * 12) / 60)}m`, yfmt: (v) => "$" + v.toFixed(4),
      xlabel: T("距读取时刻（分钟）", "minutes before the read"),
    });
  };
  bindSliders(root, { "or-x": (v) => `${(+v).toFixed(1)}×`, "or-n": (v) => `${v} (${(v * 12 / 60).toFixed(1)} ${T("分钟", "min")})`, "or-w": (v) => `${v} ${T("分钟", "min")}` }, (v) => { vals = v; draw(); });
  onSeg(root, "or-m", (v) => { mode = v; draw(); });
  onSeg(root, "or-d", (v) => { depth = +v; draw(); });
}
