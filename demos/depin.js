// depin — a 48-month DePIN economy for "Harbor Winds": emissions pay sensor hosts, hosts join or leave by payback,
// coverage drives customer demand, fees are burned (BME) or paid out in USDC. The token price is an input, never a forecast.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const N0 = 500, COV_SCALE = 800, ADJUST = 0.15, TARGET_PAYBACK = 24, OPEX = 2, HOST_SHARE = 0.7;
const cov = (n) => 1 - Math.exp(-n / COV_SCALE);

function simulate({ E0, decay, P0, shock, g, F0, hw, mode, months = 48 }) {
  const m = (1 - decay) ** (1 / 12), cov0 = cov(N0);
  let N = N0, cumE = 0, cumB = 0, selfMonth = null;
  const rows = [];
  for (let t = 0; t <= months; t++) {
    const P = shock && t >= 18 ? P0 / 2 : P0;
    const E = mode === "usdc" ? 0 : E0 * m ** t;
    const F = (F0 / cov0) * (1 + g) ** t * cov(N);
    const usd = mode === "bme" ? 0 : HOST_SHARE * F;
    const burn = mode === "bme" ? F / P : mode === "hybrid" ? ((1 - HOST_SHARE) * F) / P : 0;
    const pool = E * P + usd, perDev = pool / Math.max(N, 1);
    const R = F > 0 ? (E * P) / F : Infinity;
    if (selfMonth === null && R <= 1) selfMonth = t;
    cumE += E; cumB += burn;
    rows.push({ t, N, cov: cov(N), F, Ev: E * P, usd, E, P, R, perDev, burn });
    const Nstar = pool / (OPEX + hw / TARGET_PAYBACK); // hosts keep joining while a device pays back within 24 months
    N = Math.max(0, N + ADJUST * (Nstar - N));
  }
  return { rows, selfMonth, cumE, cumB };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let decay = "0", shock = "fixed", mode = "bme";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("DePIN 经济模拟器：Harbor 之风的 48 个月", "DePIN economy simulator: 48 months of Harbor Winds")}</div>
    <div class="demo-grid">
      ${slider("dp-e", T("上线时每月排放（HBR）", "Emissions per month at launch (HBR)"), 50000, 1000000, 10000, 250000)}
      ${slider("dp-p", T("HBR 价格（示意输入，不是预测）", "HBR price (illustrative input, not a forecast)"), 0.005, 0.05, 0.001, 0.02)}
      ${slider("dp-f", T("上线时客户每月付费（美元）", "Customer fees per month at launch (USD)"), 0, 5000, 100, 600)}
      ${slider("dp-g", T("潜在需求每月增长", "Growth of potential demand per month"), 0, 0.12, 0.005, 0.05)}
      ${slider("dp-hw", T("一个传感器的硬件成本（美元）", "Hardware cost per sensor (USD)"), 50, 500, 10, 120)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("排放递减", "Emission decay")}</span>
      ${seg("dp-dec", [["0", T("固定", "flat")], ["0.293", T("每两年减半", "halve every 2 years")], ["0.5", T("每年减半", "halve every year")]], decay)}</div>
    <div class="demo-row"><span class="demo-label">${T("价格情景", "Price scenario")}</span>
      ${seg("dp-shock", [["fixed", T("价格不变", "price held fixed")], ["half", T("第 18 个月价格减半", "price halves at month 18")]], shock)}</div>
    <div class="demo-row"><span class="demo-label">${T("怎样付给传感器主人", "How hosts are paid")}</span>
      ${seg("dp-mode", [["bme", T("只发 HBR（费用全部燃烧）", "HBR only (all fees burned)")], ["hybrid", T("HBR + 70% 收入付 USDC", "HBR + 70% of revenue in USDC")], ["usdc", T("只从收入付 USDC", "USDC from revenue only")]], mode)}</div>
    <div class="dp-stats"></div>
    <div class="dp-math"></div>
    <div class="dp-chart1"></div>
    <div class="dp-chart2"></div>
    <p class="demo-meta">${T("模型（简化，模拟）：500 个传感器起步；当一个传感器 24 个月内能回本时，新主人加入，否则有人离开（每月向目标数移动 15%）；覆盖率 = 1 − e^(−N/800)；客户需求 = 潜在需求 × 覆盖率；每台设备每月运行成本 2 美元。", "Model (simplified, simulated): 500 sensors at launch; new hosts join while a sensor pays back within 24 months and some leave otherwise (15% of the gap per month); coverage = 1 − e^(−N/800); customer demand = potential demand × coverage; running cost $2 per device per month.")}</p>
    <p class="demo-tip">${T("试试：选“第 18 个月价格减半”——这是一个情景，不是预测——看设备离开、覆盖缩小、费用跟着下降：飞轮倒转。再选“只从收入付 USDC”：没有补贴，网络在需求到来之前就萎缩了。把需求增长调到 2%，补贴比率永远降不到 1。", "Try it: pick “price halves at month 18” — a scenario, not a forecast — and watch hosts leave, coverage shrink and fees fall with it: the flywheel in reverse. Then pick “USDC from revenue only”: with no subsidy the network shrinks before demand arrives. Set demand growth to 2% and the subsidy ratio never falls below 1.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const usd = (x) => "$" + fmt(x, 3);
  const draw = () => {
    const r = simulate({ E0: vals["dp-e"], decay: +decay, P0: vals["dp-p"], shock: shock === "half", g: vals["dp-g"], F0: vals["dp-f"], hw: vals["dp-hw"], mode });
    const L = r.rows[r.rows.length - 1], S = r.rows[0];
    const payback0 = S.perDev > OPEX ? vals["dp-hw"] / (S.perDev - OPEX) : Infinity;
    const net = r.cumE - r.cumB;
    $(".dp-stats").innerHTML = stats([
      [T("第 48 个月设备数（起步 500）", "Devices at month 48 (launch: 500)"), fmt(L.N, 3), L.N >= N0 ? "pos" : "neg"],
      [T("覆盖率", "Coverage"), `${(100 * S.cov).toFixed(0)}% → ${(100 * L.cov).toFixed(0)}%`],
      [T("第 48 个月客户付费", "Fees at month 48"), usd(L.F) + T("/月", "/mo")],
      [T("补贴比率（起步 → 第 48 个月）", "Subsidy ratio (launch → month 48)"), `${isFinite(S.R) ? S.R.toFixed(1) : "∞"} → ${isFinite(L.R) ? L.R.toFixed(2) : "∞"}`, L.R <= 1 ? "pos" : "neg"],
      [T("首次自给自足（R ≤ 1）", "First self-funded month (R ≤ 1)"), r.selfMonth === null ? T("48 个月内没有", "not within 48 months") : (mode === "usdc" ? T("从第 0 个月（没有补贴）", "month 0 (no subsidy at all)") : T("第 ", "month ") + r.selfMonth + T(" 个月", "")), "acc"],
      [T("起步时回本期", "Payback at launch"), isFinite(payback0) ? payback0.toFixed(1) + T(" 个月", " months") : T("永远回不了本", "never")],
      [T("48 个月 HBR 净增发（排放 − 燃烧）· 年均占上限", "Net new HBR over 48 months (minted − burned) · yearly % of max supply"), `${(net < 0 ? "−" : "+") + fmt(Math.abs(net), 3)} · ${(100 * D.inflationRate(net / 4, 100_000_000)).toFixed(1)}%${T("/年", "/yr")}`, net > 0 ? "neg" : "pos"],
    ]);
    const n = (x) => D.fmtNum(Math.round(x)).replace(/,/g, "{,}");
    $(".dp-math").innerHTML = mathLine(String.raw`R_{\text{sub}}(48) = \frac{E \times P}{F} = \frac{${n(L.E)} \times ${L.P.toFixed(3)}}{${n(L.F)}} = ${isFinite(L.R) ? L.R.toFixed(2) : "\\infty"}`);
    const pts = (k) => r.rows.map((x) => [x.t, x[k]]);
    const series = [
      { points: pts("Ev"), cls: 2, label: T("排放奖励的美元价值 E·P", "rewards in new HBR, E·P ($)") },
      { points: pts("F"), cls: 3, label: T("客户付费 F", "customer fees F ($)") },
    ];
    if (mode !== "bme") series.push({ points: pts("usd"), cls: 0, dashed: true, label: T("以 USDC 付给主人", "USDC paid to hosts") });
    $(".dp-chart1").innerHTML = lineChart({
      series, xmin: 0, xmax: 48, ymin: 0, xstep: 6,
      markers: [...(r.selfMonth !== null && mode !== "usdc" ? [{ x: r.selfMonth, label: "R = 1" }] : []), ...(shock === "half" ? [{ x: 18, label: T("价格减半", "price halves") }] : [])],
      xlabel: T("月份", "month"), ylabel: T("美元/月", "USD per month"), yfmt: (y) => "$" + fmt(y, 3),
    });
    $(".dp-chart2").innerHTML = lineChart({
      series: [{ points: pts("N"), cls: 1, label: T("传感器数量", "sensors in the network") }],
      xmin: 0, xmax: 48, ymin: 0, xstep: 6, H: 200, hlines: [{ y: N0, label: T("起步 500", "launch 500") }],
      xlabel: T("月份", "month"), yfmt: (y) => fmt(y, 3),
    });
  };
  bindSliders(root, {
    "dp-e": (v) => fmt(v, 4) + " HBR", "dp-p": (v) => "$" + (+v).toFixed(3), "dp-f": (v) => "$" + fmt(v, 4),
    "dp-g": (v) => (100 * v).toFixed(1) + "%", "dp-hw": (v) => "$" + v,
  }, (v) => { vals = v; draw(); });
  onSeg(root, "dp-dec", (v) => { decay = v; draw(); });
  onSeg(root, "dp-shock", (v) => { shock = v; draw(); });
  onSeg(root, "dp-mode", (v) => { mode = v; draw(); });
}
