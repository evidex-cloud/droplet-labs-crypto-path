// rollups — a toy rollup (simulated, no network): Harbor players send L2 transfers, a sequencer makes 2-second L2 blocks,
// a batcher posts the data to L1 (as blobs, or as calldata the pre-2024 way) and a proposer posts a state root per batch.
// Real parts: Remi's transaction is signed for real (hash 0x9116…e632), and every state root is a real keccak-256 Merkle
// root over the account balances. "Verify from L1 data" replays the posted data and recomputes each root, so a dishonest
// proposer is caught. Fees are not deducted from the simulated balances (simplified).
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt, texNum, esc } from "./_viz.js";

const ETH_USD = 2700; // illustrative
const TX_BYTES = 116; // Remi's signed type-2 transfer, uncompressed
const BLOB = 131072;
// "$0.001"-style axis labels for tiny dollar amounts (instead of "$1e-3")
const usdTick = (v) => (v >= 0.01 ? "$" + fmt(v, 2) : v >= 1e-6 ? "$" + String(+v.toPrecision(2)) : "$" + v.toExponential(0));
const SIM_SECONDS = 180;
const NAMES = ["remi", "sam", "mallory", "player-1", "player-2", "player-3", "player-4", "player-5", "player-6", "player-7"];

let CAST = null;
function castAll() {
  if (CAST) return CAST;
  const people = NAMES.map((n) => E.cast(n));
  const remi = people[0], sam = people[1];
  const signed = E.signTx({ type: 2, chainId: 8453n, nonce: 0n, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000n, to: sam.address, value: 5000000000000000n, data: "0x", accessList: [] }, remi.key);
  CAST = { people, signed };
  return CAST;
}
const WEI = 10n ** 18n;
function stateRoot(people, bal) {
  const leaves = people.map((p, i) => E.keccak256(E.abiEncode(["address", "uint256"], [p.address, bal[i]])));
  return E.hex0x(E.merkleBuild(leaves).root);
}
// L1 cost of posting one batch of n transactions (wei, as Number): a 21,000-gas carrier tx plus blobs or calldata
function batchCost(n, mode, p1gwei, blobWei) {
  const bytes = n * TX_BYTES;
  if (mode === "blob") { const blobs = Math.ceil(bytes / BLOB); return { bytes, blobs, wei: 21000 * p1gwei * 1e9 + blobs * BLOB * blobWei }; }
  return { bytes, blobs: 0, wei: (21000 + 16 * bytes) * p1gwei * 1e9 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const { people, signed } = castAll();
  let mode = "blob", vals = {}, sim = null;
  const label = (i) => (i === 0 ? T("雷米", "Remi") : i === 1 ? T("萨姆", "Sam") : i === 2 ? T("马洛里", "Mallory") : T(`玩家 ${i - 2}`, `player ${i - 2}`));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一条玩具 Rollup：排序、打包、上链、核对（模拟，不联网）", "A toy rollup: order, batch, post, verify (simulated, no network)")}</div>
    <div class="demo-grid">
      ${slider("rl-rate", T("L2 交易速率（笔/秒）", "L2 transactions per second"), 1, 200, 1, 20)}
      ${slider("rl-int", T("每隔多少秒上链一个批次", "Post a batch every … seconds"), 10, 600, 10, 60)}
      ${slider("rl-l2", T("L2 Gas 价格（gwei）", "L2 gas price (gwei)"), 0.001, 0.05, 0.001, 0.006)}
      ${slider("rl-l1", T("L1 Gas 价格（gwei，对数）", "L1 gas price (gwei, log)"), -2, 2, 0.01, -1.13)}
      ${slider("rl-bf", T("Blob 基础费（wei/blob Gas，对数）", "Blob base fee (wei per blob gas, log)"), 0, 10, 0.01, 6.59)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("数据放在哪里", "Where the data goes")}</span>
      ${seg("rl-mode", [["blob", T("blob（2024 年 3 月起）", "blobs (since March 2024)")], ["calldata", T("calldata（此前：每字节 16 Gas）", "calldata (before: 16 gas per byte)")]], mode)}</div>
    <label class="demo-check"><input type="checkbox" class="rl-liar"> ${T("不诚实的提议者：第 2 个批次的状态根偷偷给马洛里加 10 ETH（数据里并没有这笔交易）", "Dishonest proposer: batch 2's state root quietly credits Mallory +10 ETH (no such transaction in the data)")}</label>
    <div class="demo-btns">
      <button type="button" class="demo-btn on rl-run">${T("运行 3 分钟（模拟）", "Run 3 minutes (simulated)")}</button>
      <button type="button" class="demo-btn rl-verify">${T("只用 L1 上的数据重建并核对", "Verify from L1 data only")}</button>
    </div>
    <div class="rl-stats"></div>
    <div class="rl-remi"></div>
    <div class="rl-table"></div>
    <div class="demo-log rl-log"></div>
    <div class="rl-math"></div>
    <div class="rl-chart"></div>
    <p class="demo-meta">${T("真实部分：雷米的交易用教学密钥真实签名（教学密钥，公开可见，切勿存入资金）；每个状态根都是对账户余额真实计算的 keccak-256 默克尔根。模拟部分：交易流、区块、上链和费用（ETH 按示意价 2,700 美元换算；每笔按 116 字节未压缩计；余额里未扣手续费）。", "Real: Remi's transaction is signed with the teaching key (teaching key — public, never fund it), and every state root is a real keccak-256 Merkle root over the balances. Simulated: the transaction stream, blocks, posting and fees (ETH at an illustrative $2,700; 116 uncompressed bytes per transaction; fees are not deducted from balances).")}</p>
    <p class="demo-tip">${T("试试：先运行一次，看每笔交易分摊的 L1 成本；把批次间隔从 60 秒拖到 10 秒，批次变小，分摊变贵；切到 calldata，成本跳升几个数量级。最后勾选“不诚实的提议者”，再运行并点“核对”：只凭 L1 上的数据，任何人都能发现第 2 个状态根是假的。", "Try it: run once and read the L1 cost per transaction; drag the batch interval from 60 s to 10 s and watch smaller batches cost more each; switch to calldata and costs jump by orders of magnitude. Finally tick “dishonest proposer”, run, and press “Verify”: using only data on L1, anyone can see that state root 2 is false.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".rl-log");
  const p1 = () => 10 ** vals["rl-l1"], bf = () => 10 ** vals["rl-bf"];

  const run = () => {
    log.innerHTML = "";
    const liar = $(".rl-liar").checked;
    const r = E.rng(8453);
    const bal = people.map((_, i) => (i === 2 ? 0n : 1n * WEI));
    const genesis = stateRoot(people, bal);
    const rate = vals["rl-rate"], interval = vals["rl-int"];
    const batches = [];
    let cur = { txs: [], blocks: new Set() }, nTx = 0, rejected = 0, remiBlock = null;
    const total = rate * SIM_SECONDS;
    for (let k = 0; k < total; k++) {
      const time = k / rate;
      let from, to, amt;
      if (k === 0) { from = 0; to = 1; amt = 5000000000000000n; } // Remi → Sam 0.005 ETH, the real signed transaction
      else { from = Math.floor(r() * people.length); to = (from + 1 + Math.floor(r() * (people.length - 1))) % people.length; amt = BigInt(1 + Math.floor(r() * 10)) * 1000000000000000n; }
      if (bal[from] < amt) rejected++;
      else {
        bal[from] -= amt; bal[to] += amt; nTx++;
        const block = Math.floor(time / 2) + 1;
        if (k === 0) remiBlock = block;
        cur.txs.push([from, to, amt]); cur.blocks.add(block);
      }
      const nextCut = (batches.length + 1) * interval;
      if (cur.txs.length && (time + 1 / rate >= nextCut || k === total - 1)) {
        const honest = stateRoot(people, bal);
        let posted = honest;
        if (liar && batches.length === 1) { const fake = bal.slice(); fake[2] += 10n * WEI; posted = stateRoot(people, fake); }
        const c = batchCost(cur.txs.length, mode, p1(), bf());
        batches.push({ ...c, n: cur.txs.length, txs: cur.txs, blocks: cur.blocks.size, posted, verified: null });
        cur = { txs: [], blocks: new Set() };
      }
    }
    sim = { batches, genesis, nTx, rejected, remiBlock, liar };
    render();
    logLine(T(`${nTx.toLocaleString("en-US")} 笔交易被排进 ${Math.ceil(SIM_SECONDS / 2)} 个 L2 区块（每 2 秒一个），打包成 ${batches.length} 个批次上链。${rejected ? `排序器拒绝了 ${rejected} 笔余额不足的交易。` : ""}`, `${nTx.toLocaleString("en-US")} transactions ordered into ${Math.ceil(SIM_SECONDS / 2)} L2 blocks (one every 2 s), posted to L1 as ${batches.length} batches.${rejected ? ` The sequencer rejected ${rejected} transactions with too little balance.` : ""}`), "ok");
    if (liar) logLine(T("提议者为第 2 个批次发布了一个状态根。它看起来和别的根一模一样——只是一个 32 字节的哈希。", "The proposer posted a state root for batch 2. It looks like any other root — just 32 bytes."), "warn");
  };
  const logLine = (html, cls) => { const d = root.ownerDocument.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; log.appendChild(d); };

  const verify = () => {
    if (!sim) run();
    const bal = people.map((_, i) => (i === 2 ? 0n : 1n * WEI));
    let firstBad = -1;
    sim.batches.forEach((b, i) => {
      for (const [f, t, a] of b.txs) { bal[f] -= a; bal[t] += a; }
      const recomputed = stateRoot(people, bal);
      b.verified = recomputed === b.posted;
      b.recomputed = recomputed;
      if (!b.verified && firstBad < 0) firstBad = i;
    });
    render();
    if (firstBad < 0) logLine(T(`重放了 L1 上全部 ${sim.batches.length} 个批次的数据，每个状态根都对得上 ✓`, `Replayed the data of all ${sim.batches.length} batches from L1: every state root matches ✓`), "ok");
    else {
      const b = sim.batches[firstBad];
      logLine(T(`批次 ${firstBad + 1}：发布的根 ${E.short(b.posted, 6)} ≠ 按 L1 数据重算的根 ${E.short(b.recomputed, 6)} ✗ 数据里没有任何交易给马洛里 10 ETH。乐观 Rollup 里，任何人都可以在挑战期内用欺诈证明推翻它；ZK Rollup 里，这个根根本造不出有效性证明。`, `Batch ${firstBad + 1}: posted root ${E.short(b.posted, 6)} ≠ root rebuilt from L1 data ${E.short(b.recomputed, 6)} ✗ No transaction in the data pays Mallory 10 ETH. In an optimistic rollup anyone can overturn it with a fraud proof during the challenge window; in a ZK rollup no validity proof for this root could ever be produced.`), "bad");
    }
  };

  const render = () => {
    const B = sim.batches, l2p = vals["rl-l2"];
    const l1wei = B.reduce((a, b) => a + b.wei, 0), blobs = B.reduce((a, b) => a + b.blobs, 0);
    const perTxL1 = l1wei / sim.nTx, perTxL2 = 21000 * l2p * 1e9;
    const usd = (wei) => E.fmtUsd((wei / 1e18) * ETH_USD, wei / 1e18 * ETH_USD < 0.01 ? 6 : 4);
    $(".rl-stats").innerHTML = stats([
      [T("L2 交易", "L2 transactions"), sim.nTx.toLocaleString("en-US"), "acc"],
      [T("批次 / blob", "Batches / blobs"), `${B.length} / ${mode === "blob" ? blobs : "—"}`],
      [T("L1 总成本", "Total L1 cost"), usd(l1wei)],
      [T("每笔分摊的 L1 成本", "L1 cost per transaction"), usd(perTxL1), ""],
      [T("每笔 L2 执行费", "L2 execution per transaction"), usd(perTxL2)],
      [T("L1 占总费用", "L1 share of the fee"), E.fmtPct(perTxL1 / (perTxL1 + perTxL2), 1), perTxL1 > perTxL2 ? "neg" : "pos"],
    ]);
    const b1 = B[0];
    $(".rl-remi").innerHTML = `<div class="kv">
      <span class="k">${T("雷米的交易（真实签名）", "Remi's transaction (really signed)")}</span><span class="v hl"><code>${E.short(signed.hash, 8)}</code></span>
      <span class="k">${T("软确认", "Soft confirmation")}</span><span class="v">${T(`L2 区块 #${sim.remiBlock}，约 2 秒（Base 的 Flashblocks 预确认约 200 毫秒）`, `L2 block #${sim.remiBlock}, ~2 s (Base's Flashblocks preconfirm in ~200 ms)`)}</span>
      <span class="k">${T("数据上 L1", "Data on L1")}</span><span class="v">${T(`批次 1：${b1.n.toLocaleString("en-US")} 笔，${b1.bytes.toLocaleString("en-US")} 字节${mode === "blob" ? `，${b1.blobs} 个 blob` : "，calldata"}`, `batch 1: ${b1.n.toLocaleString("en-US")} txs, ${b1.bytes.toLocaleString("en-US")} bytes${mode === "blob" ? `, ${b1.blobs} blob(s)` : ", calldata"}`)}</span>
      <span class="k">${T("状态根 r₁", "State root r₁")}</span><span class="v"><code>${E.short(b1.posted, 8)}</code></span>
    </div>`;
    const rows = B.slice(0, 8).map((b, i) => `<tr${b.verified === false ? ' class="hl"' : ""}><td>${i + 1}</td><td>${b.n.toLocaleString("en-US")}</td><td>${b.bytes.toLocaleString("en-US")}</td><td>${mode === "blob" ? b.blobs : "—"}</td><td>${usd(b.wei)}</td><td><code>${E.short(b.posted, 4)}</code></td><td>${b.verified == null ? "·" : b.verified ? "✓" : "✗"}</td></tr>`).join("");
    $(".rl-table").innerHTML = `<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>${T("交易", "txs")}</th><th>${T("字节", "bytes")}</th><th>blob</th><th>${T("L1 成本", "L1 cost")}</th><th>${T("状态根", "state root")}</th><th>${T("核对", "check")}</th></tr></thead><tbody>${rows}</tbody></table></div>${B.length > 8 ? `<p class="demo-meta">${T(`（只显示前 8 个批次，共 ${B.length} 个）`, `(first 8 of ${B.length} batches shown)`)}</p>` : ""}`;
    const nAvg = sim.nTx / B.length;
    $(".rl-math").innerHTML = mathLine(String.raw`\text{${T("每笔分摊", "L1 share")}} = \frac{21{,}000 \times ${fmt(p1(), 3)}\ \text{gwei} + ${mode === "blob" ? String.raw`n_{\text{blob}} \times 131{,}072 \times ${texNum(bf(), 3)}\ \text{wei}` : String.raw`16 \times ${Math.round(nAvg * TX_BYTES).toLocaleString("en-US").replace(/,/g, "{,}")} \times ${fmt(p1(), 3)}\ \text{gwei}`}}{N \approx ${Math.round(nAvg).toLocaleString("en-US").replace(/,/g, "{,}")}}`);
    const curve = (m) => { const pts = []; for (let x = 0; x <= 4.3; x += 0.05) { const n = Math.round(10 ** x); const c = batchCost(n, m, p1(), bf()); pts.push([x, (c.wei / n / 1e18) * ETH_USD]); } return pts; };
    $(".rl-chart").innerHTML = lineChart({
      series: [
        { points: curve("blob"), cls: 0, label: T("blob", "blobs") },
        { points: curve("calldata"), cls: 2, dashed: true, label: "calldata" },
      ],
      logY: true, xmin: 0, xmax: 4.3,
      xfmt: (x) => fmt(10 ** x, 2), yfmt: usdTick,
      markers: [{ x: Math.log10(Math.max(1, nAvg)), label: T("本次批次", "this run") }],
      xlabel: T("每批交易数 N（对数）", "transactions per batch N (log)"), ylabel: T("每笔 L1 成本（美元）", "L1 cost per tx (USD)"),
    });
  };

  bindSliders(root, {
    "rl-rate": (v) => `${v}`, "rl-int": (v) => `${v} s`, "rl-l2": (v) => `${(+v).toFixed(3)}`,
    "rl-l1": (v) => `${fmt(10 ** v, 3)}`, "rl-bf": (v) => `${fmt(10 ** v, 3)}`,
  }, (v) => { vals = v; if (sim) run(); });
  onSeg(root, "rl-mode", (v) => { mode = v; run(); });
  $(".rl-run").addEventListener("click", run);
  $(".rl-verify").addEventListener("click", verify);
  $(".rl-liar").addEventListener("change", () => run());
  run();
}
