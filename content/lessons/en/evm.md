---
id: evm
prereqs: smart-contracts, gas-eip1559
demo: evm
---

# The EVM: A Stack Machine for the World

## @hook
Every node on Ethereum hides the same small machine. It has a stack of 256-bit numbers, a scratch pad, a set of permanent drawers and a gas meter, and it chews through bytecode one byte at a time. Learn its instructions and no contract is a black box any more: you can watch, step by step, what Sam's call really does.

## @bridge
[[smart-contracts]] treated a contract as a sealed box that every node runs identically. This lesson opens the box: the **Ethereum Virtual Machine (EVM)**, the interpreter inside every execution client that turns bytecode into state changes and charges gas for each step. It builds Idea ① — state: the EVM *is* the rulebook \(\Upsilon\) that maps a state and a transaction to the next state. Where values are kept ([[storage-layout]]) and how inputs are packed ([[abi-calldata]]) come next.

## @intuition
Start with a school calculator of the old "reverse Polish" kind. Instead of typing `2 + 3 =`, you type `2 ENTER 3 +`. The calculator keeps a **stack** of numbers, like a stack of plates. Typing a number puts a plate on top; pressing `+` takes the top two plates off, adds them and puts the result back.

The EVM works exactly like that. Here is a complete 11-byte program:

```text
60 02   PUSH1 2     stack: 2
60 03   PUSH1 3     stack: 2, 3
01      ADD         stack: 5
5f 52   PUSH0 MSTORE        write 5 into memory at byte 0
60 20 5f f3   PUSH1 32 PUSH0 RETURN   return those 32 bytes
```

Each instruction is one byte called an **opcode**; `PUSH1` is followed by one byte of data. The machine reads the code from byte 0, keeps its place in a **program counter** (PC), and does what each byte says. This run takes 8 steps and costs 22 gas. That's all a contract is underneath the Solidity: a long string of bytes like these.

Why such a primitive design? Because **thousands of independent clients, written in Go, Rust, C#, Java and more, must agree on every single step**. A stack machine with about 150 simple instructions is easy to specify exactly and easy to implement identically. Why 256-bit numbers? Because Ethereum's building blocks are that size: a Keccak-256 hash is 256 bits, secp256k1 keys and signatures are made of 256-bit numbers, and one word can hold an address, a token amount or a hash.

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="The parts of the EVM">
<rect x="16" y="36" width="170" height="226" rx="10" class="fx-box2"/>
<text x="101" y="58" text-anchor="middle" class="fx-t-b">code (read-only)</text>
<text x="28" y="86" class="fx-t fx-mono">00 PUSH1 0x02</text>
<text x="28" y="108" class="fx-t fx-mono">02 PUSH1 0x03</text>
<rect x="22" y="115" width="158" height="22" rx="4" class="fx-hl"/>
<text x="28" y="131" class="fx-t fx-mono">04 ADD</text>
<text x="28" y="154" class="fx-t fx-mono">05 PUSH0</text>
<text x="28" y="176" class="fx-t fx-mono">06 MSTORE …</text>
<text x="28" y="214" class="fx-t-sm">program counter = 4:</text>
<text x="28" y="232" class="fx-t-sm">the current instruction</text>
<rect x="198" y="36" width="150" height="226" rx="10" class="fx-box"/>
<text x="273" y="58" text-anchor="middle" class="fx-t-b">stack</text>
<rect x="212" y="72" width="122" height="26" rx="4" class="fx-hl"/><text x="273" y="90" text-anchor="middle" class="fx-t fx-mono">0x03 ← top</text>
<rect x="212" y="102" width="122" height="26" rx="4" class="fx-box2"/><text x="273" y="120" text-anchor="middle" class="fx-t fx-mono">0x02</text>
<rect x="212" y="132" width="122" height="26" rx="4" class="fx-box fx-dash"/>
<rect x="212" y="162" width="122" height="26" rx="4" class="fx-box fx-dash"/>
<text x="273" y="220" text-anchor="middle" class="fx-t-sm">≤ 1,024 items,</text>
<text x="273" y="238" text-anchor="middle" class="fx-t-sm">256 bits each</text>
<rect x="362" y="36" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="53" class="fx-t-b">calldata — the input, read-only</text><text x="374" y="69" class="fx-t-sm">CALLDATALOAD · CALLDATASIZE · CALLDATACOPY</text>
<rect x="362" y="82" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="99" class="fx-t-b">memory — scratch bytes for this call</text><text x="374" y="115" class="fx-t-sm">MLOAD · MSTORE · grows in 32-byte words</text>
<rect x="362" y="128" width="302" height="40" rx="8" class="fx-area-hl"/><text x="374" y="145" class="fx-t-b">storage — 2²⁵⁶ slots, kept forever</text><text x="374" y="161" class="fx-t-sm">SLOAD · SSTORE · the contract's own drawers</text>
<rect x="362" y="174" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="191" class="fx-t-b">transient storage — wiped after the tx</text><text x="374" y="207" class="fx-t-sm">TLOAD · TSTORE (EIP-1153, 2024)</text>
<rect x="362" y="220" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="237" class="fx-t-b">return data — the answer</text><text x="374" y="253" class="fx-t-sm">RETURN (success) · REVERT (undo + reason)</text>
<rect x="16" y="272" width="648" height="30" rx="8" class="fx-btc"/><text x="340" y="292" text-anchor="middle" class="fx-t-b">gas meter: each instruction pays first; at zero the call halts and is undone</text>
</svg>
<figcaption>Figure 1 · The EVM's parts. Only the stack is used for arithmetic; the other areas are reached through dedicated opcodes. Memory vanishes when the call ends, transient storage when the transaction ends, and storage stays until code changes it.</figcaption>
</figure>

The machine has a strict budget. Before each instruction runs, its price in **gas** is taken from the transaction's allowance ([[gas-eip1559]]). Simple arithmetic costs 2–5 gas, touching storage costs thousands. If the gas runs out, the machine stops, every change of the call is undone, and the gas is gone. This is what makes the EVM safe to run on strangers' code: a program with an endless loop can't stall the network. It just runs out of money.

> [!REMI] Where a token transfer's gas goes
> Before Remi writes HBR in Solidity, the course's traced EVM runs a hand-written 206-byte mini token: Remi sends 250 units to Sam. The run takes **66 instructions and 29,127 gas**. Of that, **27,100 gas (93%) is four storage accesses**: two cold reads of 2,100 each, updating Remi's balance for 2,900, and creating Sam's balance for 20,000. The `Transfer` event costs 1,756 gas. Hashing, comparing and shuffling the stack — the part that looks like "the program" — costs under 300 gas.

We'll take it in six parts:

- ① The machine: words, stack, memory, storage, calldata
- ② A traced run: from 2 + 3 to a function dispatcher
- ③ Gas: a price for every step, and why memory gets dear
- ④ Calls between contracts, and the precompiles
- ⑤ One EVM, many chains
- ⑥ State of play (2026): what changed and what didn't

## @mechanics

### ① The machine: words, stack, memory, storage, calldata

Everything the EVM computes with is a **word** of 256 bits (32 bytes), read as an unsigned integer:

$$
0 \le x < 2^{256}, \qquad (a + b) \bmod 2^{256}, \qquad 0 - 1 = 2^{256} - 1
$$

where \(x\) is any value on the stack and the arithmetic opcodes wrap around modulo \(2^{256}\), like a car's odometer. So `PUSH1 3 PUSH1 2 SUB` (compute \(2 - 3\)) leaves `0xfff…fff` — the largest possible word — not \(-1\). The EVM doesn't care. Solidity since version 0.8 adds its own checks and reverts with a `Panic(0x11)` error instead ([[abi-calldata]] decodes it). Signed opcodes (`SDIV`, `SLT`, `SAR`) read the same bits as two's-complement numbers.

The five data areas behave very differently:

| Area | Holds | Lifetime | Typical cost |
|---|---|---|---|
| Stack | ≤ 1,024 words | one call | 2–5 gas per operation |
| Memory | a byte array | one call | 3 gas per word + a quadratic term |
| Storage | \(2^{256}\) slots of 32 bytes per contract | permanent | 100–22,100 gas per access |
| Transient storage | slots like storage | one transaction | 100 gas |
| Calldata | the input bytes | read-only | paid when the transaction is sent |

Two quirks matter in practice. First, `DUP1`–`DUP16` and `SWAP1`–`SWAP16` can only reach the top 16 stack items. That is where Solidity's infamous "stack too deep" compiler error comes from. Second, **there are no registers and no heap**: anything bigger than a word lives in memory, and anything that must survive the call lives in storage. [[storage-layout]] is entirely about the second rule.

Try the machine yourself. Type a few mnemonics, or pick an example, and watch the bytecode, the steps and the stack:

::demo[evm-asm]

### ② A traced run: from 2 + 3 to a function dispatcher

The stepper below runs the course's six teaching programs through a real EVM interpreter and shows the stack, memory, storage and gas after every instruction. Start with `add`, then `loopSum`, then `counter`:

::demo[evm]

**Loops are jumps.** `loopSum` adds \(1 + 2 + \dots + n\), with \(n\) read from the calldata. It uses `JUMPI` (jump if the top-but-one item is not zero) to leave the loop and `JUMP` to go back. A jump may only land on a `JUMPDEST` byte, and only on one that is a real instruction, not a `0x5b` that happens to sit inside `PUSH` data. Clients check this in advance ("jumpdest analysis"), and a bad jump halts the call. Every trip round the loop runs the same 14 instructions, so the engine's measurements fit a straight line:

$$
g_{\text{loop}}(n) = 43 + 52\,n
$$

where \(n\) is the number of iterations, 52 is the gas of one iteration (`JUMPI` 10, `JUMP` 8, `JUMPDEST` 1 and eleven 3-gas instructions such as `DUP1`, `ADD` and `SWAP1`), and 43 is the fixed part: reading the input, the final test and returning the result. Check it: \(n = 10\) gives \(43 + 520 = 563\) gas and returns 55; \(n = 100\) gives \(5{,}243\) gas.

> [!THINK] Since Fusaka, one transaction may use at most \(2^{24} = 16{,}777{,}216\) gas. What is the largest \(n\) that `loopSum` can handle in a single transaction?
> Predict the order of magnitude first.
> ---
> About 322,000. The transaction itself costs 21,000 plus 164 for its 32-byte input, leaving \(16{,}777{,}216 - 21{,}164 = 16{,}756{,}052\) gas for execution, so \(n \le (16{,}756{,}052 - 43)/52\), which gives 322,230. Ask for 400,000 and the machine runs out of gas partway, undoes everything and keeps the fee. **Gas turns "will this program ever stop?" into "can you pay for it?"** — a question every node can answer.

**Functions are a jump table.** The EVM knows nothing about functions. A contract's bytecode begins with a **dispatcher**: it reads the first 4 bytes of the calldata — the **function selector**, explained in [[abi-calldata]] — and compares them with each function it knows. The `counter` program has exactly the shape Solidity generates:

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="A function dispatcher">
<defs><marker id="evm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="12" y="24" width="140" height="56" rx="8" class="fx-box2"/><text x="82" y="46" text-anchor="middle" class="fx-t-b">calldata</text><text x="82" y="66" text-anchor="middle" class="fx-t fx-mono">d09de08a</text>
<line x1="152" y1="52" x2="182" y2="52" class="fx-line" marker-end="url(#evm-ah)"/>
<rect x="186" y="24" width="150" height="56" rx="8" class="fx-box"/><text x="261" y="46" text-anchor="middle" class="fx-t-b">selector =</text><text x="261" y="66" text-anchor="middle" class="fx-t-sm">CALLDATALOAD(0) ≫ 224</text>
<line x1="336" y1="52" x2="366" y2="52" class="fx-line" marker-end="url(#evm-ah)"/>
<rect x="370" y="24" width="140" height="56" rx="8" class="fx-hl"/><text x="440" y="46" text-anchor="middle" class="fx-t-b">= d09de08a ?</text><text x="440" y="66" text-anchor="middle" class="fx-t-sm">increment()</text>
<line x1="510" y1="52" x2="536" y2="52" class="fx-line-ok" marker-end="url(#evm-ah)"/><text x="523" y="44" text-anchor="middle" class="fx-t-ok">yes</text>
<rect x="540" y="24" width="128" height="56" rx="8" class="fx-ok"/><text x="604" y="46" text-anchor="middle" class="fx-t-b">JUMP 0x1e</text><text x="604" y="66" text-anchor="middle" class="fx-t-sm">22,144 gas</text>
<line x1="440" y1="80" x2="440" y2="112" class="fx-line-bad" marker-end="url(#evm-ah)"/><text x="448" y="100" class="fx-t-bad">no</text>
<rect x="370" y="116" width="140" height="56" rx="8" class="fx-hl"/><text x="440" y="138" text-anchor="middle" class="fx-t-b">= 06661abd ?</text><text x="440" y="158" text-anchor="middle" class="fx-t-sm">count()</text>
<line x1="510" y1="144" x2="536" y2="144" class="fx-line-ok" marker-end="url(#evm-ah)"/><text x="523" y="136" text-anchor="middle" class="fx-t-ok">yes</text>
<rect x="540" y="116" width="128" height="56" rx="8" class="fx-ok"/><text x="604" y="138" text-anchor="middle" class="fx-t-b">JUMP 0x27</text><text x="604" y="158" text-anchor="middle" class="fx-t-sm">2,171 gas</text>
<line x1="440" y1="172" x2="440" y2="204" class="fx-line-bad" marker-end="url(#evm-ah)"/><text x="448" y="192" class="fx-t-bad">no</text>
<rect x="370" y="208" width="140" height="44" rx="8" class="fx-bad"/><text x="440" y="235" text-anchor="middle" class="fx-t-b">REVERT</text>
<text x="524" y="226" class="fx-t-sm">unknown function:</text><text x="524" y="244" class="fx-t-sm">59 gas, no changes</text>
<text x="12" y="120" class="fx-t-sm">Each test is</text><text x="12" y="138" class="fx-t-sm fx-mono">DUP1 PUSH4 sel EQ</text><text x="12" y="156" class="fx-t-sm fx-mono">PUSH2 dest JUMPI</text><text x="12" y="184" class="fx-t-sm">— 22 gas and 11 bytes</text><text x="12" y="202" class="fx-t-sm">per function checked</text>
</svg>
<figcaption>Figure 2 · The dispatcher of the 48-byte `counter` contract, with the exact jump targets and gas of each path as measured by the engine. Solidity emits the same pattern; for contracts with many functions it may split the comparisons into a binary search to save gas.</figcaption>
</figure>

Note what the dispatcher does *not* do: it never sees a function name. If two different signatures shared a selector, the contract could not tell them apart — a real risk that [[abi-calldata]] measures.

### ③ Gas: a price for every step, and why memory gets dear

Prices follow one principle: **charge for what the whole network must spend**. Arithmetic costs 3–5 gas (`ADD` 3, `MUL` 5, `PUSH0` 2); hashing costs 30 plus 6 per word; reading storage costs 2,100 the first time in a transaction ("cold", because a node may have to fetch it from disk) and 100 after that ("warm"); creating a new storage entry costs 20,000 because every node keeps it forever. An event costs \(375 + 375\,t + 8\,\ell\) for \(t\) topics and \(\ell\) data bytes ([[events-logs]]). Deploying a contract costs 32,000 plus 200 gas per byte of code.

Memory is cheap to start but grows expensive. It is charged when it grows, by the total number of 32-byte words \(a\) touched so far:

$$
C_{\text{mem}}(a) = 3a + \left\lfloor \frac{a^{2}}{512} \right\rfloor
$$

where \(a\) is the memory size in 32-byte words (the highest byte touched, rounded up), \(3a\) is a linear charge of 3 gas per word, and \(\lfloor a^2/512 \rfloor\) is a quadratic term that is negligible for small memory and dominant for large memory. An instruction that makes memory grow from \(a_0\) to \(a_1\) words pays \(C_{\text{mem}}(a_1) - C_{\text{mem}}(a_0)\).

> [!EXAMPLE] Kilobytes are cheap, megabytes are not
> 1 KiB is \(a = 32\) words: \(3 \times 32 + \lfloor 1{,}024/512 \rfloor = 96 + 2 = 98\) gas. 32 KiB is \(a = 1{,}024\): \(3{,}072 + 2{,}048 = 5{,}120\) gas — 32 times the memory, 52 times the price. 1 MiB is \(a = 32{,}768\): \(98{,}304 + 2{,}097{,}152 = 2{,}195{,}456\) gas, 95% of it the quadratic term. With the per-transaction cap of \(2^{24}\) gas, one transaction can never touch more than about 2.8 MiB of memory.

::demo[evm-memory]

**Two ways to stop.** `RETURN` and `REVERT` end a call cleanly. Both hand back a slice of memory, and both refund the gas the call did not use. `REVERT` additionally undoes every state change the call made, and its return data usually carries an error message. Everything else that stops a call — running out of gas, a stack underflow or overflow, a bad jump, an undefined opcode, writing inside a read-only call — is an **exceptional halt**: the changes are undone *and* all the gas given to that call is consumed. That difference is why Solidity code reverts with a message instead of just crashing.

### ④ Calls between contracts, and the precompiles

Contracts call each other with four opcodes. They differ in whose storage the called code touches and who it sees as the caller:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="CALL compared with DELEGATECALL">
<defs><marker id="evm-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">CALL: run B's code on B's storage</text>
<rect x="16" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="76" y="58" text-anchor="middle" class="fx-t-b">Escrow</text><rect x="28" y="70" width="96" height="30" rx="6" class="fx-box2"/><text x="76" y="90" text-anchor="middle" class="fx-t-sm">code</text><rect x="28" y="110" width="96" height="30" rx="6" class="fx-box2"/><text x="76" y="130" text-anchor="middle" class="fx-t-sm">storage</text>
<line x1="136" y1="85" x2="200" y2="85" class="fx-line" marker-end="url(#evm-ah2)"/><text x="168" y="77" text-anchor="middle" class="fx-t-sm">CALL</text>
<rect x="204" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="264" y="58" text-anchor="middle" class="fx-t-b">USDC</text><rect x="216" y="70" width="96" height="30" rx="6" class="fx-hl"/><text x="264" y="90" text-anchor="middle" class="fx-t-sm">code runs</text><rect x="216" y="110" width="96" height="30" rx="6" class="fx-area-hl"/><text x="264" y="130" text-anchor="middle" class="fx-t-sm">storage changes</text>
<text x="16" y="182" class="fx-t-sm">Inside USDC, msg.sender = the escrow.</text>
<text x="16" y="200" class="fx-t-sm">STATICCALL: the same, but any write</text>
<text x="16" y="218" class="fx-t-sm">halts the call (used for view functions).</text>
<line x1="340" y1="14" x2="340" y2="236" class="fx-line-muted fx-dash"/>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">DELEGATECALL: B's code on A's storage</text>
<rect x="356" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="416" y="58" text-anchor="middle" class="fx-t-b">Proxy A</text><rect x="368" y="70" width="96" height="30" rx="6" class="fx-box2"/><text x="416" y="90" text-anchor="middle" class="fx-t-sm">code</text><rect x="368" y="110" width="96" height="30" rx="6" class="fx-area-hl"/><text x="416" y="130" text-anchor="middle" class="fx-t-sm">storage changes</text>
<line x1="476" y1="85" x2="540" y2="85" class="fx-line-hl" marker-end="url(#evm-ah2)"/><text x="508" y="77" text-anchor="middle" class="fx-t-hl">DELEGATE</text>
<rect x="544" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="604" y="58" text-anchor="middle" class="fx-t-b">Logic B</text><rect x="556" y="70" width="96" height="30" rx="6" class="fx-hl"/><text x="604" y="90" text-anchor="middle" class="fx-t-sm">code runs</text><rect x="556" y="110" width="96" height="30" rx="6" class="fx-box2"/><text x="604" y="130" text-anchor="middle" class="fx-t-sm">untouched</text>
<path d="M604,158 C604,190 430,190 422,146" fill="none" class="fx-line-hl fx-dash" marker-end="url(#evm-ah2)"/>
<text x="356" y="206" class="fx-t-sm">msg.sender and msg.value stay those of</text>
<text x="356" y="222" class="fx-t-sm">the original caller: this is how</text>
<text x="356" y="238" class="fx-t-sm">proxies and libraries work.</text>
</svg>
<figcaption>Figure 3 · The same logic, two contexts. With CALL, the callee's code changes the callee's storage. With DELEGATECALL, the callee's code is borrowed and runs against the caller's storage, as if it were the caller's own code.</figcaption>
</figure>

- **`CALL`** runs another account's code in *its* context, and may send ETH along. The escrow's `transferFrom` into USDC is a `CALL`.
- **`STATICCALL`** is a `CALL` that forbids any state change; Solidity uses it for `view` functions of other contracts.
- **`DELEGATECALL`** runs another contract's code *in the caller's context*: the caller's storage, balance, `msg.sender` and `msg.value`. That makes upgradeable proxies and shared libraries possible ([[deploy-upgrade]]), and it makes them dangerous.
- `CREATE` and `CREATE2` deploy new contracts from inside a contract ([[deploy-upgrade]]).

> [!WARN] One DELEGATECALL can hand over everything
> Code reached by `DELEGATECALL` can rewrite *any* slot of the caller, including the slot that says who the owner is or where the logic lives. The Parity wallet freeze of 2017 and the Bybit theft of February 2025 (about $1.44–1.5B) both ran through this door. At Bybit, signers approved what their screen showed as a routine transfer, but the payload was a `delegatecall` that swapped the multisig's logic for the attacker's.

How much gas can a callee get? Since EIP-150 (2016), a call forwards **at most all but one 64th** of the caller's remaining gas:

$$
g_{\text{callee}} \le g_{\text{left}} - \left\lfloor \frac{g_{\text{left}}}{64} \right\rfloor
$$

where \(g_{\text{left}}\) is the gas the caller has left at the moment of the call. Each level of nesting keeps back 1/64, so gas shrinks geometrically with depth: after 100 nested calls at most \((63/64)^{100} \approx 21\%\) of the original is left. The formal depth limit of 1,024 is therefore never the binding one — gas runs out first. The rule also guarantees the caller keeps something to handle a failed call.

**Precompiles** are "contracts" at fixed addresses whose logic is built into every client, because doing the same maths in EVM bytecode would cost too much. As of September 2026 mainnet has `0x01` **ecrecover** (recover a signer's address from a signature, 3,000 gas — the check behind every permit and meta-transaction, [[signatures]]), `0x02` SHA-256, `0x03` RIPEMD-160, `0x04` identity, `0x05` modular exponentiation, `0x06`–`0x08` BN254 curve operations (used by zk-SNARK verifiers), `0x09` BLAKE2, `0x0a` the KZG point evaluation for blobs, `0x0b`–`0x11` BLS12-381 operations (Pectra, May 2025), and **`0x100` P256VERIFY** (Fusaka, December 2025; 6,900 gas). The last one verifies the P-256 signatures produced by phone and laptop passkeys, which is what lets smart wallets log in with a fingerprint ([[account-abstraction]]).

### ⑤ One EVM, many chains

The EVM has become the most copied execution environment in crypto. Base, OP Mainnet, Arbitrum and many other L2s, and several L1s such as BNB Chain and Avalanche's C-Chain, run EVM bytecode. That is why HBR, compiled once, can later be deployed unchanged on Base Sepolia, on Base mainnet and on other EVM chains ([[deploy-token]]). "Compatible" comes in degrees, though:

- **Same opcodes, different prices and extras.** L2s add a charge for posting data to L1 ([[rollups]]), and some add precompiles of their own. For example, Base aligned with Ethereum's Osaka rules in its Azul upgrade (May 2026), including the \(2^{24}\) per-transaction gas cap, and its Beryl upgrade (June 2026) added a native, precompile-based token standard called B20. Contracts that hard-code gas amounts or rely on a chain-specific precompile may behave differently elsewhere.
- **zkEVMs** prove EVM execution with zero-knowledge proofs. Vitalik Buterin's classification runs from Type 1 (fully Ethereum-equivalent) to Type 4 (compiles Solidity to a different machine). The differences show up in rarely used opcodes, precompiles and gas costs ([[zk-rollups]]).
- **Parallel EVMs** such as Monad execute the same bytecode on many cores and must still produce exactly the serial result ([[parallel-evms]]).

> [!DEEP] Why the design is so conservative
> Every opcode is a promise kept by several independent client implementations forever, because old contracts never stop running. That is why new opcodes arrive slowly (Fusaka added exactly one, `CLZ`, which counts leading zero bits: `PUSH1 1 CLZ` gives 255) and why removing old behavior is harder still. Since EIP-6780 (2024), `SELFDESTRUCT` only moves a contract's ETH instead of deleting its code (unless the contract was created in the same transaction), and a Glamsterdam change (EIP-8246) removes its ETH-burning quirk.

### ⑥ State of play (2026): what changed and what didn't

> [!FACT] The EVM as of September 2026
> - **Fusaka** (mainnet December 3, 2025) added the `CLZ` opcode (`0x1e`, EIP-7939), the P-256 precompile at `0x100` (EIP-7951, 6,900 gas; L2s had it earlier at 3,450 gas via RIP-7212), a per-transaction gas cap of \(2^{24}\) (EIP-7825), and bounds and new prices for modular exponentiation (EIP-7823, EIP-7883).
> - **EOF was rejected.** The "EVM Object Format", a long-debated restructuring of bytecode with validated code sections, was rejected for Fusaka and is in neither Glamsterdam nor Hegotá. Solidity 0.8.36 (July 9, 2026) deleted its experimental EOF backend.
> - **Glamsterdam is not live.** It is scheduled for Sepolia on October 6, 2026, and mainnet is targeted for Q4 2026 with no date. It would add deeper stack access (`SWAPN`/`DUPN`/`EXCHANGE`, EIP-8024) and a `SLOTNUM` opcode (EIP-7843), allow 64 KiB contracts (EIP-7954), and reprice state access (EIP-8037, EIP-8038). The Ethereum Foundation warns that contracts relying on hard-coded gas, like the 2,300-gas stipend of `transfer`, may break.
> - **Further out**: Vitalik Buterin's "Simplifying the L1" (May 2025) floated replacing the EVM with RISC-V in the long run. It is an idea under discussion, not a scheduled change.

The takeaway for a builder is stability: **the machine that runs Remi's contracts in 2026 is, instruction for instruction, the one described in this lesson**, and changes are announced long in advance.

## @analogy
Imagine a very strict clerk working at a desk in a public hall, with a thousand identical clerks at identical desks in halls around the world. Each clerk has a spike for notes (the stack — only the top note is easy to reach), a whiteboard that is wiped when the job ends (memory), and a wall of numbered, locked filing drawers belonging to the office they work for (storage). A customer slides a sheet of instructions across the desk (calldata) together with a stack of pre-paid stamps (gas). The clerk follows the office's rulebook (the bytecode) one line at a time, tearing off stamps for every line: a couple for adding numbers, a lot for opening a drawer, more still for filling a new one. When the job is done, the clerk hands back an answer (return data) and any unused stamps. If the stamps run out, or the rules say "refuse", everything written during this job is erased from the whiteboard *and* the drawers.

Because every clerk has the same rulebook and the same drawers, every hall ends up with the same filing wall. Nobody has to trust any single clerk.

Where the analogy breaks: a real clerk uses judgment, and an EVM uses none. It executes the rulebook literally, bugs included, and can't be talked out of a mistake. Real clerks also work at very different speeds, while the EVM's "stamps" measure the same abstract effort on every machine — which is exactly why gas prices sometimes lag behind what hardware actually finds hard, and get repriced in upgrades like Glamsterdam.

## @misconceptions
- **“The EVM runs Solidity.”** — It runs bytecode. Solidity, Vyper and other languages compile to the same opcodes; the machine never sees variable names, function names or types.
- **“Numbers can be negative or overflow with an error.”** — EVM words are unsigned and wrap modulo \(2^{256}\) silently. Overflow errors come from checks the Solidity compiler inserts (since 0.8), not from the machine.
- **“Out of gas just stops the transaction where it was.”** — It undoes every change of the failed call and consumes all the gas given to it; only `REVERT` returns unused gas.
- **“Memory is as expensive as storage.”** — A kilobyte of memory costs about 100 gas and disappears after the call; one new storage slot costs 20,000 gas (22,100 cold) and lives forever. They are priced for completely different burdens.
- **“`DELEGATECALL` is just a cheaper `CALL`.”** — It runs someone else's code against your own storage and identity. Used carelessly, it lets that code rewrite anything you own.

## @takeaways
- The EVM is a 256-bit stack machine: opcodes pop and push words; memory, storage, transient storage, calldata and return data are reached through dedicated opcodes.
- Every instruction pays gas before it runs; gas guarantees that every execution ends and prices each step by the burden it puts on all nodes.
- Loops are jumps and functions are a dispatcher comparing 4-byte selectors; the machine never sees names or types.
- Memory costs \(3a + \lfloor a^2/512 \rfloor\) gas for \(a\) words, so it is cheap in kilobytes and prohibitive in megabytes.
- `CALL` runs code in the callee's context and `DELEGATECALL` in the caller's; precompiles such as ecrecover (`0x01`) and P-256 (`0x100`) provide heavy cryptography natively.
- As of September 2026 the EVM is the Fusaka/Osaka version (with `CLZ` and P-256); EOF was rejected and Glamsterdam's changes are not yet live.

## @quiz
1. The stack is empty. The EVM runs `PUSH1 2`, `PUSH1 3`, `SUB`. What is on top of the stack now?
   - [x] 1, because `SUB` computes the top item minus the one below it
   - [ ] \(2^{256} - 1\), because \(2 - 3\) wraps around
   - [ ] 5, because the two values are combined
   - [ ] Nothing: `SUB` fails on a two-item stack
   > The top item is `a` and the next is `b`, and `SUB` pushes \(a - b = 3 - 2 = 1\). Push them in the other order (`PUSH1 3 PUSH1 2 SUB`) and you get \(2 - 3\), which wraps to \(2^{256} - 1\): the EVM has no negative numbers.
2. Using 1 KiB of memory costs 98 gas. Roughly what does using 32 KiB cost?
   - [ ] \(32 \times 98 = 3{,}136\) gas, because memory is priced per word
   - [ ] 98 gas, because memory is free after the first expansion
   - [x] 5,120 gas, because the quadratic term starts to matter
   - [ ] 2,195,456 gas, because memory is priced like storage
   > \(a = 1{,}024\) words: \(3 \times 1{,}024 + \lfloor 1{,}024^2/512 \rfloor = 3{,}072 + 2{,}048 = 5{,}120\). The linear part alone would be 3,072; the quadratic part adds two thirds on top and dominates at megabyte sizes (2,195,456 is the price of 1 MiB).
3. A proxy contract uses `DELEGATECALL` to run a logic contract's `setOwner`. Whose storage slot changes?
   - [ ] The logic contract's, because its code is running
   - [x] The proxy's, because delegated code runs against the caller's storage
   - [ ] Both, because the EVM keeps them in sync
   - [ ] Neither, because `DELEGATECALL` is read-only
   > `DELEGATECALL` borrows the code but keeps the caller's context: its storage, balance, `msg.sender` and `msg.value`. That is how proxies work, and why a malicious delegate target can rewrite any slot of the proxy.
4. Someone calls the `counter` contract with the unknown selector `0x12345678`. What happens?
   - [ ] The EVM searches the code for a function with a similar name
   - [ ] The call halts with "invalid opcode" and burns all its gas
   - [ ] `count()` runs, because it is the default function
   - [x] The dispatcher finds no match and executes `REVERT`: nothing changes, 59 gas is used and the rest is returned
   > The dispatcher compares the selector with `0xd09de08a` and `0x06661abd`, finds no match and reaches `PUSH0 PUSH0 REVERT`. A `REVERT` undoes changes but, unlike an exceptional halt, returns the unused gas.
5. Why does the EVM meter every instruction with gas instead of just limiting how long a block may take?
   - [ ] Because miners are paid per instruction
   - [x] Because nodes cannot tell in advance whether arbitrary code will stop, so every step must be pre-paid and execution ends when the budget does
   - [ ] Because gas makes storage cheaper
   - [ ] Because wall-clock time is different on every machine, so gas is only a unit of measurement with no effect
   > Whether a program halts cannot be decided in general. Gas makes every run finite and makes the sender pay for the work all nodes do. A time limit would also give different results on fast and slow machines, which breaks consensus.

## @further
- [The EVM (ethereum.org)](https://ethereum.org/en/developers/docs/evm/) — the official overview of the machine, its data areas and opcodes.
- [evm.codes](https://www.evm.codes/) — an interactive reference of every opcode and precompile, with gas rules and a playground.
- [Ethereum execution specs (GitHub)](https://github.com/ethereum/execution-specs) — the executable Python specification, fork by fork; the teaching EVM follows it.
- [Ethereum Yellow Paper](https://ethereum.github.io/yellowpaper/paper.pdf) — the formal definition, including the memory-cost function \(C_{\text{mem}}\).
- [EIP-7939: CLZ opcode](https://eips.ethereum.org/EIPS/eip-7939) and [EIP-7951: P-256 precompile](https://eips.ethereum.org/EIPS/eip-7951) — the two EVM additions of Fusaka.
- [EIP-150](https://eips.ethereum.org/EIPS/eip-150) — the 63/64 rule for gas forwarded to sub-calls.

## @next
The stepper showed an `SSTORE` into an empty slot costing 22,100 gas while reading the same slot back cost 100, and a token's balances living at strange 32-byte addresses. Where exactly does Solidity put each variable, and why is writing to storage the most expensive thing a contract does? [[storage-layout]] answers both.
