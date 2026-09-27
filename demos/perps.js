// perps — Sam's ETH perp on a Hyperliquid-style venue: leverage, a seeded hourly price path, hourly funding, maintenance
// margin, liquidation and bad debt when a gap jumps past the bankruptcy price. Formulas from _defi.js (perpPnl, perpLiqPrice,
// hlFundingRate). Everything is simulated (no network); prices are illustrative, never a forecast.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const ENTRY = 2700, SIZE = 1, MMR = 0.02, HOURS = 30 * 24; // ETH max 25x → maintenance margin = half of 1/25 = 2%
const REGIMES = { calm: 0, crowded: 0.0008, panic: -0.001 }; // average premium per 8 h → funding via the clamp

export function simulatePerp({ side, leverage, sigma, regime, shock, seed }) {
  const r = E.rng(seed), dt = 1 / (365 * 24), s = side === "long" ? 1 : -1;
  const margin = (ENTRY * SIZE) / leverage, rate = D.hlFundingRate({ premium: REGIMES[regime] }).hourly;
  let P = ENTRY, funding = 0, liq = null;
  const path = [[0, P]], equity = [[0, margin]], mm = [[0, MMR * ENTRY * SIZE]];
  for (let h = 1; h <= HOURS; h++) {
    P = P * Math.exp(-0.5 * sigma * sigma * dt + sigma * Math.sqrt(dt) * E.normal(r));
    if (shock && h === 240) P *= 0.88; // an October-10-style gap: one hour, −12%
    path.push([h / 24, P]);
    if (liq) continue;
    funding += s * P * SIZE * rate; // positive = paid by this position (longs pay when the rate is positive)
    const eq = margin + D.perpPnl({ entry: ENTRY, mark: P, size: SIZE, side }).pnl - funding;
    equity.push([h / 24, eq]); mm.push([h / 24, MMR * P * SIZE]);
    if (eq < MMR * P * SIZE) liq = { hour: h, price: P, equity: eq };
  }
  const last = path[path.length - 1][1];
  const pnl = liq ? liq.equity - margin : D.perpPnl({ entry: ENTRY, mark: last, size: SIZE, side }).pnl - funding;
  return { margin, rate, funding, liq, path, equity, mm, pnl, last };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let side = "long", regime = "calm", shock = "no", seed = 33, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆的 ETH 永续合约：杠杆、资金费与清算（模拟）", "Sam's ETH perp: leverage, funding and liquidation (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("方向", "Side")}</span>
      ${seg("pp-side", [["long", T("做多", "long")], ["short", T("做空", "short")]], side)}
      <span class="demo-label">${T("资金费环境", "Funding regime")}</span>
      ${seg("pp-reg", [["calm", T("平静：基准", "calm: baseline")], ["crowded", T("多头拥挤", "crowded longs")], ["panic", T("恐慌", "panic")]], regime)}</div>
    <div class="demo-grid">
      ${slider("pp-lev", T("杠杆", "Leverage"), 1, 25, 1, 10)}
      ${slider("pp-sig", T("ETH 年化波动率（示意）", "ETH annual volatility (illustrative)"), 0.2, 1.5, 0.05, 0.6)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("第 10 天跳空", "Gap on day 10")}</span>
      ${seg("pp-shock", [["no", T("无", "none")], ["yes", T("一小时 −12%", "−12% in one hour")]], shock)}
      <button type="button" class="demo-btn pp-new">${T("换一条价格路径", "New price path")}</button><span class="demo-meta pp-seed"></span></div>
    <div class="pp-stats"></div>
    <div class="pp-math"></div>
    <div class="pp-price"></div>
    <div class="pp-eq"></div>
    <p class="demo-tip">${T("试试：10 倍杠杆做多时，ETH 只要跌约 8.2% 就被清算，而不是 10%——维持保证金要求你留下名义价值的 2%。把资金费调到“多头拥挤”，平盘也会慢慢吃掉保证金，清算价随之上移。打开“跳空”：价格一步跨过破产价时，亏损超过保证金，差额成为坏账，要由保险基金或 HLP 承担，再不够就轮到 ADL。", "Try it: a 10x long is liquidated after a drop of about 8.2%, not 10% — the maintenance margin keeps 2% of notional in reserve. Switch funding to crowded longs: even a flat market eats the margin and the liquidation price creeps up. Turn on the gap: when the price jumps past the bankruptcy price, the loss exceeds the margin and the shortfall becomes bad debt for the insurance fund or HLP, then ADL.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const leverage = vals["pp-lev"], sigma = vals["pp-sig"];
    const sim = simulatePerp({ side, leverage, sigma, regime, shock: shock === "yes", seed });
    const liqP = D.perpLiqPrice({ entry: ENTRY, leverage, mmr: MMR, side });
    const bankrupt = side === "long" ? ENTRY * (1 - 1 / leverage) : ENTRY * (1 + 1 / leverage);
    $(".pp-seed").textContent = T(`路径 #${seed - 32}`, `path #${seed - 32}`);
    const status = sim.liq
      ? T(`第 ${(sim.liq.hour / 24).toFixed(1)} 天在 $${sim.liq.price.toFixed(0)} 被清算`, `liquidated on day ${(sim.liq.hour / 24).toFixed(1)} at $${sim.liq.price.toFixed(0)}`)
      : T("30 天后仍持仓", "still open after 30 days");
    const bad = sim.liq && sim.liq.equity < 0 ? -sim.liq.equity : 0;
    $(".pp-stats").innerHTML = stats([
      [T("保证金（名义 $2,700）", "Margin (notional $2,700)"), E.fmtUsd(sim.margin), "acc"],
      [T("开仓时清算价", "Liquidation price at entry"), E.fmtUsd(liqP), "neg"],
      [T("资金费（付出为正）", "Funding (+ = paid)"), E.fmtUsd(sim.funding), sim.funding > 0 ? "neg" : "pos"],
      [T("状态", "Status"), status, sim.liq ? "neg" : "pos"],
      [T("盈亏（占保证金）", "P&L (share of margin)"), `${E.fmtUsd(sim.pnl)} (${(100 * sim.pnl / sim.margin).toFixed(0)}%)`, sim.pnl >= 0 ? "pos" : "neg"],
      [T("坏账（后备承担）", "Bad debt (backstop pays)"), E.fmtUsd(bad), bad > 0 ? "neg" : ""],
    ]);
    const sign = side === "long" ? "-" : "+";
    $(".pp-math").innerHTML = mathLine(String.raw`\begin{aligned}
      P_{\text{liq}} &= \frac{E\,(1 ${sign} 1/L)}{1 ${sign} m} = \frac{2{,}700 \times (1 ${sign} 1/${leverage})}{1 ${sign} 0.02} = ${liqP.toFixed(2)} \\
      \text{${T("每小时资金费", "funding per hour")}} &= N \cdot \tfrac{F}{8} = 2{,}700 \times ${(sim.rate * 100).toFixed(5)}\% = \$${Math.abs(ENTRY * sim.rate).toFixed(4)}
    \end{aligned}`);
    const pts = sim.liq ? [{ x: sim.liq.hour / 24, y: sim.liq.price, cls: 2, label: T("清算", "liquidated") }] : [];
    const near = (y) => Math.abs(y / ENTRY - 1) < 0.35; // at low leverage the lines sit far away and would flatten the chart
    $(".pp-price").innerHTML = lineChart({
      series: [{ points: sim.path, cls: 4, label: T("ETH 标记价格（模拟）", "ETH mark price (simulated)") }],
      xmin: 0, xmax: 30, H: 220, yfmt: (v) => "$" + fmt(v, 4), xlabel: T("天", "day"), points: pts,
      hlines: [{ y: ENTRY, label: T("开仓 $2,700", "entry $2,700") },
        // the two lines sit close together: one combined label on the upper line, none on the lower one
        ...(near(liqP) && near(bankrupt) ? [
          { y: Math.max(liqP, bankrupt), label: side === "long"
            ? T(`清算价 ${E.fmtUsd(liqP, 0)}（下方虚线：破产价 ${E.fmtUsd(bankrupt, 0)}）`, `liquidation ${E.fmtUsd(liqP, 0)} (line below: bankruptcy ${E.fmtUsd(bankrupt, 0)})`)
            : T(`破产价 ${E.fmtUsd(bankrupt, 0)}（下方虚线：清算价 ${E.fmtUsd(liqP, 0)}）`, `bankruptcy ${E.fmtUsd(bankrupt, 0)} (line below: liquidation ${E.fmtUsd(liqP, 0)})`) },
          { y: Math.min(liqP, bankrupt) }] : [])],
    });
    $(".pp-eq").innerHTML = lineChart({
      series: [
        { points: sim.equity, cls: 0, label: T("账户权益", "account equity") },
        { points: sim.mm, cls: 2, dashed: true, label: T("维持保证金 2% × 名义", "maintenance margin 2% × notional") },
      ],
      xmin: 0, xmax: 30, H: 200, yfmt: (v) => "$" + fmt(v, 3), xlabel: T("天", "day"), ylabel: "USDC",
    });
  };
  bindSliders(root, { "pp-lev": (v) => v + "×", "pp-sig": (v) => (v * 100).toFixed(0) + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "pp-side", (v) => { side = v; draw(); });
  onSeg(root, "pp-reg", (v) => { regime = v; draw(); });
  onSeg(root, "pp-shock", (v) => { shock = v; draw(); });
  $(".pp-new").addEventListener("click", () => { seed += 1; draw(); });
}
