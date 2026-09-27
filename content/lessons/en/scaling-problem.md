---
id: scaling-problem
prereqs: nodes-clients, gas-eip1559, account-abstraction
demo: scaling-problem
---

# The Scaling Trilemma: Why Not Just Make Blocks Bigger

## @hook
Ethereum's base layer can fit about 238 plain transfers per second. One hit game could want almost all of that. The obvious fix, ten-times-bigger blocks, works on day one and quietly breaks the property that makes a blockchain worth using: that anyone can check it. This lesson is about that trade-off, and the three ways out of it.

## @bridge
In [[nodes-clients]] we saw thousands of independent nodes re-execute every block, and in [[gas-eip1559]] we saw the gas limit cap how much work one block may contain. [[account-abstraction]] then made onboarding smooth for Harbor's players: passkeys, a paymaster, no seed phrase. Success brings the next question. If a million players show up, where do all their transactions fit? This lesson builds Idea ② — verification: scaling is hard only because we insist that checking the chain stays cheap. It also touches Idea ① — state: every transaction leaves state behind, and every node must keep it.

## @intuition
Start with the arithmetic. An Ethereum block may use at most **60,000,000 gas**, and a new block arrives every **12 seconds**. A plain ETH transfer, such as Remi's 0.005 ETH thank-you to Sam, costs **21,000 gas**. So the ceiling is

$$
\frac{60{,}000{,}000}{12 \times 21{,}000} \approx 238 \text{ transfers per second}
$$

where the numerator is the gas limit per block, 12 is the block time in seconds and 21,000 is the gas of one transfer. That ceiling is shared by the whole world, and real transactions are bigger than a plain transfer. In the week of 19–25 September 2026, Ethereum's base layer averaged about **22 transactions per second** (L2BEAT).

> [!REMI] What if Harbor becomes a hit?
> Remi daydreams about **1,000,000 daily players**, each making 20 on-chain actions a day: buying a pass, trading a boat, claiming a reward. That is \(20{,}000{,}000 / 86{,}400 \approx 231\) transactions per second. Harbor alone would need 97% of Ethereum's entire capacity for plain transfers, and more than twice the capacity for token transfers. Meanwhile Base, where Harbor actually lives, processed about 7.1 million transactions on 26 September 2026 (growthepie). How can Base do what Ethereum cannot?

The obvious answer is to raise the limit. Make blocks ten times bigger and you get ten times the throughput. Nothing in the software stops you: validators vote the gas limit up or down a little each block. So why did it take until late 2025 to go from 30M to 60M?

Because of who has to keep up. Every full node downloads every block, re-executes every transaction, and stores the resulting state. A validator must do that within a few seconds, before it votes. Ten-times-bigger blocks mean ten times the bandwidth, ten times the computation, and ten times the state growth, every block, forever. Home machines drop out first, then small operators, until only data centers can verify. The chain still produces blocks, but "don't trust, verify" quietly becomes "trust the few who can verify".

This tension has a name: the **scalability trilemma**. A blockchain wants three things at once: **scalability** (lots of throughput), **security** (an attacker needs a large share of the stake or hash power), and **decentralization** — which, for our purposes, means *cheap verification*: an ordinary computer can check that the rules were followed. With simple techniques you get two of the three.

<figure>
<svg viewBox="0 0 640 330" role="img" aria-label="The scalability trilemma with example designs placed inside the triangle">
<defs><marker id="scaling-problem-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<polygon points="320,40 80,290 560,290" class="fx-area-hl"/>
<polygon points="320,40 80,290 560,290" fill="none" class="fx-line-thick"/>
<text x="320" y="28" text-anchor="middle" class="fx-t-b">Security</text>
<text x="80" y="312" text-anchor="middle" class="fx-t-b">Decentralization</text>
<text x="80" y="326" text-anchor="middle" class="fx-t-sm">(cheap to verify)</text>
<text x="560" y="312" text-anchor="middle" class="fx-t-b">Scalability</text>
<text x="560" y="326" text-anchor="middle" class="fx-t-sm">(throughput)</text>
<circle cx="190" cy="175" r="8" class="fx-fill-orange"/>
<text x="176" y="156" text-anchor="end" class="fx-t-b">Ethereum L1</text>
<text x="176" y="172" text-anchor="end" class="fx-t-sm">60M gas / 12 s</text>
<circle cx="450" cy="178" r="8" class="fx-fill-blue"/>
<text x="462" y="164" class="fx-t-b">High-throughput L1</text>
<text x="462" y="180" class="fx-t-sm">big hardware, fast slots</text>
<circle cx="518" cy="268" r="8" class="fx-fill-red"/>
<text x="546" y="254" class="fx-t-bad">few servers,</text>
<text x="546" y="270" class="fx-t-bad">huge blocks</text>
<circle cx="320" cy="222" r="9" class="fx-fill-green"/>
<text x="320" y="252" text-anchor="middle" class="fx-t-ok">Rollups on Ethereum</text>
<text x="320" y="268" text-anchor="middle" class="fx-t-sm">execute elsewhere, verify on L1</text>
<path d="M200,182 Q250,215 308,220" fill="none" class="fx-line-hl fx-dash" marker-end="url(#scaling-problem-ah)"/>
</svg>
<figcaption>Figure 1 · The trilemma as a map. Ethereum's base layer sits on the security–decentralization edge; a high-throughput L1 moves toward scalability by asking more of each node; a chain run by a few servers has throughput and little else. Rollups try to move toward the middle without making verification expensive.</figcaption>
</figure>

> [!THINK] You double the gas limit. Bandwidth, computation and state all double per block. Which of the three hurts node operators the most over time?
> Predict before you open the answer.
> ---
> State. Bandwidth and computation are spent once per block and then forgotten. State (balances, contract storage) must be kept to check every future block, so it accumulates year after year. Old block history can be pruned; current state cannot.

Try the ceiling yourself. The inline model below lets you set your own connection and machine and shows the largest gas limit you could still follow:

::demo[scaling-problem-node]

There are three ways out of the trilemma. **Bigger machines**: accept that verifying needs strong hardware and optimize it hard. **Sharding**: split the work so each node checks only a part. **Rollups**: move execution off the base layer, and make the base layer check the result cheaply. Ethereum chose the third road in 2020, and since 2025 it has also been widening the base layer itself.

We'll take it in five parts:

- ① Throughput arithmetic: what a block can hold
- ② The three costs of a bigger block: bandwidth, computation, state
- ③ The trilemma, stated precisely: what "cheap verification" means
- ④ Three roads: bigger machines, sharding, rollups
- ⑤ State of play (September 2026): scaling L1 and L2 together

## @mechanics

### ① Throughput arithmetic: what a block can hold

Throughput is a ratio of three numbers:

$$
\text{TPS} = \frac{G \times u}{t \times g_{\text{tx}}}
$$

where \(G\) is the gas limit per block, \(u\) the share of the limit actually used (1 for a full block), \(t\) the block time in seconds, and \(g_{\text{tx}}\) the gas of one transaction.

> [!EXAMPLE] Three kinds of transaction, one block
> With \(G = 60\text{M}\), \(t = 12\) s and full blocks (\(u = 1\)):
> - Plain ETH transfer, \(g_{\text{tx}} = 21{,}000\): \(60\text{M} / (12 \times 21{,}000) \approx 238\) per second.
> - A token transfer, which runs contract code and touches storage. Run through the course's EVM it costs 21,572 intrinsic + 29,127 execution = **50,699 gas**: \(60\text{M} / (12 \times 50{,}699) \approx 99\) per second.
> - The average real L1 transaction. In September 2026 blocks were about 50.5% full and carried about 1.91M transactions a day, so the average is \(60\text{M} \times 0.505 \times 7{,}200 / 1.91\text{M} \approx 114{,}000\) gas. At \(u = 0.505\) that gives \(\approx 22\) per second, which is exactly what L2BEAT measures.

So "TPS" is a slippery number: it depends on what a transaction does. A chain of plain transfers looks fast; a chain of swaps and mints looks slow. A cleaner unit is **gas per second**: Ethereum's base layer offers \(60\text{M}/12 = 5\) Mgas/s of capacity and used about 2.5 Mgas/s on 26 September 2026, while Base used about 16.8 Mgas/s the same day (growthepie). Watch for the other trap too: about 70% of all transactions that L2BEAT counts on L2s come from a single exchange rollup, Lighter. A big TPS number tells you little about broad adoption.

The main demo below this lesson ("Try it yourself") turns these knobs: gas limit, block time, transaction type, fullness, and Harbor's demand.

### ② The three costs of a bigger block: bandwidth, computation, state

A block is useful only if the network can agree on it quickly. Today an attester votes **4 seconds** into each 12-second slot (one third of the slot; Glamsterdam, which is not live yet, would move this to 3 seconds). Before voting, a validator must receive the block, re-execute it and confirm the result. Three costs grow with \(G\):

**Bandwidth.** Blocks must travel. Rules bound the worst case: since Pectra, a transaction heavy in calldata pays at least **40 gas per non-zero byte** (EIP-7623), so a 60M-gas block can carry at most \(60\text{M}/40 = 1.5\) MB of non-zero calldata (zero bytes are cheaper but compress to almost nothing), and Fusaka capped a block's encoded size at about 10 MiB (EIP-7934). Rollup data travels separately, in blobs: 14 per block on target and 21 at most, 128 KiB each, and nodes sample blobs instead of downloading all of them ([[data-availability]]).

**Computation.** Every node re-executes every transaction. What matters is not the average block but the **worst** one an attacker can build — for example, one crammed with cold storage reads at 2,100 gas each. Raising \(G\) raises the worst case by the same factor.

**State.** This is the cost that never goes away. A new storage slot, such as a first-time token balance, costs 22,100 gas today (20,000 to set plus 2,100 for the cold access) and adds at least 64 bytes to the state every node keeps (a 32-byte key plus a 32-byte value; the database stores more). Per year:

$$
\Delta S_{\text{year}} = \frac{\phi \, G}{g_{\text{slot}}} \times b_{\text{slot}} \times \frac{T_{\text{year}}}{t}
$$

where \(\phi\) is the share of gas spent creating new slots, \(g_{\text{slot}} = 22{,}100\) gas per new slot, \(b_{\text{slot}} = 64\) bytes, \(T_{\text{year}} \approx 3.156 \times 10^{7}\) seconds and \(t = 12\) s, so there are about 2.63 million blocks a year.

> [!EXAMPLE] How fast can the state grow?
> Worst case, every unit of gas creates new slots (\(\phi = 1\)): \(60\text{M}/22{,}100 \approx 2{,}715\) slots per block, \(\times 64\) bytes \(\approx 174\) KB per block, \(\times 2.63\text{M}\) blocks \(\approx 457\) GB per year. A milder \(\phi = 5\%\) gives about 23 GB per year. At a 200M limit the worst case becomes about 1.5 TB per year, more than half of the 2 TB disk a node fits on today.

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Three costs of a bigger block and how they scale">
<rect x="20" y="20" width="190" height="96" rx="10" class="fx-box"/>
<text x="115" y="44" text-anchor="middle" class="fx-t-b">Bandwidth</text>
<text x="115" y="66" text-anchor="middle" class="fx-t-sm">receive and relay each block</text>
<text x="115" y="84" text-anchor="middle" class="fx-t-sm">within seconds</text>
<text x="115" y="104" text-anchor="middle" class="fx-t-hl">grows with G/t, then gone</text>
<rect x="235" y="20" width="190" height="96" rx="10" class="fx-box"/>
<text x="330" y="44" text-anchor="middle" class="fx-t-b">Computation</text>
<text x="330" y="66" text-anchor="middle" class="fx-t-sm">re-execute the worst block</text>
<text x="330" y="84" text-anchor="middle" class="fx-t-sm">an attacker can build</text>
<text x="330" y="104" text-anchor="middle" class="fx-t-hl">grows with G/t, then gone</text>
<rect x="450" y="20" width="190" height="96" rx="10" class="fx-bad"/>
<text x="545" y="44" text-anchor="middle" class="fx-t-b">State</text>
<text x="545" y="66" text-anchor="middle" class="fx-t-sm">balances and storage needed</text>
<text x="545" y="84" text-anchor="middle" class="fx-t-sm">to check every future block</text>
<text x="545" y="104" text-anchor="middle" class="fx-t-bad">grows with G × years, kept</text>
<line x1="60" y1="226" x2="630" y2="226" class="fx-axis"/>
<rect x="80" y="206" width="90" height="20" class="fx-fill-muted"/>
<rect x="190" y="188" width="90" height="38" class="fx-fill-muted"/>
<rect x="300" y="170" width="90" height="56" class="fx-fill-muted"/>
<rect x="410" y="152" width="90" height="74" class="fx-fill-red"/>
<rect x="520" y="134" width="90" height="92" class="fx-fill-red"/>
<text x="125" y="244" text-anchor="middle" class="fx-t-sm">year 1</text>
<text x="235" y="244" text-anchor="middle" class="fx-t-sm">year 2</text>
<text x="345" y="244" text-anchor="middle" class="fx-t-sm">year 3</text>
<text x="455" y="244" text-anchor="middle" class="fx-t-sm">year 4</text>
<text x="565" y="244" text-anchor="middle" class="fx-t-sm">year 5</text>
<text x="70" y="150" class="fx-t-sm">state on disk (schematic)</text>
</svg>
<figcaption>Figure 2 · Bandwidth and computation are paid block by block; state piles up. Raising the gas limit makes every future step of the staircase taller, which is why state is priced and planned so carefully.</figcaption>
</figure>

> [!WARN] Limits are set for the worst case, not the average
> An attacker does not send average transactions. If a block can be filled with the most expensive operation per gas, some block eventually will be. That is why Ethereum pairs gas-limit increases with repricing: EIP-7623 raised the calldata floor (2025), and the proposed EIP-8037 in Glamsterdam, which is not live, would charge **97,920 "state gas"** for a new storage slot, about 4.9 times today's 20,000 for the write itself (22,100 with the cold access), before the limit rises further.

Some of the pressure can be relieved. Since July 2025 clients may drop pre-Merge block history, saving 300–500 GB, so a full node fits on a 2 TB disk. An Ethereum Foundation team found that about 80% of state has not been touched for over a year (December 2025). Both point to the long-term plan, **statelessness**: validators check blocks with proofs instead of holding all the state. That plan is part of [[ethereum-roadmap]].

### ③ The trilemma, stated precisely: what "cheap verification" means

The trilemma is not a law of physics. It is an engineering observation: with simple techniques, where every node does all the work, you cannot have all three. Make it precise by asking what a verifier must do compared with what the chain does. Call it the **verification ratio**:

$$
v = \frac{\text{work one verifier does}}{\text{work the whole chain does}}
$$

where "work" can be counted in gas executed, bytes downloaded or state stored. In a classic blockchain \(v = 1\): every node re-executes everything, so throughput can never exceed what one ordinary node can do. Every scaling design is really an attempt to push \(v\) below 1 without trusting anyone:

| Design | Who executes | What a verifier does | \(v\) |
|---|---|---|---|
| Classic L1 (Ethereum today) | every node | re-executes everything | 1 |
| Bigger machines | every node, on strong hardware | re-executes everything, faster | 1, but the "ordinary node" gets expensive |
| Sharding | each shard's validators | checks one shard, trusts the others' committees | about 1/k for k shards |
| Optimistic rollup | the sequencer | nothing, unless it spots a fraud and challenges | about 0 in the happy path |
| ZK rollup | the sequencer and a prover | checks one succinct proof | tiny |

How tiny is "tiny"? A zkVM proof wrapped for Ethereum is about 260 bytes and costs about 270,000 gas to check on chain, according to Succinct's SP1 documentation (September 2026). Re-executing a full 60M-gas block costs 60M gas. \(60{,}000{,}000 / 270{,}000 \approx 222\): checking the proof is over two hundred times less work than re-executing, and the gap widens as blocks grow, because the proof check stays roughly constant. [[zk-rollups]] shows how.

> [!HISTORY] The block-size war
> Bitcoin fought this battle first. From 2015 to 2017 its community argued over raising the 1 MB block limit. The small-block side won on Bitcoin, arguing that home users must be able to verify, and in 2017 a group forked off Bitcoin Cash with bigger blocks. The Satoshi Path course tells that story; Ethereum inherited its conclusion: keep full verification affordable, and scale by other means.

### ④ Three roads: bigger machines, sharding, rollups

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Three ways to scale: vertical, sharding and rollups">
<defs><marker id="scaling-problem-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="110" y="22" text-anchor="middle" class="fx-t-b">① Bigger machines</text>
<rect x="40" y="40" width="140" height="120" rx="10" class="fx-blue"/>
<text x="110" y="95" text-anchor="middle" class="fx-t-b">one global state</text>
<text x="110" y="115" text-anchor="middle" class="fx-t-sm">parallel execution</text>
<text x="110" y="190" text-anchor="middle" class="fx-t-sm">every node still does it all,</text>
<text x="110" y="206" text-anchor="middle" class="fx-t-sm">on data-center hardware</text>
<text x="330" y="22" text-anchor="middle" class="fx-t-b">② Sharding</text>
<rect x="250" y="40" width="46" height="120" rx="8" class="fx-box"/>
<rect x="307" y="40" width="46" height="120" rx="8" class="fx-box"/>
<rect x="364" y="40" width="46" height="120" rx="8" class="fx-box"/>
<text x="273" y="104" text-anchor="middle" class="fx-t-sm">A</text>
<text x="330" y="104" text-anchor="middle" class="fx-t-sm">B</text>
<text x="387" y="104" text-anchor="middle" class="fx-t-sm">C</text>
<text x="330" y="190" text-anchor="middle" class="fx-t-sm">each node checks one lane;</text>
<text x="330" y="206" text-anchor="middle" class="fx-t-sm">cross-lane calls get hard</text>
<text x="550" y="22" text-anchor="middle" class="fx-t-b">③ Rollups</text>
<rect x="480" y="40" width="140" height="44" rx="10" class="fx-ok"/>
<text x="550" y="67" text-anchor="middle" class="fx-t-b">L2: executes</text>
<rect x="480" y="116" width="140" height="44" rx="10" class="fx-hl"/>
<text x="550" y="136" text-anchor="middle" class="fx-t-b">L1: data + proof</text>
<text x="550" y="152" text-anchor="middle" class="fx-t-sm">checks cheaply</text>
<line x1="550" y1="84" x2="550" y2="113" class="fx-line" marker-end="url(#scaling-problem-ah2)"/>
<text x="560" y="103" class="fx-t-sm">batches</text>
<text x="550" y="190" text-anchor="middle" class="fx-t-sm">L1 is the judge and archive,</text>
<text x="550" y="206" text-anchor="middle" class="fx-t-sm">not the worker</text>
</svg>
<figcaption>Figure 3 · Three roads. Only the third lowers the verification ratio without trusting a committee: the base layer stops doing the work and starts checking it.</figcaption>
</figure>

**Road 1: bigger machines (vertical scaling).** Keep one global state and make each node do more, faster: parallel execution, pipelining, fast networking. [[solana]] is the flagship. Its slots have been 250 ms since 16 September 2026, its block budget was raised to a 100M compute-unit baseline in July 2026 (scaled to the slot length), and about 687 validators run it, on hardware far beyond a laptop. The EVM world has its own versions ([[parallel-evms]]): Monad, for example, runs 300 ms blocks of up to 150M gas. The strongest defense of this road: hardware and bandwidth get cheaper every year, and one global state keeps everything composable. The cost: fewer people can afford to verify, and the ratio \(v\) stays at 1.

**Road 2: sharding.** Split the state into lanes and assign different validators to each. A node checks one lane and trusts the committees of the others (NEAR's Nightshade is a live example, [[near]]). Ethereum's original "Eth2" plan also split execution across many shard chains. It was set aside in favor of rollups, the "rollup-centric roadmap" of 2020, because rollups could deliver the scaling with far less protocol complexity. What survived is **data sharding**: blobs spread over many nodes and checked by sampling (PeerDAS, live since December 2025).

**Road 3: rollups.** Let a separate chain do the execution, and make Ethereum store its data and judge its results. The base layer no longer re-executes Harbor's transactions. It checks either a fraud proof when someone disputes a result ([[optimistic-rollups]]) or a validity proof attached to every batch ([[zk-rollups]]). Anyone can still rebuild the rollup's state from data on L1, so nothing has to be taken on trust — at least in principle. The rest of this stage is about the fine print in that sentence.

### ⑤ State of play (September 2026): scaling L1 and L2 together

> [!FACT] Where scaling stands, as of September 2026
> - **L2s carry most activity.** In the week of 19–25 September 2026, projects tracked by L2BEAT averaged about 199M transactions a day (≈2,308 per second; roughly 70% of it from Lighter), against about 1.91M a day (≈22 per second) on Ethereum L1. L2s secure about $44.7B (27 September 2026).
> - **L1 is scaling too.** Validators raised the gas limit from 30M to about 36M (February 2025), 45M (July 2025) and 60M (late November 2025), by signalling, not by a hard fork. Blob capacity rose from 3/6 per block (2024) to 14/21 (January 2026) with PeerDAS.
> - **Next.** Glamsterdam (block-level access lists for parallel execution, state repricing) is in public testing: Sepolia on 6 October 2026, mainnet targeted for Q4 2026 with no date. Core developers aligned on a **200M gas-limit floor** as the post-Glamsterdam target (May 2026). None of this is live.
> - **Strategy.** The EF (March 2026) now describes L1 as the hub for settlement and liquidity, and L2s as the place for differentiation and extra scale. Its long-term "gigagas L1" goal relies on validators checking zk proofs instead of re-executing (the EF's strawmap, which is explicitly not an official roadmap).

The rollup-centric roadmap of 2020 said: keep L1 small and let L2s scale. The 2025–26 update says: scale both, carefully. L1 grows as fast as cheap verification allows (repricing, access lists, eventually proofs), and L2s carry the bulk. Base's own numbers show the gap: a 400M gas limit with 2-second blocks, 6× faster blocks and about 7× more gas per block than L1. Base can do that safely only because Ethereum checks Base's work instead of redoing it. The next lesson opens that machine.

## @analogy
Imagine a village that keeps one ledger of who owns what, and every household re-audits every page each evening. Nobody needs to trust the clerk, because everybody checks. As the village grows, the ledger thickens. Double the pages and some households can no longer finish before bedtime. Double again and only the families who hired a professional accountant keep up. The ledger still exists, but most villagers now trust the accountants — the very thing the ledger was meant to avoid.

The village has three options. It can buy every household a faster accountant (bigger machines), which works until the accountants get too expensive. It can split the ledger by street, each household auditing only its own street and trusting the other streets' auditors (sharding). Or it can let a busy bookkeeping office write the daily pages, as long as the office pins a copy of every receipt on the town board and either anyone can challenge a wrong page within a week, or the office attaches an auditor's stamp nobody can forge (rollups). Households then check a stamp or wait for challenges instead of redoing the sums.

Where the analogy breaks: real accountants can be bribed; fraud proofs and validity proofs are mathematics plus incentives, and they rely only on the receipts being public. Villagers also don't face attackers who craft the most exhausting possible receipt on purpose, which is exactly what block limits must survive. And the town board fills up: the data itself is a scarce resource, which is why data availability gets its own lesson.

## @misconceptions
- **"Ethereum is slow because nobody bothered to raise the limit."** — Validators doubled the gas limit from 30M to 60M during 2025. The limit is set by what an ordinary node can verify in seconds, especially worst-case blocks and state growth, not by laziness.
- **"TPS tells you which chain is best."** — TPS depends on transaction size and on who can verify. A chain run by ten servers can post huge TPS, and about 70% of L2 transactions counted by L2BEAT come from one exchange. Compare gas per second and verification cost instead.
- **"A bigger block only costs a bit more disk."** — It also costs bandwidth and re-execution time inside a 4-second window, and worst-case blocks set the real limit. The state it creates must be kept for good.
- **"The trilemma proves you can never have all three."** — It says simple designs, where everyone re-executes everything, can't. Proofs and data sampling change the ratio between chain work and verifier work, which is the whole point of rollups.
- **"Rollups mean the base layer stopped scaling."** — Ethereum has scaled L1 and L2 together since 2025: 30M → 60M gas, blobs 3/6 → 14/21, and a 200M floor targeted after Glamsterdam, which is not yet live.

## @takeaways
- Throughput is \(G u / (t\, g_{\text{tx}})\): about 238 plain transfers per second at 60M gas and 12 s, and about 22 real transactions per second in practice.
- A bigger block costs bandwidth and computation once, and state forever; limits are set by the worst block an attacker can build.
- "Decentralized" here means cheap verification: the ratio between a verifier's work and the chain's work.
- Three roads out: bigger machines (verification gets expensive), sharding (trust other committees), rollups (L1 stores data and checks proofs).
- As of September 2026, Ethereum scales both layers: 60M gas and 14/21 blobs on L1, while L2s carry about 100 times more transactions.

## @quiz
1. With a 60M gas limit and 12-second blocks, roughly how many plain 21,000-gas ETH transfers fit per second?
   - [ ] About 5,000,000
   - [x] About 238
   - [ ] About 2,857
   - [ ] About 22
   > \(60{,}000{,}000 / (12 \times 21{,}000) \approx 238\). About 22 is what L1 actually carries, because the average real transaction uses about 114,000 gas and blocks run half full.
2. Why is state growth the hardest cost of raising the gas limit?
   - [ ] Because every validator must re-sign the whole state each epoch
   - [ ] Because state is sent over the network twice per block
   - [x] Because nodes must keep current state to check every future block, so it accumulates, while bandwidth and computation are spent once per block
   - [ ] Because storage opcodes are the most expensive operations per gas
   > Bandwidth and execution are paid block by block and forgotten. State stays: every new slot adds at least 64 bytes that every node keeps. Old block history can be pruned; current state cannot.
3. A chain raises its gas limit 4× without changing prices. What happens to the worst-case state growth per year?
   - [x] It also rises about 4×
   - [ ] It stays the same, because blocks are rarely full
   - [ ] It falls, because fees drop
   - [ ] It rises 16×, because state grows quadratically
   > \(\Delta S_{\text{year}}\) is proportional to \(G\). At 60M the worst case is about 457 GB a year; at 240M it would be about 1.8 TB. That is why Glamsterdam's proposed EIP-8037 reprices new storage slots before the limit goes up.
4. What does "cheap verification" mean for rollups?
   - [ ] The sequencer is trusted, so nobody needs to verify
   - [ ] Rollup nodes run on phones, so they are cheap
   - [ ] Fees are low, so verifying costs little
   - [x] L1 checks a proof, or a dispute when one is raised, instead of re-executing every transaction
   > The verification ratio falls below 1: a zk proof costs about 270,000 gas to check, versus 60M gas to re-execute a full block, and an optimistic rollup needs work only when a fraud is disputed. The data stays on L1 so anyone can rebuild the state.
5. Which statement about 2025–2026 is accurate?
   - [ ] Ethereum froze its gas limit at 30M to push activity to L2s
   - [x] Validators raised the L1 gas limit from 30M to 60M during 2025, and blob capacity went to 14/21
   - [ ] A 200M gas limit went live on mainnet in 2026
   - [ ] Sharding of execution replaced rollups in 2026
   > The 60M limit (late November 2025) and the BPO2 blob parameters (January 2026) are live. The 200M floor is a target for after Glamsterdam, which is still in testing as of September 2026.

## @further
- [Vitalik Buterin: The Limits to Blockchain Scalability (2021)](https://vitalik.eth.limo/general/2021/05/23/scaling.html) — why node requirements, bandwidth and state size cap how far a chain can grow.
- [Vitalik Buterin on scaling the L1 (February 2025)](https://vitalik.eth.limo/general/2025/02/14/l1scaling.html) — the argument for higher L1 gas limits even in an L2-heavy Ethereum.
- [EF: How L1 and L2s can build the strongest possible Ethereum (March 2026)](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) — the current division of labor between the base layer and rollups.
- [EIP-7623: increase calldata cost](https://eips.ethereum.org/EIPS/eip-7623) — the floor that bounds worst-case block size.
- [EF: partial history expiry (July 2025)](https://blog.ethereum.org/en/2025/07/08/partial-history-exp) — how dropping old history keeps a node on a 2 TB disk.
- [L2BEAT activity dashboard](https://l2beat.com/scaling/activity) — live transaction counts for L1 and L2s, with the caveats this lesson describes.

## @next
If the base layer cannot execute everything, can it just check someone else's work? [[rollups]] follows Remi's transaction through Base to see what a rollup puts on Ethereum, what Ethereum checks, and what it cannot guarantee.
