// scaling-problem-node — "who can still keep up?" An illustrative model of one validator's slot: a worst-case,
// data-heavy block (EIP-7623: ≥ 40 gas per non-zero calldata byte → at most G/40 bytes) must be downloaded and
// re-executed before the attestation deadline (4 s into a 12 s slot; we assume ~1 s of network delay first, leaving 3 s),
// and relayed to a few peers within the slot. All machine numbers are assumptions the reader sets, not measurements.
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {}, glam = false;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("谁还能跟上？一台节点的 12 秒", "Who can still keep up? One node's 12 seconds")}</div>
    <div class="demo-grid">
      ${slider("spn-g", T("Gas 上限（百万）", "Gas limit (millions)"), 30, 600, 10, 60)}
      ${slider("spn-dl", T("你的下行带宽（Mbit/s）", "Your download (Mbit/s)"), 5, 1000, 5, 50)}
      ${slider("spn-ul", T("你的上行带宽（Mbit/s）", "Your upload (Mbit/s)"), 1, 1000, 1, 10)}
      ${slider("spn-ex", T("你的机器执行速度（百万 Gas/秒）", "Your machine executes (million gas/s)"), 20, 2000, 10, 150)}
      ${slider("spn-r", T("转发给几个对等节点", "Peers you forward the block to"), 1, 8, 1, 2)}
    </div>
    <label class="demo-check"><input type="checkbox" class="spn-glam"> ${T("用 Glamsterdam 提议的 calldata 下限：每字节 64 Gas（EIP-7976，未上线）", "Use Glamsterdam's proposed calldata floor: 64 gas per byte (EIP-7976, not live)")}</label>
    <div class="spn-stats"></div>
    <div class="spn-math"></div>
    <div class="spn-chart"></div>
    <p class="demo-meta">${T("示意模型：带宽、执行速度和转发数都是可调的假设，不是实测值。截止时间取自当前规则：见证在插槽开始后 4 秒（12 秒的三分之一）投票；这里预留 1 秒给网络传播。", "Illustrative model: bandwidth, execution speed and fan-out are adjustable assumptions, not measurements. The deadline is today's rule: attesters vote 4 s into the slot (one third of 12 s); we reserve 1 s for network propagation.")}</p>
    <p class="demo-tip">${T("试试：保持默认值，把 Gas 上限从 60M 拖到 400M，看“你的机器”那条线何时越过 3 秒红线；再勾选 64 Gas/字节——最坏区块变小，你能承受的上限随之升高。决定一条链能开多大的，是它愿意保留的最慢的验证者。", "Try it: keep the defaults and drag the gas limit from 60M to 400M; watch where “your machine” crosses the 3-second line. Then tick the 64-gas-per-byte floor — the worst-case block shrinks and your ceiling rises. A chain's size is set by the slowest verifier it wants to keep.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const BUDGET = 3; // seconds left after ~1 s of propagation, before the 4 s attestation deadline
  const SLOT = 12;

  const times = (Gm, dl, ex, cb) => {
    const G = Gm * 1e6, bits = (G / cb) * 8;
    return { recv: bits / (dl * 1e6), exec: G / (ex * 1e6), bytes: G / cb };
  };
  const draw = () => {
    const cb = glam ? 64 : 40;
    const { "spn-g": Gm, "spn-dl": dl, "spn-ul": ul, "spn-ex": ex, "spn-r": r } = vals;
    const t = times(Gm, dl, ex, cb);
    const relay = (t.bytes * 8 * r) / (ul * 1e6);
    const total = t.recv + t.exec;
    const okA = total <= BUDGET, okB = relay <= SLOT;
    // largest gas limit this machine can follow: both constraints, solved for G
    const gA = BUDGET / (8 / (cb * dl * 1e6) + 1 / (ex * 1e6));
    const gB = (SLOT * ul * 1e6 * cb) / (8 * r);
    const gMax = Math.min(gA, gB) / 1e6;
    $(".spn-stats").innerHTML = stats([
      [T("最坏区块大小", "Worst-case block"), `${fmt(t.bytes / 1e6, 3)} MB`],
      [T("下载", "Download"), `${fmt(t.recv, 3)} s`],
      [T("重新执行", "Re-execute"), `${fmt(t.exec, 3)} s`],
      [T("下载 + 执行 ≤ 3 秒？", "Download + execute ≤ 3 s?"), okA ? T("✓ 赶得上投票", "✓ in time to vote") : T("✗ 错过投票", "✗ misses the vote"), okA ? "pos" : "neg"],
      [T(`转发 ${r} 份 ≤ 12 秒？`, `Relay ${r} copies ≤ 12 s?`), `${fmt(relay, 3)} s ${okB ? "✓" : "✗"}`, okB ? "pos" : "neg"],
      [T("你能跟上的最大 Gas 上限", "Largest gas limit you can follow"), `≈ ${fmt(gMax, 3)}M`, "acc"],
    ]);
    $(".spn-math").innerHTML = mathLine(String.raw`t = \underbrace{\frac{${Gm}\text{M} / ${cb} \times 8}{${dl} \times 10^{6}}}_{\text{${T("下载", "download")}}} + \underbrace{\frac{${Gm}\text{M}}{${ex}\text{M}}}_{\text{${T("执行", "execute")}}} = ${fmt(total, 3)}\ \text{s} \;${okA ? "\\le" : ">"}\; 3\ \text{s}`);
    const dc = { dl: 1000, ex: 1000 }; // an illustrative data-center profile for contrast
    $(".spn-chart").innerHTML = lineChart({
      series: [
        { f: (x) => { const q = times(x, dl, ex, cb); return q.recv + q.exec; }, cls: 0, label: T("你的机器", "your machine") },
        { f: (x) => { const q = times(x, dc.dl, dc.ex, cb); return q.recv + q.exec; }, cls: 1, dashed: true, label: T("数据中心（示意：1 Gbit/s，10 亿 Gas/秒）", "data centre (illustrative: 1 Gbit/s, 1,000M gas/s)") },
      ],
      xmin: 30, xmax: 600, ymin: 0,
      hlines: [{ y: BUDGET, label: T("3 秒预算", "3 s budget") }],
      markers: [{ x: 60, label: T("今天 60M", "today 60M") }, { x: 200, label: "200M" }],
      points: [{ x: Gm, y: total, cls: okA ? 3 : 2 }],
      xlabel: T("Gas 上限（百万）", "gas limit (millions)"), ylabel: T("秒", "seconds"),
    });
  };
  bindSliders(root, {
    "spn-g": (v) => `${v}M`, "spn-dl": (v) => `${v}`, "spn-ul": (v) => `${v}`, "spn-ex": (v) => `${v}M`, "spn-r": (v) => `${v}`,
  }, (v) => { vals = v; draw(); });
  $(".spn-glam").addEventListener("change", (e) => { glam = e.target.checked; draw(); });
}
