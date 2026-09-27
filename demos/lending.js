// lending — the Harbor treasury's loan as a live position: ETH collateral, USDC debt, the ETH price, interest accrual.
// Shows the health factor, liquidation price and distance to it; the "liquidator bot" applies Aave v3.3's close-factor rule
// (50% while HF > 0.95 and both sides ≥ $2,000, else 100%) with _defi.liquidate, including bad debt. Simulated; prices illustrative.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const tn = (v, d = 2) => num(v, d).replace(/,/g, "{,}");
const LTV = 0.805, BONUS = 0.05;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let lt = 0.825, rate = 0.0432, vals = {}, pos = null, months = 0, bad = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("金库的借款：健康因子、清算价与清算机器人", "The treasury's loan: health factor, liquidation price and the liquidator bot")}</div>
    <div class="demo-grid-3">
      ${slider("ln-c", T("抵押的 ETH", "ETH collateral"), 1, 30, 0.5, 10)}
      ${slider("ln-d", T("借入的 USDC", "USDC borrowed"), 1000, 60000, 500, 15000)}
      ${slider("ln-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 800, 4000, 10, 2700)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("清算阈值", "Liquidation threshold")}</span>
      ${seg("ln-lt", [["0.825", T("82.5%（本课示例）", "82.5% (course example)")], ["0.83", T("83%（Aave v3 WETH）", "83% (Aave v3 WETH)")]], "0.825")}
      <span class="demo-label">${T("借款利率", "Borrow rate")}</span>
      ${seg("ln-r", [["0.0432", T("4.32%（拐点前）", "4.32% (below the kink)")], ["0.13", T("13%（越过拐点）", "13% (past the kink)")]], "0.0432")}</div>
    <div class="ln-stats"></div>
    <div class="ln-math"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on ln-liq">${T("清算机器人出手", "Liquidator bot acts")}</button>
      <button type="button" class="demo-btn ln-time">${T("过 6 个月（计息）", "Let 6 months pass (interest)")}</button>
      <button type="button" class="demo-btn ln-repay">${T("还 5,000 USDC", "Repay 5,000 USDC")}</button>
      <button type="button" class="demo-btn ln-add">${T("追加 2 ETH", "Add 2 ETH")}</button>
      <button type="button" class="demo-btn ln-reset">${T("按滑块重新开仓", "Reopen from the sliders")}</button>
    </div>
    <div class="ln-chart"></div>
    <div class="demo-log ln-log"></div>
    <p class="demo-tip">${T("试试：把 ETH 价格拖到 1,800 美元，让机器人出手——它还 7,500、拿走 4.375 ETH、赚 375 美元，健康因子回到 1.114。重新开仓，再把价格直接拖到 1,400 美元：这次一次清算 100%，抵押品不够，留下 1,666.67 美元坏账。", "Try it: drag ETH to $1,800 and let the bot act — it repays 7,500, takes 4.375 ETH, earns $375, and the health factor recovers to 1.114. Reopen, then drag straight to $1,400: now 100% can be closed at once, the collateral is not enough, and $1,666.67 of bad debt remains.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ln-log");
  const open = () => { pos = { eth: vals["ln-c"], debt: vals["ln-d"] }; months = 0; bad = 0; };

  const draw = () => {
    const P = vals["ln-p"], C = pos.eth * P, Dv = pos.debt;
    const hf = D.healthFactor([{ valueUSD: C, liqThreshold: lt }], Dv);
    const pl = Dv > 0 && pos.eth > 0 ? D.liquidationPrice({ collateralAmount: pos.eth, liqThreshold: lt, debtUSD: Dv }) : 0;
    const status = Dv <= 0 ? T("无负债", "no debt") : hf >= 1 ? T("安全", "safe") : hf > 0.95 ? T("可被清算（最多 50%）", "liquidatable (up to 50%)") : T("可被清算（最多 100%）", "liquidatable (up to 100%)");
    $(".ln-stats").innerHTML = stats([
      [T("抵押品价值", "Collateral value"), `$${num(C, 0)} (${num(pos.eth, 3)} ETH)`],
      [T("负债（含利息）", "Debt (with interest)"), `$${num(Dv)}${months ? ` · ${months} ${T("个月", "months")}` : ""}`],
      [T("健康因子", "Health factor"), isFinite(hf) ? hf.toFixed(3) : "∞", hf >= 1.2 ? "pos" : "neg"],
      [T("清算价", "Liquidation price"), Dv > 0 ? `$${num(pl)}` : "—"],
      [T("距清算", "Distance to liquidation"), Dv > 0 && P > 0 ? `${((1 - pl / P) * 100).toFixed(1)}%` : "—", "acc"],
      [T("按 80.5% LTV 还能借", "Still borrowable at 80.5% LTV"), `$${num(D.maxBorrow([{ valueUSD: C, ltv: LTV }], Dv), 0)}`],
      [T("状态", "Status"), status, hf >= 1 ? "pos" : "neg"],
      [T("累计坏账", "Bad debt so far"), `$${num(bad)}`, bad > 0 ? "neg" : ""],
    ]);
    $(".ln-math").innerHTML = mathLine(String.raw`\mathrm{HF} = \frac{C \cdot \mathrm{LT}}{D} = \frac{${tn(C, 0)} \times ${lt}}{${tn(Dv, 0)}} = ${isFinite(hf) ? hf.toFixed(3) : String.raw`\infty`}, \qquad P_{\text{liq}} = \frac{D}{n \cdot \mathrm{LT}} = ${Dv > 0 ? String.raw`\$` + tn(pl) : "-"}`);
    const ps = [];
    for (let p = 500; p <= 4000; p += 25) ps.push([p, Dv > 0 ? Math.min((pos.eth * p * lt) / Dv, 3) : 3]);
    $(".ln-chart").innerHTML = lineChart({
      series: [{ points: ps, cls: 0, label: T("健康因子随 ETH 价格变化", "health factor vs ETH price") }],
      xmin: 500, xmax: 4000, ymin: 0, ymax: 3, H: 240,
      xfmt: (v) => "$" + num(v, 0), yfmt: (v) => v.toFixed(1),
      hlines: [{ y: 1, label: "HF = 1" }, { y: 0.95, label: "0.95" }],
      markers: Dv > 0 && pl >= 500 && pl <= 4000 ? [{ x: pl, label: T("清算价", "liquidation") }] : [],
      points: [{ x: P, y: Math.min(hf, 3), cls: hf >= 1 ? 3 : 2, label: `$${num(P, 0)}` }],
      xlabel: T("ETH 价格", "ETH price"),
    });
  };

  bindSliders(root, { "ln-c": (v) => `${v} ETH`, "ln-d": (v) => `${num(+v, 0)} USDC`, "ln-p": (v) => `$${num(+v, 0)}` }, (v) => {
    const reopen = !pos || v["ln-c"] !== vals["ln-c"] || v["ln-d"] !== vals["ln-d"];
    vals = v;
    if (reopen) open();
    draw();
  });
  onSeg(root, "ln-lt", (v) => { lt = +v; draw(); });
  onSeg(root, "ln-r", (v) => { rate = +v; draw(); });
  $(".ln-liq").addEventListener("click", () => {
    const P = vals["ln-p"], C = pos.eth * P, Dv = pos.debt;
    const hf = D.healthFactor([{ valueUSD: C, liqThreshold: lt }], Dv);
    if (!(hf < 1)) { logLine(log, T(`健康因子 ${hf.toFixed(3)} ≥ 1，机器人无事可做。`, `Health factor ${hf.toFixed(3)} ≥ 1: nothing for the bot to do.`)); return; }
    const cf = hf <= 0.95 || C < 2000 || Dv < 2000 ? 1 : 0.5;
    const r = D.liquidate({ debtUSD: Dv, collateralUSD: C, closeFactor: cf, bonus: BONUS, liqThreshold: lt });
    pos = { eth: r.newCollateral / P, debt: r.newDebt };
    let msg = T(`清算：关闭系数 ${cf * 100}%，偿还 $${num(r.repay)}，拿走 ${num(r.seized / P, 3)} ETH（$${num(r.seized)}），赚 $${num(r.liquidatorProfit)}，健康因子 ${r.hfBefore.toFixed(3)} → ${isFinite(r.newHF) ? r.newHF.toFixed(3) : "∞"}`,
      `Liquidation: close factor ${cf * 100}%, repaid $${num(r.repay)}, took ${num(r.seized / P, 3)} ETH ($${num(r.seized)}), earned $${num(r.liquidatorProfit)}, HF ${r.hfBefore.toFixed(3)} → ${isFinite(r.newHF) ? r.newHF.toFixed(3) : "∞"}`);
    if (r.newCollateral <= 1e-9 && r.newDebt > 1e-9) {
      bad += r.newDebt; pos.debt = 0;
      msg += T(` · 抵押品耗尽，$${num(r.newDebt)} 成为坏账`, ` · collateral exhausted: $${num(r.newDebt)} becomes bad debt`);
      logLine(log, msg, "bad");
    } else logLine(log, msg, "warn");
    draw();
  });
  $(".ln-time").addEventListener("click", () => {
    const before = pos.debt;
    pos.debt *= Math.exp(rate * 0.5); months += 6;
    logLine(log, T(`6 个月过去，按 ${(rate * 100).toFixed(2)}% 年化连续计息：负债 $${num(before)} → $${num(pos.debt)}`, `6 months pass at ${(rate * 100).toFixed(2)}% APR, compounded continuously: debt $${num(before)} → $${num(pos.debt)}`));
    draw();
  });
  $(".ln-repay").addEventListener("click", () => {
    const paid = Math.min(5000, pos.debt); pos.debt -= paid;
    logLine(log, T(`偿还 $${num(paid)}，剩余负债 $${num(pos.debt)}`, `Repaid $${num(paid)}; debt left $${num(pos.debt)}`), "ok");
    draw();
  });
  $(".ln-add").addEventListener("click", () => {
    pos.eth += 2;
    logLine(log, T(`追加 2 ETH，抵押品共 ${num(pos.eth, 3)} ETH`, `Added 2 ETH; collateral now ${num(pos.eth, 3)} ETH`), "ok");
    draw();
  });
  $(".ln-reset").addEventListener("click", () => { open(); log.innerHTML = ""; draw(); });
}
