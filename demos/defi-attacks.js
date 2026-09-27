// defi-attacks — flash-loan lab: Mallory borrows USDC for one transaction, pumps HBR on the launch pool, borrows against HBR
// at the oracle's price, dumps, repays. Choose the oracle (pool spot, TWAP, median of venues) and the market's risk limits.
// Pool math from _defi.js (exact constant product, 0.30% fee); the lending market and the other venues are simulated.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

const POOL = D.HARBOR.pool;           // 5,000,000 HBR / 100,000 USDC
const P0 = POOL.y / POOL.x;           // $0.02, the true price
const PHI = 0.0005;                   // flash-loan fee 0.05% (illustrative)
const texN = (v, d = 0) => D.fmtNum(v, d).replace(/,/g, "{,}");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let oracle = "spot", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("闪电贷实验室：一笔交易里的价格操纵", "Flash-loan lab: a price manipulation in one transaction")}</div>
    <div class="demo-grid">
      ${slider("fa-F", T("闪电贷（USDC）", "Flash loan (USDC)"), 0, 300000, 5000, 100000)}
      ${slider("fa-C", T("马洛里自有的 HBR", "Mallory's own HBR"), 0, 2000000, 50000, 500000)}
      ${slider("fa-ltv", T("市场的贷款价值比 LTV（%）", "Market's loan-to-value (%)"), 10, 80, 5, 50)}
      ${slider("fa-cap", T("HBR 抵押品供应上限", "HBR collateral supply cap"), 50000, 2000000, 50000, 2000000)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("市场的预言机", "Market's oracle")}</span>
      ${seg("fa-or", [["spot", T("池子现货价（同一区块）", "pool spot price (same block)")], ["twap", T("30 分钟 TWAP", "30-minute TWAP")], ["median", T("三个场所的中位数", "median of three venues")]], oracle)}</div>
    <div class="fa-stats"></div>
    <div class="fa-math"></div>
    <div class="fa-chart"></div>
    <div class="demo-log fa-log"></div>
    <p class="demo-tip">${T("试试：把 LTV 调到 25%，或把供应上限降到 100,000 HBR，或换成 TWAP——每一种都让不等式翻转。再把闪电贷调小到 40,000 左右：价格只翻一倍，攻击就开始亏钱。池子数学是真算的；借贷市场和另外两个场所是模拟的。", "Try it: set LTV to 25%, or lower the supply cap to 100,000 HBR, or switch to the TWAP — each one flips the inequality. Then shrink the flash loan to about 40,000: the price only doubles and the attack starts losing money. Pool math is real; the lending market and the other two venues are simulated.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const run = () => {
    const F = vals["fa-F"], C = vals["fa-C"], ltv = vals["fa-ltv"] / 100, cap = vals["fa-cap"];
    const log = $(".fa-log"); log.innerHTML = "";
    const s1 = F > 0 ? D.cpSwap(POOL, F, "yToX") : null;
    const pumped = s1 ? s1.spotAfter : P0;
    const read = oracle === "spot" ? pumped : oracle === "twap" ? P0 : D.median([pumped, 0.0201, 0.0199]);
    const Cdep = Math.min(C, cap);
    const borrow = ltv * Cdep * read;
    const s2 = s1 ? D.cpSwap(s1.newPool, s1.out, "xToY") : null;
    const back = s2 ? s2.out : 0, after = s2 ? s2.spotAfter : P0, rt = F - back, fee = F * PHI;
    const need = F + fee, have = borrow + back;
    const reverted = have < need - 1e-9;
    const gain = reverted ? 0 : Math.max(0, borrow - Cdep * P0) - rt - fee;
    const badDebt = reverted ? 0 : Math.max(0, borrow - Cdep * after);

    logLine(log, `① ${T("闪电借入", "flash-borrow")} ${D.fmtNum(F)} USDC (${T("手续费", "fee")} ${D.fmtUsd(fee)})`);
    if (s1) logLine(log, `② ${T("买入", "buy")} ${D.fmtNum(s1.out, 2)} HBR → ${T("池子价格", "pool price")} $${P0.toFixed(4)} → $${pumped.toFixed(5)} (×${(pumped / P0).toFixed(3)})`, "warn");
    logLine(log, `③ ${T("抵押", "deposit")} ${D.fmtNum(Cdep)} HBR${Cdep < C ? ` (${T("被供应上限截断", "clipped by the supply cap")})` : ""} · ${T("预言机读到", "oracle reads")} $${read.toFixed(5)}`);
    logLine(log, `④ ${T("借出", "borrow")} ${D.fmtUsd(borrow)} (${(ltv * 100).toFixed(0)}% × ${D.fmtNum(Cdep)} × $${read.toFixed(5)})`);
    if (s2) logLine(log, `⑤ ${T("卖回", "sell back")} ${D.fmtNum(s1.out, 2)} HBR → ${D.fmtNum(back, 2)} USDC · ${T("价格回到", "price back to")} $${after.toFixed(5)}`);
    if (reverted) logLine(log, `⑥ ${T("需要还", "must repay")} ${D.fmtNum(need, 2)} ${T("但只有", "but holds only")} ${D.fmtNum(have, 2)} → ${T("整笔交易回滚：什么都没发生，马洛里只损失 Gas", "the whole transaction reverts: nothing happened, Mallory only loses gas")}`, "bad");
    else logLine(log, `⑥ ${T("还款", "repay")} ${D.fmtNum(need, 2)} USDC ✓ · ${gain > 0 ? T("攻击获利", "attack profits") : T("攻击亏损——理性的马洛里不会做", "attack loses money — a rational Mallory would not do it")}`, gain > 0 ? "bad" : "ok");

    $(".fa-stats").innerHTML = stats([
      [T("价格放大倍数 m", "Price multiple m"), `×${(pumped / P0).toFixed(3)}`, "acc"],
      [T("预言机读数", "Oracle reads"), `$${read.toFixed(5)}`],
      [T("借出", "Borrowed"), D.fmtUsd(borrow)],
      [T("往返损失 RT", "Round-trip loss RT"), D.fmtUsd(rt)],
      [T("马洛里的收益", "Mallory's gain"), reverted ? T("回滚", "reverted") : D.fmtUsd(gain), gain > 0 ? "neg" : "pos"],
      [T("市场的坏账", "Market's bad debt"), D.fmtUsd(badDebt), badDebt > 0 ? "neg" : "pos"],
    ]);
    $(".fa-math").innerHTML = mathLine(String.raw`\Pi = \underbrace{${ltv.toFixed(2)} \times ${texN(Cdep)} \times ${read.toFixed(5)}}_{${texN(borrow, 2)}} - \min\!\big(${texN(Cdep * P0, 2)},\ ${texN(borrow, 2)}\big) - ${texN(rt, 2)} - ${texN(fee, 2)} = ${reverted ? "\\text{revert}" : texN(gain, 2)}`)
      + (oracle === "twap" ? `<p class="demo-meta">${T("TWAP 记录的是每个区块开头的价格，同一笔交易里的拉盘根本进不了平均值。要把 30 分钟 TWAP（900 个区块）推到 2 倍，得用真实资本把价格维持在 4 倍长达 300 个区块——闪电贷做不到跨区块。", "A TWAP records the price at the start of each block, so a same-transaction pump never enters the average. Doubling a 30-minute TWAP (900 blocks) means holding 4× for 300 blocks with real capital — a flash loan cannot span blocks.")}</p>` : "");
    $(".fa-chart").innerHTML = lineChart({
      series: [{ points: [[0, P0], [1, P0], [2, pumped], [3, pumped], [4, after], [5, after]], cls: 2, label: T("池子价格", "pool price"), dots: true }],
      points: [{ x: 3, y: read, cls: 0, label: T("预言机读数", "oracle read") }],
      hlines: [{ y: P0, label: T("真实价格 $0.02", "true price $0.02") }],
      xmin: 0, xmax: 5, ymin: 0, ymax: Math.max(pumped, read) * 1.15, xstep: 1,
      xfmt: (v) => ["", "①", "②", "③④", "⑤", "⑥"][Math.round(v)] || "", yfmt: (v) => "$" + fmt(v, 3),
      xlabel: T("交易内的步骤", "step inside the transaction"), ylabel: T("每 HBR（USDC）", "USDC per HBR"),
    });
  };
  bindSliders(root, { "fa-F": (v) => D.fmtNum(+v), "fa-C": (v) => D.fmtNum(+v), "fa-ltv": (v) => v + "%", "fa-cap": (v) => D.fmtNum(+v) }, (v) => { vals = v; run(); });
  onSeg(root, "fa-or", (v) => { oracle = v; run(); });
}
