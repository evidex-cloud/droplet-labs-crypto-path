// zk-rollups-recursion — aggregate N segment proofs into one (simulated). A long execution is split into N segments
// (continuations); each is proven in parallel on the available GPUs, then proofs are merged k at a time, level by level,
// until one proof is left for L1. Hashes stand in for proofs: parent = keccak256(children) — a real recursive proof would
// verify the child proofs inside a circuit. Verify gas ≈ 270k for one Groth16-wrapped proof (SP1 docs, Sept 2026).
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const VERIFY_GAS = 270000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let N = 16, k = 2, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("递归聚合：把 N 个证明合成 1 个（模拟）", "Recursion: merge N proofs into one (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("分段证明数 N", "Segment proofs N")}</span>
      ${seg("zq-n", [["4", "4"], ["16", "16"], ["64", "64"], ["256", "256"]], String(N))}
      <span class="demo-label">${T("每次合并几个 k", "Merge k at a time")}</span>
      ${seg("zq-k", [["2", "2"], ["4", "4"]], String(k))}</div>
    <div class="demo-grid">
      ${slider("zq-leaf", T("证明一段的时间（秒）", "Time to prove one segment (s)"), 1, 300, 1, 40)}
      ${slider("zq-agg", T("合并一次的时间（秒）", "Time for one merge (s)"), 1, 60, 1, 8)}
      ${slider("zq-gpu", T("并行 GPU 数", "GPUs in parallel"), 1, 256, 1, 16)}
    </div>
    <div class="zq-tree"></div>
    <div class="zq-stats"></div>
    <div class="zq-math"></div>
    <p class="demo-meta">${T("模拟：用哈希代替证明，父节点 = keccak256(子节点拼接)。真实的递归证明会在电路里验证子证明。时间参数是示意值。", "Simulated: hashes stand in for proofs, parent = keccak256(children concatenated). A real recursive proof verifies its child proofs inside a circuit. Times are illustrative.")}</p>
    <p class="demo-tip">${T("试试：把 N 从 16 调到 256，层数只从 4 增加到 8，而 L1 上还是只验证 1 个证明（约 27 万 Gas）。再把 GPU 从 16 拖到 256：叶子层可以一次并行做完——这就是实时证明靠堆 GPU 把延迟压下来的原理。", "Try it: raise N from 16 to 256 — the tree grows only from 4 to 8 levels, and L1 still verifies a single proof (~270k gas). Then drag GPUs from 16 to 256: the whole leaf layer runs at once. That is how real-time proving buys low latency with parallel GPUs.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    // build the tree of stand-in proof hashes
    const levels = [];
    let layer = Array.from({ length: N }, (_, i) => E.keccak256(E.utf8(`harbor-batch:segment-${i}:proof`)));
    levels.push(layer);
    while (layer.length > 1) {
      const next = [];
      for (let i = 0; i < layer.length; i += k) next.push(E.keccak256(E.concat(...layer.slice(i, i + k))));
      layer = next; levels.push(layer);
    }
    const depth = levels.length - 1;
    const gpus = vals["zq-gpu"], tLeaf = vals["zq-leaf"], tAgg = vals["zq-agg"];
    let latency = Math.ceil(N / gpus) * tLeaf;
    for (let l = 1; l <= depth; l++) latency += Math.ceil(levels[l].length / gpus) * tAgg;
    // draw
    // nodes on the left, level labels in their own column on the right (so they never sit on a node)
    const W = 500, LAB = 128, rowH = 34, H = 20 + (depth + 1) * rowH, span = W - LAB - 28;
    const nx = (i, n) => 14 + ((i + 0.5) / n) * span;
    let g = "";
    levels.forEach((lay, li) => {
      const y = H - 20 - li * rowH, n = lay.length, r = n > 64 ? 1.4 : n > 16 ? 3 : 6;
      lay.forEach((_, i) => {
        const x = nx(i, n);
        if (li > 0) {
          const kids = levels[li - 1], kn = kids.length;
          for (let c = i * k; c < Math.min(kn, i * k + k); c++) {
            if (kn <= 64) g += `<line x1="${nx(c, kn).toFixed(1)}" y1="${y + rowH}" x2="${x.toFixed(1)}" y2="${y}" class="fx-line-muted"/>`;
          }
        }
        g += `<circle cx="${x.toFixed(1)}" cy="${y}" r="${li === depth ? 9 : r}" class="${li === depth ? "fx-fill-orange" : li === 0 ? "fx-fill-muted" : "fx-fill-blue"}"/>`;
      });
      g += `<text x="${W - 4}" y="${y + 4}" text-anchor="end" class="fx-t-sm">${li === 0 ? T(`${n} 个分段证明`, `${n} segment proofs`) : li === depth ? T("1 个最终证明", "1 final proof") : T(`第 ${li} 层：${n}`, `level ${li}: ${n}`)}</text>`;
    });
    $(".zq-tree").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H + 10}" role="img">${g}</svg></div>`;
    $(".zq-stats").innerHTML = stats([
      [T("层数 ⌈log_k N⌉", "Levels ⌈log_k N⌉"), String(depth), "acc"],
      [T("总延迟（示意）", "Total latency (illustrative)"), `${fmt(latency, 3)} s`],
      [T("最终证明（示意哈希）", "Final proof (stand-in hash)"), `<code>${E.short(E.hex0x(levels[depth][0]), 6)}</code>`],
      [T("L1 验证：分别验证 vs 聚合后", "L1 verify: one by one vs aggregated"), `${fmt(N * VERIFY_GAS, 3)} → ${fmt(VERIFY_GAS, 3)} gas`, "pos"],
    ]);
    $(".zq-math").innerHTML = mathLine(String.raw`t = \left\lceil \frac{${N}}{${gpus}} \right\rceil \times ${tLeaf}\,\text{s} + \sum_{\ell=1}^{${depth}} \left\lceil \frac{m_\ell}{${gpus}} \right\rceil \times ${tAgg}\,\text{s} = ${fmt(latency, 3)}\,\text{s}, \qquad \lceil \log_{${k}} ${N} \rceil = ${depth}`);
  };
  bindSliders(root, { "zq-leaf": (v) => `${v} s`, "zq-agg": (v) => `${v} s`, "zq-gpu": (v) => `${v}` }, (v) => { vals = v; draw(); });
  onSeg(root, "zq-n", (v) => { N = +v; draw(); });
  onSeg(root, "zq-k", (v) => { k = +v; draw(); });
}
