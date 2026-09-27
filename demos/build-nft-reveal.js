// build-nft-reveal — why HarborBoats commits to its files before the mint and shifts them by a random offset after it.
// Part A: recompute the provenance hash from all 5,000 metadata files (real SHA-256 digests, real keccak256) and compare it
// with the value fixed in the constructor; let Remi swap two files and watch the check fail.
// Part B: an insider holds m boats. Count exactly (over all 5,000 possible offsets) how many Clippers (the rarest class,
// 151 of 5,000 files) those boats get when the offset comes from a block fixed in advance, versus when the insider can
// retry k times, versus no commitment at all.
import * as E from "./_eth.js";
import { boatFile, boatClass, PROVENANCE, provenanceOf, N_FILES } from "./build-nft.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, barChart, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const clip = Array.from({ length: N_FILES + 1 }, (_, k) => (k >= 1 && boatClass(k) === 4 ? 1 : 0)); // 1 = Clipper
  const L = clip.reduce((a, b) => a + b, 0);
  let mode = "fixed", swap = "no", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("公平揭示：先承诺文件，再用一个事先定好的区块打乱", "A fair reveal: commit to the files first, shift them by a block fixed in advance")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("A · 核对溯源哈希", "A · Check the provenance hash")}</div>
      <div class="demo-row"><span class="demo-label">${T("揭示前雷米", "Before revealing, Remi")}</span>${seg("bnr-swap", [["no", T("原样上传承诺过的文件", "uploads the committed files as they are")], ["yes", T("偷偷把 3132 号和 2039 号（一艘 Clipper）对调", "quietly swaps file 3132 with 2039 (a Clipper)")]], swap)}</div>
      <div class="demo-btns"><button type="button" class="demo-btn on bnr-hash">${T("哈希全部 5,000 个文件并比对", "Hash all 5,000 files and compare")}</button></div>
      <div class="demo-out bnr-prov" hidden></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("B · 内部人能拿到多少 Clipper？", "B · How many Clippers can an insider get?")}</div>
      <div class="demo-row"><span class="demo-label">${T("规则", "Rule")}</span>${seg("bnr-mode", [["fixed", T("偏移来自事先定好的区块", "offset from a block fixed in advance")], ["retry", T("内部人能重试 k 次挑最好的", "insider may retry k times")], ["none", T("没有承诺：铸造后再分配文件", "no commitment: files assigned after the mint")]], mode)}</div>
      <div class="demo-grid">
        ${slider("bnr-m", T("内部人持有的船数 m（编号 5,000 往前）", "Boats the insider holds, m (ids counting down from 5,000)"), 1, 100, 1, 20)}
        ${slider("bnr-k", T("可以重试的次数 k", "Retries allowed, k"), 1, 64, 1, 8)}
      </div>
      <div class="bnr-stats"></div>
      <div class="bnr-math"></div>
      <div class="bnr-chart"></div>
    </div>
    <p class="demo-tip">${T("看什么：偏移由一个事先定好、谁也挑不了的区块决定时，内部人的 m 艘船平均只分到 m·151/5000 艘 Clipper，和任何人一样；一旦能重试 k 次，期望值随 k 上升；如果根本没有承诺，内部人想要几艘就拿几艘。溯源哈希则保证雷米没法在揭示前调换文件。", "What to notice: when the offset comes from a block fixed in advance that nobody can pick, the insider's m boats get m·151/5000 Clippers on average, like anyone else's; with k retries the expectation climbs with k; with no commitment the insider simply takes the Clippers. The provenance hash stops Remi from swapping files before the reveal.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const hashAll = () => {
    const t0 = Date.now();
    const files = Array.from({ length: N_FILES }, (_, i) => boatFile(i + 1));
    if (swap === "yes") { const a = files[3131], b = files[2038]; files[3131] = b; files[2038] = a; }
    const p = provenanceOf(files.map((f) => f.meta.digest)), ok = p === PROVENANCE, ms = Date.now() - t0;
    const box = $(".bnr-prov"); box.hidden = false;
    box.innerHTML = `<div class="demo-meta">${T(`在你的浏览器里生成并哈希了 5,000 个元数据文件（${ms} ms）。前三个文件：`, `Generated and hashed 5,000 metadata files in your browser (${ms} ms). The first three:`)}</div>
      ${files.slice(0, 3).map((f, i) => `<div>${i + 1}.json · ${esc(f.name)} · ${esc(f.cls)} · <code>${f.meta.cid.slice(0, 16)}…</code></div>`).join("")}
      <div style="margin-top:6px">keccak256(d<sub>1</sub> ‖ … ‖ d<sub>5000</sub>) = <code style="word-break:break-all">${p}</code></div>
      <div>${T("构造函数里承诺的值", "committed in the constructor")} = <code style="word-break:break-all">${PROVENANCE}</code></div>
      <div class="${ok ? "tag ok" : "tag bad"}" style="margin-top:6px">${ok ? T("一致 ✓ 揭示的正是铸造前承诺的那一套文件、那个顺序", "match ✓ the revealed files are exactly the ones, in the order, committed before the mint") : T("不一致 ✗ 任何玩家都能证明雷米改动了文件", "mismatch ✗ any player can prove Remi changed the files")}</div>`;
  };

  const draw = () => {
    const m = vals["bnr-m"], k = vals["bnr-k"], ids = Array.from({ length: m }, (_, i) => N_FILES - m + 1 + i);
    const counts = new Array(m + 1).fill(0);
    for (let o = 0; o < N_FILES; o++) { let c = 0; for (const id of ids) c += clip[((id - 1 + o) % N_FILES) + 1]; counts[c]++; }
    const dist = counts.map((c) => c / N_FILES), mean = dist.reduce((a, p, j) => a + p * j, 0);
    let F = 0, bestK = 0; const cdf = dist.map((p) => (F += p));
    for (let j = 1; j <= m; j++) bestK += 1 - Math.pow(cdf[j - 1], k); // E[max of k draws] = Σ_j P(max ≥ j)
    const got = mode === "fixed" ? mean : mode === "retry" ? bestK : Math.min(m, L);
    $(".bnr-stats").innerHTML = stats([
      [T("Clipper 文件总数 L", "Clipper files, L"), `${L} / ${E.fmtNum(N_FILES)}`],
      [T("内部人的船 m", "Insider's boats, m"), `#${N_FILES - m + 1}–#${N_FILES}`],
      [T("期望拿到的 Clipper", "Expected Clippers"), got.toFixed(3), mode === "fixed" ? "pos" : "neg"],
      [T("至少一艘的概率（公平规则）", "P(at least one), fair rule"), E.fmtPct(1 - dist[0], 1)],
    ]);
    $(".bnr-math").innerHTML = mathLine(mode === "fixed"
      ? String.raw`\E[\text{${T("Clipper 数", "Clippers")}}] = m \cdot \frac{L}{N} = ${m} \times \frac{${L}}{5000} = ${(m * L / N_FILES).toFixed(3)}`
      : mode === "retry"
        ? String.raw`\E[\max \text{${T("（k 次中最好）", " of ")}} ${T("", "k")}] = \sum_{j \ge 1} \big(1 - F(j-1)^{k}\big) = ${bestK.toFixed(3)} \quad (k = ${k})`
        : String.raw`\text{${T("Clipper 数", "Clippers")}} = \min(m, L) = \min(${m}, ${L}) = ${Math.min(m, L)}`);
    const top = Math.max(...counts.map((c, j) => (c ? j : 0)));
    $(".bnr-chart").innerHTML = barChart({ bars: counts.slice(0, top + 1).map((c, j) => ({ label: String(j), value: c / N_FILES, cls: j === 0 ? 5 : 0 })), yfmt: (v) => (v * 100).toFixed(0) + "%", xlabel: T(`m = ${m} 艘船里的 Clipper 数（全部 5,000 种偏移，精确分布）`, `Clippers among m = ${m} boats (all 5,000 offsets, exact distribution)`), H: 200 });
  };
  bindSliders(root, { "bnr-m": (v) => String(v), "bnr-k": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "bnr-mode", (v) => { mode = v; draw(); });
  onSeg(root, "bnr-swap", (v) => { swap = v; if (!$(".bnr-prov").hidden) hashAll(); });
  $(".bnr-hash").addEventListener("click", hashAll);
}
