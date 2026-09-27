---
id: gas-optimization
prereqs: testing, storage-layout, gas-eip1559, l2-landscape
demo: gas-optimization
---

# Gas Optimization: Making Contracts Ten Times Cheaper

## @hook
Sam's first `buy()` on HarborPass v2 costs 91,756 gas, and 60,000 of it is three storage writes. Gas optimization is mostly about storage: fewer slots, fewer fresh slots, fewer reads. Measured on real bytecode, the right changes make some operations 4 to 27 times cheaper to execute. Some famous tricks, measured the same way, save nothing at all.

## @bridge
[[testing]] ended with a gas report; [[storage-layout]] explained where variables live and why a fresh slot costs 22,100 gas; [[gas-eip1559]] explained how gas becomes a fee. This lesson puts the three together: find where the gas of a function goes, change the layout or the code, and measure again. It builds Idea ④ — incentives: every unit of gas is paid by a user, so the design of a contract is also the design of its prices — on top of Idea ① — state: what you keep in state is what costs the most.

## @intuition
Open the receipt of Sam's purchase and sort the costs. Of 91,756 gas, 21,064 is the fixed price of any transaction with 4 bytes of calldata. Then **60,000** goes to three storage writes to fresh slots: `hasPass[Sam]`, `holders.length` and `holders[0]`. **8,700** goes to reading storage. The event costs 1,381. Everything else the function does, all the comparisons, jumps and arithmetic, costs about 600.

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Gas breakdown of Sam's first buy on HarborPass v2 and on the leaner v3: base cost, storage writes, storage reads, log and computation">
<text x="30" y="24" class="fx-t-b">HarborPass v2 · buy() · 91,756 gas</text>
<rect x="30" y="34" width="137.7" height="36" class="fx-fill-muted"/><rect x="167.7" y="34" width="392.3" height="36" class="fx-fill-red"/><rect x="560" y="34" width="56.9" height="36" class="fx-fill-orange"/><rect x="616.9" y="34" width="9" height="36" class="fx-fill-green"/><rect x="625.9" y="34" width="4" height="36" class="fx-fill-ink"/>
<text x="98" y="57" text-anchor="middle" class="fx-t-inv">21,064 base</text><text x="364" y="57" text-anchor="middle" class="fx-t-inv">60,000 storage writes (3 new slots)</text>
<text x="588" y="88" text-anchor="middle" class="fx-t-sm">8,700 reads</text><text x="630" y="104" text-anchor="end" class="fx-t-sm">log 1,381 · compute 611</text>
<text x="30" y="144" class="fx-t-b">HarborPass v3 · buy() · 50,639 gas</text>
<rect x="30" y="154" width="137.7" height="36" class="fx-fill-muted"/><rect x="167.7" y="154" width="149.7" height="36" class="fx-fill-red"/><rect x="317.4" y="154" width="29.4" height="36" class="fx-fill-orange"/><rect x="346.8" y="154" width="9" height="36" class="fx-fill-green"/><rect x="355.8" y="154" width="5.2" height="36" class="fx-fill-ink"/>
<text x="98" y="177" text-anchor="middle" class="fx-t-inv">21,064 base</text><text x="242" y="177" text-anchor="middle" class="fx-t-inv">22,900 writes</text>
<text x="372" y="177" class="fx-t-sm">4,500 reads · log 1,381 · compute 794</text>
<text x="30" y="226" class="fx-t-sm">same scale; measured in the course EVM on solc 0.8.37 bytecode, first buyer, Base-style transaction</text>
</svg>
<figcaption>Figure 1 · Where Sam's gas goes. The gray block is the fixed cost of any transaction and never shrinks. The red block, storage writes, is the one design can change: v3, built later in this lesson, keeps the same rules but writes one fresh slot and one packed slot instead of three fresh ones.</figcaption>
</figure>

That picture is the whole lesson in miniature. **Storage is the expensive part** because it is a promise made to every full node: keep these 32 bytes on disk, forever, and read them back whenever asked. Memory is a whiteboard wiped at the end of the call, so it is cheap. Arithmetic is almost free. Calldata sits in between: bytes that every node must download and keep in the block history. A useful rule of thumb follows: count the storage slots a function touches, and whether they are fresh, updated or only read. That count predicts most of the bill.

> [!REMI] 5,000 claims, two designs
> Harbor's airdrop will let 5,000 players claim HBR ([[airdrops]]), and the contract must remember who has claimed. One flag per player in a mapping means 5,000 fresh slots at 22,100 gas each. A **bitmap** puts 256 flags in one slot: if the players are numbered 0 to 4,999, only 20 claims open a fresh slot, and the other 4,980 flip a bit in a slot that already exists, for 5,000 gas. Measured on the compiled contracts, execution drops from about 112.9 million gas to about 28.0 million across all claims: 4 times less for the part the contract controls. Whether that is worth renumbering Harbor's airdrop list is a question [[airdrops]] answers.

There is a second half to the picture: **what optimization cannot touch**. Every transaction pays 21,000 before any code runs. A change that makes the contract's execution 4 times cheaper makes a claim transaction about 1.6 times cheaper, because the base cost stays. "Ten times cheaper" is real for specific operations: storing a purchase history as events instead of storage is 27 times cheaper to execute in the demo. It is almost never true for a whole transaction.

> [!THINK] A 2021 tutorial says: wrap the `i++` of every loop in `unchecked { … }` to save gas. How much does that save on Solidity 0.8.37?
> Predict before you open the answer.
> ---
> Nothing. Since version 0.8.22 the compiler removes the overflow check from a simple `for` loop's counter by itself. Measured on the compiled code, a 100-iteration loop costs 12,584 gas with and without the trick. Gas advice ages fast; measure on the compiler you actually use.

We'll take it in six parts:

- ① The price list: what each operation costs
- ② Storage layout: packing, constants and caching
- ③ Bitmaps: 256 flags in one slot
- ④ Calldata, memory, events and locks
- ⑤ On an L2 the bill has two parts
- ⑥ HarborPass v3, and when not to optimize

## @mechanics

### ① The price list: what each operation costs

The costs that dominate real contracts, as of the Fusaka rules live on mainnet in September 2026:

| Operation | Gas | Why |
|---|---|---|
| any transaction | 21,000 | signature check, nonce, balance, receipt |
| calldata byte | 4 (zero) / 16 (non-zero) | floor of 10 / 40 for data-heavy transactions (EIP-7623) |
| `SLOAD` | 2,100 cold / 100 warm | first touch of a slot in a transaction is "cold" (EIP-2929) |
| `SSTORE` to a fresh slot | 22,100 when cold | new state on every node |
| `SSTORE` changing a non-zero slot | 5,000 when cold | 2,900 + the cold surcharge |
| `LOG` | 375 + 375 per topic + 8 per byte | stored in the receipt, not in state |
| memory | 3 per word + a quadratic term | a scratch area wiped after the call |
| `CALL` to another contract | 2,600 cold (first touch), +9,000 with ETH | the account must be loaded |
| deploying code | 200 per byte | the code joins the state ([[dev-toolchain]]) |

The storage write rule (EIP-2200 with EIP-2929 and EIP-3529) is the one to memorize:

$$
g_{\text{SSTORE}} =
\begin{cases}
20{,}000 & \text{slot was } 0 \text{, becomes non-zero} \\
2{,}900 & \text{slot was non-zero, changes} \\
100 & \text{no change, or slot already written in this tx}
\end{cases}
\;+\; 2{,}100 \ \text{if cold}
$$

where "was" means the slot's value at the start of the transaction and "cold" means the slot had not been touched yet in this transaction. Setting a non-zero slot to zero also earns a **refund** of 4,800 gas, paid back at the end, but refunds are capped at one fifth of the transaction's gas, so they soften costs without ever making a transaction free.

> [!EXAMPLE] Reading v2's receipt with the rule
> `buy()` for the first buyer writes three slots that were zero: \(3 \times 20{,}000 = 60{,}000\). Each was read first (the mapping check, the array length), so the 2,100 cold surcharge was paid by those reads, which total 8,700. The second buyer writes `hasPass` fresh (20,000), `holders.length` from 1 to 2 (2,900) and a fresh array element (20,000): 42,900, which is why the second purchase costs 17,100 less than the first.

### ② Storage layout: packing, constants and caching

**Pack small values together.** The EVM reads and writes whole 32-byte slots, and Solidity places consecutive small variables, and the fields of a struct, into the same slot when they fit ([[storage-layout]]). A pass record with a `uint256` tier, a `uint256` timestamp and an `address` buyer uses three slots; with a `uint8` tier and a `uint64` timestamp the three fields need \(1 + 8 + 20 = 29\) bytes and share one slot:

```solidity
// fragment: the same record, unpacked and packed
struct PassWide { uint256 tier; uint256 boughtAt; address buyer; }
struct PassSlim { uint8 tier; uint64 boughtAt; address buyer; }
// passes[id] = PassSlim(2, uint64(block.timestamp), msg.sender);
```

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Storage slots of an unpacked struct (three slots) and a packed struct (one slot with tier, boughtAt and buyer side by side)">
<text x="20" y="22" class="fx-t-b">unpacked: 3 slots, 3 × 22,100 gas to create</text>
<text x="20" y="52" class="fx-t-sm">slot n</text><rect x="100" y="36" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="54" text-anchor="middle" class="fx-t-sm">tier (uint256): 31 zero bytes + 0x02</text>
<text x="20" y="84" class="fx-t-sm">slot n+1</text><rect x="100" y="68" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="86" text-anchor="middle" class="fx-t-sm">boughtAt (uint256): mostly zero bytes</text>
<text x="20" y="116" class="fx-t-sm">slot n+2</text><rect x="100" y="100" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="118" text-anchor="middle" class="fx-t-sm">buyer (address): 12 zero bytes + 20 bytes</text>
<text x="20" y="162" class="fx-t-b">packed: 1 slot, 22,100 gas to create</text>
<text x="20" y="192" class="fx-t-sm">slot n</text>
<rect x="100" y="176" width="48" height="26" rx="4" class="fx-box2"/><rect x="148" y="176" width="320" height="26" class="fx-hl"/><rect x="468" y="176" width="128" height="26" class="fx-ok"/><rect x="596" y="176" width="16" height="26" class="fx-gold"/>
<text x="124" y="194" text-anchor="middle" class="fx-t-sm">free</text><text x="308" y="194" text-anchor="middle" class="fx-t-sm">buyer · 20 bytes</text><text x="532" y="194" text-anchor="middle" class="fx-t-sm">boughtAt · 8</text>
<text x="604" y="222" text-anchor="middle" class="fx-t-sm">tier · 1</text>
<text x="100" y="240" class="fx-t-sm">high-order bytes</text><text x="612" y="240" text-anchor="end" class="fx-t-sm">low-order bytes: the first field sits here</text>
</svg>
<figcaption>Figure 2 · The same pass record in three slots and in one. Solidity fills a slot from its low-order end, in declaration order; the 3 unused bytes stay free. One slot means one fresh write and one cold read instead of three.</figcaption>
</figure>

Measured: recording a pass costs 66,774 gas of execution unpacked and 22,681 packed, and reading the whole record back 6,737 versus 2,543. Packing only helps when the fields are written or read together, and the types must be large enough: a `uint64` timestamp lasts for about 585 billion years, a `uint8` tier caps you at 256 tiers. Oversqueezing a type to save a slot is how overflow bugs are born.

**Constants and immutables** cost 3 gas to read instead of 2,100, because they live in the code ([[solidity-advanced]]). **Cache storage in a local variable** when a function reads the same slot more than once: the first read is cold (2,100), each later read warm (100), a stack variable a few gas. Summing a storage `price` in a 100-iteration loop costs 24,794 gas; caching it first costs 14,699. And **do not write what did not change**: an `SSTORE` of the same value still costs 100 (or 2,200 cold).

### ③ Bitmaps: 256 flags in one slot

A claim flag is one bit of information, yet `mapping(uint256 => bool)` spends a whole 32-byte slot on each. A bitmap stores flag number \(i\) as bit \(i \bmod 256\) of word \(\lfloor i / 256 \rfloor\):

```solidity
// fragment: what a bitmap does inside
uint256 word = index >> 8;              // index / 256: which slot
uint256 mask = 1 << (index & 0xff);     // index % 256: which bit
bool used = (_data[word] & mask) != 0;  // read the flag
_data[word] |= mask;                    // set the flag
```

OpenZeppelin ships this as the `BitMaps` library. This is the contract the demo measures:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {BitMaps}
    from "@openzeppelin/contracts/utils/structs/BitMaps.sol";

error AlreadyClaimed(uint256 index);

/// @title Claim flags packed 256 to a storage slot
contract ClaimsBitmap {
    using BitMaps for BitMaps.BitMap;
    BitMaps.BitMap private _claimed;

    /// @notice Mark claim number `index` as used, once.
    function claim(uint256 index) external {
        if (_claimed.get(index)) revert AlreadyClaimed(index);
        _claimed.set(index);
    }
}
```

The baseline is the same function with `mapping(uint256 => bool) public claimed;` and `claimed[index] = true;`. For claims numbered 0, 1, 2, … the first claim in each word pays for a fresh slot and the next 255 only flip a bit:

$$
\bar g_{\text{bitmap}} \approx \tfrac{1}{256}\,(22{,}100) + \tfrac{255}{256}\,(5{,}000) \approx 5{,}067 \quad \text{vs} \quad g_{\text{mapping}} = 22{,}100
$$

where \(\bar g\) is the average storage cost per claim, 22,100 is a cold write to a fresh slot and 5,000 a cold write to a slot that is already non-zero. Measured on the compiled contracts, a claim executes in 22,583 gas with the mapping, and in 22,624 (first in its word) or 5,524 (all others) with the bitmap. Two caveats. The saving needs *dense* indices: claims keyed by address, or by scattered numbers, land in different words and lose the benefit. And in an airdrop the index must be committed inside the Merkle leaf, as in \((i, \text{account}, \text{amount})\): if the leaf only holds the account and the amount, a claimer could present the same proof as number 0, then 1, then 2, and claim again each time. [[airdrops]] shows the safe version, and why Harbor, on Base, keeps a simpler per-account record.

Run both versions side by side, with real bytecode and exact gas, and switch between the other scenarios of this lesson:

::demo[gas-optimization]

### ④ Calldata, memory, events and locks

**`calldata` beats `memory` for read-only inputs.** An `external` function that takes `uint256[] memory` first copies the whole array out of the calldata into memory; with `uint256[] calldata` it reads the input in place. For a 50-element array: 13,691 versus 9,303 gas of execution.

**Custom errors** keep revert strings out of the code: in [[solidity-advanced]], replacing HarborPass v1's five strings shrank the runtime code by 153 bytes, 30,600 gas less at deployment, and each revert returns 4 to 68 bytes instead of 100.

**Events instead of storage for history.** If a record is only ever read by front ends and indexers, not by contracts, it does not belong in storage. Appending a sale to a storage array costs 44,417 gas of execution the first time (a fresh length slot and a fresh element); emitting `Sale(buyer, amount)` costs 1,636, since a log costs \(375 + 375\,t + 8\,\ell\) gas for \(t\) topics and \(\ell\) data bytes: \(375 + 750 + 256 = 1{,}381\) here. That is a factor of 27. The price is real: contracts cannot read logs ([[events-logs]]).

**Transient storage for locks.** A reentrancy lock only needs to exist during a transaction. OpenZeppelin's storage-based `ReentrancyGuard` writes a slot twice per call (5,000 cold, then 100 with a 2,800 refund); `ReentrancyGuardTransient` uses `TSTORE`/`TLOAD` at 100 gas each. Measured on a call that also updates a counter: 10,402 versus 5,712 gas of execution.

**Loops.** Since Solidity 0.8.22 the counter of a simple `for` loop is incremented without an overflow check automatically, so hand-written `unchecked { ++i; }` saves nothing (measured: identical). Loops over storage arrays of unbounded length are a bigger problem than their counters: they can grow past the block gas limit and lock a function forever ([[vulnerabilities]]).

**Optimizer settings.** `optimizer_runs` tells the compiler how often you expect each function to be called: a high number produces larger code that is cheaper to run, a low number smaller code that is cheaper to deploy. The default of 200 is a middle ground; tokens that run millions of transfers often use much higher values. The newer via-IR pipeline sometimes optimizes better, at the cost of longer compiles; it is still off by default in 0.8.37.

Measure the bytes a call ships, and see when the EIP-7623 floor kicks in:

::demo[gas-optimization-calldata]

### ⑤ On an L2 the bill has two parts

On a rollup such as Base, a transaction's fee has an execution part, priced like L1 gas at the L2's gas price, and a data part that pays for posting the transaction's bytes to Ethereum ([[rollups]]):

$$
\text{fee}_{L2} = \underbrace{g \times p_{L2}}_{\text{execution}} + \underbrace{F_{L1}(\text{bytes})}_{\text{data posted to L1}}
$$

where \(g\) is the gas the transaction uses, \(p_{L2}\) the L2 gas price (about 0.006 gwei on Base in late September 2026) and \(F_{L1}\) the share of the L1 cost of the batch the transaction sits in, driven by its compressed size and the L1 blob price.

For years the rule was that on L2s "data dominates", so shaving calldata bytes mattered most. With blobs cheap that has flipped for now. On September 26, 2026, Base's total L1 costs were about $357 (of which blob fees about $14) while its users paid about $66,600 in fees: the data part was roughly half a percent of the bill. Sam's `buy()` at 91,756 gas and 0.006 gwei costs about 550 gwei, $0.0015, almost all of it execution, which means the storage optimizations of ② and ③ are the ones that matter on Base today. Calldata compression matters on L1 (16 gas per non-zero byte, 40 under the floor) and would matter again on L2s if blob space became scarce.

> [!FACT] Gas rules on the horizon (as of September 2026)
> - **Glamsterdam** (activating on Sepolia on October 6, 2026; mainnet targeted for Q4 2026 with no date) reprices state. Under EIP-8037 a new storage slot would cost \(64 \times 1{,}530 = 97{,}920\) "state gas" instead of 20,000; EIP-8038 raises cold account access from 2,600 to 3,000 and makes storage writes dearer. Both are scheduled for Glamsterdam; neither is a live rule yet.
> - If they ship as written, fresh storage becomes about 5 times more expensive relative to computation, and every technique in this lesson that avoids fresh slots (packing, bitmaps, events) gains value. The Ethereum Foundation asks teams to rerun their gas tests against the new rules on the Platåberget test network and then on Sepolia.

### ⑥ HarborPass v3, and when not to optimize

Apply the lesson to Remi's own contract. v3 keeps every rule of v2 but changes two things: the `holders` array goes (front ends rebuild the list from `PassBought` events, and the Boats allowlist will be a Merkle root computed off chain anyway, see [[build-nft]]), and the sale counter is packed with the price into one slot. As long as the price is not zero, that slot is never zero, so writing the counter is a non-zero to non-zero update, even for the first buyer:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
contract HarborPass is Ownable {
    uint256 public constant MAX_PASSES = 1000;
    uint256 public immutable saleEnds;
    uint128 public price = 0.01 ether;  // price and sold share
    uint128 public sold;                // one 32-byte slot
    mapping(address => bool) public hasPass;
    event PassBought(address indexed buyer, uint256 number);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);
    error SaleClosed();
    error WrongPrice(uint256 sent, uint256 price);
    error AlreadyHolder(address buyer);
    error TransferFailed();
    constructor() Ownable(msg.sender) {
        saleEnds = block.timestamp + 30 days;
    }
    /// @notice Buy one pass. The holder list lives in the logs.
    function buy() external payable {
        uint256 n = sold + 1;           // reads price and sold at once
        if (block.timestamp >= saleEnds || n > MAX_PASSES)
            revert SaleClosed();
        if (msg.value != price) revert WrongPrice(msg.value, price);
        if (hasPass[msg.sender]) revert AlreadyHolder(msg.sender);
        hasPass[msg.sender] = true;
        sold = uint128(n);
        emit PassBought(msg.sender, n);
    }
    /// @notice The owner sets the price for future buyers.
    function setPrice(uint128 newPrice) external onlyOwner {
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }
    /// @notice The owner withdraws all collected ETH.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        require(ok, TransferFailed());
    }
}
```

Measured for the first buyer: 70,692 gas of execution in v2, 29,575 in v3, a factor of 2.4; for the whole transaction 91,756 versus 50,639, a factor of 1.8. The rules, the events and the errors are unchanged, and the test suite from [[testing]] still applies, except for the tests that read `holders`, which is exactly the kind of trade-off a gas change must make visible.

> [!WARN] Optimizations that cost more than they save
> Every trick that removes a check or goes around the compiler moves risk onto you. `unchecked` blocks, inline assembly and hand-written math are where subtle bugs live: in May 2025, a flawed hand-written overflow check in a math library reportedly let an attacker drain about $223M from Cetus pools on Sui ([[hack-casebook]]). Optimize the hot paths that thousands of users call (`buy`, `claim`, `transfer`), keep admin functions boring, measure every change with `forge snapshot`, and never trade a safety check for a few hundred gas.

When is optimization worth it at all? Price the saving. The bitmap saves about 17,100 gas per claim: on Base at 0.006 gwei that is about 103 gwei, three hundredths of a cent per player, and about 1 dollar and 40 cents across all 5,000 claims; on Ethereum L1 at a 50-gwei peak it would be about 0.00086 ETH, some $2.30, per player (ETH at an illustrative $2,700). On a cheap L2 the strongest reasons to optimize are scale (millions of calls), fee spikes and the coming state repricing, not today's bill.

## @analogy
Think of gas as rent in a city where land is scarce. Storage is buying land: a new plot (a fresh slot) is expensive, changing what stands on a plot you already own is cheaper, and looking at your own plot for the first time today costs a trip across town (a cold read) while looking again is a glance out of the window (a warm read). Memory is a rented whiteboard, wiped every evening. Events are notices pinned to the public board at the town hall: cheap to post, visible to everyone, but your own house cannot read them.

The optimizations are the habits of a thrifty city dweller. Packing is fitting a bed, a desk and a wardrobe into one room instead of renting three. A bitmap is a single ledger page with 256 check boxes instead of a separate plot of land for every "yes". Caching is writing the address on your hand instead of walking to the registry each time. And the 21,000 base cost is the city's entry fee: no amount of thrift inside your house reduces the toll at the gate.

Where the analogy breaks: real land has a market price, while gas prices are set by protocol rules that change with upgrades, and a plan that was cheap under one rulebook (like `unchecked` loops) can be pointless under the next. Real rent is paid by the owner; here most of the rent is paid by your users, every time they call you. And a real building can be renovated; a deployed contract's layout is frozen, so the time to optimize is before deployment, with measurements, not after.

## @misconceptions
- **“Optimization makes transactions ten times cheaper.”** — It can make specific operations 4 to 27 times cheaper to *execute*. Every transaction still pays 21,000 plus calldata, so whole-transaction savings are usually 1.5 to 3 times.
- **“Smaller types like `uint8` always save gas.”** — Only when several values share a slot and are read or written together. A lone `uint8` still occupies a full slot, and the compiler adds masking operations to handle it.
- **“`unchecked { ++i; }` is a must in every loop.”** — Since Solidity 0.8.22 the compiler does this for simple `for` loops automatically; on 0.8.37 the trick saves nothing measurable.
- **“On L2s, calldata is what you pay for.”** — That was true before blobs. In September 2026 Base's L1 data costs were about half a percent of its users' fees; execution, and above all storage, dominates.
- **“Gas refunds make clearing storage free.”** — Clearing a slot refunds 4,800 gas, but refunds are capped at one fifth of the transaction's gas and paid only at the end.
- **“Moving data to events loses nothing.”** — Contracts cannot read logs. If another contract needs the data on chain, it must stay in storage.

## @takeaways
- Storage dominates: a fresh slot costs 22,100 gas, a changed slot 5,000 cold, a read 2,100 cold or 100 warm; count the slots a function touches.
- Pack fields that are used together, read constants and immutables instead of storage, cache repeated reads, and do not write unchanged values.
- A bitmap stores 256 claim flags per slot: about 5,067 gas per claim on average instead of 22,100, if the indices are dense (and, in an airdrop, committed in the Merkle leaf).
- Use `calldata` for read-only inputs, custom errors for failures, events for history that contracts never read, and transient storage for locks; measure before believing old advice.
- On Base in 2026 execution dominates the fee; the 21,000 base never shrinks; optimize hot paths with measurements, never at the price of a safety check.

## @quiz
1. A function sets a storage slot that is currently 0 (and untouched so far in the transaction) to 7. What does that `SSTORE` cost?
   - [ ] 2,900
   - [ ] 5,000
   - [x] 22,100
   - [ ] 100
   > A zero slot becoming non-zero costs 20,000, and a cold slot adds 2,100 (if the function had read it first, the 2,100 would have been paid by that read). Changing an already non-zero slot would cost 2,900 plus 2,100 when cold.
2. Why does a bitmap make 5,000 airdrop claims cheaper than `mapping(uint256 => bool)`?
   - [ ] Bits are cheaper to hash than booleans
   - [x] 256 flags share one slot, so only about one claim in 256 creates a fresh slot; the rest update a non-zero slot for 5,000 instead of 22,100
   - [ ] Bitmaps store their data in logs instead of storage
   - [ ] The compiler skips storage writes for single bits
   > The cost is per slot, not per bit. With dense indices 0–4,999, only 20 claims open a fresh slot; the other 4,980 pay the non-zero-to-non-zero price.
3. A contract's execution gas for `record()` drops from 44,417 to 1,636 after replacing a storage array with an event. How much cheaper does the whole transaction get?
   - [ ] 27 times, the same as the execution
   - [ ] Not at all, because events cost the same as storage
   - [x] About 2.9 times, because the 21,000 base cost and the calldata do not shrink
   - [ ] About 100 times, because events are free on L2s
   > \(65{,}669 / 22{,}888 \approx 2.9\). Optimization only acts on the part of the bill the code controls; the fixed per-transaction cost limits whole-transaction savings.
4. On Base in late September 2026, which change would cut the most from the fee of HarborPass's `buy()`?
   - [x] Writing fewer fresh storage slots per purchase
   - [ ] Shortening the function name to reduce calldata
   - [ ] Wrapping the loop counters in `unchecked`
   - [ ] Emitting the event before the storage writes
   > Blobs were cheap, so the L1 data part was roughly half a percent of fees on Base; the fee is mostly execution, and execution is mostly storage writes. `buy()` has no loop, and the order of the event does not change its cost.
5. Which statement about `unchecked { ++i; }` in a `for` loop compiled with Solidity 0.8.37 is correct?
   - [ ] It saves about 30 gas per iteration
   - [ ] It is required, or the loop reverts at 255 iterations
   - [x] It saves nothing measurable, because the compiler already removes the overflow check from a simple loop counter
   - [ ] It makes the loop unsafe, so the compiler rejects it
   > Since 0.8.22 the compiler skips the overflow check on the increment of a simple `for` loop counter. Measured on the compiled code, both versions cost exactly the same.

## @further
- [EIP-2929: gas cost increases for state access opcodes](https://eips.ethereum.org/EIPS/eip-2929) — where "cold" and "warm" come from.
- [EIP-3529: reduction in refunds](https://eips.ethereum.org/EIPS/eip-3529) — the refund cap of one fifth.
- [EIP-7623: increase calldata cost](https://eips.ethereum.org/EIPS/eip-7623) — the 10/40 floor for data-heavy transactions.
- [EIP-8037: state gas (scheduled for Glamsterdam)](https://eips.ethereum.org/EIPS/eip-8037) — the proposed repricing of new storage.
- [OpenZeppelin BitMaps](https://docs.openzeppelin.com/contracts/5.x/api/utils#BitMaps) — the library behind the claim bitmap.
- [Solidity docs: layout of state variables in storage](https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html) — the packing rules used in ②.

## @next
Remi now knows how to write, test, deploy and slim down a contract. Time to build the one Harbor actually needs: a token. [[erc20]] explains what a token really is (a balance mapping inside one contract, not coins in wallets), and [[build-erc20]] writes HBR from scratch, with the supply invariant from [[testing]] as its first test.
