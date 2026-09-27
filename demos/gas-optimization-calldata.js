// gas-optimization-calldata — what the bytes of a call cost: 4 gas per zero byte and 16 per non-zero byte, with the EIP-7623 floor
// (21,000 + 10 × tokens, tokens = zero + 4 × non-zero) for data-heavy transactions. Calldata is ABI-encoded for real with _eth.js.
import * as E from "./_eth.js";
import { intrinsicGas, txGasUsed, REMI, SAM } from "./_evm.js";
import { seg, onSeg, slider, bindSliders, hexFields, stats, mathLine, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const proof = Array.from({ length: 13 }, (_, i) => E.keccakHex("crypto-path:proof:" + i));   // 13 sibling hashes (5,000 players)
  const P = {
    buy: { zh: "buy()", en: "buy()", data: E.encodeCall("buy()", []), exec: 70692 },
    usdc: { zh: "萨姆的 USDC 转账", en: "Sam's USDC transfer", data: E.encodeCall("transfer(address,uint256)", [REMI, 25000000n]), exec: 29000 },
    claim: { zh: "HarborAirdrop 领取（13 个证明哈希）", en: "HarborAirdrop claim (13-hash proof)", data: E.encodeCall("claim(address,uint256,bytes32[])", [SAM, 2500n * 10n ** 18n, proof]), exec: 60000 },
    blob: { zh: "4 KB 随机数据", en: "4 KB of random data", data: "0x" + Array.from({ length: 128 }, (_, i) => E.keccakHex("crypto-path:blob:" + i).slice(2)).join(""), exec: 5000 },
  };
  let key = "usdc";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("calldata 的每个字节值多少 Gas", "What each byte of calldata costs")}</div>
    <div class="demo-row"><span class="demo-label">${T("调用", "Call")}</span>${seg("gc-k", Object.entries(P).map(([k, p]) => [k, T(p.zh, p.en)]), key)}</div>
    ${slider("gc-x", T("这笔调用的执行 Gas（估计）", "Execution gas of the call (estimate)"), 0, 200000, 1000, 29000)}
    <div class="gc-hex"></div>
    <div class="gc-stats"></div>
    <div class="gc-math"></div>
    <div class="demo-block gc-note"></div>
    <p class="demo-tip">${T("看什么：ABI 编码用零把每个参数补满 32 字节，零字节只收 4 Gas，所以“补零”不贵；真正贵的是随机数据，比如哈希和签名（每字节 16）。把数据量拉大（4 KB）而执行很少时，EIP-7623 的底价（每个非零字节 40）就会接管。", "What to notice: ABI encoding pads every argument to 32 bytes with zeros, and zero bytes cost only 4 gas, so padding is cheap; random data such as hashes and signatures is what costs (16 per byte). With lots of data (4 KB) and little execution, the EIP-7623 floor (40 per non-zero byte) takes over.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let exec = 29000;
  const draw = () => {
    const p = P[key], d = p.data, ig = intrinsicGas({ to: REMI, data: d });
    const g = txGasUsed({ intrinsic: ig, executionGas: exec });
    const bytes = (d.length - 2) / 2;
    const fields = [{ hex: d.slice(2, 10), label: T("选择器", "selector"), cls: 0 }];
    if (bytes > 4) fields.push({ hex: d.slice(10), label: T("参数（ABI 编码）", "arguments (ABI-encoded)"), cls: 1 });
    $(".gc-hex").innerHTML = hexFields(fields, { wrap: 140 });
    $(".gc-stats").innerHTML = stats([
      [T("字节数", "bytes"), bytes.toLocaleString("en-US")], [T("零字节", "zero bytes"), ig.zeroBytes.toLocaleString("en-US")], [T("非零字节", "non-zero bytes"), ig.nonzeroBytes.toLocaleString("en-US")],
      [T("calldata Gas", "calldata gas"), ig.calldata.toLocaleString("en-US"), "acc"], [T("交易 Gas", "tx gas"), g.gasUsed.toLocaleString("en-US"), g.floorApplied ? "neg" : ""],
    ]);
    const tn = (x) => x.toLocaleString("en-US").replace(/,/g, "{,}");
    $(".gc-math").innerHTML = mathLine(String.raw`\begin{aligned} g_{\text{data}} &= 4 \times ${tn(ig.zeroBytes)} + 16 \times ${tn(ig.nonzeroBytes)} = ${tn(ig.calldata)} \\ g_{\text{floor}} &= 21{,}000 + 10 \times (${tn(ig.zeroBytes)} + 4 \times ${tn(ig.nonzeroBytes)}) = ${tn(ig.floor)} \end{aligned}`);
    const base = g.gasUsed * 0.006e-9 * 2700, blob = bytes * (0.0014 / 131072);
    $(".gc-note").innerHTML = `${g.floorApplied ? `<b>${T("底价生效", "Floor applies")}</b>: ${T(`标准计价 ${g.standard.toLocaleString("en-US")} 低于底价 ${ig.floor.toLocaleString("en-US")}，按底价收。`, `standard pricing ${g.standard.toLocaleString("en-US")} is below the floor ${ig.floor.toLocaleString("en-US")}, so the floor is charged.`)}` : T("标准计价高于底价，照常收费。", "Standard pricing is above the floor, so it is charged as usual.")}
      <br>${T("在 Base 上（0.006 gwei，ETH 示意价 2,700 美元），整笔交易的 L2 Gas 费约", "On Base (0.006 gwei, ETH at an illustrative $2,700) the L2 gas fee of the whole transaction ≈")} $${base.toFixed(5)}${T("；这些字节若按 2026 年 9 月的 blob 价格（每个 128 KiB blob 约 0.0014 美元）原样发到 L1，约", "; posting these bytes raw at September 2026 blob prices (about $0.0014 per 128 KiB blob) ≈")} $${blob < 1e-6 ? blob.toExponential(1) : blob.toFixed(7)}${T("。blob 便宜的时候，L2 上的账单主要是执行，不是数据。", ". While blobs are cheap, an L2 bill is mostly execution, not data.")}`;
  };
  bindSliders(root, { "gc-x": (v) => (+v).toLocaleString("en-US") }, (v) => { exec = v["gc-x"]; draw(); });
  onSeg(root, "gc-k", (v) => { key = v; exec = P[v].exec; root.querySelector("#gc-x").value = exec; root.querySelector("#gc-x-v").textContent = exec.toLocaleString("en-US"); draw(); });
}
