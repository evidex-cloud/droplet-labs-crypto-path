// Single source of truth for the course map. Run `node tools/curriculum.mjs` to regenerate content/manifest.js.
// Each lesson: [id, zh title, en title, difficulty 1–3, personas]. Stage codes (0.1, 8.2 …) come from the order here.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const N = "newcomer", B = "builder", F = "founder", A = "analyst";
const ALL = [N, B, F, A];

const TIERS = [
  ["intro", "入门层 · 全景与第一步", "Orientation · The Big Picture & First Steps", "#3E97C9", "区块链是什么、为什么需要它、今天的版图，以及怎样安全地拥有和发送第一笔链上资产。", "What a blockchain is, why it matters, the map in 2026 — and how to safely own and send your first on-chain assets."],
  ["foundations", "基础层 · 密码学与共识", "Foundations · Cryptography & Consensus", "#1C7FB0", "哈希、签名、默克尔树与承诺，再到拜占庭共识、权益证明与以太坊的最终性：一切信任的地基。", "Hashes, signatures, Merkle trees and commitments, then Byzantine consensus, proof of stake and Ethereum's finality: the ground all trust stands on."],
  ["ethereum", "以太坊 · 世界计算机", "Ethereum · The World Computer", "#5B6FD8", "账户、交易与 Gas，EVM 与智能合约，再到 Rollup、数据可用性与以太坊路线图。", "Accounts, transactions and gas, the EVM and smart contracts, then rollups, data availability and the Ethereum roadmap."],
  ["build", "构建层 · 动手写合约", "Build · Write Your Own Contracts", "#23845F", "Solidity、Foundry 与测试，亲手写出、部署并连接一个 ERC-20 代币和一个 NFT 系列，并学会不被攻破。", "Solidity, Foundry and testing — write, deploy and wire up your own ERC-20 token and NFT collection, and learn not to get hacked."],
  ["economy", "经济层 · 代币、DeFi 与治理", "Economy · Tokens, DeFi & Governance", "#C77A1A", "代币经济学、稳定币、AMM、借贷、MEV、再质押与真实世界资产，以及 DAO 与预测市场的机制设计。", "Tokenomics, stablecoins, AMMs, lending, MEV, restaking and real-world assets — plus the mechanism design of DAOs and prediction markets."],
  ["multichain", "多链层 · 其他链与互操作", "Multichain · Other Chains & Interoperability", "#B4533A", "Solana、Move 系链、高性能 EVM 与应用链，XRP、TRON、Hyperliquid、Chainlink、NEAR 等主要网络，以及跨链桥。", "Solana, Move chains, high-performance EVMs and app-chains; XRP, TRON, Hyperliquid, Chainlink, NEAR and more; and the bridges between them."],
  ["frontier", "前沿层 · 零知识、隐私与 AI", "Frontier · ZK, Privacy & AI", "#6A5ACD", "零知识证明从直觉到电路与 zkVM，链上隐私与 Zcash，以及 AI 智能体时代的链上经济。", "Zero-knowledge proofs from intuition to circuits and zkVMs, on-chain privacy and Zcash, and the on-chain economy in the age of AI agents."],
  ["mastery", "精通层 · 监管、设计与毕业项目", "Mastery · Regulation, Design & Capstone", "#2F3A4A", "监管与机构、证券法与合规发行，最后用一套设计方法从零发布一个完整的链上产品。", "Regulation and institutions, securities law and compliant launches — then a design method to launch a complete on-chain product from scratch."],
];

const STAGES = [
  [0, "intro", "为什么是加密", "Why Crypto",
    "区块链是什么 · 为什么需要它 · 从比特币到今天 · 2026 年的版图",
    "What a blockchain is · Why it matters · Bitcoin to today · The 2026 map",
    "一台没有主人的计算机，凭什么让全世界相信？", "Why would the whole world trust a computer that nobody owns?",
    [["welcome", "加密之路：从一个钱包到你自己的代币", "Welcome: From One Wallet to Your Own Token", 1, ALL],
     ["what-is-blockchain", "区块链：一台全世界共享的计算机", "Blockchains: One Computer the Whole World Shares", 1, ALL],
     ["why-crypto", "为什么需要加密：没有中间人的所有权", "Why Crypto: Ownership Without a Middleman", 1, ALL],
     ["crypto-history", "从比特币到今天：加密世界简史", "From Bitcoin to Today: A Short History of Crypto", 1, ALL],
     ["landscape-2026", "2026 年的加密版图：链、资产与用户", "The Crypto Map in 2026: Chains, Assets & Users", 1, ALL]]],

  [1, "intro", "第一步：钱包与交易", "First Steps: Wallets & Transactions",
    "助记词与地址 · 第一笔交易 · 钥匙在谁手里 · 安全入门",
    "Seed phrases & addresses · Your first transaction · Who holds the keys · Staying safe",
    "怎样安全地拥有、发送和保管链上资产？", "How do you safely own, send and keep assets on a chain?",
    [["wallets-keys", "钱包与钥匙：助记词、私钥与地址", "Wallets & Keys: Seed Phrases, Private Keys & Addresses", 1, ALL],
     ["first-transaction", "你的第一笔交易：Gas、确认与区块浏览器", "Your First Transaction: Gas, Confirmations & Explorers", 1, ALL],
     ["custody", "钥匙在谁手里：自托管、交易所与智能钱包", "Who Holds the Keys: Self-Custody, Exchanges & Smart Wallets", 1, ALL],
     ["staying-safe", "安全入门：钓鱼、诈骗与签名陷阱", "Staying Safe: Phishing, Scams & Signing Traps", 1, ALL]]],

  [2, "foundations", "密码学：钥匙与印章", "Cryptography: Keys & Seals",
    "哈希 · 椭圆曲线与签名 · 默克尔树 · 承诺与随机数",
    "Hashes · Elliptic curves & signatures · Merkle trees · Commitments & randomness",
    "没有中间人时，怎样证明“这是我”“这没被改过”？", "Without a middleman, how do you prove “this is me” and “this wasn't changed”?",
    [["hashes", "哈希函数：数据的指纹", "Hash Functions: Fingerprints for Data", 1, ALL],
     ["signatures", "公钥与数字签名：椭圆曲线与 ECDSA", "Public Keys & Signatures: Elliptic Curves & ECDSA", 2, ALL],
     ["merkle-trees", "默克尔树：一个哈希承诺一整批数据", "Merkle Trees: One Hash That Commits to Everything", 2, [B, A, F]],
     ["commitments", "承诺与随机数：先锁定，再揭示", "Commitments & Randomness: Lock Now, Reveal Later", 2, [B, A]]]],

  [3, "foundations", "共识：没有老板怎样达成一致", "Consensus: Agreement Without a Boss",
    "拜占庭将军 · 工作量与权益 · 以太坊的最终性 · 质押经济学 · 节点与客户端",
    "Byzantine generals · Work vs stake · Ethereum's finality · Staking economics · Nodes & clients",
    "成千上万互不信任的机器，怎样对“下一页账本”达成一致？", "How do thousands of machines that don't trust each other agree on the next page of the ledger?",
    [["consensus-problem", "共识问题：拜占庭将军与 3f + 1", "The Consensus Problem: Byzantine Generals & 3f + 1", 2, [B, A]],
     ["pow-pos", "工作量证明与权益证明", "Proof of Work vs Proof of Stake", 1, ALL],
     ["ethereum-consensus", "以太坊共识：插槽、纪元与最终性", "Ethereum Consensus: Slots, Epochs & Finality", 2, [B, A]],
     ["staking-economics", "质押经济学：发行、收益与罚没", "Staking Economics: Issuance, Yield & Slashing", 2, [A, B, F]],
     ["nodes-clients", "节点与客户端：全节点、轻客户端与客户端多样性", "Nodes & Clients: Full Nodes, Light Clients & Client Diversity", 2, [B, A]]]],

  [4, "ethereum", "账户、交易与 Gas", "Accounts, Transactions & Gas",
    "世界状态 · 交易解剖 · EIP-1559 · 一笔交易的一生",
    "World state · Anatomy of a transaction · EIP-1559 · The life of a transaction",
    "你点下“发送”之后，到底发生了什么？", "What actually happens after you press “send”?",
    [["accounts-state", "账户与世界状态：以太坊记住了什么", "Accounts & World State: What Ethereum Remembers", 2, ALL],
     ["transactions", "交易解剖：Nonce、签名、RLP 与交易类型", "Anatomy of a Transaction: Nonce, Signature, RLP & Types", 2, [B, A]],
     ["gas-eip1559", "Gas 与 EIP-1559：基础费、小费与燃烧", "Gas & EIP-1559: Base Fee, Tips & the Burn", 2, ALL],
     ["tx-lifecycle", "一笔交易的一生：内存池、构建者与区块", "The Life of a Transaction: Mempool, Builders & Blocks", 2, [B, A]]]],

  [5, "ethereum", "EVM 与智能合约", "The EVM & Smart Contracts",
    "智能合约 · 栈式机器 · 存储布局 · ABI · 事件 · 部署与升级 · 账户抽象",
    "Smart contracts · A stack machine · Storage layout · The ABI · Events · Deploy & upgrade · Account abstraction",
    "一段代码怎样“住”在链上，被全世界一起执行？", "How does code live on a chain and get executed by the whole world at once?",
    [["smart-contracts", "智能合约：住在链上的程序", "Smart Contracts: Programs That Live On-chain", 1, ALL],
     ["evm", "EVM：一台栈式世界计算机", "The EVM: A Stack Machine for the World", 2, [B, A]],
     ["storage-layout", "存储：插槽、映射与昂贵的 SSTORE", "Storage: Slots, Mappings & the Price of SSTORE", 3, [B]],
     ["abi-calldata", "ABI 与 calldata：合约怎样被调用", "The ABI & Calldata: How Contracts Get Called", 2, [B, A]],
     ["events-logs", "事件与日志：链怎样告诉世界发生了什么", "Events & Logs: How the Chain Tells the World What Happened", 2, [B, A]],
     ["deploy-upgrade", "部署与升级：CREATE2、代理与不可变性", "Deployment & Upgrades: CREATE2, Proxies & Immutability", 3, [B, F]],
     ["account-abstraction", "账户抽象：ERC-4337、EIP-7702 与智能钱包", "Account Abstraction: ERC-4337, EIP-7702 & Smart Wallets", 3, [B, F]]]],

  [6, "ethereum", "扩容：Rollup 与二层网络", "Scaling: Rollups & Layer 2",
    "扩容三难 · Rollup · 欺诈证明 · 有效性证明 · 数据可用性 · L2 版图 · 以太坊路线图",
    "The trilemma · Rollups · Fraud proofs · Validity proofs · Data availability · The L2 landscape · The roadmap",
    "怎样让以太坊服务十亿人，又不丢掉“人人可验证”？", "How can Ethereum serve a billion people without giving up “anyone can verify”?",
    [["scaling-problem", "扩容三难：为什么不能直接把区块做大", "The Scaling Trilemma: Why Not Just Make Blocks Bigger", 1, ALL],
     ["rollups", "Rollup：链下执行，链上结算", "Rollups: Execute Off-chain, Settle On-chain", 2, ALL],
     ["optimistic-rollups", "乐观 Rollup：欺诈证明与挑战期", "Optimistic Rollups: Fraud Proofs & the Challenge Window", 3, [B, A]],
     ["zk-rollups", "ZK Rollup：有效性证明与 zkEVM", "ZK Rollups: Validity Proofs & zkEVMs", 3, [B, A]],
     ["data-availability", "数据可用性：Blob、PeerDAS 与 DA 层", "Data Availability: Blobs, PeerDAS & DA Layers", 3, [B, A]],
     ["l2-landscape", "L2 版图：排序器、去中心化阶段与超级链", "The L2 Landscape: Sequencers, Stages & Superchains", 2, [A, F, B]],
     ["ethereum-roadmap", "以太坊路线图：从合并到精简以太坊", "The Ethereum Roadmap: From the Merge to Lean Ethereum", 2, ALL]]],

  [7, "build", "Solidity 从零开始", "Solidity From Zero",
    "类型与函数 · 修饰器、错误与继承 · Foundry 工具链 · 测试与模糊测试 · Gas 优化",
    "Types & functions · Modifiers, errors & inheritance · The Foundry toolchain · Testing & fuzzing · Gas optimization",
    "怎样写出第一份能部署、能测试的合约？", "How do you write your first contract that you can deploy and test?",
    [["solidity-basics", "Solidity 入门：类型、函数与可见性", "Solidity Basics: Types, Functions & Visibility", 2, [B]],
     ["solidity-advanced", "Solidity 进阶：修饰器、错误、继承与库", "Solidity in Depth: Modifiers, Errors, Inheritance & Libraries", 2, [B]],
     ["dev-toolchain", "开发工具链：Foundry、测试网与区块浏览器", "The Toolchain: Foundry, Testnets & Explorers", 2, [B]],
     ["testing", "测试合约：单元测试、模糊测试与不变量", "Testing Contracts: Unit Tests, Fuzzing & Invariants", 3, [B]],
     ["gas-optimization", "Gas 优化：让合约便宜十倍", "Gas Optimization: Making Contracts Ten Times Cheaper", 3, [B]]]],

  [8, "build", "亲手发一个代币", "Build Your Own Token",
    "ERC-20 标准 · 从零实现 · Permit 与权限 · 部署与验证 · 连接前端",
    "The ERC-20 standard · Build it from scratch · Permit & roles · Deploy & verify · Wire a front end",
    "从一行代码到一个真正在链上流通的代币，要走哪几步？", "From one line of code to a token that really circulates on-chain — what are the steps?",
    [["erc20", "ERC-20：一个代币到底是什么", "ERC-20: What a Token Really Is", 2, ALL],
     ["build-erc20", "动手：从零写一个 ERC-20", "Hands-on: Write an ERC-20 From Scratch", 2, [B]],
     ["token-features", "代币功能：Permit、铸币权限与转账税陷阱", "Token Features: Permit, Mint Roles & Fee-on-Transfer Traps", 3, [B, F]],
     ["deploy-token", "部署与验证：从测试网到主网", "Deploy & Verify: From Testnet to Mainnet", 2, [B, F]],
     ["dapp-frontend", "连接前端：钱包、viem 与签名请求", "Wiring a Front End: Wallets, viem & Signature Requests", 2, [B, F]]]],

  [9, "build", "NFT 与数字所有权", "NFTs & Digital Ownership",
    "ERC-721 与 ERC-1155 · 铸造一个系列 · 市场与版税 · 艺术之外",
    "ERC-721 & ERC-1155 · Launch a collection · Markets & royalties · Beyond art",
    "“拥有”一个数字物品，到底拥有了什么？", "When you “own” a digital item, what exactly do you own?",
    [["nft-standards", "NFT 标准：ERC-721、ERC-1155 与元数据", "NFT Standards: ERC-721, ERC-1155 & Metadata", 2, ALL],
     ["build-nft", "动手：铸造一个 NFT 系列", "Hands-on: Launch an NFT Collection", 3, [B, F]],
     ["nft-markets", "NFT 市场、版税与泡沫", "NFT Markets, Royalties & the Bubble", 1, [N, A, F]],
     ["nft-beyond-art", "艺术之外：游戏、票务、域名与社交", "Beyond Art: Games, Tickets, Names & Social", 1, ALL]]],

  [10, "build", "合约安全", "Smart-Contract Security",
    "经典漏洞 · 审计与形式化验证 · 运维安全 · 事故案例集",
    "Classic vulnerabilities · Audits & formal verification · Operational security · The hack casebook",
    "“代码即法律”——那漏洞呢？", "“Code is law” — so what about bugs?",
    [["vulnerabilities", "经典漏洞：重入、访问控制与签名重放", "Classic Vulnerabilities: Reentrancy, Access Control & Signature Replay", 3, [B, A]],
     ["audits", "审计、形式化验证与 AI 审计", "Audits, Formal Verification & AI Auditors", 3, [B, F, A]],
     ["opsec", "运维安全：多签、时间锁与密钥管理", "Operational Security: Multisigs, Timelocks & Key Management", 2, [B, F]],
     ["hack-casebook", "事故案例集：从 The DAO 到 Bybit", "The Hack Casebook: From The DAO to Bybit", 2, ALL]]],

  [11, "economy", "代币经济学", "Tokenomics",
    "代币为何存在 · 供应与解锁 · 价值捕获 · 空投 · 发行机制",
    "Why tokens exist · Supply & unlocks · Value accrual · Airdrops · Launch mechanisms",
    "一个代币的价值从哪里来，又会从哪里漏走？", "Where does a token's value come from — and where does it leak out?",
    [["token-types", "代币为何存在：货币、治理、实用与证券", "Why Tokens Exist: Money, Governance, Utility & Securities", 1, ALL],
     ["supply-emissions", "供应、排放与解锁", "Supply, Emissions & Unlocks", 2, [A, F]],
     ["value-accrual", "价值捕获：手续费、回购与销毁", "Value Accrual: Fees, Buybacks & Burns", 2, [A, F]],
     ["airdrops", "空投与分发：默克尔空投、积分与女巫", "Airdrops & Distribution: Merkle Drops, Points & Sybils", 2, [F, B, A]],
     ["launch-mechanisms", "发行机制：公开发售、联合曲线与 meme 发射台", "Launch Mechanisms: Token Sales, Bonding Curves & Memecoin Launchpads", 2, [F, A, N]]]],

  [12, "economy", "稳定币与 DeFi 基础", "Stablecoins & DeFi Foundations",
    "稳定币 · 稳定币设计 · 可组合性 · AMM · 集中流动性 · 预言机 · 借贷",
    "Stablecoins · Stablecoin designs · Composability · AMMs · Concentrated liquidity · Oracles · Lending",
    "没有银行，怎样兑换、借贷和保存美元？", "Without a bank, how do you swap, lend and hold dollars?",
    [["stablecoins", "稳定币：链上的美元", "Stablecoins: Dollars On-chain", 1, ALL],
     ["stablecoin-designs", "稳定币设计：抵押、合成与算法", "Stablecoin Designs: Collateral, Synthetic & Algorithmic", 2, [A, B, F]],
     ["defi-intro", "DeFi：可组合的金融积木", "DeFi: Composable Money Legos", 1, ALL],
     ["amm", "自动做市商：x · y = k", "Automated Market Makers: x · y = k", 2, ALL],
     ["concentrated-liquidity", "集中流动性：Uniswap v3 与 v4", "Concentrated Liquidity: Uniswap v3 & v4", 3, [B, A]],
     ["oracles", "预言机：把价格带上链", "Oracles: Getting Prices On-chain", 2, [B, A, F]],
     ["lending", "借贷：超额抵押、健康因子与清算", "Lending: Over-collateralization, Health Factor & Liquidation", 2, ALL]]],

  [13, "economy", "进阶 DeFi", "Advanced DeFi",
    "做市的账 · 永续合约 · 质押与再质押 · MEV · 意图 · 攻击与连锁清算 · 真实世界资产",
    "LP economics · Perpetuals · Staking & restaking · MEV · Intents · Attacks & cascades · Real-world assets",
    "DeFi 的收益与风险，真正来自哪里？", "Where do DeFi's yields — and its risks — really come from?",
    [["lp-economics", "做市的账：手续费、无常损失与 LVR", "LP Economics: Fees, Impermanent Loss & LVR", 3, [A, B]],
     ["perps", "链上永续合约：资金费、杠杆与清算", "On-chain Perpetuals: Funding, Leverage & Liquidation", 3, [A, B]],
     ["restaking", "收益从哪来：流动性质押与再质押", "Where Yield Comes From: Liquid Staking & Restaking", 2, [A, F, B]],
     ["mev", "MEV：谁排在你前面", "MEV: Who Gets in Line Before You", 3, [B, A]],
     ["intents", "意图与求解器：说出目标，让别人竞价", "Intents & Solvers: State the Goal, Let Others Compete", 3, [B, A, F]],
     ["defi-attacks", "价格操纵、闪电贷与连锁清算", "Price Manipulation, Flash Loans & Liquidation Cascades", 3, [B, A]],
     ["rwa", "真实世界资产：代币化的国债与股票", "Real-World Assets: Tokenized Treasuries & Stocks", 2, [A, F, N]]]],

  [14, "economy", "DAO、治理与预测市场", "DAOs, Governance & Prediction Markets",
    "DAO · 治理机制与攻击 · 预测市场 · 市场机制设计",
    "DAOs · Governance & its attacks · Prediction markets · Market design",
    "没有老板，一群人怎样做决定、怎样对未来下注？", "Without a boss, how does a crowd make decisions — and bet on the future?",
    [["daos", "DAO：没有老板的组织", "DAOs: Organizations Without a Boss", 1, ALL],
     ["governance", "治理机制：代币投票、委托、二次方与攻击", "Governance: Token Voting, Delegation, Quadratic Voting & Attacks", 2, [F, A]],
     ["prediction-markets", "预测市场：价格就是概率", "Prediction Markets: Prices Are Probabilities", 2, ALL],
     ["market-design", "预测市场的机制：LMSR、订单簿与结算", "Prediction Market Design: LMSR, Order Books & Resolution", 3, [A, B, F]]]],

  [15, "multichain", "另一种设计：其他 L1", "Other L1 Designs",
    "L1 设计空间 · Solana · Solana 开发 · Move 系链 · 高性能 EVM · 应用链",
    "The L1 design space · Solana · Building on Solana · Move chains · High-performance EVMs · App-chains",
    "如果从零设计一条链，你会做出哪些不同的取舍？", "If you designed a chain from scratch, which trade-offs would you make differently?",
    [["l1-design-space", "L1 设计空间：执行、共识与取舍", "The L1 Design Space: Execution, Consensus & Trade-offs", 2, [A, B]],
     ["solana", "Solana：一个全局状态，并行执行", "Solana: One Global State, Parallel Execution", 2, ALL],
     ["solana-programs", "Solana 开发：账户、程序与 PDA", "Building on Solana: Accounts, Programs & PDAs", 3, [B]],
     ["move-chains", "Move 系链：Sui 与 Aptos 的资源模型", "Move Chains: Sui, Aptos & the Resource Model", 2, [B, A]],
     ["parallel-evms", "高性能 EVM：Monad、MegaETH 与并行执行", "High-Performance EVMs: Monad, MegaETH & Parallel Execution", 3, [B, A]],
     ["appchains", "应用链：Cosmos、Polkadot 与更多", "App-chains: Cosmos, Polkadot & Beyond", 2, [A, B]]]],

  [16, "multichain", "主要网络巡礼", "A Tour of the Major Networks",
    "XRP · TRON · Hyperliquid · Chainlink · NEAR · 其他网络 · 跨链桥",
    "XRP · TRON · Hyperliquid · Chainlink · NEAR · Other networks · Bridges",
    "每条主要网络各自解决什么问题，又付出了什么代价？", "What problem does each major network solve — and what price does it pay?",
    [["xrp-ledger", "XRP 账本：支付、共识与 RLUSD", "The XRP Ledger: Payments, Consensus & RLUSD", 2, ALL],
     ["tron", "TRON：稳定币的高速公路", "TRON: The Stablecoin Highway", 2, ALL],
     ["hyperliquid", "Hyperliquid：一条链就是一个交易所", "Hyperliquid: An Exchange That Is a Blockchain", 3, [A, B]],
     ["chainlink", "Chainlink：预言机网络与跨链", "Chainlink: Oracle Networks & Cross-Chain Messaging", 2, [B, A]],
     ["near", "NEAR：分片、链签名与意图", "NEAR: Sharding, Chain Signatures & Intents", 2, [B, A]],
     ["other-networks", "其他网络速览：BNB Chain、TON、Avalanche、Cardano", "Quick Tour: BNB Chain, TON, Avalanche, Cardano & More", 1, ALL],
     ["bridges", "跨链桥与互操作：信任假设与被盗的数十亿", "Bridges & Interoperability: Trust Assumptions & Billions Stolen", 3, [B, A]]]],

  [17, "frontier", "零知识证明", "Zero-Knowledge Proofs",
    "只证明不泄露 · 从程序到电路 · SNARK 与 STARK · zkVM · ZK 的应用",
    "Proving without revealing · From program to circuit · SNARKs & STARKs · zkVMs · ZK in practice",
    "怎样让别人相信你算对了，却不用重算、也看不到秘密？", "How can you convince someone you computed correctly — without them redoing it or seeing your secrets?",
    [["zk-intuition", "零知识证明：只证明，不泄露", "Zero-Knowledge Proofs: Proving Without Revealing", 2, ALL],
     ["circuits", "从程序到电路：算术化与 R1CS", "From Program to Circuit: Arithmetization & R1CS", 3, [B]],
     ["snarks-starks", "SNARK 与 STARK：多项式承诺与可信设置", "SNARKs & STARKs: Polynomial Commitments & Trusted Setups", 3, [B, A]],
     ["zkvms", "zkVM 与实时证明", "zkVMs & Real-Time Proving", 3, [B, A]],
     ["zk-apps", "ZK 的应用：身份、协处理器与 zkTLS", "ZK in Practice: Identity, Coprocessors & zkTLS", 2, [B, F, A]]]],

  [18, "frontier", "隐私", "Privacy",
    "透明账本 · Zcash · 以太坊隐私 · 在密文上计算 · 隐私与法律",
    "The transparent ledger · Zcash · Privacy on Ethereum · Computing on secrets · Privacy & the law",
    "在一本人人可读的账本上，还能有隐私吗？", "Can you have privacy on a ledger everyone can read?",
    [["privacy-problem", "透明账本上的你：链上隐私问题", "You on a Transparent Ledger: The Privacy Problem", 1, ALL],
     ["zcash", "Zcash：屏蔽池、承诺与废止符", "Zcash: Shielded Pools, Commitments & Nullifiers", 3, [B, A]],
     ["ethereum-privacy", "以太坊上的隐私：隐私池、隐身地址与 Aztec", "Privacy on Ethereum: Privacy Pools, Stealth Addresses & Aztec", 3, [B, A]],
     ["confidential-compute", "在密文上计算：FHE、MPC 与 TEE", "Computing on Secrets: FHE, MPC & TEEs", 3, [B, A]],
     ["privacy-law", "隐私与法律：Tornado Cash 案与选择性披露", "Privacy & the Law: Tornado Cash & Selective Disclosure", 2, [A, F, N]]]],

  [19, "frontier", "加密 × AI：新经济", "Crypto × AI: The New Economy",
    "智能体为什么需要链 · 智能体支付 · 可验证 AI · DePIN · 人格证明 · 新经济",
    "Why agents need chains · Agent payments · Verifiable AI · DePIN · Proof of personhood · The new economy",
    "当 AI 开始替人办事和花钱，区块链扮演什么角色？", "When AI starts acting and spending for people, what role does the blockchain play?",
    [["ai-x-crypto", "AI 遇上加密：智能体为什么需要链", "AI Meets Crypto: Why Agents Need Chains", 1, ALL],
     ["agent-payments", "智能体支付：x402、稳定币与链上身份", "Agent Payments: x402, Stablecoins & On-chain Identity", 2, [B, F, A]],
     ["verifiable-ai", "可验证 AI 与去中心化算力", "Verifiable AI & Decentralized Compute", 3, [B, A]],
     ["depin", "DePIN：用代币建设实体网络", "DePIN: Building Physical Networks With Tokens", 2, [A, F]],
     ["proof-of-personhood", "人格证明：在 AI 时代证明你是人", "Proof of Personhood: Proving You're Human in the AI Era", 2, ALL],
     ["new-economy", "AI 时代的链上经济", "The On-chain Economy in the AI Era", 2, ALL]]],

  [20, "mastery", "监管与机构", "Regulation & Institutions",
    "监管地图 · 代币与证券法 · 机构入场",
    "The regulatory map · Tokens & securities law · Institutions arrive",
    "规则怎样改变了加密，加密又怎样改变了规则？", "How have rules shaped crypto — and how is crypto reshaping the rules?",
    [["regulation", "监管地图：美国、欧盟与亚洲", "The Regulatory Map: US, EU & Asia", 2, [F, A, N]],
     ["securities-law", "你的代币是证券吗：Howey 测试与合规发行", "Is Your Token a Security? Howey & Compliant Launches", 2, [F, A]],
     ["institutions", "机构入场：ETF、银行与财库公司", "Institutions Arrive: ETFs, Banks & Treasury Companies", 2, [A, F, N]]]],

  [21, "mastery", "系统设计与毕业项目", "System Design & Capstone",
    "设计方法 · 选链 · 威胁建模 · 毕业项目 · 速查表",
    "A design method · Choosing a chain · Threat modeling · Capstone · Cheat sheet",
    "把整门课合起来：怎样从零设计并发布一个可信的链上产品？", "Putting it all together: how do you design and launch a trustworthy on-chain product from scratch?",
    [["design-method", "设计方法：从需求到信任假设", "A Design Method: From Requirements to Trust Assumptions", 3, [B, F, A]],
     ["choosing-a-chain", "选链：L1、L2、应用链还是 Solana", "Choosing a Chain: L1, L2, App-chain or Solana", 2, [B, F]],
     ["threat-model", "威胁建模：你的 dApp 会怎样被攻击", "Threat Modeling: How Your dApp Gets Attacked", 3, [B, F]],
     ["capstone", "毕业项目：从零发布 Harbor", "Capstone: Launch Harbor From Scratch", 3, ALL],
     ["cheat-sheet", "速查表：公式、数字与标准", "Cheat Sheet: Formulas, Numbers & Standards", 1, ALL]]],

  ["∞", "mastery", "之后：下一个十年", "Beyond: The Next Decade",
    "开放问题 · 下一步",
    "Open problems · What next",
    "学完这些，哪里还有没解决的问题，你又该往哪走？", "Now that you know the stack, what is still unsolved — and where do you go next?",
    [["open-problems", "开放问题：量子、去中心化与下一个十年", "Open Problems: Quantum, Decentralization & the Next Decade", 3, [A, B, F]],
     ["what-next", "下一步：开发者、研究者还是创业者", "What Next: Builder, Researcher or Founder", 1, ALL]]],
];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const q = (s) => JSON.stringify(s);
let out = `// Course map — GENERATED by tools/curriculum.mjs (edit that file, then run: node tools/curriculum.mjs).
// Lessons live in content/lessons/zh/<id>.md and content/lessons/en/<id>.md (format: AUTHORING.md).
// difficulty: 1 basic · 2 intermediate · 3 advanced. personas: which learning goals the lesson matters most for.

export const COURSE = {
  title: "Droplet Labs · 加密之路",
  titleEn: "Droplet Labs · Crypto Path",
  subtitle: "从零到专家，看懂并亲手构建加密世界：区块链与共识，以太坊与 EVM，Solidity 与你自己的代币，L2 与多链，DeFi、NFT、DAO 与预测市场，零知识证明与隐私，以及 AI 时代的链上经济。",
  subtitleEn: "From zero to expert — understand and build in crypto: blockchains and consensus, Ethereum and the EVM, Solidity and your own token, L2s and the multichain world, DeFi, NFTs, DAOs and prediction markets, zero-knowledge proofs and privacy, and the on-chain economy in the age of AI.",
  goals: [
    { id: "newcomer", label: "新手", labelEn: "Newcomer" },
    { id: "builder", label: "开发者", labelEn: "Builder" },
    { id: "founder", label: "创业者与产品", labelEn: "Founder / Product" },
    { id: "analyst", label: "研究与投资", labelEn: "Analyst / Investor" },
  ],
  tiers: [
${TIERS.map(([id, l, le, c, b, be]) => `    { id: ${q(id)}, label: ${q(l)}, labelEn: ${q(le)}, color: ${q(c)}, blurb: ${q(b)}, blurbEn: ${q(be)} },`).join("\n")}
  ],
  stages: [
`;
for (const [n, tier, title, titleEn, blurb, blurbEn, question, questionEn, lessons] of STAGES) {
  out += `    {
      n: ${q(n)}, tier: ${q(tier)}, title: ${q(title)}, titleEn: ${q(titleEn)},
      blurb: ${q(blurb)}, blurbEn: ${q(blurbEn)},
      question: ${q(question)}, questionEn: ${q(questionEn)},
      lessons: [
${lessons.map(([id, t, te, d, p]) => `        { id: ${q(id)}, title: ${q(t)}, titleEn: ${q(te)}, difficulty: ${d}, personas: ${q(p)} },`).join("\n")}
      ],
    },
`;
}
out += `  ],
};
`;
fs.writeFileSync(path.join(ROOT, "content/manifest.js"), out);
const nL = STAGES.reduce((a, s) => a + s[8].length, 0);
const ids = STAGES.flatMap((s) => s[8].map((l) => l[0]));
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
console.log(`manifest.js written: ${TIERS.length} tiers, ${STAGES.length} stages, ${nL} lessons${dup.length ? " · DUPLICATE IDS: " + dup.join(", ") : ""}`);
