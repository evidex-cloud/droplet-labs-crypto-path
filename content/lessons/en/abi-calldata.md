---
id: abi-calldata
prereqs: storage-layout, evm, hashes, transactions
demo: abi-calldata
---

# The ABI & Calldata: How Contracts Get Called

## @hook
When Sam pays 25 USDC, the wallet sends the USDC contract exactly 68 bytes: `a9059cbb`, then Remi's address stretched to 32 bytes, then the number 25,000,000 stretched to 32 bytes. There is no function name and no labels. This lesson teaches you to build and read those bytes — the skill that separates a signature you understand from a blind one.

## @bridge
[[evm]] showed a dispatcher reading the first 4 bytes of the input and jumping to a function, and [[storage-layout]] showed where the balances that function changes are kept. What is still missing is the language between the outside world and the contract: the **Application Binary Interface (ABI)**, the rules for encoding function calls, arguments, return values and errors as bytes. It builds Idea ① — state: every state transition a contract makes is driven by these bytes. It also serves Idea ③ — ownership: what you sign decides what moves. Selectors come straight from [[hashes]].

## @intuition
Think of a paper form at a government office. At the top there's a short **form number**, so the clerk knows which form it is. Below it is a column of boxes, **every box exactly the same size**, and each box holds one answer. There are no labels on the boxes: you know that box 1 is "recipient" and box 2 is "amount" only because you have the form's instructions.

Calldata — the `data` field of a transaction that calls a contract — is that form:

- the **form number** is the **function selector**: the first 4 bytes of the Keccak-256 hash of the function's signature, such as `transfer(address,uint256)`;
- every **box** is a 32-byte word;
- the **instructions** are the contract's ABI, a published description of its functions and their argument types.

Here is Sam's payment. Step through it, and change the amount or the recipient to see which bytes move:

::demo[abi-calldata-sam]

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="The 68 bytes of Sam's USDC payment">
<rect x="16" y="40" width="72" height="44" rx="6" class="fx-hl"/><text x="52" y="67" text-anchor="middle" class="fx-t fx-mono">a9059cbb</text>
<rect x="92" y="40" width="290" height="44" rx="6" class="fx-blue"/><text x="237" y="59" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000</text><text x="237" y="76" text-anchor="middle" class="fx-t-sm fx-mono">f4fc10bfb8d46b47e50a392c1609a61611200fd8</text>
<rect x="386" y="40" width="278" height="44" rx="6" class="fx-ok"/><text x="525" y="59" text-anchor="middle" class="fx-t-sm fx-mono">00000000000000000000000000000000</text><text x="525" y="76" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000017d7840</text>
<text x="52" y="30" text-anchor="middle" class="fx-t-sm">bytes 0–3</text>
<text x="237" y="30" text-anchor="middle" class="fx-t-sm">bytes 4–35</text>
<text x="525" y="30" text-anchor="middle" class="fx-t-sm">bytes 36–67</text>
<text x="52" y="106" text-anchor="middle" class="fx-t-hl">selector</text>
<text x="52" y="124" text-anchor="middle" class="fx-t-sm">which function</text>
<text x="237" y="106" text-anchor="middle" class="fx-t-blue">to: Remi's address</text>
<text x="237" y="124" text-anchor="middle" class="fx-t-sm">20 bytes, 12 zero bytes in front</text>
<text x="525" y="106" text-anchor="middle" class="fx-t-ok">amount: 25,000,000</text>
<text x="525" y="124" text-anchor="middle" class="fx-t-sm">= 25 USDC × 10⁶ = 0x17d7840</text>
<text x="16" y="160" class="fx-t-sm">selector = first 4 bytes of keccak256("transfer(address,uint256)")</text>
<text x="16" y="180" class="fx-t-sm">68 bytes = 4 + 32 + 32 · 40 of them are zero bytes, 28 are non-zero</text>
</svg>
<figcaption>Figure 1 · Sam's `transfer(Remi, 25000000)` as it travels in the transaction. Nothing in the bytes says "transfer" or "amount": the meaning comes entirely from the selector and the ABI.</figcaption>
</figure>

> [!REMI] Sam's 68 bytes
> `0xa9059cbb` + `000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8` + `00000000000000000000000000000000000000000000000000000000017d7840`. That is the whole instruction "USDC contract, move 25 USDC from me to Remi". Sam's wallet builds it from the ABI, Sam's key signs a transaction carrying it ([[transactions]]), and the USDC contract's dispatcher reads it back word by word. Of the 68 bytes, 40 are zero and 28 are not, which matters for the fee (section ⑥).

> [!THINK] The calldata carries no function name. If your wallet shows `0xa9059cbb…`, can you be sure you are making an ERC-20 transfer?
> Predict before you open the answer.
> ---
> No. You know the selector *matches* the signature `transfer(address,uint256)`, and you can decode the two arguments. But what the contract does when it receives those bytes depends only on its code. A malicious token can name any function `transfer` and do anything inside it, and a different signature can even share the same 4 bytes (section ⑤). Decoding tells you *what you are asking for*; only the code, or its audited source, tells you *what will happen*.

We'll take it in six parts:

- ① The selector: 4 bytes of a hash
- ② Static arguments: the head
- ③ Dynamic arguments: offsets, lengths and the tail
- ④ Return data and errors
- ⑤ When 4 bytes are not enough: collisions, clashes and packed encoding
- ⑥ Paying for bytes, and the state of play (2026)

## @mechanics

### ① The selector: 4 bytes of a hash

A function is identified by its **canonical signature**: the name, then the argument types in parentheses, separated by commas, with no spaces and no parameter names. Aliases are expanded (`uint` becomes `uint256`), and structs are written as tuples, as in `(address,uint256)`. The selector is the first 4 bytes of its hash:

$$
\text{selector} = \text{keccak256}\big(\texttt{"transfer(address,uint256)"}\big)_{[0..4)} = \texttt{0xa9059cbb}
$$

where keccak256 is Ethereum's hash function ([[hashes]]), applied to the UTF-8 bytes of the signature, and \([0..4)\) keeps bytes 0 to 3 of the 32-byte result. The ERC-20 family, computed with the engine: `approve(address,uint256)` → `0x095ea7b3`, `transferFrom(address,address,uint256)` → `0x23b872dd`, `balanceOf(address)` → `0x70a08231`.

The canonical form is unforgiving. `transfer(address, uint256)`, with a single space, hashes to `0x9d61d234`, and `transfer(address,uint)` to `0x6cb927d8`. Neither is the function the USDC contract knows, so a call built from them simply reverts. Libraries such as viem and ethers compute selectors from the JSON ABI, which is why hand-typed signatures are a classic source of bugs. Events use the same idea with the *full* 32-byte hash as their first topic ([[events-logs]]).

### ② Static arguments: the head

After the selector come the arguments, each encoded according to its type. Every **static** type — one whose size is fixed — fills exactly one 32-byte word:

| Type | Encoding in its 32-byte word | Example |
|---|---|---|
| `uint8` … `uint256` | big-endian, zeros on the left | 25,000,000 → `…00017d7840` |
| `int8` … `int256` | two's complement, sign-extended | −1 → `ffff…ffff` |
| `address` | 20 bytes, 12 zero bytes on the left | Remi → `000…00f4fc…0fd8` |
| `bool` | 0 or 1 | true → `…0001` |
| `bytes1` … `bytes32` | raw bytes, zeros on the **right** | `0xdeadbeef` as `bytes4` → `deadbeef000…` |

So a call with \(n\) static arguments is exactly \(4 + 32n\) bytes long: \(4 + 32 \times 2 = 68\) for Sam. The contract reads argument \(i\) with `CALLDATALOAD(4 + 32i)`, which is exactly what the mini token in [[evm]] does with `PUSH1 4 CALLDATALOAD` and `PUSH1 36 CALLDATALOAD`. The decoder Solidity uses by default (ABI coder v2, the default since 0.8.0) also checks the padding: an `address` word whose top 12 bytes are not zero makes the call revert instead of being silently truncated.

### ③ Dynamic arguments: offsets, lengths and the tail

`string`, `bytes`, dynamic arrays `T[]`, and tuples that contain them have no fixed size, so they can't sit in the head. Instead the head holds an **offset**: the byte position, counted from the start of the argument area (just after the selector), where that argument's data begins. The data itself goes in the **tail**, after all the head words, as a 32-byte length followed by the contents, padded to a multiple of 32 bytes.

Take a registration call, `register(address,string)` (selector `0x32434a2e`), with Sam's address and the handle `"SamSails"`:

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="Calldata with a dynamic string argument">
<defs><marker id="abi-calldata-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="22" class="fx-t-sm">offset</text><text x="92" y="22" class="fx-t-sm">32-byte word (hex)</text><text x="500" y="22" class="fx-t-sm">meaning</text>
<rect x="84" y="30" width="72" height="26" rx="4" class="fx-hl"/><text x="120" y="48" text-anchor="middle" class="fx-t-sm fx-mono">32434a2e</text><text x="500" y="48" class="fx-t-hl">selector (4 bytes)</text>
<text x="16" y="84" class="fx-t-sm fx-mono">0x00</text><rect x="84" y="66" width="400" height="26" rx="4" class="fx-blue"/><text x="92" y="84" class="fx-t-sm fx-mono">000…000427a866721a296fc49f98f137fd6a46b36ba9081</text><text x="500" y="84" class="fx-t-blue">head: player (address)</text>
<text x="16" y="120" class="fx-t-sm fx-mono">0x20</text><rect x="84" y="102" width="400" height="26" rx="4" class="fx-btc"/><text x="92" y="120" class="fx-t-sm fx-mono">000…0000000000000000000000000000000000000000040</text><text x="500" y="120" class="fx-t-btc">head: offset = 0x40</text>
<text x="16" y="156" class="fx-t-sm fx-mono">0x40</text><rect x="84" y="138" width="400" height="26" rx="4" class="fx-bad"/><text x="92" y="156" class="fx-t-sm fx-mono">000…0000000000000000000000000000000000000000008</text><text x="500" y="156" class="fx-t-bad">tail: length = 8 bytes</text>
<text x="16" y="192" class="fx-t-sm fx-mono">0x60</text><rect x="84" y="174" width="400" height="26" rx="4" class="fx-ok"/><text x="92" y="192" class="fx-t-sm fx-mono">53616d5361696c73000…000</text><text x="500" y="192" class="fx-t-ok">tail: "SamSails", 0-padded</text>
<path d="M84,115 C60,122 60,144 81,151" fill="none" class="fx-line-btc" marker-end="url(#abi-calldata-ah)"/>
<text x="16" y="226" class="fx-t-sm">4 + 4 × 32 = 132 bytes · the offset 0x40 = 64 says “my data starts 64 bytes into the arguments”</text>
</svg>
<figcaption>Figure 2 · A dynamic argument splits in two: a pointer in the head and the data in the tail. The decoder reads the head word 0x20, jumps to byte 0x40 of the argument area, reads the length and then that many bytes.</figcaption>
</figure>

The size of calldata follows directly from these rules:

$$
|\text{calldata}| = 4 + 32\,h + \sum_{\text{dynamic}} \Big(32 + 32 \left\lceil \tfrac{\ell}{32} \right\rceil\Big)
$$

where \(h\) is the number of head words (one per static argument, one offset per dynamic argument), and each dynamic argument of \(\ell\) bytes adds a length word plus its data rounded up to whole words. For `register`: \(4 + 32 \times 2 + (32 + 32) = 132\) bytes. For the airdrop claim Remi will write in [[airdrops]], `claim(address,uint256,bytes32[])` with Sam's 13-hash Merkle proof: \(4 + 32 \times 3 + 32 + 13 \times 32 = 548\) bytes.

> [!DEEP] Why offsets instead of simply writing the data in place?
> Offsets keep the head a fixed size, so the decoder can reach argument \(i\) in one step, without parsing everything before it. They also nest: a `string[]` argument has an offset to its tail, and that tail contains the array length followed by one offset per string, each pointing further into the same tail. It is a small pointer-based format, and it is why a decoder must check that every offset and length stays inside the calldata. Malformed offsets have been used to confuse hand-written decoders.

The workbench encodes any of these calls with labeled words, decodes raw calldata back, and decodes revert data too:

::demo[abi-calldata]

### ④ Return data and errors

Results travel back the same way, without a selector. `transfer` returns a `bool`, so a successful call returns the 32-byte word `0x…0001`. `balanceOf` returns one `uint256` word. The caller reads them with `RETURNDATACOPY`, or through the JSON-RPC `eth_call` from a wallet. One historic wrinkle: some older tokens — USDT on Ethereum is the famous one — return *nothing* from `transfer`. Contracts expecting a `bool` would revert when decoding it. That is why the escrow in [[smart-contracts]] used OpenZeppelin's `SafeERC20`, which accepts both ([[erc20]]).

When a call fails with `REVERT`, the return data explains why, in one of three standard shapes:

| Shape | Selector | Contents | Example size |
|---|---|---|---|
| `Error(string)` | `0x08c379a0` | an ABI-encoded message | 100 bytes for "insufficient balance" |
| `Panic(uint256)` | `0x4e487b71` | a code: `0x01` assert, `0x11` overflow, `0x12` divide by zero, `0x32` index out of bounds | 36 bytes |
| custom error | its own selector | typed arguments | 100 bytes for `ERC20InsufficientBalance(Sam, 0, 2.5e21)` |

> [!EXAMPLE] Three reverts, decoded
> - A real run of the mini token, with Remi (balance 1,000) sending 5,000, reverts with `0x08c379a0` + offset `0x20` + length `0x14` (20) + the bytes of "insufficient balance": 4 + 3 × 32 = 100 bytes.
> - An overflow in Solidity ≥ 0.8 returns `0x4e487b71` + `0x…11`: 36 bytes that wallets show as "arithmetic overflow or underflow".
> - OpenZeppelin 5 tokens use custom errors: Sam trying to send 2,500 HBR while holding none gets `0xe450d38c` + Sam's address + `0` + `2500000000000000000000`. The message is structured: a front end can show "you have 0 HBR, you tried to send 2,500".
>
> Custom errors, which OpenZeppelin 5 uses everywhere and which Solidity 0.8.26 allowed inside `require`, keep error strings out of the deployed bytecode and carry typed data. A wallet can only decode one if it knows the error's signature, otherwise it shows raw hex.

### ⑤ When 4 bytes are not enough: collisions, clashes and packed encoding

Four bytes is only \(2^{32} \approx 4.3\) billion possible selectors. By the **birthday bound**, a set of \(n\) random signatures contains some shared selector with probability

$$
\Pr[\text{collision}] \approx 1 - e^{-n^2 / 2^{33}},
\qquad
n_{50\%} \approx \sqrt{2 \ln 2 \cdot 2^{32}} \approx 77{,}000
$$

where \(n\) is the number of distinct signatures, \(2^{33} = 2 \times 2^{32}\) comes from the approximation \(1 - e^{-n^2/(2N)}\) for \(N = 2^{32}\) equally likely values, and \(n_{50\%}\) is the \(n\) that gives a 50% chance, about \(1.18 \times 2^{16}\). With 10,000 signatures the chance is \(1 - e^{-10^8/2^{33}} \approx 1.2\%\). Hitting *one particular* selector is harder, about \(2^{32}\) tries, but that is still at most hours of computing on an ordinary laptop.

Signature databases collected from real contracts do contain clashes. A famous full one, computed in your browser below: `burn(uint256)` and `collate_propagate_storage(bytes16)` both have the selector `0x42966c68`.

::demo[abi-calldata-collide]

Collisions matter in three places:

- **Decoding.** A block explorer or wallet that sees `0x42966c68` can't know which signature was meant; it guesses from a database. The workbench's decode tab shows both candidates.
- **Proxies.** If a proxy's own admin function shares a selector with a function of its logic contract, calls meant for one reach the other. The transparent proxy pattern (admin calls handled only for the admin) and UUPS exist partly for this reason ([[deploy-upgrade]]).
- **Deception.** An attacker can deliberately give a malicious function a selector that looks like a harmless one in a wallet with a weak signature database.

> [!WARN] `abi.encodePacked` can make two different inputs identical
> `abi.encode` pads every value and adds lengths, so different inputs always give different bytes. `abi.encodePacked` just glues raw bytes together. Then `encodePacked("ab", "c")` and `encodePacked("a", "bc")` are both `0x616263`, and both hash to `0x4e03657a…12d6c45`. If a contract checks a signature over `keccak256(abi.encodePacked(name, role))`, a signature for one pair is valid for another. With `abi.encode` the two inputs become different 192-byte encodings with different hashes (`0x8c98d572…` vs `0x68cd083d…`). Rule of thumb: use `abi.encode` for anything that is hashed for authorization, or put at most one dynamic value in a packed encoding ([[vulnerabilities]]).

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="Packed encoding makes two inputs collide">
<text x="16" y="22" class="fx-t-b">abi.encodePacked</text>
<rect x="16" y="32" width="44" height="26" rx="4" class="fx-hl"/><text x="38" y="50" text-anchor="middle" class="fx-t-sm fx-mono">6162</text><rect x="62" y="32" width="26" height="26" rx="4" class="fx-blue"/><text x="75" y="50" text-anchor="middle" class="fx-t-sm fx-mono">63</text><text x="100" y="50" class="fx-t-sm">"ab" ‖ "c" → 616263</text>
<rect x="16" y="66" width="26" height="26" rx="4" class="fx-hl"/><text x="29" y="84" text-anchor="middle" class="fx-t-sm fx-mono">61</text><rect x="44" y="66" width="44" height="26" rx="4" class="fx-blue"/><text x="66" y="84" text-anchor="middle" class="fx-t-sm fx-mono">6263</text><text x="100" y="84" class="fx-t-sm">"a" ‖ "bc" → 616263</text>
<text x="270" y="68" class="fx-t-bad">same bytes → same hash 0x4e03…6c45</text>
<text x="16" y="126" class="fx-t-b">abi.encode</text>
<text x="16" y="150" class="fx-t-sm">offsets 0x40, 0x80 · length 2 "ab" · length 1 "c" → 192 bytes → hash 0x8c98…b7c6</text>
<text x="16" y="172" class="fx-t-sm">offsets 0x40, 0x80 · length 1 "a" · length 2 "bc" → 192 bytes → hash 0x68cd…532c</text>
</svg>
<figcaption>Figure 3 · Packed encoding drops the boundaries between values, so different inputs can produce identical bytes. Standard encoding records each length, so the two inputs stay distinct.</figcaption>
</figure>

### ⑥ Paying for bytes, and the state of play (2026)

Every calldata byte is carried by every node, so the transaction pays for it on top of the 21,000 base:

$$
g_{\text{data}} = 4z + 16n,
\qquad
g_{\text{floor}} = 21{,}000 + 10\,(z + 4n)
$$

where \(z\) is the number of zero bytes, \(n\) the number of non-zero bytes, \(g_{\text{data}}\) the normal calldata charge (EIP-2028), and \(g_{\text{floor}}\) the minimum a transaction must pay since EIP-7623: 10 gas per zero byte and 40 per non-zero byte. It matters only for transactions that are mostly data and do little computing. For Sam: \(z = 40\), \(n = 28\), so \(g_{\text{data}} = 160 + 448 = 608\) and the intrinsic cost is 21,608. The floor is \(21{,}000 + 10 \times 152 = 22{,}520\), but the USDC transfer's execution adds tens of thousands of gas on top of 21,608, so the floor never applies. Zero bytes are four times cheaper than non-zero ones, which is why padding costs little. On rollups, calldata is a main cost driver because it is posted to L1 ([[rollups]]), and compact encodings matter there ([[gas-optimization]]).

The **JSON ABI** is the machine-readable version of the "form instructions". This is the entry for `transfer`:

```json
{
  "type": "function",
  "name": "transfer",
  "inputs": [
    { "name": "to", "type": "address" },
    { "name": "value", "type": "uint256" }
  ],
  "outputs": [{ "name": "", "type": "bool" }],
  "stateMutability": "nonpayable"
}
```

Compilers emit it, verified contracts publish it on explorers and Sourcify, and front-end libraries such as viem use it to encode calls and decode results ([[dapp-frontend]]).

The ABI is also a security boundary. In the Bybit theft of February 2025 (about $1.44–1.5B), the signers' screens showed a routine transfer while the payload they approved was a `delegatecall` that replaced their multisig's logic. Signing devices that could not decode the payload offered no second check. The industry's answer is **clear signing**: wallets and hardware devices decode calldata with the ABI (and typed messages with EIP-712) and show *what* will happen before you sign ([[staying-safe]], [[opsec]]).

> [!FACT] Calldata and the ABI, as of September 2026
> - The EIP-7623 floor (10/40 gas per byte) has been live since Pectra (May 7, 2025). Glamsterdam's EIP-7976 would raise the floor to 64 gas per byte, zero or not. It is scheduled for Sepolia on October 6, 2026 and not live on mainnet.
> - Solidity 0.8.37 is current; ABI coder v2 has been the default since 0.8.0; `require(condition, CustomError())` has been allowed since 0.8.26. OpenZeppelin Contracts 5 uses custom errors throughout.
> - Contract verification: Sourcify is maintained by the Argot Collective, and Etherscan's API V2 uses one key across 60+ chains via a `chainid` parameter (Base requires a paid plan).

## @analogy
Calldata is a customs declaration in a strict, wordless format. The top corner carries a four-digit form code: 1432 means "export of goods", say. Below it sit identical boxes with no printed labels. Box 1 is the destination, box 2 the quantity, but only the rulebook tells you so. Short answers are written right-aligned and padded with zeros so every box is the same width. A long answer, like a description of the goods, doesn't fit in a box, so the box holds a page number ("see page 3") and the description goes on an attached sheet, preceded by its length.

The customs officer (the contract) looks at the form code, opens the matching rulebook page (the dispatcher's jump) and reads the boxes in order. If something is wrong, the officer returns the form with a stamped reason: a free-text note (`Error(string)`), a standard code (`Panic`), or a pre-printed rejection slip with blanks filled in (a custom error).

The analogy holds for the weaknesses too. Four-digit codes can repeat, so two different forms can share a code, and an officer who looks only at the code can be fooled. A clerk who staples answers together without boxes (`encodePacked`) can turn "AB, C" into the same string as "A, BC".

Where it breaks: a customs officer can phone you to ask what you meant, while a contract has only the bytes. And a real form is read by people who know the rulebook, while your wallet decodes calldata only if it has the right ABI. Without it, you are signing a stamped form you cannot read.

## @misconceptions
- **“Calldata tells the contract which function to call by name.”** — Only a 4-byte selector travels. Names, parameter names and types exist only in the ABI and the source code.
- **“A selector uniquely identifies a function.”** — Four bytes collide: `burn(uint256)` and `collate_propagate_storage(bytes16)` share `0x42966c68`, and any set of about 77,000 signatures probably contains a clash.
- **“If the decoded call says `transfer`, it is a harmless transfer.”** — Decoding shows what you ask for, not what the contract's code will do with it; malicious contracts can name functions anything.
- **“`abi.encodePacked` is just a cheaper `abi.encode`.”** — It removes padding and lengths, so different inputs can give identical bytes, which is dangerous inside hashes used for signatures or permissions.
- **“Every function returns a `bool` as the standard says.”** — Some deployed tokens return nothing from `transfer`; careful callers use wrappers such as `SafeERC20`.

## @takeaways
- Calldata = a 4-byte selector (the first 4 bytes of keccak256 of the canonical signature) followed by ABI-encoded arguments in 32-byte words.
- Static values fill one word each (numbers left-padded, `bytesN` right-padded); dynamic values put an offset in the head and a length plus data in the tail.
- Sam's payment is 4 + 32 + 32 = 68 bytes: `a9059cbb`, Remi's padded address, and 25,000,000 = `0x17d7840`.
- Reverts return `Error(string)`, `Panic(uint256)` or custom errors, all ABI-encoded and decodable only with the right signatures.
- Selectors collide (birthday bound ≈ 77,000 signatures for 50%), and `encodePacked` can make different inputs identical — both are real attack surfaces.
- Calldata costs 4 gas per zero byte and 16 per non-zero byte, with the EIP-7623 floor for data-heavy transactions; decode before you sign.

## @quiz
1. Where does the selector `0xa9059cbb` come from?
   - [ ] It is the number ERC-20 assigns to the transfer function
   - [x] It is the first 4 bytes of keccak256 of the text `transfer(address,uint256)`
   - [ ] It is the function's position in the contract's bytecode
   - [ ] It is the hash of the word `transfer` alone
   > The selector is derived from the canonical signature: name plus argument types, no spaces, no parameter names. No registry assigns it; anyone can compute it, which is also why it can collide.
2. In the calldata of `register(address,string)`, what does the second 32-byte word after the selector contain?
   - [ ] The first 32 bytes of the string
   - [ ] The length of the string
   - [x] The offset (`0x40`) at which the string's length and data begin, counted from the start of the arguments
   - [ ] A hash of the string
   > A dynamic argument leaves a pointer in the head. The decoder follows it to byte 64 of the argument area, reads the length (8) there, and then the 8 bytes of "SamSails", padded to 32.
3. A script builds USDC calldata from the signature `transfer(address, uint256)` — with a space. What happens when it is sent?
   - [x] The selector becomes `0x9d61d234`, which matches no USDC function, so the call reverts
   - [ ] The EVM ignores whitespace, so the transfer works
   - [ ] USDC guesses the closest function name and runs `transfer`
   - [ ] The transaction is rejected by the wallet before signing
   > Selectors hash the exact text. One space changes the hash completely (the avalanche effect of [[hashes]]), so the dispatcher finds no match. Libraries avoid this by computing selectors from the JSON ABI.
4. Roughly how many random function signatures give a 50% chance that two of them share a selector?
   - [ ] About 256
   - [ ] About 4.3 billion (\(2^{32}\))
   - [ ] Exactly \(2^{31}\)
   - [x] About 77,000 (about \(1.18 \times 2^{16}\))
   > The birthday bound: \(n_{50\%} \approx \sqrt{2 \ln 2 \cdot 2^{32}} \approx 77{,}000\). Matching one *specific* selector takes about \(2^{32}\) tries; any pair colliding needs only the square root of that.
5. A contract authorizes actions by checking a signature over `keccak256(abi.encodePacked(name, role))`, where both are strings. What is the risk?
   - [ ] None: keccak256 has no known collisions
   - [x] Different pairs such as ("ab", "c") and ("a", "bc") produce the same bytes and hash, so one signature authorizes another pair
   - [ ] Packed encoding makes the hash 4 bytes long
   - [ ] The contract will run out of gas hashing strings
   > The hash is fine; the input is ambiguous. Packed encoding drops lengths and padding, so the boundary between the strings is lost. `abi.encode` keeps lengths, so the two inputs stay distinct.
6. A failed call returns `0x4e487b71` followed by a word ending in `11`. What does it mean?
   - [ ] The function selector `0x4e487b71` does not exist
   - [ ] A custom error defined by OpenZeppelin
   - [x] A `Panic` with code `0x11`: an arithmetic overflow or underflow caught by Solidity's checks
   - [ ] An `Error(string)` whose message is "11"
   > `0x4e487b71` is the selector of `Panic(uint256)`; code `0x11` means checked arithmetic failed. `Error(string)` would start with `0x08c379a0`, and a custom error with its own selector.

## @further
- [Contract ABI specification (Solidity docs)](https://docs.soliditylang.org/en/latest/abi-spec.html) — the full encoding rules, including nested dynamic types and the JSON ABI.
- [EIP-7623: increase calldata cost](https://eips.ethereum.org/EIPS/eip-7623) — the floor of 10/40 gas per byte, live since Pectra.
- [EIP-2028: calldata gas cost reduction](https://eips.ethereum.org/EIPS/eip-2028) — where 16 gas per non-zero byte comes from.
- [4byte.directory](https://www.4byte.directory/) — a public database mapping selectors to known signatures, collisions included.
- [Errors and the revert statement (Solidity docs)](https://docs.soliditylang.org/en/latest/control-structures.html#error-handling-assert-require-revert-and-exceptions) — `Error`, `Panic` codes and custom errors.
- [viem: encodeFunctionData](https://viem.sh/docs/contract/encodeFunctionData) — how a modern front end builds calldata from the JSON ABI.

## @next
A successful call changes storage silently: nothing in the return data tells the rest of the world that Sam just paid Remi. How do wallets, explorers and Harbor's web shop find out? [[events-logs]] follows the `Transfer` event from the contract to your screen.
