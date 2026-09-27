// choosing-a-chain-cost — monthly cost per active player, c(N) = n_a·f + F/N, for Harbor's candidate homes.
// Base and Ethereum L1: _evm.txCostWei(gas, fees) at dated gas prices (Base 0.006 gwei, RPC 2026-09-27; L1 median base fee
// 0.064 gwei + 0.01 gwei tip; a 50-gwei peak like 2021/2024). Arbitrum One: its 26 Sep 2026 median transaction cost
// ($0.0046, growthepie) per action, not gas-scaled (no Arbitrum gas price in the fact sheets). Solana: 5,000 lamports per
// signature + ceil(µ × 20,000 CU / 10^6), SOL $125 illustrative. App-chain: fees ≈ 0, fixed cost F is the reader's assumption.
import * as V from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const gweiToWei = (g) => BigInt(Math.round(g * 1e9));
const SOL_USD = 125;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let solMode = "quiet", focus = "base";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("每位活跃玩家每月的链上成本", "On-chain cost per active player per month")}</div>
    <div class="demo-grid">
      ${slider("ccc-n", T("活跃玩家数（对数）", "Active players (log)"), 3, 6, 0.001, Math.log10(5000))}
      ${slider("ccc-a", T("每人每月操作次数", "Actions per player per month"), 1, 100, 1, 20)}
      ${slider("ccc-g", T("每次操作的 Gas（EVM）", "Gas per action (EVM)"), 21000, 300000, 1000, 150000)}
      ${slider("ccc-eth", T("ETH 价格（示意）", "ETH price (illustrative)"), 1000, 5000, 50, 2700)}
      ${slider("ccc-f", T("应用链每月固定成本 F（假设，对数）", "App-chain fixed cost F per month (assumption, log)"), 2.7, 5, 0.001, Math.log10(5000))}
    </div>
    <div class="demo-row"><span class="demo-label">${T("Solana 繁忙程度", "Solana traffic")}</span>
      ${seg("ccc-sol", [["quiet", T("平静：10,000 微 lamport/CU", "quiet: 10,000 µlamports/CU")], ["busy", T("繁忙：1,000,000 微 lamport/CU", "busy: 1,000,000 µlamports/CU")]], solMode)}</div>
    <div class="demo-row"><span class="demo-label">${T("公式里展开哪条链", "Expand the formula for")}</span>
      ${seg("ccc-focus", [["base", "Base"], ["l1", T("以太坊 L1", "Ethereum L1")], ["sol", "Solana"], ["app", T("应用链", "App-chain")]], focus)}</div>
    <div class="ccc-stats"></div>
    <div class="ccc-math"></div>
    <div class="ccc-table"></div>
    <div class="ccc-chart"></div>
    <p class="demo-tip">${T("试试：把玩家数从 5,000 拖到 100 万，看应用链的曲线在哪里穿过 Base；再把 Gas 从 150,000 拖到 21,000（一笔普通转账），看以太坊 L1 高峰期的账单还剩多少。Arbitrum 按每笔中位成本计，不随 Gas 滑块变化。", "Try it: drag players from 5,000 to a million and see where the app-chain line crosses Base; then drag gas from 150,000 down to 21,000 (a plain transfer) and see what is left of an L1 peak-day bill. Arbitrum is priced per median transaction and ignores the gas slider.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let v = {};
  const feeUsd = (gas, baseGwei, tipGwei, ethUsd) => {
    const c = V.txCostWei(gas, { baseFee: gweiToWei(baseGwei), maxFeePerGas: gweiToWei(baseGwei + tipGwei) * 2n + 1n, maxPriorityFeePerGas: gweiToWei(tipGwei) });
    return (Number(c.total) / 1e18) * ethUsd;
  };
  const solFee = () => { const mu = solMode === "quiet" ? 10_000 : 1_000_000; const lam = 5000 + Math.ceil((mu * 20_000) / 1e6); return { lam, usd: (lam / 1e9) * SOL_USD }; };
  const draw = () => {
    const N = Math.round(10 ** v["ccc-n"]), na = v["ccc-a"], g = v["ccc-g"], eth = v["ccc-eth"], F = 10 ** v["ccc-f"];
    const sol = solFee();
    const rows = [
      { id: "base", name: "Base (0.006 gwei)", f: feeUsd(g, 0.006, 0, eth), F: 0 },
      { id: "l1", name: T("以太坊 L1 平静（0.064 + 0.01 gwei）", "Ethereum L1 quiet (0.064 + 0.01 gwei)"), f: feeUsd(g, 0.064, 0.01, eth), F: 0 },
      { id: "l1p", name: T("以太坊 L1 高峰（50 gwei）", "Ethereum L1 peak (50 gwei)"), f: feeUsd(g, 50, 0, eth), F: 0 },
      { id: "arb", name: T("Arbitrum One（中位交易）", "Arbitrum One (median tx)"), f: 0.0046, F: 0 },
      { id: "sol", name: `Solana (${fmt(sol.lam, 4)} lamports)`, f: sol.usd, F: 0 },
      { id: "app", name: T("Harbor 应用链（F 为假设）", "Harbor app-chain (F assumed)"), f: 0, F },
    ].map((r) => ({ ...r, per: na * r.f + r.F / N, total: N * na * r.f + r.F }));
    const base = rows[0], app = rows[5];
    const cross = base.f > 0 ? F / (na * base.f) : Infinity;
    const cheapest = rows.filter((r) => r.id !== "l1p").reduce((a, b) => (b.per < a.per ? b : a));
    $(".ccc-stats").innerHTML = stats([
      [T("Base：每人每月", "Base: per player-month"), "$" + fmt(base.per, 3), "acc"],
      [T("Base：全部玩家每月", "Base: all players per month"), "$" + fmt(base.total, 4)],
      [T("应用链追平 Base 需要", "App-chain matches Base at"), fmt(cross, 3) + T(" 名玩家", " players"), N >= cross ? "pos" : "neg"],
      [T("最便宜（不含高峰）", "Cheapest (excl. peak)"), cheapest.id === "app" ? T("应用链", "app-chain") : cheapest.name.split(" (")[0].split("（")[0]],
    ]);
    const r = rows.find((x) => x.id === focus);
    const tail = String.raw`c(\text{${fmt(N, 3)}}) = ${na} \times \$\text{${fmt(r.f, 3)}} + \frac{\$\text{${fmt(r.F, 3)}}}{\text{${fmt(N, 3)}}} = \$\text{${fmt(r.per, 3)}}`;
    let head = "";
    if (focus === "base" || focus === "l1") {
      const gp = focus === "base" ? "0.006" : "0.074";
      head = String.raw`f = g \times p \times P_{\text{ETH}} = \text{${fmt(g, 4)}} \times ${gp}\,\text{gwei} \times \$\text{${fmt(eth, 4)}} = \$\text{${fmt(r.f, 3)}}`;
    } else if (focus === "sol") {
      head = String.raw`f = \big(5{,}000 + \lceil \mu \times 20{,}000 / 10^{6} \rceil\big)\,\text{lamports} = \text{${fmt(sol.lam, 4)}} \times 10^{-9} \times \$125 = \$\text{${fmt(sol.usd, 3)}}`;
    } else {
      head = String.raw`N^{*} = \frac{F}{n_a\, f_{\text{Base}}} = \frac{\$\text{${fmt(F, 3)}}}{${na} \times \$\text{${fmt(base.f, 3)}}} \approx \text{${fmt(cross, 3)}}`;
    }
    $(".ccc-math").innerHTML = mathLine(head) + mathLine(tail);
    $(".ccc-table").innerHTML = `<table><thead><tr><th>${T("链", "Home")}</th><th>${T("每次操作 f", "Fee per action f")}</th><th>${T("每人每月", "Per player-month")}</th><th>${T("全部玩家每月", "All players / month")}</th></tr></thead><tbody>${rows.map((x) => `<tr${x.id === focus ? ' class="hl"' : ""}><td>${x.name}</td><td>${x.F ? T("≈ 0 + 固定", "≈ 0 + fixed") : "$" + fmt(x.f, 3)}</td><td>$${fmt(x.per, 3)}</td><td>$${fmt(x.total, 4)}</td></tr>`).join("")}</tbody></table>`;
    const pts = (fn) => Array.from({ length: 61 }, (_, i) => { const l = 3 + (3 * i) / 60; return [l, Math.max(fn(10 ** l), 1e-5)]; });
    $(".ccc-chart").innerHTML = lineChart({
      series: [
        { points: pts(() => na * base.f), cls: 0, label: "Base" },
        { points: pts(() => na * rows[1].f), cls: 5, label: T("L1 平静", "L1 quiet") },
        { points: pts(() => na * rows[4].f), cls: 3, label: "Solana" },
        { points: pts((n) => app.F / n), cls: 2, label: T("应用链", "app-chain"), dashed: true },
      ],
      logY: true, xmin: 3, xmax: 6, xfmt: (l) => fmt(10 ** l, 2), yfmt: (y) => "$" + fmt(y, 2),
      xlabel: T("活跃玩家数（对数）", "active players (log)"), ylabel: T("每人每月（对数）", "per player-month (log)"),
      markers: [{ x: Math.log10(5000), label: T("首发 5,000", "launch 5,000") }].concat(isFinite(cross) && cross >= 1000 && cross <= 1e6 ? [{ x: Math.log10(cross), label: T("交叉点", "crossover") }] : []),
      points: [{ x: v["ccc-n"], y: Math.max(base.per, 1e-5), cls: 0 }, { x: v["ccc-n"], y: Math.max(app.per, 1e-5), cls: 2 }],
    });
  };
  bindSliders(root, {
    "ccc-n": (x) => fmt(Math.round(10 ** x), 3), "ccc-a": (x) => String(x), "ccc-g": (x) => fmt(x, 4),
    "ccc-eth": (x) => "$" + fmt(x, 4), "ccc-f": (x) => "$" + fmt(10 ** x, 3),
  }, (vals) => { v = vals; draw(); });
  onSeg(root, "ccc-sol", (x) => { solMode = x; draw(); });
  onSeg(root, "ccc-focus", (x) => { focus = x; draw(); });
}
