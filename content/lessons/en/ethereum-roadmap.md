---
id: ethereum-roadmap
prereqs: ethereum-consensus, nodes-clients, tx-lifecycle, account-abstraction, data-availability, l2-landscape
demo: ethereum-roadmap
---

# The Ethereum Roadmap: From the Merge to Lean Ethereum

## @hook
Ethereum is rebuilt while it runs. Since March 2024 three hard forks and two blob-parameter forks changed how data, accounts and fees work; a fourth hard fork, Glamsterdam, is on testnets; and the long plan reaches a post-quantum Ethereum by December 2029. This lesson reads the roadmap as a map: what shipped, what is being tested, what is still research — and who decides.

## @bridge
This lesson closes the Ethereum tier. [[tx-lifecycle]] showed the builders and relays that assemble blocks, [[data-availability]] showed blobs and PeerDAS, and [[l2-landscape]] showed how every L2 leans on L1 for settlement and data. Now we turn to L1 itself: where it is heading and how it changes without an owner. It builds Idea ① — state: what the shared machine can do, and how fast — and Idea ② — verification: keeping it cheap to check as it grows.

## @intuition
Picture Ethereum as a city that is rebuilt block by block while millions of people live in it. Nobody can close the city for renovation; every change has to be planned years ahead, tested on copies of the city, and switched on at a set moment by thousands of independent operators. Those switch-on moments are **hard forks** (network upgrades), and each gets a name.

<figure>
<svg viewBox="0 0 680 196" role="img" aria-label="Ethereum upgrade timeline from London to the post-quantum plan">
<line x1="30" y1="100" x2="665" y2="100" class="fx-axis"/>
<line x1="418" y1="36" x2="418" y2="164" class="fx-line-muted fx-dash"/>
<text x="418" y="28" text-anchor="middle" class="fx-t-sm">today · 27 Sep 2026</text>
<circle cx="60" cy="100" r="7" class="fx-fill-green"/><circle cx="125" cy="100" r="7" class="fx-fill-green"/><circle cx="190" cy="100" r="7" class="fx-fill-green"/><circle cx="255" cy="100" r="7" class="fx-fill-green"/><circle cx="320" cy="100" r="7" class="fx-fill-green"/><circle cx="385" cy="100" r="7" class="fx-fill-green"/>
<circle cx="450" cy="100" r="7" class="fx-fill-orange"/><circle cx="515" cy="100" r="7" class="fx-fill-orange"/><circle cx="580" cy="100" r="7" class="fx-fill-muted"/><circle cx="645" cy="100" r="7" class="fx-fill-muted"/>
<text x="60" y="64" text-anchor="middle" class="fx-t-b">2021 · London</text><text x="60" y="80" text-anchor="middle" class="fx-t-sm">EIP-1559 fee burn</text>
<text x="125" y="128" text-anchor="middle" class="fx-t-b">2022 · Merge</text><text x="125" y="144" text-anchor="middle" class="fx-t-sm">proof of stake</text>
<text x="190" y="64" text-anchor="middle" class="fx-t-b">2024 · Dencun</text><text x="190" y="80" text-anchor="middle" class="fx-t-sm">blobs (EIP-4844)</text>
<text x="255" y="128" text-anchor="middle" class="fx-t-b">2025 · Pectra</text><text x="255" y="144" text-anchor="middle" class="fx-t-sm">7702, MaxEB, 6/9 blobs</text>
<text x="320" y="64" text-anchor="middle" class="fx-t-b">2025 · Fusaka</text><text x="320" y="80" text-anchor="middle" class="fx-t-sm">PeerDAS, blob floor</text>
<text x="406" y="128" text-anchor="end" class="fx-t-b">BPO1 · BPO2</text><text x="406" y="144" text-anchor="end" class="fx-t-sm">blobs → 14/21</text>
<text x="430" y="64" class="fx-t-hl">Glamsterdam</text><text x="430" y="80" class="fx-t-sm">Sepolia 6 Oct</text>
<text x="515" y="128" text-anchor="middle" class="fx-t-hl">Q4 2026 target</text><text x="515" y="144" text-anchor="middle" class="fx-t-sm">mainnet, no date</text>
<text x="580" y="64" text-anchor="middle" class="fx-t-b">Hegotá · 2027</text><text x="580" y="80" text-anchor="middle" class="fx-t-sm">FOCIL, frames</text>
<text x="664" y="128" text-anchor="end" class="fx-t-b">I*–L* → 2029</text><text x="664" y="144" text-anchor="end" class="fx-t-sm">post-quantum</text>
<circle cx="40" cy="182" r="5" class="fx-fill-green"/><text x="50" y="186" class="fx-t-sm">live on mainnet</text>
<circle cx="170" cy="182" r="5" class="fx-fill-orange"/><text x="180" y="186" class="fx-t-sm">in public testing</text>
<circle cx="300" cy="182" r="5" class="fx-fill-muted"/><text x="310" y="186" class="fx-t-sm">scoped or planned (placeholder names I*–L* from the Strawmap)</text>
</svg>
<figcaption>Figure 1 · The upgrade timeline, not to scale. Everything left of the dashed line is live; Glamsterdam forks the Sepolia testnet on 6 October 2026 and targets mainnet in Q4 2026 without a date; Hegotá is listed for 2027; the I*–L* forks are placeholders in a plan the Ethereum Foundation itself calls unofficial.</figcaption>
</figure>

To see what the upgrades are for, it helps to know Vitalik Buterin's six labels for the work, last laid out in full in his "Possible futures" series of October 2024:

- **the Merge** — proof of stake, and eventually finality in seconds;
- **the Surge** — scale: rollups, data availability and a bigger L1;
- **the Scourge** — stop MEV and a few block builders from controlling what gets in;
- **the Verge** — make verifying the chain cheap enough for a phone;
- **the Purge** — stop history and state from growing forever;
- **the Splurge** — everything else: the EVM, accounts, the fee market.

The Surge is the easiest to measure. Ethereum's capacity is simply what fits in a block divided by the time between blocks:

$$
\text{capacity} = \frac{G}{t_{\text{slot}}}, \qquad \text{blob throughput} = \frac{B_{\text{target}} \times 128\ \text{KiB}}{t_{\text{slot}}}
$$

where \(G\) is the gas limit per block, \(t_{\text{slot}}\) the slot time (12 s) and \(B_{\text{target}}\) the target number of blobs per block.

> [!EXAMPLE] How big is Ethereum in September 2026?
> Execution: \(60{,}000{,}000 / 12 = 5{,}000{,}000\) gas per second, which is \(5{,}000{,}000 / 21{,}000 \approx 238\) plain ETH transfers per second. Data: \(14 \times 128\ \text{KiB} / 12 \approx 149\ \text{KiB/s}\) — at Base's average of about 146 bytes per transaction, room for roughly 1,000 L2 transactions per second. The post-Glamsterdam target floor of 200M gas would give \(200\text{M}/12 \approx 16.7\text{M}\) gas per second (about 794 transfers per second); the Strawmap's "gigagas" north star, \(10^{9}\) gas per second, is 200 times today's figure.

Move the dials — gas limit, slot time, blob target — and compare the eras:

::demo[ethereum-roadmap-capacity]

> [!THINK] The gas limit rose from 45M to 60M in November 2025 without any hard fork. Each block may move the limit by at most 1/1024. If every validator had voted "up" at once, how long would the climb have taken?
> Predict before you open the answer.
> ---
> About an hour. The limit grows at most by a factor \(1 + \tfrac{1}{1024}\) per block, so it needs \(\ln(60/45) / \ln(1 + \tfrac{1}{1024}) \approx 295\) blocks, about 59 minutes at 12 seconds each. In reality it took about a week (45.48M on 20 November, 59.88M on 28 November) because thousands of validators changed their settings one by one. The protocol allows fast change; the social layer sets the pace.

We'll take it in six parts:

- ① The six tracks and where each stands
- ② What shipped: Dencun, Pectra, Fusaka and the BPO forks
- ③ Glamsterdam: ePBS, access lists and repricing (in testing)
- ④ Hegotá and beyond: FOCIL, frame transactions, the Strawmap
- ⑤ Lean Ethereum, zkEVM proofs and the post-quantum deadline
- ⑥ How upgrades are decided (and who decides)

## @mechanics

### ① The six tracks and where each stands

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="The six roadmap tracks with shipped, next and research items">
<text x="215" y="24" text-anchor="middle" class="fx-t-ok">shipped</text>
<text x="405" y="24" text-anchor="middle" class="fx-t-hl">testing / scheduled</text>
<text x="590" y="24" text-anchor="middle" class="fx-t-sm">draft / research</text>
<text x="20" y="58" class="fx-t-b">Merge</text>
<rect x="125" y="36" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="58" text-anchor="middle" class="fx-t-sm">PoS (2022) · MaxEB 2,048</text>
<rect x="315" y="36" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="58" text-anchor="middle" class="fx-t-sm">Quick Slots (candidate)</text>
<rect x="505" y="36" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="58" text-anchor="middle" class="fx-t-sm">fast finality (I*)</text>
<text x="20" y="100" class="fx-t-b">Surge</text>
<rect x="125" y="78" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="100" text-anchor="middle" class="fx-t-sm">blobs · PeerDAS · 14/21</text>
<rect x="315" y="78" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="100" text-anchor="middle" class="fx-t-sm">access lists · repricing</text>
<rect x="505" y="78" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="100" text-anchor="middle" class="fx-t-sm">zk proofs · native rollups</text>
<text x="20" y="142" class="fx-t-b">Scourge</text>
<rect x="125" y="120" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="142" text-anchor="middle" class="fx-t-sm">proposer lookahead (7917)</text>
<rect x="315" y="120" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="142" text-anchor="middle" class="fx-t-sm">ePBS · FOCIL (Hegotá)</text>
<rect x="505" y="120" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="142" text-anchor="middle" class="fx-t-sm">encrypted mempool</text>
<text x="20" y="184" class="fx-t-b">Verge</text>
<rect x="125" y="162" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="184" text-anchor="middle" class="fx-t-sm">light-client committees</text>
<rect x="315" y="162" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="184" text-anchor="middle" class="fx-t-sm">optional proofs (candidate)</text>
<rect x="505" y="162" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="184" text-anchor="middle" class="fx-t-sm">binary tree · stateless</text>
<text x="20" y="226" class="fx-t-b">Purge</text>
<rect x="125" y="204" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="226" text-anchor="middle" class="fx-t-sm">pre-Merge history expiry</text>
<rect x="315" y="204" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="226" text-anchor="middle" class="fx-t-sm">rolling history expiry</text>
<rect x="505" y="204" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="226" text-anchor="middle" class="fx-t-sm">state expiry</text>
<text x="20" y="268" class="fx-t-b">Splurge</text>
<rect x="125" y="246" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="268" text-anchor="middle" class="fx-t-sm">1559 · 7702 · P-256</text>
<rect x="315" y="246" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="268" text-anchor="middle" class="fx-t-sm">64 KiB code · frames (8141)</text>
<rect x="505" y="246" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="268" text-anchor="middle" class="fx-t-sm">post-quantum (2029)</text>
</svg>
<figcaption>Figure 2 · The six tracks, September 2026. Green is live on mainnet, blue is in Glamsterdam testing or scheduled for Hegotá, gray is a candidate or draft, white is research. The Surge and the Scourge have the most in flight; the Verge and the Purge are mostly research.</figcaption>
</figure>

Two caveats about labels. First, ethereum.org now presents the roadmap by upgrade names (Pectra, Fusaka, Glamsterdam in Q4 2026, Hegotá in 2027) rather than by the six track names. Second, the Ethereum Foundation's Protocol team organizes its research into five **arcs** — fast finality, post-quantum, privacy, state and zkEVM — and its Architecture team publishes a **Strawmap** with five "north stars": a fast L1 (inclusion and finality in seconds), a gigagas L1 (about 10,000 transactions per second), teragas L2s (about 10 million per second across rollups), a post-quantum L1 and a private L1. The Strawmap describes itself as not an official roadmap. There is no official roadmap in the sense of a company plan; there are specifications, calls and running code.

### ② What shipped: Dencun, Pectra, Fusaka and the BPO forks

| Upgrade (mainnet) | Headline changes |
|---|---|
| Dencun — 13 Mar 2024 | EIP-4844 blobs (target/max 3/6), transient storage (1153), SELFDESTRUCT restricted (6780) |
| Pectra — 7 May 2025 | EIP-7702 smart EOAs, max effective balance 2,048 ETH (7251), exits triggered from the withdrawal address (7002), blobs 6/9 (7691), calldata cost floor (7623), BLS12-381 precompiles (2537) |
| Fusaka — 3 Dec 2025 | PeerDAS (7594), blob reserve price (7918), BPO mechanism (7892), per-transaction gas cap \(2^{24}\) (7825), P-256 precompile (7951), CLZ opcode (7939), default gas limit 60M (7935) |
| BPO1 — 9 Dec 2025 | blob target/max 10/15 |
| BPO2 — 7 Jan 2026 | blob target/max 14/21 (no BPO3 scheduled) |

Several important changes needed no fork at all. The gas limit is voted by validators: each block may move it by at most 1/1024 of its parent's limit,

$$
G_{n+1} \le G_n \left(1 + \frac{1}{1024}\right), \qquad k_{\min} = \left\lceil \frac{\ln(G_{\text{new}} / G_{\text{old}})}{\ln(1 + 1/1024)} \right\rceil
$$

where \(G_n\) is the limit of block \(n\) and \(k_{\min}\) the fewest blocks for a climb from \(G_{\text{old}}\) to \(G_{\text{new}}\). Validators took it from 30M to about 36M (February 2025), 45M (July 2025) and 60M (late November 2025) — for 45M to 60M, \(k_{\min} \approx 295\) blocks, about an hour, though the real climb took a week. Clients may also drop pre-Merge history since 8 July 2025, saving 300–500 GB so that a node fits on a 2 TB disk.

And one big change did not ship: the **EVM Object Format (EOF)** was rejected for Fusaka, and Solidity 0.8.36 removed its experimental backend in July 2026. Roadmap items can die.

> [!WARN] Upgrades are risky even when they work
> The day after Fusaka, on 4 December 2025, a bug in the Prysm consensus client made nodes replay old states. Participation fell to about 75%, 248 blocks were missed over 42 epochs and about 382 ETH of attestation rewards were lost. Finality held because the affected client ran well under a third of validators, so participation stayed above two-thirds. This is why client diversity ([[nodes-clients]]) is treated as a safety feature — and why the roughly 52% share estimated for Lighthouse among consensus clients in 2026 worries people.

### ③ Glamsterdam: ePBS, access lists and repricing (in testing)

Glamsterdam (Gloas on the consensus side, Amsterdam on the execution side) is **not live**. Its public testnet Platåberget activated it on 20 August 2026; Sepolia forks on 6 October 2026 (a date reportedly set on the consensus-layer call of 17 September); Hoodi is proposed for 27 October; mainnet is targeted for Q4 2026 with no date. It had been "targeted for the first half of 2026" in February; by April the EF wrote that ePBS was trickier than anticipated. Its 18 scheduled EIPs include two headliners and a large repricing.

**ePBS (EIP-7732, enshrined proposer–builder separation).** Today ~91% of blocks come through MEV-Boost, an out-of-protocol market where relays are trusted to pass bids and payloads between builders and proposers ([[tx-lifecycle]], [[mev]]). ePBS moves this into the protocol: builders become staked protocol actors (at least 1 ETH, withdrawal prefix `0x03`), the proposer's beacon block carries a signed builder bid instead of the payload, and a **Payload Timeliness Committee** of 512 validators votes on whether the builder revealed its payload in time.

<figure>
<svg viewBox="0 0 680 172" role="img" aria-label="Slot timing today versus with ePBS">
<text x="20" y="46" class="fx-t-b">today</text>
<rect x="84" y="32" width="576" height="20" rx="4" class="fx-box2"/>
<line x1="84" y1="26" x2="84" y2="58" class="fx-line-thick"/><text x="88" y="72" class="fx-t-sm">0 s: block (header + payload)</text>
<line x1="276" y1="26" x2="276" y2="58" class="fx-line-thick"/><text x="280" y="72" class="fx-t-sm">4 s: attestations due (1/3 of slot)</text>
<text x="20" y="116" class="fx-t-b">ePBS</text>
<rect x="84" y="102" width="576" height="20" rx="4" class="fx-area-hl"/>
<line x1="84" y1="96" x2="84" y2="128" class="fx-line-hl"/><text x="88" y="142" class="fx-t-sm">0 s: block + signed bid</text>
<line x1="228" y1="96" x2="228" y2="128" class="fx-line-hl"/><text x="232" y="158" class="fx-t-sm">3 s: attestations (25%)</text>
<line x1="372" y1="96" x2="372" y2="128" class="fx-line-hl"/><text x="376" y="142" class="fx-t-sm">6 s: payload revealed (50%)</text>
<line x1="516" y1="96" x2="516" y2="128" class="fx-line-hl"/><text x="520" y="158" class="fx-t-sm">9 s: PTC vote (75%)</text>
<text x="660" y="20" text-anchor="end" class="fx-t-sm">one 12-second slot</text>
</svg>
<figcaption>Figure 3 · One slot today and under ePBS (from the Gloas configuration). Splitting "who proposes" from "who delivers the payload" gives the payload much longer to travel — ethereum.org puts the window at about 9 seconds instead of about 2 — which is what makes larger blocks safe to propagate.</figcaption>
</figure>

**Block-level access lists (EIP-7928).** Every block will list each account and storage slot it touched, with the values after execution. Clients can then read from disk, validate and compute the state root in parallel instead of discovering dependencies one transaction at a time — the groundwork for the 200M gas-limit floor that core developers aligned on in May 2026 as the credible post-Glamsterdam target.

**Repricing.** Gas prices were set years ago and no longer match what operations cost nodes. The biggest change prices **state growth** as its own dimension:

$$
\begin{aligned}
g_{\text{new slot}} &= 64\ \text{bytes} \times 1{,}530 = 97{,}920\ \text{state gas} \\
g_{\text{new account}} &= 120\ \text{bytes} \times 1{,}530 = 183{,}600\ \text{state gas}
\end{aligned}
$$

where 1,530 is the cost per state byte set by EIP-8037, 64 bytes the size charged for one new storage slot and 120 bytes the size charged for a new account. Today a fresh storage slot costs 20,000 gas, so its state cost rises about 4.9×. Alongside it, EIP-8038 raises a cold account access from 2,600 to 3,000 gas and a storage write from 2,800 to 10,000; EIP-2780 keeps a plain ETH transfer to an existing account at 21,000; EIP-7954 raises the contract size limit from 24 KiB to 64 KiB; EIP-7976 lifts the calldata floor to 64 gas per byte; and EIP-7708 makes every ETH transfer emit a `Transfer` log. The EF warns that contracts relying on hard-coded gas — the 2,300 stipend of `transfer`/`send`, fixed gas in calls, `gasleft()` branches — may break.

> [!REMI] What Glamsterdam means for Harbor
> Remi's contracts will live on Base, not L1, and Base adopts L1's EVM changes on its own schedule: it aligned with Fusaka's rules in its May 2026 Azul upgrade, almost six months after L1. Still, Remi takes three notes for the Build tier ahead. Never hard-code gas: no `transfer()` with its 2,300 stipend, no fixed gas in calls. Expect writing new storage — a player's first HBR balance — to get dearer wherever repricing lands, which is one more reason to care about [[gas-optimization]]. And if the Harbor contracts grow past 24 KiB, 64 KiB is coming, but splitting the code today is still the portable choice.

### ④ Hegotá and beyond: FOCIL, frame transactions, the Strawmap

The next fork, **Hegotá** (Heze + Bogotá), is being scoped. Its two scheduled headliners, which the EF says must ship together:

- **FOCIL (EIP-7805, draft)** — fork-choice enforced inclusion lists. Each slot, 16 validators publish lists of transactions they see waiting; the next block must include them (if it has room), and attesters refuse blocks that ignore the lists.
- **Frame transactions (EIP-8141, draft)** — native account abstraction ([[account-abstraction]]) with a new transaction type `0x06` that splits validation, payment and execution into frames. It is also Ethereum's planned exit from ECDSA: accounts could switch to post-quantum signatures without moving.

FOCIL attacks the censorship problem from [[tx-lifecycle]]. Today a transaction that a builder refuses waits for a block from a non-censoring builder. With FOCIL it also gets in if *any one* of the 16 list members includes it:

$$
\Pr[\text{excluded for } k \text{ slots}] = \big(c_b\, c_v^{\,m}\big)^{k} \quad \text{instead of} \quad c_b^{\,k}
$$

where \(c_b\) is the share of blocks built by censoring builders, \(c_v\) the share of validators willing to censor, \(m = 16\) the committee size and \(k\) the number of slots waited (a simplified model: independent slots, random committees, honest attesters enforcing the lists).

> [!EXAMPLE] Censorship with and without FOCIL
> Let censoring builders produce 90% of blocks (\(c_b = 0.9\)) while 30% of validators would censor (\(c_v = 0.3\)). Today a targeted transaction is still out after 5 slots with probability \(0.9^{5} \approx 59\%\) and waits \(1/(1 - 0.9) = 10\) slots, two minutes, on average. With FOCIL, \(0.9 \times 0.3^{16} \approx 3.9 \times 10^{-9}\) per slot: it lands in the next block almost surely.

::demo[ethereum-roadmap-focil]

Other candidates are under discussion for Hegotá (keyed nonces, "Quick Slots" that make the slot time a runtime setting so it can shrink from 12 seconds step by step, ML-DSA precompiles). In September 2026 the EF published a tier list grading 62 EIPs — FOCIL at the top, and the retirement of BLS withdrawal credentials (EIP-8365) as the one post-quantum item it wants in Hegotá — but that is an opinion, not a decision. Client teams can realistically begin implementing Hegotá in late Q4 2026; ethereum.org lists it for 2027.

Beyond Hegotá, the Strawmap sketches about one fork every six months through 2029 under placeholder names: **I\*** (fast finality by decoupling it from block production; a post-quantum key registry; the start of a state-tree migration), **J\*** (a minimum-viable post-quantum Ethereum), **K\*** (mandatory execution proofs), **L\*** (full post-quantum readiness). Treat these as intentions, not dates.

### ⑤ Lean Ethereum, zkEVM proofs and the post-quantum deadline

Three long bets tie the later forks together.

**Lean Ethereum** (announced July 2025) is a redesign on hash-based cryptography in three parts: *lean consensus* — "beacon chain 2.0", formerly called the beam chain, aiming at finality in seconds; *lean data* — post-quantum blobs, with hash-based commitments instead of KZG; and *lean execution* — a SNARK-friendly virtual machine, possibly RISC-V. Its consensus prototypes run on dedicated post-quantum devnets with hash-based signatures and, according to its public tracker, trial 4-second slots. None of this is on a testnet like Sepolia.

**zkEVM proofs.** Instead of every validator re-executing every block, validators would check a succinct proof that the block was executed correctly. The EF's plan moves proofs from optional, to expected, to mandatory (pencilled in for K\*). Speed is no longer the obstacle: in December 2025 the EF reported proving latency down from 16 minutes to 16 seconds, costs down 45×, and 99% of blocks proven in under 10 seconds on target hardware. The open problem is security — 100 bits of provable security by May 2026, 128 bits with proofs of at most 300 KiB by the end of 2026 — and Ethproofs showed provers still in that "security sprint" in September 2026. [[zkvms]] explains how such proofs are built.

**Statelessness.** Verkle trees are no longer the plan; a unified **binary state tree** (EIP-7864, draft) is, because it is simpler and friendlier to proofs. An EF team found about 80% of Ethereum's state untouched for over a year (December 2025), which makes state expiry attractive — and politically delicate.

**Post-quantum.** A large quantum computer running Shor's algorithm would break ECDSA (accounts), BLS (validator signatures) and KZG (blobs). In September 2026 the EF Protocol team set a goal of an L1 that is quantum-resistant across execution, consensus and data by **December 2029**, planned for "Q-day" as early as 2030 as a deliberately aggressive assumption, and promised to reassess in January 2027. Frame transactions are the execution-layer migration path; hash-based signatures and aggregation are the consensus path. The wider problem — exposed public keys, signature sizes, timelines — is in [[open-problems]].

### ⑥ How upgrades are decided (and who decides)

No one owns Ethereum, so an upgrade needs a chain of agreements:

1. **An EIP.** Anyone can write an Ethereum Improvement Proposal; it moves through Draft, Review, Last Call and Final.
2. **All Core Devs.** Client teams, researchers and anyone who shows up discuss upgrades on public calls — ACDE for the execution layer, ACDC for consensus. EIPs are *proposed*, *considered* (CFI), *scheduled* (SFI) or *declined* (DFI) for a fork, and each fork has one or two **headliners** (ePBS and access lists for Glamsterdam; FOCIL and frame transactions for Hegotá). Decisions are rough consensus, not votes.
3. **Every client implements it.** Execution clients (Besu, Erigon, Geth, Nethermind, Reth, Nimbus-EL, ethrex) and consensus clients (Grandine, Lighthouse, Lodestar, Nimbus, Prysm, Teku) all ship it, then run it through devnets and public testnets — Platåberget, Sepolia, Hoodi — before a mainnet date is set.
4. **Node operators choose to run it.** Validators and node operators upgrade their software before the fork. Nobody can force them; a fork that most operators refused would split the chain.

There is no token vote. The Ethereum Foundation funds research and helps coordinate, and its voice carries weight, but it cannot ship an upgrade that client teams will not implement or operators will not run. The EF itself changed a lot in 2025–26: new co-executive directors in March 2025; Tomasz Stańczak stepped down in February 2026, and Bastian Aue was named interim co-director alongside Hsiao-Wei Wang; long-time call coordinator Tim Beiko announced his departure in May 2026; and a June 2026 reorganization let about 20% of staff (54 people) go.

> [!FACT] The Ethereum roadmap, as of 27 September 2026
> - **Live:** everything through Fusaka and BPO2 — PeerDAS, blobs 14/21, a 60M gas limit, EIP-7702, the P-256 precompile.
> - **In testing:** Glamsterdam (ePBS, block-level access lists, repricing, 64 KiB contracts) — on Platåberget since August, Sepolia on 6 October, mainnet targeted for Q4 2026 with no date.
> - **Scheduled next:** Hegotá — FOCIL and frame transactions as headliners, both still draft EIPs; implementation from late Q4 2026, listed for 2027.
> - **Research and goals:** fast finality (I\*), mandatory zkEVM proofs (K\*), a binary state tree, lean Ethereum, and post-quantum readiness targeted for December 2029.
> - **Dropped:** EOF; Verkle trees.

Both critiques and defenses of this process are worth hearing. Critics point to slipping dates (Glamsterdam moved from the first half of 2026 to Q4), heavy influence from a handful of researchers and one foundation, and features that rival chains shipped years earlier. Defenders answer that six independent consensus clients and seven execution clients must agree on every byte, that a mistake can freeze hundreds of billions of dollars, and that the process has shipped five upgrades since March 2024 without a widely reported loss of finality on mainnet. Slow is the price of having no owner.

## @analogy
Ethereum's roadmap is like rebuilding a city's infrastructure while the city keeps running. The Surge widens the roads and adds a freight lane (blobs) reserved for delivery companies (rollups). The Scourge redesigns the toll booths so a few trucking firms (block builders) cannot decide which cars get on the highway — FOCIL adds a rule that any of sixteen randomly chosen neighbors can wave a waiting car through. The Verge gives every resident a cheap meter to check the water is clean without sampling every pipe themselves. The Purge clears the archives out of city hall so the building does not collapse under old paperwork. The Splurge fixes everything else, from door locks (accounts) to parking meters (fees). And lean Ethereum is the long plan to replace the locks citywide before someone invents a master key (a quantum computer).

The city council is unusual: no mayor, no vote. Engineers from several independent firms (client teams) meet in public, argue until they roughly agree, build the same change separately, test it on replica cities (devnets and testnets), and pick a night to switch over. Every building owner (node operator) decides whether to install the new equipment; if most refuse, the city splits in two.

Where the analogy breaks: a city can close a road for a week, but Ethereum cannot pause for even a minute — every upgrade switches on at an exact slot while blocks keep coming. And a city's plan is published by the city; Ethereum's "roadmap" is a set of proposals, calls and code that no single body owns, which is why its dates move and why its documents keep saying "not official".

## @misconceptions
- **"Ethereum's roadmap is set by the Ethereum Foundation."** — The EF funds research and helps coordinate, but upgrades need rough consensus on All Core Devs calls, implementations in every client, and node operators willing to run them. There is no token vote and no owner.
- **"ePBS and FOCIL ship together in Glamsterdam."** — ePBS is a Glamsterdam headliner (in testing, not live); FOCIL was cut from Glamsterdam and is a headliner of the later Hegotá fork.
- **"The gas limit only changes in hard forks."** — Validators vote it up or down by at most 1/1024 per block. It went from 30M to 60M during 2025 with no fork for the limit itself.
- **"Verkle trees are the next big upgrade."** — Replaced by a binary state tree proposal (EIP-7864), with any migration starting at I\* at the earliest.
- **"Glamsterdam is live."** — As of 27 September 2026 it runs on the Platåberget testnet and forks Sepolia on 6 October; mainnet is targeted for Q4 2026 with no date.
- **"Post-quantum is a problem for the 2040s."** — The EF Protocol team targets quantum resistance across execution, consensus and data by December 2029, deliberately planning for a quantum threat as early as 2030.

## @takeaways
- The roadmap is six tracks — Merge, Surge, Scourge, Verge, Purge, Splurge — delivered through named hard forks roughly once or twice a year.
- Shipped since 2024: blobs (Dencun), EIP-7702 and MaxEB (Pectra), PeerDAS and the blob floor (Fusaka), blob targets 10 then 14 (BPO1, BPO2); the gas limit reached 60M by validator votes.
- Glamsterdam (ePBS, block-level access lists, gas repricing, 64 KiB contracts) is in testing, with mainnet targeted for Q4 2026; Hegotá (FOCIL, frame transactions) follows, listed for 2027.
- Capacity is gas limit over slot time (5M gas/s today) and blob target times 128 KiB over slot time (about 149 KiB/s); the stated goals are a 200M floor next and a gigagas L1 later.
- Upgrades happen by rough consensus among client teams and researchers, then by operators choosing to run the new software; the long bets are zkEVM proofs, statelessness, lean Ethereum and post-quantum readiness by December 2029.

## @quiz
1. Which of these is live on Ethereum mainnet as of 27 September 2026?
   - [ ] Enshrined proposer–builder separation (ePBS)
   - [x] PeerDAS data availability sampling
   - [ ] FOCIL inclusion lists
   - [ ] The EVM Object Format (EOF)
   > PeerDAS shipped in Fusaka (3 Dec 2025). ePBS is in Glamsterdam testing, FOCIL is scheduled for Hegotá, and EOF was rejected.
2. How did Ethereum's gas limit reach 60M in November 2025?
   - [ ] Through the Fusaka hard fork, which set it by decree
   - [ ] By an on-chain vote of ETH holders
   - [x] By validators voting it up in steps of at most 1/1024 per block
   - [ ] By the Ethereum Foundation changing a server setting
   > Block producers adjust the limit gradually; 45M to 60M needs at least about 295 blocks. Fusaka's EIP-7935 changed only the clients' default setting.
3. The blob target rose from 3 per block (2024) to 14 (2026), with 128 KiB per blob and 12-second slots. What is the target data throughput now, and how much larger is it?
   - [ ] About 32 KiB/s, unchanged
   - [ ] About 1.1 MiB/s, 35 times larger
   - [ ] About 149 KiB/s, 14 times larger
   - [x] About 149 KiB/s, about 4.7 times larger
   > \(14 \times 128 / 12 \approx 149\) KiB/s versus \(3 \times 128 / 12 = 32\) KiB/s, a ratio of \(14/3 \approx 4.7\).
4. Why does FOCIL make censorship much harder even if 90% of blocks come from censoring builders?
   - [ ] Because it encrypts transactions until they are included
   - [ ] Because it removes builders from the protocol
   - [ ] Because it slashes any builder who delays a transaction
   - [x] Because a transaction gets in if any one of 16 inclusion-list members lists it, and attesters reject blocks that ignore the lists
   > The chance all 16 members censor is \(c_v^{16}\) — tiny unless almost every validator censors. Encryption is a different proposal (EIP-8105), and FOCIL keeps builders.
5. Remi's contract sends ETH with Solidity's `transfer()`, which forwards a fixed 2,300 gas. Why is that risky with Glamsterdam coming?
   - [x] Repricing changes what operations cost, so code that relies on a hard-coded gas amount may start to fail
   - [ ] Glamsterdam removes the `transfer()` function from Solidity
   - [ ] ETH transfers will cost 183,600 gas after Glamsterdam
   - [ ] Contracts larger than 24 KiB will be deleted
   > The EF warns specifically about the 2,300 stipend, fixed gas in calls and `gasleft()` branches. A plain ETH transfer to an existing account stays 21,000; 183,600 applies only when a transfer creates a new account.
6. Who has to agree before a hard fork activates on Ethereum mainnet?
   - [ ] A majority of ETH holders in an on-chain vote
   - [ ] The Ethereum Foundation board alone
   - [x] Client teams and researchers by rough consensus on All Core Devs calls, followed by node operators choosing to run the new clients
   - [ ] Only the validators with the most stake
   > Every client must implement the change and operators must install it. The EF is influential but cannot force either step, and there is no token vote.

## @further
- [EIP-7773: Glamsterdam hardfork meta](https://eips.ethereum.org/EIPS/eip-7773) — the scheduled EIPs and activation status, updated as testnets fork.
- [EIP-8081: Hegotá hardfork meta](https://eips.ethereum.org/EIPS/eip-8081) — FOCIL and frame transactions, plus the candidates under discussion.
- [Ethereum Foundation: Protocol priorities (Sept 2026)](https://blog.ethereum.org/2026/09/07/protocol-priorities) — the five research arcs and the December 2029 post-quantum goal.
- [Lean Ethereum (Ethereum Foundation, July 2025)](https://blog.ethereum.org/2025/07/31/lean-ethereum) — lean consensus, lean data and lean execution explained.
- [Strawmap](https://strawmap.org/) — the EF Architecture team's unofficial sketch of forks through 2029 and its north stars.
- [Forkcast: Glamsterdam](https://forkcast.org/upgrade/glamsterdam/) — devnet and testnet timeline for the upgrade in testing.
- [Vitalik Buterin: Possible futures of the Ethereum protocol, part 1](https://vitalik.eth.limo/general/2024/10/14/futures1.html) — the Merge/Surge/Scourge/Verge/Purge/Splurge series.

## @next
That completes the tour of the machine: how it agrees, executes, stores, scales and evolves. Now you write code for it. [[solidity-basics]] starts the Build tier with Remi's first contract, HarborPass — and the question every contract answers: what state does it hold, and who may change it?
