// ethereum-roadmap — roadmap explorer: pick a track (Merge, Surge, Scourge, Verge, Purge, Splurge, lean/PQ) and see
// each item's EIP, status as of 27 Sept 2026 (from _research/facts-ethereum.md) and what it changes for Remi's Harbor.
// A reference view, not a simulation; statuses are dated and drafts are called drafts.
import { seg, onSeg, stats, esc } from "./_viz.js";

// [track, status, when, name(zh, en), what(zh, en), remi(zh, en)]
const ITEMS = [
  ["merge", "live", "2022-09-15", ["合并：权益证明", "The Merge: proof of stake"], ["以太坊从挖矿切换到权益证明：12 秒一个插槽，正常情况下约 2 个纪元（约 12.8 分钟）达到最终性。", "Ethereum switched from mining to proof of stake: 12-second slots, finality after about 2 epochs (~12.8 min) in normal operation."], ["萨姆在 L1 上的付款约 13 分钟后不可逆；Base 最终也结算在这条链上。", "Sam's L1 payment is irreversible after ~13 minutes; Base ultimately settles on this chain."]],
  ["merge", "live", "2025-05-07 · Pectra", ["单个验证者上限 2,048 ETH（EIP-7251）+ 执行层触发退出（EIP-7002）", "MaxEB 2,048 ETH (EIP-7251) + EL-triggered exits (EIP-7002)"], ["一个验证者最多可持有 2,048 ETH 并自动复利（0x02 凭证）；提款地址无需签名密钥即可发起退出。", "One validator may hold up to 2,048 ETH and compound (0x02 credentials); the withdrawal address can trigger an exit without the signing key."], ["如果 Harbor DAO 将来质押，它的多签提款地址本身就能叫停验证者。", "If Harbor DAO ever stakes, its multisig withdrawal address can exit the validator by itself."]],
  ["merge", "live", "2025-12-03 · Fusaka", ["确定性提议者预告（EIP-7917）", "Deterministic proposer lookahead (EIP-7917)"], ["提议者排班提前固定下来，便于预确认和基于 L1 排序的 rollup。", "The proposer schedule is fixed in advance, which helps preconfirmations and based rollups."], ["对雷米没有直接影响；它为将来的快速确认铺路。", "Nothing direct for Remi; it paves the way for fast confirmations."]],
  ["merge", "research", ["I*（草图）", "I* (strawmap)"], ["快速最终性：把最终性和出块解耦", "Fast finality: decoupling finality from block production"], ["目标是几秒内最终确定，而不是约 13 分钟；单插槽最终性和 3SF 仍是研究，没有排期。", "Aim: finality in seconds instead of ~13 minutes; single-slot finality and 3SF are research, nothing is scheduled."], ["Base 的提款和跨链桥结算会更快。", "Base withdrawals and bridges could settle faster."]],
  ["merge", "proposed", ["Hegotá 候选", "Hegotá candidate"], ["更短的插槽（EIP-7782 六秒；EIP-8198 Quick Slots）", "Shorter slots (EIP-7782 six seconds; EIP-8198 Quick Slots)"], ["两个草案：把插槽改成运行时配置，再逐步缩短（例如 12 → 8 秒）。主网仍是 12 秒。", "Two drafts: make slot length a runtime setting, then shorten it step by step (e.g. 12 → 8 s). Mainnet is still 12 s."], ["L1 上的确认更快；同样的区块大小，每秒 Gas 更多。", "Faster L1 confirmations; more gas per second at the same block size."]],
  ["surge", "live", "2024-03-13 · Dencun", ["blob（EIP-4844，原型分片）", "Blobs (EIP-4844, proto-danksharding)"], ["给 rollup 的独立廉价数据通道：每个 blob 128 KiB，保留约 18 天；上线时目标/上限 3/6。", "A separate cheap data lane for rollups: 128 KiB per blob, kept ~18 days; launched at target/max 3/6."], ["Base 的数据从 calldata 搬进 blob，L2 手续费降到不到一美分。", "Base's data moved from calldata to blobs and L2 fees fell below a cent."]],
  ["surge", "live", "2025-05-07 · Pectra", ["blob 目标/上限 6/9（EIP-7691）", "Blob target/max 6/9 (EIP-7691)"], ["blob 容量翻倍。", "Blob capacity doubled."], ["更多空间给 Base 这样的 rollup。", "More room for rollups like Base."]],
  ["surge", "live", "2025-12-03 · Fusaka", ["PeerDAS（EIP-7594）+ blob 地板价（EIP-7918）", "PeerDAS (EIP-7594) + blob reserve price (EIP-7918)"], ["节点只抽样、保管部分列，不再下载每个 blob（理论容量 ×8）；blob 价格不低于执行层基础费的 1/16。", "Nodes sample and custody a few columns instead of downloading every blob (8× theoretical capacity); the blob price cannot fall below base fee / 16."], ["blob 不再是 1 wei，但每个仍只要约 0.0014 美元（2026 年 9 月）。", "Blobs are no longer 1 wei, but still cost ~$0.0014 each (Sept 2026)."]],
  ["surge", "live", "2025-12-09 / 2026-01-07", ["只改 blob 参数的分叉（EIP-7892）：10/15，然后 14/21", "Blob-parameter-only forks (EIP-7892): 10/15, then 14/21"], ["不用大升级就能调高 blob 数；第三次 BPO 尚未排期。", "Blob counts rise without a full upgrade; no third BPO is scheduled."], ["2026 年 9 月实际用量约 4 个/区块，远低于目标 14，余量充足。", "Real usage in Sept 2026 is ~4 per block, far below the target of 14 — plenty of headroom."]],
  ["surge", "live", ["2025-11 · 验证者投票", "2025-11 · validator votes"], ["Gas 上限 30M → 60M（验证者投票）", "Gas limit 30M → 60M (validator votes)"], ["验证者每个区块可把上限调 ±1/1024，不需要硬分叉：约 36M（2025-02）→ 45M（2025-07）→ 60M（2025-11）。", "Validators may move the limit ±1/1024 per block, no hard fork: ~36M (Feb 2025) → 45M (Jul 2025) → 60M (Nov 2025)."], ["2026 年 9 月一笔 L1 转账约 0.004–0.006 美元。", "An L1 transfer cost ~$0.004–0.006 in Sept 2026."]],
  ["surge", "testing", ["Glamsterdam · Sepolia 2026-10-06", "Glamsterdam · Sepolia 2026-10-06"], ["区块级访问列表（EIP-7928）", "Block-level access lists (EIP-7928)"], ["每个区块写明它读写过的账户和存储插槽，客户端可以并行读盘、并行验证。", "Each block lists every account and slot it touched, so clients can read, validate and compute state roots in parallel."], ["为更高的 Gas 上限铺路：Glamsterdam 之后的目标是 2 亿 Gas 的下限。", "Paves the way for higher gas limits: the post-Glamsterdam target is a 200M floor."]],
  ["surge", "testing", "Glamsterdam", ["Gas 重新定价（EIP-8037、8038、2780）", "Gas repricing (EIP-8037, 8038, 2780)"], ["状态增长单独计价：新存储插槽 = 64 × 1,530 = 97,920 state gas（今天 20,000）；普通 ETH 转账仍是 21,000；新建账户加 183,600。", "State growth is priced separately: a new storage slot = 64 × 1,530 = 97,920 state gas (20,000 today); a plain ETH transfer stays 21,000; creating an account adds 183,600."], ["雷米写合约时不要写死 Gas（比如 2,300 的 stipend），重新定价可能让它失效。", "When Remi writes contracts, never hard-code gas (e.g. the 2,300 stipend) — repricing can break it."]],
  ["surge", "proposed", "EIP-8025 → K*", ["L1 上的 zkEVM 证明：可选 → 预期 → 强制", "zkEVM proofs on L1: optional → expected → mandatory"], ["验证者校验证明而不是重新执行；实时证明已在 2025 年 12 月达成，安全目标是 2026 年底前 128 位。", "Validators check a proof instead of re-executing; real-time proving was reached in Dec 2025, and the security target is 128 bits by end-2026."], ["即使 L1 做到每秒十亿 Gas，一台笔记本仍能验证。", "Even at a gigagas per second, a laptop could still verify L1."]],
  ["surge", "research", ["研究中", "research"], ["原生 rollup 与“太（tera）Gas 级 L2”", "Native rollups and “teragas” L2s"], ["EXECUTE 预编译让 L1 直接验证 L2 的 EVM；数据可用性抽样把 L2 总量推向约千万 TPS（北极星目标）。", "An EXECUTE precompile would let L1 verify an L2's EVM directly; DAS pushes total L2 capacity toward ~10M TPS (a north star)."], ["Base 这类链将来可能不需要自带证明系统。", "Chains like Base might not need their own proof systems."]],
  ["scourge", "live", ["协议之外", "out of protocol"], ["MEV-Boost（协议外的提议者-构建者分离）", "MEV-Boost (out-of-protocol PBS)"], ["约 91–92% 的区块来自构建者市场；Titan 约 54%（2026 年 9 月）。", "About 91–92% of blocks come from the builder market; Titan builds ~54% (Sept 2026)."], ["萨姆的 L1 交易要经过少数几家构建者。", "Sam's L1 transactions pass through a handful of builders."]],
  ["scourge", "testing", ["Glamsterdam · Sepolia 2026-10-06", "Glamsterdam · Sepolia 2026-10-06"], ["协议内 PBS（ePBS，EIP-7732）", "Enshrined PBS (ePBS, EIP-7732)"], ["构建者成为质押的协议角色（最少 1 ETH，0x03 前缀）；提议者签构建者的出价；512 人的载荷及时性委员会（PTC）证明载荷按时公布；不再需要中继。", "Builders become staked protocol actors (≥ 1 ETH, 0x03 prefix); the proposer signs a builder's bid; a 512-member Payload Timeliness Committee attests that the payload arrived; relays are no longer needed."], ["雷米签交易的方式不变；路径上少了一类要信任的中继。", "Nothing changes in how Remi signs; one trusted middleman (relays) leaves the path."]],
  ["scourge", "scheduled", ["Hegotá（ethereum.org 标注 2027）", "Hegotá (2027 per ethereum.org)"], ["FOCIL 强制包含列表（EIP-7805，草案）", "FOCIL inclusion lists (EIP-7805, draft)"], ["每个插槽 16 名验证者公布“下一块必须包含”的交易列表，负责投票的验证者用分叉选择规则执行。", "Each slot, 16 validators publish lists of transactions the next block must include; attesters enforce them through fork choice."], ["一个审查的构建者再也挡不住萨姆的 L1 交易太久。", "A censoring builder can no longer keep Sam's L1 transaction out for long."]],
  ["scourge", "proposed", ["草案 · 2025-12", "draft · 2025-12"], ["加密内存池（EIP-8105，草案）", "Encrypted mempool (EIP-8105, draft)"], ["交易在排序之前保持加密，夹子攻击就没法先看再插队。", "Transactions stay encrypted until ordered, so sandwichers cannot read them first."], ["萨姆在 L1 上的兑换不再能被人看见后夹击。", "Sam's L1 swaps could not be seen and sandwiched."]],
  ["verge", "proposed", ["EIP-7864 · 最早 I* 开始迁移", "EIP-7864 · migration from I*"], ["二叉状态树（EIP-7864，取代 Verkle）", "Binary state tree (EIP-7864, replacing Verkle)"], ["更简单、对 SNARK 友好的树，让无状态客户端和小证明变得实用；大规模迁移最早从 I* 开始。", "A simpler, SNARK-friendly tree that makes stateless clients and small proofs practical; the big migration starts at I* at the earliest."], ["钱包能用一个小证明核对雷米的余额，而不是信任某个 RPC。", "Wallets could check Remi's balance with a small proof instead of trusting one RPC."]],
  ["verge", "live", ["2021 年起", "since 2021"], ["同步委员会轻客户端", "Sync-committee light clients"], ["每约 27 小时换一批 512 名验证者给区块头签名，轻客户端据此跟上链。", "Every ~27 hours a new set of 512 validators signs headers, so light clients can follow the chain cheaply."], ["Harbor 网页可以不完全依赖一家 RPC 来读链上数据。", "Harbor's web page can read chain data without fully trusting one RPC provider."]],
  ["verge", "rejected", ["已放弃", "dropped"], ["Verkle 树", "Verkle trees"], ["曾是计划中的下一棵状态树，已被二叉树方案取代。", "Once the planned next state tree; replaced by the binary-tree proposal."], ["没有影响——但旧文章里还会看到它。", "No effect — but you will still see it in older articles."]],
  ["purge", "live", "2025-07-08", ["部分历史过期（合并前的区块）", "Partial history expiry (pre-Merge blocks)"], ["客户端可以丢掉合并前的区块数据，省下 300–500 GB，一个节点装得进 2 TB 硬盘。", "Clients may drop pre-Merge block data, saving 300–500 GB, so a node fits on a 2 TB disk."], ["Harbor 的索引器不要指望每个节点都能提供全部历史。", "Harbor's indexer should not expect every node to serve all history."]],
  ["purge", "live", "2024-03-13 · Dencun", ["限制 SELFDESTRUCT（EIP-6780）", "SELFDESTRUCT restricted (EIP-6780)"], ["只有在同一笔交易里创建的合约才能真正自毁。", "Only a contract created in the same transaction can truly self-destruct."], ["HBR 部署后代码不会被“自毁”抹掉。", "HBR's code cannot be wiped by self-destruct after deployment."]],
  ["purge", "research", ["开发中", "in development"], ["滚动历史过期与状态清理", "Rolling history expiry and state cleanup"], ["EF 团队发现约 80% 的状态超过一年没人碰过（2025 年 12 月）；如何清理仍在研究。", "An EF team found ~80% of state untouched for over a year (Dec 2025); how to clean it up is still research."], ["长期不用的合约状态将来可能要付“续租”或提供证明。", "Long-unused contract state may one day need a proof or a fee to revive."]],
  ["splurge", "live", "2021-08-05 · London", ["EIP-1559 手续费市场", "EIP-1559 fee market"], ["基础费燃烧、小费给提议者、目标为上限的一半。", "Base fee burned, tip to the proposer, target at half the limit."], ["雷米的交易费 = Gas × (基础费 + 小费)。", "Remi's fee = gas × (base fee + tip)."]],
  ["splurge", "live", "2025-05-07 · Pectra", ["EIP-7702：让 EOA 变成智能账户", "EIP-7702: smart EOAs"], ["类型 4 交易把 EOA 委托给一段合约代码，委托一直有效直到被替换。", "Type-4 transactions delegate an EOA to contract code; the delegation persists until replaced."], ["新玩家可以用 passkey + 代付方免 Gas 上手。", "New players can start gasless with passkeys and a paymaster."]],
  ["splurge", "live", "2025-12-03 · Fusaka", ["P-256 预编译（EIP-7951）、CLZ（EIP-7939）、单笔 Gas 上限 2^24（EIP-7825）", "P-256 precompile (EIP-7951), CLZ (EIP-7939), per-tx gas cap 2^24 (EIP-7825)"], ["L1 原生验证 passkey 签名（6,900 Gas）；单笔交易最多 16,777,216 Gas。", "L1 verifies passkey signatures natively (6,900 gas); one transaction may use at most 16,777,216 gas."], ["Harbor 的 passkey 钱包在 L1 和 L2 上都能用。", "Harbor's passkey wallets work on L1 as well as L2."]],
  ["splurge", "rejected", ["未进入 Fusaka", "not in Fusaka"], ["EOF（EVM 对象格式）", "EOF (EVM Object Format)"], ["被拒绝纳入 Fusaka；Solidity 0.8.36 删掉了它的后端。", "Rejected for Fusaka; Solidity 0.8.36 removed its backend."], ["雷米不用学它。", "Remi does not need to learn it."]],
  ["splurge", "testing", "Glamsterdam", ["合约大小 24 KiB → 64 KiB（EIP-7954）", "Contract size 24 KiB → 64 KiB (EIP-7954)"], ["单个合约最多 65,536 字节，初始化代码最多 128 KiB。", "One contract may be up to 65,536 bytes; initcode up to 128 KiB."], ["大合约不必再为了 24 KiB 拆成几份（先在 L1 生效，L2 随后跟进）。", "Big contracts need not be split to fit 24 KiB (on L1 first; L2s follow on their own schedule)."]],
  ["splurge", "scheduled", ["Hegotá（ethereum.org 标注 2027）", "Hegotá (2027 per ethereum.org)"], ["帧交易（EIP-8141，原生账户抽象，草案）", "Frame transactions (EIP-8141, native account abstraction, draft)"], ["新交易类型 0x06：验证、付费、执行分成几帧；也是从 ECDSA 迁移到抗量子签名的出口。", "New tx type 0x06: validation, payment and execution in separate frames; also the exit path from ECDSA to post-quantum signatures."], ["Harbor 的玩家钱包将来可以换成抗量子签名，而不用换地址。", "Harbor players' wallets could switch to post-quantum signatures later."]],
  ["lean", "research", ["PQ 开发网", "pq-devnets"], ["精简以太坊：精简共识、精简数据、精简执行", "Lean Ethereum: lean consensus, lean data, lean execution"], ["“信标链 2.0”（原名 beam chain），基于哈希的签名与承诺，秒级最终性，执行层可能换成对 SNARK 友好的 RISC-V。", "“Beacon chain 2.0” (formerly beam chain), hash-based signatures and commitments, finality in seconds, possibly a SNARK-friendly RISC-V execution layer."], ["一切都在测试网之前的阶段；雷米今天什么都不用改。", "All pre-testnet; Remi changes nothing today."]],
  ["lean", "research", ["目标 2029-12", "target 2029-12"], ["全面抗量子：执行、共识、数据三层", "Post-quantum across execution, consensus and data"], ["EF 协议组目标 2029 年 12 月；把量子日假设在最早 2030 年（有意从严），2027 年 1 月复盘。路径：I* 公钥登记、J* 最小可行 PQ、L* 全面就绪（草图，非官方）。", "EF Protocol targets Dec 2029, assumes Q-day as early as 2030 (deliberately aggressive) and will reassess in Jan 2027. Path: I* key registry, J* minimum-viable PQ, L* full readiness (a strawmap, not official)."], ["长期持有的钱包要预留迁移到新签名方案的路径。", "Long-lived wallets need a path to migrate to new signature schemes."]],
  ["lean", "proposed", ["Hegotá 候选", "Hegotá candidate"], ["退役 BLS 提款凭证（EIP-8365）", "Retire BLS withdrawal credentials (EIP-8365)"], ["EF 评为 A 级、“唯一属于 Hegotá 的抗量子项”；仍是意见，不是 All Core Devs 的决定。", "Graded A by the EF, “the one PQ item that belongs in Hegotá”; an opinion, not an All Core Devs decision."], ["对雷米没有直接影响。", "Nothing direct for Remi."]],
];

const STATUS = {
  live: ["已上线", "live", "ok"], testing: ["公开测试中", "in testing", "hl"], scheduled: ["已排入下一次升级", "scheduled", "hl"],
  proposed: ["草案 / 候选", "draft / candidate", ""], research: ["研究中", "research", ""], rejected: ["已放弃", "dropped", "bad"],
};
const FORKS = [
  ["2024-03-13", "Dencun", "live"], ["2025-05-07", "Pectra", "live"], ["2025-12-03", "Fusaka", "live"], ["2025-12-09", "BPO1", "live"], ["2026-01-07", "BPO2", "live"],
  ["2026-10-06", "Glamsterdam · Sepolia", "testing"], [["2026 Q4", "Q4 2026"], ["Glamsterdam · 主网（目标，无日期）", "Glamsterdam · mainnet (target, no date)"], "testing"], ["2027", "Hegotá", "scheduled"], ["→ 2029", ["I* · J* · K* · L*（草图）", "I* · J* · K* · L* (strawmap)"], "research"],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (pair) => (Array.isArray(pair) ? (en ? pair[1] : pair[0]) : pair);
  let track = "surge", filter = "all", pick = 0;
  const TRACKS = [["merge", T("合并", "Merge")], ["surge", T("激增", "Surge")], ["scourge", T("灾祸", "Scourge")], ["verge", T("边缘", "Verge")], ["purge", T("清除", "Purge")], ["splurge", T("挥霍", "Splurge")], ["lean", T("精简 / 抗量子", "Lean / PQ")]];
  const GOAL = {
    merge: T("共识：权益证明、更快的最终性", "Consensus: proof of stake, faster finality"),
    surge: T("扩容：rollup + 数据可用性 + 更大的 L1", "Scale: rollups + data availability + a bigger L1"),
    scourge: T("MEV 与抗审查：别让少数构建者控制出块", "MEV and censorship resistance: don't let a few builders control blocks"),
    verge: T("验证：让任何人都能廉价地验证链", "Verification: let anyone verify the chain cheaply"),
    purge: T("瘦身：历史和状态不能无限增长", "Slim down: history and state cannot grow forever"),
    splurge: T("其他一切：EVM、账户、手续费市场", "Everything else: the EVM, accounts, the fee market"),
    lean: T("跨越各条线：基于哈希的密码学与抗量子", "Across tracks: hash-based cryptography and post-quantum"),
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("以太坊路线图浏览器（状态截至 2026-09-27）", "Ethereum roadmap explorer (status as of 2026-09-27)")}</div>
    <div class="demo-label">${T("升级时间线", "Upgrade timeline")}</div>
    <div class="demo-btns er-forks">${FORKS.map(([d, n, st]) => `<span class="tag ${STATUS[st][2]}">${esc(L(d))} · ${esc(L(n))}</span>`).join(" ")}</div>
    <div class="demo-row"><span class="demo-label">${T("路线", "Track")}</span>${seg("er-track", TRACKS, track)}</div>
    <div class="demo-row"><span class="demo-label">${T("状态", "Status")}</span>${seg("er-filter", [["all", T("全部", "all")], ["live", T("已上线", "live")], ["next", T("测试中 / 已排期", "testing / scheduled")], ["later", T("草案 / 研究", "draft / research")]], filter)}</div>
    <div class="demo-meta er-goal"></div>
    <div class="er-stats"></div>
    <div class="demo-btns er-list"></div>
    <div class="detail er-detail"></div>
    <p class="demo-meta">${T("“I* J* K* L*” 来自 EF 架构组的 Strawmap，它自称“不是官方路线图”；Glamsterdam 主网尚无日期。", "“I* J* K* L*” come from the EF Architecture team's Strawmap, which calls itself “not an official Ethereum roadmap”; Glamsterdam mainnet has no date yet.")}</p>
    <p class="demo-tip">${T("试试：在“激增”里对比已上线的 blob 升级和测试中的 Glamsterdam 项；再去“灾祸”看 ePBS 和 FOCIL 为什么分在两次升级里。每一项下面都写了它对雷米的 Harbor 意味着什么。", "Try it: in Surge, compare the live blob upgrades with the Glamsterdam items in testing; then open Scourge and see why ePBS and FOCIL ship in different upgrades. Each item says what it means for Remi's Harbor.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);

  const visible = () => ITEMS.map((it, i) => ({ it, i })).filter(({ it }) => it[0] === track && (filter === "all" || (filter === "live" && it[1] === "live") || (filter === "next" && (it[1] === "testing" || it[1] === "scheduled")) || (filter === "later" && (it[1] === "proposed" || it[1] === "research" || it[1] === "rejected"))));

  const draw = () => {
    const list = visible();
    if (!list.some((x) => x.i === pick)) pick = list.length ? list[0].i : -1;
    $(".er-goal").textContent = GOAL[track];
    const all = ITEMS.filter((x) => x[0] === track);
    const cnt = (st) => all.filter((x) => st.includes(x[1])).length;
    $(".er-stats").innerHTML = stats([
      [T("已上线", "Live"), String(cnt(["live"])), "pos"],
      [T("测试中 / 已排期", "Testing / scheduled"), String(cnt(["testing", "scheduled"])), "acc"],
      [T("草案 / 研究", "Draft / research"), String(cnt(["proposed", "research"]))],
      [T("已放弃", "Dropped"), String(cnt(["rejected"])), cnt(["rejected"]) ? "neg" : ""],
    ]);
    $(".er-list").innerHTML = list.length
      ? list.map(({ it, i }) => `<button type="button" class="demo-btn${i === pick ? " on" : ""}" data-i="${i}">${esc(L(it[3]))}</button>`).join("")
      : `<span class="demo-meta">${T("这个筛选下没有条目。", "No items under this filter.")}</span>`;
    if (pick < 0) { $(".er-detail").innerHTML = T("选一个条目。", "Pick an item."); return; }
    const it = ITEMS[pick], st = STATUS[it[1]];
    $(".er-detail").innerHTML = `<div><b>${esc(L(it[3]))}</b> <span class="tag ${st[2]}">${en ? st[1] : st[0]}</span> <span class="demo-meta">${esc(L(it[2]))}</span></div>
      <div style="margin-top:8px">${esc(L(it[4]))}</div>
      <div class="kv" style="margin-top:10px"><span class="k">${T("对 Harbor 意味着", "For Harbor")}</span><span class="v hl">${esc(L(it[5]))}</span></div>`;
  };
  onSeg(root, "er-track", (v) => { track = v; pick = -1; draw(); });
  onSeg(root, "er-filter", (v) => { filter = v; draw(); });
  $(".er-list").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; pick = +b.dataset.i; draw(); });
  draw();
}
