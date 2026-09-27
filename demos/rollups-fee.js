// rollups-fee — where an L2 fee goes: L2 execution (g_L2 × p_L2) plus this transaction's share of the L1 batch
// (its bytes in blobs or calldata, plus the batch's fixed carrier transaction split N ways). Gas for the token transfer
// is measured with the teaching EVM; Remi's transfer is 116 bytes signed. ETH at an illustrative $2,700.
import * as V from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, fmt, texNum } from "./_viz.js";

const ETH_USD = 2700;
const BLOB = 131072;
let TOKEN_GAS = null;
function tokenGas() {
  if (TOKEN_GAS) return TOKEN_GAS;
  const p = V.PROGRAMS.miniToken;
  const run = V.runEVM({ code: p.code, calldata: p.calldata, storage: p.storage, caller: p.caller });
  TOKEN_GAS = V.txGasUsed({ intrinsic: V.intrinsicGas({ to: V.DEFAULTS.contract, data: p.calldata }), executionGas: run.gasUsed }).gasUsed;
  return TOKEN_GAS;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const TG = tokenGas();
  let gL2 = 21000, era = "blob", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一笔 L2 手续费的构成", "What an L2 fee is made of")}</div>
    <div class="demo-row"><span class="demo-label">${T("交易", "Transaction")}</span>
      ${seg("rf-g", [["21000", T("雷米的 ETH 转账：21,000 Gas", "Remi's ETH transfer: 21,000 gas")], [String(TG), T(`代币转账：${TG.toLocaleString("en-US")} Gas`, `Token transfer: ${TG.toLocaleString("en-US")} gas`)]], "21000")}</div>
    <div class="demo-row"><span class="demo-label">${T("时代", "Era")}</span>
      ${seg("rf-era", [["blob", T("2026：数据放进 blob", "2026: data in blobs")], ["calldata", T("2023：数据放进 calldata（每字节 16 Gas）", "2023: data in calldata (16 gas per byte)")]], era)}</div>
    <div class="demo-grid">
      ${slider("rf-p2", T("L2 Gas 价格（gwei）", "L2 gas price (gwei)"), 0.001, 0.05, 0.001, 0.006)}
      ${slider("rf-s", T("每笔交易在批次里占的字节数", "Bytes per transaction in the batch"), 40, 400, 2, 116)}
      ${slider("rf-n", T("每批交易数 N（对数）", "Transactions per batch N (log)"), 0, 4, 0.01, 3.05)}
      ${slider("rf-p1", T("L1 Gas 价格（gwei，对数）", "L1 gas price (gwei, log)"), -2, 2, 0.01, -1.13)}
      ${slider("rf-bf", T("Blob 基础费（wei/blob Gas，对数）", "Blob base fee (wei per blob gas, log)"), 0, 10, 0.01, 6.59)}
    </div>
    <div class="rf-bars"></div>
    <div class="rf-stats"></div>
    <div class="rf-math"></div>
    <p class="demo-meta">${T("默认值：L2 Gas 价格 0.006 gwei（Base，2026 年 9 月 27 日）；L1 为 0.064 gwei 基础费 + 0.01 gwei 小费；blob 基础费约 390 万 wei（2026 年 9 月 27 日实测，处于 EIP-7918 的底价）。批次的固定成本按一笔 21,000 Gas 的载体交易计。默认 116 字节是雷米那笔签名交易未压缩的大小，真实批次还会再压缩（Base 平均约 146 字节/笔，含更大的交易）。ETH 按示意价 2,700 美元。", "Defaults: L2 gas price 0.006 gwei (Base, 27 Sept 2026); L1 at 0.064 gwei base fee + 0.01 gwei tip; blob base fee ≈ 3.9M wei (measured 27 Sept 2026, sitting at the EIP-7918 floor). The batch's fixed cost is one 21,000-gas carrier transaction. The default 116 bytes is Remi's signed transaction before compression; real batches compress (Base averaged ~146 bytes per transaction, bigger transactions included). ETH at an illustrative $2,700.")}</p>
    <p class="demo-tip">${T("试试：默认情况下，L1 部分只占 1% 左右——今天的 L2 手续费几乎全是 L2 自己的执行价。切到“2023：calldata”，再把 L1 Gas 拖到 30 gwei，同一笔转账的 L1 部分变成十几美分。然后把 N 拖到 1：没人跟你分摊时，固定成本全落在你头上。", "Try it: by default the L1 part is about 1% — today's L2 fee is almost all the L2's own execution price. Switch to “2023: calldata” and drag L1 gas to 30 gwei: the same transfer's L1 part becomes about fifteen cents. Then drag N to 1: with nobody to share the batch, you pay the whole fixed cost.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const p2 = vals["rf-p2"], s = vals["rf-s"], N = Math.max(1, Math.round(10 ** vals["rf-n"]));
    const p1 = 10 ** vals["rf-p1"], bf = 10 ** vals["rf-bf"];
    const exec = gL2 * p2 * 1e9; // wei
    const fixed = (21000 * p1 * 1e9) / N;
    let data, blobs = 0;
    if (era === "blob") { blobs = Math.ceil((N * s) / BLOB); data = (blobs * BLOB * bf) / N; }
    else data = 16 * s * p1 * 1e9;
    const total = exec + data + fixed;
    const usd = (w) => (w / 1e18) * ETH_USD;
    const u = (w) => { const d = usd(w); return "$" + (d >= 0.01 ? d.toFixed(4) : d >= 1e-6 ? d.toFixed(7) : d.toExponential(2)); };
    $(".rf-bars").innerHTML = meters([
      [T("L2 执行", "L2 execution"), exec, total, 0, u(exec)],
      [era === "blob" ? T("blob 数据份额", "blob data share") : T("calldata 数据份额", "calldata data share"), data, total, 2, u(data)],
      [T("批次固定成本 / N", "fixed batch cost / N"), fixed, total, 4, u(fixed)],
    ]);
    $(".rf-stats").innerHTML = stats([
      [T("总手续费", "Total fee"), u(total), "acc"],
      [T("其中 L1 部分", "of which L1"), `${((data + fixed) / total * 100).toFixed(1)}%`, (data + fixed) > exec ? "neg" : "pos"],
      [T("每批", "Per batch"), era === "blob" ? T(`${N.toLocaleString("en-US")} 笔 → ${blobs} 个 blob`, `${N.toLocaleString("en-US")} txs → ${blobs} blob(s)`) : T(`${N.toLocaleString("en-US")} 笔 → ${(N * s).toLocaleString("en-US")} 字节 calldata`, `${N.toLocaleString("en-US")} txs → ${(N * s).toLocaleString("en-US")} bytes calldata`)],
    ]);
    const nTex = N.toLocaleString("en-US").replace(/,/g, "{,}");
    const dataTex = era === "blob"
      ? String.raw`\frac{${blobs} \times 131{,}072 \times ${texNum(bf, 3)}\,\text{wei}}{${nTex}}`
      : String.raw`16 \times ${s} \times ${fmt(p1, 3)}\,\text{gwei}`;
    $(".rf-math").innerHTML = mathLine(String.raw`\text{fee} = \underbrace{${gL2.toLocaleString("en-US").replace(/,/g, "{,}")} \times ${p2.toFixed(3)}\,\text{gwei}}_{\text{L2}} + \underbrace{${dataTex}}_{\text{${T("数据", "data")}}} + \underbrace{\frac{21{,}000 \times ${fmt(p1, 3)}\,\text{gwei}}{${nTex}}}_{\text{${T("固定", "fixed")}}}`);
  };
  bindSliders(root, {
    "rf-p2": (v) => (+v).toFixed(3), "rf-s": (v) => `${v} B`, "rf-n": (v) => Math.max(1, Math.round(10 ** v)).toLocaleString("en-US"),
    "rf-p1": (v) => fmt(10 ** v, 3), "rf-bf": (v) => fmt(10 ** v, 3),
  }, (v) => { vals = v; draw(); });
  onSeg(root, "rf-g", (v) => { gL2 = +v; draw(); });
  onSeg(root, "rf-era", (v) => { era = v; draw(); });
}
