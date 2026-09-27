---
id: gas-eip1559
prereqs: transactions, accounts-state, staking-economics
demo: gas-eip1559
---

# Gas & EIP-1559: Base Fee, Tips & the Burn

## @hook
Remi signed “at most 0.012 gwei per unit of gas” and paid 0.006 on Base. On Ethereum L1 that same morning the base fee was 0.064 gwei, so the identical signature could not even get in. Who sets that price? Not an auctioneer — a formula that moves it at most 12.5% per block and, on Ethereum, destroys most of what you pay.

## @bridge
[[transactions]] showed that a transaction carries two fee caps and a gas limit, and [[accounts-state]] showed where the fee leaves Remi's balance. [[staking-economics]] explained how new ETH is issued to validators. This lesson closes the loop: why every step of computation has a price, how EIP-1559 sets that price block by block, where each wei goes, and why the result — more ETH destroyed or more created — is a question of numbers, not slogans. It builds Idea ① — state, because gas is how the state machine refuses endless work — and Idea ④ — incentives, because the fee rules decide who is paid for what.

## @intuition
Every instruction a node executes for you costs it time, memory and disk. **Gas** is the unit that counts that work, the way kilowatt-hours count electricity: adding two numbers costs 3 gas, a plain ETH transfer 21,000, writing a brand-new storage slot 22,100. The **gas price** says how much ETH you pay per unit, usually quoted in gwei (\(1\ \text{gwei} = 10^{-9}\) ETH).

Why meter at all? Because nobody can tell in advance whether a program will stop — that is the halting problem. A node cannot inspect your contract call and decide “this one finishes”. So the sender prepays for a maximum amount of work (the gas limit); every step burns some of it; if it runs out, the node stops, undoes the changes and keeps the fee. An infinite loop is not a crash for Ethereum — it is simply an expensive transaction. And because work costs money, nobody can fill blocks with junk for free.

Block space is scarce: an L1 block may hold at most 60 million gas every 12 seconds. Before 2021 users bid for it in a blind auction and routinely overpaid. **EIP-1559** replaced the auction with a posted price, the **base fee**, that behaves like a thermostat. The protocol aims for blocks half full. If a block is fuller than that, the next base fee rises (by up to 12.5%); if emptier, it falls. Users add a small **priority fee** (tip) for the block producer and set a **max fee** they will never exceed. Then three things happen to the money:

<figure>
<svg viewBox="0 0 680 166" role="img" aria-label="Remi's fee on Base split into base-fee part, tip and never-charged headroom">
<text x="40" y="28" class="fx-t-b">Remi signed for at most 21,000 × 0.012 gwei = 252 gwei</text>
<rect x="40" y="40" width="250" height="40" rx="6" class="fx-bad"/>
<text x="165" y="65" text-anchor="middle" class="fx-t-b">base-fee part · 105</text>
<rect x="290" y="40" width="50" height="40" rx="6" class="fx-ok"/>
<text x="315" y="64" text-anchor="middle" class="fx-t-sm">tip 21</text>
<rect x="340" y="40" width="300" height="40" rx="6" class="fx-box2"/>
<text x="490" y="65" text-anchor="middle" class="fx-t-b">never charged · 126</text>
<line x1="40" y1="92" x2="340" y2="92" class="fx-line-hl"/>
<line x1="40" y1="86" x2="40" y2="98" class="fx-line-hl"/>
<line x1="340" y1="86" x2="340" y2="98" class="fx-line-hl"/>
<text x="190" y="112" text-anchor="middle" class="fx-t-hl">paid: 126 gwei = 0.000000126 ETH ≈ $0.00034</text>
<text x="40" y="136" class="fx-t-sm">base-fee part: burned on Ethereum L1; on Base it is collected by the operator</text>
<text x="40" y="154" class="fx-t-sm">tip: to the block producer · never charged: the unused part of Remi's cap</text>
</svg>
<figcaption>Figure 1 · What happened to Remi's fee, in gwei, at a Base base fee of 0.005 gwei and a tip of 0.001 gwei (21,000 gas). Half of the signed maximum was never taken; of what was paid, five sixths was the base-fee part.</figcaption>
</figure>

Move the base fee yourself and watch Remi's signed caps meet each regime — Base today, Ethereum today, and an old-style L1 peak:

::demo[gas-eip1559-remi]

> [!REMI] What Remi actually paid
> On Base at a base fee of 0.005 gwei, Remi paid \(\min(0.012,\ 0.005 + 0.001) = 0.006\) gwei per gas, \(21{,}000 \times 0.006 = 126\) gwei in all — about $0.00034 at an illustrative $2,700 per ETH (a small L1 data fee comes on top on an L2; see [[rollups]]). The same signed transaction sent to Ethereum L1 that morning, with its base fee at 0.064 gwei, would simply wait: its 0.012 gwei cap is below the base fee. A wallet quoting for L1 would sign a fresh transaction with a cap around \(2 \times 0.064 + \text{tip}\), and the transfer would cost about \(21{,}000 \times 0.074 = 1{,}554\) gwei ≈ $0.004 — still far from the 2021 and 2024 peaks, when base fees of 50 gwei made the same transfer about $2.84.

> [!THINK] The base fee is 20 gwei and the last block was completely full (60M of 60M gas). What is the next block's base fee? And after six full blocks in a row?
> Predict before you open the answer.
> ---
> A full block uses twice the target, so the base fee rises by the maximum 12.5%: \(20 \times 1.125 = 22.5\) gwei. Six full blocks compound: \(20 \times 1.125^{6} \approx 40.5\) gwei — the price roughly doubles in 72 seconds. That is how EIP-1559 prices a rush: fast, but never by surprise within one block.

We'll take it in six parts:

- ① Why metering, and what costs what
- ② The EIP-1559 fee: base fee, tip and cap
- ③ The base-fee update rule, exactly
- ④ The burn, and who gets paid
- ⑤ The gas limit, the blob market and the calldata floor
- ⑥ Fee estimation and the state of play (2026)

## @mechanics

### ① Why metering, and what costs what

Gas costs are fixed by the protocol per operation, roughly in proportion to what the operation costs every node. The expensive things are the ones that touch disk or that everyone must keep forever:

| Operation (current mainnet rules) | Gas |
|---|---|
| `ADD`, `SUB`, `PUSH`, most stack operations | 3 |
| `KECCAK256` | 30 + 6 per 32-byte word |
| read a storage slot: cold / warm (`SLOAD`) | 2,100 / 100 |
| first access to another account (cold) | 2,600 |
| write a new storage slot, empty → non-zero, cold (`SSTORE`) | 22,100 |
| change a non-zero slot (`SSTORE`), warm | 2,900 |
| emit an event (`LOG`) | 375 + 375 per topic + 8 per byte |
| a transaction, before any data or code | 21,000 |
| calldata byte: zero / non-zero | 4 / 16 |
| deploy: `CREATE` + stored code | 32,000 + 200 per byte |

So a transaction's gas is the sum of a fixed part and its execution. The course's teaching token (the mini-token program in the course's EVM engine) shows the split: a `transfer` costs 21,608 intrinsic gas (for its 68 bytes of calldata, [[transactions]]) plus 29,127 for execution — 50,735 in all, of which a single fresh storage write is 20,000. A real USDC transfer does more checks and typically lands somewhere around 40,000–65,000 gas, depending mostly on whether the recipient's balance slot starts empty. Writing contracts that use less of it is the craft of [[gas-optimization]].

Two different numbers must not be confused. **Gas used** is determined by the code and the state: the same call on the same state always uses the same gas. **Gas price** is a market: it changes every block. What you pay is their product.

**Out of gas means “reverted and still paid”.** If execution reaches the gas limit, every state change it made is undone, but the full gas limit is charged: the work was done and nodes must be paid for it. Setting the limit too tight to save money is the classic way to pay for a transaction that does nothing.

### ② The EIP-1559 fee: base fee, tip and cap

Each block has a **base fee** \(b\) set by the protocol. Each transaction names two caps: \(\text{maxFee}\) (the most it pays per gas, all in) and \(\tau_{\max}\) (the most it tips). The price actually charged per gas is

$$
p = \min(\text{maxFee},\ b + \tau_{\max}), \qquad \tau = p - b
$$

where \(p\) is the effective gas price, \(\tau\) the tip that actually reaches the block producer, and the transaction is valid only if \(\text{maxFee} \ge b\). With gas used \(g\), the transaction pays \(g \times p\); the protocol burns \(g \times b\) and the producer receives \(g \times \tau\). The sender's balance must cover \(\text{gasLimit} \times \text{maxFee}\) up front, but only \(g \times p\) is ever taken.

> [!EXAMPLE] Three base fees, one signed transaction
> Remi's caps: \(\text{maxFee} = 0.012\) gwei, \(\tau_{\max} = 0.001\) gwei, \(g = 21{,}000\).
> - \(b = 0.005\): \(p = \min(0.012, 0.006) = 0.006\) gwei, tip 0.001 — pays 126 gwei, 126 gwei of the cap untouched.
> - \(b = 0.0115\): \(p = \min(0.012, 0.0125) = 0.012\) gwei, and the tip is squeezed to \(0.012 - 0.0115 = 0.0005\) gwei.
> - \(b = 0.013\): \(\text{maxFee} < b\), so the transaction is not includable; it waits in the mempool until the base fee falls, or Remi replaces it ([[tx-lifecycle]]).

Why this design? Under the old first-price auction everyone had to guess what others would pay, overpaid in calm times and got stuck in busy ones. With EIP-1559 the price is posted in advance by the previous block, so a wallet can simply pay “current base fee plus a small tip” and be included in the next block almost always; the tip only matters when blocks are completely full or when the producer is choosing an *order* ([[mev]]).

### ③ The base-fee update rule, exactly

Each block moves the base fee according to how far its gas usage was from the target:

$$
b_{n+1} = b_n \left(1 + \frac{1}{8} \cdot \frac{g_n - g_{\text{target}}}{g_{\text{target}}}\right)
$$

where \(b_n\) is block \(n\)'s base fee, \(g_n\) the gas it used, and \(g_{\text{target}}\) half the gas limit (30M with today's 60M limit). A full block (\(g_n = 60\text{M}\)) gives a factor \(1 + \tfrac18 = 1.125\); an empty one \(1 - \tfrac18 = 0.875\); a block exactly at target leaves \(b\) unchanged.

> [!EXAMPLE] From 0.064 gwei, block by block
> Start at September 2026's median L1 base fee, \(b = 0.064\) gwei:
> - a full block: \(0.064 \times 1.125 = 0.072\); an empty one: \(0.064 \times 0.875 = 0.056\); 75% full: \(0.064 \times (1 + \tfrac18 \cdot \tfrac{45 - 30}{30}) = 0.068\).
> - ten full blocks in a row: \(0.064 \times 1.125^{10} \approx 0.208\) gwei (×3.25, in two minutes).
> - a thousandfold rise needs \(\ln 1000 / \ln 1.125 \approx 59\) consecutive full blocks, about 12 minutes; five empty blocks roughly halve the fee (\(0.875^{5} \approx 0.51\)).

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="The base fee rises during a run of full blocks, falls during empty ones, and barely moves when full and empty alternate">
<text x="60" y="18" class="fx-t-sm">base fee (gwei)</text>
<text x="56" y="47" text-anchor="end" class="fx-t-sm">0.13</text>
<text x="56" y="135" text-anchor="end" class="fx-t-sm">0.064</text>
<line x1="60" y1="131.3" x2="640" y2="131.3" class="fx-grid"/>
<polyline points="60,131.3 89,131.3 118,131.3 147,120.7 176,108.7 205,95.2 234,80 263,62.9 292,43.7 321,65.3 350,84.3 379,100.8 408,115.2 437,115.2 466,115.2 495,102.5 524,116.8 553,104.4 582,118.4 611,118.4 640,118.4" fill="none" class="fx-line-hl"/>
<text x="250" y="62" text-anchor="end" class="fx-t-hl">6 full blocks in a row: ×2.03</text>
<text x="330" y="40" class="fx-t-sm">4 empty blocks: ×0.59</text>
<text x="640" y="86" text-anchor="end" class="fx-t-sm">full/empty alternating: nearly flat</text>
<line x1="60" y1="210" x2="640" y2="210" class="fx-line-muted fx-dash"/>
<text x="56" y="184" text-anchor="end" class="fx-t-sm">full</text>
<text x="56" y="214" text-anchor="end" class="fx-t-sm">target</text>
<line x1="60" y1="240" x2="640" y2="240" class="fx-axis"/>
<rect x="63.5" y="210" width="22" height="30" class="fx-box2"/>
<rect x="92.5" y="210" width="22" height="30" class="fx-box2"/>
<rect x="121.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="150.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="179.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="208.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="237.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="266.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="411.5" y="210" width="22" height="30" class="fx-box2"/>
<rect x="440.5" y="210" width="22" height="30" class="fx-box2"/>
<rect x="469.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="527.5" y="180" width="22" height="60" class="fx-bad"/>
<rect x="585.5" y="210" width="22" height="30" class="fx-box2"/>
<rect x="614.5" y="210" width="22" height="30" class="fx-box2"/>
<text x="350" y="257" text-anchor="middle" class="fx-t-sm">gas used per block (red = full, gray = at target, blank = empty)</text>
</svg>
<figcaption>Figure 2 · Twenty L1 blocks starting at 0.064 gwei, computed with the exact integer rule. Each block's fullness sets the next block's base fee: a run of full blocks compounds by 1.125 per block, empty blocks shave 12.5% each, and alternating full and empty blocks nearly cancel (\(1.125 \times 0.875 \approx 0.984\)).</figcaption>
</figure>

> [!DEEP] The integer rule and the 7-wei floor
> Clients compute with integers: the change is \(\lfloor b \cdot |g - g_{\text{target}}| / g_{\text{target}} / 8 \rfloor\) wei, and an increase is at least 1 wei. At a base fee of 7 wei an empty block would lower it by \(\lfloor 7/8 \rfloor = 0\), so the base fee can never fall below 7 wei; at 1 wei a full block lifts it to 2. The simulator below uses this exact rule (`nextBaseFee` in `_evm.js`).

The elasticity (blocks may be up to twice the target) lets the chain absorb a burst immediately, while the price catches up over the next blocks. The main demo after this section runs that rule over any demand pattern you choose.

### ④ The burn, and who gets paid

On Ethereum L1 the base-fee part is destroyed:

$$
\text{burn}_{\text{block}} = b \times \sum_{i} g_i, \qquad \Delta S_{\text{year}} = \text{issuance} - \text{burn}
$$

where \(g_i\) is the gas used by each transaction in the block, \(\Delta S\) the change in total ETH supply, and issuance the new ETH paid to validators ([[staking-economics]]).

Why burn instead of paying the base fee to the proposer? Because a proposer who kept it could manipulate it — stuff blocks with their own zero-cost transactions to push the price up — or strike side deals with users to pay less base fee and more under the table. Burning makes the base fee a payment to nobody in particular, so there is nothing to game; the proposer is paid only by tips (and by MEV, the value of ordering transactions, [[tx-lifecycle]]).

> [!EXAMPLE] Burn versus issuance, September 2026
> Ultrasound.money counts **4,639,263 ETH** burned since EIP-1559 went live on August 5, 2021. At today's low fees the burn runs at about 15,500 ETH a year, against issuance of about 1,075,000 ETH: \(\Delta S \approx 1{,}075{,}000 - 15{,}500 \approx 1{,}059{,}500\) ETH a year, \(+0.87\%\) of the 122.08M supply. Over the twelve months to September 27, 2026 supply actually grew by 989,777 ETH (+0.82%). ETH is **not** deflationary at these fee levels. It was, on net, from the Merge until early 2024, when busy blocks burned more than issuance created: supply fell from 120.52M ETH (September 15, 2022) to a low of 120.06M (April 5, 2024).

The burn is an L1 rule. Base runs the same EIP-1559 formula to *price* its block space, but the base-fee revenue goes to the chain's operator: on September 26, 2026 Base's users paid about $66.6k in fees while Base spent about $357 on L1 costs (growthepie). That margin is the sequencer business model covered in [[l2-landscape]]; whether a burn, or any fee flow, gives a token value is the question of [[value-accrual]].

### ⑤ The gas limit, the blob market and the calldata floor

**The gas limit is voted, not forked.** Each proposer may move the block gas limit by less than 1/1024 of its current value, about 58,600 gas per block at 60M. Validators signaled it up from 30M (until early 2025) to 36M, 45M (July 2025) and 60M (late November 2025), where it has stayed. Since Fusaka no single transaction may use more than \(2^{24} = 16{,}777{,}216\) gas.

**Blobs have their own market.** Rollups post data in blobs (type-3 transactions, [[transactions]]; why rollups need this data is [[data-availability]]), each 128 KiB and priced in *blob gas* (131,072 per blob) with a separate base fee. Since the second blob-parameter-only fork (January 7, 2026) the target is 14 blobs per block and the maximum 21. The blob base fee reacts exponentially to accumulated excess:

$$
b_{\text{blob}} \approx \exp\!\left(\frac{E}{F}\right) \text{ wei per blob gas}
$$

where \(E\) is the excess blob gas (how far usage has run above target, summed over blocks) and \(F = 11{,}684{,}671\) the update fraction for today's parameters. A block at the maximum adds \(7 \times 131{,}072 = 917{,}504\) to \(E\), so the fee rises by \(e^{917{,}504 / 11{,}684{,}671} \approx 1.082\) — about 8% per block. Like the execution base fee, the blob fee is burned.

In 2024 blob demand sat below target and the fee fell to 1 wei, so rollups paid almost nothing for data. **EIP-7918** (Fusaka) added a reserve price: the blob base fee cannot stay below \(b \times 8{,}192 / 131{,}072 = b/16\). At \(b = 0.064\) gwei that is 4,000,000 wei per blob gas, so one blob costs \(131{,}072 \times 4 \times 10^{6} \approx 5.2 \times 10^{11}\) wei \(\approx\) $0.0014 — on September 27, 2026 the median blob base fee (≈ 3.65M wei) sat right at that floor, with about 4.3 blobs used per block.

::demo[gas-eip1559-blobs]

**The calldata floor.** EIP-7623 (Pectra) charges data-heavy transactions at least \(21{,}000 + 10 \times (n_0 + 4\,n_{\neq 0})\) gas, i.e. 10 per zero byte and 40 per non-zero byte. A transaction that just dumps 1,000 non-zero bytes would cost \(21{,}000 + 16{,}000 = 37{,}000\) gas under standard pricing but pays the floor, \(21{,}000 + 10 \times 4{,}000 = 61{,}000\). Ordinary calls that execute code are unaffected; the floor caps the worst-case block size and nudges bulk data into blobs.

### ⑥ Fee estimation and the state of play (2026)

Wallets read recent base fees and tips (`eth_feeHistory`) and sign a cap with headroom. A common default — ethers.js's fee helper uses it — is \(\text{maxFee} = 2b + \tau\). Doubling covers five consecutive full blocks with room to spare (\(1.125^{5} \approx 1.80\)); the sixth pushes the base fee to \(1.125^{6} \approx 2.03\) times its start, past the doubled part, so only the small tip's headroom is left and the transaction soon has to wait. Because unused headroom is never charged, a generous cap costs nothing extra.

> [!FACT] Fees, as of September 27, 2026
> - **L1 base fee** over the preceding day: median 0.064 gwei (min 0.043, 90th percentile 0.112, max 0.24); median tip ≈ 0.035 gwei. Over 30 days the average was 0.197 gwei with one spike to 24.9 gwei; the all-time low was 0.0087 gwei in early December 2025. Blocks averaged about 50% of the 60M limit — right at target.
> - **Typical costs:** a 21,000-gas L1 transfer ≈ 0.0000021 ETH (≈ $0.006); the median L1 transaction ≈ $0.044 and the median Base transaction ≈ $0.001 (growthepie, September 26).
> - **Coming, not live:** Glamsterdam (Sepolia on October 6, 2026; mainnet targeted for Q4 2026) reprices state creation and storage writes (EIP-8037, EIP-8038), raises the calldata floor to 64 gas per byte (EIP-7976) and stops refunds from counting toward block gas (EIP-7778). A “200M gas limit floor” is the stated post-Glamsterdam target — a target, not today's limit.

Old habits die hard: tutorials that quote “20–100 gwei” describe the 2021 and 2024 regimes, 100–1,000 times today's L1 prices. Always say which regime a number comes from.

## @analogy
Picture a toll road with an automatic, posted toll. The operator's rule is simple: aim for the road half full. Every few seconds a sign updates — if the last stretch of traffic was bumper to bumper, the toll goes up by at most an eighth; if the lanes were empty, it goes down by an eighth. You drive up with a card that says “I'll pay at most this much per mile, plus this small tip for the attendant”. At the booth you are charged the posted toll plus your tip, never more than your cap. The posted toll itself is fed into a shredder in full view of everyone, so the operator can't create jams to collect more; only the tips go into the attendant's pocket.

Gas is the miles, the posted toll is the base fee, the shredder is the burn, the attendant is the block producer, and your card's limit is the max fee. The rule “an eighth per update” is why prices climb steeply but never jump.

Where it breaks: a real toll road measures distance you can see; gas measures computation, and the “length” of your trip is fixed by your code before you set off. Real tolls are income for someone; here the base fee vanishes (on L1) and slightly shrinks the supply of the currency itself. And a real road can't pause cars that break down; on Ethereum a trip that runs out of gas is rolled back to where it began — but the toll is still paid.

## @misconceptions
- **“Gas is a separate token.”** — Gas is a unit of work. You pay for it in ETH (on Base and most L2s too), at a price in gwei per gas.
- **“A higher gas limit gets my transaction in faster.”** — The limit is only a cap on work. Speed depends on your max fee and tip relative to the base fee and to competing transactions.
- **“The base fee goes to validators.”** — On Ethereum L1 it is burned; validators get the tip (and MEV). On Base it goes to the operator instead.
- **“EIP-1559 made fees cheap.”** — It made them predictable. The level is set by demand versus capacity; today's low L1 fees come from higher gas limits, blobs and activity moving to L2s.
- **“ETH is deflationary because of the burn.”** — Only when the burn exceeds issuance. In the twelve months to September 27, 2026 supply grew by about 0.82%.
- **“The unused part of my max fee is lost.”** — It is never charged. You pay gas used times the effective price; only an out-of-gas failure charges the whole limit.

## @takeaways
- Gas meters work so that no program can run forever for free; storage writes and new state are the priciest operations, simple arithmetic the cheapest.
- Effective price \(p = \min(\text{maxFee}, b + \tau_{\max})\); the base-fee part \(g \times b\) is burned on L1, the tip goes to the producer, the rest of the cap is never charged.
- The base fee targets half-full blocks and moves at most ±12.5% per block: \(b_{n+1} = b_n(1 + \tfrac18 \cdot \tfrac{g_n - g_{\text{target}}}{g_{\text{target}}})\).
- Burning removes the proposer's incentive to manipulate fees; supply still grows (+0.82% in the year to September 2026) because the burn is small at today's prices.
- Blobs have their own base fee (target 14, max 21, reserve price ≈ base fee / 16); EIP-7623 floors data-heavy transactions; the 60M gas limit is set by validator votes.

## @quiz
1. The base fee is 20 gwei and the last block used 60M of its 60M gas limit. What is the next block's base fee?
   - [ ] 20 gwei — the base fee changes only once per epoch
   - [x] 22.5 gwei
   - [ ] 40 gwei — a full block doubles it
   - [ ] 25 gwei
   > A full block is twice the 30M target: \(20 \times (1 + \tfrac18 \cdot \tfrac{60 - 30}{30}) = 20 \times 1.125 = 22.5\). Doubling takes six full blocks, not one.
2. Remi's transaction has maxFee 0.012 gwei and max tip 0.001 gwei; the block's base fee is 0.005 gwei. What does Remi pay per unit of gas?
   - [ ] 0.012 gwei, the max fee
   - [ ] 0.013 gwei, max fee plus tip
   - [ ] 0.005 gwei, the base fee alone
   - [x] 0.006 gwei
   > \(p = \min(0.012, 0.005 + 0.001) = 0.006\). The max fee is a ceiling that binds only when the base fee rises above \(0.012 - 0.001\).
3. On Ethereum L1, who receives the base-fee part of a transaction fee?
   - [ ] The proposer of the block
   - [ ] All validators, pro rata to stake
   - [x] Nobody: it is burned
   - [ ] The Ethereum Foundation
   > The base-fee part \(g \times b\) is removed from supply. The proposer earns only the tip (and MEV). On L2s such as Base, the equivalent revenue goes to the operator.
4. Why does EIP-1559 burn the base fee instead of paying it to the proposer?
   - [ ] To make ETH deflationary at all times
   - [x] So proposers cannot profit from pushing the base fee up or from side deals to bypass it
   - [ ] Because proposers already earn enough from issuance
   - [ ] Because burning is cheaper to compute than a transfer
   > If proposers kept the base fee, they could fill blocks with their own free transactions to raise it, or take payments off-chain for including users at a lower base fee. Burning removes that incentive; deflation is only a side effect when the burn is large.
5. Blob usage has sat below the target of 14 for weeks. With EIP-7918 in force, where does the blob base fee settle?
   - [ ] At 1 wei, as in 2024
   - [ ] At the execution base fee
   - [x] Near its reserve price of about base fee ÷ 16 per blob gas
   - [ ] At zero — blobs become free
   > The reserve price keeps a blob costing at least as much as 8,192 execution gas: \(b \times 8{,}192 / 131{,}072 = b/16\). At \(b = 0.064\) gwei that is 4M wei per blob gas, about $0.0014 per blob.
6. A wallet signs maxFee = 2 × current base fee + tip. During a demand spike every block is full. When is the transaction priced out?
   - [ ] After the first full block
   - [ ] After two full blocks
   - [ ] Never — a doubled cap covers any spike
   - [x] After about six consecutive full blocks, when the base fee passes 2× its start
   > \(1.125^{5} \approx 1.80\) and \(1.125^{6} \approx 2.03\): the doubled cap survives five full blocks, and the sixth takes the base fee past 2× its start — only the small tip's headroom remains, so with a typical tip the transaction is priced out around then. It waits until the fee falls or it is replaced.

## @further
- [EIP-1559: Fee market change for ETH 1.0 chain](https://eips.ethereum.org/EIPS/eip-1559) — the specification, including the exact update rule and fee accounting.
- [Roughgarden (2020), Transaction Fee Mechanism Design for the Ethereum Blockchain](https://arxiv.org/abs/2012.00854) — the economic analysis of why posted prices and burning work.
- [EIP-4844: Shard Blob Transactions](https://eips.ethereum.org/EIPS/eip-4844) — blob gas, the separate blob base fee and its exponential update.
- [EIP-7918: Blob base fee bounded by execution cost](https://eips.ethereum.org/EIPS/eip-7918) — the reserve price active since Fusaka.
- [EIP-7623: Increase calldata cost](https://eips.ethereum.org/EIPS/eip-7623) — the 10/40 floor for data-heavy transactions.
- [ultrasound.money](https://ultrasound.money) — live burn, issuance and supply numbers.

## @next
Remi's 21 gwei tip went to “whoever produced the block”. Who is that, how did the transaction reach them, and why do nine blocks in ten come from a handful of specialized builders rather than from the validator itself? [[tx-lifecycle]] follows a transaction from the wallet to finality.
