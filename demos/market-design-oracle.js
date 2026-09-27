// market-design-oracle — the optimistic-oracle game behind a market's resolution (the Polymarket/UMA pattern: a bond, a
// 2-hour challenge window, escalation to a token-holder vote). Is lying profitable? Simplified model: a liar gains G if the
// false answer stands, loses the bond B if disputed and the vote is honest. Illustrative inputs; no network.
import { flowDiagram, lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {}, G = 50_000;
  const usd = (x) => (x < 0 ? "−$" : "$") + Math.abs(x).toLocaleString("en-US", { maximumFractionDigits: 0 });
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("乐观预言机：撒谎划算吗？", "The optimistic oracle: does lying pay?")}</div>
    <div class="mo-flow"></div>
    <div class="demo-grid">
      ${slider("mo-B", T("提议保证金 B（美元）", "Proposal bond B (USD)"), 100, 5000, 50, 750)}
      ${slider("mo-d", T("2 小时内有人提出异议的概率 d", "Probability d that someone disputes within 2 hours"), 0, 100, 1, 95)}
      ${slider("mo-h", T("代币持有人投票诚实的概率 h", "Probability h that the token-holder vote is honest"), 50, 100, 1, 99)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("撒谎者从错误结算中得到的 G", "Liar's gain G from a wrong resolution")}</span>
      ${seg("mo-G", [["1000", "$1k"], ["10000", "$10k"], ["50000", "$50k"], ["250000", "$250k"], ["1000000", "$1M"], ["10000000", "$10M"]], "50000")}</div>
    <div class="mo-stats"></div>
    <div class="mo-math"></div>
    <div class="mo-chart"></div>
    <p class="demo-tip">${T("看什么：750 美元的保证金只挡得住小谎。赌注 G 一大，撒谎是否亏本几乎完全取决于 d·h——有没有人盯着、投票是否诚实。把 d 拖到 100%、h 拖到 99%，再把 G 拖到 100 万：只要 h 不是 100%，谎言又变得划算。", "What to notice: a $750 bond only deters small lies. Once the stake G is large, whether lying loses money depends almost entirely on d·h — whether someone is watching and whether the vote is honest. Drag d to 100% and h to 99%, then G to $1M: unless h is 100%, the lie pays again.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  $(".mo-flow").innerHTML = flowDiagram({
    W: 680, H: 170,
    nodes: [
      { id: "p", label: T("提议结果", "propose outcome"), sub: T("+ 保证金 B", "+ bond B"), x: 80, y: 40, w: 130 },
      { id: "w", label: T("2 小时挑战期", "2-hour window"), x: 250, y: 40, w: 130 },
      { id: "s", label: T("无异议 → 结算", "no dispute → settle"), x: 440, y: 40, w: 170, cls: "ok" },
      { id: "d", label: T("异议 → 重新提议", "dispute → re-propose"), x: 250, y: 125, w: 170, cls: "btc" },
      { id: "v", label: T("再次异议 → 投票", "2nd dispute → vote"), sub: T("约 48 小时", "about 48 h"), x: 470, y: 125, w: 170, cls: "blue" },
    ],
    edges: [{ from: "p", to: "w" }, { from: "w", to: "s" }, { from: "w", to: "d" }, { from: "d", to: "v" }],
  });

  const draw = () => {
    const B = vals["mo-B"], d = vals["mo-d"] / 100, h = vals["mo-h"] / 100;
    const ev = (g) => (1 - d * h) * g - d * h * B;
    const need = G / (G + B);
    $(".mo-stats").innerHTML = stats([
      [T("撒谎的期望收益", "Expected value of lying"), usd(ev(G)), ev(G) > 0 ? "neg" : "pos"],
      [T("d·h 需要超过", "d·h must exceed"), (need * 100).toFixed(2) + "%", "acc"],
      [T("现在的 d·h", "d·h now"), (d * h * 100).toFixed(2) + "%", d * h > need ? "pos" : "neg"],
      [T("诚实异议者赚到", "Honest disputer earns"), usd(B / 2)],
    ]);
    const tn = (x) => Math.round(x).toLocaleString("en-US").replace(/,/g, "{,}").replace("-", "-\\,");
    $(".mo-math").innerHTML = mathLine(String.raw`\begin{aligned} \E[\text{${T("撒谎", "lie")}}] &= (1 - dh)\,G - dh\,B \\ &= ${(1 - d * h).toFixed(4)} \times ${tn(G)} - ${(d * h).toFixed(4)} \times ${tn(B)} \\ &= ${tn(ev(G))} \end{aligned}`) +
      mathLine(String.raw`\begin{aligned} \E[\text{${T("撒谎", "lie")}}] < 0 &\iff dh > \frac{G}{G + B} \\ \frac{G}{G + B} &= \frac{${tn(G)}}{${tn(G)} + ${tn(B)}} = ${need.toFixed(4)} \end{aligned}`);
    const pts = Array.from({ length: 81 }, (_, i) => { const lg = 3 + i * 0.05; return [lg, ev(10 ** lg)]; });
    $(".mo-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 2, label: T("撒谎的期望收益 vs 赌注 G", "expected value of lying vs stake G") }],
      xmin: 3, xmax: 7, H: 220, hlines: [{ y: 0, label: T("盈亏平衡", "break-even") }],
      points: [{ x: Math.log10(G), y: ev(G), cls: ev(G) > 0 ? 2 : 3 }],
      xfmt: (v) => "$" + fmt(10 ** v, 2), yfmt: (v) => (v < 0 ? "−$" : "$") + fmt(Math.abs(v), 2),
      xlabel: T("撒谎者的赌注 G", "liar's stake G"),
    });
  };
  bindSliders(root, { "mo-B": (v) => "$" + v, "mo-d": (v) => v + "%", "mo-h": (v) => v + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "mo-G", (v) => { G = +v; draw(); });
}
