// depin-bme — burn-and-mint equilibrium: ΔS = E − F/P, P* = F/E, subsidy ratio E·P/F (Harbor Winds defaults).
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, meters, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("燃烧与铸造均衡：供应量在哪里掉头？", "Burn-and-mint equilibrium: where does supply turn around?")}</div>
    <div class="demo-grid">
      ${slider("dbm-e", T("每月铸造 E（HBR，付给运营者）", "Minted per month E (HBR, paid to operators)"), 50000, 1000000, 10000, 250000)}
      ${slider("dbm-f", T("客户每月支付 F（美元，按美元价格买额度）", "Customer fees per month F (USD, credits bought at dollar prices)"), 0, 20000, 100, 600)}
      ${slider("dbm-p", T("代币价格 P（示意，你设定的输入，不是预测）", "Token price P (illustrative input, not a forecast)"), 0.002, 0.1, 0.001, 0.02)}
    </div>
    <div class="dbm-stats"></div>
    <div class="dbm-bars"></div>
    <div class="dbm-math"></div>
    <div class="dbm-chart"></div>
    <p class="demo-tip">${T("试试：把费用拖到 5,000 美元——燃烧追上铸造，供应量停止增长。再把价格往上拖：同样的美元费用烧掉的代币更少，供应量又开始增长。价格越高，补贴比率越差。", "Try it: drag the fees to $5,000 — the burn catches up with the mint and supply stops growing. Then raise the price: the same dollar fees burn fewer tokens and supply grows again. A higher price makes the subsidy ratio worse, not better.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const usd = (x) => (x < 0 ? "−$" : "$") + fmt(Math.abs(x), 4);
  const draw = (v) => {
    const E = v["dbm-e"], F = v["dbm-f"], P = v["dbm-p"];
    const B = F / P, dS = E - B, Pstar = F / E, mintUsd = E * P;
    const R = F > 0 ? mintUsd / F : Infinity;
    const infl = D.inflationRate(dS * 12, 100_000_000);
    $(".dbm-stats").innerHTML = stats([
      [T("铸造的美元价值 E·P", "Mint value E·P"), usd(mintUsd)],
      [T("烧掉的代币 B = F/P", "Tokens burned B = F/P"), fmt(B, 4) + " HBR"],
      [T("净变化 ΔS / 月", "Net change ΔS / month"), (dS >= 0 ? "+" : "−") + fmt(Math.abs(dS), 4) + " HBR", dS > 0 ? "neg" : "pos"],
      [T("补贴比率 R", "Subsidy ratio R"), isFinite(R) ? R.toFixed(2) : "∞", R > 1 ? "neg" : "pos"],
      [T("平衡价 P* = F/E", "Balance price P* = F/E"), "$" + (Pstar < 0.001 ? Pstar.toExponential(2) : Pstar.toFixed(4)), "acc"],
    ]);
    const maxTok = Math.max(E, B, 1);
    $(".dbm-bars").innerHTML = meters([
      [T("铸造（HBR）", "Minted (HBR)"), E, maxTok, 2, fmt(E, 4)],
      [T("燃烧（HBR）", "Burned (HBR)"), B, maxTok, 3, fmt(B, 4)],
    ]) + `<p class="demo-meta">${T("折合 HBR 1 亿总量的年化净变化：", "Annualised net change as a share of HBR's 100M supply: ")}${(infl >= 0 ? "+" : "−") + (Math.abs(infl) * 100).toFixed(2)}%</p>`;
    const n = (x) => D.fmtNum(Math.round(x)).replace(/,/g, "{,}");
    $(".dbm-math").innerHTML = mathLine(String.raw`\begin{aligned} \Delta S &= E - \frac{F}{P} = ${n(E)} - \frac{${n(F)}}{${P.toFixed(3)}} = ${dS < 0 ? "-" : ""}${n(Math.abs(dS))} \\ R_{\text{sub}} &= \frac{E P}{F} = ${isFinite(R) ? R.toFixed(2) : "\\infty"} \end{aligned}`);
    const fMax = Math.max(2 * mintUsd, F * 1.2, 100);
    const pts = [];
    for (let i = 0; i <= 60; i++) { const f = (fMax * i) / 60; pts.push([f, E - f / P]); }
    $(".dbm-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("净供应变化 ΔS（HBR/月）", "net supply change ΔS (HBR/month)") }],
      xmin: 0, xmax: fMax, hlines: [{ y: 0, label: T("供应不变", "supply flat") }],
      markers: [{ x: mintUsd, label: T("F = E·P（R = 1）", "F = E·P (R = 1)") }],
      points: [{ x: F, y: dS, cls: 2 }],
      xlabel: T("客户每月付费 F（美元）", "customer fees per month F (USD)"), ylabel: "HBR",
      xfmt: (x) => "$" + fmt(x, 3), yfmt: (y) => (y < 0 ? "−" : "") + fmt(Math.abs(y), 3),
    });
  };
  bindSliders(root, { "dbm-e": (v) => fmt(v, 4) + " HBR", "dbm-f": (v) => "$" + fmt(v, 4), "dbm-p": (v) => "$" + (+v).toFixed(3) }, draw);
}
