// optimistic-rollups-exit — fast-withdrawal economics: waiting d days costs the owner V·r·d/365 of forgone return;
// a liquidity provider (LP) can pay out now and wait instead, for a fee. Waiting periods per chain are from
// L2BEAT and project blogs (Sept 2026). The rate r, the LP fee and the LP's risk charge are illustrative inputs.
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const ETH_USD = 2700; // illustrative
const WAITS = {
  op: { d: 7, zh: "OP Mainnet · 约 7 天", en: "OP Mainnet · ~7 d" },
  arb: { d: 6 + 8 / 24, zh: "Arbitrum One · 6 天 8 小时", en: "Arbitrum One · 6 d 8 h" },
  base: { d: 5, zh: "Base · 5 天（单一证明）", en: "Base · 5 d (single proof)" },
  base2: { d: 1, zh: "Base · 约 1 天（两种证明一致）", en: "Base · ~1 d (both proofs agree)" },
  zk: { d: 3 / 24, zh: "ZKsync Era · 约 3 小时", en: "ZKsync Era · ~3 h" },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let wait = "base", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("快速提现的账：谁来等这几天？", "Fast-withdrawal economics: who waits out the window?")}</div>
    <div class="demo-row"><span class="demo-label">${T("等待期", "Waiting period")}</span>
      ${seg("oe-w", Object.entries(WAITS).map(([k, v]) => [k, T(v.zh, v.en)]), wait)}</div>
    <div class="demo-grid">
      ${slider("oe-v", T("提款金额（ETH）", "Withdrawal (ETH)"), 0.1, 100, 0.1, 5)}
      ${slider("oe-r", T("资金的年化机会收益 r（示意）", "Opportunity return r per year (illustrative)"), 1, 15, 0.5, 5)}
      ${slider("oe-f", T("LP 收取的费用（基点）", "LP fee (basis points)"), 1, 50, 1, 10)}
      ${slider("oe-k", T("LP 的风险成本（基点，示意）", "LP's risk charge (bps, illustrative)"), 0, 20, 1, 2)}
    </div>
    <div class="oe-stats"></div>
    <div class="oe-math"></div>
    <div class="oe-chart"></div>
    <p class="demo-tip">${T("试试：在 Base 的 5 天窗口下，5 ETH 等待的机会成本约 9 美元；LP 收 10 个基点（约 13.5 美元）就有得赚。切到“两种证明一致（约 1 天）”，保本费率从约 9 个基点降到约 3 个——证明越快，快速提现就越便宜。", "Try it: with Base's 5-day window, waiting on 5 ETH costs about $9 of forgone return, so an LP charging 10 bps (about $13.50) profits. Switch to “both proofs agree (~1 d)”: the break-even fee drops from about 9 bps to about 3 — faster proofs make fast withdrawals cheaper.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const d = WAITS[wait].d, V = vals["oe-v"], r = vals["oe-r"] / 100, fee = vals["oe-f"] / 1e4, risk = vals["oe-k"] / 1e4;
    const cap = V * r * d / 365; // ETH
    const feeEth = V * fee, riskEth = V * risk;
    const lp = feeEth - cap - riskEth;
    const breakEven = (r * d / 365 + risk) * 1e4;
    const usd = (e) => E_USD(e);
    $(".oe-stats").innerHTML = stats([
      [T("等待的机会成本", "Cost of waiting"), `${fmt(cap, 3)} ETH · ${usd(cap)}`, "acc"],
      [T("付给 LP 的费用", "Fee paid to the LP"), `${fmt(feeEth, 3)} ETH · ${usd(feeEth)}`],
      [T("LP 的利润", "LP's profit"), `${fmt(lp, 3)} ETH · ${usd(lp)}`, lp >= 0 ? "pos" : "neg"],
      [T("LP 的保本费率", "LP break-even fee"), `${breakEven.toFixed(1)} bps`, ""],
    ]);
    $(".oe-math").innerHTML = mathLine(String.raw`V \times r \times \frac{d}{365} = ${fmt(V, 3)} \times ${r.toFixed(3)} \times \frac{${fmt(d, 3)}}{365} = ${fmt(cap, 3)}\ \text{ETH}`);
    const pts = []; for (let x = 0; x <= 8.001; x += 0.1) pts.push([x, (r * x / 365 + risk) * 1e4]);
    $(".oe-chart").innerHTML = lineChart({
      series: [
        { points: pts, cls: 0, label: T("LP 保本费率（基点）", "LP break-even fee (bps)") },
        { points: [[0, vals["oe-f"]], [8, vals["oe-f"]]], cls: 5, dashed: true, label: T(`LP 实际收费：${vals["oe-f"]} 基点`, `LP's actual fee: ${vals["oe-f"]} bps`) },
      ],
      xmin: 0, xmax: 8, ymin: 0,
      markers: [{ x: 1, label: T("Base 双证明", "Base 2 proofs") }, { x: 5, label: "Base" }, { x: 6 + 8 / 24, label: "Arb" }, { x: 7, label: "OP" }],
      points: [{ x: d, y: breakEven, cls: lp >= 0 ? 3 : 2 }],
      xlabel: T("等待天数 d", "waiting days d"), ylabel: T("基点", "bps"),
    });
  };
  const E_USD = (e) => (e < 0 ? "−$" : "$") + Math.abs(e * ETH_USD).toFixed(2);
  bindSliders(root, { "oe-v": (v) => `${(+v).toFixed(1)} ETH`, "oe-r": (v) => `${v}%`, "oe-f": (v) => `${v} bps`, "oe-k": (v) => `${v} bps` }, (v) => { vals = v; draw(); });
  onSeg(root, "oe-w", (v) => { wait = v; draw(); });
}
