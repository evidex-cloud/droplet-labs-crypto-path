---
id: zk-rollups
prereqs: optimistic-rollups, rollups, merkle-trees
demo: zk-rollups
---

# ZK Rollups: Validity Proofs & zkEVMs

## @hook
What if every batch arrived with a certificate of its own correctness, one Ethereum can check for about 270,000 gas whether the batch held ten transactions or ten thousand? No challenge window, no watchers, no bisection game. The cost moves from waiting to *proving*, and in 2026 proving has become fast and cheap enough that Ethereum plans to prove its own blocks the same way.

## @bridge
[[optimistic-rollups]] made withdrawals wait days, because a false state root had to stay open to challenge until an honest watcher could act. ZK rollups replace "valid unless proven wrong" with "prove it first". This lesson treats the proof as a black box with known size, cost and speed, and asks what a rollup built on it looks like. How the box works inside is the subject of [[zk-intuition]], [[snarks-starks]] and [[zkvms]]. It builds Idea ② — verification: a succinct proof makes checking a computation far cheaper than redoing it.

## @intuition
Start from the problem the optimistic rollup left us. Ethereum cannot re-execute a batch, so it either trusts a claim for a week or needs something much cheaper to check than the batch itself. A **validity proof** is exactly that: a short string \(\pi\) that a small program, the **verifier**, accepts only if the claimed computation was carried out correctly.

For a rollup the claim is always the same sentence: *"Starting from state root \(r_{\text{old}}\) and applying the transactions whose data has commitment \(h_{\text{data}}\), the EVM rules produce state root \(r_{\text{new}}\)."* The **prover**, a powerful machine off-chain, re-runs the whole batch inside a proving system and produces \(\pi\). A **verifier contract** on Ethereum takes the three public values and \(\pi\), does a fixed amount of arithmetic, and says yes or no. If it says yes, \(r_{\text{new}}\) is final at once. There is nothing left to dispute.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Prove-verify asymmetry: a heavy off-chain prover and a light on-chain verifier">
<defs><marker id="zk-rollups-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<rect x="20" y="20" width="300" height="150" rx="12" class="fx-blue"/>
<text x="170" y="46" text-anchor="middle" class="fx-t-b">Prover (off-chain)</text>
<text x="170" y="72" text-anchor="middle" class="fx-t-sm">re-runs every transaction of the batch</text>
<text x="170" y="92" text-anchor="middle" class="fx-t-sm">inside a zkVM or circuit</text>
<text x="170" y="118" text-anchor="middle" class="fx-t">GPUs · seconds to minutes</text>
<text x="170" y="140" text-anchor="middle" class="fx-t">cents per L1-sized block (2026)</text>
<line x1="320" y1="95" x2="440" y2="95" class="fx-line-hl" marker-end="url(#zk-rollups-ah)"/>
<text x="380" y="85" text-anchor="middle" class="fx-t-hl">proof π</text>
<text x="380" y="114" text-anchor="middle" class="fx-t-sm">~260 bytes</text>
<rect x="444" y="60" width="216" height="72" rx="12" class="fx-hl"/>
<text x="552" y="86" text-anchor="middle" class="fx-t-b">L1 verifier contract</text>
<text x="552" y="106" text-anchor="middle" class="fx-t-sm">~270k gas, same for</text>
<text x="552" y="122" text-anchor="middle" class="fx-t-sm">10 or 10,000 transactions</text>
<text x="552" y="156" text-anchor="middle" class="fx-t-sm">public: r_old, r_new, data commitment</text>
<text x="20" y="200" class="fx-t-b">Work to check one 60M-gas block</text>
<rect x="20" y="210" width="600" height="16" rx="3" class="fx-fill-red"/>
<text x="626" y="223" class="fx-t-sm">60M</text>
<text x="20" y="246" class="fx-t-sm">re-execute (above) vs verify a proof (below)</text>
<rect x="20" y="252" width="3" height="14" class="fx-fill-green"/>
<text x="30" y="264" class="fx-t-ok">270k gas: about 1/222 of the work</text>
</svg>
<figcaption>Figure 1 · The asymmetry that makes ZK rollups work. Proving is heavy and happens once, off-chain; verifying is light, constant and happens on L1. To scale, the prover must be cheap enough and the batch big enough to spread the fixed verification cost.</figcaption>
</figure>

Two things change compared with an optimistic rollup. **Finality moves up front**: a root is final when its proof verifies, not after a week. And **the trust assumption changes**: instead of "at least one honest watcher exists", you now rely on "the proof system is sound and the circuits encode the rules correctly". Soundness is mathematics; circuits are software, and software has bugs. Part ⑥ shows the incidents.

> [!THINK] Verifying a proof takes one L1 transaction. So why do withdrawals from ZK rollups still take hours rather than minutes?
> Predict before you open the answer.
> ---
> Three reasons. The batch must fill and be proven (minutes, depending on activity and hardware). The proof must land in an L1 block that then finalizes (about 13 minutes). Most of all, operators add a deliberate **execution delay** as a safety buffer against prover bugs: ZKsync Era used 3 hours as of September 2026, and Matter Labs recommended raising it to 24. The math is instant; the caution is not.

A note on names: the "ZK" in "ZK rollup" usually means *succinct*, a small proof of a big computation, not *zero-knowledge* in the privacy sense. The batch data is public in blobs like any rollup's. Private L2s such as Aztec use the zero-knowledge property as well, and they are the exception.

We'll take it in six parts:

- ① The validity proof: what exactly L1 checks
- ② Cost: proving off-chain, verifying on-chain, per transaction
- ③ zkEVMs: types 1 to 4, and the RISC-V turn
- ④ Recursion and aggregation: many proofs into one
- ⑤ Latency and real-time proving
- ⑥ State of play (September 2026): the ZK rollups, their bugs, and the L1 zkEVM plan

## @mechanics

### ① The validity proof: what exactly L1 checks

The verifier contract checks one statement about three public inputs:

$$
\begin{aligned}
\text{Verify}\big(\mathsf{vk};\ r_{\text{old}}, r_{\text{new}}, h_{\text{data}};\ \pi\big) = 1
\iff{} & \exists\, w:\ r_{\text{new}} = \Upsilon\big(r_{\text{old}}, \text{txs}(w)\big) \\
& \wedge\ \text{commit}\big(\text{txs}(w)\big) = h_{\text{data}}
\end{aligned}
$$

where \(\mathsf{vk}\) is the verification key fixed when the rollup's circuit or zkVM program was set up, \(r_{\text{old}}\) and \(r_{\text{new}}\) are the state roots before and after, \(h_{\text{data}}\) is the commitment to the batch data (for blobs, the versioned hash of each blob's KZG commitment, which L1 can see), \(w\) is the **witness**, the private working material such as the transactions and the Merkle paths of every account touched, \(\Upsilon\) is the rollup's state-transition function, and \(\pi\) is the proof. The "if and only if" is not perfect: a cheater could get lucky, with probability bounded by the system's **security level** \(\lambda\):

$$
\Pr[\text{Verify accepts a false statement}] \le 2^{-\lambda}
$$

where \(\lambda\) is measured in bits. The Ethereum Foundation's targets for proofs of L1 blocks are 100 bits (\(2^{-100} \approx 8 \times 10^{-31}\)) as an interim milestone and **128 bits** by the end of 2026.

Why must \(h_{\text{data}}\) be in the statement? Without it, a prover could prove a correct transition over transactions nobody else can see. The root would be right, and yet no user could rebuild their balance or prove a withdrawal. Binding the proof to the published data is what makes this a rollup rather than a validium ([[rollups]]).

> [!DEEP] The 2025 "soundness shock"
> Many hash-based proof systems (STARK-style, built on Reed–Solomon codes) set their parameters using conjectures about how codes behave. Between late October and early November 2025, three papers refuted the "up-to-capacity" versions of those conjectures. The EF summarized the impact as: what was advertised as 100 bits might actually be 80. The fix is known: move to parameters that are *proven* secure, which roughly doubles proof size and verifier time with little prover cost. This is why "provable 128-bit security" became the EF's main zkEVM milestone for 2026. [[snarks-starks]] explains the codes involved.

### ② Cost: proving off-chain, verifying on-chain, per transaction

Two proof shapes dominate on Ethereum. **STARK-style** proofs are fast to produce, need no trusted setup and are plausibly post-quantum, but they are big: RISC Zero's succinct receipt is about 200 kB. **SNARK-style** proofs such as Groth16 and PLONK are tiny and cheap to verify, thanks to Ethereum's pairing precompiles. Production zkVMs usually prove with a STARK and then **wrap** the final proof in a SNARK for L1:

| Proof sent to L1 | Size | Verification on Ethereum |
|---|---|---|
| Groth16-wrapped (SP1 docs) | ~260 bytes | ~270,000 gas |
| PLONK-wrapped (SP1 docs) | ~868 bytes | ~300,000 gas |
| STARK verified directly (e.g., Starknet's SHARP) | hundreds of kB | millions of gas, spread over many transactions |

Per transaction, a ZK rollup pays its share of proving and verifying, on top of the same data cost every rollup pays:

$$
c_{\text{ZK}} = \frac{C_{\text{prove}} + g_{\text{verify}} \times p}{N}
$$

where \(C_{\text{prove}}\) is the cost of producing one batch proof (GPU time), \(g_{\text{verify}}\) the L1 gas to verify it, \(p\) the L1 gas price, and \(N\) the number of transactions the proof covers.

> [!EXAMPLE] One batch of a thousand
> Verifying a Groth16-wrapped proof at a quiet 0.074 gwei: \(270{,}000 \times 0.074 = 19{,}980\) gwei \(\approx 2.0 \times 10^{-5}\) ETH \(\approx \$0.054\) at an illustrative $2,700. Proving: Ethproofs listed real-time clusters at about $0.002–0.014 per *Ethereum-block* proof in September 2026; take $0.01 per batch. With \(N = 1{,}000\): \((\$0.01 + \$0.054)/1{,}000 \approx \$0.000064\) per transaction. With \(N = 10\): \(\$0.0064\), a hundred times more. At a 2021-style 50 gwei, one verification costs \(270{,}000 \times 50\) gwei \(= 0.0135\) ETH \(\approx \$36\), which is why early ZK rollups needed huge batches.

An optimistic rollup, by contrast, pays almost nothing per batch in the happy path (it posts a root), but pays in **time**: Remi's 5 ETH waiting 5 days at an illustrative 5% costs about $9.25, far more than any per-transaction overhead. Compare the two directly:

::demo[zk-rollups]

### ③ zkEVMs: types 1 to 4, and the RISC-V turn

A ZK rollup must prove the rules of *its* virtual machine. Early projects could not afford to prove Ethereum exactly, because some parts of Ethereum (Keccak hashing, the Merkle-Patricia trie, some gas rules) are very expensive inside proof systems. So they changed the machine. In 2022 Vitalik Buterin sorted the results into **types**:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The zkEVM type spectrum from Ethereum-equivalent to language-level">
<defs><marker id="zk-rollups-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="60" x2="640" y2="60" class="fx-line-thick" marker-start="url(#zk-rollups-ah2)" marker-end="url(#zk-rollups-ah2)"/>
<text x="40" y="36" class="fx-t-ok">more compatible with Ethereum</text>
<text x="640" y="36" text-anchor="end" class="fx-t-bad">cheaper to prove (as of 2022)</text>
<circle cx="80" cy="60" r="9" class="fx-fill-green"/>
<circle cx="220" cy="60" r="9" class="fx-fill-green"/>
<circle cx="330" cy="60" r="9" class="fx-fill-orange"/>
<circle cx="440" cy="60" r="9" class="fx-fill-orange"/>
<circle cx="590" cy="60" r="9" class="fx-fill-red"/>
<text x="80" y="92" text-anchor="middle" class="fx-t-b">Type 1</text>
<text x="80" y="110" text-anchor="middle" class="fx-t-sm">Ethereum-equivalent</text>
<text x="80" y="126" text-anchor="middle" class="fx-t-sm">proves real blocks</text>
<text x="220" y="92" text-anchor="middle" class="fx-t-b">Type 2</text>
<text x="220" y="110" text-anchor="middle" class="fx-t-sm">EVM-equivalent,</text>
<text x="220" y="126" text-anchor="middle" class="fx-t-sm">e.g. other state tree</text>
<text x="330" y="92" text-anchor="middle" class="fx-t-b">Type 2.5</text>
<text x="330" y="110" text-anchor="middle" class="fx-t-sm">gas costs differ</text>
<text x="440" y="92" text-anchor="middle" class="fx-t-b">Type 3</text>
<text x="440" y="110" text-anchor="middle" class="fx-t-sm">almost EVM</text>
<text x="590" y="92" text-anchor="middle" class="fx-t-b">Type 4</text>
<text x="590" y="110" text-anchor="middle" class="fx-t-sm">compiles Solidity</text>
<text x="590" y="126" text-anchor="middle" class="fx-t-sm">to its own VM</text>
<rect x="24" y="150" width="356" height="60" rx="10" class="fx-area-ok"/>
<text x="202" y="174" text-anchor="middle" class="fx-t-b">2025–26: RISC-V zkVMs</text>
<text x="202" y="194" text-anchor="middle" class="fx-t-sm">prove an ordinary EVM client → Type 1 by construction</text>
<rect x="400" y="150" width="250" height="60" rx="10" class="fx-box2"/>
<text x="525" y="174" text-anchor="middle" class="fx-t-b">Not an EVM at all</text>
<text x="525" y="194" text-anchor="middle" class="fx-t-sm">Starknet: Cairo VM, S-two prover</text>
</svg>
<figcaption>Figure 2 · The zkEVM spectrum. In 2022, compatibility cost proving speed. Since then, general-purpose zkVMs that prove an unmodified Ethereum client have made Type 1 practical, and that is what the L1 zkEVM plan builds on.</figcaption>
</figure>

| Type | What is equivalent | Trade-off | Examples (as documented) |
|---|---|---|---|
| 1 | all of Ethereum, including the state tree and hashing | slowest to prove with custom circuits | the goal of the L1 zkEVM; rollups proving a real client in a zkVM |
| 2 | the EVM as developers see it; internals such as the state tree differ | existing contracts and tools work | Linea describes itself as Type 2 |
| 2.5 | as Type 2, but some gas costs changed | a few contracts that depend on gas behave differently | — |
| 3 | almost the EVM; some opcodes or precompiles are missing | some contracts need changes | a stepping stone for several teams in 2022 |
| 4 | the *language*: Solidity or Vyper compiled to a different VM | fastest to prove; addresses, bytecode and debugging differ | Vitalik's 2022 post placed zkSync here; its EraVM is now being retired |

The field then took a turn Vitalik's taxonomy did not center on. Instead of hand-built EVM circuits, teams built **general-purpose zkVMs**: SP1, RISC Zero, ZisK, Airbender, OpenVM, Pico and others. These prove the execution of any program compiled to **RISC-V**. Compile an ordinary Ethereum execution client to RISC-V, prove it, and you have Ethereum equivalence *by construction*, with no separate circuit to keep in sync with the EVM. Base's SP1 proofs, Taiko's SP1 and RISC Zero proofs, Mantle's OP Succinct and the Ethereum Foundation's own L1 plans all follow this route. [[zkvms]] opens the zkVM itself.

Starknet sits outside the spectrum entirely. It never tried to be an EVM: contracts are written in **Cairo**, a language designed to be provable, and proven with StarkWare's S-two prover (live on mainnet since late 2025).

### ④ Recursion and aggregation: many proofs into one

A proof can itself be checked inside another proof. This **recursion** lets a rollup do three useful things:

1. **Split a long execution into segments** (called continuations), prove the segments in parallel on many GPUs, and merge the results.
2. **Aggregate many batches** into one proof, so L1 pays the ~270k-gas verification once, not once per batch.
3. **Wrap** a big STARK into a small SNARK in a final recursive step.

Merging \(k\) proofs at a time, \(N\) proofs collapse into one after

$$
L = \lceil \log_k N \rceil \ \text{levels}, \qquad t \approx \Big\lceil \frac{N}{G} \Big\rceil\, t_{\text{leaf}} + \sum_{\ell = 1}^{L} \Big\lceil \frac{m_\ell}{G} \Big\rceil\, t_{\text{agg}}
$$

where \(k\) is the number of proofs merged per step, \(G\) the number of GPUs working in parallel, \(t_{\text{leaf}}\) the time to prove one segment, \(m_\ell\) the number of merge jobs at level \(\ell\), and \(t_{\text{agg}}\) the time of one merge.

> [!EXAMPLE] 1,024 segments
> Binary merging (\(k = 2\)): \(\lceil \log_2 1{,}024 \rceil = 10\) levels. Merging four at a time: \(\lceil \log_4 1{,}024 \rceil = 5\) levels. Verified one by one on L1, 1,024 proofs would cost \(1{,}024 \times 270{,}000 \approx 276\)M gas, more than four full Ethereum blocks. Aggregated, they cost one verification, about 270k gas. For the timing, take a smaller job — 64 segments of 40 s each, 8 s per merge, binary merging, 16 GPUs: \(4 \times 40 + (2 + 1 + 1 + 1 + 1 + 1) \times 8 = 216\) seconds; with 64 GPUs the leaf layer takes a single round of 40 s.

::demo[zk-rollups-recursion]

### ⑤ Latency and real-time proving

For a user, the time from sending a withdrawal to receiving funds on L1 is a sum:

$$
T_{\text{exit}} = T_{\text{fill}} + T_{\text{prove}} + T_{\text{L1}} + T_{\text{delay}}
$$

where \(T_{\text{fill}}\) is the time to fill the batch (smaller on busy chains), \(T_{\text{prove}}\) the proving time, \(T_{\text{L1}}\) the time for the proof transaction to be included and finalized on Ethereum (about 13 minutes for finality), and \(T_{\text{delay}}\) any deliberate execution delay. Example with illustrative inputs: 10 seconds to fill at 100 transactions per second, 10 minutes to prove, 12.8 minutes of L1 finality and ZKsync's 3-hour delay give about **3.4 hours**, against 5 days on Base's single-proof path. The delay term dominates, and it is policy, not math.

The proving term has collapsed. The Ethereum Foundation defined **real-time proving** in July 2025 as proving mainnet blocks within **10 seconds at the 99th percentile**, on at most **$100k** of on-premises hardware drawing at most **10 kW**, open source, with at least 128-bit security (100 bits accepted at first), and proofs of at most **300 KiB** with no trusted setup. Milestones, always with hardware and block size:

- **May 2025**, Succinct SP1 Hypercube: 93% of L1 blocks under 12 s on about 160 RTX 4090 GPUs.
- **December 2025**, EF: latency down "from 16 minutes to 16 seconds", costs down 45×, 99% of blocks under 10 s on target hardware.
- **July 2026**, Brevis Pico Prism 2.1: **99.9% of 60M-gas blocks under 10 s**, mean 4.87 s, on 16 GPUs.

What remains is security rather than speed. As of 27 September 2026 Ethproofs still showed the program working on its 100-bit milestone, and 128 bits with 300 KiB proofs is the end-of-2026 goal.

This matters beyond rollups. If a validator can check a proof of each L1 block instead of re-executing it, the gas limit is no longer bounded by the slowest validator's CPU. That is the trilemma escape from [[scaling-problem]], applied to Ethereum itself. The EF's plan moves execution proofs from optional to expected to mandatory. **EIP-8025 "Optional Execution Proofs"** (a draft, proposed for the Hegotá fork) lets opted-in consensus clients verify proofs, and mandatory proofs are pencilled in for a later fork (placeholder "K*" or after). None of it is live; [[ethereum-roadmap]] tracks it.

### ⑥ State of play (September 2026): the ZK rollups, their bugs, and the L1 zkEVM plan

| Rollup | Stage (L2BEAT) | Notes, as of September 2026 |
|---|---|---|
| Starknet | 1 | Cairo VM; three sequencers taking turns (since September 2025); S-two prover; the only large ZK rollup at Stage 1, though it does not pass L2BEAT's walkaway test |
| ZKsync Era | 0 | a Security Council minority can block exits; EraVM retirement announced 4 September 2026 (transition within six months; contract-held funds need action); Airbender-based second prover planned |
| Linea | 0 | describes itself as a Type 2 zkEVM; no forced-inclusion mechanism |
| Scroll | 0 | fell from Stage 1 on 1 June 2026 after replacing its 9-of-12 Security Council with a 3-of-4 team multisig; TVS about $49M |
| Taiko Alethia | 0 | *based* rollup; since August 2026 every proven range needs at least one SP1 or RISC Zero proof, after a $1.7M exploit of its SGX proof path in June 2026 |
| Lighter | 0 | an app-specific ZK rollup for perpetuals: about $1.41B TVS and about 70% of all L2 transactions counted by L2BEAT |
| Polygon zkEVM | — | sunset: sequencer switched off on 1 July 2026; funds must be claimed on L1 |

> [!WARN] A proof is only as good as the circuit behind it
> Validity proofs remove the watcher, not the bug. Incidents from the last year: ZKsync paused its proof system manually over a vulnerability (July 2025); Scroll made emergency verifier upgrades three times (2025–26); SP1 had a RISC-V instruction bug found by compliance tests (fixed in 2026); Aztec reached Stage 2 in June 2026 and disclosed a critical proving-system flaw on 7 August 2026. That is why rollups add execution delays, run **multiple independent provers** (Taiko's two-proof rule; Base's TEE plus zk), and keep Security Councils able to intervene on provable bugs.

> [!FACT] ZK proving, as of September 2026
> - Real-time proving of Ethereum blocks is achieved on about 16 consumer GPUs; per-block proof costs on Ethproofs are in the cents or less.
> - The open problem is **provable security** (100 → 128 bits) and proof size (≤ 300 KiB), not speed.
> - Large rollups are converging on hybrids: Base (optimistic core, TEE + SP1 multiproofs, about 1-day exits when both agree), Mantle (OP Succinct zk proofs), Celo (OP Succinct Lite).
> - The L1 zkEVM is a plan, not a feature: EIP-8025 is a draft, and mandatory proofs are slated for a fork after Hegotá.

> [!REMI] What this means for Harbor
> Remi's withdrawals from Base already lean on zk proofs: when Base's SP1 proof and TEE proof agree, the exit takes about a day instead of five. A pure ZK rollup would cut that to hours, bounded by its safety delay. When Remi later asks whether Harbor deserves a chain of its own ([[appchains]]), Lighter shows an app-specific ZK rollup can carry huge volume. It also shows what Remi would sign up for: a prover to run, circuits to trust, and a Stage 0 label until the training wheels come off.

## @analogy
An optimistic rollup is a tax office that accepts every return and leaves it open to audit for a week. A ZK rollup is an office that refuses to accept a return unless it comes with a stamped certificate from an auditor, and the certificate has a special property. It takes the auditor hours of work and a room full of machines to produce, but the clerk can check it in seconds with a small magnifying glass, and forging it is as hopeless as guessing a 128-bit number. The clerk never re-audits anything. The stamp is either valid or not, so refunds can go out the same day, minus a little prudence.

The pieces map cleanly. The return is the batch, the certificate is the proof, the auditor's machine room is the prover's GPU cluster, and the clerk's magnifying glass is the ~270k-gas verifier. Stapling many certificates into one master certificate is recursion. Where the analogy breaks: the stamp guarantees the numbers follow *the rulebook the auditor was given*, and if the rulebook has a typo, the circuit bug, the stamp faithfully certifies a wrong result. And the certificate does not say the underlying receipts were published anywhere; keeping the data public is a separate job, which is exactly the next lesson.

## @misconceptions
- **"ZK rollups are private."** — Most use proofs for succinctness only; their transaction data is public in blobs. Privacy rollups such as Aztec are the exception.
- **"ZK rollups have instant withdrawals."** — Verification is instant, but batching, proving, L1 finality and deliberate safety delays add up to hours (ZKsync Era used 3 hours as of September 2026, with 24 recommended).
- **"A validity proof means the rollup can't have bugs."** — The proof certifies the circuit's rules. Circuit and prover bugs have happened (ZKsync 2025, Scroll 2025–26, SP1 2026, Aztec 2026), which is why multi-proofs and delays exist.
- **"Proving is far too expensive to be practical."** — As of 2026, real-time proofs of full Ethereum blocks run on about 16 consumer GPUs at cents per block. The bottleneck now is provable security, not cost.
- **"ZK rollups are more decentralized than optimistic ones."** — Stages depend on upgrade keys and exits, not on the proof type. As of September 2026 Starknet is the only large ZK rollup at Stage 1; ZKsync Era, Linea, Scroll and Taiko are Stage 0.

## @takeaways
- A validity proof lets L1 accept a new state root only if it follows from the old root and the published data, with forgery probability at most \(2^{-\lambda}\).
- Proving is heavy and off-chain; verifying is light (~270k gas for a Groth16-wrapped proof) and constant, so per-transaction cost is \((C_{\text{prove}} + g_{\text{verify}} p)/N\).
- zkEVM types trade compatibility against proving cost; general RISC-V zkVMs proving an ordinary client now make Type 1 practical.
- Recursion merges \(N\) proofs in \(\lceil \log_k N \rceil\) levels, so L1 verifies once and GPUs work in parallel.
- Real-time proving of L1 blocks works on about 16 GPUs (2026); the remaining work is 128-bit provable security, and the L1 zkEVM is still a plan.

## @quiz
1. What does the L1 verifier contract of a ZK rollup actually check?
   - [x] A succinct proof that the new state root follows from the old root by applying the transactions committed to in the published data
   - [ ] That a majority of the rollup's validators signed the new root
   - [ ] That no one has challenged the root for seven days
   - [ ] That the sequencer re-executed the batch twice
   > The statement binds three public inputs: \(r_{\text{old}}\), \(r_{\text{new}}\) and the data commitment. If \(\pi\) verifies, the root is final at once, with no signatures, no waiting and no challengers involved.
2. Why is a ZK rollup's overhead per transaction highest when batches are small?
   - [ ] Because small batches need bigger proofs
   - [ ] Because blobs cost more when they are half empty
   - [x] Because proving and the ~270k-gas verification are paid once per batch and divided by the number of transactions \(N\)
   - [ ] Because the verifier must re-execute each transaction
   > \(c_{\text{ZK}} = (C_{\text{prove}} + g_{\text{verify}} p)/N\). At \(N = 1{,}000\) it is about $0.000064 at quiet L1 prices; at \(N = 10\), about $0.0064. Recursion helps by merging many batches under one verification.
3. What does "ZK" usually mean in "ZK rollup"?
   - [ ] That all transactions are hidden from the public
   - [x] That each batch comes with a succinct validity proof; the data itself is usually public
   - [ ] That the sequencer uses a zero-knowledge password
   - [ ] That no trusted setup was ever used
   > Most ZK rollups use the *succinctness* of proofs, not their privacy. The transaction data is posted publicly in blobs so anyone can rebuild the state. Privacy L2s like Aztec are the exception.
4. A rollup proves an unmodified Ethereum execution client, compiled to RISC-V, inside a zkVM. Which type of zkEVM is that closest to?
   - [ ] Type 4, because it uses a compiler
   - [ ] Type 3, because RISC-V is not the EVM
   - [ ] It is not a zkEVM at all
   - [x] Type 1, because it proves exactly what Ethereum's own client executes
   > The compiler turns the *client* into RISC-V, not the contracts. What gets proven is the real EVM implementation, including state and hashing, which makes it Ethereum-equivalent by construction. That is the path the L1 zkEVM plan takes.
5. A prover splits a batch into 1,024 segment proofs and merges them two at a time. How many levels of recursion lead to the single final proof?
   - [ ] 1,023
   - [ ] 32
   - [x] 10
   - [ ] 2
   > \(\lceil \log_2 1{,}024 \rceil = 10\). (There are 1,023 merge operations in total, but they run level by level in parallel.) L1 then verifies one proof for about 270k gas instead of 1,024 proofs for about 276M gas.
6. Proof verification takes one L1 transaction. Why do ZK rollups still keep hours of delay before withdrawals execute?
   - [ ] Because Ethereum finality takes several hours
   - [x] As a safety buffer against prover or circuit bugs, on top of batching and proving time
   - [ ] Because L2BEAT requires a 5-day window for all rollups
   - [ ] Because the bridge contract can only pay once a day
   > L1 finality takes about 13 minutes. The extra hours are policy: time for operators or a Security Council to react if a faulty proof slips through. ZKsync Era used 3 hours and Matter Labs recommended 24 (September 2026).

## @further
- [Vitalik Buterin: The different types of ZK-EVMs (2022)](https://vitalik.eth.limo/general/2022/08/04/zkevm.html) — the Type 1–4 taxonomy and its trade-offs.
- [EF: Shipping an L1 zkEVM #1: Realtime Proving (July 2025)](https://blog.ethereum.org/2025/07/10/realtime-proving) — the definition of real-time proving and the plan for validators to verify proofs.
- [EF: The Security Foundations (December 2025)](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) — the 100-bit and 128-bit milestones and the soundness shock.
- [Ethproofs](https://ethproofs.org) — live proving times and costs for Ethereum blocks, per zkVM and cluster.
- [SP1 docs: proof types](https://docs.succinct.xyz/docs/sp1/generating-proofs/proof-types) — why STARKs are wrapped in Groth16 or PLONK, with sizes and gas.
- [ZKsync: EraVM security update (September 2026)](https://www.zksync.io/blog/eravm-security-update) — a live example of retiring a VM and lengthening safety delays.

## @next
Every design so far rests on one quiet assumption: the batch data really was published, so anyone can rebuild the state. Blobs vanish after about 18 days, and nodes don't download all of them. How can Ethereum be sure data exists without every node fetching every byte? [[data-availability]] answers with erasure codes and random sampling.
