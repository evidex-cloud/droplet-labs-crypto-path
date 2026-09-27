// move-chains-blockstm — a simplified Block-STM run (Aptos): 8 transactions, k threads, optimistic execution,
// validation in block order, aborts and ESTIMATE waits. Simulated, no network; one time step = one execution.
import { seg, onSeg, stats, stepper, bindStepper, mathLine, esc } from "./_viz.js";

// Each transaction: label, keys it reads and writes (every key here is read-modify-write).
const SCEN = {
  pay: [["Remi→Sam", "remi", "sam"], ["Ana→Bo", "ana", "bo"], ["Cy→Di", "cy", "di"], ["Ed→Fay", "ed", "fay"], ["Gus→Hal", "gus", "hal"], ["Ivy→Jo", "ivy", "jo"], ["Kit→Lu", "kit", "lu"], ["Mo→Ned", "mo", "ned"]],
  pool: [["Sam swap", "pool", "sam"], ["Ana swap", "pool", "ana"], ["Bo swap", "pool", "bo"], ["Cy swap", "pool", "cy"], ["Di swap", "pool", "di"], ["Ed swap", "pool", "ed"], ["Fay swap", "pool", "fay"], ["Gus swap", "pool", "gus"]],
  mixed: [["Sam swap", "pool", "sam"], ["Remi→Ana", "remi", "ana"], ["Bo swap", "pool", "bo"], ["Cy→Di", "cy", "di"], ["Sam→Ed", "sam", "ed"], ["Fay→Gus", "fay", "gus"], ["Hal swap", "pool", "hal"], ["Ivy→Jo", "ivy", "jo"]],
};

// Simplified Block-STM. Returns the per-step log and totals.
export function blockSTM(txs, k) {
  const n = txs.length;
  const deps = txs.map((t, i) => t.keys.map((K) => { for (let j = i - 1; j >= 0; j--) if (txs[j].keys.includes(K)) return j; return -1; }));
  const inc = Array(n).fill(0), state = Array(n).fill("todo"), seen = Array(n).fill(null);
  const steps = []; let execs = 0;
  for (let guard = 0; guard < 6 * n + 10; guard++) {
    if (state.every((s) => s === "done")) break;
    const pick = [], waiting = [];
    for (let i = 0; i < n; i++) {
      if (state[i] === "done") continue;
      if (deps[i].some((j) => j >= 0 && state[j] === "aborted")) { waiting.push(i); continue; } // ESTIMATE: wait
      if (pick.length < k) pick.push(i);
    }
    // everyone picked reads the multi-version memory as it was at the start of the step
    for (const i of pick) seen[i] = deps[i].map((j) => (j >= 0 && state[j] === "done" ? j + ":" + inc[j] : "storage"));
    for (const i of pick) { inc[i]++; state[i] = "done"; execs++; }
    const aborted = [];
    for (let i = 0; i < n; i++) { // validate in block order
      if (state[i] !== "done") continue;
      const ok = deps[i].every((j, r) => (j < 0 ? seen[i][r] === "storage" : state[j] === "done" && seen[i][r] === j + ":" + inc[j]));
      if (!ok) { state[i] = "aborted"; aborted.push(i); }
    }
    steps.push({ pick, waiting, aborted, done: state.map((s) => s === "done") });
  }
  return { steps, execs, n };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let scen = "mixed", k = 4, go = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Block-STM 一步一步跑（简化，模拟）", "Block-STM, one step at a time (simplified, simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("区块内容", "Block")}</span>${seg("bst-sc", [["pay", T("8 笔互不相干的付款", "8 unrelated payments")], ["mixed", T("混合：3 笔碰同一个池子", "mixed: 3 swaps hit one pool")], ["pool", T("8 笔都在同一个池子换币", "all 8 swaps in one pool")]], scen)}</div>
    <div class="demo-row"><span class="demo-label">${T("线程数", "Threads")}</span>${seg("bst-k", [["2", "2"], ["4", "4"], ["8", "8"]], String(k))}</div>
    <div class="bst-stats"></div>
    <div class="bst-step"></div>
    <div class="bst-stepper"></div>
    <div class="bst-math"></div>
    <p class="demo-tip">${T("看什么：互不相干的付款一次就全部通过；都去碰同一个池子时，后面的交易读到旧值被中止（红色），只能排队重跑，并行几乎退化成串行。", "What to notice: unrelated payments all pass on the first try; when everyone touches the same pool, later transactions read stale values, abort (red) and queue for a re-run — parallelism collapses to almost sequential.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const render = () => {
    const txs = SCEN[scen].map(([label, a, b]) => ({ label, keys: [a, b] }));
    const res = blockSTM(txs, k), S = res.steps.length;
    $(".bst-stats").innerHTML = stats([
      [T("时间步", "Time steps"), `${S}`, "acc"],
      [T("执行次数", "Executions"), `${res.execs}`, ""],
      [T("重跑", "Re-executions"), `${res.execs - res.n}`, res.execs > res.n ? "neg" : "pos"],
      [T("相对串行的加速", "Speedup vs sequential"), `${(res.n / S).toFixed(2)}×`, res.n / S > 1.5 ? "pos" : "neg"],
    ]);
    $(".bst-math").innerHTML = mathLine(String.raw`\text{${T("加速", "speedup")}} = \frac{n}{\text{${T("时间步", "steps")}}} = \frac{${res.n}}{${S}} = ${(res.n / S).toFixed(2)}`)
      + mathLine(String.raw`\text{${T("执行次数", "executions")}} = n + \text{${T("重跑", "re-runs")}} = ${res.n} + ${res.execs - res.n} = ${res.execs}`);
    $(".bst-stepper").innerHTML = S > 1 ? stepper("bst-st", S, lang) : "";
    const show = (i) => {
      const st = res.steps[i];
      const cells = txs.map((t, j) => {
        const running = st.pick.includes(j), ab = st.aborted.includes(j), wait = st.waiting.includes(j);
        const bg = ab ? "var(--red-soft)" : st.done[j] ? "var(--green-soft)" : "var(--paper)";
        const bd = running ? "2px solid var(--orange)" : "1px solid var(--line)";
        const tag = running ? (ab ? T("跑了·中止", "ran · aborted") : T("跑了·通过", "ran · valid")) : ab ? T("被连带中止", "aborted (cascade)") : wait ? T("等待 ESTIMATE", "waits (ESTIMATE)") : st.done[j] ? T("已通过", "valid") : T("未开始", "not started");
        const tc = ab ? "var(--red)" : st.done[j] ? "var(--green)" : "var(--muted)";
        return `<div style="border:${bd};border-radius:10px;padding:6px 8px;background:${bg};min-width:0" title="${esc(t.keys.join(", "))}"><b>T${j + 1}</b> <small>${esc(t.label)}</small><br><small style="color:${tc}">${tag}</small></div>`;
      }).join("");
      $(".bst-step").innerHTML = `<div class="demo-label">${T("第", "Step ")}${i + 1}${T(" 步", "")} · ${T("本步执行", "executing")}: ${st.pick.map((j) => "T" + (j + 1)).join(", ") || "—"}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;margin:10px 0">${cells}</div><p class="demo-meta">${T("橙色边框 = 本步正在执行；绿色 = 已通过验证；红色 = 读到过期值而中止，等待重跑。", "Orange border = executing in this step; green = validated; red = read a stale value and aborted, waiting to re-run.")}</p>`;
    };
    if (S > 1) go = bindStepper(root, "bst-st", S, show); else show(0);
  };
  onSeg(root, "bst-sc", (v) => { scen = v; render(); });
  onSeg(root, "bst-k", (v) => { k = +v; render(); });
  render();
}
