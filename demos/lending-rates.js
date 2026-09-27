// lending-rates — kinked interest-rate models: move utilization and see the borrow rate, the supply rate
// (r_b · U · (1 − rf)) and their APYs; presets for the course model and Aave v3's USDC and WETH curves (as of 2026-09-27).
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const PRESETS = {
  course: { opt: 90, s1: 4, s2: 60, rf: 10 },
  usdc: { opt: 94, s1: 4.4, s2: 10, rf: 10 },
  weth: { opt: 92, s1: 2.2, s2: 6 },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("拐点利率模型：利用率怎样决定利率", "Kinked rate models: how utilization sets the rate")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("lr-pre", [["course", T("本课模型", "course model")], ["usdc", "Aave v3 USDC"], ["weth", "Aave v3 WETH"]], "course")}</div>
    ${slider("lr-u", T("利用率 U", "Utilization U"), 0, 100, 0.5, 90)}
    <div class="demo-grid">
      ${slider("lr-o", T("拐点 U*", "Kink U*"), 50, 98, 1, 90)}
      ${slider("lr-1", T("拐点前斜率 s₁", "Slope before the kink s₁"), 0, 10, 0.1, 4)}
      ${slider("lr-2", T("拐点后斜率 s₂", "Slope after the kink s₂"), 0, 150, 1, 60)}
      ${slider("lr-f", T("储备金系数 rf", "Reserve factor rf"), 0, 50, 1, 10)}
    </div>
    <div class="lr-stats"></div>
    <div class="lr-math"></div>
    <div class="lr-chart"></div>
    <p class="demo-tip">${T("试试：在本课模型里把利用率从 90% 推到 95%，借款利率从 4% 跳到 34%。切到 Aave v3 USDC：拐点在 94%，拐点后更平缓（最高 14.4%）——不同资产的曲线形状，就是协议对“流动性耗尽”的不同担忧。", "Try it: in the course model push utilization from 90% to 95% and the borrow rate jumps from 4% to 34%. Switch to Aave v3 USDC: the kink is at 94% and the slope beyond it gentler (14.4% at most) — each curve's shape is the protocol's view of how dangerous running out of liquidity is for that asset.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = (v) => {
    const m = { base: 0, slope1: v["lr-1"] / 100, slope2: v["lr-2"] / 100, optimal: v["lr-o"] / 100 }, rf = v["lr-f"] / 100, U = v["lr-u"] / 100;
    const rb = D.kinkedRate(U, m), rs = D.supplyRate(rb, U, rf);
    $(".lr-stats").innerHTML = stats([
      [T("借款利率（APR）", "Borrow rate (APR)"), `${(rb * 100).toFixed(3)}%`, "neg"],
      [T("存款利率（APR）", "Supply rate (APR)"), `${(rs * 100).toFixed(3)}%`, "pos"],
      [T("按秒复利的 APY", "APY, compounded per second"), `${(D.aprToApy(rb, Infinity) * 100).toFixed(2)}% / ${(D.aprToApy(rs, Infinity) * 100).toFixed(2)}%`],
      [T("协议每年留存（每 100 万借款）", "Protocol keeps per year (per 1M borrowed)"), `$${Math.round(rb * rf * 1e6).toLocaleString("en-US")}`],
    ]);
    const below = U <= m.optimal;
    $(".lr-math").innerHTML = mathLine(below
      ? String.raw`r_b = s_1 \frac{U}{U^{*}} = ${v["lr-1"]}\% \times \frac{${(U * 100).toFixed(1)}}{${v["lr-o"]}} = ${(rb * 100).toFixed(3)}\%, \quad r_s = r_b \cdot U \cdot (1 - \mathrm{rf}) = ${(rs * 100).toFixed(3)}\%`
      : String.raw`r_b = s_1 + s_2 \frac{U - U^{*}}{1 - U^{*}} = ${v["lr-1"]}\% + ${v["lr-2"]}\% \times \frac{${(U * 100 - v["lr-o"]).toFixed(1)}}{${100 - v["lr-o"]}} = ${(rb * 100).toFixed(3)}\%, \quad r_s = ${(rs * 100).toFixed(3)}\%`);
    const us = [];
    for (let i = 0; i <= 200; i++) us.push(i / 200);
    $(".lr-chart").innerHTML = lineChart({
      series: [
        { points: us.map((u) => [u * 100, D.kinkedRate(u, m) * 100]), cls: 2, label: T("借款利率", "borrow rate") },
        { points: us.map((u) => [u * 100, D.supplyRate(D.kinkedRate(u, m), u, rf) * 100]), cls: 3, label: T("存款利率", "supply rate") },
      ],
      xmin: 0, xmax: 100, ymin: 0, H: 250,
      xfmt: (x) => `${x}%`, yfmt: (y) => `${+y.toFixed(1)}%`,
      xlabel: T("利用率 U", "utilization U"),
      markers: [{ x: v["lr-o"], label: T("拐点", "kink") }],
      points: [{ x: U * 100, y: rb * 100, cls: 2, label: `${(rb * 100).toFixed(2)}%` }, { x: U * 100, y: rs * 100, cls: 3 }],
    });
  };
  const rerun = bindSliders(root, { "lr-u": (x) => `${x}%`, "lr-o": (x) => `${x}%`, "lr-1": (x) => `${x}%`, "lr-2": (x) => `${x}%`, "lr-f": (x) => `${x}%` }, draw);
  onSeg(root, "lr-pre", (k) => {
    const p = PRESETS[k];
    $("#lr-o").value = p.opt; $("#lr-1").value = p.s1; $("#lr-2").value = p.s2;
    if (p.rf != null) $("#lr-f").value = p.rf;
    rerun();
  });
}
