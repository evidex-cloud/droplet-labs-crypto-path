// evm — step through the teaching contracts of _evm.js (PROGRAMS) one opcode at a time: the code with the current
// instruction, the stack, memory, storage, gas and the engine's own explanation of each step (warm/cold access, SSTORE
// pricing, jumps, memory growth). Everything is computed by the traced interpreter runEVM(); nothing is canned.
import * as E from "./_eth.js";
import { PROGRAMS, runEVM, disassemble, OPCODES, toWord, REMI, SAM, MALLORY } from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const st = { prog: "add", n: 10, cfn: "inc", c0: "0", mt: "t250", who: "remi" };
  const PROGS = [["add", "add"], ["store42", "store42"], ["loopSum", "loopSum"], ["counter", "counter"], ["miniToken", "miniToken"], ["revertDemo", "revertDemo"]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("EVM 单步执行器：看每一条指令改变了什么", "EVM stepper: watch what every instruction changes")}</div>
    <div class="demo-row"><span class="demo-label">${T("程序", "Program")}</span>${seg("evm-prog", PROGS, st.prog)}</div>
    <p class="demo-meta evm-desc"></p>
    <div class="evm-var"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn evm-first">⏮ ${T("开头", "Start")}</button>
      <button type="button" class="demo-btn evm-prev">◀ ${T("上一步", "Back")}</button>
      <button type="button" class="demo-btn on evm-next">${T("下一步", "Next")} ▶</button>
      <button type="button" class="demo-btn evm-last">${T("跑到结束", "Run to end")} ⏭</button>
    </div>
    <div class="demo-field"><label class="demo-label" for="evm-step">${T("第几步", "Step")}: <b class="evm-stepv"></b></label><input class="demo-slider evm-step" id="evm-step" type="range" min="0" max="1" step="1" value="0"></div>
    <div class="cmp">
      <div class="cmp-cell"><h5>${T("代码（反汇编，pc 为十六进制）", "Code (disassembled, pc in hex)")}</h5><pre class="code evm-code" style="max-height:300px;overflow:auto;margin:0"></pre></div>
      <div class="cmp-cell"><h5>${T("刚执行的指令", "Instruction just executed")}</h5><div class="evm-ins"></div>
        <h5 style="margin-top:12px">${T("栈（栈顶在上，最多 1,024 项）", "Stack (top first, at most 1,024 items)")}</h5><div class="evm-stack"></div></div>
    </div>
    <div class="cmp">
      <div class="cmp-cell"><h5>${T("内存（每行 32 字节）", "Memory (32 bytes per row)")}</h5><div class="evm-mem"></div></div>
      <div class="cmp-cell"><h5>${T("存储（插槽 → 值）", "Storage (slot → value)")}</h5><div class="evm-sto"></div></div>
    </div>
    <div class="evm-gas"></div>
    <div class="evm-math"></div>
    <div class="evm-res"></div>
    <p class="demo-tip">${T("试试：在 counter 里分别选 increment() 和 count()，看分发器怎样读出前 4 个字节、比较选择器、跳到对应的 JUMPDEST；在 store42 里看同一个插槽第一次写入（冷、从 0 到非 0）要 22,100 Gas，紧接着读回只要 100。", "Try it: in counter pick increment() and then count() and watch the dispatcher read the first 4 bytes, compare selectors and jump to the matching JUMPDEST; in store42 see the first write to a slot (cold, zero to non-zero) cost 22,100 gas while reading it straight back costs 100.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let run = null, lines = [], pcLine = new Map(), init = {}, cur = 0;

  function inputs() {
    const P = PROGRAMS[st.prog];
    let calldata = P.calldata || "0x", storage = P.storage || {}, caller = P.caller || REMI;
    if (st.prog === "loopSum") calldata = toWord(st.n);
    if (st.prog === "counter") { calldata = st.cfn === "inc" ? "0x" + E.selector("increment()") : st.cfn === "get" ? "0x" + E.selector("count()") : "0x12345678"; storage = { 0: BigInt(st.c0) }; }
    if (st.prog === "miniToken") calldata = st.mt === "bal" ? E.encodeCall("balanceOf(address)", [REMI]) : E.encodeCall("transfer(address,uint256)", [SAM, st.mt === "t250" ? 250n : 5000n]);
    if (st.prog === "revertDemo") caller = st.who === "remi" ? REMI : MALLORY;
    return { code: P.code, calldata, storage, caller };
  }
  function variants() {
    const box = $(".evm-var");
    if (st.prog === "loopSum") {
      box.innerHTML = slider("evm-n", T("n（calldata 第一个字）", "n (first calldata word)"), 0, 20, 1, st.n);
      bindSliders(box, { "evm-n": (v) => String(v) }, (v) => { if (v["evm-n"] !== st.n) { st.n = v["evm-n"]; load(); } });
    } else if (st.prog === "counter") {
      box.innerHTML = `<div class="demo-row"><span class="demo-label">calldata</span>${seg("evm-cfn", [["inc", "increment()"], ["get", "count()"], ["bad", "0x12345678"]], st.cfn)}</div>
        <div class="demo-row"><span class="demo-label">${T("插槽 0 的初值", "Slot 0 starts at")}</span>${seg("evm-c0", [["0", "0"], ["5", "5"]], st.c0)}</div>`;
      onSeg(box, "evm-cfn", (v) => { st.cfn = v; load(); });
      onSeg(box, "evm-c0", (v) => { st.c0 = v; load(); });
    } else if (st.prog === "miniToken") {
      box.innerHTML = `<div class="demo-row"><span class="demo-label">${T("调用（雷米发起；雷米余额 1,000）", "Call (from Remi; Remi holds 1,000)")}</span>${seg("evm-mt", [["t250", "transfer(Sam, 250)"], ["t5000", "transfer(Sam, 5000)"], ["bal", "balanceOf(Remi)"]], st.mt)}</div>`;
      onSeg(box, "evm-mt", (v) => { st.mt = v; load(); });
    } else if (st.prog === "revertDemo") {
      box.innerHTML = `<div class="demo-row"><span class="demo-label">${T("调用者（owner = 雷米）", "Caller (owner = Remi)")}</span>${seg("evm-who", [["remi", T("雷米", "Remi")], ["mallory", T("马洛里", "Mallory")]], st.who)}</div>`;
      onSeg(box, "evm-who", (v) => { st.who = v; load(); });
    } else box.innerHTML = "";
  }
  function load() {
    const inp = inputs();
    run = runEVM(inp, { maxSteps: 5000 });
    const P = PROGRAMS[st.prog];
    $(".evm-desc").innerHTML = `${esc(en ? P.en : P.zh)} · ${T("代码", "code")} ${(P.code.length - 2) / 2} ${T("字节", "bytes")} · calldata <code>${esc(E.short(inp.calldata, 10))}</code>`;
    lines = disassemble(P.code); pcLine = new Map(lines.map((l, i) => [l.pc, i]));
    init = {}; for (const [k, v] of Object.entries(inp.storage)) if (BigInt(v)) init[toWord(BigInt(k))] = toWord(BigInt(v));
    const sl = $(".evm-step"); sl.max = String(run.trace.length); sl.value = "0";
    go(0);
  }
  const word = (h) => { const s = String(h); return s.length > 22 ? E.short(s, 8) : s; };
  function go(i) {
    cur = Math.max(0, Math.min(run.trace.length, i));
    const N = run.trace.length, t = cur ? run.trace[cur - 1] : null;
    $(".evm-step").value = String(cur);
    $(".evm-stepv").textContent = `${cur} / ${N}`;
    // code listing with the instruction just executed highlighted
    const hl = t ? pcLine.get(t.pc) : -1;
    $(".evm-code").innerHTML = lines.map((l, k) => {
      const txt = `${l.pc.toString(16).padStart(4, "0")}  ${l.name}${l.arg ? " " + (l.arg.length > 22 ? E.short(l.arg, 6) : l.arg) : ""}`;
      return k === hl ? `<span style="background:var(--orange);color:var(--paper);border-radius:4px;padding:0 4px">${esc(txt)}</span>` : esc(txt);
    }).join("\n");
    // keep the current instruction visible in long listings (miniToken, loops)
    const pre = $(".evm-code"), mark = pre.querySelector && pre.querySelector("span");
    if (mark && typeof mark.getBoundingClientRect === "function" && typeof pre.getBoundingClientRect === "function") {
      const d = mark.getBoundingClientRect().top - pre.getBoundingClientRect().top;
      if (d < 0 || d > pre.clientHeight - 24) pre.scrollTop += d - pre.clientHeight / 2;
    }
    // instruction panel
    if (!t) $(".evm-ins").innerHTML = `<p class="demo-meta">${T("还没开始：pc = 0，栈和内存都是空的，Gas 已备好。点“下一步”。", "Not started: pc = 0, empty stack and memory, gas loaded. Press Next.")}</p>`;
    else {
      const info = OPCODES[t.op];
      $(".evm-ins").innerHTML = `<div class="kv">
        <span class="k">pc</span><span class="v"><code>0x${t.pc.toString(16).padStart(4, "0")}</code></span>
        <span class="k">${T("指令", "opcode")}</span><span class="v hl"><code>${esc(t.name)}${t.arg ? " " + esc(word(t.arg)) : ""}</code> <small>(0x${t.op.toString(16).padStart(2, "0")})</small></span>
        <span class="k">${T("作用", "does")}</span><span class="v">${esc(info ? (en ? info.en : info.zh) : "")}</span>
        <span class="k">${T("取出 → 压入", "pops → pushes")}</span><span class="v"><code>${esc((t.stackIn || []).map(word).join(", ") || "—")}</code> → <code>${esc((t.stackOut || []).map(word).join(", ") || "—")}</code></span>
        <span class="k">gas</span><span class="v">${t.gasCost.toLocaleString("en-US")}${t.memGas ? T(`（含内存扩展 ${t.memGas}）`, ` (incl. memory growth ${t.memGas})`) : ""}</span>
        ${t.note ? `<span class="k">${T("说明", "note")}</span><span class="v">${esc(en ? t.note : t.noteZh)}</span>` : ""}
        ${t.error ? `<span class="k">${T("错误", "error")}</span><span class="v" style="color:var(--red)">${esc(t.error)}</span>` : ""}
      </div>`;
    }
    // stack (top first)
    const stack = t ? t.stack.slice().reverse() : [];
    $(".evm-stack").innerHTML = stack.length ? `<table>${stack.slice(0, 10).map((v, k) => `<tr><td>${k === 0 ? T("栈顶", "top") : k}</td><td><code>${esc(word(v))}</code></td></tr>`).join("")}${stack.length > 10 ? `<tr><td>…</td><td>+${stack.length - 10}</td></tr>` : ""}</table>` : `<p class="demo-meta">${T("（空）", "(empty)")}</p>`;
    // memory rows
    const mem = t ? t.memory.slice(2) : "";
    const rows = []; for (let o = 0; o < mem.length; o += 64) rows.push([o / 2, mem.slice(o, o + 64)]);
    $(".evm-mem").innerHTML = rows.length ? `<div class="hexview"><code>${rows.slice(0, 8).map(([o, h]) => `0x${o.toString(16).padStart(2, "0")}: ${h}`).join("<br>")}</code></div>` : `<p class="demo-meta">${T("（空：0 字节）", "(empty: 0 bytes)")}</p>`;
    // storage = initial + writes up to this step
    const sto = { ...init };
    if (t) for (const w of run.storageWrites) if (w.step <= t.step) { if (BigInt(w.after)) sto[w.slot] = w.after; else delete sto[w.slot]; }
    const ks = Object.keys(sto);
    $(".evm-sto").innerHTML = ks.length ? `<table>${ks.map((k) => `<tr><td><code>${esc(E.short(k, 4))}</code></td><td><code>${esc(E.short(sto[k], 4))}</code> = ${BigInt(sto[k]) > 10n ** 12n ? E.short(BigInt(sto[k]).toString(), 5) : BigInt(sto[k])}</td></tr>`).join("")}</table>` : `<p class="demo-meta">${T("（所有插槽都是 0）", "(every slot is 0)")}</p>`;
    // gas
    let used = 0; for (let k = 0; k < cur; k++) used += run.trace[k].gasCost;
    $(".evm-gas").innerHTML = meters([[T("已用 Gas", "Gas used"), used, Math.max(run.gasUsed, 1), 0, `${used.toLocaleString("en-US")} / ${run.gasUsed.toLocaleString("en-US")}`]]);
    $(".evm-math").innerHTML = t && t.memGas ? mathLine(String.raw`C_{\text{mem}}(a) = 3a + \left\lfloor \tfrac{a^2}{512} \right\rfloor,\quad a = ${t.memory.length > 2 ? (t.memory.length - 2) / 64 : 0} \Rightarrow ${(() => { const a = (t.memory.length - 2) / 64; return 3 * a + Math.floor((a * a) / 512); })()}\ \text{gas ${T("（累计）", "in total")}}`) : "";
    // result at the end
    if (cur === N) {
      const r = run;
      const out = r.success ? T("成功", "success") : r.reverted ? T("回滚（REVERT）", "reverted (REVERT)") : T("异常停止：", "exceptional halt: ") + r.error;
      $(".evm-res").innerHTML = stats([
        [T("结果", "Outcome"), out, r.success ? "pos" : "neg"],
        [T("执行 Gas", "Execution gas"), r.gasUsed.toLocaleString("en-US"), "acc"],
        [T("返回", "Returned"), r.returnWord != null ? String(r.returnWord) : r.revertReason ? `"${esc(r.revertReason)}"` : r.returnData === "0x" ? T("（无）", "(nothing)") : esc(E.short(r.returnData, 6))],
        [T("事件日志", "Logs"), String(r.logs.length)],
      ]);
    } else $(".evm-res").innerHTML = "";
  }
  onSeg(root, "evm-prog", (v) => { st.prog = v; variants(); load(); });
  $(".evm-first").addEventListener("click", () => go(0));
  $(".evm-prev").addEventListener("click", () => go(cur - 1));
  $(".evm-next").addEventListener("click", () => go(cur + 1));
  $(".evm-last").addEventListener("click", () => go(run.trace.length));
  $(".evm-step").addEventListener("input", (e) => go(+e.target.value));
  variants();
  load();
}
