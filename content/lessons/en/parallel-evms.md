---
id: parallel-evms
prereqs: evm, scaling-problem, move-chains
demo: parallel-evms
---

# High-Performance EVMs: Monad, MegaETH & Parallel Execution

## @hook
The EVM runs one transaction after another, like a shop with a single cashier. Monad, MegaETH and Ethereum's next upgrade all try to run the same bytecode far faster — Monad already makes 300 ms blocks on mainnet. The catch: the hard limit is not the number of CPU cores but how many transactions want the same piece of state.

## @bridge
[[move-chains]] ended with a design rule: parallel chains reward state layouts in which users don't all write the same place. [[evm]] showed the EVM as a single stack machine, and [[scaling-problem]] asked why blocks can't simply grow. This lesson pushes the unchanged EVM as far as it goes — parallel execution, pipelining, fast state storage and specialized sequencers — and shows what Ethereum L1 borrows from them. It builds Idea ① — state: every speed trick here is really about who reads and writes which state, and when.

## @intuition
Picture a shop with one cashier. Customers queue, each is served completely, then the next steps up. That is how the EVM specification defines a block: take the state before the block, apply transaction 1, then transaction 2 on the result, and so on. Every node in the world must end with exactly that state, byte for byte.

Why not open sixteen tills? Because order matters when two customers want the same thing. If Sam and Mallory both try to buy the last Harbor boat, whoever comes first in the block gets it — and every node must agree on who that is. Most transactions in a block, though, don't touch the same things at all: Remi paying Ana has nothing to do with Bo paying Cy. The whole game of a high-performance EVM is to run those unrelated transactions side by side **while producing exactly the state that one-at-a-time execution would have produced**.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Sequential execution versus optimistic parallel execution with one re-run">
<text x="20" y="22" class="fx-t-b">One thread: 8 time units</text>
<rect x="20" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="55" y="52" text-anchor="middle" class="fx-t">T1</text>
<rect x="95" y="32" width="70" height="30" rx="4" class="fx-hl"/><text x="130" y="52" text-anchor="middle" class="fx-t">T2</text>
<rect x="170" y="32" width="70" height="30" rx="4" class="fx-hl"/><text x="205" y="52" text-anchor="middle" class="fx-t">T3</text>
<rect x="245" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="280" y="52" text-anchor="middle" class="fx-t">T4</text>
<rect x="320" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="355" y="52" text-anchor="middle" class="fx-t">T5</text>
<rect x="395" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="430" y="52" text-anchor="middle" class="fx-t">T6</text>
<rect x="470" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="505" y="52" text-anchor="middle" class="fx-t">T7</text>
<rect x="545" y="32" width="70" height="30" rx="4" class="fx-box"/><text x="580" y="52" text-anchor="middle" class="fx-t">T8</text>
<text x="20" y="96" class="fx-t-b">Four threads, optimistic: 3 time units</text>
<text x="20" y="124" class="fx-t-sm">thread 1</text><text x="20" y="160" class="fx-t-sm">thread 2</text><text x="20" y="196" class="fx-t-sm">thread 3</text><text x="20" y="232" class="fx-t-sm">thread 4</text>
<rect x="95" y="106" width="70" height="28" rx="4" class="fx-box"/><text x="130" y="125" text-anchor="middle" class="fx-t">T1</text>
<rect x="95" y="142" width="70" height="28" rx="4" class="fx-hl"/><text x="130" y="161" text-anchor="middle" class="fx-t">T2</text>
<rect x="95" y="178" width="70" height="28" rx="4" class="fx-bad"/><text x="130" y="197" text-anchor="middle" class="fx-t">T3 ✗</text>
<rect x="95" y="214" width="70" height="28" rx="4" class="fx-box"/><text x="130" y="233" text-anchor="middle" class="fx-t">T4</text>
<rect x="170" y="106" width="70" height="28" rx="4" class="fx-ok"/><text x="205" y="125" text-anchor="middle" class="fx-t">T3 again</text>
<rect x="170" y="142" width="70" height="28" rx="4" class="fx-box"/><text x="205" y="161" text-anchor="middle" class="fx-t">T5</text>
<rect x="170" y="178" width="70" height="28" rx="4" class="fx-box"/><text x="205" y="197" text-anchor="middle" class="fx-t">T6</text>
<rect x="170" y="214" width="70" height="28" rx="4" class="fx-box"/><text x="205" y="233" text-anchor="middle" class="fx-t">T7</text>
<rect x="245" y="106" width="70" height="28" rx="4" class="fx-box"/><text x="280" y="125" text-anchor="middle" class="fx-t">T8</text>
<text x="340" y="150" class="fx-t-bad">T2: Remi pays Sam 100 HBR</text>
<text x="340" y="170" class="fx-t-bad">T3: Sam pays Ana — ran at the same time,</text>
<text x="340" y="188" class="fx-t-bad">read Sam's old balance → re-run</text>
<text x="340" y="220" class="fx-t-sm">result identical to T1, T2, …, T8 in order</text>
</svg>
<figcaption>Figure 1 · Optimistic parallel execution. Four threads run four transactions at once and record what each read. T3 read Sam's balance before T2 had updated it, so validation throws T3's result away and runs it again. Eight time units become three, and the final state is exactly the one-at-a-time result.</figcaption>
</figure>

Where does a node spend its time when it processes a block? Four places: **reading state** (accounts and storage slots, often from disk — which is why a cold `SLOAD` costs 2,100 gas), **running opcodes**, **hashing the new state root** (the Merkle-Patricia trie from [[storage-layout]]) and **consensus and networking** (agreeing on the block and passing it around). The high-performance EVMs attack each one:

1. **Run many transactions at once, check afterwards, redo the collisions** — optimistic parallel execution, as in Monad (the same idea as Aptos's Block-STM).
2. **Agree on the order first and execute later, overlapping with the next agreement** — pipelined or deferred execution, also Monad.
3. **Make state reads fast** — a database built for the job (MonadDB) and prefetching what a block will read (Ethereum's block-level access lists).
4. **Let one powerful machine execute and stream results in tiny slices** — MegaETH's 10 ms mini-blocks, Base's 200 ms Flashblocks. Fast, at the price of trusting that machine.

> [!REMI] The Harbor Cup pennant rush
> At kickoff of the Harbor Cup final, Remi plans to sell 5,000 commemorative pennants for HBR. The first draft of the shop contract keeps `uint256 public totalSold` and increments it on every purchase. A friend who works on a parallel EVM points out the problem: if 30% of a block's transactions are pennant purchases, every one of them writes the same storage slot, and no executor on Earth can run them side by side. The fix is not a faster chain — it is a different contract layout (part ②).

> [!THINK] A chain has 16 execution threads. In a busy block, 30% of the transactions update the same counter. Roughly what is the best possible speedup over running the block on one thread?
> Predict before you open the answer.
> ---
> About 3.3×, not 16×. The counter updates must happen one after another, so 30% of the block is a single queue: the block can never finish faster than \(0.3\,n\) steps, and \(n / 0.3n \approx 3.3\). More threads only help the other 70%. Part ② turns this into a formula.

We'll take it in six parts:

- ① Throughput: gas per second, and what “serial-equivalent” means
- ② Optimistic parallel execution, and the hot-spot ceiling
- ③ Pipelining: agree on the order now, execute alongside
- ④ State access: MonadDB, prefetching and block-level access lists
- ⑤ Real-time blocks: MegaETH, Flashblocks and the speed of light
- ⑥ Limits and state of play (September 2026)

## @mechanics

### ① Throughput: gas per second, and what “serial-equivalent” means

The fair way to compare EVM chains is **gas per second**, because a “transaction” can be a 21,000-gas transfer or a 500,000-gas swap:

$$
\text{throughput} = \frac{G_{\text{block}}}{t_{\text{block}}}, \qquad \text{transfers/s} = \frac{\text{throughput}}{21{,}000}
$$

where \(G_{\text{block}}\) is the gas limit of one block, \(t_{\text{block}}\) the block time, and 21,000 the gas of a plain ETH transfer.

> [!EXAMPLE] Three chains, one formula
> Ethereum L1: \(60{,}000{,}000 / 12\,\text{s} = 5\text{M gas/s}\), or \(5{,}000{,}000 / 21{,}000 \approx 238\) plain transfers per second at full blocks (on average blocks are about half full). Base: a 400M gas limit every 2 s is 200M gas/s of capacity. Monad (docs, September 2026): 150M gas every 300 ms ≈ 500M gas/s, which is about \(500{,}000{,}000 / 21{,}000 \approx 23{,}800\) plain transfers per second; Monad's own headline, 10,000+ TPS, assumes realistic transactions that cost more than 21,000 gas.

Capacity is not usage. growthepie measured on September 26, 2026: Base about 16.8M gas/s, Robinhood Chain about 13.3M, MegaETH about 7.6M, Ethereum about 2.5M and Arbitrum about 2.3M. Base used under a tenth of its capacity; MegaETH, which advertises 10+ billion gas per second, used about \(7.6\text{M} / 10\text{G} \approx 0.08\%\) of its claim. Treat headline speeds as ceilings, not traffic.

What makes parallel execution hard is one word from the EVM specification: **serial equivalence**. The block's result is defined as applying its transactions in order. Two transactions **conflict** when one writes something — a storage slot, a balance, a nonce — that the other reads or writes. Unrelated transactions can run in any order, or at the same time, and give the same result; conflicting ones cannot. Every parallel EVM therefore has to answer one question per transaction: *did anything I read change because of a transaction that comes before me in the block?*

### ② Optimistic parallel execution, and the hot-spot ceiling

Monad's answer (docs, September 2026: “optimistic parallel execution” and “superscalar pipelining”, with results equal to serial execution) follows the Block-STM pattern from [[move-chains]]:

1. Execute many transactions at once against the pre-block state, recording each one's **read set** (what it looked at) and **write set** (what it changed).
2. Merge results in block order. If a transaction's read set overlaps the write set of an earlier transaction in the same block, its result is stale: discard it and re-execute on top of the correct state.
3. A re-run is usually much cheaper than the first run, because the state it needs has already been pulled into memory.

No contract changes and no declared access lists are needed — the same bytecode, the same Solidity. The limit is how much of the block forms one queue. If \(h\) is the share of transactions that all touch one hot slot, the work–span rule from parallel computing gives:

$$
T_k \ge \max\!\left(\frac{n}{k},\; h\,n\right) \quad\Rightarrow\quad S = \frac{n}{T_k} \le \min\!\left(k,\; \frac{1}{h}\right)
$$

where \(n\) is the number of transactions in the block, \(k\) the number of threads, \(T_k\) the time with \(k\) threads (in units of one transaction's execution), \(h\,n\) the length of the hot queue that must run in order, and \(S\) the speedup over one thread. It refines the Amdahl-style estimate from [[l1-design-space]]: the hot queue can overlap with other work, but it can never be shortened.

> [!EXAMPLE] The sandbox's default block
> In the sandbox at the end of this lesson, the default block (seed 1) has \(n = 200\) transactions, \(k = 16\) threads and \(h = 10\%\): 24 of them buy from the Harbor Cup shop. The bound is \(\min(16,\ 200/24) \approx 8.3\times\). The simulated optimistic executor finishes in 24 steps — exactly the length of the hot queue, \(200/24 \approx 8.3\times\) — but it executes 232 times for 200 transactions: 32 re-runs, 16% wasted work. At \(h = 30\%\) the same block gives about 2.9× and 506 re-runs.

Granularity matters as much as the algorithm. In the EVM every HBR transfer calls the same contract; what differs is the storage slot, `mappingSlot(player, 0)`. Conflict detection per **storage slot** sees Sam→Ana and Bo→Cy as independent. A scheme that locked whole **contracts** would put every HBR transfer in one queue: in the same default block, contract-level locks need 113 steps, a speedup of only about 1.8×. (Solana sidesteps this by giving every holder a separate token account — [[solana-programs]].)

So the pennant shop needs a different layout. A single counter is one hot slot; sixteen counters, chosen by the buyer's address, are sixteen cooler ones:

```solidity
// fragment: one hot counter vs sixteen sharded counters
uint256 public totalSold;                 // every buyer writes here

function buyHot() external {
    if (totalSold >= CAP) revert SoldOut();
    totalSold += 1;                       // all buyers conflict
    _mint(msg.sender, PENNANT, 1, "");
}

mapping(uint256 => uint256) public soldInShard;   // 16 shards

function buySharded() external {
    uint256 s = uint256(uint160(msg.sender)) % 16;
    if (soldInShard[s] >= CAP / 16) revert SoldOut();
    soldInShard[s] += 1;                  // ~1/16 of buyers conflict
    _mint(msg.sender, PENNANT, 1, "");
}
```

Sharding has costs: one shard can sell out while others still have stock, and library extensions can quietly re-create a hot spot — OpenZeppelin's `ERC1155Supply`, for instance, keeps a global total-supply counter that every mint updates. Payment for the pennant (an HBR `transferFrom`) touches only the buyer's and the shop's balance slots — and the shop's balance is itself one more hot slot, so a careful design collects payments per shard too.

### ③ Pipelining: agree on the order now, execute alongside

On Ethereum today, execution sits inside the critical path of every slot: the block builder executes the block to compute its state root, and every validator re-executes it before attesting. Monad splits the two jobs. **MonadBFT** (a HotStuff-family BFT protocol that Monad describes as resistant to *tail forks*, where a leader orphans the previous leader's block to take its transactions) agrees only on the **order** of transactions. Execution runs afterwards, overlapping with consensus on the next blocks, and a later block commits to the resulting state root. This is **deferred execution**.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Classic execute-then-vote timeline versus pipelined consensus and execution">
<text x="20" y="22" class="fx-t-b">Classic: execution sits inside every block</text>
<rect x="20" y="34" width="100" height="30" rx="4" class="fx-hl"/><text x="70" y="54" text-anchor="middle" class="fx-t-sm">leader exec N</text>
<rect x="120" y="34" width="130" height="30" rx="4" class="fx-box2"/><text x="185" y="54" text-anchor="middle" class="fx-t-sm">consensus N</text>
<rect x="250" y="34" width="110" height="30" rx="4" class="fx-hl"/><text x="305" y="54" text-anchor="middle" class="fx-t-sm">validators exec N</text>
<rect x="360" y="34" width="100" height="30" rx="4" class="fx-hl"/><text x="410" y="54" text-anchor="middle" class="fx-t-sm">leader exec N+1</text>
<rect x="460" y="34" width="130" height="30" rx="4" class="fx-box2"/><text x="525" y="54" text-anchor="middle" class="fx-t-sm">consensus N+1</text>
<text x="20" y="100" class="fx-t-b">Pipelined (deferred execution): order first, execute alongside</text>
<rect x="20" y="112" width="150" height="30" rx="4" class="fx-box2"/><text x="95" y="132" text-anchor="middle" class="fx-t-sm">order N</text>
<rect x="170" y="112" width="150" height="30" rx="4" class="fx-box2"/><text x="245" y="132" text-anchor="middle" class="fx-t-sm">order N+1</text>
<rect x="320" y="112" width="150" height="30" rx="4" class="fx-box2"/><text x="395" y="132" text-anchor="middle" class="fx-t-sm">order N+2</text>
<rect x="470" y="112" width="150" height="30" rx="4" class="fx-box2"/><text x="545" y="132" text-anchor="middle" class="fx-t-sm">order N+3</text>
<rect x="170" y="150" width="75" height="30" rx="4" class="fx-ok"/><text x="207" y="170" text-anchor="middle" class="fx-t-sm">exec N</text>
<rect x="320" y="150" width="75" height="30" rx="4" class="fx-ok"/><text x="357" y="170" text-anchor="middle" class="fx-t-sm">exec N+1</text>
<rect x="470" y="150" width="75" height="30" rx="4" class="fx-ok"/><text x="507" y="170" text-anchor="middle" class="fx-t-sm">exec N+2</text>
<text x="20" y="206" class="fx-t-sm">the state root of block N is committed in a later block; a new block starts every consensus round</text>
</svg>
<figcaption>Figure 2 · Taking execution off the critical path. In the classic design a block cannot start until the previous one has been executed twice (by the leader and by the validators). With deferred execution, consensus only fixes the order, and execution of block N overlaps with ordering block N+1 and N+2.</figcaption>
</figure>

A simple latency budget shows the gain:

$$
t_{\text{classic}} = 2\,t_{\text{exec}} + t_{\text{cons}}, \qquad t_{\text{pipe}} = \max\left(t_{\text{cons}},\; t_{\text{exec}}\right)
$$

where \(t_{\text{exec}}\) is the time to execute one block, \(t_{\text{cons}}\) the time for consensus and networking to fix one block, and the factor 2 counts the leader's execution plus the validators' re-execution. Illustrative numbers: a block of 150M gas on an executor that sustains 1 billion gas per second takes \(t_{\text{exec}} = 150\) ms. With \(t_{\text{cons}} = 300\) ms, the classic design needs \(2 \times 150 + 300 = 600\) ms per block (250M gas/s), the pipelined one \(\max(300, 150) = 300\) ms (500M gas/s) — the same hardware, twice the throughput. Try other budgets:

::demo[parallel-evms-pipeline]

Deferred execution has a price. Validators vote on blocks without knowing their results, so a transaction can be ordered and later fail — and the protocol needs rules ensuring that an ordered transaction can still pay its fee when it finally runs, since the sender's balance might have changed in between. Clients also see two moments: Monad's docs list speculative finality at 300 ms and finality at 600 ms (two slots of MonadBFT).

### ④ State access: MonadDB, prefetching and block-level access lists

Once execution runs on sixteen threads, the bottleneck moves to the disk. A random read from a fast SSD takes on the order of 100 microseconds — thousands of times longer than an `ADD`. Monad answers with **MonadDB**, a database built to store Ethereum's Merkle-Patricia trie directly on SSD and to keep many reads in flight at once (asynchronous I/O), instead of a general-purpose key-value store underneath.

Ethereum L1 is taking a different route to the same goal. **Block-level access lists** (EIP-7928, in Review, one of the two headliners of the Glamsterdam upgrade) make every block carry a list of every account and storage slot it touched, with the values after execution. That list lets a node:

- **prefetch**: issue all disk reads at once instead of discovering them one by one during execution;
- **validate in parallel**: with each transaction's inputs and outputs known, transactions can be checked independently;
- **compute the state root in parallel**: the set of changed trie paths is known before execution finishes.

It is not the same as the optional per-transaction access lists of EIP-2930 (type-1 transactions, [[transactions]]): those list keys only, are chosen by the sender, and exist mainly to pre-pay gas for cold access. A block-level list is built by the block producer, covers the whole block and includes post-execution values.

$$
t_{\text{serial}} = m\,(1-c)\,t_d, \qquad t_{\text{prefetch}} = \left\lceil \frac{m\,(1-c)}{q} \right\rceil t_d
$$

where \(m\) is the number of state items the block reads, \(c\) the share already in the node's memory cache, \(t_d\) the latency of one random disk read, and \(q\) how many reads the disk can serve in parallel (the queue depth). Illustrative numbers: a block reads \(m = 4{,}000\) items, 80% are cached, so 800 go to disk; at \(t_d = 100\,\mu\text{s}\) that is \(800 \times 100\,\mu\text{s} = 80\) ms when discovered one by one, but \(\lceil 800/64 \rceil \times 100\,\mu\text{s} = 1.3\) ms when all 800 are known up front and issued 64 at a time.

::demo[parallel-evms-prefetch]

> [!FACT] Glamsterdam, as of September 27, 2026
> Glamsterdam schedules 18 EIPs; the headliners are ePBS (EIP-7732) and block-level access lists (EIP-7928). It is **not live**: the public test network Platåberget has run it since August 2026, Sepolia forks on October 6, 2026, Hoodi on a proposed October 27, and mainnet is targeted for Q4 2026 with no date. Core developers named a 200M gas limit as the credible post-Glamsterdam floor (May 2026), and the gas repricing in the upgrade targets roughly three times today's base throughput. The mainnet gas limit is 60M until validators vote otherwise.

Why doesn't Ethereum simply copy Monad? Because L1's first constraint is that many independent operators, including home stakers, can verify every block on modest hardware ([[ethereum-roadmap]]). Access lists make validation cheaper and more parallel without asking anyone to trust a faster machine.

### ⑤ Real-time blocks: MegaETH, Flashblocks and the speed of light

The fourth trick drops the idea that many machines must execute every transaction as it happens. **MegaETH**, an Ethereum L2 built on the OP Stack that posts its data to EigenDA, calls itself a “real-time blockchain”: about **10 ms mini-blocks** streamed to users, with standard EVM blocks about once a second. Its design leans on node specialization: one powerful sequencer executes transactions, and most other nodes follow its results instead of re-executing everything themselves. What keeps the sequencer honest is the rollup's proof system and its bridge on Ethereum — and on L2BEAT's scale those are immature: MegaETH is listed as not yet even Stage 0, and its EigenDA data roots are not checked on-chain ([[l2-landscape]], [[data-availability]]).

**Base Flashblocks** (live since July 16, 2025) apply the same idea more modestly: Base still makes a 2-second block, but its sequencer streams partial blocks every 200 ms, so a wallet can show “accepted by the sequencer” after a fifth of a second. That is a **preconfirmation**: as strong as the sequencer's word, while the 2-second block and settlement on Ethereum are unchanged.

Why must very fast blocks come from one machine? Physics gives a latency budget per block:

$$
t_{\text{RTT}} \ge \frac{2d}{v}, \qquad v \approx 200{,}000\ \text{km/s in optical fibre}
$$

where \(t_{\text{RTT}}\) is the minimum round-trip time for one message and its reply, \(d\) the distance between two machines, and \(v\) the speed of light in glass (about two-thirds of its speed in vacuum). A validator in New York and one in Singapore, about 15,000 km apart, need at least \(2 \times 15{,}000 / 200{,}000 = 0.15\) s for a single round trip. A 10 ms mini-block ends long before one intercontinental message can come back, so a globally distributed validator set cannot vote on it; only a single sequencer, or machines packed in one data center, can produce blocks that fast. **Sub-second block times buy speed with a narrower set of machines that decide the order.**

| Chain (block time measured on September 27, 2026) | Kind | Block time | Notes |
|---|---|---|---|
| Monad | L1 | 0.302 s | mainnet since November 24, 2025; about 200 validators; finality 600 ms |
| MegaETH | L2 (OP Stack + EigenDA) | EVM blocks 1.0 s, mini-blocks ~10 ms | not yet Stage 0 on L2BEAT |
| Base | L2 | 2.0 s + 200 ms Flashblocks | Stage 1; one execution client, `base-reth-node` |
| Arbitrum One | L2 | 0.271 s (nominal 250 ms) | Stage 1 |
| Sei | L1 | 0.474 s | moved to EVM-only (SIP-03); outbound IBC disabled July 31, 2026 |
| HyperEVM | part of Hyperliquid's L1 | about 1 s | secured by HyperBFT next to HyperCore ([[hyperliquid]]) |
| Ethereum | L1 | 12 s slots | 60M gas; block-level access lists coming with Glamsterdam |

### ⑥ Limits and state of play (September 2026)

Four limits remain, whatever the executor:

- **Hot state.** A memecoin launch, an oracle update or a mint counter can put a large share of a block on one storage slot. By the bound in ②, nothing speeds up that queue; contract design is part of scaling.
- **State growth and disk.** At hundreds of millions of gas per second, state grows fast, caches miss more often and disks work harder — the state-growth side of the trilemma from [[scaling-problem]].
- **Who can verify.** Monad runs about 200 validators with demanding hardware; a single L2 sequencer decides order alone. Faster usually means fewer machines deciding, and fewer people able to check them. Ordering power also means MEV ([[mev]]): shorter blocks change the auction, not the incentive.
- **Claims versus traffic.** Monad's team reports 100% uptime since launch (as of August 31, 2026 — a company claim). MegaETH launched its public mainnet in February 2026 (reported) and its MEGA token on April 30, 2026 after a usage milestone, and it handles about 24 user operations per second on L2BEAT. Real usage of every fast EVM is far below its advertised capacity.

The balanced picture: the EVM is not inherently slow. Optimistic parallelism, pipelining and better state storage deliver large, real gains without asking developers to rewrite anything, and Ethereum L1 is adopting the least trust-hungry of these ideas. The gains stop where users contend for the same state, and the most dramatic latencies come from concentrating execution in fewer hands. Play with the executor below to feel where the ceiling sits.

## @analogy
Think of a restaurant kitchen. The classic EVM has one cook who prepares every dish from start to finish, in the order the tickets arrived. A parallel EVM hires sixteen cooks: they all start on different tickets at once, and a head chef checks each plate against the ticket order — if a cook used the last portion of sauce that an earlier ticket needed, that plate is remade. It works beautifully until everyone orders the dish that needs the one oven: then sixteen cooks stand in line, and the kitchen is no faster than one cook (the hot slot).

Pipelining is the waiter taking the next table's order while the kitchen is still cooking the previous one. Prefetching — block-level access lists — is *mise en place*: every ingredient the evening's tickets need is brought out of the storeroom before cooking starts, instead of a cook walking to the cellar for each onion. MegaETH is a single virtuoso chef in a glass kitchen, sending out a dish every ten milliseconds while an inspector checks the receipts later.

Where the analogy breaks: a real kitchen may serve two tables in either order and nobody minds. A blockchain must produce exactly the state of one fixed order, on thousands of machines, with money at stake — so the question “which came first?” never goes away, it only gets answered faster.

## @misconceptions
- **“Parallel EVMs need new contracts or a new language.”** — Monad and Block-STM-style executors run unchanged EVM bytecode. What changes speed is contract *design*: a single hot storage slot serializes every transaction that writes it.
- **“Sixteen cores make a chain sixteen times faster.”** — The speedup is capped by \(\min(k, 1/h)\): with 25% of a block on one hot slot, no number of cores beats 4×.
- **“A 300 ms block means 300 ms finality.”** — Monad lists speculative finality at 300 ms and finality at 600 ms. Base's 200 ms Flashblocks are sequencer preconfirmations; the block is 2 s and settlement on Ethereum is later still.
- **“Advertised TPS is what the chain does.”** — MegaETH advertises 10+ billion gas per second and used about 7.6 million on September 26, 2026; Base used under a tenth of its 200M gas/s capacity.
- **“Ethereum L1 can't execute in parallel.”** — Block-level access lists (EIP-7928) are scheduled for Glamsterdam to enable parallel reads, validation and state-root computation; they are not live yet (Sepolia on October 6, 2026).
- **“Faster is simply better.”** — Speed usually costs something: heavier hardware, fewer validators, faster state growth or trust in one sequencer. Whether the trade is worth it depends on the application.

## @takeaways
- Every parallel EVM must be serial-equivalent: the result equals running the block's transactions one by one in order.
- Optimistic execution (Monad, Block-STM) runs transactions at once, validates in order and re-runs conflicts — no contract changes needed — but the speedup is capped at \(\min(k, 1/h)\) by hot state.
- Deferred execution takes execution off the consensus critical path: \(\max(t_{\text{cons}}, t_{\text{exec}})\) instead of \(2t_{\text{exec}} + t_{\text{cons}}\).
- Disk reads become the bottleneck; MonadDB and Ethereum's block-level access lists (EIP-7928, Glamsterdam, not live) attack them by prefetching and parallel validation.
- Millisecond blocks (MegaETH mini-blocks, Base Flashblocks) need a single sequencer — the speed of light forbids a global vote every 10 ms — so they trade trust for latency.

## @quiz
1. A block has 16 execution threads available, and 25% of its transactions update the same storage slot. What is the best possible speedup over one thread?
   - [ ] 16×, because every thread is busy
   - [x] About 4×, because the hot quarter of the block must run as one queue
   - [ ] 12×, because 75% of the transactions can use 16 threads
   - [ ] No speedup at all, because any conflict forces sequential execution
   > \(S \le \min(k, 1/h) = \min(16, 1/0.25) = 4\). The hot transactions form a queue of \(0.25\,n\) steps that no number of threads can shorten; the other 75% run alongside it.
2. Why must a parallel EVM be serial-equivalent?
   - [ ] Because the EVM has only one stack per node
   - [ ] Because gas is charged per thread
   - [ ] Because Solidity compiles only to sequential bytecode
   - [x] Because a block's result is defined as applying its transactions in order, and every node must reach exactly that state
   > Consensus needs every node to compute the identical state. Parallel execution is allowed only if it reproduces the one-by-one result; conflicts are what make that hard.
3. What does deferred (pipelined) execution change in Monad compared with Ethereum today?
   - [x] Validators agree on the order of transactions before executing them, and execution overlaps with consensus on later blocks
   - [ ] Transactions are executed by clients instead of validators
   - [ ] Blocks are executed only when a user asks for a receipt
   - [ ] The state root is dropped from the protocol
   > Consensus fixes only the order; execution runs alongside the next rounds and a later block commits to the state root. That turns \(2t_{\text{exec}} + t_{\text{cons}}\) into \(\max(t_{\text{cons}}, t_{\text{exec}})\).
4. What do block-level access lists (EIP-7928) add to Ethereum?
   - [ ] A cheaper gas price for transactions that declare their accounts
   - [ ] A way for users to hide which contracts they call
   - [x] A list, in every block, of each account and storage slot it touched with post-execution values, so nodes can prefetch and validate in parallel
   - [ ] Mandatory per-transaction access lists replacing EIP-2930
   > The list is built by the block producer and covers the whole block. Knowing every read in advance lets a node issue disk reads together, check transactions independently and compute the state root in parallel. It ships with Glamsterdam, which is not live as of September 2026.
5. Base shows a transaction as confirmed 200 ms after sending, thanks to Flashblocks. What does that confirmation rest on?
   - [ ] Ethereum finality, reached in 200 ms
   - [x] The sequencer's promise to include it; the 2-second block and settlement on Ethereum come later
   - [ ] A vote of Base's validators every 200 ms
   - [ ] A zero-knowledge proof generated in 200 ms
   > Flashblocks are preconfirmations streamed by Base's single sequencer. They are useful for user experience, but only as strong as the sequencer's word until the block is published and settled.
6. Why does sharding the Harbor Cup shop's `totalSold` counter into 16 counters help a parallel EVM?
   - [ ] It lowers the gas cost of each purchase by 16×
   - [ ] It lets the shop sell more pennants than the cap
   - [ ] It makes purchases skip validation
   - [x] Purchases in different shards write different storage slots, so they no longer conflict and can run side by side
   > With one counter every purchase writes the same slot and forms one queue. With 16 counters only about 1/16 of purchases collide, raising the ceiling \(1/h\) — at the cost that one shard can sell out before the others.

## @further
- [Monad docs: Monad for users](https://docs.monad.xyz/introduction/monad-for-users) — block time, finality and the design in Monad's own words.
- [EIP-7928: Block-Level Access Lists](https://eips.ethereum.org/EIPS/eip-7928) — the exact contents of the list and how nodes use it.
- [EIP-7773: Glamsterdam](https://eips.ethereum.org/EIPS/eip-7773) — the upgrade that schedules block-level access lists and ePBS.
- [Block-STM (arXiv 2203.06871)](https://arxiv.org/abs/2203.06871) — the optimistic parallel execution algorithm Monad's approach resembles.
- [MegaETH docs: mini-blocks](https://docs.megaeth.com/mini-block) — how 10 ms mini-blocks relate to standard EVM blocks.
- [L2BEAT: MegaETH](https://l2beat.com/scaling/projects/megaeth) — the trust assumptions behind a real-time L2, dated.
- [growthepie](https://www.growthepie.com) — gas per second and transaction counts by chain, to compare claims with traffic.

## @next
Parallel EVMs make one shared chain faster for everyone. The opposite answer is to give each application its own chain — its own validators, fees and rules — and to connect the chains with light clients. What would Harbor gain from a chain of its own, and what would it pay? [[appchains]] looks at Cosmos, Polkadot and the rest.
