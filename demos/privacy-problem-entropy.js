// privacy-problem-entropy — how many bits of anonymity are left? An anonymity set of n equally likely candidates gives
// log2(n) bits. Heuristics keep only a fraction of the candidates; a strong hunch about one suspect lowers the Shannon
// entropy further. Pure arithmetic (anonymityEntropyBits / linkProbability from _zk.js).
import * as Z from "./_zk.js";
import { slider, bindSliders, stats, mathLine, barChart } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("匿名集还剩几位？", "How many bits of anonymity are left?")}</div>
    <div class="demo-grid">
      ${slider("ppe-n", T("匿名集大小 n（对数刻度）", "Anonymity set n (log scale)"), 1, 6, 0.1, 4)}
      ${slider("ppe-k1", T("金额启发式：每 k 个留 1 个", "Amount heuristic keeps 1 in k"), 1, 100, 1, 50)}
      ${slider("ppe-k2", T("时间启发式：每 k 个留 1 个", "Timing heuristic keeps 1 in k"), 1, 100, 1, 10)}
      ${slider("ppe-k3", T("习惯启发式：每 k 个留 1 个", "Habits heuristic keeps 1 in k"), 1, 100, 1, 5)}
      ${slider("ppe-q", T("分析师对头号嫌疑人的额外把握", "Analyst's extra hunch on the top suspect"), 0, 0.95, 0.05, 0)}
    </div>
    <div class="ppe-stats"></div>
    <div class="ppe-math"></div>
    <div class="ppe-chart"></div>
    <p class="demo-tip">${T("看什么：每条启发式都是“除以 k”，而比特数只是“减去 log₂k”——三条普通的启发式就能从 13 位里削掉 11 位。再把“额外把握”拉高：候选人数没变，但熵掉得很快，这就是“有效匿名集”比名义匿名集小的原因。", "What to notice: each heuristic divides the set by k, which only subtracts log₂ k bits — yet three ordinary heuristics take 11 of 13 bits. Then raise the hunch: the candidate count stays the same but the entropy drops fast, which is why the effective anonymity set is smaller than the nominal one.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, {
    "ppe-n": (v) => Math.round(10 ** v).toLocaleString("en-US"),
    "ppe-k1": (v) => "1/" + v, "ppe-k2": (v) => "1/" + v, "ppe-k3": (v) => "1/" + v,
    "ppe-q": (v) => (+v).toFixed(2),
  }, (v) => {
    const n = Math.max(1, Math.round(10 ** v["ppe-n"]));
    const k = v["ppe-k1"] * v["ppe-k2"] * v["ppe-k3"];
    const lp = Z.linkProbability(Math.max(1, Math.round(n / k)), n);
    const m = lp.candidates, q = v["ppe-q"];
    // top suspect gets 1/m + q·(1 − 1/m); the other m − 1 share the rest equally
    const pTop = m > 1 ? 1 / m + q * (1 - 1 / m) : 1;
    const pRest = m > 1 ? (1 - pTop) / (m - 1) : 0;
    const Hs = m > 1 ? -(pTop * Math.log2(pTop)) - (pRest > 0 ? (m - 1) * pRest * Math.log2(pRest) : 0) : 0;
    $(".ppe-stats").innerHTML = stats([
      [T("名义匿名性", "Nominal anonymity"), `${Z.anonymityEntropyBits(n).toFixed(2)} ${T("位", "bits")}`, "acc"],
      [T("启发式之后的候选", "Candidates after heuristics"), m.toLocaleString("en-US")],
      [T("香农熵", "Shannon entropy"), `${Hs.toFixed(2)} ${T("位", "bits")}`, Hs < 3 ? "neg" : ""],
      [T("有效匿名集 2^H", "Effective set 2^H"), (2 ** Hs).toFixed(1)],
      [T("猜中头号嫌疑人的概率", "Chance the top suspect is right"), (pTop * 100).toFixed(pTop < 0.01 ? 3 : 1) + "%", pTop > 0.2 ? "neg" : "pos"],
    ]);
    $(".ppe-math").innerHTML = mathLine(String.raw`n' = \frac{${n.toLocaleString("en-US").replace(/,/g, "{,}")}}{${v["ppe-k1"]} \times ${v["ppe-k2"]} \times ${v["ppe-k3"]}} \approx ${m.toLocaleString("en-US").replace(/,/g, "{,}")}`) + mathLine(String.raw`H = -\sum_i p_i \log_2 p_i = ${Hs.toFixed(2)}`);
    $(".ppe-chart").innerHTML = barChart({
      bars: [
        { label: T("名义 log₂n", "nominal log₂n"), value: Z.anonymityEntropyBits(n), cls: 0 },
        { label: T("启发式后 log₂n′", "after heuristics log₂n′"), value: lp.bits, cls: 1 },
        { label: T("加上直觉 H", "with the hunch H"), value: Hs, cls: 2 },
      ],
      yfmt: (x) => x.toFixed(1), ymin: 0, ymax: 20, H: 200,
    });
  });
}
