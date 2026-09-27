// ethereum-roadmap-capacity — how much Ethereum can carry: execution gas per second and blob bytes per second,
// for past, present and targeted parameter sets. Pure arithmetic on protocol constants (GAS_PER_BLOB, BLOB_PARAMS from _evm.js).
import * as V from "./_evm.js";
import { slider, bindSliders, seg, onSeg, stats, mathLine, barChart, fmt, texNum } from "./_viz.js";

const BLOB = Number(V.GAS_PER_BLOB); // 131,072 bytes = 128 KiB per blob
const PER_L2_TX = 146;               // Base's average blob bytes per transaction, 26 Sep 2026 (1.04 GB / 7.10M, derived)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let slot = 12, txGas = 21000, vals = {};
  // [id, button label, gas limit (M), slot (s), blob target, short chart label]
  const PRESETS = [
    ["dencun", T("Dencun（2024-03）", "Dencun (2024-03)"), 30, 12, V.BLOB_PARAMS.cancun.target, "Dencun"],
    ["pectra", T("Pectra（2025-05）", "Pectra (2025-05)"), 36, 12, V.BLOB_PARAMS.prague.target, "Pectra"],
    ["now", T("今天：Fusaka + BPO2", "Today: Fusaka + BPO2"), 60, 12, V.BLOB_PARAMS.bpo2.target, T("今天", "Today")],
    ["glam", T("Glamsterdam 之后的目标下限", "Post-Glamsterdam floor (target)"), 200, 12, V.BLOB_PARAMS.bpo2.target, T("200M 目标", "200M target")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("容量计算器：以太坊每秒能装多少", "Capacity calculator: how much Ethereum carries per second")}</div>
    <div class="demo-btns">${PRESETS.map(([id, lab], i) => `<button type="button" class="demo-btn${i === 2 ? " on" : ""} erc-p" data-p="${id}">${lab}</button>`).join("")}</div>
    <div class="demo-grid">
      ${slider("erc-g", T("每块 Gas 上限（百万）", "Gas limit per block (millions)"), 30, 400, 1, 60)}
      ${slider("erc-b", T("blob 目标数 / 块", "Blob target per block"), 3, 64, 1, 14)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("插槽长度", "Slot length")}</span>${seg("erc-slot", [["12", "12 s"], ["8", "8 s"], ["6", "6 s"]], "12")}</div>
    <div class="demo-row"><span class="demo-label">${T("每笔交易的 Gas", "Gas per transaction")}</span>${seg("erc-tx", [["21000", T("21,000：普通 ETH 转账", "21,000: plain ETH transfer")], ["50699", T("50,699：教学代币转账（引擎实测）", "50,699: teaching-token transfer (engine)")], ["100000", T("100,000：Strawmap 的粗算（每秒十亿 Gas ≈ 每秒 1 万笔）", "100,000: Strawmap rule of thumb (1 Ggas/s ≈ 10k tx/s)")]], "21000")}</div>
    <div class="erc-stats"></div>
    <div class="erc-math"></div>
    <div class="erc-chart"></div>
    <p class="demo-meta">${T("L2 交易数按 Base 2026-09-26 的平均值约 146 字节/笔（推算）估算；这是上限式的粗算，不含压缩改进和其他 rollup 的差异。“每秒十亿 Gas”是 Strawmap 的北极星目标，不是排期。", "L2 transactions assume Base's average of ~146 bytes per tx on 2026-09-26 (derived); a back-of-envelope ceiling that ignores better compression and differences between rollups. “A gigagas per second” is a Strawmap north star, not a schedule.")}</p>
    <p class="demo-tip">${T("试试：依次点四个预设，看执行容量和 blob 容量各自涨了几倍；再把插槽换成 8 秒——同样的区块，每秒容量变成 1.5 倍。离“每秒十亿 Gas”还差多少？", "Try it: click the four presets in turn and see how far execution and blob capacity each grew; then switch the slot to 8 s — the same blocks give 1.5× the capacity per second. How far is “a gigagas per second”?")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const el = (id) => root.querySelector("#" + id);

  const draw = () => {
    const G = vals["erc-g"] * 1e6, B = vals["erc-b"];
    const gps = G / slot, tps = gps / txGas;
    const bps = (B * BLOB) / slot, l2tps = bps / PER_L2_TX;
    const base = 30e6 / 12, baseB = (3 * BLOB) / 12;
    $(".erc-stats").innerHTML = stats([
      [T("执行容量", "Execution capacity"), `${fmt(gps, 3)} gas/s`, "acc"],
      [T("L1 交易 / 秒", "L1 transactions / s"), fmt(tps, 3)],
      [T("blob 数据 / 秒", "Blob data / s"), `${fmt(bps / 1024, 3)} KiB/s`],
      [T("可承载的 L2 交易 / 秒", "L2 transactions / s it can carry"), fmt(l2tps, 3)],
      [T("相对 Dencun", "vs Dencun"), `×${(gps / base).toFixed(1)} gas · ×${(bps / baseB).toFixed(1)} blob`],
      [T("距每秒十亿 Gas", "To a gigagas per second"), `×${fmt(1e9 / gps, 3)}`],
    ]);
    $(".erc-math").innerHTML = mathLine(String.raw`\begin{aligned} \frac{G}{t_{\text{slot}}} &= \frac{${texNum(G, 3)}}{${slot}\ \text{s}} = ${texNum(gps, 3)}\ \text{gas/s} \;\Rightarrow\; \frac{${texNum(gps, 3)}}{${txGas.toLocaleString("en-US").replace(/,/g, "{,}")}} \approx ${Math.round(tps).toLocaleString("en-US").replace(/,/g, "{,}")}\ \text{tx/s} \\ \frac{B \times 131{,}072}{t_{\text{slot}}} &= \frac{${B} \times 131{,}072}{${slot}} \approx ${Math.round(bps).toLocaleString("en-US").replace(/,/g, "{,}")}\ \text{B/s} \approx ${fmt(bps / 1024, 3)}\ \text{KiB/s} \end{aligned}`);
    $(".erc-chart").innerHTML = barChart({
      bars: PRESETS.map(([id, , g, s, , short]) => ({ label: short, value: (g * 1e6) / s / txGas, cls: id === "now" ? 0 : id === "glam" ? 1 : 5 })).concat([{ label: T("你的设置", "Yours"), value: tps, cls: 3 }]),
      yfmt: (v) => fmt(v, 3) + " tx/s",
    });
  };
  const rerun = bindSliders(root, { "erc-g": (v) => `${v}M`, "erc-b": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "erc-slot", (v) => { slot = +v; draw(); });
  onSeg(root, "erc-tx", (v) => { txGas = +v; draw(); });
  root.querySelectorAll(".erc-p").forEach((b) => b.addEventListener("click", () => {
    const p = PRESETS.find((x) => x[0] === b.dataset.p);
    root.querySelectorAll(".erc-p").forEach((x) => x.classList.toggle("on", x === b));
    el("erc-g").value = String(p[2]); el("erc-b").value = String(p[4]);
    slot = p[3]; root.querySelectorAll('[data-seg="erc-slot"] button').forEach((x) => x.classList.toggle("on", x.dataset.v === String(slot)));
    rerun();
  }));
}
