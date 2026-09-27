// account-abstraction-paymaster — Harbor's gas-sponsorship budget B = U × n × g × p, with the gas-price regimes from the
// fact sheet (Base ≈ 0.006 gwei on 2026-09-27; a quiet L1 ≈ 0.1 gwei; the 2021 L1 peaks ≈ 50 gwei). ETH price is illustrative.
import { lineChart, slider, bindSliders, stats, mathLine, seg, onSeg, fmt } from "./_viz.js";

const ETH_USD = 2700; // illustrative, late-Sept-2026 level — not a forecast
const REGIMES = { base: 0.006, l1: 0.1, peak: 50 };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let regime = "base", vals = {};

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("代付方预算：Harbor 每月要为玩家付多少 Gas？", "Paymaster budget: how much gas does Harbor sponsor per month?")}</div>
    <div class="demo-row">${seg("ap-r", [["base", T("Base（约 0.006 gwei）", "Base (≈ 0.006 gwei)")], ["l1", T("L1 清闲时（约 0.1 gwei）", "quiet L1 (≈ 0.1 gwei)")], ["peak", T("L1 2021 高峰（约 50 gwei）", "L1 2021 peak (≈ 50 gwei)")]], regime)}</div>
    <div class="demo-grid">
      ${slider("ap-u", T("玩家数 U", "Players U"), 100, 20000, 100, 5000)}
      ${slider("ap-n", T("每人每月操作数 n", "Operations per player per month n"), 1, 100, 1, 20)}
      ${slider("ap-g", T("每个操作的 Gas g", "Gas per operation g"), 50000, 400000, 5000, 150000)}
    </div>
    <div class="ap-stats"></div>
    <div class="ap-math"></div>
    <div class="ap-chart"></div>
    <p class="demo-tip">${T("看什么：在 Base 上，5,000 名玩家每人每月 20 个操作，一个月只要几百美元（按示意价 ETH 2,700 美元）；同样的账单放到 2021 年高峰期的 L1 上会贵几千倍。代付方替所有通过规则的人付钱，所以要给每个账户设上限，或者要求 Harbor 服务器签名放行。", "What to notice: on Base, 5,000 players doing 20 operations a month cost a few hundred dollars (at an illustrative ETH price of $2,700); the same bill on L1 at 2021's peak would be thousands of times larger. A paymaster pays for anyone who passes its rules, so cap each account or require a signature from Harbor's server.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const U = vals["ap-u"], n = vals["ap-n"], g = vals["ap-g"], p = REGIMES[regime];
    const gasTotal = U * n * g, eth = gasTotal * p * 1e-9, usd = eth * ETH_USD;
    const perPlayer = usd / U, perOp = usd / (U * n);
    $(".ap-stats").innerHTML = stats([
      [T("每月 Gas", "gas per month"), fmt(gasTotal, 3)],
      [T("每月 ETH", "ETH per month"), eth < 0.01 ? eth.toFixed(5) : eth.toFixed(3), "acc"],
      [T("每月美元（示意）", "USD per month (illustrative)"), "$" + (usd < 100 ? usd.toFixed(2) : Math.round(usd).toLocaleString("en-US")), usd > 10000 ? "neg" : "pos"],
      [T("每位玩家每月", "per player per month"), perPlayer < 0.01 ? (perPlayer * 100).toFixed(3) + "¢" : "$" + perPlayer.toFixed(2)],
      [T("每个操作", "per operation"), perOp < 0.01 ? (perOp * 100).toFixed(4) + "¢" : "$" + perOp.toFixed(3)],
    ]);
    const tNum = (x) => x.toLocaleString("en-US").replace(/,/g, "{,}");
    $(".ap-math").innerHTML = mathLine(String.raw`B = U \times n \times g \times p = ${tNum(U)} \times ${n} \times ${tNum(g)} \times ${p} \text{ gwei} = ${eth < 0.01 ? eth.toFixed(5) : eth.toFixed(3)} \text{ ETH}`);
    $(".ap-chart").innerHTML = lineChart({
      series: [
        { f: (u) => u * n * g * REGIMES.base * 1e-9 * ETH_USD, cls: 0, label: "Base 0.006 gwei" },
        { f: (u) => u * n * g * REGIMES.l1 * 1e-9 * ETH_USD, cls: 1, label: "L1 0.1 gwei" },
      ],
      xmin: 100, xmax: 20000, logY: true, ymin: 0.1, ymax: 1e8,
      xlabel: T("玩家数", "players"), ylabel: T("每月美元（示意）", "USD per month (illustrative)"),
      yfmt: (v) => "$" + fmt(v, 2), markers: [{ x: U, label: T("当前", "now") }],
      points: [{ x: U, y: Math.max(usd, 0.1), cls: regime === "l1" ? 1 : regime === "base" ? 0 : 2, label: "$" + fmt(usd, 3) }],
    });
  };
  onSeg(root, "ap-r", (v) => { regime = v; draw(); });
  bindSliders(root, { "ap-u": (v) => (+v).toLocaleString("en-US"), "ap-n": (v) => String(v), "ap-g": (v) => (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
}
