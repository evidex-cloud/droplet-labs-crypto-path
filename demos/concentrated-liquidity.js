// concentrated-liquidity — a Uniswap v3 position designer for HBR/USDC: pick a range around $0.02 for a $200,000 deposit,
// see L, the tokens it takes, capital efficiency, what Sam's 10,000 USDC buy gets from it, and its value versus a
// full-range position and simple holding as the price moves. Math from _defi.js (v3Position, v3SwapInRange); simulated.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const P0 = 0.02, DEPOSIT = 200_000, FULL_L = Math.sqrt(5e11);
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const tn = (v, d = 2) => num(v, d).replace(/,/g, "{,}");
const px = (v) => "$" + (v >= 0.1 ? v.toFixed(3) : v.toFixed(4));
const snap = (l) => +(10 ** l).toPrecision(3); // slider log10 → a round price (3 significant digits)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("v3 仓位设计器：20 万美元放在哪段价格上？", "v3 position designer: where should $200,000 of liquidity live?")}</div>
    <div class="demo-grid-3">
      ${slider("clp-a", T("区间下限 P_a", "Lower bound P_a"), -2.7, -1.71, 0.001, -2)}
      ${slider("clp-b", T("区间上限 P_b", "Upper bound P_b"), -1.69, -1, 0.001, -1.398)}
      ${slider("clp-p", T("之后的 HBR 价格", "HBR price later"), -2.4, -1, 0.001, -1.699)}
    </div>
    <div class="clp-stats"></div>
    <div class="clp-math"></div>
    <div class="clp-chart"></div>
    <p class="demo-tip">${T("试试：先把区间收窄到 0.018–0.022 美元，看效率和萨姆能买到的 HBR 怎样上升；再把“之后的价格”拖出区间，看仓位变成单一代币、相对持有的损失急剧扩大。区间设得越窄，萨姆那笔 10,000 USDC 的大单越可能冲出区间。", "Try it: narrow the range to about $0.018–$0.022 and watch efficiency and Sam's HBR rise; then drag the later price out of the range and watch the position turn into a single token while its loss against holding grows fast. The narrower the range, the more likely Sam's 10,000 USDC buy runs out of it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "clp-a": (v) => px(snap(v)), "clp-b": (v) => px(snap(v)), "clp-p": (v) => px(snap(v)) }, (v) => {
    const Pa = snap(v["clp-a"]), Pb = snap(v["clp-b"]), P = snap(v["clp-p"]);
    const pos = D.v3Position({ Pa, Pb, P0, deposit: DEPOSIT });
    const at = pos.amountsAt(P), value = pos.valueAt(P), hold = pos.holdAt(P), v2 = pos.v2ValueAt(P);
    const inRange = P > Pa && P < Pb;
    // Sam's 10,000 USDC buy at $0.02 against this position alone; stop at the upper bound if the range is too narrow
    const s0 = Math.sqrt(P0), sb = Math.sqrt(Pb), eff = 10_000 * 0.997, fit = pos.L * (sb - s0);
    let samOut, samNote;
    if (eff <= fit) { const sw = D.v3SwapInRange(pos.L, P0, { dy: 10_000, feeBps: 30 }); samOut = sw.out; samNote = `${T("冲击", "impact")} ${(sw.priceImpact * 100).toFixed(2)}%`; }
    else { samOut = pos.L * (1 / s0 - 1 / sb); samNote = T(`只有 ${num(fit / 0.997, 0)} USDC 能在区间内成交`, `only ${num(fit / 0.997, 0)} USDC fits inside the range`); }
    const vsHold = (value / hold - 1) * 100, vsFull = (v2 / hold - 1) * 100;
    $(".clp-stats").innerHTML = stats([
      [T(`流动性 L（全区间为 ${num(FULL_L, 0)}）`, `Liquidity L (full range: ${num(FULL_L, 0)})`), num(pos.L, 0)],
      [T("资本效率", "Capital efficiency"), `${pos.efficiency.toFixed(2)}×`, "acc"],
      [T("在 0.02 美元存入 HBR", "Deposit at $0.02: HBR"), num(pos.x0, 0)],
      [T("在 0.02 美元存入 USDC", "Deposit at $0.02: USDC"), num(pos.y0, 0)],
      [`${T("萨姆 10,000 USDC 能买到的 HBR", "HBR for Sam's 10,000 USDC")} · ${samNote}`, num(samOut, 0), eff <= fit ? "pos" : "neg"],
      [T(`价格 ${px(P)} 时持有 HBR`, `HBR held at ${px(P)}`), num(at.x, 0)],
      [T(`价格 ${px(P)} 时持有 USDC`, `USDC held at ${px(P)}`), num(at.y, 0)],
      [T("状态", "Status"), inRange ? T("在区间内：赚手续费", "in range: earning fees") : T("出区间：只剩一种代币", "out of range: one token only"), inRange ? "pos" : "neg"],
      [T("价值：区间 / 全区间 / 持有", "Value: range / full / hold"), `$${fmt(value, 3)} / $${fmt(v2, 3)} / $${fmt(hold, 3)}`],
      [T(`相对持有（全区间 ${vsFull.toFixed(2)}%）`, `Versus holding (full range ${vsFull.toFixed(2)}%)`), `${vsHold.toFixed(2)}%`, vsHold < -0.005 ? "neg" : ""],
    ]);
    $(".clp-math").innerHTML = mathLine(String.raw`E = \frac{2\sqrt{P}}{2\sqrt{P} - \sqrt{P_a} - P/\sqrt{P_b}} = ${pos.efficiency.toFixed(3)}`) + mathLine(String.raw`x = L\Big(\tfrac{1}{\sqrt{P}} - \tfrac{1}{\sqrt{P_b}}\Big) = ${tn(at.x, 0)}, \quad y = L\big(\sqrt{P} - \sqrt{P_a}\big) = ${tn(at.y, 0)}`);
    const lx = [];
    for (let i = 0; i <= 120; i++) lx.push(-2.7 + (i / 120) * 1.7);
    const pts = (f) => lx.map((l) => [l, f(10 ** l)]);
    $(".clp-chart").innerHTML = lineChart({
      series: [
        { points: pts((p) => pos.holdAt(p)), cls: 5, label: T("持有不动", "hold") },
        { points: pts((p) => pos.v2ValueAt(p)), cls: 1, label: T("全区间（v2）", "full range (v2)") },
        { points: pts((p) => pos.valueAt(p)), cls: 0, label: T("你的区间", "your range") },
      ],
      xmin: -2.7, xmax: -1, ymin: 0,
      xfmt: (l) => "$" + fmt(10 ** l, 2), yfmt: (y) => "$" + fmt(y, 3),
      xlabel: T("HBR 价格（对数刻度）", "HBR price (log scale)"), ylabel: T("仓位价值", "position value"),
      bands: [{ x0: Math.log10(Pa), x1: Math.log10(Pb), cls: 0, label: T("区间", "range") }],
      points: [{ x: Math.log10(P), y: value, cls: 0, label: `$${num(value / 1000, 1)}k` }],
    });
  });
}
