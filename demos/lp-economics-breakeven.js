// lp-economics-breakeven — fee APR vs LVR: how much daily volume (as a share of the pool) a pool needs before fees beat
// what arbitrageurs take. fee APR = f × (daily volume / TVL) × 365; LVR = σ²/8 (lvrPerYear / lpNetAPR in _defi.js).
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let feeBps = 30, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("手续费 APR 与 LVR 的交叉点", "Where fee APR crosses LVR")}</div>
    <div class="demo-grid">
      ${slider("lpbe-sig", T("年化波动率 σ", "Annual volatility σ"), 0.1, 2, 0.05, 1)}
      ${slider("lpbe-v", T("每天交易量占池子的比例", "Daily volume as a share of the pool"), 0, 0.5, 0.005, 0.1)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("手续费档位", "Fee tier")}</span>
      ${seg("lpbe-fee", [["1", "0.01%"], ["5", "0.05%"], ["30", "0.30%"], ["100", "1.00%"]], feeBps)}</div>
    <div class="lpbe-stats"></div>
    <div class="lpbe-math"></div>
    <div class="lpbe-chart"></div>
    <p class="demo-tip">${T("试试：σ 翻倍，盈亏平衡所需的交易量变成 4 倍。低手续费档（0.05%）要极高的换手才能打平，所以它只适合波动小、交易多的币对。这里的交易量把所有成交都算进去（包括套利者的），和 a16z 的粗算口径一致；主演示把两部分分开记账。", "Try it: double σ and the break-even volume quadruples. A low fee tier (0.05%) needs huge turnover to break even, which is why it suits calm, busy pairs. Volume here counts every trade, arbitrageurs' included, as in the a16z back-of-envelope; the main demo books the two separately.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const sigma = vals["lpbe-sig"], v = vals["lpbe-v"], f = feeBps / 10_000;
    const feeAPR = f * v * 365, r = D.lpNetAPR({ feeAPR, sigma }), be = r.lvrAPR / (f * 365);
    $(".lpbe-stats").innerHTML = stats([
      [T("手续费 APR", "Fee APR"), (feeAPR * 100).toFixed(2) + "%", "pos"],
      [T("LVR（σ²/8）", "LVR (σ²/8)"), (r.lvrAPR * 100).toFixed(2) + "%", "neg"],
      [T("净值", "Net"), (r.netAPR * 100).toFixed(2) + "%", r.netAPR >= 0 ? "pos" : "neg"],
      [T("盈亏平衡：日交易量 / 池子", "Break-even daily volume / pool"), (be * 100).toFixed(1) + "%", "acc"],
    ]);
    $(".lpbe-math").innerHTML = mathLine(String.raw`\frac{V_{\text{day}}}{\text{TVL}}\Big|_{\text{${T("平衡", "break-even")}}} = \frac{\sigma^2/8}{f \times 365} = \frac{${sigma.toFixed(2)}^2/8}{${f} \times 365} = ${(be * 100).toFixed(1)}\%`);
    $(".lpbe-chart").innerHTML = lineChart({
      series: [
        { f: (u) => f * u * 365 * 100, cls: 3, label: T("手续费 APR", "fee APR") },
        { f: () => r.lvrAPR * 100, cls: 2, dashed: true, label: "LVR = σ²/8" },
        { f: (u) => (f * u * 365 - r.lvrAPR) * 100, cls: 0, label: T("净 APR", "net APR") },
      ],
      xmin: 0, xmax: 0.5, xfmt: (u) => fmt(u * 100, 3) + "%", yfmt: (y) => fmt(y, 3) + "%",
      xlabel: T("日交易量 / 池子", "daily volume / pool"), ylabel: "APR",
      markers: be <= 0.5 ? [{ x: be, label: T("平衡点", "break-even") }] : [],
      points: [{ x: v, y: r.netAPR * 100, cls: 0 }],
    });
  };
  bindSliders(root, { "lpbe-sig": (x) => (x * 100).toFixed(0) + "%", "lpbe-v": (x) => (x * 100).toFixed(1) + "%" }, (x) => { vals = x; draw(); });
  onSeg(root, "lpbe-fee", (x) => { feeBps = +x; draw(); });
}
