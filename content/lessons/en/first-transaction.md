---
id: first-transaction
prereqs: what-is-blockchain, why-crypto, wallets-keys
demo: first-transaction
---

# Your First Transaction: Gas, Confirmations & Explorers

## @hook
Sam pays 25 USDC for Harbor's early-access pass, and Remi says thanks with 0.005 ETH. Two taps in two wallets. Behind Remi's tap: a 116-byte signed message, a sequencer, a block every two seconds and a fee of 126 gwei, about three hundredths of a cent. This lesson follows one transaction from the button to the block explorer.

## @bridge
In [[wallets-keys]] Remi got a key and an address. Now the key does its one job: authorizing a change to the shared state. This lesson builds Idea ① — state (a transaction is a state transition: balances before, balances after) — and Idea ③ — ownership (only a signature from Remi's key can move Remi's ETH). We stay at the level of what a wallet and an explorer show you; [[transactions]] and [[gas-eip1559]] later take the very same bytes apart.

## @intuition
A **transaction** is a signed instruction: “from my account, do this, and here is what I am willing to pay for it.” It is closer to a signed check than to a bank-app click. A check carries a serial number, a payee, an amount and a signature; a transaction carries the same things plus two that paper never needed: the name of the network it is valid on, and a cap on the postage.

Two transactions start Harbor's story, and they are different kinds:

- **Sam's payment is a contract call.** USDC is not native to Base. It is a table of balances kept by the USDC smart contract. So Sam's transaction goes *to the USDC contract*, carries 0 ETH, and contains a short instruction in its data field: “`transfer` 25 USDC to Remi”. The contract then edits its own table ([[erc20]]).
- **Remi's thank-you is a plain value transfer.** ETH is Base's native coin, recorded directly in each account. Remi's transaction goes *to Sam's address*, carries 0.005 ETH, and has an empty data field.

Either way the life of the transaction is the same, and Figure 1 shows it. The wallet builds the fields and asks Remi to confirm. It signs them with Remi's key, which produces a fixed string of bytes whose hash is the transaction's ID. It hands those bytes to an **RPC node**, a server that speaks to the network. On Base the bytes go to the **sequencer**, the single operator that orders Base transactions and produces a block every 2 seconds. A **block explorer** (a website that indexes the chain) then shows the result to anyone who looks up the hash. On Ethereum itself (L1) the path is longer: a public waiting room called the **mempool**, block builders, and a proposer chosen for each 12-second slot ([[tx-lifecycle]]).

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The journey of Remi's transaction: wallet, RPC node, Base sequencer, Base block, batch posted to Ethereum, block explorer">
<defs><marker id="first-transaction-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="30" width="112" height="56" rx="8" class="fx-hl"/><text x="70" y="53" text-anchor="middle" class="fx-t-b">Remi's wallet</text><text x="70" y="72" text-anchor="middle" class="fx-t-sm">build + sign</text>
<rect x="150" y="30" width="112" height="56" rx="8" class="fx-box"/><text x="206" y="53" text-anchor="middle" class="fx-t-b">RPC node</text><text x="206" y="72" text-anchor="middle" class="fx-t-sm">sendRawTransaction</text>
<rect x="286" y="30" width="112" height="56" rx="8" class="fx-btc"/><text x="342" y="53" text-anchor="middle" class="fx-t-b">sequencer</text><text x="342" y="72" text-anchor="middle" class="fx-t-sm">orders txs</text>
<rect x="422" y="30" width="112" height="56" rx="8" class="fx-box"/><text x="478" y="53" text-anchor="middle" class="fx-t-b">Base block</text><text x="478" y="72" text-anchor="middle" class="fx-t-sm">every 2 s</text>
<rect x="558" y="30" width="108" height="56" rx="8" class="fx-ok"/><text x="612" y="53" text-anchor="middle" class="fx-t-b">explorer</text><text x="612" y="72" text-anchor="middle" class="fx-t-sm">look up hash</text>
<line x1="126" y1="58" x2="148" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="262" y1="58" x2="284" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="398" y1="58" x2="420" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="534" y1="58" x2="556" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/>
<text x="70" y="104" text-anchor="middle" class="fx-t-sm fx-mono">116 bytes</text><text x="70" y="119" text-anchor="middle" class="fx-t-sm fx-mono">hash 0x9116…e632</text>
<text x="342" y="104" text-anchor="middle" class="fx-t-sm">~200 ms preconfirmation</text>
<line x1="478" y1="86" x2="478" y2="158" class="fx-line fx-dash" marker-end="url(#first-transaction-ah)"/><text x="486" y="128" class="fx-t-sm">batch of many txs, posted as blobs</text>
<rect x="286" y="160" width="380" height="56" rx="8" class="fx-box2"/><text x="476" y="183" text-anchor="middle" class="fx-t-b">Ethereum L1</text><text x="476" y="202" text-anchor="middle" class="fx-t-sm">12 s slots · finalized after ~12.8 min</text>
<rect x="14" y="160" width="248" height="56" rx="8" class="fx-box2 fx-dash"/><text x="138" y="183" text-anchor="middle" class="fx-t-b">on L1 directly instead</text><text x="138" y="202" text-anchor="middle" class="fx-t-sm">mempool → builder → proposer</text>
<text x="340" y="240" text-anchor="middle" class="fx-t-sm">simulated picture of the real path (Base, September 2026)</text>
</svg>
<figcaption>Figure 1 · The journey of Remi's thank-you. The wallet knows the transaction's hash before anything leaves the phone. Base's sequencer orders it within fractions of a second, and later the whole batch it belongs to is written to Ethereum, which is what makes it as final as Ethereum.</figcaption>
</figure>

> [!REMI] Balances before and after
> Illustrative starting balances on Base: Remi 0.02 ETH; Sam 0.01 ETH and 100 USDC. Sam pays first: Sam's USDC falls to 75, Remi's rises to 25, and Sam's ETH drops by a fee of roughly a tenth of a cent. Then Remi sends the thank-you: Remi's ETH becomes \(0.02 - 0.005 - 0.000000126 = 0.014999874\) ETH (the last term is the fee, before a tiny L1 data fee), and Sam's ETH rises by 0.005. Every line of this story is a state transition that every Base node re-executes and agrees on.

> [!THINK] Sam holds 100 USDC and no ETH at all. Can Sam pay Remi the 25 USDC?
> Decide before you open the answer.
> ---
> No. The fee for any Base transaction is paid in ETH, the chain's native coin, even when the thing being moved is USDC. With a zero ETH balance the wallet cannot even submit the transfer. That is why Sam's starting balance includes 0.01 ETH, and it is one of the classic beginner failures in ⑥. Smart wallets with a sponsor that pays gas (a paymaster) remove this hurdle ([[account-abstraction]]).

We'll take it in six parts:

- ① What's inside: the fields of a transaction
- ② Signing: from fields to 116 bytes and a hash
- ③ The fee: gas used × (base fee + tip)
- ④ From broadcast to finality: confirmations on Base and on L1
- ⑤ Reading a block-explorer page
- ⑥ Beginner failures, and the state of play (2026)

## @mechanics

### ① What's inside: the fields of a transaction

Remi's wallet builds an EIP-1559 transaction (type 2, the standard kind since 2021). These are all of its fields, with Remi's values:

| Field | Remi's thank-you | Sam's payment | What it means |
|---|---|---|---|
| `chainId` | 8453 | 8453 | the network: 8453 is Base (Ethereum is 1, Base Sepolia 84532) |
| `nonce` | 0 | 0 | this account's transaction counter: 0 = its first on Base |
| `maxPriorityFeePerGas` | 1,000,000 wei | 1,000,000 wei | the tip per unit of gas: 0.001 gwei |
| `maxFeePerGas` | 12,000,000 wei | 12,000,000 wei | the most per unit of gas, tip included: 0.012 gwei |
| `gasLimit` | 21,000 | 60,000 | the most gas the transaction may use |
| `to` | Sam `0x427a…9081` | USDC `0x8335…2913` | recipient, or the contract to call |
| `value` | 5,000,000,000,000,000 wei | 0 | ETH moved, in wei |
| `data` | empty | 68 bytes | instructions for a contract |
| `accessList` | empty | empty | an optional gas optimization |

Two things are missing, on purpose. There is **no `from` field**: the sender is recovered from the signature, so it cannot be faked. And there is **no token amount** in Sam's fields list, only bytes in `data`.

**Units.** ETH amounts on chain are integers in **wei**, and fees are quoted in **gwei**:

$$
1\ \text{ETH} = 10^{9}\ \text{gwei} = 10^{18}\ \text{wei}, \qquad 0.005\ \text{ETH} = 5 \times 10^{15}\ \text{wei}
$$

where gwei (“giga-wei”) is simply a convenient size for gas prices. USDC uses 6 decimals instead of 18, so 25 USDC is \(25 \times 10^{6} = 25{,}000{,}000\) base units, `0x17d7840` in hex.

**Sam's 68 bytes of data.** The first 4 bytes, `0xa9059cbb`, select the function `transfer(address,uint256)`; then come two 32-byte words, Remi's address padded with zeros and the amount:

```text
a9059cbb
000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8
00000000000000000000000000000000000000000000000000000000017d7840
```

\(4 + 32 + 32 = 68\) bytes. How those words are laid out is the subject of [[abi-calldata]].

**The nonce** deserves a sentence of its own. It is a counter per account: the first transaction uses 0, the next 1, and so on, with no gaps. It makes each signed transaction usable exactly once (a copy cannot be replayed), and it forces order: a transaction with nonce 1 waits until nonce 0 is included. **The chain id** does the same job across networks: a transaction signed for Base (8453) is invalid on Ethereum (1), so nobody can replay Remi's payment on another chain where Remi also has ETH (EIP-155).

### ② Signing: from fields to 116 bytes and a hash

The wallet serializes the fields in a fixed order with an encoding called RLP, puts the type byte `0x02` in front, and hashes the result with Keccak-256. That **signing hash** is what the key signs:

- unsigned bytes (48): `0x02ee82210580830f4240…80c0`
- signing hash: `0x7917512d…65fdeeef`
- signature: \(y = 0\), \(r\) = `0x99170ff5…9a0a4393`, \(s\) = `0x5f9a751a…a830542cf8`

The signature is appended to the same list and encoded again. The result is the **raw transaction**, 116 bytes starting `0x02f87182210580830f4240…`. Its Keccak-256 hash is the **transaction hash**, the ID you look up on an explorer:

$$
\text{tx hash} = \text{keccak256}\big(\texttt{0x02} \,\|\, \text{rlp}([\,\text{chainId}, \dots, \text{accessList},\ y,\ r,\ s\,])\big)
$$

where \(\|\) is byte concatenation, rlp is the serialization, the dots stand for the fields of ① in their fixed order, and \((y, r, s)\) is the signature ([[signatures]]).

> [!EXAMPLE] Remi's transaction, for real
> Signed with Remi's teaching key (public, never fund it) the thank-you is 116 bytes with hash **`0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632`**. Anyone who decodes those bytes recovers the sender `0xF4Fc…0fd8` from \((y, r, s)\) alone. Sam's USDC payment, signed with Sam's teaching key (nonce 0, gas limit 60,000), is 178 bytes with hash `0x7e9da2a8…abedc8d4b`. Change any field, even one wei, and both the signature and the hash change completely.

Two practical consequences. The wallet knows the hash **before** broadcasting, so it can show you a link immediately; if the transaction is never included, that link simply never resolves. And because the signature covers every field, nobody on the way (RPC provider, sequencer, builder) can alter the recipient or the amount. They can only include the transaction, delay it or drop it. The byte-by-byte tour is in [[transactions]].

### ③ The fee: gas used × (base fee + tip)

**Gas** measures work. A plain ETH transfer always uses exactly 21,000 gas; a contract call uses more, depending on the code it runs. The price per unit of gas has two parts: a **base fee** \(b\) set by the protocol from recent demand, and a **tip** \(\tau\) (priority fee) you offer on top. The fee you actually pay is

$$
\text{fee} = g \times (b + \tau), \qquad b + \tau \le \text{maxFeePerGas}
$$

where \(g\) is the gas actually used, \(b\) the base fee of the block that includes the transaction, and \(\tau\) the tip, capped so the total price never exceeds the `maxFeePerGas` you signed. Whatever part of the cap goes unused is never charged.

> [!EXAMPLE] What Remi pays on Base, and what the same transfer costs elsewhere
> - **Base (illustrative, near Sept 2026 levels):** \(b = 0.005\) gwei, \(\tau = 0.001\) gwei. Fee \(= 21{,}000 \times 0.006 = 126\) gwei \(= 1.26 \times 10^{-7}\) ETH \(\approx \$0.00034\) at an illustrative $2,700 per ETH.
> - **The most Remi could have paid:** \(21{,}000 \times 0.012 = 252\) gwei \(\approx \$0.0007\). The unused 126 gwei was never taken.
> - **Ethereum L1, quiet (median base fee 0.064 gwei on Sept 27, 2026, plus a 0.01 gwei tip):** \(21{,}000 \times 0.074 = 1{,}554\) gwei \(\approx 0.0000016\) ETH \(\approx \$0.004\).
> - **Ethereum L1 at a 2021/2024-style peak (50 gwei):** \(21{,}000 \times 50 = 1{,}050{,}000\) gwei \(= 0.00105\) ETH \(\approx \$2.84\).

On an L2 there is a second, small component: a share of what Base pays to post its data to Ethereum. It is tiny for a simple transfer: on Sept 26, 2026 Base's total L1 costs were about $357 across about 7.1M transactions that day, \(\$357 / 7{,}100{,}000 \approx \$0.00005\) per transaction on average ([[rollups]] explains the formula).

Sam's USDC transfer runs USDC's contract code, so it uses more gas: roughly 40,000–62,000 on Base (measured Sept 2026), which at 0.006 gwei is 240–372 gwei, about $0.0006–0.001. Of that, 21,608 gas is fixed before any code runs: 21,000 for any transaction plus 608 for the 68 data bytes (40 zero bytes at 4 gas, 28 non-zero bytes at 16). Sam's gas limit of 60,000 is headroom: if the code ever needed more, the transaction would fail with “out of gas”, every change would be undone, and **the fee would still be paid for all the gas burned, which after an out-of-gas failure is the whole 60,000**. Where the base fee goes (burned on L1, collected by the chain on most L2s) and how it moves block to block is the job of [[gas-eip1559]].

::demo[first-transaction-fees]

### ④ From broadcast to finality: confirmations on Base and on L1

“Is it done?” has several honest answers, and wallets and explorers use different words for them.

**On Base**, the sequencer answers first. With Flashblocks, Base streams a **preconfirmation** every 200 ms, then seals a block every 2 seconds. From that moment the explorer shows “Success” and counts **confirmations**, the number of Base blocks on top: after one minute, about 30. But all of those confirmations rest on the same promise, the sequencer's. The sequencer then posts **batches** of Base transactions to Ethereum as blobs, and once the Ethereum block containing the batch is finalized, Remi's transaction is as settled as Ethereum itself. The JSON-RPC interface names these levels with block tags: `latest` (the newest block), `safe` (its data is on L1) and `finalized` (that L1 block is final).

**On Ethereum L1**, a transaction waits in the public mempool until a block includes it (slots are 12 seconds), and consensus finalizes blocks in steps of two epochs:

$$
t_{\text{final}} \approx 2 \times 32 \times 12\ \text{s} = 768\ \text{s} \approx 12.8\ \text{min}
$$

where 32 is the number of slots in an epoch, 12 s the slot length, and 2 the number of epochs it takes to justify and then finalize a checkpoint ([[ethereum-consensus]]). After finalization, reversing the block would require destroying at least a third of all staked ETH.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Timeline comparing when Remi's transaction is preconfirmed, in a block and finalized on Base and on Ethereum L1">
<defs><marker id="first-transaction-tl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="44" class="fx-t-b">Base</text><text x="16" y="138" class="fx-t-b">Ethereum L1</text>
<line x1="110" y1="60" x2="660" y2="60" class="fx-axis" marker-end="url(#first-transaction-tl)"/><line x1="110" y1="154" x2="660" y2="154" class="fx-axis" marker-end="url(#first-transaction-tl)"/>
<circle cx="120" cy="60" r="6" class="fx-fill-orange"/><text x="120" y="42" text-anchor="middle" class="fx-t-sm">0.2 s</text><text x="120" y="82" text-anchor="middle" class="fx-t-sm">preconfirmed</text>
<circle cx="190" cy="60" r="6" class="fx-fill-orange"/><text x="190" y="42" text-anchor="middle" class="fx-t-sm">2 s</text><text x="190" y="82" text-anchor="middle" class="fx-t-sm">in a block</text>
<rect x="250" y="50" width="210" height="20" rx="4" class="fx-area-hl"/><text x="355" y="42" text-anchor="middle" class="fx-t-sm">confirmations pile up</text><text x="355" y="82" text-anchor="middle" class="fx-t-sm">(sequencer's promise)</text>
<circle cx="480" cy="60" r="6" class="fx-fill-blue"/><text x="480" y="42" text-anchor="middle" class="fx-t-sm">minutes</text><text x="480" y="82" text-anchor="middle" class="fx-t-sm">batch on L1 (safe)</text>
<circle cx="610" cy="60" r="6" class="fx-fill-green"/><text x="610" y="42" text-anchor="middle" class="fx-t-sm">+ ~12.8 min</text><text x="610" y="82" text-anchor="middle" class="fx-t-sm">finalized</text>
<circle cx="200" cy="154" r="6" class="fx-fill-orange"/><text x="200" y="136" text-anchor="middle" class="fx-t-sm">~12 s</text><text x="200" y="176" text-anchor="middle" class="fx-t-sm">in a block</text>
<rect x="250" y="144" width="320" height="20" rx="4" class="fx-area-hl"/><text x="410" y="136" text-anchor="middle" class="fx-t-sm">one block per 12 s slot</text>
<circle cx="610" cy="154" r="6" class="fx-fill-green"/><text x="610" y="136" text-anchor="middle" class="fx-t-sm">~12.8 min</text><text x="610" y="176" text-anchor="middle" class="fx-t-sm">finalized</text>
<text x="340" y="214" text-anchor="middle" class="fx-t-sm">not to scale · batch timing varies · a withdrawal from Base to L1 is a separate, slower process</text>
</svg>
<figcaption>Figure 2 · Three meanings of “done”. Base feels instant because the sequencer confirms within seconds; Ethereum-grade finality for the same transaction arrives only after its batch sits in a finalized L1 block. For a $13.50 thank-you the sequencer's word is plenty; for a large payment, wait for `finalized`.</figcaption>
</figure>

> [!WARN] “30 confirmations” on an L2 is not 30 independent checks
> On Ethereum each confirmation is a block that validators staked ETH to build on. On Base the first confirmations are all produced by one sequencer. If it failed before posting the batch, the order of recent transactions could still change. This is rare, and Base's design lets users force transactions in through L1 if the sequencer censors them, but it is why exchanges and bridges wait for L1 finality on large amounts.

### ⑤ Reading a block-explorer page

A block explorer is a search engine over the chain's data. Paste Remi's hash into Base's explorer and the page shows the fields of ①, plus what the chain added when it executed them:

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="Annotated block-explorer page for Remi's transaction">
<rect x="10" y="8" width="430" height="314" rx="10" class="fx-box"/>
<text x="24" y="32" class="fx-t-b">Transaction details</text><text x="430" y="32" text-anchor="end" class="fx-t-sm">simulated</text>
<text x="24" y="60" class="fx-t-sm">Transaction hash</text><text x="160" y="60" class="fx-t fx-mono">0x9116b689…eba07e632</text>
<text x="24" y="84" class="fx-t-sm">Status</text><rect x="160" y="71" width="64" height="18" rx="4" class="fx-ok"/><text x="192" y="84" text-anchor="middle" class="fx-t-sm">Success</text>
<text x="24" y="108" class="fx-t-sm">Block</text><text x="160" y="108" class="fx-t">#N · 30 block confirmations</text>
<text x="24" y="132" class="fx-t-sm">From</text><text x="160" y="132" class="fx-t fx-mono">0xF4Fc…0fd8 (Remi)</text>
<text x="24" y="156" class="fx-t-sm">To</text><text x="160" y="156" class="fx-t fx-mono">0x427a…9081 (Sam)</text>
<text x="24" y="180" class="fx-t-sm">Value</text><text x="160" y="180" class="fx-t">0.005 ETH ($13.50)</text>
<text x="24" y="204" class="fx-t-sm">Transaction fee</text><text x="160" y="204" class="fx-t">0.000000126 ETH + L1 fee</text>
<text x="24" y="228" class="fx-t-sm">Gas price</text><text x="160" y="228" class="fx-t">0.006 gwei</text>
<text x="24" y="252" class="fx-t-sm">Gas limit · used</text><text x="160" y="252" class="fx-t">21,000 · 21,000 (100%)</text>
<text x="24" y="276" class="fx-t-sm">Base · max · tip</text><text x="160" y="276" class="fx-t">0.005 · 0.012 · 0.001 gwei</text>
<text x="24" y="300" class="fx-t-sm">Nonce · input</text><text x="160" y="300" class="fx-t">0 · 0x (empty) · 0 logs</text>
<line x1="440" y1="56" x2="460" y2="56" class="fx-line-muted"/><text x="466" y="60" class="fx-t-sm">keccak256 of the 116 raw bytes</text>
<line x1="440" y1="80" x2="460" y2="80" class="fx-line-muted"/><text x="466" y="84" class="fx-t-sm">executed; a revert would show Failed</text>
<line x1="440" y1="104" x2="460" y2="104" class="fx-line-muted"/><text x="466" y="108" class="fx-t-sm">L2 blocks on top, not L1 finality</text>
<line x1="440" y1="128" x2="460" y2="128" class="fx-line-muted"/><text x="466" y="132" class="fx-t-sm">recovered from the signature</text>
<line x1="440" y1="200" x2="460" y2="200" class="fx-line-muted"/><text x="466" y="204" class="fx-t-sm">g × (b + τ) = 126 gwei</text>
<line x1="440" y1="248" x2="460" y2="248" class="fx-line-muted"/><text x="466" y="252" class="fx-t-sm">plain transfer: exactly 21,000</text>
<line x1="440" y1="272" x2="460" y2="272" class="fx-line-muted"/><text x="466" y="276" class="fx-t-sm">what Remi signed as caps</text>
<line x1="440" y1="296" x2="460" y2="296" class="fx-line-muted"/><text x="466" y="300" class="fx-t-sm">Sam's tx would show a Transfer log</text>
</svg>
<figcaption>Figure 3 · An explorer page, annotated. Only three lines come from the chain's execution rather than from Remi's signed fields: the status, the block and the gas actually used. The dollar value is the explorer's own price feed, not part of the transaction.</figcaption>
</figure>

Sam's page looks different in one important way. Its `To` is the USDC contract and its `Value` is 0 ETH; the payment appears under **“Tokens transferred”**, which the explorer builds from an **event log** that USDC's code emitted:

- topic 0 = `0xddf252ad…523b3ef`, the fingerprint of `Transfer(address,address,uint256)`
- topic 1 = Sam's address, topic 2 = Remi's address (each padded to 32 bytes)
- data = `0x…017d7840` = 25,000,000 base units = 25 USDC

Remi's wallet shows “+25 USDC” for the same reason: it read that log and then asked the USDC contract for Remi's balance. Logs are how every app learns what happened on chain ([[events-logs]]).

### ⑥ Beginner failures, and the state of play (2026)

Most first-week losses are not hacks. They are one of these:

- **Wrong network.** Sam sends USDC on Ethereum instead of Base. Because an address is the same on every EVM chain ([[wallets-keys]]), the coins arrive at Remi's address *on Ethereum*: Remi can still move them, but needs ETH on Ethereum to pay gas, and Remi's app must be switched to that network to see them. For a smart-contract wallet, or an exchange deposit address that only watches one chain, the same mistake can be much harder or impossible to undo.
- **No ETH for gas.** Tokens but no native coin: the wallet cannot send anything (the THINK above). Fix: get a little ETH on the same chain.
- **Stuck transaction.** On L1, a `maxFeePerGas` below the current base fee leaves the transaction waiting, and every later nonce waits behind it. Fix: send a **replacement** with the same nonce and higher fees (Geth's default rule: both fee caps at least 10% higher; details in [[tx-lifecycle]]); to cancel, replace it with a 0 ETH transfer to yourself.
- **Tokens sent to the token's own contract.** Sending USDC to the USDC contract's address (`0x8335…2913`) is accepted, and the coins are stuck there forever: the contract has no function to send them back.
- **A failed transaction still costs gas.** “Failed” on an explorer means the state changes were undone, not that the fee was refunded.

> [!FACT] State of play, as of September 2026
> - **Base:** 2-second blocks with 200 ms Flashblocks; median transaction cost about $0.001 (growthepie, Sept 26, 2026); a plain transfer at the illustrative 0.006 gwei costs about $0.0003. On June 25–26, 2026 a sequencer bug stopped Base's block production for 116 minutes and then 20 more; new transactions stalled until it was fixed, a reminder of what one sequencer means.
> - **Ethereum L1:** gas limit 60M; median base fee 0.064 gwei over the 24 hours to Sept 27, 2026, so a plain transfer costs well under a cent, 100–1,000× less than at the 2021 and 2024 peaks; median transaction cost about $0.044 (growthepie, which includes complex transactions).
> - **Moving money from Base back to L1** through the official bridge takes 5 days, or about 1 day when both of Base's proof systems agree ([[l2-landscape]]).

## @analogy
Think of sending a registered letter through a very fast, very strict post office. You fill in the form: recipient, contents, your serial number, which country's postal system it is for, and the most you will pay for postage. You sign it, and the signature covers every box on the form, so no clerk can change the address. At the counter (the RPC node) the letter goes into the sorting room (the sequencer), which stamps it within a second and puts it in the next van leaving every two seconds. The tracking page (the explorer) shows your serial number, a “delivered” status and the postage actually charged, which is the posted rate at the moment of sending, never more than your stated maximum. Once a week, figuratively, all the vans' manifests are filed in the national archive (Ethereum L1), and from then on no one can pretend your letter was never sent.

The analogy breaks where crypto is strictest. A post office will return a letter with a wrong address; a transaction to a valid wrong address is simply delivered, and nobody can bring it back. A letter without enough stamps is returned to you; a transaction that runs out of gas is canceled *and* keeps the postage. And a post office knows who you are; the chain knows only that the signature matches the key, which is why the key, not your name, is what owns the money.

## @misconceptions
- **“The transaction says who sent it in a `from` field.”** — There is no such field. The sender is recovered from the signature, which is why nobody can send “as” Remi without Remi's key.
- **“Sending USDC means sending it to Remi's address.”** — The transaction goes to the USDC contract, with Remi's address inside the data. The contract updates its balance table and emits a `Transfer` log.
- **“My wallet charged me the maximum fee.”** — You pay gas used × (base fee + tip). The signed maximum (252 gwei for Remi) is a cap; Remi paid 126 gwei.
- **“A failed transaction is free.”** — The state changes are undone, but the gas used is paid. A transaction that runs out of gas has burned its whole limit: with a 60,000 limit, all 60,000 gas is paid.
- **“Once the explorer says Success, it is final.”** — On Base it means the sequencer included it; Ethereum-grade finality comes after its batch sits in a finalized L1 block, about 13 minutes after posting. On L1 itself, “finalized” arrives after about 12.8 minutes.
- **“If I send on the wrong network, the money is gone.”** — Between EVM chains an externally owned address is the same, so the funds usually sit at your address on the other chain; you need that chain's gas coin to move them. Contract wallets and exchange deposit addresses are the risky exceptions.

## @takeaways
- A transaction is a signed list of fields: chain id, nonce, fee caps, gas limit, recipient, value and data; the sender is recovered from the signature.
- Sam's USDC payment calls the USDC contract (`transfer`, 68 bytes of data); Remi's 0.005 ETH is a plain value transfer to Sam.
- The transaction hash is Keccak-256 of the signed raw bytes (`0x9116…e632` for Remi), known before broadcast.
- Fee = gas used × (base fee + tip), never above the signed cap: 126 gwei for Remi on Base, versus about 1,554 gwei on a quiet L1 and 1,050,000 gwei at a 50 gwei peak.
- “Done” has levels: preconfirmed, in a block, batch on L1, finalized (about 12.8 minutes on L1).
- Most beginner losses come from wrong networks, missing gas coin, stuck nonces and tokens sent to token contracts.

## @quiz
1. Which of these is *not* a field of Remi's signed transaction?
   - [x] `from`
   - [ ] `nonce`
   - [ ] `chainId`
   - [ ] `gasLimit`
   > The sender is recovered from the signature \((y, r, s)\). A `from` field would be pointless: it could be faked, while the signature cannot.
2. Sam pays Remi 25 USDC on Base. What is in the `to` field of Sam's transaction?
   - [ ] Remi's address `0xF4Fc…0fd8`
   - [ ] Sam's own address
   - [x] The USDC contract `0x8335…2913`
   - [ ] Nothing: token transfers leave `to` empty
   > USDC balances live in the USDC contract. Sam calls its `transfer` function; Remi's address travels inside the 68 bytes of data.
3. Remi signs gas limit 21,000, maxFeePerGas 0.012 gwei and a 0.001 gwei tip. The block's base fee is 0.005 gwei. What does Remi pay (ignoring the small L1 data fee)?
   - [ ] 252 gwei
   - [x] 126 gwei
   - [ ] 105 gwei
   - [ ] 21,000 gwei
   > \(21{,}000 \times (0.005 + 0.001) = 126\) gwei. 252 gwei is the cap Remi signed; 105 gwei is only the base-fee part.
4. One minute after sending, Base's explorer shows Remi's transaction with 30 confirmations. What is the most accurate statement?
   - [ ] It is final in the same sense as a finalized Ethereum block
   - [ ] It is still pending in the mempool
   - [ ] Remi can still cancel it by sending a replacement
   - [x] It is in Base blocks produced by the sequencer; Ethereum-grade finality comes once its batch sits in a finalized L1 block
   > L2 confirmations all rest on the sequencer's promise. Finality is inherited from Ethereum when the batch containing the transaction is posted and that L1 block finalizes. It is already included, so a replacement with the same nonce is no longer possible.
5. Sam's USDC transfer on Base runs out of gas. What happens?
   - [x] The transfer is undone, and Sam still pays for the gas used
   - [ ] The transfer is undone and no fee is charged
   - [ ] Half the USDC arrives
   - [ ] The sequencer retries it automatically with more gas
   > Execution stops, every state change is reverted, and the fee for the gas consumed (after an out-of-gas failure, the whole limit) is kept. That is why wallets add headroom to the gas limit.
6. On Ethereum L1, Remi's transaction with nonce 5 has been pending for an hour because its maxFeePerGas is below the base fee, and the next one (nonce 6) is stuck behind it. What is the right fix?
   - [ ] Send nonce 6 again with a higher fee
   - [ ] Sign the same transaction for a different chain id
   - [x] Send a replacement with nonce 5 and both fee caps at least 10% higher, above the base fee (or a 0 ETH self-transfer with nonce 5 to cancel)
   - [ ] Nothing works; the funds are locked until the base fee drops
   > Nonces must be used in order, so everything waits on nonce 5. A new transaction with the same nonce and higher fees replaces it in the mempool; then nonce 6 can follow.

## @further
- [ethereum.org: Transactions](https://ethereum.org/developers/docs/transactions/) — the official overview of fields, types and the lifecycle.
- [ethereum.org: Gas and fees](https://ethereum.org/developers/docs/gas/) — base fee, tip and the fee cap, with examples.
- [EIP-1559: fee market change](https://eips.ethereum.org/EIPS/eip-1559) — the transaction type Remi signed.
- [EIP-155: simple replay attack protection](https://eips.ethereum.org/EIPS/eip-155) — why every transaction names its chain.
- [L2BEAT: Base](https://l2beat.com/scaling/projects/base) — Base's sequencer, proofs, withdrawal times and risks, kept up to date.
- [growthepie](https://www.growthepie.com) — live transaction costs and activity across Ethereum and its L2s.

## @next
The money moved, and it cost a fraction of a cent. But right now Harbor's income sits behind one key on Remi's phone. Is that the right place for a studio's money? Should an exchange hold it, a hardware wallet, three co-founders? [[custody]] puts numbers on the trade-off between losing access and getting robbed.
