// hashes-birthday — a real birthday attack on a truncated Keccak-256: hash "Harbor item #i" for i = 0, 1, 2, … and keep
// only the first n bits, until two different inputs share them. Compares the tries needed with the birthday bound.
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, stats, mathLine, fmt, esc } from "./_viz.js";

const PRED = (n) => Math.sqrt(2 * Math.log(2)) * 2 ** (n / 2); // 50% point ≈ 1.1774 · 2^(n/2)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let n = 20, run = 0, trials = [];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("生日攻击：在截短的 Keccak-256 里找碰撞", "Birthday attack: find a collision in a truncated Keccak-256")}</div>
    <div class="demo-row"><span class="demo-label">${T("只保留哈希的前 n 位", "Keep only the first n bits of the hash")}</span>
      ${seg("hb-n", [["16", "16"], ["20", "20"], ["24", "24"], ["28", "28"], ["32", T("32（= 函数选择器）", "32 (= a selector)")]], String(n))}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on hb-one">${T("找一次碰撞", "Find one collision")}</button>
      <button type="button" class="demo-btn hb-many">${T("连做 20 次，取平均", "Run 20 times, average")}</button>
    </div>
    <div class="hb-stats"></div>
    <div class="demo-out hb-out">${T("点“找一次碰撞”。", "Press “Find one collision”.")}</div>
    <div class="hb-math"></div>
    <div class="hb-chart"></div>
    <p class="demo-tip">${T("看什么：n 每加 4 位，需要的尝试次数只乘 4（不是 16）——因为要找的是任意两条输入撞上，而不是撞上某个指定的值。按同样的规律，完整的 256 位要约 2¹²⁸ 次，永远做不完。", "What to notice: every 4 extra bits multiply the work by only 4 (not 16) — you need any two inputs to match, not one given value. By the same rule, the full 256 bits need about 2¹²⁸ tries, which never finishes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  // one collision search: returns {tries, a, b, ha, hb}
  const search = (bits) => {
    run++;
    const seen = new Map(), shift = 32 - bits;
    for (let i = 0; ; i++) {
      const msg = `Harbor item r${run}-#${i}`, h = E.keccak256(msg);
      const top = ((h[0] << 24) | (h[1] << 16) | (h[2] << 8) | h[3]) >>> 0;
      const key = shift ? top >>> shift : top;
      const prev = seen.get(key);
      if (prev !== undefined) return { tries: i + 1, a: prev, b: msg, ha: E.keccak256(prev), hb: h };
      seen.set(key, msg);
    }
  };
  const chart = (marks) => {
    const p = PRED(n), xmax = Math.max(3 * p, ...marks.map((m) => m * 1.1));
    $(".hb-chart").innerHTML = lineChart({
      series: [{ f: (k) => 1 - Math.exp(-(k * k) / 2 ** (n + 1)), cls: 0, label: T("碰撞概率 1 − e^(−k²/2^(n+1))", "collision probability 1 − e^(−k²/2^(n+1))") }],
      xmin: 0, xmax, ymin: 0, ymax: 1,
      markers: [{ x: p, label: T("50% 点", "50% point") }],
      points: marks.slice(-20).map((k) => ({ x: k, y: 1 - Math.exp(-(k * k) / 2 ** (n + 1)), cls: 2 })),
      xlabel: T("已计算的哈希个数 k", "hashes computed, k"), ylabel: T("概率", "probability"), yfmt: (v) => Math.round(v * 100) + "%", xfmt: (v) => fmt(v, 2),
    });
  };
  const show = (r) => {
    const hexBits = Math.ceil(n / 4);
    const pre = (h) => `<span style="background:var(--orange-soft);color:var(--orange-ink);border-radius:2px">${E.hex(h).slice(0, hexBits)}</span>${E.hex(h).slice(hexBits, 24)}…`;
    $(".hb-out").innerHTML = `<div>“${esc(r.a)}” → 0x${pre(r.ha)}</div><div style="margin-top:4px">“${esc(r.b)}” → 0x${pre(r.hb)}</div>
      <div class="demo-meta">${T(`前 ${n} 位相同${n % 4 ? `（高亮的十六进制字符里最后一个只比较前 ${n % 4} 位）` : ""}，后面完全不同：两个不同的输入，截短后撞上了。`, `The first ${n} bits match${n % 4 ? ` (only the top ${n % 4} bits of the last highlighted hex character count)` : ""} and the rest differ: two different inputs collide after truncation.`)}</div>`;
  };
  const summary = () => {
    const avg = trials.reduce((a, b) => a + b, 0) / (trials.length || 1);
    $(".hb-stats").innerHTML = stats([
      [T("位数 n", "Bits n"), String(n)],
      [T("本次尝试次数", "Tries this run"), trials.length ? E.fmtNum(trials[trials.length - 1]) : "—", "acc"],
      [T(`平均（${trials.length} 次）`, `Average (${trials.length} runs)`), trials.length ? E.fmtNum(avg) : "—"],
      [T("50% 点 1.18·2^(n/2)", "50% point 1.18·2^(n/2)"), E.fmtNum(PRED(n))],
    ]);
    $(".hb-math").innerHTML = mathLine(String.raw`k_{50\%} \approx \sqrt{2 \ln 2}\cdot 2^{n/2} = 1.1774 \times 2^{${n / 2}} \approx ${E.fmtNum(PRED(n)).replace(/,/g, "{,}")}`);
    chart(trials);
  };
  const one = () => { const r = search(n); trials.push(r.tries); show(r); summary(); };
  const many = () => { const k = n >= 28 ? 3 : 20; let r; for (let i = 0; i < k; i++) { r = search(n); trials.push(r.tries); } show(r); summary(); };
  onSeg(root, "hb-n", (v) => { n = +v; trials = []; $(".hb-out").textContent = T("点“找一次碰撞”。", "Press “Find one collision”."); summary(); $(".hb-many").textContent = n >= 28 ? T("连做 3 次，取平均", "Run 3 times, average") : T("连做 20 次，取平均", "Run 20 times, average"); });
  $(".hb-one").addEventListener("click", one);
  $(".hb-many").addEventListener("click", many);
  summary();
}
