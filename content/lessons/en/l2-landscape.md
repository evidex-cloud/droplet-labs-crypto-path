---
id: l2-landscape
prereqs: rollups, optimistic-rollups, zk-rollups, data-availability
demo: l2-landscape
---

# The L2 Landscape: Sequencers, Stages & Superchains

## @hook
Ethereum's L2s secured about $44.7B on 27 September 2026, but "L2" hides very different promises. On a few you can leave even if every operator turns hostile; on most — 71 of the 101 that L2BEAT tracks — a small group can still override the rules. This lesson hands you the ruler (stages, forced inclusion, exit windows) and walks the map with it.

## @bridge
[[rollups]], [[optimistic-rollups]] and [[zk-rollups]] built the machine, and [[data-availability]] showed what it must publish. Now the question is who runs these machines and who can change them: the sequencer that orders transactions, the keys that upgrade contracts, the business that collects the fees. This lesson builds Idea ② — verification: what must a user still trust? — and Idea ④ — incentives: who earns what, and why operators keep their hands on the wheel.

## @intuition
Start with the map. L2BEAT measures an L2's size as **total value secured (TVS)**: the value of all assets on the chain that depend on its bridge and rules. On 27 September 2026 two chains held most of it.

<figure>
<svg viewBox="0 0 680 318" role="img" aria-label="Value secured by the largest L2s, 27 September 2026, coloured by stage">
<text x="150" y="44" text-anchor="end" class="fx-t">Base</text><rect x="160" y="30" width="440" height="18" rx="3" class="fx-ok"/><text x="606" y="44" class="fx-t-sm">$16.49B</text>
<text x="150" y="68" text-anchor="end" class="fx-t">Arbitrum One</text><rect x="160" y="54" width="314" height="18" rx="3" class="fx-ok"/><text x="480" y="68" class="fx-t-sm">$11.76B</text>
<text x="150" y="92" text-anchor="end" class="fx-t">Polygon PoS</text><rect x="160" y="78" width="109" height="18" rx="3" class="fx-box2"/><text x="275" y="92" class="fx-t-sm">$4.10B · not a rollup</text>
<text x="150" y="116" text-anchor="end" class="fx-t">Robinhood Chain</text><rect x="160" y="102" width="77" height="18" rx="3" class="fx-box2"/><text x="243" y="116" class="fx-t-sm">$2.88B · below Stage 0</text>
<text x="150" y="140" text-anchor="end" class="fx-t">OP Mainnet</text><rect x="160" y="126" width="53" height="18" rx="3" class="fx-ok"/><text x="219" y="140" class="fx-t-sm">$2.00B</text>
<text x="150" y="164" text-anchor="end" class="fx-t">Mantle</text><rect x="160" y="150" width="40" height="18" rx="3" class="fx-btc"/><text x="206" y="164" class="fx-t-sm">$1.51B</text>
<text x="150" y="188" text-anchor="end" class="fx-t">Lighter</text><rect x="160" y="174" width="38" height="18" rx="3" class="fx-btc"/><text x="204" y="188" class="fx-t-sm">$1.41B</text>
<text x="150" y="212" text-anchor="end" class="fx-t">World Chain</text><rect x="160" y="198" width="13" height="18" rx="3" class="fx-btc"/><text x="179" y="212" class="fx-t-sm">$0.50B</text>
<text x="150" y="236" text-anchor="end" class="fx-t">Starknet</text><rect x="160" y="222" width="12" height="18" rx="3" class="fx-ok"/><text x="178" y="236" class="fx-t-sm">$0.45B</text>
<text x="150" y="260" text-anchor="end" class="fx-t">Ink</text><rect x="160" y="246" width="11" height="18" rx="3" class="fx-ok"/><text x="177" y="260" class="fx-t-sm">$0.41B</text>
<rect x="160" y="286" width="14" height="12" rx="2" class="fx-ok"/><text x="180" y="296" class="fx-t-sm">Stage 1</text>
<rect x="250" y="286" width="14" height="12" rx="2" class="fx-btc"/><text x="270" y="296" class="fx-t-sm">Stage 0</text>
<rect x="340" y="286" width="14" height="12" rx="2" class="fx-box2"/><text x="360" y="296" class="fx-t-sm">below Stage 0 / not a rollup</text>
<text x="160" y="20" class="fx-t-sm">total value secured, L2BEAT, 27 Sep 2026 (all L2s: about $44.7B)</text>
</svg>
<figcaption>Figure 1 · The top ten L2s by value secured. Base and Arbitrum One hold about 63% of the total between them; only the green bars have reached Stage 1. The long tail — about ninety more chains — shares what is left.</figcaption>
</figure>

A league table of size tells you nothing about safety, though. For that, ask any L2 three questions:

1. **Who orders my transactions, and if they refuse, how do I get in?** Almost every L2 has one **sequencer**, run by the team, that decides the order of transactions. If it ignores you, is there a path through Ethereum that it cannot block, and how long does that path take?
2. **Who can change the rules, and how much warning do I get?** L2 contracts are usually upgradeable. Who holds the keys, and how long between announcing an upgrade and running it?
3. **If everyone running the chain vanished or turned hostile, could I still get my money out?** That needs proofs anyone can submit, data on L1, and software anyone can run.

L2BEAT turns those questions into a ladder of **stages**, an idea Vitalik Buterin proposed in November 2022 as "taking off the training wheels". **Stage 0**: the chain is a rollup in form — proofs exist, data is on L1 — but its operators can still override everything. **Stage 1**: only a **Security Council** (at least 8 publicly named members, 75% needed to act) can override; any other upgrade gives users at least 5 days to leave. **Stage 2**: proofs are fully permissionless, users get at least 30 days' warning of any unwanted upgrade, and the council may act only on bugs that can be proven on-chain.

<figure>
<svg viewBox="0 0 680 236" role="img" aria-label="The stage ladder: Stage 0, Stage 1 and Stage 2 with their requirements">
<rect x="20" y="150" width="200" height="74" rx="10" class="fx-btc"/>
<text x="120" y="172" text-anchor="middle" class="fx-t-b">Stage 0 · wheels on</text>
<text x="120" y="190" text-anchor="middle" class="fx-t-sm">proofs exist, data on L1</text>
<text x="120" y="206" text-anchor="middle" class="fx-t-sm">operators can override</text>
<rect x="240" y="92" width="200" height="132" rx="10" class="fx-hl"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">Stage 1 · limited wheels</text>
<text x="340" y="134" text-anchor="middle" class="fx-t-sm">only a Security Council</text>
<text x="340" y="150" text-anchor="middle" class="fx-t-sm">(≥ 8 members, ≥ 75%)</text>
<text x="340" y="166" text-anchor="middle" class="fx-t-sm">can override; any other</text>
<text x="340" y="182" text-anchor="middle" class="fx-t-sm">upgrade gives ≥ 5 days</text>
<text x="340" y="198" text-anchor="middle" class="fx-t-sm">challenge period ≥ 5 days</text>
<rect x="460" y="30" width="200" height="194" rx="10" class="fx-ok"/>
<text x="560" y="52" text-anchor="middle" class="fx-t-b">Stage 2 · no wheels</text>
<text x="560" y="72" text-anchor="middle" class="fx-t-sm">permissionless proofs</text>
<text x="560" y="88" text-anchor="middle" class="fx-t-sm">≥ 30 days to exit before</text>
<text x="560" y="104" text-anchor="middle" class="fx-t-sm">any unwanted upgrade</text>
<text x="560" y="120" text-anchor="middle" class="fx-t-sm">council: provable bugs only</text>
<text x="560" y="136" text-anchor="middle" class="fx-t-sm">challenge period ≥ 7 days</text>
<text x="120" y="140" text-anchor="middle" class="fx-t-b">71 projects</text>
<text x="340" y="82" text-anchor="middle" class="fx-t-b">6 projects</text>
<text x="560" y="20" text-anchor="middle" class="fx-t-b">4 projects (all tiny)</text>
</svg>
<figcaption>Figure 2 · The stage ladder as of 27 September 2026 (L2BEAT counts; another 20 projects are "not applicable", for example chains without a proof system). Each step removes one way operators can override users. Stage 1 today: Base, Arbitrum One, OP Mainnet, Starknet, Ink and Unichain.</figcaption>
</figure>

> [!THINK] L2BEAT lists Base as Stage 1, yet it lists Base's exit window as "None". How can a chain that can be upgraded without warning still be Stage 1?
> Predict before you open the answer.
> ---
> Because every Base upgrade needs its Security Council to sign, and Stage 1 lets the council act instantly. The 5-day exit window applies only to upgrades that bypass the council. The price is trust: Base users rely on that council — at least 8 named members, 75% to act — not being compromised or coerced. Stage 2 would take that power away except for provable bugs.

> [!REMI] Why Harbor lives on Base — and what that means
> Remi needs players around the world to pay small amounts cheaply. On 26 Sep 2026 Base's median transaction cost about $0.001, it held about $4.97B of stablecoins, and it was the largest L2 by value. So Harbor launches on Base. Remi also writes down what HBR holders will be trusting once the token exists: that Base's Security Council is not compromised (Stage 1, no exit window); that if Base's sequencer ignores a player, the L1 path forces the transaction in within 12 hours; that withdrawals to L1 take 5 days, or about 1 day when Base's two proof systems agree; and that an outage — like the 116-minute halt on 25 June 2026 — pauses trading but never takes anyone's HBR.

We'll take it in six parts:

- ① The stages framework, precisely
- ② Sequencers, censorship and forced inclusion
- ③ Upgrade keys and Security Councils in practice
- ④ Sequencer economics
- ⑤ Stacks, superchains and L3s
- ⑥ State of play (September 2026)

## @mechanics

### ① The stages framework, precisely

L2BEAT formalized the stages in June 2023; the source of truth is its forum spec, last edited on 5 May 2026. Paraphrased:

- **Stage 0** requires that the project calls itself a rollup, posts state roots on L1, puts all data needed to rebuild the state on L1, publishes node software that can rebuild the state from L1 data, and runs a working proof system — and, for fraud-proof systems, that at least 5 outside actors can submit fraud proofs. Chains that fail are listed as "Others", not as rollups. (That 5-challenger rule moved from Stage 1 down to Stage 0 in June 2025.)
- **Stage 1** has one principle: apart from bugs, the only way to block a user's withdrawal forever or push through an invalid one is to compromise at least 75% of the Security Council. The council needs at least 8 members, publicly named, with a 75% threshold. Upgrades by anyone other than the council must give users an **exit window of at least 5 days**, and optimistic rollups need a **challenge period of at least 5 days**.
- **Stage 2** requires permissionless fraud proofs, at least 30 days to exit before unwanted upgrades, a council restricted to bugs that can be adjudicated on-chain (such as two valid proofs that contradict each other), and a challenge period of at least 7 days.

The 5-day numbers are new. On 30 April 2026 L2BEAT cut the Stage 1 minimum challenge period from 7 to 5 days. Its reasoning: 7 days was sized for a 51% "strong censorship" attack on Ethereum itself (about 6 days to detect and fork, plus 1 day to play the game); for Stage 1 it now budgets 1 day for economic and soft-censorship games plus 4 days for network-level delays.

The **exit window** is what the stage rules really measure. Roughly:

$$
W_{\text{exit}} = D_{\text{upgrade}} - D_{\text{force}}
$$

where \(D_{\text{upgrade}}\) is the delay between announcing an upgrade and executing it, and \(D_{\text{force}}\) is the longest time the sequencer can keep your exit transaction out before the forced-inclusion path on L1 gets it in. \(W_{\text{exit}}\) is how long you have to react once your exit is guaranteed to be included.

> [!EXAMPLE] Two exit windows
> Arbitrum One's DAO upgrades wait 8 days on L2 and 3 more on L1, 11 days in all; forced inclusion can take up to 1 day, so \(W_{\text{exit}} \approx 11 - 1 = 10\) days, which L2BEAT reports as about 10 days — comfortably above the 5-day bar. (Its 9-of-12 Security Council can still upgrade instantly, which Stage 1 allows: \(9/12 = 75\%\).) A hypothetical chain with a 6-day timelock and a 2-day forced-inclusion delay has \(W_{\text{exit}} = 6 - 2 = 4\) days and fails Stage 1.

L2BEAT also runs a stricter check, the **walkaway test**: could users still exit if the operators turned malicious and the Security Council failed or disappeared? Base, Arbitrum One and OP Mainnet pass; Starknet is Stage 1 but does not. In March 2026 the Ethereum Foundation said L2s working toward trust minimization should at least reach Stage 1 and pass the walkaway test.

### ② Sequencers, censorship and forced inclusion

A **sequencer** receives transactions, orders them, gives users a fast confirmation and later posts the batch to L1. Almost every major L2 still runs exactly one, operated by the team. The exceptions as of September 2026: Starknet runs three sequencers with consensus between them (all operated by StarkWare), Aztec has a decentralized sequencer set, and Taiko is a **based rollup** whose ordering comes from Ethereum's own proposers, with one whitelisted preconfirmer per epoch.

What a single sequencer **can** do: reorder transactions (and capture or sell MEV — Arbitrum auctions a time advantage with Timeboost since April 2025), delay them, ignore them, or stop entirely. What it **cannot** do: forge your signature, or post a state that the proof system rejects. Its power is over *when*, not over *what*.

That is why the escape hatch matters. **Forced inclusion** lets a user submit a transaction to an inbox contract on L1; after a set delay the rollup must include it, or its next state is invalid. The delays differ a lot (L2BEAT, September 2026):

| Chain | Forced inclusion |
|---|---|
| OP Mainnet, Base, Unichain, Ink, Soneium, Celo, Mantle | up to 12 hours |
| Arbitrum One | up to 24 hours |
| Scroll | up to 7 days (enforced batch mode) |
| ZKsync Era | can only enqueue via L1; the sequencer can stall the queue |
| Linea | no mechanism (the operator role opens after 6 months without finalization) |
| Robinhood Chain | none guaranteed (transaction filtering can block forced transactions) |

The worst-case time to get funds from a censoring L2 back to L1 is then

$$
T_{\text{escape}} = D_{\text{force}} + D_{\text{withdraw}}
$$

where \(D_{\text{withdraw}}\) is the proof or challenge delay before a withdrawal is final on L1. For Base: \(12\text{ h} + 5\text{ d} = 5.5\) days, or about \(12\text{ h} + 1\text{ d} = 1.5\) days when both of its proof systems agree. For Arbitrum One: \(1\text{ d} + 6\text{ d } 8\text{ h} \approx 7.3\) days.

Outages are the everyday version of a sequencer failure. Base halted for 33 minutes on 5 August 2025 and for 116 plus 20 minutes on 25–26 June 2026 (a sequencer state bug); Starknet reverted 18 minutes of history and stopped for over four hours on 5 January 2026; Lighter was down 4.5 hours on 10 October 2025. During an outage funds stay withdrawable through L1, but new transactions stall.

Speed goes the other way through **preconfirmations**: the sequencer's promise about a transaction's place before the block exists. Base's Flashblocks give 200-millisecond confirmations inside its 2-second blocks (since July 2025); MegaETH produces mini-blocks about every 10 milliseconds. A preconfirmation is only the sequencer's word, backed by its reputation — not Ethereum finality. Chains that chase speed further, on L2 and L1, are the subject of [[parallel-evms]].

Two ideas for removing the single sequencer have had mixed fortunes. **Based rollups** (Taiko) hand ordering to Ethereum's proposers. **Shared sequencers** — one network ordering many rollups — have not taken over; Espresso, the best-known, now presents itself as a finality layer to which chains stream their own sequenced blocks.

### ③ Upgrade keys and Security Councils in practice

Stages look abstract until you read what councils actually do.

- **Arbitrum One** — a 9-of-12 Security Council that can upgrade instantly; DAO upgrades with a ~10-day exit window; BoLD permissionless fraud proofs since February 2025 with a 6-day-8-hour challenge period and a 3,600 ETH bond per assertion. On 21 April 2026 the council froze 30,765.67 ETH stolen in the KelpDAO exploit by briefly upgrading the L1 inbox to act as the attacker. Victims were protected; everyone also learned that the council can move anyone's funds.
- **OP Mainnet** — a 13-member council with a 75% threshold; permissionless fault proofs since June 2024 (temporarily switched off after a bug in August 2024, restored with the Granite upgrade); since June 2026 the proof runs the Rust `kona` program on the Cannon virtual machine.
- **Base** — Stage 1 since April 2025. Upgrades need both a Base coordinator multisig and the Base Security Council, which added an independent signer "in lieu of Optimism" when Base left the Superchain. Since May 2026 Base runs **multiproofs**: a TEE-based proof and an SP1 zero-knowledge proof; either can finalize alone, the permissionless ZK proof overrides the TEE on a contradiction, and when both agree withdrawals finalize in about a day. Its Beryl upgrade (25 June 2026) cut the single-proof withdrawal delay from 7 to 5 days.
- **ZKsync Era** — Stage 0, because a compromised minority of its council large enough to block a quorum can stop users from exiting.
- **Scroll** — reached Stage 1 in April 2025, then fell back to Stage 0 on 1 June 2026 after replacing its independent 9-of-12 council with a 3-of-4 team multisig.
- **Aztec** — a privacy rollup that revoked its own upgrade keys and reached Stage 2 on 22 June 2026; on 7 August 2026 a vulnerability in its proving system was disclosed.

Try the exit-window arithmetic yourself: queue an upgrade, force an exit through L1, and see whether you are out in time.

::demo[l2-landscape-exit]

> [!WARN] A stage is not a security audit
> Stages measure who can still intervene, not whether the code is correct. L2BEAT itself warns that a team could easily deploy a very unsafe project that still qualifies as Stage 2. Aztec is the example: Stage 2 in June 2026, a proving-system vulnerability disclosed about seven weeks later, and no council left to step in. Training wheels are a safety net for bugs; taking them off is only safe once the code has earned it.

### ④ Sequencer economics

A sequencer charges users L2 fees and pays Ethereum for blobs and for posting roots and proofs. The difference is its gross margin:

$$
\text{margin} = \underbrace{N \bar{f}}_{\text{user fees}} - \Big(\underbrace{\frac{N \beta}{131{,}072}\, p_{\text{blob}}}_{\text{blob data}} + C_{\text{other}}\Big)
$$

where \(N\) is the number of transactions per day, \(\bar{f}\) the average fee paid, \(\beta\) the blob bytes per transaction, 131,072 the bytes in one blob, \(p_{\text{blob}}\) the price of one blob, and \(C_{\text{other}}\) all other L1 costs (state roots, proofs, execution gas).

> [!EXAMPLE] Base's books on 26 September 2026
> growthepie reports \(N = 7.10\) million transactions, about $66.6k paid by users (an average of \(\$66{,}600 / 7.10\text{M} \approx \$0.0094\); the median was $0.0010), about 1.04 GB of blobs (\(\beta \approx 146\) bytes, roughly 7,900 blobs) for about $14, and about $357 of total L1 costs. Margin \(\approx \$66{,}600 - \$357 \approx \$66{,}200\) a day, about 99.5% of what users paid — before servers, staff and any revenue sharing.

So in 2026 a large rollup's cost of security is almost nothing, because blobs sit at their price floor ([[data-availability]]). What users pay mostly buys L2 block space during busy moments. Part of that busyness is automated: in June 2025 Flashbots reported that bots used more than half the gas on several rollups (about 56% on Base in early 2025).

This gap fuels a real argument. Critics say L2s capture the fees and the users while paying Ethereum a few hundred dollars a day. Defenders reply that cheap blobs are exactly what Ethereum built for them, that L2s bring users who would never pay L1 prices, and that some share value back (Unichain's fees go to a UNI burn since December 2025). The Ethereum Foundation's March 2026 framing splits the difference: L1 is the hub for settlement and liquidity, and L2s justify themselves by what they do differently.

Move the dials to see how much of the margin survives if blobs get expensive:

::demo[l2-landscape-revenue]

### ⑤ Stacks, superchains and L3s

Most L2s are not built from scratch; they run someone's **stack** — shared software plus, sometimes, shared governance. Of the 101 projects L2BEAT tracks, 41 run the OP Stack (about $22.6B), 19 run Arbitrum's Nitro stack (about $14.8B), 10 run Polygon's Agglayer CDK, 7 the ZK Stack and 2 the Starknet stack.

<figure>
<svg viewBox="0 0 680 256" role="img" aria-label="Stacks and superchains settling on Ethereum">
<defs><marker id="l2-landscape-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="40" width="230" height="146" rx="12" class="fx-area-hl"/>
<text x="135" y="58" text-anchor="middle" class="fx-t-b">OP Stack · Superchain</text>
<text x="135" y="74" text-anchor="middle" class="fx-t-sm">interop not live yet</text>
<rect x="32" y="86" width="100" height="30" rx="6" class="fx-box"/><text x="82" y="106" text-anchor="middle" class="fx-t">OP Mainnet</text>
<rect x="138" y="86" width="100" height="30" rx="6" class="fx-box"/><text x="188" y="106" text-anchor="middle" class="fx-t">Ink</text>
<rect x="32" y="124" width="100" height="30" rx="6" class="fx-box"/><text x="82" y="144" text-anchor="middle" class="fx-t">Unichain</text>
<rect x="138" y="124" width="100" height="30" rx="6" class="fx-box2"/><text x="188" y="144" text-anchor="middle" class="fx-t-sm">+ 28 more</text>
<text x="135" y="176" text-anchor="middle" class="fx-t-sm">31 chains in the registry</text>
<text x="315" y="74" text-anchor="middle" class="fx-t-sm">left the Superchain</text>
<rect x="265" y="86" width="100" height="52" rx="8" class="fx-hl"/><text x="315" y="108" text-anchor="middle" class="fx-t-b">Base</text><text x="315" y="126" text-anchor="middle" class="fx-t-sm">own stack, 2026</text>
<rect x="380" y="40" width="150" height="146" rx="12" class="fx-area-blue"/>
<text x="455" y="56" text-anchor="middle" class="fx-t-b">Arbitrum chains</text>
<rect x="420" y="64" width="70" height="24" rx="6" class="fx-box2"/><text x="455" y="81" text-anchor="middle" class="fx-t-sm">L3s</text>
<line x1="455" y1="88" x2="455" y2="102" class="fx-line"/>
<rect x="392" y="104" width="126" height="30" rx="6" class="fx-box"/><text x="455" y="124" text-anchor="middle" class="fx-t">Arbitrum One</text>
<rect x="392" y="142" width="126" height="30" rx="6" class="fx-box"/><text x="455" y="162" text-anchor="middle" class="fx-t">Robinhood Chain</text>
<rect x="545" y="40" width="115" height="146" rx="12" class="fx-area-ok"/>
<text x="602" y="58" text-anchor="middle" class="fx-t-b">ZK stacks</text>
<rect x="555" y="86" width="95" height="30" rx="6" class="fx-box"/><text x="602" y="106" text-anchor="middle" class="fx-t">ZKsync Era</text>
<rect x="555" y="124" width="95" height="30" rx="6" class="fx-box"/><text x="602" y="144" text-anchor="middle" class="fx-t">Starknet</text>
<text x="602" y="176" text-anchor="middle" class="fx-t-sm">Gateway interop</text>
<line x1="135" y1="186" x2="135" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="315" y1="138" x2="315" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="455" y1="186" x2="455" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="602" y1="186" x2="602" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<rect x="20" y="206" width="640" height="38" rx="8" class="fx-fill-ink"/>
<text x="340" y="230" text-anchor="middle" class="fx-t-inv">Ethereum L1 — settlement, proofs and data (blobs)</text>
</svg>
<figcaption>Figure 3 · Families of L2s, September 2026. Each family shares software; only some share governance. Everything settles on Ethereum, and moving value between the boxes still means a bridge or an intent — native messaging exists only inside ZKsync's Gateway, and the Superchain's is not live yet.</figcaption>
</figure>

- **The OP Superchain.** The registry lists 31 mainnet chains; only 7 are governed by Optimism (OP Mainnet, Ink, Unichain, Soneium, Zora, Mode, Metal), and only OP Mainnet, Ink and Unichain run permissionless fault proofs there. The promised native interop between them is **not live**: Upgrade 20 (announced 25 September 2026) only prepares the proof system for it by moving to multi-chain "super roots". Optimism now also sells managed chains ("OP Enterprise").
- **Base left.** On 18 February 2026 Base announced its own unified stack; L2BEAT dates its departure from the Superchain to 4 March 2026. Base stays a client of OP Enterprise and stays Stage 1.
- **Arbitrum chains** (formerly "Orbit") share Nitro; Robinhood Chain, an L2 for tokenized stocks, is built this way.
- **The ZK Stack** connects chains through ZKsync's Gateway, with native messaging between Gateway chains since October 2025. In September 2026 Matter Labs announced that EraVM chains will begin moving off that virtual machine within six months.
- **Agglayer** (Polygon) uses "pessimistic proofs" so that a compromised chain cannot drain more than its own deposits.
- **L3s** settle on an L2 instead of on Ethereum. They add about $7.5B of value secured, most of it Hyperliquid's bridge, which L2BEAT tracks as a chain hosted on Arbitrum.

The practical upshot is **fragmentation**. On 26 September 2026 Ethereum L1 held about $162.6B of stablecoins, Base about $4.97B and Arbitrum about $4.64B, spread over tokens that are not interchangeable without a bridge. How value moves between chains, and what that adds to the trust list, is the subject of [[bridges]].

### ⑥ State of play (September 2026)

| Chain | Value secured | Stage | State validation | Forced inclusion | Withdrawal to L1 |
|---|---|---|---|---|---|
| Base | $16.49B | 1 | TEE + ZK multiproofs | 12 h | 5 d (≈ 1 d with two proofs) |
| Arbitrum One | $11.76B | 1 | BoLD fraud proofs | 24 h | 6 d 8 h |
| Robinhood Chain | $2.88B | below 0 | fraud proofs, 2 whitelisted | not guaranteed | 6 d 8 h challenge |
| OP Mainnet | $2.00B | 1 | permissionless fault proofs | 12 h | ≈ 7 d |
| Starknet | $0.45B | 1 | validity proofs (S-two) | "log via L1" | hours |
| ZKsync Era | $0.28B | 0 | validity proofs | cannot force | hours |
| Scroll | $0.05B | 0 | validity proofs | up to 7 d | hours |

> [!FACT] The L2 world, as of 27 September 2026
> - **Size:** about $44.7B of value secured across tracked L2s (L2BEAT); rollups alone about $35.2B; Base about 36.8% of all L2 value.
> - **Stages:** 71 projects at Stage 0, 6 at Stage 1, 4 at Stage 2 (all four with at most about $1M), 20 not applicable. No large chain is Stage 2.
> - **Activity:** about 199M transactions a day across tracked projects (≈ 2,308 per second) against about 22 per second on Ethereum L1 — but one perpetuals exchange rollup, Lighter, accounts for about 70% of that.
> - **Costs (median per transaction, 26 Sep 2026, growthepie):** OP Mainnet about $0.00001, Base $0.0010, Arbitrum $0.0046, Robinhood Chain $0.0066, Starknet $0.0077, Ethereum L1 $0.044.
> - **Corporate chains:** Base (Coinbase, since July 2023; "exploring" a network token since September 2025, none launched), Robinhood Chain (mainnet 1 July 2026), Unichain (Uniswap), Ink (Kraken), World Chain, Soneium (Sony).

Why do companies build their own L2? Because they keep the sequencer's revenue, the ordering and the user relationship while borrowing Ethereum's settlement. The strongest critique follows from the same fact: a corporate sequencer can filter transactions (Robinhood Chain's can block even forced ones), and at launch Soneium's RPC endpoints filtered tokens that infringed intellectual property. When you evaluate an L2, read its stage, its forced-inclusion row and its upgrade keys before its throughput. [[choosing-a-chain]] turns that into a scorecard for Harbor.

## @analogy
Think of an L2 as an apartment building on land owned by Ethereum. The **sequencer** is the doorman: every visitor goes through the front desk, which decides who enters first and can keep someone waiting. The **forced-inclusion path** is a side door onto the public street that opens automatically for anyone who has waited long enough — 12 hours at some buildings, a day at others, and at a few buildings the side door is painted on the wall.

The **stages** are the tenant protections written into the lease. At Stage 0 the landlord keeps a master key and can change every lock overnight. At Stage 1 the master key sits in a safe that only opens when at least three-quarters of a named residents' council turn their keys together, and any other renovation must be posted at least five days ahead so tenants can move out first. At Stage 2 the building's rules are fixed; the council may only step in when a structural fault can be proven to anyone, and any change comes with thirty days' notice. The rent tenants pay goes to the landlord; the ground rent to Ethereum is a tiny fraction of it.

Where the analogy breaks: moving out of an L2 is not free or instant — withdrawals take hours to days and cost gas — and the "residents' council" is often made of insiders and partners rather than tenants. And a lease can guarantee your rights without guaranteeing the building is sound: a Stage 2 chain with buggy code is a building with perfect tenant protections and a cracked foundation.

## @misconceptions
- **"Every L2 inherits Ethereum's security."** — Only the parts that are enforced on L1. Most L2s are Stage 0, where operators can still override proofs and upgrade contracts without warning; Ethereum secures the data and the settlement, not the upgrade keys.
- **"Stage 2 means safe."** — Stages measure who can intervene, not code quality. Aztec reached Stage 2 in June 2026 and disclosed a proving-system vulnerability in August.
- **"A centralized sequencer can steal my funds."** — It can reorder, delay or ignore transactions and stop the chain, but it cannot forge signatures or post a state the proof system rejects. The bigger risk sits with whoever holds the upgrade keys.
- **"The challenge window is always seven days."** — Since 30 April 2026 Stage 1 requires at least 5 days; Base uses 5 days (about 1 with two agreeing proofs) and Arbitrum 6 days 8 hours. Stage 2 still requires 7.
- **"L2 transaction counts show broad adoption."** — About 70% of L2BEAT's measured activity in late September 2026 came from one exchange rollup, Lighter.
- **"Base is part of the Optimism Superchain."** — It announced its own stack in February 2026 and left the Superchain registry; Superchain interop itself is not live.

## @takeaways
- Judge an L2 by three questions: who orders transactions and how you get in if they refuse, who can change the rules and with how much warning, and whether you could exit if every operator vanished.
- L2BEAT stages turn those questions into a ladder: Stage 1 means only a ≥ 8-member, 75%-threshold Security Council can override and other upgrades give ≥ 5 days to exit; Stage 2 means permissionless proofs and ≥ 30 days.
- The exit window is roughly the upgrade delay minus the forced-inclusion delay; the worst-case escape time is the forced-inclusion delay plus the withdrawal delay.
- Sequencers control ordering and timing, not validity; in 2026 their margins are huge because blobs are cheap (Base: about $66.2k a day on about $357 of L1 costs).
- Stacks and superchains share software more than trust or liquidity: Superchain interop is not live, Base left for its own stack, and moving value between L2s still means bridges.

## @quiz
1. An L2's upgrades wait in a 6-day timelock, and its sequencer can delay a forced transaction for up to 2 days. What is its exit window, and does it meet Stage 1?
   - [ ] 8 days — it meets Stage 1
   - [x] 4 days — it fails Stage 1, which needs at least 5
   - [ ] 6 days — the forced-inclusion delay does not matter
   - [ ] 2 days — only the forced-inclusion delay counts
   > \(W_{\text{exit}} = D_{\text{upgrade}} - D_{\text{force}} = 6 - 2 = 4\) days. Users need their exit transaction included before they can act on it, so the forced-inclusion delay eats into the warning period.
2. A single, centralized sequencer turns malicious. What can it actually do?
   - [ ] Move users' tokens to its own address
   - [ ] Post a state root that gives it extra ETH, as long as nobody notices for a day
   - [ ] Block withdrawals forever, even on a chain with forced inclusion
   - [x] Reorder, delay or ignore transactions until users force them in through L1
   > Ordering and timing are the sequencer's power. Signatures stop it from moving other people's tokens, the proof system stops invalid states, and forced inclusion bounds how long it can censor.
3. L2BEAT lists Base as Stage 1 with an exit window of "None". Why is that allowed?
   - [x] Every Base upgrade needs its Security Council, and Stage 1 lets the council act instantly
   - [ ] Because Base uses zero-knowledge proofs, so upgrades cannot hurt users
   - [ ] Because Coinbase is a regulated company
   - [ ] It is not allowed; Base was downgraded to Stage 0
   > Stage 1 limits instant power to a Security Council of at least 8 named members with a 75% threshold. The 5-day exit window applies only to upgrades that bypass the council.
4. A rollup has permissionless proofs and immutable contracts (Stage 2), and a bug is found in its proving system. Which statement is right?
   - [ ] It cannot be Stage 2 if it has a bug, so L2BEAT made a mistake
   - [ ] Its Security Council will patch the bug within 5 days
   - [x] Stage 2 describes who can intervene, not whether the code is correct — and with no keys left, nobody can quickly patch it
   - [ ] Users are safe because Stage 2 chains are audited by the Ethereum Foundation
   > This is Aztec's story in 2026. Stages measure the removal of training wheels; code quality is a separate question, and removing the wheels also removes the emergency brake.
5. On 26 Sep 2026 Base users paid about $66.6k in fees and Base's total L1 costs were about $357. What was its gross margin, roughly?
   - [ ] About 5%
   - [x] About 99.5%
   - [ ] About 50%
   - [ ] Negative: L1 data costs more than users pay
   > \((66{,}600 - 357) / 66{,}600 \approx 0.995\). Blobs at their price floor make security almost free; the margin is before servers, staff and any revenue share.
6. Which statement about the OP Superchain is true in September 2026?
   - [ ] Base is its largest member
   - [ ] Native interop between its chains has been live since 2025
   - [ ] All 31 registered chains are governed by Optimism
   - [x] Native interop is not live yet, so moving assets between its chains still goes through bridges or intents
   > Upgrade 20 only prepares the fault proofs for interop; interop itself awaits a future hard fork. Only 7 of the 31 registered chains are governed by Optimism, and Base left in early 2026.

## @further
- [The Stages Framework (L2BEAT forum spec)](https://forum.l2beat.com/t/the-stages-framework/291) — the exact requirements for Stages 0, 1 and 2, with the changelog.
- [L2BEAT scaling summary](https://l2beat.com/scaling/summary) — live value secured, stages and risk profiles for every tracked L2.
- [Vitalik Buterin: Proposed milestones for rollups taking off training wheels](https://ethereum-magicians.org/t/proposed-milestones-for-rollups-taking-off-training-wheels/11571) — where the stage idea came from (2022).
- [Ethereum Foundation: How L1 and L2s can build the strongest possible Ethereum](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) — the March 2026 framing of L1 as hub and the walkaway test.
- [Base: The next chapter for Base Chain](https://blog.base.dev/next-chapter-for-base-chain-1) — why Base left the OP Stack for its own stack.
- [Optimism: Upgrade 20](https://www.optimism.io/blog/upgrade-20-preparing-the-fault-proof-system-for-interop) — the groundwork for Superchain interop, and why it is not live yet.

## @next
Every L2 on this map leans on Ethereum for settlement, data and finality — and Ethereum itself keeps changing: PeerDAS shipped, Glamsterdam is on testnets, post-quantum plans reach to 2029. Where is L1 going, and who decides? [[ethereum-roadmap]] closes the Ethereum tier.
