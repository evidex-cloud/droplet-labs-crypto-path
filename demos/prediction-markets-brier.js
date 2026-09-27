// prediction-markets-brier — the calibration game: a season of 1,000 simulated Harbor matches with hidden true
// probabilities; your forecaster shrinks or stretches them (k < 1 timid, k > 1 overconfident). Scored with
// brierScore / logScore from _defi.js. Seeded simulation.
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const N = 1000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let season = 1, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("校准小游戏：你的预测有多准？", "The calibration game: how good are your forecasts?")}</div>
    <div class="demo-row"><span class="demo-label">${T("赛季（换一组随机比赛）", "Season (a new set of random matches)")}</span>
      ${seg("pb-s", [["1", T("第 1 季", "season 1")], ["2", T("第 2 季", "season 2")], ["3", T("第 3 季", "season 3")]], "1")}</div>
    ${slider("pb-k", T("自信系数 k（1 = 如实报告）", "Confidence k (1 = report what you know)"), 0, 2, 0.05, 1.5)}
    <div class="pb-stats"></div>
    <div class="pb-math"></div>
    <div class="pb-chart"></div>
    <div class="pb-chart2"></div>
    <p class="demo-tip">${T("看什么：每场比赛都有一个你看得到的真实概率 q，你报告 f = 0.5 + k(q − 0.5)。k = 1 时布里尔分数的期望最低——这就是“恰当评分规则”：说真话最划算。k 太大（过度自信）或太小（畏首畏尾）都会被扣分；永远报 50% 得 0.25。", "What to notice: every match has a true probability q that you can see, and you report f = 0.5 + k(q − 0.5). The expected Brier score is lowest at k = 1 — that is what a proper scoring rule means: telling the truth pays best. Overconfidence (k too big) and timidity (k too small) are both punished; always saying 50% scores 0.25.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const matches = () => {
    const r = E.rng(1000 + season);
    return Array.from({ length: N }, () => { const q = 0.1 + 0.8 * r(); return { q, o: r() < q ? 1 : 0 }; });
  };
  const fc = (q, k) => E.clamp(0.5 + k * (q - 0.5), 0.01, 0.99);
  const draw = () => {
    const ms = matches(), k = vals["pb-k"];
    const f = ms.map((m) => fc(m.q, k)), o = ms.map((m) => m.o);
    const brier = D.brierScore(f, o), brierTrue = D.brierScore(ms.map((m) => fc(m.q, 1)), o);
    const half = D.brierScore(ms.map(() => 0.5), o), logS = D.logScore(f, o);
    const expected = (kk) => ms.reduce((a, m) => { const ff = fc(m.q, kk); return a + (ff - m.q) ** 2 + m.q * (1 - m.q); }, 0) / N;
    $(".pb-stats").innerHTML = stats([
      [T("你的布里尔分数", "Your Brier score"), brier.toFixed(4), brier <= brierTrue + 1e-9 ? "pos" : "neg"],
      [T("如实报告（k = 1）", "Truthful (k = 1)"), brierTrue.toFixed(4), "acc"],
      [T("永远 50%", "Always 50%"), half.toFixed(4)],
      [T("对数得分（越高越好）", "Log score (higher is better)"), logS.toFixed(4)],
    ]);
    $(".pb-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{Brier} &= \frac{1}{${N}}\sum_{j=1}^{${N}} (f_j - o_j)^2 = ${brier.toFixed(4)} \\ \E[\text{Brier}] &=\underbrace{\overline{(f - q)^2}}_{\text{${T("失真", "distortion")}}} + \underbrace{\overline{q(1-q)}}_{\text{${T("运气", "luck")}}} = ${expected(k).toFixed(4)} \end{aligned}`);
    // calibration chart: 5 forecast bins
    const bins = Array.from({ length: 5 }, () => ({ f: 0, o: 0, n: 0 }));
    f.forEach((ff, j) => { const b = Math.min(4, Math.floor(ff * 5)); bins[b].f += ff; bins[b].o += o[j]; bins[b].n++; });
    const pts = bins.filter((b) => b.n > 0).map((b) => [b.f / b.n, b.o / b.n]);
    $(".pb-chart").innerHTML = lineChart({
      series: [
        { points: [[0, 0], [1, 1]], cls: 5, dashed: true, label: T("完美校准", "perfect calibration") },
        { points: pts, cls: 0, dots: true, label: T("你的预测：各区间实际发生频率", "your forecasts: observed frequency per bin") },
      ],
      xmin: 0, xmax: 1, ymin: 0, ymax: 1, H: 240,
      xlabel: T("预测概率", "forecast probability"), ylabel: T("实际频率", "observed frequency"),
      xfmt: (v) => Math.round(v * 100) + "%", yfmt: (v) => Math.round(v * 100) + "%",
    });
    const ks = Array.from({ length: 41 }, (_, i) => i * 0.05);
    $(".pb-chart2").innerHTML = lineChart({
      series: [{ points: ks.map((kk) => [kk, expected(kk)]), cls: 1, label: T("期望布里尔分数 vs k", "expected Brier score vs k") }],
      xmin: 0, xmax: 2, H: 200, points: [{ x: k, y: expected(k), cls: 0, label: "k = " + fmt(k, 3) }],
      markers: [{ x: 1, label: T("说真话", "truthful") }],
      xlabel: "k", yfmt: (v) => v.toFixed(3),
    });
  };
  bindSliders(root, { "pb-k": (v) => (+v).toFixed(2) }, (v) => { vals = v; draw(); });
  onSeg(root, "pb-s", (v) => { season = +v; draw(); });
}
