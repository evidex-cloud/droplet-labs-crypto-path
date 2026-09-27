// near — access-key simulator for sam.near. A full-access key and a function-call key scoped to game.harbor.near
// (receiver, method list, gas allowance). Each action is checked with NEAR's function-call-key rules and signed with a
// real ed25519 teaching key (over a simplified summary, not NEAR's Borsh bytes). The chain is simulated, no network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

const PRICE = 0.0001; // NEAR per Tgas, the protocol floor
const GAME = "game.harbor.near";
const ACTIONS = [
  { id: "trim", kind: "call", receiver: GAME, method: "trim_sail", tgas: 5, deposit: 0 },
  { id: "move", kind: "call", receiver: GAME, method: "move_boat", tgas: 8, deposit: 0 },
  { id: "sell", kind: "call", receiver: GAME, method: "sell_boat", tgas: 10, deposit: 1e-24 },
  { id: "ft", kind: "call", receiver: "token.harbor.near", method: "ft_transfer", tgas: 10, deposit: 1e-24 },
  { id: "send", kind: "transfer", receiver: "mallory.near", amount: 5 },
  { id: "addkey", kind: "addkey", receiver: "sam.near" },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fakSeed = E.sha256(E.utf8("crypto-path:sam-near-full-access")), fckSeed = E.sha256(E.utf8("crypto-path:sam-near-game-key"));
  const pk = (seed) => "ed25519:" + E.base58Encode(E.ed25519PublicKey(seed));
  const fakPub = pk(fakSeed), fckPub = pk(fckSeed);
  let signer = "fck", restrict = "yes", vals = {}, st;
  const label = (a) => ({
    trim: T("调用 trim_sail（5 Tgas）", "call trim_sail (5 Tgas)"),
    move: T("调用 move_boat（8 Tgas）", "call move_boat (8 Tgas)"),
    sell: T("调用 sell_boat（附 1 yocto）", "call sell_boat (1 yocto attached)"),
    ft: T("在 token.harbor.near 上 ft_transfer", "ft_transfer on token.harbor.near"),
    send: T("转 5 NEAR 给 mallory.near", "send 5 NEAR to mallory.near"),
    addkey: T("给马洛里加一把全权密钥", "add a full-access key for Mallory"),
  })[a.id];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("sam.near 的两把钥匙：全权密钥 vs 函数调用密钥（模拟，无网络）", "sam.near's two keys: full access vs function call (simulated, no network)")}</div>
    <div class="demo-grid">
      ${slider("nk-allow", T("游戏密钥的 Gas 额度（NEAR）", "Game key gas allowance (NEAR)"), 0.05, 1, 0.05, 0.25)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("用哪把钥匙签名", "Signing key")}</span>
      ${seg("nk-signer", [["fck", T("游戏密钥（函数调用）", "game key (function call)")], ["fak", T("钱包密钥（全权）", "wallet key (full access)")]], signer)}</div>
    <div class="demo-row"><span class="demo-label">${T("方法白名单", "Method list")}</span>
      ${seg("nk-restrict", [["yes", "trim_sail, move_boat"], ["no", T("空（该合约的任意方法）", "empty (any method of that contract)")]], restrict)}</div>
    <div class="demo-btns">${ACTIONS.map((a) => `<button type="button" class="demo-btn nk-act" data-act="${a.id}">${label(a)}</button>`).join("")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on nk-spam">${T("马洛里偷走游戏密钥并狂刷", "Mallory steals the game key and spams it")}</button><button type="button" class="demo-btn nk-reset">${T("重置", "Reset")}</button></div>
    <div class="nk-stats"></div>
    <div class="nk-math"></div>
    <div class="demo-log nk-log"></div>
    <p class="demo-meta">${T("全权密钥", "Full-access key")}: <code>${E.short(fakPub, 8)}</code> · ${T("游戏密钥", "Game key")}: <code>${E.short(fckPub, 8)}</code> · ${T("教学密钥——公开，切勿充值", "teaching keys — public, never fund them")}</p>
    <p class="demo-tip">${T("试试：用游戏密钥点每个按钮，看哪些被拒、为什么；再点“马洛里狂刷”——损失被额度封顶。然后换成钱包密钥：一切都能做，所以钱包必须逐笔确认。", "Try it: press every button with the game key and read why each one passes or fails; then let Mallory spam the stolen key — the loss stops at the allowance. Switch to the wallet key: everything works, which is exactly why a wallet must confirm each action.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".nk-log");
  const reset = () => { st = { allowance: vals["nk-allow"], balance: 10, calls: 0, burned: 0, rebate: 0, mallory: 0 }; log.innerHTML = ""; };

  // NEAR's function-call-key rules, in order
  const check = (a, key) => {
    if (a.kind === "transfer" && a.amount > st.balance) return { ok: false, why: T("余额不足", "insufficient balance") };
    if (key === "fak") return { ok: true, why: T("全权密钥：什么都能做（钱包应当逐笔确认）", "full-access key: anything goes (the wallet should confirm)") };
    if (a.kind !== "call") return { ok: false, why: T("函数调用密钥只能发 FunctionCall，不能转账、不能加密钥", "a function-call key can only send FunctionCall actions — no transfers, no key changes") };
    if (a.receiver !== GAME) return { ok: false, why: T(`接收方必须是 ${GAME}`, `receiver must be ${GAME}`) };
    if (restrict === "yes" && !["trim_sail", "move_boat"].includes(a.method)) return { ok: false, why: T(`${a.method} 不在方法白名单里`, `${a.method} is not in the method list`) };
    if (a.deposit > 0) return { ok: false, why: T("函数调用密钥不能附带存款——连 1 yoctoNEAR 也不行", "a function-call key cannot attach a deposit — not even 1 yoctoNEAR") };
    const cost = a.tgas * PRICE;
    if (cost > st.allowance + 1e-12) return { ok: false, why: T(`额度不足：还剩 ${st.allowance.toFixed(4)} NEAR，需要 ${cost.toFixed(4)}`, `allowance exhausted: ${st.allowance.toFixed(4)} NEAR left, ${cost.toFixed(4)} needed`) };
    return { ok: true, why: T("符合：接收方、方法、无存款、额度够", "fits: receiver, method, no deposit, allowance") };
  };
  const apply = (a, key, quiet) => {
    const c = check(a, key);
    const summary = JSON.stringify({ signer: "sam.near", key: key === "fak" ? fakPub : fckPub, receiver: a.receiver, action: a.method || a.kind });
    let sigTxt = "";
    if (!quiet) { const sig = E.ed25519Sign(E.sha256(E.utf8(summary)), key === "fak" ? fakSeed : fckSeed); sigTxt = ` · sig ${E.short(E.hex0x(sig), 5)}`; }
    if (!c.ok) { if (!quiet) logLine(log, `✗ ${label(a)} — ${c.why}${sigTxt}`, "bad"); return false; }
    if (a.kind === "call") {
      const cost = a.tgas * PRICE;
      st.balance -= cost + a.deposit; st.burned += cost; st.rebate += 0.3 * cost; st.calls++;
      if (key === "fck") st.allowance = Math.max(0, Math.round((st.allowance - cost) * 1e12) / 1e12);
    } else if (a.kind === "transfer") { st.balance -= a.amount; st.mallory += a.amount; }
    if (!quiet) logLine(log, `✓ ${label(a)} — ${c.why}${sigTxt}`, key === "fak" && a.kind !== "call" ? "warn" : "ok");
    return true;
  };
  const draw = () => {
    $(".nk-stats").innerHTML = stats([
      [T("游戏密钥剩余额度", "Game-key allowance left"), `${st.allowance.toFixed(4)} NEAR`, st.allowance < 0.001 ? "neg" : "acc"],
      [T("sam.near 余额", "sam.near balance"), `${st.balance.toFixed(4)} NEAR`],
      [T("成功调用", "Successful calls"), String(st.calls)],
      [T("燃烧的 Gas", "Gas burned"), `${st.burned.toFixed(4)} NEAR`],
      [T("合约分到 30%", "Contract's 30%"), `${st.rebate.toFixed(5)} NEAR`],
      [T("马洛里拿到", "Mallory received"), `${st.mallory} NEAR`, st.mallory ? "neg" : "pos"],
    ]);
    const used = vals["nk-allow"] - st.allowance;
    $(".nk-math").innerHTML = mathLine(String.raw`A_{\text{left}} = A - \sum_i g_i\,p = ${vals["nk-allow"].toFixed(2)} - ${used.toFixed(4)} = ${st.allowance.toFixed(4)}\ \text{NEAR}`) + mathLine(String.raw`p = 0.0001\ \text{NEAR/Tgas}`);
  };
  bindSliders(root, { "nk-allow": (v) => (+v).toFixed(2) + " NEAR" }, (v) => { vals = v; reset(); draw(); });
  onSeg(root, "nk-signer", (v) => { signer = v; });
  onSeg(root, "nk-restrict", (v) => { restrict = v; });
  root.querySelectorAll(".nk-act").forEach((b) => b.addEventListener("click", () => { apply(ACTIONS.find((a) => a.id === b.dataset.act), signer, false); draw(); }));
  $(".nk-spam").addEventListener("click", () => {
    const before = st.calls;
    logLine(log, T("马洛里拿到了游戏密钥，开始循环调用 trim_sail……", "Mallory has the game key and loops trim_sail…"), "warn");
    let n = 0; while (n < 100000 && apply(ACTIONS[0], "fck", true)) n++;
    apply(ACTIONS[4], "fck", false); apply(ACTIONS[3], "fck", false);
    logLine(log, T(`刷了 ${st.calls - before} 次后额度耗尽。马洛里能烧掉的最多就是额度本身；sam.near 的 NEAR 一分也转不走。`, `After ${st.calls - before} calls the allowance is gone. The most Mallory can burn is the allowance itself; not one NEAR leaves sam.near.`), "ok");
    draw();
  });
  $(".nk-reset").addEventListener("click", () => { reset(); draw(); });
}
