// first-transaction-fees — fee = gas used × (base fee + tip), capped by maxFeePerGas. Compare Remi's transfer and Sam's
// USDC payment on Base, on a quiet Ethereum L1 (Sept 2026) and at a 2021/2024-style peak. Exact wei arithmetic via _evm.
import * as V from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, barChart, mathLine, fmt, texNum } from "./_viz.js";

const ETH_USD = 2700; // illustrative
const ethStr = (x) => x.toFixed(Math.min(12, Math.max(2, 2 - Math.floor(Math.log10(x))))).replace(/0+$/, "").replace(/\.$/, "");
const snap = (v) => Number((10 ** v).toPrecision(3));
const REGIMES = {
  base: { b: 0.005, tip: 0.001 },
  l1: { b: 0.064, tip: 0.01 },
  peak: { b: 50, tip: 2 },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let gas = 21000, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("手续费计算器：Gas × (基础费 + 小费)", "Fee calculator: gas × (base fee + tip)")}</div>
    <div class="demo-row"><span class="demo-label">${T("交易", "Transaction")}</span>
      ${seg("ftf-g", [[21000, T("纯 ETH 转账 21,000", "plain ETH transfer 21,000")], [50000, T("USDC 转账 约 50,000", "USDC transfer ~50,000")]], gas)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-r="base">${T("Base（示意 0.005 + 0.001）", "Base (illustrative 0.005 + 0.001)")}</button>
      <button type="button" class="demo-btn" data-r="l1">${T("L1 平静期（0.064 + 0.01）", "Quiet L1 (0.064 + 0.01)")}</button>
      <button type="button" class="demo-btn" data-r="peak">${T("L1 高峰（50 + 2）", "L1 peak (50 + 2)")}</button>
    </div>
    <div class="demo-grid">
      ${slider("ftf-b", T("基础费 b（gwei，对数刻度）", "Base fee b (gwei, log scale)"), -3, 2, 0.001, -2.30103)}
      ${slider("ftf-t", T("小费 τ（gwei，对数刻度）", "Tip τ (gwei, log scale)"), -3, 1, 0.001, -3)}
    </div>
    <div class="ftf-stats"></div>
    <div class="ftf-math"></div>
    <div class="ftf-chart"></div>
    <p class="demo-meta">${T("美元按示意价 1 ETH = 2,700 美元。L1 数值为 2026 年 9 月 27 日的中位基础费；高峰值用于对照 2021 与 2024 年的行情。L2 上另有很小的一笔 L1 数据费，这里没有计入。", "Dollars at an illustrative $2,700 per ETH. The quiet-L1 base fee is the median of Sept 27, 2026; the peak is for comparison with 2021 and 2024. On an L2 a very small L1 data fee comes on top and is not included.")}</p>
    <p class="demo-tip">${T("试试：点三个预设，看同一笔 21,000 Gas 的转账从约 0.0003 美元跳到约 3 美元；手续费只跟 Gas 和单价有关，跟转多少钱无关。", "Try it: click the three presets and watch the same 21,000-gas transfer jump from about $0.0003 to about $3; the fee depends on gas and price, not on how much money moves.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const usd = (gwei) => gwei * 1e-9 * ETH_USD;
  const money = (gwei) => { const u = usd(gwei); return u < 0.01 ? "$" + u.toPrecision(2) : "$" + u.toFixed(2); };

  const draw = () => {
    const b = snap(vals["ftf-b"]), t = snap(vals["ftf-t"]);
    const c = V.txCostWei(gas, { baseFee: BigInt(Math.round(b * 1e9)), maxFeePerGas: BigInt(Math.round((b + t) * 1e9)), maxPriorityFeePerGas: BigInt(Math.round(t * 1e9)) });
    const feeGwei = Number(c.total) / 1e9;
    $(".ftf-stats").innerHTML = stats([
      [T("单价 b + τ", "price b + τ"), `${fmt(b + t, 4)} gwei`],
      [T("手续费", "fee"), `${feeGwei.toLocaleString("en-US", { maximumSignificantDigits: 5 })} gwei`, "acc"],
      [T("折合", "in ETH"), `${ethStr(feeGwei * 1e-9)} ETH`],
      [T("折合美元", "in dollars"), money(feeGwei), feeGwei * 1e-9 * ETH_USD > 1 ? "neg" : "pos"],
    ]);
    $(".ftf-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{${T("手续费", "fee")}} &= ${gas.toLocaleString("en-US").replace(",", "{,}")} \times (${texNum(b, 4)} + ${texNum(t, 4)})\ \text{gwei} \\ &= ${texNum(feeGwei, 5)}\ \text{gwei} \approx \$${texNum(usd(feeGwei), 3)} \end{aligned}`);
    const bars = Object.entries(REGIMES).map(([k, r]) => ({ label: { base: "Base", l1: T("L1 平静", "L1 quiet"), peak: T("L1 高峰", "L1 peak") }[k], value: Math.log10(usd(gas * (r.b + r.tip))) + 5, cls: k === "base" ? 0 : k === "l1" ? 1 : 2 }));
    bars.push({ label: T("当前设置", "current"), value: Math.log10(usd(feeGwei)) + 5, cls: 4 });
    $(".ftf-chart").innerHTML = barChart({ bars, ymin: 0, ymax: 7, yfmt: (v) => { const u = 10 ** (v - 5); return "$" + (u >= 0.01 ? fmt(u, 2) : u.toFixed(Math.round(5 - v))); }, xlabel: T("同一笔交易的手续费（对数刻度）", "fee for the same transaction (log scale)") });
  };
  bindSliders(root, { "ftf-b": (v) => fmt(snap(v), 3) + " gwei", "ftf-t": (v) => fmt(snap(v), 3) + " gwei" }, (v) => { vals = v; draw(); });
  onSeg(root, "ftf-g", (v) => { gas = +v; draw(); });
  root.querySelectorAll("[data-r]").forEach((btn) => btn.addEventListener("click", () => {
    const r = REGIMES[btn.dataset.r];
    for (const [id, x] of [["ftf-b", r.b], ["ftf-t", r.tip]]) { const el = $("#" + id); el.value = String(Math.log10(x)); }
    const el = $("#ftf-b"); el.dispatchEvent(new el.ownerDocument.defaultView.Event("input", { bubbles: true }));
  }));
}
