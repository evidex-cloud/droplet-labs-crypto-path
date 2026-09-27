// governance-flash — Mallory's flash-loan vote against Harbor DAO, with and without ERC20Votes snapshots.
// Hypothetical: we assume some market lends HBR. Fees and rates are illustrative; the loot is valued by actually selling
// the treasury's 5,000,000 HBR into the launch pool (cpSwap) plus its USDC. Simulation — no network.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

const TREASURY_HBR = 5_000_000, TREASURY_USDC = 100_000, PRICE = 0.02, QUORUM = 4_000_000; // USDC illustrative

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let rule = "live", vals = {};
  const usd = (x) => D.fmtUsd(x, 0);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("马洛里的闪电贷投票 vs 快照防御", "Mallory's flash-loan vote vs the snapshot defense")}</div>
    <div class="demo-row"><span class="demo-label">${T("投票权怎么读", "How voting power is read")}</span>
      ${seg("gf-rule", [["live", T("当前余额（Beanstalk 式）", "current balance (Beanstalk-style)")], ["snap", T("快照（ERC20Votes）", "snapshot (ERC20Votes)")], ["hold", T("快照，但马洛里提前借 8 天", "snapshot, but Mallory borrows 8 days early")]], rule)}</div>
    <div class="demo-grid">
      ${slider("gf-b", T("马洛里借入的 HBR（百万）", "HBR Mallory borrows (millions)"), 1, 20, 0.5, 6)}
      ${slider("gf-ag", T("诚实持有人的反对票（百万）", "Honest Against votes (millions)"), 0, 10, 0.1, 2)}
      ${slider("gf-r", T("借 HBR 的年利率（示意）", "HBR borrow rate, APR (illustrative)"), 1, 100, 1, 20)}
    </div>
    <div class="gf-stats"></div>
    <div class="gf-math"></div>
    <div class="demo-log gf-log"></div>
    <p class="demo-tip">${T("看什么：如果投票权按当前余额算，几十美元的闪电贷手续费就能买下金库；改成快照读票，同一笔闪电贷的票数归零。但快照挡不住“提前借、跨过快照一直拿着”——这时剩下的防线是 2 天时间锁和守护者的取消权。", "What to notice: if voting power is read from current balances, a flash-loan fee of a few dozen dollars buys the treasury; read it from a snapshot and the same loan carries zero votes. A snapshot does not stop borrowing early and holding across it — then the remaining defenses are the 2-day timelock and the guardian's cancel right.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const B = vals["gf-b"] * 1e6, Ag = vals["gf-ag"] * 1e6, apr = vals["gf-r"] / 100;
    const sell = D.cpSwap(D.HARBOR.pool, TREASURY_HBR, "xToY");
    const loot = sell.out + TREASURY_USDC;
    const flash = D.flashLoanVoteCost({ votesNeeded: B, feeBps: 5, price: PRICE });
    const holdCost = B * PRICE * apr * (8 / 365);
    const votes = rule === "snap" ? 0 : B;
    const q = D.quorumReached({ forVotes: votes, againstVotes: Ag, abstain: 0, supply: D.HARBOR.totalSupply, quorumPct: 0.04 });
    const cost = rule === "hold" ? holdCost : flash.feeUSD;
    const passes = q.passed;
    const stolen = passes && rule === "live";
    const log = $(".gf-log");
    log.innerHTML = "";
    if (rule === "live") {
      logLine(log, `1 · ${T("闪电贷借入", "flash-borrow")} ${fmt(B, 3)} HBR`);
      logLine(log, `2 · delegate(Mallory) → ${T("当前投票权", "current votes")} = ${fmt(B, 3)}`);
      logLine(log, `3 · ${T("投票并立即执行（没有快照、没有时间锁）", "vote and execute at once (no snapshot, no timelock)")}: ${fmt(votes, 3)} ${T("赞成", "For")} vs ${fmt(Ag, 3)} ${T("反对", "Against")}`, passes ? "bad" : "ok");
      logLine(log, `4 · ${T("归还", "repay")} ${fmt(B, 3)} HBR + ${D.fmtNum(flash.feeTokens)} HBR ${T("手续费（0.05%，示意）", "fee (0.05%, illustrative)")}`);
      logLine(log, passes ? `→ ${T("金库被转走，全部发生在一笔交易里", "treasury drained, all inside one transaction")}` : `→ ${T("票数不够，攻击失败，只损失手续费", "not enough votes: attack fails, only the fee is lost")}`, passes ? "bad" : "ok");
    } else if (rule === "snap") {
      logLine(log, `1 · ${T("提案在区块 t₀ 提交；快照 t_s = t₀ + 43,200", "proposal made at block t₀; snapshot t_s = t₀ + 43,200")}`);
      logLine(log, `2 · ${T("马洛里在投票期内闪电贷借入", "Mallory flash-borrows during the vote:")} ${fmt(B, 3)} HBR`);
      logLine(log, `3 · getPastVotes(Mallory, t_s) = 0 → ${T("赞成 0 票", "0 votes For")}`, "ok");
      logLine(log, `→ ${T("攻击失败：借来的代币在快照时不存在", "attack fails: the borrowed tokens did not exist at the snapshot")}`, "ok");
    } else {
      logLine(log, `1 · ${T("马洛里在提案前借入并委托给自己，一直拿到投票结束（8 天）", "Mallory borrows before the proposal, self-delegates and holds through the vote (8 days)")}`);
      logLine(log, `2 · ${T("快照时票数", "votes at snapshot")} = ${fmt(B, 3)}: ${fmt(votes, 3)} ${T("赞成", "For")} vs ${fmt(Ag, 3)} ${T("反对", "Against")}`, passes ? "warn" : "ok");
      logLine(log, `3 · ${T("利息", "interest")} ≈ ${usd(holdCost)}${T("，但出借方要求超额抵押：马洛里得先锁住价值超过", ", but lenders require over-collateral: Mallory must first lock more than")} ${usd(B * PRICE)}${T(" 的资产", " of assets")}`);
      logLine(log, passes ? `4 · ${T("投票通过 → 进入 2 天时间锁：持有人可以撤出，守护者可以取消", "vote passes → 2-day timelock: holders can exit, the guardian can cancel")}` : `4 · ${T("票数不够，攻击失败", "not enough votes: attack fails")}`, passes ? "warn" : "ok");
    }
    $(".gf-stats").innerHTML = stats([
      [T("马洛里计入的票", "Mallory's counted votes"), fmt(votes, 3), votes ? "neg" : "pos"],
      [T("达到法定人数且多数？", "Quorum and majority?"), passes ? T("是", "yes") : T("否", "no"), passes ? "neg" : "pos"],
      [T("攻击成本", "Attack cost"), usd(cost)],
      [T("可变现的金库价值", "Treasury value if dumped"), usd(loot), "acc"],
      [T("马洛里到手", "Mallory takes"), stolen ? usd(loot - cost) : rule === "hold" && passes ? T("看守护者", "up to the guardian") : "$0", stolen ? "neg" : "pos"],
    ]);
    const tm = (x, d) => fmt(x, d).replace(/([kMBT])$/, String.raw`\text{$1}`);
    $(".gf-math").innerHTML = mathLine(String.raw`\underbrace{${tm(B, 3)} \times 0.0005}_{\text{${T("闪电贷手续费", "flash-loan fee")}}} = ${tm(flash.feeTokens, 4)}\ \text{HBR} = \$${flash.feeUSD.toFixed(0)} \;\ll\; \underbrace{\$${tm(loot, 3)}}_{\text{${T("金库", "treasury")}}}`) +
      mathLine(String.raw`\text{${T("法定人数：", "quorum: ")}} ${tm(votes, 3)} \;${votes >= QUORUM ? String.raw`\ge` : "<"}\; 4\text{M}, \qquad \text{${T("赞成", "For")}} ${votes > Ag ? ">" : String.raw`\le`} \text{${T("反对", "Against")}}`);
  };
  bindSliders(root, { "gf-b": (v) => (+v).toFixed(1) + "M", "gf-ag": (v) => (+v).toFixed(1) + "M", "gf-r": (v) => v + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "gf-rule", (v) => { rule = v; draw(); });
}
