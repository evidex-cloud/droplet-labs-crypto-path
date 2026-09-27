// snarks-starks-cost — proof size vs verification gas on Ethereum, from the dated figures in the course fact sheets
// (Sept 2026): KZG opening (EIP-4844 precompile 50,000 gas), Groth16 on BN254 (EIP-1108 pairings: 34,000·k + 45,000),
// SP1's Groth16 and PLONK wrappers, and STARK-class proofs. Calldata is priced at the standard 16 gas per non-zero byte; data-heavy txs pay the EIP-7623 floor of 40.
import { seg, onSeg, slider, bindSliders, barChart, stats, mathLine, fmt } from "./_viz.js";

const ETH_USD = 2700; // illustrative, late Sept 2026
const PROOFS = [
  { id: "kzg", zh: "KZG 打开（blob 点值）", en: "KZG opening (blob point)", bytes: 96, verify: 50000, note: { zh: "48 B 承诺 + 48 B 证明；预编译 0x0A", en: "48 B commitment + 48 B proof; precompile 0x0A" } },
  { id: "g16", zh: "Groth16（BN254）", en: "Groth16 (BN254)", bytes: 256, verify: null, note: { zh: "3 个群元素；4 次配对 + 每个公开输入约 6,150 Gas", en: "3 group elements; 4 pairings + ~6,150 gas per public input" } },
  { id: "sp1g", zh: "SP1 包装：Groth16", en: "SP1 wrapper: Groth16", bytes: 260, verify: 270000, note: { zh: "SP1 文档，2026 年 9 月", en: "SP1 docs, Sept 2026" } },
  { id: "sp1p", zh: "SP1 包装：PLONK", en: "SP1 wrapper: PLONK", bytes: 868, verify: 300000, note: { zh: "通用可信设置", en: "universal setup" } },
  { id: "stark", zh: "STARK 类（约 200 kB）", en: "STARK-class (~200 kB)", bytes: 200000, verify: null, note: { zh: "RISC Zero 简洁回执量级；不直接上 L1", en: "RISC Zero succinct receipt size; not verified on L1 directly" } },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let regime = "quiet", vals = {};
  const PRICE = { quiet: 0.074, base: 0.012, peak: 50 };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("证明大小与链上验证成本（数字截至 2026 年 9 月）", "Proof size vs on-chain verification cost (figures as of Sept 2026)")}</div>
    <div class="demo-row"><span class="demo-label">${T("Gas 价格情景", "Gas price regime")}</span>
      ${seg("sc-g", [["quiet", T("L1 平静期 0.074 gwei", "L1 quiet, 0.074 gwei")], ["base", T("Base 0.012 gwei", "Base, 0.012 gwei")], ["peak", T("2021 式高峰 50 gwei", "2021-style peak, 50 gwei")]], regime)}</div>
    ${slider("sc-in", T("Groth16 公开输入个数", "Groth16 public inputs"), 1, 16, 1, 4)}
    <div class="sc-chart"></div>
    <div class="sc-table"></div>
    <div class="sc-math"></div>
    <p class="demo-tip">${T("看什么：Groth16 的证明只有几百字节，验证约 20–30 万 Gas；一个 200 kB 的 STARK 光是 calldata 按每字节 16 Gas 就要约 320 万 Gas（这种纯数据交易还会触发 EIP-7623 的每字节 40 Gas 下限，即约 800 万），还没算验证计算——所以 zkVM 先用 STARK 证明，最后再包一层 Groth16 或 PLONK 送上以太坊。", "What to notice: a Groth16 proof is a few hundred bytes and verifies for roughly 200k–300k gas; a 200 kB STARK costs about 3.2 million gas in calldata alone at 16 gas per byte (about 8 million under the EIP-7623 floor of 40 per byte that data-heavy transactions pay), before any verification work — which is why zkVMs prove with a STARK and wrap the final proof in Groth16 or PLONK for Ethereum.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const gwei = PRICE[regime], inputs = vals["sc-in"] ?? 4;
    const g16 = 34000 * 4 + 45000 + 6150 * inputs;
    const rows = PROOFS.map((p) => {
      const calldata = p.bytes * 16;
      const verify = p.id === "g16" ? g16 : p.verify;
      const total = verify == null ? null : verify + calldata;
      return { ...p, calldata, verify, total, usd: total == null ? null : total * gwei * 1e-9 * ETH_USD };
    });
    $(".sc-chart").innerHTML = barChart({
      bars: rows.map((r, i) => ({ label: en ? r.en.split(" (")[0].replace("SP1 wrapper: ", "SP1 ") : r.zh.split("（")[0].replace("SP1 包装：", "SP1 "), value: Math.log10(r.bytes), cls: i === 4 ? 2 : i === 0 ? 3 : 0 })),
      yfmt: (v) => (v % 1 === 0 ? fmt(10 ** v) + " B" : ""), ymin: 0, ymax: 6, H: 220,
      xlabel: T("证明大小（对数刻度）", "proof size (log scale)"),
    });
    $(".sc-table").innerHTML = `<table><thead><tr><th>${T("证明", "Proof")}</th><th>${T("大小", "Size")}</th><th>${T("calldata Gas（每字节 16）", "Calldata gas (16 per byte)")}</th><th>${T("验证 Gas", "Verify gas")}</th><th>${T("约合美元", "≈ USD")}</th></tr></thead><tbody>${rows.map((r) => `<tr class="${r.id === "g16" ? "hl" : ""}"><td>${en ? r.en : r.zh}<br><small>${en ? r.note.en : r.note.zh}</small></td><td>${fmt(r.bytes)} B</td><td>${fmt(r.calldata)}</td><td>${r.verify == null ? T("不在 L1 上验证", "not verified on L1") : fmt(r.verify)}</td><td>${r.usd == null ? "—" : "$" + (r.usd < 0.01 ? r.usd.toFixed(4) : r.usd.toFixed(2))}</td></tr>`).join("")}</tbody></table>`;
    $(".sc-math").innerHTML = mathLine(String.raw`g_{\text{Groth16}} \approx \underbrace{34{,}000 \times 4 + 45{,}000}_{\text{${T("4 次配对", "4 pairings")}}} + 6{,}150 \times ${inputs} = ${g16.toLocaleString("en-US").replace(/,/g, "{,}")} \text{ gas}`)
      + `<p class="demo-meta">${T(`价格：${gwei} gwei，ETH 按示意价 2,700 美元计。Groth16 的 256 B 是未压缩的 EVM calldata（压缩后 128 B）。`, `Prices: ${gwei} gwei, ETH at an illustrative $2,700. Groth16's 256 B is uncompressed EVM calldata (128 B compressed).`)}</p>`;
  };

  bindSliders(root, { "sc-in": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "sc-g", (v) => { regime = v; draw(); });
}
