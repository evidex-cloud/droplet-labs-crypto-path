// ethereum-roadmap-focil — why inclusion lists help: today a transaction waits for a non-censoring builder;
// with FOCIL (EIP-7805, draft, planned for Hegotá) it also gets in if ANY of 16 inclusion-list members lists it.
// Simplified model: independent slots, committee members drawn at random, honest attesters enforce the lists.
import { slider, bindSliders, stats, mathLine, lineChart, fmt, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("审查能拖多久？没有 FOCIL vs 有 FOCIL", "How long can censorship last? Without vs with FOCIL")}</div>
    <div class="demo-grid">
      ${slider("erf-cb", T("由审查型构建者打包的区块比例", "Share of blocks built by censoring builders"), 0, 0.99, 0.01, 0.9)}
      ${slider("erf-cv", T("愿意审查的验证者比例", "Share of validators willing to censor"), 0, 0.99, 0.01, 0.3)}
      ${slider("erf-m", T("包含列表委员会人数", "Inclusion-list committee size"), 1, 32, 1, 16)}
      ${slider("erf-k", T("等待的插槽数", "Slots waited"), 1, 50, 1, 5)}
    </div>
    <div class="erf-stats"></div>
    <div class="erf-math"></div>
    <div class="erf-chart"></div>
    <p class="demo-meta">${T("简化模型：每个插槽独立；委员会成员随机抽取；诚实的投票验证者会拒绝无视包含列表的区块；区块有剩余空间。FOCIL 仍是草案（EIP-7805），计划进入 Hegotá，尚未上线。", "Simplified model: independent slots; committee members drawn at random; honest attesters reject blocks that ignore the lists; blocks have room. FOCIL is still a draft (EIP-7805), planned for Hegotá, not live.")}</p>
    <p class="demo-tip">${T("试试：让 90% 的区块由审查型构建者打包——今天一笔被针对的交易平均要等 10 个插槽（2 分钟）；打开 FOCIL 后，只要 16 人里有一个诚实，它几乎总在下一块里。再把愿意审查的验证者拉到 90%，看委员会还挡得住多少。", "Try it: let censoring builders build 90% of blocks — today a targeted transaction waits 10 slots (2 minutes) on average; with FOCIL, one honest member out of 16 is enough and it almost always lands in the next block. Then push the censoring validators to 90% and see how much the committee still helps.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const draw = () => {
    const cb = vals["erf-cb"], cv = vals["erf-cv"], m = vals["erf-m"], k = vals["erf-k"];
    const pSlotNow = cb, pSlotFocil = cb * cv ** m; // excluded in one slot
    const now = pSlotNow ** k, focil = pSlotFocil ** k;
    const waitNow = pSlotNow < 1 ? 1 / (1 - pSlotNow) : Infinity, waitF = 1 / (1 - pSlotFocil);
    // "8.73 × 10⁻⁴³" instead of "8.73e-43"; "1 slot" vs "10 slots"
    const sci = (v) => { if (v === 0) return "0"; const [a, e] = v.toExponential(2).split("e"); return `${a} × 10${String(+e).replace("-", "⁻").replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`; };
    const pct = (v) => (v < 1e-4 ? sci(v) : (v * 100).toFixed(2) + "%");
    const slots = (w) => `${fmt(w, 3)} ${T("个插槽", fmt(w, 3) === "1" ? "slot" : "slots")}`;
    $(".erf-stats").innerHTML = stats([
      [T(`${k} 个插槽后仍被挡（今天）`, `Still excluded after ${k} slots (today)`), pct(now), now > 0.01 ? "neg" : ""],
      [T(`${k} 个插槽后仍被挡（FOCIL）`, `Still excluded after ${k} slots (FOCIL)`), pct(focil), focil > 0.01 ? "neg" : "pos"],
      [T("平均等待（今天）", "Average wait (today)"), `${slots(waitNow)} ≈ ${fmt(waitNow * 12, 3)} s`],
      [T("平均等待（FOCIL）", "Average wait (FOCIL)"), `${slots(waitF)} ≈ ${fmt(waitF * 12, 3)} s`, "pos"],
    ]);
    $(".erf-math").innerHTML = mathLine(String.raw`\Pr_{\text{${T("今天", "today")}}} = c_b^{\,k} = ${cb.toFixed(2)}^{${k}} \approx ${texNum(now, 3)}, \qquad \Pr_{\text{FOCIL}} = \big(c_b \cdot c_v^{\,m}\big)^{k} = \big(${cb.toFixed(2)} \times ${cv.toFixed(2)}^{${m}}\big)^{${k}} \approx ${texNum(focil, 3)}`);
    const pts = (p) => Array.from({ length: 50 }, (_, i) => [i + 1, Math.max(p ** (i + 1), 1e-15)]);
    $(".erf-chart").innerHTML = lineChart({
      series: [{ points: pts(pSlotNow), cls: 2, label: T("今天：只看构建者", "today: builders only") }, { points: pts(pSlotFocil), cls: 0, label: T(`FOCIL：${m} 人委员会兜底`, `FOCIL: a ${m}-member committee as backstop`) }],
      xmin: 1, xmax: 50, ymin: 1e-15, ymax: 1, logY: true,
      xlabel: T("等待的插槽数 k", "slots waited k"), ylabel: T("仍被挡在外的概率", "chance still excluded"),
      yfmt: (v) => (v >= 0.01 ? fmt(v * 100, 2) + "%" : "10" + String(Math.round(Math.log10(v))).replace("-", "⁻").replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])),
      markers: [{ x: k, label: `k = ${k}` }],
    });
  };
  bindSliders(root, { "erf-cb": (v) => (+v * 100).toFixed(0) + "%", "erf-cv": (v) => (+v * 100).toFixed(0) + "%", "erf-m": (v) => String(v), "erf-k": (v) => String(v) }, (v) => { vals = v; draw(); });
}
