// l1-design-space — parallel execution simulator. One simulated block (transactions with random costs; a share of them
// write the same hot account, the HBR/USDC pool) is scheduled three ways: sequentially; with declared access (a
// transaction starts only after the previous writer of its account has finished — Sealevel/Sui style); and optimistically
// (everything starts at once, a transaction that read stale state is thrown away and re-run — Block-STM style, simplified).
// Simulated, no network.
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

function makeBlock(n, hot, seed) {
  const r = E.rng(seed), txs = [], last = {};
  for (let i = 0; i < n; i++) {
    const cost = 1 + Math.floor(r() * 3); // 1–3 time units
    const isHot = r() < hot;
    const acct = isHot ? "pool" : "acct" + Math.floor(r() * 400); // 400 cold accounts: rare accidental clashes
    txs.push({ i, cost, acct, hot: isHot, prev: last[acct] ?? -1 });
    last[acct] = i;
  }
  return txs;
}

// discrete-event list scheduler on k cores; lowest transaction index first (block order)
function simulate(txs, k, mode) {
  const n = txs.length, final = new Array(n).fill(null), succ = new Map(), waiting = new Map();
  txs.forEach((t) => { if (t.prev >= 0) { if (!succ.has(t.prev)) succ.set(t.prev, []); succ.get(t.prev).push(t.i); } });
  const readyAt = txs.map((t) => (mode === "declared" && t.prev >= 0 ? Infinity : 0));
  const pending = new Set(txs.map((t) => t.i));
  const busy = new Array(k).fill(false), running = [], segs = [];
  let t = 0, wasted = 0, guard = 0, left = n;
  while (left > 0 && guard++ < 200000) {
    for (let c = 0; c < k; c++) {
      if (busy[c]) continue;
      let pick = -1;
      for (const i of pending) if (readyAt[i] <= t && (pick < 0 || i < pick)) pick = i;
      if (pick < 0) break;
      pending.delete(pick); busy[c] = true;
      running.push({ core: c, tx: pick, start: t, end: t + txs[pick].cost });
    }
    let next = Infinity, nextReady = Infinity;
    for (const r of running) next = Math.min(next, r.end);
    for (const i of pending) if (readyAt[i] > t) nextReady = Math.min(nextReady, readyAt[i]);
    if (next === Infinity && nextReady === Infinity) break; // nothing can happen (should not occur)
    if (nextReady < next && busy.some((b) => !b)) { t = nextReady; continue; }
    t = next;
    const done = running.filter((r) => r.end === t).sort((a, b) => a.tx - b.tx);
    for (const r of done) {
      running.splice(running.indexOf(r), 1); busy[r.core] = false;
      const p = txs[r.tx].prev;
      if (mode === "optimistic" && p >= 0 && !(final[p] !== null && final[p] <= r.start)) {
        segs.push({ ...r, wasted: true }); wasted++; pending.add(r.tx); // read stale state: re-run later
        if (final[p] !== null) readyAt[r.tx] = t;
        else { readyAt[r.tx] = Infinity; if (!waiting.has(p)) waiting.set(p, []); waiting.get(p).push(r.tx); }
        continue;
      }
      segs.push({ ...r, wasted: false }); final[r.tx] = t; left--;
      for (const j of (mode === "declared" ? succ.get(r.tx) : waiting.get(r.tx)) || []) readyAt[j] = t;
    }
  }
  return { makespan: Math.max(0, ...final.filter((x) => x !== null)), segs, wasted };
}

function gantt(sim, k, tmax, title, sub) {
  const W = 640, L = 64, R = 14, lh = Math.max(8, Math.min(18, Math.floor(170 / k))), H = 26 + k * lh + 20;
  const X = (x) => L + (x / tmax) * (W - L - R);
  let g = `<text x="4" y="14" class="fx-t-b">${title}</text><text x="${W - R}" y="14" text-anchor="end" class="fx-t-sm">${sub}</text>`;
  for (let c = 0; c < k; c++) g += `<text x="${L - 6}" y="${26 + c * lh + lh - 2}" text-anchor="end" class="fx-t-sm">${lh >= 11 || c % 2 === 0 ? "#" + (c + 1) : ""}</text>`;
  for (const s of sim.segs) {
    const cls = s.wasted ? "fx-box2 fx-dash" : s.tx >= 0 && s.hot ? "fx-bad" : "fx-hl";
    g += `<rect x="${X(s.start).toFixed(1)}" y="${26 + s.core * lh + 1}" width="${Math.max(1, X(s.end) - X(s.start) - 1).toFixed(1)}" height="${lh - 2}" rx="2" class="${cls}"/>`;
  }
  g += `<line x1="${L}" y1="${26 + k * lh + 2}" x2="${W - R}" y2="${26 + k * lh + 2}" class="fx-axis"/>`;
  const step = tmax > 60 ? 20 : tmax > 30 ? 10 : 5;
  for (let x = 0; x <= tmax + 1e-9; x += step) g += `<text x="${X(x).toFixed(1)}" y="${26 + k * lh + 16}" text-anchor="middle" class="fx-t-sm">${x}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let seed = 7, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("并行执行模拟器：同一个区块，三种调度", "Parallel execution simulator: one block, three schedulers")}</div>
    <div class="demo-grid">
      ${slider("l1d-n", T("区块里的交易数", "Transactions in the block"), 16, 160, 8, 64)}
      ${slider("l1d-k", T("CPU 核数 k", "CPU cores k"), 1, 16, 1, 8)}
      ${slider("l1d-h", T("写同一个池子的交易占比", "Share of transactions writing the one pool"), 0, 0.6, 0.01, 0.15)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn on l1d-new">${T("换一个随机区块", "New random block")}</button></div>
    <div class="l1d-stats"></div>
    <div class="l1d-math"></div>
    <div class="chart l1d-g1"></div>
    <div class="chart l1d-g2"></div>
    <div class="l1d-chart"></div>
    <p class="demo-meta">${T("模拟，无网络。每笔交易耗时 1–3 个单位；红色 = 写 HBR/USDC 池子，蓝色 = 互不相干，灰色虚线 = 乐观执行里白跑的一次。曲线图上的两个圆点是这个区块的实测加速（蓝 = 声明式，紫 = 乐观）。", "Simulated, no network. Each transaction takes 1–3 time units; red = writes the HBR/USDC pool, blue = independent, dashed gray = a speculative run that was thrown away. The two dots on the curve chart are this block's measured speedups (blue = declared, violet = optimistic).")}</p>
    <p class="demo-tip">${T("试试：核数固定为 8，把池子占比从 0 拖到 0.3。占比超过约 1/k 之后，再加核也没用——池子那条红色长链决定了区块多久跑完。", "Try it: keep 8 cores and drag the pool share from 0 to 0.3. Once the share passes about 1/k, adding cores stops helping — the red chain of pool trades decides how long the block takes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const n = vals["l1d-n"], k = vals["l1d-k"], h = vals["l1d-h"];
    const txs = makeBlock(n, h, seed);
    const seqT = txs.reduce((a, t) => a + t.cost, 0);
    const hotW = txs.filter((t) => t.hot).reduce((a, t) => a + t.cost, 0);
    const c = seqT ? hotW / seqT : 0;
    const dec = simulate(txs, k, "declared"), opt = simulate(txs, k, "optimistic");
    for (const s of [...dec.segs, ...opt.segs]) s.hot = txs[s.tx].hot;
    const sD = seqT / dec.makespan, sO = seqT / opt.makespan;
    const bound = Math.min(k, c > 0 ? 1 / c : Infinity);
    $(".l1d-stats").innerHTML = stats([
      [T("顺序执行耗时", "Sequential time"), `${seqT}`],
      [T(`声明式并行 · ${dec.makespan} 个单位`, `Declared access · ${dec.makespan} units`), `${sD.toFixed(2)}×`, "acc"],
      [T(`乐观并行 · ${opt.makespan} 个单位`, `Optimistic · ${opt.makespan} units`), `${sO.toFixed(2)}×`, "acc"],
      [T("白跑次数", "Thrown-away runs"), `${opt.wasted}`, opt.wasted ? "neg" : ""],
      [T("池子占的工作量 c", "Pool share of work c"), `${(c * 100).toFixed(1)}%`],
    ]);
    const cTxt = c > 0 ? `\\tfrac{1}{${c.toFixed(3)}}` : "\\infty";
    $(".l1d-math").innerHTML = mathLine(String.raw`S \le \min\!\Big(k,\ \frac{1}{c}\Big) = \min\!\big(${k},\ ${cTxt}\big) = ${bound.toFixed(2)}`)
      + mathLine(String.raw`\text{${T("本区块模拟（声明式）：", "this block, simulated (declared): ")}}\ S = \tfrac{${seqT}}{${dec.makespan}} = ${sD.toFixed(2)}`);
    const tmax = Math.max(dec.makespan, opt.makespan, 1);
    $(".l1d-g1").innerHTML = gantt(dec, k, tmax, T("声明式并行（按账户加锁）", "Declared access (lock per account)"), `${dec.makespan} ${T("个单位", "units")}`);
    $(".l1d-g2").innerHTML = gantt(opt, k, tmax, T("乐观并行（先跑后验，冲突重跑）", "Optimistic (run, validate, re-run conflicts)"), `${opt.makespan} ${T("个单位", "units")}`);
    $(".l1d-chart").innerHTML = lineChart({
      series: [
        { f: (x) => Math.min(k, x > 0 ? 1 / x : k), cls: 0, label: T("声明式上限 min(k, 1/c)", "declared bound min(k, 1/c)") },
        { f: (x) => Math.min(k / (1 + x), x > 0 ? 1 / x : k), cls: 1, dashed: true, label: T("乐观估计 min(k/(1+c), 1/c)", "optimistic estimate min(k/(1+c), 1/c)") },
      ],
      xmin: 0, xmax: 0.6, ymin: 0, ymax: Math.max(k * 1.1, 1.5),
      points: [{ x: c, y: sD, cls: 0 }, { x: c, y: sO, cls: 1 }],
      xlabel: T("池子占的工作量 c", "pool share of the work c"), ylabel: T("加速倍数", "speedup"),
      xfmt: (v) => Math.round(v * 100) + "%", yfmt: (v) => fmt(v, 2) + "×",
      H: 240,
    });
  };
  bindSliders(root, { "l1d-n": (v) => String(v), "l1d-k": (v) => String(v), "l1d-h": (v) => Math.round(v * 100) + "%" }, (v) => { vals = v; draw(); });
  $(".l1d-new").addEventListener("click", () => { seed = (seed * 48271 + 11) % 2147483647; draw(); });
}
