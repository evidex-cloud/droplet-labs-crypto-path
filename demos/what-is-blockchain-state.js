// what-is-blockchain-state — a toy state machine σ' = Υ(σ, T) stepping through Harbor's first transactions.
// Signatures are REAL (EIP-191 personal_sign with the cast's public teaching keys, recovered with ecrecover);
// the ledger itself is a toy: balances + nonces only, fees ignored. Three of five transactions are rejected by the rules.
import * as E from "./_eth.js";
import { stepper, bindStepper, tex } from "./_viz.js";

const remi = E.cast("remi"), sam = E.cast("sam"), mallory = E.cast("mallory");
const WHO = { [remi.address]: "Remi", [sam.address]: "Sam", [mallory.address]: "Mallory" };
const NAME_ZH = { Remi: "雷米", Sam: "萨姆", Mallory: "马洛里" };
// the message every transaction signs (EIP-191); the network would sign an RLP-encoded transaction instead (stage 4)
const msgOf = (t) => `Harbor toy tx | from ${t.from} | to ${t.to} | ${t.amount} ${t.asset} | nonce ${t.nonce}`;

function buildTxs() {
  const mk = (from, to, amount, asset, nonce, signer, note) => {
    const t = { from: from.address, to: to.address, amount, asset, nonce };
    const s = E.signMessage(msgOf(t), signer.key);
    return { ...t, sig: s.sig, signerName: WHO[signer.address], note };
  };
  const t1 = mk(sam, remi, 25, "USDC", 0, sam, "pass");
  return [
    t1,
    mk(mallory, remi, 50, "USDC", 0, mallory, "overspend"),
    mk(sam, mallory, 75, "USDC", 1, mallory, "forged"),
    mk(remi, sam, 0.005, "ETH", 0, remi, "thanks"),
    { ...t1, note: "replay" }, // byte-for-byte copy of transaction 1
  ];
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const nm = (addr) => (en ? WHO[addr] : NAME_ZH[WHO[addr]]);
  const txs = buildTxs();
  const S0 = {
    [sam.address]: { USDC: 100, ETH: 0.01, nonce: 0 },
    [remi.address]: { USDC: 0, ETH: 0.02, nonce: 0 },
    [mallory.address]: { USDC: 10, ETH: 0, nonce: 0 },
  };
  const clone = (s) => JSON.parse(JSON.stringify(s));
  // Υ: check signature, nonce, balance; apply or reject (fees ignored in this toy)
  const upsilon = (state, t) => {
    const recovered = E.recoverAddress(E.hashMessage(msgOf(t)), t.sig);
    const acct = state[t.from];
    const checks = [
      [T("签名属于付款账户", "signature belongs to the sender"), recovered === t.from, T(`恢复出的签名者：${nm(recovered)} ${E.short(recovered, 4)}`, `recovered signer: ${nm(recovered)} ${E.short(recovered, 4)}`)],
      [T("nonce 是下一个未用序号", "nonce is the next unused one"), t.nonce === acct.nonce, T(`交易 nonce ${t.nonce}，账户下一个 ${acct.nonce}`, `tx nonce ${t.nonce}, account expects ${acct.nonce}`)],
      [T("余额足够", "balance is enough"), acct[t.asset] >= t.amount - 1e-12, T(`需要 ${t.amount} ${t.asset}，现有 ${+acct[t.asset].toFixed(6)}`, `needs ${t.amount} ${t.asset}, has ${+acct[t.asset].toFixed(6)}`)],
    ];
    const ok = checks.every((c) => c[1]);
    const next = clone(state);
    if (ok) { next[t.from][t.asset] = +(next[t.from][t.asset] - t.amount).toFixed(9); next[t.to][t.asset] = +(next[t.to][t.asset] + t.amount).toFixed(9); next[t.from].nonce++; }
    return { ok, checks, next, recovered };
  };
  // precompute σ0 … σ5
  const states = [clone(S0)], results = [];
  for (const t of txs) { const r = upsilon(states[states.length - 1], t); results.push(r); states.push(r.next); }

  const STORY = {
    pass: T("萨姆买抢先体验通行证：付 25 USDC 给雷米。", "Sam buys the early-access pass: 25 USDC to Remi."),
    overspend: T("马洛里只有 10 USDC，却想付 50。", "Mallory holds 10 USDC but tries to pay 50."),
    forged: T("马洛里写了一笔“萨姆付给马洛里 75 USDC”，用马洛里自己的私钥签名。", "Mallory writes “Sam pays Mallory 75 USDC” and signs it with Mallory's own key."),
    thanks: T("雷米回赠萨姆 0.005 ETH 作为答谢。", "Remi sends Sam 0.005 ETH as a thank-you."),
    replay: T("马洛里把第 1 笔交易原封不动地再广播一次（重放）。", "Mallory rebroadcasts transaction 1, byte for byte (a replay)."),
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一台小小的状态机：σ′ = Υ(σ, T)", "A tiny state machine: σ′ = Υ(σ, T)")}</div>
    ${stepper("wbs-st", txs.length + 1, lang)}
    <div class="demo-block wbs-tx"></div>
    <div class="demo-block wbs-table"></div>
    <p class="demo-meta">${T("签名是真的（EIP-191，用公开的教学密钥签署并用 ecrecover 恢复）——教学密钥，公开可见，切勿存入资金。账本是玩具：只有余额和 nonce，忽略手续费。", "Signatures are real (EIP-191, signed with public teaching keys and recovered with ecrecover) — teaching keys, public, never fund them. The ledger is a toy: balances and nonces only, fees ignored.")}</p>
    <p class="demo-tip">${T("看什么：Υ 对每笔交易都做同样的三项检查。第 2、3、5 步被拒绝时，状态表一格都没变；被接受时，转出和转入的数额正好相等。", "What to notice: Υ runs the same three checks on every transaction. When steps 2, 3 and 5 are rejected, not one cell of the state changes; when a transaction is accepted, what leaves one account arrives in another.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const table = (before, after) => {
    const rows = [sam.address, remi.address, mallory.address].map((a) => {
      const cell = (k, fmt) => { const b = before[a][k], x = after[a][k]; const ch = b !== x; return `<td${ch ? ' class="hl"' : ""}>${fmt(x)}${ch ? ` <small>(${fmt(b)} →)</small>` : ""}</td>`; };
      return `<tr><td><b>${nm(a)}</b> <small><code>${E.short(a, 3)}</code></small></td>${cell("USDC", (v) => String(+v.toFixed(2)))}${cell("ETH", (v) => String(+v.toFixed(6)))}${cell("nonce", String)}</tr>`;
    }).join("");
    return `<table><thead><tr><th>${T("账户", "Account")}</th><th>USDC</th><th>ETH</th><th>nonce</th></tr></thead><tbody>${rows}</tbody></table>`;
  };

  bindStepper(root, "wbs-st", txs.length + 1, (i) => {
    if (i === 0) {
      $(".wbs-tx").innerHTML = `<div class="scn"><div class="scn-q">${T("初始状态 σ₀（全课通用的示意余额）：萨姆有 100 USDC 和 0.01 ETH，雷米有 0.02 ETH，马洛里有 10 USDC。按“下一步”依次应用五笔交易。", "Initial state σ₀ (the course's illustrative balances): Sam holds 100 USDC and 0.01 ETH, Remi 0.02 ETH, Mallory 10 USDC. Press Next to apply five transactions in order.")}</div></div>`;
      $(".wbs-table").innerHTML = table(states[0], states[0]);
      return;
    }
    const t = txs[i - 1], r = results[i - 1];
    $(".wbs-tx").innerHTML = `<div class="scn">
      <div class="scn-q"><b>T${i}</b> · ${STORY[t.note]}</div>
      <div class="kv"><span class="k">${T("内容", "Says")}</span><span class="v">${nm(t.from)} → ${nm(t.to)} · ${t.amount} ${t.asset} · nonce ${t.nonce}</span>
      <span class="k">${T("签名", "Signature")}</span><span class="v"><code>${E.short(t.sig, 10)}</code></span></div>
      <div class="demo-log" style="margin-top:8px">${r.checks.map(([label, pass, detail]) => `<div class="${pass ? "ok" : "bad"}">${pass ? "✓" : "✗"} ${label} — <small>${detail}</small></div>`).join("")}</div>
      <div class="scn-meta">${r.ok ? `<span class="pill ok">${T("有效：状态已更新", "valid: state updated")}</span>` : `<span class="pill bad">${T("无效：状态不变", "invalid: state unchanged")}</span>`}</div>
      <div class="demo-math">${tex(String.raw`\sigma_{${i}} = \Upsilon(\sigma_{${i - 1}},\, T_{${i}})${r.ok ? "" : String.raw` = \sigma_{${i - 1}}`}`, true)}</div>
    </div>`;
    $(".wbs-table").innerHTML = table(states[i - 1], states[i]);
  });
}
