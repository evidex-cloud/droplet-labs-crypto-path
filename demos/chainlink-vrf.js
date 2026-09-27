// chainlink-vrf — a toy VRF for the Harbor Boats reveal. Seed α = keccak256(tag ‖ request id ‖ block hash);
// proof π = a deterministic (RFC 6979) secp256k1 signature of α by a teaching oracle key; output β = keccak256(π);
// offset = β mod 5,000. Hashes and the signature are real; the block hash and the oracle are simulated.
// A production VRF uses ECVRF (RFC 9381), where exactly one proof verifies per key and seed; a signer could pick
// another ECDSA nonce, which is why this is only a teaching toy.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, hexFields, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const oracle = E.cast("vrf-oracle");
  const blockHash = E.keccak256(E.utf8("simulated block 23,400,000"));
  let mode = "honest", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor Boats 的公平揭示：玩具版 VRF", "A fair reveal for Harbor Boats: a toy VRF")}</div>
    <div class="demo-grid">
      ${slider("vrf-id", T("请求编号（requestId）", "Request id"), 1, 50, 1, 7)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("预言机的行为", "Oracle behavior")}</span>
      ${seg("vrf-mode", [["honest", T("诚实回答", "answers honestly")], ["swap", T("换成“幸运数”", "swaps in a lucky number")], ["withhold", T("扣住不答", "withholds")]], mode)}</div>
    <div class="vrf-hex"></div>
    <div class="vrf-math"></div>
    <div class="vrf-stats"></div>
    <div class="demo-log vrf-log"></div>
    <p class="demo-meta">${T("预言机教学密钥地址", "Oracle teaching key address")}: <code>${E.short(oracle.address, 6)}</code> · ${T("教学密钥——公开，切勿充值", "teaching key — public, never fund it")} · ${T("区块哈希为模拟值", "block hash simulated")}</p>
    <p class="demo-tip">${T("试试：换几个请求编号，看偏移量怎么跳；再让预言机“换成幸运数”——合约重算 H(π) 对不上，直接拒绝。预言机唯一能做的是“扣住不答”，所以超时后的重试不能变成一次它能预见的重新摇号。", "Try it: change the request id and watch the offset jump; then make the oracle swap in a lucky number — the contract recomputes H(π), it does not match, and the answer is rejected. Withholding is the oracle's only lever, so a retry after a timeout must not become a fresh roll it can foresee.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".vrf-log");

  const draw = () => {
    log.innerHTML = "";
    const id = vals["vrf-id"];
    const alpha = E.keccak256(E.concat(E.utf8("harbor-boats-reveal"), E.bigToBytes(BigInt(id)), blockHash));
    logLine(log, T(`① Harbor Boats 合约发出请求 #${id}，种子 α 此刻就固定了：α = keccak256("harbor-boats-reveal" ‖ ${id} ‖ 区块哈希)`, `① The Harbor Boats contract sends request #${id}; the seed α is fixed right now: α = keccak256("harbor-boats-reveal" ‖ ${id} ‖ block hash)`));
    if (mode === "withhold") {
      $(".vrf-hex").innerHTML = hexFields([{ hex: E.hex(alpha), label: T("种子 α", "seed α"), cls: 0 }]);
      $(".vrf-math").innerHTML = mathLine(String.raw`\alpha \text{ ${T("已固定", "fixed")}} \quad\to\quad (\beta, \pi) = \;?`);
      $(".vrf-stats").innerHTML = stats([[T("状态", "Status"), T("等待中", "pending"), "neg"], [T("偏移量", "Offset"), "—"]]);
      logLine(log, T("② 预言机扣住不答。它看不到自己不喜欢的结果之外的任何选择：答案要么是唯一的那个，要么没有。", "② The oracle withholds. It has no other choice to make: the answer is either the unique one, or nothing."), "warn");
      logLine(log, T("③ 合约的对策：超时后换一个预言机，或者用同一个种子重试——绝不能让预言机通过“不回答”换来一次新的摇号。", "③ The contract's defense: after a timeout, retry with the same seed or another oracle — never let silence buy the oracle a fresh roll."), "warn");
      return;
    }
    const sig = E.ethSign(alpha, oracle.key);
    const pi = E.unhex(sig.sig);
    const betaTrue = E.keccak256(pi);
    const betaClaimed = mode === "swap" ? E.keccak256(E.utf8("lucky-number-for-boat-1")) : betaTrue;
    const sigOk = E.verifyEth(alpha, sig.sig, oracle.address);
    const hashOk = E.equalBytes(E.keccak256(pi), betaClaimed);
    const ok = sigOk && hashOk;
    const offset = Number(E.bytesToBig(betaClaimed) % 5000n);
    const meta = (b) => ((b - 1 + offset) % 5000) + 1;
    $(".vrf-hex").innerHTML = hexFields([
      { hex: E.hex(alpha), label: T("种子 α", "seed α"), cls: 0 },
      { hex: E.hex(pi.slice(0, 32)), label: T("证明 π：r", "proof π: r"), cls: 1 },
      { hex: E.hex(pi.slice(32, 64)), label: T("证明 π：s", "proof π: s"), cls: 1 },
      { hex: E.hex(pi.slice(64)), label: "v", cls: 5 },
      { hex: E.hex(betaClaimed), label: mode === "swap" ? T("声称的输出 β（被换过）", "claimed output β (swapped)") : T("输出 β = H(π)", "output β = H(π)"), cls: mode === "swap" ? 2 : 3 },
    ], { wrap: 64 });
    $(".vrf-math").innerHTML = ok
      ? mathLine(String.raw`\text{offset} = \beta \bmod 5{,}000 = ${offset},\qquad \text{boat } \#1 \to \text{metadata } \#${meta(1)}`)
      : mathLine(String.raw`\text{keccak256}(\pi) \ne \beta_{\text{claimed}} \;\Rightarrow\; \text{${T("拒绝，不揭示", "rejected, no reveal")}}`);
    logLine(log, T(`② 预言机算出证明 π（对 α 的确定性签名）和输出 β = keccak256(π)。`, `② The oracle computes the proof π (a deterministic signature over α) and the output β = keccak256(π).`));
    logLine(log, `③ ${T("合约核验", "Contract checks")}: ecrecover(α, π) = ${E.short(oracle.address, 4)} ${sigOk ? "✓" : "✗"} · keccak256(π) = β ${hashOk ? "✓" : "✗"}`, ok ? "ok" : "bad");
    if (ok) logLine(log, T(`④ 通过。偏移量 ${offset}：1 号船 → 元数据 #${meta(1)}，2 号船 → #${meta(2)}，5,000 号船 → #${meta(5000)}。任何玩家都能重算这一步。`, `④ Accepted. Offset ${offset}: boat #1 → metadata #${meta(1)}, boat #2 → #${meta(2)}, boat #5,000 → #${meta(5000)}. Any player can recompute this.`), "ok");
    else logLine(log, T("④ 拒绝：β 不是 H(π)。预言机不能挑一个自己喜欢的数，只能交出种子决定好的那一个。", "④ Rejected: β is not H(π). The oracle cannot pick a number it likes; it can only hand over the one the seed already determined."), "bad");
    $(".vrf-stats").innerHTML = stats([
      [T("签名核验", "Signature check"), sigOk ? "✓" : "✗", sigOk ? "pos" : "neg"],
      [T("β = H(π)", "β = H(π)"), hashOk ? "✓" : "✗", hashOk ? "pos" : "neg"],
      [T("偏移量", "Offset"), ok ? String(offset) : "—", ok ? "acc" : "neg"],
      [T("1 号船的元数据", "Boat #1 metadata"), ok ? "#" + meta(1) : "—"],
    ]);
  };
  bindSliders(root, { "vrf-id": (v) => "#" + v }, (v) => { vals = v; draw(); });
  onSeg(root, "vrf-mode", (v) => { mode = v; draw(); });
}
