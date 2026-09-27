---
id: what-is-blockchain
prereqs: welcome
demo: what-is-blockchain
---

# Blockchains: One Computer the Whole World Shares

## @hook
How can Sam, in another country, pay Remi without either of them trusting a bank? Put the ledger in everyone's hands: one shared state, public rules anyone can check, and a chain of fingerprints that makes any rewrite of history obvious at a glance.

## @bridge
In [[welcome]] we wrote the whole system as one line, \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\). This lesson builds that line from the ground up: what the state is, how transactions change it, how blocks and hashes lock history in place, and why thousands of computers repeat the same work on purpose. It builds Idea ① — state — and Idea ② — verification.

## @intuition

> [!REMI] “How can Sam pay me without both of us trusting a bank?”
> Today, when a player pays Remi by card, at least three companies stand in between: the player's bank, the card network and the studio's payment processor. Each keeps its own ledger, and Remi's balance is whatever Remi's bank's database says. If that database is wrong, or the bank freezes the account, Remi has no independent record to point to. Remi wants something else: one record of who paid whom that Sam, Remi and anyone else can check for themselves.

Start with the ledger you already know: a bank's database. One company owns it. Only that company can write to it, and it can also *rewrite* it: reverse a payment, correct an error, freeze an account. You trust it because you have no alternative, and most of the time that trust is justified.

Now picture a different ledger: a spreadsheet of balances that **every participant holds a full copy of**. Adding a row is allowed only if it follows public rules that anyone can check: you may only spend what you have, and the row must be signed by the person paying. No single copy is “the real one”. The real ledger is whatever the copies agree on.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="A bank database with one writer compared with a ledger copied on every node">
<defs><marker id="what-is-blockchain-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="24" text-anchor="middle" class="fx-t-b">One bank database</text>
<rect x="90" y="84" width="140" height="56" rx="8" class="fx-box2"/>
<text x="160" y="108" text-anchor="middle" class="fx-t-b">bank ledger</text>
<text x="160" y="126" text-anchor="middle" class="fx-t-sm">the only copy</text>
<rect x="30" y="180" width="90" height="32" rx="8" class="fx-hl"/><text x="75" y="201" text-anchor="middle" class="fx-t">Sam</text>
<rect x="200" y="180" width="90" height="32" rx="8" class="fx-hl"/><text x="245" y="201" text-anchor="middle" class="fx-t">Remi</text>
<line x1="80" y1="180" x2="120" y2="143" class="fx-line" marker-end="url(#what-is-blockchain-ah)"/>
<line x1="240" y1="180" x2="200" y2="143" class="fx-line" marker-end="url(#what-is-blockchain-ah)"/>
<text x="160" y="240" text-anchor="middle" class="fx-t-bad">one writer · can reverse or freeze</text>
<text x="160" y="258" text-anchor="middle" class="fx-t-sm">you must trust the bank</text>
<line x1="330" y1="30" x2="330" y2="250" class="fx-line-muted fx-dash"/>
<text x="510" y="24" text-anchor="middle" class="fx-t-b">One shared ledger</text>
<line x1="510" y1="66" x2="586" y2="120" class="fx-line-muted fx-dash"/>
<line x1="586" y1="120" x2="557" y2="196" class="fx-line-muted fx-dash"/>
<line x1="557" y1="196" x2="463" y2="196" class="fx-line-muted fx-dash"/>
<line x1="463" y1="196" x2="434" y2="120" class="fx-line-muted fx-dash"/>
<line x1="434" y1="120" x2="510" y2="66" class="fx-line-muted fx-dash"/>
<line x1="510" y1="66" x2="557" y2="196" class="fx-line-muted fx-dash"/>
<line x1="434" y1="120" x2="586" y2="120" class="fx-line-muted fx-dash"/>
<rect x="472" y="50" width="76" height="32" rx="6" class="fx-box"/><rect x="472" y="50" width="76" height="32" rx="6" class="fx-ok"/><text x="510" y="71" text-anchor="middle" class="fx-t-sm">full copy</text>
<rect x="548" y="104" width="76" height="32" rx="6" class="fx-box"/><rect x="548" y="104" width="76" height="32" rx="6" class="fx-ok"/><text x="586" y="125" text-anchor="middle" class="fx-t-sm">full copy</text>
<rect x="519" y="180" width="76" height="32" rx="6" class="fx-box"/><rect x="519" y="180" width="76" height="32" rx="6" class="fx-ok"/><text x="557" y="201" text-anchor="middle" class="fx-t-sm">full copy</text>
<rect x="425" y="180" width="76" height="32" rx="6" class="fx-box"/><rect x="425" y="180" width="76" height="32" rx="6" class="fx-ok"/><text x="463" y="201" text-anchor="middle" class="fx-t-sm">full copy</text>
<rect x="396" y="104" width="76" height="32" rx="6" class="fx-box"/><rect x="396" y="104" width="76" height="32" rx="6" class="fx-ok"/><text x="434" y="125" text-anchor="middle" class="fx-t-sm">full copy</text>
<text x="510" y="240" text-anchor="middle" class="fx-t-ok">anyone may join · public rules</text>
<text x="510" y="258" text-anchor="middle" class="fx-t-sm">you can check it yourself</text>
</svg>
<figcaption>Figure 1 · The same payment in two worlds. In the left panel, one company keeps the only copy and decides what is true. In the right panel, every node keeps a full copy and applies the same public rules, so no single party can quietly change the record, and anyone can verify it by running a node.</figcaption>
</figure>

Five words carry the whole picture. Take them one at a time.

- **State** is the current content of the shared ledger: who owns what. On Ethereum it also includes which program lives at which address and what each program has stored.
- A **transaction** is a signed request to change the state, such as “move 25 USDC from Sam to Remi”. The signature proves it came from the owner of the sending account.
- A **block** is a batch of transactions applied together, in a fixed order. Ethereum adds one every 12 seconds; Base, where Harbor will live, every 2 seconds.
- The **chain** comes from fingerprints. Each block carries the hash of the block before it, so the blocks form a chain, and changing anything in an old block changes its hash and breaks the link to the block after it.
- A **node** is a computer that keeps a copy, checks every new block against the rules, and re-runs every transaction to recompute the state for itself.

Step through a tiny state machine with Harbor's first transactions. The signatures are real, made with the cast's public teaching keys:

::demo[what-is-blockchain-state]

Notice what just happened. The rules rejected three of the five transactions, and nobody had to be asked for permission to do it. Mallory tried to spend money Mallory didn't have, tried to sign a payment on Sam's behalf, and tried to replay Sam's old payment. Each attempt failed a public check that every node runs in exactly the same way.

> [!THINK] Mallory keeps a private copy of the chain and edits block 1 so that Sam's 25 USDC goes to Mallory instead of Remi. Every other node still has the original. What happens when Mallory shows the edited copy to the network?
> Predict before you open the answer.
> ---
> The edited block has a different hash, so block 2's recorded “previous hash” no longer matches it. The break is visible to anyone in a fraction of a second. Mallory can recompute block 2 and every later block to hide the seam, but the result still differs from the copy every honest node holds, so the network ignores it. A hash chain does not make tampering impossible; it makes it *evident*. Making a rewrite stick would require controlling the process that decides which chain everyone follows, which is the subject of [[consensus-problem]].

We'll take it in six parts:

- ① State and the state-transition function
- ② Blocks and the chain of hashes
- ③ Many nodes, one history: the price of not trusting
- ④ Database or blockchain: who writes, who rewrites, who must be trusted
- ⑤ Two ways to keep the books: UTXOs and accounts
- ⑥ State of play (September 2026)

## @mechanics

### ① State and the state-transition function

Formally, a blockchain is a **state machine**: a system that is always in one well-defined state and moves to the next state only by applying an input according to fixed rules. In Ethereum's notation:

$$
\sigma_{t+1} = \Upsilon(\sigma_t,\, T)
$$

where \(\sigma_t\) is the state before the transaction, \(T\) is the transaction, \(\Upsilon\) is the state-transition function (the rules) and \(\sigma_{t+1}\) is the state after. A block applies its transactions one after another, \(\Upsilon(\Upsilon(\sigma, T_1), T_2)\) and so on, so the state at any block is the result of replaying every transaction since the very first block, the **genesis block**.

For a simple payment, \(\Upsilon\) checks four things before it changes anything:

1. **Signature.** \(T\) was signed by the key that controls the sending account. Nobody else can produce that signature ([[signatures]]).
2. **Nonce.** \(T\) carries the account's next unused sequence number. A copy of an old transaction has an old nonce and is rejected, which stops replays.
3. **Balance.** The sender can pay the amount plus the fee.
4. **Fee.** The transaction pays for the computation it asks for, measured in units called gas ([[gas-eip1559]]).

If any check fails, the transaction is invalid and the state stays exactly as it was. If all pass, the transfer is applied and the books still balance. For a plain transfer of value \(v\) with fee \(\phi\) from Remi to Sam:

$$
\begin{aligned}
\text{bal}'(\text{Remi}) &= \text{bal}(\text{Remi}) - v - \phi \\
\text{bal}'(\text{Sam}) &= \text{bal}(\text{Sam}) + v
\end{aligned}
$$

where \(\text{bal}\) is a balance before the transaction and \(\text{bal}'\) the balance after. The fee \(\phi\) leaves Remi's account and goes partly to whoever produced the block and partly into a burn; no ETH appears from nowhere.

> [!EXAMPLE] Remi's thank-you as a state transition
> Remi sends Sam **0.005 ETH on Base** (chain id 8453) with a gas limit of 21,000 and a maximum fee of 0.012 gwei per unit of gas, where 1 gwei \(= 10^{-9}\) ETH. The most Remi can pay in fees is
> $$
> \phi_{\max} = 21{,}000 \times 0.012 \text{ gwei} = 252 \text{ gwei} = 2.52 \times 10^{-7} \text{ ETH}
> $$
> which is about $0.0007 at an illustrative ETH price of $2,700. With the illustrative starting balance used throughout the course, 0.02 ETH, afterwards Remi holds at least \(0.02 - 0.005 - 0.000000252 = 0.014999748\) ETH and Sam holds 0.005 ETH more. What Remi actually pays is usually less than the maximum: with an illustrative Base base fee of 0.005 gwei plus the 0.001 gwei tip, it is \(21{,}000 \times 0.006 \text{ gwei} = 126 \text{ gwei}\). [[gas-eip1559]] shows why.

> [!DEEP] What “the state” is on Ethereum
> Ethereum's state is a map from 20-byte addresses to accounts. Each account has four fields: a nonce, a balance in wei, a hash of its code (empty for a normal user account), and the root of its own storage. The whole map is committed to by a single 32-byte **state root** written into every block header, which is how a light client can check one balance without downloading everything. You will open it up in [[accounts-state]].

### ② Blocks and the chain of hashes

A block is a **header** (a small summary) plus the list of transactions. The header carries the hash of the previous block, which is what makes the chain. A simplified version of the rule:

$$
h_i = H\big(h_{i-1} \mathbin{\|} \text{txs}_i\big)
$$

where \(h_i\) is the fingerprint of block \(i\), \(H\) is a hash function (Keccak-256 on Ethereum), \(\mathbin{\|}\) means “join the bytes end to end” and \(\text{txs}_i\) are the block's transactions. For the genesis block, \(h_{i-1}\) is 32 zero bytes. Change a single byte of \(\text{txs}_i\) and \(h_i\) becomes a completely different number, as you saw in [[welcome]].

> [!EXAMPLE] A four-block Harbor chain, computed with Keccak-256
> Using the rule above, with the block text exactly as shown:
> - \(h_0\) = H(zero bytes ‖ “genesis: Sam 100 USDC + 0.01 ETH, Remi 0.02 ETH, Mallory 10 USDC”) = `0x3942…715a`
> - \(h_1\) = H(\(h_0\) ‖ “Sam -> Remi 25 USDC”) = `0xfc56…f371`
> - \(h_2\) = H(\(h_1\) ‖ “Remi -> Sam 0.005 ETH”) = `0x11b1…6e9e`
> - \(h_3\) = H(\(h_2\) ‖ “Sam -> Remi 10 USDC”) = `0xe774…78b8`
>
> Mallory rewrites block 1 as “Sam -> Mallory 25 USDC”. Its hash becomes `0x166f…e9b1`, but block 2 still records `0xfc56…f371` as its parent. The link is broken, and anyone can see it.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="Four blocks linked by hash pointers, and the broken link after Mallory edits block 1">
<defs><marker id="what-is-blockchain-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="18" class="fx-t-b">Every honest node's copy</text>
<rect x="20" y="28" width="150" height="86" rx="8" class="fx-box"/>
<text x="30" y="46" class="fx-t-b">Block 0 · genesis</text>
<text x="30" y="64" class="fx-t-sm">opening balances</text>
<text x="30" y="82" class="fx-t-sm fx-mono">prev 0x0000…0000</text>
<text x="30" y="102" class="fx-t-hl fx-mono">hash 0x3942…715a</text>
<rect x="190" y="28" width="150" height="86" rx="8" class="fx-box"/>
<text x="200" y="46" class="fx-t-b">Block 1</text>
<text x="200" y="64" class="fx-t-sm">Sam → Remi 25 USDC</text>
<text x="200" y="82" class="fx-t-sm fx-mono">prev 0x3942…715a</text>
<text x="200" y="102" class="fx-t-hl fx-mono">hash 0xfc56…f371</text>
<rect x="360" y="28" width="150" height="86" rx="8" class="fx-box"/>
<text x="370" y="46" class="fx-t-b">Block 2</text>
<text x="370" y="64" class="fx-t-sm">Remi → Sam 0.005 ETH</text>
<text x="370" y="82" class="fx-t-sm fx-mono">prev 0xfc56…f371</text>
<text x="370" y="102" class="fx-t-hl fx-mono">hash 0x11b1…6e9e</text>
<rect x="530" y="28" width="150" height="86" rx="8" class="fx-box"/>
<text x="540" y="46" class="fx-t-b">Block 3</text>
<text x="540" y="64" class="fx-t-sm">Sam → Remi 10 USDC</text>
<text x="540" y="82" class="fx-t-sm fx-mono">prev 0x11b1…6e9e</text>
<text x="540" y="102" class="fx-t-hl fx-mono">hash 0xe774…78b8</text>
<line x1="188" y1="78" x2="172" y2="78" class="fx-line-ok" marker-end="url(#what-is-blockchain-ah2)"/>
<line x1="358" y1="78" x2="342" y2="78" class="fx-line-ok" marker-end="url(#what-is-blockchain-ah2)"/>
<line x1="528" y1="78" x2="512" y2="78" class="fx-line-ok" marker-end="url(#what-is-blockchain-ah2)"/>
<text x="20" y="160" class="fx-t-b">Mallory's edited copy</text>
<rect x="20" y="170" width="150" height="86" rx="8" class="fx-box2"/>
<text x="30" y="188" class="fx-t-b">Block 0 · genesis</text>
<text x="30" y="206" class="fx-t-sm">unchanged</text>
<text x="30" y="244" class="fx-t-hl fx-mono">hash 0x3942…715a</text>
<rect x="190" y="170" width="150" height="86" rx="8" class="fx-bad"/>
<text x="200" y="188" class="fx-t-b">Block 1 (edited)</text>
<text x="200" y="206" class="fx-t-bad" style="font-size:11px">Sam → Mallory 25 USDC</text>
<text x="200" y="224" class="fx-t-sm fx-mono">prev 0x3942…715a</text>
<text x="200" y="244" class="fx-t-bad fx-mono">hash 0x166f…e9b1</text>
<rect x="360" y="170" width="150" height="86" rx="8" class="fx-box2"/>
<text x="370" y="188" class="fx-t-b">Block 2</text>
<text x="370" y="206" class="fx-t-sm">Remi → Sam 0.005 ETH</text>
<text x="370" y="224" class="fx-t-bad fx-mono">prev 0xfc56…f371 ✗</text>
<text x="370" y="244" class="fx-t-sm fx-mono">hash 0x11b1…6e9e</text>
<rect x="530" y="170" width="150" height="86" rx="8" class="fx-box2"/>
<text x="540" y="188" class="fx-t-b">Block 3</text>
<text x="540" y="206" class="fx-t-sm">Sam → Remi 10 USDC</text>
<text x="540" y="224" class="fx-t-sm fx-mono">prev 0x11b1…6e9e</text>
<text x="540" y="244" class="fx-t-sm fx-mono">hash 0xe774…78b8</text>
<line x1="188" y1="220" x2="172" y2="220" class="fx-line-ok" marker-end="url(#what-is-blockchain-ah2)"/>
<line x1="358" y1="220" x2="342" y2="220" class="fx-line-bad fx-dash" marker-end="url(#what-is-blockchain-ah2)"/>
<line x1="528" y1="220" x2="512" y2="220" class="fx-line-ok" marker-end="url(#what-is-blockchain-ah2)"/>
<text x="350" y="284" text-anchor="middle" class="fx-t-sm">block 2 points to 0xfc56…, but block 1 now hashes to 0x166f… — the seam is visible</text>
</svg>
<figcaption>Figure 2 · Hash pointers, computed with Keccak-256 (the same numbers as the example and the demo below). Each block stores its parent's hash. Editing block 1 changes its hash, so block 2's pointer dangles. Repairing block 2's pointer changes block 2's hash, which breaks block 3, and so on up to the newest block; even a fully repaired copy still disagrees with every honest node's copy.</figcaption>
</figure>

Real Ethereum headers contain more than a parent hash. Among their fields are `parentHash`, `stateRoot`, `transactionsRoot`, `receiptsRoot`, `number`, `timestamp`, `gasLimit` and `baseFeePerGas`. The block hash is the Keccak-256 hash of the encoded header. Because the header includes the root of the block's transactions *and* the root of the resulting state, one 32-byte block hash commits to every transaction in the block, to the entire state after it, and through `parentHash` to all of history before it. “Which block hash are you on?” is therefore a complete answer to “which history do you believe?” ([[merkle-trees]] shows how roots commit to large sets.)

> [!WARN] Tamper-evident is not tamper-proof
> A hash chain guarantees that you will *notice* a rewrite, not that nobody can make one. Anyone can build an alternative chain; which chain counts is decided by consensus, and consensus is run by people. In August 2026 the validators of the Cronos chain reportedly rolled back 10,961 blocks (about two hours) after an exploit, and in May 2025 Sui validators reportedly froze about $162M of stolen funds. Whether a chain *can* be rewritten depends on who controls its consensus and what it costs them, which is exactly what stages 2 and 3 measure.

### ③ Many nodes, one history: the price of not trusting

A **full node** downloads every block, checks every signature, re-runs every transaction and recomputes the state root. If its result differs from the root in the block header, it rejects the block, even if every other node accepts it. This is the practical meaning of “don't trust, verify”: you do not need anyone's word, because your own machine replays the evidence.

The price is **redundancy**. A bank processes a payment once. A blockchain processes it once on every node. If \(n\) nodes each do the work \(w\) of processing one block, the network as a whole does

$$
W = n \times w
$$

of work for a block that one server could have processed alone, where \(W\) is the total work, \(n\) the number of full nodes and \(w\) the work per node. The waste is deliberate: it is what lets any of the \(n\) machines catch a lie.

Redundancy also sets a ceiling. Every node must keep up, so the rules cap how much work a block may contain. On Ethereum the cap is the **gas limit**, 60,000,000 gas per 12-second block in September 2026, and a plain ETH transfer costs 21,000 gas. Even if every block were packed with nothing but plain transfers:

$$
\text{TPS}_{\max} = \frac{\text{gas limit}}{\text{block time} \times \text{gas per tx}} = \frac{60{,}000{,}000}{12 \times 21{,}000} \approx 238
$$

where TPS means transactions per second. Real transactions are bigger (most call contracts), and blocks are on average about half full, so Ethereum's actual rate was about 22 transactions per second in late September 2026. Raising the limit carelessly would push ordinary computers out of the network, and with them the “anyone can verify” property. [[scaling-problem]] is about how to grow without losing it.

Put numbers on it. Ethereum L1 processed about 1.91 million transactions a day in the week to September 25, 2026 (L2BEAT). If, for illustration, 10,000 full nodes each re-ran all of them, the network would perform \(1.91 \times 10^{6} \times 10^{4} = 1.91 \times 10^{10}\) transaction executions a day to settle 1.91 million payments: ten thousand times the work of one database, bought on purpose so that no one has to be trusted.

### ④ Database or blockchain: who writes, who rewrites, who must be trusted

| | Bank database | Shared consortium database | Public blockchain |
|---|---|---|---|
| Who may write | the bank | approved members | anyone who pays the fee and follows the rules |
| Who can rewrite history | the bank (and courts) | the members acting together | no one alone; edits are evident; rewriting final history needs control of consensus |
| Who can read | the bank; you see your own account | the members | everyone |
| What you must trust | the bank's honesty and competence | a majority of members | the code, the math, and that honest parties hold most of the consensus power |
| Throughput and cost | very high, very cheap | high | limited; every node repeats the work |

The right-hand column has a hard new problem that the other two don't. If **anyone** may propose the next block, who decides the order when two valid transactions conflict?

The classic case is a **double spend**. Mallory holds 10 USDC and signs two payments of 10 USDC, one to Remi and one to Sam, and sends them to opposite ends of the network at the same moment. Each is valid on its own. Only one can happen. Nodes that saw the Remi payment first would apply it and reject the other; nodes that saw the Sam payment first would do the opposite. Without a way to agree on a single order, the copies drift apart and the ledger is worthless.

The answer is a **consensus protocol**: rules by which nodes agree on one sequence of blocks. It must survive participants that lie, and it cannot simply count votes per machine, because Mallory could start a thousand fake nodes. Consensus therefore ties the right to propose blocks to something expensive, such as energy spent or money locked up. That is the story of [[consensus-problem]] and [[pow-pos]].

### ⑤ Two ways to keep the books: UTXOs and accounts

Blockchains represent “who owns what” in one of two ways.

**Bitcoin uses unspent transaction outputs (UTXOs).** There are no balances stored anywhere. The state is a set of “coins” of arbitrary size, each locked to an owner's key, like banknotes in a drawer. A transaction consumes whole coins and creates new ones. Your balance is the sum of the coins your keys can unlock. The sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) covers this model in depth.

**Ethereum uses accounts.** The state is a table from address to account, with a balance, a nonce and, for contracts, code and storage. A transaction edits entries in the table.

| | UTXO model (Bitcoin) | Account model (Ethereum) |
|---|---|---|
| State | a set of unspent outputs | a map of address → account |
| Sam pays 0.25 from a single 1.0 coin | consume the 1.0 coin; create 0.25 for Remi and about 0.75 “change” for Sam (minus the fee) | Sam's balance 1.0 → about 0.75, Remi's balance +0.25 |
| Replay protection | a coin can be spent only once | the account nonce |
| Strengths | independent coins are easy to check in parallel; fresh change addresses help privacy | simple to program: contracts keep their own balances and storage |

Both are state machines. They differ only in how the state is shaped, which in turn shapes what is easy to build on them.

### ⑥ State of play (September 2026)

> [!FACT] The shared computers, as of September 2026
> - **Ethereum L1**: one block every 12 seconds; gas limit 60,000,000, raised in steps by validator votes from 30,000,000 in early 2025 to 60,000,000 in late November 2025; about 1.91 million transactions a day (L2BEAT, 7-day average to September 25, 2026). Blocks become final after about two epochs, roughly 12.8 minutes. About 43.4 million ETH is staked by about 891,000 validators.
> - **Base**, the network Harbor will use: 2-second blocks, plus 200-millisecond “Flashblocks” pre-confirmations; about 7.1 million transactions a day (growthepie, September 26, 2026).
> - **Solana**: slots of 250 milliseconds since September 16, 2026, down from 400.
> - **Running a node**: since July 8, 2025 Ethereum clients may drop pre-Merge history, and a full node fits comfortably on a 2 TB disk.

“A blockchain” in 2026 is therefore not one machine but a family. Some are **layer 1** chains with their own consensus, such as Bitcoin, Ethereum and Solana. Others, like Base, are **layer 2** networks that execute transactions themselves but post their data and proofs to Ethereum and lean on its security; you will see how in [[rollups]]. The core you built in this lesson is the same everywhere: a shared state, public rules, hash-linked history and a way to agree on order.

## @analogy
Imagine a village where every household keeps an identical, numbered notebook recording who has paid whom. A new page is added every few minutes. To write a line, you must sign it, and anyone can look back through the notebook to check that you had the money. At the top of each new page, every household copies a short code computed from everything on the previous page. Change one word on page 12, and page 13's code no longer fits.

If one household secretly rewrites page 12 in its own notebook, its copy stops matching everyone else's, and the village simply ignores it. Nobody needs a village treasurer, because every notebook is a check on every other notebook. The cost is that everyone spends time copying and checking every line, which is why the village can only record so many payments per page.

Where the analogy breaks: real households know each other, while a blockchain's nodes are strangers and some may be fake, which is why deciding *who writes the next page* needs the consensus machinery of stage 3. The “code at the top of the page” is a cryptographic hash, which no one can reverse-engineer or fake by trying a few alternatives. And a village notebook can stay private, while a public chain's pages are readable by the whole world.

## @misconceptions
- **“A blockchain is just Bitcoin.”** — Bitcoin was the first. The design of shared state, public rules, hash-linked blocks and consensus is used by Ethereum, Solana and hundreds of other chains with different rules and trade-offs.
- **“If data is on a blockchain, it must be true.”** — The chain guarantees that a record was not changed after it was written, not that it was right when written. If Remi records the wrong color for boat #7, the chain preserves the mistake faithfully.
- **“Blockchains encrypt your data.”** — Mostly the opposite: on a public chain everything is readable. Hashes and signatures prove integrity and authorship; they do not hide anything. Privacy needs extra tools ([[privacy-problem]]).
- **“More nodes make a blockchain faster.”** — More nodes make it more resilient and harder to capture, not faster, because every node repeats the same work. Speed comes from changing the design.
- **“Once a block is written, nobody can ever change it.”** — Edits are evident, not impossible. A chain's validators can coordinate a rollback, as Cronos's did in August 2026. What protects history is how hard it is to control consensus.
- **“Your coins are stored in your wallet.”** — They are entries in the shared state. Your wallet stores the keys that authorize changing those entries ([[wallets-keys]]).

## @takeaways
- A blockchain is one state machine that everyone shares: a state, transactions that change it, and public rules \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\) that every node applies identically.
- The rules check signature, nonce, balance and fee; an invalid transaction changes nothing, and a valid one keeps the books balanced.
- Blocks batch transactions and each block stores its parent's hash, so editing old history leaves a visible seam: tamper-evident, not tamper-proof.
- Every full node re-executes everything. That redundancy is the price of not trusting anyone and the reason L1 throughput is capped.
- Letting anyone write creates the double-spend problem, which consensus solves; Bitcoin keeps UTXOs and Ethereum keeps accounts, but both are state machines.

## @quiz
1. Mallory changes one transaction in block 3 of a private copy of a 10-block chain. What does an honest node see when it checks that copy?
   - [ ] Nothing: a block's hash does not depend on its transactions
   - [ ] Only block 3 looks different; blocks 4 to 10 still match the honest chain
   - [x] Block 3's hash changes, so block 4's stored parent hash no longer matches; repairing that link changes block 4's hash, and so on to the tip
   - [ ] The honest node's copy updates itself to match Mallory's
   > The header commits to the transactions, so editing one changes the block hash, and the next block's `parentHash` dangles. Hiding the seam means recomputing every later block, and the result still differs from every honest copy. Tamper-evident, not tamper-proof.
2. Sam's signed payment of 25 USDC to Remi is already in a block. Mallory copies the exact signed transaction and broadcasts it again. Why doesn't Remi get paid twice?
   - [ ] Mallory can't read Sam's transaction because it is encrypted
   - [ ] Signatures expire after one block
   - [ ] The network's operators delete duplicates by hand
   - [x] The copy carries Sam's already-used nonce, so the rules reject it
   > Transactions are public, and the copy's signature is perfectly valid. What stops it is the nonce: each account's transactions are numbered, and a number can be used only once. That is step 5 of the state-machine demo.
3. Why does Ethereum cap each 12-second block at about 60,000,000 gas instead of letting blocks grow as large as demand?
   - [x] So that ordinary computers can keep re-executing every block and verify the chain for themselves
   - [ ] Because Keccak-256 cannot hash larger blocks
   - [ ] Because validators want fees to stay high
   - [ ] Because the network runs on a single server
   > Every full node repeats all the work. Larger blocks would push ordinary machines out, and with them the property that anyone can check the state. Scaling without losing that property is the topic of stage 6.
4. Mallory holds 10 USDC and signs two different 10-USDC payments, one to Remi and one to Sam, broadcasting both at the same instant. What decides which one happens?
   - [ ] Whichever transaction has the larger hash
   - [ ] Both happen, and Mallory's balance goes to −10
   - [x] The network's consensus on one order of transactions; once one is in, the other fails the balance check
   - [ ] Remi and Sam agree between themselves
   > Each payment is valid alone, so the rules cannot pick one. The network must agree on an order, and then the second payment fails because the balance is gone. That is the double-spend problem consensus exists to solve.
5. In Bitcoin's UTXO model, Sam pays Remi 0.25 BTC using a single 1.0 BTC output. What does the transaction do?
   - [ ] It edits Sam's stored balance from 1.0 to 0.75
   - [x] It consumes the 1.0 output and creates two new ones: 0.25 for Remi and about 0.75 in change back to Sam, minus the fee
   - [ ] It creates a 0.25 output for Remi and destroys the other 0.75
   - [ ] It creates nothing until Remi withdraws
   > UTXOs are spent whole, like banknotes. The transaction destroys the input and creates outputs; the difference between inputs and outputs is the fee. Account-based chains like Ethereum edit balances instead.

## @further
- [Bitcoin: A Peer-to-Peer Electronic Cash System](https://bitcoin.org/bitcoin.pdf) — sections 2–4 introduce the chain of hashes, the timestamp server and the double-spend problem in three pages.
- [Ethereum Yellow Paper](https://ethereum.github.io/yellowpaper/paper.pdf) — the formal state, state-transition function and block header this lesson simplifies.
- [ethereum.org: Blocks](https://ethereum.org/en/developers/docs/blocks/) — what a real Ethereum block contains and why block size is capped.
- [ethereum.org: Nodes and clients](https://ethereum.org/en/developers/docs/nodes-and-clients/) — what running your own node involves.
- [L2BEAT activity](https://l2beat.com/scaling/activity) — live transaction counts for Ethereum and its layer-2 networks.
- [Satoshi Path · sister course](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the UTXO model, Script and proof of work in depth.

## @next
All this redundancy is expensive: thousands of machines doing what one database could do. So what does it buy that a bank cannot sell? [[why-crypto]] weighs the benefits against the honest costs, starting with Sam's $25 pass.
