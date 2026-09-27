---
id: accounts-state
prereqs: what-is-blockchain, first-transaction, merkle-trees, nodes-clients
demo: accounts-state
---

# Accounts & World State: What Ethereum Remembers

## @hook
After Remi's thank-you payment, what did every node actually write down? Not a sentence like “Remi paid Sam”. Just new numbers in two small records: Remi's counter went from 0 to 1, and a few balances moved. The chain's entire memory is a table of such records, sealed by a single 32-byte hash.

## @bridge
In [[nodes-clients]] we met the machines that keep a copy of the chain and re-execute every block, and in [[what-is-blockchain]] we called the whole system one shared state machine. This lesson opens that state: what an account is, what the “world state” contains, how one root hash commits to all of it, and exactly how Remi's first transaction from [[first-transaction]] changed it. This lesson builds Idea ① — state — with a side of Idea ② (one root hash lets anyone verify a single piece of the state).

## @intuition
Imagine one enormous table that every node keeps. Each row is an **account**, and each row is found by its address — the 20 bytes you met in [[wallets-keys]]. Every row has just four columns:

- a **nonce**, a counter of how many transactions the account has sent;
- a **balance** in ETH;
- **code**, a program, which is empty for a person's wallet;
- **storage**, a private key-value table that only the code can write to.

That table, at one moment, is the **world state**. A transaction is an instruction to change some cells of it. A block is a batch of such instructions. Nothing else is remembered: no “messages”, no “folders”, no list of who paid whom — just the current values in every row.

There are two kinds of rows. An **externally owned account (EOA)** is controlled by a private key and has no code. Remi's and Sam's accounts are EOAs. A **contract account** has code and storage but no private key; it acts only when a transaction or another contract calls it ([[smart-contracts]] looks at what such a program can and cannot do). The USDC token on Base is a contract account at `0x8335…2913`.

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="The world state as a tree: one root hash commits to every account, and a contract's storage hangs below it">
<defs><marker id="accounts-state-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="8" width="200" height="42" rx="8" class="fx-hl"/>
<text x="340" y="26" text-anchor="middle" class="fx-t-b">state root</text>
<text x="340" y="42" text-anchor="middle" class="fx-t-sm">32 bytes, in every block header</text>
<line x1="300" y1="50" x2="130" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<line x1="340" y1="50" x2="340" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<line x1="380" y1="50" x2="550" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<text x="470" y="66" class="fx-t-sm">key = keccak256(address)</text>
<rect x="20" y="90" width="200" height="124" rx="8" class="fx-box"/>
<text x="120" y="110" text-anchor="middle" class="fx-t-b">Remi · EOA</text>
<text x="32" y="134" class="fx-t-sm">nonce 1</text>
<text x="32" y="154" class="fx-t-sm">balance 0.014999874 ETH</text>
<text x="32" y="174" class="fx-t-sm">storageRoot = empty trie</text>
<text x="32" y="194" class="fx-t-sm">codeHash = hash of no code</text>
<rect x="240" y="90" width="200" height="124" rx="8" class="fx-box"/>
<text x="340" y="110" text-anchor="middle" class="fx-t-b">Sam · EOA</text>
<text x="252" y="134" class="fx-t-sm">nonce 1</text>
<text x="252" y="154" class="fx-t-sm">balance ≈ 0.015 ETH</text>
<text x="252" y="174" class="fx-t-sm">storageRoot = empty trie</text>
<text x="252" y="194" class="fx-t-sm">codeHash = hash of no code</text>
<rect x="460" y="90" width="200" height="124" rx="8" class="fx-blue"/>
<text x="560" y="110" text-anchor="middle" class="fx-t-b">USDC · contract</text>
<text x="472" y="134" class="fx-t-sm">nonce 1</text>
<text x="472" y="154" class="fx-t-sm">balance 0 ETH</text>
<text x="472" y="174" class="fx-t-hl">storageRoot → its storage</text>
<text x="472" y="194" class="fx-t-sm">codeHash = keccak256(code)</text>
<line x1="560" y1="214" x2="560" y2="246" class="fx-line-hl" marker-end="url(#accounts-state-ah)"/>
<rect x="400" y="248" width="270" height="64" rx="8" class="fx-box2"/>
<text x="535" y="267" text-anchor="middle" class="fx-t-b">USDC's storage (slot → value)</text>
<text x="412" y="286" class="fx-t-sm">balances[Sam] → 75,000,000 (75 USDC)</text>
<text x="412" y="304" class="fx-t-sm">balances[Remi] → 25,000,000 (25 USDC)</text>
<text x="20" y="262" class="fx-t">Sam's USDC is not in Sam's row.</text>
<text x="20" y="282" class="fx-t-sm">Token balances are numbers inside the token</text>
<text x="20" y="298" class="fx-t-sm">contract's storage; only ETH sits in an account.</text>
</svg>
<figcaption>Figure 1 · The world state after Sam's 25 USDC payment and Remi's 0.005 ETH thank-you (balances illustrative). Each account is four fields; a contract's storage hangs under its storageRoot, and all of it is committed to by one state root.</figcaption>
</figure>

Now watch what Remi's thank-you did. Suppose Remi's account on Base held 0.02 ETH and Sam's about 0.01 ETH (illustrative balances; Sam has already spent a sliver on gas for the USDC payment). The block that included the transaction had a base fee of 0.005 gwei, and Remi's tip was 0.001 gwei, so each unit of gas cost 0.006 gwei:

| Field | Before | After | Why |
|---|---|---|---|
| Remi · nonce | 0 | **1** | one transaction sent |
| Remi · balance | 0.02 ETH | **0.014999874 ETH** | 0.005 ETH sent + 0.000000126 ETH fee |
| Sam · balance | ≈ 0.01 ETH | **≈ 0.015 ETH** | 0.005 ETH received |
| block producer · balance | … | **+21 gwei** | the tip (the 105-gwei base-fee part: see below) |
| Remi · code, storage | empty | empty | untouched |
| everything else | … | … | untouched |

Four cells changed out of hundreds of millions of accounts. **A transaction is a state transition: a precise edit to a few cells of one shared table.** The 126 gwei fee left Remi's balance but reached no one as a gift: 21 gwei went to whoever produced the block, and 105 gwei was the base-fee part, which Ethereum's L1 destroys (on Base the operator collects it — more in [[gas-eip1559]]).

> [!REMI] What the payment really changed
> Sam paid for the early-access pass first, and that payment did **not** touch a “USDC column” in Sam's row, because there is none. It changed two storage slots inside the USDC contract: Sam's entry went down by 25,000,000 base units and Remi's went up by the same amount. Remi's thank-you then changed Remi's nonce and two ETH balances. When Remi later opens a block explorer, the “token balance” page is a view of the USDC contract's storage, not of Remi's own account.

The nonce deserves a closer look. Every signed transaction carries the sender's nonce inside the signature. A node accepts it only if that number equals the account's current nonce, and the moment it is accepted the account's nonce goes up by one. Think of checks that must be cashed in number order, where check #0 can never be cashed twice because the bank's counter has moved on. Try it: broadcast Remi's real signed transaction, then let Mallory replay it.

::demo[accounts-state-replay]

> [!THINK] Remi's signed transaction is public: anyone can copy its 116 bytes from a block explorer. If Mallory broadcasts the same bytes again tomorrow, does Sam receive another 0.005 ETH?
> Predict before you open the answer.
> ---
> No. The bytes say “nonce 0”, and Remi's account is already at nonce 1, so every node rejects them as “nonce too low”. Mallory cannot change the nonce either: the signature covers it, so an edited copy recovers to a different, empty address. The same bytes on another chain fail too, because the chain id is signed as well.

We'll take it in five parts:

- ① Two kinds of accounts, four fields
- ② The world state and its root
- ③ The state-transition function, step by step
- ④ Nonces: replay protection, ordering and contract addresses
- ⑤ State growth, EIP-7702 and the state of play (2026)

## @mechanics

### ① Two kinds of accounts, four fields

Formally, the world state \(\sigma\) maps each 20-byte address \(a\) to a four-field record:

$$
\sigma[a] = (\text{nonce},\ \text{balance},\ \text{storageRoot},\ \text{codeHash})
$$

where

- **nonce** — for an EOA, the number of transactions it has sent; for a contract, the number of contracts it has created (a new contract starts at 1, since EIP-161).
- **balance** — ETH in wei, \(1 \text{ ETH} = 10^{18}\) wei.
- **storageRoot** — the root hash of the account's own storage trie, a map from 32-byte slots to 32-byte values ([[storage-layout]] shows how Solidity uses it). An account with no storage has the empty-trie root `0x56e8…b421`, which is simply \(\text{keccak256}(\texttt{0x80})\).
- **codeHash** — keccak256 of the account's code. An account with no code has \(\text{keccak256}(\text{empty}) =\) `0xc5d2…a470`.

The account itself is stored as the RLP encoding (the byte format of [[transactions]]) of those four fields. Remi's record after the thank-you is 77 bytes:

```text
f84b                      list header: 75 bytes follow
01                        nonce = 1
87 354a4e51721400         balance = 14,999,874,000,000,000 wei
a0 56e81f17…e363b421      storageRoot (empty trie)
a0 c5d24601…5d85a470      codeHash (no code)
```

The two kinds of account differ in who controls them and how they come to exist:

| | Externally owned account (EOA) | Contract account |
|---|---|---|
| Controlled by | a private key ([[signatures]]) | its own code |
| Has code? | no (unless it delegates via EIP-7702, ⑤) | yes |
| Can start a transaction? | yes — every transaction starts at an EOA | no — it only reacts to calls |
| Address comes from | last 20 bytes of keccak256(public key) | the creator's address + nonce (CREATE) or a salt (CREATE2) |
| Examples | Remi, Sam, Mallory | USDC at `0x8335…2913`, later Harbor's HBR token |

An EOA does not need to be “registered”. Any address can receive ETH, and the account simply appears in the state the first time it has a non-zero balance or nonce. That is why Sam could hand Remi an address from a phone and receive money seconds later.

### ② The world state and its root

Ethereum keeps \(\sigma\) in a **Merkle-Patricia trie** (MPT): a tree in which every node is identified by the hash of its children ([[merkle-trees]]). The key of each account is not its address but the hash of it:

$$
\text{stateRoot} = \text{TrieRoot}\big(\{\ \text{keccak256}(a) \mapsto \text{rlp}(\sigma[a])\ \}\big)
$$

where \(a\) ranges over every account, \(\text{rlp}(\sigma[a])\) is the 77-or-so-byte record above, and TrieRoot is the hash at the top of the trie. Hashing the key spreads accounts evenly: Remi's path starts with the nibbles of \(\text{keccak256}(\text{Remi}) =\) `0x490f…2fff`, Sam's with `0xfcad…6b18`, so nobody can cheaply create millions of accounts crowding one deep branch.

> [!EXAMPLE] One byte changes everything
> Remi's balance moved from 20,000,000,000,000,000 wei to 14,999,874,000,000,000 wei. That changed Remi's 77-byte record, hence the hash of the leaf holding it, hence every hash on the path up to the root. A node that computes a different stateRoot for the same block after re-executing it has found either a bug or a fraud — and rejects the block ([[nodes-clients]]).

Every block header carries three such roots:

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="A block header holds three roots: state, transactions and receipts">
<defs><marker id="accounts-state-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="200" height="234" rx="8" class="fx-box"/>
<text x="120" y="38" text-anchor="middle" class="fx-t-b">block header</text>
<text x="36" y="64" class="fx-t-sm">parentHash</text>
<text x="36" y="92" class="fx-t-hl">stateRoot</text>
<text x="36" y="120" class="fx-t-hl">transactionsRoot</text>
<text x="36" y="148" class="fx-t-hl">receiptsRoot</text>
<text x="36" y="176" class="fx-t-sm">baseFeePerGas</text>
<text x="36" y="204" class="fx-t-sm">gasUsed / gasLimit</text>
<text x="36" y="232" class="fx-t-sm">number, timestamp, …</text>
<line x1="110" y1="88" x2="298" y2="49" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<line x1="160" y1="116" x2="298" y2="131" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<line x1="130" y1="144" x2="298" y2="213" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<rect x="300" y="14" width="360" height="70" rx="8" class="fx-blue"/>
<text x="316" y="36" class="fx-t-b">state trie — the world state after the block</text>
<text x="316" y="56" class="fx-t-sm">key: keccak256(address)</text>
<text x="316" y="74" class="fx-t-sm">value: rlp([nonce, balance, storageRoot, codeHash])</text>
<rect x="300" y="96" width="360" height="70" rx="8" class="fx-box2"/>
<text x="316" y="118" class="fx-t-b">transactions trie — what was asked</text>
<text x="316" y="138" class="fx-t-sm">key: position in the block</text>
<text x="316" y="156" class="fx-t-sm">value: the raw signed tx (Remi's: 116 bytes)</text>
<rect x="300" y="178" width="360" height="70" rx="8" class="fx-box2"/>
<text x="316" y="200" class="fx-t-b">receipts trie — what happened</text>
<text x="316" y="220" class="fx-t-sm">key: position in the block</text>
<text x="316" y="238" class="fx-t-sm">value: status, gas used, logs bloom, logs</text>
</svg>
<figcaption>Figure 2 · Three roots in every header. The transactions root commits to the inputs, the receipts root to the outcomes (success or failure, gas, logs), and the state root to the resulting world state. A light client holding a trusted header can check any account, transaction or receipt with a short Merkle proof.</figcaption>
</figure>

Two consequences are easy to miss:

- **The state holds only current values.** “What was Remi's balance last March?” is not in the state. It can be rebuilt by replaying blocks, which is what an *archive node* has done and stored; a normal full node keeps recent states only ([[nodes-clients]]).
- **A receipt is not the state.** The receipt says “status 1, 21,000 gas used, no logs” for Remi's transaction. Wallets and explorers read receipts and logs to show history; contracts cannot read either ([[events-logs]]).

### ③ The state-transition function, step by step

The whole protocol fits in one line:

$$
\sigma' = \Upsilon(\sigma,\ T)
$$

where \(\sigma\) is the world state before, \(T\) one transaction, \(\Upsilon\) the rules (the “state-transition function”, written upsilon in the Yellow Paper) and \(\sigma'\) the state after. A block applies \(\Upsilon\) once per transaction, in order. For an EIP-1559 transaction the rules are, in order:

1. **Validity checks** — any failure means the transaction is invalid and cannot be in a block at all: the signature recovers a sender \(a\); the chain id matches; \(T.\text{nonce} = \sigma[a].\text{nonce}\); the gas limit covers the intrinsic cost (21,000 for a transfer) and is at most \(2^{24} = 16{,}777{,}216\) (the per-transaction cap since Fusaka); \(\text{maxFeePerGas} \ge\) the block's base fee; and the balance covers \(\text{gasLimit} \times \text{maxFeePerGas} + \text{value}\).
2. **Commit to paying** — increment the sender's nonce and deduct \(\text{gasLimit} \times p\) up front, where \(p\) is the effective gas price.
3. **Execute** — move `value`, then run the recipient's code if it has any, or create a contract if `to` is empty.
4. **Refund** — return the unused gas (\(\text{gasLimit} - g\)) at price \(p\), plus any storage refunds (capped at one fifth of the gas used).
5. **Pay** — the block producer receives \(g \times \tau\) (the tip); the base-fee part \(g \times b\) is burned on Ethereum.

For a plain value transfer with gas used \(g\), base fee \(b\), tip \(\tau\), effective price \(p = b + \tau\) and value \(v\), the balances change like this:

$$
\begin{aligned}
\Delta\,\text{bal}(\text{sender}) &= -\,(v + g\,p) \\
\Delta\,\text{bal}(\text{recipient}) &= +\,v \\
\Delta\,\text{bal}(\text{block producer}) &= +\,g\,\tau \\
\text{burned} &= g\,b
\end{aligned}
$$

where \(g\) is in gas, \(b, \tau, p\) in wei per gas, and the sum of the three balance changes is \(-g\,b\): **total ETH shrinks by exactly the burn**, and by nothing else.

> [!EXAMPLE] Remi's thank-you, checked cell by cell
> \(v = 0.005\) ETH, \(g = 21{,}000\), \(b = 0.005\) gwei, \(\tau = 0.001\) gwei, so \(p = 0.006\) gwei.
> - Fee: \(g\,p = 21{,}000 \times 0.006 = 126\) gwei \(= 0.000000126\) ETH, so Remi's balance falls by \(0.005000000126\) ETH: from 0.02 to 0.014999874 ETH.
> - Sam: \(+0.005\) ETH. Block producer: \(21{,}000 \times 0.001 = 21\) gwei.
> - Base-fee part: \(21{,}000 \times 0.005 = 105\) gwei. Check: \(126 - 21 = 105\).
>
> On Ethereum L1 those 105 gwei would be burned. Base runs the same fee formula but the base-fee revenue is collected by the chain's operator instead: on September 26, 2026 Base's users paid about $66.6k in fees while Base spent about $357 on L1 (growthepie).

> [!WARN] A failed transaction still costs money
> Steps 1 and 2 happen before execution. If step 3 fails — a revert, running out of gas — its state changes are undone, but the nonce stays incremented and the gas actually burned is not refunded. A swap that reverts because the price moved still shows up on the explorer as “Fail” with a fee. Only a transaction that fails step 1 leaves no trace, because it never enters a block.

### ④ Nonces: replay protection, ordering and contract addresses

The rule \(T.\text{nonce} = \sigma[a].\text{nonce}\) does three jobs at once:

- **Replay protection on one chain.** A signed transaction can be executed once: afterwards the account's nonce has moved past it. That is what the replay demo above shows with Remi's real signature. Replay across chains is stopped by a second field, the chain id, which is also inside the signature ([[transactions]]).
- **Strict ordering.** Nonce 5 cannot be included before nonce 4. If Remi sends nonce 4 with a fee too low to be picked up, nonces 5, 6 and 7 wait behind it — the classic “stuck transaction”. The fix is to replace nonce 4 with a higher-fee version, the subject of [[tx-lifecycle]].
- **Unique contract addresses.** A contract created with `CREATE` gets an address computed from its creator and the creator's nonce:

$$
\text{address} = \text{keccak256}\big(\text{rlp}([\,\text{sender},\ \text{nonce}\,])\big)[12{:}32]
$$

where \(\text{sender}\) is the creating account's 20-byte address, \(\text{nonce}\) its nonce at that moment, and \([12{:}32]\) means “keep the last 20 of the 32 hash bytes”.

> [!EXAMPLE] Where Remi's first contract lands
> \(\text{rlp}([\text{Remi}, 0])\) is the 23 bytes `d694 f4fc10bf…11200fd8 80` (a 22-byte list: a 20-byte string, then the integer 0 as the empty string `80`). Its keccak256, cut to 20 bytes, is `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`. That is where the first contract Remi's account creates at nonce 0 will live on *any* EVM chain — the address HBR gets on Base Sepolia in [[deploy-upgrade]]. At nonce 1 it would be `0x81e2…DB18` instead — which is where HBR ends up on Base mainnet, because Remi's nonce 0 there went to the thank-you. The address depends on the nonce, not on the code.

A contract's own nonce counts the contracts *it* creates, which is why factories can compute their children's addresses in advance. `CREATE2` replaces the nonce with a chosen salt and the code hash, so an address can be known before anything is deployed ([[deploy-upgrade]]).

### ⑤ State growth, EIP-7702 and the state of play (2026)

**State is forever by default.** Every new account and every new storage slot must be kept by every full node, while an old block can be pruned. Yet the fee for creating state is paid once: writing a fresh storage slot costs 20,000 gas, and a 21,000-gas transfer that creates a brand-new account costs no more than one to an existing account. Unused state piles up — an Ethereum Foundation team found that about 80% of the state had not been touched for more than a year (December 2025).

> [!FACT] State, trees and accounts — as of September 2026
> - **Repricing is coming but not live.** Glamsterdam (Sepolia on October 6, 2026; mainnet targeted for Q4 2026, no date) includes EIP-8037, which meters “state gas” separately: a new storage slot would cost 97,920 state gas and a new account 183,600. EIP-2780 keeps a plain transfer to an existing account at 21,000 but charges the 183,600 when a transfer creates the account.
> - **The trie will change.** Verkle trees are no longer the plan; EIP-7864 (draft) proposes a unified binary tree, and the Foundation expects the migration to start in a fork after Hegotá. The long-term goal is statelessness: validating blocks with proofs instead of holding the whole state.
> - **EOAs can now carry code.** Since Pectra (May 7, 2025), EIP-7702 lets an EOA set its code to a *delegation designator* `0xef0100 ‖ address`, so it runs the code of another contract while keeping its key and its history. The delegation persists until replaced. BundleBear counted 12.3M live 7702 accounts on Ethereum mainnet on September 27, 2026 — and in early June 2025 Wintermute reported that over 97% of delegations then pointed to “sweeper” contracts on compromised keys. [[account-abstraction]] covers the good uses and the phishing.

So the line between the two kinds of account is blurring: a 7702 account has a key *and* code. What stays true is the four-field record, the single root that commits to all of it, and the nonce that keeps every signed instruction to exactly one use.

## @analogy
Think of the world state as a public land registry that thousands of clerks keep identical copies of. Every property has one folder, and every folder has the same four sheets: a counter of how many deeds the owner has signed, the cash held in escrow, and — only for company folders — a rulebook and a filing cabinet that the rulebook alone may open. At closing time the clerks seal the whole registry with one wax stamp whose pattern depends on every sheet in every folder; that stamp is the state root. A deed (a transaction) must carry the owner's signature and the next number on the owner's counter. A clerk who sees deed #0 a second time just points at the counter, which already reads 1.

The pieces map cleanly: the folder is the account, the counter is the nonce, the rulebook is the code, the cabinet is storage, and a token like USDC is a company whose cabinet lists who owns how many shares — which is why Sam's USDC sits in USDC's cabinet, not in Sam's folder.

Where the analogy breaks: a real registry has one trusted office, and a clerk's stamp means “trust us”. Here no clerk is trusted — each one recomputes every change and the stamp itself, and a single wrong digit gives a different stamp that everyone else rejects. A real registry also keeps its old records on file; the world state holds only the latest sheets, and the history lives in the chain of blocks.

## @misconceptions
- **“My tokens are stored in my wallet.”** — Your account holds only ETH, a nonce and (with EIP-7702) a delegation. Token balances are entries in each token contract's storage; a wallet reads them from there.
- **“The state keeps the full history of every balance.”** — It keeps only current values. History lives in blocks and receipts, and archive nodes rebuild old states by replaying them.
- **“A transaction that fails costs nothing.”** — Once included, a failed transaction still uses its nonce and pays for the gas it burned; only its other state changes are rolled back.
- **“A contract can wake up and send a payment by itself.”** — Every transaction starts at an EOA. A contract runs only when called, which is why scheduled actions need someone (a keeper, a bot, a user) to send the call.
- **“The nonce is a random number, like in mining.”** — For accounts it is a plain counter. That is exactly what makes replay protection and ordering work.

## @takeaways
- The world state maps every address to four fields: nonce, balance, storageRoot, codeHash; EOAs have a key and no code, contracts have code and no key.
- One state root in each block header commits to the entire state; a single changed byte changes the root, which is what lets nodes and light clients verify.
- A transaction is a state transition \(\sigma' = \Upsilon(\sigma, T)\): validity checks, nonce + upfront fee, execution, refund, tip to the producer and the base fee burned on L1.
- The nonce must equal the account's counter, so each signed transaction runs at most once, in order; `CREATE` addresses come from the creator and its nonce.
- Token balances live in contract storage; state grows forever and is being repriced (Glamsterdam, not yet live), and EIP-7702 lets EOAs carry code.

## @quiz
1. Remi's 0.005 ETH thank-you is included in a block. Which cells of the world state change?
   - [ ] Remi's nonce and balance, Sam's nonce and balance, and a new “payments” record
   - [x] Remi's nonce and balance, and Sam's balance (plus the block producer's balance for the tip)
   - [ ] Only the two balances; nonces change only for contract calls
   - [ ] Remi's code hash, because Remi signed something new
   > A transfer increments the sender's nonce and moves value and fees between balances. Sam's nonce counts transactions Sam *sends*, so receiving leaves it alone, and nothing like a “payments record” exists in the state — history lives in blocks and receipts.
2. Mallory copies Remi's signed transaction from a block explorer and broadcasts the identical bytes a day later. What happens?
   - [ ] Sam receives another 0.005 ETH, because the signature is valid
   - [ ] Mallory receives 0.005 ETH, because Mallory broadcast it
   - [x] Nodes reject it: it says nonce 0, but Remi's account is already at nonce 1
   - [ ] It is accepted but reverts, and Remi pays the fee again
   > The nonce is inside the signed bytes and must equal the account's current nonce. After the first inclusion Remi's nonce is 1, so the copy is invalid and never enters a block — no fee, no transfer.
3. Where is the record that Sam owns 75 USDC?
   - [ ] In a USDC field of Sam's account
   - [ ] In Sam's storage, written by the USDC contract
   - [ ] In the receipt of the last transfer
   - [x] In a storage slot of the USDC contract's account, under its storageRoot
   > Accounts have no token fields. The USDC contract keeps a mapping from owner to balance in its own storage; a transfer rewrites two of those slots, which changes USDC's storageRoot and so the state root.
4. A contract call runs out of gas after using its whole 60,000 gas limit. What is the state afterwards?
   - [ ] Unchanged: failed transactions are dropped from the block
   - [x] The sender's nonce went up and the gas was paid; everything the call changed is rolled back
   - [ ] The call's changes are kept up to the point where gas ran out
   - [ ] The sender's nonce is unchanged, but the fee was paid
   > Validity checks, the nonce increment and the fee happen before execution. A failure inside execution reverts only the execution's effects; the transaction stays in the block with status 0.
5. Remi's account, now at nonce 3, deploys a contract with `CREATE`. What decides the new contract's address?
   - [ ] The hash of the contract's code
   - [ ] The block number and Remi's address
   - [x] keccak256 of rlp([Remi's address, 3]), last 20 bytes — known before the deployment
   - [ ] A random value chosen by the block producer
   > `CREATE` addresses depend only on the creator and its nonce, so anyone can predict them — which is how Remi can publish HBR's future address in advance. Code-dependent addresses are what `CREATE2` adds.

## @further
- [Ethereum Yellow Paper](https://ethereum.github.io/yellowpaper/paper.pdf) — the formal definitions of the world state \(\sigma\), accounts and the state-transition function \(\Upsilon\).
- [ethereum.org: Ethereum accounts](https://ethereum.org/en/developers/docs/accounts/) — EOAs vs contract accounts, with the four account fields.
- [ethereum.org: Merkle Patricia Trie](https://ethereum.org/en/developers/docs/data-structures-and-encoding/patricia-merkle-trie/) — how the state, transaction and receipt tries are built and why keys are hashed.
- [EIP-7702: Set Code for EOAs](https://eips.ethereum.org/EIPS/eip-7702) — the delegation designator that lets an EOA carry code.
- [EIP-7864: Ethereum state using a unified binary tree](https://eips.ethereum.org/EIPS/eip-7864) — the draft that replaced the Verkle plan.
- [The future of state (Ethereum Foundation, December 2025)](https://blog.ethereum.org/en/2025/12/16/future-of-state) — state growth, the 80%-untouched finding and the road to statelessness.

## @next
Remi's thank-you reached the state transition as a 116-byte message. What exactly is in those bytes, how are they packed, and how can a node tell that Remi, and not Mallory, signed them? [[transactions]] takes the message apart byte by byte.
