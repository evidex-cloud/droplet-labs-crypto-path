// restaking-loop — looping an LST: deposit LST, borrow ETH, stake it, repeat. Net APR = λ·y − (λ − 1)·r_b, and the LST/ETH price
// that liquidates the loop p* = (λ − 1)/(λ·LT) (healthFactor from _defi.js). The borrow-rate default is Aave's WETH model at 85%
// utilization (kinkedRate); the liquidation threshold default reuses Aave v3 WETH's 83% as an illustration.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const WETH = { base: 0, slope1: 0.022, slope2: 0.06, optimal: 0.92 };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("循环杠杆计算器：多赚的一点点，换来多近的清算线？", "Looping calculator: how close to liquidation does the extra yield put you?")}</div>
    <div class="demo-grid">
      ${slider("rl-lev", T("杠杆 λ（1 = 不循环）", "Leverage λ (1 = no loop)"), 1, 5, 0.1, 5)}
      ${slider("rl-y", T("LST 质押年化", "LST staking APR"), 0, 0.05, 0.001, 0.022)}
      ${slider("rl-u", T("ETH 借贷市场利用率", "ETH lending utilization"), 0.5, 0.99, 0.01, 0.85)}
      ${slider("rl-lt", T("清算阈值 LT", "Liquidation threshold LT"), 0.75, 0.95, 0.005, 0.83)}
    </div>
    <div class="rl-stats"></div>
    <div class="rl-math"></div>
    <div class="rl-chart"></div>
    <p class="demo-tip">${T("试试：λ = 5 时只比不循环多赚约 0.7 个百分点，却在 LST 相对 ETH 跌约 3.6% 时被清算。再把利用率拖过 92% 的拐点：借款利率跳上去，循环收益立刻变成负数。清算看的是预言机报的 LST/ETH 价格——2026 年 3 月 Aave 就有健康仓位因预言机错配被清算。", "Try it: at λ = 5 the loop earns only about 0.7 points more than not looping, yet a 3.6% fall of the LST against ETH liquidates it. Then drag utilization past the 92% kink: the borrow rate jumps and the loop's yield turns negative. Liquidation follows the LST/ETH price the oracle reports — in March 2026 healthy Aave positions were liquidated by an oracle mismatch.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const L = vals["rl-lev"], y = vals["rl-y"], U = vals["rl-u"], LT = vals["rl-lt"];
    const rb = D.kinkedRate(U, WETH), net = L * y - (L - 1) * rb;
    const hf = D.healthFactor([{ valueUSD: L, liqThreshold: LT }], L - 1); // collateral λ units of LST at p = 1, debt λ − 1 ETH
    const pstar = L > 1 ? (L - 1) / (L * LT) : 0;
    $(".rl-stats").innerHTML = stats([
      [T("ETH 借款利率", "ETH borrow rate"), (rb * 100).toFixed(2) + "%", rb > y ? "neg" : ""],
      [T("净年化", "Net APR"), (net * 100).toFixed(2) + "%", net >= y ? "pos" : "neg"],
      [T("比不循环多", "Extra vs no loop"), ((net - y) * 100).toFixed(2) + " pts", net - y >= 0 ? "pos" : "neg"],
      [T("健康因子（锚定时）", "Health factor at peg"), isFinite(hf) ? hf.toFixed(3) : "∞", "acc"],
      [T("触发清算的脱锚", "Depeg that liquidates"), L > 1 ? ((1 - pstar) * 100).toFixed(1) + "%" : "—", "neg"],
    ]);
    $(".rl-math").innerHTML = mathLine(String.raw`\begin{aligned}
      y_{\text{net}} &= \lambda y - (\lambda - 1) r_b = ${L.toFixed(1)} \times ${(y * 100).toFixed(1)}\% - ${(L - 1).toFixed(1)} \times ${(rb * 100).toFixed(2)}\% = ${(net * 100).toFixed(2)}\% \\
      p^{*} &= \frac{\lambda - 1}{\lambda \cdot \mathrm{LT}} = \frac{${(L - 1).toFixed(1)}}{${L.toFixed(1)} \times ${LT.toFixed(3)}} = ${pstar.toFixed(3)}
    \end{aligned}`);
    const ls = [];
    for (let l = 1; l <= 5.0001; l += 0.05) ls.push(l);
    $(".rl-chart").innerHTML = lineChart({
      series: [
        { points: ls.map((l) => [l, (l * y - (l - 1) * rb) * 100]), cls: 0, label: T("净年化 %", "net APR %") },
        { points: ls.map((l) => [l, l > 1 ? (1 - (l - 1) / (l * LT)) * 100 : 100]), cls: 2, dashed: true, label: T("离清算的脱锚空间 %", "depeg room before liquidation %") },
      ],
      xmin: 1, xmax: 5, ymin: -10, ymax: 30, xfmt: (x) => fmt(x, 2) + "×", yfmt: (x) => fmt(x, 3) + "%", xlabel: T("杠杆 λ", "leverage λ"),
      markers: [{ x: L, label: "λ" }], hlines: [{ y: y * 100, label: T("不循环", "no loop") }],
    });
  };
  bindSliders(root, { "rl-lev": (x) => (+x).toFixed(1) + "×", "rl-y": (x) => (x * 100).toFixed(1) + "%", "rl-u": (x) => (x * 100).toFixed(0) + "%", "rl-lt": (x) => (x * 100).toFixed(1) + "%" }, (x) => { vals = x; draw(); });
}
