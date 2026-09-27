---
id: pow-pos
prereqs: consensus-problem, hashes, crypto-history
demo: pow-pos
---

# Proof of Work vs Proof of Stake

## @hook
An open network cannot count heads, because Mallory can invent a million of them. So blockchains make every vote cost something: electricity burned (proof of work) or money locked up that the protocol can destroy (proof of stake). This lesson prices both, from the honest miner's power bill to the roughly $39 billion Mallory would need to buy a third of Ethereum's stake.

## @bridge
[[consensus-problem]] ended with the Sybil problem: the \(n\) in \(n \ge 3f + 1\) counts identities, and identities are free. [[crypto-history]] told the story of Bitcoin's launch in 2009 and of Ethereum's switch from mining to staking on September 15, 2022. This lesson opens both machines and compares them as security systems. It builds Idea ② — verification (who gets to write the next page) — and Idea ④ — incentives: **a chain is secure when attacking it costs more than the attack can earn.**

## @intuition
Imagine the right to write the next page of the ledger is handed out by raffle. The raffle has one rule that matters: tickets must be expensive, or Mallory prints a million.

**Proof of work** sells tickets for electricity. Every ticket is a guess: a miner takes the block it wants to publish, adds a counter called the **nonce**, and hashes the result ([[hashes]]). A hash behaves like a random number between 0 and \(2^{256}\). The block counts only if its hash is below a **target**, a threshold the protocol adjusts so that someone somewhere wins about once every ten minutes. Nobody can compute a winning nonce; you can only try, again and again. In September 2026 the Bitcoin network made about \(0.9 \times 10^{21}\) guesses per second (0.9 ZH/s). Whoever finds a winning hash publishes the block and collects the reward. Checking the winner takes a single hash.

**Proof of stake** sells tickets for collateral. To become a **validator** on Ethereum you lock at least 32 ETH in a deposit contract and register a signing key. The protocol picks block proposers at random, weighted by stake, and every validator votes on the chain's head. Your weight is your stake, not your electricity. And the collateral has a job: if you sign two conflicting blocks, anyone can submit the two signatures as evidence and the protocol **slashes** you — it destroys part of your deposit and throws you out.

<figure>
<svg viewBox="0 0 680 286" role="img" aria-label="Proof of work and proof of stake side by side">
<defs><marker id="pow-pos-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="171" y="26" text-anchor="middle" class="fx-t-b">Proof of work (Bitcoin)</text>
<text x="509" y="26" text-anchor="middle" class="fx-t-b">Proof of stake (Ethereum)</text>
<line x1="340" y1="12" x2="340" y2="276" class="fx-line-muted fx-dash"/>
<rect x="31" y="40" width="280" height="34" rx="8" class="fx-box"/><text x="171" y="62" text-anchor="middle" class="fx-t">block header + a nonce</text>
<rect x="31" y="92" width="280" height="34" rx="8" class="fx-box"/><text x="171" y="114" text-anchor="middle" class="fx-t">hash = SHA-256(SHA-256(header))</text>
<rect x="31" y="144" width="280" height="34" rx="8" class="fx-btc"/><text x="171" y="166" text-anchor="middle" class="fx-t">hash ≤ target? no → next nonce</text>
<rect x="31" y="196" width="280" height="34" rx="8" class="fx-ok"/><text x="171" y="218" text-anchor="middle" class="fx-t">yes → block found, reward paid</text>
<line x1="171" y1="74" x2="171" y2="89" class="fx-line" marker-end="url(#pow-pos-ah)"/><line x1="171" y1="126" x2="171" y2="141" class="fx-line" marker-end="url(#pow-pos-ah)"/><line x1="171" y1="178" x2="171" y2="193" class="fx-line" marker-end="url(#pow-pos-ah)"/>
<rect x="369" y="40" width="280" height="34" rx="8" class="fx-box"/><text x="509" y="62" text-anchor="middle" class="fx-t">deposit ≥ 32 ETH + a signing key</text>
<rect x="369" y="92" width="280" height="34" rx="8" class="fx-box"/><text x="509" y="114" text-anchor="middle" class="fx-t">picked at random, weighted by stake</text>
<rect x="369" y="144" width="280" height="34" rx="8" class="fx-hl"/><text x="509" y="166" text-anchor="middle" class="fx-t">propose / vote; ≥ 2/3 of stake → final</text>
<rect x="369" y="196" width="280" height="34" rx="8" class="fx-bad"/><text x="509" y="218" text-anchor="middle" class="fx-t">sign two conflicting blocks → slashed</text>
<line x1="509" y1="74" x2="509" y2="89" class="fx-line" marker-end="url(#pow-pos-ah)"/><line x1="509" y1="126" x2="509" y2="141" class="fx-line" marker-end="url(#pow-pos-ah)"/><line x1="509" y1="178" x2="509" y2="193" class="fx-line" marker-end="url(#pow-pos-ah)"/>
<text x="171" y="256" text-anchor="middle" class="fx-t-sm">cost: electricity and hardware,</text><text x="171" y="272" text-anchor="middle" class="fx-t-sm">paid outside the chain, nonstop</text>
<text x="509" y="256" text-anchor="middle" class="fx-t-sm">cost: capital locked as collateral,</text><text x="509" y="272" text-anchor="middle" class="fx-t-sm">destroyed inside the chain if you cheat</text>
</svg>
<figcaption>Figure 1 · Two ways to make a vote scarce. Proof of work spends a resource outside the chain on every attempt, honest or not. Proof of stake locks a resource inside the chain and spends it only when a validator is caught cheating.</figcaption>
</figure>

That difference in *where the cost sits* drives everything else in this lesson. A miner pays the power company every second, whether it is honest or not; an attacker who fails still owns working machines. A staker pays nothing extra for being honest, but a staker who cheats provably loses the deposit to the protocol itself. Proof of work can only reward good behavior. Proof of stake can also punish bad behavior.

> [!THINK] Mallory controls 10% of Bitcoin's hash power and wants to reverse a payment that already has six blocks on top of it. Is that impossible?
> Predict before you open the answer.
> ---
> Not impossible — just unlikely. Nakamoto consensus has no hard line, only odds. Satoshi's own calculation gives Mallory about a 0.024% chance (2.4 in 10,000) of ever catching up from six blocks behind with 10% of the hash power. With 30% the chance is about 13%. With more than 50% it is certain. Section ② derives the formula.

> [!REMI] What would it cost to un-pay Sam?
> Sam's 25 USDC payment lives on Base, and Base settles to Ethereum. Once the batch containing it is finalized on Ethereum, reversing it would require validators holding at least a third of all stake to sign conflicting checkpoints. With 43.4M ETH staked (September 2026) and an illustrative $2,700 per ETH, a third is about **14.47M ETH, roughly $39 billion** — and the protocol would slash that stake the moment the conflicting signatures appeared. Nobody spends $39 billion to take back a $25 early-access pass. That is the point.

We'll take it in six parts:

- ① Proof of work, precisely
- ② Attacking proof of work: the catch-up race and the 51% line
- ③ Proof of stake, precisely: collateral and economic finality
- ④ Attacking proof of stake: thresholds, nothing at stake, long-range attacks
- ⑤ Energy, hardware and centralization pressure
- ⑥ State of play (September 2026)

## @mechanics

### ① Proof of work, precisely

A Bitcoin miner hashes an 80-byte block header — which includes the previous block's hash, the Merkle root of the block's transactions ([[merkle-trees]]), a timestamp and the nonce — with SHA-256 applied twice. The block is valid only if the result, read as a 256-bit number, is at most the target \(T\):

$$
\Pr\big[H(\text{header}) \le T\big] = \frac{T}{2^{256}}, \qquad \E[\text{hashes per block}] \approx D \times 2^{32}
$$

where \(H\) is the double SHA-256 hash, \(T\) the target, \(\Pr\) a probability and \(\E\) an expected value. Bitcoin states the target as a **difficulty** \(D\): difficulty 1 means about \(2^{32}\) hashes per block, and difficulty \(D\) means \(D\) times as many. Every 2,016 blocks the protocol resets \(D\) so that blocks keep arriving about every ten minutes.

> [!EXAMPLE] From difficulty to hash rate
> Bitcoin's difficulty was about \(132.76 \times 10^{12}\) after the retarget of September 19, 2026. Expected work per block: \(132.76 \times 10^{12} \times 2^{32} \approx 5.70 \times 10^{23}\) hashes. Spread over 600 seconds, that is \(5.70 \times 10^{23} / 600 \approx 9.5 \times 10^{20}\) hashes per second — about 0.95 ZH/s, in line with the ~0.9 ZH/s the trackers estimate. Verifying a winner takes one hash. **That asymmetry — \(10^{23}\) tries to find, one to check — is what proof of work is.**

The chain nodes follow is the valid chain with the **most accumulated work**, not simply the most blocks. The winning miner collects the block subsidy (3.125 BTC since April 2024) plus the fees in the block; in September 2026 fees were under 1% of miner revenue. The sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) covers mining, the halving schedule and Bitcoin's long-term security budget.

What does this cost in energy? A rough lower bound multiplies hash rate by the efficiency of the best new machines, about 10–13 joules per terahash in 2026: \(0.9 \times 10^{9}\ \text{TH/s} \times 12\ \text{J/TH} \approx 1.1 \times 10^{10}\ \text{W}\), about 11 gigawatts. The real fleet includes older, less efficient machines, so the actual draw is higher. This is a derived floor, not a measurement.

### ② Attacking proof of work: the catch-up race and the 51% line

A miner with more than half the hash power can, on average, extend a private chain faster than everyone else combined. With that it can **double-spend** its own payments (pay a merchant, then publish a longer chain in which the payment never happened) and **censor** transactions by refusing to build on blocks that contain them. It cannot steal other people's coins, because that would need their signatures, and it cannot create coins beyond the rules, because every full node rejects invalid blocks ([[consensus-problem]]).

Below half, the attacker can still get lucky. Satoshi modeled the attack as a race: the honest network finds each next block with probability \(p\), the attacker with probability \(q = 1 - p\), and the attacker starts \(z\) blocks behind:

$$
\Pr[\text{attacker ever catches up}] =
\begin{cases}
(q/p)^{z} & \text{if } q < p \\
1 & \text{if } q \ge p
\end{cases}
$$

where \(q\) is the attacker's share of hash power, \(p = 1 - q\) the honest share, and \(z\) the number of confirmations the victim waited for. This is the classic gambler's-ruin result: each block is a coin flip biased against the attacker, and the deficit must be closed from \(z\) steps behind. The whitepaper refines it by also counting the blocks the attacker mines secretly while the victim waits (a Poisson term), which makes the attacker's odds somewhat better.

> [!EXAMPLE] How many confirmations are enough?
> Simple formula, \(q = 0.1\), \(z = 6\): \((0.1/0.9)^{6} = (1/9)^{6} \approx 1.9 \times 10^{-6}\). The whitepaper's refined version gives \(0.024\%\). With \(q = 0.3\): simple \((3/7)^{6} \approx 0.62\%\), refined about \(13\%\). To push the refined probability below \(0.1\%\) a merchant must wait 5 blocks against a 10% attacker, 15 blocks against 25%, 89 blocks against 40% — and no number of blocks is enough against 50% or more.

Move \(q\) and \(z\) yourself; the demo computes both versions of the formula:

::demo[pow-pos-catchup]

Two refinements matter in practice. First, **selfish mining** (Eyal and Sirer, 2013): a miner who withholds found blocks and releases them strategically can earn more than its fair share with less than half the hash power — above about one-third even without any network advantage, and less if it can see blocks faster than others. Second, **hash power is not tied to one chain**. Bitcoin's 0.9 ZH/s would take about 3.3 million current-generation machines (270 TH/s each) to match, which do not exist for rent; the cheapest honest-looking estimate of an attack is the mining revenue given up, around $30–40 per PH/s per day in September 2026, or roughly $1.1–1.5 million per hour for the whole network. But a small proof-of-work chain that shares its hash function with a big one can be overwhelmed by rented or redirected machines: Ethereum Classic suffered several 51% reorganizations in 2019 and 2020.

### ③ Proof of stake, precisely: collateral and economic finality

On Ethereum, a validator is a deposit plus a BLS signing key. Since the Pectra upgrade (May 2025) one validator can hold between 32 and 2,048 ETH of **effective balance** (with compounding 0x02 credentials), so validator count times 32 no longer equals total stake. Every 12-second slot the protocol picks one proposer at random with probability proportional to effective balance, and every validator votes once per 6.4-minute epoch. [[ethereum-consensus]] walks through the exact duties; here we need only the security argument.

Votes carry weight in proportion to stake, and a checkpoint becomes **final** when validators holding at least two-thirds of the stake vote for it (in two consecutive rounds of voting — [[ethereum-consensus]] has the details). From [[consensus-problem]] we know what that buys: two conflicting finalized checkpoints require an overlap of at least one-third of the stake that signed both. Those signatures are **slashable evidence**. This turns “safety” into a price, called **economic finality**:

$$
\text{cost to attack} \;\approx\; q \times N \times P
$$

where \(q\) is the fraction of stake the attack needs, \(N\) the total ETH staked, and \(P\) the price of ETH. It is the value the attacker must control — and, for attacks on finality, the value the protocol destroys.

> [!EXAMPLE] Pricing a third, a half and two-thirds of Ethereum
> \(N = 43.4\text{M ETH}\) (September 2026), \(P = \$2{,}700\) (illustrative), computed with `costToAttack`:
> - \(q = \tfrac{1}{3}\): \(\tfrac{1}{3} \times 43.4\text{M} = 14.47\text{M ETH}\), and \(14.47\text{M} \times \$2{,}700 \approx \$39.1\text{B}\) — enough to stop finality by staying offline, or to break it by double-voting and being slashed.
> - \(q = \tfrac{1}{2}\): \(21.70\text{M ETH} \times \$2{,}700 \approx \$58.6\text{B}\) — enough to steer the fork choice of blocks that are not yet final.
> - \(q = \tfrac{2}{3}\): \(28.93\text{M ETH} \times \$2{,}700 \approx \$78.1\text{B}\) — enough to finalize whatever the attacker wants and censor at will.
>
> These are **floors**. Buying 14 million ETH on the open market would drive the price up long before the purchase finished. Bribing existing stakers could be cheaper than buying, which is why designers compare the *cost of corruption* (\(\text{stake at risk} \times \text{fraction slashed}\)) with the *profit from corruption*.

The contrast with proof of work is a contrast between a flow and a stock. Bitcoin's security budget is a **flow**: about 144 blocks a day, each paying the 3.125 BTC subsidy plus about 0.02 BTC in fees, so \(144 \times (3.125 + 0.02) \approx 453\) BTC a day, about $38.5 million at an illustrative $85,000 per BTC, spent whether or not anyone attacks. Ethereum's is mostly a **stock**: \(43.4\text{M} \times \$2{,}700 \approx \$117\text{B}\) of stake that is at risk only for provable misbehaviour, plus issuance of about 3,000 ETH a day (≈ $8.1 million) that pays validators for their service ([[staking-economics]]).

### ④ Attacking proof of stake: thresholds, nothing at stake, long-range attacks

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Attack thresholds in proof of work and in Ethereum's proof of stake">
<text x="30" y="24" class="fx-t-b">Proof of work: share of hash power</text>
<rect x="30" y="34" width="150" height="30" class="fx-ok"/><rect x="180" y="34" width="150" height="30" class="fx-gold"/><rect x="330" y="34" width="300" height="30" class="fx-bad"/>
<text x="105" y="54" text-anchor="middle" class="fx-t-sm">odds fall per block</text><text x="255" y="54" text-anchor="middle" class="fx-t-sm">selfish mining pays</text><text x="480" y="54" text-anchor="middle" class="fx-t-sm">rewrite recent blocks, censor</text>
<text x="30" y="80" class="fx-t-sm">0%</text><text x="180" y="80" text-anchor="middle" class="fx-t-sm">≈ 25–33%</text><text x="330" y="80" text-anchor="middle" class="fx-t-sm">50%</text><text x="630" y="80" text-anchor="end" class="fx-t-sm">100%</text>
<text x="30" y="124" class="fx-t-b">Ethereum proof of stake: share of staked ETH</text>
<rect x="30" y="134" width="200" height="30" class="fx-ok"/><rect x="230" y="134" width="100" height="30" class="fx-gold"/><rect x="330" y="134" width="100" height="30" class="fx-btc"/><rect x="430" y="134" width="200" height="30" class="fx-bad"/>
<text x="130" y="154" text-anchor="middle" class="fx-t-sm">safe and live</text><text x="280" y="154" text-anchor="middle" class="fx-t-sm">halt finality</text><text x="380" y="154" text-anchor="middle" class="fx-t-sm">steer the head</text><text x="530" y="154" text-anchor="middle" class="fx-t-sm">finalize anything</text>
<text x="30" y="180" class="fx-t-sm">0%</text><text x="230" y="180" text-anchor="middle" class="fx-t-sm">1/3</text><text x="330" y="180" text-anchor="middle" class="fx-t-sm">1/2</text><text x="430" y="180" text-anchor="middle" class="fx-t-sm">2/3</text><text x="630" y="180" text-anchor="end" class="fx-t-sm">100%</text>
<text x="30" y="210" class="fx-t-sm">Offline ≥ 1/3: finality halts, and the inactivity leak drains the offline stake over weeks.</text>
<text x="30" y="228" class="fx-t-sm">Conflicting finality: at least 1/3 of all stake is provably guilty and gets slashed.</text>
</svg>
<figcaption>Figure 2 · Where the lines are. Proof of work has one soft line (half the hash power, with selfish mining below it); proof of stake has three hard lines at \(\tfrac{1}{3}\), \(\tfrac{1}{2}\) and \(\tfrac{2}{3}\) of stake, and every attack on finality leaves evidence that costs the attacker stake.</figcaption>
</figure>

Proof of stake has failure modes that proof of work does not, and each has a specific fix.

**Nothing at stake.** In a naive proof-of-stake design, voting for a block costs nothing, so a validator could vote for every competing fork at once and always end up on the winning side. In proof of work that is impossible, because hash power spent on one fork is not spent on the other. Ethereum's fix is slashing: signing two conflicting votes is a provable offence. Voting everywhere stops being free.

**Long-range attacks.** Suppose validators who exited years ago sell their old signing keys; to them the keys are worthless, since their deposits are long withdrawn. With enough old keys, Mallory can build an alternative history that forks off far in the past and looks perfectly valid to a node that has never seen the real chain. The old keys cannot be slashed, because their owners hold no stake any more. Proof of work resists this naturally, since rewriting old history means redoing all the work since then. Proof of stake answers with **weak subjectivity**: a node joining for the first time, or returning after a long absence, starts from a recent trusted checkpoint — a block root from its client's default, a block explorer, or a friend — and applies the rules objectively from there. How recent is recent enough depends on how fast the validator set can change, and the protocol deliberately limits that speed: at today's exit limit of 256 ETH per epoch, a third of the current stake would need about \(14.47\text{M} / 256 \approx 56{,}500\) epochs, roughly 251 days, to leave. That number only shows why a window exists at all. Clients are far more cautious: the consensus specs' weak-subjectivity calculation lets only a small part of the one-third safety margin erode before a checkpoint counts as too old, which puts the safe window on the order of weeks, not months.

**Randomness and grinding.** Proposers are chosen with RANDAO, the accumulated reveals of past proposers ([[commitments]]). The last proposer before a selection can withhold its block to choose between two random outcomes: one bit of bias, bought by forfeiting a block reward. Ethereum accepts this small, costly bias.

**Censorship.** An attacker above half the stake can keep non-final blocks it dislikes out of the canonical chain. In practice the more pressing censorship risk sits elsewhere: in September 2026 about 91–92% of blocks were built by a handful of specialized builders through MEV-Boost ([[tx-lifecycle]]).

> [!WARN] Halting is cheap, breaking is expensive
> Stopping Ethereum's finality needs “only” a third of the stake going offline — and it does not require any slashable act. The protocol's answer is the **inactivity leak**: while finality is stalled, offline validators steadily lose balance until the online ones again hold two-thirds and finality resumes. [[ethereum-consensus]] computes how long that takes; a client bug that takes a third of validators offline triggers the same mechanism ([[nodes-clients]]).

### ⑤ Energy, hardware and centralization pressure

**Energy.** Ethereum's switch from proof of work to proof of stake, the Merge of September 15, 2022, cut the network's energy use by about 99.95% by ethereum.org's estimate. A validator runs on an ordinary computer; the scarce resource is capital, not electricity. Bitcoin's energy use remains the subject of a real debate: critics point to the gigawatts above, defenders to the use of stranded or surplus power and to a security budget paid in something that cannot be printed inside the system.

**Hardware and pools in proof of work.** Mining rewards scale: cheaper electricity, newer ASICs and bigger sites all lower the cost per hash. Individual miners join **pools** to smooth their income. As of September 2026 the top three Bitcoin pools produce roughly 55–60% of blocks, with Foundry alone around a quarter. Pools do not own the machines; miners can and do switch pools, which limits what a pool operator could get away with.

**Capital and pools in proof of stake.** Staking yields the same rate per ETH for everyone (about 2.5% in September 2026), so a whale earns no better yield than a small staker; the economies of scale are in operations, not returns. Concentration comes from convenience instead: most holders do not want to run a validator, so they stake through liquid-staking protocols and exchanges ([[restaking]] looks at those tokens and the risks stacked on top of them). Lido held about 22.6% of staked ETH (9.80M of 43.4M) on September 27, 2026, the largest single share. The number to watch is always the same: does any single entity, or any single piece of software, control a third?

The one-third line matters for software as much as for pools. A staking pool is many validators run by a few operators; a client is one program run by many operators. A pool above one-third of stake could halt finality by switching off. A client with a bug above one-third halts finality by accident, and a client above two-thirds could finalize an invalid chain. The same arithmetic from [[consensus-problem]] applies to both, which is why client diversity gets its own discussion in [[nodes-clients]].

### ⑥ State of play (September 2026)

> [!FACT] Proof of work and proof of stake, as of September 2026
> - **Bitcoin (proof of work):** about 0.9 ZH/s (it passed 1 ZH/s in late 2025), difficulty around 130T, subsidy 3.125 BTC per block until the next halving around April 2028; fees about 0.7% of miner revenue.
> - **Ethereum (proof of stake since September 15, 2022):** 43.4M ETH staked, 35.5% of supply, across about 891,000 validators; staking yield about 2.5–2.6%; entry queue about 28 days, exit queue about 3 days (validatorqueue.com, September 27).
> - **Lido:** about 22.6% of staked ETH; the largest builder, Titan, built about 54% of MEV-Boost blocks in the week to September 27.
> - **Other chains:** almost every major chain launched since 2020 — Solana, Cosmos chains, Avalanche, Sui, Aptos — uses some form of proof of stake, most of them with BFT-style voting. Bitcoin, Litecoin, Dogecoin, Monero, Zcash and Ethereum Classic remain proof of work.

The design question has moved on from “which is secure?” to “which trade-offs do you accept?”. Proof of work offers a chain that anyone can join by buying hardware, with objective sync from genesis, at a continuous external cost and with probabilistic finality. Proof of stake offers fast economic finality and low energy use, at the price of a weak-subjectivity checkpoint and a steady pull toward pooled capital. [[staking-economics]] prices the staking side in detail, and [[solana]] shows a proof-of-stake design tuned for speed.

## @analogy
Picture a town that lets one person each day write the next page of its public record book. Two towns solve the “who writes?” problem differently.

In the first town, the writer is picked by lottery, and a lottery ticket costs one candle, burned in public in the town square. Anyone may buy candles. Whoever burns the most candles is most likely to be picked. Cheating by writing a false page is pointless unless you can keep out-burning everyone else for days, because the town always trusts the thickest stack of pages written with the most candles burned. The candles are gone either way: the honest writer burned them too.

In the second town, the writer is picked by lottery among people who have put money into the town safe; more money, more tickets. If someone is caught signing two different versions of the same page, the town keeps their money and bans them. Honest writers get their deposit back with a small interest payment. Nobody burns anything, but everyone's savings are on the line.

Where the analogy breaks: the second town has a problem the first does not. A newcomer who arrives after years away cannot tell which of two thick record books is real if former safe-depositors, who have already taken their money out, sign a fake one; they need a trusted neighbor to point at a recent page. That is weak subjectivity. And in the real systems the “candles” are bought with money too — both towns are ultimately defended by what it costs an attacker, not by the candles or the safe themselves.

## @misconceptions
- **“A 51% attacker can steal anyone's coins.”** — A majority miner or validator can reorder and censor transactions and double-spend its own payments. It cannot forge other people's signatures or break the rules that every full node checks.
- **“Proof of work is secure because it uses a lot of energy.”** — Energy is the cost of producing blocks. Security is what an attack costs relative to what it earns, and that depends on whether the hash power can be rented or redirected — which is why small proof-of-work chains get attacked.
- **“Proof of stake just lets the rich run the chain.”** — Both systems weight votes by a resource you buy; stake earns the same yield per ETH for everyone. The real concentration risk is pooling through liquid-staking protocols and exchanges, which is why the one-third line is watched closely.
- **“Nothing at stake makes proof of stake insecure.”** — Slashing for conflicting signatures removes the free option of voting on every fork. What remains is weak subjectivity: an explicit, one-time trust in a recent checkpoint when a node syncs.
- **“The Merge made Ethereum cheaper to use.”** — The Merge changed who produces blocks and cut energy use by about 99.95%; it did not change capacity. Fees fell later, through blobs and higher gas limits ([[gas-eip1559]]).

## @takeaways
- Open networks need scarce votes: proof of work prices them in electricity and hardware, proof of stake in collateral the protocol can destroy.
- In proof of work the attacker's odds fall like \((q/p)^{z}\) with confirmations, and nothing is enough above half the hash power.
- In proof of stake, attacking finality costs about \(q \times N \times P\): roughly $39B for a third of Ethereum's 43.4M ETH at an illustrative $2,700, most of which would be slashed.
- Nothing-at-stake is fixed by slashing; long-range attacks are handled by weak-subjectivity checkpoints and a limit on how fast validators can leave.
- Proof of work's security budget is a continuous flow of spending; proof of stake's is mostly a stock of capital at risk.
- In both systems the practical risk is concentration: pools, liquid-staking protocols and client software must stay below one-third.

## @quiz
1. Mallory has 10% of Bitcoin's hash power, and Sam's payment has six confirmations. By the whitepaper's refined calculation, what is Mallory's chance of ever overtaking the honest chain?
   - [ ] Zero: six confirmations make a payment final
   - [x] About 0.024%
   - [ ] About 10%, the same as Mallory's share
   - [ ] About 60%
   > Nakamoto consensus has only probabilistic finality. The simple formula gives \((1/9)^{6} \approx 1.9 \times 10^{-6}\); counting the blocks Mallory mines while the victim waits raises it to about 0.024%. Small, but never zero — and it grows quickly as \(q\) approaches one-half.
2. What does a failed proof-of-stake attacker lose that a failed proof-of-work attacker does not?
   - [ ] The electricity spent during the attack
   - [ ] The transaction fees in the attacker's blocks
   - [x] The staked collateral, which the protocol slashes when it sees conflicting signatures
   - [ ] Access to the peer-to-peer network
   > A miner who fails still owns the hardware and has only spent electricity. A validator who signs conflicting messages leaves evidence, and the protocol itself destroys part or all of the deposit.
3. What is the minimum that must happen for two conflicting Ethereum checkpoints to both be finalized?
   - [ ] One malicious proposer publishes two blocks in the same slot
   - [ ] Validators holding just over half the stake vote for the attacker's chain
   - [ ] The attacker controls 51% of the network's nodes
   - [x] Validators holding at least a third of the stake sign conflicting votes, which makes them slashable
   > Two two-thirds majorities overlap in at least a third of the stake. Those validators signed both sides, which is provable and punished. That is economic finality: breaking it costs at least a third of all stake.
4. Why does a brand-new Ethereum node start from a recent trusted checkpoint instead of trusting any valid-looking chain from genesis?
   - [ ] Because downloading the chain from genesis takes too long
   - [x] Because validators who exited long ago could sign an alternative history with keys that can no longer be slashed
   - [ ] Because proof of stake has no genesis block
   - [ ] Because checkpoints make transactions cheaper
   > This is the long-range attack. Old keys cost nothing to misuse once their deposits are withdrawn, so a newcomer cannot tell a fake long history from the real one by rules alone. A recent checkpoint closes that gap; this is weak subjectivity.
5. With 43.4M ETH staked and ETH at an illustrative $2,700, controlling a third of the stake costs about $39 billion. Why is that figure a floor rather than a price tag?
   - [ ] Because slashing refunds part of the stake to the attacker
   - [ ] Because the attacker must also pay gas for every vote
   - [ ] Because a third of stake is not enough to do anything
   - [x] Because buying that much ETH would push the market price up long before the purchase finished
   > \(q \times N \times P\) uses today's price. Acquiring 14.47M ETH would move the market, and the stake used to break finality would then be slashed. Bribery of existing stakers is the cheaper route that designers must also guard against.

## @further
- [Nakamoto (2008), Bitcoin: A Peer-to-Peer Electronic Cash System](https://bitcoin.org/bitcoin.pdf) — section 11 derives the catch-up probability used in this lesson.
- [Eyal & Sirer (2013), Majority is not Enough: Bitcoin Mining is Vulnerable](https://arxiv.org/abs/1311.0243) — the selfish-mining paper.
- [ethereum.org: Proof of stake](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/) — validators, slashing and finality in Ethereum's own documentation.
- [Buterin (2014), Proof of Stake: How I Learned to Love Weak Subjectivity](https://blog.ethereum.org/2014/11/25/proof-stake-learned-love-weak-subjectivity) — where the long-range problem and its fix were first laid out.
- [ethereum.org: Ethereum's energy consumption](https://ethereum.org/en/energy-consumption/) — the source of the ~99.95% reduction estimate for the Merge.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course on Bitcoin mining, difficulty and the security budget.

## @next
We now know why Ethereum's stake makes finality expensive to break. But how does it actually get there — who proposes, who votes, and why does it take exactly two epochs? [[ethereum-consensus]] opens the clock: slots, epochs, checkpoints and the fork-choice rule.
