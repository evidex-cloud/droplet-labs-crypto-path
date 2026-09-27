// hack-casebook — casebook explorer: 18 publicly reported incidents (2016–2026) with date, amount as reported, root cause,
// the defense that would have stopped it, and the lesson in this course that teaches that defense. Filter by root-cause
// category and by era; the bar chart and the share formula are recomputed from the listed amounts with plain arithmetic.
// Amounts: as reported (rekt.news, project post-mortems, Chainalysis) in USD at the time; where a range is reported, the
// lower bound is used in totals. bZx (2020) has no reported dollar total in the course facts, so it is listed but not summed.
import { COURSE } from "../content/manifest.js?v=1";
import { seg, onSeg, barChart, stats, mathLine, esc } from "./_viz.js";

const CATS = [
  { id: "keys", zh: "密钥、人与基础设施", en: "Keys, people & infrastructure", szh: "密钥/基础设施", sen: "keys & infra", cls: 2 },
  { id: "code", zh: "合约代码漏洞", en: "Contract code bugs", szh: "合约代码", sen: "contract code", cls: 0 },
  { id: "verify", zh: "验证漏洞（跨链桥与证明）", en: "Verification bugs (bridges & proofs)", szh: "验证漏洞", sen: "verification", cls: 1 },
  { id: "econ", zh: "市场与预言机操纵", en: "Market & oracle manipulation", szh: "市场/预言机", sen: "markets", cls: 4 },
  { id: "tool", zh: "编译器与共享库", en: "Compilers & shared libraries", szh: "编译器/库", sen: "toolchain", cls: 5 },
];

// usd = amount in $M used for totals (lower bound of a reported range); null = not summed
const CASES = [
  { id: "dao", date: "2016-06-17", name: "The DAO", cat: "code", usd: 50,
    amt: ["360 万 ETH（当时约 5,000 万美元）", "3.6M ETH (about $50M then)"],
    cause: ["重入：先转账、后记账，攻击合约在回调里一遍遍再提款。", "Reentrancy: it paid before updating its ledger, and the attacker's callback withdrew again and again."],
    def: ["检查-生效-交互，再加重入锁。", "Checks-effects-interactions plus a reentrancy guard."],
    after: ["以太坊在第 1,920,000 块硬分叉退回资金；未分叉的链延续为以太坊经典。", "Ethereum hard-forked at block 1,920,000 to return the funds; the unforked chain continued as Ethereum Classic."],
    links: ["vulnerabilities", "crypto-history"] },
  { id: "parity", date: "2017-07-19", name: "Parity multisig", cat: "code", usd: 30,
    amt: ["被盗 153,037 ETH（约 3,000 万美元）", "153,037 ETH stolen (about $30M)"],
    cause: ["访问控制：initWallet 在初始化之后还能通过 delegatecall 兜底函数再次调用，攻击者把自己设成了所有者。", "Access control: initWallet could be called again after initialization through the delegatecall fallback, so the attacker made itself owner."],
    def: ["锁住初始化函数；绝不把任意调用用 delegatecall 转发出去。", "Lock initializers; never forward arbitrary calls with delegatecall."],
    after: ["同年 11 月，有用户初始化了共享库合约本身并让它自毁，超过 50 万 ETH 被冻结。", "In November 2017 a user initialized the shared library itself and self-destructed it; over 500,000 ETH was frozen."],
    links: ["vulnerabilities", "deploy-upgrade"] },
  { id: "bzx", date: "2020-02", name: "bZx", cat: "econ", usd: null,
    amt: ["美元金额不大；Qin 等人算出优化后利润为 82.95 万和 110 万美元", "Small in dollars; Qin et al. showed optimized profits of $829.5k and $1.1M"],
    cause: ["闪电贷加上可被操纵的链上价格：借来的资金在一笔交易里推动了协议信任的价格。", "Flash loans plus a manipulable on-chain price: borrowed capital moved a price the protocol trusted, inside one transaction."],
    def: ["难以操纵的预言机（TWAP 或预言机网络），并检查异常价格波动。", "Manipulation-resistant oracles (a TWAP or an oracle network) and checks on sudden price moves."],
    after: ["第一批广为人知的闪电贷攻击；论文测得的回报率超过 500,000%。", "The first well-known flash-loan attacks; the paper measured returns beyond 500,000%."],
    links: ["oracles", "defi-attacks"] },
  { id: "poly", date: "2021-08-10", name: "Poly Network", cat: "code", usd: 611,
    amt: ["约 6.11 亿美元，跨三条链（后被归还）", "About $611M across three chains (returned)"],
    cause: ["访问控制（糊涂的代理人）：构造的跨链消息让 EthCrossChainManager 去调用 EthCrossChainData，替换了 keeper 密钥。", "Access control (a confused deputy): crafted cross-chain messages made EthCrossChainManager call EthCrossChainData and replace the keeper keys."],
    def: ["最小权限：消息中继绝不能调用自己的特权合约。", "Least privilege: a message relay must never be able to call its own privileged contracts."],
    after: ["攻击者在 2021 年 8 月 25 日前归还了资金；Tether 冻结了 3,300 万美元。", "The attacker returned the funds by August 25, 2021; Tether froze $33M."],
    links: ["vulnerabilities", "bridges"] },
  { id: "wormhole", date: "2022-02-02", name: "Wormhole", cat: "verify", usd: 326,
    amt: ["凭空铸出 12 万 wETH（约 3.26 亿美元）", "120,000 wETH minted without backing (about $326M)"],
    cause: ["验证漏洞：Solana 一侧的签名检查可以通过一个已弃用的 sysvar 指令检查被伪造。", "Verification bug: the Solana-side signature check could be spoofed through a deprecated sysvar-instructions check."],
    def: ["审计并测试验证器的每一个输入；不依赖已弃用的系统接口。", "Audit and test every input to a verifier; never rely on deprecated system interfaces."],
    after: ["Jump Crypto 在大约一天内补回了 ETH。", "Jump Crypto replaced the ETH within about a day."],
    links: ["bridges", "audits"] },
  { id: "ronin", date: "2022-03-23", name: "Ronin", cat: "keys", usd: 624,
    amt: ["约 6.24 亿美元（173,600 ETH + 2,550 万 USDC）", "About $624M (173,600 ETH + 25.5M USDC)"],
    cause: ["密钥被攻破：9 个验证者签名需要 5 个；攻击者握有 Sky Mavis 的 4 把密钥，外加一份从未撤销的 Axie DAO 白名单签名。", "Key compromise: 5 of 9 validator signatures were needed; the attacker held 4 Sky Mavis keys plus an Axie DAO allowlist signature that was never revoked."],
    def: ["签名人真正相互独立、撤销过期权限、监控大额流出（这次 6 天后才被发现）。", "Truly independent signers, revoke stale permissions, monitor outflows (this theft went unnoticed for 6 days)."],
    after: ["据报后来被归因于朝鲜的 Lazarus 组织。", "Reportedly attributed later to North Korea's Lazarus group."],
    links: ["opsec", "bridges"] },
  { id: "nomad", date: "2022-08-01", name: "Nomad", cat: "verify", usd: 190,
    amt: ["约 1.9 亿美元，约 2.5 小时内被抽走", "About $190M, drained in about 2.5 hours"],
    cause: ["一次升级把 0x00 设成了可信根，于是任何消息都算“已证明”；大批模仿者跟着复制攻击交易。", "An upgrade initialized 0x00 as a trusted root, so any message counted as proven; a crowd of copycats joined in."],
    def: ["像审新代码一样审每一次升级；写一条不变量测试：未经证明的消息永远不被接受。", "Review every upgrade like new code; an invariant test that an unproven message is never accepted."],
    after: ["任何人只要复制第一笔攻击交易、换上自己的地址就能提款。", "Anyone could copy the first attack transaction, swap in their own address and withdraw."],
    links: ["audits", "bridges"] },
  { id: "mango", date: "2022-10-11", name: "Mango Markets", cat: "econ", usd: 115,
    amt: ["约 1.15 亿美元", "About $115M"],
    cause: ["预言机 / 现货价格操纵：推高一个浅市场的价格，再以它为抵押借款。", "Oracle / spot-price manipulation: a thin market's price was pushed up, then borrowed against."],
    def: ["难以推动的预言机价格，加上对浅流动性抵押品的借款上限。", "Oracle prices that are expensive to move, plus borrow caps on thin collateral."],
    after: ["Avraham Eisenberg 的定罪在 2025 年 5 月 23 日被撤销；检方已上诉。", "Avraham Eisenberg's convictions were vacated on May 23, 2025; prosecutors appealed."],
    links: ["oracles", "defi-attacks"] },
  { id: "euler", date: "2023-03-13", name: "Euler", cat: "code", usd: 197,
    amt: ["约 1.97 亿美元（后归还约 2.4 亿美元资产）", "About $197M (about $240M of assets returned)"],
    cause: ["缺失检查：donateToReserves 不检查捐赠者账户的健康度，攻击者让自己的仓位资不抵债，再折价清算它。", "Missing check: donateToReserves did not check the donor's account health, so the attacker made its own position insolvent and liquidated it at a discount."],
    def: ["对每个函数都成立的不变量：任何操作都不能让调用者账户资不抵债；用模糊测试去撞它。", "An invariant on every function: no action may leave the caller's account insolvent; fuzz for it."],
    after: ["攻击者在 2023 年 4 月 3 日前归还了约 2.4 亿美元的资产（期间资产涨了价）。", "The attacker returned about $240M of assets by April 3, 2023 (their value had risen)."],
    links: ["audits", "defi-attacks"] },
  { id: "curve", date: "2023-07-30", name: "Curve / Vyper", cat: "tool", usd: 69.3,
    amt: ["几个 Curve 池合计约 6,930 万美元", "About $69.3M across several Curve pools"],
    cause: ["编译器漏洞：Vyper 0.2.15、0.2.16 和 0.3.0 给每个函数分了各自的锁插槽，@nonreentrant 挡不住跨函数重入。", "Compiler bug: Vyper 0.2.15, 0.2.16 and 0.3.0 gave each function its own lock slot, so @nonreentrant did not stop cross-function reentrancy."],
    def: ["把编译器算进可信基础：固定版本、测试锁本身、跟踪编译器安全公告。", "Treat the compiler as part of the trusted base: pin versions, test the lock itself, follow compiler advisories."],
    after: ["合约源码写得没错；是编译器把锁拆成了几把。", "The contracts were written correctly; the compiler split the lock into several."],
    links: ["vulnerabilities", "audits"] },
  { id: "bybit", date: "2025-02-21", name: "Bybit", cat: "keys", usd: 1440,
    amt: ["401,347 ETH 及其他资产，约 14.4–15 亿美元", "401,347 ETH plus other assets, about $1.44–1.5B"],
    cause: ["前端供应链 + 盲签：Safe{Wallet} 开发者的电脑被攻破，界面显示正常转账，签名人批准的却是替换 Bybit 的 Safe 实现合约的 delegatecall。", "Front-end supply chain plus blind signing: a Safe{Wallet} developer's machine was compromised; the UI showed a normal transfer while the signers approved a delegatecall that swapped Bybit's Safe implementation."],
    def: ["核对你签的内容：在可信设备上检查交易内容和哈希。", "Verify what you sign: check the transaction content and hash on a trusted device."],
    after: ["FBI 在 2025 年 2 月 26 日把它归因于朝鲜的 TraderTraitor。", "The FBI attributed it to North Korea's TraderTraitor on February 26, 2025."],
    links: ["opsec"] },
  { id: "cetus", date: "2025-05-22", name: "Cetus (Sui)", cat: "tool", usd: 223,
    amt: ["约 2.23 亿美元（Sui 验证者冻结约 1.62 亿美元）", "About $223M (Sui validators froze about $162M)"],
    cause: ["共享数学库：integer-mate 库里 checked_shlw 的溢出检查测错了边界，在窄区间存入 1 个单位就铸出巨量流动性。", "Shared math library: the overflow guard in checked_shlw (integer-mate) tested the wrong bound, so a 1-unit deposit in a narrow range minted enormous liquidity."],
    def: ["在边界上审查并模糊测试共享库；测试溢出检查本身。", "Review and fuzz shared libraries at their edges; test the overflow guard itself."],
    after: ["Sui 验证者冻结约 1.62 亿美元；社区投票归还冻结资金后，Cetus 重新上线。", "Sui validators froze about $162M; Cetus relaunched after a community vote to return the frozen funds."],
    links: ["vulnerabilities", "move-chains"] },
  { id: "balancer", date: "2025-11-03", name: "Balancer v2", cat: "code", usd: 116,
    amt: ["六条链上合计约 1.16–1.28 亿美元", "About $116–128M across six chains"],
    cause: ["舍入：exact-out 兑换在缩放时向下取整（_upscaleArray），一次 batchSwap 串起许多步，把 Composable Stable 池的价格压低。", "Rounding: exact-out swaps rounded down during scaling (_upscaleArray); many steps chained in one batchSwap pushed Composable Stable Pool prices down."],
    def: ["舍入永远偏向协议；把极小余额当成攻击面。", "Round in the protocol's favor; treat tiny balances as an attack surface."],
    after: ["部分资金后来被追回或冻结（报道数字约 2,100 万至 3,800 万美元）；Balancer v3 和其他池类型未受影响。", "Part of the funds was later recovered or frozen (reported figures range from about $21M to $38M); Balancer v3 and other pool types were unaffected."],
    links: ["vulnerabilities", "defi-attacks"] },
  { id: "drift", date: "2026-04-01", name: "Drift (Solana)", cat: "keys", usd: 285.26,
    amt: ["约 2.85 亿美元（据 rekt.news）", "About $285M (per rekt.news)"],
    cause: ["社会工程 + 薄弱的管理权限：约六个月的社会工程攻击拿下贡献者密钥；管理员是 2-of-5 多签，时间锁为零。", "Social engineering plus weak admin: a roughly six-month campaign compromised contributor keys; the admin was a 2-of-5 multisig with zero timelock."],
    def: ["更高的阈值、长于“发现 + 响应”的时间锁、与邮件和陌生代码隔离的签名密钥。", "A higher threshold, a timelock longer than detection plus response, and signing keys isolated from email and untrusted code."],
    after: ["Elliptic、TRM 和 Drift 把它归因于与朝鲜相关的 UNC4736。", "Elliptic, TRM and Drift attributed it to DPRK-linked UNC4736."],
    links: ["opsec"] },
  { id: "kelp", date: "2026-04-18", name: "KelpDAO rsETH", cat: "keys", usd: 290,
    amt: ["约 2.9 亿美元（116,500 rsETH，据 rekt.news）", "About $290M (116,500 rsETH, per rekt.news)"],
    cause: ["基础设施 + 配置：被攻破的 LayerZero RPC 节点把伪造的链状态喂给 Kelp 唯一的验证方（1-of-1 DVN），它签下了一条假的销毁消息。", "Infrastructure plus configuration: compromised LayerZero RPC nodes fed forged chain state to Kelp's single verifier (a 1-of-1 DVN), which signed a fake burn message."],
    def: ["每条跨链路由都用多个相互独立的验证方（和独立的 RPC 数据源）。", "Several independent verifiers (and independent RPC sources) on every bridge route."],
    after: ["Arbitrum 安全委员会冻结了 30,766 ETH；Aave 面临约 1.23–2.3 亿美元的潜在坏账。", "Arbitrum's Security Council froze 30,766 ETH; Aave faced about $123–230M of potential bad debt."],
    links: ["bridges", "restaking"] },
  { id: "coldcard", date: "2026-07-30", name: "Coldcard Mk2/Mk3", cat: "keys", usd: 130,
    amt: ["约 1.3 亿美元（约 2,055 BTC，据 rekt.news）", "About $130M (about 2,055 BTC, per rekt.news)"],
    cause: ["硬件供应链：固件构建错误把硬件随机数换成了可预测的软件生成器，助记词可以被猜出来。", "Hardware supply chain: a firmware build error replaced hardware randomness with a predictable software generator, so seeds could be guessed."],
    def: ["可自行核验的熵，加上可复现、经过审查的固件构建。", "Entropy you can check yourself, plus reproducible, reviewed firmware builds."],
    after: ["受影响的助记词无法修复，用户只能换新助记词。", "The affected seeds cannot be repaired; users must move to new seeds."],
    links: ["wallets-keys", "opsec"] },
  { id: "tectonic", date: "2026-08-30", name: "Tectonic (Cronos)", cat: "econ", usd: 120.4,
    amt: ["借出 1.204 亿美元（据 rekt.news）", "$120.4M borrowed (per rekt.news)"],
    cause: ["薄抵押品：一个抵押系数 20% 的治理代币在一笔交易里循环 98 次，价值被抬高约 195 倍。", "Thin collateral: a governance token with a 20% collateral factor was looped 98 times in one transaction to inflate its value about 195×."],
    def: ["对浅流动性代币设借款上限、保守上架，并用难以操纵的价格。", "Borrow caps and conservative listing for thin tokens, and manipulation-resistant prices."],
    after: ["Cronos 验证者回滚了 10,961 个区块，追回 1.112 亿美元；919 万美元逃脱。", "Cronos validators rolled back 10,961 blocks, recovering $111.2M; $9.19M escaped."],
    links: ["lending", "defi-attacks"] },
  { id: "liquid", date: "2026-09-06", name: "Liquid Network", cat: "verify", usd: 320,
    amt: ["约 4,000 枚无背书 L-BTC（约 3.2 亿美元，据 rekt.news）", "About 4,000 unbacked L-BTC (about $320M, per rekt.news)"],
    cause: ["验证漏洞：Elements 中范围证明验证的缓存键有缺陷，不同的输入会共用一个缓存的“有效”结果；没有任何密钥被攻破。", "Verification bug: a range-proof cache-key bug in Elements let different inputs share a cached \"valid\" result; no key was compromised."],
    def: ["缓存键必须覆盖全部输入；对验证代码做差分测试和审计。", "Cache keys must cover every input; differential testing and audits of verification code."],
    after: ["约 3,400 BTC 在 24 小时内归还，598 BTC 没有。", "About 3,400 BTC was returned within 24 hours; 598 BTC was not."],
    links: ["bridges", "audits"] },
];

const texNum = (x, d = 0) => {
  const s = x.toFixed(d).split(".");
  s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
  return s.join(".");
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (pair) => (en ? pair[1] : pair[0]);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const catOf = (id) => CATS.find((c) => c.id === id);
  const money = (m) => (en
    ? (m >= 1000 ? "$" + (m / 1000).toFixed(2) + "B" : "$" + Math.round(m) + "M")
    : (m >= 100 ? (m / 100).toFixed(2) + " 亿美元" : Math.round(m * 100).toLocaleString("en-US") + " 万美元"));
  const axis = (m) => (en ? "$" + (m >= 1000 ? (m / 1000).toFixed(1) + "B" : Math.round(m) + "M") : (m / 100).toFixed(0) + " 亿");

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("事故案例集：按根因筛选", "Casebook explorer: filter by root cause")}</div>
    <p class="demo-meta">${T("金额按报道口径（rekt.news、项目复盘、Chainalysis），为事发时的美元价值；报道为区间时，合计取下限。2026 年的案例据 rekt.news 复盘。bZx 没有可靠的美元合计，列出但不计入。",
      "Amounts as reported (rekt.news, project post-mortems, Chainalysis), in USD at the time; where a range is reported, totals use the lower bound. 2026 cases per rekt.news post-mortems. bZx has no reliable dollar total and is listed but not summed.")}</p>
    <div class="demo-label">${T("根因", "Root cause")}</div>
    ${seg("hc-cat", [["all", T("全部", "All")], ...CATS.map((c) => [c.id, en ? c.sen : c.szh])], "all")}
    <div class="demo-label">${T("时期", "Era")}</div>
    ${seg("hc-era", [["all", T("2016–2026 全部", "All, 2016–2026")], ["early", "2016–2023"], ["recent", "2025–2026"]], "all")}
    <div class="hc-stats"></div>
    <div class="hc-chart"></div>
    <div class="hc-math"></div>
    <div class="hc-list"></div>
    <div class="hc-detail demo-out" style="font-family:inherit"></div>
    <p class="demo-tip">${T("试试：先选“2016–2023”，再选“2025–2026”，看“密钥/基础设施”的占比怎么变；再点任意案例，看它的根因、本可挡住它的防线，以及课程里讲这条防线的那一课。",
      "Try it: pick 2016–2023, then 2025–2026, and watch the keys & infra share change; then open any case to see its root cause, the defense that would have stopped it, and the lesson in this course that teaches that defense.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  let cat = "all", era = "all", open = "bybit";

  const inEra = (c) => era === "all" || (era === "early" ? c.date < "2024" : c.date >= "2024");

  function detail() {
    const c = CASES.find((x) => x.id === open);
    if (!c) { $(".hc-detail").innerHTML = ""; return; }
    const k = catOf(c.cat);
    const links = c.links.filter((id) => LES.has(id)).map((id) => { const l = LES.get(id); return `<a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a>`; }).join(" · ");
    $(".hc-detail").innerHTML = `<div class="kv"><span class="k">${esc(c.name)} · ${c.date}</span><span class="v hl">${esc(L(c.amt))}</span></div>
      <p><span class="tag">${esc(en ? k.en : k.zh)}</span></p>
      <p><b>${T("根因：", "Root cause: ")}</b>${esc(L(c.cause))}</p>
      <p><b>${T("本可挡住它的防线：", "Defense that would have stopped it: ")}</b>${esc(L(c.def))}</p>
      <p><b>${T("之后：", "Afterwards: ")}</b>${esc(L(c.after))}</p>
      <p><b>${T("去学这条防线：", "Learn the defense: ")}</b>${links}</p>`;
  }

  function draw() {
    const pool = CASES.filter(inEra);
    const shown = pool.filter((c) => cat === "all" || c.cat === cat);
    const sums = CATS.map((k) => pool.filter((c) => c.cat === k.id && c.usd != null).reduce((a, c) => a + c.usd, 0));
    const total = sums.reduce((a, b) => a + b, 0);
    const focus = cat === "all" ? "keys" : cat;
    const fi = CATS.findIndex((k) => k.id === focus);
    const share = total > 0 ? sums[fi] / total : 0;
    const shownSum = shown.filter((c) => c.usd != null).reduce((a, c) => a + c.usd, 0);

    $(".hc-stats").innerHTML = stats([
      [T("显示的案例", "Cases shown"), String(shown.length), "acc"],
      [T("这些案例的合计（报道口径）", "Their total, as reported"), money(shownSum), ""],
      [T(`“${catOf(focus).szh}”占本时期合计`, `${catOf(focus).sen} share of this era`), (share * 100).toFixed(1) + "%", focus === "keys" ? "neg" : "acc"],
    ]);
    $(".hc-chart").innerHTML = barChart({
      bars: CATS.map((k, i) => ({ label: en ? k.sen : k.szh, value: +sums[i].toFixed(1), cls: k.id === focus ? 2 : 5 })),
      yfmt: axis, xlabel: T("按根因汇总的损失（本案例集，报道口径）", "Losses by root cause (this casebook, as reported)"), W: 600, H: 230,
    });
    const unit = en ? String.raw`\text{in \$M}` : String.raw`\text{单位：百万美元}`;
    $(".hc-math").innerHTML = mathLine(String.raw`s_c = \frac{L_c}{\sum_k L_k} = \frac{${texNum(sums[fi], 1)}}{${texNum(total, 1)}} \approx ${(share * 100).toFixed(1)}\%\qquad(${unit})`);

    if (!shown.some((c) => c.id === open) && shown.length) open = shown[0].id;
    $(".hc-list").innerHTML = shown.length
      ? `<table><thead><tr><th>${T("日期", "Date")}</th><th>${T("案例", "Case")}</th><th>${T("金额", "Amount")}</th><th>${T("根因", "Root cause")}</th></tr></thead><tbody>${
        shown.map((c) => `<tr class="${c.id === open ? "hl" : ""}"><td>${c.date}</td><td><button type="button" class="demo-btn${c.id === open ? " on" : ""}" data-case="${c.id}">${esc(c.name)}</button></td><td>${c.usd == null ? T("见说明", "see note") : money(c.usd)}</td><td>${esc(en ? catOf(c.cat).sen : catOf(c.cat).szh)}</td></tr>`).join("")
      }</tbody></table>`
      : `<p class="demo-meta">${T("这个时期没有这一类的案例。", "No cases of this kind in this era.")}</p>`;
    root.querySelectorAll("[data-case]").forEach((b) => b.addEventListener("click", () => { open = b.dataset.case; draw(); }));
    detail();
  }

  onSeg(root, "hc-cat", (v) => { cat = v; draw(); });
  onSeg(root, "hc-era", (v) => { era = v; draw(); });
  draw();
}
