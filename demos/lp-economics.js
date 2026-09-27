// lp-economics — one year in the life of the HBR/USDC pool: a seeded random price path, arbitrageurs who trade the pool
// back to the outside price every hour, ordinary traders who pay fees, and three yardsticks (LP, HODL, rebalancing).
// Pool maths is Uniswap v2 constant product (cpSwap semantics: the fee stays in the reserves). Simulated, no network.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const X0 = 5_000_000, Y0 = 100_000, P0 = 0.02, STEPS = 24, DAYS = 365;

// one path: hourly GBM (zero expected return), arbitrage to the edge of the no-arbitrage band, noise-trader fees on top
export function simulateLP({ sigma, feeBps, noiseDaily, seed }) {
  const r = E.rng(seed), g = 1 - feeBps / 10_000, dt = 1 / (365 * STEPS);
  let x = X0, y = Y0, P = P0, reb = X0 * P0 + Y0, noiseFees = 0, arbFees = 0, arbProfit = 0, lvrTheory = 0;
  const pts = [];
  for (let i = 0; i <= DAYS * STEPS; i++) {
    const V = x * P + y;
    if (i % STEPS === 0) pts.push({ day: i / STEPS, P, lp: V + noiseFees, hold: X0 * P + Y0, reb });
    if (i === DAYS * STEPS) break;
    lvrTheory += ((sigma * sigma) / 8) * V * dt; // σ²/8 · V per unit time, integrated along the path
    const Pn = P * Math.exp(-0.5 * sigma * sigma * dt + sigma * Math.sqrt(dt) * E.normal(r));
    reb += x * (Pn - P); // the rebalancing portfolio holds what the pool holds, but trades at the market price
    P = Pn;
    const p = y / x;
    if (P > p / g) { // pool too cheap: arbitrageur buys HBR with USDC until pool price = γ·P
      const T = g * P, d = (-(1 + g) * y + Math.sqrt((1 + g) ** 2 * y * y - 4 * g * (y * y - T * x * y))) / (2 * g);
      const s = D.cpSwap({ x, y, feeBps }, d, "yToX");
      arbFees += s.feePaid; arbProfit += s.out * P - d; x = s.newPool.x; y = s.newPool.y;
    } else if (P < p * g) { // pool too dear: arbitrageur sells HBR until pool price = P/γ
      const T = P / g, d = (-(1 + g) * x + Math.sqrt((1 + g) ** 2 * x * x - 4 * g * (x * x - (x * y) / T))) / (2 * g);
      const s = D.cpSwap({ x, y, feeBps }, d, "xToY");
      arbFees += s.feePaid * P; arbProfit += s.out - d * P; x = s.newPool.x; y = s.newPool.y;
    }
    noiseFees += ((feeBps / 10_000) * noiseDaily * (x * P + y)) / STEPS; // round trips that pay the fee but net to zero
  }
  return { pts, noiseFees, arbFees, arbProfit, lvrTheory, final: pts[pts.length - 1] };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let feeBps = 30, seed = 1, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("做市一年：HBR/USDC 池的手续费与 LVR", "A year as an LP: fees vs LVR in the HBR/USDC pool")}</div>
    <div class="demo-grid">
      ${slider("lpe-sig", T("HBR 年化波动率 σ", "HBR annual volatility σ"), 0.2, 2, 0.05, 1)}
      ${slider("lpe-vol", T("普通交易量（每天占池子的比例）", "Ordinary volume per day (share of pool)"), 0, 0.4, 0.01, 0.05)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("手续费档位", "Fee tier")}</span>
      ${seg("lpe-fee", [["5", "0.05%"], ["30", "0.30%"], ["100", "1.00%"]], feeBps)}
      <button type="button" class="demo-btn lpe-new">${T("换一条价格路径", "New price path")}</button>
      <span class="demo-meta lpe-seed"></span></div>
    <div class="lpe-stats"></div>
    <div class="lpe-math"></div>
    <div class="lpe-price"></div>
    <div class="lpe-chart"></div>
    <p class="demo-tip">${T("看什么：普通交易者付的手续费是 LP 的收入，套利者的利润是 LP 的成本（LVR）。把波动率调高，LVR 按 σ² 增长；把普通交易量调到 0，LP 几乎一定跑输再平衡基准。多换几条路径：相对 HODL 的输赢主要看运气（价格走向），相对再平衡基准的输赢才是做市这门生意本身。价格路径是模拟的，不是预测。", "What to notice: ordinary traders' fees are the LP's income, arbitrageurs' profit is the LP's cost (LVR). Raise the volatility and LVR grows like σ²; drop ordinary volume to 0 and the LP almost always trails the rebalancing benchmark. Try several paths: beating or trailing HODL is mostly luck (where the price went); the gap to the rebalancing benchmark is the market-making business itself. Paths are simulated, not forecasts.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const usd = (v) => E.fmtUsd(v, 0);
  const draw = () => {
    const sigma = vals["lpe-sig"], noiseDaily = vals["lpe-vol"];
    const sim = simulateLP({ sigma, feeBps, noiseDaily, seed });
    const f = sim.final, ratio = f.P / P0;
    const vsReb = f.lp - f.reb, vsHold = f.lp - f.hold, fees = sim.noiseFees + sim.arbFees;
    $(".lpe-seed").textContent = T(`路径 #${seed}`, `path #${seed}`);
    const lvr = sim.arbProfit + sim.arbFees; // gross loss-versus-rebalancing; arbitrageurs hand part of it back as fees
    $(".lpe-stats").innerHTML = stats([
      [T("一年后 HBR 价格", "HBR price after a year"), `$${f.P.toFixed(4)}`, "acc"],
      [T("价格比 r", "Price ratio r"), `${ratio.toFixed(2)}×`],
      [T("手续费：普通交易者", "Fees: ordinary traders"), usd(sim.noiseFees), "pos"],
      [T("手续费：套利者", "Fees: arbitrageurs"), usd(sim.arbFees), "pos"],
      [T("LVR：输给套利者的", "LVR: lost to arbitrageurs"), usd(lvr), "neg"],
      [T("LP 对再平衡基准", "LP vs rebalancing"), (vsReb >= 0 ? "+" : "") + usd(vsReb), vsReb >= 0 ? "pos" : "neg"],
      [T("LP 对 HODL", "LP vs HODL"), (vsHold >= 0 ? "+" : "") + usd(vsHold), vsHold >= 0 ? "pos" : "neg"],
    ]);
    $(".lpe-math").innerHTML = mathLine(String.raw`\begin{aligned}
      V_{\text{LP}} - V_{\text{reb}} &= \underbrace{${fmt(fees, 4)}}_{\text{${T("全部手续费", "all fees")}}} - \underbrace{${fmt(lvr, 4)}}_{\text{LVR}} = ${vsReb >= 0 ? "" : "-"}${fmt(Math.abs(vsReb), 4)} \\[4pt]
      \text{${T("理论", "theory")}}\ \textstyle\int \tfrac{\sigma^2}{8} V\,dt &= ${fmt(sim.lvrTheory, 4)} \quad (\sigma = ${(sigma * 100).toFixed(0)}\%)
    \end{aligned}`);
    const P = sim.pts;
    $(".lpe-price").innerHTML = lineChart({
      series: [{ points: P.map((p) => [p.day, p.P]), cls: 4, label: T("HBR 外部价格（模拟）", "HBR outside price (simulated)") }],
      xmin: 0, xmax: DAYS, H: 170, hlines: [{ y: P0, label: "$0.02" }],
      yfmt: (v) => "$" + fmt(v, 2), xlabel: T("天", "day"),
    });
    $(".lpe-chart").innerHTML = lineChart({
      series: [
        { points: P.map((p) => [p.day, p.lp]), cls: 0, label: T("LP（含普通手续费）", "LP (incl. ordinary fees)") },
        { points: P.map((p) => [p.day, p.reb]), cls: 1, dashed: true, label: T("再平衡基准", "Rebalancing benchmark") },
        { points: P.map((p) => [p.day, p.hold]), cls: 5, dashed: true, label: "HODL" },
      ],
      xmin: 0, xmax: DAYS, yfmt: (v) => "$" + fmt(v, 3), xlabel: T("天", "day"), ylabel: T("价值（USDC）", "value (USDC)"),
      hlines: [{ y: X0 * P0 + Y0, label: T("初始 $200k", "start $200k") }],
    });
  };
  bindSliders(root, { "lpe-sig": (v) => (v * 100).toFixed(0) + "%", "lpe-vol": (v) => (v * 100).toFixed(0) + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "lpe-fee", (v) => { feeBps = +v; draw(); });
  $(".lpe-new").addEventListener("click", () => { seed += 1; draw(); });
}
