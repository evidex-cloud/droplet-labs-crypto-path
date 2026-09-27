// staking-economics — staking calculator. Ideal consensus issuance K·√N and yield K/√N (ethAnnualIssuance / ethStakingAPR in
// _defi.js), an uptime adjustment r(u) ≈ APR·(u − 40/64·(1 − u)), an execution-layer add-on (tips + MEV, an illustrative input),
// a pool/operator fee, the EIP-1559 burn at a chosen average base fee, and dilution for non-stakers (stakingDilution).
// Supply and the 30M-gas average block are September 2026 figures; prices are illustrative, not forecasts.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const SUPPLY = 122_078_724;     // ETH, ultrasound.money, 2026-09-27
const GAS_PER_BLOCK = 30e6;     // average gas used (half of the 60M limit)
const SLOTS_PER_YEAR = 7200 * 365.25;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("质押计算器：收益、稀释与供应", "Staking calculator: yield, dilution and supply")}</div>
    <div class="demo-grid">
      ${slider("se-n", T("全网质押总量 N（百万 ETH）", "Total staked N (million ETH)"), 5, 122, 0.1, 43.4)}
      ${slider("se-s", T("你的质押（ETH，单个验证者最多 2,048）", "Your stake (ETH, one validator holds up to 2,048)"), 1, 2048, 1, 32)}
      ${slider("se-u", T("在线率 u", "Uptime u"), 50, 100, 0.5, 99)}
      ${slider("se-el", T("执行层收入：小费 + MEV（百分点，示意）", "Execution-layer add-on: tips + MEV (percentage points, illustrative)"), 0, 1, 0.01, 0.1)}
      ${slider("se-fee", T("质押池 / 运营者抽成", "Pool or operator fee"), 0, 25, 0.5, 0)}
      ${slider("se-bf", T("平均基础费（gwei，对数刻度）", "Average base fee (gwei, log scale)"), -2, 1.5, 0.01, -0.71)}
      ${slider("se-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 500, 10000, 50, 2700)}
    </div>
    <div class="se-stats"></div>
    <div class="se-math"></div>
    <div class="se-chart"></div>
    <div class="se-supply"></div>
    <p class="demo-tip">${T("试试：把 N 从 43.4M 拖到 100M，收益率从约 2.5% 降到约 1.7%，但每年新增的 ETH 反而更多；把你的质押设成 10 ETH 会看到“单独运行验证者需要 32 ETH”；把基础费拖到约 13.6 gwei，燃烧才追上发行。", "Try it: drag N from 43.4M to 100M and the yield falls from about 2.5% to about 1.7% while yearly issuance rises. Set your stake to 10 ETH to see why a solo validator needs 32. Drag the base fee to about 13.6 gwei to find where the burn catches up with issuance.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  bindSliders(root, {
    "se-n": (v) => (+v).toFixed(1) + "M", "se-s": (v) => v + " ETH", "se-u": (v) => (+v).toFixed(1) + "%", "se-el": (v) => "+" + (+v).toFixed(2) + " pp",
    "se-fee": (v) => (+v).toFixed(1) + "%", "se-bf": (v) => (10 ** v).toFixed(3) + " gwei", "se-p": (v) => "$" + fmt(+v),
  }, (v) => {
    const N = v["se-n"] * 1e6, stake = v["se-s"], u = v["se-u"] / 100, el = v["se-el"] / 100, fee = v["se-fee"] / 100;
    const baseFee = 10 ** v["se-bf"], price = v["se-p"];
    const I = D.ethAnnualIssuance(N), apr = D.ethStakingAPR(N);
    const clNet = apr * (u - (40 / 64) * (1 - u));
    const myApr = (Math.max(clNet, -1) + el) * (1 - fee);
    const eff = Math.min(Math.floor(stake), 2048);
    const myEth = eff * myApr;
    const burn = GAS_PER_BLOCK * baseFee * 1e-9 * SLOTS_PER_YEAR;
    const netInfl = (I - burn) / SUPPLY;
    const dil = D.stakingDilution({ inflation: I / SUPPLY, stakedShare: N / SUPPLY });
    $(".se-stats").innerHTML = stats([
      [T("理想共识收益率", "Ideal consensus yield"), D.fmtPct(apr, 3), "acc"],
      [T("你的净收益率", "Your net yield"), D.fmtPct(myApr, 2), myApr > 0 ? "pos" : "neg"],
      [T("你每年得到", "You earn per year"), `${myEth.toFixed(3)} ETH ≈ ${D.fmtUsd(myEth * price, 0)}`],
      [T("能否单独运行验证者", "Solo validator?"), stake >= 32 ? T("可以（≥ 32 ETH）", "yes (≥ 32 ETH)") : T("不行：需要 32 ETH，只能用质押池", "no: needs 32 ETH, use a pool"), stake >= 32 ? "pos" : "neg"],
    ]);
    $(".se-math").innerHTML = mathLine(String.raw`\begin{aligned} \mathrm{APR} &= \frac{166.3}{\sqrt{${fmt(N)}}} = ${(apr * 100).toFixed(3)}\% \\ r_{\text{CL}} &= ${(apr * 100).toFixed(3)}\% \times (${u.toFixed(3)} - 0.625 \times ${(1 - u).toFixed(3)}) \\ &= ${(clNet * 100).toFixed(3)}\% \\ r &= (r_{\text{CL}} + ${(el * 100).toFixed(2)}\%) \times (1 - ${fee.toFixed(3)}) \\ &= ${(myApr * 100).toFixed(3)}\% \end{aligned}`);
    const pts = Array.from({ length: 118 }, (_, k) => { const n = 5 + k; return [n, D.ethStakingAPR(n * 1e6) * 100]; });
    $(".se-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("理想共识收益率 166.3/√N", "ideal consensus yield 166.3/√N") }],
      xmin: 5, xmax: 122, ymin: 0, ymax: 8, H: 220,
      xlabel: T("质押总量 N（百万 ETH）", "total staked N (million ETH)"), ylabel: "%", yfmt: (y) => y + "%",
      markers: [{ x: N / 1e6, label: T("当前 N", "current N") }], points: [{ x: N / 1e6, y: apr * 100, cls: 0, label: D.fmtPct(apr, 2) }],
    });
    $(".se-supply").innerHTML = stats([
      [T("每年理想发行（参与率 100%）", "Ideal issuance per year (100% participation)"), fmt(I) + " ETH"],
      [T("每年燃烧（平均 3000 万 Gas/块）", "Burn per year (30M gas/block)"), fmt(burn) + " ETH", "neg"],
      [T("净供应变化", "Net supply change"), (netInfl >= 0 ? "+" : "") + (netInfl * 100).toFixed(2) + T("%/年", "%/yr"), netInfl > 0 ? "neg" : "pos"],
      [T("质押者 / 未质押者的实际收益（不计燃烧）", "Real yield: staker / non-staker (before burn)"), `${D.fmtPct(dil.stakerRealYield, 2)} / ${D.fmtPct(dil.holderRealYield, 2)}`],
    ]);
  });
}
