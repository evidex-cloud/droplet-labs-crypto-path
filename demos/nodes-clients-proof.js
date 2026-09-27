// nodes-clients-proof — check an RPC's answer against a state root you trust. A TOY state: eight Harbor accounts in a binary
// Merkle tree (sorted-pair Keccak-256, OpenZeppelin leaf format keccak256(keccak256(abi.encode(address, balance)))), not
// Ethereum's hexary Merkle-Patricia trie. Hashes, leaves and proofs are computed for real with _eth.js; balances are
// illustrative; the RPC is simulated (no network). Teaching keys — public, never fund them.
import * as E from "./_eth.js";
import { seg, onSeg, stats, esc } from "./_viz.js";

const ACCOUNTS = [["remi", "1.2"], ["sam", "0.4"], ["mallory", "3"], ["harbor-dao", "10"], ["player-1", "0.05"], ["player-2", "0.12"], ["player-3", "0.3"], ["player-4", "0.8"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const accts = ACCOUNTS.map(([n, b]) => ({ name: n, address: E.cast(n).address, bal: b }));
  const leafOf = (a, bal) => E.airdropLeaf(a.address, E.parseEther(bal));
  const tree = E.merkleBuild(accts.map((a) => leafOf(a, a.bal)));
  const oldBal = accts.map((a) => (a.name === "sam" ? "0.9" : a.name === "remi" ? "0.7" : a.bal)); // an older block
  const oldTree = E.merkleBuild(accts.map((a, i) => leafOf(a, oldBal[i])));
  const trusted = tree.root;
  let who = "sam", mode = "honest";

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("核对 RPC 的回答：默克尔证明对上可信的状态根（玩具版，模拟 RPC）", "Checking an RPC's answer: a Merkle proof against a trusted state root (toy, simulated RPC)")}</div>
    <div class="demo-row"><span class="demo-label">${T("查询账户", "Account")}</span>${seg("ncp-who", [["remi", "Remi"], ["sam", "Sam"], ["harbor-dao", T("Harbor 金库", "Harbor treasury")]], who)}</div>
    <div class="demo-row"><span class="demo-label">${T("RPC 的行为", "The RPC")}</span>${seg("ncp-mode", [["honest", T("诚实", "honest")], ["lie", T("谎报余额", "lies about the balance")], ["stale", T("给旧区块的真证明", "real proof from an old block")], ["fake", T("连根一起伪造", "fakes the root too")]], mode)}</div>
    <div class="kv"><span class="k">${T("你信任的状态根（来自你自己的共识客户端或轻客户端）", "State root you trust (from your own consensus client or light client)")}</span><span class="v hl"><code>${E.short(E.hex0x(trusted), 10)}</code></span></div>
    <div class="ncp-claim"></div>
    <div class="ncp-steps"></div>
    <div class="ncp-verdict"></div>
    <div class="ncp-stats"></div>
    <p class="demo-meta">${T("教学密钥——公开，切勿存入资金。余额为示意值。真实以太坊用的是十六叉默克尔-帕特里夏树，证明更长。", "Teaching keys — public, never fund them. Balances are illustrative. Real Ethereum uses a hexary Merkle-Patricia trie, whose proofs are longer.")}</p>
    <p class="demo-tip">${T("试试：让 RPC 谎报萨姆的余额——哪怕只改一个数字，重算出的根就完全不同；再试“连根一起伪造”：证明和假根能对上，但和你自己信任的根对不上。证明的价值全在那个根从哪来。", "Try it: make the RPC lie about Sam's balance — change one digit and the recomputed root is completely different. Then try “fakes the root too”: the proof matches the fake root but not the root you trust. A proof is worth exactly as much as the root you check it against.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const i = accts.findIndex((a) => a.name === who), a = accts[i];
    let claimBal = a.bal, proof = E.merkleProofFor(tree, i), rootShown = trusted;
    if (mode === "lie") claimBal = who === "harbor-dao" ? "100" : "40";
    if (mode === "stale") { claimBal = oldBal[i]; proof = E.merkleProofFor(oldTree, i); rootShown = oldTree.root; }
    let fakeTree = null;
    if (mode === "fake") { claimBal = "40"; fakeTree = E.merkleBuild(accts.map((x, k) => leafOf(x, k === i ? "40" : x.bal))); proof = E.merkleProofFor(fakeTree, i); rootShown = fakeTree.root; }
    const leaf = leafOf(a, claimBal);
    let h = leaf;
    const rows = [`<tr><td>0</td><td>${T("叶子", "leaf")} = keccak(keccak(abi.encode(addr, bal)))</td><td><code>${E.short(E.hex0x(h), 8)}</code></td></tr>`];
    proof.forEach((p, k) => { h = E.hashPair(h, p); rows.push(`<tr><td>${k + 1}</td><td>${T("与兄弟节点", "with sibling")} <code>${E.short(E.hex0x(p), 6)}</code> ${T("排序后哈希", "hashed (sorted)")}</td><td><code>${E.short(E.hex0x(h), 8)}</code></td></tr>`); });
    const ok = E.equalBytes(h, trusted);
    $(".ncp-claim").innerHTML = `<div class="kv"><span class="k">${T("RPC 声称", "The RPC claims")}</span><span class="v">${esc(a.name)} <code>${E.short(a.address, 4)}</code> ${T("余额", "balance")} <b>${claimBal} ETH</b></span>
      <span class="k">${T("RPC 附带的根", "Root the RPC supplied")}</span><span class="v"><code>${E.short(E.hex0x(rootShown), 10)}</code></span></div>`;
    $(".ncp-steps").innerHTML = `<table><thead><tr><th>#</th><th>${T("步骤", "step")}</th><th>${T("结果", "result")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`
      + `<div class="kv"><span class="k">${T("重算出的根", "Recomputed root")}</span><span class="v"><code style="word-break:break-all;color:var(${ok ? "--green" : "--red"})">${E.hex0x(h)}</code></span>
        <span class="k">${T("你信任的根", "Trusted root")}</span><span class="v"><code style="word-break:break-all">${E.hex0x(trusted)}</code></span></div>`;
    $(".ncp-verdict").innerHTML = `<div class="demo-log"><div class="${ok ? "ok" : "bad"}">${ok
      ? T("✓ 一致：这个余额确实在你信任的状态里。RPC 没法在不被发现的情况下撒谎。", "✓ Match: this balance really is in the state you trust. The RPC could not have lied without being caught.")
      : mode === "fake" && E.equalBytes(h, fakeTree.root)
        ? T("✗ 证明和 RPC 自己给的假根对得上，但和你信任的根对不上——所以根必须来自你自己。", "✗ The proof matches the RPC's own fake root, but not the root you trust — which is why the root must come from you.")
        : T("✗ 不一致：重算出的根不是你信任的根。拒绝这个回答。", "✗ Mismatch: the recomputed root is not the root you trust. Reject the answer.")}</div></div>`;
    $(".ncp-stats").innerHTML = stats([
      [T("证明长度（8 个账户）", "Proof length (8 accounts)"), `${proof.length} × 32 = ${proof.length * 32} B`],
      [T("同样的树放 2.5 亿个账户", "Same tree, 250M accounts"), T("约 28 个哈希 ≈ 0.9 KB", "about 28 hashes ≈ 0.9 KB")],
      [T("以太坊的十六叉树", "Ethereum's hexary trie"), T("约 7 层 × 532 B ≈ 3.7 KB", "about 7 levels × 532 B ≈ 3.7 KB")],
    ]);
  };
  onSeg(root, "ncp-who", (v) => { who = v; draw(); });
  onSeg(root, "ncp-mode", (v) => { mode = v; draw(); });
  draw();
}
