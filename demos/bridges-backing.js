// bridges-backing — a toy lock-and-mint bridge between Base (vault) and Solana (wrapped wHBR). Honest flows keep
// locked ≥ supply; two classic exploits break it: minting without a lock (Wormhole, Nomad, BNB Bridge, Liquid) and
// releasing without a burn (Ronin, Harmony). An optional invariant monitor pauses the bridge. Simulated, no network.
import { seg, onSeg, stats, mathLine, meters, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let monitor = "off", st;
  const ACTS = [
    ["lock", T("萨姆锁 2,500 HBR → 铸 wHBR", "Sam locks 2,500 HBR → mint wHBR")],
    ["lockBig", T("玩家们锁 100,000 HBR", "Players lock 100,000 HBR")],
    ["burn", T("萨姆销毁 1,000 wHBR → 解锁", "Sam burns 1,000 wHBR → release")],
    ["forgeMint", T("攻击 A：伪造消息，凭空铸 250,000 wHBR", "Exploit A: forged message mints 250,000 wHBR")],
    ["forgeRelease", T("攻击 B：伪造提款，不销毁就解锁 300,000 HBR", "Exploit B: forged withdrawal releases 300,000 HBR")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("包装代币的底：锁定量 ≥ 流通量（模拟，无网络）", "A wrapped token's backing: locked ≥ supply (simulated, no network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("不变量监控 + 自动暂停", "Invariant monitor + auto-pause")}</span>
      ${seg("bb-mon", [["off", T("关", "off")], ["on", T("开", "on")]], monitor)}</div>
    <div class="demo-btns">${ACTS.map(([id, lab]) => `<button type="button" class="demo-btn bb-act" data-act="${id}">${lab}</button>`).join("")}<button type="button" class="demo-btn on bb-reset">${T("重置", "Reset")}</button></div>
    <div class="bb-stats"></div>
    <div class="bb-math"></div>
    <div class="bb-meters"></div>
    <div class="demo-log bb-log"></div>
    <p class="demo-tip">${T("试试：先走两步正常流程，比率保持 1.00；再按任一攻击——比率跌破 1，意味着最后赎回的人拿不到东西。然后打开监控重来：第一次攻击仍会得手，但桥立刻暂停，第二次就被挡住。监控救不回第一笔，只能止损——所以验证本身才是关键。", "Try it: run the honest steps and the ratio stays 1.00; then fire either exploit — the ratio drops below 1, which means the last people to redeem get nothing. Turn the monitor on and replay: the first exploit still lands, but the bridge pauses at once and the second is blocked. A monitor limits the damage; it cannot undo the first hit — verification is what matters.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".bb-log");
  const f = (x) => Math.round(x).toLocaleString("en-US");
  const reset = () => { st = { L: 1_000_000, S: 1_000_000, sam: 2500, attackerW: 0, attackerHBR: 0, paused: false, block: 100 }; log.innerHTML = ""; logLine(log, T("起点：Base 金库锁着 1,000,000 HBR，Solana 上流通 1,000,000 wHBR。", "Start: the Base vault holds 1,000,000 HBR; 1,000,000 wHBR circulate on Solana.")); };
  const check = () => {
    if (monitor === "on" && !st.paused && st.L < st.S) {
      st.paused = true;
      logLine(log, T(`区块 ${st.block}：监控发现锁定量 < 流通量，桥已暂停。后续消息一律拒绝，等待多签调查。`, `Block ${st.block}: the monitor sees locked < supply and pauses the bridge. Every further message is refused pending a multisig review.`), "warn");
    }
  };
  const act = (id) => {
    st.block++;
    if (st.paused) { logLine(log, T(`区块 ${st.block}：桥已暂停——这条消息被拒绝。`, `Block ${st.block}: bridge paused — this message is refused.`), "warn"); return; }
    if (id === "lock") { st.L += 2500; st.S += 2500; logLine(log, T("萨姆在 Base 锁入 2,500 HBR；验证者证明锁定事件；Solana 铸出 2,500 wHBR。", "Sam locks 2,500 HBR on Base; the verifier attests the lock; Solana mints 2,500 wHBR."), "ok"); }
    if (id === "lockBig") { st.L += 100000; st.S += 100000; logLine(log, T("玩家们锁入 100,000 HBR，铸出等量 wHBR。", "Players lock 100,000 HBR; the same amount of wHBR is minted."), "ok"); }
    if (id === "burn") { st.L -= 1000; st.S -= 1000; logLine(log, T("萨姆在 Solana 销毁 1,000 wHBR；验证者证明销毁；Base 金库放出 1,000 HBR。", "Sam burns 1,000 wHBR on Solana; the verifier attests the burn; the Base vault releases 1,000 HBR."), "ok"); }
    if (id === "forgeMint") { st.S += 250000; st.attackerW += 250000; logLine(log, T("攻击 A：验证被绕过，Solana 凭一条伪造消息铸出 250,000 wHBR——Base 上没有任何锁定。", "Exploit A: verification is bypassed and Solana mints 250,000 wHBR on a forged message — nothing was locked on Base."), "bad"); }
    if (id === "forgeRelease") { const x = Math.min(300000, st.L); st.L -= x; st.attackerHBR += x; logLine(log, T(`攻击 B：凭伪造的提款证明，Base 金库放出 ${f(x)} HBR——Solana 上没有任何销毁。`, `Exploit B: a forged withdrawal proof makes the Base vault release ${f(x)} HBR — nothing was burned on Solana.`), "bad"); }
    check();
  };
  const draw = () => {
    const beta = st.S > 0 ? st.L / st.S : 1, worst = Math.min(1, beta), shortfall = Math.max(0, st.S - st.L);
    $(".bb-stats").innerHTML = stats([
      [T("Base 金库锁定 L", "Locked on Base L"), f(st.L) + " HBR"],
      [T("Solana 流通 S", "wHBR supply S"), f(st.S)],
      [T("背书率 β", "Backing ratio β"), beta.toFixed(3), beta >= 1 ? "pos" : "neg"],
      [T("每枚 wHBR 最坏值", "Worst-case value per wHBR"), worst.toFixed(3) + " HBR", worst >= 1 ? "pos" : "neg"],
      [T("挤兑时拿不回的量", "Unredeemable in a run"), f(shortfall) + " HBR", shortfall ? "neg" : ""],
      [T("攻击者拿走", "Attacker took"), f(st.attackerW) + " wHBR + " + f(st.attackerHBR) + " HBR", st.attackerW + st.attackerHBR ? "neg" : ""],
    ]);
    $(".bb-math").innerHTML = mathLine(String.raw`\beta = \frac{L_A}{S_B} = \frac{${f(st.L).replace(/,/g, "{,}")}}{${f(st.S).replace(/,/g, "{,}")}} = ${beta.toFixed(3)} \;\Rightarrow\; \min(1, \beta) = ${worst.toFixed(3)}${st.paused ? String.raw`\quad \text{(${T("已暂停", "paused")})}` : ""}`);
    const mx = Math.max(st.L, st.S);
    $(".bb-meters").innerHTML = meters([
      [T("Base 金库锁定", "locked on Base"), st.L, mx, 3, f(st.L)],
      [T("Solana 上的 wHBR", "wHBR on Solana"), st.S, mx, st.S > st.L ? 2 : 0, f(st.S)],
    ]);
  };
  root.querySelectorAll(".bb-act").forEach((b) => b.addEventListener("click", () => { act(b.dataset.act); draw(); }));
  $(".bb-reset").addEventListener("click", () => { reset(); draw(); });
  onSeg(root, "bb-mon", (v) => { monitor = v; });
  reset(); draw();
}
