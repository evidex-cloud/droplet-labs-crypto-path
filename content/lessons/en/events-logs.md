---
id: events-logs
prereqs: evm, storage-layout, abi-calldata
demo: events-logs
---

# Events & Logs: How the Chain Tells the World What Happened

## @hook
Sam pays Remi 25 USDC on Base, and a moment later Remi's wallet shows "+25 USDC" without ever reading USDC's storage. It read one log: three 32-byte topics and one data word that the USDC contract wrote while it ran. Logs are the chain's outbox — cheap to write, easy for the world to search, and invisible to every contract, including the one that wrote them.

## @bridge
In [[abi-calldata]] we followed a call *into* a contract: a 4-byte selector and ABI-encoded arguments. This lesson follows the news *out*. While a contract runs it can emit events; the EVM records them as logs in the transaction's receipt, outside the storage that [[storage-layout]] mapped. This lesson builds Idea ① — state: a log is a by-product of a state transition, not part of the state — and leans on Idea ② — verification: every receipt is committed in the block header, so a log can be proven.

## @intuition
Think of the USDC contract as a vault with a printer bolted to it. The vault is storage: one number per account, overwritten on every transfer. After Sam's payment the vault knows that Remi holds 25 USDC more — but not when, why or from whom. The printer is the event: every transfer prints one line, "Sam → Remi, 25,000,000 units", and drops it into the transaction's receipt. Wallets, block explorers, tax tools and Harbor's web shop read the printed lines, not the vault.

Here is the line Sam's payment printed, with the same bytes the demos below compute:

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Sam's payment: transaction, receipt, and the log with its address, topics and data">
<defs><marker id="events-logs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="96" rx="8" class="fx-box"/>
<text x="85" y="42" text-anchor="middle" class="fx-t-b">Transaction</text>
<text x="85" y="62" text-anchor="middle" class="fx-t-sm">from Sam</text>
<text x="85" y="80" text-anchor="middle" class="fx-t-sm">to the USDC contract</text>
<text x="85" y="98" text-anchor="middle" class="fx-t-sm">transfer(Remi, 25 USDC)</text>
<line x1="160" y1="68" x2="186" y2="68" class="fx-line" marker-end="url(#events-logs-ah)"/>
<rect x="190" y="20" width="150" height="150" rx="8" class="fx-box2"/>
<text x="265" y="42" text-anchor="middle" class="fx-t-b">Receipt</text>
<text x="205" y="66" class="fx-t-sm">status: 1 (success)</text>
<text x="205" y="86" class="fx-t-sm">cumulativeGasUsed</text>
<text x="205" y="106" class="fx-t-sm">logsBloom: 256 bytes</text>
<text x="205" y="130" class="fx-t-hl">logs: [ log 0 ]</text>
<line x1="340" y1="126" x2="366" y2="126" class="fx-line-hl" marker-end="url(#events-logs-ah)"/>
<rect x="370" y="10" width="300" height="200" rx="8" class="fx-box"/>
<text x="520" y="30" text-anchor="middle" class="fx-t-b">log 0</text>
<rect x="380" y="40" width="280" height="28" rx="5" class="fx-box2"/>
<text x="388" y="58" class="fx-t-sm">address 0x8335…2913 = USDC (set by the EVM)</text>
<rect x="380" y="72" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="90" class="fx-t-sm">topic0 0xddf2…b3ef = keccak256(signature)</text>
<rect x="380" y="104" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="122" class="fx-t-sm">topic1 0x0000…9081 = Sam (from, indexed)</text>
<rect x="380" y="136" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="154" class="fx-t-sm">topic2 0x0000…0fd8 = Remi (to, indexed)</text>
<rect x="380" y="168" width="280" height="28" rx="5" class="fx-area-ok"/>
<text x="388" y="186" class="fx-t-sm">data 0x0000…017d7840 = 25,000,000 units</text>
<rect x="10" y="222" width="330" height="48" rx="8" class="fx-box"/>
<text x="175" y="242" text-anchor="middle" class="fx-t-b">Block header</text>
<text x="175" y="260" text-anchor="middle" class="fx-t-sm">receiptsRoot · logsBloom (OR of all receipts)</text>
<line x1="265" y1="222" x2="265" y2="174" class="fx-line-muted fx-dash" marker-end="url(#events-logs-ah)"/>
<text x="272" y="200" class="fx-t-sm">commits to</text>
</svg>
<figcaption>Figure 1 · The receipt of Sam's payment holds one log. The EVM stamps the emitting address; the contract chooses the topics (searchable) and the data (readable). The block header commits to every receipt, so this line can later be proven.</figcaption>
</figure>

A log has three parts:

- **address** — which contract wrote it. The EVM fills this in; no contract can fake it.
- **topics** — up to four 32-byte words that nodes can search. The first is almost always the fingerprint of the event's signature, `keccak256("Transfer(address,address,uint256)")`, which starts `0xddf2…`. The others hold the arguments marked `indexed`: here Sam as `from` and Remi as `to`, each padded to 32 bytes.
- **data** — everything else, ABI-encoded as in [[abi-calldata]]: here one 32-byte word, `0x…017d7840` = 25,000,000 base units = 25 USDC.

Why not simply keep a history in storage? Because storage is the most expensive resource on the chain. Writing one amount into a fresh storage slot costs 22,100 gas; this entire log line costs 1,756 gas. **Logs are the cheap, append-only channel from contracts to the outside world.** The price of that cheapness: logs are write-only. No instruction lets a contract read a log — not even its own, not even in the same transaction.

> [!REMI] "Paid" within seconds
> Remi wants Harbor's shop page to flip Sam's early-access pass from "pending" to "paid" the moment the money lands. The page does not poll balances. It asks a Base node for logs emitted by the USDC contract whose topic0 is `Transfer` and whose topic2 is Remi's address padded to 32 bytes. Sam's payment matches, the decoded value is 25,000,000, and the page marks the pass as paid. Once HBR exists ([[build-erc20]]), the same trick will drive every HBR balance the page shows.

> [!THINK] Remi's first transaction sent 0.005 ETH to Sam on Base. How many logs are in its receipt?
> Predict before you open the answer.
> ---
> Zero. A plain ETH transfer runs no contract code, and today only code emits logs. That is why wallets and explorers track ETH movements through transactions, balance changes and execution traces instead. A Glamsterdam proposal, EIP-7708 (scheduled, not live), would make every ETH transfer emit an ERC-20-style `Transfer` log.

The main demo at the end lets you encode any of four events and then filter a stream of Harbor logs exactly as a node does. We'll take it in six parts:

- ① The LOG instructions and what a log costs
- ② Topics and data: what you can search, what you can read
- ③ Receipts and the bloom filter
- ④ Reading logs: `eth_getLogs`, subscriptions, indexers and reorgs
- ⑤ What logs cannot do — and what to emit
- ⑥ State of play (September 2026)

## @mechanics

### ① The LOG instructions and what a log costs

The EVM has five logging instructions, `LOG0` to `LOG4` (opcodes `0xa0` to `0xa4`); the digit is the number of topics. `LOGn` pops a memory offset and a size — the data — and then \(n\) topic words from the stack. It appends the record `{address, topics, data}` to the transaction's list of logs, where `address` is the account whose storage context is running. Inside a `DELEGATECALL` that is the calling proxy, not the library whose code runs — a detail [[deploy-upgrade]] will need.

In Solidity you declare an event and emit it:

```solidity
// fragment: inside an ERC-20 contract
event Transfer(address indexed from, address indexed to, uint256 value);

function _update(address from, address to, uint256 value) internal {
    // ... move `value` in the balances mapping ...
    emit Transfer(from, to, value); // compiles to LOG3
}
```

The gas price of a log is set per topic and per byte:

$$
g_{\text{LOG}} = 375 + 375\,t + 8\,\ell + g_{\text{mem}}
$$

where \(t\) is the number of topics (0 to 4), \(\ell\) the length of the data in bytes, and \(g_{\text{mem}}\) the memory-expansion charge that applies only if the data reaches past the memory already in use ([[evm]]: \(3a + \lfloor a^2/512 \rfloor\) for \(a\) words of memory).

> [!EXAMPLE] What Sam's receipt line cost
> USDC's `Transfer` has three topics and one data word: \(375 + 375 \times 3 + 8 \times 32 = 375 + 1{,}125 + 256 = 1{,}756\) gas. An ERC-721 `Transfer` indexes the token id as well, so \(t = 4\) and \(\ell = 0\): \(375 + 1{,}500 = 1{,}875\) gas. Keeping the same three words in fresh storage slots instead would cost at least \(3 \times 22{,}100 = 66{,}300\) gas — about 38 times more.

Two rules follow from how logs are stored. First, **a reverted call leaves no logs**: they are rolled back together with the failed call's state changes, while the gas already burned stays burned. Second, `LOG` counts as a state change, so it fails inside a `STATICCALL`, the read-only call type. Run a real `LOG` instruction in the teaching EVM and watch the gas split into its parts:

::demo[events-logs-emit]

### ② Topics and data: what you can search, what you can read

The split between topics and data is a trade-off between **searchable** and **readable**:

| | topics | data |
|---|---|---|
| size | at most 4 words of 32 bytes | any length |
| holds | topic0 = signature hash, then the `indexed` arguments | the other arguments, ABI-encoded |
| a node can filter on it | yes, by exact value | no |
| gas | 375 per topic | 8 per byte |

The fingerprint in topic0 is a plain hash of the canonical signature:

$$
\text{topic}_0 = \text{keccak256}\big(\texttt{Transfer(address,address,uint256)}\big)
$$

where the signature is the event's name followed by its argument types, with no spaces and no parameter names — the same canonical form [[abi-calldata]] used for function selectors. Unlike a selector, which keeps only 4 bytes, the event keeps all 32, so accidental collisions are not a practical concern. For Sam's log the hash is `0xddf252ad…523b3ef`, the same on every EVM chain.

A static indexed argument — `address`, `uint256`, `bool`, `bytes32` — is stored as its 32-byte ABI word, so an address shows up left-padded with 12 zero bytes. A **dynamic** indexed argument — `string`, `bytes`, an array or a struct — does not fit in one word, so the topic holds its keccak256 hash instead. A node can still find "logs whose boat name is exactly `Gull`", but nobody can read the name back out of the log. Solidity allows at most three indexed arguments, because topic0 is already taken.

Three details experts check:

- **ERC-20 and ERC-721 share one topic0.** Both standards name their event `Transfer(address,address,uint256)`. The difference is indexing: ERC-20 keeps the amount in data (3 topics), ERC-721 indexes the token id (4 topics, empty data). A decoder must count topics before it interprets the third value.
- **Anonymous events** (declared with the keyword `anonymous`) omit topic0. That saves 375 gas and frees a fourth indexed slot, but nobody can filter them by event name. They are rare.
- **Not every state change emits.** OpenZeppelin v5's ERC-20 no longer emits `Approval` when `transferFrom` spends an allowance. An indexer that rebuilds allowances only from `Approval` events drifts out of date; it must call `allowance()` instead.

> [!WARN] A log proves who wrote it, not that it is true
> Topic0 is public knowledge, so any contract can emit a perfect-looking `Transfer`. In the demo's stream, block 103 holds a "Transfer of 1,000,000 USDC from Harbor DAO to Remi" written by a contract Mallory deployed. An indexer that filters only by topic0 shows Remi a fortune; one that also filters by `address` = the real USDC contract ignores it. Address-poisoning campaigns ([[staying-safe]]) exploit exactly this gap: fake-token and zero-value `Transfer` logs plant look-alike addresses in a victim's history. **Always filter by the emitting address.**

### ③ Receipts and the bloom filter

Every transaction gets a **receipt** with four consensus fields: the status (1 for success, 0 for failure), the gas used by the block so far (`cumulativeGasUsed`), a 256-byte **logs bloom**, and the list of logs. The block header commits to all receipts through the **receipts root**, the root of a Merkle-Patricia trie ([[merkle-trees]]), and carries a block-level bloom that is the bitwise OR of every receipt's bloom. A failed transaction still gets a receipt — status 0, gas charged, no logs.

The bloom is a probabilistic "could it be here?" index: a row of \(m = 2{,}048\) bits, all zero at first. For each log, the emitting address and each topic are added as items. To add an item, hash it with keccak256, take the first three pairs of bytes, keep the low 11 bits of each pair (a number from 0 to 2,047), and set those \(k = 3\) bits. To ask "could this block contain a USDC log to Remi?", compute the same bits for USDC's address and for Remi's padded address. If any of them is 0, the answer is a certain **no**; if all are 1, the answer is **maybe**, and only the receipts can settle it. After \(n\) distinct items have been added, an item that is not there still looks present with probability

$$
\Pr[\text{false positive}] \approx \left(1 - e^{-kn/m}\right)^{k}
$$

where \(k = 3\) is the number of bits per item, \(m = 2{,}048\) the size of the bloom in bits, \(n\) the number of distinct addresses and topics written into it, and \(e^{-kn/m}\) the chance that one particular bit is still 0.

> [!EXAMPLE] One payment vs a full block
> Sam's receipt adds 4 items (USDC's address and three topics): \(\left(1 - e^{-12/2048}\right)^{3} \approx 2.0 \times 10^{-7}\), about one false alarm in five million queries. A block with 100 transfer logs of 4 new items each has \(n = 400\): \(\left(1 - e^{-1200/2048}\right)^{3} \approx 0.087\). A 60M-gas block filled with token transfers of roughly 50,000 gas each holds about \(60{,}000{,}000 / 50{,}000 = 1{,}200\) logs; with \(n = 4{,}800\) the rate is \(\left(1 - e^{-14{,}400/2048}\right)^{3} \approx 0.997\), and the bloom says "maybe" to almost everything.

Two more weaknesses show up in the demo below. The bloom records that an item appeared, not **in which position** — Remi as sender sets the same bits as Remi as recipient. And repeated items, such as the `Transfer` topic in every token log, add nothing, so real blocks hold fewer distinct items than 4 per log. Build a real bloom from keccak256 and count its false positives:

::demo[events-logs-bloom]

Because block blooms are saturated at today's block sizes, nodes answering log queries over long ranges rely on their own log indexes rather than on the header bloom. Fusaka's network protocol, eth/69 (EIP-7642), even stopped sending receipt blooms between peers; nodes recompute them when needed.

### ④ Reading logs: eth_getLogs, subscriptions, indexers and reorgs

A node answers log queries with the JSON-RPC method `eth_getLogs`. The filter names a block range, optionally the emitting address (or a list of them), and the topics by position: `null` means "anything here", and an array means "any of these". Harbor's shop asks a Base node for USDC transfers to Remi (topics shortened here; the demo prints them in full):

```json
{
  "jsonrpc": "2.0", "id": 1,
  "method": "eth_getLogs",
  "params": [{
    "fromBlock": "0x64",
    "toBlock": "latest",
    "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "topics": ["0xddf252ad…523b3ef", null, "0x0000…1611200fd8"]
  }]
}
```

Each returned log also carries its position: `blockNumber`, `blockHash`, `transactionHash`, `transactionIndex`, `logIndex` and `removed`. A WebSocket subscription (`eth_subscribe` with `"logs"`) pushes matching logs as new blocks arrive; in TypeScript, viem wraps both styles as `getLogs` and `watchContractEvent` ([[dapp-frontend]]).

Public endpoints cap how many blocks or results a single query may cover, so anything that needs history — "every HBR holder", "every pass ever sold" — runs an **indexer**: a program that walks the chain block by block, decodes the logs it cares about with the contract's ABI, and writes rows into a database the app can query.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Indexer pipeline from a Base node to Harbor's shop page, with the reorg rollback path">
<defs><marker id="events-logs-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="30" width="336" height="150" rx="10" class="fx-area-hl fx-dash"/>
<text x="176" y="22" text-anchor="middle" class="fx-t-sm">trust boundary: the node's answers + your indexer code</text>
<rect x="20" y="60" width="130" height="52" rx="8" class="fx-box2"/>
<text x="85" y="82" text-anchor="middle" class="fx-t-b">Base node</text>
<text x="85" y="100" text-anchor="middle" class="fx-t-sm">receipts, logs</text>
<rect x="200" y="60" width="130" height="52" rx="8" class="fx-hl"/>
<text x="265" y="82" text-anchor="middle" class="fx-t-b">Indexer</text>
<text x="265" y="100" text-anchor="middle" class="fx-t-sm">decode with the ABI</text>
<rect x="370" y="60" width="130" height="52" rx="8" class="fx-box"/>
<text x="435" y="82" text-anchor="middle" class="fx-t-b">Database</text>
<text x="435" y="100" text-anchor="middle" class="fx-t-sm">passes, balances</text>
<rect x="540" y="60" width="130" height="52" rx="8" class="fx-ok"/>
<text x="605" y="82" text-anchor="middle" class="fx-t-b">Harbor shop</text>
<text x="605" y="100" text-anchor="middle" class="fx-t-sm">"pass: paid"</text>
<line x1="150" y1="78" x2="196" y2="78" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="175" y="130" text-anchor="middle" class="fx-t-sm">eth_getLogs</text>
<text x="175" y="144" text-anchor="middle" class="fx-t-sm">subscribe</text>
<line x1="330" y1="86" x2="366" y2="86" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="350" y="130" text-anchor="middle" class="fx-t-sm">rows keyed by</text>
<text x="350" y="144" text-anchor="middle" class="fx-t-sm">(tx hash, logIndex)</text>
<line x1="500" y1="86" x2="536" y2="86" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="520" y="130" text-anchor="middle" class="fx-t-sm">API query</text>
<path d="M85,112 C85,200 265,200 265,116" fill="none" class="fx-line-bad fx-dash" marker-end="url(#events-logs-ah2)"/>
<text x="176" y="218" text-anchor="middle" class="fx-t-bad">reorg: removed = true → roll back rows</text>
</svg>
<figcaption>Figure 2 · An indexer turns logs into rows an app can query. Two things sit inside the trust boundary: the node's answers and your own decoding code. The dashed path is the reorg case — a log you already processed comes back marked removed, and every row derived from it must be undone.</figcaption>
</figure>

Common choices, from most to least do-it-yourself:

- **A custom script** pages through `eth_getLogs`, decodes, and inserts rows keyed by `(transactionHash, logIndex)`, so processing the same log twice is harmless.
- **Ponder** is an open-source TypeScript framework: you write one handler per event, and it manages backfilling history, live updates and reorgs, then serves the results.
- **The Graph** runs "subgraphs": a manifest (contract addresses, events, start block) plus mapping code, executed by indexer operators and queried with GraphQL.

Whichever you choose, handle **reorgs**. A block a node already showed you can be replaced by a competing block; its logs then come back with `removed: true`, and everything you derived from them must be undone. On Ethereum L1 a block is safe from this once finalized, normally about two epochs, roughly 12.8 minutes ([[ethereum-consensus]]). On Base the sequencer's fast confirmation comes first and the guarantee backed by L1 comes later ([[rollups]]). A shop selling a $25 pass can act on the fast confirmation; a bridge releasing $25 million should wait for finality. Store the `blockHash` next to every row, and when a new block's parent hash doesn't match what you stored, roll back to the fork point.

### ⑤ What logs cannot do — and what to emit

- **Contracts cannot read logs.** No opcode does it. If the shop contract needs to know later that Sam already bought a pass, it must write that fact into storage; the log is for everyone else.
- **Logs are not state.** They are not in the state root, and a node does not need old logs to validate new blocks. Clients may therefore prune history: since July 2025 execution clients may drop pre-Merge block bodies and receipts (partial history expiry), and rolling expiry is in development. Long-term history lives with archive nodes and indexers.
- **Logs can still be proven.** A receipt sits under the receipts root of a block header, and the header hashes to the block hash. A contract that knows a recent block hash — `BLOCKHASH` covers the last 256 blocks, and Pectra's EIP-2935 keeps a longer window of historical block hashes in state — can verify a Merkle proof that "log X was emitted in block B". Bridges, coprocessors and light clients use exactly this path ([[bridges]]).

Good event design follows from these facts. Emit an event for every change an off-chain observer needs — balances, ownership, configuration, upgrades. Index the fields people search by (addresses, ids) and keep amounts and free text in data. Don't emit what anyone can derive, and never make a contract's own logic depend on its events. The token standards you will meet in [[erc20]] and [[nft-standards]] fix their events precisely so that every wallet in the world can read them without custom code.

### ⑥ State of play (September 2026)

> [!FACT] Logs and indexing, as of September 2026
> - **ETH transfers still emit no log.** EIP-7708 would make every ETH transfer emit an ERC-20-style `Transfer` log from the reserved address `0xff…fe`. It is scheduled for Glamsterdam, which forks the Sepolia testnet on October 6, 2026; mainnet is targeted for Q4 2026 with no date set.
> - **Blooms are fading.** Since Fusaka (December 3, 2025) the eth/69 network protocol (EIP-7642) no longer carries receipt blooms between peers; the block header still has its bloom, but with a 60M gas limit busy blocks saturate it.
> - **Old history is leaving ordinary nodes.** Partial (pre-Merge) history expiry has been available since July 8, 2025; rolling expiry is still being developed.
> - **Account abstraction adds its own logs.** ERC-4337's EntryPoint emits a `UserOperationEvent` for every user operation, which is how explorers show who really acted inside a bundle — see [[account-abstraction]].

## @analogy
Every ship in Harbor keeps a logbook. The captain — the contract — writes a line whenever something happens: "07:40, took on 25 crates from Sam's boat". The hold — storage — simply contains whatever is aboard right now. The harbour office — an indexer — collects every ship's logbook, copies the lines into its own ledger, and answers questions such as "which ships delivered to Remi this week?" from the ledger, without climbing into a single hold. Every logbook page carries a stamped header with the ship's name — the address — and the office files entries by that stamp. A forger can write "delivered 1,000,000 crates to Remi" in their own book, but the line is filed under the forger's ship, not under USDC's.

The picture also shows the limits. Writing a line is quick and cheap; loading cargo is slow and expensive — the gap between 1,756 and 22,100 gas. The captain never rereads the logbook to decide what to do next; decisions depend only on what is in the hold, just as contract logic depends only on storage. And if the harbour master rules that yesterday's voyage never happened — a reorg — the office must tear out the lines it copied and redo its ledger.

Where the analogy breaks: a paper logbook can be amended afterwards, while a finalized log is fixed forever and can be proven against the block header with a Merkle proof. And a real harbour has one trusted office, whereas anyone can run their own indexer and check every line against the receipts root instead of trusting someone else's ledger.

## @misconceptions
- **"A contract can look up its past events."** — No opcode reads logs. Data a contract needs later must be in storage; logs serve the outside world and off-chain proofs.
- **"If my wallet shows a Transfer event, the tokens really moved."** — Only if the log came from the real token contract. Any contract can emit a `Transfer` with any values; check the emitting address.
- **"`indexed` makes an argument private."** — Indexed static values sit in plain view in the topics. Indexed strings and bytes are replaced by their hash, which anyone can test against a guess. Everything in data is public too.
- **"Events are free, so emit everything."** — Each log costs \(375 + 375t + 8\ell\) gas plus memory. That is cheap next to storage, not free.
- **"ETH transfers show up as events."** — Not today: a plain ETH transfer produces no log. Explorers reconstruct ETH movements from transactions and traces; EIP-7708 (Glamsterdam, not live) plans to change this.
- **"The header bloom tells me which blocks contain my log."** — It can only say "certainly not" or "maybe". Busy blocks saturate it, so "maybe" is almost always the answer.

## @takeaways
- A log is an emitting address, up to four 32-byte topics and ABI-encoded data; topic0 is keccak256 of the event signature and indexed arguments fill the other topics.
- A log costs \(375 + 375t + 8\ell\) gas — Sam's USDC `Transfer` costs 1,756 — far less than storage, but no contract can ever read it.
- Receipts (status, gas, bloom, logs) are committed in the receipts root, so any log can be proven; the 2,048-bit bloom only answers "no" or "maybe", and busy blocks saturate it.
- Apps read logs through `eth_getLogs`, subscriptions and indexers; they must filter by the emitting address and undo their work when a reorg marks logs `removed`.
- Plain ETH transfers emit no log today; EIP-7708 in Glamsterdam (not live as of September 2026) would add one.

## @quiz
1. Sam's 25 USDC payment on Base produced one log. What does it contain?
   - [ ] 1 topic (the event hash) and 96 bytes of data: from, to and value
   - [x] 3 topics (event hash, Sam, Remi) and 32 bytes of data (25,000,000)
   - [ ] 4 topics (event hash, Sam, Remi, 25,000,000) and no data
   - [ ] 2 topics (Sam, Remi) and the event's name as a string in data
   > USDC's `Transfer` indexes `from` and `to`, so the log has topic0 = keccak256 of the signature plus two padded addresses; the non-indexed `value` is ABI-encoded into one data word. Four topics with empty data is the ERC-721 shape, where the token id is indexed.
2. How much gas does an ERC-721 `Transfer` log (4 topics, no data, no memory growth) cost?
   - [ ] 1,756
   - [ ] 1,500
   - [x] 1,875
   - [ ] 22,100
   > \(375 + 375 \times 4 + 8 \times 0 = 1{,}875\). 1,756 is the ERC-20 version (3 topics and 32 data bytes); 22,100 is the price of a fresh storage slot, which a log avoids.
3. The shop contract must refuse to sell Sam a second early-access pass. What should the contract check?
   - [ ] Its own past `PassBought` events, through a log-reading opcode
   - [ ] The result of an `eth_getLogs` call made during the transaction
   - [ ] The block's logs bloom for Sam's address
   - [x] A value it wrote to storage when the first pass was sold
   > Contracts cannot read logs or call RPC methods, and a bloom only ever says "maybe". Anything a contract's own logic depends on must live in storage; the event is for the outside world.
4. Mallory's contract emits a `Transfer` log with the real USDC topic0, claiming 1,000,000 USDC went from Harbor DAO to Remi. What protects Harbor's indexer?
   - [x] Filtering on the log's address field, which the EVM sets to the contract that emitted it
   - [ ] Nothing — a log with the right topic0 is authentic by definition
   - [ ] The bloom filter, which rejects forged events
   - [ ] The receipt status, which is 0 for forged events
   > Anyone can write any topics and data; only the address field is set by the EVM and cannot be forged. Mallory's transaction succeeds (status 1) and its items are in the bloom — the log simply comes from the wrong contract.
5. The header bloom of block B says "maybe" for USDC's address plus Remi's padded address. What do you know?
   - [ ] Block B certainly contains a USDC transfer to Remi
   - [ ] Block B certainly contains no such transfer
   - [x] Block B might contain one; only its receipts can tell
   - [ ] Remi is the recipient of some transfer in block B
   > A bloom has no false negatives but does have false positives, and it ignores topic positions — Remi as sender sets the same bits as Remi as recipient. The receipts settle it.
6. Your subscription delivers Sam's payment log a second time, now with `removed: true`. What happened, and what should you do?
   - [ ] Sam canceled the payment; ask Sam to pay again
   - [x] The block was reorganised away; undo what you derived from that log and wait to see whether the transaction is included again
   - [ ] USDC froze the funds; mark the pass as frozen
   - [ ] The node pruned old history; ignore the message
   > `removed: true` means the block holding the log left the canonical chain. The transaction may reappear in a new block with a new block hash and log position — which is why indexers key rows by (transactionHash, logIndex) and roll back by block hash.

## @further
- [Solidity documentation: Events](https://docs.soliditylang.org/en/latest/contracts.html#events) — declaring, indexing and emitting events, including anonymous ones.
- [Ethereum JSON-RPC API (ethereum.org)](https://ethereum.org/developers/docs/apis/json-rpc/) — `eth_getLogs`, filters and receipts, field by field.
- [Ethereum Yellow Paper](https://ethereum.github.io/yellowpaper/paper.pdf) — the formal definition of receipts, the log bloom and the LOG gas costs.
- [EIP-7708: ETH transfers emit a log](https://eips.ethereum.org/EIPS/eip-7708) — the Glamsterdam proposal that would make Remi's 0.005 ETH visible in logs.
- [EIP-7642: eth/69](https://eips.ethereum.org/EIPS/eip-7642) — the Fusaka network protocol that dropped receipt blooms from peer-to-peer messages.
- [viem: getLogs](https://viem.sh/docs/actions/public/getLogs) — the TypeScript call Harbor's front end will use to read logs.
- [Ponder](https://ponder.sh/) — an open-source TypeScript indexer; compare it with [The Graph's documentation](https://thegraph.com/docs/en/).

## @next
Every log is stamped with the address of the contract that wrote it, and Mallory's forgery was caught only because that address cannot be faked. So where does a contract's address come from? Can we know it before the contract exists, and can the code behind it ever change? [[deploy-upgrade]] answers with CREATE, CREATE2 and proxies.
