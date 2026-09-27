// proof-of-personhood-nullifier — scoped nullifiers with real Keccak-256 and a real Merkle registry of identity commitments.
// id = keccak256("id" ‖ sk) is a leaf; nf = keccak256(sk ‖ scope). The zero-knowledge proof step is SIMULATED (labelled);
// the Merkle inclusion proof and every hash are computed for real. Teaching keys — public, never use them.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const PEOPLE = [
  ["sam", "萨姆", "Sam"], ["remi", "雷米", "Remi"], ["mallory", "马洛里", "Mallory"],
  ["player-1", "玩家 1", "Player 1"], ["player-2", "玩家 2", "Player 2"], ["player-3", "玩家 3", "Player 3"],
  ["player-4", "玩家 4", "Player 4"], ["player-5", "玩家 5", "Player 5"],
];
const SCOPES = [["harbor.cup/season-4", "杯赛 · 第 4 赛季", "Cup · season 4"], ["harbor.airdrop/season-2", "空投 · 第 2 赛季", "Airdrop · season 2"], ["harbor.grants/round-1", "资助 · 第 1 轮", "Grants · round 1"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const secrets = Object.fromEntries(PEOPLE.map(([k]) => [k, E.bigToBytes(E.demoKey(`crypto-path:${k}-personhood`))]));
  const idOf = (sk) => E.keccak256(E.concat(E.utf8("id"), sk));
  const leaves = PEOPLE.map(([k]) => idOf(secrets[k]));
  const tree = E.merkleBuild(leaves);
  const rootHex = E.hex0x(tree.root);
  let person = "sam", scope = SCOPES[0][0];
  const used = Object.fromEntries(SCOPES.map(([s]) => [s, new Set()]));
  const nfOf = (sk, sc, unscoped) => E.keccakHex(unscoped ? sk : E.concat(sk, E.utf8(sc)));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("带作用域的废止符：同一个人，一个作用域一次", "Scoped nullifiers: one person, once per scope")}</div>
    <div class="demo-row"><span class="demo-label">${T("谁来操作", "Who acts")}</span>
      ${seg("pn-who", [["sam", T("萨姆", "Sam")], ["remi", T("雷米", "Remi")], ["mallory", T("马洛里", "Mallory")], ["bot", T("马洛里的机器人 #17", "Mallory's bot #17")]], person)}</div>
    <div class="demo-row"><span class="demo-label">${T("作用域（应用 + 动作）", "Scope (app + action)")}</span>
      ${seg("pn-scope", SCOPES.map(([s, z, e]) => [s, T(z, e)]), scope)}</div>
    <label class="demo-check"><input type="checkbox" class="pn-unscoped"> ${T("坏设计：不带作用域的废止符 nf = H(sk)", "Bad design: unscoped nullifier nf = H(sk)")}</label>
    <div class="demo-btns"><button type="button" class="demo-btn on pn-go">${T("提交（生成证明并交给 Harbor 合约）", "Submit (prove and send to Harbor's contract)")}</button><button type="button" class="demo-btn pn-reset">${T("清空已用集合", "Clear used sets")}</button></div>
    <div class="pn-stats"></div>
    <div class="pn-math"></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("合约看到的（公开输入）", "What the contract sees (public inputs)")}</div><div class="demo-out pn-public"></div></div>
      <div class="demo-block"><div class="demo-label">${T("留在钱包里的（私密输入）", "What stays in the wallet (private inputs)")}</div><div class="demo-out pn-private"></div></div>
    </div>
    <div class="demo-label">${T("同一个人在三个作用域里的废止符", "The same person's nullifier in all three scopes")}</div>
    <div class="demo-out pn-link"></div>
    <div class="demo-log pn-log"></div>
    <p class="demo-meta">${T("登记表：8 个已验证的真人（马洛里也是其中之一），叶子 id = keccak256(\"id\" ‖ sk)，根 ", "Registry: 8 verified humans (Mallory is one of them), leaves id = keccak256(\"id\" ‖ sk), root ")}<code>${E.short(rootHex, 6)}</code>${T("。哈希和 Merkle 证明是真实计算的；零知识证明这一步是模拟的。教学密钥——公开的，切勿使用。", ". Hashes and the Merkle proof are computed for real; the zero-knowledge proof step is simulated. Teaching keys — public, never use them.")}</p>
    <p class="demo-tip">${T("试试：让萨姆在“杯赛 · 第 4 赛季”提交两次——第二次撞上已用集合。换个作用域再提交：新的废止符，合约认不出是同一个人。勾上“坏设计”：三个作用域的废止符变成同一个值，谁都能把萨姆的行动串起来。再试试马洛里的机器人：它不在登记表里，连成员证明都给不出。", "Try it: submit as Sam in “Cup · season 4” twice — the second one hits the used set. Switch scope and submit: a fresh nullifier the contract cannot link to Sam. Tick “bad design”: all three scopes give the same value, so anyone can link Sam's actions. Then try Mallory's bot: it is not in the registry and cannot even produce a membership proof.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const unscopedEl = $(".pn-unscoped"), logEl = $(".pn-log");
  const nameOf = (k) => { const p = PEOPLE.find((x) => x[0] === k); return p ? T(p[1], p[2]) : T("机器人 #17", "bot #17"); };
  const scopeName = (s) => { const x = SCOPES.find((y) => y[0] === s); return T(x[1], x[2]); };
  const draw = () => {
    const uns = unscopedEl.checked;
    if (person === "bot") {
      $(".pn-stats").innerHTML = stats([[T("登记表里的叶子", "Leaf in the registry"), T("没有", "none"), "neg"], [T("成员证明", "Membership proof"), T("无法生成", "cannot be made"), "neg"]]);
      $(".pn-math").innerHTML = mathLine(String.raw`\text{${T("没有 sk 就没有叶子", "no registered sk")}} \Rightarrow \text{${T("没有证明", "no proof")}} \Rightarrow \text{${T("没有废止符", "no nullifier")}}`);
      $(".pn-public").innerHTML = esc(T("（没有可以提交的东西）", "(nothing to submit)"));
      $(".pn-private").innerHTML = esc(T("机器人没有经过唯一性检查，登记表里没有它的承诺。", "The bot never passed a uniqueness check, so no commitment of its own is in the registry."));
      $(".pn-link").innerHTML = "—";
      return;
    }
    const i = PEOPLE.findIndex((x) => x[0] === person), sk = secrets[person];
    const proof = E.merkleProofFor(tree, i), ok = E.merkleVerify(leaves[i], proof, tree.root);
    const nf = nfOf(sk, scope, uns);
    $(".pn-stats").innerHTML = stats([
      [T("叶子序号（私密）", "Leaf index (private)"), String(i)],
      [T("Merkle 证明", "Merkle proof"), `${proof.length} ${T("个哈希", "hashes")} · ${ok ? T("验证通过", "verifies") : T("失败", "fails")}`, ok ? "pos" : "neg"],
      [T("这个作用域里已用", "Already used in this scope"), used[scope].has(nf) ? T("是——会被拒", "yes — will be rejected") : T("否", "no"), used[scope].has(nf) ? "neg" : "pos"],
    ]);
    $(".pn-math").innerHTML = uns
      ? mathLine(String.raw`\begin{aligned} \text{nf} &= H(\mathsf{sk}) = \texttt{${E.short(nf, 4)}} \\ & \text{${T("（每个应用都一样！）", "(the same in every app!)")}} \end{aligned}`)
      : mathLine(String.raw`\begin{aligned} \text{nf} &= H(\mathsf{sk} \,\|\, \text{${scope}}) \\ &= \texttt{${E.short(nf, 4)}} \end{aligned}`);
    $(".pn-public").innerHTML = `root = <code>${E.short(rootHex, 6)}</code><br>scope = <code>${esc(scope)}</code><br>nf = <code>${E.short(nf, 6)}</code><br>${T("钱包", "wallet")} = <code>${E.short(E.cast(person).address, 4)}</code><br>π = <span class="tag hl">${T("零知识证明（模拟）", "ZK proof (simulated)")}</span>`;
    $(".pn-private").innerHTML = `sk = <code>${E.short(E.hex0x(sk), 4)}</code><br>${T("叶子", "leaf")} #${i} = <code>${E.short(E.hex0x(leaves[i]), 4)}</code><br>${T("路径", "path")}: ${proof.map((p) => `<code>${E.short(E.hex0x(p), 2)}</code>`).join(" ")}`;
    const all = SCOPES.map(([s]) => nfOf(sk, s, uns));
    const same = new Set(all).size === 1;
    $(".pn-link").innerHTML = SCOPES.map(([s], k) => `${esc(scopeName(s))}: <code>${E.short(all[k], 4)}</code>`).join("<br>") +
      `<br><span class="tag ${same ? "bad" : "ok"}">${same ? T("三个值相同：可以关联", "all three equal: linkable") : T("三个值互不相关：无法关联", "three unrelated values: unlinkable")}</span>`;
  };
  const log = (html, cls) => { if (logEl.children.length === 1 && !logEl.firstChild.className) logEl.innerHTML = ""; const d = root.ownerDocument.createElement("div"); d.className = cls; d.innerHTML = html; logEl.appendChild(d); while (logEl.children.length > 8) logEl.removeChild(logEl.firstChild); };
  $(".pn-go").addEventListener("click", () => {
    if (person === "bot") { log(`${esc(nameOf("bot"))} → ${esc(scopeName(scope))}: ${T("拒绝——给不出登记表成员证明", "rejected — no registry membership proof")}`, "bad"); draw(); return; }
    const nf = nfOf(secrets[person], scope, unscopedEl.checked);
    if (used[scope].has(nf)) log(`${esc(nameOf(person))} → ${esc(scopeName(scope))}: nf <code>${E.short(nf, 4)}</code> ${T("已用过——拒绝", "already used — rejected")}`, "bad");
    else { used[scope].add(nf); log(`${esc(nameOf(person))} → ${esc(scopeName(scope))}: nf <code>${E.short(nf, 4)}</code> ${T("新的——接受并记入已用集合", "fresh — accepted and recorded")}`, "ok"); }
    draw();
  });
  const hint = () => { logEl.innerHTML = `<div>${T("按“提交”把第一份证明交给 Harbor 的合约。", "Press “Submit” to send a first proof to Harbor's contract.")}</div>`; };
  $(".pn-reset").addEventListener("click", () => { for (const s of Object.keys(used)) used[s].clear(); hint(); draw(); });
  hint();
  unscopedEl.addEventListener("change", draw);
  onSeg(root, "pn-who", (v) => { person = v; draw(); });
  onSeg(root, "pn-scope", (v) => { scope = v; draw(); });
  draw();
}
