// data-availability — data-availability sampling (DAS) simulator.
// An attacker publishes only part of an erasure-coded blob; light nodes each check a few random cells.
// Recovery rule and probabilities come from _zk.js (dasConfidence, das1dMaxAvailable, samplesForConfidence);
// the sampling itself is a seeded simulation (no network).
import * as Z from "./_zk.js";
import { lineChart, seg, onSeg, slider, stats, mathLine, fmt, texNum } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let code = "rs", seed = 4844;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("数据可用性抽样：抓住被藏起来的数据", "Data availability sampling: catch the hidden data")}</div>
    <div class="demo-row"><span class="demo-label">${T("编码方式", "Encoding")}</span>
      ${seg("da-code", [["none", T("不编码（原始数据）", "no coding (raw data)")], ["rs", T("2 倍 Reed–Solomon 扩展", "2× Reed–Solomon extension")]], code)}</div>
    <div class="demo-grid">
      ${slider("da-k", T("原始数据块数 k", "Data chunks k"), 8, 64, 8, 64)}
      ${slider("da-w", T("攻击者藏起的块数", "Chunks the attacker hides"), 0, 128, 1, 65)}
      ${slider("da-s", T("每个节点抽样数 s", "Samples per node s"), 1, 40, 1, 8)}
      ${slider("da-n", T("参与抽样的节点数", "Sampling nodes"), 10, 1000, 10, 500)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on da-worst">${T("刚好藏到无法恢复", "Hide just enough to block recovery")}</button>
      <button type="button" class="demo-btn da-go">${T("重新抽样（换一批随机数）", "Resample (new randomness)")}</button>
    </div>
    <div class="demo-label da-cap"></div>
    <div class="strip da-strip"></div>
    <div class="da-stats"></div>
    <div class="da-math"></div>
    <div class="da-chart"></div>
    <p class="demo-meta">${T("抽样过程是模拟（无网络）；恢复规则和概率由引擎计算。公式假设每次抽样独立；模拟里一个节点抽的是互不相同的格子，结果略好于公式。", "The sampling is simulated (no network); the recovery rule and probabilities come from the engine. The formula assumes independent draws; in the simulation each node picks distinct cells, which is slightly better for the node than the formula.")}</p>
    <p class="demo-tip">${T("试试：先点“刚好藏到无法恢复”，在“不编码”和“2 倍扩展”之间切换。不编码时攻击者只要藏 1 块，抽 8 次几乎总被骗；扩展之后它必须藏一半以上，每抽一次至少有一半机会抓住它。", "Try it: press “Hide just enough to block recovery”, then switch between “no coding” and “2× extension”. Without coding the attacker hides one chunk and 8 samples are almost always fooled; with the extension it must hide more than half, so every sample has at least an even chance of catching it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const el = (id) => root.querySelector("#" + id);

  const read = () => {
    const k = +el("da-k").value, n = code === "rs" ? 2 * k : k;
    const w = el("da-w");
    w.max = String(n);
    if (+w.value > n) w.value = String(n);
    return { k, n, w: +w.value, s: +el("da-s").value, N: +el("da-n").value };
  };

  const draw = () => {
    const { k, n, w, s, N } = read();
    el("da-k-v").textContent = String(k);
    el("da-w-v").textContent = `${w} / ${n}`;
    el("da-s-v").textContent = String(s);
    el("da-n-v").textContent = String(N);
    const r = Z.rng(seed);
    // which cells the attacker hides (random positions; samplers cannot tell them apart anyway)
    const idx = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const hidden = new Set(idx.slice(0, w));
    const avail = n - w, f = avail / n;
    const recoverable = code === "rs" ? avail >= k : w === 0;
    // simulate N nodes, each sampling min(s, n) distinct cells
    let fooled = 0, caught = 0, first = [];
    const take = Math.min(s, n);
    for (let node = 0; node < N; node++) {
      const pick = new Set();
      while (pick.size < take) pick.add(Math.floor(r() * n));
      if (node === 0) first = [...pick];
      const sawMissing = [...pick].some((c) => hidden.has(c));
      if (sawMissing) caught++;
      else if (!recoverable) fooled++;
    }
    const firstSet = new Set(first);
    $(".da-cap").textContent = T(
      `${n} 个格子：蓝 = 已公布，灰 = 被藏起，绿/红 = 1 号节点的抽样（红 = 抓到缺失）`,
      `${n} cells: blue = published, gray = hidden, green/red = node 1's samples (red = caught a gap)`);
    $(".da-strip").innerHTML = Array.from({ length: n }, (_, i) => {
      const cls = firstSet.has(i) ? (hidden.has(i) ? "lose" : "win") : hidden.has(i) ? "" : "on";
      return `<span class="strip-cell ${cls}" title="${i}"></span>`;
    }).join("");

    // theory: accept probability with independent draws, and the exact one for distinct draws
    const pInd = f ** s;
    let pExact = 1; for (let i = 0; i < take; i++) pExact *= Math.max(0, avail - i) / (n - i);
    const fmax = code === "rs" ? Z.das1dMaxAvailable(k) : (k - 1) / k; // most an attacker can show while data stays unrecoverable
    const need = Z.samplesForConfidence(1 - 1e-9, fmax);
    $(".da-stats").innerHTML = stats([
      [T("公布比例 f", "Published fraction f"), `${avail}/${n} = ${(f * 100).toFixed(1)}%`, "acc"],
      [T("数据能否恢复", "Data recoverable?"), recoverable ? T("能", "yes") : T("不能", "no"), recoverable ? "pos" : "neg"],
      [T("单个节点被骗的概率（公式）", "Chance one node is fooled (formula)"), recoverable ? "0" : pInd < 1e-4 ? pInd.toExponential(2) : (pInd * 100).toFixed(2) + "%", recoverable ? "" : pInd > 0.01 ? "neg" : "pos"],
      [T("模拟：被骗 / 抓到", "Simulated: fooled / caught"), `${fooled} / ${caught} ${T("个节点", "nodes")}`, fooled ? "neg" : "pos"],
      [T("做到 10⁻⁹ 需要的抽样数", "Samples for a 10⁻⁹ miss"), String(need)],
    ]);
    const fTex = code === "rs" ? String.raw`\tfrac{${avail}}{${n}}` : String.raw`\tfrac{${avail}}{${n}}`;
    $(".da-math").innerHTML = recoverable
      ? mathLine(String.raw`\text{${T("公布了", "published")}}\ ${avail} \ge ${code === "rs" ? "k = " + k : "n = " + n} \;\Rightarrow\; \text{${T("数据可以完整恢复，抽样照常通过", "the data can be rebuilt; sampling accepts correctly")}}`)
      : mathLine(String.raw`\Pr[\text{${T("被骗", "fooled")}}] = f^{s} = \left(${fTex}\right)^{${s}} \approx ${texNum(pInd, 3)} \quad (\text{${T("不放回抽样", "distinct draws")}}: ${texNum(pExact, 3)})`);

    // chart: miss probability vs samples, worst case for each encoding
    const fNone = (k - 1) / k, fRs = Z.das1dMaxAvailable(k);
    const pts = (ff) => Array.from({ length: 40 }, (_, i) => [i + 1, Math.max(ff ** (i + 1), 1e-15)]);
    $(".da-chart").innerHTML = lineChart({
      series: [
        { points: pts(fNone), cls: 2, label: T(`不编码，藏 1 块（f = ${fNone.toFixed(3)}）`, `no coding, 1 chunk hidden (f = ${fNone.toFixed(3)})`) },
        { points: pts(fRs), cls: 0, label: T(`2 倍扩展，藏 k+1 块（f = ${fRs.toFixed(3)}）`, `2× extension, k+1 hidden (f = ${fRs.toFixed(3)})`) },
      ],
      xmin: 1, xmax: 40, ymin: 1e-15, ymax: 1, logY: true,
      xlabel: T("每个节点的抽样数 s", "samples per node s"), ylabel: T("被骗概率", "chance of being fooled"),
      yfmt: (v) => (v >= 0.01 ? fmt(v * 100, 2) + "%" : "10" + String(Math.round(Math.log10(v))).replace("-", "⁻").replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])),
      hlines: [{ y: 1e-9, label: "10⁻⁹" }],
      markers: [{ x: s, label: `s = ${s}` }],
    });
  };

  const worst = () => {
    const k = +el("da-k").value, n = code === "rs" ? 2 * k : k;
    el("da-w").max = String(n);
    el("da-w").value = String(code === "rs" ? n - (k - 1) : 1);
    draw();
  };
  for (const id of ["da-k", "da-w", "da-s", "da-n"]) el(id).addEventListener("input", draw);
  onSeg(root, "da-code", (v) => { code = v; worst(); });
  $(".da-worst").addEventListener("click", worst);
  $(".da-go").addEventListener("click", () => { seed = (seed * 48271 + 7) % 2147483647; draw(); });
  draw();
}
