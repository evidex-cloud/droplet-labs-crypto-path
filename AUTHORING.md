# Crypto Path · 加密之路 — Authoring Guide (v1, 2026-09)

Read this whole file before writing a lesson. Then open the **format references** and copy their *format and depth* (not their content):
- `C:\claude-projects\agent-path-2026\content\lessons\en\x402.md` and `…\zh\x402.md` (a protocol lesson: messages, signatures, numbers)
- `C:\claude-projects\options-path-2026\content\lessons\en\black-scholes.md` (a formula lesson: legend after every formula, worked numbers)
- their demos: `C:\claude-projects\agent-path-2026\demos\x402.js`, `x402-message.js`, `x402-fees.js`

You only write **lesson Markdown files**, **demo files** and **glossary proposals**. Never edit `app.js`, `styles.css`, `index.html`,
`math.js`, `content/manifest.js`, `content/glossary.js`, `tools/*`, `AUTHORING.md`, or the shared engines `demos/_eth.js`, `demos/_evm.js`,
`demos/_defi.js`, `demos/_zk.js`, `demos/_viz.js`, `demos/_wordlist.js` (if you find a bug or a missing function in them, work around it
inside your demo and report it in your final message).

---

## 0. The soul of the course

**Goal: take an absolute beginner all the way to expert** — someone who can explain why a blockchain can be trusted, read and reason about
keys, transactions, the EVM and smart contracts, **write, test, deploy and wire up their own ERC-20 token and NFT collection**, explain every
major design (rollups, data availability, Solana, Move, app-chains, XRP, TRON, Hyperliquid, Chainlink, NEAR, Zcash …), understand DeFi,
tokenomics, DAOs and prediction markets well enough to design one, understand zero-knowledge proofs and privacy from intuition down to
circuits, and see where all of this goes in an economy where AI agents act and pay. Bitcoin itself is covered by the sister course
Satoshi Path — mention it where it matters (history, comparisons) and link there; do not re-teach it.

The user's #1 requirement: **flow and consistency are the key.** A reader should feel one story, not 116 articles. Every lesson:

1. **Says where we are.** `## @bridge` links back ([[previous-lesson]]) and names which of the four ideas (§0.1) it builds; every lesson has
   ≥ 3 `[[lesson-id]]` links (at least one back, one forward) and closes with `## @next`: the question the next lesson answers.
2. **Reuses the running example** — Remi's game studio, Harbor (§0.2) — with the exact names and numbers from §0.2, in one or two
   `> [!REMI]` callouts. The story advances stage by stage (§0.2 “story arc”); your lesson picks it up where the previous stage left it.
3. **Is concrete before abstract**: a picture, a story beat or a number first, then the general rule, then the formula, the spec or the
   code. One idea at a time. Define a term the first time you use it. Never two new concepts in one sentence.
4. **Goes to expert depth in `@mechanics`**: exact fields, opcodes, function signatures, formulas, failure modes, attacks with numbers,
   trade-offs, and a dated “state of play (2026)”. Say what is live, what is testnet/draft, and what is hype.
5. **Uses the shared vocabulary** (§0.5) and notation (§1.2), so a term means the same thing in every lesson and both languages.

### 0.1 The four ideas (the course's spine)

| Idea | The one-sentence version | Where it is built |
|---|---|---|
| ① State 状态 | A blockchain is one state machine everyone shares: a state, plus the rules that change it. Every transaction is a state transition; accounts, contracts and tokens are all state, and the EVM is the rulebook. | stages 0, 4, 5, 7, 8 |
| ② Verification 验证 | Don't trust — verify, and make verifying cheap. Signatures and hashes, consensus and finality, fraud and validity proofs, data availability, zero-knowledge proofs and bridges all answer: how do you know the state is right without trusting anyone? | stages 2, 3, 6, 16, 17 |
| ③ Ownership 所有权 | Keys decide who owns; code decides the rules of owning. Seed phrases and wallets, tokens and NFTs, smart wallets, multisigs and privacy answer: who can move what, and under which conditions? | stages 1, 8, 9, 10, 18 |
| ④ Incentives 激励 | Everything on a chain happens because someone is paid to do it — and attackers read the same incentives. Fees and staking, MEV, tokenomics, DeFi markets, DAOs and prediction markets are all incentive design. | stages 3, 11, 12, 13, 14 |

Every lesson's `@bridge` names the idea(s) it builds. Chinese: “这一课落在第 ② 个观念：验证。” English: “This lesson builds Idea ② — verification.”
Most lessons touch two ideas; name the main one first.

### 0.2 The running example: Remi's Harbor (use these exact names and numbers)

**The cast** (people are “they/them” in English and never 他/她 in Chinese — use the name or “对方”):

| Who | Role | Teaching address |
|---|---|---|
| **Remi 雷米** | runs a five-person indie game studio making *Harbor* (港湾), an online sailing game. A complete crypto beginner at the start; by the capstone Remi has launched a token, an NFT collection, a pool and a DAO. | `0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8` = account #0 (`m/44'/60'/0'/0/0`) of the teaching mnemonic `inspire apology lift veteran say hotel october note happy play exhibit cause` |
| **Sam 萨姆** | Remi's friend in another country and Harbor's first paying player; later a trader, liquidity provider and voter | `0x427a866721a296fC49F98F137FD6a46B36Ba9081` |
| **Mallory 马洛里** | the attacker: phishing, address poisoning, permit phishing, sandwiches, oracle manipulation, flash-loan governance, Sybil farming | `0x1C95d163942138E96354d1aB33cd19451B8335af` |
| **Harbor DAO** | the players' DAO that governs the treasury (from stage 14 on) | treasury `0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F` |

All keys are public teaching keys (`cast(name)` in `demos/_eth.js`; Remi's comes from the mnemonic above). Whenever you show one, say
“teaching key — public, never fund it”. Never ask readers for a real seed phrase or key.

**Story arc (which stage uses which beat):**

| Stages | Beat |
|---|---|
| 0–1 | Remi wants players worldwide to pay and own items. Remi creates a wallet (the mnemonic above), Sam pays **25 USDC on Base** for an early-access pass, Remi sends a first transaction (**0.005 ETH to Sam on Base**, as a thank-you), meets the first phishing attempt from Mallory. |
| 2–3 | Why Sam can trust the payment without trusting Remi's bank: hashes, signatures, Merkle proofs, consensus, finality. |
| 4–6 | Remi's two transactions opened up byte by byte (RLP, gas, EIP-1559), executed by the EVM, stored in state; why Harbor lives on an L2 (Base) and what Base itself trusts. |
| 7–8 | Remi learns Solidity and builds **HBR**, Harbor's token: writes it, tests it (Foundry), deploys it to **Base Sepolia**, verifies it, wires it into the game's web front end. |
| 9 | **Harbor Boats** — the in-game boats as an ERC-721 collection. |
| 10 | Security: audit checklist for HBR and Boats; Mallory's attempts; multisig + timelock for the admin keys. |
| 11 | HBR tokenomics: supply, allocation, vesting, an airdrop to players, the launch mechanism. |
| 12–13 | Stablecoins for payments; an **HBR/USDC pool**; oracles; the DAO treasury borrows against ETH; LPs, MEV (Mallory sandwiches Sam), restaking the treasury's ETH, tokenized T-bills for the treasury. |
| 14 | **Harbor DAO** governs the treasury; a prediction market on the **Harbor Cup** final. |
| 15–16 | Should Harbor launch on Solana too? Tour of other chains; bridging HBR. |
| 17–18 | ZK: prove a player is eligible (e.g., owns a boat, is over 18) without revealing which wallet; privacy for Sam's purchases (stealth addresses). |
| 19 | Harbor's in-game AI “harbourmaster” agent pays for map data with x402; bots vs humans (proof of personhood) in the Harbor Cup. |
| 20–21 | Is HBR a security? Choosing chains, threat model, and the capstone: launch Harbor end to end. |

**Standard numbers** (computed with the engines; cite the inputs when you use one; compute anything new with the engines):

- **Illustrative prices** (label them “illustrative”; they are near the late-Sept-2026 levels): **ETH $2,700**, SOL $125, BTC $85,000. Never
  present a price as a forecast or a recommendation.
- **Sam's payment**: 25 USDC on Base = `25,000,000` base units (USDC has 6 decimals). Calldata `transfer(Remi, 25000000)` =
  selector `0xa9059cbb` + 32-byte address + 32-byte amount (`0x17d7840`). USDC on Base `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`.
- **Remi's first transaction**: 0.005 ETH (`5,000,000,000,000,000` wei) to Sam on Base (chain id 8453), nonce 0, gas limit 21,000,
  maxPriorityFeePerGas 0.001 gwei (1,000,000 wei), maxFeePerGas 0.012 gwei (12,000,000 wei). Signed with Remi's teaching key it is the
  EIP-1559 transaction `0x02f871822105808…` with hash **`0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632`**
  (`signTx` in `_eth.js` reproduces it byte for byte; cross-checked against ethers v6). Its maximum fee is
  \(21{,}000 \times 0.012 \text{ gwei} = 252 \text{ gwei} = 0.000000252 \text{ ETH}\) (≈ $0.0007 at $2,700) — see the gas lesson for what is
  actually paid (Stage 4 uses an illustrative Base base fee of 0.005 gwei + Remi's 0.001 gwei tip → 0.006 gwei × 21,000 = 126 gwei).
  Illustrative starting balances (Stage 4): Remi 0.02 ETH; Sam 0.01 ETH and 100 USDC; Sam pays first, then Remi sends the thank-you.
- **An L1 comparison**: the same 21,000-gas transfer on Ethereum mainnet at the late-Sept-2026 median base fee of about **0.064 gwei**
  plus a 0.01 gwei tip costs \(21{,}000 \times 0.074 \text{ gwei} = 1{,}554 \text{ gwei} \approx 0.0000016 \text{ ETH} \approx \$0.004\) at $2,700.
  L1 fees were 100–1,000× higher in the 2021 and 2024 peaks (e.g. 50 gwei → \(21{,}000 \times 50 = 1{,}050{,}000\) gwei ≈ 0.00105 ETH);
  say which regime you mean and take current levels from `_research/facts-ethereum.md` (gas limit 60M; blob target/max 14/21 since the
  second blob-parameter-only fork, Jan 2026).
- **HBR** (“Harbor”, symbol HBR, 18 decimals): max supply **100,000,000 HBR** = \(10^{26}\) base units. Allocations: community rewards 35%
  (emitted linearly over 48 months), airdrop 10% (at TGE), team 18% (12-month cliff, then linear to month 48), early backers 12% (12-month
  cliff, linear to month 36), DAO treasury 20% (5% of supply at TGE, the rest linear over 48 months), liquidity 5% (at TGE).
  Circulating supply, FDV and market cap by month: see `_research/api-defi.md` (standard numbers) — quote them from there.
- **Deployment** (fixed story — use exactly this): on **Base Sepolia** Remi's account is fresh, so HBR lands at
  `createAddress(Remi, 0)` = **`0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`** (testnet). On **Base mainnet** Remi's nonce 0 was already spent
  by the 0.005 ETH thank-you, so the mainnet deployment (Remi's second Base transaction) lands at `createAddress(Remi, 1)` =
  **`0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`** — mainnet HBR. The mismatch is the teaching point of [[deploy-upgrade]] and
  [[deploy-token]]: teams that want one address on every chain use a CREATE2 factory or a dedicated fresh deployer key. Any lesson that
  talks about HBR on Base mainnet (pool, DAO, intents, airdrop) uses `0x81e2…DB18`.
- **Airdrop**: 10,000,000 HBR to **5,000 players** — the exact list is generated in `demos/merkle-trees.js` (Sam = player 0, then
  hash-derived addresses; players 0–999 get 2,500 HBR, players 1,000–4,999 get 1,875 HBR); Merkle root over `airdropLeaf(account, amount)`
  (OpenZeppelin StandardMerkleTree leaf format) = `0x242d…a5f8`; a proof is \(\lceil \log_2 5000 \rceil = 13\) hashes for most players
  (`merkleBuild` carries a lone node up unchanged, so a few proofs are shorter). Reuse this list and root everywhere.
- **Launch pool**: **5,000,000 HBR + 100,000 USDC** (constant product, 0.30% fee) → spot price **$0.02 per HBR**, FDV **$2,000,000**.
  Swaps (Sam buys with 1,000 and with 10,000 USDC), impermanent loss, the sandwich on the 10,000 USDC buy: `_research/api-defi.md`.
- **Harbor Boats** (ERC-721): **5,000** boats; allowlist of 1,000 early players (Merkle), public mint 0.002 ETH; royalty 5% (500 bps,
  ERC-2981) to the DAO treasury; metadata on IPFS (`ipfs://…/<id>.json`).
- **Harbor DAO** (OpenZeppelin Governor + Timelock): quorum **4% of supply = 4,000,000 HBR**, proposal threshold **100,000 HBR**, voting
  delay 1 day, voting period 7 days, timelock 2 days; treasury holds the 20% allocation.
- **Treasury borrowing**: the DAO deposits **10 ETH** (illustrative $27,000), liquidation threshold 82.5%, borrows **15,000 USDC** → health
  factor and liquidation price in `_research/api-defi.md`.
- **Harbor Cup market**: “Will team Gull win the Harbor Cup final?” — LMSR with \(b = 1{,}000\) USDC, and an FPMM with 1,000/1,000 liquidity.
- **Staking**: 43.4M ETH staked (35.5% of supply) as of 2026-09-27 → issuance and APR from `ethAnnualIssuance`/`ethStakingAPR`.
- **Solana**: Remi's teaching Solana account = `solanaKeypair(sha256("crypto-path:remi-solana"))` → address
  `FQL3x5pyKC1GA4f9PRpXuKoq1ntAippDrHz1su6cyG36`; the PDA `["vault", Remi]` under the Token program is
  `Dt4DrczbUoRwjX5R12iKPCo9fasrHXhXmsfFQ1kkGkrX` (bump 255) — both cross-checked with @solana/web3.js.
- **Stealth example**: Sam's meta-address from `stealthMetaAddress(demoKey("crypto-path:sam-spend"), demoKey("crypto-path:sam-view"))`.
- **Harbourmaster agent** (stage 19): pays a map-data API **$0.01 per call via x402** (see the sister course Agent Path).
- Compute anything else with the engines, e.g. `node -e "import('./demos/_defi.js').then(D=>console.log(D.cpGetAmountOut(1000,100000,5000000)))"`
  from the project root. Say which inputs you used.

Use Remi's story in **one or two `> [!REMI]` callouts per lesson** — enough to keep the thread, never forced. Pure-foundation lessons
(hashes, finite fields) may use a small side example and connect back to Harbor in one callout.

### 0.3 Voice and style

- **Expert-accurate, beginner-friendly.** Talk to one smart friend. Short sentences. Active voice. Concrete nouns.
- **Order inside a lesson:** hook → bridge → intuition (story/picture, no undefined jargon) → mechanics (precise: formulas, byte layouts,
  code, numbers, edge cases, attacks, state of play) → demo → analogy → misconceptions → takeaways → quiz → further reading → next.
- **Intuition must stand alone** for a beginner (readers can toggle “intuition only”). Put the heavy material in mechanics.
- **Every abstract claim gets an example**: not “fees rise when blocks are full” but “a full block raises the next base fee by 12.5%: 20 gwei
  becomes 22.5 gwei”; not “the ABI encodes arguments” but the actual 68 bytes of Sam's USDC transfer.
- Bold (`**…**`) key conclusions only (they render as highlighter marks) — not whole paragraphs.
- No filler or AI tone: never write “值得注意的是 / 让我们深入探讨 / 总之 / 不难发现 / 众所周知 / 赋能 / 生态位 / 颠覆 / It's worth noting /
  Let's dive in / In conclusion / delve / crucial / robust / seamless / landscape (as a metaphor) / tapestry / game-changer /
  revolutionize / unlock / paradigm shift”. No rhetorical-question chains. No emoji in prose.
- Chinese: full-width punctuation （，。：；！？） and curly quotes “ ”; English terms in parentheses the first time (零知识证明（zero-knowledge
  proof））; protocol names, opcodes, function names and code stay in English. English: US spelling, sentence-case headings, serial comma.
- Chinese and English carry the **same content, structure, formulas, figures, callouts, code and quiz (same questions, same order, same
  correct option position)** — a faithful, natural rewrite, not word-for-word. The English file contains **zero Chinese characters**.
  Code comments inside code blocks are in English in both files (code is code).
- **Balance.** Crypto is full of hype and of cynicism. State what works, what failed, what is contested; give each side its strongest
  argument (e.g., XRP's validator list, TRON's centralisation, Solana's hardware demands, L2 training wheels, memecoins, privacy vs AML,
  prediction markets vs gambling law). **No investment advice, no price predictions, no endorsements, no “this token will…”.** Market
  data (supply, TVL, volume) is fine when dated and sourced.

### 0.4 Facts discipline

- Anything that can change (versions, dates, adoption numbers, TVL, supply, laws, upgrade status, project status) must come from the fact
  sheets in `_research/` and be phrased “as of [month year] / 截至 [年月]”. The sheets:
  `facts-ethereum.md` (protocol, upgrades, staking, gas, AA, tooling), `facts-scaling-interop.md` (L2s, DA, bridges),
  `facts-l1s.md` (Solana, Move chains, Cosmos, Polkadot, TON, BNB, Avalanche, Cardano, BTC-in-DeFi), `facts-networks.md` (XRPL, TRON,
  Hyperliquid, Chainlink, NEAR, Zcash), `facts-stablecoins.md` (supply, issuers, USDe, depegs, stablecoin chains, Circle, Tether),
  `facts-dex-lending-perps.md` (Uniswap incl. the fee switch, Curve, DEX share, LVR evidence, Aave v3/v4, Morpho, rate models, perp
  DEXs, Pendle), `facts-staking-mev-intents.md` (LSTs, restaking, staking ETFs, MEV-Boost/builders, Solana MEV, intents),
  `facts-defi-tokens.md` (tokenomics and launches, pump.fun, hacks and yearly theft totals, phishing), `facts-rwa-nft.md` (tokenized
  funds and stocks, trackers, NFT markets, standards), `facts-governance-regulation.md` (DAOs, governance attacks, prediction markets,
  regulation, AML/privacy cases, institutions), `facts-frontier.md` (ZK, privacy tech, identity, crypto × AI, post-quantum, social,
  storage). Engine APIs: `api-evm.md`, `api-defi.md` (incl. **Harbor standard numbers**), `api-zk.md` (incl. standard examples).
- Respect the tags: **[V]** usable; **[S]** usable with “reportedly / according to …” if it matters; **[UNVERIFIED]** → hedge or omit.
  Each sheet ends with **OLD-KNOWLEDGE TRAPS** — read them; they list claims that were true once and are wrong now (e.g., Solana slots are
  no longer 400 ms; staking APR is not ~4%; Lido is not near one-third of stake).
- **Known conflicts between sheets** (use the wording given here): Roman Storm's retrial date differs between
  facts-governance-regulation.md and facts-frontier.md → “a retrial is scheduled, not yet held as of Sept 2026”, no date. When two
  sheets disagree on any other number, use the more conservative one, hedge, and mention it in your final report.
- If a fact is not in the sheets and you are not certain, describe the mechanism instead, or say it at order-of-magnitude level. Never
  invent numbers, quotes, paper titles, dates, EIP numbers, contract addresses or URLs.
- Protocol details (field names, opcodes, gas constants, function signatures, type strings) must match the fact sheets, the engines or
  the official spec. Say when a spec is a draft.
- Hashes, signatures, addresses, calldata, gas numbers and every number in a worked example must be computed with the engines (tested:
  `node tools/test_engine.mjs`).

### 0.5 Shared vocabulary (use these translations everywhere)

| English | 中文 | English | 中文 |
|---|---|---|---|
| blockchain | 区块链 | state / state transition | 状态 / 状态转换 |
| consensus | 共识 | finality / finalized | 最终性 / 已最终确定 |
| validator | 验证者 | proposer / builder / relay | 提议者 / 构建者 / 中继 |
| staking / stake | 质押 | slashing | 罚没 |
| issuance | 发行（增发） | burn | 燃烧（销毁） |
| base fee / priority fee (tip) | 基础费 / 优先费（小费） | gas limit / gas used | Gas 上限 / 实际消耗 Gas |
| mempool | 内存池 | block explorer | 区块浏览器 |
| seed phrase (mnemonic) | 助记词 | private key / public key | 私钥 / 公钥 |
| self-custody / custodian | 自托管 / 托管方 | smart wallet / smart account | 智能钱包 / 智能账户 |
| account abstraction | 账户抽象 | paymaster | 代付方（paymaster） |
| smart contract | 智能合约 | storage slot | 存储插槽 |
| calldata / ABI / selector | calldata / ABI / 函数选择器 | event / log | 事件 / 日志 |
| proxy / implementation | 代理合约 / 实现合约 | upgradeable | 可升级 |
| rollup / sequencer | Rollup / 排序器 | fraud proof / validity proof | 欺诈证明 / 有效性证明 |
| data availability (DA) | 数据可用性 | blob | blob（数据块） |
| bridge / interoperability | 跨链桥 / 互操作 | light client | 轻客户端 |
| token / fungible / non-fungible | 代币 / 同质化 / 非同质化 | allowance / approve | 授权额度 / 授权 |
| mint / burn (token) | 铸造 / 销毁 | vesting / cliff / unlock | 归属 / 锁定期（cliff） / 解锁 |
| fully diluted valuation (FDV) | 完全稀释估值（FDV） | market cap / float | 流通市值 / 流通量 |
| airdrop / Sybil | 空投 / 女巫 | points program | 积分计划 |
| stablecoin / depeg | 稳定币 / 脱锚 | reserve / attestation | 储备 / 鉴证报告 |
| automated market maker (AMM) | 自动做市商（AMM） | liquidity provider (LP) | 流动性提供者（LP） |
| slippage / price impact | 滑点 / 价格冲击 | impermanent loss | 无常损失 |
| oracle | 预言机 | lending / collateral | 借贷 / 抵押品 |
| health factor / liquidation | 健康因子 / 清算 | flash loan | 闪电贷 |
| perpetual (perp) / funding rate | 永续合约 / 资金费率 | open interest | 未平仓量 |
| liquid staking token (LST) | 流动性质押代币（LST） | restaking | 再质押 |
| MEV / sandwich / front-run | MEV / 夹子攻击 / 抢跑 | intent / solver | 意图 / 求解器 |
| real-world asset (RWA) | 真实世界资产（RWA） | tokenization | 代币化 |
| DAO / proposal / quorum | DAO / 提案 / 法定人数 | timelock / multisig | 时间锁 / 多签 |
| prediction market | 预测市场 | resolution (of a market) | 结算（裁决） |
| zero-knowledge proof | 零知识证明 | prover / verifier | 证明者 / 验证方 |
| circuit / constraint / witness | 电路 / 约束 / 见证 | trusted setup | 可信设置 |
| commitment / nullifier | 承诺 / 废止符 | shielded pool | 屏蔽池 |
| stealth address | 隐身地址 | viewing key | 查看密钥 |
| DePIN | DePIN（去中心化实体基础设施网络） | proof of personhood | 人格证明 |

Note: **验证者 = validator** (a consensus node); a proof *verifier* is **验证方**; to *verify* is 验证. Keep them apart.
Also: slot = **插槽** (Ethereum and Solana); forced inclusion = **强制包含**; training wheels = **训练轮**; the game is **Harbor** in Chinese too
(first mention may add （港湾））; Vitalik: first mention “Vitalik Buterin（维塔利克·布特林）”, then “Vitalik”.

---

## 1. Lesson file format

Each lesson = two files: `content/lessons/zh/<id>.md` and `content/lessons/en/<id>.md`. UTF-8, LF line endings.

```markdown
---
id: amm
prereqs: defi-intro, erc20
demo: amm
---

# 自动做市商：x · y = k

## @hook
One or two sentences (≤ 70 words / ≤ 120 字): the lesson's question and its punchline.

## @bridge
2–4 sentences: where we are in the story, what we just learned ([[previous-lesson]]), what question this lesson answers, and which
idea (① ② ③ ④) it builds.

## @intuition
Beginner-level explanation (the “picture”). May use ::demo[…], <figure>, callouts, gentle formulas.
End with a short map: “这一课拆成 N 块：” / “We'll take it in N parts:” followed by a list that mirrors the mechanics headings.

## @mechanics
### ① First sub-topic
…
(3–7 “###” subsections, numbered ① ② ③ … in both languages; the last one is usually “state of play (2026)” or “design notes”)

## @analogy
One everyday analogy (150–400 words / 250–600 字) that compresses the whole lesson into one picture — and where the analogy breaks.

## @misconceptions
- **“Myth stated as people say it.”** — Correction in 1–3 sentences.
(4–6 items)

## @takeaways
- One-sentence key point.
(3–6 items)

## @quiz
1. Question text?
   - [ ] wrong option
   - [x] correct option
   - [ ] wrong option
   - [ ] wrong option
   > Explanation shown after answering (why the right one is right and the tempting wrong one wrong).
(4–6 questions, exactly 4 options, exactly one [x]. The app shuffles options, so never refer to “option A/B”. Vary where you put [x].)

## @further
- [Label of resource](https://…) — one line on why it's worth reading.
(3–7 items, real URLs only: official specs (eips.ethereum.org, ethereum.org, docs of the project), GitHub repos of the spec owners, papers
 on arxiv.org / eprint.iacr.org / doi.org, regulators' pages, Wikipedia for classics, the sister courses in §6. Prefer URLs in the fact sheets.)

## @next
One or two sentences that make the reader want the next lesson (the question it answers). Omit only in the very last lesson.
```

Front matter: `id` (= manifest id), `prereqs` (comma-separated ids that come **earlier**; may be empty), `demo` (main demo file name without
`.js`; comma-separate if more than one), optional `short: true` (welcome / cheat-sheet / what-next: lower length minimums, figure and inline
demo optional), optional `noformula: true` (topic genuinely has no display formula). The `# Title` line must equal the manifest title
(`title` for zh, `titleEn` for en) **character for character** (see `content/manifest.js`).

### 1.1 Markdown you can use (rendered by app.js)

- Paragraphs, `**bold**`, `*italic*`, `` `code` ``, `[text](https://…)`, `- lists`, `1. ordered lists` (one nested level via 2-space
  indent), `> quotes`, GFM `| tables |`, fenced code blocks with a language tag, `### h`, `#### h`.
- **Code blocks are syntax-highlighted** for ```` ```solidity ````, ```` ```js ```` / ```` ```ts ````, ```` ```json ````, ```` ```bash ````,
  ```` ```rust ````, ```` ```move ````, ```` ```python ````; other tags (```` ```http ````, ```` ```text ````) render plain.
- **Layout limits (the reading column is ~680 px):** code lines ≤ 72 characters (shorten addresses as `0xF4Fc…0fd8`, break long calls over
  lines); ≤ 40 lines per code block (split or trim with `// …`); a display formula row ≤ ~60 glyphs — split long ones with
  `\begin{aligned} … \\ … \end{aligned}`. The checker warns on both; fix every such warning.
- Inline tags allowed: `<sub> <sup> <kbd> <br> <mark> <small>`. Other inline HTML is escaped.
- **Lesson links:** `[[amm]]` renders as a chip with the stage number and the title in the reader's language; `[[amm|custom text]]` uses
  your text. Use these, never “Stage 12.4 / 阶段 12.4”. Every lesson: **≥ 3 distinct links, at least one to an earlier lesson and one to a
  later lesson.** Only ids that exist in `content/manifest.js`.
- **Inline demo:** a line containing only `::demo[amm-curve]` mounts `demos/amm-curve.js` right there.
- **Callouts:** a quote whose first line is `> [!TYPE] optional title`:
  `KEY` core conclusion · `EXAMPLE` worked calculation · `THINK` pause-and-predict (put a line `> ---` between question and hidden
  answer; revealed on click) · `RECALL` link back to an earlier idea · `WARN` pitfall / risk / attack · `HISTORY` story from the past ·
  `DEEP` optional expert detail · `FACT` current state of play (dated) · `REMI` the running example · `FORMULA` formula card.
  Use **3–7 callouts per lesson**, including **at least one THINK** and, in lessons with numbers, at least one EXAMPLE.

```markdown
> [!THINK] The pool holds 5,000,000 HBR and 100,000 USDC. Sam buys with 10,000 USDC. Does Sam pay $0.02 per HBR?
> Predict before you open the answer.
> ---
> No — every unit bought makes the next one dearer. Sam's average price is higher than the $0.02 spot price (see the numbers below).
```

### 1.2 Formulas — the user's #1 visual request: “formulas rendered as actual formulas”

Rendered with KaTeX (vendored). **Every formula and every calculation in prose must be real math**, never `code` or plain text.

- **Inline math:** `\( … \)`, e.g. `\(x \cdot y = k\)`.
- **Display math:** its own paragraph between `$$` lines (may span several lines; use `\begin{aligned} … \end{aligned}` for derivations):
  ```markdown
  $$
  \Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}
  $$
  ```
- **The dollar sign is money, not math.** Write money as `$25`, `$0.02 per HBR`, `−$0.30` (a `$` is always followed by a digit).
  A single `$…$` is NOT math in this course — the checker rejects `$x$`, `$\sigma$`. Chinese prose prefers “25 美元”.
- **Right after every display formula**, explain it: a “where” line or list for each symbol in plain words, then plug in real numbers
  (an `> [!EXAMPLE]` callout is ideal). A formula without a legend and a worked number is not allowed.
- **Notation (use consistently across the course):**
  - hashes & keys: \(H(\cdot)\) a hash function, \(\mathsf{sk}, \mathsf{pk}\) secret/public key, \(G\) the curve generator, \(n\) the curve
    order (say so), \(p\) a field prime, \(\mathbb{F}_p\) the field, \(\sigma\) or \((r, s, v)\) a signature, \(\|\) concatenation (`\mathbin{\|}`).
  - consensus: \(n\) validators, \(f\) faulty ones, \(N\) total staked ETH, \(q\) attacker share.
  - gas & fees: \(g\) gas used, \(b\) base fee, \(\tau\) priority fee (tip), \(g_{\text{target}}\) gas target, \(B\) blobs.
  - AMMs: \(x, y\) reserves, \(k = xy\), \(\Delta x, \Delta y\) amounts in/out, \(f\) fee rate (0.003), \(P\) price (\(P = y/x\), quote per
    base), \(L\) liquidity, \(\sqrt{P}\) sqrt price, \([P_a, P_b]\) a range, \(r\) a price ratio.
  - lending: \(\mathrm{HF}\) health factor, \(C\) collateral value, \(D\) debt, \(\mathrm{LT}\) liquidation threshold, \(U\) utilization.
  - tokens: \(S\) supply, \(S_{\text{circ}}\) circulating, \(\mathrm{FDV}\), \(\mathrm{MC}\).
  - prediction markets: \(q_i\) outstanding shares, \(b\) the LMSR liquidity parameter, \(C(\mathbf{q})\) the cost function, \(p_i\) prices.
  - ZK: \(\mathbb{F}_p\), \(w\) witness, \(A, B, C\) R1CS matrices, \(Z(x)\) vanishing polynomial, \(H(x)\) quotient, \(d\) degree,
    \(\lambda\) security bits; probabilities \(\Pr\), expectation \(\E\) (macro `\E`).
  Words inside math go in `\text{…}` (Chinese too: `\text{手续费}`). Use `\times`, `\approx`, `\dfrac` for important inline fractions,
  `1{,}000` for thousands, `\%` for percent (a bare `%` is a LaTeX comment and is rejected), `\lceil \cdot \rceil`, `\log_2`, `\bmod`,
  `\underbrace{…}_{\text{…}}` to annotate terms. No Unicode super/subscripts (², ₁) inside math.
- Worked calculations are math too: `\(21{,}000 \times 1.1 \text{ gwei} = 23{,}100 \text{ gwei}\)` (inside math a dollar sign is `\$`).
- Aim: ≥ 2 display formulas in every lesson whose topic has math (most do — see the blueprint); intuitive, survey or code lessons use 1–2
  gentle ones. Hex values, addresses, JSON and code are code, not math. The checker type-checks every formula: `node tools/check.mjs <id>`.

### 1.3 Figures (inline SVG diagrams) — at least one per lesson, ideally 2–3

A `<figure>` block in the Markdown: start `<figure>` at the beginning of a line; the block ends at its matching `</figure>`.
**No blank lines inside the figure.** Colours only via these classes (never `#hex`, never `style=` colours):

- shapes: `fx-box` (neutral card), `fx-box2` (grey card), `fx-hl` (brand blue), `fx-ok` (green), `fx-bad` (red), `fx-blue` (violet),
  `fx-btc` (orange), `fx-gold`; solid fills `fx-fill-orange|green|red|blue|btc|muted|ink` (orange = brand blue);
  soft areas `fx-area-ok|bad|hl|blue`
- lines: `fx-line` (thin ink), `fx-line-thick`, `fx-line-hl`, `fx-line-ok`, `fx-line-bad`, `fx-line-blue`, `fx-line-btc`,
  `fx-line-muted`; add `fx-dash` for dashed; `fx-grid`, `fx-axis`
- text: `fx-t` (13px), `fx-t-b` (bold), `fx-t-sm` (11px muted), `fx-t-hl`, `fx-t-ok`, `fx-t-bad`, `fx-t-blue`, `fx-t-btc`, `fx-t-inv`
  (white on dark fills), `fx-mono`
- arrowheads: define a marker per SVG with an id **starting with your lesson id**, path class `fx-arrowhead` (or `fx-arrowhead-hl`):

```html
<figure>
<svg viewBox="0 0 640 200" role="img" aria-label="A swap moves the pool along the curve">
<defs><marker id="amm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="140" height="34" rx="8" class="fx-hl"/><text x="90" y="36" text-anchor="middle" class="fx-t-b">Sam</text>
<line x1="160" y1="31" x2="470" y2="31" class="fx-line" marker-end="url(#amm-ah)"/>
<text x="315" y="24" text-anchor="middle" class="fx-t-sm">1,000 USDC in</text>
</svg>
<figcaption>Figure 1 · Caption in the lesson's language — say what to notice. Inline math like \(x \cdot y = k\) works here.</figcaption>
</figure>
```

- `viewBox` width 600–720; text ≥ 11 units; label everything in the lesson's language. The figure scales; on phones it scrolls sideways.
  Keep text inside the viewBox (~7 units per Latin character at 13px, ~13 per Chinese character) and never let labels overlap.
- Good figure types for this course: state-transition diagrams (state → tx → new state), block/chain diagrams, key derivation trees
  (seed → master → m/44'/60'/0'/0/0), byte layouts (RLP, calldata, signatures, storage slots), sequence diagrams (wallet → mempool →
  builder → proposer), trust-boundary diagrams (dashed boxes around what you must trust: sequencer, bridge committee, oracle), curve
  plots (x·y = k, bonding curves, issuance ∝ √N), stacks (L1/L2/L3, execution/consensus clients), 2×2 trade-off grids, Merkle trees,
  attack flows before/after, timelines. A figure must teach something the text alone doesn't. Caption it with what to notice.
- No emoji or logos in figures (they render inconsistently and brand marks are not ours); use shapes and labels.

### 1.4 Code in lessons (the Build tier and wherever code clarifies)

- Solidity: `pragma solidity ^0.8.28;`, SPDX line `// SPDX-License-Identifier: MIT`, OpenZeppelin Contracts **v5** imports
  (`@openzeppelin/contracts/token/ERC20/ERC20.sol` …), custom errors over revert strings, NatSpec on public functions in the
  full-contract listings. Name contracts after the story (`HarborToken`, `HarborBoats`, `HarborAirdrop`, `HarborGovernor`).
- **Every complete contract you show (a block that contains `pragma solidity`) must compile**:
  `node tools/solc_check.mjs <lesson-id>` (solc 0.8.37 + OpenZeppelin 5.6.1). Fragments (no pragma) are fine for focused excerpts;
  start them with `// fragment` or show the surrounding contract. Foundry tests (`forge-std`) cannot be compiled here — keep them
  short and conventional (`setUp`, `test_…`, `testFuzz_…`, `vm.prank`, `vm.expectRevert`, `assertEq`).
- Tooling commands in ```` ```bash ```` blocks, one command per line, no `$ ` prompt, only commands that exist in the tools' current
  versions per `facts-ethereum.md` (Foundry: `forge init/build/test/script/create/verify-contract`, `cast call/send/…`; `anvil`).
- Front-end code: TypeScript with **viem** (and wagmi where a React hook helps); EIP-1193 `window.ethereum` only to explain the interface.
- Other languages where the lesson is about them: Rust (Solana/Anchor programs), Move (Sui/Aptos), Circom/Noir (circuits). Keep them
  small and correct; say “simplified” when you drop boilerplate.
- Never put a real private key or a funded address in code. Use teaching keys, `vm.addr(1)`, or environment variables
  (`$PRIVATE_KEY` in bash is fine — inside a ```bash block only).

### 1.5 Length and depth

- zh: intuition + mechanics + analogy ≥ **2,400 Chinese characters** (counted without display formulas, code and SVG; typical 2,800–4,500).
  en: ≥ **1,700 words** (typical 2,000–3,200). `short: true` lessons ≥ 1,500 字 / 1,000 words. ★★★ lessons sit at the upper end. Depth
  comes from clear explanation, worked numbers, real bytes, code, figures and demos — not padding.
- Depth ladder inside mechanics: first subsection = the core mechanism precisely; middle = details, variants, edge cases, attacks with
  numbers; last = “state of play (2026)” (dated facts: what is live, what is testnet/draft) or “design notes / how it connects”.
- Expert detail worth including where relevant: exact byte layouts and function signatures, gas numbers, where each trust assumption
  sits, known failure cases and incidents with dates and amounts, formal properties (safety/liveness, soundness, incentive compatibility),
  and the open problems.

---

## 2. Demos — `demos/<name>.js`

```js
// Every demo: default-export mount(root, lang). Bilingual. Computes for real with the engines. No network. No hex colours.
import * as E from "./_eth.js";
import * as D from "./_defi.js";           // only what you need: _evm.js, _defi.js, _zk.js
import { lineChart, barChart, seqDiagram, flowDiagram, jsonView, hexFields, stepper, bindStepper, meters, logLine,
         seg, onSeg, slider, bindSliders, stats, mathLine, tex, fmt, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("标题", "Title")}</div>
    …
    <p class="demo-tip">${T("看什么：…", "What to notice: …")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);   // ALWAYS query inside root (several demos can be on one page)
  …
}
```

Rules:
- **Naming (prevents collisions between parallel writers):** the main demo is `<lesson-id>.js`; inline demos are
  `<lesson-id>-<suffix>.js`, where `<lesson-id>` is one of *your* lessons and the full name is not another lesson's id. Never edit files
  you don't own.
- The **main demo** (front-matter `demo:`) is the lesson's big hands-on sandbox, shown under “Try it yourself” after mechanics (unless you
  also place it inline with `::demo[…]`, then it appears only there). Add **1–2 small inline demos** (`::demo[…]`) inside intuition or
  mechanics where interacting beats reading (a step-through of a protocol, sliders that move a formula's variables, a live hash that changes
  as you type, a transaction you can decode byte by byte, an attack you can run and watch fail). Target per lesson: **1 main + 1–2 inline**.
- **Compute with the shared engines** (tested; read their headers and API sheets before you start):
  - `demos/_eth.js` — cryptography & Ethereum encoding (API below, §2.1)
  - `demos/_evm.js` — a traced EVM interpreter, assembler, gas & fee math, storage layout, token/NFT simulators (`_research/api-evm.md`)
  - `demos/_defi.js` — AMMs (v2, v3, StableSwap), LVR, lending, oracles, perps, staking economics, MEV, tokenomics, bonding curves,
    prediction markets (LMSR, FPMM), governance (QV, QF) (`_research/api-defi.md`)
  - `demos/_zk.js` — finite fields, small curves, polynomials, R1CS→QAP, FRI & sum-check toys, Reed–Solomon & DAS, shielded pool &
    mixer toys, Lamport/WOTS (`_research/api-zk.md`)
- **Charts, diagrams and controls** — `demos/_viz.js` (§2.2).
- **Math in demos:** `tex(String.raw`k = ${k.toFixed(0)}`)` — inside `String.raw` write single backslashes; in normal strings you would
  need doubled ones (the checker flags mistakes). Show the live formula with the live numbers whenever a demo computes one.
- **Real crypto, honestly labelled:** hashes, signatures, recovered addresses, raw transactions, calldata, storage slots, Merkle proofs,
  PDAs are computed for real by the engines. Network flows (mempool, bridges, rollup proving, consensus rounds) are **simulations** —
  label them “simulated, no network”. Never ask the reader for a real private key or seed phrase; generate teaching keys with `cast()` or
  `demoKey()`, and say “teaching key — public, never fund it”. A demo may accept a seed phrase the reader types **only** if it says
  in the UI “never type a real seed phrase here” and pre-fills Remi's teaching mnemonic.
- CSS classes available (styles.css): `.demo .demo-head .demo-block .demo-label .demo-row .demo-grid .demo-grid-3 .demo-field .demo-slider
  .demo-seg .demo-btn(.on) .demo-btns .demo-inp .demo-ta (textarea) .demo-sel .demo-check .demo-switch .demo-out .demo-out-sm .demo-log(.ok/.bad/.warn)
  .demo-tip .demo-meta .demo-math .demo-bar .demo-warn .demo-stepper .stat-row .stat(.k/.v; .v.pos/.neg/.acc) .kv(.k/.v/.v.hl)
  .tag(.ok/.bad/.hl) .pill(.ok/.bad) .cmp .cmp-3 .cmp-cell(.hl/.cold) .scn .scn-q .scn-meta .bar2(.lab/.track/.fill/.val) .strip
  .strip-cell(.on/.win/.lose) .tl .tl-item(.when) .term .detail .risk-note .chart .chart-legend .hexview`, `pre.code` for code (add
  `class="code"` and it is dark; token spans `tk-k` keyword, `tk-t` type, `tk-f` function, `tk-s` string, `tk-n` number, `tk-c` comment),
  plain `<table>` inside `.demo` (rows `.hl`). Inline styles are OK but colours must be CSS variables: `var(--orange)` (brand blue),
  `var(--orange-ink)`, `var(--orange-soft)`, `var(--blue)` (violet), `var(--green)`, `var(--red)`, `var(--btc)`, `var(--gold)`,
  `var(--muted)`, `var(--ink)`, `var(--surface)`, `var(--surface-2)`, `var(--paper)`, `var(--line)`, `*-soft`. For SVG you draw yourself,
  use `fx-*` classes or the chart classes.
- UX: responsive (works at 360 px), keyboard-usable buttons, no `alert()`, no `document.getElementById`/`document.querySelector` (use
  `root.querySelector`), unique id prefixes, no top-level `window`/`document` access (demos are imported by Node checkers), no timers left
  running (check `root.isConnected` in loops). Heavy work (PBKDF2 of a mnemonic ≈ 200 ms, hundreds of signatures, big Merkle trees,
  Monte-Carlo) runs on a button press, never on every keystroke; everything else < 50 ms.
- End every demo with one `.demo-tip` sentence: what to try and what to notice.

### 2.1 `demos/_eth.js` API (104 test vectors; cross-checked against ethers v6 and @solana/web3.js)

- bytes: `hex, unhex, hex0x, utf8, fromUtf8, concat, toBytes, bytesToBig, bigToBytes, randomBytes, equalBytes, reverse`
- hashes: `sha256, sha512, ripemd160, hash160, hash256, hmacSha256, hmacSha512, pbkdf2Sha512, keccak256, keccakHex`
- secp256k1: `CURVE, G, INF, pointAdd, pointMul, pointAddFast, pointNeg, isOnCurve, modInv, modPow, mod, ecdsaSign, ecdsaVerify, rfc6979,
  pubkeyBytes(pt, compressed), parsePubkey, liftX`
- Ethereum keys: `pubkey64, addressOf(key), addressFromPubkey, toChecksumAddress, isChecksumValid, demoKey(label), cast(name)` →
  `{name, key, address}` (`remi`, `sam`, `mallory`, `harbor-dao`, or any label); `REMI_MNEMONIC`; `ethSign(digest, key)` →
  `{r, s, v, yParity, sig}`; `splitSig, recoverPubkey, recoverAddress(digest, sig), verifyEth(digest, sig, address)`;
  `hashMessage(msg)` (EIP-191), `signMessage(msg, key)`
- wallets (BIP39/32/44): `WORDS` (2,048 English words), `entropyToMnemonic(entropy)`, `mnemonicToEntropy(m)` →
  `{entropy, bits, checksumBits, expectedChecksumBits, checksumOk}`, `mnemonicToSeed(m, passphrase)`, `masterFromSeed(seed)`,
  `ckd(node, i)`, `derivePath(node, "m/44'/60'/0'/0/0")`, `parsePath`, `HARDENED`, `ETH_PATH(index)`,
  `walletFromMnemonic(m, {index, passphrase, path})` → `{seed, path, key, address, node, root}` (≈ 200 ms: PBKDF2 × 2,048)
- EIP-712 & permits: `encodeType, typeHash, encodeData, hashStruct, domainSeparator, domainType, typedDataHash({domain, types,
  primaryType, message}), signTypedData(td, key)`; `permitTypedData({name, version, chainId, verifyingContract, owner, spender, value,
  nonce, deadline})` (EIP-2612), `PERMIT_TYPES`; EIP-3009: `eip3009TypedData(...)`, `TRANSFER_WITH_AUTHORIZATION`
- ABI: `selector(sig)` (8 hex chars, no 0x), `eventTopic(sig)`, `abiEncode(types, values)` (uintN, intN, address, bool, bytesN, bytes,
  string, T[], T[k], tuples `"(address,uint256)[]"`), `abiEncodePacked`, `encodeCall("transfer(address,uint256)", [to, amount])`,
  `abiDecode(types, data)`, `decodeCall(signature, data)` → `{selector, match, args}`, `decodeTransferCalldata`, `splitTypes`,
  `isDynamicType`, `encodeWord`; events: `encodeEvent(signature, values, indexedFlags)` → `{topics, data}`, `decodeTransferLog`,
  `TRANSFER_TOPIC`, `APPROVAL_TOPIC`
- RLP & transactions: `rlpEncode, rlpDecode, rlpToHex`; `unsignedTxBytes(tx)`, `txSigningHash(tx)`, `signTx(tx, key)` →
  `{type, unsigned, sighash, r, s, yParity, v, raw, hash, from}` for type 0 (EIP-155 legacy), 2 (EIP-1559) and 4 (EIP-7702);
  `decodeRawTx(raw)` → fields + recovered `from`; EIP-7702: `authorizationHash({chainId, address, nonce})`,
  `signAuthorization(auth, key)`, `delegationDesignator(address)` (`0xef0100…`)
- contract addresses: `createAddress(sender, nonce)`, `create2Address(deployer, salt32, initCode)`
- storage: `mappingSlot(key, slot, keyType)`, `nestedMappingSlot(k1, k2, slot)`, `arrayElementSlot(slot, i)`, `slotHex`, `eip1967Slot(label)`,
  `EIP1967` (implementation/admin/beacon slots)
- Merkle & content addressing: `merkleBuild(leaves)` → `{layers, root}`, `merkleProofFor(tree, i)`, `merkleVerify(leaf, proof, root)`,
  `hashPair` (sorted pairs, OpenZeppelin `MerkleProof` convention), `airdropLeaf(account, amount)` (StandardMerkleTree leaf);
  `cidV1Raw(data)` → `{cid, bytes, digest}`, `base32`
- commitments & ZK primitives: `pedersenH()`, `pedersenCommit(v, r)` (homomorphic), `pointEq`, `pointHex`; `schnorrCommit(r),
  schnorrRespond(r, c, x), schnorrCheck(P, R, c, s), fiatShamirChallenge(R, P, msg), cheatSurvival(k, q)`;
  `shamirSplit(secret, n, t, rand)` → `{shares, coeffs}`, `shamirCombine(shares)`, `SHAMIR_P`
- stealth addresses (ERC-5564 scheme-1 construction): `stealthMetaAddress(kSpend, kView)`, `stealthSend(spendPub, viewPub, ephemeralKey)` →
  `{ephemeralPub, viewTag, stealthAddress, …}`, `stealthScan(kSpend, kView, ephemeralPub, viewTag)` → `{match, stealthKey, stealthAddress}`
- ed25519 & Solana: `ed25519PublicKey(seed32)`, `ed25519Sign(msg, seed32)`, `ed25519Verify(msg, sig, pub)`, `edDecode`,
  `isOnCurveEd25519(bytes32)`, `ED`; `base58Encode, base58Decode, base58checkEncode`; `SOLANA` (program ids), `solanaKeypair(seed)`,
  `solanaAddress(pub)`, `createProgramAddress(seeds, programId)`, `findProgramAddress(seeds, programId)` → `{address, bump, tried}`,
  `associatedTokenAddress(owner, mint)`, `rentExemptLamports(dataLen, lamportsPerByteYear = 3480, years = 2)` (**Sept 2026: rent was cut by
  SIMD-0437 — a 165-byte token account now needs 1,488,440 lamports = `rentExemptLamports(165, 2540)`; see `facts-l1s.md`**)
- units: `toUnits(amount, decimals)`, `fromUnits(units, decimals)`, `parseEther, formatEther, parseGwei, formatGwei, WEI_PER_ETH`,
  `USDC` (addresses, 6 decimals), `CHAINS` (ethereum 1, sepolia 11155111, hoodi 560048, base 8453, baseSepolia 84532, optimism 10,
  arbitrum 42161); `nextBaseFee` (float), `txFeeGwei`, `GWEI`, `cardFee`, `amortized`
- mechanisms: `costOfCorruption(stake, slash)`, `isEconomicallySecure`, `cheatEV`, `auction(bids, "second"|"first")`, `escrowStep`
- misc: `rng(seed)` (deterministic), `normal(r)`, `short(hex)`, `clamp, range, fmtUsd, fmtPct, fmtNum`, `tex(latex, display)`

### 2.2 `demos/_viz.js`

- `lineChart({series:[{points|f, cls:0–5, label, dashed, area, dots}], xmin, xmax, ymin, ymax, logY, xlabel, ylabel, xfmt, yfmt,
  markers:[{x,label}], hlines:[{y,label}], points:[{x,y,label,cls}], bands:[{x0,x1,cls,label}], W, H})` → HTML.
  Colours: 0 brand blue · 1 violet · 2 red · 3 green · 4 orange · 5 grey.
- `barChart({bars:[{label,value,cls}], yfmt, xlabel, ymin, ymax})`
- `seqDiagram({actors:[{id,label,sub,cls}], msgs:[{from,to,label,sub,cls,dashed,self}], active, W, gap})` — protocol sequence diagram;
  pass `active` (a step index) with a stepper to highlight the current message and dim later ones.
- `flowDiagram({nodes:[{id,label,sub,x,y,w,h,cls}], edges:[{from,to,label,cls,dashed,curve}], W, H})` — boxes and arrows.
- `jsonView(obj, {highlight:[keys]})` — pretty, coloured JSON (JSON-RPC calls, receipts, token metadata, intents).
- `hexFields([{hex, label, cls}])` — coloured byte layout with a legend (RLP, calldata, signatures, storage keys).
- `stepper(id, n, lang)` + `bindStepper(root, id, n, (i) => …)` — ◀ ▶ step-through (returns `go(i)`); great for EVM traces.
- `meters([[label, value, max, cls, text]])` — horizontal bars; `logLine(el, html, cls)` — append to a `.demo-log`.
- `seg(name, [[value,label]…], active)` + `onSeg(root, name, cb)`; `slider(id, label, min, max, step, value)`;
  `bindSliders(root, {id: formatter}, update)`; `stats([[label, value, "pos"|"neg"|"acc"]])`; `mathLine(latex)`; `fmt`, `texNum`, `esc`.

---

## 3. Glossary proposals

Write 6–15 important terms for your lessons into the file named in your assignment (e.g. `content/glossary-proposals/stage12.json`):

```json
[{"zh":{"terms":["无常损失","impermanent loss"],"def":"一句话释义（不含英文直引号）"},"en":{"terms":["impermanent loss"],"def":"One-sentence definition."}}]
```

Terms get a dotted underline + hover card the first time they appear in a lesson. Chinese terms must be specific (“无常损失”, not “损失”).
English: include singular/plural variants. Definitions ≤ 2 sentences, beginner-friendly, consistent with §0.5. Don't propose generic words
(blockchain, crypto, token, wallet, address, transaction, contract, chain, network, key, signature, price — they are on a deny list).

---

## 4. Checks (run until clean)

```bash
node tools/check.mjs <lesson-id> [<lesson-id> …]     # structure, links, lengths, figures, every formula (KaTeX), the $-rule, demos
node tools/smoke.mjs <demo-name> [<demo-name> …]     # mounts demos in a fake DOM (zh + en), clicks buttons, moves sliders
node tools/solc_check.mjs <lesson-id> …              # compiles every complete Solidity contract in the lesson
node tools/test_engine.mjs                            # all engine self-tests (must stay green)
```

`tools/smoke.mjs` catches exceptions, `undefined`/`NaN` in output, a missing `.demo-tip`, and Chinese text in the English mount.
**Write every file that contains LaTeX with the Write/Edit tools only** — never through shell heredocs, `sed` or `echo`: the shell in this
environment silently eats backslashes (`\frac` → `frac`, `\t…` → a TAB). **Do not use the browser tools** (many writers work in
parallel); the lead editor checks every page visually afterwards. Do not use web search (the facts are in `_research/`).
Zero errors required. Warnings are advice — fix them unless you have a reason. Self-review:
- [ ] Hook states the question; bridge links back and names the idea(s) ①②③④; @next sets up the next lesson.
- [ ] Concrete example before every abstraction; every display formula has a legend + a worked number; bytes and code are real.
- [ ] ≥ 1 figure, 1 main demo + 1–2 inline demos, 3–7 callouts incl. a THINK and a REMI.
- [ ] Hashes/signatures/numbers recomputed with the engines; current facts only from `_research/`, dated; drafts called drafts.
- [ ] zh and en match in structure, formulas, figures, code, quiz; en has no Chinese; `$` only for money; no he/she for Remi, Sam, Mallory.
- [ ] Vocabulary per §0.5; notation per §1.2; complete Solidity contracts compile.
- [ ] Quiz questions test understanding (not trivia); wrong options are plausible; explanations teach.

---

## 5. Blueprint — every lesson's scope

Format: **id** — idea tags · *must cover* · *formulas* · *figures* · *demos (main = `<id>.js`; inline ideas)* · *Remi beat* · *links*.
“Must cover” is the minimum; add what an expert would expect, but keep each lesson on its question and hand off to the linked lessons
(don't re-teach a neighbour's topic — link it). Current facts come from the sheet named in brackets. Ideas ①②③④ = §0.1.

### Tier 1 · Orientation — The Big Picture & First Steps

**Stage 0 · Why Crypto**

**welcome** (`short: true`) — ①②③④ · The promise: from zero to launching your own token and understanding the frontier. How a lesson
works (hook, bridge, intuition, mechanics, demo, analogy, myths, takeaways, quiz; “intuition only” switch). The four ideas as four lenses on
one transaction (Sam pays Remi 25 USDC: state changes, verification, ownership, incentives). Meet Remi, Sam and Mallory; the story arc
(§0.2) in one figure. The 8 tiers / 23 stages; what you need (nothing to install until stage 7; later Foundry and a testnet wallet).
Education, not advice. *Formula:* the whole course in one line — Ethereum's state transition \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\), each
symbol explained. *Figures:* the journey map (tiers → stages, where Harbor's milestones sit); four lenses on one payment.
*Demos:* main `welcome` = “your path”: pick a goal (newcomer / builder / founder / analyst) and a weekly time budget → recommended lessons,
estimated weeks; inline `welcome-hash`: type anything and watch its Keccak-256 fingerprint change (a teaser for [[hashes]]).
*Links:* forward [[what-is-blockchain]], [[wallets-keys]], [[build-erc20]], [[capstone]].

**what-is-blockchain** — ① ② · A blockchain as one state machine the whole world shares: a state (who owns what, what code lives where),
transactions that change it, blocks that batch transactions, a chain of hashes that makes history tamper-evident, thousands of nodes that
re-execute everything. Database vs blockchain (who may write, who can rewrite, who must be trusted); permissionless writing needs a way to
agree (preview [[consensus-problem]]); UTXO vs account model in one paragraph (Bitcoin vs Ethereum, link Satoshi Path); the cost of not
trusting = redundancy. *Formulas:* \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\); hash-linking \(h_i = H(h_{i-1} \,\|\, \text{txs}_i)\) (simplified).
*Figures:* a spreadsheet everyone holds a copy of; blocks linked by hash pointers and what breaks when block 2 is edited.
*Demos:* main = a mini chain of Harbor transactions: add blocks, edit an old one and watch every later link break (real Keccak); inline:
state-machine stepper (balances table before/after each transaction). *Remi:* “How can Sam in another country pay me without both of us
trusting a bank?” *Links:* back [[welcome]]; forward [[hashes]], [[consensus-problem]], [[accounts-state]].

**why-crypto** — ③ ④ · What crypto solves: bearer ownership controlled by keys, open access, censorship resistance, credible neutrality,
24/7 global settlement, programmable and composable money, transparency. Honest costs: irreversibility, key loss, scams, volatility,
regulatory uncertainty, UX, and the PoW energy debate (PoS since 2022). A “do you need a blockchain?” test. What is used at scale today
(stablecoin payments and remittances, trading, DeFi, tokenized funds) vs what stayed hype. *Formulas:* cost of Sam's $25 payment by card
(\(0.029 \times 25 + 0.30 = \$1.025\)) vs a stablecoin transfer on Base (~$0.001–0.01, facts) and an international wire; as a share of the
payment. *Figures:* intermediated vs on-chain payment (who can block, reverse, see); the decision tree. *Demos:* main = “do you need a
blockchain?” flowchart with Harbor scenarios (leaderboard, item ownership, payments, player data); inline: payment-cost slider (amount →
card, wire, stablecoin). *Remi:* the early-access pass paid in USDC, no chargebacks, no 3-day hold. *Links:* back [[what-is-blockchain]];
forward [[stablecoins]], [[custody]], [[staying-safe]], [[regulation]].

**crypto-history** — ② ③ ④ · The story in eras, each with what was invented and what broke: cypherpunks and ecash (DigiCash), b-money,
bit gold, hashcash; Bitcoin 2008–09 (link Satoshi Path); Ethereum whitepaper 2013, launch 2015; The DAO hack and the ETH/ETC fork 2016;
ICO boom 2017; DeFi summer 2020; NFTs 2021; Terra, Celsius and FTX 2022; the Merge (Sept 15, 2022); spot ETFs 2024; stablecoin law
(GENIUS, July 2025); Pectra and Fusaka (2025); 2026 so far. Recurring lessons: custody, leverage, reflexivity. [facts-*]
*Formulas:* one gentle quantitative beat, e.g. ETH issuance before vs after the Merge, or stablecoin supply growth as a multiple.
*Figures:* the timeline; the hype-cycle loop (build → speculate → crash → build). *Demos:* main = interactive timeline (click an era →
invention, failure, lesson, link); inline: “who held the keys?” — classify collapses (Mt. Gox, FTX, Celsius, Terra, a DeFi hack).
*Links:* back [[why-crypto]]; forward [[pow-pos]], [[hack-casebook]], [[stablecoin-designs]], [[ethereum-roadmap]].

**landscape-2026** — ① ④ · The map in Sept 2026 [facts-governance-regulation, facts-stablecoins, facts-rwa-nft, facts-scaling-interop]:
total market ~$2.90T, BTC dominance ~58.7%; settlement layers (Bitcoin, Ethereum, Solana …), L2s (Base, Arbitrum …), stablecoins
(~$311.6B; USDT ~59%, USDC ~24.5%; Ethereum 47.6%, TRON 30.6%), DeFi, tokenized RWAs (~$38B per RWA.xyz — trackers disagree), NFTs
(~$2.05B market cap, down from ~$17B), prediction markets, agents; institutions (ETFs, treasury companies, banks); regulation (GENIUS law;
CLARITY failed Senate cloture Sept 15, 2026; MiCA fully in force). How to read metrics (market cap, TVL, volume, active addresses) and
their traps (double counting, wash trading, tracker scope). *Formulas:* market share and dominance; TVL definition and a double-counting
example. *Figures:* the stack map (settlement → execution → assets → apps → users); stablecoins by chain (bar chart, dated). *Demos:*
main = map explorer (click a layer → dated numbers + links to the lessons that explain it); inline: “metric traps” toggles. *Links:* back
[[crypto-history]]; forward [[l2-landscape]], [[stablecoins]], [[rwa]], [[prediction-markets]], [[ai-x-crypto]].

**Stage 1 · First Steps: Wallets & Transactions**

**wallets-keys** — ③ · A wallet holds keys, not coins. Private key (a 256-bit number) → public key (secp256k1) → address (last 20 bytes of
Keccak-256 of the public key); EIP-55 checksum. BIP39: 128 bits of entropy + 4-bit checksum → 12 words from 2,048; seed = PBKDF2-HMAC-SHA512
(2,048 rounds, optional passphrase); BIP32 tree; BIP44 path `m/44'/60'/0'/0/i`; one phrase backs up unlimited accounts. Why guessing is
hopeless (\(2^{128}\)); hardware wallets; backups; the passphrase trade-off. *Formulas:* \(12 \times 11 = 132 = 128 + 4\) bits;
\(\Pr[\text{guess}] = 2^{-128}\); address = last 20 bytes of \(\text{keccak256}(\mathsf{pk})\). *Figures:* derivation tree seed → master →
`m/44'/60'/0'/0/0` …; key → public key → address pipeline. *Demos:* main = derive Remi's wallet live (pre-filled teaching mnemonic →
checksum → seed → path → address `0xF4Fc…0fd8`; “never type a real seed phrase here”); inline: change one word → checksum fails / a
different wallet; inline 2: EIP-55 typo detection. *Remi:* writes down 12 words; account #0. *Links:* back [[why-crypto]]; forward
[[signatures]], [[custody]], [[staying-safe]], [[account-abstraction]].

**first-transaction** — ① ③ · What a transaction contains (from, to, value, nonce, gas limit, fees, chain id, data); signing in the wallet;
broadcast; mempool/sequencer; inclusion; confirmations vs finality (Base soft confirmation vs L1 finality); reading a block explorer page
(hash, status, block, from/to, value, fee, logs). Sam's USDC payment is a contract call (`transfer`), Remi's 0.005 ETH is a plain value
transfer. Beginner failures: wrong network, no ETH for gas, stuck nonce, sending tokens to a token contract. *Formulas:* fee = gas used ×
(base fee + tip) with Remi's numbers (§0.2) and the L1 comparison. *Figures:* the journey (wallet → RPC → sequencer/mempool → block →
explorer); an annotated explorer page. *Demos:* main = send-your-first-transaction simulator: build Remi → Sam, sign for real with the
teaching key, show raw bytes, hash `0x9116…e632` and a mock explorer page (“simulated, no network”); inline: fee calculator (Base vs L1
regimes). *Links:* back [[wallets-keys]]; forward [[transactions]], [[gas-eip1559]], [[tx-lifecycle]], [[rollups]], [[erc20]].

**custody** — ③ · Who holds the keys: self-custody (hot, hardware, paper), custodial (exchanges; Mt. Gox 2014, FTX 2022; proof of reserves
and its limits), the middle ground: multisig (Safe), MPC wallets, smart wallets (passkeys, social recovery, spending limits, via
[[account-abstraction]]), ETFs as custody. Loss vs theft vs counterparty risk. How Harbor should hold money (a 2-of-3 Safe for the treasury,
a hot wallet with a small float). *Formulas:* \(\Pr[\text{lose access}]\) and \(\Pr[\text{theft}]\) for k-of-n with per-key loss probability
\(p\) and compromise probability \(c\): \(\sum_{i > n-k} \binom{n}{i} p^i (1-p)^{n-i}\); compare 1-of-1 and 2-of-3 with numbers.
*Figures:* the custody spectrum; a 2-of-3 multisig. *Demos:* main = custody risk calculator (k, n, p, c → loss and theft probabilities);
inline: proof-of-reserves Merkle-sum toy (a user checks their balance is included). *Links:* back [[wallets-keys]]; forward
[[staying-safe]], [[opsec]], [[account-abstraction]], [[hack-casebook]].

**staying-safe** — ③ ④ · The user threat catalogue [facts-defi-tokens hacks/phishing]: fake sites and support, seed-phrase theft, malicious
approvals (unlimited `approve`, `setApprovalForAll`), permit/Permit2 phishing (off-chain signatures that drain), address poisoning
(look-alike vanity addresses, zero-value transfers), blind signing, fake airdrop tokens, drainer kits, EIP-7702 delegation phishing,
honeypots and rug pulls, pig-butchering. Defenses: hardware wallet, read typed data, simulate, bookmark, revoke, separate wallets.
Numbers: drainer losses ~$494M (2024) → ~$84M (2025); address poisoning ~270M attempts. *Formulas:* approval exposure = allowance × price;
look-alike grinding: matching the first 4 and last 4 hex characters needs ~\(16^{8} \approx 4.3 \times 10^{9}\) tries.
*Figures:* a permit-phishing drain (sequence); a poisoned address next to the real one. *Demos:* main = “sign or reject?” — six realistic
requests (decoded EIP-712, incl. Mallory's permit, a `setApprovalForAll`, a 7702 delegation) with scoring; inline: vanity-grind estimator.
*Remi:* Mallory's fake “Base airdrop” permit; Remi rejects after reading the spender and value. *Links:* back [[custody]]; forward
[[hashes]], [[token-features]], [[vulnerabilities]], [[account-abstraction]].

### Tier 2 · Foundations — Cryptography & Consensus

**Stage 2 · Cryptography: Keys & Seals**

**hashes** — ② · Properties (deterministic, fixed-size, preimage / second-preimage / collision resistance, avalanche). SHA-256 vs
Keccak-256 (Ethereum's “SHA3” is original Keccak padding, not FIPS SHA-3). Where hashes appear: addresses, transaction ids, block links,
function selectors, storage slots, commitments, Merkle trees, PoW. Birthday bound; why 256 bits; brute-force arithmetic. *Formulas:*
\(\Pr[\text{collision}] \approx 1 - e^{-k^2/2^{n+1}}\); generic collision work \(2^{n/2}\); years to try \(2^{128}\) at \(10^{18}\)/s.
*Figures:* avalanche (one bit in, ~half the bits out); a map of where hashes sit in Ethereum. *Demos:* main = live Keccak-256 / SHA-256 with
a bit-difference view; inline: birthday attack on a truncated hash (find a 16–28-bit collision by brute force, live); inline 2: selector
of a function signature. *Remi:* the studio publishes the hash of each game build so players can check downloads. *Links:* back
[[what-is-blockchain]], [[staying-safe]]; forward [[signatures]], [[merkle-trees]], [[commitments]], [[abi-calldata]].

**signatures** — ② ③ · Public-key intuition (padlock vs key). Elliptic curves: \(y^2 = x^3 + 7\) over \(\mathbb{F}_p\); point addition drawn
over a small field (`_zk.smallCurve`, \(p = 97\)); scalar multiplication is one-way; secp256k1 parameters. ECDSA sign and verify (nonce
\(k\), \(r\), \(s\)); Ethereum's \(v\)/yParity and `ecrecover` (why the chain stores addresses, not public keys); low-s (EIP-2); nonce reuse
(PS3 2010) and RFC 6979; ed25519 (Solana, NEAR, Sui, Aptos) and BLS (validator aggregation) compared; quantum preview (link
[[open-problems]]). *Formulas:* point addition slope \(\lambda\); \(s = k^{-1}(z + r\,d) \bmod n\); verification \(R' = (z s^{-1}) G + (r s^{-1}) Q\);
key recovery from a reused nonce. *Figures:* chord-and-tangent addition; sign → verify flow. *Demos:* main = sign a message with Remi's
teaching key, recover the address, tamper → fail; inline: small-curve playground (add, double, multiply over \(\mathbb{F}_{97}\)); inline 2:
nonce-reuse key recovery (real secp256k1). *Links:* back [[hashes]], [[wallets-keys]]; forward [[merkle-trees]], [[transactions]],
[[zk-intuition]], [[open-problems]].

**merkle-trees** — ② · Build a tree, root as commitment, inclusion proof of \(\lceil \log_2 n \rceil\) hashes; sorted-pair convention
(OpenZeppelin `MerkleProof`); second-preimage issue and double-hashed leaves (StandardMerkleTree); uses: Bitcoin transaction root,
Ethereum's Merkle-Patricia tries (state, transactions, receipts), Merkle airdrops, light clients, rollup state; sparse Merkle trees;
Verkle/binary trees preview. *Formulas:* proof length; verification cost in hashes and gas; 5,000 players → 13 hashes.
*Figures:* a tree with the proof path highlighted; a simplified Patricia trie. *Demos:* main = build a tree over Harbor airdrop leaves
(`airdropLeaf`), click a leaf → proof → verify → tamper; inline: proof size vs \(n\) chart. *Remi:* one 32-byte root on-chain for 5,000
players. *Links:* back [[hashes]]; forward [[airdrops]], [[accounts-state]], [[rollups]], [[nodes-clients]].

**commitments** — ② ④ · Commit–reveal: hiding (salt) and binding; uses: sealed bids, fair randomness, NFT reveals, voting. Pedersen
commitments \(C = vG + rH\) (hiding, binding, additively homomorphic) — the root of confidential amounts in [[zcash]]. On-chain randomness:
why block hash/timestamp are manipulable; RANDAO and last-revealer bias; VRFs (Chainlink VRF). *Formulas:* \(c = H(v \,\|\, s)\);
\(C_1 + C_2 = (v_1+v_2)G + (r_1+r_2)H\); expected gain from withholding a reveal. *Figures:* commit → reveal timeline; RANDAO accumulation.
*Demos:* main = Harbor loot box with commit–reveal (try to cheat after seeing the others); inline: Pedersen homomorphic sum (real
secp256k1, `pedersenCommit`). *Links:* back [[merkle-trees]], [[signatures]]; forward [[ethereum-consensus]], [[build-nft]],
[[zk-intuition]], [[chainlink]].

**Stage 3 · Consensus: Agreement Without a Boss**

**consensus-problem** — ② · Agreement among untrusting machines: safety vs liveness; crash vs Byzantine faults; Byzantine generals;
\(n \ge 3f + 1\) and quorum intersection; synchrony models; FLP (informal); PBFT/Tendermint-style rounds; Nakamoto (longest chain)
consensus as probabilistic finality; the Sybil problem → [[pow-pos]]. *Formulas:* \(n \ge 3f+1\); quorum \(2f+1\); intersection
\(2(2f+1) - n \ge f + 1\). *Figures:* quorum intersection; propose/prevote/precommit rounds. *Demos:* main = BFT simulator (n, f,
equivocating nodes → safety breaks exactly when \(f > n/3\)); inline: quorum intersection calculator (`bftQuorum`). *Links:* back
[[what-is-blockchain]]; forward [[pow-pos]], [[ethereum-consensus]], [[l1-design-space]], [[xrp-ledger]].

**pow-pos** — ② ④ · Sybil resistance by cost. PoW (work, difficulty, energy; link Satoshi Path) vs PoS (stake as slashable collateral);
attack thresholds (51% hash vs 1/3 and 2/3 of stake); nothing-at-stake, long-range attacks, weak subjectivity; the Merge cut energy use
~99.95%; delegation and centralisation pressures (pools, LSTs); economic finality. *Formulas:* cost to attack PoS
\(\approx q \times N \times P\) (e.g. \(\tfrac{1}{3} \times 43.4\text{M} \times \$2{,}700 \approx \$39\text{B}\)); Nakamoto attacker catch-up
probability \((q/p)^z\). *Figures:* the two machines side by side; attack thresholds. *Demos:* main = attack-cost calculator for both;
inline: attacker success vs confirmations. *Links:* back [[consensus-problem]], [[crypto-history]]; forward [[ethereum-consensus]],
[[staking-economics]], [[restaking]], [[solana]].

**ethereum-consensus** — ② · Gasper = Casper FFG + LMD-GHOST. Slots (12 s), epochs (32 slots = 6.4 min), proposers and committees,
attestations (head vote + source/target), justification and finalisation (~2 epochs ≈ 12.8 min), fork choice, inactivity leak, slashing
(double vote, surround vote), RANDAO for proposer selection, sync committees for light clients; EL/CL split and the Engine API; single-slot
finality research. Numbers [facts-ethereum]: ~890k validators, ~43.6M ETH. *Formulas:* \(2 \times 32 \times 12\,\text{s} = 768\,\text{s}\);
supermajority \(\ge \tfrac{2}{3}\) of stake; inactivity-leak growth. *Figures:* slot/epoch timeline with checkpoints; justification →
finalisation. *Demos:* main = epoch simulator (participation slider → justified/finalised; below 2/3 → no finality, leak); inline:
LMD-GHOST fork-choice picker. *Remi:* when is Sam's payment final on L1 vs on Base? *Links:* back [[pow-pos]], [[commitments]];
forward [[staking-economics]], [[nodes-clients]], [[tx-lifecycle]], [[optimistic-rollups]], [[ethereum-roadmap]].

**staking-economics** — ④ · Rewards (attestations, proposals, sync committee) + priority fees + MEV; issuance \(\approx 166.3\sqrt{N}\) ETH/yr,
APR \(\approx 166.3/\sqrt{N}\) (use `ethAnnualIssuance`, `ethStakingAPR`); penalties and slashing (initial + correlation); deposits,
withdrawals, 0x01/0x02 credentials, MaxEB 2,048 ETH (Pectra), churn 256 ETH/epoch, queues [facts-staking-mev-intents]; supply is growing
~+0.8%/yr in 2026 (burn is small) — not deflationary [facts-ethereum]; the issuance-reduction debate; LSTs preview (Lido ~22.6%).
*Formulas:* issuance and APR at \(N = 43.4\)M; net supply change = issuance − burn; correlation penalty. *Figures:* issuance and APR vs
\(N\); supply flow (issuance in, burn out). *Demos:* main = staking calculator (N, own stake, tips/MEV add-on, dilution for non-stakers);
inline: slashing explorer (correlated fraction → loss). *Remi:* Harbor DAO considers staking treasury ETH. *Links:* back
[[ethereum-consensus]]; forward [[gas-eip1559]], [[restaking]], [[institutions]], [[value-accrual]].

**nodes-clients** — ② · Execution clients (EVM, state, mempool) and consensus clients (fork choice, attestations) joined by the Engine API;
full vs archive vs light nodes; hardware; client diversity [facts-ethereum: Geth ~43–50%, Lighthouse ~52%] and why a supermajority-client
bug is dangerous (liveness loss vs finalising an invalid chain); RPC providers and what you trust; light clients (sync committee, Helios);
verifying an RPC answer with `eth_getProof`; history expiry (partial EIP-4444); statelessness preview. *Formulas:* client share thresholds
(> 1/3 halts finality, > 2/3 can finalise a bug); proof size \(\approx\) depth × node size. *Figures:* EL/CL architecture; trust spectrum
(own node → light client → public RPC). *Demos:* main = client-diversity risk simulator; inline: verify a balance against a state root
with a Merkle proof (toy trie). *Links:* back [[ethereum-consensus]], [[merkle-trees]]; forward [[accounts-state]], [[scaling-problem]],
[[ethereum-roadmap]], [[bridges]].

### Tier 3 · Ethereum — The World Computer

**Stage 4 · Accounts, Transactions & Gas**

**accounts-state** — ① · EOA vs contract account; account fields (nonce, balance, codeHash, storageRoot); world state = map address →
account, committed by the state root (MPT); receipts root; the state-transition function; nonces prevent replay; state growth; EIP-7702
blurs EOA/contract (preview). *Formulas:* \(\sigma' = \Upsilon(\sigma, T)\) with balance conservation for a value transfer (incl. the fee
burn and tip); contract address from `CREATE`. *Figures:* world state tree with Remi's and Sam's accounts; before/after Remi's transfer.
*Demos:* main = state explorer (apply Harbor transactions; account fields change; a simplified state root recomputed — say “simplified”);
inline: replay a signed transaction → rejected by nonce. *Links:* back [[nodes-clients]], [[what-is-blockchain]]; forward
[[transactions]], [[storage-layout]], [[smart-contracts]], [[account-abstraction]].

**transactions** — ① ② · Transaction types 0 (legacy), 1 (access list), 2 (EIP-1559), 3 (blob), 4 (EIP-7702 set-code); the EIP-2718
typed envelope; RLP (strings, lists, length prefixes); the signing hash; EIP-155 chain id replay protection; yParity/v; transaction hash
= Keccak of the raw bytes; decode Remi's transaction byte by byte (§0.2); contract creation (empty `to`); access lists (EIP-2930); the
per-transaction gas cap \(2^{24}\) (Fusaka) [facts-ethereum]. *Formulas:* RLP length rules; \(\text{sighash} = \text{keccak256}(\texttt{0x02}
\,\|\, \text{rlp}([\dots]))\). *Figures:* byte layout of Remi's raw type-2 transaction (`hexFields`); the typed envelope. *Demos:* main =
transaction builder/decoder (edit fields → raw bytes and hash; paste raw → fields + recovered sender; `signTx`, `decodeRawTx`); inline:
RLP playground. *Links:* back [[accounts-state]], [[first-transaction]], [[signatures]]; forward [[gas-eip1559]], [[tx-lifecycle]],
[[abi-calldata]], [[account-abstraction]].

**gas-eip1559** — ① ④ · Why metering (halting problem, DoS); representative costs; EIP-1559: base fee (burned), priority fee (to the
proposer), maxFee, target = limit/2, ±12.5% per block; effective gas price and refund of the unused max; gas limit 60M set by validator
votes; the separate blob gas market (EIP-4844; target/max 14/21 after BPO2; EIP-7918 reserve price); EIP-7623 calldata floor; burn
totals; wallet fee estimation [facts-ethereum]. *Formulas:* \(b_{n+1} = b_n\left(1 + \tfrac{1}{8}\cdot\tfrac{g_n - g_{\text{target}}}{g_{\text{target}}}\right)\);
effective price \(= \min(\text{maxFee},\, b + \tau)\); burn \(= g \times b\). *Figures:* base-fee sawtooth under full/empty blocks; fee
split (burn vs tip vs refund). *Demos:* main = EIP-1559 simulator (sequence of block fullness → base-fee path, burn total; exact integer
rule from `_evm.nextBaseFee`); inline: “what Remi actually paid” (maxFee vs base + tip → refund). *Links:* back [[transactions]]; forward
[[tx-lifecycle]], [[gas-optimization]], [[data-availability]], [[value-accrual]].

**tx-lifecycle** — ① ④ · Wallet → RPC → public mempool or private order flow → searchers → builders → relays → proposer (MEV-Boost,
~92% of blocks; Titan ~54% of builds) → propagation → inclusion → finality [facts-staking-mev-intents]; transaction replacement (same
nonce, higher fee), stuck transactions; censorship and inclusion lists (FOCIL in Hegotá), ePBS (Glamsterdam, not live); the L2 path
(sequencer → batch → L1). *Formulas:* \(\Pr[\text{still excluded after } k \text{ slots}] = c^k\) for a censoring share \(c\); proposer
payment = max builder bid. *Figures:* the PBS supply chain; L1 vs L2 lifecycles. *Demos:* main = block-building auction (builders bid,
proposer takes max, MEV split); inline: censorship-delay calculator. *Remi:* Sam's USDC payment through Base's sequencer vs an L1 path.
*Links:* back [[gas-eip1559]], [[ethereum-consensus]]; forward [[mev]], [[ethereum-roadmap]], [[rollups]], [[l2-landscape]].

**Stage 5 · The EVM & Smart Contracts**

**smart-contracts** — ① · Code + storage + balance at an address, executed deterministically by every node; called by transactions or
other contracts; immutable by default; composable; what contracts cannot do (fetch the web, keep secrets, generate unbiased randomness)
and why; “code is law” vs reality. Harbor's early-access pass as an escrow contract instead of trusting Remi. *Formulas:* escrow balance
invariant; gas of a call ≈ 21,000 + execution. *Figures:* contract anatomy; tx → contract → contract (composability). *Demos:* main =
JS-simulated escrow (deposit, deliver, release, refund; state table; illegal moves rejected — `escrowStep`); inline: “contracts can't
see the internet” → teaser for [[oracles]]. *Links:* back [[accounts-state]]; forward [[evm]], [[solidity-basics]], [[oracles]], [[erc20]].

**evm** — ① · A 256-bit stack machine: stack (1,024), memory (bytes), storage (persistent), calldata, return data, program counter, gas;
opcode families; a traced run of tiny programs; JUMP/JUMPDEST; selector dispatch; RETURN vs REVERT; CALL/DELEGATECALL/STATICCALL overview;
precompiles (ecrecover `0x01`, P-256 at `0x100` since Fusaka); EVM equivalence on L2s; EOF was rejected [facts-ethereum]. *Formulas:*
memory cost \(3a + \lfloor a^2/512 \rfloor\) (words \(a\)); stack limit. *Figures:* machine architecture; dispatcher flow. *Demos:* main =
EVM stepper over `_evm.PROGRAMS` (add, loopSum, counter) with stack/memory/storage/gas per step; inline: assemble your own opcodes and run.
*Links:* back [[smart-contracts]]; forward [[storage-layout]], [[abi-calldata]], [[gas-optimization]], [[parallel-evms]].

**storage-layout** — ① · \(2^{256}\) slots of 32 bytes; packing of state variables; mappings at \(\text{keccak256}(\text{pad}(k)\,\|\,\text{pad}(p))\);
dynamic arrays at \(\text{keccak256}(p) + i\); strings/bytes; structs; reading storage directly (`eth_getStorageAt`, `cast storage`); SSTORE
costs (20,000 / 2,900 / 100 warm / +2,100 cold; refunds), transient storage (EIP-1153); EIP-1967 proxy slots and ERC-7201 namespaced
storage (OZ v5); collisions in upgrades. *Formulas:* the mapping slot; SSTORE cases; Sam's HBR balance slot (compute with `mappingSlot`).
*Figures:* slot packing; mapping slot derivation. *Demos:* main = layout explorer (`_evm.storageLayout`; mapping-slot calculator for
Remi/Sam in HBR); inline: SSTORE gas case chooser (original/current/new → cost & refund). *Links:* back [[evm]]; forward [[abi-calldata]],
[[gas-optimization]], [[deploy-upgrade]], [[build-erc20]].

**abi-calldata** — ① · Selector = first 4 bytes of Keccak of the signature; static head / dynamic tail / offsets; decoding; Sam's 68-byte
USDC transfer calldata; return data; errors: `Error(string)`, `Panic(uint256)`, custom errors; 4-byte collisions (birthday) and selector
clashes; `abi.encode` vs `abi.encodePacked` (packed-hash collisions); the JSON ABI. *Formulas:* selector; \(\approx 2^{16}\) random
signatures for a 50% chance of a shared selector; calldata gas 16/4 per byte (and the EIP-7623 floor). *Figures:* calldata layout with a
dynamic argument. *Demos:* main = ABI encoder/decoder (pick a function → calldata; paste calldata → decode; `abiEncode`/`decodeCall`);
inline: selector-collision hunter (first 1–2 bytes). *Links:* back [[storage-layout]], [[hashes]]; forward [[events-logs]],
[[dapp-frontend]], [[vulnerabilities]], [[erc20]].

**events-logs** — ① · LOG0–LOG4; topic0 = event signature hash; indexed vs data; bloom filters; receipts; contracts cannot read logs;
indexers (The Graph, Ponder, custom), `eth_getLogs`, reorg handling; events as the app's data feed (HBR `Transfer` → balances in the UI);
log gas; anonymous events. *Formulas:* LOG gas \(375 + 375\,t + 8\,\ell\); bloom false-positive \((1 - e^{-kn/m})^k\) with \(m = 2{,}048\),
\(k = 3\). *Figures:* receipt → logs → topics; indexer pipeline. *Demos:* main = event encoder/decoder and topic filter over a stream of
Harbor logs (`encodeEvent`); inline: bloom-filter false positives. *Links:* back [[abi-calldata]]; forward [[erc20]], [[dapp-frontend]],
[[nft-standards]], [[oracles]].

**deploy-upgrade** — ① ③ · Init code vs runtime code; `CREATE` = Keccak(RLP(sender, nonce)); `CREATE2` = Keccak(0xff ‖ deployer ‖ salt ‖
Keccak(init code)) — same address on every chain, counterfactual addresses; code-size limit (24 KB; 64 KB planned in Glamsterdam);
upgradeability via DELEGATECALL: Transparent, UUPS, Beacon, Diamond; EIP-1967 slots, initialisers, storage collisions, uninitialised
implementations (Parity); SELFDESTRUCT after EIP-6780; the immutability trade-off; admin keys behind timelocks. *Formulas:* the two address
formulas; code deposit 200 gas/byte. *Figures:* proxy → implementation storage context; CREATE vs CREATE2. *Demos:* main = address
predictor (nonce or salt + init code → address; HBR's testnet `createAddress(Remi, 0)` vs mainnet `createAddress(Remi, 1)` — the nonce mismatch); inline:
storage-collision demo in a JS proxy model. *Links:* back [[storage-layout]], [[events-logs]]; forward [[deploy-token]], [[opsec]],
[[account-abstraction]], [[audits]].

**account-abstraction** — ③ · EOAs: one key, no recovery, gas only in ETH. ERC-4337 (UserOperation, bundlers, EntryPoint, paymasters,
validation rules), smart accounts (Safe, Coinbase/Base smart wallet), passkeys via the P-256 precompile (EIP-7951, Fusaka), session keys,
batching. EIP-7702 (type-4 transaction, delegation designator `0xef0100 ‖ address`, same address keeps its history; risks: delegation
phishing / sweepers). Native AA roadmap: EIP-8141 frame transactions in Hegotá; EIP-7701 withdrawn [facts-ethereum]. *Formulas:* gas
overhead of a UserOperation vs a plain transaction; paymaster budget = users × ops × gas × price. *Figures:* the 4337 flow; a 7702
delegation. *Demos:* main = sign Remi's EIP-7702 authorization and type-4 transaction for real (`signAuthorization`, `signTx`, decode);
inline: paymaster sponsorship calculator. *Remi:* gasless onboarding for new players with passkeys and a paymaster. *Links:* back
[[deploy-upgrade]], [[custody]]; forward [[dapp-frontend]], [[opsec]], [[agent-payments]], [[scaling-problem]].

**Stage 6 · Scaling: Rollups & Layer 2**

**scaling-problem** — ② · Why not just bigger blocks: bandwidth, state growth, hardware, who can still verify. The trilemma. Throughput
arithmetic; vertical (Solana), sharding, rollups; the rollup-centric roadmap and the 2025–26 “scale L1 too” push (30M → 60M gas; higher
targets) [facts-ethereum]. What “cheap verification” means. *Formulas:* TPS \(= \dfrac{\text{gas limit}}{\text{block time} \times \text{gas per tx}}\)
(\(60\text{M}/(12 \times 21{,}000) \approx 238\) plain transfers/s); state growth per year. *Figures:* the trilemma with designs placed;
node cost vs block size. *Demos:* main = throughput calculator (gas limit, block time, mix → TPS, state growth, bandwidth); inline: “who
can still run a node” slider. *Links:* back [[nodes-clients]], [[gas-eip1559]]; forward [[rollups]], [[data-availability]], [[solana]],
[[parallel-evms]].

**rollups** — ② · Execute off-chain, post data and commitments on L1; the sequencer; batches in blobs; state roots; the bridge contract;
fraud vs validity proofs (overview); forced inclusion and escape hatches; what is inherited from L1 (data, proofs, exits) and what is not
(sequencer liveness, upgrade keys); an L2 fee = L2 execution + L1 data share. Remi's Base transaction revisited. *Formulas:*
\(\text{fee} = g_{L2} \times p_{L2} + \dfrac{\text{bytes} \times \text{blob price}}{\text{batch}}\); amortisation by batch size. *Figures:*
rollup architecture; the withdrawal path. *Demos:* main = rollup simulator (users submit, sequencer batches, posts to L1; per-tx cost vs
batch size); inline: fee breakdown slider. *Links:* back [[scaling-problem]]; forward [[optimistic-rollups]], [[zk-rollups]],
[[data-availability]], [[l2-landscape]], [[bridges]].

**optimistic-rollups** — ② · Assume valid, allow a challenge: interactive bisection fraud proofs, the ~7-day window, the single-honest-
verifier assumption, Arbitrum BoLD, OP Stack permissionless fault proofs (Cannon), delay attacks and bonds, fast withdrawals via liquidity
providers [facts-scaling-interop]. *Formulas:* bisection steps \(\lceil \log_2 N \rceil\); capital cost of the delay \(V \times r \times 7/365\).
*Figures:* the bisection game; a withdrawal timeline. *Demos:* main = play the bisection game (find the first disagreeing step among \(N\));
inline: fast-withdrawal economics (LP fee vs capital cost). *Links:* back [[rollups]]; forward [[zk-rollups]], [[l2-landscape]], [[bridges]],
[[zk-intuition]].

**zk-rollups** — ② · Every batch proven: no challenge window; zkEVM types 1–4; proving cost and latency; recursion and aggregation;
real-time proving of L1 blocks (< 12 s) and the EF's L1 zkEVM plan; zkSync, Starknet (Cairo), Scroll, Linea, Taiko (based), Polygon zkEVM
sunset [facts-scaling-interop, facts-frontier]. *Formulas:* per-tx cost \(= \dfrac{\text{proof cost} + \text{verify gas} \times p}{\text{batch}}\);
latency budget. *Figures:* prove/verify asymmetry; the type 1–4 spectrum. *Demos:* main = optimistic vs ZK comparison (batch size, proof
cost, verify gas, withdrawal time); inline: recursion tree (aggregate \(N\) proofs into 1). *Links:* back [[optimistic-rollups]]; forward
[[data-availability]], [[zk-intuition]], [[zkvms]], [[ethereum-roadmap]].

**data-availability** — ② · The DA problem and withholding attacks; blobs (EIP-4844: 128 KiB, pruned after ~18 days; KZG commitments,
48 bytes); the blob market; PeerDAS (Fusaka): erasure coding, columns, sampling; blob parameters (target/max 14/21 after BPO2); alt-DA
(Celestia, EigenDA, Avail) and validium/optimium trust [facts-scaling-interop]. *Formulas:* \(\Pr[\text{miss}] = f^{s}\); samples for
\(10^{-9}\); any \(k\) of \(2k\) pieces recover the data. *Figures:* 2× extension and sampling; the blob lifecycle. *Demos:* main = DAS
simulator (`_zk.dasConfidence`, withheld fraction, samples); inline: Reed–Solomon recovery from any half (`rsEncode`/`rsRecover`).
*Links:* back [[zk-rollups]], [[rollups]]; forward [[l2-landscape]], [[ethereum-roadmap]], [[appchains]], [[snarks-starks]].

**l2-landscape** — ② ④ · The L2 map by value secured (Base, Arbitrum, OP …), L2BEAT stages 0/1/2 and security councils, sequencer
centralisation and forced-inclusion delays, shared sequencing, based rollups, superchains (OP Superchain, Arbitrum Orbit, ZK stack,
AggLayer), L3s, corporate chains (Base, Robinhood Chain, Unichain, Ink …), sequencer economics, fragmentation [facts-scaling-interop].
Note the 2026 changes in the facts: L2BEAT cut the Stage 1 challenge-period minimum to 5 days (Apr 2026); Base left the OP Stack/Superchain
for its own stack (Feb 2026) with TEE + ZK proofs and faster withdrawals; Scroll fell back to Stage 0; Superchain interop not yet live.
*Formulas:* sequencer margin = L2 fees − L1 costs; the stage rule on exit windows vs upgrade delays. *Figures:* the stage ladder; a
superchain topology. *Demos:* main = L2 risk scorer (properties → stage and risk profile); inline: sequencer revenue calculator. *Remi:*
why Harbor is on Base and what Base's stage means for HBR holders. *Links:* back [[data-availability]]; forward [[bridges]],
[[choosing-a-chain]], [[ethereum-roadmap]], [[parallel-evms]].

**ethereum-roadmap** — ① ② · Merge ✓, Surge, Scourge, Verge, Purge, Splurge; shipped: Dencun (Mar 2024), Pectra (May 7, 2025), Fusaka
(Dec 3, 2025) + two blob-parameter-only forks; next: Glamsterdam (ePBS + block-level access lists; Sepolia Oct 6, 2026; mainnet
targeted Q4 2026, not live), then Hegotá (FOCIL, frame transactions); lean Ethereum and post-quantum readiness (target Dec 2029); how
upgrades are decided (EIPs, All Core Devs, client teams); EF changes [facts-ethereum]. *Formulas:* capacity = gas limit × slots and blob
throughput = target × 128 KiB / 12 s. *Figures:* roadmap tracks; the upgrade timeline. *Demos:* main = roadmap explorer (track → EIPs,
status as of Sept 2026, what changes for Remi); inline: capacity growth calculator. *Links:* back [[l2-landscape]], [[tx-lifecycle]];
forward [[solidity-basics]], [[zkvms]], [[open-problems]], [[account-abstraction]].

### Tier 4 · Build — Write Your Own Contracts

The Build tier is where the reader writes real code. Code is Solidity `^0.8.28` with OpenZeppelin v5, tested with Foundry, deployed to
Base Sepolia (chain id 84532). Every complete contract compiles (`node tools/solc_check.mjs <id>`). The contracts accumulate across
lessons: `HarborPass` (7.1–7.2) → `HarborToken` (8.2–8.3) → `HarborBoats` (9.2) → `HarborAirdrop` (11.4) → `HarborGovernor` (14.1). Keep
names, parameters and addresses consistent with §0.2.

**Stage 7 · Solidity From Zero**

**solidity-basics** — ① · First contract `HarborPass` (an early-access registry: buy a pass for a fixed price in ETH, list holders, owner
withdraws): SPDX, pragma, state variables, value types (uint256, int256, address, bool, bytes32), reference types (string, arrays,
mappings, structs, enums), functions (visibility public/external/internal/private; view/pure/payable), `msg.sender`, `msg.value`,
`block.timestamp`, constructor, events, `require`/`revert`, units (`ether`, `gwei`, `days`), checked arithmetic since 0.8; compiling to
ABI + bytecode; Remix for a first try. *Formulas:* ranges \(0 \le x < 2^{256}\), \(-2^{255} \le x < 2^{255}\); checked vs wrapping
arithmetic. *Figures:* anatomy of a contract file; a call's path through the contract. *Demos:* main = HarborPass in a JS simulator
(buy, list, withdraw; errors) beside its ABI and selectors; inline: overflow checker (uint8: checked revert vs `unchecked` wrap).
*Links:* back [[smart-contracts]], [[evm]]; forward [[solidity-advanced]], [[dev-toolchain]], [[erc20]].

**solidity-advanced** — ① · Modifiers, custom errors (vs strings), events, inheritance and C3 linearisation (`virtual`/`override`,
`super`), abstract contracts, interfaces, libraries and `using for`, constants and immutables, `receive`/`fallback`, `try/catch`,
low-level `call` and its return value, checks-effects-interactions, OpenZeppelin v5 building blocks (Ownable, AccessControl, Pausable,
ReentrancyGuard), `unchecked`, transient storage. `HarborPass` v2 with Ownable, custom errors and a price update event (compiles).
*Formulas:* immutable read vs storage read (≈ 3 vs 2,100 cold / 100 warm gas); calldata bytes saved by a custom error. *Figures:*
an inheritance graph with its linearised order; CEI order. *Demos:* main = C3 linearisation visualiser (declare parents → resolution
order, which `super` is called); inline: modifier execution-order stepper. *Links:* back [[solidity-basics]]; forward [[dev-toolchain]],
[[vulnerabilities]], [[token-features]].

**dev-toolchain** — ① · Foundry (`forge init/build/test/script/create/verify-contract`, `cast call/send/storage/sig`, `anvil`; versions
[facts-ethereum]), Hardhat 3 in one paragraph; project layout, remappings, `foundry.toml`; local chain (anvil) → testnets (Sepolia for
apps, Hoodi for staking, Base Sepolia 84532) → mainnet; faucets; RPC endpoints; keystores (`cast wallet import`, never plaintext keys in
files); explorers and verification (Etherscan API V2 one key + `chainid`, Sourcify); reading chain state from the terminal. *Formulas:*
deployment gas ≈ \(32{,}000 + 200 \times \text{runtime bytes} + \text{init execution} + \text{calldata}\). *Figures:* the pipeline
(source → build → test → script → broadcast → verify); local vs testnet vs mainnet. *Demos:* main = terminal replay (step through a
realistic forge/cast/anvil session with outputs; “simulated”); inline: deployment-cost estimator. *Links:* back [[solidity-advanced]];
forward [[testing]], [[deploy-token]], [[dapp-frontend]].

**testing** — ① · Unit tests with forge-std (`setUp`, `assertEq`, `vm.prank`, `vm.expectRevert`, `vm.warp`, `deal`), fuzz tests
(`testFuzz_…`, `bound`), invariant tests (handlers, ghost variables), fork tests, coverage, gas snapshots, symbolic execution (Halmos) and
mutation testing in one paragraph each; the supply invariant for a token; a bug only a fuzzer finds. *Formulas:* invariant
\(\sum_a \text{bal}(a) = S\); chance that \(t\) random inputs hit a bug region of size \(m\) in \(2^{256}\) vs bounded fuzzing. *Figures:*
the test pyramid; invariant testing with a handler. *Demos:* main = in-browser fuzzer against a buggy JS token model (finds and shrinks a
counterexample); inline: invariant checker over a random transfer sequence. *Links:* back [[dev-toolchain]]; forward [[gas-optimization]],
[[build-erc20]], [[audits]].

**gas-optimization** — ① · Where gas goes (storage ≫ calldata ≫ memory/compute; external calls); packing; constants/immutables; caching
SLOADs; `calldata` vs `memory` parameters; custom errors; events instead of storage for history; bitmaps (a claimed-bitmap packs 256 flags
per slot vs `mapping(address => bool)`); transient storage; `unchecked` loop counters; on L2 the data dominates; when not to optimise.
*Formulas:* SSTORE cases; bitmap savings per claim (first claim in a word 22,100 vs later ones 5,000 — compute with `_evm`); L2 fee share
of data. *Figures:* packing before/after; a gas breakdown bar. *Demos:* main = gas profiler running two versions in `_evm` (mapping vs
bitmap claims; packed vs unpacked struct) with real gas numbers; inline: calldata byte-cost calculator. *Links:* back [[testing]],
[[storage-layout]]; forward [[build-erc20]], [[airdrops]], [[l2-landscape]].

**Stage 8 · Build Your Own Token**

**erc20** — ① ③ · The standard: `totalSupply`, `balanceOf`, `transfer`, `approve`/`allowance`/`transferFrom`, `Transfer` and `Approval`
events, `decimals` (display only). A token is a mapping inside one contract — coins do not sit “in” wallets. The allowance model and its
problems (infinite approvals, the approve race), permit preview; variants that break assumptions (fee-on-transfer, rebasing, 6 vs 18
decimals, USDT's missing return value); how wallets find balances (events + `balanceOf`). *Formulas:* conservation
\(\sum_a \text{bal}(a) = S\); base units \(u = a \times 10^{d}\) (HBR \(d = 18\), USDC \(d = 6\)). *Figures:* the balances mapping; approve →
transferFrom sequence. *Demos:* main = `TokenSim` playground for HBR (transfers, approvals, `transferFrom`, OZ custom errors, event log);
inline: units converter. *Links:* back [[abi-calldata]], [[events-logs]]; forward [[build-erc20]], [[token-features]], [[amm]].

**build-erc20** — ① ③ · Build `HarborToken` step by step: first from scratch (state, events, errors, `transfer`, `approve`,
`transferFrom`, mint 100,000,000 HBR to Remi in the constructor) — compiles; then the same with OZ `ERC20` in 10 lines — compiles;
fixed supply vs mintable; the Foundry test file (transfers, allowances, events, a fuzz test, the supply invariant); gas numbers of
`transfer` and `approve`. *Formulas:* \(S = 10^{8} \times 10^{18} = 10^{26}\) base units; allowance arithmetic after `transferFrom`.
*Figures:* code map (which function touches which storage); the test plan. *Demos:* main = run a JS port of the lesson's contract through
the same test cases (pass/fail list); inline: HBR storage after a few transfers (real mapping slots via `mappingSlot`). *Remi:* HBR is
born. *Links:* back [[erc20]], [[testing]]; forward [[token-features]], [[deploy-token]], [[supply-emissions]].

**token-features** — ③ ④ · Permit (EIP-2612: sign off-chain, anyone submits) and Permit2; roles (`AccessControl`, `MINTER_ROLE`), capped
supply, pausing, burning, `ERC20Votes` (checkpoints for the DAO), blocklists (USDC-style) and their debate; features that break DeFi
(fee-on-transfer, rebasing); upgradeable-token risk; red flags of scam tokens (hidden mint, blacklist, max-tx, owner-set taxes,
honeypot `transfer`). `HarborToken` v2 = ERC20 + ERC20Permit + ERC20Votes + capped mint role (compiles). *Formulas:* permit digest
(EIP-712); fee-on-transfer received \(= a(1 - t)\) and the AMM accounting gap. *Figures:* the permit flow; honeypot anatomy. *Demos:*
main = permit signer (real EIP-2612 digest + signature with Remi's teaching key; recover; replay after nonce use fails); inline:
honeypot spotter (read short code excerpts → flag the risky line). *Links:* back [[build-erc20]], [[staying-safe]]; forward
[[deploy-token]], [[governance]], [[vulnerabilities]], [[amm]].

**deploy-token** — ③ · Deploy HBR with `forge script` to Base Sepolia (constructor args, broadcast, receipts), the address
`createAddress(Remi, 0)` = `0x4D68…Fc53` (mainnet HBR is `createAddress(Remi, 1)` = `0x81e2…DB18`, see §0.2 / lead-notes #2), verify on the explorer / Sourcify, read it with `cast`, add it to
wallets (EIP-747 `wallet_watchAsset`), transfer ownership/roles to a multisig, mainnet checklist (audit, roles, timelock, liquidity plan,
legal), deterministic deployments with a CREATE2 factory; deployment cost on Base vs L1. *Formulas:* deployment cost \(= g \times p\) in
both regimes; CREATE formula. *Figures:* deploy pipeline with gates; testnet → mainnet checklist. *Demos:* main = deployment dry-run
(Remi's nonce → address, estimated gas and cost, a verification JSON); inline: constructor-arguments ABI encoder. *Links:* back
[[token-features]], [[dev-toolchain]], [[deploy-upgrade]]; forward [[dapp-frontend]], [[opsec]], [[launch-mechanisms]], [[airdrops]].

**dapp-frontend** — ③ · EIP-1193 provider; EIP-6963 wallet discovery; connect (`eth_requestAccounts`), switch chain
(`wallet_switchEthereumChain`), read with viem `readContract`, write with `writeContract`, wait for receipts, watch events, sign typed data
(permit), Sign-In with Ethereum (EIP-4361), wagmi hooks, error handling (user rejected, wrong chain, insufficient funds), showing
human-readable prompts, simulating before sending. *Formulas:* display formatting \(a = u / 10^{d}\); confirmations to wait vs reorg
depth (L1 finality vs L2 soft confirmation). *Figures:* dApp architecture (UI ↔ wallet ↔ RPC ↔ chain); SIWE flow. *Demos:* main = SIWE
message builder with a real EIP-191 signature and verification (teaching key); inline: JSON-RPC request/response viewer (`jsonView`,
simulated). *Remi:* Harbor's web shop sells passes for HBR with one permit signature. *Links:* back [[deploy-token]],
[[account-abstraction]]; forward [[nft-standards]], [[agent-payments]], [[choosing-a-chain]].

**Stage 9 · NFTs & Digital Ownership**

**nft-standards** — ③ · ERC-721 (`ownerOf`, `transferFrom`, `safeTransferFrom` + `onERC721Received`, `approve`, `setApprovalForAll`),
ERC-1155 (many token types, batches), metadata (`tokenURI` → JSON: name, description, image, attributes), where the bytes live (IPFS CID,
Arweave, on-chain SVG), ERC-2981 royalty info (voluntary), enumeration costs; what you own (a token id in a contract pointing to metadata)
and what you do not (copyright; the image unless on-chain). *Formulas:* uniqueness \(\text{owner}(id)\) is a function; CIDv1 = version ‖
codec ‖ multihash; storage cost on-chain vs IPFS. *Figures:* token → tokenURI → JSON → image with trust points; 721 vs 1155. *Demos:* main =
`NFTSim` (mint boats, transfer, approvals, errors); inline: CID calculator for a boat's metadata JSON (`cidV1Raw`). *Links:* back
[[erc20]], [[dapp-frontend]]; forward [[build-nft]], [[nft-markets]], [[nft-beyond-art]].

**build-nft** — ③ · `HarborBoats`: ERC-721 + ERC2981 (5% to the DAO) + allowlist mint with a Merkle proof (1,000 players, 10-hash proofs)
+ public mint at 0.002 ETH + max supply 5,000 + a fair reveal (commit a metadata hash before mint, reveal after; or VRF) + withdraw — compiles;
metadata pipeline (IPFS folder CID); gas-efficient minting ideas (ERC721A, bitmaps); test plan. *Formulas:* \(\lceil \log_2 1000 \rceil = 10\);
revenue and royalty arithmetic. *Figures:* the mint flow; the reveal timeline. *Demos:* main = mint simulator (allowlist proof check,
supply counter, royalties); inline: reveal fairness (commit before mint; random offset). *Links:* back [[nft-standards]], [[merkle-trees]],
[[commitments]]; forward [[nft-markets]], [[airdrops]], [[audits]].

**nft-markets** — ④ · Marketplaces (OpenSea/Seaport, Blur, Magic Eden) and signed off-chain orders filled on-chain; the royalty war
(optional vs enforced; ERC721-C); wash trading and incentive programmes; the 2021 boom and bust (≥ $44B sent to NFT contracts in 2021;
market cap ~$17B → ~$2.05B), what survived, closures (X2Y2, Nifty Gateway, DappRadar) [facts-rwa-nft]. *Formulas:* royalty and fee
arithmetic; a wash-trading ratio; floor vs best bid liquidity. *Figures:* signed listing → fill; boom/bust chart. *Demos:* main = Harbor
Boats order book with real EIP-712 listing signatures, fills and royalties; inline: wash-trading detector on a trade graph. *Links:* back
[[build-nft]]; forward [[nft-beyond-art]], [[airdrops]], [[value-accrual]].

**nft-beyond-art** — ③ · Games (item ownership; interoperability claims vs reality), tickets, memberships, ENS names (namehash, resolvers,
reverse records), soulbound tokens (ERC-5192), token-bound accounts (ERC-6551, still in review), Solana compressed NFTs, dynamic NFTs,
web3 social (Farcaster, Lens), Ordinals in one paragraph; what failed and why (Starbucks Odyssey, RTFKT) [facts-rwa-nft, facts-frontier].
*Formulas:* \(\text{namehash}(\text{name}) = H(\text{namehash}(\text{parent}) \,\|\, H(\text{label}))\); cNFT cost per million.
*Figures:* ENS resolution; an ERC-6551 account owned by a boat. *Demos:* main = namehash calculator (`harbor.eth`, `remi.harbor.eth`; real
Keccak); inline: game-item portability scenarios. *Links:* back [[nft-markets]]; forward [[vulnerabilities]], [[proof-of-personhood]],
[[solana-programs]], [[token-types]].

**Stage 10 · Smart-Contract Security**

**vulnerabilities** — ③ · Reentrancy (The DAO; CEI; guards; read-only reentrancy), access control (missing checks, `tx.origin`),
unchecked low-level calls, arithmetic (pre-0.8 overflow, `unchecked`, rounding/precision — Balancer 2025), signature replay (missing
nonce/chain id/domain), front-running and the approve race, delegatecall and proxy storage collisions, uninitialised proxies (Parity),
DoS via unbounded loops or reverting receivers. *Formulas:* drained amount per reentrant loop; rounding error accumulation over \(n\)
operations. *Figures:* reentrancy sequence; cross-chain replay. *Demos:* main = reentrancy lab (JS model of a vulnerable vault + attacker;
toggle CEI / guard); inline: signature replay without a chain id. *Links:* back [[solidity-advanced]], [[token-features]]; forward
[[audits]], [[defi-attacks]], [[hack-casebook]], [[threat-model]].

**audits** — ③ · The audit process (scope, threat model, manual review, tools, report, fixes, re-review), static analysis (Slither),
fuzzing and invariants, formal verification (Certora, Halmos, SMT — what “verified” does and does not mean), competitive audits
(Code4rena, Sherlock, Cantina), bug bounties (Immunefi), AI-assisted auditing in 2026 (what it catches, what it misses), “audited” ≠ safe;
Harbor's checklist. *Formulas:* detection with independent reviewers \(1 - \prod_i (1 - p_i)\); bounty sizing vs value at risk.
*Figures:* defence in depth; the audit pipeline. *Demos:* main = find-the-bug exercises (short excerpts, reveal and explain); inline:
detection-probability calculator. *Links:* back [[vulnerabilities]], [[testing]]; forward [[opsec]], [[hack-casebook]], [[threat-model]].

**opsec** — ③ · Keys and people are the weak point: multisig thresholds (Safe), hardware signers, blind signing and the Bybit case (a
compromised Safe{Wallet} developer machine; $1.46B, Feb 2025), timelocks, role separation, upgrade governance, key ceremonies, monitoring
and incident response (pause, war room), social engineering (fake job offers), front-end and supply-chain attacks (DNS hijack, npm).
*Formulas:* probability an attacker controls \(k\) of \(n\) signers; the timelock reaction window. *Figures:* Harbor's admin setup
(3-of-5 Safe → 48 h timelock → contracts); the Bybit attack chain. *Demos:* main = admin-setup designer (threshold, signers, timelock →
risk scores); inline: verify-what-you-sign (compare the Safe transaction hash on the device vs in the UI). *Links:* back [[audits]],
[[custody]]; forward [[hack-casebook]], [[daos]], [[threat-model]].

**hack-casebook** — ③ ④ · Cases with date, amount, root cause and lesson [facts-defi-tokens, facts-scaling-interop]: The DAO (2016),
Parity (2017), bZx (2020), Poly Network (2021), Ronin (2022), Wormhole (2022), Nomad (2022), Mango (2022), Euler (2023), Curve/Vyper (2023),
Bybit (2025), Cetus (2025, Sui), Balancer v2 (2025), and 2026 incidents (e.g. Drift, KelpDAO rsETH via a single LayerZero verifier,
Liquid Network) — use exactly the tags in the facts. Yearly totals (2024 $2.2B, 2025 $3.4B+) and DPRK's share; pattern: key and
infrastructure compromise dominates. *Formulas:* shares by category; DPRK share \(2.02/3.4 \approx 59\%\). *Figures:* losses by root cause;
a timeline. *Demos:* main = casebook explorer (filter by root cause → lesson → the lesson in this course that teaches the defence);
inline: “which defence would have stopped it?” *Links:* back [[opsec]], [[vulnerabilities]]; forward [[defi-attacks]], [[bridges]],
[[threat-model]], [[token-types]].

### Tier 5 · Economy — Tokens, DeFi & Governance

**Stage 11 · Tokenomics**

**token-types** — ④ · Why tokens exist: gas/money (ETH), governance (UNI), access/utility, work tokens (stake to provide a service),
fee-sharing claims, stablecoins, tokenized securities, memecoins; the value-accrual question; a “token or no token?” test for Harbor;
securities preview. *Formulas:* \(MV = PQ\) for a utility token and why velocity kills the naive model; a fee-share discounted cash flow.
*Figures:* token types by rights and cash flows; Harbor's decision tree. *Demos:* main = token design canvas (pick rights → type, risks,
legal flags); inline: velocity demo. *Links:* back [[erc20]], [[hack-casebook]]; forward [[supply-emissions]], [[value-accrual]],
[[securities-law]].

**supply-emissions** — ④ · Max vs total vs circulating supply; FDV vs market cap; float; cliffs and linear vesting; emission curves
(halving, fixed %, ETH's √N); inflation and dilution; low-float/high-FDV launches and unlock supply shocks; HBR's allocation and
circulating supply by month (`circulatingSupply`, api-defi standard numbers). *Formulas:* \(\mathrm{FDV} = P \times S_{\max}\),
\(\mathrm{MC} = P \times S_{\text{circ}}\), piecewise vesting \(v(t)\), inflation rate. *Figures:* HBR unlock stacked-area chart; FDV/MC
over time. *Demos:* main = HBR vesting designer (edit allocations and cliffs → chart, float, FDV/MC); inline: dilution for stakers vs
non-stakers. *Links:* back [[token-types]], [[build-erc20]]; forward [[value-accrual]], [[airdrops]], [[launch-mechanisms]].

**value-accrual** — ④ · Fee burns (EIP-1559, BNB), buybacks (Hyperliquid's Assistance Fund, pump.fun, Aave — paused Apr 2026), fee
switches (Uniswap UNIfication, live since Dec 2025; v4 fees Jul 2026), real yield vs inflationary yield, ve-tokenomics (veCRV, Aerodrome →
Aero), bribes, protocol-owned liquidity; critiques (reflexivity, regulatory status) [facts-dex-lending-perps, facts-defi-tokens].
*Formulas:* buyback yield \(= R \times s / \mathrm{MC}\); real yield = nominal − inflation; ve power = amount × remaining lock / max lock.
*Figures:* value-flow diagram; ve lock decay. *Demos:* main = value-flow simulator (revenue split between burn, buyback, stakers → yields
and supply); inline: ve lock calculator. *Links:* back [[supply-emissions]], [[staking-economics]]; forward [[airdrops]], [[governance]],
[[hyperliquid]], [[amm]].

**airdrops** — ④ ③ · Goals (distribute ownership, reward users, seed governance); history (UNI 400 per address in 2020, Arbitrum 2023,
Hyperliquid Nov 2024); points programmes; Sybil farming and detection (clustering, proof of personhood, LayerZero self-reporting); claim
mechanics: Merkle distributor + claimed bitmap; vesting airdrops; geo-blocking and legal questions. `HarborAirdrop` (MerkleProof +
BitMaps + deadline + sweep to the DAO) — compiles. *Formulas:* Sybil farm profit \(n(r(1-d) - c)\); proof length 13; claim gas.
*Figures:* the Merkle claim flow; a Sybil cluster graph. *Demos:* main = airdrop builder (players and amounts → root → claim with proof →
bitmap; double claim rejected); inline: Sybil-farm profitability vs detection rate. *Remi:* 10,000,000 HBR to 5,000 players; Sam's 2,500.
*Links:* back [[merkle-trees]], [[gas-optimization]], [[supply-emissions]]; forward [[launch-mechanisms]], [[proof-of-personhood]],
[[governance]].

**launch-mechanisms** — ④ · ICOs (2017; EOS ~$4.1B), IEOs, IDOs, liquidity bootstrapping pools, auctions (Dutch, batch), bonding curves
(linear, exponential), memecoin launchpads (pump.fun: virtual reserves 30 SOL / 1.073B tokens, 793.1M sold on the curve, graduation at
~85 SOL → PumpSwap), memecoin episodes (TRUMP, LIBRA), curated sales platforms and futarchy raises [facts-defi-tokens], rugs; legal
routes (see [[securities-law]]); Harbor's choice. *Formulas:* bonding-curve price and cost integral; pump-style \(x \cdot y = k\) with
virtual reserves; LBP weight schedule. *Figures:* a bonding curve with its graduation point; mechanism comparison matrix. *Demos:* main =
pump-style curve simulator (buy/sell, progress to graduation, early vs late buyer); inline: Dutch-auction clearing price. *Links:* back
[[airdrops]], [[supply-emissions]]; forward [[stablecoins]], [[amm]], [[securities-law]], [[prediction-markets]].

**Stage 12 · Stablecoins & DeFi Foundations**

**stablecoins** — ④ ③ · Why they dominate (~$311.6B; USDT ~59%, USDC ~24.5%); fiat-backed mechanics (mint/redeem, reserves in T-bills
and repo, attestations and audits: Circle's $71.9B reserves, Tether's KPMG audit), chains (Ethereum 47.6%, TRON 30.6%, Solana, Hyperliquid),
uses (payments, remittances, trading collateral, DeFi), the GENIUS Act (1:1 reserves, no interest; rules pending, effective by Jan 2027),
issuer economics (Circle's 3.5% reserve return), freezing power, stablecoin chains (Tempo, Arc, Plasma), bank-run risk (USDC/SVB 2023)
[facts-stablecoins]. *Formulas:* issuer income \(= \text{reserves} \times y\); the peg band from redemption costs; run arithmetic.
*Figures:* the mint/redeem arbitrage loop; supply by chain. *Demos:* main = peg-arbitrage simulator (fees, shocks → price path); inline:
issuer P&L. *Remi:* Harbor prices passes in USDC. *Links:* back [[why-crypto]], [[erc20]], [[launch-mechanisms]]; forward
[[stablecoin-designs]], [[defi-intro]], [[tron]], [[regulation]].

**stablecoin-designs** — ④ · Crypto-over-collateralised (DAI/USDS: vaults, collateral ratio, liquidations, stability fee, PSM, sUSDS),
synthetic delta-neutral (Ethena USDe: spot + short perps; funding risk; $0.65 on Binance on Oct 10, 2025; supply $14.8B → $4.9B),
algorithmic (Terra UST: reflexive mint/burn; $18.77B peak; May 2022), yield-bearing wrappers, 2025–26 failures (xUSD, deUSD, USR), the
stability / decentralisation / capital-efficiency trade-off [facts-stablecoins]. *Formulas:* collateral ratio and liquidation price;
delta-neutral P&L = funding + staking − costs; the death-spiral loop. *Figures:* CDP mechanics; the UST spiral. *Demos:* main = CDP vault
simulator (ETH path → liquidations, system health); inline: Ethena funding P&L or UST reflexivity toy. *Links:* back [[stablecoins]];
forward [[defi-intro]], [[lending]], [[perps]], [[defi-attacks]].

**defi-intro** — ④ ① · Open, composable financial contracts: swap, lend, derivatives, asset management; composability and its systemic
risk; TVL and its double counting; DeFi vs CeFi (custody, transparency, counterparty); aggregators; DEX share of spot at a record ~26%
(Sept 2026); flash loans as atomic composability [facts-dex-lending-perps]. *Formulas:* flash-loan atomicity (borrow, use, repay +
fee in one transaction); TVL double-count example. *Figures:* the DeFi stack; one composed transaction. *Demos:* main = compose a
transaction (swap → deposit → borrow) and watch an atomic revert when any step fails; inline: TVL double-counting toggle. *Links:* back
[[stablecoin-designs]]; forward [[amm]], [[lending]], [[oracles]], [[defi-attacks]].

**amm** — ④ · Order books vs AMMs; \(x \cdot y = k\); swap with fee; price impact and slippage; LP shares; arbitrage keeps the price
aligned; IL preview; the exact Uniswap v2 integer formula; `amountOutMin` and deadlines; other curves preview. HBR/USDC launch pool
(§0.2). *Formulas:* \(xy = k\); \(\Delta y = \dfrac{y\,\Delta x(1-f)}{x + \Delta x(1-f)}\); price impact; spot \(P = y/x\). *Figures:* the
hyperbola with Sam's swap; reserves before/after. *Demos:* main = AMM playground (HBR/USDC; both directions; impact; LP share); inline:
curve-shape explorer. *Remi:* Sam buys with 1,000 and with 10,000 USDC (numbers from api-defi). *Links:* back [[defi-intro]], [[erc20]];
forward [[concentrated-liquidity]], [[lp-economics]], [[mev]], [[oracles]].

**concentrated-liquidity** — ④ · Uniswap v3 ranges and ticks (\(1.0001^t\)), `sqrtPriceX96`, virtual reserves, capital efficiency,
range orders, fee tiers (0.01/0.05/0.3/1%); positions as NFTs; active management and JIT; v4: singleton, flash accounting, hooks, dynamic
fees; v4 volume passed v3 in 2026 [facts-dex-lending-perps]. *Formulas:* \(L = \sqrt{xy}\) in range; amounts from \(L\) and
\(\sqrt{P}\); tick ↔ price; efficiency \(1/(1 - (P_a/P_b)^{1/4})\). *Figures:* liquidity histogram across ticks; position value vs price.
*Demos:* main = v3 position designer (range, deposit → amounts, fee share, value curve); inline: tick ↔ price ↔ `sqrtPriceX96` converter
(exact BigInt). *Links:* back [[amm]]; forward [[lp-economics]], [[oracles]], [[intents]].

**oracles** — ② ④ · The oracle problem; push feeds (Chainlink: deviation + heartbeat), pull oracles (Pyth, Data Streams), DEX TWAPs
(v3 geometric mean via ticks), optimistic oracles (UMA), proof of reserve; aggregation by median; cost of manipulating spot vs TWAP;
freshness vs safety; failures (Mango 2022). *Formulas:* median; TWAP; the capital needed to move a CP pool's price by a factor; the
deviation/heartbeat rule. *Figures:* oracle architecture; manipulation vs TWAP window. *Demos:* main = oracle shoot-out under a
manipulation attack (spot vs TWAP vs median of sources); inline: deviation/heartbeat update simulator. *Links:* back [[amm]],
[[concentrated-liquidity]]; forward [[lending]], [[defi-attacks]], [[chainlink]], [[market-design]].

**lending** — ④ · Pooled lending (Aave v3/v4, Compound, Morpho Blue markets, Spark), utilisation, kinked rate models (e.g. Aave USDC:
optimal 94%, slopes 4.4%/10%), LTV vs liquidation threshold, health factor, liquidation (Aave close factor 50%/100% since v3.3, bonus),
bad debt, isolation/e-mode, looping; Aave v4 live Mar 2026; Morpho at a record size [facts-dex-lending-perps]. The DAO borrows 15,000 USDC
against 10 ETH. *Formulas:* \(\mathrm{HF} = \dfrac{\sum C_i \cdot \mathrm{LT}_i}{D}\); liquidation price; kinked rate; supply rate
\(= r_b \cdot U \cdot (1 - \text{rf})\). *Figures:* rate curve with kink; HF gauge vs price. *Demos:* main = position simulator
(collateral, borrow, ETH price → HF, liquidation); inline: rate-model explorer. *Links:* back [[oracles]], [[stablecoin-designs]];
forward [[defi-attacks]], [[perps]], [[restaking]], [[rwa]].

**Stage 13 · Advanced DeFi**

**lp-economics** — ④ · LP return = fees − IL/LVR; derive IL; LVR (σ²/8 per unit time); who profits (arbitrageurs), toxic vs uninformed
flow, JIT, fee-tier choice, IL amplification in narrow ranges, LVR-aware designs (CoW AMM, dynamic-fee hooks), evidence on LP profitability
(v3 study: fees $199.3M vs IL $260.1M) [facts-dex-lending-perps]. *Formulas:* \(\mathrm{IL}(r) = \dfrac{2\sqrt{r}}{1+r} - 1\);
\(\mathrm{LVR} = \tfrac{\sigma^2}{8} V\); break-even volume/TVL. *Figures:* LP vs HODL value; fee APR vs LVR crossover. *Demos:* main = LP
P&L on random price paths (fees vs LVR, seeded); inline: IL calculator. *Links:* back [[amm]], [[concentrated-liquidity]]; forward
[[perps]], [[mev]], [[intents]].

**perps** — ④ · Perpetual futures: no expiry, funding ties mark to index, leverage, initial/maintenance margin, liquidation, insurance
funds, ADL; on-chain designs: order books (Hyperliquid, Lighter, dYdX), oracle pools (GMX, Jupiter JLP); funding formulas (hourly on
Hyperliquid); the Oct 10–11, 2025 cascade; perp DEX share of futures [facts-dex-lending-perps, facts-networks]; link Options Path.
*Formulas:* P&L, liquidation price, funding payment and APR. *Figures:* the funding loop; the liquidation waterfall (margin → insurance →
ADL). *Demos:* main = perp position simulator (leverage, price path, funding → P&L, liquidation); inline: funding-rate calculator.
*Links:* back [[lending]], [[lp-economics]]; forward [[hyperliquid]], [[defi-attacks]], [[restaking]].

**restaking** — ④ ② · Where yield comes from: issuance + tips + MEV; LSTs (stETH rebasing vs wstETH shares; Lido ~22.6%; Lido v3
stVaults), LRTs, restaking (EigenLayer/“EigenCloud” slashing since Apr 2025, unique stake, AVSs), Symbiotic's pivot, shrunken LRTs, risks
(stacked slashing, depegs, exit queues, looping), staking ETFs; “if you can't see where the yield comes from, you are the yield”
[facts-staking-mev-intents]. *Formulas:* LST exchange rate; looped yield and its liquidation price; cost of corruption vs profit from
corruption. *Figures:* the yield stack; a restaking dependency graph. *Demos:* main = yield decomposer (inputs → real vs leverage vs
emissions; risk flags); inline: looping calculator. *Remi:* the DAO's treasury ETH: stake, restake or neither? *Links:* back
[[staking-economics]], [[lending]]; forward [[mev]], [[defi-attacks]], [[institutions]].

**mev** — ④ · Searchers, builders, relays; sandwiches (math), CEX–DEX arbitrage, liquidations, JIT; MEV-Boost (~92% of blocks; Titan ~54%
of builds), BuilderNet in TEEs, order-flow auctions (MEV Blocker 90% refunds, MEV-Share), private RPCs, encrypted mempools (EIP-8105 draft),
ePBS/FOCIL, Solana MEV (Jito; sandwiches), L2 spam [facts-staking-mev-intents]. *Formulas:* sandwich profit; optimal front-run within the
victim's slippage; optimal arbitrage size. *Figures:* the sandwich price path; the MEV supply chain. *Demos:* main = sandwich simulator
(Sam's 10,000 USDC buy, slippage tolerance → Mallory's profit, Sam's loss; toggle a private RPC; `_defi.sandwich`); inline: two-pool
arbitrage. *Links:* back [[tx-lifecycle]], [[amm]], [[lp-economics]]; forward [[intents]], [[defi-attacks]], [[ethereum-roadmap]].

**intents** — ④ · Sign the outcome, not the path; solvers compete: batch auctions (CoW Protocol, coincidence of wants), Dutch auctions
(UniswapX, 1inch Fusion), cross-chain intents (Across, ERC-7683, NEAR Intents ~$31B all-time); solver concentration and trust; MEV
protection; chain abstraction [facts-staking-mev-intents]. *Formulas:* uniform clearing price; Dutch price decay \(p(t)\); user surplus.
*Figures:* intent flow; a CoW match. *Demos:* main = batch-auction solver (orders → CoW matches + AMM residual, uniform price, surplus);
inline: Dutch-auction fill simulator. *Links:* back [[mev]]; forward [[defi-attacks]], [[bridges]], [[near]], [[agent-payments]].

**defi-attacks** — ④ ③ · Flash loans; oracle manipulation (spot-price oracles; Mango; bZx); flash-loan governance (Beanstalk $182M);
liquidation cascades and reflexivity (Oct 10, 2025); depeg contagion (USDC/SVB → DAI); rounding exploits (Balancer 2025); curator/vault
risk (xUSD, Resolv); circuit breakers and risk parameters [facts-defi-tokens, facts-dex-lending-perps]. *Formulas:* manipulation cost <
profit inequality; a cascade's forced-sell price impact. *Figures:* the flash-loan attack sequence; the cascade loop. *Demos:* main =
flash-loan lab (manipulate a CP-pool oracle to borrow against inflated collateral; toggle TWAP/Chainlink defence); inline: cascade
simulator. *Links:* back [[mev]], [[lending]], [[oracles]]; forward [[rwa]], [[governance]], [[threat-model]].

**rwa** — ④ · Tokenizing off-chain assets: legal wrapper, custodian, transfer agent, token (permissioned ERC-3643 vs open), NAV oracle;
treasuries/MMFs (BUIDL ~$2.29B, USYC ~$2.4B, BENJI), stocks (xStocks, Robinhood, Ondo; the SEC innovation exemption of Sept 17, 2026),
private credit, gold; trackers disagree ($38B vs $119B — distributed vs represented); rails (Canton, DTCC); risks (legal claim,
redemption gates, oracle) [facts-rwa-nft]; link RWA Path. *Formulas:* NAV per token; net yield; discount to NAV under a redemption gate.
*Figures:* the RWA stack; distributed vs represented. *Demos:* main = tokenized-fund simulator (NAV accrual, mint/redeem windows, secondary
discount); inline: tracker-scope toggle. *Remi:* the DAO parks idle USDC in a tokenized T-bill fund. *Links:* back [[lending]],
[[stablecoins]]; forward [[daos]], [[institutions]], [[securities-law]].

**Stage 14 · DAOs, Governance & Prediction Markets**

**daos** — ④ ③ · DAO = on-chain treasury + rules for decisions: Governor + Timelock + token votes; Snapshot + Safe; the proposal
lifecycle; delegation; real parameters (Uniswap: 1M UNI to propose, 40M quorum; Compound; Arbitrum's scaling quorum; Optimism's houses;
Lido dual governance); legal wrappers (DUNA) and the Ooki liability case [facts-governance-regulation]. `HarborGovernor` (OZ Governor with
the §0.2 parameters) — compiles. *Formulas:* quorum test; voting power from delegation checkpoints; end-to-end delay = delay + period +
timelock. *Figures:* proposal state machine; Harbor DAO architecture. *Demos:* main = proposal lifecycle simulator with Harbor's parameters;
inline: turnout vs quorum. *Links:* back [[token-features]], [[rwa]]; forward [[governance]], [[prediction-markets]], [[securities-law]].

**governance** — ④ · Token voting and plutocracy, delegation, quadratic voting (cost = votes²), quadratic funding (Gitcoin, CLR), conviction
voting, futarchy (MetaDAO; Optimism's experiment), optimistic governance, dual governance; attacks: flash-loan votes (Beanstalk), vote
buying and bribes, low-turnout capture (Compound 2024), governance-extractable value; defences (snapshot at proposal time, timelocks,
vetoes) [facts-governance-regulation]. *Formulas:* QV cost; QF match \((\sum_i \sqrt{c_i})^2 - \sum_i c_i\); flash-loan vote cost.
*Figures:* QF matching bars; the Beanstalk timeline. *Demos:* main = QV/QF simulator (projects and donors → matching; Sybil split attack);
inline: flash-loan vote vs snapshot defence. *Links:* back [[daos]], [[airdrops]]; forward [[prediction-markets]], [[market-design]],
[[proof-of-personhood]].

**prediction-markets** — ④ · A YES share pays $1 if the event happens; price ≈ probability; information aggregation; Polymarket (CLOB,
UMA resolution, pUSD collateral) and Kalshi (CFTC-regulated DCM); valuations and volumes (note Kalshi counts contracts at $1 — not
comparable to others); accuracy evidence; regulation fights (states vs CFTC; circuits split on sports); insider-trading enforcement
[facts-governance-regulation]. *Formulas:* implied probability, overround normalisation, expected value, Kelly fraction, Brier score.
*Figures:* order book → implied probability; payoff of a YES share. *Demos:* main = trade the Harbor Cup market (order book, YES/NO,
P&L at resolution, Kelly sizing); inline: calibration/Brier game. *Links:* back [[governance]]; forward [[market-design]], [[regulation]],
[[ai-x-crypto]].

**market-design** — ④ · Market makers for thin markets: LMSR (cost function, prices = softmax, bounded loss \(b \ln n\)), Gnosis FPMM,
CLOBs; choosing \(b\); resolution: UMA's optimistic oracle (bond, 2-hour challenge window, token-holder vote) and famous disputes;
ambiguity and manipulation; combinatorial markets; futarchy link. *Formulas:* \(C(\mathbf{q}) = b \ln \sum_i e^{q_i/b}\); prices; trade
cost; max loss; FPMM invariant. *Figures:* LMSR price response; the dispute flow. *Demos:* main = LMSR market maker (\(b\), trades →
prices, subsidy used; `_defi.lmsr*`); inline: optimistic-oracle dispute game (bond economics). *Links:* back [[prediction-markets]],
[[oracles]]; forward [[l1-design-space]], [[ai-x-crypto]], [[governance]].

### Tier 6 · Multichain — Other Chains & Interoperability

Every network lesson follows the same shape so the reader can compare: **the problem it set out to solve → the design (consensus,
execution, state, fees) → the token and its economics → what runs on it today (dated) → trade-offs and criticisms, with the strongest
defence → how Harbor might use it.** Use `facts-l1s.md` and `facts-networks.md`; never quote prices as forecasts.

**Stage 15 · Other L1 Designs**

**l1-design-space** — ② ① · The axes: state model (UTXO / account / object), execution (sequential; parallel with declared access like
Sealevel; optimistic parallel like Block-STM), consensus family (Nakamoto; BFT — Tendermint, HotStuff; DAG-based — Narwhal/Bullshark,
Mysticeti) and finality, fee markets (global vs local), monolithic vs modular, VM choice (EVM, SVM, MoveVM, WASM), hardware and validator
counts; Bitcoin as the reference design (link Satoshi Path). *Formulas:* Amdahl-style speedup with a conflict rate; message complexity
\(O(n^2)\) vs \(O(n)\). *Figures:* the design-space matrix with chains placed; parallel execution with conflicts. *Demos:* main = parallel
execution simulator (conflict rate → speedup: sequential vs declared vs optimistic); inline: global vs local fee market under a hot spot.
*Links:* back [[consensus-problem]], [[scaling-problem]], [[market-design]]; forward [[solana]], [[move-chains]], [[parallel-evms]],
[[appchains]].

**solana** — ② ① · Accounts model (stateless programs, data accounts), Proof of History, Tower BFT → Alpenglow (Votor/Rotor; status as of
Sept 2026 per facts: testnet/devnet, mainnet expected Oct 2026 — say so), Turbine, Gulf Stream (no public mempool), Sealevel, slots now
250 ms (SIMD-0525), epochs of 432,000 slots, block limit 100M CU, fees (5,000 lamports/signature, half burned; priority fees 100% to
validators), local fee markets, clients (Agave, Frankendancer/Firedancer ~15% of stake), 687 validators and the Nakamoto coefficient,
outage history and uptime since Feb 2024, hardware demands; stablecoins ~$17.5B, DEX volume leader [facts-l1s, facts-stablecoins].
*Formulas:* fee = signatures × 5,000 lamports + CU × CU price; slots per second; current vs Alpenglow finality. *Figures:* the pipeline
(Gulf Stream → leader → Turbine → validators); Ethereum vs Solana state model. *Demos:* main = fee & compute-unit calculator + leader
schedule; inline: Sealevel scheduler (transactions with account locks → parallel batches). *Links:* back [[l1-design-space]], [[pow-pos]];
forward [[solana-programs]], [[parallel-evms]], [[choosing-a-chain]], [[hyperliquid]].

**solana-programs** — ① · Accounts (lamports, owner, data, executable), rent exemption (cut in Sept 2026: a 165-byte token account needs
1,488,440 lamports — facts), programs (Rust, Anchor), instructions (program id, account metas with signer/writable flags, data),
transactions, PDAs (seeds + bump; off the ed25519 curve so no key exists), CPIs, SPL Token and Token-2022 (extensions: transfer hooks,
confidential transfers — status per facts), associated token accounts; HBR on Solana via Token-2022; ERC-20 (one contract, a balance
mapping) vs SPL (one program, a mint account + one token account per holder). A small Anchor program (say “simplified”). *Formulas:* rent
\(= (128 + \text{bytes}) \times \text{rate} \times 2\); \(\Pr[\text{a hash is off-curve}] \approx \tfrac12\), so the expected number of
bumps tried ≈ 2. *Figures:* the Solana token model (mint, token accounts, ATA PDA); instruction anatomy. *Demos:* main = PDA and ATA
finder (real ed25519 off-curve check, bumps tried; Remi's ATA; `findProgramAddress`, `associatedTokenAddress`); inline: rent calculator
(old vs new rate). *Links:* back [[solana]], [[erc20]]; forward [[move-chains]], [[bridges]], [[choosing-a-chain]].

**move-chains** — ① ③ · Move: resources as linear types (abilities copy, drop, store, key), modules; Sui's object model (owned vs shared
objects, fast path, Mysticeti, zkLogin), Aptos (Block-STM, accounts holding resources); which Solidity bug classes Move rules out and which
it doesn't (Cetus, May 2025: an overflow check in a math library, $223M; the validator freeze controversy); Sui outages in 2026; ecosystem
state [facts-l1s]. A short Move coin module. *Formulas:* Block-STM re-executions vs conflict rate; owned-object latency vs consensus path.
*Figures:* balance-mapping vs resource model; owned vs shared object paths. *Demos:* main = resource-safety playground (try to copy or
drop a coin in a Move-like checker → rejected with the reason); inline: Block-STM simulation. *Links:* back [[solana-programs]],
[[vulnerabilities]]; forward [[parallel-evms]], [[appchains]], [[hack-casebook]].

**parallel-evms** — ① · Making the EVM fast: Monad (optimistic parallel execution, MonadBFT, deferred execution, MonadDB; mainnet Nov 24,
2025; ~0.3 s blocks), MegaETH (real-time blocks, specialised sequencer), Sei (EVM-only), HyperEVM, Base Flashblocks (200 ms), faster
clients, block-level access lists (EIP-7928, Glamsterdam) for L1 parallelism; limits: hot state, storage I/O, hardware
[facts-scaling-interop, facts-ethereum]. *Formulas:* speedup under conflicts; latency budget per block. *Figures:* sequential vs
optimistic parallel timeline; execution/consensus pipelining. *Demos:* main = optimistic parallel executor (hot-spot share →
re-executions, throughput); inline: access-list prefetch benefit. *Links:* back [[move-chains]], [[evm]], [[scaling-problem]]; forward
[[appchains]], [[hyperliquid]], [[choosing-a-chain]].

**appchains** — ② ① · Sovereign app-chains: Cosmos SDK + CometBFT (instant finality), IBC (light-client messaging; IBC to Ethereum since
2025), the end of Interchain Security and the Cosmos Hub events of Sept 2026 (use the facts exactly), dYdX v4; Polkadot (relay chain →
coretime, elastic scaling, DOT 2.1B cap, Hub migration, JAM not on mainnet); Avalanche L1s; OP/Orbit app-rollups; sovereign rollups on
Celestia; the trade-off triangle (sovereignty, shared security, liquidity) [facts-l1s]. *Formulas:* light-client verification cost per
header; cost to attack a small app-chain vs a shared-security chain. *Figures:* an IBC packet's life; security models compared.
*Demos:* main = app-chain vs L2 vs contract decision tool; inline: IBC packet stepper (send → commit → relay → proof → acknowledge).
*Links:* back [[parallel-evms]], [[data-availability]]; forward [[other-networks]], [[bridges]], [[choosing-a-chain]].

**Stage 16 · A Tour of the Major Networks**

**xrp-ledger** — ② ④ · The XRP Ledger: consensus with Unique Node Lists (80% supermajority), ledgers every ~3–5 s, no mining or staking,
validators; reserves (base/owner), fees burned (min 10 drops), 100B XRP and Ripple's escrow; native DEX + AMM (XLS-30), payments and
path-finding, escrow, payment channels, trust lines and issued tokens, Multi-Purpose Tokens, credentials; RLUSD; the EVM sidechain; the
SEC v. Ripple outcome; spot XRP ETFs; criticisms (UNL concentration, Ripple's holdings) and defences [facts-networks].
*Formulas:* consensus thresholds 50% → 80%; reserve cost of holding \(k\) trust lines; fee burn per year. *Figures:* UNL overlap and
consensus rounds; a cross-currency payment path through the DEX. *Demos:* main = XRPL consensus round simulator (UNL overlap, thresholds);
inline: reserve calculator. *Links:* back [[consensus-problem]], [[stablecoins]]; forward [[tron]], [[bridges]], [[institutions]].

**tron** — ④ ③ · DPoS with 27 Super Representatives, 3 s blocks, bandwidth and energy (stake TRX for resources; energy for a USDT
transfer; burning TRX when you lack energy), USDT on TRON (~$92.5B, about half of all USDT) and why it won (low cost, exchange support,
emerging markets), TVM (EVM-compatible), the T3 Financial Crime Unit freezes, TRON Inc., criticisms (centralisation, illicit-finance use)
vs usage reality [facts-networks, facts-stablecoins]. *Formulas:* energy cost of a USDT transfer in TRX; SR voting share; fee comparison.
*Figures:* the resource model; USDT by chain. *Demos:* main = USDT transfer cost comparison (TRON energy vs Ethereum L1 vs Base vs Solana,
dated inputs); inline: DPoS votes → SR set. *Links:* back [[xrp-ledger]], [[stablecoins]]; forward [[hyperliquid]], [[other-networks]],
[[regulation]].

**hyperliquid** — ④ ② · A chain built for one exchange: HyperBFT, HyperCore (on-chain order book for perps and spot), HyperEVM (dual
blocks), CoreWriter; HLP vault; Assistance Fund buybacks; HYPE (genesis airdrop Nov 2024); HIP-1/2/3 (builder-deployed perps with a stake);
USDH; hourly funding formula; incidents (JELLY, Oct 10, 2025 ADL); ~$7.7B stablecoins on the L1; trade-offs (validator set, bridge,
centralisation critiques) and competitors [facts-networks, facts-dex-lending-perps]. *Formulas:* funding
\(F = P + \operatorname{clamp}(0.01\% - P, \pm 0.05\%)\) per 8 h paid hourly; HLP P&L; buyback yield. *Figures:* HyperCore/HyperEVM
architecture; order matching. *Demos:* main = on-chain order book (limit orders, matching, funding; simulated); inline: ADL ranking.
*Links:* back [[perps]], [[value-accrual]], [[tron]]; forward [[chainlink]], [[bridges]], [[choosing-a-chain]].

**chainlink** — ② ④ · Oracle networks: DONs, Off-Chain Reporting (one aggregated report per round), price feeds (deviation + heartbeat),
Data Streams (pull), Proof of Reserve, VRF, Automation, Functions, CCIP (cross-chain messaging with a risk-management network; CCT tokens),
the Chainlink Runtime Environment, compliance engine; institutional work (SWIFT, DTCC, government data on-chain); LINK staking and the
Reserve; competitors (Pyth, RedStone, Chronicle, UMA); the trust model [facts-networks]. *Formulas:* OCR quorum and median; feed update
rule; cost of corrupting a DON vs value secured. *Figures:* DON aggregation; a CCIP message path. *Demos:* main = DON aggregation
simulator (nodes, faulty values → median report); inline: VRF-based fair boat reveal. *Links:* back [[oracles]], [[commitments]],
[[hyperliquid]]; forward [[near]], [[bridges]], [[rwa]].

**near** — ② ③ · Nightshade sharding (stateless validation), ~600 ms blocks and ~1.2 s finality, named accounts and access keys
(full-access vs function-call keys with allowances), storage staking, 30% of gas to contract developers, chain signatures (an MPC network
signs for other chains), NEAR Intents (volumes), chain abstraction, NEAR AI (private inference), inflation changes, Aurora
[facts-networks, facts-staking-mev-intents]. *Formulas:* storage-staking cost; t-of-n threshold; sharded throughput. *Figures:* chain
signatures (NEAR account → MPC → a Bitcoin transaction); sharded state. *Demos:* main = access keys and allowances simulator; inline:
threshold signing toy (Shamir from `_eth`). *Links:* back [[chainlink]], [[intents]]; forward [[other-networks]], [[bridges]],
[[agent-payments]].

**other-networks** — ① · A consistent card per network: BNB Chain (PoSA, 0.45 s blocks), TON (Telegram distribution, sharding, ~400 ms
blocks), Avalanche (Snow consensus, L1s, 2026 upgrade), Cardano (eUTXO, Ouroboros, on-chain governance, 2026 hard fork), Stellar
(payments), stablecoin chains (Tempo, Arc, Plasma), Bitcoin in DeFi (wrapped BTC, Babylon, BitVM bridges); a checklist to evaluate any
chain [facts-l1s, facts-stablecoins]. *Formulas:* a weighted scorecard; Nakamoto coefficient. *Figures:* card grid; evaluation radar.
*Demos:* main = chain scorecard (dated metrics from the facts; adjustable weights); inline: Nakamoto coefficient calculator. *Links:* back
[[near]], [[appchains]]; forward [[bridges]], [[choosing-a-chain]], [[zk-intuition]].

**bridges** — ② ③ · Lock-and-mint, burn-and-mint (CCTP), liquidity networks, intent-based bridges (Across), messaging layers (LayerZero
DVNs, Wormhole guardians, CCIP), light-client and ZK bridges, IBC; the trust spectrum; hacks (Ronin, Wormhole, Nomad, BNB Bridge,
Multichain; 2026: KelpDAO via a single LayerZero verifier, Liquid Network; 44 bridge incidents / $747M so far in 2026 per DefiLlama);
wrapped-asset risk; Ethereum interop work (ERC-7683, ERC-7930, OIF); bridging HBR (burn-and-mint / OFT / CCT) [facts-scaling-interop].
*Formulas:* committee compromise probability; security ≤ min(chain A, chain B, bridge); value at risk vs cost of corruption. *Figures:*
the design spectrum; lock-and-mint with its trust boundary. *Demos:* main = bridge risk lab (design, committee size, threshold → attack
cost vs TVL); inline: wrapped-token backing check. *Links:* back [[other-networks]], [[optimistic-rollups]], [[hack-casebook]]; forward
[[zk-intuition]], [[zk-apps]], [[choosing-a-chain]], [[threat-model]].

### Tier 7 · Frontier — ZK, Privacy & AI

**Stage 17 · Zero-Knowledge Proofs**

**zk-intuition** — ② · What a proof shows (knowledge of a secret; correctness of a computation) without revealing; completeness,
soundness, zero-knowledge; interactive proofs (the cave, the colour-blind friend), Schnorr identification (real), Fiat–Shamir; succinctness
vs zero-knowledge (most “ZK rollups” use succinctness, not privacy); where ZK is used. Harbor: prove a player owns a boat without saying
which wallet. *Formulas:* soundness error \(2^{-k}\); \(sG = R + cP\); \(c = H(R \,\|\, P \,\|\, m)\). *Figures:* the cave protocol;
prover/verifier roles. *Demos:* main = Schnorr protocol with real secp256k1 (honest vs cheating prover over \(k\) rounds); inline: cave
simulator. *Links:* back [[commitments]], [[signatures]], [[zk-rollups]]; forward [[circuits]], [[snarks-starks]], [[zk-apps]], [[zcash]].

**circuits** — ② · Arithmetisation: programs → equations over \(\mathbb{F}_p\); R1CS \((A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}\);
flattening \(x^3 + x + 5 = 35\) (Vitalik's example; witness \([1, 3, 35, 9, 27, 30]\)); QAP by Lagrange interpolation and divisibility by
\(Z(x)\); PLONKish gates and copy constraints; lookups; languages (Circom, Noir, Halo2); under-constrained circuits (the classic bug);
field wrap-around gotchas [api-zk]. *Formulas:* R1CS; \(A(x)B(x) - C(x) = H(x)Z(x)\) (over \(\mathbb{F}_{97}\): \(H = 72x^2 + 44x + 61\));
PLONK gate \(q_L a + q_R b + q_O c + q_M ab + q_C = 0\). *Figures:* flattening into gates; the R1CS matrices. *Demos:* main = R1CS/QAP
workbench (`cubicR1CS`, `qapCheck`; change the witness → failing constraint, nonzero remainder); inline: under-constrained circuit demo.
*Links:* back [[zk-intuition]]; forward [[snarks-starks]], [[zkvms]], [[zk-apps]].

**snarks-starks** — ② · From constraints to succinct proofs: polynomial commitments (KZG: trusted setup, pairings, 48-byte commitments;
FRI: hashes, transparent), Schwartz–Zippel, Fiat–Shamir; Groth16 (~200–260 bytes, ~200k+ gas), PLONK (universal setup), STARKs (bigger
proofs, plausibly post-quantum), recursion; trusted-setup ceremonies (Ethereum's KZG ceremony); proof sizes and verification costs
[facts-frontier, api-zk]. *Formulas:* \(\Pr[\text{fooled}] \le d/|\mathbb{F}|\) (degree \(10^6\) over BN254 ≈ \(2^{-233.7}\)); FRI folding
\(f(x) = f_e(x^2) + x f_o(x^2) \to f_e + \beta f_o\); security bits. *Figures:* SNARK vs STARK; FRI layers 7 → 3 → 1 → 0. *Demos:* main =
FRI folding (honest vs degree cheater) + a random-point equality test; inline: proof size / verify gas chart. *Links:* back [[circuits]],
[[data-availability]]; forward [[zkvms]], [[zk-apps]], [[open-problems]].

**zkvms** — ② · Proving arbitrary programs: RISC-V zkVMs (SP1, RISC Zero, Jolt, ZisK, Airbender), precompiles, continuations, recursion;
GPU proving costs; real-time proving of Ethereum blocks (< 10–12 s on ~16 GPUs); Ethproofs; the EF's L1 zkEVM plan and the 128-bit
security push; prover markets; bugs and formal verification [facts-frontier, facts-scaling-interop]. *Formulas:* cycles per block →
GPUs needed for a latency target; cost per proof. *Figures:* program → trace → constraints → proof → verifier; real-time proving
timeline. *Demos:* main = real-time proving budget (gas → cycles → GPUs, cost); inline: recursion aggregation tree. *Links:* back
[[snarks-starks]], [[zk-rollups]]; forward [[zk-apps]], [[verifiable-ai]], [[open-problems]].

**zk-apps** — ② ③ · Identity (zkPassport, Self, Google's ZK age proofs, EU digital identity), zkEmail, zkTLS (TLSNotary, Reclaim),
coprocessors (Axiom, Brevis), ZK light clients and bridges, private voting (MACI), proof of reserves; nullifiers for one-person-one-action;
limits (trust in issuers, circuit bugs, UX) [facts-frontier]. Harbor: age ≥ 18 and boat ownership without revealing the wallet.
*Formulas:* app-scoped nullifier \(\text{nf} = H(\mathsf{sk} \,\|\, \text{appId})\); proof cost vs gas. *Figures:* credential → proof →
verifier contract; zkTLS flow. *Demos:* main = selective disclosure (a Merkle-committed credential; reveal only “age ≥ 18”; the proof
step is simulated and labelled, the Merkle inclusion is real); inline: nullifier double-use check. *Links:* back [[zkvms]],
[[merkle-trees]]; forward [[privacy-problem]], [[proof-of-personhood]], [[zcash]].

**Stage 18 · Privacy**

**privacy-problem** — ③ · Everything is public: balances, histories, counterparties; chain-analysis heuristics (common input, change
detection, timing, amounts, exchange KYC); risks (doxxing, physical “wrench” attacks, business confidentiality, payroll); privacy vs
anonymity vs confidentiality; the design space (mixers, shielded pools, stealth addresses, FHE, TEEs, ZK). *Formulas:* anonymity-set
entropy \(\log_2 n\); linkage probability under heuristics. *Figures:* a clustered transaction graph; the privacy design space.
*Demos:* main = chain-analysis game (link Sam's wallets on a toy graph); inline: anonymity-set entropy. *Links:* back [[zk-apps]],
[[why-crypto]]; forward [[zcash]], [[ethereum-privacy]], [[privacy-law]].

**zcash** — ③ ② · History (Zerocash 2014; launch 2016); transparent vs shielded pools (Sprout, Sapling, Orchard); notes, note
commitments in a Merkle tree, nullifiers (spend without revealing which note), value balance, the zk-SNARK that proves it; Halo 2 (no
trusted setup, NU5 2022); viewing keys and unified addresses; supply 21M, 75 s blocks, halving Nov 2024; shielded-supply growth, Zashi,
NU6/NU7 plans, delistings and the EU AMLR 2027 [facts-networks]. *Formulas:* \(\text{cm} = H(v \,\|\, \mathsf{pk} \,\|\, \rho \,\|\, r)\);
\(\text{nf} = H(\mathsf{nsk} \,\|\, \rho)\); \(\sum v_{\text{in}} = \sum v_{\text{out}} + \text{fee}\). *Figures:* what the chain sees vs what is
hidden; a note's lifecycle. *Demos:* main = shielded-pool toy (`_zk.shieldedPool`: deposit, spend, double-spend rejected; public vs hidden
view); inline: nullifier derivation. *Links:* back [[privacy-problem]], [[zk-intuition]], [[commitments]]; forward [[ethereum-privacy]],
[[confidential-compute]], [[privacy-law]].

**ethereum-privacy** — ③ · Tornado Cash's mechanism (deposit commitment, Merkle tree, withdrawal proof, nullifier hash), sanctions and
delisting; Privacy Pools (association sets); Railgun; Aztec (private L2; status per facts); stealth addresses (ERC-5564 + ERC-6538
registry); the EF's Kohaku roadmap; plasma-style privacy [facts-frontier]. *Formulas:* \(\text{commitment} = H(\text{nullifier} \,\|\,
\text{secret})\); stealth derivation \(P_{\text{stealth}} = K_{\text{spend}} + H(r K_{\text{view}})\,G\). *Figures:* the mixer flow;
stealth derivation. *Demos:* main = stealth addresses with real secp256k1 (Sam's meta-address; Remi pays; Sam scans with the view tag;
`stealthSend`/`stealthScan`); inline: fixed-denomination mixer toy with its anonymity set. *Links:* back [[zcash]]; forward
[[confidential-compute]], [[privacy-law]], [[zk-apps]].

**confidential-compute** — ② · Computing on secrets: FHE (compute on ciphertexts; Zama fhEVM; performance), MPC (secret sharing,
threshold signatures, MPC wallets), TEEs (Intel TDX, AMD SEV-SNP, NVIDIA confidential GPUs; remote attestation; 2025 attacks), garbled
circuits; trust and speed compared; uses (confidential tokens, sealed-bid auctions, private order flow in BuilderNet, private AI
inference) [facts-frontier]. *Formulas:* Shamir threshold reconstruction; FHE noise-budget intuition; MPC communication cost.
*Figures:* FHE vs MPC vs TEE trust diagram; threshold signing. *Demos:* main = threshold secret sharing (real Shamir from `_eth`); inline:
additive homomorphism (Pedersen sums). *Links:* back [[ethereum-privacy]], [[commitments]]; forward [[privacy-law]], [[verifiable-ai]],
[[mev]].

**privacy-law** — ③ ④ · Tornado Cash sanctions (Aug 2022) → Van Loon v. Treasury (5th Cir., Nov 2024) → delisting (Mar 2025); Roman
Storm (convicted Aug 2025 only of conspiracy to operate an unlicensed money-transmitting business; hung jury on the rest; not sentenced;
a retrial on the remaining counts has been scheduled — the two fact sheets give different dates, so say “a retrial is scheduled, not
yet held as of Sept 2026” without a date); Pertsev; Samourai; EU AMLR (2027); the travel rule; selective-disclosure designs (viewing keys,
association sets, proofs of innocence); both sides argued fairly [facts-governance-regulation]. *Formulas:* association-set exclusion
(a withdrawal proves membership in an approved subset of size \(m\) of \(n\)). *Figures:* the case timeline; the disclosure spectrum.
*Demos:* main = compliance-design lab (choose mechanisms → privacy vs compliance trade-off); inline: association-set Merkle membership.
*Links:* back [[ethereum-privacy]], [[zcash]]; forward [[regulation]], [[ai-x-crypto]], [[securities-law]].

**Stage 19 · Crypto × AI: The New Economy**

**ai-x-crypto** — ③ ④ · Why agents need chains: no bank accounts, keys as authority, programmable limits, micropayments, verifiable
identity and reputation; what is real vs hype (agent tokens); Harbor's harbourmaster agent; link Agent Path (the deep course)
[facts-frontier]. *Formulas:* card fee vs on-chain per-call cost; an agent's daily budget. *Figures:* agent + wallet + policy + service;
hype vs real map. *Demos:* main = agent budget/policy simulator (limits, allow-list → which requests pass); inline: micropayment fee
comparison. *Links:* back [[account-abstraction]], [[stablecoins]], [[prediction-markets]]; forward [[agent-payments]], [[verifiable-ai]],
[[proof-of-personhood]].

**agent-payments** — ③ ④ · x402 (HTTP 402, the quote header, EIP-3009 authorisation, facilitators), stablecoins as agent money,
ERC-8004 (identity / reputation / validation registries), AP2 mandates, ACP, card-network agent programmes, smart accounts with session
keys; adoption numbers per facts; link Agent Path [facts-frontier]. *Formulas:* USDC base units; card vs x402 fees; batch settlement
amortisation. *Figures:* the x402 sequence; the agent wallet's policy layers. *Demos:* main = x402 payment builder (real EIP-3009 typed
data + signature with a teaching key); inline: spending-policy checker. *Links:* back [[ai-x-crypto]], [[account-abstraction]]; forward
[[verifiable-ai]], [[new-economy]].

**verifiable-ai** — ② · ZKML (EZKL; overhead), optimistic ML (fraud proofs), TEE inference (NEAR AI, Phala), decentralised compute
(io.net, Akash, Render), decentralised training (Prime Intellect, Nous, Gensyn), Bittensor (subnets, dTAO, halving) and incentive gaming;
production vs research [facts-frontier]. *Formulas:* ZK overhead factor; spot-check detection \(1 - (1-q)^m\); challenge economics.
*Figures:* the verification ladder (reputation → TEE → optimistic → ZK); a compute marketplace. *Demos:* main = verification strategy
chooser (model size, value at stake → method and cost); inline: spot-check probability. *Links:* back [[agent-payments]], [[zkvms]],
[[confidential-compute]]; forward [[depin]], [[new-economy]].

**depin** — ④ · Token-incentivised physical networks (Helium, Hivemapper, DIMO, Render, Filecoin, Akash); the flywheel (subsidise supply,
hope for demand); revenue vs emissions; proof of coverage / useful work; burn-and-mint equilibrium [facts-frontier]. *Formulas:* BME
equilibrium; subsidy ratio = emissions value / revenue; payback period. *Figures:* the flywheel; the BME loop. *Demos:* main = DePIN
economy simulator (emissions, demand growth → coverage, revenue, subsidy ratio — no price forecasts); inline: proof-of-coverage challenge.
*Links:* back [[verifiable-ai]], [[value-accrual]]; forward [[proof-of-personhood]], [[new-economy]].

**proof-of-personhood** — ③ · Bots vs humans: biometrics (World ID / Orb), social graphs, passport ZK proofs (zkPassport, Self),
attestation stamps (Human Passport), staking/cost; privacy trade-offs; uniqueness via scoped nullifiers; error rates; centralisation
concerns; uses (airdrops, quadratic funding, governance, a bot-free Harbor Cup) [facts-frontier]. *Formulas:* app-scoped nullifier;
Sybil cost; false-accept/false-reject rates. *Figures:* approaches matrix; nullifier scoping (same person, unlinkable across apps).
*Demos:* main = Sybil-defence simulator (mix of defences → Sybil cost, humans wrongly excluded); inline: nullifier scoping demo.
*Links:* back [[depin]], [[airdrops]], [[zk-apps]]; forward [[new-economy]], [[governance]], [[regulation]].

**new-economy** — ③ ④ · Synthesis: stablecoins as internet dollars, tokenized assets, agents as economic actors, prediction markets as
information engines, ownership economies (players own items, creators own audiences), DAOs coordinating capital; frictions (UX, law,
security, speculation); 2030 scenarios with evidence and counter-evidence; Harbor as a microcosm. *Formulas:* take-rate comparison
(platform 30% vs protocol ~1–3% on Harbor's revenue); Metcalfe critique. *Figures:* the on-chain economy map; old vs new value flow.
*Demos:* main = take-rate calculator for Harbor; inline: scenario explorer with dated sources. *Links:* back [[proof-of-personhood]],
[[agent-payments]], [[rwa]]; forward [[regulation]], [[institutions]], [[capstone]].

### Tier 8 · Mastery — Regulation, Design & Capstone

**Stage 20 · Regulation & Institutions**

**regulation** — ④ · The map as of Sept 2026 [facts-governance-regulation]: US — GENIUS Act (law July 2025; rules pending; effective by
Jan 18, 2027 at the latest), CLARITY (passed the House July 2025; failed Senate cloture 49–50 on Sept 15, 2026 — not law), SEC under
Atkins (Project Crypto; the Mar 2026 interpretive release; “Regulation Crypto Assets” proposed Aug 2026; the innovation exemption for
tokenized stocks Sept 2026), CFTC (spot crypto on DCMs; prediction-market rule proposed); tax reporting; EU (MiCA fully in force after
the transition ended July 1, 2026; DAC8; AMLR 2027); UK (regime from Oct 25, 2027); Hong Kong (first stablecoin licences Apr 2026);
Singapore; Japan (moving crypto under securities law); AML and the travel rule. What a builder must think about. Not legal advice.
*Formulas:* gentle: a compliance-cost vs market-access comparison, or none (`noformula: true`). *Figures:* the global map by topic; the US
agency map. *Demos:* main = jurisdiction checker for Harbor (activities × places → which regimes apply, dated); inline: policy timeline.
*Links:* back [[privacy-law]], [[stablecoins]], [[prediction-markets]]; forward [[securities-law]], [[institutions]], [[capstone]].

**securities-law** — ④ · Howey (investment of money, common enterprise, expectation of profits, efforts of others) applied to tokens:
SEC v. Ripple (2023 programmatic vs institutional sales; final resolution 2025), Telegram, LBRY; the SEC's 2026 thinking (most crypto
assets not securities; investment contracts can end; the proposed exemptions: $5M over 4 years and $75M per 12 months; safe harbor —
proposal only); MiCA white papers; designing Harbor's launch (working utility at launch, no profit promises, disclosures, geography);
airdrops and points. Not legal advice. *Formulas:* `noformula: true` is acceptable; if used, the exemption-limit arithmetic.
*Figures:* the Howey decision flow; Harbor's compliance path. *Demos:* main = Howey analyser for Harbor launch variants (educational);
inline: exemption-limit calculator. *Links:* back [[regulation]], [[token-types]], [[launch-mechanisms]]; forward [[institutions]],
[[capstone]].

**institutions** — ④ · Spot ETFs (BTC Jan 2024, ETH Jul 2024; staking ETFs such as ETHB since Feb 2026; SOL/XRP ETFs 2025), generic
listing standards, custodians, treasury companies (ETH: BitMine, SharpLink; mNAV compression — link Finance Path), banks (JPMorgan
Kinexys, OCC charters for Circle and others), payments companies (Visa, Stripe/Tempo), tokenized funds; what institutional flows do to
market structure and to decentralisation (e.g. Lido, custodians' stake) [facts-governance-regulation, facts-staking-mev-intents,
facts-rwa-nft]. *Formulas:* \(\text{mNAV} = \dfrac{\text{market cap}}{\text{holdings} \times P}\); ETF premium/discount; basis-trade return.
*Figures:* the institutional stack; ETF creation/redemption. *Demos:* main = treasury-company mNAV simulator (holdings, shares, issuance →
mNAV, holdings per share); inline: ETF creation/redemption arbitrage. *Links:* back [[securities-law]], [[rwa]], [[restaking]]; forward
[[design-method]], [[capstone]].

**Stage 21 · System Design & Capstone**

**design-method** — ①②③④ · A repeatable method: requirements → actors and assets → trust assumptions (who can censor, steal, freeze,
upgrade, halt) → on-chain/off-chain split → chain → contracts and upgrade policy → incentives and tokenomics → threat model → operations
and compliance → metrics. Applied to Harbor. *Formulas:* for each trust point, value at risk vs cost of corruption; the smallest trust
surface. *Figures:* the design canvas; Harbor's trust-boundary map. *Demos:* main = design canvas tool (fill components → trust summary,
red flags); inline: what-can-go-wrong per component. *Links:* back [[institutions]], [[bridges]], [[opsec]]; forward [[choosing-a-chain]],
[[threat-model]], [[capstone]].

**choosing-a-chain** — ② ④ · Criteria: security model (L1, L2 stage, own validator set), cost, latency and finality, users and liquidity,
tooling and talent, EVM compatibility, composability, regulatory posture, decentralisation, roadmap risk; Ethereum L1 vs Base/Arbitrum vs
Solana vs an app-chain vs Hyperliquid; single-chain vs multichain (bridging HBR); Harbor's decision and why. *Formulas:* weighted score;
monthly cost per active player under each chain. *Figures:* decision matrix; the cost/latency/security triangle. *Demos:* main = chain
chooser (weights → ranking with dated facts); inline: monthly-cost calculator. *Links:* back [[design-method]], [[l2-landscape]],
[[solana]]; forward [[threat-model]], [[capstone]].

**threat-model** — ③ · A method (assets, entry points, adversaries, attack trees, mitigations, residual risk) for dApps: Mallory as
phisher, MEV bot, oracle manipulator, governance attacker, insider, state actor; attack trees for HBR, Boats, the pool, the DAO, the front
end and the keys; monitoring and an incident plan. *Formulas:* risk = likelihood × impact; cheapest attack path = min over the tree.
*Figures:* Harbor's attack tree; defence in depth. *Demos:* main = attack-tree calculator (costs on leaves → cheapest path; apply
mitigations); inline: incident-response drill. *Links:* back [[choosing-a-chain]], [[hack-casebook]], [[opsec]]; forward [[capstone]],
[[cheat-sheet]].

**capstone** — ①②③④ · Launch Harbor end to end, each step producing an artefact with the course's numbers: wallet and keys; HBR code
(recap) and tests; deployment address; Boats collection; tokenomics table; airdrop root; HBR/USDC pool and its price; DAO parameters and
timelock; treasury policy (stablecoins, T-bill tokens, staking or not); chain choice; security plan; compliance path; the harbourmaster
agent; privacy features; launch-day checklist and what to monitor after launch; exercises (fork it for your own project). *Formulas:* the
recap card (FDV, \(xy = k\), HF, quorum, fees). *Figures:* the launch timeline; the full system architecture. *Demos:* main = launch
simulator (ten steps, each yields an artefact; flags mistakes); inline: pre-launch checklist scorer. *Links:* back [[threat-model]],
[[design-method]], [[build-erc20]], [[airdrops]], [[amm]], [[daos]]; forward [[cheat-sheet]], [[open-problems]].

**cheat-sheet** (`short: true`) — ①②③④ · One page: formulas (hashes and signatures, fees and EIP-1559, AMM, lending, staking issuance,
LMSR, DAS, ZK soundness), numbers (slot/epoch, gas constants, blob parameters, Solana slot, finality times), standards (ERC-20/721/1155/
2612/2981/4337/5564/6551/7683/8004, EIP-712/1559/4844/7702), tools and commands, each linked to its lesson. *Demos:* main = searchable
cheat sheet with mini-calculators. *Links:* many, back to every stage.

**Stage ∞ · Beyond: The Next Decade**

**open-problems** — ①②③④ · Quantum (Shor breaks ECDSA/BLS; timelines; hash-based signatures; Ethereum's PQ plans; exposed public
keys), MEV and censorship, L2 fragmentation and interop, state growth and statelessness, prover and sequencer decentralisation, client
diversity, privacy vs compliance, key management and UX, governance capture, sustainable token models, agent security [facts-frontier,
facts-ethereum]. *Formulas:* Grover halves symmetric security (\(2^{256} \to 2^{128}\)); Lamport sizes (16 KB public key, 8 KB signature).
*Figures:* the problem map; a PQ migration timeline. *Demos:* main = Lamport/WOTS signatures (`_zk`) incl. the key-reuse forgery; inline:
quantum-exposure calculator (share of coins behind revealed public keys). *Links:* back [[capstone]], [[signatures]], [[zkvms]]; forward
[[what-next]].

**what-next** (`short: true`, last lesson — no `@next`) — all · Paths: builder (projects to build next, tools, communities, audits),
researcher (ethresear.ch, papers, specs), founder/product (validate, comply, ship), analyst (data sources and how to date them); how to
keep learning when facts change weekly; the sister courses; a last look at Harbor. *Demos:* main = personalised next-steps generator.
*Links:* back [[open-problems]], [[capstone]], [[welcome]].

---

## 6. Sister courses and cross-links

Link to these where a topic is covered in depth elsewhere (in `@further` or in prose — plain Markdown links, not `[[…]]`):

| Course | URL | Use for |
|---|---|---|
| Satoshi Path · 聪之路 | https://evidex-cloud.github.io/nextdawn-satoshi-path/ | Bitcoin: UTXOs, Script, mining, Lightning, Taproot |
| Agent Path · 智能体之路 | https://evidex-cloud.github.io/droplet-labs-agent-path/ | agents, x402, ERC-8004, agent wallets, verifiable AI |
| New Finance Path · 新金融之路 | https://evidex-cloud.github.io/droplet-labs-finance-path/ | macro, TradFi, ETFs, treasury companies (DATs) |
| Options Path · 期权之路 | https://evidex-cloud.github.io/droplet-labs-options-path/ | options, perps, funding, volatility, hedging |
| RWA Path · RWA 之路 | https://evidex-cloud.github.io/droplet-labs-rwa-path/ | tokenization, securities, custody, RWA law |

When the Crypto Path lesson and a sister course overlap, teach the crypto-native mechanism here and link out for the rest.
