// zkvms-trace — what a zkVM actually proves: a toy RISC-V-flavoured machine runs a program, every cycle becomes one row of the
// execution trace, and constraints check each pair of consecutive rows (plus the first and last row). Mallory changes one result
// and recomputes the rest honestly: exactly one transition constraint fails. Arithmetic mod 97 for display; real zkVMs use 31- or
// 64-bit fields, 32 registers, memory and a few hundred columns. A teaching model, not a real ISA or prover.
import { seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const P = 97;
const md = (a) => ((a % P) + P) % P;
const PROGRAMS = {
  cubic: { code: [["MUL", 2, 1, 1], ["MUL", 3, 2, 1], ["ADD", 3, 3, 1], ["ADDI", 3, 3, 5], ["HALT"]], out: 3, input: 1 },
  loop: { code: [["ADD", 2, 2, 1], ["ADDI", 1, 1, -1], ["BNZ", 1, 0], ["HALT"]], out: 2, input: 1 },
};
const asm = (ins) => (ins[0] === "HALT" ? "HALT" : ins[0] === "BNZ" ? `BNZ r${ins[1]}, ${ins[2]}` : ins[0] === "ADDI" ? `ADDI r${ins[1]}, r${ins[2]}, ${ins[3]}` : `${ins[0]} r${ins[1]}, r${ins[2]}, r${ins[3]}`);

function execute(prog, x, tamperAt) {
  let pc = 0, regs = [0, md(x), 0, 0];
  const rows = [];
  for (let cyc = 0; cyc < 60; cyc++) {
    const ins = prog.code[pc];
    rows.push({ cyc, pc, op: ins[0], regs: regs.slice(), ins });
    if (ins[0] === "HALT") break;
    const next = regs.slice();
    let npc = pc + 1;
    if (ins[0] === "MUL") next[ins[1]] = md(regs[ins[2]] * regs[ins[3]]);
    if (ins[0] === "ADD") next[ins[1]] = md(regs[ins[2]] + regs[ins[3]]);
    if (ins[0] === "ADDI") next[ins[1]] = md(regs[ins[2]] + ins[3]);
    if (ins[0] === "BNZ" && regs[ins[1]] !== 0) npc = ins[2];
    if (tamperAt === cyc + 1 && ins[1] != null && ins[0] !== "BNZ") next[ins[1]] = md(next[ins[1]] + 1); // Mallory's edit
    regs = next; pc = npc;
  }
  return rows;
}
// the constraints between row i and row i+1 (what the zkVM's circuit checks for every cycle)
function checkTransition(a, b) {
  const ins = a.ins, out = [];
  let expPc = a.pc + 1;
  if (ins[0] === "BNZ") expPc = a.regs[ins[1]] !== 0 ? ins[2] : a.pc + 1;
  out.push({ txt: ins[0] === "BNZ" ? `pc' = (r${ins[1]} ≠ 0 ? ${ins[2]} : pc+1) = ${expPc}` : `pc' = pc + 1 = ${expPc}`, ok: b.pc === expPc });
  for (let k = 1; k <= 3; k++) {
    let exp = a.regs[k], lab = `r${k}' = r${k}`;
    if (ins[1] === k && ins[0] !== "BNZ") {
      if (ins[0] === "MUL") { exp = md(a.regs[ins[2]] * a.regs[ins[3]]); lab = `r${k}' = r${ins[2]}·r${ins[3]}`; }
      if (ins[0] === "ADD") { exp = md(a.regs[ins[2]] + a.regs[ins[3]]); lab = `r${k}' = r${ins[2]} + r${ins[3]}`; }
      if (ins[0] === "ADDI") { exp = md(a.regs[ins[2]] + ins[3]); lab = `r${k}' = r${ins[2]} ${ins[3] < 0 ? "−" : "+"} ${Math.abs(ins[3])}`; }
    }
    out.push({ txt: `${lab} = ${exp}`, ok: b.regs[k] === exp, main: ins[1] === k });
  }
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let prog = "cubic", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("程序 → 执行轨迹 → 约束（玩具 zkVM）", "Program → execution trace → constraints (a toy zkVM)")}</div>
    <div class="demo-row"><span class="demo-label">${T("程序", "Program")}</span>
      ${seg("zt-p", [["cubic", T("x³ + x + 5（直线代码）", "x³ + x + 5 (straight line)")], ["loop", T("1 + 2 + … + n（循环）", "1 + 2 + … + n (loop)")]], prog)}</div>
    <div class="demo-grid">
      ${slider("zt-x", T("输入 r1（x 或 n）", "Input r1 (x or n)"), 1, 12, 1, 3)}
      ${slider("zt-bad", T("马洛里篡改第几个周期的结果（0 = 不篡改）", "Mallory alters the result of cycle (0 = honest)"), 0, 8, 1, 0)}
    </div>
    <div class="zt-code"></div>
    <div class="zt-trace"></div>
    <div class="zt-stats"></div>
    <div class="zt-math"></div>
    <p class="demo-tip">${T("试试：把篡改设为 2——马洛里改了一个结果、之后照常计算，只有一条转移约束（标红的那一行）失败，但一条就足以让证明作废。再切到循环程序、把 n 调大：轨迹行数（也就是周期数）随 n 线性增长——zkVM 的成本按周期计。", "Try it: set the tamper to 2 — Mallory changes one result and then computes honestly, and exactly one transition constraint (the red row) fails, which is enough to void the proof. Then switch to the loop and raise n: the number of trace rows, the cycle count, grows linearly with n — a zkVM's cost is counted in cycles.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const p = PROGRAMS[prog], x = vals["zt-x"] ?? 3, bad = vals["zt-bad"] ?? 0;
    const rows = execute(p, x, bad);
    const honestOut = execute(p, x, 0).at(-1).regs[p.out];
    $(".zt-code").innerHTML = `<pre class="code"><code>${p.code.map((ins, i) => `${i}: ${asm(ins)}`).join("\n")}</code></pre>`;
    let failed = 0, total = 0;
    const body = rows.map((r, i) => {
      const cs = i + 1 < rows.length ? checkTransition(r, rows[i + 1]) : [];
      total += cs.length; const f = cs.filter((c) => !c.ok); failed += f.length;
      const shown = f.length ? f : cs.filter((c) => c.main || c.txt.startsWith("pc'")).slice(0, 2);
      return `<tr class="${f.length ? "hl" : ""}"><td>${r.cyc}</td><td>${r.pc}</td><td><code>${r.op}</code></td><td>${r.regs[1]}</td><td>${r.regs[2]}</td><td>${r.regs[3]}</td><td><small>${cs.length ? shown.map((c) => `${c.ok ? "✓" : "✗"} ${c.txt}`).join("<br>") : T("终止：检查边界约束", "halt: boundary check")}</small></td></tr>`;
    }).join("");
    $(".zt-trace").innerHTML = `<table><thead><tr><th>${T("周期", "cycle")}</th><th>pc</th><th>op</th><th>r1</th><th>r2</th><th>r3</th><th>${T("到下一行的约束", "constraints to the next row")}</th></tr></thead><tbody>${body}</tbody></table>`;
    const last = rows.at(-1), claimed = last.regs[p.out];
    const startOk = rows[0].pc === 0 && rows[0].regs[1] === md(x) && rows[0].regs[2] === 0 && rows[0].regs[3] === 0;
    $(".zt-stats").innerHTML = stats([
      [T("周期（轨迹行）", "Cycles (trace rows)"), String(rows.length), "acc"],
      [T("转移约束", "Transition constraints"), `${total - failed} / ${total} ✓`, failed ? "neg" : "pos"],
      [T("边界：起始状态", "Boundary: start state"), startOk ? "✓" : "✗", startOk ? "pos" : "neg"],
      [T("声称的输出", "Claimed output"), `r${p.out} = ${claimed}${claimed === honestOut ? "" : T(`（真实为 ${honestOut}）`, ` (true: ${honestOut})`)}`, claimed === honestOut ? "pos" : "neg"],
      [T("证明", "Proof"), failed ? T("无法生成（约束不满足）", "cannot exist (constraints fail)") : T("可以生成", "can be produced"), failed ? "neg" : "pos"],
    ]);
    $(".zt-math").innerHTML = mathLine(String.raw`\begin{aligned} s_{\text{mul}}(i)\,\big(r_d(i{+}1) - r_a(i)\,r_b(i)\big) &= 0 \\ s_{\text{add}}(i)\,\big(r_d(i{+}1) - r_a(i) - r_b(i)\big) &= 0 \\ pc(i{+}1) - pc(i) - 1 &= 0 \quad \text{${T("（非跳转指令）", "(non-branch rows)")}} \end{aligned}`);
  };

  bindSliders(root, { "zt-x": (v) => String(v), "zt-bad": (v) => (+v ? String(v) : T("无", "none")) }, (v) => { vals = v; draw(); });
  onSeg(root, "zt-p", (v) => { prog = v; draw(); });
}
