// ethereum-consensus-forkchoice — toy LMD-GHOST. From the justified checkpoint G the chain forks at A into a long branch
// (B1–B3) and a short one (C1–C2). 100 toy validators, all in this slot's committee, each with one latest vote.
// GHOST walks from G, stepping into the child whose subtree holds more latest votes; ties go to the block with the higher
// root (here C). Proposer boost adds 40% of the committee weight to a timely new block D built on B3. The longest-chain rule
// is shown for contrast. Everything is computed here; no network.
import { slider, bindSliders, seg, onSeg, stats, mathLine } from "./_viz.js";

const WIDE = {
  G: { x: 48, y: 104, parent: null }, A: { x: 140, y: 104, parent: "G" },
  B1: { x: 236, y: 52, parent: "A" }, B2: { x: 332, y: 52, parent: "B1" }, B3: { x: 428, y: 52, parent: "B2" }, D: { x: 540, y: 52, parent: "B3" },
  C1: { x: 236, y: 160, parent: "A" }, C2: { x: 332, y: 160, parent: "C1" },
};
// phones: the same tree squeezed into a 410-unit viewBox with narrower blocks, so labels stay readable
const NARROW = {
  G: { x: 30, y: 104, parent: null }, A: { x: 92, y: 104, parent: "G" },
  B1: { x: 162, y: 52, parent: "A" }, B2: { x: 224, y: 52, parent: "B1" }, B3: { x: 286, y: 52, parent: "B2" }, D: { x: 360, y: 52, parent: "B3" },
  C1: { x: 162, y: 160, parent: "A" }, C2: { x: 224, y: 160, parent: "C1" },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let boost = "off";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("LMD-GHOST 分叉选择：最重的子树，而不是最长的链", "LMD-GHOST fork choice: the heaviest subtree, not the longest chain")}</div>
    ${slider("ecf-b", T("100 个验证者中，最新一票投给 B 分支（B3）的人数", "Of 100 validators, latest votes on branch B (at B3)"), 0, 100, 1, 35)}
    <div class="demo-row"><span class="demo-label">${T("提议者加成", "Proposer boost")}</span>
      ${seg("ecf-boost", [["off", T("关闭", "off")], ["on", T("B3 之上的新区块 D 按时到达（+40）", "a timely new block D on B3 (+40)")]], boost)}</div>
    <div class="ecf-pic"></div>
    <div class="ecf-stats"></div>
    <div class="ecf-math"></div>
    <p class="demo-tip">${T("试试：35 票投 B 时，GHOST 选 C2，而“最长链”会选 B3；打开提议者加成，D 的 40 点权重让 B 分支反超；再把 B 的票数拉到 70，看看不开加成时链头也会切过去。", "Try it: with 35 votes on B, GHOST picks C2 while the longest-chain rule would pick B3. Turn on proposer boost and D's 40 points tip the walk into branch B. Then drag B's votes to 70 and watch the head move there without any boost.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = (vB) => {
    const narrow = (root.clientWidth || 700) < 520;
    const BLOCKS = narrow ? NARROW : WIDE, hw = narrow ? 26 : 34, VW = narrow ? 410 : 640;
    const vC = 100 - vB, hasD = boost === "on";
    const votes = { B3: vB, C2: vC, D: hasD ? 40 : 0 }; // latest votes (D's weight is the boost)
    const kids = (id) => Object.keys(BLOCKS).filter((k) => BLOCKS[k].parent === id && (k !== "D" || hasD));
    const weight = (id) => (votes[id] || 0) + kids(id).reduce((s, k) => s + weight(k), 0);
    // GHOST walk
    const path = ["G"]; let cur = "G";
    for (;;) {
      const ks = kids(cur); if (!ks.length) break;
      ks.sort((a, b) => weight(b) - weight(a) || (b > a ? 1 : -1)); // tie → higher "root" (C > B here)
      cur = ks[0]; path.push(cur);
    }
    const head = cur, longest = hasD ? "D" : "B3";
    let g = `<defs><marker id="ecf-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>`;
    for (const [id, b] of Object.entries(BLOCKS)) {
      if (id === "D" && !hasD) continue;
      if (b.parent) {
        const p = BLOCKS[b.parent], on = path.includes(id) && path.includes(b.parent);
        g += `<line x1="${p.x + hw}" y1="${p.y}" x2="${b.x - hw - 2}" y2="${b.y}" class="${on ? "fx-line-hl" : "fx-line-muted"}" marker-end="url(#ecf-ah)"/>`;
      }
    }
    for (const [id, b] of Object.entries(BLOCKS)) {
      if (id === "D" && !hasD) continue;
      const cls = id === head ? "fx-ok" : path.includes(id) ? "fx-hl" : id === "G" ? "fx-box2" : "fx-box";
      g += `<rect x="${b.x - hw}" y="${b.y - 17}" width="${2 * hw}" height="34" rx="8" class="${cls}"/><text x="${b.x}" y="${b.y + 5}" text-anchor="middle" class="fx-t-b">${id}</text>`;
      if (id !== "G") g += `<text x="${b.x}" y="${b.y + 32}" text-anchor="middle" class="fx-t-sm">w = ${weight(id)}</text>`;
    }
    g += `<text x="${BLOCKS.G.x - hw}" y="${narrow ? 156 : 140}" class="fx-t-sm">${T("已证成检查点", "justified cp")}</text>`;
    const L = BLOCKS[longest];
    g += `<text x="${L.x}" y="${L.y - 24}" text-anchor="middle" class="fx-t-sm">${T("最长链的链头", "longest-chain tip")}</text>`;
    const H = BLOCKS[head];
    g += `<text x="${H.x}" y="${H.y + (H.y > 100 ? 48 : -24) + (head === longest ? -12 : 0)}" text-anchor="middle" class="fx-t-ok">${T("GHOST 链头", "GHOST head")}</text>`;
    $(".ecf-pic").innerHTML = `<div class="chart"><svg viewBox="0 0 ${VW} 214" role="img" aria-label="${T("区块树与各子树权重", "block tree with subtree weights")}">${g}</svg></div>`;
    $(".ecf-stats").innerHTML = stats([
      [T("B 子树权重", "Weight of subtree B1"), String(weight("B1")), weight("B1") > weight("C1") ? "acc" : ""],
      [T("C 子树权重", "Weight of subtree C1"), String(weight("C1")), weight("C1") >= weight("B1") ? "acc" : ""],
      [T("GHOST 链头", "GHOST head"), head, "pos"],
      [T("最长链规则的链头", "Longest-chain tip"), longest],
    ]);
    $(".ecf-math").innerHTML = mathLine(String.raw`w(\text{B1}) = ${hasD ? `${vB} + 40 = ` : ""}${weight("B1")} \;\;${weight("B1") > weight("C1") ? ">" : String.raw`\le`}\;\; w(\text{C1}) = ${vC} \;\Rightarrow\; \text{${T("进入", "step into")} } ${weight("B1") > weight("C1") ? String.raw`\text{B1}` : String.raw`\text{C1}`}`);
  };
  const rerun = bindSliders(root, { "ecf-b": (v) => String(v) }, (v) => draw(v["ecf-b"]));
  onSeg(root, "ecf-boost", (v) => { boost = v; rerun(); });
}
