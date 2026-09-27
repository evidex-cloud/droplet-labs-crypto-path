// daos — Harbor DAO: one proposal (HIP-1) from propose() to execute(), with HarborGovernor's parameters.
// The calldata, the description hash and the proposalId are computed for real, exactly like OpenZeppelin's
// hashProposal = keccak256(abi.encode(targets, values, calldatas, keccak256(description))). Votes, blocks and balances
// are a simulation (no network).
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { flowDiagram, stepper, bindStepper, slider, bindSliders, stats, mathLine, hexFields, jsonView, fmt } from "./_viz.js";

const DELAY = 43_200, PERIOD = 302_400, LOCK_S = 172_800; // 1 day and 7 days of 2-second Base blocks; 2 days in seconds
const SUPPLY = 100_000_000, QUORUM_PCT = 0.04, THRESHOLD = 100_000, SAM_OWN = 2_500;
const TREASURY_HBR = 5_000_000, TREASURY_USDC = 100_000; // illustrative starting balances (the idle USDC of the rwa lesson)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam"), dao = E.cast("harbor-dao");
  const hbr = E.createAddress(remi.address, 1); // mainnet HBR: Remi's nonce 0 on Base was the 0.005 ETH thank-you
  const prize = E.cast("harbor-cup-prizes").address, market = E.cast("harbor-cup-market").address;
  const targets = [hbr, E.USDC.base], values = [0n, 0n];
  const calldatas = [
    E.encodeCall("transfer(address,uint256)", [prize, 50_000n * 10n ** 18n]),
    E.encodeCall("transfer(address,uint256)", [market, 700n * 10n ** 6n]),
  ];
  const description = "HIP-1: Fund the Harbor Cup final";
  const descHash = E.keccakHex(description);
  const proposalId = E.hex0x(E.keccak256(E.abiEncode(["address[]", "uint256[]", "bytes[]", "bytes32"], [targets, values, calldatas, descHash])));
  let vals = {}, step = 0;

  const N = (x) => E.fmtNum(x);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor DAO：一份提案从提交到执行（HIP-1）", "Harbor DAO: one proposal from propose to execute (HIP-1)")}</div>
    <div class="demo-grid">
      ${slider("dao-del", T("把票委托给萨姆的玩家数（每人 2,500 HBR）", "Players delegating to Sam (2,500 HBR each)"), 0, 80, 1, 60)}
      ${slider("dao-for", T("赞成票（百万 HBR）", "For votes (million HBR)"), 0, 12, 0.1, 5.2)}
      ${slider("dao-ag", T("反对票（百万 HBR）", "Against votes (million HBR)"), 0, 12, 0.1, 1.1)}
      ${slider("dao-ab", T("弃权票（百万 HBR）", "Abstain votes (million HBR)"), 0, 5, 0.1, 0.3)}
    </div>
    <div class="dao-flow"></div>
    ${stepper("dao-st", 6, lang)}
    <div class="dao-stats"></div>
    <div class="demo-block dao-panel"></div>
    <p class="demo-tip">${T("看什么：提案 ID 是对提案内容的哈希，改一个字节就是另一份提案；票数在快照那一刻（提交后 1 天）读取；就算赞成票占绝大多数，赞成加弃权不到 4,000,000 HBR 也会失败。试着把委托人数拖到 39 以下，或者把赞成票拖到 3.5 以下。", "What to notice: the proposal id is a hash of the proposal's content, so changing one byte makes a different proposal; votes are read at the snapshot (one day after proposing); and even a landslide fails if For + Abstain stays below 4,000,000 HBR. Try dragging the delegators below 39, or the For votes below 3.5.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const outcome = () => {
    const samVotes = SAM_OWN * (1 + vals["dao-del"]);
    const canPropose = samVotes >= THRESHOLD;
    const f = vals["dao-for"] * 1e6, a = vals["dao-ag"] * 1e6, ab = vals["dao-ab"] * 1e6;
    const q = D.quorumReached({ forVotes: f, againstVotes: a, abstain: ab, supply: SUPPLY, quorumPct: QUORUM_PCT });
    return { samVotes, canPropose, f, a, ab, q };
  };

  const STATE = { Pending: T("待投票", "Pending"), Active: T("投票中", "Active"), Succeeded: T("已通过", "Succeeded"), Defeated: T("未通过", "Defeated"), Queued: T("排队中", "Queued"), Executed: T("已执行", "Executed"), Canceled: T("已取消", "Canceled") };
  const drawFlow = (cur, visited, failed) => {
    const cls = (k) => (k === cur ? (k === "Defeated" ? "bad" : "hl") : visited.includes(k) ? "ok" : "");
    const sub = { Pending: T("第 0–1 天", "day 0–1"), Active: T("第 1–8 天", "day 1–8"), Succeeded: T("第 8 天", "day 8"), Defeated: T("第 8 天", "day 8"), Queued: T("第 8–10 天", "day 8–10"), Executed: T("第 10 天起", "day ≥ 10"), Canceled: T("提案人撤回", "proposer withdraws") };
    const node = (id, x, y) => ({ id, label: STATE[id], sub: sub[id], x, y, w: 112, cls: cls(id) });
    $(".dao-flow").innerHTML = flowDiagram({
      W: 680, H: 200,
      nodes: [node("Pending", 66, 50), node("Active", 196, 50), node("Succeeded", 336, 50), node("Queued", 476, 50), node("Executed", 610, 50), node("Defeated", 336, 150), node("Canceled", 66, 150)],
      edges: [
        { from: "Pending", to: "Active" },
        { from: "Active", to: "Succeeded" },
        { from: "Active", to: "Defeated", cls: failed ? "bad" : "", dashed: !failed },
        { from: "Succeeded", to: "Queued" },
        { from: "Queued", to: "Executed" },
        { from: "Pending", to: "Canceled", dashed: true },
      ],
    });
  };

  const render = () => {
    const o = outcome();
    const passed = o.canPropose && o.q.passed;
    const failedAt3 = o.canPropose && !o.q.passed;
    // state and timing for each step
    const st = [
      { state: "Pending", day: 0, block: 0 },
      { state: "Pending", day: 1, block: DELAY },
      { state: "Active", day: 4.5, block: DELAY + PERIOD / 2 },
      { state: passed ? "Succeeded" : "Defeated", day: 8, block: DELAY + PERIOD + 1 },
      { state: passed ? "Queued" : "Defeated", day: 8, block: DELAY + PERIOD + 1 },
      { state: passed ? "Executed" : "Defeated", day: 10, block: DELAY + PERIOD + 1 + LOCK_S / 2 },
    ][step];
    const order = ["Pending", "Active", passed ? "Succeeded" : "Defeated", "Queued", "Executed"];
    const visited = o.canPropose ? order.slice(0, Math.max(0, order.indexOf(st.state))) : [];
    drawFlow(o.canPropose ? st.state : "", visited, failedAt3 && step >= 3);

    $(".dao-stats").innerHTML = stats([
      [T("萨姆的票（委托后）", "Sam's votes (delegated)"), `${N(o.samVotes)} HBR`, o.canPropose ? "pos" : "neg"],
      [T("时间", "Time"), o.canPropose ? T(`第 ${st.day} 天`, `day ${st.day}`) : "—", "acc"],
      [T("状态", "State"), o.canPropose ? STATE[st.state] : T("未创建", "not created"), passed || step < 3 ? "" : "neg"],
      [T("赞成 + 弃权 / 法定人数", "For + Abstain / quorum"), `${fmt(o.q.counted / 1e6, 3)}M / 4M`, o.q.reached ? "pos" : "neg"],
    ]);

    const P = $(".dao-panel");
    if (!o.canPropose) {
      P.innerHTML = `<p>${T(`萨姆自己只有 2,500 HBR，加上 ${vals["dao-del"]} 位玩家的委托，共 ${N(o.samVotes)} HBR，低于 100,000 HBR 的提案门槛。<code>propose()</code> 读取的是上一个区块的投票权 <code>getVotes(proposer, clock() - 1)</code>，不够就回滚：`, `Sam holds 2,500 HBR; with ${vals["dao-del"]} players delegating, that is ${N(o.samVotes)} HBR — below the 100,000 HBR proposal threshold. <code>propose()</code> reads voting power at the previous block, <code>getVotes(proposer, clock() - 1)</code>, and reverts:`)}</p>
        <pre class="code"><code>GovernorInsufficientProposerVotes(
  ${E.short(sam.address, 4)}, ${N(o.samVotes)}e18, 100000e18)</code></pre>
        <p class="demo-meta">${T("需要至少 39 位玩家委托：2,500 × 40 = 100,000。委托必须在提交之前的区块就已生效。", "At least 39 delegators are needed: 2,500 × 40 = 100,000. The delegation must be in effect by the block before proposing.")}</p>`;
      return;
    }
    if (step === 0) {
      P.innerHTML = `<p>${T("萨姆调用 <code>propose(targets, values, calldatas, description)</code>。两个动作：从金库转 50,000 HBR 给奖池，再转 700 USDC 给 Harbor 杯预测市场做补贴。下面的 calldata、描述哈希和提案 ID 都是在你的浏览器里现算的。", "Sam calls <code>propose(targets, values, calldatas, description)</code>. Two actions: send 50,000 HBR from the treasury to the prize pool, and 700 USDC to the Harbor Cup prediction market as its subsidy. The calldata, description hash and proposal id below are computed live in your browser.")}</p>
        ${jsonView({ targets: [E.short(hbr, 4) + " (HBR, Base mainnet)", E.short(E.USDC.base, 4) + " (USDC)"], values: ["0", "0"], calldatas: calldatas.map((c) => E.short(c, 10)), description }, { highlight: ["calldatas"] })}
        ${hexFields([{ hex: calldatas[0].slice(2, 10), label: T("选择器 transfer(address,uint256)", "selector transfer(address,uint256)"), cls: 4 }, { hex: calldatas[0].slice(10, 74), label: T("收款方：奖池（教学地址）", "to: prize pool (teaching address)"), cls: 0 }, { hex: calldatas[0].slice(74), label: T("金额 50,000 × 10¹⁸", "amount 50,000 × 10¹⁸"), cls: 3 }], { wrap: 70 })}
        <div class="kv"><span class="k">keccak256(desc)</span><span class="v"><code>${E.short(descHash, 10)}</code></span></div>
        <div class="kv"><span class="k">proposalId</span><span class="v hl"><code style="word-break:break-all">${proposalId}</code></span></div>
        ${mathLine(String.raw`\text{id} = \text{keccak256}\big(\text{abi.encode}(\mathbf{t}, \mathbf{v}, \mathbf{c}, H(\text{desc}))\big)`)}
        <p class="demo-meta">${T("t、v、c：目标、金额、calldata 三个数组。奖池和市场合约是教学地址——公开可见，切勿存入资金。", "t, v, c: the arrays of targets, values and calldata. The prize pool and the market contract are teaching addresses — public, never fund them.")}</p>`;
    } else if (step === 1) {
      P.innerHTML = `<p>${T(`投票延迟：43,200 个区块（Base 每块 2 秒，即 1 天）。状态是“待投票”。投票权不在提交那一刻读取，而是在<strong>快照点</strong> = 提交区块 + 43,200 读取。这一天里，玩家还可以改委托；快照一过，余额再变也不影响这次投票。萨姆此刻有 ${N(o.samVotes)} HBR 的投票权。`, `Voting delay: 43,200 blocks (2-second Base blocks, so one day). The state is Pending. Voting power is not read at the moment of proposing but at the <strong>snapshot</strong> = proposal block + 43,200. During this day players can still change delegations; after the snapshot, balance changes no longer affect this vote. Sam currently has ${N(o.samVotes)} HBR of voting power.`)}</p>
        ${mathLine(String.raw`t_s = t_0 + 43{,}200, \qquad t_{\text{end}} = t_s + 302{,}400 \quad(\text{${T("区块", "blocks")}})`)}
        <p class="demo-meta">${T("这一阶段提案人仍可调用 cancel() 撤回提案（OpenZeppelin v5 只允许在“待投票”状态下由提案人撤回）。", "In this phase the proposer may still call cancel() (OpenZeppelin v5 lets the proposer cancel only while the proposal is Pending).")}</p>`;
    } else if (step === 2) {
      P.innerHTML = `<p>${T("投票期：302,400 个区块（7 天）。每个地址调用一次 <code>castVote(proposalId, support)</code>，support = 0 反对、1 赞成、2 弃权；票重是该地址在快照点的投票权。拖动上面的滑块改变结果。", "Voting period: 302,400 blocks (7 days). Each address calls <code>castVote(proposalId, support)</code> once, with support = 0 Against, 1 For, 2 Abstain; its weight is its voting power at the snapshot. Drag the sliders above to change the outcome.")}</p>
        <div class="kv"><span class="k">${T("赞成 For", "For")}</span><span class="v">${N(o.f)} HBR</span></div>
        <div class="kv"><span class="k">${T("反对 Against", "Against")}</span><span class="v">${N(o.a)} HBR</span></div>
        <div class="kv"><span class="k">${T("弃权 Abstain", "Abstain")}</span><span class="v">${N(o.ab)} HBR</span></div>
        <p class="demo-meta">${T("投票者投的是委托给自己的票，不是钱包余额；没有委托（连自己都没委托）的代币没有票。", "A voter casts the votes delegated to it, not its wallet balance; tokens that were never delegated (not even to oneself) carry no votes.")}</p>`;
    } else if (step === 3) {
      const ok = o.q.passed;
      P.innerHTML = `<p>${ok ? T("投票结束，两道检查都通过：状态变为“已通过”。", "Voting ends and both checks pass: the state becomes Succeeded.") : T("投票结束，至少一道检查没过：状态变为“未通过”，提案到此为止。", "Voting ends and at least one check fails: the state becomes Defeated, and the proposal is over.")}</p>
        ${mathLine(String.raw`\underbrace{${fmt(o.f / 1e6, 3)}\text{M}}_{\text{For}} + \underbrace{${fmt(o.ab / 1e6, 3)}\text{M}}_{\text{Abstain}} = ${fmt(o.q.counted / 1e6, 3)}\text{M} \;${o.q.reached ? String.raw`\ge` : "<"}\; 0.04 \times 100\text{M} = 4\text{M}`)}
        ${mathLine(String.raw`\text{For} = ${fmt(o.f / 1e6, 3)}\text{M} \;${o.q.majority ? ">" : String.raw`\le`}\; \text{Against} = ${fmt(o.a / 1e6, 3)}\text{M}`)}
        <p class="demo-meta">${T("注意：反对票不计入法定人数。反对者投“反对”不会帮提案凑够人数。", "Note: Against votes never count toward quorum, so opponents voting Against cannot push a proposal over the quorum line.")}</p>`;
    } else if (step === 4) {
      P.innerHTML = ok4(o) ? `<p>${T("任何人都可以调用 <code>queue(...)</code>。Governor 把两个动作交给 TimelockController 的 <code>scheduleBatch</code>，最短延迟 172,800 秒（2 天）。这两天是反应窗口：不同意的持币人可以卖出或撤出，守护者可以取消。", "Anyone can call <code>queue(...)</code>. The Governor hands both actions to the TimelockController's <code>scheduleBatch</code> with the minimum delay of 172,800 seconds (2 days). Those two days are the reaction window: holders who disagree can sell or leave, and a guardian can cancel.")}</p>
        ${mathLine(String.raw`\text{eta} = t_{\text{queue}} + 172{,}800\ \text{s}, \qquad T_{\min} = 1 + 7 + 2 = 10\ \text{${T("天", "days")}}`)}` : `<p>${T("提案未通过，没有东西可以排队。<code>queue()</code> 会以 GovernorUnexpectedProposalState 回滚。", "The proposal was defeated; there is nothing to queue. <code>queue()</code> reverts with GovernorUnexpectedProposalState.")}</p>`;
    } else {
      P.innerHTML = ok4(o) ? `<p>${T(`2 天到期后，任何人调用 <code>execute(...)</code>，由时间锁（也就是金库 ${E.short(dao.address, 4)}）依次执行两笔调用。`, `After the 2 days, anyone calls <code>execute(...)</code> and the timelock — which is the treasury, ${E.short(dao.address, 4)} — performs both calls in order.`)}</p>
        <table><tr><th>${T("金库余额", "Treasury balance")}</th><th>${T("之前", "before")}</th><th>${T("之后", "after")}</th></tr>
        <tr><td>${T("HBR（已解锁部分）", "HBR (unlocked so far)")}</td><td>${N(TREASURY_HBR)}</td><td>${N(TREASURY_HBR - 50_000)}</td></tr>
        <tr><td>USDC</td><td>${N(TREASURY_USDC)}</td><td>${N(TREASURY_USDC - 700)}</td></tr></table>
        <p class="demo-meta">${T("余额为示意数字；没有人手里有能单独动用金库的私钥。如果任何一笔调用失败，整批回滚。", "Balances are illustrative. Nobody holds a private key that can move the treasury alone. If either call fails, the whole batch reverts.")}</p>` : `<p>${T("没有执行。金库分文未动。", "Nothing executes. The treasury is untouched.")}</p>`;
    }
  };
  const ok4 = (o) => o.canPropose && o.q.passed;

  bindSliders(root, { "dao-del": (v) => String(v), "dao-for": (v) => (+v).toFixed(1) + "M", "dao-ag": (v) => (+v).toFixed(1) + "M", "dao-ab": (v) => (+v).toFixed(1) + "M" }, (v) => { vals = v; render(); });
  bindStepper(root, "dao-st", 6, (i) => { step = i; render(); });
}
