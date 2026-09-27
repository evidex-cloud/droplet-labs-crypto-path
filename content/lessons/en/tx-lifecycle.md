---
id: tx-lifecycle
prereqs: transactions, gas-eip1559, ethereum-consensus
demo: tx-lifecycle
---

# The Life of a Transaction: Mempool, Builders & Blocks

## @hook
Sam taps “Pay”. On Base, one company's sequencer promises inclusion within a fifth of a second. On Ethereum L1 the same payment would pass through a public waiting room, a specialized block builder, a relay and a randomly chosen validator, and would become final about 13 minutes later. Who touches it on the way, who could delay or reorder it — and who gets paid?

## @bridge
[[gas-eip1559]] priced block space, and [[transactions]] showed the exact bytes a wallet signs. [[ethereum-consensus]] explained slots, attestations and finality. This lesson joins them into one journey: how a signed transaction travels to a block, the market that decides which transactions go in and in what order, how long a censor can hold it back, and how the path differs on an L2 like Base. It builds Idea ① — state, because a transaction changes nothing until it is included — and Idea ④ — incentives, because every hop on the path is a business.

## @intuition
Follow Sam's 25 USDC for Remi's early-access pass. Signing happens on Sam's phone and takes no network at all: the moment the wallet signs, the transaction hash exists. What remains is getting those bytes into a block that everyone accepts.

On Ethereum L1 the wallet hands the bytes to an RPC node, which checks them and passes them to its peers. Within a second or two, copies sit in thousands of nodes' **mempools** — waiting rooms that anyone can read. Every 12 seconds one validator, chosen at random, is the **proposer** of the next block. But the proposer usually does not choose the transactions. Since the Merge most proposers run **MEV-Boost**: they sell the right to fill their block to specialized **builders**, who compete to assemble the most valuable block and bid for it. A **relay** sits in the middle, holding the finished block so the proposer can't steal its contents, and showing the proposer only the bid. The proposer signs the highest bid; the relay publishes the block; validators vote on it; about 12.8 minutes later it is final.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="The block-building supply chain: users and searchers, mempools, builders, relays, proposer">
<defs><marker id="tx-lifecycle-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="24" width="120" height="40" rx="8" class="fx-box"/>
<text x="80" y="49" text-anchor="middle" class="fx-t-b">Users' wallets</text>
<rect x="20" y="150" width="120" height="40" rx="8" class="fx-box"/>
<text x="80" y="175" text-anchor="middle" class="fx-t-b">Searchers</text>
<rect x="170" y="24" width="130" height="40" rx="8" class="fx-box2"/>
<text x="235" y="49" text-anchor="middle" class="fx-t-b">public mempool</text>
<rect x="170" y="150" width="130" height="40" rx="8" class="fx-box2"/>
<text x="235" y="175" text-anchor="middle" class="fx-t-b">private flow</text>
<rect x="330" y="64" width="140" height="90" rx="8" class="fx-hl"/>
<text x="400" y="86" text-anchor="middle" class="fx-t-b">Builders</text>
<text x="400" y="106" text-anchor="middle" class="fx-t-sm">Titan 54%</text>
<text x="400" y="124" text-anchor="middle" class="fx-t-sm">BuilderNet 19%</text>
<text x="400" y="142" text-anchor="middle" class="fx-t-sm">Quasar 18%</text>
<rect x="500" y="82" width="90" height="54" rx="8" class="fx-box2"/>
<text x="545" y="104" text-anchor="middle" class="fx-t-b">Relays</text>
<text x="545" y="122" text-anchor="middle" class="fx-t-sm">hold the block</text>
<rect x="492" y="74" width="106" height="70" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<text x="545" y="160" text-anchor="middle" class="fx-t-bad">trusted by both</text>
<rect x="610" y="82" width="80" height="54" rx="8" class="fx-ok"/>
<text x="650" y="104" text-anchor="middle" class="fx-t-b">Proposer</text>
<text x="650" y="122" text-anchor="middle" class="fx-t-sm">signs max bid</text>
<text x="480" y="40" class="fx-t-hl">≈ 91–92% of L1 blocks</text>
<line x1="140" y1="44" x2="167" y2="44" class="fx-line" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="100" y1="64" x2="190" y2="147" class="fx-line-muted fx-dash" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="140" y1="170" x2="167" y2="170" class="fx-line" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="300" y1="50" x2="328" y2="80" class="fx-line" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="300" y1="165" x2="328" y2="140" class="fx-line" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="470" y1="109" x2="498" y2="109" class="fx-line-hl" marker-end="url(#tx-lifecycle-ah)"/>
<line x1="590" y1="109" x2="608" y2="109" class="fx-line-hl" marker-end="url(#tx-lifecycle-ah)"/>
<text x="20" y="216" class="fx-t-sm">Transactions and bundles flow to builders; blocks and bids flow right to the relays.</text>
<text x="20" y="234" class="fx-t-sm">The proposer sees only a header and a bid, signs the highest, and the relay publishes the block.</text>
</svg>
<figcaption>Figure 1 · The block-building supply chain behind about nine in ten Ethereum blocks (relayscan, week to September 27, 2026). Validators outsource ordering to a few builders; relays are trusted by both sides because neither builders nor proposers could otherwise risk the trade.</figcaption>
</figure>

Why would a validator let someone else build its block? Because the **order** of transactions is worth money. A large swap moves a pool's price; whoever trades right after it can profit from the move (a “backrun”); a price gap between an exchange and an on-chain pool can be closed at a profit; a loan that just became unsafe can be liquidated for a bonus. This value from including, excluding and ordering transactions is called **MEV** (maximal extractable value, [[mev]]). Specialists called **searchers** find it and pay builders to include their bundles; builders fold those payments into their bids; proposers take the highest bid. Flashbots says MEV-Boost can raise a validator's staking rewards by over 60% compared with building locally.

Step through Sam's payment on both paths — each hop, each promise, and how long it takes:

::demo[tx-lifecycle-journey]

> [!REMI] Sam's payment on Base versus on L1
> Harbor lives on Base, so Sam's USDC payment went to Base's single sequencer, not to a public mempool. After about 0.2 seconds a Flashblock promised inclusion; after 2 seconds the payment was in an L2 block, and Remi's shop read the USDC `Transfer` log in the receipt and activated Sam's pass. That is a promise from one operator, not yet an Ethereum guarantee: it becomes one when Base's batch containing the payment is posted to L1 and finalized, roughly 13 minutes later. For a $25 pass, Remi's shop acts on the L2 receipt; for a large treasury transfer, Harbor would wait for L1 finality.

> [!THINK] Three builders bid for the next L1 slot: 0.030, 0.012 and 0.011 ETH. The public mempool's tips alone would make a locally built block worth about 0.001 ETH. What does the proposer do, and what does it earn?
> Predict before you open the answer.
> ---
> It signs the 0.030 ETH bid and earns 0.030 ETH — about 30 times the local block. MEV-Boost is a sealed first-price auction: the winner pays its own bid, not the second price. The winning builder keeps whatever the block was worth to it above 0.030 ETH, which is why builders with exclusive order flow (more value to bid with) keep winning.

We'll take it in six parts:

- ① From wallet to mempool: what a node checks
- ② Mempool rules: nonces, replacement and stuck transactions
- ③ The block-building market: searchers, builders, relays, proposers
- ④ From inclusion to finality
- ⑤ Censorship and the fixes: FOCIL and ePBS
- ⑥ The L2 path, and the state of play (2026)

## @mechanics

### ① From wallet to mempool: what a node checks

A wallet submits the raw signed bytes with `eth_sendRawTransaction`. Before accepting them, the receiving node runs roughly the checks of the state transition's first step ([[accounts-state]]), against its current view of the chain: the bytes decode; the signature recovers a sender; the chain id is right; the nonce is not already used; the gas limit covers the intrinsic gas ([[transactions]]) and is at most \(2^{24}\); and the sender can afford \(\text{gasLimit} \times \text{maxFee} + \text{value}\). A transaction that passes is added to the node's pool and gossiped to its peers over the peer-to-peer network.

“The mempool” is therefore not one list but thousands of node-local pools that mostly agree. Anyone can run a node and read them — including searchers looking for large swaps to trade around, and Mallory looking for someone to sandwich ([[mev]]).

That visibility is why a growing share of transactions skip the public pool. **Private order flow** goes straight to builders, often through protected RPC endpoints. MEV Blocker, for example, sends transactions to builders privately and passes 90% of any backrun profit back to the user (it reports more than 62M transactions protected as of September 2026); Flashbots Protect offers a similar private route. The cost is trust: the user now relies on that endpoint and those builders not to exploit the transaction themselves.

### ② Mempool rules: nonces, replacement and stuck transactions

A node sorts each sender's transactions by nonce. Those whose nonce is next in line are **pending** (executable now); those behind a gap are **queued** until the gap fills. So one low-fee transaction can hold up everything after it.

A transaction that is not yet included can be **replaced**: sign a new one with the *same* nonce and higher fees. Nodes accept the replacement only if the bump is meaningful — Geth's default requires both caps to rise by at least 10%:

$$
\text{maxFee}' \ge 1.1 \times \text{maxFee}, \qquad \tau_{\max}' \ge 1.1 \times \tau_{\max}
$$

where the primed values belong to the replacement. Only one transaction per (sender, nonce) can ever be included, so the old one is then “dropped & replaced”. To **cancel**, replace the transaction with a zero-value transfer to yourself at the same nonce.

> [!EXAMPLE] Unsticking a transaction on L1
> Suppose Remi had sent the thank-you on Ethereum L1 with Base-style caps: \(\text{maxFee} = 0.012\) gwei against a base fee of 0.064 gwei. It is valid but not includable, and it will sit until the base fee falls below 0.012 — at September 2026's quiet levels, possibly never. Remi re-signs nonce 0 with \(\text{maxFee} = 2 \times 0.064 + 0.035 = 0.163\) gwei and a 0.035 gwei tip — far more than the 10% bump — and it is included in the next block at about \(21{,}000 \times (0.064 + 0.035) \approx 2{,}079\) gwei. Same nonce, new bytes, new hash; the explorer marks the first hash as replaced.

Nodes also evict transactions when their pools fill up, usually the cheapest first, so a transaction that waits long enough may simply be forgotten and need to be re-sent.

### ③ The block-building market: searchers, builders, relays, proposers

In each 12-second slot, MEV-Boost runs a sealed-bid auction for the proposer's block:

1. **Searchers** watch the mempools and other markets, find profitable orderings, and send builders **bundles** — ordered groups of transactions that must be included together or not at all — with a payment to the builder.
2. **Builders** merge the public mempool, private order flow and bundles into complete candidate blocks, value each one, and submit the block plus a **bid** (the ETH they will pay the proposer) to one or more relays, updating it many times during the slot.
3. **Relays** check that each block is valid and pays what it bids, and keep the contents secret. They show proposers only the header and the bid.
4. The **proposer** signs the header of the highest bid without seeing the transactions. The relay then publishes the full block. If it did not, the proposer would miss its slot — which is why proposers must trust relays, and builders trust relays not to steal their MEV.

The auction pays the highest bid:

$$
\text{payment}_{\text{proposer}} = \max_i\ \text{bid}_i, \qquad \text{margin}_{\text{winner}} = V_{\text{winner}} - \text{bid}_{\text{winner}}
$$

where \(\text{bid}_i\) is builder \(i\)'s final bid, and \(V_{\text{winner}}\) the value the winning block brings its builder (priority fees plus bundle payments and its own MEV). Competition pushes bids close to \(V\); a builder that sees more value — through exclusive order flow — can outbid the rest and still keep a margin. With the three bids from the question above and a winning block worth 0.033 ETH to its builder, the proposer receives \(\max(0.030, 0.012, 0.011) = 0.030\) ETH and the builder keeps \(0.033 - 0.030 = 0.003\) ETH.

> [!FACT] Who builds Ethereum's blocks, as of September 27, 2026
> Over the seven days to September 27, 2026 relays delivered 46,043 blocks out of about 50,400 slots — roughly 91–92% of all blocks went through MEV-Boost (relayscan). Builder shares: **Titan 54.4%, BuilderNet 19.3%, Quasar 17.8%**, with the top three at about 91.5%. Relay shares: Titan 32.2%, Ultra Sound 30.0%, bloXroute Regulated 24.0%, Aestus 9.8%, Flashbots 2.2%. BuilderNet (launched November 2024 by Flashbots, Beaverbuild and Nethermind) runs builders inside TEEs and shares refunds with order-flow providers.

This concentration is the main criticism of the design: a handful of builders decide the contents and order of nine blocks in ten, and relays are trusted middlemen that the protocol does not know about. The defense is that proposing stays decentralized (any validator can refuse MEV-Boost and build locally), and that builders compete in the open every 12 seconds. Play the auction in the main demo after this section: raise one builder's exclusive order flow and watch it take nearly every slot.

### ④ From inclusion to finality

Inclusion happens within the slot: the proposer publishes the block early, and a committee of validators attests to it, with attestations due one third of the way into the slot (4 seconds under today's timing). Remi's shop can see the receipt — status, gas used and logs — as soon as the block propagates. But inclusion is not yet finality. Ethereum finalizes checkpoints in epochs of 32 slots ([[ethereum-consensus]]):

$$
t_{\text{final}} \approx 2 \times 32 \times 12\ \text{s} = 768\ \text{s} \approx 12.8\ \text{min}
$$

where 2 is the number of epochs a checkpoint needs (justified, then finalized), 32 the slots per epoch and 12 s the slot time. Before finality a block can in principle be reorganised away, usually only the last one or two blocks and rarely; after finality, reverting it would require at least a third of all staked ETH to be slashed. That is why exchanges and bridges typically wait for finality on large deposits, while a game shop can act on inclusion.

### ⑤ Censorship and the fixes: FOCIL and ePBS

Some relays and builders filter transactions that touch sanctioned addresses — bloXroute's “Regulated” relay is designed to do so, and it delivered about 24% of MEV-Boost blocks (roughly a fifth of all blocks) in the week to September 27, 2026. That delays such a transaction but does not block it, as long as other builders include it. If a fraction \(c\) of blocks filter it, each slot independently:

$$
\Pr[\text{still excluded after } k \text{ slots}] = c^{k}, \qquad \E[\text{wait}] = \frac{1}{1 - c}\ \text{slots}
$$

where \(k\) is the number of slots waited and the expected wait counts the slot of inclusion.

> [!EXAMPLE] A quarter of blocks censoring
> With \(c = 0.24\), the chance of still being excluded after 5 slots (one minute) is \(0.24^{5} \approx 0.0008\), i.e. 0.08%, and the average wait is \(1/0.76 \approx 1.3\) slots, about 16 seconds. Even at \(c = 0.9\) the transaction gets in eventually — but \(0.9^{10} \approx 0.35\): a 35% chance it is still waiting after two minutes, with a mean wait of 10 slots. Censorship at these levels is a delay, not a veto — until almost every builder censors.

::demo[tx-lifecycle-censor]

Two protocol changes aim to make censorship and trusted relays unnecessary. Neither is live:

- **ePBS** (enshrined proposer-builder separation, EIP-7732) moves the auction into the protocol. Builders become a staked, in-protocol role (from as little as 1 ETH), the beacon block carries a signed builder bid, payment to the proposer is unconditional, and a Payload Timeliness Committee of 512 validators attests that the builder revealed its payload on time — so no relay has to be trusted. It is the headline of the Glamsterdam upgrade: Sepolia activation is scheduled for October 6, 2026 and mainnet is targeted for Q4 2026 without a date. According to press reports of the September 17 developer call, a researcher warned that on testnets free ETH lets attackers create fake builders that withhold payloads — one reason the rollout is cautious.
- **FOCIL** (fork-choice-enforced inclusion lists, EIP-7805, a draft) lets a committee of 16 validators each publish a list of transactions they see in the mempool (up to 8,192 bytes, due about two thirds into the slot). Attesters reject a block that leaves out listed transactions while it had room for them. A builder can still choose the order, but can no longer quietly exclude. FOCIL is scheduled for the later Hegotá fork (listed for 2027), not for Glamsterdam.

### ⑥ The L2 path, and the state of play (2026)

On Base the journey is shorter and more centralized. There is one sequencer, operated by the chain's operator; wallets send transactions to it through Base's RPC, and there is no public peer-to-peer mempool to watch. The sequencer orders transactions, streams 200-millisecond **Flashblocks** (live since July 16, 2025) as preconfirmations, seals a 2-second L2 block, and regularly posts compressed batches to Ethereum as blobs — Base is the largest blob poster, about 30% of blob data, and on September 26, 2026 it posted about 1.04 GB of blobs. From then on anyone can reconstruct Base's state from L1 data ([[rollups]]).

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Timelines of a transaction on Ethereum L1 and on Base">
<text x="120" y="24" text-anchor="middle" class="fx-t-sm">0 s</text>
<text x="210" y="24" text-anchor="middle" class="fx-t-sm">0.2 s</text>
<text x="300" y="24" text-anchor="middle" class="fx-t-sm">2 s</text>
<text x="390" y="24" text-anchor="middle" class="fx-t-sm">≤ 12 s</text>
<text x="510" y="24" text-anchor="middle" class="fx-t-sm">≈ 13 min</text>
<text x="630" y="24" text-anchor="middle" class="fx-t-sm">≈ 1–5 days</text>
<text x="20" y="84" class="fx-t-b">Ethereum L1</text>
<line x1="120" y1="80" x2="510" y2="80" class="fx-line"/>
<circle cx="120" cy="80" r="7" class="fx-fill-orange"/>
<circle cx="390" cy="80" r="7" class="fx-fill-orange"/>
<circle cx="510" cy="80" r="7" class="fx-fill-green"/>
<text x="120" y="106" text-anchor="middle" class="fx-t-sm">signed</text>
<text x="390" y="106" text-anchor="middle" class="fx-t-sm">in a block</text>
<text x="510" y="106" text-anchor="middle" class="fx-t-ok">finalized</text>
<text x="20" y="154" class="fx-t-b">Base (L2)</text>
<line x1="120" y1="150" x2="630" y2="150" class="fx-line"/>
<circle cx="120" cy="150" r="7" class="fx-fill-orange"/>
<circle cx="210" cy="150" r="7" class="fx-fill-blue"/>
<circle cx="300" cy="150" r="7" class="fx-fill-blue"/>
<circle cx="390" cy="150" r="7" class="fx-fill-btc"/>
<circle cx="510" cy="150" r="7" class="fx-fill-green"/>
<circle cx="630" cy="150" r="7" class="fx-fill-muted"/>
<text x="120" y="176" text-anchor="middle" class="fx-t-sm">signed</text>
<text x="210" y="176" text-anchor="middle" class="fx-t-sm">preconfirmed</text>
<text x="300" y="176" text-anchor="middle" class="fx-t-sm">L2 block</text>
<text x="390" y="176" text-anchor="middle" class="fx-t-sm">batch on L1</text>
<text x="510" y="176" text-anchor="middle" class="fx-t-ok">final on L1</text>
<text x="630" y="176" text-anchor="middle" class="fx-t-sm">exit to L1</text>
<text x="210" y="194" text-anchor="middle" class="fx-t-sm">sequencer promise</text>
</svg>
<figcaption>Figure 2 · Two clocks for the same payment (not to scale). On Base, the user hears back in a fifth of a second, but that is the sequencer's promise; the Ethereum-level guarantee arrives at the same time as on L1, when the batch is finalized. Moving funds back to L1 waits for Base's proof window: about 5 days, or about 1 day when its TEE and ZK proofs agree.</figcaption>
</figure>

The trade-offs are the flip side of the speed. A single sequencer can reorder or delay transactions; if it censors, a user can force a transaction in through L1, with a delay of up to 12 hours on Base. If it stops, the chain stops: Base halted for 116 minutes and then 20 minutes on June 25–26, 2026 because of a sequencer bug, while funds stayed withdrawable through L1. These properties, and how L2s are rated for them, are the subject of [[l2-landscape]]; how Ethereum itself plans to shorten these clocks is in [[ethereum-roadmap]].

## @analogy
Think of a freight depot where one truck leaves every 12 seconds. Parcels (transactions) arrive at an open loading dock where anyone can read the labels (the public mempool); some senders hand parcels discreetly to a packing firm instead (private order flow). For each truck, packing firms (builders) compete to load it: they know that certain parcels are worth more in a certain order — a buyer's order loaded just before a price change, say — and some specialists (searchers) pay them to load parcels in exactly that order. Each firm seals its packed truck, and a broker (the relay) tells the dispatcher (the proposer) only one thing: how much each firm will pay for the departure slot. The dispatcher signs for the best offer without opening the doors; the broker releases the truck. Two checkpoints down the road (two epochs), the delivery can no longer be recalled.

Censorship fits too: a firm that refuses certain parcels only delays them, because the next truck may be packed by someone else; an inclusion list is the dispatcher's note saying “these waiting parcels must be on board if there is room”. An L2 is a private courier with one van: faster pick-up and a friendly promise, but one company decides the order, and the parcel is only officially delivered when the courier's manifest reaches the main depot.

Where the analogy breaks: real parcel order rarely changes their value, while transaction order can move money from one user to another. The dispatcher is not a fixed employee but a validator drawn at random for each 12-second slot, and every “truck” is inspected by thousands of independent checkers. And the manifest is public the moment the truck leaves.

## @misconceptions
- **“The mempool is one global queue sorted by fee.”** — It is many node-local pools that mostly agree, and the final order is chosen by builders, who also include private transactions no pool ever saw.
- **“Validators build their own blocks.”** — About 91–92% of L1 blocks are built by outside builders through MEV-Boost; three builders produced about 91.5% of those in the week to September 27, 2026.
- **“Included means final.”** — On L1 finality takes about 12.8 minutes; on an L2, the fast confirmation is the sequencer's promise until the batch is finalized on Ethereum.
- **“A stuck transaction can be deleted.”** — Nothing can be deleted once broadcast. You replace it: same nonce, higher fees, or a zero-value transfer to yourself to cancel.
- **“If one relay censors me, my transaction is blocked.”** — It is delayed: with a censoring share \(c\), the chance of still waiting after \(k\) slots is \(c^{k}\). Blocking needs nearly all builders to cooperate.
- **“ePBS and inclusion lists already protect us.”** — As of September 2026 neither is live: ePBS is in Glamsterdam (mainnet targeted for Q4 2026), FOCIL in the later Hegotá fork.

## @takeaways
- A signed transaction goes wallet → RPC node → public mempool (or private order flow) → builder → relay → proposer → block → attestations → finality after about 12.8 minutes.
- Nonces order each sender's transactions; a pending transaction can be replaced by one with the same nonce and higher fees (Geth: at least +10% on both caps).
- About 91–92% of L1 blocks come through MEV-Boost; the proposer takes the highest sealed bid, and three builders build about 91.5% of those blocks.
- Censorship by a share \(c\) of blocks delays a transaction with \(\Pr = c^{k}\) after \(k\) slots; FOCIL (Hegotá, draft) and ePBS (Glamsterdam, not live) aim to remove the censor's and the relay's power.
- On Base a single sequencer preconfirms in 0.2 s and seals 2-s blocks; the Ethereum-level guarantee comes when its blob batch is finalized, and forced inclusion via L1 can take up to 12 hours.

## @quiz
1. Remi's L1 transaction is stuck because its max fee is below the base fee. What actually speeds it up?
   - [ ] Sending the same signed bytes again to more nodes
   - [ ] Sending a second transaction with the next nonce and a high fee
   - [x] Signing a new transaction with the same nonce and fees high enough (Geth: at least 10% more on both caps, and above the base fee)
   - [ ] Waiting for it to expire after 24 hours
   > Only one transaction per (sender, nonce) can be included, so the replacement takes the stuck one's place. A higher-nonce transaction would just queue behind the gap, and signed transactions have no built-in expiry.
2. Builders bid 0.030, 0.012 and 0.011 ETH for a slot through MEV-Boost. What does the proposer receive?
   - [ ] 0.012 ETH — the second-highest bid, as in a second-price auction
   - [x] 0.030 ETH — it signs the highest bid and is paid that bid
   - [ ] 0.053 ETH — the sum of all bids
   - [ ] Only the priority fees in the block
   > MEV-Boost is a sealed first-price auction: the winner pays its own bid. The winning builder keeps any value above 0.030 ETH as its margin.
3. A quarter of blocks (\(c = 0.24\)) come from builders that filter transactions touching a blocklist, and Sam's valid transaction is caught by that filter. What is the chance it is still excluded after 5 slots?
   - [ ] About 24%
   - [ ] About 5%
   - [x] About 0.08%
   - [ ] Zero — censored transactions are dropped from all mempools
   > Each slot is an independent draw: \(0.24^{5} \approx 0.0008\). The mean wait is \(1/(1 - 0.24) \approx 1.3\) slots, so censorship at this level costs seconds, not days.
4. Sam's wallet shows “confirmed” 0.2 seconds after paying on Base. What does that confirmation mean?
   - [ ] The payment is final on Ethereum
   - [x] Base's sequencer has promised to include it; the Ethereum-level guarantee comes when the batch is posted and finalized on L1
   - [ ] The payment has been proven with a ZK proof
   - [ ] A majority of Ethereum validators have attested to it
   > Flashblocks are the sequencer's preconfirmations. They are useful and usually kept, but only L1 finality of the batch makes the order and content irreversible.
5. In MEV-Boost, why must proposers trust relays?
   - [ ] Because relays choose which proposer gets each slot
   - [ ] Because relays hold the proposers' signing keys
   - [x] Because the proposer signs a header without seeing the transactions and relies on the relay to publish the full block
   - [ ] Because relays set the base fee for the block
   > The relay hides the block so the proposer can't steal the builder's MEV; in exchange the proposer must trust the relay to release it after signing, or it misses its slot. ePBS is designed to remove that trusted middleman.
6. What would FOCIL (EIP-7805) change about censorship?
   - [ ] It encrypts every transaction until it is included
   - [ ] It bans builders that have filtered transactions
   - [x] Committees of validators publish inclusion lists, and blocks that leave out listed transactions despite having room are not attested
   - [ ] It lets users pay a fee to skip the mempool
   > FOCIL uses the fork-choice rule to enforce inclusion lists from 16 validators per slot. It is a draft scheduled for the Hegotá fork, not live as of September 2026.

## @further
- [Flashbots: MEV-Boost introduction](https://docs.flashbots.net/flashbots-mev-boost/introduction) — how proposers, relays and builders interact in today's out-of-protocol auction.
- [relayscan.io](https://www.relayscan.io/) — live builder and relay shares for MEV-Boost blocks.
- [EIP-7732: Enshrined Proposer-Builder Separation](https://eips.ethereum.org/EIPS/eip-7732) — staked builders, unconditional payments and the Payload Timeliness Committee.
- [EIP-7805: Fork-choice enforced Inclusion Lists (FOCIL)](https://eips.ethereum.org/EIPS/eip-7805) — the draft design for censorship resistance.
- [ethereum.org: Maximal extractable value (MEV)](https://ethereum.org/en/developers/docs/mev/) — the definition and the main kinds of MEV.
- [Daian et al. (2019), Flash Boys 2.0](https://arxiv.org/abs/1904.05234) — the paper that named MEV and documented priority gas auctions.

## @next
Sam's payment did more than move a number between two accounts: it ran a program living at the USDC address, which checked Sam's balance, updated two storage slots and emitted a log. What is such a program, what can it do on its own, and what can it never do? [[smart-contracts]] opens Stage 5.
