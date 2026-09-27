// stablecoins-issuer — a fiat-backed issuer's quarterly P&L: reserves × yield, minus what is paid to distributors, minus
// everything else. Defaults reproduce Circle's reported Q2 2026 (reserve income $668M at a 3.5% reserve return rate,
// distribution costs $412M, net income $48M); "other costs" is derived from those three figures. A teaching model, not a forecast.
import * as D from "./_defi.js";
import { range } from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const PRESETS = { circle: { S: 76.3, y: 3.5, d: 61.7, O: 208 }, solo: { S: 76.3, y: 3.5, d: 0, O: 208 } };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("发行方的账本：储备利息从哪来、流到哪去", "The issuer's books: where the reserve interest comes from and goes")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("sti-pre", [["circle", T("Circle 2026 年二季度（按披露校准）", "Circle Q2 2026 (calibrated to reports)")], ["solo", T("没有分销伙伴", "no distribution partner")]], "circle")}</div>
    <div class="demo-grid">
      ${slider("sti-S", T("平均储备（十亿美元）", "Average reserves ($B)"), 1, 200, 0.1, 76.3)}
      ${slider("sti-y", T("储备收益率（年化 %）", "Reserve yield (% a year)"), 0, 6, 0.05, 3.5)}
      ${slider("sti-d", T("分给分销方的比例（储备收入的 %）", "Paid to distributors (% of reserve income)"), 0, 90, 0.1, 61.7)}
      ${slider("sti-O", T("其他成本（每季度，百万美元）", "Other costs, net (per quarter, $M)"), 0, 600, 1, 208)}
    </div>
    <div class="sti-math"></div>
    <div class="sti-stats"></div>
    <div class="sti-chart"></div>
    <p class="demo-meta">${T("“其他成本”由披露数字倒推：收入 7.01 亿 − 分销 4.12 亿 − 净利润 0.48 亿 − 其他收入 0.33 亿 ≈ 2.08 亿美元。简化模型，不是预测。", "“Other costs” is backed out of the reported figures: revenue $701M − distribution $412M − net income $48M − other revenue $33M ≈ $208M. A simplified model, not a forecast.")}</p>
    <p class="demo-tip">${T("试试：把收益率从 3.5% 往下拖，看净利润在哪里归零；再切到“没有分销伙伴”。稳定币发行方本质上是一家靠利率吃饭的窄银行——而持有人按法律拿不到这份利息。", "Try it: drag the yield down from 3.5% and find where net income hits zero; then switch to “no distribution partner”. A stablecoin issuer is a narrow bank that lives on interest rates — and by law the holders do not get that interest.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const q = (S, y, d, O) => { const R = (S * 1e9 * (y / 100)) / 4, dist = R * (d / 100); return { R, dist, net: R - dist - O * 1e6 }; };
  const draw = () => {
    const S = vals["sti-S"], y = vals["sti-y"], d = vals["sti-d"], O = vals["sti-O"];
    const r = q(S, y, d, O), yStar = d >= 100 ? Infinity : (O * 1e6 * 4) / (S * 1e9 * (1 - d / 100)) * 100;
    const mM = (v) => (v / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 }).replace(/,/g, "{,}"); // dollars → "667.6" (millions)
    $(".sti-math").innerHTML = mathLine(String.raw`\begin{aligned} R_q &= \tfrac14 \times ${fmt(S, 3)}\,\text{B} \times ${y.toFixed(2)}\% = ${mM(r.R)}\,\text{M} \\ \Pi_q &= ${mM(r.R)}\,\text{M} \times (1 - ${(d / 100).toFixed(3)}) - ${O}\,\text{M} = ${r.net < 0 ? "-" : ""}${mM(Math.abs(r.net))}\,\text{M} \end{aligned}`);
    $(".sti-stats").innerHTML = stats([
      [T("季度储备收入", "Reserve income / quarter"), D.fmtUsd(r.R / 1e6, 0) + "M", "acc"],
      [T("付给分销方", "Paid to distributors"), D.fmtUsd(r.dist / 1e6, 0) + "M"],
      [T("季度净利润", "Net income / quarter"), D.fmtUsd(r.net / 1e6, 0) + "M", r.net >= 0 ? "pos" : "neg"],
      [T("盈亏平衡收益率", "Break-even yield"), isFinite(yStar) ? yStar.toFixed(2) + "%" : "—"],
      [T("持有人每年放弃的利息", "Interest holders forgo per year"), D.fmtUsd((S * y) / 100, 2) + "B"],
    ]);
    const pts = range(0, 6, 61).map((yy) => [yy, q(S, yy, d, O).net / 1e6]);
    $(".sti-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("季度净利润（百万美元）", "net income per quarter ($M)") }],
      xmin: 0, xmax: 6, xlabel: T("储备收益率（年化 %）", "reserve yield (% a year)"), ylabel: "$M",
      xfmt: (v) => v + "%", yfmt: (v) => fmt(v, 3),
      points: [{ x: y, y: r.net / 1e6, cls: r.net >= 0 ? 3 : 2, label: `${y.toFixed(2)}%` }],
      hlines: [{ y: 0, label: T("盈亏平衡", "break-even") }],
    });
  };
  const run = bindSliders(root, { "sti-S": (v) => `$${(+v).toFixed(1)}B`, "sti-y": (v) => `${(+v).toFixed(2)}%`, "sti-d": (v) => `${(+v).toFixed(1)}%`, "sti-O": (v) => `$${v}M` }, (v) => { vals = v; draw(); });
  onSeg(root, "sti-pre", (k) => {
    const p = PRESETS[k];
    $("#sti-S").value = p.S; $("#sti-y").value = p.y; $("#sti-d").value = p.d; $("#sti-O").value = p.O;
    run();
  });
}
