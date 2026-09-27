// design-method-wrong — "what can go wrong?" per Harbor component: who holds each of the five powers (censor, steal,
// freeze, upgrade, halt), a real dated incident that shows the danger (course fact sheets), and Harbor's mitigation.
// Values at risk are illustrative (HBR $0.02, ETH $2,700). Pure content, no network.
import { seg, onSeg, esc } from "./_viz.js";

const POWERS = [
  ["censor", "审查", "Censor"], ["steal", "盗取", "Steal"], ["freeze", "冻结", "Freeze"],
  ["upgrade", "升级", "Upgrade"], ["halt", "停摆", "Halt"],
];

// who: per power [zh, en] or null (nobody). var: value at risk text.
const COMPONENTS = [
  {
    id: "wallet", zh: "玩家钱包", en: "Player wallets",
    who: { steal: ["拿到密钥或一份恶意签名的人", "whoever gets the key or a malicious signature"] },
    varZh: "玩家手里的 1,000 万枚空投 HBR（约 20 万美元）和他们的 USDC", varEn: "players' 10,000,000 airdropped HBR (about $200,000) and their USDC",
    incZh: "钱包盗刮工具：2024 年卷走 4.94 亿美元，大额案件里 Permit 签名占 56.7%；2025 年降到 8,385 万美元，但 Pectra 之后出现了 EIP-7702 批量签名的新骗局（Scam Sniffer）。",
    incEn: "Wallet drainers took $494M in 2024, with Permit signatures in 56.7% of large cases; 2025 fell to $83.85M, but EIP-7702 batch signatures appeared after Pectra (Scam Sniffer).",
    fixZh: "通行密钥智能账户加每日限额；商店只请求精确金额的授权；签名提示用可读的 EIP-712。课程：安全上网、账户抽象。",
    fixEn: "Passkey smart accounts with daily limits; the shop only asks for exact-amount approvals; prompts are readable EIP-712. Lessons: staying safe, account abstraction.",
  },
  {
    id: "token", zh: "HBR 代币", en: "HBR token",
    who: {},
    varZh: "总量 1 亿枚，FDV 200 万美元——没有任何人握有权力：这一行已被删除", varEn: "the 100,000,000 supply, $2,000,000 FDV — nobody holds a power: the row is deleted",
    incZh: "IoTeX ioTube（2026-02-21）：所有者密钥被盗，攻击者铸出 4.1 亿枚 CIOTX，拿走约 440 万美元。有铸造权的密钥，就是一台印钞机。",
    incEn: "IoTeX ioTube (2026-02-21): an owner key was compromised, 410M CIOTX were minted and about $4.4M taken. A key that can mint is a money printer.",
    fixZh: "HBR 不可升级；1 亿枚在构造函数里一次铸满，MINTER_ROLE 不授予任何人，上线时 Safe 放弃管理员角色，从此谁也不能再铸造；社区奖励从固定的 35% 份额里出。代价：发现 bug 也改不了。课程：部署与升级、代币功能。",
    fixEn: "HBR is non-upgradeable; all 100M are minted in the constructor, MINTER_ROLE goes to nobody, and the Safe renounces the admin role at launch, so nobody can ever mint again; community rewards come from the fixed 35% allocation. Price: a bug can never be patched. Lessons: deploy & upgrade, token features.",
  },
  {
    id: "safe", zh: "管理员 Safe / 商店", en: "Admin Safe / shop",
    who: { steal: ["5 名签名人中的 3 名（升级商店后）", "3 of 5 signers (by upgrading the shop)"], upgrade: ["5 名签名人中的 3 名，经 48 小时时间锁", "3 of 5 signers, through a 48 h timelock"], halt: ["暂停守护者（只能暂停商店）", "the pause guardian (shop only)"] },
    varZh: "商店沉淀的钱，最多 50,000 USDC（2,000 张 25 USDC 的通行证）", varEn: "the shop float, up to 50,000 USDC (2,000 passes at 25 USDC)",
    incZh: "Bybit（2025-02-21）：Safe{Wallet} 界面被植入恶意代码，签名人看到的是正常转账，签下的却是一次升级，损失约 14.4–15 亿美元。Drift（2026-04-01）：2-of-5 多签、零时间锁，损失 2.8526 亿美元。",
    incEn: "Bybit (2025-02-21): a poisoned Safe{Wallet} interface showed a normal transfer while signers approved an upgrade; about $1.44–1.5B lost. Drift (2026-04-01): a 2-of-5 multisig with zero timelock; $285.26M.",
    fixZh: "3-of-5 硬件签名、各用独立设备；在设备上核对 Safe 交易哈希；48 小时时间锁，每次排队都通知全部签名人。课程：运维安全。",
    fixEn: "3-of-5 hardware signers on separate devices; check the Safe transaction hash on the device; a 48 h timelock that alerts every signer on each queued call. Lesson: opsec.",
  },
  {
    id: "dao", zh: "DAO 金库", en: "DAO treasury",
    who: { steal: ["赢得投票的代币持有人", "token holders who win a vote"], upgrade: ["同上，改治理参数", "the same, by changing governance settings"] },
    varZh: "约 22.7 万美元（500 万 HBR、国债基金里的 10 万 USDC、10 ETH）", varEn: "about $227,000 (5M HBR, 100,000 USDC in a T-bill fund, 10 ETH)",
    incZh: "Beanstalk（2022-04-17）：闪电贷借来投票权，按当前余额计票，一笔交易拿走约 1.82 亿美元。Compound 第 289 号提案（2024-07）：以 51.84% 对 48.16% 通过，把 499,000 COMP 挪进少数人控制的金库，后来撤回。",
    incEn: "Beanstalk (2022-04-17): flash-borrowed votes counted from current balances; about $182M in one transaction. Compound Proposal 289 (Jul 2024): passed 51.84% to 48.16% to move 499,000 COMP to a whale-controlled vault, later rescinded.",
    fixZh: "按快照计票（ERC20Votes），1 天延迟 + 7 天投票 + 2 天时间锁；一个只能否决、一年后失效的守护者；LP 代币归 DAO，但锁到第 48 个月，投票碰不到。课程：DAO、治理。",
    fixEn: "Snapshot voting (ERC20Votes), 1-day delay + 7-day vote + 2-day timelock; a cancel-only guardian that expires after a year; LP tokens owned by the DAO but locked to month 48, beyond any vote. Lessons: DAOs, governance.",
  },
  {
    id: "oracle", zh: "资金池与预言机", en: "Pool and oracles",
    who: { steal: ["任何读取 HBR 资金池现价的借贷市场上的操纵者", "a manipulator, on any market that reads the HBR pool's spot price"] },
    varZh: "取决于谁在读资金池价格；把价格推到 2 倍要 41,483.60 USDC 本金，来回只亏 175.97 美元", varEn: "whatever reads the pool price; pushing it 2× takes 41,483.60 USDC of capital and a round trip loses only $175.97",
    incZh: "Mango Markets（2022-10-11）：操纵预言机读取的薄市场，留下约 1.15 亿美元坏账。Tectonic（2026-08-30）：薄治理代币被循环 98 次抬高约 195 倍，借走 1.204 亿美元，Cronos 回滚了 10,961 个区块。",
    incEn: "Mango Markets (2022-10-11): the thin markets an oracle read were pushed, leaving about $115M of bad debt. Tectonic (2026-08-30): a thin governance token looped 98 times to ~195× its value, $120.4M borrowed; Cronos rolled back 10,961 blocks.",
    fixZh: "Harbor 自己的合约从不读取资金池现价；DAO 的借款用多源中位数的 ETH/USD 喂价；请借贷市场不要把 HBR 列为抵押品。课程：预言机、DeFi 攻击。",
    fixEn: "Harbor's own contracts never read the pool's spot price; the DAO's loan uses a median-of-sources ETH/USD feed; Remi asked lending markets not to list HBR as collateral. Lessons: oracles, DeFi attacks.",
  },
  {
    id: "bridge", zh: "跨链桥（第二阶段）", en: "Bridge (phase 2)",
    who: { steal: ["足够多的验证者：在 Solana 上铸出无背书的 HBR", "enough verifiers: mint unbacked HBR on Solana"], upgrade: ["能改验证者配置的人", "whoever can change the verifier settings"], halt: ["暂停守护者", "the pause guardian"] },
    varZh: "用无背书 HBR 换走资金池的 USDC：不限速时接近 10 万美元，有限速时 4 小时内 ≤ 28,510 美元", varEn: "the pool's USDC via unbacked HBR: close to $100,000 without a rate limit, ≤ $28,510 in 4 h with one",
    incZh: "KelpDAO（2026-04-18）：rsETH 的跨链配置只用一个验证者（1-of-1），被喂了伪造数据，损失约 2.9 亿美元。Ronin（2022-03-23）：9 把钥匙要 5 把，其中 4 把在同一家公司手里，损失约 6.24 亿美元。",
    incEn: "KelpDAO (2026-04-18): rsETH's bridge setting used a single verifier (1-of-1) that was fed forged data; about $290M. Ronin (2022-03-23): 5 of 9 keys, four of them run by one company; about $624M.",
    fixZh: "Base 上锁定（锁仓合约）、Solana 上销毁-铸造：Base 的总量永不增加；2 个必需验证者 + 3 选 2 可选验证者；限速 1,000,000 HBR + 每小时 250,000；配置改动走 DAO 时间锁；每个区块检查“Solana 总量 + 在途 ≤ Base 锁仓余额”。课程：跨链桥。",
    fixEn: "Lock on Base (a lockbox), burn-and-mint on Solana, so Base's supply never grows; 2 required + 2-of-3 optional verifiers; a 1,000,000 HBR bucket refilling 250,000 per hour; config changes through the DAO timelock; a check every block that Solana supply + in flight ≤ the Base lockbox. Lesson: bridges.",
  },
  {
    id: "frontend", zh: "前端与供应链", en: "Front end and supply chain",
    who: { steal: ["控制域名、托管或依赖包的人：弹出恶意签名", "whoever controls the domain, hosting or a package: shows a malicious prompt"], censor: ["托管商：让网站下线", "the host: take the site down"] },
    varZh: "访客签下的授权和许可（一天的访客就可能涉及数万美元）", varEn: "the approvals and permits visitors sign (a single day of visitors can expose tens of thousands of dollars)",
    incZh: "Bybit：恶意 JavaScript 于 2025-02-19 被植入托管 app.safe.global 的 S3 存储桶。2024 年 12 月，两个恶意版本的 @solana/web3.js 从安装它们的项目里偷走了密钥。",
    incEn: "Bybit: malicious JavaScript was planted in the S3 bucket serving app.safe.global on 2025-02-19. In December 2024 two malicious versions of @solana/web3.js stole keys from projects that installed them.",
    fixZh: "每个版本发布到 IPFS 并由 ENS 指向；公布构建哈希并签名（哈希那一课的做法）；锁定依赖版本；钱包先模拟再签名。课程：哈希、签名、dApp 前端。",
    fixEn: "Each release pinned on IPFS behind ENS; a signed build hash published (the hashes lesson's trick); locked dependency versions; wallets simulate before signing. Lessons: hashes, signatures, dApp front end.",
  },
  {
    id: "base", zh: "Base（排序器与安全委员会）", en: "Base (sequencer and council)",
    who: { censor: ["排序器（Coinbase）：最多 12 小时，之后可强制打包", "the sequencer (Coinbase): up to 12 h, then forced inclusion"], upgrade: ["安全委员会（≥ 8 人中的 ≥ 75%）：即时", "the Security Council (≥ 75% of ≥ 8): instantly"], halt: ["排序器：停机", "the sequencer: an outage"] },
    varZh: "Harbor 在 Base 上的一切；日常风险是时间，不是资金", varEn: "everything Harbor has on Base; the everyday risk is time, not funds",
    incZh: "Base 在 2026 年 6 月 25–26 日停了 116 + 20 分钟（排序器状态 bug）。2026-04-21，Arbitrum 的安全委员会通过临时升级 L1 收件箱，冻结了 30,765.67 ETH 的 KelpDAO 赃款——委员会的权力是真的。",
    incEn: "Base halted for 116 + 20 minutes on 25–26 June 2026 (a sequencer state bug). On 2026-04-21 Arbitrum's Security Council froze 30,765.67 ETH of KelpDAO proceeds by briefly upgrading its L1 inbox — council power is real.",
    fixZh: "界面在停机时显示“延迟”；大额金库转账等 L1 最终确定；盯住 Base 的升级公告；准备撤离手册。课程：L2 版图、选链。",
    fixEn: "The UI shows \"delayed\" during outages; big treasury moves wait for L1 finality; Base upgrades are watched; an exit runbook exists. Lessons: L2 landscape, choosing a chain.",
  },
  {
    id: "usdc", zh: "USDC 发行方", en: "USDC issuer",
    who: { freeze: ["Circle：任何地址", "Circle: any address"] },
    varZh: "资金池里 100,000 USDC、金库在国债基金里的 100,000 USDC", varEn: "the pool's 100,000 USDC and the treasury's 100,000 USDC in a T-bill fund",
    incZh: "美国 GENIUS 法案要求稳定币发行方能够冻结、销毁并执行合法命令。Tether 的 T3 小组到 2026 年 5 月已冻结超过 4.5 亿美元。2023 年 3 月硅谷银行倒闭时，USDC 一度脱锚。",
    incEn: "The US GENIUS Act requires stablecoin issuers to be able to freeze and burn and to follow lawful orders. Tether's T3 unit had frozen more than $450M by May 2026. USDC briefly depegged when Silicon Valley Bank failed in March 2023.",
    fixZh: "接受这一条并写进文档：用 USDC 就是信任 Circle。只在金库留运营所需的 USDC；关注储备鉴证。课程：稳定币。",
    fixEn: "Accept and document it: using USDC means trusting Circle. Keep only working balances in USDC; read the reserve attestations. Lesson: stablecoins.",
  },
  {
    id: "results", zh: "游戏服务器与比赛结果", en: "Game servers and results",
    who: { steal: ["工作室自己：报一个假结果，决定 Cup 市场的输赢", "the studio itself: report a false result that decides the Cup market"], censor: ["工作室：不发布结果", "the studio: withhold a result"] },
    varZh: "Harbor Cup 市场：DAO 的 700 USDC 补贴加交易者的下注（萨姆第一笔交易后约 1,200 美元）", varEn: "the Harbor Cup market: the DAO's 700 USDC subsidy plus traders' stakes (about $1,200 after Sam's first trade)",
    incZh: "2025 年 3 月，Polymarket 上一个成交超 700 万美元的市场在没有签署协议的情况下被裁定为“是”；据报道一个大户用约 500 万枚 UMA 投了约 25% 的票。结算流程本身也会被攻击。",
    incEn: "In March 2025 a Polymarket market with more than $7M of volume resolved \"Yes\" although no deal had been signed; one whale reportedly cast about 5M UMA, about 25% of the vote. Resolution itself can be attacked.",
    fixZh: "结果以 Merkle 根发布并附押金，留 2 小时质疑窗口（与 Polymarket 采用的 UMA 流程同样的时长）；争议升级到更广的投票。课程：市场设计、预言机。",
    fixEn: "Results are posted as a Merkle root with a bond and a 2-hour challenge window (the same window as the UMA flow Polymarket uses); disputes escalate to a wider vote. Lessons: market design, oracles.",
  },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let pick = "safe";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("出了问题会怎样？逐个部件看五种权力", "What can go wrong? The five powers, part by part")}</div>
    <div class="demo-row"><span class="demo-label">${T("选一个部件", "Pick a part")}</span>
      ${seg("dmw-pick", COMPONENTS.map((c) => [c.id, en ? c.en : c.zh]), pick)}</div>
    <div class="dmw-out"></div>
    <p class="demo-tip">${T("看什么：每个“谁”都是信任登记表里的一行。HBR 代币那一格全是空的——删掉一行，是降低风险最彻底的办法；其余部件只能靠抬高腐化成本或压低风险价值。", "What to notice: every \"who\" is a row in the trust register. The HBR token's column is empty — deleting a row is the most complete fix there is; every other part can only raise the cost of corruption or lower the value at risk.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = COMPONENTS.find((x) => x.id === pick);
    const rows = POWERS.map(([k, zh, e]) => {
      const w = c.who[k];
      return `<tr${w ? ' class="hl"' : ""}><td><b>${en ? e : zh}</b></td><td>${w ? esc(en ? w[1] : w[0]) : `<span class="tag ok">${T("无人", "nobody")}</span>`}</td></tr>`;
    }).join("");
    const held = POWERS.filter(([k]) => c.who[k]).length;
    $(".dmw-out").innerHTML = `
      <table><thead><tr><th>${T("权力", "Power")}</th><th>${T("谁握着", "Who holds it")}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="kv"><span class="k">${T("握有的权力数", "Powers held")}</span><span class="v${held ? " hl" : ""}">${held} / 5</span></div>
      <div class="kv"><span class="k">${T("风险价值（示意）", "Value at risk (illustrative)")}</span><span class="v">${esc(en ? c.varEn : c.varZh)}</span></div>
      <div class="demo-block"><div class="demo-label">${T("真实事件", "Real incident")}</div><p class="risk-note">${esc(en ? c.incEn : c.incZh)}</p></div>
      <div class="demo-block"><div class="demo-label">${T("Harbor 的做法", "What Harbor does")}</div><p>${esc(en ? c.fixEn : c.fixZh)}</p></div>`;
  };
  onSeg(root, "dmw-pick", (v) => { pick = v; draw(); });
  draw();
}
