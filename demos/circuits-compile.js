// circuits-compile — a tiny circuit compiler (_zk.compileExpr): type an arithmetic expression, get the flattened gates,
// the R1CS matrices' size and the witness for your inputs over F_97, and check every row. One gate per operation
// (Vitalik-style flattening); real compilers fold additions into linear combinations and emit fewer rows.
import * as Z from "./_zk.js";
import { seg, onSeg, stats, esc } from "./_viz.js";

const F = Z.F97;
const PRESETS = ["x^3 + x + 5", "x*y + 3", "(x + 1)^8", "a*b*c + a - 7"];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let src = PRESETS[0];
  const values = { x: 3, y: 4, a: 2, b: 5, c: 7 };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("迷你电路编译器：表达式 → 门 → R1CS", "A tiny circuit compiler: expression → gates → R1CS")}</div>
    <div class="demo-row"><span class="demo-label">${T("例子", "Examples")}</span>
      ${seg("cc-pre", PRESETS.map((p, i) => [String(i), p]), "0")}</div>
    <label class="demo-label" for="cc-src">${T("表达式（+ − * ^ 整数次幂 和括号）", "Expression (+ − * ^integer and parentheses)")}</label>
    <input class="demo-inp cc-src" id="cc-src" value="${esc(src)}" spellcheck="false">
    <div class="cc-inputs demo-grid-3"></div>
    <div class="cc-stats"></div>
    <div class="demo-block cc-gates"></div>
    <p class="demo-tip">${T("试试：(x + 1)^8 要 7 个乘法门，而 x^3 + x + 5 的加法也各占一个门——在 R1CS 里乘法才是真正的成本，加法可以并进线性组合里。再写一个带两个输入的表达式，看见证向量怎样一格一格地填满。", "Try it: (x + 1)^8 needs 7 multiplication gates, while in x^3 + x + 5 even the additions get a gate each — in R1CS only multiplications truly cost, additions can be folded into linear combinations. Then type an expression with two inputs and watch the witness vector fill up, one cell per wire.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    let C;
    try { C = Z.compileExpr(src); }
    catch (e) { $(".cc-gates").innerHTML = `<p class="demo-warn">${T("无法解析：", "Cannot parse: ")}${esc(e.message)}</p>`; $(".cc-stats").innerHTML = ""; $(".cc-inputs").innerHTML = ""; return; }
    const inputs = C.vars.filter((v) => v !== "~one" && v !== "~out" && !/^sym_\d+$/.test(v));
    for (const k of inputs) if (values[k] == null) values[k] = 1;
    $(".cc-inputs").innerHTML = inputs.map((k) => `<label class="demo-field"><span class="demo-label">${esc(k)} =</span><input class="demo-inp cc-in" data-k="${esc(k)}" type="number" min="0" max="96" value="${values[k]}"></label>`).join("");
    root.querySelectorAll(".cc-in").forEach((inp) => inp.addEventListener("input", () => { values[inp.dataset.k] = Math.max(0, Math.min(96, Math.round(+inp.value || 0))); drawBody(C, inputs); }));
    drawBody(C, inputs);
  };
  const drawBody = (C, inputs) => {
    const w = C.witness(Object.fromEntries(inputs.map((k) => [k, BigInt(values[k])])), F);
    const chk = Z.r1csCheck(F, C.A, C.B, C.C, w);
    const muls = C.gates.filter((g) => g.includes("*")).length;
    $(".cc-stats").innerHTML = stats([
      [T("门（约束行）", "Gates (constraint rows)"), String(C.gates.length), "acc"],
      [T("其中乘法门", "of which multiplications"), String(muls)],
      [T("变量数", "Variables"), String(C.vars.length)],
      [T("R1CS 矩阵", "R1CS matrices"), `${C.gates.length} × ${C.vars.length}`],
      [T("全部满足", "All rows hold"), chk.ok ? "✓" : "✗", chk.ok ? "pos" : "neg"],
    ]);
    $(".cc-gates").innerHTML = `<pre class="code"><code>${C.gates.map((g, i) => `${String(i + 1).padStart(2, " ")}  ${esc(g)}`).join("\n")}</code></pre>
      <div class="demo-label">${T("见证 w（模 97）", "Witness w (mod 97)")}</div>
      <table><tbody><tr>${C.vars.map((v) => `<th>${esc(v)}</th>`).join("")}</tr><tr>${w.map((x) => `<td>${x}</td>`).join("")}</tr></tbody></table>`;
  };

  onSeg(root, "cc-pre", (v) => { src = PRESETS[+v]; $(".cc-src").value = src; draw(); });
  $(".cc-src").addEventListener("input", (e) => { src = e.target.value; draw(); });
  draw();
}
