// privacy-law-assoc — Privacy Pools-style association sets with real Merkle trees (keccak256, sorted pairs; merkleBuild /
// merkleProofFor / merkleVerify from _eth.js). The pool's tree holds every deposit; an Association Set Provider publishes a
// second root over the deposits it approves. Sam proves membership in the approved set (without saying which deposit);
// Mallory's hacked deposit is excluded and can only ragequit publicly. The membership proof is shown in the clear here —
// in the real protocol it sits inside a zero-knowledge proof. Illustrative numbers, no network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const SAM = 6, MALLORY = 2; // deposit indexes (#7 and #3)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let policy = "exclude", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("关联集：证明“我属于干净的那一群”，却不说我是谁", "Association sets: prove “I belong to the clean crowd” without saying who you are")}</div>
    <div class="demo-grid">
      ${slider("pa-n", T("池中存款数 n", "Deposits in the pool n"), 4, 10, 1, 10)}
      ${slider("pa-k", T("被标记的存款（黑客赃款）", "Flagged deposits (hack proceeds)"), 0, 60, 1, 12)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("ASP 的政策", "ASP policy")}</span>
      ${seg("pa-p", [["exclude", T("排除被标记的", "exclude flagged")], ["allow", T("只收 50 个已 KYC 的", "allow-list of 50 KYC'd")], ["none", T("不设关联集", "no association set")]], policy)}</div>
    <div class="pa-stats"></div>
    <div class="pa-math"></div>
    <div class="demo-out pa-out"></div>
    <p class="demo-meta">${T("真实的 keccak256 默克尔树（排序配对，OpenZeppelin 约定）。在真正的隐私池里，这条成员路径藏在零知识证明内部，链上看不到它指向哪片叶子；这里为了教学把它摊开。数字为示意。", "Real keccak256 Merkle trees (sorted pairs, the OpenZeppelin convention). In real Privacy Pools the membership path is hidden inside a zero-knowledge proof, so nobody sees which leaf it points to; it is shown here for teaching. Numbers are illustrative.")}</p>
    <p class="demo-tip">${T("看什么：“排除被标记的”几乎不花隐私——1,024 笔里去掉 12 笔，只少了 0.02 位——却把马洛里挡在了私密取款之外。换成“只收 50 个已 KYC 的”，萨姆的匿名性一下子掉到 5.6 位。隐私和合规的取舍，就藏在 ASP 选哪一个集合里。", "What to notice: “exclude flagged” costs almost no privacy — removing 12 of 1,024 deposits loses 0.02 bits — yet keeps Mallory out of private withdrawals. Switch to the 50-member allow-list and Sam's anonymity drops to 5.6 bits. The privacy–compliance trade-off lives in which set the ASP publishes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const n = 2 ** vals["pa-n"], kf = Math.min(vals["pa-k"], n - 2);
    const r = E.rng(1624);
    const flagged = new Set();
    if (kf > 0) flagged.add(MALLORY);
    while (flagged.size < kf) { const i = Math.floor(r() * n); if (i !== SAM) flagged.add(i); }
    const kyc = new Set([SAM]);
    // at most 50, and never more than the unflagged deposits that exist (otherwise this loop could not finish)
    while (kyc.size < Math.min(50, n - flagged.size)) { const i = Math.floor(r() * n); if (!flagged.has(i)) kyc.add(i); }
    const leaves = Array.from({ length: n }, (_, i) => E.keccak256("crypto-path:deposit-label:" + i));
    const all = E.merkleBuild(leaves);
    const approvedIdx = policy === "none" ? leaves.map((_, i) => i) : policy === "allow" ? [...kyc].sort((a, b) => a - b) : leaves.map((_, i) => i).filter((i) => !flagged.has(i));
    const aset = E.merkleBuild(approvedIdx.map((i) => leaves[i]));
    const m = approvedIdx.length;
    const samPos = approvedIdx.indexOf(SAM), proof = E.merkleProofFor(aset, samPos);
    const samOk = E.merkleVerify(leaves[SAM], proof, aset.root);
    const malIn = approvedIdx.includes(MALLORY);
    $(".pa-stats").innerHTML = stats([
      [T("池中存款 n", "Pool deposits n"), n.toLocaleString("en-US")],
      [T("批准集合 m", "Approved set m"), m.toLocaleString("en-US"), "acc"],
      [T("萨姆的匿名性 log₂m", "Sam's anonymity log₂m"), `${Math.log2(m).toFixed(2)} ${T("位", "bits")}`],
      [T("对比 log₂n", "versus log₂n"), `${Math.log2(n).toFixed(2)} ${T("位", "bits")}`],
      [T("萨姆的证明长度", "Sam's proof length"), `${proof.length} ${T("个哈希", "hashes")}`],
    ]);
    $(".pa-math").innerHTML = mathLine(String.raw`H = \log_2 m = \log_2 ${m} = ${Math.log2(m).toFixed(2)}`) + mathLine(String.raw`\text{${T("代价", "cost")}} = \log_2 \frac{n}{m} = ${Math.log2(n / m).toFixed(3)}\ \text{${T("位", "bits")}}`);
    const lines = [
      `${T("全体存款根", "all-deposits root")} <code>${E.short(E.hex0x(all.root), 6)}</code> · ${T("ASP 批准集根", "ASP approved root")} <code>${E.short(E.hex0x(aset.root), 6)}</code>`,
      samOk ? T(`✓ 萨姆（存款 #${SAM + 1}）证明自己在批准集合里：${proof.length} 个哈希的默克尔路径通过验证，取款可以私密进行。`, `✓ Sam (deposit #${SAM + 1}) proves membership in the approved set: a ${proof.length}-hash Merkle path verifies, so the withdrawal can stay private.`) : "✗",
      kf === 0 ? T("没有被标记的存款。", "No deposits are flagged.")
        : malIn ? T(`⚠ 马洛里的黑客存款（#${MALLORY + 1}）也在集合里：没有关联集时，赃款和萨姆共享同一个匿名集。`, `⚠ Mallory's hacked deposit (#${MALLORY + 1}) is in the set too: without an association set, stolen coins share Sam's anonymity set.`)
          : T(`✗ 马洛里的黑客存款（#${MALLORY + 1}）不在批准集合里，造不出成员证明。剩下的路只有 ragequit：公开地把钱退回原来的存款地址——所有人都看得见。`, `✗ Mallory's hacked deposit (#${MALLORY + 1}) is not in the approved set, so no membership proof exists. The only way out is ragequit: withdraw publicly to the original deposit address, in full view.`),
    ];
    $(".pa-out").innerHTML = lines.join("<br>");
  };
  bindSliders(root, { "pa-n": (v) => (2 ** v).toLocaleString("en-US"), "pa-k": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "pa-p", (v) => { policy = v; draw(); });
}
