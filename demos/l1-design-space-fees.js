// l1-design-space-fees — a hot mint on launch day under a global fee market (one EIP-1559-style base fee for the whole
// block) vs a local fee market (a per-account cap; only the hot account's priority price climbs). Simulated, no network.
// Units: block capacity 100 "compute units", target 50; everyone else (incl. Sam's pass payment) wants 50 per block.
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const CAP = 100, TARGET = 50, BG = 50, BLOCKS = 30, START = 4;

function run(hot, cap, len) {
  let b = 1, q = 1;
  const glob = [], samLocal = [], hotLocal = [];
  let peakG = 1, peakQ = 1, shareG = 0, shareL = 0;
  for (let n = 0; n < BLOCKS; n++) {
    const H = n >= START && n < START + len ? hot : 0;
    glob.push([n, b]); samLocal.push([n, 1]); hotLocal.push([n, q]);
    peakG = Math.max(peakG, b); peakQ = Math.max(peakQ, q);
    // global: one base fee, the block fills with everyone's demand
    const used = Math.min(CAP, BG + H);
    if (H > 0) shareG = Math.max(shareG, Math.min(H, (CAP * H) / (BG + H)) / CAP);
    b = b * (1 + (used - TARGET) / TARGET / 8);
    // local: the hot account may use at most `cap` units per block; its own price follows the same 1/8 rule vs its cap
    const hotIn = Math.min(H, cap);
    if (H > 0) shareL = Math.max(shareL, hotIn / CAP);
    q = Math.max(1, H > 0 ? q * (1 + Math.min(H - cap, cap) / cap / 8) : q * (1 - 1 / 8));
  }
  return { glob, samLocal, hotLocal, peakG, peakQ, shareG, shareL };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("全局费用市场 vs 本地费用市场：一场铸造热潮", "Global vs local fee market: one minting frenzy")}</div>
    <div class="demo-grid">
      ${slider("l1f-h", T("热点铸造的需求（单位/区块）", "Hot mint demand (units per block)"), 0, 300, 10, 150)}
      ${slider("l1f-len", T("热潮持续（区块数）", "Frenzy lasts (blocks)"), 2, 20, 1, 10)}
      ${slider("l1f-cap", T("单个账户每块上限（本地市场）", "Per-account cap per block (local market)"), 4, 40, 1, 12)}
    </div>
    <div class="l1f-stats"></div>
    <div class="l1f-math"></div>
    <div class="l1f-chart"></div>
    <p class="demo-meta">${T("模拟，无网络。区块容量 100 个单位，目标 50；其他用户（包括萨姆买通行证的那笔付款）每块需要 50 个单位。全局市场用 EIP-1559 的规则：满块后基础费涨 1/8。本地市场里，热点账户每块最多用上限那么多，超出的需求只抬高这个账户自己的优先费（这里用同样的 1/8 规则简化建模）。热潮过后，其他人的需求正好等于目标，所以全局基础费停在新的高度，直到需求回落才会下降。", "Simulated, no network. Block capacity 100 units, target 50; everyone else (Sam's pass payment included) wants 50 units per block. The global market follows EIP-1559: a full block raises the base fee by an eighth. In the local market the hot account may use at most the cap per block, and excess demand only raises that account's own priority price (modeled with the same one-eighth rule, simplified). After the frenzy the others' demand sits exactly at the target, so the global base fee stays at its new level until demand falls.")}</p>
    <p class="demo-tip">${T("试试：把热潮拉长到 15 个区块。全局市场里，萨姆那笔毫不相干的付款价格被抬高好几倍；本地市场里萨姆的价格纹丝不动，涨的只有铸造账户自己。", "Try it: stretch the frenzy to 15 blocks. In the global market Sam's unrelated payment ends up costing several times more; in the local market Sam's price never moves and only the mint's own account gets expensive.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const hot = vals["l1f-h"], len = vals["l1f-len"], cap = vals["l1f-cap"];
    const r = run(hot, cap, len);
    const used = Math.min(CAP, BG + hot), f = 1 + (used - TARGET) / TARGET / 8, k = hot > 0 ? len : 0;
    $(".l1f-stats").innerHTML = stats([
      [T("全局：萨姆价格峰值", "Global: Sam's peak price"), `${r.peakG.toFixed(2)}×`, r.peakG > 1.5 ? "neg" : ""],
      [T("本地：萨姆价格峰值", "Local: Sam's peak price"), "1.00×", "pos"],
      [T("本地：铸造账户价格峰值", "Local: mint account's peak"), `${r.peakQ.toFixed(2)}×`],
      [T("铸造占一个区块（全局 / 本地）", "Mint's share of a block (global / local)"), `${Math.round(r.shareG * 100)}% / ${Math.round(r.shareL * 100)}%`],
    ]);
    $(".l1f-math").innerHTML = mathLine(String.raw`b_{n+k} = b_n \times f^{k},\ f = 1 + \tfrac{${used} - ${TARGET}}{8 \times ${TARGET}} = ${f.toFixed(3)} \;\Rightarrow\; ${f.toFixed(3)}^{${k}} = ${Math.pow(f, k).toFixed(2)}`)
      + mathLine(String.raw`\text{${T("本地上限", "local cap")}} = \tfrac{${cap}}{${CAP}} = ${cap}\%`);
    $(".l1f-chart").innerHTML = lineChart({
      series: [
        { points: r.glob, cls: 2, label: T("全局市场：所有人（含萨姆）", "Global market: everyone, Sam included") },
        { points: r.samLocal, cls: 3, label: T("本地市场：萨姆", "Local market: Sam") },
        { points: r.hotLocal, cls: 1, dashed: true, label: T("本地市场：铸造账户", "Local market: the mint's account") },
      ],
      xmin: 0, xmax: BLOCKS - 1, ymin: 0, ymax: Math.max(2, r.peakG, r.peakQ) * 1.08,
      bands: hot > 0 ? [{ x0: START, x1: START + len - 1, cls: 2, label: T("铸造热潮", "mint frenzy") }] : [],
      xlabel: T("区块", "block"), ylabel: T("价格（相对开局）", "price (× start)"), yfmt: (v) => fmt(v, 2) + "×",
      H: 250,
    });
  };
  bindSliders(root, { "l1f-h": (v) => String(v), "l1f-len": (v) => String(v), "l1f-cap": (v) => String(v) }, (v) => { vals = v; draw(); });
}
