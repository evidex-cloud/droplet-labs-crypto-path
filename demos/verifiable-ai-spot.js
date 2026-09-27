// verifiable-ai-spot — spot checks for model outputs: m independent watchers each re-run an answer with probability q, so a
// cheat is caught with P = 1 − (1 − q)^m (_eth.fraudUndetected). A rational operator cheats only if
// E[cheat] = g(1 − P) − S·P > 0 (_eth.cheatEV), i.e. the bond S must exceed g(1 − P)/P. Defaults are the lesson's THINK:
// q = 5%, m = 3, g = $0.008 saved per answer, S = $50. Pure arithmetic, no network.
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("抽查：多少押金、多少观察者，作弊才不划算？", "Spot checks: how much bond and how many watchers make cheating a loss?")}</div>
    <div class="demo-grid">
      ${slider("vas-q", T("每个观察者抽查的比例 q", "Share each watcher re-runs q"), 0.001, 0.5, 0.001, 0.05)}
      ${slider("vas-m", T("独立观察者人数 m", "Independent watchers m"), 1, 20, 1, 3)}
      ${slider("vas-g", T("每次作弊省下的钱 g（对数刻度）", "Gain per cheated answer g (log scale)"), -3, 1, 0.001, Math.log10(0.008))}
      ${slider("vas-s", T("押金 S（对数刻度）", "Bond S (log scale)"), -2, 3, 0.001, Math.log10(50))}
    </div>
    <div class="vas-stats"></div>
    <div class="vas-math"></div>
    <div class="vas-chart"></div>
    <p class="demo-tip">${T("看什么：只要 P 不太小，很小的押金就能让作弊变成亏本买卖；可一旦只剩一个观察者、只抽 1%，所需押金就放大一百倍。这一切的前提是：重跑能得到同样的字节，而且运营方分不清哪些请求是抽查。", "What to notice: as long as P is not tiny, a small bond turns cheating into a losing bet; with a single watcher checking 1%, the bond needed grows a hundredfold. All of it assumes re-runs give the same bytes and the operator cannot tell audits from ordinary requests.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const usd = (x) => (Math.abs(x) < 0.01 ? (x < 0 ? "−$" : "$") + Math.abs(x).toPrecision(2) : E.fmtUsd(x));
  const draw = () => {
    const q = vals["vas-q"], m = vals["vas-m"], g = 10 ** vals["vas-g"], S = 10 ** vals["vas-s"];
    const P = 1 - E.fraudUndetected(m, q);
    const ev = E.cheatEV(g, S, P);
    const sStar = g * (1 - P) / P;
    $(".vas-stats").innerHTML = stats([
      [T("被查到的概率 P", "Detection probability P"), (P * 100).toFixed(P < 0.01 ? 2 : 1) + "%", "acc"],
      [T("每次作弊的期望收益", "Expected value of one cheat"), usd(ev), ev > 0 ? "neg" : "pos"],
      [T("盈亏平衡押金 S*", "Break-even bond S*"), usd(sStar)],
      [T("判断", "Verdict"), ev > 0 ? T("作弊划算", "cheating pays") : T("作弊亏本", "cheating loses"), ev > 0 ? "neg" : "pos"],
    ]);
    $(".vas-math").innerHTML = mathLine(String.raw`\begin{aligned} P &= 1 - (1 - ${q.toFixed(3)})^{${m}} = ${P.toFixed(4)} \\ \mathbb{E}[\text{cheat}] &= ${fmt(g, 3)} \times ${(1 - P).toFixed(3)} - ${fmt(S, 3)} \times ${P.toFixed(3)} = ${ev.toFixed(4)} \end{aligned}`);
    const ms = Array.from({ length: 20 }, (_, i) => i + 1);
    $(".vas-chart").innerHTML = lineChart({
      series: [
        { points: ms.map((k) => [k, 1 - E.fraudUndetected(k, q)]), cls: 0, label: T(`P，q = ${q.toFixed(3)}`, `P at q = ${q.toFixed(3)}`), dots: true },
        { points: ms.map((k) => [k, 1 - E.fraudUndetected(k, 0.01)]), cls: 5, dashed: true, label: "P, q = 0.01" },
      ],
      xmin: 1, xmax: 20, ymin: 0, ymax: 1,
      xlabel: T("观察者人数 m", "watchers m"), ylabel: T("被查到的概率", "detection probability"), yfmt: (v) => Math.round(v * 100) + "%",
      points: [{ x: m, y: P, cls: 2, label: (P * 100).toFixed(1) + "%" }],
    });
  };
  bindSliders(root, {
    "vas-q": (v) => (v * 100).toFixed(1) + "%", "vas-m": (v) => String(v),
    "vas-g": (v) => usd(10 ** v), "vas-s": (v) => usd(10 ** v),
  }, (v) => { vals = v; draw(); });
}
