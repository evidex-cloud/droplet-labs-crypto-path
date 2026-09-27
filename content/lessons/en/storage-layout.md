---
id: storage-layout
prereqs: evm, accounts-state, hashes
demo: storage-layout
---

# Storage: Slots, Mappings & the Price of SSTORE

## @hook
Where will Sam's HBR balance live? Not in Sam's wallet. It will sit in the HBR contract, at storage slot `0x1442…061e`, a 32-byte number that one Keccak-256 hash picks out of \(2^{256}\) possibilities. Writing that slot the first time costs 22,100 gas, more than a whole ETH transfer (21,000). This lesson shows where Solidity puts every variable, and why storage is the dearest thing a contract touches.

## @bridge
In [[evm]] we met `SLOAD` and `SSTORE`, the two opcodes that reach a contract's permanent drawers, and saw them cost anywhere from 100 to 22,100 gas. This lesson maps the drawers: how Solidity lays variables out in slots, how mappings and arrays use [[hashes]] to find theirs, how anyone can read any slot, what each write costs and why, and the special slots that proxies rely on. It builds Idea ① — state: storage *is* the part of the world state a contract owns.

## @intuition
Picture a wall of lockers, numbered from 0 upwards. Each locker holds exactly 32 bytes. The wall has \(2^{256}\) lockers, a number with 78 digits, and every contract has its own wall. All lockers start out holding zero, and a zero locker costs the network nothing to keep, because the state records only lockers that hold something.

With that many lockers, Solidity needs a rule for which variable goes where. It has two:

1. **Ordinary variables get lockers in order.** The first declared variable gets locker 0, the next locker 1, and so on. Small variables share a locker when they fit, like two shoe boxes on one shelf.
2. **Mappings compute their lockers.** A token contract can't reserve a locker for every possible holder in advance — there are \(2^{160}\) possible addresses. Instead, when it needs Sam's balance, it *hashes* Sam's address together with the mapping's own locker number, and uses the hash as the locker number. Every holder lands at a pseudo-random spot on the wall, and two holders practically never collide.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Where HBR's data sits in its 2^256 storage slots">
<text x="50" y="30" class="fx-t-b">slots 0–4: HBR's fixed variables</text>
<text x="50" y="48" class="fx-t-sm">_balances · _allowances · _totalSupply · _name · _symbol</text>
<line x1="43" y1="54" x2="43" y2="106" class="fx-line"/>
<rect x="40" y="110" width="600" height="26" rx="6" class="fx-box2"/>
<rect x="40" y="106" width="6" height="34" class="fx-fill-orange"/>
<text x="40" y="156" class="fx-t-sm fx-mono">0</text>
<text x="640" y="156" text-anchor="end" class="fx-t-sm fx-mono">2²⁵⁶ − 1</text>
<rect x="86" y="106" width="4" height="34" class="fx-fill-green"/>
<line x1="88" y1="140" x2="88" y2="176" class="fx-line-ok"/>
<text x="60" y="194" class="fx-t-ok">balances[Sam] = 2,500 HBR</text>
<text x="60" y="212" class="fx-t-sm fx-mono">slot 0x1442…061e</text>
<rect x="167" y="106" width="3" height="34" class="fx-fill-muted"/>
<line x1="168" y1="106" x2="168" y2="90" class="fx-line-muted fx-dash"/>
<text x="210" y="84" text-anchor="middle" class="fx-t-sm">a proxy's implementation slot 0x3608…</text>
<rect x="482" y="106" width="3" height="34" class="fx-fill-blue"/>
<line x1="483" y1="106" x2="483" y2="72" class="fx-line-blue"/>
<text x="483" y="66" text-anchor="middle" class="fx-t-blue">allowances[Remi][Sam] · 0xbde3…</text>
<rect x="503" y="106" width="4" height="34" class="fx-fill-green"/>
<line x1="505" y1="140" x2="505" y2="176" class="fx-line-ok"/>
<text x="640" y="194" text-anchor="end" class="fx-t-ok">balances[Remi]</text>
<text x="640" y="212" text-anchor="end" class="fx-t-sm fx-mono">slot 0xc662…9428</text>
<text x="40" y="240" class="fx-t-sm">Drawn to scale by each slot number's first byte; slots 0–4 are a speck at the far left.</text>
</svg>
<figcaption>Figure 1 · One contract's storage. The five fixed variables sit in slots 0–4. Every balance and allowance lives at a slot computed by Keccak-256, scattered across a space so large that accidental collisions never happen. The dashed mark shows where an upgradeable proxy would keep its implementation address (section ⑥).</figcaption>
</figure>

> [!REMI] Sam's balance, located
> In [[build-erc20]] Remi will build HBR on OpenZeppelin's `ERC20`, whose first state variable is `mapping(address => uint256) _balances`. So `_balances` owns slot 0, and Sam's balance sits at \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\) = `0x144221af…5fcb061e`. After the airdrop gives Sam 2,500 HBR, that slot will hold \(2{,}500 \times 10^{18}\), the 32-byte word `0x…0878678326eac900000`. Any node on Base can read it, with or without the HBR contract's cooperation.

> [!THINK] HBR's `_balances` is declared `private`. Can Mallory learn Sam's balance without calling `balanceOf`?
> Predict before you open the answer.
> ---
> Yes, and easily. `private` only stops *other contracts* from reading the variable through Solidity. The JSON-RPC call `eth_getStorageAt(HBR, 0x1442…061e)` returns the raw slot to anyone. **Nothing in contract storage is secret.**

We'll take it in six parts:

- ① Fixed variables: slots in order, packed from the right
- ② Mappings, arrays and strings: slots from Keccak-256
- ③ Reading storage from outside
- ④ What an SSTORE costs, and why
- ⑤ Transient storage: memory that lasts one transaction
- ⑥ Proxies, namespaces and the state of play (2026)

## @mechanics

### ① Fixed variables: slots in order, packed from the right

Solidity assigns state variables in **declaration order**, following a few rules:

- Each value type takes as many bytes as it needs: `bool` 1, `address` 20, `uint128` 16, `uint256` 32.
- A value that still fits into the current slot is **packed** into it, filling from the **right** (the low-order bytes) towards the left. If it doesn't fit, it starts a new slot.
- Structs, fixed arrays, mappings, dynamic arrays and strings always start a new slot, and the variable after them starts a new slot too.
- `constant` and `immutable` values take **no** storage at all: the compiler bakes them into the bytecode. That is why the escrow in [[smart-contracts]], with four immutables, uses only two slots (`state` and `deadline`).
- With inheritance, the base contracts' variables come first, in C3 linearization order ([[solidity-advanced]]).

Order matters. Here is a sketch of a pass contract, a preview of the `HarborPass` of [[solidity-basics]], declared carelessly and then sensibly:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The same variables in careless and packed order">
<text x="20" y="24" class="fx-t-b">careless order: 5 slots</text>
<text x="360" y="24" class="fx-t-b">packed order: 4 slots</text>
<text x="4" y="68" class="fx-t-sm">0</text><rect x="20" y="50" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="268" y="50" width="8" height="26" class="fx-fill-orange"/><text x="282" y="68" class="fx-t-sm">paused</text>
<text x="4" y="102" class="fx-t-sm">1</text><rect x="20" y="84" width="256" height="26" rx="3" class="fx-blue"/><text x="148" y="102" text-anchor="middle" class="fx-t-sm">sold (uint256)</text>
<text x="4" y="136" class="fx-t-sm">2</text><rect x="20" y="118" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="116" y="118" width="160" height="26" rx="3" class="fx-ok"/><text x="196" y="136" text-anchor="middle" class="fx-t-sm">owner (address)</text>
<text x="4" y="170" class="fx-t-sm">3</text><rect x="20" y="152" width="128" height="26" rx="3" class="fx-gold"/><text x="84" y="170" text-anchor="middle" class="fx-t-sm">maxSupply</text><rect x="148" y="152" width="128" height="26" rx="3" class="fx-btc"/><text x="212" y="170" text-anchor="middle" class="fx-t-sm">price</text>
<text x="4" y="204" class="fx-t-sm">4</text><rect x="20" y="186" width="256" height="26" rx="3" class="fx-box2"/><text x="148" y="204" text-anchor="middle" class="fx-t-sm">holders.length</text>
<text x="344" y="68" class="fx-t-sm">0</text><rect x="360" y="50" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="448" y="50" width="8" height="26" class="fx-fill-orange"/><rect x="456" y="50" width="160" height="26" rx="3" class="fx-ok"/><text x="536" y="68" text-anchor="middle" class="fx-t-sm">owner</text><text x="440" y="68" text-anchor="end" class="fx-t-sm">paused →</text>
<text x="344" y="102" class="fx-t-sm">1</text><rect x="360" y="84" width="128" height="26" rx="3" class="fx-gold"/><text x="424" y="102" text-anchor="middle" class="fx-t-sm">maxSupply</text><rect x="488" y="84" width="128" height="26" rx="3" class="fx-btc"/><text x="552" y="102" text-anchor="middle" class="fx-t-sm">price</text>
<text x="344" y="136" class="fx-t-sm">2</text><rect x="360" y="118" width="256" height="26" rx="3" class="fx-blue"/><text x="488" y="136" text-anchor="middle" class="fx-t-sm">sold (uint256)</text>
<text x="344" y="170" class="fx-t-sm">3</text><rect x="360" y="152" width="256" height="26" rx="3" class="fx-box2"/><text x="488" y="170" text-anchor="middle" class="fx-t-sm">holders.length</text>
<text x="20" y="236" class="fx-t-sm">One bar = one 32-byte slot (8 px per byte), filled from the right; dashed = unused.</text>
</svg>
<figcaption>Figure 2 · Same six variables, two orders. Declaring `owner` next to `paused` lets them share slot 0, and the two `uint128`s share a slot in both layouts. The packed version saves one slot, and a function that checks both `owner` and `paused` now pays one cold read (2,100 gas) instead of two.</figcaption>
</figure>

Packing is not free magic: reading a packed value costs a few extra gas to shift and mask it out of its word. It pays off when the packed variables are read or written together. The main demo shows these layouts with real 32-byte words, and HBR's actual layout as checked against the Solidity compiler:

::demo[storage-layout]

### ② Mappings, arrays and strings: slots from Keccak-256

A mapping declared at slot \(p\) reserves slot \(p\) itself (it stays empty) and stores the value for key \(k\) at:

$$
\text{slot}(k) = \text{keccak256}\big(\text{pad}_{32}(k) \,\|\, \text{pad}_{32}(p)\big)
$$

where \(\text{pad}_{32}\) left-pads a value to 32 bytes (an address gets 12 zero bytes in front), \(\|\) is concatenation, so the hash input is exactly 64 bytes, and the 32-byte hash is read as the slot number. For `string` or `bytes` keys the key itself is not padded. A mapping of mappings, such as ERC-20 allowances, simply applies the rule twice:

$$
\text{slot}(o, s) = \text{keccak256}\Big(\text{pad}_{32}(s) \,\|\, \text{keccak256}\big(\text{pad}_{32}(o) \,\|\, \text{pad}_{32}(1)\big)\Big)
$$

where \(o\) is the owner, \(s\) the spender and 1 is `_allowances`' slot in OpenZeppelin's `ERC20`.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="How Sam's balance slot is derived">
<defs><marker id="storage-layout-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="16" width="318" height="50" rx="8" class="fx-hl"/><text x="175" y="36" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000 427a…9081</text><text x="175" y="56" text-anchor="middle" class="fx-t-sm">pad(k): Sam's address, 12 zero bytes in front</text>
<text x="340" y="46" class="fx-t-b">‖</text>
<rect x="352" y="16" width="312" height="50" rx="8" class="fx-blue"/><text x="508" y="36" text-anchor="middle" class="fx-t-sm fx-mono">0000 … 0000 (32 bytes)</text><text x="508" y="56" text-anchor="middle" class="fx-t-sm">pad(p): slot 0, where _balances is declared</text>
<line x1="340" y1="66" x2="340" y2="92" class="fx-line" marker-end="url(#storage-layout-ah)"/>
<rect x="250" y="96" width="180" height="32" rx="8" class="fx-box2"/><text x="340" y="117" text-anchor="middle" class="fx-t-b">keccak256 (64 bytes in)</text>
<line x1="340" y1="128" x2="340" y2="154" class="fx-line" marker-end="url(#storage-layout-ah)"/>
<rect x="120" y="158" width="440" height="30" rx="8" class="fx-ok"/><text x="340" y="178" text-anchor="middle" class="fx-t fx-mono">slot 0x144221af…5fcb061e</text>
<text x="340" y="212" text-anchor="middle" class="fx-t-sm">value stored there after the airdrop: 0x…0878678326eac900000 = 2,500 × 10¹⁸</text>
</svg>
<figcaption>Figure 3 · Locating Sam's HBR balance. Change one character of the address and the slot jumps to an unrelated place — the avalanche effect of [[hashes]] at work.</figcaption>
</figure>

> [!EXAMPLE] Three slots, computed with the engine
> - `_balances[Sam]` with \(p = 0\): `0x144221af5c17a55b711cdf1309379691ece3c42629e0fdd03a181af55fcb061e`.
> - `_balances[Remi]`: `0xc6626a79…bf809428` — nothing like Sam's, though both addresses are 20 bytes.
> - `_allowances[Remi][Sam]` with \(p = 1\): `0xbde372b5…5f037426`.
>
> Could Mallory choose an address whose balance slot equals, say, slot 2 (`_totalSupply`)? That would mean finding a Keccak-256 input with a chosen output, a preimage, which takes about \(2^{256}\) tries. Mapping slots are safe because the hash is.

**Dynamic arrays** (`T[]`) keep their length in their own slot \(p\) and their elements, one after another, starting at a hashed position:

$$
\text{slot}(i) = \text{keccak256}\big(\text{pad}_{32}(p)\big) + i
$$

where \(i\) is the element index (for 32-byte elements; smaller elements pack several per slot) and the addition is modulo \(2^{256}\). In the packed pass sketch, `holders` sits at \(p = 3\), so `holders[0]` lives at `keccak256(pad(3))` and each later element one slot further on.

**Strings and `bytes`** have two forms. A short one (31 bytes or fewer) lives entirely in its slot: data on the left, and \(2 \times \text{length}\) in the last byte. HBR's name "Harbor" (6 bytes) is the word `0x486172626f72…0c`, because \(0\text{x}0c = 12 = 2 \times 6\). A longer one stores \(2 \times \text{length} + 1\) in the slot (an odd number flags the long form) and the data from `keccak256(pad(p))` onward.

### ③ Reading storage from outside

Because layout is deterministic, you don't need the contract's help to read its state. Every Ethereum node answers the JSON-RPC method `eth_getStorageAt(address, slot, block)`, and Foundry's `cast` wraps it:

```bash
SLOT=$(cast index address 0x427a866721a296fC49F98F137FD6a46B36Ba9081 0)
cast storage $HBR $SLOT --rpc-url $RPC
cast storage $HBR 3 --rpc-url $RPC
forge inspect HarborToken storageLayout
```

The first line computes Sam's balance slot (`cast index` is exactly the mapping formula above). The second reads the raw 32-byte value there. The third reads slot 3, the short string "Harbor". The last prints the compiler's own layout table for a contract in your project. `$HBR` and `$RPC` are placeholders: HBR is deployed in [[deploy-token]].

Two consequences follow. Nothing on-chain is private: a sealed-bid auction that stores bids in plain form leaks them instantly, and so does a game that stores the answer to a riddle. And light clients can *verify* a slot without trusting the RPC server: `eth_getProof` returns a Merkle proof from the slot up to the block's state root ([[nodes-clients]]).

### ④ What an SSTORE costs, and why

Storage is priced for the burden it puts on every node. An entry, once created, must be kept by every full node, possibly forever. Reading it from disk is slow the first time and fast once it is cached. So the price of one `SSTORE` depends on three values of the slot — its **original** value \(o\) at the start of the transaction, its **current** value \(c\) just before this write, and the **new** value \(v\) — and on whether this is the first touch of the slot in the transaction:

$$
\begin{aligned}
\text{SSTORE}(o, c, v) = {}& 2{,}100 \cdot [\text{cold}] \\
&+ \begin{cases}
100 & v = c \ \text{ or } \ c \ne o \\
20{,}000 & o = c = 0,\ v \ne 0 \\
2{,}900 & o = c \ne 0,\ v \ne c
\end{cases}
\end{aligned}
$$

where \([\text{cold}]\) is 1 if the slot has not been accessed yet in this transaction (EIP-2929) and 0 otherwise, the 100-gas row covers "no change" and "already written in this transaction" (the slot is *dirty*, and its extra cost was paid by the first write), 20,000 is the price of creating a new state entry, and 2,900 is the price of changing an existing one (EIP-2200 with EIP-2929). Some writes also earn a **refund** (EIP-3529): clearing a slot that was non-zero at the start (\(o \ne 0,\ v = 0\)) earns 4,800, and restoring a slot to its original value within the same transaction earns back 19,900 (if \(o = 0\)) or 2,800 (if \(o \ne 0\)). Refunds are paid at the end of the transaction and capped:

$$
r_{\text{applied}} = \min\!\left(r,\ \left\lfloor \frac{g_{\text{used}}}{5} \right\rfloor\right)
$$

where \(r\) is the refund counter and \(g_{\text{used}}\) the transaction's gas before refunds. For example, a transaction using 31,000 gas with a 19,900 refund gets back only \(\lfloor 31{,}000/5 \rfloor = 6{,}200\). The cap exists because refunds used to be gamed: people filled slots when gas was cheap and cleared them for refunds when it was dear. EIP-3529 (2021) cut the refunds and capped them to stop that.

Measure every case yourself — each number comes from actually running the write through the teaching EVM:

::demo[storage-layout-sstore]

> [!EXAMPLE] Why a token's first transfer to someone costs more
> In the course's mini token, Remi sends 250 units to Sam. The first time, Sam's slot goes from 0 to 250: the recipient's write costs 20,000 and the whole call costs 29,127 gas (50,699 for the transaction). Send another 250 in a new transaction and Sam's slot goes from 250 to 500, which costs only 2,900: the call costs 12,027 gas (33,599 for the transaction). **Paying someone who has never held the token costs 17,100 gas more.** Airdrops and token launches feel this at scale ([[gas-optimization]] shows the bitmap trick that softens it).

One more rule, inherited from 2019 (EIP-2200): an `SSTORE` fails if 2,300 gas or less is left. That makes it impossible to write storage inside the 2,300-gas stipend that Solidity's `transfer` and `send` forward. For years this was used as a crude re-entrancy guard, and it is also why the Glamsterdam repricing warns about contracts that hard-code gas.

### ⑤ Transient storage: memory that lasts one transaction

Some values only need to live for one transaction. A re-entrancy lock ("am I already inside this function?") is the classic case, and so are intermediate balances in a multi-step swap. Writing them to real storage and clearing them afterwards is wasteful. **Transient storage** (EIP-1153, live since the Dencun upgrade in March 2024) gives each contract a second set of slots, read with `TLOAD` and written with `TSTORE` at 100 gas each, which the protocol wipes when the transaction ends. Solidity has supported `transient` state variables of value types since 0.8.28:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title HarborLock: a re-entrancy lock in transient storage
contract HarborLock {
    bool transient locked; // wiped at the end of every transaction
    uint256 public claims;  // ordinary storage, slot 0

    error Reentered();

    modifier nonReentrant() {
        if (locked) revert Reentered();
        locked = true;
        _;
        locked = false;
    }

    /// @notice Example entry point protected by the lock.
    function claim() external nonReentrant {
        claims += 1;
    }
}
```

Measured in the teaching EVM, a lock kept in ordinary storage (read the flag, set it from 1 to 2, reset it to 1) costs 5,114 gas, of which 2,800 is refunded at the end. The same lock in transient storage costs 313 gas. Note that `locked` takes no storage slot: `claims` is slot 0. OpenZeppelin ships this pattern as `ReentrancyGuardTransient` (since 5.1). One subtlety: transient values survive *across calls within the same transaction*, so a contract must reset them itself, as the modifier does, or a later call in the same transaction will see stale values.

### ⑥ Proxies, namespaces and the state of play (2026)

An upgradeable proxy ([[deploy-upgrade]]) keeps the state but borrows its code from a separate logic contract through `DELEGATECALL` ([[evm]]). So the logic contract's layout is applied to the *proxy's* storage, and two things can collide:

1. **The proxy's own bookkeeping.** The proxy must store the logic contract's address somewhere. If it used slot 0, the logic contract's first variable would overwrite it. **EIP-1967** fixes this by using a slot no layout can ever reach: \(\text{keccak256}(\allowbreak \texttt{"eip1967.proxy.implementation"})\allowbreak  - 1\) = `0x360894a1…3d382bbc`. The "−1" makes the slot number something that is not the output of any known hash input, so no mapping key can be crafted to land there.
2. **Old and new versions.** Version 2 of a contract must keep version 1's layout and only **append** new variables.

> [!WARN] Insert one variable, lose the contract
> Suppose `HarborPass` v1 declares `address owner` (slot 0, bytes 0–19 from the right) and `uint256 price` (slot 1), and a careless v2 inserts `bool paused` at the *top*. v2's layout puts `paused` in byte 0 of slot 0 and `owner` in bytes 1–20 — the very slot where v1 stored Remi's address. After the upgrade, `paused` reads `0xd8`, the last byte of Remi's address, so the contract believes it is paused. `owner` reads the address shifted by one byte, `0x00F4fc10…11200F`, an address nobody controls, so no one can unpause it. The data on-chain didn't move; the code's map of it did. This is why OpenZeppelin's upgrade plugins refuse unsafe layout changes and why audits compare storage layouts line by line ([[audits]]).

OpenZeppelin 5's upgradeable contracts go further with **ERC-7201 namespaced storage**: each module keeps its variables in a struct placed at \(\text{keccak256}\big(\text{pad}(\text{keccak256}(\text{id}) - 1)\big)\), with the last byte cleared. For the id `openzeppelin.storage.ERC20` that is `0x52c63247…20bace00`. Modules can then be added or reordered without any collision. Solidity 0.8.35 added a built-in `erc7201(...)` function to compute these slots.

> [!FACT] Storage in September 2026
> - **Current prices** (Fusaka rules): cold slot access 2,100; warm 100; creating a slot 20,000; updating 2,900; clearing refund 4,800; refunds capped at one fifth of the transaction's gas.
> - **Glamsterdam would reprice storage sharply.** EIP-8037 introduces "state gas": at 1,530 gas per state byte, a new 64-byte slot would cost \(64 \times 1{,}530 = 97{,}920\) state gas, against 20,000 today. EIP-8038 raises the write component of an update (today 2,800 of the 2,900) to 10,000. Cold `SLOAD` stays 2,100 and warm access 100. Glamsterdam is scheduled for Sepolia on October 6, 2026, with mainnet targeted for Q4 2026 and no date set, so none of this is live.
> - **Why the push**: an Ethereum Foundation team found about 80% of state untouched for more than a year (December 2025). Long-term plans move the state to a binary tree (EIP-7864, draft) and towards stateless validation. Glamsterdam's block-level access lists (EIP-7928) will record every slot a block touches, so clients can load them in parallel.

## @analogy
Think of a vast warehouse with numbered pallets, one warehouse per company. The company's fixed records — the owner's name, the price list — go on pallets 0, 1, 2 in the order the company registered them, and small items share a pallet when they fit. Customer accounts can't be pre-assigned, because there could be billions of customers. So the warehouse uses a rule: run the customer's ID and the ledger's pallet number through a fixed shredder-and-stamp machine (Keccak-256), and store that customer's balance on the pallet whose number comes out. Anyone with the same machine can find any customer's pallet without asking the company.

The warehouse's pricing follows its costs. Walking to a pallet for the first time in a shift is slow (cold), and looking again is quick (warm). Putting something on an *empty* pallet is dear, because the warehouse must keep that pallet forever, in every branch worldwide. Changing what's on an occupied pallet is cheaper. Emptying one earns a small rebate, capped so nobody can profit from the game. There is also a whiteboard by the door, erased at the end of every shift (transient storage), for notes that don't need a pallet.

Where the analogy breaks: a real warehouse is private and its staff can refuse to show you a pallet, while every pallet in an Ethereum contract is visible to anyone, forever. And a real warehouse can quietly move pallets around, whereas a contract's pallet numbers are fixed by its code. When the code is upgraded, the goods stay where they are and only the map changes, which is exactly how storage collisions happen.

## @misconceptions
- **“Token balances are stored in your wallet.”** — They are entries in the token contract's storage, at slots computed from your address. Your wallet only reads them.
- **“`private` variables are hidden.”** — `private` restricts other contracts, not people. `eth_getStorageAt` or `cast storage` reads any slot.
- **“A mapping stores its keys, so you can list all holders.”** — A mapping stores only values at hashed slots; the keys are not recorded. Lists of holders come from events ([[events-logs]]) or separate arrays.
- **“Deleting data refunds most of what storing it cost.”** — Clearing a slot refunds 4,800 against 20,000 (22,100 cold) for creating it, and refunds are capped at one fifth of the transaction's gas.
- **“Packing variables always saves gas.”** — It saves slots and helps when packed values are used together; reading one packed value costs a few extra gas to mask it out.
- **“Upgrades can reorganise storage freely.”** — New versions must keep the old layout and append only. Reordering or inserting shifts every later variable onto the wrong data.

## @takeaways
- Every contract has \(2^{256}\) slots of 32 bytes; fixed variables take slots 0, 1, 2… in declaration order, packing small types from the right.
- A mapping at slot \(p\) keeps the value for key \(k\) at \(\text{keccak256}(\text{pad}(k) \,\|\, \text{pad}(p))\); dynamic arrays start at \(\text{keccak256}(\text{pad}(p))\).
- All storage is public and can be read directly with `eth_getStorageAt` or `cast storage`, and proven against the state root.
- An `SSTORE` costs 2,100 more when cold, and 20,000 to create a new entry, 2,900 to update one, or 100 if the slot was already written; refunds (4,800, 2,800, 19,900) are capped at one fifth of the transaction's gas.
- Transient storage (EIP-1153) gives 100-gas slots that vanish at the end of the transaction — ideal for locks.
- Proxies avoid collisions with EIP-1967 and ERC-7201 slots, and upgrades must only append variables; Glamsterdam's storage repricing is scheduled but not live (Sept 2026).

## @quiz
1. A contract declares `uint128 a; uint256 b; uint128 c;`. How many slots do these use, and how can you save one?
   - [ ] One slot; the compiler reorders variables automatically
   - [x] Three slots; declaring `a` and `c` next to each other lets them share one, for two in total
   - [ ] Two slots; `a` and `c` are always packed, whatever the order
   - [ ] Four slots; every `uint128` needs a full slot and padding
   > Solidity never reorders variables. `a` (16 bytes) is in slot 0, `b` (32 bytes) doesn't fit next to it and takes slot 1, and `c` starts slot 2. Written as `a, c, b`, the two 16-byte values share slot 0 and `b` takes slot 1.
2. HBR uses OpenZeppelin's `ERC20`, where `_balances` is the first state variable. In which slot is Sam's balance?
   - [ ] Slot 0
   - [ ] The slot whose number is Sam's address
   - [ ] \(\text{keccak256}(\text{Sam})\), the hash of the address alone
   - [x] \(\text{keccak256}(\text{pad}_{32}(\text{Sam}) \,\|\, \text{pad}_{32}(0))\)
   > Slot 0 is the mapping's own slot and stays empty. Each value lives at the hash of the padded key concatenated with the padded slot number: `0x1442…061e` for Sam. Including \(p\) keeps two mappings with the same keys apart.
3. A slot holds 0 at the start of a transaction, and this is the transaction's first access to it. The contract writes 7 there. What does this `SSTORE` cost?
   - [x] 22,100 gas: 2,100 for the cold access plus 20,000 to create a new entry
   - [ ] 2,900 gas, the price of any update
   - [ ] 100 gas, because 7 is a small number
   - [ ] 5,000 gas: 2,100 cold plus 2,900 update
   > The size of the number doesn't matter, only zero vs non-zero does. Going from 0 to non-zero creates state that every node must keep, so it costs 20,000, plus 2,100 for the first (cold) touch. 5,000 would be the price of changing an existing non-zero value.
4. Why can't you earn gas by filling slots when gas is cheap and clearing them later for refunds?
   - [ ] Clearing a slot is forbidden once it has been written
   - [ ] Refunds are paid in a different token
   - [x] Clearing refunds only 4,800 against the 20,000 it cost to create, and refunds are capped at one fifth of the transaction's gas
   - [ ] Refunds only apply to transient storage
   > EIP-3529 (2021) cut refunds and capped them at \(\lfloor g_{\text{used}}/5 \rfloor\) precisely because refunds had been gamed this way. For example, 31,000 gas used with a 19,900 refund gets back only 6,200.
5. What happens to a contract's transient storage when the transaction ends?
   - [ ] It is copied into ordinary storage
   - [x] It is wiped, so the next transaction sees zeros
   - [ ] It stays until the contract clears it
   - [ ] It is kept for 18 days, like blobs
   > `TSTORE` values last exactly one transaction (EIP-1153). Within the transaction they do survive across calls, which is why a lock must be reset by the code, but the next transaction always starts from zero.
6. A proxy's logic is upgraded from v1 (`owner`, `price`) to a v2 that adds `bool paused` *before* `owner`. What goes wrong?
   - [ ] Nothing: the proxy migrates the data automatically
   - [ ] The upgrade transaction reverts
   - [ ] Only `paused` starts at a wrong value; `owner` is unaffected
   - [x] v2 reads v1's data through a shifted map: `paused` and `owner` are both carved out of the slot that held the old owner's address
   > Storage doesn't move during an upgrade; only the code's map changes. Here `paused` reads the last byte of Remi's address (non-zero, so "paused") and `owner` reads a one-byte-shifted address nobody controls. Upgrades must append only, and proxies keep their own address in an EIP-1967 slot so the logic can't overwrite it.

## @further
- [Layout of state variables in storage (Solidity docs)](https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html) — the exact packing, mapping, array and string rules.
- [EIP-2929: gas cost increases for state access](https://eips.ethereum.org/EIPS/eip-2929) — where cold (2,100) and warm (100) come from.
- [EIP-3529: reduction in refunds](https://eips.ethereum.org/EIPS/eip-3529) — why refunds are capped at one fifth.
- [EIP-1153: transient storage opcodes](https://eips.ethereum.org/EIPS/eip-1153) — `TLOAD`/`TSTORE`, live since Dencun.
- [EIP-1967: proxy storage slots](https://eips.ethereum.org/EIPS/eip-1967) and [ERC-7201: namespaced storage layout](https://eips.ethereum.org/EIPS/eip-7201) — the special slots behind upgradeable contracts.
- [EIP-8037: state creation gas cost increase](https://eips.ethereum.org/EIPS/eip-8037) — Glamsterdam's proposed repricing (not live as of Sept 2026).

## @next
We know where Sam's balance sits. But how does a call tell the contract *which* balance to change, and by how much? Every call arrives as a string of bytes like Sam's 68-byte payment. [[abi-calldata]] shows how those bytes are built and decoded.
