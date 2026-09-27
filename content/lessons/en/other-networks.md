---
id: other-networks
prereqs: near, appchains, l1-design-space, stablecoins
demo: other-networks
---

# Quick Tour: BNB Chain, TON, Avalanche, Cardano & More

## @hook
There are hundreds of chains, and each one launches with a superlative. You do not need to memorize them. Learn one evaluation card — six lines — and you can read any network in ten minutes. This lesson fills that card for BNB Chain, TON, Avalanche, Cardano, Stellar, the new stablecoin chains and the ways Bitcoin reaches DeFi.

## @bridge
[[near]] showed a sharded chain with scoped keys; [[appchains]] and [[l1-design-space]] gave you the axes along which chains differ: state model, execution, consensus, fees. Now we use those axes as a checklist on the networks we have not visited yet, so the comparison with Ethereum, Solana and the rest becomes routine. This lesson builds Idea ① — state: each chain picks a different state model (accounts, asynchronous actors, extended UTXOs) — and Idea ② — verification: who validates, how many of them, and how quickly a result becomes final.

## @intuition
Every network lesson in this part of the course has followed the same six questions. Written as a card, they are:

1. **Problem** — what did it set out to fix?
2. **Design** — consensus, execution, state model, fees.
3. **Token** — what it is for, supply, burn or inflation.
4. **Running today** — dated numbers: stablecoins, DeFi, users.
5. **Trade-offs** — the main criticism, *and* the strongest defense.
6. **Harbor** — would Remi use it, for what?

Once you have the card, a whole chain compresses into a few lines. BNB Chain, for example: "Ethereum's software, far fewer validators, 0.45-second blocks, fees around half a cent, and the gravity of Binance." That sentence is not a verdict. It is a map of where to look next.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Six evaluation cards: BNB Chain, TON, Avalanche, Cardano, Stellar and stablecoin chains">
<rect x="10" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="116" y="34" text-anchor="middle" class="fx-t-b">BNB Chain</text>
<text x="22" y="60" class="fx-t-sm">PoSA: 45 elected, 21 produce</text><text x="22" y="80" class="fx-t-sm">EVM, 0.45 s blocks</text><text x="22" y="100" class="fx-t-sm">~$0.005 per transfer, burns</text><text x="22" y="120" class="fx-t-bad">few validators, Binance ties</text>
<rect x="234" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="340" y="34" text-anchor="middle" class="fx-t-b">TON</text>
<text x="246" y="60" class="fx-t-sm">masterchain + dynamic shards</text><text x="246" y="80" class="fx-t-sm">async actor messages</text><text x="246" y="100" class="fx-t-sm">~0.4 s blocks, ~1 s finality</text><text x="246" y="120" class="fx-t-ok">Telegram Mini Apps: TON only</text>
<rect x="458" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="564" y="34" text-anchor="middle" class="fx-t-b">Avalanche</text>
<text x="470" y="60" class="fx-t-sm">Snow: poll 20, need 14</text><text x="470" y="80" class="fx-t-sm">X, P, C chains + L1s</text><text x="470" y="100" class="fx-t-sm">L1 validators: ~1.33 AVAX/mo</text><text x="470" y="120" class="fx-t-hl">Helicon: async C-Chain (2026)</text>
<rect x="10" y="156" width="212" height="136" rx="10" class="fx-box"/><text x="116" y="180" text-anchor="middle" class="fx-t-b">Cardano</text>
<text x="22" y="206" class="fx-t-sm">eUTXO + Plutus scripts</text><text x="22" y="226" class="fx-t-sm">Ouroboros Praos (PoS)</text><text x="22" y="246" class="fx-t-sm">on-chain governance, CIP-1694</text><text x="22" y="266" class="fx-t-bad">small DeFi ($69M TVL)</text>
<rect x="234" y="156" width="212" height="136" rx="10" class="fx-box"/><text x="340" y="180" text-anchor="middle" class="fx-t-b">Stellar</text>
<text x="246" y="206" class="fx-t-sm">Stellar Consensus Protocol</text><text x="246" y="226" class="fx-t-sm">anchors issue real assets</text><text x="246" y="246" class="fx-t-sm">built-in order-book DEX</text><text x="246" y="266" class="fx-t-sm">Soroban smart contracts</text>
<rect x="458" y="156" width="212" height="136" rx="10" class="fx-hl"/><text x="564" y="180" text-anchor="middle" class="fx-t-b">Stablecoin chains</text>
<text x="470" y="206" class="fx-t-sm">Plasma · Tempo · Arc</text><text x="470" y="226" class="fx-t-sm">stablecoin pays the gas</text><text x="470" y="246" class="fx-t-sm">fast deterministic finality</text><text x="470" y="266" class="fx-t-bad">permissioned validators (Arc)</text>
</svg>
<figcaption>Figure 1 · Six networks on one card format (as of September 2026). Each card has a design line, a speed or cost line and one line marked green or red for its sharpest strength or criticism. The point is not the ranking; it is that the same questions work for every chain.</figcaption>
</figure>

Numbers help, as long as they are dated and you know what they measure. Here is one snapshot, all from DefiLlama on 2026-09-27:

| Chain | DeFi TVL | Stablecoins | DEX volume, 30 days |
|---|---|---|---|
| Ethereum (reference) | $53.8B | $146.5B | $41.9B |
| Solana (reference) | $6.64B | $17.5B | $76.7B |
| BNB Chain | $5.85B | $13.8B | $34.7B |
| Avalanche | $0.63B | $1.45B | $3.28B |
| TON | $0.057B | $0.74B | $0.11B |
| Cardano | $0.069B | $0.07B | n/a |

> [!THINK] TON holds about $0.74B of stablecoins and $57M of DeFi; BNB Chain holds $13.8B and $5.85B. Why might a game studio still pick TON?
> Predict before you open the answer.
> ---
> Because the studio needs *players*, not TVL. TON is the only blockchain Telegram allows for Mini Apps, so a game that lives inside Telegram has one choice of chain and a very large distribution channel. **The right metric depends on the job.** A lending protocol cares about liquidity; a consumer game cares about where the users already are.

> [!REMI] Remi's shortlist
> Harbor lives on Base, and [[solana]] raised the question of a Solana launch. Now a player suggests a Telegram mini-game — "Harbor Pocket" — that sends players to the main game. Remi fills the card for TON and for BNB Chain before deciding anything, and keeps the final call for [[choosing-a-chain]].

We'll take it in six parts:

- ① BNB Chain: the EVM with an elected validator set
- ② TON: Telegram's chain of asynchronous actors
- ③ Avalanche: sampling consensus and sovereign L1s
- ④ Cardano: eUTXO, research-first, on-chain governance
- ⑤ Stellar and the stablecoin chains
- ⑥ Bitcoin in DeFi, and a checklist for any chain

## @mechanics

### ① BNB Chain: the EVM with an elected validator set

**Problem.** Launched in 2020 as Binance Smart Chain, it offered Ethereum's software and tooling with cheaper, faster blocks, and the distribution of the largest exchange.

**Design.** BSC runs **Proof of Staked Authority** (the engine is called Parlia). Every day **45 active validators** are elected by stake: 21 "Cabinets" plus 24 "Candidates". In each epoch 21 of them produce blocks — 18 Cabinets and 3 Candidates. A validator needs at least 2,000 BNB of self-delegation. Blocks got faster in steps: 3 s → **1.5 s** (Lorentz, 2025-04-29) → **0.75 s** (Maxwell, 2025-06-30) → **0.45 s** (Fermi, **2026-01-14**). The H2 2026 roadmap targets in-memory finality of about 650 ms. Later 2026 forks — Mendel (2026-04-28) and Pasteur (2026-08-25) — tracked Ethereum-style changes; **Jenner**, planned for late November 2026, would add a CAS20 compliant-asset standard and a "Payment Lane" reserving 5% of each block's gas for payments. The minimum gas price is **0.05 gwei** (since about October 2025), roughly $0.005 per transfer. **opBNB**, an OP Stack L2 on top, has 250 ms blocks.

**Token.** BNB is burned two ways: quarterly **Auto-Burn** steering supply toward 100M BNB (the 36th burn on 2026-07-15 left **133.17M BNB**) and **BEP-95**, which burns a share of each block's gas in real time (about 291K BNB so far).

**Running today.** $5.85B DeFi TVL, $13.8B of stablecoins, $34.7B of DEX volume in 30 days (2026-09-27). The four.meme launchpad earned about $96.8M all-time — but only about $208K in the last 30 days.

**Trade-offs.** The criticism is concentration. How many producers would it take to halt a BFT-style chain? The **Nakamoto coefficient** counts it:

$$
\mathrm{NC}_\theta = \min\Big\{\, k : \sum_{j=1}^{k} s_{(j)} > \theta \,\Big\}
$$

where \(s_{(1)} \ge s_{(2)} \ge \dots\) are the entities' shares of stake or block production sorted from largest, and \(\theta\) is the threshold that matters: \(1/3\) to halt a BFT chain, \(1/2\) for a majority, \(2/3\) to finalize anything. For 21 producers with equal shares, each holds \(1/21\); seven of them hold exactly \(7/21 = 1/3\), which is not *more* than \(\theta\), so \(\mathrm{NC}_{1/3} = 8\). The defense: 45 elected validators rotate by stake, the chain is cheap and fast, and it has been in heavy use for six years. Remember that BNB Bridge lost about $570–586M in October 2022 to a proof-verification bug, and BSC was halted to contain it ([[bridges]]).

::demo[other-networks-nakamoto]

> [!WARN] "USDT on BSC" is not issued by Tether
> Tether's own transparency file lists **0 USDT authorized on BNB Chain**, while DefiLlama counts about $9.18B of "USDT" there. That token is Binance-Peg USDT: a representation bridged and backed by Binance, not a Tether issuance. Same ticker, different issuer, different risk. The same question — *who actually stands behind this token on this chain?* — returns in ⑥ for Bitcoin and in [[bridges]] for everything else.

### ② TON: Telegram's chain of asynchronous actors

**Problem.** Designed for Telegram's scale: many users, many small interactions.

**Design.** TON has a **masterchain** (workchain −1) plus the **basechain** (workchain 0), and each workchain splits and merges **shardchains** dynamically — up to \(2^{60}\) shards per workchain in the "Infinite Sharding Paradigm". Contracts are **actors that communicate by asynchronous messages**, so a multi-contract action is **not atomic** — the same trade NEAR makes with receipts, taken further. The VM is the TVM, and the docs call **Tolk** "the primary and only actively supported language" (FunC is unmaintained). Tokens follow **Jettons (TEP-74)**: a master contract plus a separate wallet contract for every holder — closer to Solana's token accounts ([[solana-programs]]) than to an ERC-20 balance mapping. **Catchain 2.0** went live on 2026-04-09: blocks fell from about 2.5 s to about **400 ms** and finality from about 10 s to about **1 s**, with a 6× fee cut around 2026-04-30. TON Core describes the new consensus as "based on Simplex / Alpenglow algorithms".

**Token.** Toncoin supply is about 5.26B total and 2.81B circulating, with no cap (CoinGecko, 2026-09-27).

**Running today.** TON is the **only blockchain allowed for Telegram Mini Apps**: new assets since 2025-01-21, and existing apps had to migrate by 2025-02-21, with TON Connect as the required wallet protocol. USDT on TON launched 2024-04-19; about $551M was issued on 2026-09-27. DeFi TVL was $56.9M, down from a peak of $778M in July 2024 — a fall of about 93%.

**Trade-offs.** Critics see a distribution channel without much financial depth, dependence on one company's rules, and outages (several hours during the DOGS mint rush in August 2024; about 40 minutes on 2025-06-01). Defenders answer that no other chain has a messenger's user base one tap away, and that Catchain 2.0 put it among the fastest networks.

### ③ Avalanche: sampling consensus and sovereign L1s

**Problem.** Fast finality with a large validator set, and a way for projects to launch their own chains.

**Design.** The Primary Network runs three chains: the **X-Chain** (assets), the **P-Chain** (validators and L1 management) and the **C-Chain** (EVM). A Primary Network validator must stake at least 2,000 AVAX; there are about **605** of them, with about 43% of supply staked (2026-09-27). Consensus is **Snow** (Snowman on the linear chains): instead of every validator talking to every other one, a node repeatedly asks a small random sample. It polls \(k = 20\) validators, needs \(\alpha = 14\) matching answers for a poll to count, and finalizes after \(\beta = 20\) successful polls in a row. In a simplified model where a share \(p\) of the network prefers value A and samples are independent,

$$
\Pr[\text{poll succeeds}] = \sum_{j=\alpha}^{k} \binom{k}{j} p^{j} (1-p)^{k-j}
$$

where \(\binom{k}{j}\) counts the ways to pick which \(j\) of the \(k\) sampled validators say A.

> [!EXAMPLE] Why a split network does not finalize
> With \(p = 0.8\), one poll succeeds with probability 0.913, and 20 in a row with \(0.913^{20} \approx 0.163\) — so a node needs several attempts, but gets there. With \(p = 0.9\) a poll succeeds 99.8% of the time and 20 in a row 95.3%. With an even split, \(p = 0.5\), a poll succeeds only 5.8% of the time and 20 in a row has probability about \(1.6 \times 10^{-25}\): **a divided network cannot finalize either side; sampling pushes it toward one value before anyone commits.** (Real Snowman samples by stake, without replacement, and has more rules; the shape is the same.)

::demo[other-networks-snow]

**Avalanche L1s.** With **Etna** (activated **2024-12-16**, ACP-77) "Subnets" became **Avalanche L1s**: their validators no longer stake 2,000 AVAX or validate the Primary Network, and instead pay a continuous P-Chain fee of at least 512 nAVAX per second — about \(512 \times 10^{-9} \times 2{,}592{,}000 \approx 1.33\) AVAX a month. Etna also cut the C-Chain minimum base fee from 25 to 1 nAVAX. **Fortuna** (2025-04-08) brought dynamic C-Chain gas, **Granite** (2025-11-19) a secp256r1/passkey precompile and millisecond timestamps for sub-second blocks, and **Helicon** (**2026-09-22**, AvalancheGo v1.15.0) asynchronous C-Chain execution (ACP-194), a minimum staking period cut from 2 weeks to **48 hours**, and an uptime requirement raised from 80% to 90%.

**Token and usage.** AVAX is capped at **720M** (360M at genesis), fees are burned, and about 443M circulated on 2026-09-27. DeFi TVL $0.63B, stablecoins $1.45B.

**Trade-offs.** Critics point to modest usage relative to the engineering and to value spread across many L1s. Defenders point to quick finality, a large validator set and a now much cheaper way to run a sovereign chain ([[appchains]]).

### ④ Cardano: eUTXO, research-first, on-chain governance

**Problem.** A chain built from peer-reviewed research and formal methods, with governance on-chain.

**Design.** Cardano extends Bitcoin's UTXO model into **eUTXO**: an output can carry a **datum** (data), the spender supplies a **redeemer** (an argument), and a **script** validates the whole transaction against them. Nothing is updated in place — old outputs are consumed and new ones created — so fees can be computed exactly before submission, and transactions touching disjoint inputs can be validated in parallel. The price is design effort: two users who want to spend the *same* output (say, a shared pool) contend for it, so applications must be structured around that.

<figure>
<svg viewBox="0 0 680 184" role="img" aria-label="An eUTXO transaction consuming a script-locked output with a datum and a redeemer">
<defs><marker id="other-networks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="180" height="76" rx="8" class="fx-box"/><text x="100" y="52" text-anchor="middle" class="fx-t-b">UTXO #7</text><text x="100" y="72" text-anchor="middle" class="fx-t-sm">boat token, script-locked</text><text x="100" y="90" text-anchor="middle" class="fx-t-sm">datum: seller, 95 ADA</text>
<rect x="10" y="124" width="180" height="40" rx="8" class="fx-box"/><text x="100" y="149" text-anchor="middle" class="fx-t-sm">buyer's UTXO: 100 ADA</text>
<rect x="240" y="30" width="190" height="134" rx="8" class="fx-hl"/><text x="335" y="52" text-anchor="middle" class="fx-t-b">Transaction</text><text x="335" y="74" text-anchor="middle" class="fx-t-sm">consumes both inputs</text><text x="335" y="94" text-anchor="middle" class="fx-t-hl">redeemer: "buy"</text><text x="335" y="114" text-anchor="middle" class="fx-t-sm">script sees datum,</text><text x="335" y="130" text-anchor="middle" class="fx-t-sm">redeemer and the whole tx</text><text x="335" y="154" text-anchor="middle" class="fx-t-sm">fee known in advance</text>
<rect x="480" y="30" width="190" height="56" rx="8" class="fx-ok"/><text x="575" y="52" text-anchor="middle" class="fx-t-b">new UTXO</text><text x="575" y="72" text-anchor="middle" class="fx-t-sm">95 ADA to the seller</text>
<rect x="480" y="108" width="190" height="56" rx="8" class="fx-ok"/><text x="575" y="130" text-anchor="middle" class="fx-t-b">new UTXO</text><text x="575" y="150" text-anchor="middle" class="fx-t-sm">boat token + change to buyer</text>
<line x1="190" y1="68" x2="238" y2="68" class="fx-line" marker-end="url(#other-networks-ah)"/><line x1="190" y1="144" x2="238" y2="144" class="fx-line" marker-end="url(#other-networks-ah)"/>
<line x1="430" y1="58" x2="478" y2="58" class="fx-line" marker-end="url(#other-networks-ah)"/><line x1="430" y1="136" x2="478" y2="136" class="fx-line" marker-end="url(#other-networks-ah)"/>
</svg>
<figcaption>Figure 2 · An eUTXO sale on Cardano. The seller listed a boat token in a script-locked output whose datum names the seller and the price; the buyer spends it together with 100 ADA of their own. The script checks the datum, the redeemer and the whole transaction (does the seller receive 95 ADA?). Old outputs are consumed and new ones created, never edited. Two transactions that spend different outputs cannot conflict — and two that want the same output cannot both succeed.</figcaption>
</figure>

Consensus is **Ouroboros Praos** (proof of stake). **Leios** (CIP-164) reached about 6× mainnet throughput on its first public testnet, and IOG aims for "a mainnet-ready Leios by the end of the year" (said 2026-08-27); **Peras** (about 2-minute settlement) has no mainnet date. Governance arrived in steps: **Chang** (2024-09-01) opened the Conway era with Plutus V3 and DRep registration; **Plomin** (2025-01-29) turned on full **CIP-1694** governance — delegated representatives (DReps), stake pool operators and a Constitutional Committee vote on changes and treasury withdrawals; the Constitution was enacted on-chain in February 2025; and the **van Rossem** hard fork (**2026-07-18**, protocol version 11) added new Plutus built-ins. By 2026-09-27, 70 treasury withdrawals had been enacted, about ₳804M in total.

**Token and usage.** ADA's maximum supply is 45B; about 38.90B had been issued. DeFi TVL was $68.8M on 2026-09-27, down from $721M in December 2024. USDCx (backed by Circle's xReserve) went live 2026-02-27; the Hydra L2 entered its "adoption phase" on 2026-02-20; **Midnight**, a ZK privacy partner chain with a tradable NIGHT token and a shielded fee resource DUST, produced its first mainnet block on 2026-03-18.

**Trade-offs.** Critics: slow delivery and little DeFi. On 2025-11-21 a malformed transaction split the chain for about 14 hours; blocks kept coming and Ouroboros reconverged after node fixes. Defenders: formal methods, a live on-chain constitution and treasury governance that few chains have, and a partition that healed without a halt.

### ⑤ Stellar and the stablecoin chains

**Stellar** is a payments network from 2014. Its **Stellar Consensus Protocol** is a *federated* Byzantine agreement: each validator chooses its own **quorum slices** — sets of validators it trusts — and agreement emerges where those slices overlap, instead of from a single global validator list. Real-world assets enter through **anchors**, regulated businesses that issue tokens redeemable for dollars, euros or other assets; a built-in **order-book DEX** converts between them, and **Soroban** adds smart contracts. Franklin Templeton launched its on-chain US money-market fund (BENJI) on Stellar in April 2021 ([[rwa]]), and Circle's CCTP supports Stellar. Our fact sheets hold no dated usage figures for Stellar, so we give none.

The newest category is chains built for one asset: **stablecoins**. The design pattern is shared — the stablecoin pays for gas, finality is fast and deterministic, and validators are often known institutions:

| Chain | Backers or focus | Mainnet | Stablecoins (2026-09-27) | Notes |
|---|---|---|---|---|
| Plasma | built around USD₮ payments | beta 2025-09-25 | ~$1.4–1.5B (peak $6.35B, Oct 2025) | zero-fee USD₮ transfers; 10B XPL initial supply; 1.0 s blocks |
| Tempo | Stripe and Paradigm | 2026-03-18 (chain ID 4217) | ~$0.3B | pathUSD issued by Bridge; ~0.56 s blocks measured |
| Arc | Circle | 2026-09-16 | ~$0.46B | USDC as gas; permissioned founding validators incl. BlackRock, DTCC, ICE, Mastercard, Visa, Standard Chartered |

> [!FACT] The stablecoin-chain trade, as of September 2026
> Stablecoins total about $311.6B ([[stablecoins]]), and most still sit on Ethereum (47.6%) and TRON (30.6%). The new chains bet that payments want predictable fees in dollars, instant final settlement and compliance features more than permissionless validation. Arc's founding validator set is permissioned by design; Plasma's stablecoin balance fell about 77% from its October 2025 peak. Whether issuer-run chains pull activity away from neutral ones is one of the open questions of 2026.

### ⑥ Bitcoin in DeFi, and a checklist for any chain

Bitcoin itself has no smart-contract layer for DeFi (see the [Satoshi Path course](https://evidex-cloud.github.io/nextdawn-satoshi-path/)), so BTC reaches DeFi through designs that sit on a trust spectrum:

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="The trust spectrum of ways to use bitcoin outside Bitcoin">
<defs><marker id="other-networks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="12" width="150" height="80" rx="8" class="fx-bad"/><text x="85" y="36" text-anchor="middle" class="fx-t-b">Custodial wrap</text><text x="85" y="56" text-anchor="middle" class="fx-t-sm">WBTC, cbBTC</text><text x="85" y="74" text-anchor="middle" class="fx-t-sm">trust custodians</text>
<rect x="180" y="12" width="150" height="80" rx="8" class="fx-gold"/><text x="255" y="36" text-anchor="middle" class="fx-t-b">Threshold wrap</text><text x="255" y="56" text-anchor="middle" class="fx-t-sm">tBTC, 51-of-100</text><text x="255" y="74" text-anchor="middle" class="fx-t-sm">trust a signer quorum</text>
<rect x="350" y="12" width="150" height="80" rx="8" class="fx-blue"/><text x="425" y="36" text-anchor="middle" class="fx-t-b">BitVM bridge</text><text x="425" y="56" text-anchor="middle" class="fx-t-sm">Citrea Clementine</text><text x="425" y="74" text-anchor="middle" class="fx-t-sm">1-of-n honest</text>
<rect x="520" y="12" width="150" height="80" rx="8" class="fx-ok"/><text x="595" y="36" text-anchor="middle" class="fx-t-b">Native staking</text><text x="595" y="56" text-anchor="middle" class="fx-t-sm">Babylon</text><text x="595" y="74" text-anchor="middle" class="fx-t-sm">BTC stays on Bitcoin</text>
<line x1="20" y1="118" x2="660" y2="118" class="fx-line-thick" marker-end="url(#other-networks-ah2)"/>
<text x="340" y="140" text-anchor="middle" class="fx-t-sm">fewer parties to trust → but newer, smaller and less battle-tested</text>
</svg>
<figcaption>Figure 3 · How bitcoin is used outside Bitcoin, ordered by whom you must trust (September 2026). The trust-minimized end is real but tiny: about 150 BTC crossed the first BitVM bridge in six months, against about 116,000 in WBTC alone.</figcaption>
</figure>

- **Custodial wraps.** **WBTC**: 116,132 on Ethereum (2026-09-27), down from about 152k in September 2024, after BitGo moved custody into a joint venture with BiT Global (tied to Justin Sun and the TRON ecosystem); Coinbase suspended WBTC trading on 2024-12-19. **cbBTC** (Coinbase, launched 2024-09-12) holds about 97k. Others: BTCB (Binance) about 68k, Lombard LBTC about 10.3k, Circle's **cirBTC** (2026-06-09) about 4.2k. The researcher's sum of wrappers is about 320k BTC, roughly 1.6% of supply (a derived figure; no single dashboard exists).
- **Threshold wraps.** **tBTC** is minted by 51-of-100 threshold-ECDSA signer groups picked from an operator allowlist; about 4.2k.
- **BitVM bridges** need no Bitcoin soft fork: a 1-of-n honest fraud-proof game. **Citrea** and its **Clementine** BitVM2 bridge went live 2026-01-27, with about 150 BTC bridged in six months. **Stacks** sBTC (withdrawals live since 2025-04-30) held about 2.48k BTC.
- **Native staking.** **Babylon** keeps BTC on Bitcoin in a Taproot output with timelock, unbonding and slashing paths; finality providers sign with EOTS, and double-signing leaks their key, enabling the slashing transaction. About 40.5k BTC (2026-09-27), down from about 61.8k in December 2025. **Lightning** public capacity is about 3.7k BTC.

Now the checklist that turns all of this into a decision. Give each criterion a score \(s_i\) from 0 to 5 and a weight \(w_i\) that reflects *your* job, then

$$
S = \frac{\sum_i w_i\, s_i}{\sum_i w_i}
$$

where \(S\) is the weighted score on the same 0–5 scale. The criteria worth scoring for any chain: security model and validator openness (Nakamoto coefficient, permissioned or not), finality and speed, cost per action, users and liquidity *where your users are*, tooling and language, incident record, token and governance risk, and regulatory posture.

> [!REMI] Scoring Harbor Pocket
> Remi weights the Telegram mini-game's needs: distribution 0.4, cost 0.2, tooling 0.2, decentralization 0.2. Remi's own scores: TON 5, 4, 2, 2; Base 1, 5, 5, 3. Then \(S_{\text{TON}} = 0.4 \times 5 + 0.2 \times 4 + 0.2 \times 2 + 0.2 \times 2 = 3.6\) and \(S_{\text{Base}} = 0.4 + 1.0 + 1.0 + 0.6 = 3.0\). For *this* product TON wins; for HBR's treasury and DAO, the same method with different weights keeps Base on top. The scores are judgments — the method makes them explicit and arguable.

The main demo below does this with dated numbers from the fact sheets. Where a figure is missing, it says "n/a" and scores it neutrally — **a gap in the data is information too.**

## @analogy
Evaluating chains is like touring harbors to decide where to dock a fleet. You carry one inspection sheet: who runs the port authority and how many officials must sign a permit (validators and consensus); how the docks are laid out — one long pier everyone shares, or many small piers that pass messages by runner (state model and sharding); what a berth costs per night (fees); how many ships and cargo already call there (usage); what went wrong last season (incidents); and whether the port suits *your* ships.

BNB is the big commercial port run by a small board, efficient and busy. TON is the port attached to the city's largest market, where everyone already walks by. Avalanche lets you build your own private marina next to the main harbor for a monthly fee. Cardano is the port whose harbor charter was debated for years and is now voted on by the dockworkers. Stellar is the old customs house that specializes in currency exchange. The stablecoin chains are private terminals built by shipping companies for their own containers. And the bitcoin options are different ways of getting cargo off an island with no port crane: hand it to a trusted ferryman, to a committee, or use a slow but guarded channel.

Where the analogy breaks: a harbor cannot change its layout overnight, while chains ship hard forks every few months — BSC's block time fell by a factor of about seven in nine months. Your inspection sheet expires quickly; date every line.

## @misconceptions
- **“BSC has 3-second blocks and 21 validators.”** — As of September 2026, blocks are 0.45 s (Fermi, January 2026) and 45 validators are elected daily, of which 21 produce blocks in each epoch.
- **“TON has ~5-second blocks and you write contracts in FunC.”** — Catchain 2.0 (April 2026) brought about 400 ms blocks and about 1 s finality, and Tolk is the only actively supported language.
- **“Avalanche subnet validators must stake 2,000 AVAX.”** — Since Etna (December 2024), Avalanche L1 validators pay about 1.33 AVAX a month instead; since Helicon (September 2026), the Primary Network's minimum staking period is 48 hours.
- **“Cardano has no smart contracts or on-chain governance.”** — Plutus scripts run on eUTXO (V3 since Chang, 2024), and full CIP-1694 governance has been live since Plomin (January 2025).
- **“WBTC is custodied only by BitGo in the US, and wrapped BTC is the same everywhere.”** — Since August 2024 WBTC custody runs through a BitGo–BiT Global joint venture; cbBTC, tBTC, BTCB and others each carry a different custodian or signer set.
- **“A higher TVL always means a better chain.”** — TVL measures one job (DeFi liquidity). For payments, games or institutions, distribution, finality or compliance may matter more; score the job, not the headline.

## @takeaways
- Use one six-line card for every network: problem, design, token, running today (dated), trade-offs with the strongest defense, and fit for your project.
- BNB Chain is a fast, cheap EVM with an elected set of 45 validators (21 producing); TON is Telegram's sharded chain of asynchronous actors with ~0.4 s blocks; Avalanche uses repeated random sampling and cheap sovereign L1s; Cardano runs eUTXO with on-chain governance.
- Stablecoin chains (Plasma, Tempo, Arc) trade permissionless validation for dollar-denominated fees, fast finality and compliance.
- Bitcoin reaches DeFi mostly through custodial wrappers (~320k BTC); trust-minimized options (BitVM bridges, Babylon staking) are live but small.
- Weighted scores and Nakamoto coefficients make judgments explicit; they are only as good as dated inputs, and missing data is itself a signal.

## @quiz
1. Twenty-one producers each hold an equal share of block production. What is the Nakamoto coefficient for halting a BFT chain (\(\theta = 1/3\))?
   - [ ] 7
   - [x] 8
   - [ ] 11
   - [ ] 21
   > Seven producers hold exactly \(7/21 = 1/3\), which is not *more* than one third; the eighth tips it over. For a simple majority (\(\theta = 1/2\)) it would be 11.
2. A studio wants its game inside Telegram. Why does TON's small DeFi TVL matter less than it seems?
   - [x] Because Telegram allows only TON for Mini Apps, so distribution — not liquidity — is the deciding criterion for that job
   - [ ] Because TON has the largest DeFi TVL of any chain
   - [ ] Because TVL on TON is measured in Toncoin, not dollars
   - [ ] Because TON contracts are atomic, unlike other chains
   > The right metric depends on the job. TON's contracts are in fact asynchronous actors, and its DeFi TVL is small ($56.9M on 2026-09-27) — but a Telegram game has no other chain to choose.
3. In Avalanche's Snow consensus a node polls 20 validators and needs 14 matching answers. If the network is split evenly (\(p = 0.5\)), what happens?
   - [ ] The node finalizes whichever value it sees first
   - [ ] The node finalizes both values
   - [ ] The node halts forever by design
   - [x] Polls almost never succeed (about 5.8%), so neither side can reach 20 successes in a row; sampling tips the network toward one value first
   > \(0.058^{20} \approx 1.6 \times 10^{-25}\). Finality needs a strong majority in repeated samples, which is how a sampling protocol stays safe without all-to-all voting.
4. On Cardano, two users try to spend the same script-locked output in the same block. What is the result?
   - [ ] Both succeed, and the balances are merged
   - [x] At most one succeeds; the output can only be consumed once, so apps must design around contention
   - [ ] The script picks the richer user
   - [ ] Both fail, and the output is burned
   > In eUTXO nothing is updated in place: an output is consumed once and replaced by new outputs. That gives exact fees and parallel validation of disjoint transactions, at the price of contention on shared outputs.
5. DefiLlama shows about $9.18B of "USDT" on BNB Chain, but Tether lists 0 USDT authorized there. What explains the gap?
   - [ ] DefiLlama double-counts TRON's USDT
   - [ ] Tether forgot to update its file
   - [x] The token on BSC is Binance-Peg USDT, bridged and backed by Binance rather than issued by Tether
   - [ ] USDT on BSC is an algorithmic stablecoin
   > Same ticker, different issuer, different risk. Always ask who stands behind a token on a given chain — a question that returns for wrapped BTC and every bridged asset.
6. Which way of using BTC outside Bitcoin needs only one honest participant to stay safe, and how big was it in 2026?
   - [ ] WBTC — about 116,000 BTC
   - [ ] tBTC — about 4,200 BTC
   - [ ] cbBTC — about 97,000 BTC
   - [x] A BitVM bridge such as Citrea's Clementine — about 150 BTC bridged in its first six months
   > BitVM uses a 1-of-n honest fraud-proof game with no Bitcoin soft fork. It sits at the trust-minimized end of the spectrum and is still tiny next to custodial wrappers.

## @further
- [BNB Chain validator overview](https://docs.bnbchain.org/bnb-smart-chain/validator/overview/) — PoSA, Cabinets and Candidates, and how producers are chosen.
- [TON docs: sub-second blocks](https://docs.ton.org/subsecond) — what Catchain 2.0 changed in April 2026.
- [Avalanche consensus](https://build.avax.network/docs/primary-network/avalanche-consensus) — the Snow family and its k, α, β parameters.
- [Cardano eUTXO explainer](https://docs.cardano.org/about-cardano/learn/eutxo-explainer) — datums, redeemers and why fees are predictable.
- [Telegram Mini Apps blockchain guidelines](https://core.telegram.org/bots/blockchain-guidelines) — why Mini Apps must use TON.
- [BitVM](https://bitvm.org/) — the 1-of-n honest bridge design behind Clementine.
- [DefiLlama chains](https://defillama.com/chains) — re-pull TVL and stablecoin numbers before quoting them.

## @next
Every chain on these cards is an island: none can see the others' state. Moving HBR, USDC or BTC between them needs someone — or something — to tell one chain what happened on another. [[bridges]] asks who that is, and why the wrong answers have cost billions.
