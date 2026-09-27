// solana-poh — a toy Proof of History chain with real SHA-256: 64 ticks × 500 hashes. Sam's payment is mixed in at one
// step; verification splits the recorded chain into 4 segments that could be checked on 4 cores at once. Tampering
// with where the payment was mixed in breaks the segments it touches. (Solana's real clock ran 62,500 hashes per tick
// at 400 ms slots.)
import * as E from "./_eth.js";
import { slider, bindSliders, stats } from "./_viz.js";

const PER_TICK = 500, TICKS = 64, N = PER_TICK * TICKS, SEGS = 4;

function produce(eventAt, txh) {
  let h = E.sha256(E.utf8("crypto-path:poh-genesis"));
  const ticks = [h]; // ticks[t] = hash after t × PER_TICK steps
  for (let i = 1; i <= N; i++) {
    h = i === eventAt ? E.sha256(E.concat(h, txh)) : E.sha256(h);
    if (i % PER_TICK === 0) ticks.push(h);
  }
  return ticks;
}
function verifySegment(ticks, seg, claimedAt, txh) {
  const t0 = (seg * TICKS) / SEGS, t1 = ((seg + 1) * TICKS) / SEGS;
  let h = ticks[t0];
  for (let i = t0 * PER_TICK + 1; i <= t1 * PER_TICK; i++) h = i === claimedAt ? E.sha256(E.concat(h, txh)) : E.sha256(h);
  return E.equalBytes(h, ticks[t1]);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const txh = E.sha256(E.utf8("Sam pays Remi 25 USDC (teaching example)"));
  let vals = {}, ticks = null, realAt = 0, claimedAt = 0, results = null, ms = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("历史证明：一条真实的 SHA-256 哈希链", "Proof of History: a real SHA-256 hash chain")}</div>
    ${slider("poh-at", T("萨姆的付款混入的位置（第几次哈希）", "Sam's payment is mixed in at hash #"), 1000, N - 1000, 1, 20123)}
    <div class="demo-btns">
      <button type="button" class="demo-btn on poh-build">${T("生成链（32,000 次哈希）", "Build the chain (32,000 hashes)")}</button>
      <button type="button" class="demo-btn poh-verify">${T("分 4 段并行验证", "Verify in 4 parallel segments")}</button>
      <button type="button" class="demo-btn poh-tamper">${T("造假：声称付款早到 8,000 步", "Tamper: claim the payment came 8,000 hashes earlier")}</button>
    </div>
    <div class="poh-stats"></div>
    <div class="chart poh-strip"></div>
    <div class="demo-log poh-log"></div>
    <p class="demo-tip">${T("看什么：生成必须一步接一步地算；验证却能拆成 4 段同时算。领导者想把萨姆的付款“挪早”，就得把之后的每一次哈希全部重算——跟原来一样慢，而网络早已往前走了。", "What to notice: producing the chain is strictly one step after another, but checking it splits into 4 segments computed at once. To move Sam's payment earlier, a leader would have to recompute every hash after it — just as slowly as the first time, while the network moves on.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".poh-log");

  const strip = () => {
    const W = 660, cw = W / TICKS, segOf = (t) => Math.floor((t * SEGS) / TICKS);
    let g = "";
    for (let t = 0; t < TICKS; t++) {
      const r = results ? results[segOf(t)] : null;
      g += `<rect x="${(10 + t * cw).toFixed(1)}" y="16" width="${(cw - 1.5).toFixed(1)}" height="26" rx="2" class="${r == null ? "fx-box2" : r ? "fx-ok" : "fx-bad"}"/>`;
    }
    for (let s = 1; s < SEGS; s++) g += `<line x1="${(10 + (s * TICKS * cw) / SEGS).toFixed(1)}" y1="10" x2="${(10 + (s * TICKS * cw) / SEGS).toFixed(1)}" y2="48" class="fx-line"/>`;
    const X = (i) => 10 + (i / N) * W;
    if (ticks) g += `<line x1="${X(realAt).toFixed(1)}" y1="8" x2="${X(realAt).toFixed(1)}" y2="50" class="fx-line-hl"/><text x="${X(realAt).toFixed(1)}" y="64" text-anchor="middle" class="fx-t-hl">${T("萨姆的付款", "Sam's payment")}</text>`;
    if (ticks && claimedAt !== realAt) g += `<line x1="${X(claimedAt).toFixed(1)}" y1="8" x2="${X(claimedAt).toFixed(1)}" y2="50" class="fx-line-bad fx-dash"/><text x="${X(claimedAt).toFixed(1)}" y="78" text-anchor="middle" class="fx-t-bad">${T("声称的位置", "claimed position")}</text>`;
    for (let s = 0; s < SEGS; s++) g += `<text x="${(10 + ((s + 0.5) * W) / SEGS).toFixed(1)}" y="92" text-anchor="middle" class="fx-t-sm">${T("段", "segment ")} ${s + 1}${results ? (results[s] ? " ✓" : " ✗") : ""}</text>`;
    $(".poh-strip").innerHTML = `<svg viewBox="0 0 ${W + 20} 100" role="img">${g}</svg>`;
  };
  const build = () => {
    const t0 = Date.now();
    realAt = claimedAt = vals["poh-at"];
    ticks = produce(realAt, txh); ms = Date.now() - t0; results = null;
    log.innerHTML = "";
    $(".poh-stats").innerHTML = stats([
      [T("哈希次数", "Hashes computed"), E.fmtNum(N)],
      [T("刻（tick）", "Ticks"), `${TICKS} × ${PER_TICK}`],
      [T("本机耗时", "Time on this device"), `${ms} ms`],
      [T("最后一个哈希", "Last hash"), `<code>${E.short(E.hex0x(ticks[TICKS]), 6)}</code>`],
    ]);
    strip();
  };
  const verify = () => {
    if (!ticks) build();
    // the 4 segments are independent: each starts from a recorded checkpoint, so they could run on 4 cores at once
    results = Array.from({ length: SEGS }, (_, s) => verifySegment(ticks, s, claimedAt, txh));
    log.innerHTML = "";
    results.forEach((ok, s) => {
      const a = (s * TICKS) / SEGS, b = ((s + 1) * TICKS) / SEGS;
      const msg = `${T("段", "Segment")} ${s + 1} · ${T("刻", "ticks")} ${a}→${b} · ${E.fmtNum((N / SEGS))} ${T("次哈希，从记录的检查点重算", "hashes recomputed from the recorded checkpoint")} → ${ok ? T("与记录一致 ✓", "matches the record ✓") : T("与记录不符 ✗", "does not match the record ✗")}`;
      log.insertAdjacentHTML("beforeend", `<div class="${ok ? "ok" : "bad"}">${msg}</div>`);
    });
    strip();
  };
  const tamper = () => {
    if (!ticks) build();
    claimedAt = Math.max(1, realAt - 8000); results = null;
    log.innerHTML = `<div class="warn">${T(`账本现在声称付款在第 ${E.fmtNum(claimedAt)} 次哈希混入，但记录的检查点还是原来那条链的。`, `The ledger now claims the payment was mixed in at hash #${E.fmtNum(claimedAt)}, but the recorded checkpoints still come from the original chain.`)}</div>`;
    strip();
  };
  bindSliders(root, { "poh-at": (v) => "#" + E.fmtNum(v) }, (v) => { vals = v; build(); });
  $(".poh-build").addEventListener("click", build);
  $(".poh-verify").addEventListener("click", verify);
  $(".poh-tamper").addEventListener("click", tamper);
}
