// airdrops — HarborAirdrop in the browser, on the course's standard airdrop list (same generator as demos/merkle-trees.js):
// 5,000 players, Sam = player 0; players 0–999 get 2,500 HBR, 1,000–4,999 get 1,875 HBR; leaves = airdropLeaf(account, amount)
// (OpenZeppelin StandardMerkleTree), sorted pairs; root 0x242d…a5f8. Claim → proof → claimed record; double claims, tampered
// amounts, stolen proofs and late claims revert like the contract. Hashes are real; the chain is simulated (no network).
import * as E from "./_eth.js";
import { intrinsicGas } from "./_evm.js";
import { seg, onSeg, stats, logLine, meters, mathLine, esc } from "./_viz.js";

const HBR = 10n ** 18n, N = 5000, TOTAL = 10_000_000;
const SAM = E.cast("sam").address, MALLORY = E.cast("mallory").address;
const playerAddr = (i) => (i === 0 ? SAM : E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:" + i).slice(12))));
const hbrOf = (i) => (i < 1000 ? 2500 : 1875); // 1,000 × 2,500 + 4,000 × 1,875 = 10,000,000 HBR
// execution-gas estimate from the engine's constants: claimed record (fresh slot 22,100; in a packed bitmap 5,000 after the
// first write of each word) + ~100 per proof level + cold CALL 2,600 + HBR balances (5,000 sender + 22,100 fresh recipient)
// + Transfer LOG3 1,756 + Claimed LOG2 1,381 + ~1,400 of dispatch, decoding and hashing the leaf
const execGas = (recordCost, len) => recordCost + 100 * len + 2600 + 5000 + 22100 + 1756 + 1381 + 1400;
// stand-in `to` for the calldata-cost estimate: intrinsic gas does not depend on the address (HarborAirdrop's own address is
// not fixed by the course; the token it pays out is HBR on Base mainnet, createAddress(Remi, 1) = 0x81e2…DB18)
const ADDR = E.cast("harbor-airdrop").address;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let tree = null, who = "sam", claimed = new Set(), closed = false, swept = 0, paid = 0, gasV1 = 0, gasV2 = 0, words = new Set();
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HarborAirdrop：5,000 名玩家、一个默克尔根、一份领取记录", "HarborAirdrop: 5,000 players, one Merkle root, one record of claims")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on ad-build">${T("为 5,000 名玩家建树（真实 Keccak）", "Build the tree for 5,000 players (real Keccak)")}</button></div>
    <div class="demo-row"><span class="demo-label">${T("谁来领取", "Who claims")}</span>
      ${seg("ad-who", [["sam", T("萨姆 #0 · 2,500", "Sam #0 · 2,500")], ["p1000", T("玩家 #1,000 · 1,875", "player #1,000 · 1,875")], ["p4999", T("玩家 #4,999 · 1,875", "player #4,999 · 1,875")], ["mal", T("马洛里拿萨姆的证明", "Mallory with Sam's proof")]], who)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn ad-claim">${T("领取", "Claim")}</button>
      <button type="button" class="demo-btn ad-tamper">${T("篡改：申领 10 倍数量", "Tamper: ask for 10× the amount")}</button>
      <button type="button" class="demo-btn ad-season">${T("模拟领取季（70% 玩家来领）", "Simulate the claim season (70% claim)")}</button>
      <button type="button" class="demo-btn ad-sweep">${T("跳过截止时间并清扫给 DAO", "Pass the deadline and sweep to the DAO")}</button>
      <button type="button" class="demo-btn ad-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="ad-stats"></div>
    <div class="demo-out ad-out"></div>
    <div class="ad-cmp"></div>
    <div class="demo-log ad-log"></div>
    <p class="demo-tip">${T("试试：先让萨姆领取，再点一次“领取”——第二次被领取记录挡下；换成“马洛里拿萨姆的证明”，叶子里的地址变了，证明就失效；再模拟一个领取季，比较“按账户记录”和“带索引的位图”（v2）写了多少个存储插槽；最后跳过截止时间，剩下的 HBR 一次性转给 DAO。根与“默克尔树”那一课完全相同；除萨姆外，其余地址是由哈希生成的占位地址。", "Try it: let Sam claim, then press Claim again — the record of claims stops the second one; switch to “Mallory with Sam's proof” — the address inside the leaf changes, so the proof fails; simulate a claim season and compare how many storage slots a per-account record writes against an indexed bitmap (v2); finally pass the deadline and the rest goes to the DAO in one transfer. The root is the same as in the Merkle-trees lesson; apart from Sam's, the addresses are hash-derived placeholders.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ad-log");

  const build = () => {
    if (tree) return;
    tree = E.merkleBuild(Array.from({ length: N }, (_, i) => E.airdropLeaf(playerAddr(i), BigInt(hbrOf(i)) * HBR)));
    logLine(log, `${T("树已建好", "Tree built")}: ${E.fmtNum(N)} ${T("片叶子", "leaves")}, ${tree.layers.length - 1} ${T("层", "levels")}, root ${E.short(E.hex0x(tree.root), 6)}`, "ok");
  };
  const target = () => (who === "p1000" ? 1000 : who === "p4999" ? 4999 : 0);

  const show = (account, hbr, proof, ok) => {
    const cd = E.encodeCall("claim(address,uint256,bytes32[])", [account, BigInt(hbr) * HBR, proof.map((p) => E.hex0x(p))]);
    const ig = intrinsicGas({ to: ADDR, data: cd });
    $(".ad-out").innerHTML = `root  ${esc(E.hex0x(tree.root))}<br>leaf  ${esc(E.hex0x(E.airdropLeaf(account, BigInt(hbr) * HBR)))}<br>` +
      `${T("叶子内容", "leaf data")}  (${esc(E.short(account, 4))}, ${E.fmtNum(hbr)} HBR)<br>` +
      `${T("证明", "proof")} (${proof.length} ${T("个哈希", "hashes")}): ${proof.map((p) => esc(E.short(E.hex0x(p), 3))).join(" ")}<br>` +
      `calldata ${(cd.length - 2) / 2} bytes · ${T("固有 Gas", "intrinsic gas")} ${E.fmtNum(ig.total)} · ${T("验证", "verify")} ${ok ? "✓" : "✗"}`;
    return ig.total;
  };

  const record = (i) => { // v1: one fresh slot per account; v2 (indexed bitmap): 22,100 only for the first write of each word
    const len = E.merkleProofFor(tree, i).length, first = !words.has(i >> 8);
    words.add(i >> 8);
    return { v1: execGas(22100, len), v2: execGas(first ? 22100 : 5000, len), first };
  };

  const refresh = () => {
    $(".ad-stats").innerHTML = stats([
      [T("已领取人数", "Players claimed"), `${E.fmtNum(claimed.size)} / 5,000`],
      [T("已发出 HBR", "HBR paid out"), E.fmtNum(paid), "acc"],
      [T("合约里剩余", "Left in the contract"), E.fmtNum(TOTAL - paid - swept)],
      [T("清扫给 DAO", "Swept to the DAO"), E.fmtNum(swept), swept ? "pos" : ""],
    ]);
    const n = Math.max(claimed.size, 1);
    $(".ad-cmp").innerHTML = claimed.size ? meters([
      [T("按账户记录：写入的插槽", "per-account record: slots written"), claimed.size, Math.max(claimed.size, 20), 2, E.fmtNum(claimed.size)],
      [T("带索引的位图（v2）：写入的插槽", "indexed bitmap (v2): slots written"), words.size, Math.max(claimed.size, 20), 3, E.fmtNum(words.size)],
      [T("按账户记录：平均 Gas", "per-account record: average gas"), gasV1 / n, 90000, 2, E.fmtNum(gasV1 / n)],
      [T("带索引的位图（v2）：平均 Gas", "indexed bitmap (v2): average gas"), gasV2 / n, 90000, 3, E.fmtNum(gasV2 / n)],
    ]) : mathLine(String.raw`\ell = \lceil \log_2 5{,}000 \rceil = 13`) + mathLine(String.raw`\text{leaf} = \text{keccak256}(\text{keccak256}(\text{abi.encode}(\text{account}, \text{amount})))`);
  };

  const claim = (tamper = false) => {
    build();
    const i = target(), hbr = hbrOf(i), account = who === "mal" ? MALLORY : playerAddr(i), ask = tamper ? hbr * 10 : hbr;
    const proof = E.merkleProofFor(tree, i), ok = E.merkleVerify(E.airdropLeaf(account, BigInt(ask) * HBR), proof, tree.root);
    const ig = show(account, ask, proof, ok);
    const tag = `claim(${E.short(account, 4)}, ${E.fmtNum(ask)})`;
    if (closed) logLine(log, `${tag} → revert ClaimsClosed()`, "bad");
    else if (claimed.has(i) && ok) logLine(log, `${tag} → revert AlreadyClaimed(${E.short(account, 4)})`, "bad");
    else if (!ok) logLine(log, `${tag} → revert InvalidProof() · ${T("叶子变了，根对不上", "the leaf changed, the root no longer matches")}`, "bad");
    else {
      const g = record(i); claimed.add(i); paid += hbr; gasV1 += ig + g.v1; gasV2 += ig + g.v2;
      logLine(log, `${tag} ✓ · claimed[${E.short(account, 4)}] = true · ${T("约", "≈")} ${E.fmtNum(ig + g.v1)} gas (${T("v2 位图约", "v2 bitmap ≈")} ${E.fmtNum(ig + g.v2)})`, "ok");
    }
    refresh();
  };

  const season = () => {
    build();
    if (closed) { logLine(log, `${T("截止时间已过", "The deadline has passed")} → ClaimsClosed()`, "bad"); return; }
    const r = E.rng(2026); let n = 0, g1 = 0, g2 = 0;
    for (let i = 0; i < N; i++) {
      if (r() > 0.7 || claimed.has(i)) continue;
      const g = record(i); claimed.add(i); paid += hbrOf(i); n++;
      const ig = 28500; // intrinsic gas of a claim with a 13-hash proof ≈ 28,556 (shorter proofs cost a little less)
      g1 += ig + g.v1; g2 += ig + g.v2;
    }
    gasV1 += g1; gasV2 += g2;
    logLine(log, `${E.fmtNum(n)} ${T("次新领取", "new claims")} · ${T("按账户记录总 Gas 约", "per-account record, total gas ≈")} ${E.fmtNum(g1)} · ${T("带索引位图（v2）约", "indexed bitmap (v2) ≈")} ${E.fmtNum(g2)}`, "ok");
    refresh();
  };

  const sweep = () => {
    build();
    if (closed) { logLine(log, `sweep() → ${T("已经清扫过，余额为 0", "already swept, balance is 0")}`, "warn"); return; }
    closed = true; swept = TOTAL - paid;
    logLine(log, `block.timestamp > deadline · sweep() → ${E.fmtNum(swept)} HBR → DAO 0x31b8…fc6F`, "ok");
    refresh();
  };

  const reset = () => { claimed = new Set(); words = new Set(); closed = false; swept = 0; paid = 0; gasV1 = 0; gasV2 = 0; log.innerHTML = ""; refresh(); };

  $(".ad-build").addEventListener("click", () => { build(); refresh(); });
  $(".ad-claim").addEventListener("click", () => claim(false));
  $(".ad-tamper").addEventListener("click", () => claim(true));
  $(".ad-season").addEventListener("click", season);
  $(".ad-sweep").addEventListener("click", sweep);
  $(".ad-reset").addEventListener("click", reset);
  onSeg(root, "ad-who", (v) => { who = v; });
  $(".ad-out").innerHTML = T("先建树（约 0.2 秒），或直接点“领取”。", "Build the tree first (about 0.2 s), or just press Claim.");
  refresh();
}
