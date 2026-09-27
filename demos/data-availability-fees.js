// data-availability-fees — the blob fee market after Fusaka + BPO2 (target 14, max 21 blobs per block).
// Exact EIP-4844 fake_exponential and the EIP-7918 reserve-price rule from _evm.js; the demand path is yours to choose.
import * as V from "./_evm.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt, texNum } from "./_viz.js";

const ETH_USD = 2700; // illustrative price (late Sept 2026 level), not a forecast

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P = V.BLOB_PARAMS[V.BLOB_PARAMS_CURRENT];
  let rule = "fusaka", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("blob 收费市场：需求、价格与 EIP-7918 地板价", "The blob fee market: demand, price and the EIP-7918 floor")}</div>
    <div class="demo-row"><span class="demo-label">${T("定价规则", "Pricing rule")}</span>
      ${seg("daf-rule", [["fusaka", T("Fusaka：带地板价（EIP-7918）", "Fusaka: with reserve price (EIP-7918)")], ["cancun", T("旧规则：无地板价", "old rule: no reserve price")]], rule)}</div>
    <div class="demo-grid">
      ${slider("daf-b", T("每个区块的 blob 数", "Blobs per block"), 0, 21, 1, 4)}
      ${slider("daf-g", T("执行层基础费（gwei）", "Execution base fee (gwei)"), 0.01, 0.5, 0.002, 0.064)}
      ${slider("daf-n", T("模拟的区块数（12 秒一个）", "Blocks simulated (12 s each)"), 10, 150, 5, 60)}
    </div>
    <div class="daf-stats"></div>
    <div class="daf-math"></div>
    <div class="daf-chart"></div>
    <p class="demo-meta">${T(`按示意价 ETH = $${ETH_USD.toLocaleString("en-US")} 折算美元；起点是价格恰好等于地板价的状态（2026 年 9 月的主网就在这里）。`, `Dollar values use an illustrative ETH = $${ETH_USD.toLocaleString("en-US")}; the run starts where the blob price sits exactly at the floor (where mainnet was in September 2026).`)}</p>
    <p class="demo-tip">${T("试试：把 blob 数拉到 21（每个区块都塞满），看价格多快翻十倍；再拉到 4（2026 年 9 月的实际水平），切换到“旧规则”——没有地板价时，价格会一路滑向 1 wei，就像 2024 年那样。", "Try it: push blobs to 21 (every block full) and watch how fast the price grows tenfold; then set 4 (the real level in September 2026) and switch to the old rule — without a floor the price slides toward 1 wei, as it did in 2024.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const floorExcess = (reserve) => { // smallest excess whose blob base fee reaches the reserve price
    let lo = 0n, hi = 1n << 34n;
    if (V.blobBaseFee(0n, P.updateFraction) >= reserve) return 0n;
    while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (V.blobBaseFee(m, P.updateFraction) < reserve) lo = m; else hi = m; }
    return hi;
  };
  const usd = (weiPerBlob) => (Number(weiPerBlob) / 1e18) * ETH_USD;

  const draw = () => {
    const b = vals["daf-b"], gwei = vals["daf-g"], N = vals["daf-n"];
    const baseWei = BigInt(Math.round(gwei * 1e9));
    const reserve = (baseWei * V.BLOB_BASE_COST) / V.GAS_PER_BLOB; // wei per blob gas = base fee / 16
    const ex0 = floorExcess(reserve > 0n ? reserve : 1n);
    const series = V.blobFeeSeries(Array(N).fill(b), { startExcess: ex0, baseFee: rule === "fusaka" ? baseWei : null });
    const perBlob = series.map((x) => x.fee * V.GAS_PER_BLOB);
    const start = perBlob[0], end = perBlob[perBlob.length - 1];
    // blocks of full demand (21 blobs) until the price is 10x the floor
    let ex = ex0, k = 0; const tenX = V.blobBaseFee(ex0, P.updateFraction) * 10n;
    while (V.blobBaseFee(ex, P.updateFraction) < tenX && k < 1000) { ex = V.nextExcessBlobGas(ex, P.max, P.target); k++; }
    const ratio = Number(end) / Number(start);
    $(".daf-stats").innerHTML = stats([
      [T("用量 / 目标", "Usage / target"), `${b} / ${P.target} = ${((b / P.target) * 100).toFixed(0)}%`, b > P.target ? "neg" : "acc"],
      [T("地板价（每个 blob）", "Floor per blob"), `${fmt(Number(V.BLOB_BASE_COST * baseWei) / 1e9, 4)} gwei ≈ $${usd(V.BLOB_BASE_COST * baseWei).toFixed(4)}`],
      [T(`${N} 个区块后（每个 blob）`, `After ${N} blocks (per blob)`), `$${usd(end) < 0.0001 ? usd(end).toExponential(2) : usd(end).toFixed(4)} (×${ratio < 0.01 ? ratio.toExponential(1) : ratio.toFixed(2)})`, ratio > 1.5 ? "neg" : ratio < 0.5 ? "pos" : ""],
      [T("每 KiB 的数据费", "Data fee per KiB"), `$${String(+(usd(end) / 128).toPrecision(2))}`],
      [T("连续塞满到 ×10 需要", "Full blocks to reach ×10"), `${k} ${T("个区块", "blocks")} ≈ ${((k * 12) / 60).toFixed(0)} min`],
    ]);
    const Ex = Number(series[series.length - 1].excess);
    $(".daf-math").innerHTML = mathLine(String.raw`\begin{aligned} p_{\text{blob}} &= \operatorname{fake\_exp}\!\Big(1,\ E,\ U\Big) \approx e^{E/U} = e^{${(Ex / Number(P.updateFraction)).toFixed(2)}} \approx ${texNum(Number(series[series.length - 1].fee), 3)}\ \text{wei} \\ p_{\text{blob}} &\gtrsim \frac{b}{16} = \frac{${texNum(gwei * 1e9, 3)}\ \text{wei}}{16} = ${texNum(Number(reserve), 3)}\ \text{wei}\ \ (\text{${rule === "fusaka" ? T("地板价生效", "floor active") : T("旧规则：不生效", "old rule: not enforced")}}) \end{aligned}`);
    const pts = perBlob.map((w, i) => [i, Math.max(usd(w), 1e-12)]);
    const ys = pts.map((p) => p[1]);
    const floorUsd = usd(V.BLOB_BASE_COST * baseWei);
    const lo = Math.min(...ys, floorUsd) / 10, hi = Math.max(...ys, floorUsd) * 10;
    $(".daf-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: rule === "fusaka" ? 0 : 1, label: T("每个 blob 的价格（美元，对数刻度）", "price per blob (USD, log scale)"), area: false, dots: false }],
      xmin: 0, xmax: N, ymin: lo, ymax: hi, logY: true,
      xlabel: T("区块", "block"), ylabel: "USD / blob",
      yfmt: (v) => (v >= 0.01 ? "$" + fmt(v, 2) : v >= 1e-6 ? "$" + String(+v.toPrecision(2)) : "$" + v.toExponential(0)),
      hlines: [{ y: floorUsd, label: T("地板价", "floor") }],
    });
  };
  bindSliders(root, { "daf-b": (v) => String(v), "daf-g": (v) => (+v).toFixed(3), "daf-n": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "daf-rule", (v) => { rule = v; draw(); });
}
