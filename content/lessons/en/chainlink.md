---
id: chainlink
prereqs: oracles, commitments, consensus-problem, hyperliquid
demo: chainlink
---

# Chainlink: Oracle Networks & Cross-Chain Messaging

## @hook
The Harbor DAO's loan is liquidated if ETH falls below $1,818.18, and the ETH price its lending market believes is written by 31 node operators the DAO has never met. How do 31 strangers produce one number a contract can use, what exactly are you trusting, and why does the same machinery now carry randomness and cross-chain messages?

## @bridge
In [[oracles]] we saw why a contract cannot read the outside world and which rules a push feed follows. [[commitments]] showed how to make randomness nobody can bias, and [[hyperliquid]] ran its oracle inside its own validator set. This lesson opens up the largest independent oracle network: how its nodes agree on one report, what the contract checks, what it cannot check, and how the same committees now sign random numbers and cross-chain messages. It builds Idea ② — verification — and leans on Idea ④ — incentives: every guarantee here rests on who is paid, who can be punished, and by how much.

## @intuition
A smart contract is blind. It can read its own storage and the transaction in front of it, nothing else. When a lending market must decide whether the Harbor DAO's loan is still safe, it needs one fact from the outside world: the price of ETH in dollars.

The naive fix is to let one trusted server write the price. That server is then a single point of failure. If it is hacked, bribed or simply wrong, every loan it prices is wrong.

Chainlink's answer is a committee. A **decentralized oracle network** (DON) is a set of independent node operators, each running its own software and reading its own data sources. For ETH/USD on Ethereum, the aggregator contract lists **31 transmitters** (read on-chain on 2026-09-27). The nodes do not each send a transaction. They talk to each other off-chain, build **one report**, sign it, and one of them posts it. The contract checks the signatures and stores the **median**.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="How a Chainlink price feed turns 31 node observations into one on-chain median">
<defs><marker id="chainlink-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="140" y="28" width="400" height="74" rx="10" fill="none" class="fx-line-muted fx-dash"/>
<text x="340" y="20" text-anchor="middle" class="fx-t-sm">off-chain OCR round</text>
<text x="613" y="20" text-anchor="middle" class="fx-t-sm">on-chain</text>
<rect x="10" y="38" width="115" height="54" rx="8" class="fx-box2"/><text x="67" y="61" text-anchor="middle" class="fx-t-b">Data sources</text><text x="67" y="79" text-anchor="middle" class="fx-t-sm">exchanges, APIs</text>
<rect x="150" y="38" width="115" height="54" rx="8" class="fx-hl"/><text x="207" y="61" text-anchor="middle" class="fx-t-b">31 nodes</text><text x="207" y="79" text-anchor="middle" class="fx-t-sm">each observes</text>
<rect x="283" y="38" width="115" height="54" rx="8" class="fx-box"/><text x="340" y="61" text-anchor="middle" class="fx-t-b">Leader</text><text x="340" y="79" text-anchor="middle" class="fx-t-sm">builds report</text>
<rect x="416" y="38" width="115" height="54" rx="8" class="fx-box"/><text x="473" y="61" text-anchor="middle" class="fx-t-b">11 signatures</text><text x="473" y="79" text-anchor="middle" class="fx-t-sm">1 transmitter</text>
<rect x="556" y="38" width="115" height="54" rx="8" class="fx-ok"/><text x="613" y="61" text-anchor="middle" class="fx-t-b">Aggregator</text><text x="613" y="79" text-anchor="middle" class="fx-t-sm">stores median</text>
<line x1="125" y1="65" x2="148" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="265" y1="65" x2="281" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="398" y1="65" x2="414" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="531" y1="65" x2="554" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/>
<text x="340" y="122" text-anchor="middle" class="fx-t-sm">one report = 21 observations, sorted (n = 31, so f ≤ 10)</text>
<rect x="70" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="96" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="122" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="148" y="130" width="20" height="24" rx="3" class="fx-bad"/>
<rect x="174" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="200" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="226" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="252" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="278" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="304" y="130" width="20" height="24" rx="3" class="fx-hl"/>
<rect x="330" y="130" width="20" height="24" rx="3" class="fx-ok"/>
<rect x="356" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="382" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="408" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="434" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="460" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="486" y="130" width="20" height="24" rx="3" class="fx-hl"/>
<rect x="512" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="538" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="564" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="590" y="130" width="20" height="24" rx="3" class="fx-bad"/>
<text x="122" y="172" text-anchor="middle" class="fx-t-bad">faulty (too low)</text><text x="340" y="172" text-anchor="middle" class="fx-t-ok">median = 11th value</text><text x="558" y="172" text-anchor="middle" class="fx-t-bad">faulty (too high)</text>
<rect x="150" y="196" width="380" height="36" rx="8" class="fx-box2"/><text x="340" y="219" text-anchor="middle" class="fx-t">Lending market · Harbor DAO loan: latestRoundData()</text>
<path d="M613,92 V214 H532" fill="none" class="fx-line" marker-end="url(#chainlink-ah)"/>
</svg>
<figcaption>Figure 1 · One round of a Chainlink price feed. The nodes agree off-chain, one transaction posts the report, and the contract keeps the median. Even with 8 of 21 values faulty — any number up to f = 10 — the 11th sorted value is still an honest one or sits between two honest ones.</figcaption>
</figure>

Why the median and not the average? Suppose 21 values arrive: 11 honest nodes report about $2,700, and 10 broken or bribed nodes report $0. The average is about $1,414 — a disaster for every loan. The median is $2,699. **A median cannot be dragged outside the honest range until the liars are the majority of the report.** That single property carries most of the security of every price feed.

> [!REMI] The DAO's loan depends on this number
> In [[lending]] the Harbor DAO deposited 10 ETH (illustrative $27,000) and borrowed 15,000 USDC. With a liquidation threshold of 82.5%, the health factor is \(27{,}000 \times 0.825 / 15{,}000 = 1.485\) and the liquidation price is \(15{,}000 / (10 \times 0.825) = \$1{,}818.18\). The lending market does not look at any exchange: it reads the ETH/USD feed. If that feed ever said $1,800, the DAO would be liquidated in the next block, whatever ETH really traded at.

The feed also does not update every block. On Ethereum, ETH/USD writes a new value when the price moves **0.5%** from the last one, or when **3,600 seconds** have passed since the last update, whichever comes first (feed registry, 2026-09-27).

> [!THINK] ETH drifts 0.4% below the last on-chain value and stays there for 50 minutes. What price does the lending market use during those 50 minutes?
> Predict before you open the answer.
> ---
> The old one. A 0.4% move is below the 0.5% trigger, and 50 minutes is below the one-hour heartbeat, so no new report is posted. The DAO's health factor is computed at $2,700 instead of \(2{,}700 \times 0.996 = \$2{,}689.20\): 1.485 instead of 1.479. Harmless for the DAO, but a borrower sitting at a health factor of 1.003 is really already liquidatable. **Every push feed is always slightly stale, by design** — cheaper than writing every block, and bounded by the two parameters.

The same pattern — a committee of nodes that observes, agrees and signs — turns out to be useful far beyond prices. The nodes can sign a **random number** with a proof that they did not pick it, carry a **message** from one chain to another, attest that a stablecoin's **reserves** exist, or run a small program on a schedule. That is why Chainlink today is less "a price oracle" than a set of node networks selling verification.

We'll take it in six parts:

- ① Off-Chain Reporting: one round, one report
- ② Push feeds, pull streams and their parameters
- ③ What you trust: the cost of corrupting a DON
- ④ Randomness, automation and workflows
- ⑤ CCIP: messages and tokens between chains
- ⑥ LINK, institutions and the state of play (September 2026)

## @mechanics

### ① Off-Chain Reporting: one round, one report

Early Chainlink feeds had every node send its own on-chain transaction, and the contract computed the median itself. With dozens of nodes that meant dozens of transactions per update. **Off-Chain Reporting (OCR)** moved the agreement off-chain. In each round:

1. A **leader** (rotating among the nodes) asks every node for an observation.
2. Each node answers with its value, signed.
3. The leader builds a **report**: a sorted list of observations from enough distinct nodes.
4. Nodes check the report and sign it. The required signatures are collected.
5. A **transmitter** sends one transaction. If the chosen transmitter fails, others take over.
6. The aggregator contract verifies the signatures and stores the median of the observations.

The numbers come straight from Byzantine fault tolerance, which you met in [[consensus-problem]]:

$$
n \ge 3f + 1, \qquad |\text{obs}| \ge 2f + 1, \qquad |\text{sigs}| = f + 1, \qquad \text{answer} = \operatorname{median}(\text{obs})
$$

where \(n\) is the number of oracle nodes, \(f\) the number that may be faulty (offline, buggy or malicious), \(|\text{obs}|\) the number of observations the report must contain and \(|\text{sigs}|\) the number of node signatures the contract demands. The reasoning:

- **\(f + 1\) signatures** guarantee that at least one honest node vouched for the report — the faulty ones alone cannot forge it.
- **\(2f + 1\) observations** guarantee that at least \(f + 1\) of them are honest. Sorted, the middle value then has at least \(f + 1\) values on each side of it counting itself, so it is either honest or squeezed between two honest values.

> [!EXAMPLE] ETH/USD with 31 nodes
> With \(n = 31\), the largest fault budget the rule allows is \(f = \lfloor (31 - 1)/3 \rfloor = 10\) (what a given feed actually configures is a per-feed setting). A report then needs at least \(2 \times 10 + 1 = 21\) observations and \(10 + 1 = 11\) signatures. Put 11 honest values between $2,699 and $2,701 and 10 faulty values at $0 into one report: sorted, the 11th value is $2,699, while the mean is \(\frac{11 \times 2{,}700}{21} \approx \$1{,}414\). With **11** faulty nodes and a faulty leader choosing which 21 values to include, the attacker can fill the middle position — safety holds exactly up to \(f\).

The consumer side is small. A contract reads the feed through `AggregatorV3Interface` and must check freshness itself. USD feeds on Ethereum use 8 decimals, so an answer of `270000000000` means \(270{,}000{,}000{,}000 / 10^{8} = \$2{,}700\). Here is a complete consumer that refuses stale or nonsensical values:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface AggregatorV3Interface {
    function decimals() external view returns (uint8);
    function latestRoundData() external view returns (
        uint80 roundId, int256 answer, uint256 startedAt,
        uint256 updatedAt, uint80 answeredInRound
    );
}

/// @title HarborPriceCheck: reads ETH/USD and rejects stale data
contract HarborPriceCheck {
    error StalePrice(uint256 updatedAt);
    error BadAnswer(int256 answer);

    AggregatorV3Interface public immutable feed;
    uint256 public immutable maxAge; // heartbeat plus a margin

    constructor(AggregatorV3Interface feed_, uint256 maxAge_) {
        feed = feed_;
        maxAge = maxAge_;
    }

    /// @notice ETH price in USD with the feed's decimals, or revert
    function ethUsd() external view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) =
            feed.latestRoundData();
        if (answer <= 0) revert BadAnswer(answer);
        if (block.timestamp - updatedAt > maxAge) {
            revert StalePrice(updatedAt);
        }
        return uint256(answer);
    }
}
```

`maxAge` must match the feed you read: a bit more than 3,600 s for ETH/USD, but more than 86,400 s for a stablecoin feed whose heartbeat is a day. Set it too tight and your protocol halts; set it too loose and you accept prices a day old.

### ② Push feeds, pull streams and their parameters

A **push feed** writes on-chain on its own schedule. As in [[oracles]], the rule is:

$$
\text{update} \iff \frac{|P_{\text{now}} - P_{\text{last}}|}{P_{\text{last}}} \ge \delta \;\;\lor\;\; t_{\text{now}} - t_{\text{last}} \ge h
$$

where \(P_{\text{last}}\) is the last on-chain answer, \(P_{\text{now}}\) the price the nodes observe now, \(\delta\) the **deviation threshold** and \(h\) the **heartbeat**. With ETH/USD's \(\delta = 0.5\%\), \(h = 3{,}600\) s and \(P_{\text{last}} = \$2{,}700\): a move to $2,715 is \(15/2{,}700 = 0.556\%\), so a report goes out at once; a move to $2,710 is \(0.37\%\), so nothing is written until the hour is up. The worst-case error a consumer sees is just under \(\delta\), for just under \(h\).

Parameters on Ethereum mainnet (feed registry, 2026-09-27):

| Feed | Deviation \(\delta\) | Heartbeat \(h\) |
|---|---|---|
| ETH/USD | 0.5% | 3,600 s |
| BTC/USD | 0.5% | 3,600 s |
| LINK/USD | 1% | 3,600 s |
| USDC/USD, USDT/USD | 0.25% | 86,400 s |

**Data Streams** is the pull model. Nodes sign low-latency reports off-chain continuously; a protocol fetches the latest signed report and verifies it on-chain only in the transaction that uses it. That gives sub-second data without paying to write every tick, and a commit-and-reveal flow so a trader cannot see the price before committing to the trade. Streams added equities and ETFs in August 2025 and **24/5 US equities on 2026-01-20**. **SVR feeds** go after a different leak: the value that searchers extract right after a feed update makes a loan liquidatable (oracle-extractable value, a kind of [[mev]]) — SVR recaptures part of it for the protocol.

> [!WARN] Most oracle losses are configuration errors
> Oracle incidents in 2026 came from how protocols wired the data, not from colluding nodes. On 2026-02-15 Moonwell priced cbETH at about $1.12, leaving about $1.78M of bad debt. On 2026-03-10 a wstETH oracle mismatch at Aave liquidated $27.78M of healthy positions; the DAO refunded them. Mixing up units (ETH vs USD), exchange rates, decimals or heartbeats breaks a protocol with perfectly honest nodes.

### ③ What you trust: the cost of corrupting a DON

The median protects you only while at most \(f\) nodes misbehave. So the real question is how expensive it is to make \(f + 1\) of them misbehave at the same time. In incentive terms, an attack pays when

$$
\underbrace{V_{\text{extract}}}_{\text{profit from corruption}} \;>\; \underbrace{(f+1)\,(s + F)}_{\text{cost of corruption}}
$$

where \(V_{\text{extract}}\) is what the attacker can take by pushing a false price (loans against inflated collateral, mispriced liquidations), \(s\) is the stake each corrupted node would lose to slashing, and \(F\) is the value of everything else a node operator would lose: future fees, its reputation, and possibly legal liability, since the operators are known companies.

Plug in the explicit part. **LINK staking v0.2** (launched Nov–Dec 2023) has a 45M LINK pool: 40.875M from the community (capped at 15,000 LINK each) and 4.125M from node operators, with a 28-day unbonding period and a 4.5% base reward floor. A node operator can be slashed **700 LINK**. For \(f + 1 = 11\) nodes that is \(11 \times 700 = 7{,}700\) LINK — a tiny number next to the billions of dollars of loans these feeds price. The explicit crypto-economic security is small; **the heavy term is \(F\)**. Suppose, purely for illustration, each operator's future Chainlink business is worth $5M to it: then \(\text{CoC} \approx 11 \times \$5\text{M} = \$55\text{M}\), and a single attack would have to extract more than that, fast, before anyone notices.

Both sides deserve their best argument. **Critics** point to curated rather than permissionless node operators, feeds whose contracts can be upgraded through a multisig, weak historical value capture for LINK, and the change in CCIP's risk network (⑤). **Defenders** answer with a long record: $34T+ of "transaction value enabled" (Chainlink's own metric, not TVL), 31 independent nodes on ETH/USD, staking with slashing, and a LINK Reserve funded by revenue since 2025. What neither side disputes: **an oracle is only as good as the market it reads.** In the Mango Markets attack (October 2022, about $115M of bad debt) the attacker pumped the thin MNGO spot market from $0.03 to $0.91 and borrowed against the paper profit. Honest oracles reported a manipulated price correctly.

### ④ Randomness, automation and workflows

Contracts cannot produce unbiased randomness: block data can be influenced by whoever builds the block ([[commitments]]). **VRF** (verifiable random function) moves the job to an oracle, but in a way that leaves the oracle no choice:

$$
(\beta, \pi) = \mathrm{VRF}_{\mathsf{sk}}(\alpha), \qquad \mathrm{Verify}_{\mathsf{pk}}(\alpha, \pi) = \text{true} \;\Rightarrow\; \beta = H(\pi)
$$

where \(\alpha\) is the **seed** fixed by the request (the consumer's request id mixed with block data), \(\mathsf{sk}\) and \(\mathsf{pk}\) are the oracle's key pair, \(\pi\) is the **proof** and \(\beta\) the random output. For a given key and seed exactly one proof verifies, so the oracle cannot shop for a lucky \(\beta\). Its only power is to **withhold** the answer. The contract verifies \(\pi\) on-chain before using \(\beta\). Chainlink's current version is **VRF v2.5**.

> [!REMI] A reveal nobody can rig
> In [[build-nft]] Remi commits to the Harbor Boats metadata before the mint and reveals afterwards with a random offset. With VRF the offset becomes \(\beta \bmod 5{,}000\): boat #1 gets metadata \(1 + \text{offset}\), boat #2 the next one, and so on. Remi cannot choose the offset, the oracle cannot choose it, and any player can re-run the verification. One design rule remains: if an answer never arrives, don't let the retry be a fresh roll that the same oracle can see coming.

Step through a toy version below. The seed, the signature standing in for \(\pi\) and the hash \(\beta\) are all computed live with a teaching key (public, never fund it); a real VRF uses the ECVRF construction instead of a signature.

::demo[chainlink-vrf]

Three more services use the same node networks. **Automation** calls a contract function on a schedule or when a condition holds (harvest a vault, close an auction). **Functions** runs a small JavaScript job off-chain — call an API, compute — and returns the result on-chain. And since **2025-11-04** the **Chainlink Runtime Environment (CRE)** ties them together: a *workflow* is a trigger (a timer, an on-chain event, an HTTP call) plus *capabilities* (HTTP fetch, EVM read, EVM write), written with Go or TypeScript SDKs and executed by DONs. The docs now recommend CRE for new workflows. **Confidential Compute** was announced in November 2025 in early access.

### ⑤ CCIP: messages and tokens between chains

The **Cross-Chain Interoperability Protocol (CCIP)** carries a message, tokens, or both, from a source chain to a destination chain. Its moving parts:

- Each chain has **one immutable Router**: the address applications call.
- A **committing DON** watches the source chain, groups outgoing messages into a batch and posts the batch's **Merkle root** on the destination.
- An **executing DON** then delivers each message with a Merkle proof against that root. The destination contract re-checks the proof, so the executor cannot change a message.
- **Token pools** move value under the **Cross-Chain Token (CCT)** standard: burn on the source and mint on the destination, or lock and unlock. Token issuers keep control of their pools.
- **Rate limits** cap how much value may cross per unit of time.

<figure>
<svg viewBox="0 0 680 272" role="img" aria-label="The path of a CCIP token transfer from Base to Solana">
<defs><marker id="chainlink-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="26" width="660" height="62" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="18" class="fx-t-sm">Base (source chain)</text>
<rect x="24" y="36" width="120" height="44" rx="8" class="fx-hl"/><text x="84" y="63" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<rect x="180" y="36" width="110" height="44" rx="8" class="fx-box"/><text x="235" y="63" text-anchor="middle" class="fx-t-b">Router</text>
<rect x="326" y="36" width="150" height="44" rx="8" class="fx-box"/><text x="401" y="54" text-anchor="middle" class="fx-t-b">OnRamp</text><text x="401" y="71" text-anchor="middle" class="fx-t-sm">message + nonce</text>
<rect x="512" y="36" width="140" height="44" rx="8" class="fx-box"/><text x="582" y="54" text-anchor="middle" class="fx-t-b">Token pool</text><text x="582" y="71" text-anchor="middle" class="fx-t-sm">burn 2,500 HBR</text>
<line x1="144" y1="58" x2="178" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="290" y1="58" x2="324" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="476" y1="58" x2="510" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/>
<rect x="110" y="116" width="200" height="44" rx="8" class="fx-blue"/><text x="210" y="134" text-anchor="middle" class="fx-t-b">Committing DON</text><text x="210" y="151" text-anchor="middle" class="fx-t-sm">Merkle root of a batch</text>
<rect x="340" y="116" width="200" height="44" rx="8" class="fx-blue"/><text x="440" y="134" text-anchor="middle" class="fx-t-b">Executing DON</text><text x="440" y="151" text-anchor="middle" class="fx-t-sm">message + proof</text>
<rect x="566" y="116" width="100" height="44" rx="8" class="fx-box2"/><text x="616" y="134" text-anchor="middle" class="fx-t-b">RMN contract</text><text x="616" y="151" text-anchor="middle" class="fx-t-sm">emergency stop</text>
<line x1="380" y1="80" x2="260" y2="114" class="fx-line fx-dash" marker-end="url(#chainlink-ah2)"/><line x1="420" y1="80" x2="470" y2="114" class="fx-line fx-dash" marker-end="url(#chainlink-ah2)"/>
<rect x="10" y="186" width="660" height="62" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="264" class="fx-t-sm">Solana (destination chain)</text>
<rect x="24" y="196" width="170" height="44" rx="8" class="fx-box"/><text x="109" y="214" text-anchor="middle" class="fx-t-b">OffRamp</text><text x="109" y="231" text-anchor="middle" class="fx-t-sm">check root and proof</text>
<rect x="224" y="196" width="130" height="44" rx="8" class="fx-gold"/><text x="289" y="214" text-anchor="middle" class="fx-t-b">Rate limit</text><text x="289" y="231" text-anchor="middle" class="fx-t-sm">token bucket</text>
<rect x="384" y="196" width="140" height="44" rx="8" class="fx-box"/><text x="454" y="214" text-anchor="middle" class="fx-t-b">Token pool</text><text x="454" y="231" text-anchor="middle" class="fx-t-sm">mint 2,500 HBR</text>
<rect x="554" y="196" width="110" height="44" rx="8" class="fx-hl"/><text x="609" y="223" text-anchor="middle" class="fx-t-b">Sam, Solana</text>
<line x1="190" y1="160" x2="120" y2="194" class="fx-line" marker-end="url(#chainlink-ah2)"/><text x="146" y="178" text-anchor="end" class="fx-t-sm">commit root</text>
<line x1="400" y1="160" x2="180" y2="194" class="fx-line" marker-end="url(#chainlink-ah2)"/><text x="404" y="176" class="fx-t-sm">execute + proof</text>
<line x1="194" y1="218" x2="222" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="354" y1="218" x2="382" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="524" y1="218" x2="552" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/>
</svg>
<figcaption>Figure 2 · Sam's 2,500 HBR crossing from Base to Solana over CCIP. Two separate DONs: one commits a Merkle root, the other delivers the message with a proof that the destination re-checks. Tokens are burned on one side and minted on the other; the rate limit caps how fast value can leave even if everything else fails.</figcaption>
</figure>

A rate limit is a **token bucket**: it holds at most \(C\) units and refills at \(r\) units per hour, and every transfer takes from it. Over any window of \(T\) hours,

$$
\text{max outflow}(T) \le C + r\,T
$$

where \(C\) is the bucket capacity and \(r\) the refill rate. With an illustrative Harbor setting of \(C = 1{,}000{,}000\) HBR and \(r = 250{,}000\) HBR per hour, even a total compromise could move at most \(1{,}000{,}000 + 250{,}000 \times 24 = 7{,}000{,}000\) HBR (7% of supply) in a day — time for the DAO's multisig to pause the pool.

::demo[chainlink-ccip]

> [!DEEP] An old-knowledge trap: the Risk Management Network
> CCIP launched with a second, independently implemented **Risk Management Network (RMN)** that re-checked Merkle roots off-chain before they could be executed. As of September 2026, the docs say the RMN's automated off-chain role is **no longer active** in current CCIP deployments. What remains is an **on-chain RMN contract** that can halt ("curse") a chain in an emergency, alongside rate limits and token attestations. Articles that describe CCIP's security as "two independent DONs plus RMN verification" are describing an older design.

CCIP **v1.6** (2025-05-19) added non-EVM chains, starting with Solana. On 2026-09-27 Chainlink's directory listed **78–79 mainnet chains** (78 on the directory page, 79 in its API: 76 EVM chains plus Solana, Aptos and Canton). CCIP secures the Base–Solana bridge built with Coinbase. How CCIP compares with LayerZero, Wormhole, CCTP and light-client designs is the subject of [[bridges]].

### ⑥ LINK, institutions and the state of play (September 2026)

**LINK** has a fixed supply of 1B, of which about 748.1M circulated on 2026-09-27 (CoinGecko). Node operators are paid for services; stakers earn rewards from the staking pool. The **Chainlink Reserve** (launched 2025-08-07) converts enterprise and on-chain revenue into LINK through "Payment Abstraction" and holds it, with no withdrawals expected "for multiple years"; its current size was not verified. US exchange-traded products exist: Grayscale's GLNK filed Form 8-A on 2025-12-01, and a Bitwise Chainlink ETF on 2026-01-05.

> [!FACT] Chainlink beyond crypto prices, as of September 2026
> - **Swift**: tokenized-asset transfer experiments over CCIP with Euroclear, Clearstream, ANZ, Citi, BNY Mellon, BNP, Lloyds and SDX (2023); a corporate-actions project and UBS fund settlement under MAS Project Guardian (2024).
> - **Digital Transfer Agent standard** (2025-09-30): UBS uMINT adopted it first; UBS ran an in-production tokenized-fund workflow by November 2025 (link [[rwa]]).
> - **Automated Compliance Engine** (2025-06-30, with Apex Group, GLEIF and the ERC-3643 Association): a PolicyEngine for transfer limits, sanctions and KYC rules, and a Cross-Chain Identifier that carries credentials to every EVM chain.
> - **US Department of Commerce** (2025-08-28): Real GDP, the PCE price index and Real Final Sales published on-chain, first on 10 chains including Ethereum, Arbitrum, Base and Avalanche.
> - **Competitors**: Pyth (pull oracle; the docs say feeds update every 400 ms), RedStone (push, pull and proof of reserve), Chronicle (from Sky, formerly MakerDAO), and UMA's optimistic oracle (bonded answers, disputes go to a token vote; about 99.8% of requests are never disputed).

The through-line of the lesson: a DON is a small BFT committee with a median on top. It is excellent at "most of these independent parties saw the same thing", useless against a manipulated source market, and only as decentralized as its operator list and its upgrade keys.

## @analogy
Picture a harbor town where ships are loaded by weight, and the weighbridge is the only thing everyone must trust. The town does not trust one inspector. It hires 31 independent surveyors. Each weighs the cargo on their own scale. A clerk lines the 31 readings up from lightest to heaviest and writes the middle reading into the ledger, and the entry is valid only if 11 surveyors stamp it. One surveyor with a broken scale changes nothing. Ten crooked surveyors still change nothing, because the middle of the line stays among the honest readings. Only if eleven collude can they own the middle — and then each loses their license, their deposit and every future contract with the town.

The rest of Chainlink fits the picture. VRF is the surveyors drawing lots with a sealed, numbered envelope whose contents are fixed before anyone opens it: they can refuse to open it, but not swap it. CCIP is the town's courier service: one team records a sealed list of all outgoing parcels, a second team delivers each parcel with a receipt matching that list, and the receiving harbor refuses any parcel whose receipt does not match. The gate also lets only so many crates through per hour.

Where the analogy breaks: the surveyors weigh one physical object, while price nodes all read the *same* markets, so if the market itself is pumped — as in the Mango attack — all 31 honest surveyors faithfully record the wrong weight. The town can also revoke a surveyor's license; on-chain, the equivalent of the license is the operator list and the contract's upgrade key, which is itself a place where trust hides.

## @misconceptions
- **“Chainlink is one oracle.”** — It is many networks. Each feed has its own set of node operators and parameters; the ETH/USD feed on Ethereum lists 31 transmitters. Services like VRF, Automation and CCIP run on their own DONs.
- **“Price feeds update every block.”** — A push feed writes only on a deviation (0.5% for ETH/USD) or a heartbeat (one hour). Consumers must check `updatedAt` and pick a staleness limit that matches the feed.
- **“A decentralized oracle can't be manipulated.”** — Decentralizing the reporters does not decentralize the market they read. Mango (2022) pumped a thin spot market; the oracle reported the manipulated price correctly.
- **“Staked LINK backs the feeds with billions.”** — The explicit slashing is small: 700 LINK per node operator in staking v0.2. Most of the deterrent is the operators' future business, reputation and legal exposure.
- **“CCIP double-checks every message with an independent Risk Management Network.”** — As of September 2026, the RMN's automated off-chain role is no longer active; an on-chain RMN contract remains as an emergency stop, next to rate limits.
- **“With VRF the oracle can pick the winning number.”** — Exactly one proof verifies for a given key and seed, so the output is fixed once the request is made. The oracle can only withhold it.

## @takeaways
- A DON is a BFT committee: with \(n \ge 3f + 1\) nodes, a report carries at least \(2f + 1\) observations and \(f + 1\) signatures, and the contract stores the median, which stays within the honest range while at most \(f\) nodes misbehave.
- Push feeds are stale by design, bounded by a deviation threshold and a heartbeat (ETH/USD: 0.5% and one hour); consumers must check freshness against the right heartbeat.
- The explicit slashable stake is small; security rests mainly on the operators' future income, reputation and identity, plus the consumers' own safeguards.
- VRF gives randomness the oracle cannot choose, only withhold; CCIP moves messages and tokens with a committed Merkle root, a separate executing DON, CCT token pools and rate limits.
- In September 2026 Chainlink spans CRE workflows, a compliance engine, a transfer-agent standard used by UBS, and 78–79 CCIP chains — and the debate over curated operators and upgrade keys continues.

## @quiz
1. Why does an OCR report need at least \(2f + 1\) observations before the contract takes their median?
   - [ ] Because the contract averages the two middle values and needs an odd count
   - [x] Because at least \(f + 1\) of them are then honest, so the middle value cannot leave the honest range
   - [ ] Because \(2f + 1\) signatures are needed to pay the transmitter
   - [ ] Because each node is allowed to submit two observations
   > With at most \(f\) faulty values among \(2f + 1\) or more, the honest ones are the majority of the report, and the sorted middle value is honest or lies between two honest values. The \(f + 1\) *signatures* are a separate rule: they guarantee one honest node vouched for the report.
2. The ETH/USD feed last wrote $2,700 ten minutes ago. ETH now trades at $2,712. What happens on-chain?
   - [ ] A new report is posted at once, because every block gets a fresh price
   - [ ] The feed is frozen until someone pays for an update
   - [x] Nothing yet: 0.44% is below the 0.5% deviation threshold, so the next write comes on a bigger move or when the hour-long heartbeat expires
   - [ ] The feed posts $2,706, the midpoint of old and new
   > \(12/2{,}700 = 0.44\% < 0.5\%\) and 10 minutes < 3,600 s. The on-chain value stays $2,700 until one of the two conditions triggers.
3. A feed has 31 nodes and tolerates \(f = 10\). In the worst case (a faulty leader choosing which observations go into the report), how many colluding nodes can place any price they like in the median?
   - [x] 11
   - [ ] 1
   - [ ] 16
   - [ ] 21
   > With 11 faulty values and 10 honest ones in a 21-value report, the attacker owns the 11th sorted position. With 10 or fewer, the middle value stays honest. Safety holds exactly up to \(f\).
4. Harbor Boats uses VRF for its reveal. What can a dishonest VRF oracle do?
   - [ ] Choose which boat gets the rare metadata by picking a favorable output
   - [ ] Change the seed after seeing the result
   - [x] Refuse or delay the answer, which is why a missing answer must not trigger a fresh roll it can foresee
   - [ ] Forge a proof that verifies for any output it wants
   > For a given key and seed only one proof verifies, and the output is a hash of that proof. The oracle's only lever is withholding — so the retry logic is where a careless design leaks bias.
5. Which statement about CCIP is accurate as of September 2026?
   - [ ] Every message is independently re-verified off-chain by the Risk Management Network before execution
   - [x] A committing DON posts Merkle roots and an executing DON delivers messages with proofs; the RMN's off-chain role is no longer active, but an on-chain RMN contract and rate limits remain
   - [ ] CCIP only supports EVM chains
   - [ ] CCIP moves tokens only by locking them in a single central vault
   > The docs describe the off-chain RMN role as no longer active; the on-chain RMN contract stays as an emergency stop. Since v1.6 (May 2025) CCIP also serves non-EVM chains such as Solana, and CCT pools support burn/mint and lock/unlock.
6. A protocol reads the USDC/USD feed (heartbeat 86,400 s) with the `HarborPriceCheck` contract and sets `maxAge = 3,600`. What happens?
   - [ ] Nothing special: USDC is always $1, so the check never matters
   - [ ] The contract accepts prices up to a day old
   - [ ] The feed starts updating every hour to satisfy the consumer
   - [x] Calls revert most of the time, because a calm stablecoin feed legitimately goes up to a day without an update
   > The staleness limit must follow the feed's own heartbeat. Too tight and your protocol halts during quiet markets; too loose (a day on ETH/USD) and you accept badly stale prices.

## @further
- [Chainlink docs: Off-Chain Reporting](https://docs.chain.link/architecture-overview/off-chain-reporting) — how a round, the leader, the report and the transmitters work.
- [Chainlink Data Feeds](https://docs.chain.link/data-feeds) — deviation and heartbeat, `latestRoundData`, and how to check freshness.
- [CCIP off-chain architecture](https://docs.chain.link/ccip/concepts/architecture/offchain/overview) — committing and executing DONs, and the current status of the Risk Management Network.
- [Chainlink Runtime Environment overview](https://docs.chain.link/cre/getting-started/overview) — triggers, capabilities and workflows.
- [RFC 9381: Verifiable Random Functions](https://www.rfc-editor.org/rfc/rfc9381) — the ECVRF construction behind "exactly one valid proof per seed".
- [Chainlink Reserve announcement](https://chain.link/blog/chainlink-reserve-strategic-link-reserve) — how revenue is converted into LINK and held.

## @next
Chainlink's nodes sign reports on behalf of contracts. What if a network of nodes could sign a Bitcoin transaction for your account — and your account had keys that can only do exactly what you allow? [[near]] shows a sharded chain built around both ideas.
