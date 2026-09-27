// mev-arb — atomic arbitrage between two HBR/USDC pools: buy where HBR is cheap, sell where it is dear, in one transaction.
// Optimal size from _defi.optimalArb (closed form); the profit curve is recomputed with cpSwap for every trade size.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const A = { x: 5_000_000, y: 100_000 }; // the Harbor pool on Base, $0.02

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("两池套利：最优规模与利润", "Two-pool arbitrage: the optimal size and the profit")}</div>
    <div class="demo-grid">
      ${slider("ma-p", T("池 B 的 HBR 价格（美元）", "HBR price in pool B (USD)"), 0.016, 0.024, 0.0001, 0.022)}
      ${slider("ma-d", T("池 B 的规模（TVL，美元）", "Size of pool B (TVL, USD)"), 20000, 400000, 2000, 88000)}
    </div>
    <div class="ma-stats"></div>
    <div class="ma-math"></div>
    <div class="ma-chart"></div>
    <p class="demo-tip">${T("试试：两池价差小于约 0.6%（两次 0.30% 手续费）时，最优规模是 0——套利不划算，价格就停在手续费带里。池 B 越深，套利者能搬动的量越大，利润也越高。利润曲线是凹的：买多了，价格冲击会把利润吃回去。", "Try it: when the gap between the pools is under about 0.6% (two 0.30% fees), the optimal size is 0 — arbitrage doesn't pay and prices stay inside the fee band. The deeper pool B is, the more the arbitrageur can move and the larger the profit. The profit curve is concave: trade too much and price impact eats the profit back.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const pB = vals["ma-p"], tvl = vals["ma-d"];
    const B = { x: tvl / 2 / pB, y: tvl / 2 };
    const r = D.optimalArb(A, B, 30);
    const cheapB = r.buyOn ? r.buyOn === "B" : pB < 0.02; // with no profitable trade, still draw the real curve from the cheaper pool
    const lo = cheapB ? B : A, hi = cheapB ? A : B;
    const profitAt = (d) => { if (d <= 0) return 0; const b = D.cpSwap({ ...lo, feeBps: 30 }, d, "yToX"); return D.cpSwap({ ...hi, feeBps: 30 }, b.out, "xToY").out - d; };
    const name = (k) => (k === "A" ? T("池 A（Harbor）", "pool A (Harbor)") : T("池 B", "pool B"));
    $(".ma-stats").innerHTML = stats([
      [T("价差", "Price gap"), ((pB / 0.02 - 1) * 100).toFixed(2) + "%", "acc"],
      [T("在哪买 → 在哪卖", "Buy on → sell on"), r.buyOn ? `${name(r.buyOn)} → ${name(r.sellOn)}` : T("不交易", "no trade")],
      [T("最优投入（USDC）", "Optimal input (USDC)"), E.fmtUsd(r.amountIn)],
      [T("利润（未扣 Gas）", "Profit (before gas)"), E.fmtUsd(r.profit), r.profit > 0 ? "pos" : ""],
      [T("之后两池价格", "Prices after"), `$${r.priceAfter.A.toFixed(5)} / $${r.priceAfter.B.toFixed(5)}`],
    ]);
    $(".ma-math").innerHTML = mathLine(String.raw`\Delta^{*} = \frac{\gamma\sqrt{x_{lo}\,y_{lo}\,x_{hi}\,y_{hi}} - x_{hi}\,y_{lo}}{\gamma\,(x_{hi} + \gamma\,x_{lo})} = ${r.amountIn.toFixed(2)}\ \text{USDC}, \qquad \Pi = ${r.profit.toFixed(2)}`);
    const maxD = Math.max(r.amountIn * 2.4, 500), pts = [];
    for (let i = 0; i <= 80; i++) { const d = (maxD * i) / 80; pts.push([d, profitAt(d)]); }
    $(".ma-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 3, label: T("利润随投入规模变化", "profit vs trade size") }],
      xmin: 0, xmax: maxD, xfmt: (d) => "$" + fmt(d, 3), yfmt: (p) => "$" + fmt(p, 3), xlabel: T("投入的 USDC", "USDC in"), H: 220,
      points: r.buyOn ? [{ x: r.amountIn, y: r.profit, cls: 3, label: "Δ*" }] : [],
    });
  };
  bindSliders(root, { "ma-p": (x) => "$" + (+x).toFixed(4), "ma-d": (x) => E.fmtUsd(+x, 0) }, (x) => { vals = x; draw(); });
}
