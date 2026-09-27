---
id: cheat-sheet
prereqs: capstone
demo: cheat-sheet
short: true
---

# Cheat Sheet: Formulas, Numbers & Standards

## @hook
Every formula, number and standard the course used, on one page, each with Harbor's number and a link to the lesson that explains it. This page is for looking things up, not for learning them: if a row looks unfamiliar, follow its link.

## @bridge
[[capstone]] put the whole launch on one page; this lesson does the same for the tools behind it, from the hash of [[hashes]] to the market maker of [[market-design]]. It touches all four ideas — ① state, ② verification, ③ ownership, ④ incentives — and it is the last stop before [[open-problems]] asks what is still unsolved.

## @intuition
Each row below answers three questions: **what does it compute, what is Harbor's number, and where is it explained?** The notation is the course's throughout: \(g\) gas, \(b\) base fee, \(\tau\) tip; \(x, y\) pool reserves and \(f\) the fee; \(\mathrm{HF}\), \(C\), \(D\), \(\mathrm{LT}\) for lending; \(S\) supply; \(q\) an attacker's share or a probability; \(n\) a count (and, in signatures, the curve order).

> [!KEY] Seven numbers that carry the course
> 1. Remi's first transfer paid \(21{,}000 \times 0.006 = 126\) gwei on Base, about $0.00034 ([[gas-eip1559]]).
> 2. HBR's supply is \(10^{8} \times 10^{18} = 10^{26}\) base units, fixed ([[build-erc20]]).
> 3. Mainnet HBR is `createAddress(Remi, 1)` = `0x81e2…DB18`, because nonce 0 was the thank-you ([[deploy-token]]).
> 4. One 32-byte root, `0x242d…a5f8`, pays 5,000 players; a proof is \(\lceil \log_2 5{,}000 \rceil = 13\) hashes ([[airdrops]]).
> 5. The pool starts at \(100{,}000 / 5{,}000{,}000 = \$0.02\); 1,000 USDC buys 49,357.90 HBR ([[amm]]).
> 6. The treasury's loan has \(\mathrm{HF} = 27{,}000 \times 0.825 / 15{,}000 = 1.485\) ([[lending]]).
> 7. A proposal needs 4,000,000 HBR For + Abstain and at least \(1 + 7 + 2 = 10\) days ([[daos]]).

> [!THINK] One formula appears, in different clothes, in at least five lessons: the chance that something is *never* caught, included or challenged across \(k\) independent tries. Which lessons, and what is the formula?
> Predict before you open the answer.
> ---
> \(c^{k}\), or \((1 - p)^{k}\) when \(p\) is the chance of success per try. It is censorship delay in [[tx-lifecycle]] (\(c\) = the censoring share of blocks), FOCIL's 16 includers in [[open-problems]], data-availability sampling in [[data-availability]] (\(f^{s}\)), unchallenged fraud in [[optimistic-rollups]] (\((1-h)^{n}\)), missed bugs across reviewers in [[audits]], and spot checks in [[verifiable-ai]]. Learn it once and you will recognize it everywhere.

Search the whole sheet, and run the most-used formulas live, in the reference below the lesson. The sheet itself has seven blocks:

- ① Keys, hashes and consensus
- ② Transactions, gas and fees
- ③ Contracts, tokens and security
- ④ DeFi: pools, lending, staking and MEV
- ⑤ Tokenomics, governance and markets
- ⑥ Scaling, zero knowledge and privacy
- ⑦ Numbers, standards and tools (as of September 2026)

## @mechanics

### ① Keys, hashes and consensus

The address formula is where ownership begins:

$$
Q = d\,G, \qquad \text{addr} = \text{keccak256}(Q)[12{:}32]
$$

where \(d\) is the private key (a 256-bit number), \(G\) the secp256k1 generator, \(Q\) the public key and \([12{:}32]\) the last 20 bytes. Remi's teaching key gives `0xF4Fc…0fd8` ([[wallets-keys]]).

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \(12 \times 11 = 132 = 128 + 4\) | bits in a 12-word phrase | Remi's twelve words | [[wallets-keys]] |
| \(\Pr[\text{guess}] = 2^{-128}\) | chance of guessing a seed | never | [[wallets-keys]] |
| \(\Pr[\text{coll}] \approx 1 - e^{-k^{2}/2^{n+1}}\) | birthday bound | 4-byte selectors: 50% at about 77,000 | [[hashes]], [[abi-calldata]] |
| \(s = k^{-1}(z + r\,d) \bmod n\) | ECDSA signature | reusing \(k\) leaks \(d\) | [[signatures]] |
| \(m = \lceil \log_2 n \rceil\) | Merkle proof length | 5,000 players → 13 | [[merkle-trees]] |
| \(c = H(v \,\|\, s)\), \(C = vG + rH\) | commitments | the loot-box raffle | [[commitments]] |
| \(n \ge 3f + 1\), quorum \(2f + 1\) | BFT safety | 4 nodes tolerate 1 | [[consensus-problem]] |
| \(q \times N \times P\) | cost to attack PoS | \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$39.1\text{B}\) | [[pow-pos]] |
| \(2 \times 32 \times 12\ \text{s} = 12.8\ \text{min}\) | Ethereum finality | when Sam's payment is final on L1 | [[ethereum-consensus]] |
| \(166.3 / \sqrt{N}\) | staking APR | 43.4M ETH → 2.525% | [[staking-economics]] |

### ② Transactions, gas and fees

The fee a wallet shows is one line:

$$
\text{fee} = g \times \min(\text{maxFee},\ b + \tau_{\max})
$$

where \(g\) is the gas used, \(b\) the base fee, \(\tau_{\max}\) the most the sender will tip and maxFee the all-in cap the sender signed; the tip actually paid is \(\tau = \min(\text{maxFee},\ b + \tau_{\max}) - b\). Remi: \(21{,}000 \times \min(0.012,\ 0.005 + 0.001) = 126\) gwei ([[gas-eip1559]]).

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \(b_{n+1} = b_n\big(1 + \tfrac18 \cdot \tfrac{g_n - g_{\text{target}}}{g_{\text{target}}}\big)\) | next base fee | full block: 20 → 22.5 gwei | [[gas-eip1559]] |
| \(\text{keccak256}(\texttt{0x02} \,\|\, \text{rlp}([\dots]))\) | type-2 signing hash | tx `0x9116…e632` | [[transactions]] |
| \(\text{keccak256}(\text{sig})_{[0..4)}\) | function selector | `transfer` → `0xa9059cbb` | [[abi-calldata]] |
| \(g_{\text{data}} = 4z + 16n\) | calldata gas | Sam's 68 bytes | [[abi-calldata]] |
| \(3a + \lfloor a^{2}/512 \rfloor\) | memory cost | the square term dominates past 1,536 words (48 KiB) | [[evm]] |
| \(375 + 375\,t + 8\,\ell\) | log gas | a `Transfer` event | [[events-logs]] |
| \(g_{L2}\,p_{L2} + (B\,p_{\text{blob}} + F)/N\) | L2 fee | Base ≈ $0.001 | [[rollups]] |
| \(G / (t \times g_{\text{tx}})\) | throughput | \(60\text{M} / (12 \times 21{,}000) \approx 238\) | [[scaling-problem]] |
| \(c^{k}\) | still excluded after \(k\) slots | \(c = 0.24\): \(0.24^{5} \approx 0.0008\) | [[tx-lifecycle]] |

### ③ Contracts, tokens and security

Where a contract lands depends only on who deploys it and when:

$$
\text{addr}(n) = \text{keccak256}\big(\text{rlp}([\text{sender},\ n])\big)[12{:}32]
$$

where \(n\) is the sender's nonce on that chain. Remi: \(n = 0\) on Base Sepolia → `0x4D68…Fc53`; \(n = 1\) on Base → `0x81e2…DB18`; \(n = 2\) → Harbor Boats `0x8a10…1E6C` ([[deploy-upgrade]]).

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \(\text{keccak256}(\text{pad}(k) \,\|\, \text{pad}(p))\) | mapping slot | Sam's HBR at `0x1442…061e` | [[storage-layout]] |
| \(\text{keccak256}(\texttt{0xff} \,\|\, \text{dep} \,\|\, \text{salt} \,\|\, H(\text{init}))\) | CREATE2 address | one address on every chain | [[deploy-upgrade]] |
| \(\sum_a \mathrm{bal}(a) = S\) | supply invariant | \(S = 10^{26}\) | [[erc20]], [[testing]] |
| \(u = a \times 10^{d}\) | base units | 25 USDC = 25,000,000 | [[erc20]] |
| \(\text{keccak256}(\texttt{0x1901} \,\|\, \text{DS} \,\|\, \text{hashStruct})\) | EIP-712 digest | the shop's permit | [[token-features]] |
| \(\min(A,\ \mathrm{bal}) \times P\) | approval exposure | unlimited = everything | [[erc20]], [[staying-safe]] |
| \(n_{\text{pub}} \times p\) | mint revenue | \(4{,}000 \times 0.002 = 8\) ETH | [[build-nft]] |
| \(\sum_{i \ge m} \binom{n}{i} c^{i}(1-c)^{n-i}\) | multisig theft | 3-of-5 at \(c = 5\%\): 0.12% | [[opsec]] |
| \(T_{\text{lock}} > t_{\text{detect}} + t_{\text{respond}}\) | timelock rule | 48 hours | [[opsec]] |
| \(R = L \times I\) | risk score | top residual: a contract bug (8) | [[threat-model]] |

### ④ DeFi: pools, lending, staking and MEV

The constant-product swap is the engine of every launch pool:

$$
\Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}
$$

where, as in [[amm]], \(x\) is the reserve of the token paid in, \(y\) the reserve of the token received, \(\Delta x\) the amount paid, \(\Delta y\) the amount received and \(f = 0.003\). Sam pays USDC, so \(x = 100{,}000\) and \(y = 5{,}000{,}000\): 1,000 USDC → 49,357.90 HBR.

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \(xy = k\), \(P = y/x\) | pool invariant and price | \(k = 5 \times 10^{11}\), $0.02 | [[amm]] |
| \(\frac{2\sqrt{r}}{1+r} - 1\) | impermanent loss | price ×2 → −5.72% | [[lp-economics]] |
| \(\frac{\sigma^{2}}{8}\,V\) per unit time | LVR | the LP's hidden cost | [[lp-economics]] |
| \(1 / (1 - (P_a/P_b)^{1/4})\) | range efficiency | $0.01–$0.04 → 3.41 | [[concentrated-liquidity]] |
| \(\sum C_i\,\mathrm{LT}_i / D\) | health factor | 1.485 | [[lending]] |
| \(D / (n \cdot \mathrm{LT})\) | liquidation price | $1,818.18 | [[lending]] |
| \(r_b \cdot U \cdot (1 - \text{rf})\) | supply rate | kink at \(U^{*}\) | [[lending]] |
| \((c(t_2) - c(t_1)) / (t_2 - t_1)\) | TWAP | harder to push than spot | [[oracles]] |
| loss \(\le s \cdot v\) | sandwich bound | 0.5% of 10,000 → $50 | [[mev]] |
| \(P + \operatorname{clamp}(I - P, \pm 0.05\%)\) | perp funding | 0.00125% an hour | [[perps]] |

### ⑤ Tokenomics, governance and markets

Two definitions keep token talk honest:

$$
\mathrm{FDV} = P \cdot S_{\max}, \qquad \mathrm{MC} = P \cdot S_{\text{circ}}
$$

where \(P\) is the price, \(S_{\max}\) the maximum supply and \(S_{\text{circ}}\) the part that can trade. HBR at an illustrative $0.02: FDV $2,000,000; MC $400,000 at TGE (20M circulating), $820,000 at month 12 (41M) ([[supply-emissions]]).

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \(v(t)\): cliff, then linear | vesting | team at month 12: 4.5M | [[supply-emissions]] |
| \(y_{\text{bb}} = R \cdot s_{\text{bb}} / \mathrm{MC}\) | buyback yield | \(60{,}000 / 820{,}000 = 7.3\%\) | [[value-accrual]] |
| \(n\,(r(1-d) - c)\) | Sybil farm profit | Mallory: 400 accounts at $8 → $3,200 | [[airdrops]] |
| \(\int p(s)\,ds\) | bonding-curve cost | pump-style curves | [[launch-mechanisms]] |
| For + Abstain \(\ge 0.04\,S\), For > Against | quorum test | 4,000,000 HBR | [[daos]] |
| \(C(v) = v^{2}\); \((\sum \sqrt{c_i})^{2} - \sum c_i\) | QV and QF | project A: $9,166.67 | [[governance]] |
| \(b \ln \sum_i e^{q_i/b}\) | LMSR cost | \(b = 1{,}000\): max loss $693.15 | [[market-design]] |
| \((p - \pi)/(1 - \pi)\) | Kelly fraction | Sam: $94.59 of $500 | [[prediction-markets]] |
| \(\mathrm{CoC} / \mathrm{VaR}\) | security margin | the DAO: 1.77 | [[design-method]] |
| \(\min_k c_k\) (OR), \(\sum_k c_k\) (AND) | attack-tree cost | treasury: $230,000 | [[threat-model]] |

### ⑥ Scaling, zero knowledge and privacy

Sampling is how a light node trusts data it never downloads:

$$
\Pr[\text{fooled}] \le f^{\,s}
$$

where \(f\) is the fraction a withholder can hide without detection and \(s\) the number of random samples. At \(f = 0.5\), 30 samples leave a \(9.3 \times 10^{-10}\) chance ([[data-availability]]).

| Formula | What it gives | Harbor's number | Lesson |
|---|---|---|---|
| \((1 - h)^{n}\) | fraud goes unchallenged | one honest watcher suffices | [[optimistic-rollups]] |
| \(\lceil \log_2 N \rceil\) | bisection rounds | a few dozen for a whole block | [[optimistic-rollups]] |
| \(q^{k}\) | ZK soundness error | \(2^{-20} \approx 9.5 \times 10^{-7}\) | [[zk-intuition]] |
| \((A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}\) | R1CS | \(x^{3} + x + 5 = 35\) | [[circuits]] |
| \(d / |\mathbb{F}|\) | Schwartz–Zippel | why one random point suffices | [[snarks-starks]] |
| \(H(\mathsf{sk} \,\|\, \text{appId})\) | nullifier | the Harbor Cup gate | [[zk-apps]] |
| \(H(v \,\|\, \mathsf{pk} \,\|\, \rho \,\|\, r)\) | note commitment | shielded pools | [[zcash]] |
| \(K_{\text{spend}} + s_h G\) | stealth address | Sam's one-time address | [[ethereum-privacy]] |
| \(\log_2 n\) bits | anonymity set | 10,000 → 13.29 | [[privacy-problem]] |
| \(2^{n} \to 2^{n/2}\) | Grover | 256-bit hash → 128 bits | [[open-problems]] |

### ⑦ Numbers, standards and tools (as of September 2026)

| Number | Value | Lesson |
|---|---|---|
| Ethereum slot, epoch, finality | 12 s; 32 slots = 6.4 min; about 12.8 min | [[ethereum-consensus]] |
| L1 gas limit; per-transaction cap | 60,000,000 (target 30M); \(2^{24} = 16{,}777{,}216\) | [[gas-eip1559]] |
| L1 base fee | median about 0.064 gwei (September 27, 2026) | [[gas-eip1559]] |
| Blobs | target 14, max 21; 128 KiB each; kept about 18 days | [[data-availability]] |
| Staked ETH | 43.4M ETH (35.5% of supply); APR about 2.52% | [[staking-economics]] |
| ETH supply | 122.08M, +0.82% over 12 months | [[staking-economics]] |
| Base | chain id 8453; 2 s blocks; median fee about $0.001; Stage 1 | [[l2-landscape]] |
| Solana | 250 ms slots; 5,000 lamports per signature; Alpenglow not yet on mainnet | [[solana]] |
| MEV-Boost | about 91–92% of blocks; top three builders about 91.5% | [[mev]] |
| Stablecoins | about $311.6B; USDT about 59%, USDC about 24.5% | [[stablecoins]] |
| Thefts | 2024: $2.2B; 2025: more than $3.4B | [[hack-casebook]] |
| USDC on Base | `0x8335…2913`, 6 decimals | [[stablecoins]] |

| Standard | One line | Status | Lesson |
|---|---|---|---|
| ERC-20 / ERC-721 / ERC-1155 | fungible tokens / NFTs / multi-tokens | Final | [[erc20]], [[nft-standards]] |
| EIP-712 / EIP-2612 | typed-data signing / permits | built into OpenZeppelin tokens | [[token-features]] |
| ERC-2981 | royalty info (payment voluntary) | Final | [[build-nft]] |
| EIP-1559 | base fee + tip, base fee burned | live since August 2021 | [[gas-eip1559]] |
| EIP-4844 | blobs for rollup data | live since March 2024 | [[data-availability]] |
| ERC-4337 | smart accounts, bundlers, paymasters | Final | [[account-abstraction]] |
| EIP-7702 | an EOA delegates to code | live since May 7, 2025 | [[account-abstraction]] |
| ERC-5564 / ERC-6538 | stealth addresses / registry | Final | [[ethereum-privacy]] |
| ERC-6551 | token-bound accounts | in review | [[nft-beyond-art]] |
| ERC-7683 | cross-chain intents | Draft | [[intents]] |
| ERC-8004 | agent identity and reputation | Draft, deployed on mainnet | [[agent-payments]] |
| EIP-7732 / EIP-7805 / EIP-8141 | ePBS / FOCIL / frame transactions | Glamsterdam, not live / scheduled for Hegotá, no date | [[ethereum-roadmap]] |

**Tools used in the course:** Solidity 0.8.37, Foundry 1.8.3 (`forge init/build/test/script/verify-contract`, `cast call/send/storage/compute-address`, `anvil`), OpenZeppelin Contracts 5.6.1 on npm, viem 2 and wagmi 3 ([[dev-toolchain]], [[dapp-frontend]]).

## @analogy
A sailor's pocket card does not teach anyone to sail. It sits in the chart table, and in the moment it matters it answers one narrow question fast: the light sequence of a buoy, the right radio channel, how much water there is at low tide. Knowing *why* came from a season of training; the card only saves you from recomputing it in a squall.

This sheet works the same way. The health factor, the quorum test and the Merkle proof each took a lesson to earn. Here they are compressed into one row with Harbor's number beside them, so that when you design a system, review someone else's, or argue with a pitch deck, you can check a claim in seconds: "a 20,000 USDC loan on 10 ETH is safe" — \(27{,}000 \times 0.825 / 20{,}000 = 1.11\), one bad week from liquidation.

Where the analogy breaks: a pocket card is certified and rarely changes, while the numbers block of this sheet is a snapshot of September 2026 and will age within months. The formulas will stay right; re-check the numbers against their sources before you rely on them.

## @misconceptions
- **"A cheat sheet can replace the lessons."** — Each row compresses an argument. Without the lesson you will apply \(c^{k}\) to events that are not independent, or treat a pool price as a valuation.
- **"The numbers here are constants."** — Formulas are stable; fees, stakes, stages, statuses and legal dates move. Every changeable number here is dated September 2026.
- **"The same letter means the same thing everywhere."** — \(n\) is a count, the curve order and a nonce; \(q\) is an attacker's share and a probability; \(f\) is a pool fee and a number of faulty nodes. Read the row's meaning, not just the letters.
- **"A precise formula gives a precise answer."** — Many inputs (prices, turnout, per-key compromise rates, attacker costs) are estimates. The formula shows which input matters most; it does not make a guess exact.

## @takeaways
- Seven numbers carry the course: 126 gwei, \(10^{26}\), `0x81e2…DB18`, a 13-hash proof, $0.02, a health factor of 1.485, and 4,000,000 HBR over at least 10 days.
- One pattern, "never caught in \(k\) tries" \(= c^{k}\), covers censorship, sampling, fraud proofs, audits and spot checks.
- Formulas are stable; everything dated September 2026 in block ⑦ must be re-checked before use.
- Every row links to its lesson; follow the link whenever a row surprises you.

## @quiz
1. Remi's transfer uses 21,000 gas with a base fee of 0.005 gwei, a tip of 0.001 gwei and a max fee of 0.012 gwei. What does it pay?
   - [ ] 252 gwei
   - [x] 126 gwei
   - [ ] 105 gwei
   - [ ] 21 gwei
   > \(21{,}000 \times \min(0.012,\ 0.005 + 0.001) = 126\) gwei. 252 gwei is the maximum Remi signed for; 105 gwei is only the base-fee part.
2. How many hashes are in the longest Merkle proof for 5,000 airdrop leaves?
   - [ ] 5
   - [ ] 12
   - [x] 13
   - [ ] 5,000
   > \(\lceil \log_2 5{,}000 \rceil = \lceil 12.29 \rceil = 13\). A proof grows with the logarithm of the list, which is why one 32-byte root can serve every player.
3. Which formula gives the chance that a transaction is still excluded after \(k\) slots, if a share \(c\) of block producers censors it?
   - [x] \(c^{k}\)
   - [ ] \(1 - c^{k}\)
   - [ ] \(k\,c\)
   - [ ] \((1 - c)^{k}\)
   > The transaction stays out only if every one of the \(k\) slots is produced by a censor: \(c^{k}\). Its complement is the chance it has been included by then.
4. At an illustrative $0.02, what are HBR's FDV and its market cap at TGE, with 20,000,000 HBR circulating?
   - [ ] $400,000 and $2,000,000
   - [ ] $2,000,000 and $2,000,000
   - [ ] $20,000,000 and $400,000
   - [x] $2,000,000 and $400,000
   > \(\mathrm{FDV} = 0.02 \times 10^{8} = \$2{,}000{,}000\) counts the whole supply; \(\mathrm{MC} = 0.02 \times 2 \times 10^{7} = \$400{,}000\) counts only what can trade. The gap is the supply still to unlock.

## @further
- [Ethereum Improvement Proposals](https://eips.ethereum.org/) — the status of every standard in block ⑦.
- [OpenZeppelin Contracts 5.x documentation](https://docs.openzeppelin.com/contracts/5.x/) — the building blocks behind the rows of block ③.
- [L2BEAT](https://l2beat.com/) — rollup stages and value secured, to re-check the numbers in block ⑦.
- [ultrasound.money](https://ultrasound.money/) — ETH supply, issuance and burn, dated.

## @next
The sheet records what the field has solved. The next lesson maps what it has not: quantum computers against today's signatures, concentrated block building, a hundred L2s, and the people problems around keys and privacy — [[open-problems]].
