---
id: transactions
prereqs: accounts-state, first-transaction, signatures
demo: transactions
---

# Anatomy of a Transaction: Nonce, Signature, RLP & Types

## @hook
Remi's thank-you to Sam is exactly 116 bytes, starting `0x02f871…`. Every byte has a job: some say which chain, some say how much, 65 of them prove it was Remi. Change any one of them and you get either an invalid transaction or a different signer. This lesson reads all 116.

## @bridge
[[accounts-state]] showed that a transaction is an instruction that edits the world state, and [[first-transaction]] showed the friendly fields a wallet displays. [[signatures]] explained how an ECDSA signature proves who signed. Now we put the three together and open the actual message: its fields, the RLP byte format, what is signed, what is hashed, and the five transaction types in use today. This lesson builds Idea ① — state — because a transaction is the only way to change it, and Idea ② — verification — because every node checks these bytes without trusting whoever sent them.

## @intuition
A transaction is a signed order form. It says, in fixed boxes: which chain this is for, which number this order is in the sender's sequence, how much the sender will pay per unit of work, the most work allowed, who receives, how much ETH moves, and any extra data for a contract. Then comes a signature over all of that.

Here is Remi's form, exactly as signed:

| Field | Remi's value | Meaning |
|---|---|---|
| `chainId` | 8453 | Base mainnet — the signature is useless on any other chain |
| `nonce` | 0 | Remi's first transaction ([[accounts-state]]) |
| `maxPriorityFeePerGas` | 1,000,000 wei = 0.001 gwei | the most Remi tips per unit of gas |
| `maxFeePerGas` | 12,000,000 wei = 0.012 gwei | the most Remi pays per unit of gas, all in |
| `gasLimit` | 21,000 | the most gas the transaction may use |
| `to` | `0x427a…9081` | Sam |
| `value` | 5,000,000,000,000,000 wei | 0.005 ETH |
| `data` | empty | no contract call |
| `accessList` | empty | no pre-declared storage (④) |
| `yParity`, `r`, `s` | 0, `0x9917…4393`, `0x5f9a…2cf8` | the signature |

Notice what is **not** there: a “from” field. Nobody writes the sender's address into a transaction. Every node recomputes it from the signature, so a sender cannot claim to be someone else.

<figure>
<svg viewBox="0 0 680 246" role="img" aria-label="From fields to signing hash, signature, raw bytes and transaction hash">
<defs><marker id="transactions-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="130" height="44" rx="8" class="fx-box"/>
<text x="85" y="39" text-anchor="middle" class="fx-t-b">9 fields</text>
<text x="85" y="56" text-anchor="middle" class="fx-t-sm">chainId … accessList</text>
<rect x="190" y="20" width="150" height="44" rx="8" class="fx-box"/>
<text x="265" y="39" text-anchor="middle" class="fx-t-b">0x02 ‖ rlp(fields)</text>
<text x="265" y="56" text-anchor="middle" class="fx-t-sm">48 bytes</text>
<rect x="380" y="20" width="120" height="44" rx="8" class="fx-box2"/>
<text x="440" y="47" text-anchor="middle" class="fx-t-b">keccak256</text>
<rect x="540" y="20" width="120" height="44" rx="8" class="fx-hl"/>
<text x="600" y="39" text-anchor="middle" class="fx-t-b">signing hash</text>
<text x="600" y="56" text-anchor="middle" class="fx-t-sm">0x7917…eeef</text>
<rect x="540" y="104" width="120" height="44" rx="8" class="fx-blue"/>
<text x="600" y="123" text-anchor="middle" class="fx-t-b">ECDSA sign</text>
<text x="600" y="140" text-anchor="middle" class="fx-t-sm">Remi's key</text>
<rect x="320" y="104" width="180" height="44" rx="8" class="fx-box"/>
<text x="410" y="123" text-anchor="middle" class="fx-t-b">signature</text>
<text x="410" y="140" text-anchor="middle" class="fx-t-sm">yParity 0 · r · s (65 bytes)</text>
<rect x="20" y="188" width="260" height="44" rx="8" class="fx-box"/>
<text x="150" y="207" text-anchor="middle" class="fx-t">raw = 0x02 ‖ rlp(fields, y, r, s)</text>
<text x="150" y="224" text-anchor="middle" class="fx-t-sm">116 bytes: 0x02f871…</text>
<rect x="320" y="188" width="120" height="44" rx="8" class="fx-box2"/>
<text x="380" y="215" text-anchor="middle" class="fx-t-b">keccak256</text>
<rect x="480" y="188" width="180" height="44" rx="8" class="fx-ok"/>
<text x="570" y="207" text-anchor="middle" class="fx-t-b">transaction hash</text>
<text x="570" y="224" text-anchor="middle" class="fx-t-sm">0x9116…e632</text>
<line x1="150" y1="42" x2="187" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="340" y1="42" x2="377" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="500" y1="42" x2="537" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="600" y1="64" x2="600" y2="101" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="540" y1="126" x2="503" y2="126" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="360" y1="148" x2="220" y2="185" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="85" y1="64" x2="85" y2="185" class="fx-line-muted fx-dash" marker-end="url(#transactions-ah)"/>
<text x="92" y="130" class="fx-t-sm">same fields</text>
<line x1="280" y1="210" x2="317" y2="210" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="440" y1="210" x2="477" y2="210" class="fx-line" marker-end="url(#transactions-ah)"/>
</svg>
<figcaption>Figure 1 · Two hashes, two jobs. The signing hash covers the nine fields but not the signature (it is what gets signed); the transaction hash covers all 116 raw bytes, signature included (it is the transaction's name on explorers).</figcaption>
</figure>

To be hashed and signed, the form has to become bytes in exactly one way — otherwise two nodes could encode the same form differently and disagree about the hash. Ethereum's execution layer uses **RLP** (Recursive Length Prefix): every field is written as “how long I am, then me”, and the whole list gets the same treatment. Step through Remi's real bytes and watch each prefix announce the length of what follows:

::demo[transactions-bytes]

> [!THINK] The transaction has no “from” field. So how does a node know that Remi sent it — and what would happen if Mallory flipped one bit of the value?
> Predict before you open the answer.
> ---
> The node recomputes the signing hash from the fields and runs public-key recovery (`ecrecover`) on it with \((y, r, s)\): out comes a public key, and its address is `0xF4Fc…0fd8`, Remi. If Mallory flips a bit of `value`, the signing hash changes, recovery produces a different, essentially random public key, and the “sender” becomes an empty account that cannot pay — the transaction is rejected. Nobody needs to know Remi's key to check; nobody can change a byte without it.

> [!REMI] What Remi really signed
> Remi's wallet showed a friendly screen: “Send 0.005 ETH to 0x427a…9081 on Base, network fee < $0.01”. What the key actually signed was the 32-byte signing hash `0x7917512d…65fdeeef` of the 48-byte message `0x02ee8221…80c0`. The wallet's job is to make sure the screen and those bytes say the same thing — which is exactly what phishing attacks try to break ([[staying-safe]]).

We'll take it in six parts:

- ① The fields of an EIP-1559 transaction
- ② RLP: one canonical way to write bytes
- ③ Signing hash, signature and transaction hash
- ④ The typed envelope and the five types
- ⑤ Calldata, contract creation, access lists and gas limits
- ⑥ State of play (2026)

## @mechanics

### ① The fields of an EIP-1559 transaction

A type-2 transaction (EIP-1559, live since the London upgrade of August 2021) has nine content fields followed by three signature fields. All integers are unsigned and big-endian:

- **`chainId`** — which chain this is valid on (1 Ethereum, 8453 Base, 84532 Base Sepolia …).
- **`nonce`** — must equal the sender's account nonce ([[accounts-state]]).
- **`maxPriorityFeePerGas`** and **`maxFeePerGas`** — two caps in wei per gas. The price actually charged is decided by the block's base fee; [[gas-eip1559]] does the arithmetic.
- **`gasLimit`** — the most gas this transaction may consume; it is a cap, not a price.
- **`to`** — a 20-byte address, or empty for contract creation (⑤).
- **`value`** — wei to move, \(1\ \text{ETH} = 10^{18}\) wei.
- **`data`** — arbitrary bytes: calldata for a contract call, init code for a deployment, empty for a plain transfer.
- **`accessList`** — addresses and storage slots the transaction promises to touch (⑤).
- **`yParity`, `r`, `s`** — the ECDSA signature: \(r\) and \(s\) are 32-byte numbers, \(y \in \{0, 1\}\) says which of two candidate points was used, so the public key can be recovered.

### ② RLP: one canonical way to write bytes

RLP knows only two things: **byte strings** and **lists** (of strings or lists). A string \(x\) of length \(|x|\) is encoded as

$$
\text{rlp}(x) =
\begin{cases}
x & \text{if } |x| = 1 \text{ and } x < \texttt{0x80} \\
(\texttt{0x80} + |x|) \,\|\, x & \text{if } |x| \le 55 \\
(\texttt{0xb7} + |L|) \,\|\, L \,\|\, x & \text{if } |x| > 55
\end{cases}
$$

where \(\|\) is concatenation and \(L\) is the length \(|x|\) written as a big-endian number (so \(|L|\) is how many bytes the length itself needs). Lists work the same way on the concatenated encodings of their items, with base `0xc0` for payloads up to 55 bytes and `0xf7` above. **Integers** are written big-endian with no leading zeros, and zero is the empty string.

> [!EXAMPLE] Remi's fields, prefix by prefix
> - `chainId` 8453 = `0x2105`, two bytes: prefix \(\texttt{0x80} + 2 = \texttt{0x82}\) → `822105`.
> - `nonce` 0 → the empty string → `80`.
> - `gasLimit` 21,000 = `0x5208` → `825208`.
> - `value` 5,000,000,000,000,000 = `0x11c37937e08000`, seven bytes → `87 11c37937e08000`.
> - `to`, 20 bytes → prefix \(\texttt{0x80} + 20 = \texttt{0x94}\), then Sam's address.
> - The whole list is 113 bytes, more than 55, so its header is \(\texttt{0xf7} + 1 = \texttt{0xf8}\) (“the length takes one byte”) followed by \(113 = \texttt{0x71}\): **`f871`** — the famous start of Remi's raw bytes after the type byte `02`.

Try the edge cases yourself — 127 versus 128, a 55-byte versus a 56-byte string, the empty list versus zero:

::demo[transactions-rlp]

Why not JSON? Because JSON allows many spellings of the same data (spaces, key order, `"0x05"` vs `5`), and a signature must cover *one* exact byte string. RLP has exactly one valid encoding per value; clients reject non-canonical forms such as an integer with a leading zero byte. The same encoder builds account records ([[accounts-state]]) and contract addresses (`rlp([sender, nonce])`). The consensus layer uses a different format, SSZ, but everything a wallet signs on the execution layer is still RLP.

### ③ Signing hash, signature and transaction hash

What the key signs is the hash of the type byte followed by the RLP of the nine content fields:

$$
\text{sighash} = \text{keccak256}\big(\texttt{0x02} \,\|\, \text{rlp}([\text{chainId}, \text{nonce}, \dots, \text{accessList}])\big)
$$

where the list holds the nine fields in the order of ①. For Remi that message is 48 bytes (`02`, the list header `ee` = \(\texttt{0xc0} + 46\), then 46 bytes of fields) and its hash is `0x7917512d5212b8c409a719dbd2f24c2947466bb4504e92b2f203c0ba65fdeeef`. ECDSA over secp256k1 ([[signatures]]) turns that hash and Remi's private key into \((y, r, s)\). The signed transaction is then

$$
\begin{aligned}
\text{raw} &= \texttt{0x02} \,\|\, \text{rlp}([\,\underbrace{\text{chainId}, \dots, \text{accessList}}_{9 \text{ fields}},\ y,\ r,\ s\,]) \\
\text{txHash} &= \text{keccak256}(\text{raw})
\end{aligned}
$$

where \(y = 0\), \(r = \) `0x9917…4393` and \(s = \) `0x5f9a…2cf8` for Remi. The raw transaction is 116 bytes and its hash is **`0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632`** — the name Remi's transaction has on every explorer, known the instant the wallet signed, before any node saw it.

Checking works backwards. A node decodes the raw bytes, rebuilds the signing hash from the nine fields, and recovers the public key \(Q\) from \((\text{sighash}, y, r, s)\); the sender is the last 20 bytes of \(\text{keccak256}(Q)\). Three rules keep this sound:

- **Low \(s\).** For any valid \((r, s)\), \((r, n - s)\) is valid too (\(n\) is the curve order). Since EIP-2 (2016) Ethereum accepts only \(s \le n/2\); Remi's \(s\) passes. Without the rule, anyone could flip \(s\) and publish a second valid copy with a different transaction hash.
- **The chain id is signed.** It is inside the signing hash, so a Base signature cannot be replayed on Ethereum or on Base Sepolia.
- **The nonce is signed.** Together with the account's counter it makes each signature single-use ([[accounts-state]]).

> [!DEEP] Why the hash is not the transaction's identity for everything
> Different raw bytes give different hashes, but the *same payment* can have several hashes: re-signing it with a higher fee (a replacement, [[tx-lifecycle]]) produces new bytes and a new hash while the nonce stays the same. That is why wallets track pending payments by (sender, nonce), not only by hash, and why an explorer may show your first hash as “dropped & replaced”.

### ④ The typed envelope and the five types

Until 2021 every transaction was a bare RLP list. EIP-2718 introduced an **envelope**: `TransactionType ‖ TransactionPayload`, where the type is one byte from `0x00` to `0x7f`. An RLP list always starts with a byte of `0xc0` or more, so one look at the first byte tells a decoder which world it is in:

<figure>
<svg viewBox="0 0 680 158" role="img" aria-label="The first byte of a raw transaction decides its format">
<rect x="40" y="46" width="300" height="36" rx="6" class="fx-hl"/>
<text x="190" y="69" text-anchor="middle" class="fx-t-b">0x00–0x7f · typed transaction</text>
<rect x="340" y="46" width="150" height="36" rx="6" class="fx-box2"/>
<text x="415" y="69" text-anchor="middle" class="fx-t-sm">0x80–0xbf · not used</text>
<rect x="490" y="46" width="150" height="36" rx="6" class="fx-btc"/>
<text x="565" y="69" text-anchor="middle" class="fx-t-b">0xc0–0xff · legacy</text>
<text x="40" y="32" class="fx-t-sm">first byte of the raw transaction</text>
<line x1="45" y1="82" x2="45" y2="102" class="fx-line-hl"/>
<text x="40" y="118" class="fx-t-sm">02 f871… → Remi's type-2 transaction</text>
<line x1="621" y1="82" x2="621" y2="102" class="fx-line-btc"/>
<text x="640" y="118" text-anchor="end" class="fx-t-sm">f86b… → the same payment, legacy</text>
<text x="40" y="146" class="fx-t-sm">Types: 0x01 access list · 0x02 EIP-1559 · 0x03 blob · 0x04 set code · 0x06 frame (planned)</text>
</svg>
<figcaption>Figure 2 · The typed envelope. A first byte below 0x80 is a type number; 0xc0 or above means an old-style RLP list. Remi's transaction starts with 0x02; the same payment signed as a legacy transaction starts with 0xf8.</figcaption>
</figure>

| Type | Name (EIP) | What it adds | Used for |
|---|---|---|---|
| 0 | legacy (EIP-155) | `gasPrice`; the chain id hidden inside `v` | old wallets and tools |
| 1 | access list (EIP-2930) | `accessList`, `chainId` field | rare today |
| 2 | fee market (EIP-1559) | two fee caps instead of one price | almost all user transactions |
| 3 | blob (EIP-4844, Dencun, March 2024) | `maxFeePerBlobGas`, `blobVersionedHashes`; `to` may not be empty | rollups posting data ([[data-availability]]) |
| 4 | set code (EIP-7702, Pectra, May 2025) | `authorizationList` of signed delegations | EOAs acting as smart accounts ([[account-abstraction]]) |

For a blob transaction the blobs themselves travel next to the transaction as a “sidecar”; only their 32-byte versioned hashes are inside the signed payload, which is why blobs can be deleted after about 18 days without breaking any transaction hash.

**EIP-155 and the legacy `v`.** A legacy transaction has no `chainId` field, so EIP-155 folded the chain id into the signature's recovery value:

$$
v = 35 + 2 \times \text{chainId} + y
$$

where \(y \in \{0,1\}\) is the parity bit and \(\text{chainId}\) the chain. Signed as a legacy transaction for Base, Remi's payment gets \(y = 1\) and \(v = 35 + 2 \times 8{,}453 + 1 = 16{,}942\) (`0x422e`), is 109 bytes long, starts `0xf86b`, and has the hash `0x1792…3dc6` — the same payment, a completely different transaction. Legacy transactions without a chain id (\(v = 27\) or \(28\)) are still valid by consensus rules, but most RPC nodes refuse to relay them by default.

> [!HISTORY] Why the chain id went into the signature
> In July 2016 the DAO fork split Ethereum into two chains, ETH and ETC, with the same accounts and the same keys. A transaction signed for one chain was equally valid on the other, so people who moved coins on one chain sometimes saw the same transfer replayed on the other. EIP-155, activated in November 2016, put the chain id into what is signed. Every chain since, Base included, has a unique chain id for exactly this reason.

### ⑤ Calldata, contract creation, access lists and gas limits

**Calldata.** Sam's payment to Remi is a call, not a transfer of ETH: `to` is the USDC contract, `value` is 0 and `data` holds 68 bytes ([[abi-calldata]] explains the encoding):

```text
a9059cbb                                   transfer(address,uint256)
000000000000000000000000f4fc10bfb8d46b47   to = Remi (padded
e50a392c1609a61611200fd8                   to 32 bytes)
0000000000000000000000000000000000000000   amount = 25,000,000
0000000000000000017d7840                   (0x17d7840)
```

Signed with Sam's teaching key for Base, the whole transaction is 178 bytes with hash `0x7e9d…8d4b`.

**Intrinsic gas.** Before any code runs, a transaction pays for being a transaction:

$$
g_0 = 21{,}000 + 16\,n_{\neq 0} + 4\,n_{0} + 2{,}400\,A + 1{,}900\,K
$$

where \(n_{\neq 0}\) and \(n_0\) count non-zero and zero bytes of `data`, \(A\) is the number of addresses and \(K\) the number of storage keys in the access list. A contract creation adds 32,000 plus 2 gas per 32-byte word of init code.

> [!EXAMPLE] Sam's 68 bytes of calldata
> They contain 28 non-zero and 40 zero bytes: \(g_0 = 21{,}000 + 16 \times 28 + 4 \times 40 = 21{,}000 + 448 + 160 = 21{,}608\) gas, before the USDC contract executes a single instruction. Since Pectra, EIP-7623 also sets a floor for data-heavy transactions — \(21{,}000 + 10 \times (n_0 + 4\,n_{\neq 0})\), here \(21{,}000 + 10 \times 152 = 22{,}520\) — and a transaction pays whichever is larger, standard gas or the floor. Sam's call executes plenty of code, so the floor never bites; [[gas-eip1559]] shows when it does.

**Contract creation.** If `to` is empty, `data` is init code: the node runs it, and whatever it returns becomes the new contract's code, stored at `keccak256(rlp([sender, nonce]))[12:]` ([[accounts-state]]). There is no special “deploy” transaction type — a deployment is just a transaction to nobody.

**Access lists.** Since EIP-2929 (2021) the first touch of an account costs 2,600 gas and of a storage slot 2,100 (“cold”), later touches 100 (“warm”). An access list pre-declares them at 2,400 per address and 1,900 per slot, which makes them warm from the start — a saving of about 100 gas per item, and only if the transaction really touches them. It is a small optimization today; the *block-level* access lists planned for Glamsterdam (EIP-7928) are a different mechanism, aimed at parallel execution.

**Gas limit.** `gasLimit` caps the work. If execution runs out, everything it did is reverted and the whole limit is paid. Since Fusaka (December 3, 2025) no transaction may set a limit above \(2^{24} = 16{,}777{,}216\) gas (EIP-7825), so even the largest transaction can fill at most about 28% of a 60M-gas block.

### ⑥ State of play (2026)

> [!FACT] Transaction formats as of September 2026
> - Type 2 is the default for ordinary users on Ethereum and its L2s; type 3 carries rollup data; type 4 is spreading: BundleBear counted 107.8M set-code transactions across the chains it tracks, 6.85M of them on Ethereum mainnet (September 27, 2026).
> - Limits in force: 16,777,216 gas per transaction (EIP-7825) and 10 MiB per RLP-encoded block (EIP-7934), both since Fusaka.
> - Next: Glamsterdam (not live; Sepolia on October 6, 2026, mainnet targeted for Q4 2026) would reprice intrinsic gas (EIP-2780) and add block-level access lists. Hegotá (planned for 2027) is scheduled to add **type 0x06 “frame” transactions** (EIP-8141, draft): native account abstraction and the intended path away from ECDSA-only signatures ahead of quantum computers.

The format has grown by accretion — one new type per big idea — while the core stayed the same: canonical bytes, a signature over them, and a hash of the result. Everything else in this stage, from fees to block building, operates on these bytes.

## @analogy
Think of a transaction as a bank transfer form printed with boxes of fixed meaning, where every box begins with a small number saying how many characters it holds. You fill in the country code (chain id), your check number (nonce), the most you'll pay for handling, the recipient, the amount and a memo. Then, instead of signing with ink, you take a fingerprint of the entire form and seal that fingerprint with a stamp only your hand can make. The bank never asks your name: it looks at the seal, and the seal itself reveals whose hand made it. The form's reference number, printed on your receipt, is a fingerprint of the form *including* the seal.

The mapping is close: the length-numbered boxes are RLP, the fingerprint is the signing hash, the seal is the ECDSA signature, “the seal reveals the hand” is public-key recovery, and the reference number is the transaction hash. A form stamped for Base is worthless at an Ethereum branch because the country code is under the seal.

Where it breaks: a real bank can phone you, reverse a mistake, or accept a slightly smudged form. Here nothing is forgiven — one wrong byte means a different signer or an invalid transaction — and there is no clerk to call; thousands of machines check the seal mechanically. And unlike paper, the same form can be copied perfectly by anyone; only the nonce stops a copy from being used again.

## @misconceptions
- **“A transaction contains my address in a ‘from’ field.”** — There is no such field. Every node recovers the sender from the signature, which is why a transaction cannot lie about who sent it.
- **“The transaction hash exists only after it is mined.”** — It is keccak256 of the signed bytes, known the moment the wallet signs. What mining (inclusion) adds is a block number and a receipt.
- **“The gas limit is what I pay.”** — It is a cap. You pay gas actually used times the effective price; the rest of the limit is never charged (unless execution runs out of gas).
- **“My Base signature works on Ethereum too, since the address is the same.”** — The chain id is inside the signed hash. The same key controls the same address everywhere, but each signature is valid on one chain only.
- **“RLP is just another JSON.”** — RLP has no field names and exactly one valid encoding per value; that uniqueness is what makes hashes and signatures well defined.

## @takeaways
- A type-2 transaction is nine fields (chainId, nonce, two fee caps, gasLimit, to, value, data, accessList) plus a signature (yParity, r, s); there is no “from” field.
- RLP writes each string and list as “length, then content”, with one canonical encoding; Remi's raw bytes start `02 f871` because the list is 113 bytes long.
- The signing hash covers `0x02 ‖ rlp(9 fields)`; the transaction hash covers all raw bytes including the signature — Remi's is `0x9116…e632`.
- EIP-2718 types: 0 legacy (chain id in `v`), 1 access list, 2 EIP-1559, 3 blob, 4 set code; 0x06 frame transactions are planned.
- Intrinsic gas is 21,000 plus 16/4 per calldata byte (and more for creation and access lists), with the EIP-7623 floor; no transaction may exceed \(2^{24}\) gas.

## @quiz
1. Why does an Ethereum transaction not need a “from” field?
   - [ ] Because the sender is written into the block header instead
   - [x] Because every node recovers the sender's public key, and so the address, from the signature and the signed fields
   - [ ] Because the RPC node you send it to adds your address
   - [ ] Because the nonce identifies the sender uniquely
   > Public-key recovery turns (signing hash, y, r, s) into a public key, whose hash gives the address. A declared field could lie; a recovered one cannot, and it saves 20 bytes.
2. How is the integer 1,024 encoded in RLP?
   - [ ] `0x0400`
   - [ ] `0x80`
   - [x] `0x820400`
   - [ ] `0xc20400`
   > 1,024 is `0x0400`, two bytes with no leading zero, so it is a short string: prefix \(\texttt{0x80} + 2 = \texttt{0x82}\), then the two bytes. `0xc2…` would be a list.
3. Mallory takes Remi's signed Base transaction and submits the identical bytes to Ethereum mainnet, where Remi also has ETH. What happens?
   - [ ] It executes, because the key and the address are the same on both chains
   - [ ] It executes only if Remi's mainnet nonce is also 0
   - [ ] It is included but reverts, costing Remi a fee
   - [x] It is rejected: the signed chain id is 8453, and changing it would change the recovered signer
   > The chain id is inside the signing hash. Mainnet nodes see chain id 8453 and refuse; if Mallory rewrote it to 1, the signature would recover some other, empty address.
4. What does the transaction hash `0x9116…e632` cover?
   - [ ] Only the nine content fields, like the signing hash
   - [x] All 116 raw bytes, including the type byte and the signature
   - [ ] The fields plus the block number it was included in
   - [ ] The signature only
   > The transaction hash is keccak256 of the raw signed bytes, so it exists before inclusion and changes if the transaction is re-signed. The signing hash is the one that excludes the signature.
5. Sam's USDC `transfer` calldata is 68 bytes: 28 non-zero, 40 zero. Ignoring execution, what is its intrinsic gas under standard pricing?
   - [ ] 21,000
   - [ ] 22,088
   - [x] 21,608
   - [ ] 22,520
   > \(21{,}000 + 16 \times 28 + 4 \times 40 = 21{,}608\). 22,520 is the EIP-7623 floor for the same data, which applies only if it exceeds the standard total including execution; 22,088 would price every byte at 16.
6. A raw transaction starts with the byte `0xf8`. What kind is it?
   - [ ] A type-2 EIP-1559 transaction
   - [ ] A blob transaction
   - [x] A legacy transaction: the bytes are a bare RLP list
   - [ ] An invalid transaction, since types go only up to 0x7f
   > Bytes of 0xc0 and above start an RLP list, which is how legacy transactions look. Typed transactions start with their type byte (0x01–0x04), followed by the RLP list.

## @further
- [EIP-2718: Typed Transaction Envelope](https://eips.ethereum.org/EIPS/eip-2718) — the one-byte type prefix and why legacy lists stay decodable.
- [EIP-1559: Fee market change](https://eips.ethereum.org/EIPS/eip-1559) — the type-2 fields and the exact signing payload.
- [EIP-155: Simple replay attack protection](https://eips.ethereum.org/EIPS/eip-155) — the chain id in the legacy `v` value.
- [ethereum.org: Recursive-length prefix (RLP) serialization](https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/) — the encoding rules with worked examples.
- [EIP-7825: Transaction gas limit cap](https://eips.ethereum.org/EIPS/eip-7825) — the \(2^{24}\) per-transaction cap activated in Fusaka.
- [EIP-8141: Frame Transaction](https://eips.ethereum.org/EIPS/eip-8141) — the draft type 0x06 planned for Hegotá.

## @next
Remi's form said “at most 0.012 gwei per gas”, yet on Base Remi paid half that — and on Ethereum L1 the same form would not even have been includable. Who sets the price, why does Ethereum destroy most of it, and what makes it jump 12.5% in one block? [[gas-eip1559]] answers with the exact formula.
