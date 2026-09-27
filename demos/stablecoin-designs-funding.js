// stablecoin-designs-funding — the synthetic-dollar trade behind Ethena's USDe: hold spot ETH, short the same amount in perps.
// The pair's value ignores the ETH price; its income is funding (+ staking on liquid-staked ETH) on the hedged part plus the yield on
// the stable part; the whole backing's income goes to the fraction of USDe staked as sUSDe. Funding and staking use _defi.js.
// Backing $4.95B and reserve fund $62.1M are 27 Sep 2026 figures; the mix, costs and staked share are illustrative inputs.
import * as D from "./_defi.js";
import { range } from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const BACKING = 4.95e9, RESERVE = 62.1e6;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("合成美元：现货 + 永续空单，收益从哪来", "A synthetic dollar: spot + short perp, and where the yield comes from")}</div>
    <div class="demo-grid">
      ${slider("sdf-f", T("资金费率（每 8 小时，%）", "Funding rate (% per 8 h)"), -0.03, 0.05, 0.0025, 0.01)}
      ${slider("sdf-move", T("ETH 价格变动", "ETH price move"), -50, 50, 5, -30)}
      ${slider("sdf-h", T("对冲部分占支撑资产比例", "Hedged share of the backing"), 0, 100, 5, 50)}
      ${slider("sdf-ys", T("稳定资产部分的收益率（年化 %）", "Yield on the stable part (% a year)"), 0, 6, 0.1, 3.6)}
      ${slider("sdf-k", T("质押成 sUSDe 的比例", "Share of USDe staked as sUSDe"), 10, 100, 1, 100)}
    </div>
    <div class="sdf-pair"></div>
    <div class="sdf-math"></div>
    <div class="sdf-stats"></div>
    <div class="sdf-chart"></div>
    <p class="demo-meta">${T("假设：对冲部分的一半是流动性质押 ETH，按 4,340 万 ETH 质押量下的共识层年化 2.525% 计（_defi.ethStakingAPR）；交易所与托管成本按对冲部分每年 0.3% 计（示意）。储备基金 6,210 万美元、支撑资产 49.5 亿美元为 2026 年 9 月 27 日数字。", "Assumptions: half the hedged part is liquid-staked ETH earning the 2.525% consensus-layer APR at 43.4M ETH staked (_defi.ethStakingAPR); exchange and custody costs 0.3% a year of the hedged part (illustrative). Reserve fund $62.1M and backing $4.95B as of 27 Sep 2026.")}</p>
    <p class="demo-tip">${T("试试：拖动 ETH 价格——现货和空单的盈亏正好抵消；再把资金费率拖到负值：支撑资产收益率转负时，sUSDe 的奖励停在 0（它从不为负），亏空由储备基金来付——看它能撑几天。把质押比例调低，质押者分到的收益被放大，而储备基金承担的风险一分不少。", "Try it: drag the ETH price — the spot and the short cancel exactly. Then drag funding below zero: when the backing yield turns negative, sUSDe rewards stop at zero (they are never negative) and the reserve fund pays the shortfall — see how many days it lasts. Lower the staked share: stakers' yield is amplified, while the reserve fund's risk stays the same.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const f = vals["sdf-f"] / 100, h = vals["sdf-h"] / 100, ys = vals["sdf-ys"] / 100, k = vals["sdf-k"] / 100, mv = vals["sdf-move"] / 100;
    const stake = D.ethStakingAPR(43.4e6), cost = 0.003;
    const backingYield = (fr) => h * (D.fundingAPR(fr, 3) + 0.5 * stake - cost) + (1 - h) * ys;
    // sUSDe rewards are discretionary and never negative: a negative backing yield is a shortfall the reserve fund must cover
    const Y = backingYield(f), apy = Math.max(0, Y) / k, F = D.fundingAPR(f, 3);
    // one hedged unit: 10 ETH at $2,700, spot + short
    const P1 = 2700 * (1 + mv), spot = 10 * P1, short = D.perpPnl({ entry: 2700, mark: P1, size: 10, side: "short" }).pnl;
    $(".sdf-pair").innerHTML = `<table><thead><tr><th>${T("10 ETH 的对冲单元", "One hedged unit of 10 ETH")}</th><th>${T("开仓", "at entry")}</th><th>ETH ${mv >= 0 ? "+" : "−"}${Math.abs(mv * 100).toFixed(0)}%</th></tr></thead><tbody>
      <tr><td>${T("现货 ETH 市值", "spot ETH value")}</td><td>${D.fmtUsd(27000, 0)}</td><td>${D.fmtUsd(spot, 0)}</td></tr>
      <tr><td>${T("永续空单盈亏", "short perp P&amp;L")}</td><td>${D.fmtUsd(0, 0)}</td><td>${D.fmtUsd(short, 0)}</td></tr>
      <tr class="hl"><td>${T("合计", "total")}</td><td>${D.fmtUsd(27000, 0)}</td><td>${D.fmtUsd(spot + short, 0)}</td></tr></tbody></table>`;
    $(".sdf-math").innerHTML = mathLine(String.raw`\begin{aligned} Y &= h\,(F + \tfrac12\,y_{\text{stake}} - c) + (1 - h)\,y_s \\ &= ${h.toFixed(2)} \times ${((F + 0.5 * stake - 0.003) * 100).toFixed(2)}\% + ${(1 - h).toFixed(2)} \times ${(ys * 100).toFixed(1)}\% = ${(Y * 100).toFixed(2)}\% \\ \mathrm{APY}_{\text{sUSDe}} &\approx \frac{\max(0,\, Y)}{${k.toFixed(2)}} = ${(apy * 100).toFixed(2)}\% \end{aligned}`);
    const shortfall = Y < 0 ? (-Y * BACKING) / 365 : 0; // dollars per day the reserve fund must pay
    $(".sdf-stats").innerHTML = stats([
      [T("资金费（年化，单利）", "Funding, annualized (simple)"), (F * 100).toFixed(2) + "%", F >= 0 ? "pos" : "neg"],
      [T("支撑资产收益率", "Backing yield"), (Y * 100).toFixed(2) + "%", Y >= 0 ? "" : "neg"],
      [T("sUSDe 年化（不低于 0）", "sUSDe APY (floored at 0)"), (apy * 100).toFixed(2) + "%", apy > 0 ? "acc" : ""],
      [T("每天的亏空", "Shortfall per day"), shortfall ? D.fmtUsd(shortfall / 1e6, 2) + "M" : "—", shortfall ? "neg" : ""],
      [T("储备基金能撑", "Reserve fund lasts"), shortfall ? `${(RESERVE / shortfall).toFixed(0)} ${T("天", "days")}` : "—", shortfall ? "neg" : ""],
    ]);
    const grid = range(-0.0003, 0.0005, 81);
    $(".sdf-chart").innerHTML = lineChart({
      series: [
        { points: grid.map((fr) => [fr * 100, backingYield(fr) * 100]), cls: 5, dashed: true, label: T("支撑资产收益率（%）", "backing yield (%)") },
        { points: grid.map((fr) => [fr * 100, (Math.max(0, backingYield(fr)) / k) * 100]), cls: 0, label: T("sUSDe 年化（%）", "sUSDe APY (%)") },
      ],
      xmin: -0.03, xmax: 0.05, xlabel: T("资金费率（每 8 小时，%）", "funding rate (% per 8 h)"), ylabel: "%",
      xfmt: (v) => v.toFixed(2), yfmt: (v) => fmt(v, 3),
      hlines: [{ y: 0, label: "0" }], markers: [{ x: 0.01, label: T("基准 0.01%", "baseline 0.01%") }],
      points: [{ x: f * 100, y: apy * 100, cls: apy > 0 ? 3 : 2 }],
    });
  };
  bindSliders(root, { "sdf-f": (v) => (+v).toFixed(4) + "%", "sdf-move": (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}%`, "sdf-h": (v) => `${v}%`, "sdf-ys": (v) => (+v).toFixed(1) + "%", "sdf-k": (v) => `${v}%` }, (v) => { vals = v; draw(); });
}
