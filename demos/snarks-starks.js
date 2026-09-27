// snarks-starks — FRI over F_97 with blowup 4 (real arithmetic and real Merkle commitments, _zk.friCommit / friQuery).
// Honest prover: f = 6x⁷ + 2x⁶ + 9x⁵ + 5x⁴ + x³ + 4x² + x + 3 folds 7 → 3 → 1 → 0 and ends in a constant.
// Cheater A: a degree-11 polynomial claimed to be < 8, folded honestly: the last layer is not constant → rejected at once.
// Cheater B: same polynomial, but the prover fakes a constant last layer: the fold checks catch it at 3 of 4 positions,
// so each query fools the verifier with probability 1/4. Query positions come from a seeded rng (no grinding, toy sizes).
import * as E from "./_eth.js";
import * as Z from "./_zk.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

const F = Z.F97;
const HONEST = [3n, 1n, 4n, 1n, 5n, 9n, 2n, 6n];
const CHEAT = [3n, 1n, 4n, 1n, 5n, 9n, 2n, 6n, 1n, 1n, 1n, 7n];
const P = (c) => Z.polyTex(c, "x", { p: 97n });

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "honest", vals = {}, seed = 11;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("FRI：只用哈希证明“这个多项式次数很低”（F₉₇，扩张 4 倍）", "FRI: prove “this polynomial has low degree” with hashes only (F₉₇, blowup 4)")}</div>
    <div class="demo-row"><span class="demo-label">${T("证明者", "Prover")}</span>
      ${seg("ss-mode", [["honest", T("诚实：7 次", "honest: degree 7")], ["cheatA", T("作弊 A：11 次，照实折叠", "cheater A: degree 11, folds honestly")], ["cheatB", T("作弊 B：11 次，伪造最后一层", "cheater B: degree 11, fakes the last layer")]], mode)}</div>
    <div class="demo-grid">
      ${slider("ss-beta", T("折叠挑战 β", "Folding challenge β"), 1, 96, 1, 5)}
      ${slider("ss-q", T("查询次数 s", "Queries s"), 1, 10, 1, 3)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn on ss-run">${T("验证方随机查询", "Verifier queries at random")}</button></div>
    <div class="ss-coef"></div>
    <div class="ss-layers"></div>
    <div class="ss-stats"></div>
    <div class="ss-math"></div>
    <div class="demo-log ss-log"></div>
    <p class="demo-tip">${T("试试：诚实模式下每次查询都通过，最后一层是常数（β = 5 时是 36）。作弊 A 一眼就被识破：最后一层不是常数。作弊 B 更狡猾——它把最后一层伪造成常数，但折叠检查在 4 个位置里有 3 个对不上：查 1 次被骗的机会是 1/4，查 10 次只剩约百万分之一。", "Try it: in honest mode every query passes and the last layer is a constant (36 with β = 5). Cheater A is caught at a glance: the last layer is not constant. Cheater B is craftier — it fakes a constant last layer, but the fold check fails at 3 of 4 positions: one query is fooled with probability 1/4, ten queries about one in a million.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ss-log");

  const build = () => {
    const beta = BigInt(vals["ss-beta"] ?? 5);
    const coeffs = mode === "honest" ? HONEST : CHEAT;
    const proto = Z.friProtocol(F, coeffs, beta, { bound: 8 });
    let fc = Z.friCommit(F, coeffs, { blowup: 4, betas: beta, bound: 8 });
    let consistent = 1;
    if (mode === "cheatB") {
      const last = fc.layers.length - 1, real = fc.layers[last].evals, c = real[0];
      const fake = real.map(() => c), commitment = Z.commitEvals(fake);
      consistent = real.filter((v) => v === c).length / real.length;
      fc = { ...fc, layers: fc.layers.map((L, i) => (i === last ? { ...L, evals: fake, root: commitment.root, commitment } : L)), finalOk: true, finalConstant: c, realLast: real };
    }
    return { beta, proto, fc, consistent };
  };

  const draw = (runQueries) => {
    const { beta, proto, fc, consistent } = build();
    $(".ss-coef").innerHTML = mathLine(String.raw`\begin{aligned} ${proto.layers.map((L) => String.raw`f_{${L.round}}(x) &= ${P(L.coeffs)} && \text{${T("次数", "degree")} } ${L.degree} ${L.withinBound ? "" : String.raw`\;(> ${L.bound - 1})`}`).join(String.raw` \\ `)} \end{aligned}`);
    $(".ss-layers").innerHTML = `<table><thead><tr><th>${T("层", "layer")}</th><th>${T("定义域大小", "domain size")}</th><th>ω</th><th>${T("Merkle 根（承诺）", "Merkle root (commitment)")}</th><th>${T("取值（前 8 个）", "values (first 8)")}</th></tr></thead><tbody>${fc.layers.map((L, i) => `<tr class="${i === fc.layers.length - 1 ? "hl" : ""}"><td>${i}</td><td>${L.size}</td><td>${L.omega}</td><td><code>${E.short(L.root, 5)}</code></td><td><code>${L.evals.slice(0, 8).join(", ")}${L.evals.length > 8 ? ", …" : ""}</code></td></tr>`).join("")}</tbody></table>`
      + (mode === "cheatB" ? `<p class="demo-meta">${T("真实的最后一层是", "The real last layer is")} [${fc.realLast.join(", ")}]${T("，证明者却承诺了", ", but the prover committed to")} [${fc.layers[fc.layers.length - 1].evals.join(", ")}].</p>` : "");
    const s = vals["ss-q"] ?? 3;
    let passed = 0;
    if (runQueries) {
      log.innerHTML = "";
      const r = E.rng(seed++);
      for (let k = 0; k < s; k++) {
        const idx = Math.floor(r() * fc.domainSize);
        const q = Z.friQuery(F, fc, idx);
        if (q.ok) passed++;
        const bad = q.checks.find((c) => !c.ok);
        const detail = q.checks.map((c) => `L${c.layer}→L${c.layer + 1}: ${T("由", "from")} f(${c.x}) = ${c.fx}, f(−${c.x}) = ${c.fminusx} ${T("算得", "expect")} ${c.expected} ${c.expected === c.got ? "=" : "≠"} ${c.got}`).join(" · ");
        logLine(log, `${T("查询", "Query")} #${k + 1} ${T("位置", "at position")} ${idx}: ${detail}${!fc.finalOk ? T(" · 最后一层不是常数", " · last layer is not constant") : ""} → ${q.ok ? "✓" : bad ? T(`✗ 第 ${bad.layer} 层折叠对不上`, `✗ fold mismatch at layer ${bad.layer}`) : "✗"}`, q.ok ? "ok" : "bad");
      }
    }
    const accepted = runQueries ? passed === s : null;
    const fool = mode === "honest" ? 1 : mode === "cheatA" ? 0 : consistent ** s;
    $(".ss-stats").innerHTML = stats([
      [T("声称的次数界", "Claimed degree bound"), "< 8", "acc"],
      [T("实际次数", "Actual degree"), String(proto.actualDegree), proto.actualDegree < 8 ? "pos" : "neg"],
      [T("最后一层是常数？", "Last layer constant?"), fc.finalOk ? T("是", "yes") : T("否", "no"), fc.finalOk ? "pos" : "neg"],
      [T("本次结果", "This run"), accepted == null ? "—" : accepted ? T(`接受（${passed}/${s}）`, `accepted (${passed}/${s})`) : T(`拒绝（${passed}/${s}）`, `rejected (${passed}/${s})`), accepted == null ? "" : accepted === (mode === "honest") ? "pos" : "neg"],
      [T("作弊者骗过 s 次查询的概率", "Chance a cheater survives s queries"), mode === "honest" ? "—" : fool.toExponential(2), "acc"],
    ]);
    $(".ss-math").innerHTML = mathLine(String.raw`\begin{aligned} f(x) &= f_e(x^2) + x\,f_o(x^2) \;\longrightarrow\; f_e + \beta\,f_o, \quad \beta = ${beta} \\ f'(x^2) &= \frac{f(x) + f(-x)}{2} + \beta\,\frac{f(x) - f(-x)}{2x}${mode === "cheatB" ? String.raw` \\ \Pr[\text{${T("被骗", "fooled")}}] &= \left(\tfrac{${Math.round(consistent * 4)}}{4}\right)^{${s}}` : ""} \end{aligned}`);
  };

  bindSliders(root, { "ss-beta": (v) => String(v), "ss-q": (v) => String(v) }, (v) => { vals = v; draw(false); });
  onSeg(root, "ss-mode", (v) => { mode = v; draw(true); });
  $(".ss-run").addEventListener("click", () => draw(true));
  draw(true);
}
