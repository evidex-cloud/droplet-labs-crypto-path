// intents — a batch-auction solver in the CoW style: orders in one batch, coincidence of wants matched inside the settlement,
// the imbalance sent to the HBR/USDC launch pool, one uniform clearing price, limit prices enforced. Compare with sending the
// same orders to the pool one by one (where Mallory's sandwich works). Simulated solver; pool math from _defi.js.
import * as D from "./_defi.js";
import { barChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const POOL = D.HARBOR.pool; // 5,000,000 HBR / 100,000 USDC, 0.30%
const SW = D.sandwich({ ...POOL, victimIn: 10_000, slippage: 0.01 }); // Mallory's two legs from the MEV lesson
const texN = (v, d = 0) => D.fmtNum(v, d).replace(/,/g, "{,}");

// uniform price p (USDC per HBR) that balances the batch when the imbalance goes through the pool (see the lesson, part ②)
function clearingPrice(U, H) {
  const { x, y } = POOL, spot = y / x;
  const aOut = (usdc) => D.cpGetAmountOut(usdc, y, x), uOut = (hbr) => D.cpGetAmountOut(hbr, x, y);
  if (U <= 0 && H <= 0) return null;
  if (H <= 0) return U / aOut(U);
  if (U <= 0) return uOut(H) / H;
  const r0 = U / H;
  const bisect = (f, a, b) => { for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return (a + b) / 2; };
  if (r0 > spot) { // more USDC than the sellers' HBR is worth: buy the missing HBR from the pool
    const g = (p) => H + aOut(U - p * H) - U / p; // settlement's net HBR, must be 0
    let prev = spot;
    for (let i = 1; i <= 400; i++) { const p = spot + ((r0 - spot) * i) / 400; if (g(p) > 0) return bisect(g, prev, p); prev = p; }
    return r0;
  }
  if (r0 < spot) { // more HBR than the buyers' USDC: sell the extra HBR into the pool
    const k = (p) => U + uOut(H - U / p) - p * H; // settlement's net USDC, must be 0
    let prev = spot;
    for (let i = 1; i <= 400; i++) { const p = spot - ((spot - r0) * i) / 400; if (k(p) > 0) return bisect((q) => -k(q), p, prev); prev = p; }
    return r0;
  }
  return r0;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "batch", mal = "off", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("批量拍卖求解器：同一批订单，一个统一价格", "Batch-auction solver: one batch, one uniform price")}</div>
    <div class="demo-grid">
      ${slider("ib-t", T("金库卖出（HBR）", "Treasury sells (HBR)"), 0, 800000, 10000, 200000)}
      ${slider("ib-p", T("另一位玩家买入（USDC）", "Another player buys (USDC)"), 0, 5000, 250, 0)}
      ${slider("ib-a", T("空投玩家卖出（HBR）", "Airdrop player sells (HBR)"), 0, 10000, 500, 0)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("执行方式", "Execution")}</span>
      ${seg("ib-mode", [["batch", T("批量拍卖（先撮合，差额进池子）", "batch auction (match first, imbalance to the pool)")], ["seq", T("逐笔走池子（公开内存池顺序）", "one by one on the pool (public mempool order)")]], mode)}</div>
    <div class="demo-row"><span class="demo-label">${T("马洛里", "Mallory")}</span>
      ${seg("ib-mal", [["off", T("不参与", "stays out")], ["on", T("塞进夹子的两条腿", "adds the two sandwich legs")]], mal)}</div>
    <div class="ib-stats"></div>
    <div class="ib-math"></div>
    <div class="ib-table"></div>
    <div class="ib-chart"></div>
    <p class="demo-meta">${T("模拟求解器（规则：先撮合，差额进池子），无网络；池子数学来自引擎。", "Simulated solver (rule: match first, imbalance to the pool), no network; pool math from the engine.")}</p>
    <p class="demo-tip">${T("试试：在两种执行方式之间切换马洛里的夹子——逐笔时赚约 106 美元，批次里恰好为零；把金库卖出量拖到 0，统一价格就退化成萨姆单独走池子的价格；拖到 600,000 以上，差额反过来变成“把多出的 HBR 卖给池子”。", "Try it: toggle Mallory's sandwich under both execution modes — about $106 one by one, exactly zero in the batch; drag the treasury sale to 0 and the uniform price collapses to Sam's own pool price; drag it above 600,000 and the imbalance flips to selling the extra HBR into the pool.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const tSize = vals["ib-t"], pSize = vals["ib-p"], aSize = vals["ib-a"];
    const orders = [
      { id: "mb", who: T("马洛里（买）", "Mallory (buy)"), side: "buy", amt: SW.frontrunIn, min: 1, mallory: true },
      { id: "sam", who: T("萨姆", "Sam"), side: "buy", amt: 10_000, min: 448_772 },
      { id: "ms", who: T("马洛里（卖）", "Mallory (sell)"), side: "sell", amt: SW.frontrunBaseOut, min: 1, mallory: true },
      { id: "pl", who: T("另一位玩家", "Another player"), side: "buy", amt: pSize, min: pSize * 46 },
      { id: "air", who: T("空投玩家", "Airdrop player"), side: "sell", amt: aSize, min: aSize * 0.018 },
      { id: "tr", who: T("Harbor 金库", "Harbor treasury"), side: "sell", amt: tSize, min: tSize * 0.019 },
    ].filter((o) => o.amt > 0 && (mal === "on" || !o.mallory));
    const alone = (o) => (o.side === "buy" ? D.cpSwap(POOL, o.amt, "yToX").out : D.cpSwap(POOL, o.amt, "xToY").out);
    const unitGet = (o) => (o.side === "buy" ? "HBR" : "USDC"), unitGive = (o) => (o.side === "buy" ? "USDC" : "HBR");
    const rows = [];
    let statItems, mathTex = "", malValue = null;

    if (mode === "batch") {
      let active = orders.slice(), p = null, dropped = [];
      for (let it = 0; it < 8; it++) {
        const U = active.filter((o) => o.side === "buy").reduce((s, o) => s + o.amt, 0);
        const H = active.filter((o) => o.side === "sell").reduce((s, o) => s + o.amt, 0);
        p = clearingPrice(U, H);
        if (p == null) break;
        const bad = active.filter((o) => (o.side === "buy" ? o.amt / p : o.amt * p) < o.min - 1e-9);
        if (!bad.length) break;
        dropped = dropped.concat(bad); active = active.filter((o) => !bad.includes(o));
      }
      const U = active.filter((o) => o.side === "buy").reduce((s, o) => s + o.amt, 0);
      const H = active.filter((o) => o.side === "sell").reduce((s, o) => s + o.amt, 0);
      if (p == null || !active.length) { $(".ib-stats").innerHTML = stats([[T("结果", "Result"), T("批次为空", "empty batch"), "neg"]]); $(".ib-math").innerHTML = ""; $(".ib-table").innerHTML = ""; $(".ib-chart").innerHTML = ""; return; }
      const E0 = U - p * H;
      let poolIn, poolOut, fee, matchedUSDC;
      if (E0 >= 0) { poolIn = `${D.fmtNum(E0, 2)} USDC`; poolOut = `${D.fmtNum(D.cpGetAmountOut(E0, POOL.y, POOL.x), 2)} HBR`; fee = E0 * 0.003; matchedUSDC = p * H; mathTex = String.raw`p = \frac{R}{A(R)} = \frac{${texN(E0, 2)}}{${texN(D.cpGetAmountOut(E0, POOL.y, POOL.x), 2)}} = ${p.toFixed(7)}`; }
      else { const s = H - U / p; poolIn = `${D.fmtNum(s, 2)} HBR`; poolOut = `${D.fmtNum(D.cpGetAmountOut(s, POOL.x, POOL.y), 2)} USDC`; fee = s * 0.003 * p; matchedUSDC = U; mathTex = String.raw`p = \frac{\text{${T("池子付出的 USDC", "USDC out of pool")}}}{\text{${T("卖给池子的 HBR", "HBR into pool")}}} =\frac{${texN(D.cpGetAmountOut(s, POOL.x, POOL.y), 2)}}{${texN(s, 2)}} = ${p.toFixed(7)}`; }
      if (H === 0 || U === 0) matchedUSDC = 0;
      for (const o of orders) {
        const on = active.includes(o);
        const got = on ? (o.side === "buy" ? o.amt / p : o.amt * p) : 0;
        rows.push({ o, on, got, surplusUsd: on ? (o.side === "buy" ? (got - o.min) * p : got - o.min) : 0, al: alone(o) });
      }
      if (mal === "on" && active.some((o) => o.mallory)) {
        const b = active.find((o) => o.id === "mb"), s = active.find((o) => o.id === "ms");
        const dU = (s ? s.amt * p : 0) - (b ? b.amt : 0), dH = (b ? b.amt / p : 0) - (s ? s.amt : 0);
        malValue = dU + p * dH;
      }
      statItems = [
        [T("统一价格 p", "Uniform price p"), `$${p.toFixed(7)}`, "acc"],
        [T("直接撮合的 USDC", "USDC matched directly"), `${D.fmtNum(matchedUSDC, 2)} (${fmt(U > 0 ? (100 * matchedUSDC) / U : 0, 3)}%)`],
        [T("进池子的差额", "Imbalance into the pool"), `${poolIn} → ${poolOut}`],
        [T("付给 LP 的手续费", "LP fees paid"), D.fmtUsd(fee)],
      ];
      if (malValue != null) statItems.push([T("马洛里的收益（按 p 估值）", "Mallory's gain (valued at p)"), D.fmtUsd(Math.abs(malValue) < 1e-6 ? 0 : malValue), "neg"]);
      if (dropped.length) statItems.push([T("因限价被排除", "Dropped by limit"), dropped.map((o) => o.who).join(", "), "neg"]);
    } else {
      // one by one against the pool, in mempool order: Mallory buy, Sam, Mallory sell, then the rest
      let pool = { ...POOL }, lp = 0;
      for (const o of orders) {
        const sw = D.cpSwap(pool, o.amt, o.side === "buy" ? "yToX" : "xToY");
        const ok = sw.out >= o.min - 1e-9;
        if (ok) { pool = sw.newPool; lp += o.side === "buy" ? sw.feePaid : sw.feePaid * (sw.spotBefore); }
        rows.push({ o, on: ok, got: ok ? sw.out : 0, surplusUsd: ok ? (o.side === "buy" ? (sw.out - o.min) * sw.execPrice : sw.out - o.min) : 0, al: alone(o), price: sw.execPrice });
      }
      const mb = rows.find((r) => r.o.id === "mb"), ms = rows.find((r) => r.o.id === "ms");
      if (mb && ms) malValue = ms.got - mb.o.amt;
      statItems = [
        [T("统一价格", "Uniform price"), T("没有：每笔都推动池子", "none — every trade moves the pool"), "neg"],
        [T("最后的池子价格", "Final pool price"), `$${(pool.y / pool.x).toFixed(7)}`],
        [T("付给 LP 的手续费", "LP fees paid"), D.fmtUsd(lp)],
      ];
      if (malValue != null) statItems.push([T("马洛里的夹子利润", "Mallory's sandwich profit"), D.fmtUsd(malValue), "pos"]);
      mathTex = String.raw`\text{${T("每笔单独", "each trade alone")}: } \Delta y = \frac{y\,\Delta x\,(1-f)}{x + \Delta x\,(1-f)}`;
    }
    $(".ib-stats").innerHTML = stats(statItems);
    $(".ib-math").innerHTML = mathTex ? mathLine(mathTex) : "";
    const tr = rows.map((r) => `<tr${r.o.id === "sam" ? ' class="hl"' : ""}><td>${r.o.who}</td><td>${D.fmtNum(r.o.amt, 2)} ${unitGive(r.o)}</td><td>≥ ${D.fmtNum(r.o.min, r.o.side === "sell" ? 2 : 0)} ${unitGet(r.o)}</td>
      <td>${r.on ? `${D.fmtNum(r.got, 2)} ${unitGet(r.o)}` : `<span class="tag bad">${T("未成交", "not filled")}</span>`}</td><td>${D.fmtNum(r.al, 2)} ${unitGet(r.o)}</td><td>${r.on && !r.o.mallory ? D.fmtUsd(r.surplusUsd) : "—"}</td></tr>`).join("");
    $(".ib-table").innerHTML = `<table><thead><tr><th>${T("订单", "Order")}</th><th>${T("付出", "Gives")}</th><th>${T("底线", "Floor")}</th><th>${T("收到", "Receives")}</th><th>${T("单独走池子", "Alone on pool")}</th><th>${T("盈余", "Surplus")}</th></tr></thead><tbody>${tr}</tbody></table>`;
    const bars = rows.filter((r) => r.on && !r.o.mallory).map((r) => ({ label: r.o.who, value: (r.got / r.al - 1) * 100, cls: r.got >= r.al ? 3 : 2 }));
    $(".ib-chart").innerHTML = bars.length ? `<div class="demo-label">${T("相对“单独走池子”的改善（%）", "Improvement vs trading alone on the pool (%)")}</div>` + barChart({ bars, yfmt: (v) => fmt(v, 3) + "%" }) : "";
  };
  bindSliders(root, { "ib-t": (v) => D.fmtNum(+v), "ib-p": (v) => D.fmtNum(+v), "ib-a": (v) => D.fmtNum(+v) }, (v) => { vals = v; draw(); });
  onSeg(root, "ib-mode", (v) => { mode = v; draw(); });
  onSeg(root, "ib-mal", (v) => { mal = v; draw(); });
}
