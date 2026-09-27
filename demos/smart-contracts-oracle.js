// smart-contracts-oracle — why a contract cannot fetch data from the web: if every node asked a price API itself, each would
// get a slightly different answer and compute a different state. Posting the value on-chain first (an oracle update) makes
// every node read the same bytes. Prices and timings are SIMULATED (seeded, no network); the state fingerprints are real keccak256.
import * as E from "./_eth.js";
import { seg, onSeg, stats } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "web", round = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("合约为什么不能自己上网查价格", "Why a contract can't just look up a price online")}</div>
    <p class="demo-label">${T("设想：通行证定价 25 美元，合约想按“当前 ETH 价格”换算成 ETH 收款。", "Suppose the pass costs $25 and the contract wants to charge the equivalent in ETH at “the current ETH price”.")}</p>
    <div class="demo-row"><span class="demo-label">${T("价格从哪来", "Where the price comes from")}</span>
      ${seg("sco-mode", [["web", T("每个节点自己上网查（假设允许）", "each node calls a web API (pretend it's allowed)")], ["oracle", T("先由预言机写进链上交易", "posted on-chain first by an oracle")]], mode)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on sco-run">${T("在 6 个节点上执行", "Execute on 6 nodes")}</button></div>
    <div class="sco-out"></div>
    <div class="sco-stats"></div>
    <p class="demo-meta">${T("模拟：价格与网络延迟是按种子生成的假数据，没有联网；状态指纹是对结果做的真实 keccak256。价格仅作示意。", "Simulated: prices and network delays are seeded fake data, no network; the state fingerprints are real keccak256 of each result. Prices are illustrative.")}</p>
    <p class="demo-tip">${T("看什么：“自己上网查”时，6 个节点得到 6 个不同的指纹——没有哪一个能被多数确认，一年后重放区块的节点更是无从核对。换成预言机：价格先成为交易数据，所有节点读到同样的字节，指纹完全一致。", "What to notice: with “call a web API” the six nodes produce six different fingerprints — no majority can confirm any of them, and a node replaying the block a year later cannot check anything. Switch to the oracle: the price becomes transaction data first, every node reads the same bytes, and the fingerprints match.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const names = [T("节点 1", "node 1"), T("节点 2", "node 2"), T("节点 3", "node 3"), T("节点 4", "node 4"), T("节点 5", "node 5"), T("一年后同步的新节点", "new node, syncing a year later")];

  function run() {
    round++;
    const r = E.rng(1000 + round);
    const oracleCents = 270000; // $2,700.00 posted in the oracle transaction (illustrative)
    const rows = names.map((n, i) => {
      const delay = Math.round(40 + r() * 900);
      let cents = mode === "oracle" ? oracleCents : Math.round(270000 + E.normal(r) * 60);
      if (mode === "web" && i === 5) cents = Math.round(270000 * (0.7 + r() * 0.6)); // a year later the "current" price is anything
      const wei = (25n * 10n ** 18n * 100n) / BigInt(cents); // $25 in wei at that price
      const fp = E.keccakHex(E.utf8(`passPriceWei=${wei}`));
      return { n, delay, cents, wei, fp };
    });
    const distinct = new Set(rows.map((x) => x.fp)).size;
    $(".sco-out").innerHTML = `<table style="white-space:nowrap"><tr><th>${T("执行者", "Executor")}</th><th>${mode === "web" ? T("查询延迟", "API delay") : T("数据来源", "Source")}</th><th>${T("看到的 ETH 价格", "ETH price seen")}</th><th>${T("应收 ETH", "ETH owed")}</th><th>${T("状态指纹", "State fingerprint")}</th></tr>${rows.map((x) => `<tr><td>${x.n}</td><td>${mode === "web" ? x.delay + " ms" : T("区块里的交易数据", "tx data in the block")}</td><td>$${(x.cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td><td>${Number(E.formatEther(x.wei)).toFixed(8)}</td><td><code>${E.short(x.fp, 4)}</code></td></tr>`).join("")}</table>`;
    $(".sco-stats").innerHTML = stats([
      [T("不同结果的个数", "Distinct results"), String(distinct), distinct === 1 ? "pos" : "neg"],
      [T("节点能达成共识吗？", "Can the nodes agree?"), distinct === 1 ? T("能 ✓", "yes ✓") : T("不能 ✗", "no ✗"), distinct === 1 ? "pos" : "neg"],
    ]);
  }
  onSeg(root, "sco-mode", (v) => { mode = v; run(); });
  $(".sco-run").addEventListener("click", run);
  run();
}
