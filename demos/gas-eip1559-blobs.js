// gas-eip1559-blobs — the separate blob-gas market (EIP-4844) with BPO2 parameters (target 14, max 21 blobs) and the
// EIP-7918 reserve price (blob base fee can't stay below ≈ base fee / 16). Exact spec arithmetic from _evm.blobFeeSeries.
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { lineChart, slider, bindSliders, seg, onSeg, stats, mathLine, fmt, texNum } from "./_viz.js";

const NB = 60;
const ETH_USD = 2700; // illustrative

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let rule = "on", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("blob 的独立市场：目标 14、上限 21，外加一个保底价", "The separate blob market: target 14, max 21 — plus a reserve price")}</div>
    <div class="demo-grid">
      ${slider("gb-n", T("每块使用的 blob 数", "Blobs used per block"), 0, 21, 1, 4)}
      ${slider("gb-bf", T("执行层基础费（gwei）", "Execution base fee (gwei)"), 0.02, 1, 0.002, 0.064)}
    </div>
    <div class="demo-row"><span class="demo-label">EIP-7918</span>${seg("gb-rule", [["on", T("开（2025 年 12 月起的现实）", "on (reality since Dec 2025)")], ["off", T("关（2024 年的规则）", "off (the 2024 rule)")]], rule)}</div>
    <div class="gb-stats"></div>
    <div class="gb-math"></div>
    <div class="gb-chart"></div>
    <p class="demo-meta">${T("从“blob 基础费正好等于保底价”的状态出发，逐块用规范里的整数公式推进。每个 blob 128 KiB、131,072 blob Gas。美元按示意价 1 ETH = 2,700 美元。", "Starts from a blob base fee sitting exactly at the reserve price and steps block by block with the spec's integer formulas. Each blob is 128 KiB = 131,072 blob gas. Dollars at an illustrative $2,700 per ETH.")}</p>
    <p class="demo-tip">${T("试试：用量低于目标 14 时，关掉 EIP-7918，blob 价格一路跌向 1 wei；打开它，价格贴着“基础费 ÷ 16”的保底线走。把用量拉到 21（上限），价格每块涨约 8%。", "Try it: with usage below the target of 14, switch EIP-7918 off and the blob price slides toward 1 wei; switch it on and the price hugs the “base fee ÷ 16” floor. Push usage to 21 (the max) and the price climbs about 8% per block.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const baseFee = BigInt(Math.round(vals["gb-bf"] * 1e9));
    const reserve = baseFee * V.BLOB_BASE_COST / V.GAS_PER_BLOB;       // wei per blob gas
    let lo = 0n, hi = 1n << 34n;                                          // find the excess whose fee = reserve
    while (hi - lo > 1n) { const m = (lo + hi) / 2n; if (V.blobBaseFee(m) < reserve) lo = m; else hi = m; }
    const series = V.blobFeeSeries(Array(NB).fill(vals["gb-n"]), { startExcess: hi, baseFee: rule === "on" ? baseFee : null });
    const last = series[series.length - 1];
    const blobWei = last.fee * V.GAS_PER_BLOB;
    const eth = Number(blobWei) / 1e18, usd = eth * ETH_USD;
    const usdTxt = usd < 0.0001 ? T("不到 0.0001 美元", "under $0.0001") : "≈ $" + usd.toFixed(usd < 0.01 ? 4 : 2);
    $(".gb-stats").innerHTML = stats([
      [T("保底价（基础费 ÷ 16）", "Reserve (base fee ÷ 16)"), `${fmt(Number(reserve))} wei`, "acc"],
      [T(`第 ${NB} 块的 blob 基础费`, `Blob base fee at block ${NB}`), `${fmt(Number(last.fee))} wei`],
      [T("一个 blob（128 KiB）", "One blob (128 KiB)"), `${fmt(Number(blobWei) / 1e9, 3)} gwei · ${usdTxt}`, rule === "on" ? "" : "pos"],
    ]);
    $(".gb-math").innerHTML = mathLine(String.raw`\text{reserve} = b \times \frac{8{,}192}{131{,}072} = \frac{${texNum(vals["gb-bf"], 3)}\ \text{gwei}}{16} = ${texNum(Number(reserve), 4)}\ \text{wei}`);
    $(".gb-chart").innerHTML = lineChart({
      series: [{ points: series.map((x) => [x.block, Math.max(1, Number(x.fee))]), cls: rule === "on" ? 0 : 2, label: T("blob 基础费（wei / blob Gas）", "blob base fee (wei per blob gas)") }],
      logY: true, xmin: 0, xmax: NB, ymin: 1, ymax: Math.max(Number(reserve) * 40, ...series.map((x) => Number(x.fee) * 2), 10),
      hlines: [{ y: Number(reserve), label: T("EIP-7918 保底价", "EIP-7918 reserve") }],
      xlabel: T("区块", "block"), ylabel: T("wei（对数）", "wei (log)"), yfmt: (v) => fmt(v),
    });
  };
  bindSliders(root, { "gb-n": (v) => String(v), "gb-bf": (v) => (+v).toFixed(3) + " gwei" }, (v) => { vals = v; draw(); });
  onSeg(root, "gb-rule", (v) => { rule = v; draw(); });
}
