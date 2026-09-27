---
id: rollups
prereqs: scaling-problem, merkle-trees, first-transaction, gas-eip1559
demo: rollups
---

# Rollups: Execute Off-chain, Settle On-chain

## @hook
Remi's 0.005 ETH thank-you to Sam cost about three hundredths of a cent on Base, yet Remi is told it is "secured by Ethereum". Both can be true, because Base never asks Ethereum to run the transaction. It asks Ethereum to keep the data and to referee claims about the result. That division of labor is what a rollup is.

## @bridge
[[scaling-problem]] ended with three roads out of the trilemma; rollups are the one Ethereum chose. From [[first-transaction]] we know Remi's transfer was confirmed on Base in about two seconds, and [[merkle-trees]] showed that one 32-byte root can commit to a whole state. This lesson answers: what exactly does a rollup put on Ethereum, what does Ethereum check, and what is not inherited from it? It builds Idea ② — verification — and Idea ① — state: a rollup is a second state machine whose data and state root live on L1.

## @intuition
Follow Remi's transaction, the signed bytes with hash `0x9116…e632`, through Base.

1. **The sequencer takes it.** Remi's wallet sends the 116-byte transaction to Base's **sequencer**, a server run by Coinbase that decides the order of transactions. The sequencer executes it at once and puts it into an L2 block. Base makes a block every 2 seconds, and "Flashblocks" pre-confirm pieces of it every 200 ms. Remi's wallet shows "confirmed". This is a **soft confirmation**: a promise from the sequencer, not yet a fact on Ethereum.
2. **The data goes to Ethereum.** A few minutes later, a batcher takes thousands of Base transactions, compresses them, and posts them to Ethereum inside **blobs**, cheap data slots that ride along with an Ethereum transaction. Now Remi's transaction is written on Ethereum, where anyone can read it.
3. **A claim about the result goes to Ethereum.** Periodically, a proposer posts a **state root**: one 32-byte hash committing to every Base balance after the batch, including Remi's and Sam's new ones.
4. **Ethereum referees the claim.** The state root is not believed on trust. A **proof system** on Ethereum decides whether it is correct: either anyone may dispute it for some days (a **fraud proof**), or it must arrive with a mathematical certificate of correctness (a **validity proof**).
5. **The bridge pays out only on final roots.** ETH that users deposited sits in a bridge contract on Ethereum. It pays withdrawals only against state roots the proof system has accepted.

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="Architecture of a rollup: users, sequencer and L2 state on top; blob data, proof system and bridge on Ethereum below">
<defs><marker id="rollups-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="660" height="130" rx="12" class="fx-area-ok"/>
<text x="24" y="30" class="fx-t-b">L2 · Base</text>
<rect x="30" y="52" width="120" height="46" rx="8" class="fx-box"/>
<text x="90" y="72" text-anchor="middle" class="fx-t-b">Remi, Sam</text>
<text x="90" y="89" text-anchor="middle" class="fx-t-sm">wallets</text>
<rect x="250" y="52" width="150" height="46" rx="8" class="fx-hl"/>
<text x="325" y="72" text-anchor="middle" class="fx-t-b">Sequencer</text>
<text x="325" y="89" text-anchor="middle" class="fx-t-sm">orders + executes</text>
<rect x="238" y="42" width="174" height="66" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<text x="346" y="128" class="fx-t-bad">trusted only for order + uptime</text>
<rect x="500" y="52" width="150" height="46" rx="8" class="fx-box"/>
<text x="575" y="72" text-anchor="middle" class="fx-t-b">L2 state</text>
<text x="575" y="89" text-anchor="middle" class="fx-t-sm">blocks every 2 s</text>
<line x1="150" y1="75" x2="247" y2="75" class="fx-line" marker-end="url(#rollups-ah)"/>
<text x="198" y="68" text-anchor="middle" class="fx-t-sm">txs</text>
<line x1="400" y1="75" x2="497" y2="75" class="fx-line" marker-end="url(#rollups-ah)"/>
<text x="448" y="68" text-anchor="middle" class="fx-t-sm">blocks</text>
<rect x="10" y="180" width="660" height="140" rx="12" class="fx-area-hl"/>
<text x="24" y="312" class="fx-t-b">Ethereum L1</text>
<rect x="30" y="220" width="170" height="54" rx="8" class="fx-box"/>
<text x="115" y="242" text-anchor="middle" class="fx-t-b">Bridge + inbox</text>
<text x="115" y="260" text-anchor="middle" class="fx-t-sm">deposits, exits, forced txs</text>
<rect x="250" y="220" width="170" height="54" rx="8" class="fx-box"/>
<text x="335" y="242" text-anchor="middle" class="fx-t-b">Blob data</text>
<text x="335" y="260" text-anchor="middle" class="fx-t-sm">batches, kept ~18 days</text>
<rect x="470" y="220" width="180" height="54" rx="8" class="fx-box"/>
<text x="560" y="242" text-anchor="middle" class="fx-t-b">Proof system</text>
<text x="560" y="260" text-anchor="middle" class="fx-t-sm">judges state roots</text>
<line x1="325" y1="108" x2="333" y2="217" class="fx-line-hl" marker-end="url(#rollups-ah)"/>
<text x="340" y="165" class="fx-t-hl">① batch (blobs)</text>
<line x1="575" y1="98" x2="565" y2="217" class="fx-line-hl" marker-end="url(#rollups-ah)"/>
<text x="578" y="165" class="fx-t-hl">② state root</text>
<line x1="150" y1="222" x2="270" y2="104" class="fx-line-ok fx-dash" marker-end="url(#rollups-ah)"/>
<text x="205" y="178" class="fx-t-ok">③ deposits</text>
<line x1="80" y1="98" x2="80" y2="217" class="fx-line-btc fx-dash" marker-end="url(#rollups-ah)"/>
<text x="86" y="150" class="fx-t-btc">④ forced tx</text>
</svg>
<figcaption>Figure 1 · A rollup in one picture. The sequencer is trusted only for ordering and staying online (dashed red). Everything that decides who owns what, the data ① and the judged state root ②, lives on Ethereum. Deposits ③ and forced transactions ④ enter through L1, so the sequencer cannot quietly ignore them forever.</figcaption>
</figure>

The key sentence: **a rollup is a chain whose transactions are executed off Ethereum, but whose inputs are published on Ethereum and whose outputs are checked by Ethereum.** Because the inputs are public, anyone can recompute the rollup's state from L1 alone. Because the outputs are checked, the bridge pays out only what that recomputation would pay.

> [!REMI] Remi's transaction, revisited
> Remi's transfer used 21,000 gas on Base. At Base's gas price of about 0.006 gwei (27 September 2026) that is \(21{,}000 \times 0.006 = 126\) gwei, about $0.00034 at an illustrative $2,700 per ETH. Its share of posting the data to Ethereum was about $0.000005 more. The same transfer directly on Ethereum costs about 1,554 gwei, roughly $0.004, at today's quiet L1 prices, and about 1,050,000 gwei (≈ $2.84) at a 50-gwei peak like those of 2021. So Remi's transaction was about 12 times cheaper than a quiet L1, and thousands of times cheaper than a busy one, and its record still ends up on Ethereum.

> [!THINK] Base's sequencer is run by Coinbase. Could Coinbase post a false state root that moves Remi's ETH to itself? And what can it do?
> Predict before you open the answer.
> ---
> It cannot make a false root stick. Anyone can recompute the state from the data on L1 and dispute the root, and on Base the proof system (TEE plus SP1 zk proofs, which override on contradiction) rejects it, so the bridge would never pay out on it. What the sequencer *can* do is refuse or delay Remi's transactions, or stop producing blocks. Base's sequencer halted for 116 minutes on 25–26 June 2026. The answers to censorship are the L1 escape hatches in ③, which force a transaction in within 12 hours on Base.

We'll take it in six parts:

- ① Anatomy: sequencer, batches, blobs, state roots, the bridge
- ② Two referees: fraud proofs and validity proofs
- ③ Deposits, withdrawals, forced inclusion and escape hatches
- ④ The fee: L2 execution plus a share of the L1 batch
- ⑤ What is inherited from Ethereum, and what is not
- ⑥ State of play (September 2026)

## @mechanics

### ① Anatomy: sequencer, batches, blobs, state roots, the bridge

**The sequencer.** It receives transactions (on Base, as on most L2s, there is no public mempool; wallets send straight to the sequencer), orders them, executes them and produces L2 blocks: every 2 s on Base, about every 0.25 s on Arbitrum One. Its receipt is a soft confirmation. As of September 2026 nearly every major L2 runs a single, operator-controlled sequencer. The exceptions are Starknet (three StarkWare-run sequencers with consensus), Aztec (a decentralized set) and Taiko (a *based* rollup, sequenced by Ethereum proposers).

**The batcher and the blob.** A batch is a compressed run of L2 blocks. Since the Dencun upgrade (13 March 2024) it travels in a **blob**: \(4{,}096 \times 32 = 131{,}072\) bytes (128 KiB), priced in "blob gas" with its own base fee, separate from normal gas, and kept by Ethereum nodes for about 18 days (4,096 epochs) before being pruned. Eighteen days is enough for anyone to download the data and for any dispute to finish. How Ethereum can be sure the data really was published, without every node downloading every blob, is the subject of [[data-availability]].

**The proposer and the state root.** The rollup is a state machine exactly like Ethereum ([[accounts-state]]), with its own transition function:

$$
\sigma_n = \Upsilon_{L2}(\sigma_{n-1}, \text{batch}_n), \qquad r_n = \text{root}(\sigma_n)
$$

where \(\sigma_n\) is the complete L2 state (every balance and storage slot) after batch \(n\), \(\Upsilon_{L2}\) is the rollup's state-transition function (for Base, the EVM rules), \(\text{batch}_n\) is the ordered list of transactions posted to L1, and \(r_n\) is the 32-byte Merkle root committing to \(\sigma_n\). The proposer posts \(r_n\) to an L1 contract.

> [!EXAMPLE] One batch, one root
> Suppose \(\text{batch}_1\) contains Remi's transfer. Before it, Remi holds \(b_R\) and Sam \(b_S\); after it, Remi holds \(b_R - 0.005\) ETH minus the fee and Sam \(b_S + 0.005\) ETH. The proposer hashes the new balances into a Merkle tree and posts its root \(r_1\). In the main demo below the root is real keccak-256 over ten Harbor accounts. Change one balance by one wei and \(r_1\) changes completely, so a root is a tamper-evident claim about everyone at once.

**Derivation: why the data is the chain.** A rollup node does not need to trust the sequencer's blocks. It can read Ethereum, take the deposits and the batches in L1 order, and re-execute them to *derive* the exact same L2 chain. This deterministic derivation is what separates a rollup from a **sidechain**: a sidechain's validators produce its state, and if they collude the state is whatever they say. A rollup's state is whatever the posted data implies, and the posted state root is only a claim to be checked.

**The bridge.** Ethereum-side contracts hold everything deposited. A withdrawal is an L2 transaction that says "pay 0.5 ETH to this address on L1". Once a state root that includes it is final, the user proves on L1 with a Merkle proof that the withdrawal is part of that root, and the bridge pays.

### ② Two referees: fraud proofs and validity proofs

Something on L1 must decide whether \(r_n\) is right. There are two designs, and increasingly hybrids of both:

| | Optimistic rollup | ZK (validity) rollup |
|---|---|---|
| When is a root accepted? | after a challenge window with no successful dispute | when a validity proof for it verifies on L1 |
| What L1 does normally | stores the root and waits | verifies one succinct proof per batch or group of batches |
| What L1 does in a dispute | referees an interactive game down to one instruction | nothing to dispute: a false root has no valid proof |
| Trust assumption | at least one honest party watches and challenges in time | the proof system and its circuits are sound |
| Withdrawal to L1 | days: 5 on Base, about 6.4 on Arbitrum, about 7 on OP Mainnet | hours (proving time plus safety delays) |
| Examples (Sept 2026) | Arbitrum One, OP Mainnet | Starknet, ZKsync Era, Linea, Scroll |

The next two lessons open each column: [[optimistic-rollups]] plays the dispute game, and [[zk-rollups]] follows the proofs. The line between them is blurring. Since its Azul upgrade (May 2026), Base accepts a root on either a TEE proof (a trusted-hardware attestation) or an SP1 zero-knowledge proof. Either can finalize alone, zk proofs override the TEE on contradiction, and when both agree a withdrawal can finalize in about one day. Taiko requires at least one SP1 or RISC Zero validity proof per range since August 2026, and Mantle moved to zk proofs and was reclassified as a ZK rollup.

### ③ Deposits, withdrawals, forced inclusion and escape hatches

**Deposits (L1 → L2)** are fast and safe. You send ETH to the bridge on L1, and the rollup's rules require the sequencer to credit it on L2. Because derivation reads L1 deposits, a sequencer that skipped one would produce an invalid chain. It takes minutes.

**Withdrawals (L2 → L1)** are slow by design. The withdrawal must be batched, a state root including it must be posted, and that root must become final before the bridge pays.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Withdrawal timelines for an optimistic rollup and a ZK rollup">
<text x="20" y="26" class="fx-t-b">Optimistic</text>
<rect x="110" y="12" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="27" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="12" width="56" height="22" rx="4" class="fx-box"/>
<text x="180" y="27" text-anchor="middle" class="fx-t-sm">batch</text>
<rect x="210" y="12" width="330" height="22" rx="4" class="fx-bad"/>
<text x="375" y="27" text-anchor="middle" class="fx-t-sm">challenge window: 5–7 days</text>
<rect x="542" y="12" width="60" height="22" rx="4" class="fx-hl"/>
<text x="572" y="27" text-anchor="middle" class="fx-t-sm">claim</text>
<text x="20" y="80" class="fx-t-b">ZK</text>
<rect x="110" y="66" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="81" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="66" width="56" height="22" rx="4" class="fx-box"/>
<text x="180" y="81" text-anchor="middle" class="fx-t-sm">batch</text>
<rect x="210" y="66" width="70" height="22" rx="4" class="fx-blue"/>
<text x="245" y="81" text-anchor="middle" class="fx-t-sm">prove</text>
<rect x="282" y="66" width="60" height="22" rx="4" class="fx-box2"/>
<text x="312" y="81" text-anchor="middle" class="fx-t-sm">delay</text>
<rect x="344" y="66" width="60" height="22" rx="4" class="fx-hl"/>
<text x="374" y="81" text-anchor="middle" class="fx-t-sm">claim</text>
<text x="20" y="134" class="fx-t-b">Fast bridge</text>
<rect x="110" y="120" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="135" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="120" width="70" height="22" rx="4" class="fx-btc"/>
<text x="187" y="135" text-anchor="middle" class="fx-t-sm">LP pays</text>
<text x="232" y="135" class="fx-t-sm">minutes; the LP waits instead of you, for a fee</text>
<text x="110" y="180" class="fx-t-sm">schematic, not to scale: seconds → minutes → hours → days</text>
</svg>
<figcaption>Figure 2 · The withdrawal path. Soft confirmation takes seconds, but money can leave the rollup only after its state root is final: days for optimistic rollups, hours for ZK rollups. Fast bridges let a liquidity provider carry the wait for a fee.</figcaption>
</figure>

**Forced inclusion.** What if the sequencer never includes your transaction? Most rollups let you submit it to an **inbox contract on L1**, and their rules then oblige the rollup to include it within a deadline. As of September 2026 (L2BEAT) the deadline is up to 12 hours on Base, OP Mainnet, Unichain and Ink, and up to 24 hours on Arbitrum One. Not every rollup offers this. On ZKsync Era you can only *enqueue* via L1, and the sequencer can stop the whole queue. Linea has no mechanism at all: only after six months without finalization does the operator role open to others. Some rollups add an **escape hatch**: if censorship lasts long enough (14 days on Lighter), users can withdraw directly against the last final state root.

Step through what Remi can do on each chain if the sequencer ignores a withdrawal:

::demo[rollups-exit]

> [!WARN] Whoever can upgrade the contracts can change these rules
> The bridge, the proof system and the inbox are upgradeable contracts on most rollups. If a small multisig can upgrade them instantly, every guarantee above holds only as long as those keyholders behave. L2BEAT's **stages** grade exactly this: whether users can exit before an unwanted upgrade, and whether a Security Council (at least 8 members with a 75% threshold) is the only override. Base, Arbitrum One and OP Mainnet are Stage 1 as of September 2026; most smaller rollups are Stage 0. [[l2-landscape]] covers the stages in detail.

### ④ The fee: L2 execution plus a share of the L1 batch

A rollup user pays for two things: the rollup's own execution, and a share of the cost of putting the batch on Ethereum:

$$
\text{fee} = \underbrace{g_{L2} \times p_{L2}}_{\text{L2 execution}} + \underbrace{\frac{B \times p_{\text{blob}} + F}{N}}_{\text{share of the L1 batch}}
$$

where \(g_{L2}\) is the gas the transaction uses on L2, \(p_{L2}\) the L2 gas price, \(B\) the blob gas the batch occupies (131,072 per blob, whole blobs only), \(p_{\text{blob}}\) the blob base fee in wei per blob gas, \(F\) the fixed L1 cost of the transaction that carries the batch (at least 21,000 gas times the L1 gas price), and \(N\) the number of transactions sharing the batch.

> [!EXAMPLE] Remi's fee, term by term (27 September 2026 prices)
> - L2 execution: \(21{,}000 \times 0.006\) gwei \(= 126\) gwei \(\approx \$0.00034\).
> - Data: a blob holds \(\lfloor 131{,}072 / 116 \rfloor = 1{,}129\) transactions of Remi's size. At a blob base fee of about 3.9 million wei, one blob costs \(131{,}072 \times 3.9 \times 10^{6} \approx 5.1 \times 10^{11}\) wei \(\approx \$0.0014\).
> - Fixed carrier transaction: \(F = 21{,}000 \times 0.074\) gwei \(= 1{,}554\) gwei \(\approx \$0.0042\).
> - Remi's share: \((5.1 \times 10^{11} + 1.554 \times 10^{12}) / 1{,}129 \approx 1.8 \times 10^{9}\) wei \(\approx \$0.000005\).
> - Total ≈ $0.000345, of which only about **1.4% is L1**. Before blobs, the same 116 bytes as calldata cost \(2 \times 4 + 114 \times 16 = 1{,}832\) gas; at 30 gwei that is 54,960 gwei, about **$0.15**, for the data alone.

Two lessons hide in these numbers. First, **amortization**: the fixed cost \(F\) is split \(N\) ways, so a busy rollup with full batches is cheaper per transaction than a quiet one. Second, **blobs changed the economics**. With blob space far below its target (about 4.2 blobs per block against a target of 14 in September 2026), the blob fee sits at its protocol floor (EIP-7918) and data has become a rounding error. On 26 September 2026 Base posted about 1.04 GB of blobs for about $14 in blob fees, and about $357 in total L1 costs, while its users paid about $66.6k in fees that day (growthepie). The difference is the sequencer's margin, a subject for [[l2-landscape]].

::demo[rollups-fee]

### ⑤ What is inherited from Ethereum, and what is not

"Secured by Ethereum" is true for some properties and not for others:

| Property | Inherited from Ethereum? | Why, or why not |
|---|---|---|
| Data availability | yes, if the data is in blobs or calldata | anyone can rebuild the state for ~18 days, and archives keep it longer |
| Correctness of state roots | yes, if the proof system is live and permissionless | a false root is disputed or has no proof |
| Ability to exit | yes, if forced inclusion or an escape hatch exists | L1 transactions cannot be ignored forever |
| Ordering, fair inclusion, uptime | **no** | the sequencer decides; it can reorder, delay or halt |
| The rules themselves | **no**, unless upgrades are slow or impossible | upgrade keys and Security Councils (stages) |
| Speed of final settlement | partly | soft confirmation in seconds; L1 finality about 13 minutes after the batch lands; withdrawals take hours to days |

A chain that posts only state roots to Ethereum but keeps its data elsewhere is **not** a rollup. With validity proofs it is a **validium**, and with fraud proofs an **optimium**. If the off-chain data holders withhold it, nobody can rebuild the state or prove fraud, even though the roots look fine. As of 27 September 2026 about $39.0B of L2 value relies on Ethereum for data, against about $0.95B on alternative DA layers (L2BEAT).

### ⑥ State of play (September 2026)

> [!FACT] Rollups, as of September 2026
> - **Size.** L2BEAT tracks 101 active projects securing about $44.7B; the 22 rollups among them hold about $35.2B. Base ($16.49B) and Arbitrum One ($11.76B) together hold about 63% of all L2 value (27 September 2026).
> - **Activity.** About 199M L2 transactions a day against about 1.91M on L1 (7-day average to 25 September 2026). Roughly 70% of the L2 count is one exchange rollup, Lighter.
> - **Decentralization.** Six projects are Stage 1: Base, Arbitrum One, OP Mainnet, Starknet, Ink and Unichain. Only tiny projects are Stage 2.
> - **Base.** It left the OP Stack for its own Base-operated stack (announced 18 February 2026; out of the Superchain from March 2026), added TEE + SP1 multiproofs (Azul, May 2026) and cut its standard withdrawal delay from 7 to 5 days (Beryl, 25 June 2026). Its 25–26 June 2026 outage (116 + 20 minutes) was a sequencer bug; funds stayed withdrawable through L1.
> - **Costs.** Median transaction fees on 26 September 2026 (growthepie): Base $0.0010, Arbitrum $0.0046, Ethereum L1 $0.044. Blob fees sit at the EIP-7918 floor, about $0.0014 per 128 KiB blob.

## @analogy
Think of a busy private arbitration office next to a public court. The office handles thousands of small cases a day, much faster and cheaper than the court could. But it works under two strict rules. It must file a copy of every document it receives in the court's public archive, and it must file each day's judgments with the court. Anyone can pull the documents from the archive, redo the office's work and compare. In one version of the system, anyone who finds a wrong judgment can appeal within a week, and the court settles the appeal by examining just the single disputed line. In the other, the office must attach a certificate of correctness that the court can check in a minute. The court's vault, the bridge, pays out only according to judgments that have survived these checks.

The office is the sequencer, the archive is blob space, the judgments are state roots, and the appeal and the certificate are fraud and validity proofs. Where the analogy breaks: this archive throws documents away after about 18 days, so anyone who wants to check must fetch them in time, and a real court does not charge rent per page in a separate market. The office can also refuse your case or close for the afternoon. That is why the court keeps a public window, the L1 inbox, where you can file directly and the office must take your case within a deadline. And the office's rulebook can be rewritten by whoever holds the keys to it, which no real court would accept.

## @misconceptions
- **"A rollup is just a sidechain with a bridge."** — A sidechain's own validators decide its state. A rollup publishes its inputs on L1 and has its outputs judged on L1, so anyone can rebuild and dispute its state from Ethereum alone.
- **"L2 fees are cheap because L2s are less secure."** — They are cheap because execution happens once, on one sequencer, and the L1 cost of a batch is shared by thousands of transactions in blob space that currently sits at its price floor.
- **"When my L2 wallet says confirmed, it's final."** — It is a soft confirmation from the sequencer. It becomes an Ethereum fact when the batch lands on L1 and L1 finalizes (about 13 minutes); withdrawals wait for the state root to be final (hours to days).
- **"Rollups inherit everything from Ethereum."** — Data, correctness and exits can be inherited; ordering, uptime and the rules (upgrade keys) are not. Ask the three questions: where is the data, who judges the root, and who can upgrade the contracts?
- **"If the sequencer goes down, my funds are stuck."** — New L2 transactions stall, but funds stay in the L1 bridge and can be withdrawn through forced inclusion or an escape hatch, where the rollup has one. Where it has none, as on Linea as of September 2026, you depend on the operator.

## @takeaways
- A rollup executes off Ethereum but publishes its inputs (batches, now in blobs) and its outputs (state roots) on Ethereum, so anyone can rebuild its state from L1.
- A proof system decides whether a state root is right: fraud proofs after a challenge window, or validity proofs up front; hybrids such as Base's TEE + ZK multiproofs are spreading.
- Fee = L2 execution + a 1/N share of the L1 batch. With blobs at their price floor, the L1 part of Remi's fee is about 1%.
- Inherited from Ethereum: data, correctness, the ability to exit. Not inherited: ordering and uptime (the sequencer) and the rules (upgrade keys).
- Forced inclusion differs by chain: 12 h on Base and OP Mainnet, 24 h on Arbitrum, enqueue-only on ZKsync Era, none on Linea (September 2026).

## @quiz
1. What makes a rollup different from a sidechain?
   - [ ] A rollup uses the EVM, a sidechain does not
   - [ ] A rollup has fewer validators
   - [x] A rollup publishes its transaction data and state roots on L1, where the roots are checked, so anyone can rebuild its state from L1 alone
   - [ ] A rollup's token is always ETH
   > Sidechains can run the EVM too. The difference is where the truth lives: a sidechain's validators decide its state, while a rollup's state is derived from data on L1 and its roots are judged there by fraud or validity proofs.
2. On 27 September 2026 Remi's 21,000-gas transfer on Base cost about $0.00035. What was the largest part of that fee?
   - [x] L2 execution (21,000 gas at about 0.006 gwei)
   - [ ] The blob fee for Remi's 116 bytes
   - [ ] The fixed L1 carrier transaction, split across the batch
   - [ ] The Ethereum base fee burned for Remi's transaction
   > L2 execution was about $0.00034; Remi's share of the blob and of the carrier transaction together was about $0.000005, only 1.4%. With blob fees at their floor, today's L2 fee is mostly the L2's own execution price.
3. Base's sequencer halts for two hours. What happens to the ETH Remi holds on Base?
   - [ ] It is lost unless Coinbase restores the sequencer
   - [ ] It is frozen until the next hard fork
   - [ ] It is automatically moved to Ethereum L1
   - [x] It stays safe in the L1 bridge; new L2 transactions stall, but Remi can still act through the L1 inbox, which forces inclusion within 12 hours
   > The sequencer controls ordering and uptime, not ownership. Balances are defined by the data and roots on L1, and forced inclusion lets Remi's transaction in within 12 hours on Base, even while the sequencer ignores it.
4. Which of these does a rollup NOT inherit from Ethereum by default?
   - [ ] Availability of its transaction data, when posted in blobs
   - [x] Fair ordering and uptime of its sequencer
   - [ ] Rejection of false state roots, when the proof system is live
   - [ ] The ability to exit through L1, when forced inclusion exists
   > Data, correctness and exits can all be anchored in Ethereum. Who orders transactions, and whether the sequencer stays online, is up to the rollup's operator. So is who can upgrade the contracts.
5. A batch's fixed L1 cost is \(F\). The batch grows from 100 to 1,000 transactions. What happens to each transaction's share of \(F\)?
   - [ ] It stays the same
   - [ ] It grows 10×, because the batch is bigger
   - [x] It falls 10×, from \(F/100\) to \(F/1{,}000\)
   - [ ] It falls 100×, because blob fees are quadratic
   > The fixed part is split \(N\) ways. That is amortization, and it is why busy rollups with full batches are cheaper per transaction than quiet ones.
6. Why did rollup fees fall so much after March 2024?
   - [ ] Sequencers stopped charging a margin
   - [x] Dencun introduced blobs, a separate and much cheaper data market, so rollups stopped paying calldata prices
   - [ ] Ethereum doubled its block time
   - [ ] Rollups stopped posting data to Ethereum
   > Before Dencun, 116 bytes of calldata cost 1,832 gas at L1 gas prices. Blobs are priced in their own market; with usage far below target, the blob fee sits at its floor, about $0.0014 per 128 KiB.

## @further
- [Vitalik Buterin: An Incomplete Guide to Rollups (2021)](https://vitalik.eth.limo/general/2021/01/05/rollup.html) — the classic explainer of why rollups scale and what they inherit.
- [EIP-4844: Shard Blob Transactions](https://eips.ethereum.org/EIPS/eip-4844) — the blob format and its separate fee market.
- [L2BEAT: Base](https://l2beat.com/scaling/projects/base) — Base's proof system, forced-inclusion delay, upgrade keys and stage, kept up to date.
- [Base: multiproofs on Base](https://blog.base.dev/multiproofs-on-base) — how TEE and zk proofs combine to finalize roots faster.
- [ethereum.org: scaling](https://ethereum.org/developers/docs/scaling/) — an overview of rollups, validiums and sidechains.
- [growthepie](https://www.growthepie.com) — fees, L1 costs and activity per L2, updated daily.

## @next
An optimistic rollup lets a state root stand unless somebody proves it wrong. But a batch can contain billions of computation steps. How can Ethereum settle a dispute over all of that without re-executing it? [[optimistic-rollups]] plays the bisection game.
