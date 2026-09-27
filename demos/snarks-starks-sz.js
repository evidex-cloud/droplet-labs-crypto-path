// snarks-starks-sz — the Schwartz–Zippel test: two different degree-d polynomials agree on at most d points, so one random
// evaluation catches a false identity except with probability ≤ d/|F|. The cheater's g = f + Π(x − i) agrees with f at exactly
// x = 1..d (the worst case). 1,000 random checks per press over F_97, BabyBear or BN254 (real field arithmetic, _zk.js).
import * as E from "./_eth.js";
import * as Z from "./_zk.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, texNum } from "./_viz.js";

const FIELDS = { f97: Z.F97, bb: Z.Fbb, bn: Z.Fbn };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let fk = "f97", vals = {}, seed = 3;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("随机取一个点：Schwartz–Zippel 检验", "Pick one random point: the Schwartz–Zippel test")}</div>
    <div class="demo-row"><span class="demo-label">${T("有限域", "Field")}</span>
      ${seg("sz-f", [["f97", "F₉₇"], ["bb", "BabyBear (31 bit)"], ["bn", "BN254 (254 bit)"]], fk)}</div>
    ${slider("sz-d", T("多项式次数 d", "Polynomial degree d"), 1, 40, 1, 10)}
    <div class="demo-btns"><button type="button" class="demo-btn on sz-run">${T("做 1,000 次随机检查", "Run 1,000 random checks")}</button></div>
    <div class="sz-stats"></div>
    <div class="sz-math"></div>
    <p class="demo-meta">${T("作弊者的 g(x) = f(x) + (x − 1)(x − 2)…(x − d)：和 f 在 x = 1…d 处相同，在其他地方都不同——这是作弊者能做到的最好情况。", "The cheater's g(x) = f(x) + (x − 1)(x − 2)…(x − d): equal to f at x = 1…d and different everywhere else — the best a cheater can do.")}</p>
    <p class="demo-tip">${T("试试：在 F₉₇ 上把 d 拉到 40，约四成的随机点会被骗——小域不安全。换到 BN254：1,000 次里一次也骗不到，而一个百万次的真实电路，出错概率也只有约 10⁻⁷¹。", "Try it: on F₉₇ drag d to 40 and about 40% of random points are fooled — small fields are unsafe. Switch to BN254: not one of 1,000 checks is fooled, and even a real circuit of degree one million leaves only about a 10⁻⁷¹ chance.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const run = () => {
    const F = FIELDS[fk], d = vals["sz-d"] ?? 10;
    const r = E.rng(seed++);
    const f = Array.from({ length: d + 1 }, (_, i) => F.norm(BigInt(3 * i * i + 7 * i + 11)));
    const g = Z.polyAdd(F, f, Z.polyFromRoots(F, Array.from({ length: d }, (_, i) => BigInt(i + 1))));
    const trials = 1000;
    let fooled = 0;
    for (let t = 0; t < trials; t++) { const x = F.rand(r); if (Z.polyEval(F, f, x) === Z.polyEval(F, g, x)) fooled++; }
    const bound = Z.schwartzZippel(d, F.p), big = Z.schwartzZippel(1e6, F.p);
    $(".sz-stats").innerHTML = stats([
      [T("被骗次数 / 1,000", "Fooled / 1,000"), String(fooled), fooled ? "neg" : "pos"],
      [T("理论上界 d/|F|", "Bound d/|F|"), bound < 1e-3 ? bound.toExponential(2) : (bound * 100).toFixed(2) + "%", "acc"],
      [T("真实电路 d = 10⁶ 时", "A real circuit, d = 10⁶"), big >= 1 ? T("无意义（d ≥ |F|）", "meaningless (d ≥ |F|)") : big.toExponential(2), big < 1e-30 ? "pos" : "neg"],
      [T("安全位数（d = 10⁶）", "Security bits (d = 10⁶)"), big >= 1 ? "0" : Z.bitsOfSecurity(big).toFixed(1)],
    ]);
    $(".sz-math").innerHTML = mathLine(String.raw`\Pr[f(r) = g(r)] \le \frac{d}{|\mathbb{F}|} = \frac{${d}}{${F.p < 10n ** 12n ? String(F.p) : String.raw`2^{${F.bits}}`}} \approx ${texNum(bound, 3)}`);
  };

  bindSliders(root, { "sz-d": (v) => String(v) }, (v) => { vals = v; });
  onSeg(root, "sz-f", (v) => { fk = v; run(); });
  $(".sz-run").addEventListener("click", run);
  run();
}
