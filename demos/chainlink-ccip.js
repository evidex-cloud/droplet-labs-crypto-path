// chainlink-ccip — step through a CCIP-style token transfer: Sam sends HBR from Base to Solana.
// Real: keccak256 message hashes (simplified ABI encoding), the batch Merkle root, the Merkle proof check.
// Simulated: the chains, the DONs, the rate limiter (token bucket) and the burn/mint pools. No network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, hexFields, jsonView, stepper, bindStepper, logLine } from "./_viz.js";

const SUPPLY = 100_000_000, CAP = 1_000_000, REFILL = 250_000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam"), remi = E.cast("remi");
  const samSol = E.solanaKeypair(E.sha256(E.utf8("crypto-path:sam-solana")));
  let exec = "honest", vals = {}, step = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一条 CCIP 消息的旅程：萨姆把 HBR 从 Base 送到 Solana（模拟，无网络）", "One CCIP message: Sam sends HBR from Base to Solana (simulated, no network)")}</div>
    <div class="demo-grid">
      ${slider("ccip-amt", T("萨姆发送的 HBR", "HBR Sam sends"), 500, 2000000, 500, 2500)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("执行 DON", "Executing DON")}</span>
      ${seg("ccip-ex", [["honest", T("诚实转交", "delivers honestly")], ["tamper", T("把金额改成 250,000", "changes the amount to 250,000")]], exec)}</div>
    ${stepper("ccip-st", 5, lang)}
    <div class="ccip-view"></div>
    <div class="ccip-stats"></div>
    <div class="demo-log ccip-log"></div>
    <p class="demo-tip">${T("试试：一步步走完，再把执行 DON 设成“改金额”——默克尔证明立刻对不上。然后把金额拉到 100 万以上：即便所有检查都通过，令牌桶也会把超额部分挡在门外，给多签留出暂停的时间。", "Try it: step through once, then make the executing DON change the amount — the Merkle proof fails at once. Then drag the amount above 1,000,000: even when every check passes, the token bucket holds back the excess and buys the multisig time to pause.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ccip-log");
  const fmt = (x) => Math.round(x).toLocaleString("en-US");
  const tf = (x) => fmt(x).replace(/,/g, "{,}"); // thousands separators inside math

  const build = () => {
    const amt = vals["ccip-amt"];
    const msgs = [
      { nonce: 41n, sender: sam.address, receiver: E.hex0x(samSol.pub), amount: BigInt(amt), who: T("萨姆", "Sam") },
      { nonce: 42n, sender: E.cast("player-0412").address, receiver: E.keccakHex(E.utf8("player-0412-solana")), amount: 1200n, who: "player-0412" },
      { nonce: 43n, sender: E.cast("player-2230").address, receiver: E.keccakHex(E.utf8("player-2230-solana")), amount: 800n, who: "player-2230" },
      { nonce: 44n, sender: remi.address, receiver: E.keccakHex(E.utf8("remi-solana")), amount: 5000n, who: T("雷米", "Remi") },
    ];
    const enc = (m) => E.keccak256(E.abiEncode(["uint256", "uint64", "address", "bytes32", "uint256"], [8453n, m.nonce, m.sender, m.receiver, m.amount * 10n ** 18n]));
    const leaves = msgs.map(enc);
    const tree = E.merkleBuild(leaves);
    const proof = E.merkleProofFor(tree, 0);
    const delivered = exec === "tamper" ? { ...msgs[0], amount: 250000n } : msgs[0];
    const leafDelivered = enc(delivered);
    const proofOk = E.merkleVerify(leafDelivered, proof, tree.root);
    return { amt, msgs, leaves, tree, proof, delivered, proofOk };
  };

  const draw = () => {
    const S = build(), v = $(".ccip-view");
    log.innerHTML = "";
    const burned = S.amt, rateOk = Number(S.delivered.amount) <= CAP;
    const executed = S.proofOk && rateOk;
    let baseSupply = SUPPLY, inFlight = 0, solSupply = 0;
    if (step >= 0) { baseSupply = SUPPLY - burned; inFlight = burned; }
    if (step >= 4 && executed) { inFlight = 0; solSupply = Number(S.delivered.amount); }
    if (step === 0) {
      v.innerHTML = jsonView({ router: "Router (Base)", sender: E.short(sam.address, 4), receiver: samSol.address, token: "HBR", amount: `${fmt(S.amt)} HBR`, nonce: 41, destination: "Solana" }, { highlight: ["amount", "receiver"] })
        + hexFields([{ hex: E.hex(S.leaves[0]), label: T("消息哈希（叶子）", "message hash (leaf)"), cls: 0 }]);
      logLine(log, T(`萨姆调用 Base 上的 Router；OnRamp 让代币池销毁 ${fmt(S.amt)} HBR，给消息编号 41 并发出事件。消息哈希 = keccak256(简化的 ABI 编码)。`, `Sam calls the Router on Base; the OnRamp has the token pool burn ${fmt(S.amt)} HBR, numbers the message 41 and emits an event. Message hash = keccak256(simplified ABI encoding).`));
    } else if (step === 1) {
      v.innerHTML = hexFields(S.leaves.map((l, i) => ({ hex: E.hex(l), label: `${T("叶子", "leaf")} ${i} · ${S.msgs[i].who}`, cls: i === 0 ? 0 : 5 })), { wrap: 20 })
        + hexFields([{ hex: E.hex(S.tree.root), label: T("批次默克尔根", "batch Merkle root"), cls: 3 }]);
      logLine(log, T("提交 DON 把这一批 4 条消息做成默克尔树，只把 32 字节的根写到 Solana 上的 OffRamp。", "The committing DON builds a Merkle tree over this batch of 4 messages and writes only the 32-byte root to the OffRamp on Solana."));
    } else if (step === 2) {
      v.innerHTML = hexFields([
        { hex: E.hex(S.proof[0]), label: T("证明第 1 个哈希", "proof hash 1"), cls: 1 },
        { hex: E.hex(S.proof[1]), label: T("证明第 2 个哈希", "proof hash 2"), cls: 1 },
        { hex: E.hex(S.tree.root), label: T("已提交的根", "committed root"), cls: 3 },
      ], { wrap: 64 }) + mathLine(String.raw`\text{amount}_{\text{${T("转交的", "delivered")}}} = ${tf(Number(S.delivered.amount))}\ \text{HBR} \;\Rightarrow\; \text{verify}(\text{leaf}, \pi, \text{root}) = \text{${S.proofOk ? "true" : "false"}}`);
      if (S.proofOk) logLine(log, T("执行 DON 交来萨姆的消息和 2 个哈希的证明；OffRamp 重新算到根——对得上。", "The executing DON hands over Sam's message and a 2-hash proof; the OffRamp recomputes the root — it matches."), "ok");
      else logLine(log, T("执行 DON 把金额改成了 250,000：叶子变了，重新算出的根和已提交的根不一样——拒绝。执行者改不了消息。", "The executing DON changed the amount to 250,000: the leaf changes, the recomputed root differs from the committed one — rejected. The executor cannot change a message."), "bad");
    } else if (step === 3) {
      const need = Number(S.delivered.amount), level = CAP;
      v.innerHTML = mathLine(String.raw`\text{bucket} = ${tf(level)},\quad \text{${T("本次", "this transfer")}} = ${tf(need)} \;\Rightarrow\; ${rateOk ? String.raw`\text{${T("放行", "pass")}}` : String.raw`\text{${T("超过桶容量：必须拆成多笔", "above capacity: must be split")}}`}`)
        + mathLine(String.raw`\text{max outflow}(T) \le C + rT = ${tf(CAP)} + ${tf(REFILL)} \times 24 = ${tf(CAP + REFILL * 24)}\ \text{HBR / 24 h}`);
      if (!S.proofOk) logLine(log, T("消息在上一步已被拒绝，走不到限速这一关。", "The message was already rejected in the previous step; it never reaches the rate limiter."), "bad");
      else if (rateOk) logLine(log, T(`令牌桶里有 ${fmt(CAP)} HBR 的额度，这笔 ${fmt(need)} 放行。`, `The bucket holds ${fmt(CAP)} HBR of capacity; this transfer of ${fmt(need)} passes.`), "ok");
      else logLine(log, T(`这笔 ${fmt(need)} HBR 超过了桶容量 ${fmt(CAP)}：一笔过不去，只能拆开、分时段慢慢过。就算签名、根、证明全被攻破，一天最多也只能流出 ${fmt(CAP + REFILL * 24)} HBR。`, `This ${fmt(need)} HBR exceeds the bucket capacity of ${fmt(CAP)}: it cannot pass in one transfer and must be split over time. Even if signatures, root and proof were all broken, at most ${fmt(CAP + REFILL * 24)} HBR could leave per day.`), "warn");
    } else {
      v.innerHTML = mathLine(String.raw`S_{\text{Base}} + S_{\text{in flight}} + S_{\text{Solana}} = ${tf(baseSupply)} + ${tf(inFlight)} + ${tf(solSupply)} = ${tf(baseSupply + inFlight + solSupply)}`);
      if (executed) logLine(log, T(`Solana 上的代币池铸造 ${fmt(solSupply)} HBR 给萨姆。两条链合计仍是 1 亿 HBR——跨链的全部意义就是守住这个等式。`, `The token pool on Solana mints ${fmt(solSupply)} HBR to Sam. Both chains together still hold 100,000,000 HBR — keeping this equation true is the whole job of a bridge.`), "ok");
      else logLine(log, T("没有铸造：代币在 Base 上已销毁，处于“在途”状态，等待一条合规的执行（或者按规则退回）。", "Nothing is minted: the tokens were burned on Base and stay “in flight” until a valid execution (or a refund path under the rules)."), "warn");
    }
    $(".ccip-stats").innerHTML = stats([
      [T("Base 上的 HBR", "HBR on Base"), fmt(baseSupply)],
      [T("在途", "In flight"), fmt(inFlight), inFlight ? "acc" : ""],
      [T("Solana 上的 HBR", "HBR on Solana"), fmt(solSupply)],
      [T("合计", "Total"), fmt(baseSupply + inFlight + solSupply), baseSupply + inFlight + solSupply === SUPPLY ? "pos" : "neg"],
    ]);
  };
  bindSliders(root, { "ccip-amt": (v) => (+v).toLocaleString("en-US") + " HBR" }, (v) => { vals = v; draw(); });
  onSeg(root, "ccip-ex", (v) => { exec = v; draw(); });
  bindStepper(root, "ccip-st", 5, (i) => { step = i; draw(); });
}
