// what-is-blockchain — a mini chain of Harbor transactions with real Keccak-256 hash links h_i = H(h_{i-1} ‖ txs_i).
// Append blocks, edit an old one (as Mallory would), watch the parent link break, "repair" the copy and see that it
// still disagrees with every honest node. Hashes are real; the other nodes and the network are simulated (no network).
import * as E from "./_eth.js";
import { tex, esc } from "./_viz.js";

const ZERO = "0x" + "00".repeat(32);
const GENESIS = [
  "genesis: Sam 100 USDC + 0.01 ETH, Remi 0.02 ETH, Mallory 10 USDC",
  "Sam -> Remi 25 USDC",
  "Remi -> Sam 0.005 ETH",
  "Sam -> Remi 10 USDC",
];
const hashOf = (prev, txs) => E.keccakHex(E.concat(E.unhex(prev), E.utf8(txs)));
// build a consistent chain from a list of block texts
function build(texts) {
  const out = []; let prev = ZERO;
  for (const t of texts) { const b = { txs: t, prev }; out.push(b); prev = hashOf(b.prev, b.txs); }
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let chain = build(GENESIS);          // the copy you are editing
  let network = build(GENESIS);        // what the three honest nodes hold (simulated)
  let lastEdited = null;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一条迷你链：用哈希把历史钉牢", "A mini chain: pinning history down with hashes")}</div>
    <p class="demo-meta">${T("你正在看的是一份副本。每个区块的文本都可以改；哈希用 Keccak-256 实时计算。另外三个诚实节点是模拟的（无网络）。", "You are looking at one copy. Every block's text is editable; hashes are computed live with Keccak-256. The three other honest nodes are simulated (no network).")}</p>
    <div class="wb-chain"></div>
    <div class="demo-row">
      <input class="demo-inp mono wb-new" type="text" value="Sam -> Remi 5 USDC" aria-label="${T("新区块的交易", "Transaction for a new block")}" style="flex:1;min-width:200px">
      <button type="button" class="demo-btn on wb-add">${T("追加区块并广播", "Append block and broadcast")}</button>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn wb-tamper">${T("马洛里：把区块 1 改成付给自己", "Mallory: redirect block 1 to Mallory")}</button>
      <button type="button" class="demo-btn wb-repair">${T("马洛里：修补后面所有链接", "Mallory: repair every later link")}</button>
      <button type="button" class="demo-btn wb-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="wb-math"></div>
    <div class="demo-block"><div class="demo-label">${T("四份副本的最新区块哈希（模拟）", "Tip hash of four copies (simulated)")}</div><div class="wb-nodes"></div></div>
    <div class="demo-log wb-log"><div class="wb-ph" style="color:var(--muted)">${T("操作记录会显示在这里。", "Your actions are logged here.")}</div></div>
    <p class="demo-tip">${T("试试：先点“马洛里：把区块 1 改成付给自己”，看区块 2 的链接变红；再点“修补后面所有链接”，这份副本内部重新自洽，但它的最新哈希和另外三个节点都不一样，所以网络不会接受它。", "Try it: press “Mallory: redirect block 1”, and block 2's link turns red; then “repair every later link”. The copy becomes internally consistent again, but its tip hash differs from all three honest nodes, so the network won't accept it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = (html, cls = "") => { root.querySelector(".wb-ph")?.remove(); const d = root.ownerDocument.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; $(".wb-log").appendChild(d); while ($(".wb-log").children.length > 8) $(".wb-log").removeChild($(".wb-log").firstChild); };

  const hashes = (c) => c.map((b) => hashOf(b.prev, b.txs));
  const brokenAt = (c) => { const h = hashes(c); const bad = []; for (let i = 1; i < c.length; i++) if (c[i].prev !== h[i - 1]) bad.push(i); return bad; };

  const draw = () => {
    const h = hashes(chain), bad = new Set(brokenAt(chain)), nh = hashes(network);
    $(".wb-chain").innerHTML = `<div class="demo-grid">${chain.map((b, i) => {
      const linkOk = i === 0 || !bad.has(i);
      const differs = !network[i] || network[i].txs !== b.txs;
      return `<div class="cmp-cell${differs ? " cold" : ""}">
        <h5>${T("区块", "Block")} ${i}${i === 0 ? T(" · 创世", " · genesis") : ""} ${linkOk ? `<span class="tag ok">${T("链接 ✓", "link ✓")}</span>` : `<span class="tag bad">${T("链接 ✗", "link ✗")}</span>`}</h5>
        <input class="demo-inp mono wb-tx" data-i="${i}" type="text" value="${esc(b.txs)}" aria-label="${T("区块文本", "Block text")} ${i}" style="width:100%">
        <div class="kv" style="margin-top:6px"><span class="k">prev</span><span class="v"><code>${E.short(b.prev, 4)}</code>${linkOk ? "" : ` <small>≠ ${E.short(h[i - 1], 4)}</small>`}</span>
        <span class="k">hash</span><span class="v${differs ? "" : " hl"}"><code>${E.short(h[i], 4)}</code></span></div>
      </div>`;
    }).join("")}</div>`;
    root.querySelectorAll(".wb-tx").forEach((inp) => inp.addEventListener("change", () => {
      const i = +inp.dataset.i; chain[i] = { ...chain[i], txs: inp.value }; lastEdited = i;
      log(T(`你改了区块 ${i} 的文本 → 它的哈希变了。`, `You edited block ${i} → its hash changed.`), "warn"); draw();
    }));
    const tipMine = h[h.length - 1], tipNet = nh[nh.length - 1];
    const agree = tipMine === tipNet && chain.length === network.length;
    const nodes = [[T("你这份", "your copy"), tipMine, bad.size ? "bad" : agree ? "ok" : "bad"], [T("节点 A", "node A"), tipNet, "ok"], [T("节点 B", "node B"), tipNet, "ok"], [T("节点 C", "node C"), tipNet, "ok"]];
    $(".wb-nodes").innerHTML = `<div class="kv">${nodes.map(([n, t, c]) => `<span class="k">${n}</span><span class="v"><code>${E.short(t, 6)}</code> <span class="tag ${c}">${c === "ok" ? T("一致", "agrees") : T("不一致", "differs")}</span></span>`).join("")}</div>
      <p class="demo-out-sm">${bad.size ? T(`你这份副本内部就有断链（区块 ${[...bad].join("、")}），任何节点都会当场拒绝。`, `Your copy has broken links inside it (block ${[...bad].join(", ")}); any node rejects it on sight.`)
        : agree ? T("四份副本一致：这就是网络认可的历史。", "All four copies agree: this is the history the network accepts.")
        : T("你这份副本内部自洽，但与其他 3 个节点的最新哈希不同。网络跟随多数共识认可的那条链，你这份被忽略。（共识细节见阶段 3。）", "Your copy is internally consistent but its tip differs from the other 3 nodes. The network follows the chain its consensus agreed on, so your copy is ignored. (Consensus details: stage 3.)")}</p>`;
    const k = lastEdited != null && chain[lastEdited] ? lastEdited : chain.length - 1;
    const b = chain[k];
    // two rows so the formula fits a phone screen
    const pv = E.short(b.prev, 4).replace("…", "\\ldots "), hv = E.short(h[k], 4).replace("…", "\\ldots ");
    const tx = b.txs.replace(/[\\{}$&#^_%~]/g, "").slice(0, 22) + (b.txs.length > 22 ? "…" : "");
    $(".wb-math").innerHTML = `<div class="demo-math">${tex(String.raw`\begin{aligned} \text{txs}_{${k}} &= \text{“${tx}”} \\ h_{${k}} &= H\big(\texttt{${pv}} \mathbin{\|} \text{txs}_{${k}}\big) \\ &= \texttt{${hv}} \end{aligned}`, true)}</div>`;
  };

  $(".wb-add").addEventListener("click", () => {
    const txt = $(".wb-new").value.trim() || "Sam -> Remi 1 USDC";
    const h = hashes(chain), nh = hashes(network);
    if (brokenAt(chain).length || h[h.length - 1] !== nh[nh.length - 1]) { log(T("你这份副本和网络不一致，其他节点不会接受你在它后面追加的区块。先重置。", "Your copy disagrees with the network, so nobody will accept a block appended to it. Reset first."), "bad"); return; }
    const blk = { txs: txt, prev: h[h.length - 1] };
    chain = [...chain, blk]; network = [...network, { ...blk }]; lastEdited = chain.length - 1;
    log(T(`区块 ${chain.length - 1} 已追加：prev = 区块 ${chain.length - 2} 的哈希；四份副本都延长了。`, `Block ${chain.length - 1} appended: prev = hash of block ${chain.length - 2}; all four copies grew.`), "ok");
    draw();
  });
  $(".wb-tamper").addEventListener("click", () => {
    if (chain.length < 3) return;
    chain[1] = { ...chain[1], txs: "Sam -> Mallory 25 USDC" }; lastEdited = 1;
    log(T("马洛里把区块 1 改成“Sam -> Mallory 25 USDC”。区块 1 的哈希变了，区块 2 记着的 prev 已对不上。", "Mallory rewrote block 1 as “Sam -> Mallory 25 USDC”. Block 1's hash changed; block 2's stored prev no longer matches."), "bad");
    draw();
  });
  $(".wb-repair").addEventListener("click", () => {
    const fixed = [chain[0]];
    for (let i = 1; i < chain.length; i++) fixed.push({ ...chain[i], prev: hashOf(fixed[i - 1].prev, fixed[i - 1].txs) });
    const n = chain.filter((b, i) => i > 0 && b.prev !== fixed[i].prev).length;
    chain = fixed; lastEdited = chain.length - 1;
    log(n ? T(`马洛里重写了 ${n} 个区块的 prev 字段，副本内部重新自洽；但每改一个区块，它的哈希就变一次，最新哈希已和诚实节点不同。`, `Mallory rewrote the prev field of ${n} block(s). The copy is consistent again, but every rewritten block got a new hash, so the tip now differs from the honest nodes.`) : T("没有需要修补的链接。", "No links needed repair."), n ? "warn" : "");
    draw();
  });
  $(".wb-reset").addEventListener("click", () => { chain = build(GENESIS); network = build(GENESIS); lastEdited = null; $(".wb-log").innerHTML = `<div class="wb-ph" style="color:var(--muted)">${T("操作记录会显示在这里。", "Your actions are logged here.")}</div>`; draw(); });
  draw();
}
