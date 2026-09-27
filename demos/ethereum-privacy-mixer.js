// ethereum-privacy-mixer — a Tornado-style fixed-denomination mixer (_zk.mixer): deposits add commitment = H(nullifier ‖ secret)
// to a Merkle tree; a withdrawal reveals only H(nullifier), a root and a recipient. The anonymity set is every deposit in the
// tree at withdrawal time. Toy: sha256 instead of Pedersen/MiMC, no real SNARK, reproducible (not secure) randomness.
import * as Z from "./_zk.js";
import * as E from "./_eth.js";
import { stats, jsonView, logLine } from "./_viz.js";

const WEI = 10n ** 18n, DENOM = 1n * WEI, RELAYER = 2n * 10n ** 15n; // 1 ETH pool, 0.002 ETH relayer fee (illustrative)
const eth = (w) => (Number(w) / 1e18).toFixed(3) + " ETH";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const A = E.cast("sam").address, B = E.cast("sam-fresh").address;
  let mx, samNote, samIdx, withdrawals, lastOut, others;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("固定面额混币器：匿名集就是整个存款人群", "A fixed-denomination mixer: the anonymity set is the crowd of depositors")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn mx-a" data-a="sam">${T("萨姆存入 1 ETH", "Sam deposits 1 ETH")}</button>
      <button type="button" class="demo-btn mx-a" data-a="crowd">${T("别人再存 10 笔", "10 more deposits by others")}</button>
      <button type="button" class="demo-btn mx-a" data-a="out">${T("萨姆取到新地址 B（中继付 Gas）", "Sam withdraws to fresh B (relayer pays gas)")}</button>
      <button type="button" class="demo-btn mx-a" data-a="again">${T("用同一张票据再取一次", "Withdraw the same note again")}</button>
      <button type="button" class="demo-btn mx-a" data-a="reset">${T("重置", "Reset")}</button>
    </div>
    <div class="mx-stats"></div>
    <div class="cmp">
      <div class="cmp-cell"><b>${T("链上看到的取款", "The withdrawal as the chain sees it")}</b><div class="mx-pub"></div></div>
      <div class="cmp-cell hl"><b>${T("只有萨姆知道的", "What only Sam knows")}</b><div class="mx-hid"></div></div>
    </div>
    <div class="demo-log mx-log"></div>
    <p class="demo-meta">${T("玩具模型：用 sha256 代替 Tornado 的 Pedersen/MiMC，没有真正的 SNARK，随机数可复现（不安全）。中继费 0.002 ETH 为示意。", "Toy model: sha256 instead of Tornado's Pedersen/MiMC hashes, no real SNARK, reproducible (not secure) randomness. The 0.002 ETH relayer fee is illustrative.")}</p>
    <p class="demo-tip">${T("试试：存入后立刻取款，匿名集只有寥寥几人；先让别人再存几轮，再取款，看比特数怎么涨。再试“用同一张票据再取一次”：nullifierHash 已经用过，被拒绝。注意取款里只有 H(nullifier)，没有任何能指向第几笔存款的信息。", "Try it: withdraw right after depositing and the anonymity set is tiny; let others deposit a few rounds first and watch the bits grow. Then withdraw the same note again: the nullifierHash is already used and the contract refuses. Note that the withdrawal carries only H(nullifier), nothing that points at a deposit index.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".mx-log");

  const reset = () => {
    mx = Z.mixer({ denomination: DENOM, seed: 20191217 }); samNote = null; samIdx = -1; withdrawals = []; lastOut = null; others = 0;
    for (let i = 0; i < 4; i++) { mx.deposit(); others++; }
    log.innerHTML = "";
  };
  const act = (a) => {
    if (a === "reset") { reset(); }
    else if (a === "sam") {
      if (samNote) { logLine(log, T("萨姆已经存过一笔了。", "Sam already has a deposit in the pool."), "warn"); }
      else {
        const d = mx.deposit(); samNote = d.note; samIdx = d.index;
        logLine(log, T(`存款 #${d.index + 1}：来自萨姆的主钱包 ${E.short(A, 4)}（公开），承诺 ${E.short(d.commitment, 4)} 进入默克尔树。票据（secret, nullifier）只留在萨姆手里。`, `Deposit #${d.index + 1}: from Sam's main wallet ${E.short(A, 4)} (public); commitment ${E.short(d.commitment, 4)} enters the Merkle tree. The note (secret, nullifier) stays with Sam.`), "ok");
      }
    } else if (a === "crowd") {
      for (let i = 0; i < 10; i++) { mx.deposit(); others++; }
      logLine(log, T(`又有 10 个别的地址各存了 1 ETH。树里现在有 ${mx.anonymitySet().size} 个承诺。`, `10 other addresses deposit 1 ETH each. The tree now holds ${mx.anonymitySet().size} commitments.`));
    } else if (a === "out" || a === "again") {
      if (!samNote) { logLine(log, T("萨姆还没有存款。", "Sam has no deposit yet."), "warn"); }
      else {
        const res = mx.withdraw(samNote, B, { relayerFee: RELAYER });
        if (!res.ok) logLine(log, T(`✗ 拒绝：${res.reason.startsWith("nullifierHash") ? "这个 nullifierHash 已经用过——这张票据取过了" : res.reason}`, `✗ Rejected: ${res.reason}`), "bad");
        else {
          const size = mx.anonymitySet().size;
          withdrawals.push(size); lastOut = { res, size };
          logLine(log, T(`✓ 取款：${eth(res.publicView.amount)} 到 ${E.short(B, 4)}，匿名集 ${size} 笔存款 = ${Z.anonymityEntropyBits(size).toFixed(2)} 位。`, `✓ Withdrawal: ${eth(res.publicView.amount)} to ${E.short(B, 4)}; anonymity set ${size} deposits = ${Z.anonymityEntropyBits(size).toFixed(2)} bits.`), "ok");
        }
      }
    }
    render();
  };
  const render = () => {
    const set = mx.anonymitySet();
    $(".mx-stats").innerHTML = stats([
      [T("树中存款（匿名集）", "Deposits in the tree (anonymity set)"), String(set.size), "acc"],
      [T("此刻取款的匿名性", "Anonymity if Sam withdraws now"), `${Z.anonymityEntropyBits(Math.max(set.size, 1)).toFixed(2)} ${T("位", "bits")}`],
      [T("已取款", "Withdrawals"), String(set.withdrawn)],
      [T("合约余额", "Contract balance"), eth(mx.balance())],
    ]);
    $(".mx-pub").innerHTML = lastOut ? jsonView({ root: E.short(lastOut.res.publicView.root, 6), nullifierHash: E.short(lastOut.res.publicView.nullifierHash, 6), recipient: E.short(B, 6), amount: eth(lastOut.res.publicView.amount), relayerFee: eth(lastOut.res.publicView.relayerFee) }, { highlight: ["nullifierHash", "recipient"] }) : `<p class="demo-meta">${T("还没有取款。", "No withdrawal yet.")}</p>`;
    $(".mx-hid").innerHTML = samNote ? jsonView({ depositIndex: samIdx + 1, depositor: E.short(A, 6), secret: E.short(samNote.secret, 6), nullifier: E.short(samNote.nullifier, 6) }, { highlight: ["depositIndex", "depositor"] }) : `<p class="demo-meta">${T("萨姆还没有存款。", "Sam has not deposited yet.")}</p>`;
  };
  root.querySelectorAll(".mx-a").forEach((b) => b.addEventListener("click", () => act(b.dataset.a)));
  reset(); render();
}
