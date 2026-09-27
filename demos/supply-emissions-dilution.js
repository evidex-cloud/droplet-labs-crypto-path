// supply-emissions-dilution — staking rewards paid by issuance: stakers vs non-stakers. Uses stakingDilution from _defi.js.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("质押奖励从哪来：质押者 vs 不质押的人", "Where staking rewards come from: stakers vs non-stakers")}</div>
    <div class="demo-grid">
      ${slider("sd-i", T("年增发率 i（新币全部发给质押者）", "Yearly issuance i (all new tokens go to stakers)"), 0, 0.5, 0.005, 0.05)}
      ${slider("sd-s", T("质押比例 s", "Staked share s"), 0.05, 1, 0.01, 0.5)}
      ${slider("sd-y", T("年数", "Years"), 1, 10, 1, 4)}
    </div>
    <div class="sd-stats"></div>
    <div class="sd-math"></div>
    <div class="sd-chart"></div>
    <p class="demo-tip">${T("试试：把质押比例拉到 100%——名义收益率降到等于增发率，实际收益率变成 0：人人都质押时，增发什么也没发给你。再把质押比例拉低：少数质押者从不质押的人手里“拿走”份额。", "Try it: push the staked share to 100% — the nominal yield falls to the issuance rate and the real yield to zero: when everyone stakes, issuance pays nobody. Then lower the staked share: a few stakers take ownership share from everyone who does not stake.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "sd-i": (v) => `${(v * 100).toFixed(1)}%`, "sd-s": (v) => `${Math.round(v * 100)}%`, "sd-y": (v) => `${v}` }, (v) => {
    const i = v["sd-i"], s = v["sd-s"], yrs = v["sd-y"];
    const r = D.stakingDilution({ inflation: i, stakedShare: s });
    $(".sd-stats").innerHTML = stats([
      [T("名义质押收益率 i/s", "Nominal staking yield i/s"), `${(r.nominalYield * 100).toFixed(2)}%`, "acc"],
      [T("质押者的实际收益", "Staker's real yield"), `${(r.stakerRealYield * 100).toFixed(2)}%`, r.stakerRealYield > 0 ? "pos" : ""],
      [T("不质押者的实际收益", "Non-staker's real yield"), `${(r.holderRealYield * 100).toFixed(2)}%`, r.holderRealYield < 0 ? "neg" : ""],
    ]);
    $(".sd-math").innerHTML = mathLine(String.raw`\underbrace{\frac{1 + i/s}{1 + i} - 1}_{\text{${T("质押者", "staker")}}} = ${(r.stakerRealYield * 100).toFixed(2)}\% \qquad \underbrace{\frac{1}{1 + i} - 1}_{\text{${T("不质押者", "non-staker")}}} = ${(r.holderRealYield * 100).toFixed(2)}\%`);
    const st = [], ho = [];
    for (let t = 0; t <= yrs; t++) { st.push([t, 1 * Math.pow(1 + r.stakerRealYield, t)]); ho.push([t, 1 * Math.pow(1 + r.holderRealYield, t)]); }
    $(".sd-chart").innerHTML = lineChart({
      series: [
        { points: st, cls: 3, label: T("质押者持有的网络份额（起点 1%）", "staker's share of the network (starts at 1%)"), dots: true },
        { points: ho, cls: 2, label: T("不质押者持有的网络份额（起点 1%）", "non-staker's share of the network (starts at 1%)"), dots: true },
      ],
      xmin: 0, xmax: yrs, xstep: 1, xlabel: T("年", "years"), ylabel: T("占总供应的 %", "% of total supply"), yfmt: (y) => fmt(y, 3) + "%",
    });
  });
}
