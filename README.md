<div align="center">

<img src="assets/logo-horizontal-dark-t.png" width="260" alt="Droplet Labs" />

# 加密之路 · Crypto Path

**A bilingual, interactive course on blockchains, Ethereum and the EVM, DeFi, other chains, zero-knowledge proofs, privacy and crypto × AI — from zero to expert, and from reading to building your own token.**

中文 · English · runs in any browser · no build step

</div>

---

## English

**Crypto Path** takes an absolute beginner to the point where they can explain why a blockchain can be trusted, read keys, transactions,
EVM bytecode and smart contracts, **write, test, deploy and wire up their own ERC-20 token and NFT collection**, compare every major design
(rollups and data availability, Solana, Move chains, app-chains, XRP, TRON, Hyperliquid, Chainlink, NEAR, Zcash …), design tokenomics,
DeFi positions, DAOs and prediction markets, understand zero-knowledge proofs and privacy from intuition down to circuits, and see where
all of it goes in an economy where AI agents act and pay. Bitcoin itself is covered by the sister course Satoshi Path.

- **Four ideas** carry every lesson: ① **State** (one state machine everyone shares), ② **Verification** (don't trust — verify, and make
  verifying cheap), ③ **Ownership** (keys decide who owns; code decides the rules), ④ **Incentives** (everything on a chain happens because
  someone is paid to do it — attackers too).
- **One running example:** Remi runs a small indie game studio, *Harbor*. Remi starts with a first wallet and a 25 USDC payment from a
  player (Sam), learns what happens under the hood, then builds and launches **HBR** (an ERC-20), the **Harbor Boats** NFTs, a Merkle
  airdrop, an HBR/USDC pool, a Governor DAO and a prediction market — while Mallory, the attacker, tries phishing, sandwiches and
  governance attacks. Every stage adds one layer to that story.
- **8 tiers · 23 stages · 116 lessons** — orientation and first steps; cryptography and consensus; Ethereum (accounts, transactions,
  gas, the EVM, storage, ABI, events, upgrades, account abstraction, rollups, data availability, the roadmap); build (Solidity, Foundry,
  testing, gas, your own ERC-20 and NFT collection, front ends, security); the token economy (tokenomics, stablecoins, AMMs, concentrated
  liquidity, oracles, lending, LP economics, perps, restaking, MEV, intents, attacks, RWAs, DAOs, prediction markets); the multichain
  world (L1 design, Solana, Move, parallel EVMs, app-chains, XRPL, TRON, Hyperliquid, Chainlink, NEAR, bridges); the frontier (ZK proofs,
  circuits, SNARKs/STARKs, zkVMs, privacy, Zcash, FHE/MPC/TEEs, crypto × AI, DePIN, proof of personhood); mastery (regulation, securities
  law, institutions, a design method, choosing a chain, threat modelling, a capstone).
- **Real formulas** typeset with KaTeX (vendored), each explained symbol by symbol and worked with real numbers.
- **Figures and 285 live demos on tested engines** (`node tools/test_engine.mjs`, 747 checks, cross-checked against ethers v6 and
  @solana/web3.js): `demos/_eth.js` (hashes, secp256k1, BIP39/32/44 wallets, EIP-155/1559/7702 transactions, RLP, ABI, EIP-712/2612,
  storage slots, Merkle, Pedersen, stealth addresses, ed25519, Solana PDAs), `demos/_evm.js` (a traced EVM with real gas, CALL/CREATE,
  blobs, EIP-1559, storage layout, OpenZeppelin-style token simulators), `demos/_defi.js` (Uniswap v2/v3 exact math, StableSwap, LVR,
  lending, oracles, perps, staking issuance, MEV sandwiches, vesting, bonding curves, LMSR/FPMM, quadratic funding), `demos/_zk.js`
  (finite fields, small curves, R1CS→QAP, FRI, sum-check, Reed–Solomon and DAS, shielded-pool and mixer toys, Lamport/WOTS).
- Complete Solidity contracts in the lessons compile (`node tools/solc_check.mjs`, solc 0.8.37 + OpenZeppelin 5).
- Facts are dated (late September 2026) and conservative; drafts are called drafts; no price predictions or investment advice.

### Run it

A static site — you only need a local server (lessons and demos are loaded with `fetch` / dynamic `import`).

```bash
python -m http.server 8792      # then open http://localhost:8792/   (Windows: launch.bat)
```

`?lang=en` or `?lang=zh` in the URL picks the language. Progress stays in your browser (`localStorage`).

### For authors

- `AUTHORING.md` — the lesson format, style rules, vocabulary, the running example and a blueprint for every lesson.
- `tools/curriculum.mjs` — the course map (regenerates `content/manifest.js`).
- `node tools/check.mjs [ids]` — structure, links, lengths, figures, KaTeX type-check of every formula, the `$`-is-money rule.
- `node tools/smoke.mjs [demos]` — mounts every demo in a fake DOM in both languages and clicks everything (needs `linkedom`).
- `node tools/solc_check.mjs [ids]` — compiles every complete Solidity contract (needs `solc` and `@openzeppelin/contracts`).
- `node tools/test_engine.mjs` — all engine test vectors.
- `node tools/merge_glossary.mjs` — merges glossary proposals into `content/glossary.js`.

---

## 中文

**加密之路**带一个完全的新手走到能讲清楚区块链为什么可信、读懂密钥、交易、EVM 字节码和智能合约，**亲手写出、测试、部署并连接自己的
ERC-20 代币和 NFT 系列**，比较每一种主流设计（Rollup 与数据可用性、Solana、Move 系链、应用链、XRP、TRON、Hyperliquid、Chainlink、NEAR、
Zcash……），设计代币经济、DeFi 头寸、DAO 与预测市场，从直觉一路看懂到电路层面的零知识证明与隐私技术，并理解 AI 智能体开始行动和花钱之后
链上经济会走向哪里。比特币本身由姊妹课程「聪之路」讲。

- **四个观念**贯穿每一课：① **状态**（一台所有人共享的状态机）、② **验证**（不要相信，要验证——并让验证变便宜）、③ **所有权**（钥匙决定谁拥有，
  代码决定拥有的规则）、④ **激励**（链上发生的一切都因为有人被付钱去做，攻击者也一样）。
- **一条主线**：雷米经营一家独立游戏工作室，做一款叫 *Harbor（港湾）* 的航海游戏。雷米从第一个钱包、一位玩家萨姆付来的 25 USDC 开始，
  弄懂底层发生了什么，再亲手发布 **HBR** 代币、**Harbor Boats** NFT、默克尔空投、HBR/USDC 资金池、Governor DAO 和一个预测市场；攻击者
  马洛里则一路尝试钓鱼、夹子攻击和治理攻击。每个阶段都给这个故事加上一层。
- **8 个层级 · 23 个阶段 · 116 节课**，真正的公式（KaTeX），真算的图示与 285 个交互演示（747 项测试的引擎，与 ethers v6、@solana/web3.js 交叉校验），
  课程中的完整 Solidity 合约全部可编译。事实截至 2026 年 9 月下旬；不构成任何投资建议。

### 本地运行

```bash
python -m http.server 8792      # 然后打开 http://localhost:8792/（Windows 可双击 launch.bat）
```

---

© 2026 Droplet Labs · education only — not investment, legal or security advice. Every key in the examples is public; never send funds to it.
