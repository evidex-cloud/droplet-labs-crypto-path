// parallel-evms — optimistic parallel executor for a block of Harbor transactions (simulated, no network).
// A share h of transactions buy from the Harbor Cup shop, which increments ONE storage slot (a hot spot); the rest
// are HBR token transfers and plain ETH payments between random players. Schedulers compared:
//   sequential · optimistic (Block-STM-style, slot-level: run, validate in order, re-execute conflicts)
//   known slot-level access sets (declared / BAL-style dependency scheduler, no wasted work)
//   contract-level locks (a coarse scheme: every call into the same contract conflicts)
import { rng } from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, meters, fmt } from "./_viz.js";

const PLAYERS = 5000;

export function makeBlock(n, h, seed) {
  const r = rng(seed), txs = [];
  for (let i = 0; i < n; i++) {
    const p = "p" + Math.floor(r() * PLAYERS), q = "p" + Math.floor(r() * PLAYERS), u = r(), v = r();
    if (u < h) txs.push({ kind: "shop", fine: ["shop.sold", "hbr." + p], coarse: ["C.shop", "C.hbr"] });
    else if (v < 0.5) txs.push({ kind: "hbr", fine: ["hbr." + p, "hbr." + q], coarse: ["C.hbr"] });
    else txs.push({ kind: "eth", fine: ["eth." + p, "eth." + q], coarse: ["eth." + p, "eth." + q] });
  }
  return txs;
}
export const depsOf = (txs, g = "fine") => txs.map((t, i) => t[g].map((K) => { for (let j = i - 1; j >= 0; j--) if (txs[j][g].includes(K)) return j; return -1; }));

// optimistic (simplified Block-STM): up to k executions per step against start-of-step versions; validate in order;
// a transaction whose lower writer is aborted waits (ESTIMATE); invalid ones are aborted and re-run later
export function optimistic(n, k, deps) {
  const inc = new Int32Array(n), state = new Uint8Array(n), seen = new Array(n); // 0 todo, 1 done, 2 aborted
  let steps = 0, execs = 0, done = 0;
  while (done < n && steps < 8 * n + 20) {
    const pick = [];
    for (let i = 0; i < n && pick.length < k; i++) {
      if (state[i] === 1) continue;
      let wait = false; for (const j of deps[i]) if (j >= 0 && state[j] === 2) { wait = true; break; }
      if (!wait) pick.push(i);
    }
    for (const i of pick) seen[i] = deps[i].map((j) => (j >= 0 && state[j] === 1 ? j * 4096 + inc[j] : -1));
    for (const i of pick) { inc[i]++; state[i] = 1; execs++; }
    steps++; done = 0;
    for (let i = 0; i < n; i++) {
      if (state[i] !== 1) continue;
      const d = deps[i], s = seen[i]; let ok = true;
      for (let r = 0; r < d.length; r++) { const j = d[r]; if (j < 0 ? s[r] !== -1 : state[j] !== 1 || s[r] !== j * 4096 + inc[j]) { ok = false; break; } }
      if (ok) done++; else state[i] = 2;
    }
  }
  return { steps, execs };
}
// dependencies known up front: run any transaction whose predecessors finished in an earlier step, k per step
export function scheduled(n, k, deps) {
  const fin = new Int32Array(n).fill(-1);
  let steps = 0, left = n;
  while (left > 0) {
    let used = 0;
    for (let i = 0; i < n && used < k; i++) {
      if (fin[i] >= 0) continue;
      let ready = true; for (const j of deps[i]) if (j >= 0 && !(fin[j] >= 0 && fin[j] < steps)) { ready = false; break; }
      if (ready) { fin[i] = steps; used++; left--; }
    }
    steps++;
  }
  return { steps, execs: n };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let seed = 1;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("乐观并行执行器：热点越多，加速越少（模拟）", "Optimistic parallel executor: the hotter the state, the smaller the speedup (simulated)")}</div>
    <div class="demo-grid">
      ${slider("pev-k", T("执行线程 k", "Execution threads k"), 1, 32, 1, 16)}
      ${slider("pev-h", T("在 Harbor 杯商店买东西的交易占比 h", "Share of transactions buying from the Cup shop, h"), 0, 100, 5, 10)}
      ${slider("pev-n", T("每个区块的交易数 n", "Transactions per block n"), 50, 400, 50, 200)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn pev-shuffle">${T("换一个随机区块", "Draw another random block")}</button></div>
    <div class="pev-stats"></div>
    <div class="pev-meters"></div>
    <div class="pev-math"></div>
    <div class="pev-chart"></div>
    <p class="demo-meta">${T("模拟，无网络。一个时间单位 = 执行一笔交易。区块里：比例 h 的交易在 Harbor 杯商店购买（都要改同一个 sold 计数器），其余一半是 HBR 转账、一半是 ETH 付款，收付双方从 5,000 名玩家里随机抽。", "Simulated, no network. One time unit = executing one transaction. In the block, a share h buy from the Harbor Cup shop (all update the same sold counter); the rest are half HBR transfers, half ETH payments between players drawn at random from 5,000.")}</p>
    <p class="demo-tip">${T("试试：把 h 从 0 拖到 30%。线程再多，加速也被约 1/h 封顶；乐观执行器的时间和“预先知道访问集合”一样，代价是大量重跑。再看合约级锁：所有 HBR 转账都进同一个合约，几乎完全串行。", "Try it: drag h from 0 to 30%. However many threads you add, the speedup is capped near 1/h; the optimistic executor matches the known-access scheduler in time but pays with re-executions. And look at contract-level locks: every HBR transfer enters the same contract, so almost nothing runs in parallel.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const draw = () => {
    const k = vals["pev-k"], h = vals["pev-h"] / 100, n = vals["pev-n"];
    const txs = makeBlock(n, h, seed), fine = depsOf(txs, "fine"), coarse = depsOf(txs, "coarse");
    const opt = optimistic(n, k, fine), dec = scheduled(n, k, fine), lock = scheduled(n, k, coarse);
    const hot = txs.filter((t) => t.kind === "shop").length;
    const bound = Math.min(k, hot > 0 ? n / hot : Infinity);
    $(".pev-stats").innerHTML = stats([
      [T(`串行 · ${n} 步`, `Sequential · ${n} steps`), "1.0×", ""],
      [T(`乐观并行（槽位级）· ${opt.steps} 步`, `Optimistic (slot-level) · ${opt.steps} steps`), `${(n / opt.steps).toFixed(1)}×`, "acc"],
      [T("重跑（白做的执行）", "Re-executions (wasted)"), `${opt.execs - n} (${(((opt.execs - n) / n) * 100).toFixed(0)}%)`, opt.execs > n ? "neg" : "pos"],
      [T(`访问集合已知（BAL 式）· ${dec.steps} 步`, `Known access sets (BAL-style) · ${dec.steps} steps`), `${(n / dec.steps).toFixed(1)}×`, "pos"],
      [T(`合约级锁 · ${lock.steps} 步`, `Contract-level locks · ${lock.steps} steps`), `${(n / lock.steps).toFixed(1)}×`, "neg"],
    ]);
    const floor = Math.max(Math.ceil(n / k), hot);
    $(".pev-meters").innerHTML = meters([
      [T("串行", "sequential"), n, n, 5, `${n}`],
      [T("合约级锁", "contract locks"), lock.steps, n, 2, `${lock.steps}`],
      [T("乐观并行", "optimistic"), opt.steps, n, 0, `${opt.steps}`],
      [T("访问集合已知", "known access"), dec.steps, n, 3, `${dec.steps}`],
      [T("下限 max(⌈n/k⌉, 热点数)", "floor max(⌈n/k⌉, hot count)"), floor, n, 1, `${floor}`],
    ]);
    $(".pev-math").innerHTML = mathLine(String.raw`S \le \min\!\left(k, \tfrac{1}{h}\right) = \min\!\left(${k},\ \tfrac{${n}}{${hot}}\right) = ${isFinite(bound) ? bound.toFixed(1) : k}`) + mathLine(String.raw`S_{\text{${T("乐观", "opt")}}} = \frac{${n}}{${opt.steps}} = ${(n / opt.steps).toFixed(2)}`);
    const hs = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.6, 0.8, 1];
    const pts = hs.map((x) => { const b = makeBlock(n, x, seed), f = depsOf(b, "fine"), c = depsOf(b, "coarse"); return [x * 100, n / optimistic(n, k, f).steps, n / scheduled(n, k, c).steps]; });
    $(".pev-chart").innerHTML = lineChart({
      series: [
        { points: pts.map((p) => [p[0], p[1]]), cls: 0, label: T("槽位级（乐观或 BAL）", "slot-level (optimistic or BAL)"), dots: true },
        { points: pts.map((p) => [p[0], p[2]]), cls: 2, label: T("合约级锁", "contract-level locks"), dots: true },
        { f: (x) => Math.min(k, x > 0 ? 100 / x : k), cls: 5, dashed: true, label: T("上限 min(k, 1/h)", "bound min(k, 1/h)") },
      ],
      xmin: 0, xmax: 100, ymin: 0, ymax: k + 1, samples: 200,
      xlabel: T("在 Harbor 杯商店买东西的交易占比 h（%）", "share of transactions buying from the Cup shop, h (%)"), ylabel: T("相对串行的加速", "speedup vs sequential"),
      xfmt: (v) => fmt(v) + "%", yfmt: (v) => fmt(v) + "×",
      points: [{ x: h * 100, y: n / opt.steps, cls: 0 }],
    });
  };
  bindSliders(root, { "pev-k": (v) => String(v), "pev-h": (v) => v + "%", "pev-n": (v) => String(v) }, (v) => { vals = v; draw(); });
  $(".pev-shuffle").addEventListener("click", () => { seed = (seed * 7 + 3) % 1000; draw(); });
}
