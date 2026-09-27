// evm-asm — assemble your own EVM program and run it: bytecode, a step table (pc, opcode, gas, stack) and the outcome,
// all from _evm.js (assemble + runEVM). Presets show arithmetic, memory growth, hashing, SSTORE pricing, CLZ (Fusaka),
// and the three ways a run can fail (stack underflow, invalid jump, REVERT).
import * as E from "./_eth.js";
import { assemble, runEVM } from "./_evm.js";
import { seg, onSeg, stats, hexFields, esc } from "./_viz.js";

const RET = "PUSH0 MSTORE PUSH1 32 PUSH0 RETURN";
const PRESETS = {
  add: `PUSH1 2 PUSH1 3 ADD   ; 2 + 3\n${RET}`,
  mem: `PUSH1 42 PUSH2 0x03e0 MSTORE ; write at byte 992\nMSIZE ${RET}`,
  hash: `PUSH1 42 PUSH0 MSTORE        ; memory[0..32] = 42\nPUSH1 32 PUSH0 KECCAK256      ; hash those 32 bytes\n${RET}`,
  clz: `PUSH1 1 CLZ   ; leading zero bits of 1\n${RET}`,
  sstore: `PUSH1 1 PUSH0 SSTORE   ; slot 0: 0 -> 1 (cold)\nPUSH1 2 PUSH0 SSTORE   ; slot 0: 1 -> 2 (warm, dirty)\nSTOP`,
  under: `PUSH1 1 ADD   ; ADD needs two items`,
  jump: `PUSH1 3 JUMP  ; byte 3 is not a JUMPDEST\nSTOP`,
  revert: `PUSH0 PUSH0 REVERT   ; undo everything, return nothing`,
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let preset = "add";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("自己写字节码：汇编、运行、看结果", "Write your own bytecode: assemble, run, inspect")}</div>
    <div class="demo-row"><span class="demo-label">${T("示例", "Examples")}</span>${seg("ea-pre", [["add", "2 + 3"], ["mem", T("内存扩展", "memory growth")], ["hash", "KECCAK256"], ["clz", "CLZ"], ["sstore", "SSTORE ×2"], ["under", T("栈下溢", "underflow")], ["jump", T("非法跳转", "bad jump")], ["revert", "REVERT"]], preset)}</div>
    <label class="demo-label" for="ea-src">${T("汇编（助记符；分号后是注释；PUSH 自动选最短长度）", "Assembly (mnemonics; comments after ; — PUSH picks the shortest size)")}</label>
    <textarea class="demo-ta ea-src" id="ea-src" rows="5" spellcheck="false" style="font-family:var(--mono);font-size:.86rem"></textarea>
    <div class="demo-row"><label class="demo-label" for="ea-cd">calldata (hex)</label><input class="demo-inp mono ea-cd" id="ea-cd" value="0x" spellcheck="false" style="max-width:60%"></div>
    <div class="demo-btns"><button type="button" class="demo-btn on ea-run">${T("汇编并运行", "Assemble & run")}</button></div>
    <div class="ea-out"></div>
    <p class="demo-tip">${T("试试：在“内存扩展”里把 0x03e0 改成 0x7fe0，看内存扩展费怎样从 98 涨到 5,120；在“SSTORE ×2”里看同一个插槽第二次写只要 100。运行在教学 EVM 里完成，和主网的 Gas 规则一致（2026 年 9 月）。", "Try it: in “memory growth” change 0x03e0 to 0x7fe0 and watch the memory charge jump from 98 to 5,120 gas; in “SSTORE ×2” see the second write to the same slot cost only 100. Runs in the teaching EVM with mainnet gas rules (Sept 2026).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const src = $(".ea-src");
  const short = (h) => (String(h).length > 18 ? E.short(h, 6) : h);

  function go() {
    const out = $(".ea-out");
    let code;
    try { code = assemble(src.value); }
    catch (e) { out.innerHTML = `<div class="demo-warn">${T("汇编失败：", "Assembly error: ")}${esc(e.message)}</div>`; return; }
    let cd = $(".ea-cd").value.trim() || "0x";
    if (!/^0x([0-9a-fA-F]{2})*$/.test(cd)) { out.innerHTML = `<div class="demo-warn">${T("calldata 必须是偶数位的十六进制，以 0x 开头。", "calldata must be even-length hex starting with 0x.")}</div>`; return; }
    const r = runEVM({ code, calldata: cd }, { maxSteps: 2000 });
    const outcome = r.success ? T("成功", "success") : r.reverted ? T("回滚", "reverted") : T("异常停止", "halted");
    const rows = r.trace.slice(0, 40).map((t) => `<tr><td>${t.step}</td><td>0x${t.pc.toString(16)}</td><td><code>${esc(t.name)}${t.arg ? " " + esc(short(t.arg)) : ""}</code></td><td>${t.gasCost.toLocaleString("en-US")}</td><td><code>${esc((t.stack || []).slice().reverse().slice(0, 4).map(short).join(", ") || "—")}</code></td><td>${t.error ? `<span style="color:var(--red)">${esc(t.error)}</span>` : esc((en ? t.note : t.noteZh) || "")}</td></tr>`).join("");
    out.innerHTML = `${hexFields([{ hex: code, label: T("字节码", "bytecode"), cls: 0 }], { wrap: 96 })}
      ${stats([
        [T("结果", "Outcome"), r.error && !r.reverted ? `${outcome}: ${esc(r.error)}` : outcome, r.success ? "pos" : "neg"],
        [T("执行 Gas", "Execution gas"), r.gasUsed.toLocaleString("en-US"), "acc"],
        [T("步数", "Steps"), String(r.steps)],
        [T("返回", "Returned"), r.returnWord != null ? esc(short(r.returnWord.toString())) : r.returnData === "0x" ? T("（无）", "(nothing)") : esc(short(r.returnData))],
      ])}
      <table><tr><th>#</th><th>pc</th><th>${T("指令", "opcode")}</th><th>gas</th><th>${T("之后的栈（栈顶在前）", "stack after (top first)")}</th><th>${T("说明", "note")}</th></tr>${rows}</table>
      ${r.trace.length > 40 ? `<p class="demo-meta">${T(`只显示前 40 步，共 ${r.trace.length} 步。`, `Showing the first 40 of ${r.trace.length} steps.`)}</p>` : ""}
      ${Object.keys(r.storage).length ? `<p class="demo-meta">${T("最终存储：", "Final storage: ")}${Object.entries(r.storage).map(([k, v]) => `<code>${esc(E.short(k, 3))} → ${BigInt(v)}</code>`).join(" · ")}</p>` : ""}
      ${r.gasUsed && !r.success && !r.reverted ? `<p class="demo-meta">${T("异常停止会烧掉这次调用拿到的全部 Gas，所以“执行 Gas”等于给它的上限（1,000,000）。", "An exceptional halt burns all the gas the call was given, so “execution gas” equals the whole allowance (1,000,000).")}</p>` : ""}`;
  }
  const pick = (k) => { preset = k; src.value = PRESETS[k]; go(); };
  onSeg(root, "ea-pre", pick);
  $(".ea-run").addEventListener("click", go);
  pick(preset);
}
