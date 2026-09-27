// merkle-trees — Harbor's airdrop tree, for real: leaves are OpenZeppelin StandardMerkleTree leaves
// keccak256(keccak256(abi.encode(account, amount))), pairs are hashed sorted (MerkleProof convention).
// Small view: the first 8 of the 5,000 players (Sam first). Button: build the full 5,000-player tree and prove Sam's claim.
// Player addresses other than Sam's are made-up (hash-derived, no keys). HBR has 18 decimals.
import * as E from "./_eth.js";
import { seg, onSeg, stats, esc } from "./_viz.js";

const HBR = 10n ** 18n;
const sam = () => E.cast("sam");
const playerAddr = (i) => (i === 0 ? sam().address : E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:" + i).slice(12))));
const amountOf = (i) => (i < 1000 ? 2500n : 1875n) * HBR; // 1,000 early-access holders × 2,500 + 4,000 players × 1,875 = 10,000,000 HBR
const s4 = (b) => { const h = E.hex(b); return `0x${h.slice(0, 4)}…${h.slice(-4)}`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const players = Array.from({ length: 8 }, (_, i) => ({ i, name: i === 0 ? T("萨姆", "Sam") : `#${i}`, addr: playerAddr(i), amt: amountOf(i) }));
  const leaves = players.map((p) => E.airdropLeaf(p.addr, p.amt));
  const tree = E.merkleBuild(leaves);
  let sel = 0, claim = "honest", big = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 空投的默克尔树：点一个玩家，看证明怎样一路算到根", "Harbor's airdrop tree: pick a player and follow the proof up to the root")}</div>
    <div class="demo-row"><span class="demo-label">${T("谁来领取", "Who claims")}</span>${seg("mk-who", players.map((p) => [String(p.i), p.name]), "0")}</div>
    <div class="demo-row"><span class="demo-label">${T("申报的数额", "Amount claimed")}</span>${seg("mk-claim", [["honest", T("如实：2,500 HBR", "honest: 2,500 HBR")], ["inflate", T("篡改：25,000 HBR", "inflated: 25,000 HBR")]], claim)}</div>
    <div class="mk-tree"></div>
    <div class="mk-stats"></div>
    <div class="demo-log mk-log"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on mk-big">${T("生成完整的 5,000 人树，验证萨姆的领取", "Build the full 5,000-player tree and verify Sam's claim")}</button>
      <button type="button" class="demo-btn mk-trick">${T("马洛里的把戏：把内部节点冒充成叶子", "Mallory's trick: pass off an inner node as a leaf")}</button>
    </div>
    <div class="demo-out mk-big-out" hidden></div>
    <p class="demo-tip">${T("看什么：证明只是一路上的“兄弟”哈希（橙色），8 个玩家要 3 个，5,000 个玩家要 13 个。把数额改成 25,000，叶子一变，算到顶的根就对不上链上的根。萨姆在小树里的 3 个兄弟哈希，正好是大树证明的前 3 个。", "What to notice: the proof is just the sibling hashes along the path (orange): 3 for 8 players, 13 for 5,000. Change the amount to 25,000 and the leaf changes, so the root you compute no longer matches the one on chain. Sam's 3 siblings in the small tree are exactly the first 3 hashes of the big tree's proof.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const proof = E.merkleProofFor(tree, sel);
    const p = players[sel], amt = claim === "honest" ? p.amt : 25000n * HBR;
    const leaf = E.airdropLeaf(p.addr, amt);
    // path indices per level and sibling indices
    const onPath = new Set(), sibs = new Set();
    let idx = sel;
    for (let l = 0; l < tree.layers.length; l++) { onPath.add(`${l}:${idx}`); if (l < tree.layers.length - 1) sibs.add(`${l}:${idx ^ 1}`); idx >>= 1; }
    const W = 660, H = 300, lev = tree.layers.length; // 4 levels: 8, 4, 2, 1
    const yOf = (l) => 244 - l * 72, xOf = (l, i) => { const n = tree.layers[l].length, w = (W - 20) / n; return 10 + w * (i + 0.5); };
    let g = "";
    for (let l = 1; l < lev; l++) tree.layers[l].forEach((_, i) => {
      for (const c of [2 * i, 2 * i + 1]) if (c < tree.layers[l - 1].length) {
        const hot = onPath.has(`${l - 1}:${c}`) && onPath.has(`${l}:${i}`);
        g += `<line x1="${xOf(l - 1, c)}" y1="${yOf(l - 1) - 16}" x2="${xOf(l, i)}" y2="${yOf(l) + 16}" class="${hot ? "fx-line-hl" : "fx-line-muted"}"/>`;
      }
    });
    for (let l = 0; l < lev; l++) tree.layers[l].forEach((h, i) => {
      const k = `${l}:${i}`, isRoot = l === lev - 1, w = l === 0 ? 74 : 100;
      const cls = isRoot ? "fx-fill-ink" : onPath.has(k) ? "fx-hl" : sibs.has(k) ? "fx-btc" : "fx-box";
      const shown = l === 0 && i === sel ? leaf : h;
      g += `<rect x="${xOf(l, i) - w / 2}" y="${yOf(l) - 16}" width="${w}" height="32" rx="7" class="${cls}"/>`;
      g += `<text x="${xOf(l, i)}" y="${yOf(l) + 4}" text-anchor="middle" class="${isRoot ? "fx-t-inv" : "fx-t-sm"} fx-mono">${l === 0 ? s4(shown).slice(2) : s4(shown)}</text>`; // leaves drop "0x" so 8 labels fit side by side
      if (l === 0) g += `<text x="${xOf(l, i)}" y="${yOf(l) + 34}" text-anchor="middle" class="fx-t-sm">${esc(players[i].name)}</text>`;
    });
    g += `<text x="${xOf(lev - 1, 0) + 64}" y="${yOf(lev - 1) + 4}" class="fx-t-b">${T("根（存在链上）", "root (on chain)")}</text>`;
    $(".mk-tree").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("8 个叶子的默克尔树", "an 8-leaf Merkle tree")}">${g}</svg></div>`;
    // step-by-step verification
    const log = $(".mk-log"); log.innerHTML = "";
    let h = leaf;
    const line = (html, cls = "") => log.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`);
    line(`${T("叶子", "leaf")} = keccak256(keccak256(abi.encode(${esc(E.short(p.addr, 4))}, ${E.fmtNum(Number(amt / HBR))} HBR))) = <code>${s4(h)}</code>`);
    proof.forEach((sib, k) => { const nh = E.hashPair(h, sib); line(`${T("第", "step ")}${k + 1}${T(" 步", "")}: keccak256(sort(<code>${s4(h)}</code>, <code>${s4(sib)}</code>)) = <code>${s4(nh)}</code>`); h = nh; });
    const ok = E.equalBytes(h, tree.root);
    line(ok ? T(`算出的根 = 链上的根 <code>${s4(tree.root)}</code> ✓ 领取通过`, `computed root = on-chain root <code>${s4(tree.root)}</code> ✓ claim accepted`)
      : T(`算出的根 <code>${s4(h)}</code> ≠ 链上的根 <code>${s4(tree.root)}</code> ✗ 领取被拒`, `computed root <code>${s4(h)}</code> ≠ on-chain root <code>${s4(tree.root)}</code> ✗ claim rejected`), ok ? "ok" : "bad");
    $(".mk-stats").innerHTML = stats([
      [T("玩家", "Player"), `${esc(p.name)} · ${esc(E.short(p.addr, 4))}`],
      [T("证明长度", "Proof length"), T(`${proof.length} 个哈希`, `${proof.length} hashes`), "acc"],
      [T("证明字节", "Proof bytes"), `${proof.length * 32} B`],
      [T("结果", "Result"), ok ? T("通过", "valid") : T("拒绝", "rejected"), ok ? "pos" : "neg"],
    ]);
  };
  const buildBig = () => {
    const t0 = Date.now();
    const lv = []; for (let i = 0; i < 5000; i++) lv.push(E.airdropLeaf(playerAddr(i), amountOf(i)));
    const tr = E.merkleBuild(lv), t1 = Date.now();
    const proof = E.merkleProofFor(tr, 0), ok = E.merkleVerify(lv[0], proof, tr.root);
    const lens = new Map(); for (let i = 0; i < 5000; i++) { const L = E.merkleProofFor(tr, i).length; lens.set(L, (lens.get(L) || 0) + 1); }
    big = { root: tr.root, proof, ok, ms: t1 - t0, layers: tr.layers.map((l) => l.length), lens };
    const box = $(".mk-big-out"); box.hidden = false;
    box.innerHTML = `<div><b>${T("根", "Root")}</b> <code style="word-break:break-all">${E.hex0x(big.root)}</code></div>
      <div class="demo-meta">${T(`5,000 片叶子，总计 10,000,000 HBR；建树用时约 ${big.ms} ms（你的浏览器里现算）。每层节点数：`, `5,000 leaves, 10,000,000 HBR in total; built in about ${big.ms} ms in your browser. Nodes per level: `)}${big.layers.join(" → ")}</div>
      <div style="margin-top:8px"><b>${T("萨姆的证明（13 个哈希，共 416 字节）", "Sam's proof (13 hashes, 416 bytes)")}</b></div>
      <div>${big.proof.map((x, i) => `${i + 1}. <code>${s4(x)}</code>`).join(" · ")}</div>
      <div style="margin-top:8px">${big.ok ? T("MerkleProof.verify(proof, root, leaf) → true ✓", "MerkleProof.verify(proof, root, leaf) → true ✓") : "✗"}</div>
      <div class="demo-meta">${T("证明长度分布：", "Proof lengths: ")}${[...big.lens].map(([L, c]) => T(`${c} 人需要 ${L} 个`, `${E.fmtNum(c)} players need ${L}`)).join(T("，", ", "))}${T("（奇数个节点的那一层，落单的节点直接上升，所以有人的证明更短）。", " (at a level with an odd count the lone node is carried up, so some proofs are shorter).")}</div>`;
  };
  const trick = () => {
    // A tree whose leaves are 64-byte records hashed ONCE: an inner node's 64-byte preimage looks exactly like a record.
    const recs = players.map((p) => E.abiEncode(["address", "uint256"], [p.addr, p.amt]));
    const innerPreimage = (t) => { const a = t.layers[0][0], b = t.layers[0][1]; return E.concat(...(E.hex(a) <= E.hex(b) ? [a, b] : [b, a])); }; // the 64 bytes behind inner node N(0,1)
    const single = E.merkleBuild(recs.map((r) => E.keccak256(r)));
    const okSingle = E.merkleVerify(E.keccak256(innerPreimage(single)), E.merkleProofFor({ layers: single.layers.slice(1) }, 0), single.root);
    const dbl = E.merkleBuild(recs.map((r) => E.keccak256(E.keccak256(r))));
    const okDouble = E.merkleVerify(E.keccak256(E.keccak256(innerPreimage(dbl))), E.merkleProofFor({ layers: dbl.layers.slice(1) }, 0), dbl.root);
    const log = $(".mk-log"); log.innerHTML = "";
    log.insertAdjacentHTML("beforeend", `<div>${T("马洛里拿来一条“记录”：它的 64 个字节其实是两个叶子哈希拼在一起（节点 N(0,1) 的原像），外加 N(0,1) 以上的 2 个兄弟哈希。", "Mallory submits a “record” whose 64 bytes are really two leaf hashes glued together (the preimage of inner node N(0,1)), plus the 2 sibling hashes above N(0,1).")}</div>`);
    log.insertAdjacentHTML("beforeend", `<div class="${okSingle ? "bad" : "ok"}">${T("叶子只哈希一次：", "Leaves hashed once: ")}keccak256(record) = N(0,1) → verify = ${okSingle} ${okSingle ? T("✗ 一条从未存在的记录被“证明”了", "✗ a record that was never in the list is “proven”") : ""}</div>`);
    log.insertAdjacentHTML("beforeend", `<div class="${okDouble ? "bad" : "ok"}">${T("叶子哈希两次（OpenZeppelin 的做法）：", "Leaves hashed twice (OpenZeppelin's rule): ")}keccak256(keccak256(record)) ≠ N(0,1) → verify = ${okDouble} ${okDouble ? "" : "✓"}</div>`);
    log.insertAdjacentHTML("beforeend", `<div class="demo-meta">${T("对 (address, uint256) 这种格式，伪造的记录还得在地址位上凑出 12 个零字节（约 2⁹⁶ 次尝试）；对两个 32 字节数值的格式则毫无门槛。双重哈希把这类攻击一次性堵死。", "For an (address, uint256) record the fake would also need 12 zero bytes where the address is padded (about 2⁹⁶ tries); for a record of two 32-byte values it costs nothing. Double hashing closes the whole class at once.")}</div>`);
  };
  onSeg(root, "mk-who", (v) => { sel = +v; draw(); });
  onSeg(root, "mk-claim", (v) => { claim = v; draw(); });
  $(".mk-big").addEventListener("click", buildBig);
  $(".mk-trick").addEventListener("click", trick);
  draw();
}
