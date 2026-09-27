// consensus-problem-quorum — quorum-intersection calculator. n nodes → tolerated Byzantine faults f, quorum q, the minimum overlap
// of two quorums (2q − n) and how many silent nodes halt progress. Numbers from bftQuorum() in _defi.js; the picture is exact.
import * as D from "./_defi.js";
import { slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("法定人数交集计算器", "Quorum-intersection calculator")}</div>
    ${slider("cpq-n", T("节点数 n", "Nodes n"), 1, 100, 1, 7)}
    <div class="cpq-stats"></div>
    <div class="cpq-pic"></div>
    <div class="cpq-math"></div>
    <p class="demo-meta cpq-crash"></p>
    <p class="demo-tip">${T("试试：n = 4、7、10、100。看两件事：两个法定人数的交集 2q − n 总是至少比 f 多 1；马洛里把所有叛徒都塞进交集（红色），交集里仍剩至少一个诚实节点（绿色）。", "Try n = 4, 7, 10 and 100. Notice two things: the overlap 2q − n of two quorums is always at least f + 1, and even when Mallory packs every liar into the overlap (red), at least one honest node (green) is left in it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const picture = (n, q, f) => {
    const narrow = (root.clientWidth || 700) < 520; // phones: a narrower viewBox keeps the 11-unit labels readable
    const W = narrow ? 360 : 640, x0 = 20, cw = (W - 40) / n, lo = n - q; // quorum A = [0, q), quorum B = [n − q, n); overlap = [n − q, q)
    const X = (i) => x0 + i * cw;
    let g = "";
    for (let i = 0; i < n; i++) {
      const inOverlap = i >= lo && i < q, byz = inOverlap && i < lo + f;
      const cls = byz ? "fx-bad" : inOverlap ? "fx-ok" : "fx-box";
      g += `<rect x="${X(i) + 0.8}" y="58" width="${Math.max(cw - 1.6, 1.2)}" height="30" rx="${cw > 10 ? 4 : 1}" class="${cls}"/>`;
    }
    g += `<line x1="${X(0)}" y1="46" x2="${X(q)}" y2="46" class="fx-line-hl"/><line x1="${X(0)}" y1="40" x2="${X(0)}" y2="52" class="fx-line-hl"/><line x1="${X(q)}" y1="40" x2="${X(q)}" y2="52" class="fx-line-hl"/>`;
    g += `<text x="${X(0)}" y="32" class="fx-t-hl">${T("法定人数 A", "Quorum A")} = ${q}</text>`;
    g += `<line x1="${X(lo)}" y1="100" x2="${X(n)}" y2="100" class="fx-line-blue"/><line x1="${X(lo)}" y1="94" x2="${X(lo)}" y2="106" class="fx-line-blue"/><line x1="${X(n)}" y1="94" x2="${X(n)}" y2="106" class="fx-line-blue"/>`;
    g += `<text x="${X(n)}" y="122" text-anchor="end" class="fx-t-blue">${T("法定人数 B", "Quorum B")} = ${q}</text>`;
    const key = (c, label) => `<span><i class="${c}" style="width:12px;height:12px;border-radius:3px"></i>${label}</span>`;
    const legend = key("c2", T("交集里的叛徒（最坏情况）", "liars in the overlap (worst case)")) + key("c3", T("交集里的诚实节点", "honest nodes in the overlap")) + key("c5", T("其他节点", "other nodes"));
    return `<div class="chart"><svg viewBox="0 0 ${W} 130" role="img" aria-label="${T("两个法定人数与交集", "two quorums and their overlap")}">${g}</svg><div class="chart-legend">${legend}</div></div>`;
  };

  bindSliders(root, { "cpq-n": (v) => String(v) }, (v) => {
    const n = v["cpq-n"], r = D.bftQuorum(n), honestLeft = r.overlap - r.f;
    $(".cpq-stats").innerHTML = stats([
      [T("可容忍的拜占庭节点 f", "Byzantine nodes tolerated f"), String(r.f), "acc"],
      [T("法定人数 q", "Quorum q"), String(r.quorum)],
      [T("两个法定人数的最小交集", "Minimum overlap of two quorums"), String(r.overlap), honestLeft >= 1 ? "pos" : "neg"],
      [T("多少个节点沉默就会停摆", "Silent nodes that halt progress"), String(r.haltWith), "neg"],
    ]);
    $(".cpq-pic").innerHTML = picture(n, r.quorum, r.f);
    $(".cpq-math").innerHTML = mathLine(String.raw`\begin{aligned} f &= \left\lfloor \tfrac{n-1}{3} \right\rfloor = ${r.f}, \qquad q = \left\lfloor \tfrac{2n}{3} \right\rfloor + 1 = ${r.quorum} \\ 2q - n &= ${r.overlap} \;\ge\; f + 1 = ${r.f + 1} \;\; ${honestLeft >= 1 ? String.raw`\checkmark` : String.raw`\times`} \end{aligned}`);
    const maj = Math.floor(n / 2) + 1, crash = Math.floor((n - 1) / 2);
    $(".cpq-crash").textContent = T(
      `对照：如果只有崩溃故障（没人撒谎），多数派法定人数 ${maj} 就够，能容忍 ${crash} 台机器宕机——这就是 Raft 和 Paxos 的算术。`,
      `Compare: with crash faults only (nobody lies), a majority quorum of ${maj} is enough and tolerates ${crash} machines down — the arithmetic of Raft and Paxos.`);
  });
}
