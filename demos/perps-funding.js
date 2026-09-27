// perps-funding — from the order book to a funding payment, Hyperliquid style: impact bid/ask vs the oracle → premium
// (hlPremium) → 8-hour rate with the ±0.05% clamp → paid hourly at 1/8 (hlFundingRate) → Sam's bill and the APR.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const ORACLE = 2700, NOTIONAL = 2700;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("资金费计算器：订单簿 → 溢价 → 每小时付款", "Funding calculator: order book → premium → hourly payment")}</div>
    <div class="demo-grid">
      ${slider("pf-mid", T("永续盘口中间价相对预言机（基点）", "Perp book mid vs oracle (bp)"), -40, 40, 0.5, 11.5)}
      ${slider("pf-hs", T("冲击价差的一半（基点）", "Half the impact spread (bp)"), 0.5, 10, 0.5, 1.5)}
    </div>
    <div class="pf-stats"></div>
    <div class="pf-math"></div>
    <div class="pf-chart"></div>
    <p class="demo-tip">${T("试试：让预言机价格落在买卖冲击价之间（中间价接近 0），溢价就是 0，资金费停在基准 0.01%/8 小时。溢价在大约 −0.04% 到 +0.06% 之间时，钳位让资金费纹丝不动；超出之后，资金费才一比一跟着溢价走。负值表示空头付钱给多头。", "Try it: put the oracle price between the impact bid and ask (mid near 0) and the premium is 0, so funding sits at the 0.01%/8 h baseline. For premiums between about −0.04% and +0.06% the clamp keeps funding unchanged; beyond that funding follows the premium one-for-one. Negative means shorts pay longs.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const mid = vals["pf-mid"], hs = vals["pf-hs"];
    const impactBid = ORACLE * (1 + (mid - hs) / 1e4), impactAsk = ORACLE * (1 + (mid + hs) / 1e4);
    const P = D.hlPremium({ impactBid, impactAsk, oracle: ORACLE }), f = D.hlFundingRate({ premium: P });
    const hourUsd = NOTIONAL * f.hourly;
    $(".pf-stats").innerHTML = stats([
      [T("冲击买价 / 卖价", "Impact bid / ask"), `$${impactBid.toFixed(2)} / $${impactAsk.toFixed(2)}`, "acc"],
      [T("溢价 P", "Premium P"), (P * 100).toFixed(3) + "%"],
      [T("8 小时费率 F", "8-hour rate F"), (f.rate8h * 100).toFixed(4) + "%", f.rate8h >= 0 ? "neg" : "pos"],
      [T("萨姆每小时（多头）", "Sam per hour (long)"), (hourUsd >= 0 ? T("付 ", "pays ") : T("收 ", "gets ")) + E.fmtUsd(Math.abs(hourUsd), 4), hourUsd >= 0 ? "neg" : "pos"],
      [T("每 30 天", "Per 30 days"), E.fmtUsd(hourUsd * 24 * 30), hourUsd >= 0 ? "neg" : "pos"],
      [T("年化（单利）", "APR (simple)"), (D.fundingAPR(f.hourly, 24) * 100).toFixed(2) + "%"],
    ]);
    $(".pf-math").innerHTML = mathLine(String.raw`\begin{aligned}
      F &= P + \operatorname{clamp}(I - P,\,\pm 0.05\%) = ${(P * 100).toFixed(3)}\% + \operatorname{clamp}(${((0.0001 - P) * 100).toFixed(3)}\%) = ${(P * 100).toFixed(3)}\% ${f.rate8h - P < 0 ? "-" : "+"} ${(Math.abs(f.rate8h - P) * 100).toFixed(3)}\% = ${(f.rate8h * 100).toFixed(4)}\% \\
      \text{${T("每小时", "hourly")}} &= N \cdot F/8 = 2{,}700 \times ${(f.hourly * 100).toFixed(5)}\% = ${hourUsd >= 0 ? "" : "-"}\$${Math.abs(hourUsd).toFixed(4)}
    \end{aligned}`);
    const xs = E.range(-0.003, 0.003, 121);
    $(".pf-chart").innerHTML = lineChart({
      series: [
        { points: xs.map((p) => [p * 100, D.hlFundingRate({ premium: p }).rate8h * 100]), cls: 0, label: T("资金费 F（每 8 小时）", "funding F (per 8 h)") },
        { points: xs.map((p) => [p * 100, p * 100]), cls: 5, dashed: true, label: T("F = P（无钳位）", "F = P (no clamp)") },
      ],
      xmin: -0.3, xmax: 0.3, xfmt: (v) => fmt(v, 2) + "%", yfmt: (v) => fmt(v, 2) + "%",
      xlabel: T("溢价 P", "premium P"), ylabel: "F",
      bands: [{ x0: -0.04, x1: 0.06, cls: 0, label: T("死区", "dead zone") }],
      points: [{ x: P * 100, y: f.rate8h * 100, cls: 2 }],
    });
  };
  bindSliders(root, { "pf-mid": (v) => (v >= 0 ? "+" : "") + (+v).toFixed(1) + " bp", "pf-hs": (v) => (+v).toFixed(1) + " bp" }, (v) => { vals = v; draw(); });
}
