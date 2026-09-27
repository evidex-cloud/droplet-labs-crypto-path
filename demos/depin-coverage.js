// depin-coverage — a simplified proof-of-coverage game: beacons, witnesses, free-space path loss at 915 MHz,
// plausibility checks and strikes. Honest hotspots vs a 4-hotspot gaming cluster (naive, colluding near honest radios,
// colluding in a remote area). Simulated, no network; the radio model is deliberately simple.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, fmt } from "./_viz.js";

const R = 3, TOL = 12, PTX = 27, FREQ = 915, NEAR = 1.5;
const fspl = (d) => 20 * Math.log10(Math.max(d, 0.01)) + 20 * Math.log10(FREQ) + 32.44;
const rssiAt = (d) => PTX - fspl(d);
const dist = (a, b, k) => Math.hypot(a[k + "x"] - b[k + "x"], a[k + "y"] - b[k + "y"]);

function makeWorld(mode) {
  const r = E.rng(11), honest = [];
  while (honest.length < 14) {
    const p = { x: 0.4 + 5.4 * r(), y: 0.4 + 4.8 * r() };
    if (honest.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 0.75)) honest.push(p);
  }
  const remote = mode === "remote";
  const room = remote ? { x: 10.4, y: 2.8 } : { x: 1.9, y: 3.8 };
  const claims = remote ? [[9.0, 1.2], [11.2, 1.0], [10.0, 4.5], [11.6, 3.4]] : [[4.4, 0.8], [6.0, 1.4], [5.2, 2.8], [4.0, 2.2]];
  const nodes = honest.map((p, i) => ({ id: i, honest: true, tx: p.x, ty: p.y, cx: p.x, cy: p.y, strikes: 0, part: 0, reward: 0, exposed: 0 }));
  claims.forEach(([cx, cy], k) => nodes.push({ id: 14 + k, honest: false, tx: room.x + 0.06 * (k % 2), ty: room.y + 0.06 * (k >> 1), cx, cy, strikes: 0, part: 0, reward: 0, exposed: 0 }));
  return { nodes, room, rnd: E.rng(99), k: 0, last: null };
}
const flagged = (n) => n.strikes >= 3 && n.strikes / Math.max(n.part, 1) >= 0.22;

function challenge(W, mode) {
  const n = W.nodes, rnd = W.rnd;
  const b = n[Math.floor(rnd() * n.length)];
  const reports = [], strikeSet = new Set();
  for (const w of n) {
    if (w === b) continue;
    const dTrue = dist(w, b, "t"), dClaim = dist(w, b, "c");
    let rep = null;
    if (w.honest || mode === "naive") { if (dTrue <= R) rep = rssiAt(dTrue) + 4 * E.normal(rnd); }
    else if (!b.honest && dClaim <= R) rep = rssiAt(dClaim) + 4 * E.normal(rnd); // colluders fake a plausible reading for each other
    if (rep == null) continue;
    const pred = dClaim <= R ? rssiAt(dClaim) : null;
    const ok = pred != null && Math.abs(rep - pred) <= TOL;
    reports.push({ w, rep, pred, ok, dClaim });
  }
  const heard = new Set(reports.map((x) => x.w.id));
  const silent = n.filter((w) => w !== b && !heard.has(w.id) && dist(w, b, "c") <= NEAR);
  const nOk = reports.filter((x) => x.ok).length, nBad = reports.length - nOk;
  // the verifier cannot see who lies; it trusts the majority of witnesses
  const genuine = nOk > 0 && nOk >= nBad + silent.length;
  if (genuine) {
    for (const x of reports) if (!x.ok) strikeSet.add(x.w); // this witness does not fit the beacon
    for (const w of silent) strikeSet.add(w);                // "you claim to be 1.5 km away, yet you heard nothing"
  } else if (reports.length || silent.length) strikeSet.add(b); // the beacon does not fit its claimed location
  const touched = new Set([b, ...reports.map((x) => x.w), ...silent]);
  for (const t of touched) { t.part++; if (!t.honest && strikeSet.has(t)) t.exposed++; }
  for (const t of strikeSet) t.strikes++;
  if (genuine) for (const x of reports) if (x.ok) { if (!flagged(x.w)) x.w.reward++; if (!flagged(b)) b.reward++; }
  W.k++;
  W.last = { b, reports, silent, genuine };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "naive", W = makeWorld(mode);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("覆盖证明挑战：抓得住作弊集群吗？", "Proof-of-coverage challenges: can they catch a gaming cluster?")}</div>
    <div class="demo-row"><span class="demo-label">${T("作弊者的策略", "Spoofers' strategy")}</span>
      ${seg("dcv-mode", [["naive", T("天真：如实报告信号", "naive: report real signals")], ["near", T("串通，靠近诚实电台", "colluding, near honest radios")], ["remote", T("串通，在偏远地区", "colluding, in a remote area")]], mode)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on dcv-one">${T("跑 1 次挑战", "Run 1 challenge")}</button><button type="button" class="demo-btn dcv-twenty">${T("跑 20 次", "Run 20")}</button><button type="button" class="demo-btn dcv-reset">${T("重置", "Reset")}</button></div>
    <div class="chart dcv-map"></div>
    <p class="demo-meta">${T("绿点：诚实热点。红色实心小点：作弊热点的真实位置（一个房间）；红色空心圆：它们声称的位置（打叉 = 被标记）。连线从信标画到见证者，都按“声称的位置”画——这正是验证方看到的样子。绿线：报告可信；红线：信号与距离不符；灰色虚线：声称很近却什么也没听到。", "Green: honest hotspots. Small solid red dots: where the spoofers really are (one room); hollow red circles: where they claim to be (crossed = flagged). Lines run from the beacon to each witness, drawn at claimed positions — exactly what the verifier sees. Green: a plausible report; red: signal does not fit the distance; gray dashed: claims to be close but heard nothing.")}</p>
    <div class="dcv-stats"></div>
    <div class="dcv-math"></div>
    <div class="demo-log dcv-log"></div>
    <p class="demo-tip">${T("试试：先用“天真”跑 20 次——作弊者很快被标记。换成“串通，靠近诚实电台”：它们互相伪造的读数天衣无缝，可旁边的诚实电台听到了它们的真实信号，也发现它们“声称很近却没听到”，所以照样被抓——代价是有几个诚实邻居也吃了警告。最后换成“串通，在偏远地区”：没有诚实电台在场，q 为零，作弊者照拿奖励。简化的无线模型，模拟运行，不联网。", "Try it: run 20 challenges on “naive” — the spoofers are flagged quickly. Switch to “colluding, near honest radios”: their faked readings of each other are perfect, yet nearby honest radios hear their real signals and notice they claim to be close but heard nothing, so they are still caught — and a few honest neighbors collect strikes along the way. Then “colluding, in a remote area”: no honest radio is ever involved, q is zero, and the spoofers keep collecting rewards. Simplified radio model; simulated, no network.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const X = (x) => 20 + x * 50, Y = (y) => 14 + y * 50;
  const logEl = $(".dcv-log");
  const draw = () => {
    const n = W.nodes, L = W.last;
    let g = "";
    const rm = W.room;
    g += `<rect x="${X(rm.x) - 14}" y="${Y(rm.y) - 14}" width="34" height="34" rx="5" class="fx-area-bad"/>`;
    for (const s of n.filter((q) => !q.honest)) g += `<line x1="${X(s.tx)}" y1="${Y(s.ty)}" x2="${X(s.cx)}" y2="${Y(s.cy)}" class="fx-line-bad fx-dash" opacity="0.45"/>`;
    if (L) {
      const b = L.b;
      for (const w of L.silent) g += `<line x1="${X(b.cx)}" y1="${Y(b.cy)}" x2="${X(w.cx)}" y2="${Y(w.cy)}" class="fx-line-muted fx-dash"/>`;
      for (const x of L.reports) g += `<line x1="${X(b.cx)}" y1="${Y(b.cy)}" x2="${X(x.w.cx)}" y2="${Y(x.w.cy)}" class="${x.ok ? "fx-line-ok" : "fx-line-bad"}"/>`;
      g += `<circle cx="${X(b.cx)}" cy="${Y(b.cy)}" r="14" fill="none" class="fx-line-hl"/><circle cx="${X(b.cx)}" cy="${Y(b.cy)}" r="${R * 50}" fill="none" class="fx-line-muted fx-dash" opacity="0.5"/>`;
    }
    for (const h of n.filter((q) => q.honest)) {
      g += `<circle cx="${X(h.cx)}" cy="${Y(h.cy)}" r="7" class="${flagged(h) ? "fx-bad" : "fx-ok"}"/>`;
    }
    for (const s of n.filter((q) => !q.honest)) {
      g += `<circle cx="${X(s.tx)}" cy="${Y(s.ty)}" r="4" class="fx-bad"/><circle cx="${X(s.cx)}" cy="${Y(s.cy)}" r="8" fill="none" class="fx-line-bad"/>`;
      if (flagged(s)) g += `<line x1="${X(s.cx) - 7}" y1="${Y(s.cy) - 7}" x2="${X(s.cx) + 7}" y2="${Y(s.cy) + 7}" class="fx-line-bad"/><line x1="${X(s.cx) - 7}" y1="${Y(s.cy) + 7}" x2="${X(s.cx) + 7}" y2="${Y(s.cy) - 7}" class="fx-line-bad"/>`;
    }
    g += `<text x="${X(rm.x) + 3}" y="${Y(rm.y) + 32}" text-anchor="middle" class="fx-t-sm">${T("房间", "room")}</text>`;
    g += `<line x1="20" y1="296" x2="120" y2="296" class="fx-line"/><text x="70" y="290" text-anchor="middle" class="fx-t-sm">2 km</text>`;
    $(".dcv-map").innerHTML = `<svg viewBox="0 0 640 305" role="img" aria-label="${T("热点地图", "hotspot map")}">${g}</svg>`;
    const spoof = n.filter((q) => !q.honest), hon = n.filter((q) => q.honest);
    const totalR = n.reduce((a, q) => a + q.reward, 0), spR = spoof.reduce((a, q) => a + q.reward, 0);
    const part = spoof.reduce((a, q) => a + q.part, 0), exp = spoof.reduce((a, q) => a + q.exposed, 0);
    const q = part ? exp / part : 0;
    $(".dcv-stats").innerHTML = stats([
      [T("已跑挑战 k", "Challenges run k"), String(W.k)],
      [T("被标记的作弊者", "Spoofers flagged"), `${spoof.filter(flagged).length} / 4`, spoof.filter(flagged).length === 4 ? "pos" : "neg"],
      [T("被误标的诚实热点", "Honest hotspots flagged"), `${hon.filter(flagged).length} / 14`, hon.filter(flagged).length ? "neg" : ""],
      [T("作弊者拿走的奖励", "Rewards taken by spoofers"), totalR ? `${((100 * spR) / totalR).toFixed(1)}%` : "—", spR / Math.max(totalR, 1) > 0.05 ? "neg" : "pos"],
      [T("每次参与被暴露的概率 q（实测）", "Exposure per participation q (measured)"), part ? (100 * q).toFixed(1) + "%" : "—", "acc"],
    ]);
    $(".dcv-math").innerHTML = part
      ? mathLine(String.raw`\Pr[\text{${T("20 次内被抓", "caught within 20")}}] = 1 - (1 - q)^{20} = 1 - (1 - ${q.toFixed(3)})^{20} = ${(1 - (1 - q) ** 20).toFixed(3)}`)
      : mathLine(String.raw`\Pr[\text{${T("20 次内被抓", "caught within 20")}}] = 1 - (1 - q)^{20}`);
    if (!W.k) logEl.innerHTML = `<div>${T("按“跑 1 次挑战”开始；跑几次之后就能测出 q。", "Press “Run 1 challenge” to start; after a few runs q can be measured.")}</div>`;
  };
  const logLast = () => {
    const L = W.last; if (!L) return;
    if (W.k <= 20 && logEl.children.length === 1 && !logEl.firstChild.className) logEl.innerHTML = "";
    const who = (x) => (x.honest ? T("诚实", "honest") + " #" + x.id : T("作弊", "spoofer") + " #" + (x.id - 13));
    const bad = L.reports.filter((x) => !x.ok).length;
    const verdict = L.genuine ? T("信标可信", "beacon accepted") : (L.reports.length || L.silent.length ? T("信标不符合声称位置 → 警告信标方", "beacon does not fit its claimed spot → strike") : T("无人在场", "nobody around"));
    const line = `${T("挑战", "Challenge")} ${W.k}: ${who(L.b)} · ${L.reports.length} ${T("份报告", "reports")} (${bad} ${T("份不可信", "implausible")}) · ${L.silent.length} ${T("个该听到却沉默", "silent but claimed close")} · ${verdict}`;
    const d = root.ownerDocument.createElement("div");
    d.className = !L.genuine && (L.reports.length || L.silent.length) ? "bad" : bad || L.silent.length ? "warn" : "ok"; d.textContent = line; logEl.appendChild(d);
    while (logEl.children.length > 8) logEl.removeChild(logEl.firstChild);
  };
  const run = (k) => { for (let i = 0; i < k; i++) { challenge(W, mode); if (i === k - 1 || k === 1) logLast(); } draw(); };
  $(".dcv-one").addEventListener("click", () => run(1));
  $(".dcv-twenty").addEventListener("click", () => run(20));
  $(".dcv-reset").addEventListener("click", () => { W = makeWorld(mode); logEl.innerHTML = ""; draw(); });
  onSeg(root, "dcv-mode", (v) => { mode = v; W = makeWorld(mode); logEl.innerHTML = ""; draw(); });
  draw();
}
