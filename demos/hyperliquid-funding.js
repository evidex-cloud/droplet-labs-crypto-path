// hyperliquid-funding — Hyperliquid's funding rule (docs, read 2026-09-27):
//   8-hour rate F = P + clamp(I − P, −0.05%, +0.05%), I = 0.01% per 8 h; paid every hour at F/8; capped at ±4% per hour.
//   Inside the ±0.05% band around I, funding is exactly the interest part; outside it, the premium passes through.
// Computed with _defi.hlFundingRate. Positive funding: longs pay shorts.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("资金费计算器：溢价 P 怎样变成每小时的资金费", "Funding calculator: how the premium P becomes hourly funding")}</div>
    <div class="demo-grid">
      ${slider("hf-p", T("这一小时的平均溢价 P（每 8 小时，%）", "This hour's average premium P (per 8 h, %)"), -0.3, 0.3, 0.005, 0)}
      ${slider("hf-n", T("仓位名义价值（美元）", "Position notional (USD)"), 100, 100000, 100, 2700)}
    </div>
    <div class="hf-stats"></div>
    <div class="hf-math"></div>
    <div class="hf-chart"></div>
    <p class="demo-tip">${T("看什么：P 在 −0.04% 到 +0.06% 之间时，资金费恒等于 0.01%/8h（年化约 11%，空头收钱）；越出这条带，溢价就几乎原样传过去。萨姆那张 1 ETH（2,700 美元）的多单，平静时每小时付约 0.034 美元；把 P 拉到 0.1%，就变成约 0.17 美元。", "What to notice: while P stays between −0.04% and +0.06%, funding is exactly 0.01% per 8 h (about 11% a year, received by shorts); outside that band the premium passes through almost one for one. Sam's 1-ETH long ($2,700) pays about $0.034 an hour in calm markets; drag P to 0.1% and it pays about $0.17.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const P = vals["hf-p"] / 100, notional = vals["hf-n"];
    const F = D.hlFundingRate({ premium: P });
    const perHour = notional * F.hourly;
    $(".hf-stats").innerHTML = stats([
      [T("8 小时费率 F", "8-hour rate F"), (F.rate8h * 100).toFixed(4) + "%", "acc"],
      [T("每小时 F/8", "Hourly F/8"), (F.hourly * 100).toFixed(5) + "%"],
      [T("年化（单利 / 复利）", "Annualised (simple / compounded)"), `${(F.apr * 100).toFixed(2)}% / ${(D.aprToApy(F.apr, 8760) * 100).toFixed(2)}%`],
      [F.hourly >= 0 ? T("多头每小时付给空头", "Longs pay shorts per hour") : T("空头每小时付给多头", "Shorts pay longs per hour"), "$" + Math.abs(perHour).toFixed(Math.abs(perHour) < 1 ? 3 : 2), F.hourly >= 0 ? "pos" : "neg"],
    ]);
    const pct = (x) => (x * 100).toFixed(4) + String.raw`\%`;
    $(".hf-math").innerHTML = mathLine(String.raw`\begin{aligned} F &= P + \operatorname{clamp}(0.01\% - P,\ \pm 0.05\%) \\ &= ${pct(P)} + \operatorname{clamp}(${pct(0.0001 - P)},\ \pm 0.05\%) \\ &= ${pct(F.rate8h)} \end{aligned}`)
      + mathLine(String.raw`\text{${T("每小时付款", "hourly payment")}} = ${notional.toLocaleString("en-US").replace(/,/g, "{,}")} \times \frac{${pct(F.rate8h)}}{8} = \$${Math.abs(perHour).toFixed(Math.abs(perHour) < 1 ? 3 : 2)}`);
    const f = (x) => D.hlFundingRate({ premium: x / 100 }).rate8h * 100;
    $(".hf-chart").innerHTML = lineChart({
      series: [{ f, cls: 0, label: T("资金费 F（每 8 小时，%）", "funding F (per 8 h, %)") }, { f: (x) => x, cls: 5, dashed: true, label: T("F = P（没有利率与钳位时）", "F = P (no interest, no clamp)") }],
      xmin: -0.3, xmax: 0.3, ymin: -0.3, ymax: 0.3,
      bands: [{ x0: -0.04, x1: 0.06, cls: 0, label: T("F = 0.01%", "F = 0.01%") }],
      points: [{ x: vals["hf-p"], y: F.rate8h * 100, cls: 2 }],
      xlabel: T("溢价 P（每 8 小时，%）", "premium P (per 8 h, %)"), ylabel: "F %", xfmt: (v) => v.toFixed(2), yfmt: (v) => v.toFixed(2),
    });
  };
  bindSliders(root, { "hf-p": (v) => (+v).toFixed(3) + "%", "hf-n": (v) => "$" + (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
}
