// dev-toolchain-cost — what a deployment costs: 21,000 + 32,000 (CREATE) + init-code calldata (4/16 per byte) + 2 per init-code word
// + the constructor's execution + 200 gas per byte of runtime code stored. Presets are measured: solc 0.8.37 output run in _evm.js.
import { GAS } from "./_evm.js";
import { seg, onSeg, slider, bindSliders, meters, mathLine, stats, fmt } from "./_viz.js";

// measured with solc 0.8.37 (optimizer 200 runs) + the teaching EVM; zero/non-zero counts are of the init code
const PRESETS = {
  v1: { zh: "HarborPass v1", en: "HarborPass v1", init: 1940, zero: 49, runtime: 1415, ctor: 89273 },
  v1e: { zh: "v1 + 自定义错误", en: "v1 + custom errors", init: 1787, zero: 49, runtime: 1262, ctor: 89243 },
  v2: { zh: "HarborPass v2", en: "HarborPass v2", init: 1683, zero: 97, runtime: 1441, ctor: 46309 },
  ov: { zh: "Overflow（小合约）", en: "Overflow (tiny)", init: 435, zero: 35, runtime: 407, ctor: 127 },
};
const REGIMES = { base: 0.006, l1: 0.074, peak: 50 }; // gwei: Base (Sept 2026), L1 quiet (0.064 base + 0.01 tip), a 2021/2024-style peak
const ETH_USD = 2700; // illustrative

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let preset = "v2", regime = "base";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("部署一个合约要多少 Gas？", "How much gas does a deployment cost?")}</div>
    <div class="demo-row"><span class="demo-label">${T("合约（实测）", "Contract (measured)")}</span>
      ${seg("dtc-p", [...Object.entries(PRESETS).map(([k, p]) => [k, T(p.zh, p.en)]), ["custom", T("自定义", "custom")]], preset)}</div>
    <div class="demo-grid dtc-sl">
      ${slider("dtc-rt", T("运行时代码（字节）", "Runtime code (bytes)"), 100, 24576, 1, 1441)}
      ${slider("dtc-ct", T("构造函数执行 Gas", "Constructor execution gas"), 0, 300000, 1, 46309)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("Gas 价格", "Gas price")}</span>
      ${seg("dtc-g", [["base", T("Base 0.006 gwei", "Base 0.006 gwei")], ["l1", T("L1 平静 0.074 gwei", "L1 quiet 0.074 gwei")], ["peak", T("L1 高峰 50 gwei", "L1 peak 50 gwei")]], regime)}</div>
    <div class="dtc-bars"></div>
    <div class="dtc-math"></div>
    <div class="dtc-stats"></div>
    <p class="demo-meta">${T("价格为 2026 年 9 月下旬的水平（Base 的 L1 数据费另计，目前很小）；ETH 按示意价 2,700 美元换算，不是预测。", "Prices are late-September-2026 levels (Base's L1 data fee is extra and currently small); ETH at an illustrative $2,700, not a forecast.")}</p>
    <p class="demo-tip">${T("看什么：大头是“每字节 200 Gas”的代码存储和构造函数写存储（每个新插槽 22,100）。把运行时代码拖到 24,576 字节（EIP-170 上限）看看；Glamsterdam 计划把上限提到 64 KiB，但截至 2026 年 9 月尚未上线。", "What to notice: the big items are storing the code (200 gas per byte) and the constructor's storage writes (22,100 per new slot). Drag the runtime code to 24,576 bytes (the EIP-170 limit); Glamsterdam plans to raise it to 64 KiB, but it is not live as of September 2026.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const syncSliders = () => {
    if (preset === "custom") return;
    const p = PRESETS[preset];
    $("#dtc-rt").value = p.runtime; $("#dtc-ct").value = p.ctor;
  };
  const draw = () => {
    const p = preset === "custom" ? null : PRESETS[preset];
    const runtime = p ? p.runtime : vals["dtc-rt"], ctor = p ? p.ctor : vals["dtc-ct"];
    const init = p ? p.init : runtime + 270;                     // custom: init ≈ runtime + ~270 bytes of constructor/copy code
    const zero = p ? p.zero : Math.round(init * 0.05), nonzero = init - zero;
    const calldata = GAS.TX_DATA_ZERO * zero + GAS.TX_DATA_NONZERO * nonzero;
    const words = GAS.INITCODE_WORD * Math.ceil(init / 32);
    const deposit = GAS.CODE_DEPOSIT * runtime;
    const total = GAS.TX + GAS.CREATE + calldata + words + ctor + deposit;
    const floor = GAS.TX + GAS.FLOOR_PER_TOKEN * (zero + 4 * nonzero);
    const used = Math.max(total, floor);
    const gwei = REGIMES[regime], ethCost = used * gwei * 1e-9;
    const tooBig = runtime > GAS.MAX_CODE_SIZE;
    $(".dtc-bars").innerHTML = meters([
      [T("交易基础 21,000", "base tx 21,000"), GAS.TX, total, 5, fmt(GAS.TX)],
      [T("CREATE 32,000", "CREATE 32,000"), GAS.CREATE, total, 5, fmt(GAS.CREATE)],
      [T("初始化代码作 calldata", "init code as calldata"), calldata + words, total, 1, fmt(calldata + words)],
      [T("构造函数执行", "constructor execution"), ctor, total, 3, fmt(ctor)],
      [T("代码存储 200/字节", "code deposit 200/byte"), deposit, total, 0, fmt(deposit)],
    ]);
    const tn = (n) => n.toLocaleString("en-US").replace(/,/g, "{,}");
    $(".dtc-math").innerHTML = mathLine(String.raw`\begin{aligned} g &= 21{,}000 + 32{,}000 + \underbrace{${tn(calldata + words)}}_{\text{${T("初始化代码", "init code")}}} + \underbrace{${tn(ctor)}}_{\text{${T("构造函数", "constructor")}}} \\ &\quad + \underbrace{200 \times ${tn(runtime)}}_{\text{${T("代码存储", "deposit")}}} = ${tn(total)} \text{ gas} \end{aligned}`);
    $(".dtc-stats").innerHTML = stats([
      [T("总 Gas", "Total gas"), used.toLocaleString("en-US"), "acc"],
      [T("费用（ETH）", "Cost (ETH)"), ethCost < 1e-4 ? ethCost.toFixed(8) : ethCost.toFixed(5)],
      [T("费用（美元，示意）", "Cost (USD, illustrative)"), "$" + (ethCost * ETH_USD < 0.01 ? (ethCost * ETH_USD).toFixed(4) : (ethCost * ETH_USD).toFixed(2)), regime === "peak" ? "neg" : "pos"],
    ]) + (tooBig ? `<div class="demo-warn">${T("超过 24,576 字节：EIP-170 会拒绝这次部署。", "Over 24,576 bytes: EIP-170 rejects this deployment.")}</div>` : "")
      + (floor > total ? `<p class="demo-meta">${T("EIP-7623 的 calldata 底价在这里生效。", "The EIP-7623 calldata floor applies here.")}</p>` : "");
    $(".dtc-sl").style.opacity = preset === "custom" ? "1" : "0.5";
  };
  bindSliders(root, { "dtc-rt": (v) => v.toLocaleString("en-US"), "dtc-ct": (v) => v.toLocaleString("en-US") }, (v) => { vals = v; if (preset !== "custom" && (v["dtc-rt"] !== PRESETS[preset].runtime || v["dtc-ct"] !== PRESETS[preset].ctor)) { preset = "custom"; root.querySelectorAll('[data-seg="dtc-p"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === "custom")); } draw(); });
  onSeg(root, "dtc-p", (v) => { preset = v; syncSliders(); root.querySelectorAll("#dtc-rt, #dtc-ct").forEach((el) => { const o = root.querySelector(`#${el.id}-v`); if (o) o.textContent = (+el.value).toLocaleString("en-US"); }); draw(); });
  onSeg(root, "dtc-g", (v) => { regime = v; draw(); });
}
