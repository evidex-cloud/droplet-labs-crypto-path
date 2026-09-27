// amm-curve — three invariants for a 1,000,000 / 1,000,000 stablecoin pool: constant product, StableSwap (Curve's on-chain
// amplification A) and constant sum. Move A and the trade size and compare what each curve pays out (all with a 0.04% fee).
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine } from "./_viz.js";

const R = 1_000_000, FEE = 4; // balances and fee in bps
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("三条曲线：恒定乘积、StableSwap、恒定和", "Three curves: constant product, StableSwap, constant sum")}</div>
    <div class="demo-grid">
      ${slider("ammc-a", T("放大系数 A（链上值，对数刻度）", "Amplification A (on-chain value, log scale)"), 0, 3.3, 0.01, 2)}
      ${slider("ammc-d", T("卖出的币 0 数量（对数刻度）", "Amount of coin 0 sold (log scale)"), 3, 5.95, 0.01, 5)}
    </div>
    <div class="ammc-stats"></div>
    <div class="ammc-math"></div>
    <div class="ammc-chart"></div>
    <p class="demo-tip">${T("试试：把 A 拖到 1，StableSwap 几乎就是恒定乘积；拖到 2,000，它在平衡点附近几乎是一条直线，远离平衡时又弯回去——所以池子永远掏不空，而恒定和曲线在 1,000,000 处就撞到了坐标轴。", "Try it: drag A down to 1 and StableSwap is close to constant product; push it to 2,000 and it is almost a straight line near balance, then bends away far from it — so the pool can never be emptied, while the constant-sum line hits the axis at 1,000,000.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "ammc-a": (v) => num(10 ** v, 0), "ammc-d": (v) => num(10 ** v, 0) }, (v) => {
    const A = 10 ** v["ammc-a"], dx = 10 ** v["ammc-d"];
    const cp = D.cpSwap({ x: R, y: R, feeBps: FEE }, dx, "xToY").out;
    const ss = D.stableswapSwap([R, R], A, 0, 1, dx, FEE).out;
    const cs = Math.min(dx * (1 - FEE / 10_000), R);
    $(".ammc-stats").innerHTML = stats([
      [`${T("恒定乘积付出", "Constant product pays")} (${((1 - cp / dx) * 100).toFixed(2)}% ${T("损耗", "short")})`, num(cp)],
      [`${T("StableSwap 付出", "StableSwap pays")} (${((1 - ss / dx) * 100).toFixed(2)}% ${T("损耗", "short")})`, num(ss), "acc"],
      [T("恒定和付出", "Constant sum pays"), `${num(cs)}${cs >= R ? T("（池子被掏空）", " (pool emptied)") : ""}`, cs >= R ? "neg" : ""],
    ]);
    $(".ammc-math").innerHTML = mathLine(String.raw`A\,n^{n}\sum_i x_i + D = A\,D\,n^{n} + \frac{D^{\,n+1}}{n^{n}\prod_i x_i}`) + mathLine(String.raw`A_{\text{${T("链上", "on-chain")}}} = ${num(A, 0)},\ n = 2,\ D = 2{,}000{,}000`);
    const xs = [];
    for (let i = 0; i <= 60; i++) xs.push(0.12 + (i / 60) * 1.98);
    const ssPts = xs.map((x) => [x, D.stableswapGetY(0, 1, x * R, [R, R], A) / R]);
    $(".ammc-chart").innerHTML = lineChart({
      series: [
        { points: xs.map((x) => [x, 1 / x]), cls: 5, label: T("恒定乘积 x·y = k", "constant product x·y = k") },
        { points: ssPts, cls: 0, label: `StableSwap (A = ${num(A, 0)})` },
        { points: [[0, 2], [2, 0]], cls: 2, dashed: true, label: T("恒定和 x + y = k", "constant sum x + y = k") },
      ],
      xmin: 0, xmax: 2.1, ymin: 0, ymax: 2.1, H: 300,
      xlabel: T("池中币 0（百万）", "coin 0 in the pool (millions)"), ylabel: T("池中币 1（百万）", "coin 1 in the pool (millions)"),
      points: [
        { x: 1, y: 1, cls: 5, label: T("平衡点", "balanced") },
        { x: 1 + dx / R, y: 1 - ss / R, cls: 0 },
        { x: 1 + dx / R, y: 1 - cp / R, cls: 5 },
      ],
    });
  });
}
