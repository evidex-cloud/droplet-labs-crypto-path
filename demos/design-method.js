// design-method — Harbor's design canvas. Pick an option for each of ten components; the tool writes the trust register
// (party, powers, asset, value at risk, cost of corruption, margin m = CoC/VaR), sums the unprotected value
// U = Σ VaR·1[CoC ≤ VaR] and lists red flags with the real incident each one resembles.
// Values are illustrative (HBR $0.02, ETH $2,700, SOL $125). Engine numbers: _defi.costToAttack (chains),
// _defi.cpGetAmountIn (buying quorum), _defi.cpGetAmountOut (dumping unbacked HBR). Key costs are an explicit
// assumption ($20,000 per independently stolen key). Rows whose cost is legal or social (not priced) are listed
// but not summed. No network.
import * as D from "./_defi.js";
import { seg, onSeg, stats, mathLine, esc, fmt } from "./_viz.js";

const KEY = 20000; // assumed cost to steal one independent key or account (a teaching assumption)
const POOL = { x: 5_000_000, y: 100_000 };
const V = { fdv: 2_000_000, pool: 200_000, treasury: 227_000, players: 200_000, shop: 50_000, cup: 1_211, loan: 27_000 };
const ONCHAIN = V.fdv + 100_000 + 100_000 + V.loan; // all HBR at FDV + pool USDC + treasury USDC + 10 ETH
const QUORUM_CAPITAL = D.cpGetAmountIn(4_000_000, POOL.y, POOL.x);          // ≈ 401,203.61
const DUMP_ALL = D.cpGetAmountOut(100_000_000, POOL.x, POOL.y);             // ≈ 95,224 (unlimited mint)
const DUMP_RATE = D.cpGetAmountOut(1_000_000 + 250_000 * 4, POOL.x, POOL.y); // ≈ 28,510 (rate limit, 4 h)
const MANIP = D.cpManipulationCost({ x: POOL.x, y: POOL.y, targetPriceMultiple: 2 });
const CHAIN_ETH = D.costToAttack({ totalStake: 43.4e6, fraction: 1 / 3, price: 2700 }).usd;
const CHAIN_SOL = D.costToAttack({ totalStake: 437.5e6, fraction: 1 / 3, price: 125 }).usd;
const CHAIN_APP = D.costToAttack({ totalStake: 30e6, fraction: 1 / 3, price: 0.02 }).usd;

const row = (party, powers, asset, varUsd, coc, cocText) => ({ party, powers, asset, varUsd, coc, cocText });
const flag = (sev, zh, en) => ({ sev, zh, en });

const COMPONENTS = [
  { id: "chain", zh: "链", en: "Chain", options: [
    { v: "base", zh: "Base（第 1 阶段 L2）", en: "Base (Stage 1 L2)",
      rows: () => [row(["Base 安全委员会", "Base Security Council"], "U", ["Base 上的一切", "everything on Base"], ONCHAIN, null, ["≥ 8 名具名成员中的 ≥ 75%（法律与声誉）", "≥ 75% of ≥ 8 named members (legal, reputational)"]),
        row(["Base 排序器", "Base sequencer"], "C H", ["时间（≤ 12 小时）", "timing (≤ 12 h)"], 0, null, ["一家公司；可强制打包", "one company; forced inclusion"])] },
    { v: "l1", zh: "以太坊 L1", en: "Ethereum L1",
      rows: () => [row(["以太坊验证者", "Ethereum validators"], "H", ["一切", "everything"], ONCHAIN, CHAIN_ETH, null)],
      flags: () => [flag("warn", "成本：平静时每位玩家每月约 0.60 美元，2021 年式高峰时约 405 美元——高峰期违反“≤ 1 美分”的需求。", "Cost: about $0.60 per player a month at quiet fees and about $405 at a 2021-style peak — the ≤ $0.01 requirement fails at peaks.")] },
    { v: "app", zh: "Harbor 应用链", en: "Harbor app-chain",
      rows: () => [row(["Harbor 自己的验证者（质押 HBR）", "Harbor's own validators (staked HBR)"], "C S H", ["资金池 + 金库", "pool + treasury"], V.pool + V.treasury, CHAIN_APP, null)],
      flags: () => [flag("bad", "质押的价值低于它守护的价值（m ≈ 0.47）：见应用链一课。", "The stake is worth less than what it guards (m ≈ 0.47): see the app-chains lesson."), flag("warn", "没有原生 USDC，一切都要桥进来。", "No native USDC; everything must be bridged in.")] },
    { v: "sol", zh: "Solana", en: "Solana",
      rows: () => [row(["Solana 验证者", "Solana validators"], "H", ["一切", "everything"], ONCHAIN, CHAIN_SOL, null)],
      flags: () => [flag("warn", "HBR、Boats 和 DAO 要用 Rust 重写；玩家的 EVM 钱包不能用；一个客户端家族运行约 85% 的质押。", "HBR, Boats and the DAO must be rewritten in Rust; players' EVM wallets won't work; one client family runs about 85% of stake.")] },
  ] },
  { id: "token", zh: "HBR 代币", en: "HBR token", options: [
    { v: "immutable", zh: "不可升级，管理员已放弃", en: "non-upgradeable, admin renounced", rows: () => [] },
    { v: "proxy", zh: "代理合约，管理员可升级", en: "proxy, admin can upgrade",
      rows: (c) => [row(["管理员（升级代币）", "admin (token upgrade)"], "U S", ["HBR 总量", "HBR supply"], V.fdv, adminCoc(c), null)],
      flags: () => [flag("warn", "持有人必须信任升级密钥；“固定总量”不再可信。", "Holders must trust the upgrade key; a fixed supply is no longer credible.")] },
    { v: "mint", zh: "雷米的钱包握有铸造权", en: "Remi's wallet holds the mint role",
      rows: () => [row(["雷米的钱包", "Remi's wallet"], "S", ["HBR 总量", "HBR supply"], V.fdv, KEY, null)],
      flags: () => [flag("bad", "所有者可铸造：IoTeX ioTube（2026-02）所有者密钥被盗，铸出 4.1 亿枚 CIOTX。", "Owner mint: IoTeX ioTube (Feb 2026), a stolen owner key minted 410M CIOTX.")] },
  ] },
  { id: "admin", zh: "管理员密钥（商店、暂停）", en: "Admin keys (shop, pause)", options: [
    { v: "eoa", zh: "一个 EOA", en: "one EOA",
      rows: () => [row(["一把管理员密钥", "one admin key"], "U S H", ["商店沉淀", "shop float"], V.shop, KEY, null)],
      flags: () => [flag("bad", "一把密钥控制升级：一台被攻破的笔记本就够了。", "One key controls upgrades: one compromised laptop is enough.")] },
    { v: "safe23", zh: "2-of-3 Safe，无延迟", en: "2-of-3 Safe, no delay",
      rows: () => [row(["2-of-3 Safe", "2-of-3 Safe"], "U S H", ["商店沉淀", "shop float"], V.shop, 2 * KEY, null)],
      flags: () => [flag("bad", "没有时间锁：Drift（2026-04）2-of-5、零时间锁，损失 2.8526 亿美元。", "No timelock: Drift (Apr 2026), 2-of-5 with zero timelock, lost $285.26M.")] },
    { v: "safe35", zh: "3-of-5 Safe + 48 小时", en: "3-of-5 Safe + 48 h",
      rows: () => [row(["3-of-5 Safe + 48 小时", "3-of-5 Safe + 48 h"], "U S H", ["商店沉淀", "shop float"], V.shop, 3 * KEY, null)] },
  ] },
  { id: "treasury", zh: "金库", en: "Treasury", options: [
    { v: "eoa", zh: "团队钱包", en: "team wallet", rows: (c) => [treasuryRow(c, ["团队钱包", "team wallet"], KEY)],
      flags: () => [flag("bad", "22.7 万美元的金库只由一把钥匙守着。", "A $227,000 treasury behind one key.")] },
    { v: "safe", zh: "工作室 3-of-5 Safe", en: "studio 3-of-5 Safe", rows: (c) => [treasuryRow(c, ["工作室 Safe", "studio Safe"], 3 * KEY)],
      flags: () => [flag("warn", "玩家必须信任工作室来保管金库。", "Players must trust the studio with the treasury.")] },
    { v: "dao", zh: "DAO：Governor + Timelock", en: "DAO: Governor + Timelock", rows: (c) => [treasuryRow(c, ["DAO 投票人（法定人数 400 万）", "DAO voters (quorum 4M)"], c.lp === "treasury" ? QUORUM_CAPITAL - (100_000 + QUORUM_CAPITAL) : QUORUM_CAPITAL)] },
  ] },
  { id: "lp", zh: "LP 代币", en: "LP tokens", options: [
    { v: "team", zh: "团队钱包", en: "team wallet",
      rows: () => [row(["团队钱包（LP）", "team wallet (LP)"], "S", ["资金池", "pool"], V.pool, KEY, null)],
      flags: () => [flag("bad", "团队能撤走流动性：典型的“拉地毯”跑路形态。", "The team can pull the liquidity: the classic rug-pull shape.")] },
    { v: "treasury", zh: "直接交给金库", en: "straight to the treasury", rows: () => [],
      flags: (c) => c.treasury === "dao" ? [flag("bad", "循环依赖：买法定人数的 USDC 流进 DAO 能撤走的资金池，投票自己给自己买单。", "Circular: the USDC spent buying quorum flows into a pool the DAO can withdraw — the vote pays for itself.")] : [] },
    { v: "locked", zh: "归 DAO，锁到第 48 个月", en: "DAO-owned, locked to month 48", rows: () => [],
      flags: () => [flag("info", "代价：第 48 个月之前无法迁移流动性。", "The price: liquidity cannot migrate before month 48.")] },
  ] },
  { id: "oracle", zh: "价格来源", en: "Price source", options: [
    { v: "spot", zh: "HBR 资金池现价", en: "HBR pool spot",
      rows: () => [row(["任何拿得到闪电贷的人", "anyone with a flash loan"], "S", ["按资金池定价的一切", "anything priced from the pool"], V.pool, MANIP.roundTripLoss, null)],
      flags: () => [flag("bad", `现价预言机：推到 2 倍要 ${fmt(MANIP.amountIn, 4)} USDC 本金，来回只亏 ${MANIP.roundTripLoss.toFixed(2)} 美元（Mango、Tectonic 的形态）。`, `Spot oracle: 2× takes ${fmt(MANIP.amountIn, 4)} USDC of capital but a round trip loses only $${MANIP.roundTripLoss.toFixed(2)} (the Mango and Tectonic shape).`)] },
    { v: "twap", zh: "30 分钟 TWAP", en: "30-minute TWAP",
      rows: () => [row(["有耐心、有本金的操纵者", "a patient manipulator with capital"], "S", ["按资金池定价的一切", "anything priced from the pool"], V.pool, 100_000, null)],
      flags: () => [flag("warn", "TWAP 挡住了闪电贷，但薄资金池仍能被真金白银推动（4 倍要 100,000 USDC）。", "TWAP stops flash loans, but a thin pool can still be pushed with real capital (4× takes 100,000 USDC).")] },
    { v: "median", zh: "多源中位数（仅 ETH/USD）", en: "median of sources (ETH/USD only)",
      rows: () => [row(["ETH/USD 预言机网络", "ETH/USD oracle network"], "S", ["DAO 的 10 ETH 抵押", "the DAO's 10 ETH collateral"], V.loan, null, ["多数独立节点运营方", "a majority of independent node operators"])] },
  ] },
  { id: "bridge", zh: "跨链桥（第二阶段）", en: "Bridge (phase 2)", options: [
    { v: "none", zh: "暂不桥接", en: "no bridge yet", rows: () => [] },
    { v: "wrapper", zh: "第三方包装", en: "third-party wrapper",
      rows: () => [row(["别人的跨链桥", "someone else's bridge"], "S", ["Solana 上的 wHBR + 资金池 USDC", "wHBR on Solana + pool USDC"], DUMP_ALL, null, ["未知：别人的配置", "unknown: someone else's settings"])],
      flags: () => [flag("bad", "Harbor 控制不了验证者，Solana 上的持有人无法给风险封顶。", "Harbor doesn't control the verifier; Solana holders cannot cap their risk.")] },
    { v: "one", zh: "自建适配器，1-of-1 验证者", en: "own adapter, 1-of-1 verifier",
      rows: () => [row(["单个验证者", "a single verifier"], "S", ["资金池 USDC（无背书 HBR）", "pool USDC (unbacked HBR)"], DUMP_ALL, KEY, null)],
      flags: () => [flag("bad", "1-of-1 验证者：KelpDAO（2026-04）约 2.9 亿美元。", "A 1-of-1 verifier: KelpDAO (Apr 2026), about $290M.")] },
    { v: "multi", zh: "2 必需 + 3 选 2 + 限速", en: "2 required + 2 of 3 + rate limit",
      rows: () => [row(["4 个独立验证者", "4 independent verifiers"], "S", ["资金池 USDC（4 小时限速内）", "pool USDC (within the 4 h rate limit)"], DUMP_RATE, 4 * KEY, null)] },
  ] },
  { id: "front", zh: "前端", en: "Front end", options: [
    { v: "single", zh: "单一域名和托管", en: "one domain and host",
      rows: () => [row(["域名/托管/依赖包", "domain / host / packages"], "S", ["访客签下的授权（一天）", "visitors' approvals (one day)"], V.shop, KEY / 2, null)],
      flags: () => [flag("bad", "一个托管账户就能改写签名提示：Bybit 的 S3 存储桶（2025-02）。", "One hosting account can rewrite signing prompts: Bybit's S3 bucket (Feb 2025).")] },
    { v: "hardened", zh: "IPFS + ENS + 签名发布", en: "IPFS + ENS + signed releases",
      rows: () => [row(["发布流程（多个独立步骤）", "release pipeline (several independent steps)"], "S", ["访客签下的授权（一天）", "visitors' approvals (one day)"], V.shop, 3 * KEY, null)] },
  ] },
  { id: "results", zh: "比赛结果", en: "Race results", options: [
    { v: "onchain", zh: "每场都写上链", en: "every race on chain", rows: () => [],
      flags: () => [flag("warn", "每赛季约 1.105 亿 Gas、永久公开；物理计算仍在链下，信任只是挪到了发布者身上。", "About 110.5M gas a season and public forever; physics still runs off chain, so trust just moves to the poster.")] },
    { v: "root", zh: "Merkle 根 + 押金 + 2 小时质疑", en: "Merkle root + bond + 2 h challenge",
      rows: () => [row(["游戏服务器（可被质疑）", "game servers (challengeable)"], "S", ["Cup 市场", "Cup market"], V.cup, null, ["押金被没收 + 2 小时内没人质疑", "bond lost + nobody challenges within 2 h"])] },
    { v: "db", zh: "只在服务器数据库里", en: "server database only",
      rows: () => [row(["工作室的服务器", "the studio's server"], "S", ["Cup 市场", "Cup market"], V.cup, 0, null)],
      flags: () => [flag("bad", "工作室独自裁决一个自己也能下注的市场。", "The studio alone decides a market it could bet on.")] },
  ] },
  { id: "onboard", zh: "玩家入门", en: "Onboarding", options: [
    { v: "seed", zh: "EOA + 助记词", en: "EOA + seed phrase", rows: () => [],
      flags: () => [flag("warn", "5,000 名新手各抄 12 个词：丢钥匙和被钓鱼的风险都落在玩家身上。", "5,000 newcomers each writing 12 words: key loss and phishing land on players.")] },
    { v: "passkey", zh: "通行密钥智能账户 + 代付", en: "passkey smart account + paymaster",
      rows: () => [row(["代付方", "paymaster"], "C", ["被代付的操作（玩家仍可自付 Gas）", "sponsored actions (players can still pay gas)"], 0, null, ["Harbor 自己；每月约 243 美元", "Harbor itself; about $243 a month"])] },
    { v: "custodial", zh: "Harbor 托管玩家钥匙", en: "Harbor holds players' keys",
      rows: () => [row(["Harbor（托管方）", "Harbor (custodian)"], "C S F", ["玩家资产", "players' assets"], V.players, 3 * KEY, null)],
      flags: () => [flag("bad", "托管：Mt. Gox（2014）、FTX（2022）的教训——玩家不再拥有自己的东西。", "Custody: the Mt. Gox (2014) and FTX (2022) lesson — players no longer own their items.")] },
  ] },
];
function adminCoc(c) { return c.admin === "eoa" ? KEY : c.admin === "safe23" ? 2 * KEY : 3 * KEY; }
function treasuryRow(c, party, coc) {
  const withLp = c.lp === "treasury";
  return row(party, "S U", withLp ? ["金库 + 资金池（LP）", "treasury + pool (LP)"] : ["金库", "treasury"], V.treasury + (withLp ? V.pool : 0), coc, null);
}

const PRESETS = {
  draft: { chain: "base", token: "mint", admin: "eoa", treasury: "dao", lp: "treasury", oracle: "median", bridge: "one", front: "single", results: "db", onboard: "passkey" },
  harbor: { chain: "base", token: "immutable", admin: "safe35", treasury: "dao", lp: "locked", oracle: "median", bridge: "multi", front: "hardened", results: "root", onboard: "passkey" },
  control: { chain: "app", token: "proxy", admin: "safe23", treasury: "safe", lp: "team", oracle: "spot", bridge: "wrapper", front: "single", results: "db", onboard: "custodial" },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (pair) => (en ? pair[1] : pair[0]);
  const pick = { ...PRESETS.harbor };
  const POW = { C: T("审查", "censor"), S: T("盗取", "steal"), F: T("冻结", "freeze"), U: T("升级", "upgrade"), H: T("停摆", "halt") };
  const usd = (v) => "$" + fmt(v, 4);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 设计画布：选项 → 信任登记表 → 危险信号", "Harbor's design canvas: choices → trust register → red flags")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      <div class="demo-btns"><button type="button" class="demo-btn dm-p" data-p="draft">${T("雷米的初稿", "Remi's first draft")}</button><button type="button" class="demo-btn on dm-p" data-p="harbor">${T("Harbor 最终设计", "Harbor as designed")}</button><button type="button" class="demo-btn dm-p" data-p="control">${T("最大控制", "Maximum control")}</button></div></div>
    <div class="dm-comps"></div>
    <div class="dm-stats"></div>
    <div class="dm-math"></div>
    <div class="dm-reg"></div>
    <div class="dm-flags"></div>
    <p class="demo-tip">${T("看什么：U 只统计“守门的比守的东西还便宜”的行。先点“雷米的初稿”，再一项项改成最终设计：每个修正要么让一行消失，要么抬高 CoC、要么压低 VaR。价值为示意；每把独立密钥按假设的 20,000 美元计。", "What to notice: U only counts rows whose guard is cheaper than what it guards. Start from Remi's first draft and change one choice at a time toward the final design: each fix deletes a row, raises CoC or lowers VaR. Values are illustrative; each independent key is assumed to cost $20,000 to steal.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const renderComps = () => {
    $(".dm-comps").innerHTML = COMPONENTS.map((c) => `<div class="demo-row"><span class="demo-label">${en ? c.en : c.zh}</span>${seg("dm-" + c.id, c.options.map((o) => [o.v, en ? o.en : o.zh]), pick[c.id])}</div>`).join("");
    COMPONENTS.forEach((c) => onSeg(root, "dm-" + c.id, (v) => { pick[c.id] = v; draw(); }));
  };
  const draw = () => {
    const rows = [], flags = [];
    for (const c of COMPONENTS) {
      const o = c.options.find((x) => x.v === pick[c.id]);
      rows.push(...o.rows(pick));
      if (o.flags) flags.push(...o.flags(pick));
    }
    if (pick.chain !== "app") rows.push(row(["Circle（USDC 发行方）", "Circle (USDC issuer)"], "F", ["资金池与金库里的 USDC", "USDC in pool and treasury"], 200_000, null, ["一纸法律命令", "a lawful order"]));
    const priced = rows.filter((r) => r.coc != null && r.varUsd > 0);
    const unprotected = priced.filter((r) => r.coc <= r.varUsd);
    const U = unprotected.reduce((s, r) => s + r.varUsd, 0);
    const margins = priced.map((r) => r.coc / r.varUsd);
    const thin = margins.length ? Math.min(...margins) : Infinity;
    const bad = flags.filter((f) => f.sev === "bad").length;
    $(".dm-stats").innerHTML = stats([
      [T("登记表行数", "Register rows"), String(rows.length)],
      [T("无保护价值 U", "Unprotected value U"), usd(U), U > 0 ? "neg" : "pos"],
      [T("最薄的边际", "Thinnest margin"), thin === Infinity ? "—" : thin < 0 ? T("为负", "negative") : fmt(thin, 3) + "×", thin > 1 ? "pos" : "neg"],
      [T("严重危险信号", "Serious red flags"), String(bad), bad ? "neg" : "pos"],
    ]);
    const terms = unprotected.map((r) => String.raw`\underbrace{${fmt(r.varUsd, 4)}}_{\text{${L(r.party).replace(/[{}\\$&#%_^~<>]/g, "")}}}`);
    $(".dm-math").innerHTML = mathLine(String.raw`U = \sum_r \mathrm{VaR}_r \cdot \mathbf{1}[\mathrm{CoC}_r \le \mathrm{VaR}_r] = ${terms.length ? terms.slice(0, 3).join(" + ") + (terms.length > 3 ? String.raw` + \dots` : "") + " = " : ""}\$${fmt(U, 4)}`);
    const body = rows.map((r) => {
      const m = r.coc != null && r.varUsd > 0 ? r.coc / r.varUsd : null;
      const cls = m == null ? "" : m > 1 ? "ok" : "bad";
      const mText = r.varUsd === 0 ? T("只影响时间", "time only") : m == null ? T("未定价", "not priced") : m < 0 ? T("为负", "negative") : fmt(m, 3) + "×";
      return `<tr${m != null && m <= 1 ? ' class="hl"' : ""}><td>${esc(L(r.party))}<br><span style="color:var(--muted);font-size:.8rem">${r.powers.split(" ").map((p) => POW[p]).join(T("、", ", "))}</span></td><td>${esc(L(r.asset))}</td><td>${r.varUsd ? usd(r.varUsd) : "—"}</td><td>${r.coc != null ? (r.coc < 0 ? "−$" + fmt(-r.coc, 4) : usd(r.coc)) : esc(L(r.cocText))}</td><td><span class="tag ${cls}">${mText}</span></td></tr>`;
    }).join("");
    $(".dm-reg").innerHTML = `<div class="demo-label">${T("信任登记表", "Trust register")}</div><table><thead><tr><th>${T("参与方与权力", "Party and powers")}</th><th>${T("资产", "Asset")}</th><th>VaR</th><th>CoC</th><th>m</th></tr></thead><tbody>${body}</tbody></table>`;
    $(".dm-flags").innerHTML = flags.length
      ? `<div class="demo-label">${T("危险信号", "Red flags")}</div>` + flags.map((f) => `<div class="demo-log"><div class="${f.sev === "bad" ? "bad" : f.sev === "warn" ? "warn" : ""}">${f.sev === "bad" ? "✗" : f.sev === "warn" ? "!" : "·"} ${esc(en ? f.en : f.zh)}</div></div>`).join("")
      : `<p class="demo-meta">${T("没有危险信号——接下来交给威胁模型去找最便宜的攻击。", "No red flags — now hand it to the threat model to find the cheapest attack.")}</p>`;
  };
  root.querySelectorAll(".dm-p").forEach((b) => b.addEventListener("click", () => {
    Object.assign(pick, PRESETS[b.dataset.p]);
    root.querySelectorAll(".dm-p").forEach((x) => x.classList.toggle("on", x === b));
    renderComps(); draw();
  }));
  renderComps();
  draw();
}
