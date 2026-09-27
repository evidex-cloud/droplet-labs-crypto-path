// l2-landscape — L2 risk scorer: set a chain's properties, get its stage under a simplified reading of
// L2BEAT's Stages framework (spec last edited 2026-05-05) plus a risk profile. Presets use L2BEAT data of 2026-09-27;
// where a preset needs a value the facts do not give, it is set so that it does not change the verdict (marked "simplified").
import { seg, onSeg, slider, stats, meters } from "./_viz.js";

const PRESETS = {
  base: { da: "eth", proof: "fraud", wl: 0, zkOpen: true, node: true, force: 12, noForce: false, up: "sc", exitD: 45, minority: false, chal: 5, scBugsOnly: false },
  arb: { da: "eth", proof: "fraud", wl: 0, zkOpen: true, node: true, force: 24, noForce: false, up: "scdelay", exitD: 10, minority: false, chal: 6.3, scBugsOnly: false },
  op: { da: "eth", proof: "fraud", wl: 0, zkOpen: true, node: true, force: 12, noForce: false, up: "sc", exitD: 45, minority: false, chal: 7, scBugsOnly: false },
  zks: { da: "eth", proof: "zk", wl: 0, zkOpen: false, node: true, force: 24, noForce: true, up: "sc", exitD: 45, minority: true, chal: 0, scBugsOnly: false },
  scroll: { da: "eth", proof: "zk", wl: 0, zkOpen: false, node: true, force: 168, noForce: false, up: "team", exitD: 0, minority: false, chal: 0, scBugsOnly: false },
  hood: { da: "eth", proof: "fraudwl", wl: 2, zkOpen: false, node: false, force: 24, noForce: true, up: "team", exitD: 0, minority: false, chal: 6.3, scBugsOnly: false },
  aztec: { da: "eth", proof: "zk", wl: 0, zkOpen: true, node: true, force: 24, noForce: false, up: "none", exitD: 45, minority: false, chal: 0, scBugsOnly: true },
  valid: { da: "dac", proof: "zk", wl: 0, zkOpen: false, node: true, force: 24, noForce: false, up: "sc", exitD: 45, minority: false, chal: 0, scBugsOnly: false },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let s = { ...PRESETS.base }, preset = "base";
  const names = {
    base: "Base", arb: "Arbitrum One", op: "OP Mainnet", zks: "ZKsync Era", scroll: "Scroll", hood: "Robinhood Chain", aztec: "Aztec",
    valid: T("某个 validium（DAC）", "a validium (DAC)"),
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("L2 风险评分器：它到底在第几阶段？", "L2 risk scorer: which stage is it really?")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设（L2BEAT，2026-09-27）", "Preset (L2BEAT, 2026-09-27)")}</span>
      ${seg("l2-pre", Object.keys(PRESETS).map((k) => [k, names[k]]), preset)}</div>
    <div class="demo-block">
      <div class="demo-row"><span class="demo-label">${T("数据放在哪", "Where the data goes")}</span>
        ${seg("l2-da", [["eth", T("以太坊（blob）", "Ethereum (blobs)")], ["dac", T("链下委员会 / 外部 DA", "off-chain committee / alt-DA")]], s.da)}</div>
      <div class="demo-row"><span class="demo-label">${T("证明系统", "Proof system")}</span>
        ${seg("l2-proof", [["none", T("没有", "none")], ["fraudwl", T("欺诈证明（白名单）", "fraud proofs (whitelist)")], ["fraud", T("欺诈证明（任何人）", "fraud proofs (anyone)")], ["zk", T("有效性证明（ZK）", "validity proofs (ZK)")]], s.proof)}</div>
      <div class="demo-row"><span class="demo-label">${T("谁能升级合约", "Who can upgrade the contracts")}</span>
        ${seg("l2-up", [["none", T("没人（不可变）", "nobody (immutable)")], ["sc", T("只有安全委员会", "Security Council only")], ["scdelay", T("委员会 + 带延迟的治理", "council + delayed governance")], ["team", T("团队多签", "team multisig")]], s.up)}</div>
      <div class="demo-grid">
        ${slider("l2-force", T("强制包含延迟（小时）", "Forced-inclusion delay (hours)"), 0, 336, 1, s.force)}
        ${slider("l2-exit", T("绕过委员会的升级：退出窗口（天）", "Upgrades that skip the council: exit window (days)"), 0, 45, 1, s.exitD)}
        ${slider("l2-chal", T("挑战期（天，欺诈证明）", "Challenge period (days, fraud proofs)"), 0, 14, 0.1, s.chal)}
        ${slider("l2-wl", T("白名单外部挑战者数", "Whitelisted outside challengers"), 0, 10, 1, s.wl)}
      </div>
      <label class="demo-check"><input type="checkbox" class="l2-noforce"> ${T("没有可靠的强制包含通道", "no reliable forced-inclusion path")}</label>
      <label class="demo-check"><input type="checkbox" class="l2-node"> ${T("开源节点软件能仅凭 L1 数据重建状态", "source-available node software can rebuild state from L1 data")}</label>
      <label class="demo-check"><input type="checkbox" class="l2-zkopen"> ${T("任何人都能提交证明 / 在运营方停摆时推进状态", "anyone can submit proofs / advance the state if the operator stops")}</label>
      <label class="demo-check"><input type="checkbox" class="l2-min"> ${T("委员会里的少数派就能阻止用户退出", "a minority of the council can block users' exits")}</label>
      <label class="demo-check"><input type="checkbox" class="l2-bugs"> ${T("委员会的权力只限于链上可证明的漏洞", "council powers limited to bugs provable on-chain")}</label>
    </div>
    <div class="l2-verdict"></div>
    <div class="l2-checks demo-log"></div>
    <div class="l2-meters"></div>
    <p class="demo-meta">${T("规则按 L2BEAT 阶段框架简化（规范最后修订 2026-05-05）；“45 天”表示不存在绕过委员会的升级路径。预设里事实表没有给出的数值已设成不影响结论的值（简化）。阶段衡量的是“谁还能插手”，不是代码有没有漏洞。", "Rules simplified from L2BEAT's Stages framework (spec last edited 2026-05-05); “45 days” means there is no upgrade path that skips the council. Preset values the facts do not give are set so they do not change the verdict (simplified). A stage measures who can still intervene, not whether the code has bugs.")}</p>
    <p class="demo-tip">${T("试试：从 Base 出发，把“谁能升级”改成团队多签，再把强制包含延迟拉到一周——看它掉到哪个阶段；然后换成 Aztec，想一想为什么第 2 阶段的链照样可能出事。", "Try it: start from Base, switch “who can upgrade” to a team multisig, then drag the forced-inclusion delay to a week — see which stage it falls to. Then pick Aztec and ask why a Stage 2 chain can still break.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const el = (id) => root.querySelector("#" + id);
  const setSeg = (name, v) => root.querySelectorAll(`[data-seg="${name}"] button`).forEach((b) => b.classList.toggle("on", b.dataset.v === String(v)));

  const load = (p) => {
    s = { ...PRESETS[p] };
    setSeg("l2-da", s.da); setSeg("l2-proof", s.proof); setSeg("l2-up", s.up);
    el("l2-force").value = String(s.force); el("l2-exit").value = String(s.exitD); el("l2-chal").value = String(s.chal); el("l2-wl").value = String(s.wl);
    $(".l2-noforce").checked = s.noForce; $(".l2-node").checked = s.node; $(".l2-zkopen").checked = s.zkOpen; $(".l2-min").checked = s.minority; $(".l2-bugs").checked = s.scBugsOnly;
    draw();
  };

  const draw = () => {
    s.force = +el("l2-force").value; s.exitD = +el("l2-exit").value; s.chal = +el("l2-chal").value; s.wl = +el("l2-wl").value;
    s.noForce = $(".l2-noforce").checked; s.node = $(".l2-node").checked; s.zkOpen = $(".l2-zkopen").checked; s.minority = $(".l2-min").checked; s.scBugsOnly = $(".l2-bugs").checked;
    el("l2-force-v").textContent = s.noForce ? T("无", "none") : s.force >= 48 ? `${s.force} h ≈ ${(s.force / 24).toFixed(1)} d` : `${s.force} h`;
    el("l2-exit-v").textContent = s.exitD >= 45 ? T("不存在这种升级", "no such path") : `${s.exitD} d`;
    el("l2-chal-v").textContent = `${(+s.chal).toFixed(1)} d`;
    el("l2-wl-v").textContent = String(s.wl);
    const fraud = s.proof === "fraud" || s.proof === "fraudwl";
    const openProofs = s.proof === "fraud" || (s.proof === "zk" && s.zkOpen);
    const hasNonScPath = s.up === "team" || s.up === "scdelay";
    const exitOk = (min) => s.up === "none" || !hasNonScPath || s.exitD >= min;
    const R = [];
    // Stage 0
    const s0 = [
      [s.da === "eth", T("所有重建状态所需的数据都在以太坊上", "all data needed to rebuild the state is on Ethereum")],
      [s.proof !== "none", T("有一个真正运转的证明系统", "a working proof system exists")],
      [!(s.proof === "fraudwl" && s.wl < 5), T("欺诈证明：至少 5 个外部参与者能提交", "fraud proofs: at least 5 outside actors can submit them")],
      [s.node, T("开源节点软件能从 L1 数据重建状态", "source-available node software rebuilds state from L1 data")],
    ];
    const s1 = [
      [!s.noForce, T("排序器审查时，用户能经 L1 强制包含", "users can force transactions via L1 if the sequencer censors")],
      [openProofs || s.proof === "zk", T("运营方停摆时状态仍能推进（或能强制退出）", "the state can still advance (or users can force exits) if the operator stops")],
      [s.up !== "team" || s.exitD >= 5, T("团队多签不能不给退出时间就升级", "a team multisig cannot upgrade without giving time to exit")],
      [exitOk(5), T("绕过委员会的升级：退出窗口 ≥ 5 天", "upgrades that skip the council: exit window ≥ 5 days")],
      [!(s.minority && (s.up === "sc" || s.up === "scdelay")), T("只有攻破 ≥ 75% 的委员会才能卡住退出", "only compromising ≥ 75% of the council can block exits")],
      [!fraud || s.chal >= 5, T("乐观式：挑战期 ≥ 5 天（2026 年 4 月前是 7 天）", "optimistic: challenge period ≥ 5 days (7 days before Apr 2026)")],
    ];
    const s2 = [
      [openProofs, T("证明完全无需许可", "proofs are fully permissionless")],
      [s.up === "none" || ((s.up === "sc" || s.up === "scdelay") && s.scBugsOnly && exitOk(30)) || (s.up === "team" && s.exitD >= 30), T("任何不想要的升级前，用户都有 ≥ 30 天退出", "≥ 30 days to exit before any unwanted upgrade")],
      [s.up === "none" || s.scBugsOnly || s.up === "team", T("委员会只能处理链上可证明的漏洞", "the council may act only on bugs provable on-chain")],
      [!fraud || s.chal >= 7, T("乐观式：挑战期 ≥ 7 天", "optimistic: challenge period ≥ 7 days")],
    ];
    const pass = (list) => list.every(([ok]) => ok);
    let stage;
    if (s.da !== "eth" || s.proof === "none") stage = T("其他（不算 rollup）", "Others (not a rollup)");
    else if (!pass(s0)) stage = T("还不到第 0 阶段", "Not yet Stage 0");
    else if (!pass(s1)) stage = T("第 0 阶段", "Stage 0");
    else if (!pass(s2)) stage = T("第 1 阶段", "Stage 1");
    else stage = T("第 2 阶段", "Stage 2");
    const line = ([ok, txt]) => `<div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${txt}</div>`;
    R.push(`<div><b>${T("第 0 阶段", "Stage 0")}</b></div>`, ...s0.map(line), `<div><b>${T("第 1 阶段", "Stage 1")}</b></div>`, ...s1.map(line), `<div><b>${T("第 2 阶段", "Stage 2")}</b></div>`, ...s2.map(line));
    $(".l2-checks").innerHTML = R.join("");
    const exitText = () => {
      if (s.up === "none") return T("不可升级", "immutable");
      if (s.up === "sc") return T("无：只有委员会能升级", "none: only the council can upgrade");
      if (s.up === "scdelay") return s.exitD >= 45 ? T("无延迟路径；委员会可即时升级", "no delayed path; council can act instantly") : T(`治理升级 ${s.exitD} 天；委员会可即时升级`, `${s.exitD} d for governance; council can act instantly`);
      return s.exitD === 0 ? T("无：团队可即时升级", "none: the team can upgrade instantly") : `${Math.min(s.exitD, 45)} d`;
    };
    const wd = fraud ? +s.chal : 1; // validity-proof withdrawals: about a day (proof + execution delay), simplified
    const escape = s.noForce ? null : s.force / 24 + wd;
    $(".l2-verdict").innerHTML = stats([
      [T("结论", "Verdict"), stage, /2/.test(stage) ? "pos" : /1/.test(stage) ? "acc" : "neg"],
      [T("被审查时，把钱取回 L1 的最长时间", "Worst-case time to get funds to L1 if censored"), escape == null ? T("无保证", "not guaranteed") : `≈ ${escape.toFixed(1)} ${T("天", "days")}`, escape == null ? "neg" : ""],
      [T("升级前的退出窗口", "Exit window before upgrades"), exitText()],
    ]);
    const lvl = (x) => (x === 0 ? [T("低", "low"), 3] : x === 1 ? [T("中", "medium"), 4] : [T("高", "high"), 2]);
    const rows = [
      [T("状态验证", "State validation"), openProofs ? 0 : s.proof === "none" ? 2 : 1],
      [T("数据可用性", "Data availability"), s.da === "eth" ? 0 : 2],
      [T("升级 / 退出窗口", "Upgrades / exit window"), s.up === "none" ? 0 : s.up === "team" && s.exitD < 5 ? 2 : s.minority ? 2 : 1],
      [T("排序器失灵", "Sequencer failure"), s.noForce ? 2 : s.force > 24 ? 1 : 0],
      [T("状态提交者失灵", "Proposer failure"), openProofs ? 0 : 1],
    ];
    $(".l2-meters").innerHTML = meters(rows.map(([lab, x]) => { const [t, c] = lvl(x); return [lab, 3 - x, 3, c, t]; }));
  };

  onSeg(root, "l2-pre", (v) => { preset = v; load(v); });
  onSeg(root, "l2-da", (v) => { s.da = v; draw(); });
  onSeg(root, "l2-proof", (v) => { s.proof = v; draw(); });
  onSeg(root, "l2-up", (v) => { s.up = v; draw(); });
  for (const id of ["l2-force", "l2-exit", "l2-chal", "l2-wl"]) el(id).addEventListener("input", draw);
  for (const c of [".l2-noforce", ".l2-node", ".l2-zkopen", ".l2-min", ".l2-bugs"]) $(c).addEventListener("change", draw);
  load(preset);
}
