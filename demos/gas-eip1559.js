// gas-eip1559 — EIP-1559 simulator: pick a demand pattern, watch the base fee follow block fullness with the exact integer
// rule (_evm.nextBaseFee via baseFeeSeries), and count what is burned, what goes to proposers, and when a given maxFee
// is priced out. Numbers are real protocol arithmetic; the demand patterns are illustrative.
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { lineChart, barChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt, texNum } from "./_viz.js";

const LIMIT = 60000000;       // L1 gas limit, Sept 2026
const TARGET = LIMIT / 2;     // elasticity multiplier 2
const NB = 48;                // blocks simulated (48 × 12 s ≈ 9.6 min)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let startKey = "now", pattern = "spike", vals = {};
  const STARTS = { now: 64000000n, one: 1000000000n, peak: 20000000000n }; // wei
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("EIP-1559 模拟器：区块满不满，决定下一块的基础费", "EIP-1559 simulator: how full each block is sets the next base fee")}</div>
    <div class="demo-row"><span class="demo-label">${T("起始基础费", "Starting base fee")}</span>
      ${seg("g1-start", [["now", T("0.064 gwei（2026 年 9 月中位数）", "0.064 gwei (Sept 2026 median)")], ["one", "1 gwei"], ["peak", T("20 gwei（2021/2024 高峰级别）", "20 gwei (2021/2024 peak regime)")]], startKey)}</div>
    <div class="demo-row"><span class="demo-label">${T("需求模式", "Demand pattern")}</span>
      ${seg("g1-pat", [["spike", T("突发热潮", "demand spike")], ["quiet", T("冷清（30%）", "quiet (30%)")], ["saw", T("满/空交替", "full/empty alternating")], ["random", T("随机", "random")]], pattern)}</div>
    <div class="demo-grid">
      ${slider("g1-len", T("热潮持续（满块数）", "Spike length (full blocks)"), 1, 40, 1, 12)}
      ${slider("g1-cap", T("你的 maxFee = 起始基础费 ×", "Your maxFee = starting base fee ×"), 1, 4, 0.25, 2)}
      ${slider("g1-tip", T("每个人的小费（gwei）", "Everyone's tip (gwei)"), 0, 0.2, 0.005, 0.035)}
    </div>
    <div class="g1-stats"></div>
    <div class="g1-math"></div>
    <div class="g1-chart"></div>
    <div class="g1-bars"></div>
    <p class="demo-meta">${T("基础费用 EIP-1559 的精确整数规则逐块计算（Gas 上限 6,000 万，目标 3,000 万）；需求模式是示意。", "The base fee is computed block by block with EIP-1559's exact integer rule (gas limit 60M, target 30M); the demand patterns are illustrative.")}</p>
    <p class="demo-tip">${T("试试：选“突发热潮”，把热潮拉长——每个满块让基础费 ×1.125，12 个满块约 ×4.1。再看“你的 maxFee”：钱包常用的“2 × 基础费 + 小费”，翻倍的部分在第 6 个满块被超过（1.125⁶ ≈ 2.03），之后只剩小费那点余量——小费相对基础费越大，撑得越久（默认 0.035 gwei 的小费能多撑两块）；把小费拖到最小，看它提前被挤出。选“满/空交替”，基础费几乎原地不动。", "Try it: in “demand spike”, lengthen the spike — every full block multiplies the base fee by 1.125, so 12 full blocks give about ×4.1. Then watch “your maxFee”: the doubled part of the common wallet rule “2 × base fee + tip” is overtaken at the sixth full block (1.125⁶ ≈ 2.03), leaving only the tip's headroom — the bigger the tip relative to the base fee, the longer it lasts (the default 0.035 gwei tip buys two more blocks); drag the tip to its minimum and watch it get priced out sooner. Pick “full/empty alternating” and the base fee barely moves.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const fractions = () => {
    const len = vals["g1-len"] || 12;
    if (pattern === "quiet") return Array(NB).fill(0.3);
    if (pattern === "saw") return Array.from({ length: NB }, (_, i) => (i % 2 ? 0 : 1));
    if (pattern === "random") { const r = E.rng(7 + len); return Array.from({ length: NB }, () => Math.round(Math.min(1, Math.max(0, 0.5 + 0.3 * E.normal(r))) * 100) / 100); }
    return Array.from({ length: NB }, (_, i) => (i >= 4 && i < 4 + len ? 1 : i >= 4 + len ? 0.45 : 0.5));
  };
  const draw = () => {
    const f = fractions(), b0 = STARTS[startKey];
    const series = V.baseFeeSeries(b0, f, LIMIT);          // BigInt wei, length NB + 1
    const tipWei = E.parseGwei(String(vals["g1-tip"] ?? 0.035));
    let burn = 0n, tips = 0n;
    f.forEach((x, i) => { const g = BigInt(Math.round(x * LIMIT)); burn += g * series[i]; tips += g * tipWei; });
    const gw = (w) => Number(w) / 1e9;
    const peak = series.reduce((a, b) => (b > a ? b : a), 0n);
    const cap = BigInt(Math.round(vals["g1-cap"] * 1000)) * b0 / 1000n + tipWei;
    const firstOut = series.findIndex((b) => b > cap);
    const last = NB - 1, bl = series[last], gl = Math.round(f[last] * LIMIT);
    $(".g1-stats").innerHTML = stats([
      [T("起始 → 结束", "Start → end"), `${fmt(gw(b0))} → ${fmt(gw(series[NB]))} gwei`, "acc"],
      [T("峰值", "Peak"), `${fmt(gw(peak))} gwei · ×${fmt(Number(peak * 1000n / b0) / 1000)}`],
      [T("燃烧合计", "Burned in total"), `${fmt(Number(burn) / 1e18, 4)} ETH`, "neg"],
      [T("给提议者的小费", "Tips to proposers"), `${fmt(Number(tips) / 1e18, 4)} ETH`, "pos"],
      [T("你的交易", "Your transaction"), firstOut < 0 ? T("始终可上链", "includable throughout") : T(`第 ${firstOut} 块起被挤出`, `priced out from block ${firstOut}`), firstOut < 0 ? "pos" : "neg"],
    ]);
    $(".g1-math").innerHTML = mathLine(String.raw`b_{${last + 1}} = ${texNum(gw(bl), 4)} \times \Big(1 + \tfrac{1}{8} \cdot \tfrac{${fmt(gl / 1e6, 3)}\text{M} - 30\text{M}}{30\text{M}}\Big) = ${texNum(gw(series[NB]), 4)}\ \text{gwei}`);
    $(".g1-chart").innerHTML = lineChart({
      series: [{ points: series.map((b, i) => [i, gw(b)]), cls: 0, label: T("基础费（gwei）", "base fee (gwei)"), dots: true, r: 2 }],
      xmin: 0, xmax: NB, ymin: 0, hlines: [{ y: gw(cap), label: T("你的 maxFee", "your maxFee") }],
      markers: firstOut > 0 ? [{ x: firstOut, label: T("挤出", "priced out") }] : [],
      xlabel: T("区块（每块 12 秒）", "block (12 s each)"), ylabel: "gwei", yfmt: (v) => fmt(v),
    });
    $(".g1-bars").innerHTML = barChart({ bars: f.map((x, i) => ({ label: String(i), value: x * 100, cls: x > 0.5 ? 2 : x < 0.5 ? 3 : 5 })), ymin: 0, ymax: 100, yfmt: (v) => v + "%", xlabel: T("每块 Gas 用量占上限的百分比（50% = 目标）", "gas used per block, % of the limit (50% = target)"), H: 150 });
  };
  bindSliders(root, { "g1-len": (v) => String(v), "g1-cap": (v) => "×" + (+v).toFixed(2), "g1-tip": (v) => (+v).toFixed(3) + " gwei" }, (v) => { vals = v; draw(); });
  onSeg(root, "g1-start", (v) => { startKey = v; draw(); });
  onSeg(root, "g1-pat", (v) => { pattern = v; draw(); });
}
