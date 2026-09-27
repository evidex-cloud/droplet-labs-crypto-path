// circuits — R1CS → QAP workbench for Vitalik's x³ + x + 5 = 35 over F_97 (real arithmetic, _zk.js).
// Change x, the claimed output or any witness entry: the failing R1CS row lights up, the QAP remainder stops being zero,
// and the one-point check A(τ)B(τ) − C(τ) = H(τ)Z(τ) fails. No trusted setup, no pairings (τ is in plain sight here).
import * as Z from "./_zk.js";
import { slider, bindSliders, stats, mathLine } from "./_viz.js";

const F = Z.F97;
const R = Z.cubicR1CS();
const QAP = Z.r1csToQap(F, R.A, R.B, R.C);
const P = (c) => Z.polyTex(c, "x", { p: 97n });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const names = R.vars; // ["~one","x","~out","sym_1","y","sym_2"]
  let w = Z.cubicWitness(3n);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("R1CS → QAP 工作台：x³ + x + 5 = 35（在 F₉₇ 上）", "R1CS → QAP workbench: x³ + x + 5 = 35 (over F₉₇)")}</div>
    <div class="demo-grid">
      ${slider("cir-x", T("私密输入 x", "Private input x"), 0, 96, 1, 3)}
      ${slider("cir-out", T("公开声明的输出", "Claimed public output"), 0, 96, 1, 35)}
    </div>
    <div class="demo-label">${T("见证向量 w（可以直接改任意一项）", "Witness vector w (edit any entry)")}</div>
    <div class="demo-grid-3 cir-w" style="grid-template-columns:repeat(auto-fit,minmax(88px,1fr))">
      ${names.map((n, j) => `<label class="demo-field"><span class="demo-label">${n}</span><input class="demo-inp" data-j="${j}" type="number" min="0" max="96" value="${w[j]}" ${j === 0 ? "disabled" : ""}></label>`).join("")}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn cir-reset">${T("按 x 重算诚实见证", "Recompute the honest witness from x")}</button></div>
    <div class="cir-rows"></div>
    <div class="cir-stats"></div>
    <div class="cir-qap"></div>
    ${slider("cir-tau", T("随机点 τ（真实 SNARK 里它藏在可信设置中）", "Random point τ (hidden inside a trusted setup in a real SNARK)"), 0, 96, 1, 5)}
    <div class="cir-tau-out"></div>
    <p class="demo-tip">${T("试试：把 x 拖到 4、输出仍声称 35——第 4 行约束失败，余式不再是 0，单点检查也对不上。再把见证里的 sym_1 改成别的数：失败的是第 1、2 行。四个约束是否全部成立，等价于一个多项式能否被 Z(x) 整除。", "Try it: drag x to 4 while still claiming 35 — row 4 fails, the remainder is no longer 0 and the one-point check breaks. Then overwrite sym_1 in the witness: rows 1 and 2 fail. All four constraints holding is the same thing as one polynomial being divisible by Z(x).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const syncInputs = () => root.querySelectorAll(".cir-w input").forEach((inp) => { inp.value = String(w[+inp.dataset.j]); });

  const draw = () => {
    const chk = Z.r1csCheck(F, R, w);
    const rowsHtml = chk.rows.map((r, i) => {
      const vec = (M) => `[${M[i].join(",")}]`;
      return `<tr class="${r.ok ? "" : "hl"}"><td>${r.i}</td><td><code>${R.gates[i]}</code></td><td><code>${vec(R.A)}</code><br><code>${vec(R.B)}</code><br><code>${vec(R.C)}</code></td><td>${r.aw} × ${r.bw} = ${r.ab}</td><td>${r.cw}</td><td>${r.ok ? "✓" : "✗"}</td></tr>`;
    }).join("");
    $(".cir-rows").innerHTML = `<table><thead><tr><th>#</th><th>${T("门", "gate")}</th><th>A<sub>i</sub> / B<sub>i</sub> / C<sub>i</sub></th><th>(A·w)(B·w)</th><th>C·w</th><th></th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    const q = Z.qapCheck(F, QAP, w);
    $(".cir-stats").innerHTML = stats([
      [T("满足的约束", "Constraints satisfied"), `${chk.rows.filter((r) => r.ok).length} / 4`, chk.ok ? "pos" : "neg"],
      [T("余式为零？", "Remainder zero?"), q.ok ? T("是：Z(x) 整除 T(x)", "yes: Z(x) divides T(x)") : T("否", "no"), q.ok ? "pos" : "neg"],
      [T("失败的行", "Failing rows"), chk.failing.length ? chk.failing.join(", ") : "—", chk.ok ? "" : "neg"],
    ]);
    $(".cir-qap").innerHTML = mathLine(String.raw`\begin{aligned}
      A(x) &= ${P(q.Apoly)}, \quad B(x) = ${P(q.Bpoly)} \\
      C(x) &= ${P(q.Cpoly)} \\
      T(x) &= A(x)B(x) - C(x) = ${P(q.T)} \\
      Z(x) &= (x-1)(x-2)(x-3)(x-4) = ${P(QAP.Z)} \\
      H(x) &= ${P(q.H)}, \quad \text{${T("余式", "remainder")}} = ${P(q.remainder)}
    \end{aligned}`);
    drawTau(q);
  };
  const drawTau = (q) => {
    const tau = BigInt(vals["cir-tau"] ?? 5);
    const at = Z.qapCheckAt(F, QAP, q, tau);
    $(".cir-tau-out").innerHTML = mathLine(String.raw`\begin{aligned} A(${tau})B(${tau}) - C(${tau}) &= ${at.A} \times ${at.B} - ${at.C} \equiv ${at.lhs} \\ H(${tau})Z(${tau}) &= ${at.H} \times ${at.Z} \equiv ${at.rhs} \quad ${at.ok ? String.raw`\checkmark` : String.raw`\ne \text{ ${T("左边", "left side")}}`} \end{aligned}`)
      + (Z.polyEval(F, QAP.Z, tau) === 0n ? `<p class="demo-meta">${T("τ 落在 1–4 上，Z(τ) = 0：这样的点什么也检查不出来，真实系统会避开定义域。", "τ lies in 1–4 where Z(τ) = 0: such a point checks nothing, which is why real systems pick τ outside the domain.")}</p>` : "");
  };

  bindSliders(root, { "cir-x": (v) => String(v), "cir-out": (v) => String(v), "cir-tau": (v) => String(v) }, (v) => {
    const changedWitness = v["cir-x"] !== vals["cir-x"] || v["cir-out"] !== vals["cir-out"];
    vals = v;
    if (changedWitness) { w = Z.cubicWitness(BigInt(v["cir-x"]), BigInt(v["cir-out"])).map((t) => F.norm(t)); syncInputs(); draw(); }
    else drawTau(Z.qapCheck(F, QAP, w));
  });
  root.querySelectorAll(".cir-w input").forEach((inp) => inp.addEventListener("input", () => {
    const j = +inp.dataset.j; if (j === 0) return;
    const v = Math.max(0, Math.min(96, Math.round(+inp.value || 0)));
    w = w.slice(); w[j] = BigInt(v); draw();
  }));
  $(".cir-reset").addEventListener("click", () => { w = Z.cubicWitness(BigInt(vals["cir-x"]), BigInt(vals["cir-out"])).map((t) => F.norm(t)); syncInputs(); draw(); });
}
