// zcash — a Zcash-style shielded pool you can poke at (_zk.shieldedPool): shield coins, pay privately, unshield, and try the
// attacks the proof must stop (double spend, spending someone else's note, creating value). The last row simulates an
// unsound circuit like Orchard's 2022–2026 bug and shows the turnstile: counterfeit notes are invisible inside the pool,
// but the pool's public balance can never go negative. Toy: sha256 commitments, pk = H(nsk), no real zk proof — the pool
// checks in the clear what the proof would prove. Simulated, no network.
import * as Z from "./_zk.js";
import * as E from "./_eth.js";
import { stats, logLine } from "./_viz.js";

const ZAT = 100000000n;          // zatoshis per ZEC
const FEE = 10000n;              // ZIP 317: 2 logical actions × 5,000 zatoshis
const zec = (z) => (Number(z) / 1e8).toFixed(4);
const OTHERS = [150000000n, 50000000n, 300000000n, 120000000n, 80000000n, 200000000n]; // earlier users of the pool

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const K = { sam: Z.shieldedKey("sam"), remi: Z.shieldedKey("remi"), mallory: Z.shieldedKey("mallory") };
  const NAME = { sam: T("萨姆", "Sam"), remi: T("雷米", "Remi"), mallory: T("马洛里", "Mallory"), other: T("早先的用户", "earlier user") };
  let pool, tb, poolBal, notes, pub, tag, lastSpent, triedFull = false, buggy = false;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("屏蔽池玩具：链上看到什么，钱包知道什么", "A shielded-pool toy: what the chain sees, what the wallets know")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn zc-a" data-a="shieldSam">${T("萨姆屏蔽 1 ZEC", "Sam shields 1 ZEC")}</button>
      <button type="button" class="demo-btn zc-a" data-a="pay">${T("萨姆私下付雷米 0.3 ZEC", "Sam pays Remi 0.3 ZEC privately")}</button>
      <button type="button" class="demo-btn zc-a" data-a="unshield">${T("雷米解除屏蔽 0.3 ZEC", "Remi unshields 0.3 ZEC")}</button>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn zc-a" data-a="double">${T("萨姆把同一张票据再花一次", "Sam spends the same note again")}</button>
      <button type="button" class="demo-btn zc-a" data-a="steal">${T("马洛里花萨姆的票据", "Mallory spends Sam's note")}</button>
      <button type="button" class="demo-btn zc-a" data-a="inflate">${T("马洛里付出比票据更多的钱", "Mallory pays out more than a note holds")}</button>
    </div>
    <div class="demo-block">
      <label class="demo-check"><input type="checkbox" class="zc-bug"> ${T("模拟一个不可靠的电路（就像 2022–2026 年的 Orchard）", "Simulate an unsound circuit (like Orchard, 2022–2026)")}</label>
      <div class="demo-btns">
        <button type="button" class="demo-btn zc-a" data-a="forge">${T("马洛里伪造一张 50 ZEC 票据", "Mallory forges a 50 ZEC note")}</button>
        <button type="button" class="demo-btn zc-a" data-a="cashout">${T("马洛里想把它取出池子", "Mallory tries to unshield it")}</button>
        <button type="button" class="demo-btn zc-a" data-a="reset">${T("重置", "Reset")}</button>
      </div>
    </div>
    <div class="zc-stats"></div>
    <div class="cmp">
      <div class="cmp-cell"><b>${T("链上看到的（公开）", "What the chain sees (public)")}</b><div class="demo-out-sm zc-pub"></div></div>
      <div class="cmp-cell hl"><b>${T("只有钱包知道的（隐藏）", "What only the wallets know (hidden)")}</b><div class="demo-out-sm zc-hid"></div></div>
    </div>
    <div class="demo-log zc-log"></div>
    <p class="demo-meta">${T("玩具模型：承诺用 sha256，公钥 pk = H(nsk)，没有真正的零知识证明——池子在明处检查证明本该证明的内容。金额单位：1 ZEC = 1 亿 zatoshi；手续费按 ZIP 317 取 10,000 zatoshi。", "Toy model: sha256 commitments, pk = H(nsk), no real zero-knowledge proof — the pool checks in the clear what the proof would prove. 1 ZEC = 100,000,000 zatoshis; fee 10,000 zatoshis per ZIP 317.")}</p>
    <p class="demo-tip">${T("试试：先屏蔽、再私下付款，对比左右两栏——链上只有废止符、两个承诺和手续费。然后逐个试三种攻击。最后勾上“不可靠的电路”，伪造一张票据：池子里看不出任何异样，直到马洛里想把钱取出来，公开的池余额（旋转门）才会拦住超出的部分。", "Try it: shield, then pay privately, and compare the two columns — the chain shows only a nullifier, two commitments and a fee. Try the three attacks. Then tick “unsound circuit” and forge a note: nothing inside the pool looks wrong until Mallory tries to take the money out, and the public pool balance (the turnstile) stops whatever exceeds it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".zc-log");

  const reset = () => {
    pool = Z.shieldedPool(); tb = { sam: 2n * ZAT, remi: 0n, mallory: 1n * ZAT }; poolBal = 0n; notes = []; pub = []; tag = 0; lastSpent = null;
    OTHERS.forEach((v, i) => { const note = Z.makeNote({ value: v, ownerPk: Z.shieldedKey("other-" + i).pk, tag: "other-" + i }); pool.deposit(note); notes.push({ who: "other", note, spent: false }); poolBal += v; });
    pub.push(T(`之前：6 笔屏蔽，公开可见的流入共 ${zec(poolBal)} ZEC`, `Earlier: 6 shieldings, ${zec(poolBal)} ZEC visibly entered the pool`));
    log.innerHTML = "";
  };
  const unspent = (who, min) => notes.filter((n) => n.who === who && !n.spent && n.note.value >= min).sort((a, b) => (b.note.value > a.note.value ? 1 : -1))[0];
  const add = (who, o) => notes.push({ who, note: { value: o.value, ownerPk: o.ownerPk, rho: o.rho, r: o.r }, spent: false });
  const whoOf = (pk) => Object.keys(K).find((k) => K[k].pk === pk) || "other";

  const act = (a) => {
    if (a === "reset") { reset(); render(); return; }
    if (a === "shieldSam") {
      const v = 1n * ZAT;
      if (tb.sam < v + FEE) { logLine(log, T("萨姆的透明余额不够了。", "Sam's transparent balance is too low."), "warn"); return; }
      tb.sam -= v + FEE; poolBal += v;
      const note = Z.makeNote({ value: v, ownerPk: K.sam.pk, tag: "sam-" + tag++ }), d = pool.deposit(note);
      notes.push({ who: "sam", note, spent: false });
      pub.push(T(`屏蔽：萨姆的透明地址 → 池子 +1.0000 ZEC（金额可见！）· 新承诺 ${E.short(d.commitment, 4)}`, `Shield: Sam's t-address → pool +1.0000 ZEC (amount visible!) · new commitment ${E.short(d.commitment, 4)}`));
      logLine(log, T("萨姆把 1 ZEC 放进屏蔽池。进池的金额和透明地址是公开的，之后的动作就看不见了。", "Sam moves 1 ZEC into the shielded pool. The amount and the transparent address going in are public; what happens next is not."), "ok");
    } else if (a === "pay") {
      const amt = 30000000n, n = unspent("sam", amt + FEE);
      if (!n) { logLine(log, T("萨姆没有足够大的票据——先屏蔽 1 ZEC。", "Sam has no note big enough — shield 1 ZEC first."), "warn"); return; }
      const res = pool.spend({ note: n.note, nsk: K.sam.nsk, outputs: [{ value: amt, ownerPk: K.remi.pk }, { value: n.note.value - amt - FEE, ownerPk: K.sam.pk }], fee: FEE });
      if (!res.ok) { logLine(log, "✗ " + res.reason, "bad"); return; }
      n.spent = true; lastSpent = n; poolBal -= FEE;
      res.hiddenView.outputs.forEach((o) => add(whoOf(o.ownerPk), o));
      pub.push(T(`屏蔽交易：废止符 ${E.short(res.publicView.nullifier, 4)} · 承诺 ${res.publicView.newCommitments.map((c) => E.short(c, 3)).join("、")} · 手续费 0.0001 ZEC · 锚点 ${E.short(res.publicView.root, 3)}`, `Shielded tx: nullifier ${E.short(res.publicView.nullifier, 4)} · commitments ${res.publicView.newCommitments.map((c) => E.short(c, 3)).join(", ")} · fee 0.0001 ZEC · anchor ${E.short(res.publicView.root, 3)}`));
      logLine(log, T(`✓ 证明通过的五项检查：在树中、所有权、未花过、非负、收支平衡。链上没有金额，没有萨姆，也没有雷米。`, `✓ The five checks the proof covers pass: in the tree, ownership, fresh nullifier, non-negative, balanced. No amount, no Sam, no Remi on chain.`), "ok");
    } else if (a === "unshield") {
      const amt = 30000000n, n = unspent("remi", amt);
      if (!n) { logLine(log, T("雷米还没有收到票据——先让萨姆付款。", "Remi has no note yet — let Sam pay first."), "warn"); return; }
      const out = amt - FEE; // Remi pays the fee out of the 0.3 ZEC
      if (poolBal < amt) { logLine(log, T("旋转门：池子的公开余额不够。", "Turnstile: the pool's public balance is too low."), "bad"); return; }
      const res = pool.spend({ note: n.note, nsk: K.remi.nsk, outputs: n.note.value > amt ? [{ value: n.note.value - amt, ownerPk: K.remi.pk }] : [], fee: amt });
      if (!res.ok) { logLine(log, "✗ " + res.reason, "bad"); return; }
      n.spent = true; poolBal -= amt; tb.remi += out;
      res.hiddenView.outputs.forEach((o) => add("remi", o));
      pub.push(T(`解除屏蔽：废止符 ${E.short(res.publicView.nullifier, 4)} · 池子 −0.3000 ZEC → 某透明地址收到 ${zec(out)} ZEC（金额可见！）`, `Unshield: nullifier ${E.short(res.publicView.nullifier, 4)} · pool −0.3000 ZEC → a t-address receives ${zec(out)} ZEC (amount visible!)`));
      logLine(log, T("离开屏蔽池的金额是公开的（valueBalance），但看不出它来自池里的哪张票据。", "Value leaving the pool is public (the valueBalance), but not which note it came from."), "ok");
    } else if (a === "double") {
      if (!lastSpent) { logLine(log, T("萨姆还没花过票据——先付款。", "Sam has not spent a note yet — pay first."), "warn"); return; }
      const res = pool.spend({ note: lastSpent.note, nsk: K.sam.nsk, outputs: [{ value: lastSpent.note.value - FEE, ownerPk: K.mallory.pk }], fee: FEE });
      logLine(log, res.ok ? "?!" : T(`✗ 拒绝：${res.reason === "nullifier already seen: double spend" ? "这个废止符已经出现过——双花" : res.reason}。同一张票据永远算出同一个废止符。`, `✗ Rejected: ${res.reason}. The same note always yields the same nullifier.`), res.ok ? "warn" : "bad");
    } else if (a === "steal") {
      const n = unspent("sam", 1n) || notes.find((x) => x.who === "sam");
      if (!n) { logLine(log, T("萨姆还没有票据——先屏蔽。", "Sam has no note yet — shield first."), "warn"); return; }
      const res = pool.spend({ note: n.note, nsk: K.mallory.nsk, outputs: [{ value: n.note.value - FEE, ownerPk: K.mallory.pk }], fee: FEE });
      logLine(log, res.ok ? "?!" : T(`✗ 拒绝：${res.reason === "spending key does not own the note" ? "花费密钥不拥有这张票据" : res.reason === "nullifier already seen: double spend" ? "这张票据已经花掉了" : res.reason}。马洛里知道承诺在树里，但没有萨姆的 nsk。`, `✗ Rejected: ${res.reason}. Mallory can see the commitment is in the tree, but lacks Sam's nsk.`), "bad");
    } else if (a === "inflate") {
      const own = unspent("mallory", 1n);
      if (!own) { // Mallory shields 0.5 ZEC first so there is a note to abuse
        const v = 50000000n; tb.mallory -= v + FEE; poolBal += v;
        const note = Z.makeNote({ value: v, ownerPk: K.mallory.pk, tag: "mallory-" + tag++ }), d = pool.deposit(note);
        notes.push({ who: "mallory", note, spent: false });
        pub.push(T(`屏蔽：马洛里的透明地址 → 池子 +0.5000 ZEC · 新承诺 ${E.short(d.commitment, 4)}`, `Shield: Mallory's t-address → pool +0.5000 ZEC · new commitment ${E.short(d.commitment, 4)}`));
      }
      const n = unspent("mallory", 1n);
      const res = pool.spend({ note: n.note, nsk: K.mallory.nsk, outputs: [{ value: n.note.value * 10n, ownerPk: K.mallory.pk }], fee: FEE });
      logLine(log, res.ok ? "?!" : T(`✗ 拒绝：收支不平衡（输入 ${zec(n.note.value)} ZEC ≠ 输出 ${zec(n.note.value * 10n)} + 手续费）。证明必须证明 Σ输入 = Σ输出 + 手续费。`, `✗ Rejected: ${res.reason}. The proof must show Σ in = Σ out + fee.`), "bad");
    } else if (a === "forge") {
      if (!buggy) { logLine(log, T("✗ 可靠的证明系统不会接受一张背后没有价值的票据。先勾上“不可靠的电路”。", "✗ A sound proof system never accepts a note with no value behind it. Tick “unsound circuit” first."), "bad"); return; }
      const note = Z.makeNote({ value: 50n * ZAT, ownerPk: K.mallory.pk, tag: "forged-" + tag++ }), d = pool.deposit(note);
      notes.push({ who: "mallory", note, spent: false, forged: true }); triedFull = false;
      pub.push(T(`屏蔽交易：废止符 0x…（伪造的证明被接受）· 新承诺 ${E.short(d.commitment, 4)}`, `Shielded tx: nullifier 0x… (a forged proof was accepted) · new commitment ${E.short(d.commitment, 4)}`));
      logLine(log, T("伪造的票据进了树。链上看，它和任何一个正常的输出承诺一模一样；公开的池余额没有变。", "The forged note is in the tree. On chain it looks exactly like any honest output commitment, and the public pool balance did not move."), "warn");
    } else if (a === "cashout") {
      const n = notes.find((x) => x.forged && !x.spent);
      if (!n) { logLine(log, T("马洛里没有伪造的票据可取。", "Mallory has no forged note to cash out."), "warn"); return; }
      if (!triedFull && poolBal < n.note.value) {
        triedFull = true;
        logLine(log, T(`✗ 旋转门拦下：池子公开余额只有 ${zec(poolBal)} ZEC，取出 ${zec(n.note.value)} ZEC 会让它变成负数（ZIP 209）。伪造出的“额外”部分永远出不了池子。再点一次：马洛里改为只取池子里现有的钱。`, `✗ Turnstile: the pool's public balance is only ${zec(poolBal)} ZEC; taking out ${zec(n.note.value)} ZEC would make it negative (ZIP 209). The excess can never leave the pool. Click again: Mallory now asks only for what the pool holds.`), "bad");
        return;
      }
      const want = poolBal < n.note.value ? poolBal : n.note.value;
      if (want <= FEE) { logLine(log, T("池子已经空了。", "The pool is already empty."), "warn"); return; }
      const res = pool.spend({ note: n.note, nsk: K.mallory.nsk, outputs: n.note.value > want ? [{ value: n.note.value - want, ownerPk: K.mallory.pk }] : [], fee: want });
      if (!res.ok) { logLine(log, "✗ " + res.reason, "bad"); return; }
      n.spent = true; poolBal -= want; tb.mallory += want - FEE;
      res.hiddenView.outputs.forEach((o) => { add("mallory", o); notes[notes.length - 1].forged = true; });
      pub.push(T(`解除屏蔽：池子 −${zec(want)} ZEC → 某透明地址`, `Unshield: pool −${zec(want)} ZEC → a t-address`));
      logLine(log, T(`取出了 ${zec(want)} ZEC——全是诚实用户放进来的真钱。旋转门把损失封顶在池子余额，却挡不住盗取：票据总额现在远大于池余额，留在池里的人将取不出钱。所以 2026 年要把所有人经旋转门迁出 Orchard，以此核对供应量。`, `${zec(want)} ZEC came out — all of it real money that honest users put in. The turnstile caps the damage at the pool's balance but cannot stop the theft: the notes now far exceed the pool, and whoever is still inside cannot withdraw. That is why in 2026 everyone was moved out of Orchard through the turnstile, to check the supply.`), "bad");
    }
    render();
  };

  const render = () => {
    const live = notes.filter((n) => !n.spent);
    const hidden = live.reduce((s, n) => s + n.note.value, 0n);
    $(".zc-stats").innerHTML = stats([
      [T("树中承诺数（匿名集）", "Commitments in the tree (anonymity set)"), String(pool.commitments().length), "acc"],
      [T("已公开的废止符", "Nullifiers published"), String(pool.nullifiers().length)],
      [T("池子公开余额（旋转门）", "Pool balance, public (turnstile)"), zec(poolBal) + " ZEC"],
      [T("未花票据总额（没人看得见）", "Unspent notes in total (nobody sees this)"), zec(hidden) + " ZEC", hidden > poolBal ? "neg" : "pos"],
      [T("透明余额 萨姆 / 雷米 / 马洛里", "t-balances Sam / Remi / Mallory"), `${zec(tb.sam)} / ${zec(tb.remi)} / ${zec(tb.mallory)}`],
    ]);
    $(".zc-pub").innerHTML = pub.slice(-6).map((p) => `<div>${p}</div>`).join("");
    $(".zc-hid").innerHTML = notes.slice(-8).map((n) => `<div${n.spent ? ' style="opacity:.45"' : ""}>${NAME[n.who]} · ${zec(n.note.value)} ZEC · cm ${E.short(Z.noteCommit(n.note), 3)}${n.spent ? T(" · 已花", " · spent") : ""}${n.forged ? T(" · 伪造", " · forged") : ""}</div>`).join("")
      + (hidden > poolBal ? `<div class="demo-warn" style="margin-top:6px">${T(`票据比池子多出 ${zec(hidden - poolBal)} ZEC：凭空造出的钱藏在里面，从链上看不出来。`, `Notes exceed the pool by ${zec(hidden - poolBal)} ZEC: counterfeit hides inside, invisible from the chain.`)}</div>` : "");
  };

  root.querySelectorAll(".zc-a").forEach((b) => b.addEventListener("click", () => act(b.dataset.a)));
  $(".zc-bug").addEventListener("change", (e) => { buggy = e.target.checked; logLine(log, buggy ? T("电路现在有漏洞：某种畸形的证明会被接受。", "The circuit now has a flaw: some malformed proofs are accepted.") : T("电路已修复。", "The circuit is fixed."), buggy ? "warn" : "ok"); });
  reset(); act("shieldSam");
}
