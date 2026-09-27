// confidential-compute-tally — an encrypted poll with additively homomorphic encryption (exponential ElGamal on the real
// secp256k1 curve): Enc(v) = (rG, vG + rK). Anyone can add ciphertexts; only the three key holders together can decrypt the
// TOTAL (each publishes k_i·C1), and nobody ever decrypts a single vote. It adds only — FHE also multiplies. Small tallies only
// (decryption searches for the small number m with M = mG). Teaching keys — public, never fund them.
import * as E from "./_eth.js";
import { stats, mathLine, esc } from "./_viz.js";

const VOTERS = 6;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const HOLD = [T("雷米", "Remi"), T("萨姆", "Sam"), T("理事 3", "Council 3")];
  const PLAYERS = [T("萨姆", "Sam"), T("玩家 2", "Player 2"), T("玩家 3", "Player 3"), T("玩家 4", "Player 4"), T("玩家 5", "Player 5"), T("玩家 6", "Player 6")];
  const votes = [1, 0, 1, 1, 0, 1], holders = [true, true, true];
  const ks = [0, 1, 2].map((i) => E.demoKey("crypto-path:tally-" + (i + 1)));
  const K = [0, 1, 2].map((i) => E.pointMul(ks[i])).reduce((a, b) => E.pointAddFast(a, b)); // joint public key, from public shares
  const cache = {};
  const enc = (i, v) => { // reproducible randomness per (voter, vote, round) so the demo is deterministic
    const key = `${i}:${v}:${round}`;
    if (!cache[key]) { const r = E.demoKey(`crypto-path:vote-r-${round}-${i}-${v}`); cache[key] = { C1: E.pointMul(r), C2: E.pointAddFast(v ? E.G : E.INF, E.pointMul(r, K)) }; }
    return cache[key];
  };
  let round = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("加密投票：只解密总数，不解密任何一票", "An encrypted poll: decrypt the total, never a single vote")}</div>
    <p class="demo-meta">${T("Harbor DAO 的温度测试：“金库要不要为 Harbor 杯出奖金？”勾选 = 赞成。", "Harbor DAO temperature check: “Should the treasury fund a Harbor Cup prize?” Ticked = yes.")}</p>
    <div class="demo-block">${PLAYERS.map((p, i) => `<label class="demo-check"><input type="checkbox" class="ct-v" data-i="${i}"${votes[i] ? " checked" : ""}> ${p}</label>`).join(" ")}</div>
    <div class="demo-block"><span class="demo-label">${T("哪几位密钥持有人愿意参与解密？", "Which key holders join the decryption?")}</span>
      ${HOLD.map((h, i) => `<label class="demo-check"><input type="checkbox" class="ct-k" data-i="${i}" checked> ${h}</label>`).join(" ")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn ct-re">${T("重新加密（新的随机数）", "Re-encrypt (fresh randomness)")}</button></div>
    <div class="demo-out-sm ct-cts"></div>
    <div class="ct-stats"></div>
    <div class="ct-math"></div>
    <p class="demo-tip">${T("看什么：同一张票每次重新加密都变成完全不同的密文，所以没人能看出谁投了什么；把密文加起来（点加法）就得到对总数的加密。取消一位密钥持有人，剩下两人的部分解密拼不出总数——这就是 Zama 等 FHE 系统用门限委员会保管解密密钥的原因。", "What to notice: re-encrypting the same vote gives an unrelated ciphertext, so nobody can see who voted what; adding ciphertexts (point addition) gives an encryption of the total. Untick one key holder and the other two partial decryptions cannot recover the total — which is why FHE systems such as Zama keep the decryption key with a threshold committee.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const cts = votes.map((v, i) => enc(i, v));
    const C1 = cts.reduce((a, c) => E.pointAddFast(a, c.C1), E.INF), C2 = cts.reduce((a, c) => E.pointAddFast(a, c.C2), E.INF);
    $(".ct-cts").innerHTML = cts.map((c, i) => `<div>${esc(PLAYERS[i])}: (${E.short(E.pointHex(c.C1), 4)}, ${E.short(E.pointHex(c.C2), 4)})</div>`).join("")
      + `<div><b>${T("链上求和", "sum on chain")}</b>: (${E.short(E.pointHex(C1), 4)}, ${E.short(E.pointHex(C2), 4)})</div>`;
    // partial decryptions D_i = k_i·C1, M = C2 − Σ D_i = m·G
    let M = C2;
    holders.forEach((on, i) => { if (on) M = E.pointAddFast(M, E.pointNeg(E.pointMul(ks[i], C1))); });
    let acc = E.INF, found = -1;
    for (let m = 0; m <= VOTERS; m++) { if (E.pointEq(acc, M)) { found = m; break; } acc = E.pointAddFast(acc, E.G); }
    const nh = holders.filter(Boolean).length, truth = votes.reduce((a, b) => a + b, 0);
    $(".ct-stats").innerHTML = stats([
      [T("参与解密的持钥人", "Key holders decrypting"), `${nh} / 3`, nh === 3 ? "pos" : "neg"],
      [T("解出的赞成票总数", "Decrypted yes total"), found >= 0 ? `${found} / ${VOTERS}` : T("找不到——仍是噪声", "none found — still noise"), found === truth ? "pos" : "neg"],
      [T("单张票被解密过吗？", "Any single vote decrypted?"), T("没有", "no"), "pos"],
    ]);
    $(".ct-math").innerHTML = mathLine(String.raw`\sum_i (r_iG,\ v_iG + r_iK) = \mathrm{Enc}\big(\textstyle\sum_i v_i\big)`) + mathLine(String.raw`M = C_2 - \sum_{j} k_j C_1 = ${found >= 0 ? found : "?"}\,G`);
  };
  root.querySelectorAll(".ct-v").forEach((el) => el.addEventListener("change", () => { votes[+el.dataset.i] = el.checked ? 1 : 0; draw(); }));
  root.querySelectorAll(".ct-k").forEach((el) => el.addEventListener("change", () => { holders[+el.dataset.i] = el.checked; draw(); }));
  $(".ct-re").addEventListener("click", () => { round++; draw(); });
  draw();
}
