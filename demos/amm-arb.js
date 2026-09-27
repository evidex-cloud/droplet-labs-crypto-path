// amm-arb — Sam's buy pushes the launch pool away from the outside market; the optimal arbitrage brings it back.
// The identity it demonstrates: Sam's overpayment (valued at the outside price) = arbitrageur's profit + LPs' gain.
// Set Sam's buy to 0 and move the outside price: the LPs' "gain" turns negative — the arbitrageur's profit is their loss.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const G = 0.997; // 1 − 0.30% fee
const LAUNCH = { x: 5_000_000, y: 100_000, feeBps: 30 };
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = (v) => (v < 0 ? "−$" : "$") + num(Math.abs(v));
const tusd = (v) => (v < 0 ? "-" : "") + String.raw`\$` + num(Math.abs(v)).replace(/,/g, "{,}");

// optimal one-shot arbitrage against an outside price pExt (no fee outside): trade until the pool's marginal price, after its fee, equals pExt
function arbitrage(pool, pExt) {
  const { x, y } = pool, spot = y / x;
  if (spot * G > pExt) { // pool too dear: sell HBR into it
    const d = (Math.sqrt((G * x * y) / pExt) - x) / G, s = D.cpSwap(pool, d, "xToY");
    return { side: "sell", hbr: d, usdc: s.out, profit: s.out - d * pExt, pool: s.newPool };
  }
  if (spot / G < pExt) { // pool too cheap: buy HBR from it
    const d = (Math.sqrt(G * x * y * pExt) - y) / G, s = D.cpSwap(pool, d, "yToX");
    return { side: "buy", hbr: s.out, usdc: d, profit: s.out * pExt - d, pool: s.newPool };
  }
  return { side: "none", hbr: 0, usdc: 0, profit: 0, pool };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("套利者如何把价格拉回来——萨姆多付的钱去了哪里", "How arbitrage pulls the price back — and where Sam's overpayment goes")}</div>
    <div class="demo-grid">
      ${slider("amma-b", T("萨姆的买单（USDC）", "Sam's buy (USDC)"), 0, 40000, 500, 10000)}
      ${slider("amma-p", T("外部市场的 HBR 价格", "Outside market price of HBR"), 0.015, 0.03, 0.0005, 0.02)}
    </div>
    <div class="amma-stats"></div>
    <div class="amma-math"></div>
    <div class="amma-chart"></div>
    <p class="demo-tip">${T("看什么：在外部价格 0.02 美元、买单 10,000 USDC 时，萨姆按外部价多付 933.89 美元 = 套利者 879.52 美元 + LP 54.37 美元。把买单拖到 0、只移动外部价格：LP 那一项变成负数——套利者赚的正是 LP 亏的（下一阶段的 LVR）。", "What to notice: at an outside price of $0.02 and a 10,000 USDC buy, Sam overpays $933.89 = $879.52 to the arbitrageur + $54.37 to the LPs. Now set Sam's buy to 0 and move only the outside price: the LP term turns negative — the arbitrageur's profit is exactly the LPs' loss (LVR, in the LP-economics lesson).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "amma-b": (v) => `${num(v, 0)} USDC`, "amma-p": (v) => `$${(+v).toFixed(4)}` }, (v) => {
    const buy = v["amma-b"], pExt = v["amma-p"];
    const s = buy > 0 ? D.cpSwap(LAUNCH, buy, "yToX") : { out: 0, newPool: LAUNCH, spotAfter: LAUNCH.y / LAUNCH.x };
    const a = arbitrage(s.newPool, pExt);
    const samOver = buy - s.out * pExt;                                             // what Sam paid minus what the HBR is worth outside
    const lpGain = a.pool.x * pExt + a.pool.y - (LAUNCH.x * pExt + LAUNCH.y);      // pool value change at the outside price
    const arbStat = a.side === "sell" ? [T(`套利者卖进池子（换回 ${num(a.usdc)} USDC）`, `Arbitrageur sells into the pool (for ${num(a.usdc)} USDC)`), `${num(a.hbr, 0)} HBR`]
      : a.side === "buy" ? [T(`套利者从池里买走（花 ${num(a.usdc)} USDC）`, `Arbitrageur buys from the pool (for ${num(a.usdc)} USDC)`), `${num(a.hbr, 0)} HBR`]
      : [T("套利者（价格在手续费带内，无利可图）", "Arbitrageur (price inside the fee band, nothing to earn)"), T("不交易", "no trade")];
    $(".amma-stats").innerHTML = stats([
      [T("萨姆收到（HBR）", "Sam receives (HBR)"), num(s.out, 0)],
      [T("萨姆之后的池价", "Pool price after Sam"), `$${s.spotAfter.toFixed(6)}`],
      arbStat,
      [T("套利后的池价", "Pool price after arbitrage"), `$${(a.pool.y / a.pool.x).toFixed(6)}`],
      [T("萨姆按外部价多付", "Sam's overpayment at the outside price"), usd(samOver), samOver > 0 ? "neg" : "pos"],
      [T("套利利润", "Arbitrage profit"), usd(a.profit), "acc"],
      [T("LP 的得失", "LPs' gain or loss"), usd(lpGain), lpGain >= 0 ? "pos" : "neg"],
    ]);
    $(".amma-math").innerHTML = mathLine(String.raw`\underbrace{${tusd(samOver)}}_{\text{${T("萨姆多付", "Sam overpays")}}} = \underbrace{${tusd(a.profit)}}_{\text{${T("套利者", "arbitrageur")}}} + \underbrace{${tusd(lpGain)}}_{\text{${T("LP 得失", "LPs")}}}`);
    const p0 = LAUNCH.y / LAUNCH.x, p1 = s.spotAfter, p2 = a.pool.y / a.pool.x;
    const lo = Math.min(p0, p1, p2, pExt * G) * 0.97, hi = Math.max(p0, p1, p2, pExt / G) * 1.03;
    const names = [T("发行", "launch"), T("萨姆之后", "after Sam"), T("套利之后", "after arbitrage")];
    $(".amma-chart").innerHTML = lineChart({
      series: [{ points: [[0, p0], [1, p1], [2, p2]], cls: 0, dots: true, label: T("池子现价（虚线：外部价格及其上下的手续费带）", "pool spot price (dotted: outside price and the fee band around it)") }],
      xmin: 0, xmax: 2, xstep: 1, ymin: lo, ymax: hi, H: 240,
      xfmt: (x) => names[Math.round(x)] ?? "", yfmt: (y) => "$" + fmt(y, 3),
      hlines: [{ y: pExt, label: T("外部价格", "outside price") }, { y: pExt / G }, { y: pExt * G }],
    });
  });
}
