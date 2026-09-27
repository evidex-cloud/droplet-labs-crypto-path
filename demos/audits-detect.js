// audits-detect — probability that at least one reviewer finds a given bug: independent reviewers 1 − Π(1 − p),
// and the shared-blind-spot model (1 − s)(1 − (1 − p)^m). Compare adding another reviewer of the same kind with adding a
// different method that halves the blind spot. Illustrative model, not an empirical estimate.
import { stats, seg, onSeg, slider, bindSliders, mathLine, lineChart } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let extra = "none";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("更多眼睛有多大用？独立 vs 共同盲区", "How much do more eyes help? Independent vs shared blind spots")}</div>
    <div class="demo-grid-3">
      ${slider("ad-m", T("同类审查者人数 m", "Reviewers of one kind, m"), 1, 8, 1, 3)}
      ${slider("ad-p", T("每人发现概率 p", "Each finds it with p"), 0.1, 0.9, 0.05, 0.6)}
      ${slider("ad-s", T("共同盲区 s", "Shared blind spot s"), 0, 0.5, 0.05, 0.2)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("再加一层", "Add one more layer")}</span>${seg("ad-x", [["none", T("不加", "nothing")], ["same", T("再加一个同类审查者", "another reviewer of the same kind")], ["diff", T("不变量模糊测试（盲区减半）", "invariant fuzzing (halves s)")]], extra)}</div>
    <div class="ad-stats"></div>
    <div class="ad-math"></div>
    <div class="ad-chart"></div>
    <p class="demo-tip">${T("试试：s = 0 时，人数一多几乎什么都能找到；把 s 调到 0.2，曲线在 80% 下方就平了。再比较“再加一人”和“模糊测试”：前者抬高的是一个已经接近 1 的因子，后者缩小的是谁都看不见的那一块。", "Try it: with s = 0 enough reviewers find almost everything; set s = 0.2 and the curve flattens below 80%. Then compare “another reviewer” with “fuzzing”: the first raises a factor that is already near 1, the second shrinks the part nobody can see.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  let v = null;
  const P = (m, p, s) => (1 - s) * (1 - Math.pow(1 - p, m));
  function draw() {
    if (!v) return;
    const m = v["ad-m"], p = v["ad-p"], s = v["ad-s"];
    const base = P(m, p, s), indep = 1 - Math.pow(1 - p, m);
    const mm = extra === "same" ? m + 1 : m, ss = extra === "diff" ? s / 2 : s;
    const after = P(mm, p, ss);
    $(".ad-stats").innerHTML = stats([
      [T("若完全独立", "If fully independent"), (indep * 100).toFixed(1) + "%", ""],
      [T("有共同盲区", "With the shared blind spot"), (base * 100).toFixed(1) + "%", "acc"],
      [T("加一层之后", "After the extra layer"), (after * 100).toFixed(1) + "%" + (extra === "none" ? "" : ` (+${((after - base) * 100).toFixed(1)})`), extra === "none" ? "" : "pos"],
    ]);
    $(".ad-math").innerHTML = mathLine(String.raw`P = (1 - s)\left(1 - (1-p)^{m}\right) = (1 - ${ss.toFixed(3)})\left(1 - ${(1 - p).toFixed(2)}^{${mm}}\right) = ${after.toFixed(3)}`);
    const pts = (sv) => Array.from({ length: 8 }, (_, i) => [i + 1, P(i + 1, p, sv)]);
    $(".ad-chart").innerHTML = lineChart({
      series: [
        { points: pts(0), cls: 5, dashed: true, label: T("独立（s = 0）", "independent (s = 0)") },
        { points: pts(s), cls: 0, dots: true, label: T("共同盲区 s", "shared blind spot s") },
        { points: pts(s / 2), cls: 3, dots: true, label: T("加模糊测试后（s/2）", "with fuzzing (s/2)") },
      ],
      xmin: 1, xmax: 8, ymin: 0, ymax: 1, xlabel: T("同类审查者人数 m", "reviewers of one kind, m"), ylabel: T("发现概率", "probability found"),
      yfmt: (y) => Math.round(y * 100) + "%", xfmt: (x) => String(Math.round(x)),
      points: [{ x: mm, y: after, cls: extra === "diff" ? 3 : 0 }],
    });
  }
  onSeg(root, "ad-x", (x) => { extra = x; draw(); });
  bindSliders(root, { "ad-m": (x) => String(x), "ad-p": (x) => (+x).toFixed(2), "ad-s": (x) => (+x).toFixed(2) }, (vals) => { v = vals; draw(); });
}
