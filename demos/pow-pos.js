// pow-pos — what would an attack cost? Proof of stake: q × N × P (costToAttack in _defi.js), plus what gets slashed.
// Proof of work: hash power needed to out-mine the honest network, its electricity for the attack window, and the mining
// revenue forgone (hashprice). Hardware — the largest PoW cost — is shown as a machine count only (no price in the facts).
// Prices are illustrative inputs, not forecasts.
import * as D from "./_defi.js";
import { slider, bindSliders, seg, onSeg, stats, mathLine, meters, fmt } from "./_viz.js";

const MACHINE_THS = 270; // one current-generation ASIC (Antminer S21 XP class), TH/s

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let goal = "third", vals = {};
  const usd = (x) => (x >= 1e9 ? "$" + (x / 1e9).toFixed(1) + "B" : x >= 1e6 ? "$" + (x / 1e6).toFixed(2) + "M" : D.fmtUsd(x, 0));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("攻击要花多少钱？权益证明 vs 工作量证明", "What would an attack cost? Proof of stake vs proof of work")}</div>
    <div class="cmp">
      <div class="cmp-cell hl"><h5>${T("权益证明（以太坊）", "Proof of stake (Ethereum)")}</h5>
        ${slider("pp-n", T("质押总量 N（百万 ETH）", "Total staked N (million ETH)"), 5, 120, 0.1, 43.4)}
        ${slider("pp-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 500, 10000, 50, 2700)}
        <div class="demo-label">${T("攻击目标", "Attack goal")}</div>
        ${seg("pp-goal", [["third", T("1/3：停止或破坏最终性", "1/3: halt or break finality")], ["half", T("1/2：操纵链头", "1/2: steer the head")], ["twothirds", T("2/3：最终确定任何东西", "2/3: finalize anything")]], goal)}
        <div class="pp-pos"></div>
      </div>
      <div class="cmp-cell cold"><h5>${T("工作量证明（比特币）", "Proof of work (Bitcoin)")}</h5>
        ${slider("pp-h", T("全网算力（EH/s）", "Network hash rate (EH/s)"), 100, 1500, 10, 900)}
        ${slider("pp-j", T("矿机能效（J/TH）", "Machine efficiency (J/TH)"), 8, 30, 0.5, 12)}
        ${slider("pp-e", T("电价（美元/千瓦时，示意）", "Electricity ($/kWh, illustrative)"), 0.02, 0.15, 0.005, 0.05)}
        ${slider("pp-hp", T("挖矿收益 hashprice（美元/PH/天）", "Hashprice ($ per PH/s per day)"), 20, 60, 1, 35)}
        ${slider("pp-t", T("攻击持续（小时）", "Attack duration (hours)"), 1, 72, 1, 6)}
        <div class="pp-pow"></div>
      </div>
    </div>
    <div class="pp-math"></div>
    <div class="demo-label">${T("美元规模对比（对数刻度）", "Dollar scale compared (log scale)")}</div>
    <div class="pp-meters"></div>
    <p class="demo-meta">${T("工作量证明一侧没有计入硬件成本——它是最大的一笔，而且这么多矿机根本租不到。权益证明一侧的“需要控制的质押”是下限：大量买入会把价格推高。", "The proof-of-work side leaves out hardware, the largest cost — and that many machines are not for rent. The proof-of-stake stake figure is a floor: buying that much would push the price up.")}</p>
    <p class="demo-tip">${T("试试：把权益证明的目标从 1/3 换到 2/3，再把工作量证明的攻击时长拉到 72 小时。注意两种成本的性质不同：权益证明的钱是被锁住、作弊才被销毁的资本；工作量证明的钱是每小时都在烧掉的电费和放弃的收入。", "Try it: switch the proof-of-stake goal from 1/3 to 2/3, then drag the proof-of-work attack to 72 hours. Notice the costs are different in kind: proof of stake needs capital that is locked and destroyed only for cheating; proof of work burns electricity and forgone revenue every hour.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const N = vals["pp-n"] * 1e6, P = vals["pp-p"];
    const frac = goal === "third" ? 1 / 3 : goal === "half" ? 1 / 2 : 2 / 3;
    const need = D.costToAttack({ totalStake: N, fraction: frac, price: P });
    const slashedUsd = goal === "half" ? 0 : D.costToAttack({ totalStake: N, fraction: 1 / 3, price: P }).usd;
    const note = goal === "third"
      ? T("离线即可让最终性停摆（无罚没，但不活跃泄漏会在数周内慢慢耗掉离线质押）；若要让两个冲突检查点都被最终确定，这 1/3 会因双重投票被罚没。", "Going offline halts finality (no slashing, but the inactivity leak drains the offline stake over weeks); finalizing two conflicting checkpoints gets this third slashed for double voting.")
      : goal === "half"
        ? T("可以左右尚未最终确定的区块的分叉选择、审查交易；已经最终确定的区块不受影响。", "Can steer the fork choice of blocks that are not yet final and censor transactions; finalized blocks are unaffected.")
        : T("能最终确定任何历史、随意审查；若最终确定与现有检查点冲突的历史，至少 1/3 的质押可被证明有罪并被罚没。", "Can finalize any history and censor at will; finalizing history that conflicts with an existing checkpoint makes at least 1/3 of stake provably guilty and slashed.");
    $(".pp-pos").innerHTML = stats([
      [T("需要控制的质押", "Stake to control"), fmt(need.stake) + " ETH", "acc"],
      [T("按示意价格", "At the illustrative price"), usd(need.usd), "neg"],
      [T("每日发行（对照）", "Daily issuance (for scale)"), fmt(D.ethAnnualIssuance(N) / 365.25) + " ETH"],
    ]) + `<p class="demo-meta">${note}</p>`;

    const H = vals["pp-h"] * 1e18, eff = vals["pp-j"], price = vals["pp-e"], hp = vals["pp-hp"], hours = vals["pp-t"];
    const ths = H / 1e12, machines = ths / MACHINE_THS, watts = ths * eff;           // attacker must match the honest network
    const energyUsd = (watts / 1000) * hours * price, forgone = (H / 1e15) * hp * (hours / 24);
    $(".pp-pow").innerHTML = stats([
      [T("需要的算力（≥ 全网）", "Hash power needed (≥ network)"), fmt(vals["pp-h"]) + " EH/s", "acc"],
      [T("当代矿机台数（每台 270 TH/s）", "Current-generation machines (270 TH/s each)"), fmt(machines)],
      [T("功率", "Power draw"), (watts / 1e9).toFixed(1) + " GW"],
      [T("攻击期间电费", "Electricity for the attack"), usd(energyUsd), "neg"],
      [T("放弃的挖矿收入", "Mining revenue forgone"), usd(forgone), "neg"],
    ]);
    $(".pp-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{PoS: } q N P &= ${frac.toFixed(3)} \times \text{${fmt(N)} ETH} \times \text{\$${fmt(P)}} \\ &= \text{\$${fmt(need.usd)}} \\ \text{PoW: } H \eta t &= \text{${fmt(ths)} TH/s} \times ${eff}\,\text{J/TH} \times ${hours}\,\text{h} \\ &= ${fmt(watts * hours / 1e9)}\,\text{GWh} \end{aligned}`);
    const L = (x) => Math.max(Math.log10(Math.max(x, 1)), 0);
    $(".pp-meters").innerHTML = meters([
      [T("PoS：需要控制的质押", "PoS: stake to control"), L(need.usd), 12, 0, usd(need.usd)],
      [T("PoS：破坏最终性时被罚没", "PoS: slashed if finality is broken"), L(slashedUsd), 12, 2, slashedUsd ? usd(slashedUsd) : "—"],
      [T("PoW：攻击期间电费", "PoW: electricity for the attack"), L(energyUsd), 12, 4, usd(energyUsd)],
      [T("PoW：放弃的挖矿收入", "PoW: mining revenue forgone"), L(forgone), 12, 1, usd(forgone)],
    ]);
  };
  bindSliders(root, {
    "pp-n": (v) => (+v).toFixed(1) + "M", "pp-p": (v) => "$" + fmt(+v), "pp-h": (v) => v + " EH/s", "pp-j": (v) => v + " J/TH",
    "pp-e": (v) => "$" + (+v).toFixed(3), "pp-hp": (v) => "$" + v, "pp-t": (v) => v + " h",
  }, (v) => { vals = v; draw(); });
  onSeg(root, "pp-goal", (v) => { goal = v; draw(); });
}
