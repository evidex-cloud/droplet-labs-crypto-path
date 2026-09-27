---
id: solana
prereqs: l1-design-space, pow-pos, gas-eip1559, mev
demo: solana
---

# Solana: One Global State, Parallel Execution

## @hook
On Base, Sam's pass payment lands in about two seconds. On Solana a new slot starts every 250 ms and a simple payment costs 5,000 lamports — well under a tenth of a cent — with no rollup in between. How does one global chain pull that off, and what does it give up to get there?

## @bridge
[[l1-design-space]] handed us the dials; Solana turns almost all of them towards speed: one global state of accounts, parallel execution of declared accounts, local fee markets, very short slots and powerful validators. Like every network lesson in this tier, this one goes through the problem, the design, the token, what runs on it today, the criticisms with the strongest defense, and what it means for Harbor. It builds Idea ② — verification: how validators agree fast enough to finalize in seconds — and Idea ① — state: one global state executed in parallel. The stake-based Sybil resistance underneath is the one from [[pow-pos]].

## @intuition
**The problem Solana set out to solve** was a single chain fast and cheap enough for trading and payments at internet scale — without splitting its state into shards or rollups. Its founding bet: computers, cores and bandwidth get cheaper every year, so write software that uses all of them, and keep one global state that every application can compose with.

Follow Sam's payment of 25 USDC to Remi, this time on Solana. It is a thought experiment — Harbor is not on Solana yet — but every step is how the network works today.

1. **Sign, and name every account.** Sam's wallet builds a transaction that lists every account it will touch: Sam's USDC token account (to be written), Remi's USDC token account (to be written), the USDC mint (read only), the Token program (read only), and Sam's wallet itself as signer and fee payer. It signs with an ed25519 key.
2. **Straight to the leader.** There is no public waiting room of pending transactions. Everyone knows in advance which validator leads which slot, so the RPC node forwards Sam's transaction directly to the validators scheduled to lead next. Solana calls this Gulf Stream.
3. **A 250 ms slot.** The current leader owns four consecutive slots — one second. It stamps incoming transactions into its **Proof of History** stream, a hash chain that works as a clock, and executes them. Sealevel runs transactions that touch different accounts on different cores at the same moment.
4. **Shreds.** The leader cuts its block into small pieces called shreds, adds spare pieces that can rebuild lost ones, and sends them down a tree of validators, each passing them on to others. This is Turbine.
5. **Votes.** Validators replay the block and vote on it. Once validators holding two-thirds of the stake have voted, the block is *confirmed*; once 32 further slots of votes are stacked on top, it is *finalized* — about 8 seconds at today's slot length.

Sam pays 5,000 lamports for one signature, plus an optional priority fee. At an illustrative SOL price of $125 that is about $0.0006.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="A Solana transaction's path: wallet, Gulf Stream to the scheduled leader, Proof of History and Sealevel, Turbine shreds, validator votes, and the leader schedule">
<defs><marker id="solana-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="24" width="124" height="62" rx="8" class="fx-box"/><text x="70" y="44" text-anchor="middle" class="fx-t-b">Sam's wallet</text><text x="70" y="61" text-anchor="middle" class="fx-t-sm">signs with ed25519,</text><text x="70" y="76" text-anchor="middle" class="fx-t-sm">lists every account</text>
<rect x="196" y="24" width="158" height="62" rx="8" class="fx-hl"/><text x="275" y="44" text-anchor="middle" class="fx-t-b">Leader (this slot)</text><text x="275" y="61" text-anchor="middle" class="fx-t-sm">PoH clock stamps order,</text><text x="275" y="76" text-anchor="middle" class="fx-t-sm">Sealevel runs in parallel</text>
<rect x="410" y="24" width="124" height="62" rx="8" class="fx-blue"/><text x="472" y="44" text-anchor="middle" class="fx-t-b">Turbine</text><text x="472" y="61" text-anchor="middle" class="fx-t-sm">block cut into shreds,</text><text x="472" y="76" text-anchor="middle" class="fx-t-sm">32 data + 32 coding</text>
<rect x="578" y="24" width="114" height="62" rx="8" class="fx-ok"/><text x="635" y="44" text-anchor="middle" class="fx-t-b">Validators</text><text x="635" y="61" text-anchor="middle" class="fx-t-sm">replay the block,</text><text x="635" y="76" text-anchor="middle" class="fx-t-sm">then vote</text>
<line x1="132" y1="55" x2="193" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="164" y="16" text-anchor="middle" class="fx-t-hl">Gulf Stream</text><text x="164" y="102" text-anchor="middle" class="fx-t-sm">no public mempool</text>
<line x1="354" y1="55" x2="407" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="381" y="102" text-anchor="middle" class="fx-t-sm">shreds</text>
<line x1="534" y1="55" x2="575" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="555" y="102" text-anchor="middle" class="fx-t-sm">tree fan-out</text>
<path d="M635,86 V128 H372" fill="none" class="fx-line-ok" marker-end="url(#solana-ah)"/><text x="628" y="122" text-anchor="end" class="fx-t-ok">votes (Tower BFT today)</text>
<rect x="112" y="114" width="258" height="58" rx="8" class="fx-box2"/><text x="124" y="136" class="fx-t">confirmed: ≥ 2/3 of stake voted</text><text x="124" y="158" class="fx-t">finalized: 32-slot lockout ≈ 8 s</text>
<text x="384" y="152" class="fx-t-blue">Alpenglow (testnet):</text><text x="384" y="170" class="fx-t-blue">BLS certificates, ~150 ms target</text>
<text x="8" y="204" class="fx-t-b">Leader schedule (known one epoch ahead)</text>
<rect x="8" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="34.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 1</text><rect x="65" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="91.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 2</text><rect x="122" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="148.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 3</text><rect x="179" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="205.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 4</text><rect x="236" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="262.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 5</text><rect x="293" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="319.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 6</text><rect x="350" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="376.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 7</text><rect x="407" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="433.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 8</text><rect x="464" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="490.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 9</text><rect x="521" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="547.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 10</text><rect x="578" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="604.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 11</text><rect x="635" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="661.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 12</text>
<line x1="8" y1="252" x2="61" y2="252" class="fx-line-muted"/><text x="8" y="268" class="fx-t-sm">1 slot = 250 ms</text><line x1="236" y1="252" x2="453" y2="252" class="fx-line-muted"/><text x="344" y="268" text-anchor="middle" class="fx-t-sm">1 leader = 4 slots = 1 s</text><text x="692" y="268" text-anchor="end" class="fx-t-sm">epoch = 432,000 slots ≈ 30 h</text>
</svg>
<figcaption>Figure 1 · Sam's payment through Solana. Nothing waits in a public pool: the leader schedule is known a whole epoch ahead, so the transaction goes straight to whoever leads the next slots. The ~8 s finality is derived from today's 32-slot lockout at 250 ms; Alpenglow is on testnet and devnet, not mainnet (September 27, 2026).</figcaption>
</figure>

Notice the pattern. **Solana is fast because it knows things in advance**: who leads next (the published schedule), what each transaction will touch (the declared accounts) and what time it is (the Proof of History clock). Each of those lets work that other chains do one step at a time happen in parallel or ahead of time.

> [!THINK] Sam's wallet forgets to list Remi's USDC token account. What happens?
> Predict before you open the answer.
> ---
> The transaction fails. The runtime hands a program only the accounts the transaction listed, so the Token program has nowhere to put the 25 USDC. Declared access is not a hint for the scheduler — it is enforced. That strictness is what lets the scheduler trust the list and run other transactions beside this one.

> [!REMI] Would Harbor's players feel the difference?
> Harbor's players pay small amounts often — a boat repair, a harbor fee, a map — and they trade boats. On Solana each of those would cost a fraction of a cent and be confirmed within a second or so, and USDC is already there in size. Against that: HBR is an ERC-20 on Base, the players' wallets are EVM wallets, and a Solana version of Harbor would need a Solana HBR and a bridge between the two ([[bridges]]). Remi writes down three things to check before deciding: how often the chain has stopped, who runs it, and what moving HBR would take.

We'll take it in seven parts:

- ① One global state of accounts
- ② Time: Proof of History, slots, leaders and epochs
- ③ Agreement: Tower BFT today, Alpenglow next
- ④ The pipeline: Gulf Stream, Sealevel, Turbine and the limits
- ⑤ Fees, local fee markets and MEV
- ⑥ SOL: supply, inflation, staking and burn
- ⑦ State of play (September 2026): usage, criticisms and the strongest defense

## @mechanics

### ① One global state of accounts

Every piece of Solana state is an **account**: a 32-byte address (usually an ed25519 public key) and five fields — `lamports` (the balance; 1 SOL = \(10^{9}\) lamports), `data` (a byte array of up to 10 MiB), `owner` (the program allowed to change the data and to take lamports out), `executable` (is this account a program?) and `rent_epoch`. **Programs are stateless**: a program is an executable account holding bytecode, and everything it keeps lives in separate data accounts that it owns.

<figure>
<svg viewBox="0 0 700 262" role="img" aria-label="Ethereum keeps a contract's code and storage together; Solana keeps a stateless program apart from the data accounts it owns, and every transaction lists them">
<defs><marker id="solana-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="4" width="336" height="254" rx="10" class="fx-box2"/><rect x="348" y="4" width="348" height="254" rx="10" class="fx-box2"/>
<text x="14" y="24" class="fx-t-b">Ethereum / Base: code and data together</text><text x="358" y="24" class="fx-t-b">Solana: code apart from data</text>
<rect x="14" y="60" width="96" height="44" rx="8" class="fx-box"/><text x="62" y="79" text-anchor="middle" class="fx-t-b">Sam</text><text x="62" y="96" text-anchor="middle" class="fx-t-sm">account (EOA)</text>
<line x1="110" y1="82" x2="147" y2="82" class="fx-line" marker-end="url(#solana-ah2)"/><text x="129" y="74" text-anchor="middle" class="fx-t-sm">swap()</text>
<rect x="150" y="38" width="182" height="152" rx="8" class="fx-hl"/><text x="241" y="57" text-anchor="middle" class="fx-t-b">Pool contract</text><text x="241" y="72" text-anchor="middle" class="fx-t-sm">HBR/USDC</text>
<rect x="160" y="82" width="162" height="44" rx="6" class="fx-box"/><text x="170" y="100" class="fx-t-b">code</text><text x="170" y="117" class="fx-t-sm">swap(), mint(), burn()</text>
<rect x="160" y="134" width="162" height="46" rx="6" class="fx-box"/><text x="170" y="152" class="fx-t-b">storage</text><text x="170" y="170" class="fx-t-sm">reserves, LP shares</text>
<text x="14" y="222" class="fx-t-sm">A call names only the contract; which storage</text><text x="14" y="238" class="fx-t-sm">slots change is known only after running it.</text>
<rect x="358" y="38" width="174" height="44" rx="8" class="fx-hl"/><text x="445" y="57" text-anchor="middle" class="fx-t-b">AMM program</text><text x="445" y="74" text-anchor="middle" class="fx-t-sm">executable · code only</text>
<rect x="358" y="110" width="174" height="42" rx="8" class="fx-box"/><text x="445" y="128" text-anchor="middle" class="fx-t">pool state (reserves)</text><text x="445" y="144" text-anchor="middle" class="fx-t-sm">owner: AMM program</text>
<rect x="358" y="160" width="174" height="42" rx="8" class="fx-box"/><text x="445" y="178" text-anchor="middle" class="fx-t">HBR vault · USDC vault</text><text x="445" y="194" text-anchor="middle" class="fx-t-sm">owner: Token program</text>
<line x1="400" y1="110" x2="400" y2="85" class="fx-line-muted fx-dash" marker-end="url(#solana-ah2)"/><text x="406" y="100" class="fx-t-sm">owner</text>
<rect x="542" y="38" width="146" height="164" rx="8" class="fx-ok"/><text x="552" y="56" class="fx-t-b">Sam's swap lists:</text><text x="552" y="76" class="fx-t-sm">Sam · signer, write</text><text x="552" y="94" class="fx-t-sm">pool state · write</text><text x="552" y="112" class="fx-t-sm">HBR vault · write</text><text x="552" y="130" class="fx-t-sm">USDC vault · write</text><text x="552" y="148" class="fx-t-sm">Sam's HBR · write</text><text x="552" y="166" class="fx-t-sm">Sam's USDC · write</text><text x="552" y="184" class="fx-t-sm">AMM, Token · read</text>
<text x="358" y="222" class="fx-t-sm">Every account is named before the transaction runs,</text><text x="358" y="238" class="fx-t-sm">so the scheduler knows what can conflict.</text>
</svg>
<figcaption>Figure 2 · The same HBR/USDC pool on two chains. On Ethereum the contract carries its own storage, and a call does not reveal which slots it will touch. On Solana the program is pure code; the reserves and the token vaults are separate accounts the program owns, and a swap must name all eight accounts, the two programs included, before it runs.</figcaption>
</figure>

Two things follow. First, because the data sits outside the program, a transaction must hand the program every account it needs and say which ones it will write — exactly the information a parallel scheduler needs. Second, one program can serve thousands of users and assets: the single Token program holds no balances itself, and every token balance of every holder is its own small account ([[solana-programs]] builds this).

The ownership rule keeps it safe: **only an account's owner program may change its data or take lamports out of it**; anyone may add lamports to a writable account. And every account must hold a minimum deposit proportional to its size — cut sharply in September 2026 — which [[solana-programs]] computes byte by byte.

A **transaction** is a list of 64-byte ed25519 signatures plus a message: a header, the list of account addresses, a recent blockhash, and the instructions. The blockhash acts as an expiry date: it is valid for 150 slots. Legacy and v0 transactions are capped at 1,232 bytes; the new v1 format, live since September 15, 2026, allows 4,096 bytes. All instructions in a transaction succeed or fail together, and the fee is charged even when the transaction fails.

### ② Time: Proof of History, slots, leaders and epochs

**Proof of History (PoH)** is a SHA-256 hash chain that each leader keeps running while it produces blocks:

$$
h_{i+1} = \mathrm{SHA256}(h_i), \qquad h_{j+1} = \mathrm{SHA256}\big(h_j \,\|\, H(\text{tx})\big)
$$

where \(h_i\) is the \(i\)-th hash of the chain, \(\|\) means concatenation, and \(H(\text{tx})\) is the hash of a transaction mixed into the chain at step \(j\). Because every step needs the previous output, the \(n\)-th hash cannot be computed without computing the \(n-1\) before it, one after another. So the number of hashes between two events measures elapsed time, and a transaction mixed in at step \(j\) provably came after \(h_j\) and before everything that follows. **Producing the chain is sequential; checking it is not**: given the recorded checkpoints, a validator can verify many segments at once on different cores.

How much hashing is that? Each slot has 64 ticks. At the original 400 ms slot a tick was 62,500 hashes, so one slot was \(64 \times 62{,}500 = 4{,}000{,}000\) hashes and the clock ran at \(4{,}000{,}000 / 0.4\,\text{s} = 10{,}000{,}000\) SHA-256 hashes per second. With shorter slots the hashes per tick are scaled down, so a slot still has 64 ticks.

Try it with real SHA-256 in your browser — build a chain, mix in Sam's transaction, then try to move it:

::demo[solana-poh]

**Slots.** A slot is one leader's turn to produce a block. SIMD-0525 cut the target slot time from 400 ms in steps: 350 ms (August 19, 2026), 300 ms (August 26) and **250 ms (September 16, 2026)**; the 200 ms step had not been activated as of September 27. **Leaders** are chosen stake-weighted for a whole epoch at a time; each leader gets 4 consecutive slots, and the schedule is published one epoch ahead. An **epoch** is 432,000 slots:

$$
\begin{aligned}
\frac{1}{t_{\text{slot}}} &= \frac{1}{0.25\ \text{s}} = 4\ \text{slots per second} \\
T_{\text{epoch}} &= 432{,}000 \times t_{\text{slot}} = 108{,}000\ \text{s} = 30\ \text{h}
\end{aligned}
$$

where \(t_{\text{slot}}\) is the slot time and \(T_{\text{epoch}}\) the length of an epoch. At 400 ms an epoch lasted 48 hours; now it lasts about 30. A leader's turn is \(4 \times 250\ \text{ms} = 1\ \text{s}\), and a recent blockhash now expires after \(150 \times 0.25 = 37.5\) seconds instead of 60. The protocol rescaled its slots-per-year constant so that inflation per calendar year did not change.

> [!DEEP] A clock, not a consensus
> PoH does not decide which fork wins. It lets a leader prove how much time passed while it built a block and lets every validator place events on one shared timeline without trusting anyone's wall clock. The deciding is done by votes (next section). Alpenglow's voting no longer paces itself by PoH at all.

### ③ Agreement: Tower BFT today, Alpenglow next

**Tower BFT** is the voting rule on mainnet today. Validators vote on slots by sending vote transactions. A vote locks the validator out of voting for a conflicting fork for 2 slots, and every later vote on top of it doubles that lockout:

$$
\text{lockout}(n) = 2^{n}\ \text{slots}, \qquad T_{\text{final}} \approx 32 \times t_{\text{slot}}
$$

where \(n\) is how many votes sit on top of the one in question and \(T_{\text{final}}\) the time to finality. After 32 confirmations a vote reaches maximum lockout and is *rooted* — which requires validators holding at least two-thirds of the stake. At 400 ms that gave the famous \(32 \times 0.4 = 12.8\) seconds; at 250 ms the same depth is about \(32 \times 0.25 = 8\) seconds (derived — no official figure had been published). Applications read three commitment levels: *processed* (the node has seen it), *confirmed* (validators with two-thirds of stake have voted for the block) and *finalized* (rooted). Many wallets show “confirmed”.

Voting this way is expensive. Every validator votes every slot, and each vote is a transaction paying the 5,000-lamport base fee: \(432{,}000 \times 5{,}000 = 2.16 \times 10^{9}\) lamports, about 2.16 SOL per validator per epoch. Votes also dominate traffic: \(687 \times 4 \approx 2{,}750\) vote transactions per second, which is why the network showed about 4,000–4,300 transactions per second on September 27, 2026 but only about 1,300–1,800 of them were not votes.

**Alpenglow** (SIMD-0326) replaces Tower BFT with **Votor**. Validators send votes directly to each other, not as transactions, and aggregate them into BLS certificates. A block is final after one round with 80% of stake (fast path) or two rounds with 60% (slow path); both run at the same time. The target is about 150 ms median finality, and the design tolerates up to 20% adversarial stake plus 20% offline stake. Rotor, the replacement for Turbine, will come in a separate proposal. Vote fees give way to a **Validator Admission Ticket**: a flat fee per epoch, burned — 1.0 SOL per epoch at 250 ms slots, about 0.8 SOL per day. Governance approved Alpenglow in September 2025 with 98.27% of votes in favor and about 52% of stake taking part; BLS keys in vote accounts (July 8, 2026) and the admission ticket (July 22, 2026) are already live.

**Status, as of September 27, 2026: not live on mainnet.** Alpenglow reached the public testnet on September 23–24 and devnet on September 25, 2026; it ships in Agave v4.3, and solana.com says “Expected October 2026”. Firedancer and Frankendancer did not yet support the Alpenglow migration, and Anza told testnet operators to switch to Agave v4.3.0.

### ④ The pipeline: Gulf Stream, Sealevel, Turbine and the limits

- **Gulf Stream** — no global mempool. Because the leader schedule is public, RPC nodes and validators forward transactions straight to the current and upcoming leaders.
- **Sealevel** — the parallel runtime. For each account, a transaction takes either a read lock (many may read at once) or a write lock (only one may write, and nobody may read meanwhile). Transactions whose locks don't collide run on different threads; the rest wait their turn. The **SVM** is the execution environment around it, running programs compiled to sBPF.
- **Turbine** — block propagation. The leader splits the block into shreds and adds Reed–Solomon erasure coding, typically 32 data shreds plus 32 coding shreds per set, so any 32 of the 64 rebuild the set. Shreds fan out through a stake-weighted tree of validator layers, so the leader never has to send the whole block to every validator itself.

Play scheduler with a handful of Harbor transactions:

::demo[solana-sealevel]

**The limits, as of September 2026.** A block may use up to **100M compute units** (raised from 48M through 50M in April 2025 and 60M in July 2025 to 100M on July 29, 2026); these per-block limits are defined at the 400 ms baseline and now scale down with the slot time, so throughput per second stays roughly constant. A single writable account may use at most 12M units per block (the July 2026 figure) — the fence around hot spots. A transaction may request at most 1.4M units, with a default of 200,000 per instruction. The 100M step required kernel-bypass networking (XDP) on more than 70% of stake. The record so far is 216 million non-vote transactions in one day (August 2026).

### ⑤ Fees, local fee markets and MEV

A Solana fee has two parts:

$$
\text{fee} = \underbrace{s \times 5{,}000}_{\text{base fee}} \;+\; \underbrace{\left\lceil \frac{\mu \times L}{10^{6}} \right\rceil}_{\text{priority fee}} \quad \text{lamports}
$$

where \(s\) is the number of signatures, \(\mu\) the compute-unit price the sender bids, in micro-lamports (millionths of a lamport), and \(L\) the compute-unit **limit the transaction requests** — not what it ends up using. Half of the base fee is burned and half goes to the leader; since SIMD-0096 (February 12, 2025) the priority fee goes 100% to the leader.

> [!EXAMPLE] Sam's payment, quiet day and busy day
> Quiet: one signature, a limit of 20,000 compute units, a price of 10,000 micro-lamports.
> $$
> \text{fee} = 5{,}000 + \left\lceil \frac{10{,}000 \times 20{,}000}{10^{6}} \right\rceil = 5{,}000 + 200 = 5{,}200 \text{ lamports}
> $$
> That is 0.0000052 SOL, about $0.00065 at an illustrative $125 per SOL; 2,500 lamports are burned and 2,700 go to the leader. Busy: bid 1,000,000 micro-lamports instead and the priority part becomes \(1{,}000{,}000 \times 20{,}000 / 10^{6} = 20{,}000\) lamports, total 25,000 lamports ≈ $0.003. For comparison, the median Base transaction cost about $0.001 on September 26, 2026. Requesting 200,000 units “to be safe” would have multiplied the busy-day priority fee by ten, which is why wallets simulate a transaction before setting its limit.

**Local fee markets** follow from declared accounts: priority fees compete inside the queue of each writable account, and the 12M-unit per-account cap stops one pool from taking the whole block, so a memecoin launch raises prices for transactions that write that pool — not for Sam. A draft proposal, SIMD-0553, would change the base fee into a 2,500-lamport inclusion fee plus a resource fee that is fully burned; it was put to a governance vote in August–September 2026, but the result could not be confirmed and none of its feature gates were active on September 27.

> [!WARN] No public mempool is not the same as no front-running
> A leader sees every transaction forwarded to it and orders them inside its own slot. Jito's modified validator client ran on about 92% of stake in early 2025; it sells ordering through bundles with tips (3.75M SOL of tips in 2024). Jito shut its public mempool in March 2024, yet sandwich bots working through private mempools extracted an estimated $370–500M over the 16 months to May 2025, according to one study. Jito's newer BAM design moves ordering into trusted hardware (TEEs). [[mev]] explains the sandwich arithmetic; on Solana, slippage limits matter as much as anywhere.

### ⑥ SOL: supply, inflation, staking and burn

On September 27, 2026 the total supply was **634.76M SOL** (587.71M circulating) and about **437.5M SOL — 68.9% of the total — was staked**. New SOL is issued to stakers on a schedule set at launch: 8% a year in February 2021, falling by 15% of itself each year, down to a 1.5% floor:

$$
i(y) = \max\big(0.08 \times 0.85^{\,y},\ 0.015\big), \qquad r \approx \frac{i}{s}
$$

where \(y\) is protocol years since inflation began (counted in slots, not calendar days), \(i\) the annual inflation rate, \(s\) the staked share of supply and \(r\) the reward rate a staker earns before validator commission (ignoring fees and MEV). The live rate was **3.63%**, which corresponds to \(y \approx 4.9\) protocol years. With 68.9% staked, \(r \approx 3.63\% / 0.689 \approx 5.3\%\) before commission. Holders who do not stake are diluted: their share of supply falls by \(1 - 1/1.0363 \approx 3.5\%\) a year.

Issuance dwarfs the burn. \(3.63\% \times 634.76\text{M} \approx 23.0\text{M}\) SOL a year is about 63,000 SOL a day, while signature fees burn about 648 SOL a day (figures from SIMD-0553). **SOL is net inflationary**, and nobody seriously claims otherwise.

Governance has been busy. SIMD-0228, which would have tied issuance to the staking rate, failed in March 2025 despite majority support. In August 2026 the stake-weighted vote SGP-0001 adopted a “Solana Constitution” (86% in favor), and SGP-0002 passed with 67%: it doubles the yearly cut from 15% to 30%. At \(0.85\) per year, the 1.5% floor is \(\ln(0.015/0.0363)/\ln 0.85 \approx 5.4\) years away; at \(0.7\) it is \(\ln(0.015/0.0363)/\ln 0.7 \approx 2.5\) years away (the proposal's own projection, from June 2026, was about 2.8 versus 5.7 years and 18.9M fewer SOL over six years). **As of September 27, 2026 the change was not active** — the on-chain inflation settings still showed a 15% cut. Sharing block revenue with delegators (SIMD-0123) is still under review.

### ⑦ State of play (September 2026): usage, criticisms and the strongest defense

> [!FACT] Solana in numbers, as of September 27, 2026
> - **DeFi TVL** $6.64B (#2 after Ethereum's $53.8B). **Stablecoins** $17.53B (#3 after Ethereum and TRON): USDC $8.38B, USDT $2.67B, USDG $1.41B, USD1 $1.39B, BlackRock's BUIDL $0.99B, PYUSD $0.76B.
> - **DEX volume** $76.7B over 30 days, the most of any chain (Ethereum $41.9B, BSC $34.7B, Base $27.0B); the busiest venues include PumpSwap and several “prop AMMs” run by market makers.
> - **Clients**: the Agave family about 84.9% of stake, full Firedancer about 9.8%, Frankendancer about 5.2% (derived from on-chain data). **687 vote accounts**.
> - Tokenized real-world assets reached $4B in August 2026; US spot SOL products have traded since October 28, 2025, and by August 2026 nine US SOL products had drawn $1.34B of net inflows.

The criticisms are serious, and each has a serious answer:

| Criticism | Evidence | Strongest defense |
|---|---|---|
| It stops | Seven major outages 2020–2024, including ~17 h on September 14, 2021 and ~19 h on February 25, 2023 | No full network halt since February 6, 2024 — about two years and seven months — though degraded periods can still happen |
| Few validators, big machines | Validators fell from ~2,560 (March 2023) to 687; an entity-level Nakamoto coefficient of 20 in January 2026, 18 by vote account now | Stake is spread over many delegators (68.9% of supply staked); Alpenglow's ticket roughly halves per-validator vote costs (2.16 → 1.0 SOL per epoch) |
| One client dominates | The Agave family runs ~85% of stake; a bug there could halt the chain | Full Firedancer, an independent C implementation, has run on mainnet since December 12, 2025 — though it does not yet support Alpenglow |
| A casino with MEV | Memecoins and sandwiches ($370–500M in 16 months) | Users choose it: #1 in DEX volume, #3 in stablecoins; ordering reforms such as BAM are under way |
| Inflation far above burn | ~63,000 SOL issued vs ~648 SOL burned per day | Issuance goes to stakers, who hold 68.9%; a faster decline has been voted |

> [!HISTORY] The outage years
> Solana's worst period was 2021–2022: bots flooding an IDO (~17 h, September 2021), NFT-mint bot spam (~7–8 h, April–May 2022), a durable-nonce bug and a fork-choice bug later that year, then a Turbine failure on an oversized block (~19 h, February 2023) and a just-in-time compiler loop (~5 h, February 6, 2024). Each full halt ended with validators restarting the network together. Fixes followed — local fee markets, changes to how validators accept incoming traffic, new client code — and the status page lists no full halt since.

Applications can fail even when the chain doesn't: the largest 2026 loss on a Solana protocol in DefiLlama's database was Drift ($295M, April 1, 2026, classified as an access-control / upgrade hijack), and in December 2024 two malicious versions of the `@solana/web3.js` library stole keys from projects that installed them.

For Harbor, the balance sheet is now concrete. For: sub-cent fees and sub-second confirmation for frequent small payments, USDC already there in size, and the busiest DEX venues. Against: a separate token, wallet and codebase from Harbor's Base deployment, a bridge to trust, and a validator and client set that is more concentrated than Ethereum's. [[solana-programs]] shows what building HBR on Solana would take; [[choosing-a-chain]] weighs it against the rest.

## @analogy
Picture one enormous restaurant kitchen serving the whole city. A rota pinned on the wall, written a day and a half ahead, names the head chef for every second of service; each head chef runs the pass for exactly one second, then hands over. Orders don't wait in a lobby — waiters carry each ticket straight to whoever will run the pass next (Gulf Stream). Every ticket lists the stations it needs, so cooks at different stations work at once (Sealevel); but everyone who wants the single charcoal grill queues for it, and that queue has its own price for jumping ahead, while the salad station stays cheap (local fee markets). The head chef keeps a ticking kitchen timer and stamps every ticket with the tick it arrived on, so nobody can later claim a ticket came earlier (Proof of History). Finished plates are cut into portions and passed down a chain of runners, each handing on to several others (Turbine). Tasters sent by the owners taste every plate and ring a bell; once enough bells have rung on top of a plate, it can never be sent back (finality).

Where the analogy breaks: the tasters don't trust the chef — each of them re-cooks the dish from the ticket to check it. The rota is not a staff roster but a lottery weighted by how much each taster has staked. And this kitchen never closes; the handful of times it did stop, whole-city service stopped with it.

## @misconceptions
- **“Solana's finality is 12.8 seconds.”** — That was 32 slots of 400 ms. Slots have been 250 ms since September 16, 2026 (about 8 s, derived), and Alpenglow's ~150 ms target is on testnet and devnet, not mainnet, as of September 27, 2026.
- **“Solana burns half of all fees.”** — Only half of the 5,000-lamport base fee. Priority fees have gone 100% to the leader since February 2025.
- **“No mempool means no front-running.”** — Leaders still order transactions inside their slots, and sandwich bots extracted an estimated $370–500M over 16 months through private order flow.
- **“Proof of History is Solana's consensus.”** — PoH is a verifiable clock. Stake-weighted votes (Tower BFT today, Votor under Alpenglow) decide which blocks are final.
- **“Solana still goes down every few months.”** — There were seven major outages from 2020 to 2024, but no full network halt since February 6, 2024.
- **“Solana has thousands of validators.”** — It had 687 vote accounts on September 27, 2026, down from about 2,560 in March 2023.

## @takeaways
- Solana keeps one global state of accounts; programs are stateless and every transaction names the accounts it reads and writes, which lets Sealevel run non-conflicting transactions in parallel.
- It is fast by knowing things in advance: a leader schedule published an epoch ahead (no public mempool), declared accounts, and a Proof of History clock; slots are 250 ms since September 2026.
- Finality today is Tower BFT's 32-slot lockout (about 8 s at 250 ms); Alpenglow targets about 150 ms but was not live on mainnet as of September 27, 2026.
- Fees are 5,000 lamports per signature (half burned) plus a priority fee on the requested compute limit (all to the leader); per-account caps make fee markets local.
- The trade-offs are real — past outages, a shrinking and concentrated validator set, client concentration, MEV, net inflation — and so are the defenses: no halt since February 2024, Firedancer, usage that leads in DEX volume.

## @quiz
1. Why can Solana do without a public mempool?
   - [ ] Validators accept transactions only from approved wallets
   - [x] The leader schedule is known an epoch in advance, so transactions are forwarded straight to the upcoming leaders
   - [ ] Proof of History orders transactions before anyone sees them
   - [ ] Every transaction is sent to all 687 validators at once
   > Gulf Stream relies on the published schedule: RPC nodes know who leads the next slots and send transactions there directly. It removes the waiting room, not the leader's power to order what arrives.
2. A transaction has 2 signatures, requests a limit of 200,000 compute units and bids 50,000 micro-lamports per unit. How many lamports are burned?
   - [ ] 20,000
   - [ ] 10,000
   - [x] 5,000
   - [ ] 0
   > Base fee \(2 \times 5{,}000 = 10{,}000\), half burned = 5,000. Priority fee \(\lceil 50{,}000 \times 200{,}000 / 10^{6} \rceil = 10{,}000\) goes entirely to the leader since SIMD-0096, so nothing of it is burned.
3. Slots went from 400 ms to 250 ms. What happened to finality under Tower BFT?
   - [x] It fell from about 12.8 s to about 8 s, because finality is a fixed depth of 32 slots of votes
   - [ ] Nothing — finality is set in seconds, not slots
   - [ ] It became 250 ms, because each slot is now final
   - [ ] It rose, because validators must vote more often
   > Rooting needs 32 stacked confirmations: \(32 \times 0.4 = 12.8\) s before, \(32 \times 0.25 = 8\) s now (derived). Sub-second finality needs a new voting protocol — Alpenglow — not just shorter slots.
4. What does Proof of History actually prove?
   - [ ] That a majority of stake agreed on a block
   - [ ] That a transaction is valid
   - [ ] That the leader holds enough stake
   - [x] That a sequence of hashes was computed one after another, so events mixed into it happened in that order with measurable time between them
   > PoH is a verifiable clock: each hash needs the previous one, so the count measures time and fixes the order of mixed-in events. Agreement on which blocks are final comes from votes.
5. A memecoin launch floods one pool on Solana. What happens to Sam's USDC transfer to Remi?
   - [ ] It pays the same raised price as the pool's traders, because one base fee covers the whole block
   - [ ] It is delayed until the launch ends
   - [x] It is largely unaffected: the pool's account is capped per block and the priority bidding happens in that account's queue
   - [ ] It fails because the leader's cores are all busy
   > Declared write locks let the runtime price and cap contention per account. Sam's transfer writes different accounts, so it neither waits in the pool's queue nor pays its priority fees.
6. You hold SOL but do not stake it. With 3.63% annual inflation, roughly what happens to your share of total supply over a year?
   - [ ] It stays the same — inflation only affects price
   - [x] It falls by about 3.5%, because new SOL goes to stakers
   - [ ] It falls by 68.9%
   - [ ] It rises, because stakers are diluted instead
   > Supply grows by 3.63% and none of the new SOL reaches you: your share becomes \(1/1.0363\), about 3.5% smaller. Stakers receive the issuance, about 5.3% a year before commission with 68.9% staked.

## @further
- [Solana docs: fees](https://solana.com/docs/core/fees) — base fee, priority fee formula and compute limits.
- [SIMD-0525: reduce slot times](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0525-reduce-slot-times.md) — the 400 → 200 ms plan and how per-slot values scale.
- [Anza: Alpenglow, a new consensus for Solana](https://www.anza.xyz/blog/alpenglow-a-new-consensus-for-solana) — Votor, Rotor, the 80%/60% paths and the “20+20” resilience.
- [Anza docs: Turbine block propagation](https://docs.anza.xyz/consensus/turbine-block-propagation) — shreds, erasure coding and the fan-out tree.
- [Helius: Solana outages, a complete history](https://www.helius.dev/blog/solana-outages-complete-history) — every major halt, its cause and its fix.
- [Helius: Solana MEV report](https://www.helius.dev/blog/solana-mev-report) — Jito, bundles, tips and the closed public mempool.

## @next
Sam's transaction named five accounts. What is inside each of them, who is allowed to change it, and how would Remi create HBR on Solana — with token accounts living at addresses nobody holds a key for? [[solana-programs]] builds it, byte by byte.
