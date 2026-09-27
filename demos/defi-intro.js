// defi-intro — compose one transaction out of three protocols (swap → deposit → borrow), optionally wrapped in a flash loan, and
// watch atomicity: if any step reverts, every step is undone. USDC is an OpenZeppelin-style ERC-20 model (_evm.TokenSim, real
// custom errors); the swap is Uniswap-v2 math (_defi.cpSwap); the borrow check uses _defi.healthFactor / maxBorrow. Pool sizes,
// LTV 80% and LT 82.5% (close to Aave v3's WETH market) and the 5 bp flash fee are illustrative. Simulated, no network.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { TokenSim } from "./_evm.js";
import { seqDiagram, seg, onSeg, slider, bindSliders, stats, logLine, esc } from "./_viz.js";

const POOL = { x: 20_000, y: 54_000_000, feeBps: 30 }, LTV = 0.8, LT = 0.825, FLASH_FEE = 0.0005, ORACLE = 2700;
const U6 = (a) => BigInt(Math.round(a * 1e6)); // USDC base units

export function compose({ swap, slip, borrow, front, flash, flashAmt }) {
  const dao = E.cast("harbor-dao").address, router = E.cast("router").address, lender = E.cast("flash-lender").address;
  const usdc = new TokenSim({ name: "USD Coin", symbol: "USDC", decimals: 6, owner: lender, initialSupply: U6(10_000_000) });
  usdc.transfer(lender, dao, U6(30_000)); // the treasury's starting cash (illustrative)
  let pool = { ...POOL };
  if (front) pool = D.cpSwap(pool, 500_000, "yToX").newPool; // Mallory's buy lands first
  const quote = D.cpSwap(POOL, swap + (flash ? flashAmt : 0), "yToX").out; // what the wallet quoted before signing
  const minOut = quote * (1 - slip);
  const st = { eth: 0, coll: 0, debt: 0 };
  const snap = usdc.snapshot(), poolBefore = { ...pool };
  const steps = [];
  const run = (label, fn) => { fn(); steps.push({ label, ok: true }); };
  try {
    if (flash) run("flash", () => usdc.transfer(lender, dao, U6(flashAmt)));
    run("swap", () => {
      const amt = swap + (flash ? flashAmt : 0);
      usdc.transfer(dao, router, U6(amt)); // reverts with ERC20InsufficientBalance if the treasury is short
      const s = D.cpSwap(pool, amt, "yToX");
      if (s.out < minOut) { const e = new Error("UniswapV2Router: INSUFFICIENT_OUTPUT_AMOUNT"); e.name = "revert"; throw e; }
      pool = s.newPool; st.eth += s.out;
    });
    run("deposit", () => { st.coll += st.eth; st.eth = 0; });
    run("borrow", () => {
      const room = D.maxBorrow([{ valueUSD: st.coll * ORACLE, ltv: LTV }], st.debt);
      if (borrow > room + 1e-9) { const e = new Error(`borrow ${E.fmtNum(borrow)} > LTV limit ${E.fmtNum(room, 2)}`); e.name = "revert"; throw e; }
      usdc.transfer(lender, dao, U6(borrow)); st.debt += borrow;
    });
    if (flash) run("repay", () => {
      const owed = flashAmt * (1 + FLASH_FEE);
      if (usdc.balanceOf(dao) < U6(owed)) { const e = new Error(`flash loan not repaid: balance ${E.fmtNum(Number(usdc.balanceOf(dao)) / 1e6, 2)} < ${E.fmtNum(owed, 2)}`); e.name = "revert"; throw e; }
      usdc.transfer(dao, lender, U6(owed));
    });
    usdc._snaps.pop();
    return { ok: true, steps, usdc: Number(usdc.balanceOf(dao)) / 1e6, st, pool, quote, minOut, hf: D.healthFactor([{ valueUSD: st.coll * ORACLE, liqThreshold: LT }], st.debt) };
  } catch (err) {
    usdc.restore(snap); // atomicity: every state change of this transaction is undone
    const order = flash ? ["flash", "swap", "deposit", "borrow", "repay"] : ["swap", "deposit", "borrow"];
    const msg = err.name === "revert" || err.message.startsWith(err.name) ? err.message : `${err.name}: ${err.message}`;
    steps.push({ label: order[steps.length], ok: false, err: msg.replace(/0x[0-9a-fA-F]{40}/g, (a) => E.short(a, 4)) });
    return { ok: false, steps, usdc: Number(usdc.balanceOf(dao)) / 1e6, st: { eth: 0, coll: 0, debt: 0 }, pool: poolBefore, quote, minOut, hf: Infinity };
  }
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let front = "none", flash = "off", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("把三个协议拼进一笔交易：兑换 → 存入 → 借出（模拟）", "Three protocols in one transaction: swap → deposit → borrow (simulated)")}</div>
    <div class="demo-grid">
      ${slider("di-swap", T("用多少 USDC 换 ETH", "USDC to swap for ETH"), 5000, 40000, 100, 27100)}
      ${slider("di-slip", T("滑点容忍度", "Slippage tolerance"), 0.1, 3, 0.1, 0.5)}
      ${slider("di-borrow", T("以 ETH 为抵押借出 USDC", "USDC to borrow against the ETH"), 0, 40000, 100, 15000)}
      ${slider("di-flash", T("闪电贷金额（开启时）", "Flash-loan size (when on)"), 5000, 60000, 1000, 20000)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("内存池里", "In the mempool")}</span>
      ${seg("di-front", [["none", T("风平浪静", "nothing happens")], ["mallory", T("马洛里先买入 50 万 USDC 的 ETH", "Mallory buys $500k of ETH first")]], front)}</div>
    <div class="demo-row"><span class="demo-label">${T("闪电贷", "Flash loan")}</span>
      ${seg("di-fl", [["off", T("不用", "off")], ["on", T("先借、最后还（加杠杆）", "borrow first, repay last (leverage)")]], flash)}</div>
    <div class="di-seq"></div>
    <div class="di-stats"></div>
    <div class="demo-log di-log"></div>
    <p class="demo-meta">${T("池子：20,000 ETH / 5,400 万 USDC，手续费 0.30%；抵押率上限（LTV）80%，清算阈值 82.5%，预言机价 2,700 美元；闪电贷费 0.05%。均为示意。金库地址为教学地址——公开，切勿存入资金。", "Pool: 20,000 ETH / 54M USDC, 0.30% fee; LTV 80%, liquidation threshold 82.5%, oracle price $2,700; flash fee 0.05%. All illustrative. The treasury address is a teaching address — public, never fund it.")}</p>
    <p class="demo-tip">${T("试试：让马洛里抢先买入——第一步兑换拿到的 ETH 少于最低值，整笔交易回滚，金库一分未动；再把滑点容忍度调到 2%，交易会成功，但你多付了钱。打开闪电贷：借款仍是 15,000 USDC 时，金库最后只有 17,900 USDC，还不上 20,010 USDC 的闪电贷，整笔回滚；把借款拖到 17,200 或更高，一笔交易就完成了加杠杆。", "Try it: let Mallory buy first — the swap returns less ETH than the minimum, the whole transaction reverts and the treasury is untouched; raise slippage to 2% and it goes through, but you paid more. Turn the flash loan on: with the borrow still at 15,000 USDC the treasury ends with only 17,900 USDC, short of the 20,010 USDC it owes, and everything reverts; drag the borrow to 17,200 or more and one transaction builds a leveraged position.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const fl = flash === "on";
    const res = compose({ swap: vals["di-swap"], slip: vals["di-slip"] / 100, borrow: vals["di-borrow"], front: front === "mallory", flash: fl, flashAmt: vals["di-flash"] });
    const names = {
      flash: T(`闪电借入 ${E.fmtNum(vals["di-flash"])} USDC`, `flash-borrow ${E.fmtNum(vals["di-flash"])} USDC`),
      swap: T(`兑换 ${E.fmtNum(vals["di-swap"] + (fl ? vals["di-flash"] : 0))} USDC → ETH`, `swap ${E.fmtNum(vals["di-swap"] + (fl ? vals["di-flash"] : 0))} USDC → ETH`),
      deposit: T("存入 ETH 作抵押", "deposit ETH as collateral"),
      borrow: T(`借出 ${E.fmtNum(vals["di-borrow"])} USDC`, `borrow ${E.fmtNum(vals["di-borrow"])} USDC`),
      repay: T(`归还 ${E.fmtNum(vals["di-flash"] * (1 + FLASH_FEE), 2)} USDC`, `repay ${E.fmtNum(vals["di-flash"] * (1 + FLASH_FEE), 2)} USDC`),
    };
    const who = { flash: "f", swap: "p", deposit: "l", borrow: "l", repay: "f" };
    const order = fl ? ["flash", "swap", "deposit", "borrow", "repay"] : ["swap", "deposit", "borrow"];
    const failAt = res.ok ? null : res.steps.length - 1;
    const msgs = order.map((k, i) => ({ from: "d", to: who[k], label: names[k], cls: failAt === null ? "ok" : i < failAt ? "muted" : i === failAt ? "bad" : "muted", dashed: failAt !== null && i > failAt }));
    const actors = [
      { id: "d", label: T("Harbor 的金库", "Harbor treasury"), sub: "Safe", cls: "hl" },
      ...(fl ? [{ id: "f", label: T("闪电贷方", "Flash lender"), sub: "0.05%", cls: "box2" }] : []),
      { id: "p", label: "ETH/USDC", sub: T("兑换池", "swap pool") },
      { id: "l", label: T("借贷池", "Lending pool"), sub: "LTV 80%", cls: "btc" },
    ];
    $(".di-seq").innerHTML = seqDiagram({ actors, msgs, active: failAt === null ? undefined : failAt, gap: 40 });
    $(".di-stats").innerHTML = stats([
      [T("结果", "Result"), res.ok ? T("成功", "success") : T("整笔回滚", "reverted"), res.ok ? "pos" : "neg"],
      [T("金库 USDC", "Treasury USDC"), E.fmtNum(res.usdc, 2)],
      [T("抵押的 ETH", "ETH as collateral"), res.st.coll.toFixed(4)],
      [T("USDC 债务", "USDC debt"), E.fmtNum(res.st.debt, 0)],
      [T("健康因子", "Health factor"), isFinite(res.hf) ? res.hf.toFixed(3) : "—", isFinite(res.hf) ? (res.hf < 1.2 ? "neg" : "acc") : ""],
    ]);
    const log = $(".di-log"); log.innerHTML = "";
    logLine(log, T(`钱包报价：约 ${res.quote.toFixed(4)} ETH；最低可接受 ${res.minOut.toFixed(4)} ETH（容忍 ${vals["di-slip"]}%）`, `Wallet quote: about ${res.quote.toFixed(4)} ETH; minimum accepted ${res.minOut.toFixed(4)} ETH (${vals["di-slip"]}% tolerance)`));
    res.steps.forEach((s, i) => logLine(log, `${i + 1}. ${esc(names[s.label])} — ${s.ok ? "✓" : "✗ " + esc(s.err)}`, s.ok ? "ok" : "bad"));
    if (!res.ok) logLine(log, T("原子性：前面成功的步骤也全部撤销，金库仍是 30,000 USDC、没有债务；发送者只付了执行到回滚为止的 Gas。", "Atomicity: the steps that had succeeded are undone too — the treasury is back to 30,000 USDC and no debt; the sender only pays gas for the work done up to the revert."), "warn");
    else logLine(log, T(`一笔交易、三个协议：金库现在有 ${res.st.coll.toFixed(4)} ETH 抵押、${E.fmtNum(res.st.debt)} USDC 债务，健康因子 ${res.hf.toFixed(3)}。`, `One transaction, three protocols: the treasury now has ${res.st.coll.toFixed(4)} ETH of collateral, ${E.fmtNum(res.st.debt)} USDC of debt and a health factor of ${res.hf.toFixed(3)}.`), "ok");
  };
  bindSliders(root, { "di-swap": (v) => E.fmtNum(+v) + " USDC", "di-slip": (v) => (+v).toFixed(1) + "%", "di-borrow": (v) => E.fmtNum(+v) + " USDC", "di-flash": (v) => E.fmtNum(+v) + " USDC" }, (v) => { vals = v; draw(); });
  onSeg(root, "di-front", (v) => { front = v; draw(); });
  onSeg(root, "di-fl", (v) => { flash = v; draw(); });
}
