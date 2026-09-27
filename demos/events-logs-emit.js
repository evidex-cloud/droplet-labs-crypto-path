// events-logs-emit — run LOG0…LOG4 for real in the teaching EVM (_evm.runEVM) and watch the gas split into
// base + topics + data + memory expansion; toggle a revert afterwards and the log disappears (gas is still spent).
import * as E from "./_eth.js";
import { runEVM, assemble } from "./_evm.js";
import { slider, bindSliders, stats, mathLine, meters, jsonView } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam").address, remi = E.cast("remi").address;
  const pad = (a) => "0x" + "0".repeat(24) + a.slice(2).toLowerCase();
  const TOPICS = [E.TRANSFER_TOPIC, pad(sam), pad(remi), "0x" + "0".repeat(63) + "7"];
  const TNAME = [T("事件签名哈希", "event signature hash"), "from = " + T("萨姆", "Sam"), "to = " + T("雷米", "Remi"), "tokenId = 7"];
  let revert = false, vals = {};

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("在教学 EVM 里真的执行一条 LOG 指令", "Run a LOG instruction for real in the teaching EVM")}</div>
    <div class="demo-grid">
      ${slider("el-t", T("主题数 t（LOG0–LOG4）", "Topics t (LOG0–LOG4)"), 0, 4, 1, 3)}
      ${slider("el-l", T("数据字节 ℓ", "Data bytes ℓ"), 0, 256, 8, 32)}
    </div>
    <label class="demo-check"><input type="checkbox" class="el-rev"> ${T("写完日志后 REVERT（回滚）", "REVERT after writing the log")}</label>
    <pre class="code el-asm"></pre>
    <div class="el-stats"></div>
    <div class="el-math"></div>
    <div class="el-bars"></div>
    <div class="el-out"></div>
    <p class="demo-tip">${T("看什么：每多一个主题 +375 Gas，每个数据字节 +8 Gas；超过已用内存的部分还要付内存扩展费。勾上 REVERT：Gas 照样花掉，日志却一条不剩——回滚的调用不留下任何日志。", "What to notice: each topic adds 375 gas and each data byte 8; data beyond the memory already in use also pays for memory expansion. Tick REVERT: the gas is still spent but no log survives — a reverted call leaves no logs.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const t = vals["el-t"], l = vals["el-l"];
    const asm = [
      "PUSH4 0x017d7840 PUSH0 MSTORE   ; memory[0..32] = 25,000,000",
      ...TOPICS.slice(0, t).reverse().map((tp, i) => `PUSH32 ${E.short(tp, 6)}   ; topic${t - 1 - i}`),
      `PUSH1 ${l} PUSH0 LOG${t}   ; size ${l}, offset 0`,
      revert ? "PUSH0 PUSH0 REVERT" : "STOP",
    ];
    const code = assemble([
      "PUSH4 0x017d7840 PUSH0 MSTORE",
      ...TOPICS.slice(0, t).reverse().map((tp) => `PUSH32 ${tp}`),
      `PUSH1 ${l} PUSH0 LOG${t}`,
      revert ? "PUSH0 PUSH0 REVERT" : "STOP",
    ].join("\n"));
    const r = runEVM({ code, caller: sam, address: E.USDC.base });
    const step = r.trace.find((s) => s.name === "LOG" + t);
    const mem = step.memGas || 0, formula = 375 + 375 * t + 8 * l;
    const store = runEVM({ code: assemble("PUSH4 0x017d7840 PUSH0 SSTORE") }).storageWrites[0].gasCost;
    $(".el-asm").textContent = asm.join("\n");
    $(".el-stats").innerHTML = stats([
      [T("LOG 步骤实测 Gas", "LOG step, measured"), step.gasCost.toLocaleString("en-US"), "acc"],
      [T("其中内存扩展", "of which memory"), String(mem)],
      [T("存活的日志", "Logs that survive"), String(r.logs.length), r.logs.length ? "pos" : "neg"],
      [T("对比：存进新存储插槽", "Compare: a fresh storage slot"), store.toLocaleString("en-US")],
    ]);
    $(".el-math").innerHTML = mathLine(String.raw`g = \underbrace{375}_{\text{base}} + \underbrace{375 \times ${t}}_{\text{topics}} + \underbrace{8 \times ${l}}_{\text{data}} + \underbrace{${mem}}_{\text{memory}} = ${(formula + mem).toLocaleString("en-US").replace(/,/g, "{,}")}`);
    const max = 375 + 375 * 4 + 8 * 256 + 30;
    $(".el-bars").innerHTML = meters([
      [T("基础 375", "base 375"), 375, max, 5, "375"],
      [T("主题 375·t", "topics 375·t"), 375 * t, max, 0, String(375 * t)],
      [T("数据 8·ℓ", "data 8·ℓ"), 8 * l, max, 3, String(8 * l)],
      [T("内存扩展", "memory"), mem, max, 1, String(mem)],
    ]);
    const shown = r.logs.map((lg) => ({ address: lg.address, topics: lg.topics.map((x, i) => `${E.short(x, 6)} (${TNAME[i]})`), data: lg.data.length > 70 ? lg.data.slice(0, 66) + "…" : lg.data }));
    $(".el-out").innerHTML = r.logs.length
      ? jsonView({ logs: shown }, { highlight: ["topics", "data"] })
      : `<div class="demo-warn">${T("调用被回滚：LOG 花掉的 Gas 不退，但日志随状态一起被撤销。收据里 status = 0，logs = []。", "The call reverted: the gas spent on LOG is not returned, but the log is undone together with the state. The receipt shows status = 0 and logs = [].")}</div>`;
  };
  bindSliders(root, { "el-t": (v) => "LOG" + v, "el-l": (v) => v + " B" }, (v) => { vals = v; draw(); });
  $(".el-rev").addEventListener("change", (e) => { revert = e.target.checked; draw(); });
}
