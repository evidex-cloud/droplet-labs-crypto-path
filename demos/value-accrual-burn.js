// value-accrual-burn — ETH's net supply change = issuance(N) − burn(base fee × gas). Issuance from ethAnnualIssuance (_defi.js).
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt, texNum } from "./_viz.js";

const SUPPLY = 122_078_724;            // ETH supply, ultrasound.money, 2026-09-27
const BLOCKS_PER_YEAR = 7200 * 365.25; // 12-second slots

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("燃烧够不够抵消增发？ETH 的净供应", "Does the burn beat issuance? ETH's net supply")}</div>
    <div class="demo-grid">
      ${slider("vb-n", T("质押总量 N（百万 ETH）", "Total staked N (million ETH)"), 10, 60, 0.1, 43.4)}
      ${slider("vb-g", T("平均每块实际消耗 Gas（百万）", "Average gas used per block (million)"), 5, 60, 1, 30)}
      ${slider("vb-b", T("平均基础费（gwei，对数刻度）", "Average base fee (gwei, log scale)"), -2, 2, 0.01, Math.log10(0.2))}
    </div>
    <div class="vb-stats"></div>
    <div class="vb-math"></div>
    <div class="vb-chart"></div>
    <p class="demo-tip">${T("试试：保持默认（约 0.2 gwei、每块 3,000 万 Gas），年燃烧只有约 1.6 万 ETH，远小于约 110 万 ETH 的理想增发——所以 2026 年 ETH 供应在增长。把基础费拖到盈亏平衡点附近，看要多贵的区块空间才能让 ETH 通缩。", "Try it: at the defaults (about 0.2 gwei, 30M gas per block) the burn is only about 16k ETH a year against about 1.1M ETH of ideal issuance — which is why ETH supply grows in 2026. Drag the base fee toward the break-even point to see how expensive block space would have to be for ETH to shrink.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "vb-n": (v) => `${(+v).toFixed(1)}M`, "vb-g": (v) => `${v}M`, "vb-b": (v) => `${fmt(10 ** v, 3)} gwei` }, (v) => {
    const N = v["vb-n"] * 1e6, g = v["vb-g"] * 1e6, b = 10 ** v["vb-b"];
    const I = D.ethAnnualIssuance(N), gasYear = g * BLOCKS_PER_YEAR, burn = (gasYear * b) / 1e9, net = I - burn, bStar = (I * 1e9) / gasYear;
    $(".vb-stats").innerHTML = stats([
      [T("理想年增发", "Ideal yearly issuance"), `${fmt(I, 4)} ETH`],
      [T("年燃烧", "Yearly burn"), `${fmt(burn, 4)} ETH`],
      [T("净变化", "Net change"), `${net >= 0 ? "+" : "−"}${fmt(Math.abs(net), 4)} ETH (${net >= 0 ? "+" : "−"}${(100 * Math.abs(net) / SUPPLY).toFixed(2)}%)`, net > 0 ? "neg" : "pos"],
      [T("盈亏平衡基础费 b*", "Break-even base fee b*"), `${fmt(bStar, 4)} gwei`, "acc"],
    ]);
    $(".vb-math").innerHTML = mathLine(String.raw`\Delta S = \underbrace{166.3\sqrt{N}}_{${texNum(I, 4)}} - \underbrace{g_{\text{yr}} \cdot b}_{${texNum(burn, 3)}}`) + mathLine(String.raw`b^{*} = \frac{166.3\sqrt{N}}{g_{\text{yr}}} = ${fmt(bStar, 4)}\ \text{gwei}`);
    const pts = []; for (let l = -2; l <= 2.0001; l += 0.02) pts.push([l, (I - (gasYear * 10 ** l) / 1e9) / 1e3]);
    $(".vb-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("净供应变化（千 ETH/年）", "net supply change (thousand ETH/yr)") }],
      xmin: -2, xmax: 2, xfmt: (l) => fmt(10 ** l, 2), hlines: [{ y: 0, label: T("通缩线", "deflation line") }],
      markers: [{ x: Math.log10(bStar), label: "b*" }], points: [{ x: v["vb-b"], y: net / 1e3, cls: 2 }],
      xlabel: T("平均基础费（gwei，对数）", "average base fee (gwei, log)"), ylabel: T("千 ETH/年", "k ETH / yr"),
    });
  });
}
