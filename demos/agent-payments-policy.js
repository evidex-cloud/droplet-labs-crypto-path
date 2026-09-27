// agent-payments-policy — which layer stops which attack on the harbourmaster's payments? Five layers (wallet policy,
// on-chain session-key rules, funding cap, protocol guarantees, after-the-fact reputation/escrow) against six attacks.
// Switch layers off and watch the loss. Losses are illustrative, computed from the lesson's numbers: price $0.01,
// 800 calls a night, cap $0.05, budget $20/day, account balance W = 150 USDC. Simulated, no network.
import { seg, onSeg, stats } from "./_viz.js";

const W = 150;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LAYERS = [
    { id: "wallet", label: T("钱包策略（链下）", "Wallet policy (off-chain)"), short: T("钱包", "Wallet") },
    { id: "session", label: T("会话密钥规则（链上）", "Session-key rules (on-chain)"), short: T("会话密钥", "Session key") },
    { id: "cap", label: T("注资上限 W = 150 USDC", "Funding cap W = 150 USDC"), short: T("上限", "Cap") },
    { id: "protocol", label: T("协议：签名、nonce、有效期", "Protocol: signature, nonce, expiry"), short: T("协议", "Protocol") },
    { id: "after", label: T("事后：声誉与托管退款", "After the fact: reputation, escrow refunds"), short: T("事后", "After") },
  ];
  const SC = [
    { id: "inject", label: T("提示注入：给马洛里 25 USDC", "Prompt injection: 25 USDC to Mallory"), stops: ["wallet", "session"], raw: 25,
      why: T("收款方不在白名单、金额超过单笔上限。钱包策略在签名前拒绝；就算策略被绕过，链上的会话密钥规则也拒绝执行。", "Payee not on the allow-list and amount over the cap. The wallet policy refuses before signing; if it were bypassed, the on-chain session-key rules would refuse to execute.") },
    { id: "jump", label: T("Chartroom 把价格涨到每次 2 美元（200 次）", "Chartroom raises the price to $2 a call (200 calls)"), stops: ["wallet", "session"], raw: 400,
      why: T("2 美元远超 0.05 美元的单笔上限，第一笔就被拒绝。没有任何限额时，200 × 2 = 400 美元，只有注资上限能把它封在 150 美元。", "$2 is far above the $0.05 cap, so the first overpriced payment is refused. With no limits at all, 200 × $2 = $400, and only the funding cap holds it to $150.") },
    { id: "tamper", label: T("结算服务商把金额改成 100 倍", "Facilitator edits the amount to 100×"), stops: ["protocol"], raw: 792,
      why: T("金额在签名的摘要里，改了就恢复出别的签名者，USDC 合约拒绝。假如付款凭的是一个可重复使用的卡号或 API 密钥，这一层就不存在：800 × 0.99 = 792 美元。", "The amount is inside the signed digest; an edit recovers a different signer and USDC refuses. If payment were a reusable card number or API key, this layer would not exist: 800 × $0.99 = $792.") },
    { id: "replay", label: T("卖家重放昨晚的 800 份授权", "Seller replays last night's 800 authorizations"), stops: ["protocol"], raw: 8,
      why: T("每个 nonce 只能用一次，而且授权一分钟后就过期。没有这一层，800 × 0.01 = 8 美元可以被再收一遍。", "Each nonce works once and each authorization expired after a minute. Without this layer, 800 × $0.01 = $8 could be collected again.") },
    { id: "stolen", label: T("服务器被攻破，攻击者拿到会话密钥", "Server hacked: attacker holds the session key"), stops: ["session"], raw: Infinity,
      why: T("攻击者直接用密钥签名，链下钱包策略被绕过。只有链上的会话密钥规则还在：钱只能付给 Chartroom、每天最多 20 美元，攻击者自己拿不到。最坏情况是在密钥过期前白白付给 Chartroom 至多 min(20 × 7, 150) = 140 美元——那是花掉，不是被偷走；表里只算落到攻击者手里的钱。没有这一层，损失就是密钥够得着的全部。", "The attacker signs directly, bypassing the off-chain wallet policy. Only the on-chain session-key rules remain: money can go only to Chartroom, at most $20 a day, never to the attacker. The worst case is paying Chartroom up to min(20 × 7, 150) = $140 for charts nobody wanted before the key expires — wasted, not stolen; the table counts only money the attacker takes. Without this layer, the loss is everything the key can reach.") },
    { id: "junk", label: T("Chartroom 收了钱却返回垃圾数据", "Chartroom takes the money and returns junk"), stops: ["after"], raw: 8, after: 0.1,
      why: T("付款层全都放行——签名有效、价格合规。只有事后手段有用：差评进入声誉、托管或“先授权后扣款”允许退款；港务长在大约 10 次坏调用（0.10 美元）后换掉卖家。", "Every payment layer lets it through — valid signature, fair price. Only after-the-fact tools help: feedback into reputation, escrow or auth-capture refunds; the harbourmaster drops the seller after about 10 bad calls ($0.10).") },
  ];
  let pick = "inject";
  const on = { wallet: true, session: true, cap: true, protocol: true, after: true };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("哪一层挡住了它？", "Which layer stops it?")}</div>
    <div class="demo-row">${LAYERS.map((l) => `<label class="demo-check"><input type="checkbox" class="app-l" data-l="${l.id}" checked> ${l.label}</label>`).join("")}</div>
    <div class="demo-row"><span class="demo-label">${T("攻击", "Attack")}</span>${seg("app-sc", SC.map((s, i) => [s.id, `${i + 1}`]), pick)}</div>
    <div class="app-table"></div>
    <div class="demo-block app-why"></div>
    <div class="app-stats"></div>
    <p class="demo-meta">${T("模拟，无网络。模型本身不算一层：它随时可能被骗。", "Simulated, no network. The model itself is not a layer: it can be fooled at any time.")}</p>
    <p class="demo-tip">${T("试试：只关掉“会话密钥规则”，看第 5 行（密钥被偷）的损失从 0 跳到 150 美元；再关掉注资上限，它变成整个金库。然后看第 6 行：没有任何付款层能挡住垃圾数据。", "Try it: switch off only the session-key rules and watch row 5 (stolen key) jump from $0 to $150; switch off the funding cap too and it becomes the whole treasury. Then look at row 6: no payment layer can stop junk data.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const lossOf = (s) => {
    const by = s.stops.filter((k) => on[k]);
    if (by.length) return { by, loss: by.length === 1 && by[0] === "after" ? s.after : 0 };
    return { by, loss: on.cap ? Math.min(s.raw, W) : s.raw };
  };
  const fmtLoss = (x) => (x === Infinity ? T("整个金库", "the whole treasury") : "$" + (x < 1 && x > 0 ? x.toFixed(2) : Math.round(x).toLocaleString("en-US")));
  const draw = () => {
    let total = 0, unbounded = false;
    const rows = SC.map((s, i) => {
      const r = lossOf(s);
      if (r.loss === Infinity) unbounded = true; else total += r.loss;
      const cells = LAYERS.map((l) => `<td>${s.stops.includes(l.id) ? (on[l.id] ? "✓" : "○") : l.id === "cap" && !r.by.length && s.raw > W && on.cap ? "▣" : "–"}</td>`).join("");
      return `<tr${s.id === pick ? ' class="hl"' : ""}><td>${i + 1}. ${s.label}</td>${cells}<td><b>${fmtLoss(r.loss)}</b></td></tr>`;
    }).join("");
    $(".app-table").innerHTML = `<table><thead><tr><th>${T("攻击", "Attack")}</th>${LAYERS.map((l) => `<th>${l.short}</th>`).join("")}<th>${T("损失", "Loss")}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="demo-meta">${T("✓ 这一层挡住它 · ○ 这一层本可以挡住，但被关掉了 · ▣ 注资上限给损失封顶 · – 与这一层无关", "✓ this layer stops it · ○ this layer would stop it but is switched off · ▣ the funding cap bounds the loss · – not this layer's job")}</p>`;
    const s = SC.find((x) => x.id === pick), r = lossOf(s);
    $(".app-why").innerHTML = `<p><b>${s.label}</b></p><p>${s.why}</p><p>${T("当前被", "Currently stopped by")}: ${r.by.length ? r.by.map((k) => LAYERS.find((l) => l.id === k).label).join(T("、", ", ")) : T("没有任何一层", "no layer")} · ${T("损失", "loss")} <b>${fmtLoss(r.loss)}</b></p>`;
    $(".app-stats").innerHTML = stats([
      [T("开着的层", "Layers on"), `${Object.values(on).filter(Boolean).length} / ${LAYERS.length}`, "acc"],
      [T("六种攻击的总损失", "Total loss over six attacks"), unbounded ? T("无上限", "unbounded") : "$" + total.toFixed(2), unbounded || total > 20 ? "neg" : "pos"],
    ]);
  };
  root.querySelectorAll(".app-l").forEach((cb) => cb.addEventListener("change", () => { on[cb.dataset.l] = cb.checked; draw(); }));
  onSeg(root, "app-sc", (v) => { pick = v; draw(); });
  draw();
}
