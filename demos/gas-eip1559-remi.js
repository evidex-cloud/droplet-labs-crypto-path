// gas-eip1559-remi — what Remi actually paid: the signed caps (maxFee 0.012 gwei, tip 0.001 gwei, 21,000 gas) against
// the base fee of the block that includes the transaction. Exact fee arithmetic from _evm.effectiveGasPrice / txCostWei.
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, meters, mathLine, fmt, texNum } from "./_viz.js";

const ETH_USD = 2700; // illustrative price
const GAS = 21000;
const snap = (v) => Number((10 ** v).toPrecision(3)); // log-slider position → base fee in gwei

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let quote = "signed", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("雷米到底付了多少？签名里的上限 vs 区块的基础费", "What did Remi actually pay? The signed caps vs the block's base fee")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-bf="-2.30103">${T("Base 现在（0.005 gwei）", "Base now (0.005 gwei)")}</button>
      <button type="button" class="demo-btn" data-bf="-1.19382">${T("以太坊 L1 现在（0.064 gwei）", "Ethereum L1 now (0.064 gwei)")}</button>
      <button type="button" class="demo-btn" data-bf="1.69897">${T("L1 高峰（50 gwei）", "L1 at a peak (50 gwei)")}</button></div>
    ${slider("gr-bf", T("出块时的基础费 b（对数刻度）", "Base fee b when the block is built (log scale)"), -3, 2, 0.001, -2.30103)}
    <div class="demo-row"><span class="demo-label">${T("雷米的费用设置", "Remi's fee settings")}</span>
      ${seg("gr-q", [["signed", T("已签名：maxFee 0.012、小费 0.001 gwei", "as signed: maxFee 0.012, tip 0.001 gwei")], ["requote", T("钱包按当前行情重报：maxFee = 2b + 小费", "wallet re-quotes: maxFee = 2b + tip")]], quote)}</div>
    <div class="gr-stats"></div>
    <div class="gr-meters"></div>
    <div class="gr-math"></div>
    <p class="demo-meta">${T("Gas 固定为 21,000（纯 ETH 转账）。美元按示意价 1 ETH = 2,700 美元换算。L2 上另有一小笔 L1 数据费，这里没有计入（见 Rollup 一课）。", "Gas is fixed at 21,000 (a plain ETH transfer). Dollars use an illustrative $2,700 per ETH. On an L2 a small L1 data fee comes on top and is not included here (see the rollups lesson).")}</p>
    <p class="demo-tip">${T("试试：在 Base 现在的基础费下，雷米只付 b + 0.001 gwei，签名里 0.012 gwei 的上限大半用不上；把基础费拖过 0.012 gwei，这笔已签名的交易就无法上链——只能换一个更高的 maxFee 重新签名。", "Try it: at Base's current base fee Remi pays only b + 0.001 gwei and most of the signed 0.012 gwei cap goes unused; drag the base fee past 0.012 gwei and the signed transaction cannot be included — Remi must re-sign with a higher maxFee.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const bGwei = snap(vals["gr-bf"]); // 3 significant digits, so the presets land exactly on 0.005 / 0.064 / 50 gwei
    const baseFee = BigInt(Math.round(bGwei * 1e9));
    const tip = 1000000n;
    const maxFee = quote === "signed" ? 12000000n : 2n * baseFee + tip;
    const eg = V.effectiveGasPrice({ baseFee, maxFeePerGas: maxFee, maxPriorityFeePerGas: tip });
    const gw = (w) => Number(w) / 1e9;
    if (!eg.valid) {
      $(".gr-stats").innerHTML = stats([[T("状态", "Status"), T("无法上链：maxFee < 基础费", "not includable: maxFee < base fee"), "neg"], [T("基础费", "Base fee"), `${fmt(bGwei)} gwei`], ["maxFee", `${fmt(gw(maxFee))} gwei`]]);
      $(".gr-meters").innerHTML = "";
      $(".gr-math").innerHTML = mathLine(String.raw`\text{maxFee} = ${texNum(gw(maxFee))} < b = ${texNum(bGwei)}\ \text{gwei} \;\Rightarrow\; \text{${T("等待或重新签名", "wait, or re-sign")}}`);
      return;
    }
    const c = V.txCostWei(GAS, { baseFee, maxFeePerGas: maxFee, maxPriorityFeePerGas: tip });
    const maxCost = BigInt(GAS) * maxFee;
    const unused = maxCost - c.total;
    const eth = (w) => Number(w) / 1e18, usd = (w) => eth(w) * ETH_USD;
    const amount = (w) => (w < 10n ** 14n ? `${(Number(w) / 1e9).toLocaleString("en-US", { maximumSignificantDigits: 4 })} gwei` : `${+(Number(w) / 1e18).toPrecision(3)} ETH`);
    const money = (w) => `${amount(w)} ≈ ${usd(w) < 0.01 ? "$" + usd(w).toFixed(5) : E.fmtUsd(usd(w))}`;
    $(".gr-stats").innerHTML = stats([
      [T("实际单价", "Effective price"), `${fmt(gw(eg.price), 4)} gwei`, "acc"],
      [T("实付", "Paid"), money(c.total)],
      [T("其中基础费部分（L1 上燃烧）", "base-fee part (burned on L1)"), money(c.burned), "neg"],
      [T("其中小费", "of which tip"), money(c.tipTotal), "pos"],
      [T("上限里没用上的", "Unused part of the cap"), money(unused)],
    ]);
    const total = Number(maxCost);
    $(".gr-meters").innerHTML = meters([
      [T("基础费 g·b", "base fee g·b"), Number(c.burned), total, 2, fmt(gw(c.burned)) + " gwei"],
      [T("小费 g·τ", "tip g·τ"), Number(c.tipTotal), total, 3, fmt(gw(c.tipTotal)) + " gwei"],
      [T("退还（从未扣）", "never charged"), Number(unused), total, 5, fmt(gw(unused)) + " gwei"],
    ]);
    $(".gr-math").innerHTML = mathLine(String.raw`p = \min(${texNum(gw(maxFee), 4)},\ ${texNum(bGwei, 4)} + 0.001) = ${texNum(gw(eg.price), 4)}\ \text{gwei};\quad ${GAS.toLocaleString("en-US").replace(",", "{,}")} \times ${texNum(gw(eg.price), 4)} = ${texNum(gw(c.total), 4)}\ \text{gwei}`);
  };
  bindSliders(root, { "gr-bf": (v) => fmt(snap(v), 3) + " gwei" }, (v) => { vals = v; draw(); });
  onSeg(root, "gr-q", (v) => { quote = v; draw(); });
  root.querySelectorAll("[data-bf]").forEach((b) => b.addEventListener("click", () => {
    const el = $("#gr-bf"); el.value = b.dataset.bf; el.dispatchEvent(new el.ownerDocument.defaultView.Event("input", { bubbles: true }));
  }));
}
