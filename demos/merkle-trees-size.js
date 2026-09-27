// merkle-trees-size — how a Merkle proof grows with the number of leaves n (⌈log₂ n⌉ hashes), what one claim costs in calldata
// and hashing gas, and what storing every entry would cost instead. Gas constants: calldata 16 gas per non-zero byte,
// KECCAK256 30 + 6 per 32-byte word, SSTORE of a new slot ≥ 20,000 (current mainnet rules; see the lesson for sources).
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("证明有多大？叶子数 n 与证明长度", "How big is a proof? Leaves n versus proof length")}</div>
    ${slider("mks-n", T("叶子数 n（对数刻度）", "Leaves n (log scale)"), 1, 9, 0.05, Math.log10(5000))}
    <div class="mks-stats"></div>
    <div class="mks-math"></div>
    <div class="mks-chart"></div>
    <p class="demo-tip">${T("试试：从 5,000（Harbor）拖到 100 万，再到 10 亿。名单变大 20 万倍，证明只从 13 个哈希变成 30 个；而把名单直接写进合约存储，成本跟着 n 线性增长，很快就超过整个区块的 Gas 上限。", "Try it: drag from 5,000 (Harbor) to a million, then a billion. The list grows 200,000-fold while the proof grows from 13 hashes to 30; writing the list into contract storage instead grows linearly with n and soon exceeds a whole block's gas limit.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "mks-n": (v) => E.fmtNum(Math.round(10 ** v)) }, (v) => {
    const n = Math.max(2, Math.round(10 ** v["mks-n"])), d = Math.ceil(Math.log2(n));
    const bytes = 32 * d, cd = 16 * bytes, kg = 42 * d, store = 20000 * n, blocks = store / 60e6;
    $(".mks-stats").innerHTML = stats([
      [T("证明长度", "Proof length"), T(`${d} 个哈希`, `${d} hashes`), "acc"],
      [T("证明字节", "Proof bytes"), `${E.fmtNum(bytes)} B`],
      [T("证明的 calldata Gas", "Calldata gas for the proof"), `≈ ${E.fmtNum(cd)}`],
      [T("链上哈希 Gas", "Hashing gas on chain"), `${E.fmtNum(kg)}`],
      [T("若把名单全存进合约", "Storing the whole list instead"), `≥ ${fmt(store, 3)} gas · ${blocks < 0.01 ? "<0.01" : fmt(blocks, 3)} ${T("个满区块", "full blocks")}`, blocks > 1 ? "neg" : ""],
    ]);
    $(".mks-math").innerHTML = mathLine(String.raw`\begin{gathered} \lceil \log_2 ${E.fmtNum(n).replace(/,/g, "{,}")} \rceil = ${d} \\ ${d} \times 32 = ${E.fmtNum(bytes).replace(/,/g, "{,}")}\ \text{B}, \quad ${d} \times 42 = ${E.fmtNum(kg).replace(/,/g, "{,}")}\ \text{gas} \end{gathered}`);
    $(".mks-chart").innerHTML = lineChart({
      series: [{ f: (x) => Math.ceil(Math.log2(10 ** x)), cls: 0, label: T("证明长度 ⌈log₂ n⌉", "proof length ⌈log₂ n⌉") }],
      xmin: 1, xmax: 9, ymin: 0, ymax: 32, samples: 400,
      xfmt: (x) => (x >= 6 ? fmt(10 ** x, 2) : E.fmtNum(10 ** x)),
      markers: [{ x: Math.log10(5000), label: T("Harbor 5,000", "Harbor 5,000") }, { x: Math.log10(251534), label: T("UNI 空投", "UNI airdrop") }],
      points: [{ x: v["mks-n"], y: d, cls: 2, label: `${d}` }],
      xlabel: T("叶子数 n（对数刻度）", "leaves n (log scale)"), ylabel: T("哈希个数", "hashes"),
    });
  });
}
