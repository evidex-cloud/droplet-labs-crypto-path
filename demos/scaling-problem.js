// scaling-problem — throughput calculator: gas limit, block time, transaction type, fullness → TPS, gas per second,
// worst-case data per block, state growth per year, and whether a hit Harbor would fit.
// The two reference transactions are measured live with the course engines: Remi's signed 0.005 ETH transfer on Base
// (_eth.signTx → 116 bytes, 21,000 gas) and a token transfer run through the teaching EVM (_evm miniToken → 50,699 gas).
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

let REF = null; // computed once, on first mount
function reference() {
  if (REF) return REF;
  const remi = E.cast("remi"), sam = E.cast("sam");
  const t = E.signTx({ type: 2, chainId: 8453n, nonce: 0n, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000n, to: sam.address, value: 5000000000000000n, data: "0x", accessList: [] }, remi.key);
  const p = V.PROGRAMS.miniToken;
  const run = V.runEVM({ code: p.code, calldata: p.calldata, storage: p.storage, caller: p.caller });
  const ig = V.intrinsicGas({ to: V.DEFAULTS.contract, data: p.calldata });
  const tokenGas = V.txGasUsed({ intrinsic: ig, executionGas: run.gasUsed }).gasUsed;
  REF = { transferGas: V.GAS.TX, transferBytes: (t.raw.length - 2) / 2, tokenGas, slotGas: V.GAS.SSTORE_SET + V.GAS.COLD_SLOAD };
  return REF;
}

const SEC_PER_YEAR = 365.25 * 86400;
const SLOT_BYTES = 64; // EIP-8037 accounting: 32-byte key + 32-byte value per new storage slot (the database stores more)
const L1_AVG_GAS = 114220; // derived: 60M × 50.5% used × 7,200 blocks/day ÷ 1.91M tx/day (Sept 2026 facts)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const R = reference();
  const TYPES = {
    transfer: { gas: R.transferGas, zh: "ETH 转账（21,000 Gas）", en: "ETH transfer (21,000 gas)" },
    token: { gas: R.tokenGas, zh: `代币转账（${R.tokenGas.toLocaleString("en-US")} Gas）`, en: `Token transfer (${R.tokenGas.toLocaleString("en-US")} gas)` },
    avg: { gas: L1_AVG_GAS, zh: "L1 平均交易（约 114,000 Gas）", en: "Average L1 tx (≈114,000 gas)" },
  };
  const PRESETS = {
    old: { g: 30, t: 12 }, now: { g: 60, t: 12 }, plan: { g: 200, t: 12 }, base: { g: 400, t: 2 },
  };
  let type = "transfer", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("吞吐量计算器：区块能装下多少？", "Throughput calculator: what fits in a block?")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("sp-pre", [["old", T("L1 · 30M（2025 年 1 月前）", "L1 · 30M (until Jan 2025)")], ["now", T("L1 · 60M（今天）", "L1 · 60M (today)")], ["plan", T("L1 · 200M（计划，未上线）", "L1 · 200M (plan, not live)")], ["base", T("Base · 400M / 2 秒", "Base · 400M / 2 s")]], "now")}</div>
    <div class="demo-row"><span class="demo-label">${T("交易类型", "Transaction type")}</span>
      ${seg("sp-type", Object.entries(TYPES).map(([k, v]) => [k, T(v.zh, v.en)]), type)}</div>
    <div class="demo-grid">
      ${slider("sp-g", T("Gas 上限（百万）", "Gas limit (millions)"), 10, 1000, 5, 60)}
      ${slider("sp-t", T("出块时间（秒）", "Block time (s)"), 0.25, 12, 0.25, 12)}
      ${slider("sp-u", T("区块填充率", "Block fullness"), 10, 100, 5, 100)}
      ${slider("sp-phi", T("用于新建存储插槽的 Gas 占比", "Share of gas that creates new storage slots"), 0, 100, 1, 5)}
      ${slider("sp-pl", T("Harbor 每日玩家（千人，每人 20 次链上操作）", "Harbor daily players (thousands, 20 on-chain actions each)"), 10, 5000, 10, 1000)}
    </div>
    <div class="sp-stats"></div>
    <div class="sp-math"></div>
    <div class="sp-chart"></div>
    <p class="demo-meta">${T("两种参考交易的 Gas 由课程引擎现算：雷米在 Base 上签好的 0.005 ETH 转账（116 字节，21,000 Gas），以及教学 EVM 里跑出来的代币转账。“L1 平均交易”由 2026 年 9 月的数据推出：60M × 50.5% × 每天 7,200 个区块 ÷ 每天 191 万笔。", "Gas for the two reference transactions is computed live by the course engines: Remi's signed 0.005 ETH transfer on Base (116 bytes, 21,000 gas) and a token transfer run in the teaching EVM. “Average L1 tx” is derived from Sept 2026 data: 60M × 50.5% × 7,200 blocks/day ÷ 1.91M tx/day.")}</p>
    <p class="demo-tip">${T("试试：先选“L1 · 60M”，把交易类型换成代币转账，看 Harbor 的需求线；再把 Gas 上限拖到 200M——吞吐量和最坏情况下的状态增长同比例变大。最后选 Base：出块快 6 倍、Gas 上限高近 7 倍，这正是下一课 Rollup 的做法。", "Try it: pick “L1 · 60M”, switch to token transfers and watch Harbor's demand line; then drag the gas limit to 200M — throughput and worst-case state growth grow by the same factor. Finally pick Base: 6× faster blocks and a ~7× higher gas limit, which is what the next lesson (rollups) makes safe.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const G = vals["sp-g"] * 1e6, t = vals["sp-t"], u = vals["sp-u"] / 100, phi = vals["sp-phi"] / 100;
    const g = TYPES[type].gas;
    const tps = (G * u) / (t * g);
    const gasPerSec = (G * u) / t;
    const worstBytes = G / 40; // EIP-7623 floor: a data-heavy block pays ≥ 40 gas per non-zero byte
    const bw = (worstBytes * 8) / t / 1e6; // Mbit/s just to receive worst-case blocks
    const slotsPerBlock = (phi * G * u) / R.slotGas;
    const stateGB = (slotsPerBlock * SLOT_BYTES * (SEC_PER_YEAR / t)) / 1e9;
    const need = (vals["sp-pl"] * 1000 * 20) / 86400;
    const fits = tps >= need;
    $(".sp-stats").innerHTML = stats([
      [T("容量（笔/秒）", "Capacity (tx/s)"), fmt(tps, 4), "acc"],
      [T("Gas / 秒", "Gas per second"), fmt(gasPerSec, 3), ""],
      [T("最坏情况数据/块", "Worst-case data per block"), `${fmt(worstBytes / 1e6, 3)} MB`, ""],
      [T("只为接收它所需带宽", "Bandwidth just to receive it"), `${fmt(bw, 3)} Mbit/s`, ""],
      [T("状态增长 / 年", "State growth per year"), `${fmt(stateGB, 3)} GB`, stateGB > 200 ? "neg" : ""],
      [T("Harbor 需要（笔/秒）", "Harbor needs (tx/s)"), `${fmt(need, 3)} · ${fits ? T("装得下", "fits") : T("装不下", "does not fit")}`, fits ? "pos" : "neg"],
    ]);
    $(".sp-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{TPS} &= \frac{${fmt(G / 1e6, 4)}\text{M} \times ${u.toFixed(2)}}{${t} \times ${g.toLocaleString("en-US").replace(/,/g, "{,}")}} \approx ${fmt(tps, 4)} \\ \Delta S_{\text{${T("年", "yr")}}} &= \frac{${phi.toFixed(2)} \times ${fmt(G * u / 1e6, 4)}\text{M}}{22{,}100} \times 64 \times \frac{3.156 \times 10^{7}}{${t}} \approx ${fmt(stateGB, 3)}\ \text{GB} \end{aligned}`);
    const xmax = Math.max(500, vals["sp-g"] * 1.25);
    $(".sp-chart").innerHTML = lineChart({
      series: [
        { f: (x) => (x * 1e6 * u) / (t * g), cls: 0, label: T("容量（当前出块时间与交易类型）", "capacity (current block time and tx type)") },
      ],
      xmin: 0, xmax, ymin: 0,
      hlines: [{ y: need, label: T(`Harbor：${fmt(need, 3)} 笔/秒`, `Harbor: ${fmt(need, 3)} tx/s`) }],
      markers: [{ x: 30, label: "30M" }, { x: 60, label: "60M" }, { x: 200, label: "200M" }],
      points: [{ x: vals["sp-g"], y: tps, cls: fits ? 3 : 2 }],
      xlabel: T("Gas 上限（百万）", "gas limit (millions)"), ylabel: T("笔/秒", "tx/s"),
    });
  };
  const rerun = bindSliders(root, {
    "sp-g": (v) => `${v}M`, "sp-t": (v) => `${v} s`, "sp-u": (v) => `${v}%`, "sp-phi": (v) => `${v}%`,
    "sp-pl": (v) => (v >= 1000 ? `${fmt(v / 1000, 3)}M` : `${v}k`),
  }, (v) => { vals = v; draw(); });
  onSeg(root, "sp-type", (v) => { type = v; draw(); });
  onSeg(root, "sp-pre", (v) => {
    const p = PRESETS[v]; if (!p) return;
    $("#sp-g").value = p.g; $("#sp-t").value = p.t; rerun();
  });
}
