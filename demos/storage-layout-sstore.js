// storage-layout-sstore — what one SSTORE costs, as a function of the slot's ORIGINAL value (at the start of the transaction),
// its CURRENT value (after earlier writes in this transaction), the NEW value, and whether the slot is already warm.
// Every number is measured by running a tiny program through runEVM (EIP-2200 + EIP-2929 + EIP-3529 as on mainnet, Sept 2026).
import { assemble, runEVM } from "./_evm.js";
import { seg, onSeg, stats, mathLine } from "./_viz.js";

function measure(o, c, v, warm) {
  const pre = c !== o ? `PUSH1 ${c} PUSH0 SSTORE` : warm ? "PUSH0 SLOAD POP" : "";
  const r = runEVM({ code: assemble(`${pre}\nPUSH1 ${v} PUSH0 SSTORE STOP`), storage: { 0: BigInt(o) } });
  const w = r.storageWrites[r.storageWrites.length - 1];
  return { cost: w.gasCost, refund: w.refund, cold: w.cold, total: r.refund };
}
const kind = (o, c, v, T) => (c === v ? T("值未变", "no-op") : o === c ? (o === 0 ? T("新建", "create") : v === 0 ? T("清零", "clear") : T("修改", "update")) : v === o ? T("改回原值", "restore") : T("本交易内再次改写", "dirty rewrite"));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const s = { o: 5, c: 5, v: 9, warm: "cold" };
  const CASES = [[0, 0, 7, false], [0, 0, 7, true], [5, 5, 9, false], [5, 5, 0, false], [5, 5, 5, false], [5, 9, 7, true], [5, 9, 5, true], [0, 9, 0, true], [5, 0, 5, true]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一次 SSTORE 要多少 Gas？选三个值自己量", "What does one SSTORE cost? Pick three values and measure")}</div>
    <div class="demo-row"><span class="demo-label">${T("原值 o（交易开始时）", "Original o (at tx start)")}</span>${seg("ss-o", [["0", "0"], ["5", "5"]], String(s.o))}</div>
    <div class="demo-row"><span class="demo-label">${T("现值 c（本交易之前的写入之后）", "Current c (after earlier writes in this tx)")}</span>${seg("ss-c", [["0", "0"], ["5", "5"], ["9", "9"]], String(s.c))}</div>
    <div class="demo-row"><span class="demo-label">${T("新值 v", "New v")}</span>${seg("ss-v", [["0", "0"], ["5", "5"], ["7", "7"], ["9", "9"]], String(s.v))}</div>
    <div class="demo-row"><span class="demo-label">${T("这个插槽在本交易里", "In this transaction the slot is")}</span>${seg("ss-w", [["cold", T("第一次被碰（冷）", "touched for the first time (cold)")], ["warm", T("已经读过（热）", "already read (warm)")]], s.warm)}</div>
    <div class="ss-out"></div>
    <div class="ss-table"></div>
    <p class="demo-tip">${T("看什么：真正贵的只有“从 0 变成非 0”（20,000）——它在状态里新建了一条记录，每个节点都要永久保存；把插槽清零能拿回 4,800 的退款，但退款最多只能抵掉交易 Gas 的五分之一。", "What to notice: the only really expensive case is zero → non-zero (20,000) — it adds a new entry to the state that every node must keep forever; clearing a slot earns a 4,800 refund, but refunds can cover at most one fifth of the transaction's gas.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);

  function draw() {
    const c = s.c, warm = s.c !== s.o || s.warm === "warm"; // a slot written earlier in this tx is always warm
    const m = measure(s.o, c, s.v, warm);
    const base = m.cost - (m.cold ? 2100 : 0);
    $(".ss-out").innerHTML = stats([
      [T("情形", "Case"), kind(s.o, c, s.v, T), "acc"],
      [T("冷访问附加", "Cold surcharge"), m.cold ? "+2,100" : "0"],
      [T("写入本身", "The write itself"), base.toLocaleString("en-US")],
      [T("这次 SSTORE 合计", "This SSTORE costs"), m.cost.toLocaleString("en-US"), "acc"],
      [T("退款计数器变化", "Refund counter"), (m.refund > 0 ? "+" : m.refund < 0 ? "−" : "") + Math.abs(m.refund).toLocaleString("en-US"), m.refund > 0 ? "pos" : m.refund < 0 ? "neg" : ""],
    ]) + mathLine(String.raw`(o, c, v) = (${s.o}, ${c}, ${s.v})${s.c !== s.o ? String.raw`\quad c \ne o\text{${T("：本交易已改过，插槽已热", ": already written in this tx, so warm")}}` : ""} \;\Rightarrow\; ${m.cold ? "2{,}100 + " : ""}${base.toLocaleString("en-US").replace(/,/g, "{,}")} = ${m.cost.toLocaleString("en-US").replace(/,/g, "{,}")}\ \text{gas}`);
    const rows = CASES.map(([o, cc, v, w]) => { const r = measure(o, cc, v, w); const hit = o === s.o && cc === c && v === s.v && (cc !== o || w === (s.warm === "warm")); return `<tr${hit ? ' class="hl"' : ""}><td>${kind(o, cc, v, T)}</td><td>${o} → ${cc} → ${v}</td><td>${cc !== o ? T("热（已写过）", "warm (written)") : w ? T("热", "warm") : T("冷", "cold")}</td><td>${r.cost.toLocaleString("en-US")}</td><td>${r.refund ? (r.refund > 0 ? "+" : "−") + Math.abs(r.refund).toLocaleString("en-US") : "0"}</td></tr>`; }).join("");
    $(".ss-table").innerHTML = `<table><tr><th>${T("情形", "Case")}</th><th>o → c → v</th><th>${T("访问", "Access")}</th><th>gas</th><th>${T("退款", "Refund")}</th></tr>${rows}</table><p class="demo-meta">${T("每一行都由教学 EVM 实际执行得到（2026 年 9 月主网规则；Glamsterdam 的 EIP-8037/8038 尚未上线，会大幅提高新建与写入的价格）。", "Every row is measured by the teaching EVM (mainnet rules, Sept 2026; Glamsterdam's EIP-8037/8038 are not live and would make creating and writing slots much dearer).")}</p>`;
  }
  onSeg(root, "ss-o", (v) => { s.o = +v; draw(); });
  onSeg(root, "ss-c", (v) => { s.c = +v; draw(); });
  onSeg(root, "ss-v", (v) => { s.v = +v; draw(); });
  onSeg(root, "ss-w", (v) => { s.warm = v; draw(); });
  draw();
}
