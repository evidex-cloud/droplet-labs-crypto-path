// signatures-curve — the curve y² = x³ + 7 over F_97 (the same equation as secp256k1, with a tiny prime): 78 points + ∞.
// Add two points (chord rule, with the wrapped "line" drawn mod 97), double a point (tangent rule), or multiply G by k and
// watch the multiples jump around — the reason going backwards (the discrete log) is hard. Uses _zk.smallCurve.
import * as Z from "./_zk.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const C = Z.smallCurve(), p = C.p, G = C.generator().G; // G = (1, 28), order 79
  const pts = C.points.filter((q) => !C.isInf(q));
  const key = (q) => `${q.x},${q.y}`;
  let mode = "add", P = G, Q = C.add(G, G), pickNext = "P", k = 13;
  const W = 420, H = 400, x0 = 44, y0 = 368, S = 330 / 96;
  const X = (x) => (x0 + x * S).toFixed(1), Y = (y) => (y0 - y * S).toFixed(1);
  const opts = (sel) => pts.map((q) => `<option value="${key(q)}"${key(q) === key(sel) ? " selected" : ""}>(${q.x}, ${q.y})</option>`).join("");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("小曲线游乐场：y² = x³ + 7，模 97", "Small-curve playground: y² = x³ + 7 over F₉₇")}</div>
    <div class="demo-row">${seg("sc-mode", [["add", T("两点相加 P + Q", "Add P + Q")], ["mul", T("数乘 k·G", "Multiply k·G")]], mode)}</div>
    <div class="sc-add">
      <div class="demo-grid">
        <div class="demo-field"><label class="demo-label" for="sc-p">P</label><select class="demo-sel sc-p" id="sc-p">${opts(P)}</select></div>
        <div class="demo-field"><label class="demo-label" for="sc-q">Q</label><select class="demo-sel sc-q" id="sc-q">${opts(Q)}</select></div>
      </div>
      <div class="demo-btns"><button type="button" class="demo-btn sc-dbl">${T("令 Q = P（倍点，切线）", "Set Q = P (doubling, tangent)")}</button>
        <button type="button" class="demo-btn sc-neg">${T("令 Q = −P（竖直线）", "Set Q = −P (vertical line)")}</button></div>
      <p class="demo-meta">${T("也可以直接点图上的点：先定 P，再定 Q。", "You can also click points on the plot: first P, then Q.")}</p>
    </div>
    <div class="sc-mul" hidden>${slider("sc-k", T("秘密 k", "Secret k"), 1, 79, 1, k)}</div>
    <div class="sc-plot"></div>
    <div class="sc-stats"></div>
    <div class="sc-math"></div>
    <p class="demo-tip">${T("看什么：加法的“直线”在模 97 之下会绕回来（浅蓝色小点），但它依然只穿过曲线上的三个点。数乘模式里，G、2G、3G……在图上毫无规律地跳：知道 k 算 k·G 很快，只看到 k·G 却只能一个一个试。", "What to notice: the addition “line” wraps around mod 97 (small light-blue dots) yet still meets the curve in exactly three points. In multiply mode G, 2G, 3G, … jump around with no visible pattern: computing k·G from k is quick, but from k·G alone you can only try k = 1, 2, 3, …")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const frame = () => {
    let g = "";
    for (const t of [0, 24, 48, 72, 96]) {
      g += `<line x1="${X(t)}" y1="${Y(0)}" x2="${X(t)}" y2="${Y(96)}" class="fx-grid"/><text x="${X(t)}" y="${y0 + 16}" text-anchor="middle" class="fx-t-sm">${t}</text>`;
      g += `<line x1="${X(0)}" y1="${Y(t)}" x2="${X(96)}" y2="${Y(t)}" class="fx-grid"/><text x="${x0 - 8}" y="${+Y(t) + 4}" text-anchor="end" class="fx-t-sm">${t}</text>`;
    }
    g += `<line x1="${X(0)}" y1="${Y(48.5)}" x2="${X(96)}" y2="${Y(48.5)}" class="fx-line-muted fx-dash"/><text x="${X(96)}" y="${+Y(48.5) - 5}" text-anchor="end" class="fx-t-sm">${T("镜像线 y = 97/2", "mirror y = 97/2")}</text>`;
    return g;
  };
  const dots = (hl = {}) => pts.map((q) => {
    const c = hl[key(q)];
    return `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${c ? 6 : 3.2}" class="${c || "fx-fill-muted"}" data-pt="${key(q)}" style="cursor:pointer"><title>(${q.x}, ${q.y})</title></circle>`;
  }).join("");
  const label = (q, text, cls) => (C.isInf(q) ? "" : `<text x="${+X(q.x) + 9}" y="${+Y(q.y) - 8}" class="${cls}">${text}</text>`);

  const drawAdd = () => {
    const st = C.addSteps(P, Q), R = st.R;
    let g = frame();
    if (st.lambda != null) { // the line y = λ(x − x₁) + y₁ taken mod p: p small dots
      for (let x = 0; x < p; x++) { const y = ((st.lambda * (x - P.x) + P.y) % p + p) % p; g += `<circle cx="${X(x)}" cy="${Y(y)}" r="1.4" class="fx-fill-orange" opacity="0.45"/>`; }
    } else g += `<line x1="${X(P.x)}" y1="${Y(0)}" x2="${X(P.x)}" y2="${Y(96)}" class="fx-line-hl fx-dash"/>`;
    const hl = { [key(P)]: "fx-fill-orange", [key(Q)]: "fx-fill-blue" };
    if (!C.isInf(R)) { hl[key(C.neg(R))] = "fx-fill-red"; hl[key(R)] = "fx-fill-green"; }
    g += dots(hl) + label(P, "P", "fx-t-hl") + label(Q, C.eq(P, Q) ? "" : "Q", "fx-t-blue");
    if (!C.isInf(R)) g += label(C.neg(R), "−R", "fx-t-bad") + label(R, "R = P + Q", "fx-t-ok");
    if (!C.isInf(R) && R.x === C.neg(R).x) g += `<line x1="${X(R.x)}" y1="${Y(R.y)}" x2="${X(R.x)}" y2="${Y(C.neg(R).y)}" class="fx-line-ok fx-dash"/>`;
    $(".sc-plot").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("曲线上的点与加法", "curve points and addition")}">${g}</svg></div>`;
    $(".sc-stats").innerHTML = stats([
      ["P", `(${P.x}, ${P.y})`], ["Q", `(${Q.x}, ${Q.y})`],
      [T("规则", "Rule"), st.lambda == null ? T("竖直线 → ∞", "vertical line → ∞") : C.eq(P, Q) ? T("倍点（切线）", "doubling (tangent)") : T("相加（割线）", "addition (chord)")],
      ["R = P + Q", C.isInf(R) ? "∞" : `(${R.x}, ${R.y})`, "acc"],
    ]);
    if (st.lambda == null) { $(".sc-math").innerHTML = mathLine(String.raw`P + (-P) = \infty \quad \text{(${T("无穷远点：加法里的零", "the point at infinity: the zero of addition")})}`); return; }
    const lamTex = C.eq(P, Q)
      ? String.raw`\lambda = \frac{3x_1^2 + a}{2y_1} = \frac{3 \cdot ${P.x}^2}{2 \cdot ${P.y}} = \frac{${st.num}}{${st.den}} = ${st.num} \cdot ${st.denInv} = ${st.lambda}`
      : String.raw`\lambda = \frac{y_2 - y_1}{x_2 - x_1} = \frac{${Q.y} - ${P.y}}{${Q.x} - ${P.x}} = \frac{${st.num}}{${st.den}} = ${st.num} \cdot ${st.denInv} = ${st.lambda}`;
    $(".sc-math").innerHTML = mathLine(String.raw`\begin{aligned} ${lamTex} &\pmod{97} \\ x_3 = \lambda^2 - x_1 - x_2 = ${st.lambda}^2 - ${P.x} - ${Q.x} = ${st.x3} & \pmod{97} \\ y_3 = \lambda(x_1 - x_3) - y_1 = ${st.lambda}(${P.x} - ${st.x3}) - ${P.y} = ${st.y3} & \pmod{97} \end{aligned}`);
  };
  const drawMul = () => {
    const ms = C.multiples(G).slice(0, k); // G, 2G, …, kG
    const kG = ms[ms.length - 1];
    let g = frame();
    for (let i = 1; i < ms.length; i++) if (!C.isInf(ms[i])) g += `<line x1="${X(ms[i - 1].x)}" y1="${Y(ms[i - 1].y)}" x2="${X(ms[i].x)}" y2="${Y(ms[i].y)}" class="fx-line-muted" opacity="0.7"/>`;
    const hl = { [key(G)]: "fx-fill-blue" };
    ms.slice(1, -1).forEach((q) => { hl[key(q)] = "fx-fill-orange"; });
    if (!C.isInf(kG)) hl[key(kG)] = "fx-fill-green";
    g += dots(hl) + label(G, "G", "fx-t-blue") + (C.isInf(kG) || k === 1 ? "" : label(kG, `${k}G`, "fx-t-ok"));
    $(".sc-plot").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("G 的倍数", "multiples of G")}">${g}</svg></div>`;
    const yrs = Z.bruteForceYears(128);
    $(".sc-stats").innerHTML = stats([
      [T("公开点 Q = k·G", "Public point Q = k·G"), C.isInf(kG) ? "∞" : `(${kG.x}, ${kG.y})`, "acc"],
      [T("攻击者逐个试 k", "Attacker trying k = 1, 2, …"), T(`${k} 次`, `${k} tries`)],
      [T("本曲线最多", "Worst case here"), T("79 次", "79 tries")],
      [T("secp256k1（约 2¹²⁸ 步，10¹⁸ 次/秒）", "secp256k1 (≈ 2¹²⁸ steps at 10¹⁸/s)"), T(`${(yrs.years / 1e12).toFixed(1)} 万亿年`, `${(yrs.years / 1e12).toFixed(1)} trillion years`), "neg"],
    ]);
    $(".sc-math").innerHTML = mathLine(String.raw`${k} \cdot G = ${C.isInf(kG) ? String.raw`\infty` : `(${kG.x}, ${kG.y})`} \qquad \text{${T("阶", "order")}}\;n = 79:\; 79 \cdot G = \infty`);
  };
  const draw = () => (mode === "add" ? drawAdd() : drawMul());
  const setSel = (sel, v) => { // select.value is writable in browsers; fall back to the option attribute elsewhere
    try { sel.value = v; } catch { for (const o of sel.querySelectorAll("option")) { if (o.getAttribute("value") === v) o.setAttribute("selected", ""); else o.removeAttribute("selected"); } }
  };
  const setP = (q) => { P = q; setSel($(".sc-p"), key(q)); };
  const setQ = (q) => { Q = q; setSel($(".sc-q"), key(q)); };
  const parse = (v) => { const [x, y] = v.split(",").map(Number); return { x, y }; };
  onSeg(root, "sc-mode", (v) => { mode = v; $(".sc-add").hidden = v !== "add"; $(".sc-mul").hidden = v !== "mul"; draw(); });
  $(".sc-p").addEventListener("change", (e) => { P = parse(e.target.value); draw(); });
  $(".sc-q").addEventListener("change", (e) => { Q = parse(e.target.value); draw(); });
  $(".sc-dbl").addEventListener("click", () => { setQ(P); draw(); });
  $(".sc-neg").addEventListener("click", () => { setQ(C.neg(P)); draw(); });
  $(".sc-plot").addEventListener("click", (e) => {
    const c = e.target.closest("[data-pt]"); if (!c || mode !== "add") return;
    const q = parse(c.getAttribute("data-pt"));
    if (pickNext === "P") { setP(q); pickNext = "Q"; } else { setQ(q); pickNext = "P"; }
    draw();
  });
  bindSliders(root, { "sc-k": (v) => String(v) }, (v) => { k = v["sc-k"]; if (mode === "mul") draw(); });
  draw();
}
