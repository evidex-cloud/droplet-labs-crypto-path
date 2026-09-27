// institutions-etf — why an ETF trades near NAV: authorized participants create shares at a premium and redeem at a
// discount until |π| ≤ their cost k. Switch to a closed trust (no creations/redemptions) and the gap persists.
// Illustrative fund: 0.0100 ETH per share. Simulated rounds, no network. Not investment advice.
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const C = 0.01, ROUNDS = 12;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "etf", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("ETF 的价格为什么贴着净值？（模拟）", "Why does an ETF trade near NAV? (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("结构", "Structure")}</span>
      ${seg("ine-m", [["etf", T("ETF：可申购 / 赎回", "ETF: creations and redemptions")], ["closed", T("封闭式信托：不能赎回", "closed trust: no redemptions")]], mode)}</div>
    <div class="demo-grid">
      ${slider("ine-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 1500, 4000, 50, 2700)}
      ${slider("ine-s", T("买卖压力（每轮递减）", "Buying or selling pressure (fades each round)"), -3, 3, 0.1, 0.5)}
      ${slider("ine-k", T("AP 的全部成本（基点）", "AP all-in cost (bps)"), 2, 50, 1, 10)}
    </div>
    <div class="ine-stats"></div>
    <div class="ine-math"></div>
    <div class="ine-chart"></div>
    <p class="demo-tip">${T("试试：把压力拉到 −3%（恐慌抛售），先看 ETF：几轮之内折价就被赎回压回成本带内；再切到“封闭式信托”：没有赎回，折价就留在那里，还会随着抛压继续加深。模拟数字，仅供教学，不构成投资或法律建议。", "Try it: drag the pressure to −3% (panic selling) and watch the ETF: within a few rounds redemptions pull the discount back inside the cost band. Then switch to the closed trust: with no redemptions the discount stays, and deepens as selling continues. Educational, not investment or legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const P = vals["ine-p"], s0 = vals["ine-s"] / 100, k = vals["ine-k"] / 1e4, nav = C * P;
    const etf = [[0, 0]], closed = [[0, 0]];
    let pe = 0, pc = 0, active = 0, firstProfit = null;
    for (let t = 1; t <= ROUNDS; t++) {
      const push = s0 * 0.6 ** (t - 1);
      pe += push; pc += push;
      const excess = Math.abs(pe) - k;
      if (excess > 0) { if (firstProfit === null) firstProfit = excess * nav; active++; pe -= Math.sign(pe) * excess; }
      etf.push([t, pe * 100]); closed.push([t, pc * 100]);
    }
    const path = mode === "etf" ? etf : closed, last = path[path.length - 1][1] / 100;
    $(".ine-stats").innerHTML = stats([
      [T("每份额净值", "NAV per share"), "$" + nav.toFixed(2), "acc"],
      [T("第 1 轮套利前的溢价", "Round-1 premium before arbitrage"), (s0 * 100).toFixed(2) + "%"],
      [T("12 轮后", "After 12 rounds"), (last * 100).toFixed(2) + "%", Math.abs(last) <= k + 1e-9 ? "pos" : "neg"],
      [T("成本带", "Cost band"), "±" + (k * 100).toFixed(2) + "%"],
      [T("AP 出手的轮数", "Rounds with AP trades"), mode === "etf" ? String(active) : "0"],
      [T("AP 首次每份额利润", "AP first profit per share"), mode === "etf" && firstProfit !== null ? "$" + firstProfit.toFixed(3) : "—"],
    ]);
    const pm = nav * (1 + s0);
    $(".ine-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{NAV} &= 0.0100 \times ${(+P).toLocaleString("en-US").replace(/,/g, "{,}")} = \$${nav.toFixed(2)} \\ \pi &= \frac{${pm.toFixed(2)}}{${nav.toFixed(2)}} - 1 = ${(s0 * 100).toFixed(2)}\% \end{aligned}`);
    const span = Math.max(0.5, Math.abs(s0 * 100) * 2.6, k * 100 * 1.5);
    $(".ine-chart").innerHTML = lineChart({
      series: [
        { points: etf, cls: 0, label: T("ETF（有套利）", "ETF (with arbitrage)"), dots: true, dashed: mode !== "etf" },
        { points: closed, cls: 2, label: T("封闭式信托（无赎回）", "closed trust (no redemptions)"), dots: true, dashed: mode !== "closed" },
      ],
      xmin: 0, xmax: ROUNDS, ymin: -span, ymax: span, xstep: 2,
      hlines: [{ y: k * 100, label: T("+成本", "+cost") }, { y: -k * 100, label: T("−成本", "−cost") }],
      xlabel: T("轮次", "round"), ylabel: T("溢价 %", "premium %"), yfmt: (v) => fmt(v, 2) + "%",
    });
  };
  bindSliders(root, { "ine-p": (v) => "$" + (+v).toLocaleString("en-US"), "ine-s": (v) => (v > 0 ? "+" : "") + (+v).toFixed(1) + "%", "ine-k": (v) => v + " bps" }, (v) => { vals = v; draw(); });
  onSeg(root, "ine-m", (v) => { mode = v; draw(); });
}
