// other-networks-snow — Avalanche's Snow sampling in a simplified model: each poll asks k validators (independent draws,
// equal stake), succeeds with ≥ α answers for the value a share p of the network prefers; finality needs β successes in a row.
// Real Snowman samples by stake without replacement and has more rules — this shows the shape, not the exact protocol.
import { slider, bindSliders, stats, mathLine, lineChart } from "./_viz.js";

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const pollOk = (k, a, p) => { let s = 0; for (let j = a; j <= k; j++) s += choose(k, j) * p ** j * (1 - p) ** (k - j); return Math.min(1, s); };
// expected number of polls until β consecutive successes, each with probability q
const expectedPolls = (q, b) => (q >= 1 ? b : q <= 0 ? Infinity : (1 - q ** b) / ((1 - q) * q ** b));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Snow 抽样：多数够强，才能连续过关", "Snow sampling: only a strong majority passes poll after poll")}</div>
    <div class="demo-grid">
      ${slider("sn-p", T("偏好 A 的网络比例 p", "Share of the network preferring A, p"), 0.3, 1, 0.01, 0.8)}
      ${slider("sn-k", T("每轮抽样 k", "Sample size k"), 10, 30, 1, 20)}
      ${slider("sn-a", T("需要的一致回答 α", "Matching answers needed α"), 6, 30, 1, 14)}
      ${slider("sn-b", T("连续成功次数 β", "Successes in a row β"), 1, 30, 1, 20)}
    </div>
    <div class="sn-stats"></div>
    <div class="sn-math"></div>
    <div class="sn-chart"></div>
    <p class="demo-tip">${T("试试：把 p 拉到 0.5——单轮成功率只有约 6%，连续 20 次几乎不可能，分裂的网络谁也确定不了。再拉到 0.9：几轮之内就确定。Avalanche 的默认值是 k = 20、α = 14、β = 20（简化模型）。", "Try it: drag p to 0.5 — a single poll succeeds only about 6% of the time and 20 in a row is practically impossible, so a split network finalizes neither side. At 0.9 it finalizes within a few polls. Avalanche's defaults are k = 20, α = 14, β = 20 (simplified model).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "sn-p": (v) => (+v).toFixed(2), "sn-k": (v) => String(v), "sn-a": (v) => String(v), "sn-b": (v) => String(v) }, (v) => {
    const p = v["sn-p"], k = v["sn-k"], a = Math.min(v["sn-a"], k), b = v["sn-b"];
    const q = pollOk(k, a, p), qb = q ** b, E = expectedPolls(q, b);
    const fmtP = (x) => (x < 1e-4 ? x.toExponential(1) : x.toFixed(4));
    $(".sn-stats").innerHTML = stats([
      [T("单轮成功", "One poll succeeds"), fmtP(q), q > 0.9 ? "pos" : q < 0.3 ? "neg" : ""],
      [T(`连续 ${b} 次`, `${b} in a row`), fmtP(qb), qb > 0.5 ? "pos" : qb < 1e-3 ? "neg" : ""],
      [T("期望轮数", "Expected polls"), isFinite(E) && E < 1e7 ? Math.round(E).toLocaleString("en-US") : T("几乎无限", "practically infinite"), E < 100 ? "pos" : "neg"],
      [T("有效 α", "Effective α"), `${a} / ${k}`],
    ]);
    const qTex = q < 1e-4 ? q.toExponential(2).replace(/e([+-]\d+)/, (m, e) => ` \\times 10^{${+e}}`) : q.toFixed(4);
    const qbTex = qb < 1e-4 ? qb.toExponential(2).replace(/e([+-]\d+)/, (m, e) => ` \\times 10^{${+e}}`) : qb.toFixed(4);
    $(".sn-math").innerHTML = mathLine(String.raw`\Pr[\text{${T("一次抽样成功", "poll")}}] = \sum_{j=${a}}^{${k}} \binom{${k}}{j} ${p.toFixed(2)}^{j}\, ${(1 - p).toFixed(2)}^{${k}-j} = ${qTex}`) + mathLine(String.raw`\Pr[\text{${T("一次抽样成功", "poll")}}]^{${b}} = ${qbTex}`);
    const xs = Array.from({ length: 71 }, (_, i) => 0.3 + i * 0.01);
    $(".sn-chart").innerHTML = lineChart({
      series: [
        { points: xs.map((x) => [x, pollOk(k, a, x)]), cls: 0, label: T("单轮成功概率", "one poll succeeds") },
        { points: xs.map((x) => [x, pollOk(k, a, x) ** b]), cls: 3, label: T(`连续 ${b} 次成功`, `${b} successes in a row`) },
      ],
      xmin: 0.3, xmax: 1, ymin: 0, ymax: 1, markers: [{ x: p, label: "p" }],
      xlabel: T("偏好 A 的网络比例 p", "share of the network preferring A (p)"), ylabel: T("概率", "probability"),
    });
  });
}
