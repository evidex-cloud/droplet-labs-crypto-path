// rollups-exit — the escape hatch, step by step (simulated): the sequencer ignores Remi's withdrawal; Remi goes through L1.
// Forced-inclusion delays and withdrawal windows per chain come from L2BEAT and project blogs (facts, Sept 2026).
// The ~1 h for batching and posting a state root is an illustrative assumption.
import { seg, onSeg, stepper, bindStepper, stats } from "./_viz.js";

const CHAINS = {
  base: { force: 12, window: 5 * 24, windowFast: 24, kind: "force" },
  op: { force: 12, window: 7 * 24, kind: "force" },
  arb: { force: 24, window: 6 * 24 + 8, kind: "force" },
  zks: { force: null, window: 3, kind: "enqueue" },
  linea: { force: null, window: null, kind: "none" },
};
const POST = 1; // illustrative hours to batch the transaction and post a state root

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let chain = "base";
  const NAME = { base: "Base", op: "OP Mainnet", arb: "Arbitrum One", zks: "ZKsync Era", linea: "Linea" };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("逃生舱：排序器不理你时怎么办（模拟）", "The escape hatch: when the sequencer ignores you (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("链", "Chain")}</span>
      ${seg("rx-chain", Object.entries(NAME).map(([k, v]) => [k, v]), chain)}</div>
    ${stepper("rx-st", 6, lang)}
    <div class="rx-panel scn"></div>
    <div class="rx-stats"></div>
    <div class="tl rx-tl"></div>
    <p class="demo-meta">${T("强制包含延迟与提款窗口：L2BEAT 与各项目公告，截至 2026 年 9 月。“打包并发布状态根约 1 小时”是示意假设。", "Forced-inclusion delays and withdrawal windows: L2BEAT and project announcements, as of September 2026. “About 1 hour to batch and post a state root” is an illustrative assumption.")}</p>
    <p class="demo-tip">${T("试试：在 Base、Arbitrum One、ZKsync Era 和 Linea 之间切换，走到第 3 步。同样叫“Rollup”，被审查时你的退路差别很大——有的保证 12 或 24 小时内上链，有的只能排队，有的根本没有机制。", "Try it: switch between Base, Arbitrum One, ZKsync Era and Linea and step to 3. All are called rollups, yet your fallback under censorship differs a lot — some guarantee inclusion within 12 or 24 hours, one only lets you queue, one has no mechanism at all.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const hrs = (h) => (h >= 24 ? T(`${Math.floor(h / 24)} 天${h % 24 ? ` ${h % 24} 小时` : ""}`, `${Math.floor(h / 24)} d${h % 24 ? ` ${h % 24} h` : ""}`) : T(`${h} 小时`, `${h} h`));

  const step3 = (c) => {
    if (c.kind === "force") return T(`等待：规则规定，L1 收件箱里的交易最迟 <b>${c.force} 小时</b>内必须进入 L2 链。之后任何跳过它的 L2 区块都不被承认——排序器可以拖，但拖不过这个期限。`, `Wait: the rules say a transaction in the L1 inbox must enter the L2 chain within <b>${c.force} hours</b>. After that, L2 blocks that skip it are not accepted — the sequencer can delay you, but not past this deadline.`);
    if (c.kind === "enqueue") return T("只能“排队”：交易进入 L1 上的优先队列，但排序器可以停止处理整个队列。L2BEAT 因此把它记为“无法强制”——你的退路取决于运营方。", "Only “enqueue”: the transaction enters a priority queue on L1, but the sequencer can stop processing the whole queue. L2BEAT therefore records that you cannot force it — your fallback depends on the operator.");
    return T("没有机制：L2BEAT 记录 Linea 没有强制包含。只有当链连续 6 个月没有最终确定时，运营者角色才会对外开放。", "No mechanism: L2BEAT records no forced inclusion for Linea. Only if the chain goes six months without finalizing does the operator role open up.");
  };
  const step5 = (c) => {
    if (chain === "base") return T(`等待状态根最终确定：单一证明时 <b>5 天</b>；TEE 证明和 SP1 零知识证明都同意时约 <b>1 天</b>（Azul、Beryl 升级，2026 年）。`, `Wait for the state root to become final: <b>5 days</b> with a single proof; about <b>1 day</b> when the TEE proof and the SP1 zk proof agree (Azul and Beryl upgrades, 2026).`);
    if (chain === "op") return T("等待挑战期：约 <b>7 天</b>。任何人都可以用欺诈证明挑战错误的状态根。", "Wait out the challenge window: about <b>7 days</b>. Anyone can dispute a wrong root with a fraud proof.");
    if (chain === "arb") return T("等待 BoLD 挑战期：<b>6 天 8 小时</b>；如果顶层断言被挑战，再延长 2 天。", "Wait out BoLD's challenge period: <b>6 d 8 h</b>, plus 2 days if the top assertion is challenged.");
    if (chain === "zks") return T("等有效性证明上链，再等执行延迟：目前 <b>3 小时</b>（Matter Labs 建议提高到 24 小时）。没有挑战期。", "Wait for the validity proof and then the execution delay: currently <b>3 hours</b> (Matter Labs recommends raising it to 24). No challenge window.");
    return T("有效性证明上链后即可最终确定——但前提是你的交易先被收进来。", "Final once a validity proof lands — but only if your transaction was included in the first place.");
  };
  const STEPS = [
    () => T("雷米在 L2 上签好一笔提款（把 0.5 ETH 取回以太坊），发给排序器。<b>排序器没有收录它</b>——可能宕机了，也可能在审查。", "Remi signs a withdrawal on L2 (0.5 ETH back to Ethereum) and sends it to the sequencer. <b>The sequencer never includes it</b> — it may be down, or censoring."),
    () => T("雷米把同一笔交易直接发到 Rollup 在 L1 上的收件箱合约。这是一笔普通的 L1 交易，要付 L1 的 Gas；排序器改变不了它已经在 L1 上的事实。", "Remi sends the same transaction straight to the rollup's inbox contract on L1. It is an ordinary L1 transaction and pays L1 gas; the sequencer cannot undo the fact that it is on L1."),
    () => step3(CHAINS[chain]),
    () => T(`提款在 L2 上执行，进入一个批次；提议者发布包含它的状态根（示意：约 ${POST} 小时）。`, `The withdrawal executes on L2 and lands in a batch; the proposer posts a state root that includes it (illustrative: about ${POST} hour).`),
    () => step5(CHAINS[chain]),
    () => T("雷米在 L1 上向跨链桥合约证明这笔提款（用对最终状态根的默克尔证明），然后领取 ETH。全程没有请求任何人的许可。", "Remi proves the withdrawal to the L1 bridge contract (a Merkle proof against the final state root) and claims the ETH. At no point did Remi need anyone's permission."),
  ];
  let cur = 0;
  const draw = () => {
    const c = CHAINS[chain];
    $(".rx-panel").innerHTML = `<div class="scn-q"><b>${T("第", "Step ")}${cur + 1}${T(" 步", "")}</b> · ${STEPS[cur]()}</div><div class="scn-meta">${NAME[chain]}</div>`;
    const blocked = c.kind !== "force";
    const total = blocked ? null : c.force + POST + c.window;
    const fast = chain === "base" ? c.force + POST + c.windowFast : null;
    $(".rx-stats").innerHTML = stats([
      [T("强制包含", "Forced inclusion"), c.kind === "force" ? T(`≤ ${c.force} 小时`, `≤ ${c.force} h`) : c.kind === "enqueue" ? T("只能排队", "enqueue only") : T("无", "none"), c.kind === "force" ? "pos" : "neg"],
      [T("被审查时，ETH 最迟何时回到 L1", "If censored, ETH is back on L1 within"), blocked ? T("无保证", "not guaranteed") : `≈ ${hrs(total)}${fast ? T(`（双证明时约 ${hrs(fast)}）`, ` (≈ ${hrs(fast)} with both proofs)`) : ""}`, blocked ? "neg" : "acc"],
    ]);
    const items = [
      ["t = 0", T("排序器无视这笔交易", "sequencer ignores the tx")],
      [T("几分钟", "minutes"), T("交易进入 L1 收件箱", "tx lands in the L1 inbox")],
      [c.kind === "force" ? `+${hrs(c.force)}` : "?", c.kind === "force" ? T("被强制包含进 L2", "forced into the L2 chain") : T("没有保证的期限", "no guaranteed deadline")],
      [`+${hrs(POST)}`, T("进入批次，状态根上链", "batched; state root posted")],
      [c.window != null ? `+${hrs(c.window)}` : "?", T("状态根最终确定", "root becomes final")],
      ["", T("在 L1 上领取", "claim on L1")],
    ];
    $(".rx-tl").innerHTML = items.map(([w, t], i) => `<div class="tl-item${i > cur ? " dim" : ""}"><span class="when">${w}</span>${t}</div>`).join("");
  };
  const go = bindStepper(root, "rx-st", 6, (i) => { cur = i; draw(); });
  onSeg(root, "rx-chain", (v) => { chain = v; draw(); });
  go(0);
}
