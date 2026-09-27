// stablecoin-designs — a CDP system under an ETH price path: 300 seeded vaults plus Harbor DAO's vault (10 ETH, 15,000 DAI).
// Vaults below the minimum collateral ratio are liquidated: their collateral is sold for debt × (1 + penalty) into a market whose
// depth is modeled as a constant-product pool (_defi.cpSwap), so big liquidation waves sell at a discount. Shortfalls become bad
// debt that the surplus buffer must absorb. Health factor and liquidation price come from _defi.js. Simulated, no network.
import * as D from "./_defi.js";
import { normal } from "./_eth.js";
import { lineChart, barChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

const P0 = 2700, HOURS = 96, N = 300, SURPLUS0 = 250_000;

function pricePath(scen, seed) {
  const r = D.rng(seed * 7 + 1), path = [P0];
  let p = P0;
  for (let h = 1; h <= HOURS; h++) {
    const shock = normal(r) * 0.0064; // about 60% a year, hourly
    if (scen === "calm") p *= Math.exp(shock);
    else if (scen === "crash") p = P0 * (1 - 0.4 * Math.min(h / 72, 1)) * Math.exp(shock * 1.5);
    else p = (h < 24 ? P0 : P0 * (0.7 - 0.12 * Math.min((h - 24) / 6, 1))) * Math.exp(shock); // −30% gap, then −12% more
    path.push(p);
  }
  return path;
}

export function runCdp({ scen, minCR, penalty, depthM, seed }) {
  const r = D.rng(seed), prices = pricePath(scen, seed);
  const vaults = [];
  for (let i = 0; i < N; i++) {
    const coll = 5 + 95 * r() * r();
    const cr = minCR * (1.04 + Math.abs(normal(r)) * 0.45);
    vaults.push({ id: i, coll, debt: (coll * P0) / cr, alive: true });
  }
  const dao = { id: "dao", coll: 10, debt: 15_000, alive: true };
  vaults.push(dao);
  const totalDebt0 = vaults.reduce((a, v) => a + v.debt, 0);
  let surplus = SURPLUS0, badDebt = 0, penalties = 0, soldETH = 0, liquidated = 0, daoHour = null, daoOutcome = null;
  const perHour = [], surplusPath = [[0, SURPLUS0]];
  for (let h = 1; h <= HOURS; h++) {
    const P = prices[h];
    const offline = scen === "gap" && h >= 24 && h < 30;
    const depth = depthM * 1e6 * (offline ? 0.1 : 1);
    // unsafe vaults queue up, riskiest first; keepers can only clear about 10% of the market's depth per hour
    const unsafe = vaults.filter((v) => v.alive && D.healthFactor([{ valueUSD: v.coll * P, liqThreshold: 1 / minCR }], v.debt) < 1)
      .sort((a, b) => a.coll / a.debt - b.coll / b.debt);
    const due = [];
    let room = 0.1 * depth;
    for (const v of unsafe) { if (room <= 0) break; due.push(v); room -= v.coll * P; }
    let hourSold = 0;
    if (due.length) {
      const volume = due.reduce((a, v) => a + v.coll, 0);
      // everything due this hour hits the same market: its average price sets the auction discount
      const sw = D.cpSwap({ x: depth / P, y: depth, feeBps: 30 }, volume, "xToY");
      const px = sw.out / volume; // dollars per ETH actually realised
      for (const v of due) {
        const tab = v.debt * (1 + penalty);
        const need = tab / px;
        let sold, proceeds;
        if (need <= v.coll) { sold = need; proceeds = tab; } else { sold = v.coll; proceeds = v.coll * px; }
        const covered = Math.min(proceeds, v.debt), pen = Math.max(0, proceeds - v.debt);
        penalties += pen; surplus += pen;
        if (covered < v.debt) { const gap = v.debt - covered; badDebt += gap; surplus -= gap; }
        soldETH += sold; hourSold += sold; liquidated++;
        if (v === dao) { daoHour = h; daoOutcome = { sold, returned: v.coll - sold, px, bad: Math.max(0, v.debt - covered) }; }
        v.alive = false;
      }
    }
    perHour.push(hourSold);
    surplusPath.push([h, surplus]);
  }
  return { prices, perHour, surplusPath, surplus, badDebt, penalties, soldETH, liquidated, daoHour, daoOutcome, totalDebt0 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let scen = "crash", seed = 3, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("抵押债仓系统：ETH 下跌时，谁被清算、谁来买单（模拟）", "A CDP system: when ETH falls, who is liquidated and who pays (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("ETH 价格路径", "ETH price path")}</span>
      ${seg("sd-scen", [["calm", T("平静波动", "calm")], ["crash", T("三天下跌 40%", "−40% over 3 days")], ["gap", T("一小时跳水 30%，清算人离线 6 小时", "−30% gap, keepers offline 6 h")]], scen)}</div>
    <div class="demo-grid">
      ${slider("sd-cr", T("最低抵押率", "Minimum collateral ratio"), 120, 200, 5, 150)}
      ${slider("sd-pen", T("清算罚金（示意）", "Liquidation penalty (illustrative)"), 0, 20, 1, 13)}
      ${slider("sd-depth", T("市场深度（每小时，百万美元）", "Market depth per hour ($M)"), 1, 60, 1, 20)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn sd-reseed">${T("换一组随机金库和价格", "New random vaults and prices")}</button></div>
    <div class="demo-label">${T("Harbor 的金库：10 ETH 抵押、15,000 DAI 债务，ETH 起始价 2,700 美元（示意）", "Harbor's vault: 10 ETH of collateral, 15,000 DAI of debt, ETH starting at $2,700 (illustrative)")}</div>
    <div class="sd-math"></div>
    <div class="sd-stats"></div>
    <div class="sd-chart"></div>
    <div class="sd-bars"></div>
    <div class="demo-log sd-log"></div>
    <p class="demo-tip">${T("试试：先看“三天下跌 40%”——清算人按时出手，罚金进了缓冲池，系统有盈余；再切到“跳水 + 清算人离线”，同样的抵押品在稀薄的市场里贱卖，坏账吃光缓冲。把最低抵押率调高，Harbor 的金库就更早被清算；把市场深度调低，看折价怎样变成坏账。", "Try it: start with −40% over 3 days — keepers act on time, penalties fill the buffer and the system ends in surplus. Switch to the gap with keepers offline: the same collateral is dumped into a thin market and bad debt eats the buffer. Raise the minimum ratio and Harbor's vault is liquidated earlier; lower the market depth and watch discounts turn into bad debt.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const minCR = vals["sd-cr"] / 100, penalty = vals["sd-pen"] / 100;
    const res = runCdp({ scen, minCR, penalty, depthM: vals["sd-depth"], seed });
    const pliq = D.liquidationPrice({ collateralAmount: 10, liqThreshold: 1 / minCR, debtUSD: 15_000 });
    const hf0 = D.healthFactor([{ valueUSD: 10 * P0, liqThreshold: 1 / minCR }], 15_000);
    const usdK = (x) => (x < 0 ? "−$" : "$") + fmt(Math.abs(x), 3); // compact dollars so stat tiles don't wrap
    $(".sd-math").innerHTML = mathLine(String.raw`\begin{aligned} \mathrm{CR} &= \frac{10 \times 2{,}700}{15{,}000} = 180\%, \qquad \frac{\mathrm{CR}}{\mathrm{CR}_{\min}} = ${hf0.toFixed(3)} \\ P_{\text{liq}} &= \frac{15{,}000 \times ${minCR.toFixed(2)}}{10} = \$${Math.round(pliq).toLocaleString("en-US").replace(/,/g, "{,}")} \end{aligned}`);
    $(".sd-stats").innerHTML = stats([
      [T("被清算的金库", "Vaults liquidated"), `${res.liquidated} / ${N + 1}`],
      [T("卖出的 ETH", "ETH sold"), fmt(res.soldETH, 4)],
      [T("罚金进缓冲池", "Penalties to buffer"), usdK(res.penalties), "pos"],
      [T("坏账", "Bad debt"), usdK(res.badDebt), res.badDebt > 0 ? "neg" : ""],
      [T("期末缓冲", "Buffer at end"), usdK(res.surplus), res.surplus >= 0 ? "acc" : "neg"],
    ]);
    const lowP = Math.min(...res.prices);
    $(".sd-chart").innerHTML = lineChart({
      series: [{ points: res.prices.map((p, h) => [h, p]), cls: 0, label: T("ETH 价格（美元）", "ETH price ($)") }],
      xmin: 0, xmax: HOURS, ymin: Math.min(lowP * 0.95, pliq * 0.95), ymax: P0 * 1.12,
      hlines: [{ y: pliq, label: T("Harbor 的金库清算价", "Harbor vault liquidation price") }],
      markers: res.daoHour ? [{ x: res.daoHour, label: T("Harbor 被清算", "Harbor liquidated") }] : [],
      xlabel: T("小时", "hour"), ylabel: "$", yfmt: (v) => "$" + fmt(v, 3),
    });
    const bars = [];
    for (let k = 0; k < HOURS; k += 6) bars.push({ label: `${k}–${k + 6}`, value: res.perHour.slice(k, k + 6).reduce((a, b) => a + b, 0), cls: 2 });
    $(".sd-bars").innerHTML = `<div class="demo-label">${T("每 6 小时卖出的抵押 ETH", "Collateral ETH sold per 6 hours")}</div>` + barChart({ bars, H: 170, yfmt: (v) => fmt(v, 3) });
    const log = $(".sd-log"); log.innerHTML = "";
    logLine(log, T(`系统初始债务 ${D.fmtUsd(res.totalDebt0, 0)}，缓冲池 ${D.fmtUsd(SURPLUS0, 0)}。`, `System debt at start ${D.fmtUsd(res.totalDebt0, 0)}; surplus buffer ${D.fmtUsd(SURPLUS0, 0)}.`));
    if (res.daoOutcome) {
      const o = res.daoOutcome;
      logLine(log, T(`第 ${res.daoHour} 小时：Harbor 的金库被清算，按每枚 ${D.fmtUsd(o.px, 0)} 卖出 ${o.sold.toFixed(3)} ETH，退还 ${o.returned.toFixed(3)} ETH${o.bad > 0 ? `，留下坏账 ${D.fmtUsd(o.bad, 0)}` : ""}。`, `hour ${res.daoHour}: Harbor's vault is liquidated — ${o.sold.toFixed(3)} ETH sold at ${D.fmtUsd(o.px, 0)} each, ${o.returned.toFixed(3)} ETH returned${o.bad > 0 ? `, ${D.fmtUsd(o.bad, 0)} of bad debt left` : ""}.`), "bad");
    } else logLine(log, T(`Harbor 的金库安然无恙：ETH 最低 ${D.fmtUsd(lowP, 0)}，高于清算价 ${D.fmtUsd(pliq, 0)}。`, `Harbor's vault survives: ETH's low of ${D.fmtUsd(lowP, 0)} stayed above its liquidation price of ${D.fmtUsd(pliq, 0)}.`), "ok");
    if (res.surplus < 0) logLine(log, T(`缓冲池被打穿 ${D.fmtUsd(-res.surplus, 0)}：系统只能增发并卖出治理代币来补窟窿。`, `The buffer is short by ${D.fmtUsd(-res.surplus, 0)}: the system must mint and sell governance tokens to cover the hole.`), "bad");
    else logLine(log, T("缓冲池扛住了：每一枚稳定币背后的抵押品依然足额。", "The buffer held: every stablecoin is still fully backed."), "ok");
  };
  bindSliders(root, { "sd-cr": (v) => `${v}%`, "sd-pen": (v) => `${v}%`, "sd-depth": (v) => `$${v}M` }, (v) => { vals = v; draw(); });
  onSeg(root, "sd-scen", (v) => { scen = v; draw(); });
  $(".sd-reseed").addEventListener("click", () => { seed = (seed * 48271) % 2147483647; draw(); });
}
