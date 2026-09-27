// tx-lifecycle-journey — Sam's 25 USDC payment, step by step, on two paths: Ethereum L1 (public mempool → builder →
// relay → proposer → attestations → finality) and Base L2 (sequencer → Flashblock → L2 block → blob batch on L1).
// The two signed transactions and their hashes are real (Sam's teaching key); the network is simulated.
import * as E from "./_eth.js";
import { seqDiagram, stepper, bindStepper, seg, onSeg, jsonView, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam"), remi = E.cast("remi");
  const data = E.encodeCall("transfer(address,uint256)", [remi.address, 25000000n]);
  const l2 = E.signTx({ type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 60000, to: E.USDC.base, value: 0n, data }, sam.key);
  const l1 = E.signTx({ type: 2, chainId: 1, nonce: 0, maxPriorityFeePerGas: 35000000n, maxFeePerGas: 163000000n, gasLimit: 60000, to: E.USDC.ethereum, value: 0n, data }, sam.key);
  let path = "l2", go = null;

  const P = {
    l1: {
      actors: [
        { id: "w", label: T("萨姆的钱包", "Sam's wallet"), cls: "hl" }, { id: "n", label: T("RPC 节点", "RPC node") },
        { id: "b", label: T("构建者", "Builder"), cls: "box2" }, { id: "r", label: T("中继", "Relay"), cls: "box2" },
        { id: "v", label: T("验证者们", "Validators"), cls: "blue" }, { id: "p", label: T("提议者", "Proposer"), cls: "ok" },
      ],
      steps: [
        { m: { from: "w", to: "w", label: T("签名", "sign"), self: true, cls: "hl" }, t: "0 s", zh: "钱包估算费用（基础费约 0.064 gwei、小费 0.035 gwei，maxFee 取 2 × 基础费 + 小费 = 0.163 gwei），用萨姆的私钥签名。交易哈希此刻就已确定。", en: "The wallet estimates fees (base fee ≈ 0.064 gwei, tip 0.035 gwei, maxFee = 2 × base fee + tip = 0.163 gwei) and signs with Sam's key. The transaction hash is fixed right now." },
        { m: { from: "w", to: "n", label: "eth_sendRawTransaction" }, t: "≈ 0.1 s", zh: "原始字节发给一个 RPC 节点。节点检查签名、链 ID、nonce、余额和 maxFee ≥ 基础费，然后放进自己的内存池。", en: "The raw bytes go to an RPC node. It checks signature, chain id, nonce, balance and maxFee ≥ base fee, then adds the tx to its mempool." },
        { m: { from: "n", to: "b", label: T("内存池 P2P 广播", "mempool gossip (p2p)"), dashed: true }, t: "≈ 1 s", zh: "节点把交易广播给对等节点，几秒内传遍公开内存池。构建者、搜索者（也包括马洛里这样的人）都能看到它。", en: "The node gossips the tx to its peers; within seconds it is all over the public mempool. Builders and searchers — Mallory included — can all see it." },
        { m: { from: "b", to: "r", label: T("整块 + 出价", "full block + bid") }, t: "≤ 12 s", zh: "构建者把它和几百笔别的交易、搜索者的交易包排成一个区块，把区块和出价交给中继。", en: "Builders pack it with hundreds of other txs and searchers' bundles and hand the block plus a bid to relays." },
        { m: { from: "r", to: "p", label: T("区块头 + 出价", "header + bid") }, t: "≤ 12 s", zh: "中继只给提议者看区块头和出价（内容保密，防止被偷）。提议者选最高出价，签署这个“盲”区块头。", en: "The relay shows the proposer only the header and the bid (contents hidden so they can't be stolen). The proposer signs the highest-bidding blind header." },
        { m: { from: "r", to: "v", label: T("公布完整区块", "publish full block"), cls: "ok" }, t: T("第 N 个插槽", "slot N"), zh: "中继拿到签名后公布完整区块。萨姆的交易上链了：有了区块号、收据（状态 1 = 成功）和一条 Transfer 日志。", en: "With the signature in hand, the relay publishes the full block. Sam's tx is on chain: it has a block number, a receipt (status 1 = success) and a Transfer log." },
        { m: { from: "v", to: "v", label: T("已证成", "justified"), self: true, cls: "blue" }, t: "≈ 6.4 min", zh: "验证者委员会对区块投票；一个纪元（32 个插槽）的检查点得到 2/3 质押投票就被“证成”。", en: "Validator committees attest; a checkpoint with 2/3 of stake behind it becomes justified." },
        { m: { from: "v", to: "v", label: T("已最终确定", "finalized"), self: true, cls: "ok" }, t: "≈ 12.8 min", zh: "再过一个纪元，检查点被最终确定：要推翻它，至少 1/3 的质押会被罚没。对雷米来说，这时这 25 USDC 才算真正到账。", en: "One epoch later the checkpoint is finalized: reverting it would burn at least 1/3 of all stake. For Remi, this is when the 25 USDC is truly settled." },
      ],
      tx: l1,
    },
    l2: {
      actors: [
        { id: "w", label: T("萨姆的钱包", "Sam's wallet"), cls: "hl" }, { id: "n", label: T("Base RPC", "Base RPC") },
        { id: "s", label: T("排序器", "Sequencer"), cls: "box2" }, { id: "l", label: T("以太坊 L1", "Ethereum L1"), cls: "btc" },
        { id: "shop", label: T("雷米的商店", "Remi's shop"), cls: "ok" },
      ],
      steps: [
        { m: { from: "w", to: "w", label: T("签名（链 ID 8453）", "sign (chain id 8453)"), self: true, cls: "hl" }, t: "0 s", zh: "同一笔付款，签给 Base：链 ID 8453，Base 上的 USDC 合约，maxFee 0.012 gwei。", en: "The same payment, signed for Base: chain id 8453, Base's USDC contract, maxFee 0.012 gwei." },
        { m: { from: "w", to: "n", label: "eth_sendRawTransaction" }, t: "≈ 0.1 s", zh: "发给 Base 的 RPC。和 L1 一样的检查，但交易不会在公开的点对点内存池里传播。", en: "Sent to a Base RPC. Same checks as on L1, but the tx is not gossiped through a public peer-to-peer mempool." },
        { m: { from: "n", to: "s", label: T("转交排序器", "forward to sequencer") }, t: "≈ 0.1 s", zh: "Base 只有一个排序器（由 Coinbase 运营），由它决定顺序。", en: "Base has a single sequencer (run by Coinbase); it alone decides the order." },
        { m: { from: "s", to: "w", label: T("Flashblock 预确认", "Flashblock preconfirmation"), cls: "ok" }, t: "≈ 0.2 s", zh: "每 200 毫秒一个 Flashblock：排序器承诺“你的交易在这里”。这是排序器的承诺，不是 L1 的保证。", en: "Every 200 ms a Flashblock: the sequencer promises “your tx is here”. A sequencer promise, not an L1 guarantee." },
        { m: { from: "s", to: "s", label: T("L2 区块（每 2 秒）", "L2 block (every 2 s)"), self: true }, t: "≈ 2 s", zh: "进入一个 L2 区块，有了收据和日志，钱包显示“成功”。", en: "Included in an L2 block with a receipt and logs; the wallet shows “success”." },
        { m: { from: "s", to: "shop", label: T("Transfer 日志", "Transfer log"), cls: "ok" }, t: "≈ 2 s", zh: "雷米的后端在收据里读到 USDC 的 Transfer 日志（萨姆 → 雷米，25,000,000 个最小单位），给萨姆开通抢先体验。", en: "Remi's back end reads USDC's Transfer log in the receipt (Sam → Remi, 25,000,000 base units) and activates Sam's early-access pass." },
        { m: { from: "s", to: "l", label: T("批次写进 blob", "batch in a blob"), cls: "btc" }, t: T("约一两个 L1 区块内", "within an L1 block or two"), zh: "排序器把一批 L2 交易压缩后，作为 blob 写进 L1 交易。从这一刻起，任何人都能从 L1 数据重建 Base 的状态。", en: "The sequencer compresses a batch of L2 txs and posts it to L1 as a blob. From now on anyone can rebuild Base's state from L1 data." },
        { m: { from: "l", to: "l", label: T("L1 最终确定", "L1 finality"), self: true, cls: "ok" }, t: "≈ 13 min", zh: "包含这个批次的 L1 区块被最终确定。此时萨姆这笔交易的顺序和内容也就被 L1 锁定了。", en: "The L1 block carrying the batch is finalized. The order and content of Sam's tx are now locked in by L1." },
      ],
      tx: l2,
    },
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆的 25 USDC：从签名到最终确定的两条路", "Sam's 25 USDC: two paths from signature to finality")}</div>
    <div class="demo-row">${seg("tj-path", [["l2", T("Base（L2）", "Base (L2)")], ["l1", T("以太坊 L1", "Ethereum L1")]], path)}</div>
    <div class="tj-body"></div>
    <p class="demo-meta">${T("两笔交易都用萨姆的教学密钥真实签名（链 ID 不同，所以哈希不同）；网络过程是模拟的，时间为典型值。教学密钥，公开可见，切勿存入资金。", "Both transactions are really signed with Sam's teaching key (different chain ids, so different hashes); the network part is simulated and the times are typical values. Teaching key — public, never fund it.")}</p>
    <p class="demo-tip">${T("对比两条路：L1 上交易进入人人可见的内存池，由构建者和提议者竞价出块，约 12.8 分钟后最终确定；Base 上 0.2 秒就有排序器的承诺，但最终的保证仍要等批次在 L1 上被最终确定。", "Compare the paths: on L1 the tx enters a mempool everyone can read, builders and proposers auction the block, and finality comes after about 12.8 minutes; on Base the sequencer promises inclusion in 0.2 s, but the final guarantee still waits for the batch to be finalized on L1.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const render = () => {
    const p = P[path], n = p.steps.length;
    $(".tj-body").innerHTML = `<div class="kv"><span class="k">${T("交易哈希", "tx hash")}</span><span class="v hl"><code>${E.short(p.tx.hash, 10)}</code></span>
      <span class="k">chainId</span><span class="v">${path === "l2" ? "8453 (Base)" : "1 (Ethereum)"}</span></div>
      <div class="tj-seq"></div>${stepper("tj-st-" + path, n, lang)}<div class="demo-block tj-panel"></div>`;
    go = bindStepper(root, "tj-st-" + path, n, (i) => {
      $(".tj-seq").innerHTML = seqDiagram({ actors: p.actors, msgs: p.steps.map((s) => s.m), active: i, gap: 36, W: 640 });
      const s = p.steps[i];
      $(".tj-panel").innerHTML = `<p><span class="tag hl">${esc(s.t)}</span> ${esc(T(s.zh, s.en))}</p>${i === 0 ? jsonView({ from: sam.address, to: path === "l2" ? E.USDC.base : E.USDC.ethereum, data: E.short(data, 12), chainId: path === "l2" ? 8453 : 1 }, { highlight: ["chainId"] }) : ""}`;
    });
  };
  onSeg(root, "tj-path", (v) => { path = v; render(); });
  render();
}
