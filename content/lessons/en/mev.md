---
id: mev
prereqs: tx-lifecycle, amm, lp-economics, restaking
demo: mev
---

# MEV: Who Gets in Line Before You

## @hook
Sam sends a 10,000 USDC buy of HBR with a 1% slippage tolerance. Before it lands, Mallory buys first and sells right after. Sam receives 4,533 fewer HBR and Mallory makes $106. No rule was broken: whoever orders a block's transactions can sell the ordering, and Sam's "1%" was the price tag.

## @bridge
[[tx-lifecycle]] followed a transaction from the wallet through the mempool, builders and relays into a block. [[amm]] priced Sam's buy on the HBR/USDC pool, [[lp-economics]] showed arbitrageurs earning from stale prices, and [[restaking]] found MEV inside the staking yield. This lesson joins them: **MEV**, the value of deciding which transactions go into a block and in what order. It builds Idea ④ — incentives: ordering rights are auctioned every twelve seconds, and attackers read the same incentives as everyone else. It touches Idea ② — who can see your transaction before it is final.

## @intuition
Picture a shop where every order is pinned to a board in the window before it is filled. Most customers never think about the board. But someone standing at the window sees a big order for apples arrive, runs inside, buys apples first, and then sells them to the big customer at a higher price. The shop keeps its rules; the queue simply isn't private.

A public blockchain mempool is that window. A pending transaction reveals exactly what it will do: which pool, which direction, how much, and the worst price it will accept. Ethereum.org defines **MEV** (maximal extractable value) as the maximum value that can be extracted from block production beyond the standard block reward and gas fees by including, excluding and reordering transactions. It used to be called *miner* extractable value; after the Merge the "M" became *maximal*.

Not all MEV is harmful. When a pool's price drifts from the rest of the market, an **arbitrage** trade pulls it back, which is how [[amm]] pools stay accurate. When a loan becomes unsafe, a **liquidation** race makes sure someone closes it quickly ([[lending]]). A **sandwich** is different: it takes value from a user and gives nothing back. Here is Sam's:

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="The sandwich on Sam's buy: the pool price after each of the three transactions">
<defs><marker id="mev-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="60" y1="240" x2="630" y2="240" class="fx-axis"/>
<line x1="60" y1="240" x2="60" y2="30" class="fx-axis" marker-end="url(#mev-ah)"/>
<polyline points="100,221.8 250,221.8 250,214.1 410,214.1 410,60.9 570,60.9 570,71.1" class="fx-line-bad" fill="none"/>
<line x1="100" y1="221.8" x2="600" y2="221.8" class="fx-line-muted fx-dash"/>
<circle cx="100" cy="221.8" r="5" class="fx-fill-muted"/>
<circle cx="250" cy="214.1" r="5" class="fx-fill-red"/>
<circle cx="410" cy="60.9" r="5" class="fx-fill-orange"/>
<circle cx="570" cy="71.1" r="5" class="fx-fill-red"/>
<text x="100" y="258" text-anchor="middle" class="fx-t-sm">start</text>
<text x="250" y="258" text-anchor="middle" class="fx-t-sm">① front-run</text>
<text x="410" y="258" text-anchor="middle" class="fx-t-sm">② Sam</text>
<text x="570" y="258" text-anchor="middle" class="fx-t-sm">③ back-run</text>
<text x="108" y="210" class="fx-t-sm">$0.020000</text>
<text x="258" y="202" class="fx-t-bad">$0.020212</text>
<text x="402" y="50" text-anchor="end" class="fx-t-hl">$0.024426</text>
<text x="578" y="92" class="fx-t-bad">$0.024146</text>
<text x="160" y="150" class="fx-t-bad">① Mallory buys 26,209 HBR</text>
<text x="160" y="166" class="fx-t-bad">for 528.54 USDC</text>
<text x="420" y="130" class="fx-t-hl">② Sam: 10,000 USDC →</text>
<text x="420" y="146" class="fx-t-hl">448,772 HBR (the minimum)</text>
<text x="420" y="176" class="fx-t-bad">③ Mallory sells 26,209 HBR</text>
<text x="420" y="192" class="fx-t-bad">for 634.61 USDC: +$106.07</text>
<text x="66" y="24" class="fx-t-sm">pool price (USDC per HBR)</text>
<text x="630" y="282" text-anchor="end" class="fx-t-sm">one block, three transactions in this order</text>
</svg>
<figcaption>Figure 1 · The sandwich, computed with the engine. Mallory's front-run nudges the price up just enough that Sam's trade still passes its 1% check; Sam's own buy then lifts the price a lot, and Mallory sells into it. Sam gets 4,533.05 HBR less than without the attack, exactly 1% of the expected 453,305.45.</figcaption>
</figure>

Notice what decided the size of the loss: **Sam's slippage tolerance.** Sam told the world "I'll accept anything down to 448,772 HBR", and Mallory used exactly that much room. The tolerance protects Sam from ordinary price moves; in a public mempool it is also an open invitation to take up to that amount.

> [!THINK] Sam lowers the slippage tolerance from 1% to 0.1%. What happens to Mallory's opportunity, and is there a downside for Sam?
> Predict before you open the answer.
> ---
> Mallory's room shrinks tenfold: the largest safe front-run falls to 52.50 USDC and the gross profit to about $10.62, which may not cover gas and the bid needed to get the bundle into a block. The downside: with only 0.1% of room, Sam's trade will revert whenever an honest trade moves the price a little first, and a reverted transaction still costs gas. Tolerance is a trade-off between failing and being farmed.

> [!REMI] Sam's big buy, and why the chain matters
> Sam wants 10,000 USDC of HBR to fund a season of boat upgrades. The engine gives 453,305.45 HBR at an average $0.02206, and a 1% tolerance sets the minimum at 448,772.39 HBR. The sandwich numbers in this lesson are what happens when that trade crosses a **public** mempool, as on Ethereum mainnet. Harbor's pool lives on Base, where wallets send transactions to the rollup's sequencer rather than to a public peer-to-peer mempool (as of September 2026; sequencer designs keep changing), so a bystander normally can't see Sam's trade before it is ordered. MEV there takes other forms, as ⑤ shows.

We'll take it in five parts:

- ① The sandwich, step by step
- ② Arbitrage and liquidations: the useful side of MEV
- ③ The supply chain: searchers, builders, relays and proposers
- ④ Protection: slippage, private order flow, auctions and encryption
- ⑤ MEV beyond Ethereum L1, and the state of play (2026)

## @mechanics

### ① The sandwich, step by step

Write the pool as \(x\) HBR and \(y\) USDC with fee factor \(\gamma = 1 - f = 0.997\). Spending \(\Delta\) USDC buys

$$
\text{out}(\Delta;\,x, y) = \frac{\gamma\,\Delta\,x}{y + \gamma\,\Delta}
$$

HBR ([[amm]]). Sam spends \(v = 10{,}000\) and accepts at least \(m = (1 - s) \cdot \text{out}(v; x, y)\), where \(s\) is the slippage tolerance. Mallory's plan has three legs in one bundle: buy \(a = \text{out}(F; x, y)\) HBR with \(F\) USDC, let Sam trade on the moved pool, then sell the \(a\) HBR back. Mallory picks the largest \(F\) for which Sam's trade still passes:

$$
\begin{aligned}
&\max_F \; \Pi(F) = \text{out}\big(a;\, y_2, x_2\big) - F \\
&\text{subject to}\;\; \text{out}\big(v;\, x - a,\, y + F\big) \ge m
\end{aligned}
$$

where \(x_2, y_2\) are the reserves after Sam's trade, the sell leg swaps HBR for USDC (so the roles of the reserves flip), and \(\Pi\) is Mallory's profit before gas and before any bid to a block builder. The engine (`sandwich`) finds \(F\) by bisection.

> [!EXAMPLE] The Harbor sandwich, in numbers
> Pool 5,000,000 HBR + 100,000 USDC; Sam's \(v = 10{,}000\) USDC, \(s = 1\%\).
> - Without an attack Sam would get 453,305.45 HBR, so \(m = 0.99 \times 453{,}305.45 = 448{,}772.39\).
> - ① Mallory spends \(F = 528.54\) USDC and receives 26,209.40 HBR; the price moves from $0.020000 to $0.020212.
> - ② Sam's 10,000 USDC now buys 448,772.39 HBR, exactly \(m\); the price jumps to $0.024426.
> - ③ Mallory sells 26,209.40 HBR for 634.61 USDC; the price settles at $0.024146.
> - Sam loses \(453{,}305.45 - 448{,}772.39 = 4{,}533.05\) HBR, worth $100.00 at Sam's own average price. Mallory's profit: \(634.61 - 528.54 = \$106.07\) before gas and tips.

Why is Mallory's $106.07 more than Sam's $100? Because the two are valued at different prices, and the pool sits in between. Follow the missing 4,533 HBR: compare the pool after the sandwich with the pool after Sam's trade alone, and it holds 4,533.05 **more** HBR and 106.07 **fewer** USDC. Sam's missing HBR ended up in the pool, and the pool paid Mallory $106.07 for them, about $0.0234 each. The LPs end up roughly even: they bought HBR near the new market price and collected about $3.50 of extra fees from Mallory's two swaps. In effect the sandwich sold Sam's lost tokens back into the pool and handed the proceeds to Mallory.

The tolerance sets the prize almost one for one:

| Sam's tolerance \(s\) | Front-run \(F\) | Sam's loss (HBR) | Loss at Sam's price | Mallory's gross profit |
|---|---|---|---|---|
| 0.1% | 52.50 USDC | 453.31 | $10.00 | $10.62 |
| 0.5% | 263.27 USDC | 2,266.53 | $50.00 | $53.06 |
| 1% | 528.54 USDC | 4,533.05 | $100.00 | $106.07 |
| 2% | 1,065.15 USDC | 9,066.11 | $200.00 | $211.92 |
| 5% | 2,725.54 USDC | 22,665.27 | $500.00 | $528.13 |

Trade size matters less than you might think: with the same 1% tolerance, a 1,000 USDC buy loses $10.00 and yields Mallory only $7.02, while a 50,000 USDC buy loses $500 and yields $737.94.

### ② Arbitrage and liquidations: the useful side of MEV

Suppose HBR trades at $0.020 in the Harbor pool (A: 5,000,000 HBR + 100,000 USDC) and at $0.022 in a second pool B (2,000,000 HBR + 44,000 USDC). An arbitrageur buys HBR in A and sells it in B in a single transaction, so there is no price risk. The best size has a closed form:

$$
\Delta^{*} = \frac{\gamma\sqrt{x_{lo}\,y_{lo}\,x_{hi}\,y_{hi}} - x_{hi}\,y_{lo}}{\gamma\,(x_{hi} + \gamma\,x_{lo})}
$$

where "lo" is the pool where HBR is cheap (A) and "hi" the one where it is dear (B), \(x, y\) their reserves and \(\gamma = 0.997\). For these pools \(\Delta^{*} = 1{,}311.38\) USDC buys 64,528.44 HBR on A, which sell on B for 1,371.26 USDC: a profit of $59.88 before gas. Afterwards A shows $0.020527 and B $0.020648, a gap of 0.59%, just inside the band that two 0.30% fees protect. Trade more and the profit falls: at 3,000 USDC it is −$30.02.

::demo[mev-arb]

That is the same trade that costs LPs their LVR in [[lp-economics]]; MEV is how the LVR gets collected. Much of it happens against centralized exchanges rather than between pools: a study of Ethereum's five largest DEXs found that non-atomic CEX–DEX arbitrage made up more than a quarter of their volume between the Merge and October 31, 2023 (about $132B), with 11 searchers doing over 80% of it, and that it accounted for more than 10% of total block value. **Liquidations** are the other useful race: when a loan's health factor drops below 1, searchers compete to repay it and take the liquidation bonus, which keeps lending markets solvent.

### ③ The supply chain: searchers, builders, relays and proposers

Since the Merge, blocks on Ethereum are mostly produced by a market outside the protocol called **MEV-Boost** (proposer–builder separation, or PBS, done out of protocol):

- **Searchers** (Mallory, arbitrageurs, liquidators) scan the mempool and state, and send **bundles**: ordered lists of transactions that must land together or not at all.
- **Builders** combine bundles and public transactions into the most valuable block they can make, and bid for the right to have it proposed.
- **Relays** check builders' blocks and forward the best bid to the proposer without revealing the contents first.
- The **proposer**, the validator chosen for the slot, signs the header with the highest bid.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="The MEV supply chain from Sam's wallet to the proposer, with bids flowing back">
<defs><marker id="mev-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="340" y="20" text-anchor="middle" class="fx-t-sm">MEV-Boost delivered about 91% of Ethereum blocks (7 days to Sept 27, 2026)</text>
<rect x="10" y="100" width="90" height="46" rx="8" class="fx-box2"/><text x="55" y="120" text-anchor="middle" class="fx-t-b">Sam's</text><text x="55" y="137" text-anchor="middle" class="fx-t-sm">wallet</text>
<rect x="125" y="46" width="112" height="46" rx="8" class="fx-bad"/><text x="181" y="66" text-anchor="middle" class="fx-t-b">public</text><text x="181" y="83" text-anchor="middle" class="fx-t-sm">mempool</text>
<rect x="125" y="156" width="112" height="46" rx="8" class="fx-ok"/><text x="181" y="176" text-anchor="middle" class="fx-t-b">private RPC</text><text x="181" y="193" text-anchor="middle" class="fx-t-sm">or OFA</text>
<rect x="262" y="100" width="98" height="46" rx="8" class="fx-btc"/><text x="311" y="120" text-anchor="middle" class="fx-t-b">searchers</text><text x="311" y="137" text-anchor="middle" class="fx-t-sm">bundles</text>
<rect x="385" y="100" width="98" height="46" rx="8" class="fx-hl"/><text x="434" y="120" text-anchor="middle" class="fx-t-b">builders</text><text x="434" y="137" text-anchor="middle" class="fx-t-sm">blocks</text>
<rect x="508" y="100" width="70" height="46" rx="8" class="fx-box"/><text x="543" y="128" text-anchor="middle" class="fx-t-b">relays</text>
<rect x="598" y="100" width="72" height="46" rx="8" class="fx-blue"/><text x="634" y="120" text-anchor="middle" class="fx-t-b">proposer</text><text x="634" y="137" text-anchor="middle" class="fx-t-sm">validator</text>
<line x1="100" y1="112" x2="121" y2="82" class="fx-line" marker-end="url(#mev-ah2)"/>
<line x1="100" y1="134" x2="121" y2="166" class="fx-line" marker-end="url(#mev-ah2)"/>
<line x1="237" y1="72" x2="258" y2="108" class="fx-line-bad" marker-end="url(#mev-ah2)"/>
<line x1="237" y1="176" x2="381" y2="140" class="fx-line-ok" marker-end="url(#mev-ah2)"/>
<line x1="360" y1="116" x2="381" y2="116" class="fx-line" marker-end="url(#mev-ah2)"/>
<line x1="483" y1="123" x2="504" y2="123" class="fx-line" marker-end="url(#mev-ah2)"/>
<line x1="578" y1="123" x2="594" y2="123" class="fx-line" marker-end="url(#mev-ah2)"/>
<path d="M311,146 v70 H634 v-66" fill="none" class="fx-line-btc fx-dash" marker-end="url(#mev-ah2)"/>
<text x="470" y="232" text-anchor="middle" class="fx-t-btc">bids flow the other way: searcher → builder → proposer</text>
<text x="434" y="92" text-anchor="middle" class="fx-t-sm">Titan 54% · BuilderNet 19% · Quasar 18%</text>
<text x="320" y="196" class="fx-t-ok">skips the public mempool</text>
<text x="340" y="262" text-anchor="middle" class="fx-t-sm">ePBS (EIP-7732, Glamsterdam, not live) moves the builder–proposer auction into the protocol</text>
</svg>
<figcaption>Figure 2 · The MEV supply chain. A trade that enters the public mempool can be seen by searchers; a private route sends it straight to builders. Competition pushes searchers to bid most of their profit to builders, and builders bid to proposers, so much of Mallory's $106 ends up with a validator. Builder shares are for the 7 days to September 27, 2026.</figcaption>
</figure>

Builders compete in a sealed-bid **first-price auction** for each slot:

$$
\text{proposer payment} = \max_i\, b_i, \qquad \text{builder margin} = V_{\text{block}} - b_{\text{win}}
$$

where \(b_i\) is builder \(i\)'s bid and \(V_{\text{block}}\) the value the winning builder expects from its block (fees plus MEV).

> [!EXAMPLE] One slot's auction
> Three builders bid 0.052, 0.049 and 0.031 ETH. Builder A wins and pays the proposer 0.052 ETH; if A's block is worth 0.060 ETH, A keeps a 0.008 ETH margin (`mevAuction` in the engine). The same logic runs one level down: if several searchers spot Sam's trade, they bid against each other for inclusion, and the one who gives the builder the most of the $106.07 wins. In a competitive market Mallory keeps a thin slice, and the rest becomes the "MEV" part of the staking yield from [[restaking]].

Concentration is the price of this efficiency. In the seven days to September 27, 2026 relays delivered about 91% of all blocks; three builders (Titan 54.41%, BuilderNet 19.29%, Quasar 17.82%) built about 91.5% of those; the relays were led by Titan (32.19%), Ultra Sound (30.04%) and bloXroute Regulated (23.95%), with Flashbots down to 2.19% (a block delivered by several relays can be counted more than once). A handful of builders could, if they chose, delay or exclude transactions, which is the censorship risk that inclusion lists target. Flashbots says MEV-Boost can raise staking rewards "by over 60%"; proposers have also been observed playing **timing games**, delaying their blocks within the slot to capture more MEV. BuilderNet, launched on November 18, 2024 by Flashbots, Beaverbuild and Nethermind, runs its builders inside trusted execution environments (TEEs) and refunds order-flow providers according to the value they add; Flashbots retired its own centralized builders on December 5, 2024.

### ④ Protection: slippage, private order flow, auctions and encryption

**What users and apps can do today.**

- **Set slippage deliberately.** It is the maximum a sandwich can take; tighter is safer until your trades start failing.
- **Skip the public mempool.** A private RPC such as Flashbots Protect sends transactions straight to builders, charges no fee for failed transactions and can refund some MEV and gas.
- **Sell your own order flow.** An **order-flow auction** (OFA) lets searchers compete to back-run your trade, never front-run it, and pays you most of what they win. MEV Blocker gives users 90% of back-run profits and validators 10%; by September 2026 it reported over $219B of protected volume, over 62M transactions and over 5,500 ETH rebated. Flashbots' MEV-Share (February 2023) does the same with programmable hints about what to reveal.
- **Don't send a path, send a goal.** Intent systems let solvers fill orders from their own inventory or in batch auctions, which removes the sandwich shape entirely; UniswapX fills from filler inventory can't be sandwiched. That is the subject of [[intents]].

> [!REMI] Harbor's shop routes around the mempool
> Remi's web shop lets players swap USDC for HBR in one click. Two product decisions follow from this lesson: the shop's default slippage is 0.5%, which caps what any sandwich could take on a 10,000 USDC buy at about $50, and whenever a swap has to go through a chain with a public mempool, such as Ethereum mainnet, the shop sends it through a private RPC with MEV refunds. Neither costs the player anything, and together they turn Mallory's $106 opportunity into roughly nothing.

> [!WARN] Private order flow trades one trust assumption for another
> A private RPC or OFA sees your transaction first. You trust it not to front-run you, not to leak your order to someone who will, and to actually get it included. Order flow that goes to a few private channels also concentrates power with the builders who receive it. TEE-based designs such as BuilderNet and Jito's BAM try to make that trust checkable; they move the risk to the hardware and its attestation rather than removing it ([[confidential-compute]]).

**What the protocol is changing.** Three Ethereum proposals target MEV's side effects, and none is live as of September 2026:

- **ePBS (EIP-7732)** makes builders staked, in-protocol participants: the beacon block carries the builder's signed bid, the proposer is paid unconditionally, and a 512-member Payload Timeliness Committee attests that the payload appeared on time. It removes the need to trust relays. It is scheduled for Glamsterdam, which is set to fork Sepolia on October 6, 2026, with mainnet targeted for Q4 2026 and no date set ([[ethereum-roadmap]]).
- **FOCIL (EIP-7805, Draft)**: a 16-member committee publishes inclusion lists that the fork choice enforces, so a builder can't simply leave transactions out. It is the consensus-layer headliner of the later Hegotá fork (listed for 2027), not of Glamsterdam.
- **Encrypted mempools**: EIP-8105, a draft from December 2025, proposes a universal enshrined encrypted mempool, where transactions are ordered before anyone can read them. An older idea, MEV burn (2023), would burn part of the builders' payment instead of giving it to proposers.

ePBS and FOCIL deal with who builds and who can censor; they don't stop sandwiches by themselves. Encryption and intents attack the information that sandwiches need.

### ⑤ MEV beyond Ethereum L1, and the state of play (2026)

**Solana.** Solana has no public mempool in Ethereum's sense, and Jito suspended its public mempool in March 2024, yet sandwiching continued through private mempools: one analysis (May 2025) estimated $370–500M extracted by Solana sandwich bots over 16 months, with a median validator sandwich rate of 2.4% and some validators at 20–60%. The Jito-Solana client ran on about 92% of stake by early 2025; in 2024 it processed more than 3 billion bundles and 3.75M SOL of tips. Jito's newer Block Assembly Marketplace (BAM) orders transactions inside TEEs. See [[solana]].

**L2s.** Rollups with a single sequencer and no public mempool make classic sandwiches hard, but MEV comes back as **spam**: bots send speculative transactions hoping to land right after a profitable one. Flashbots measured (June 2025) that spam bots used more than 50% of gas on several rollups — about 56% of Base's gas in February 2025, with two entities producing over 80% of it, and about 57% of OP Mainnet's gas while paying only about 9% of its fees.

> [!FACT] Measuring MEV, as of September 2026
> MEV was named in "Flash Boys 2.0" (Daian et al., April 2019), which documented bots bidding up gas to get in front of trades. Qin, Zhou and Gervais counted $540.54M of extracted value over 32 months across 11,289 addresses; about $675M had been extracted on Ethereum before September 2022. The public dashboards of that era are gone (MEV-Explore returns HTTP 410 and EigenPhi's dashboard redirects), so there is no reliable 2026 total; the hard numbers today are market shares, such as MEV-Boost's ~91% of blocks and the top three builders' ~91.5% of those.

The main demo below lets you replay the sandwich with your own trade size, tolerance, gas and builder bid, and switch Sam to a private route.

## @analogy
MEV is like an auction house where every sealed bid is written on a postcard and posted through a glass letterbox. Most bidders assume the envelope is private. But anyone in the hall can read the postcards piling up in the box, and the auctioneer lets one person decide the order in which postcards are opened.

A dealer who reads "I'll pay up to $10,500 for lot 12" can quickly buy lot 12's twin from the seller first and resell it to that bidder for $10,500. The bidder gets what they asked for, at the worst price they said they would accept. The auction's rules were followed; the letterbox was just made of glass. And the person who chooses the opening order can sell that right to whoever pays most, so dealers compete by bidding for it, and most of their profit flows to the auctioneer.

Some dealers do useful work: when the same painting sells for less in the hall next door, they buy there and sell here, and prices converge. The fixes map across too: write the bid inside a sealed envelope (private order flow, encryption), state only the result you want and let dealers compete to serve you (intents), or make the auctioneer's ordering rules public and enforceable (ePBS, inclusion lists).

Where the analogy breaks: on a blockchain the dealer can buy, wait for your purchase and resell in a single bundle that either happens completely or not at all, so the "risk" a real dealer would take is zero. And the letterbox isn't glass on every chain: on rollups and Solana the box is private, and the game moves elsewhere.

## @misconceptions
- **"MEV is just theft by bots."** — Some of it is: sandwiches transfer value from users. But arbitrage keeps pool prices right and liquidations keep lending solvent; both are MEV too.
- **"A sandwich can take my whole trade."** — Only up to your slippage tolerance. With a 1% tolerance on 10,000 USDC, the most Sam can lose is about 1% of the expected HBR, about $100.
- **"The attacker keeps the profit."** — In competitive markets searchers bid most of it to builders, who bid to proposers; much of the value ends up in validators' MEV rewards.
- **"ePBS will stop sandwiches."** — ePBS moves the builder–proposer auction into the protocol and removes trusted relays; it doesn't hide your transaction. Private order flow, encryption and intents address sandwiches; FOCIL addresses censorship. None is live on Ethereum mainnet as of September 2026.
- **"No public mempool means no MEV."** — Solana's sandwiches continued through private mempools, and on L2s MEV turned into spam that uses over half the gas on some chains.

## @takeaways
- MEV is the value of choosing which transactions go into a block and in what order; arbitrage and liquidations are useful, sandwiches are a transfer from users.
- A sandwich takes up to the victim's slippage tolerance: Sam's 1% on 10,000 USDC gave Mallory $106.07 before gas and bids.
- Two-pool arbitrage has a closed-form optimal size and stops once prices are inside the fee band; it is how LVR is collected.
- MEV-Boost auctions each block (≈ 91% of blocks; three builders ≈ 91.5% of those), so competition moves most MEV to proposers but concentrates block building.
- Defenses: sensible slippage, private RPCs and order-flow auctions (MEV Blocker refunds 90%), intents; ePBS, FOCIL and encrypted mempools are proposals, not live.

## @quiz
1. Sam buys HBR with 10,000 USDC and a 1% slippage tolerance through a public mempool. Roughly what is the most a sandwich can cost Sam?
   - [ ] Nothing, because slippage protection blocks any attack
   - [x] About 1% of the expected HBR, roughly $100 at Sam's price
   - [ ] About 10%, the price impact of the trade
   - [ ] The whole 10,000 USDC
   > The attacker front-runs just enough that Sam's trade still returns the minimum Sam accepted: \(0.99 \times 453{,}305.45 = 448{,}772.39\) HBR, a loss of 4,533.05 HBR. The tolerance is the attacker's budget.
2. Sam cuts the tolerance to 0.1%. What is the main downside for Sam?
   - [ ] Mallory's profit rises, because the trade is now predictable
   - [ ] The pool charges a higher fee for tight trades
   - [x] Sam's trade will revert more often when honest trades move the price first, and a reverted transaction still costs gas
   - [ ] Builders refuse to include transactions with tight slippage
   > A 0.1% tolerance cuts the most a sandwich can take to about $10.62, often below the attack's gas and bid. But it also leaves little room for normal price moves, so trades fail more often.
3. Which kinds of MEV help DeFi work rather than only transferring value from users?
   - [ ] Sandwiches and JIT liquidity
   - [ ] Front-running and timing games
   - [x] Arbitrage that aligns pool prices and liquidations that keep loans collateralized
   - [ ] Spam transactions on rollups
   > Arbitrage pulls AMM prices back to the market (collecting LVR from LPs along the way) and liquidations keep lending solvent. A sandwich provides no service to the victim.
4. In MEV-Boost, who receives the winning builder's bid?
   - [x] The proposer, the validator chosen for that slot
   - [ ] The relay that forwarded the block
   - [ ] The searchers whose bundles are in the block
   - [ ] It is burned, like the base fee
   > Builders bid in a first-price auction and the proposer takes the highest bid. That payment is the MEV slice of staking rewards; burning part of it was proposed (MEV burn) but is not live.
5. HBR is $0.020 in pool A and $0.022 in pool B. The optimal arbitrage is 1,311 USDC for a $59.88 profit. Why not trade 3,000 USDC to earn more?
   - [ ] Because the protocol caps arbitrage at the optimal size
   - [x] Because price impact on both pools grows faster than the gain: at 3,000 USDC the profit is about −$30
   - [ ] Because pool B would run out of HBR
   - [ ] Because the fee would double above 2,000 USDC
   > Profit is concave in size: each extra USDC buys at a worse price in A and sells at a worse price in B. At \(\Delta^{*}\) the marginal gain is zero; beyond it, the trade loses money.
6. What would ePBS (EIP-7732), scheduled for Glamsterdam, change?
   - [ ] It would encrypt every transaction until it is included
   - [ ] It would force builders to include every public transaction
   - [ ] It would ban sandwiches at the protocol level
   - [x] It would make builders staked, in-protocol participants and pay proposers unconditionally, removing the need to trust relays
   > ePBS brings the builder–proposer auction into Ethereum itself. Censorship resistance is FOCIL's job (Hegotá) and hiding transactions is the job of encrypted mempools like the EIP-8105 draft. As of September 2026 none of them is live on mainnet.

## @further
- [ethereum.org: maximal extractable value](https://ethereum.org/en/developers/docs/mev/) — the definition and the main kinds of MEV.
- [Daian et al.: Flash Boys 2.0](https://arxiv.org/abs/1904.05234) — the 2019 paper that named MEV and documented priority gas auctions.
- [EIP-7732: enshrined proposer–builder separation](https://eips.ethereum.org/EIPS/eip-7732) — the ePBS specification scheduled for Glamsterdam.
- [EIP-7805: FOCIL](https://eips.ethereum.org/EIPS/eip-7805) — fork-choice enforced inclusion lists (draft, planned for Hegotá).
- [MEV Blocker](https://mevblocker.io/) — an order-flow auction that refunds 90% of back-run profits to users.
- [Flashbots: MEV and the limits of scaling](https://writings.flashbots.net/mev-and-the-limits-of-scaling) — how MEV turns into spam on rollups.
- [relayscan.io](https://relayscan.io/overview?t=7d) — live relay and builder market shares.

## @next
Every defense in this lesson asks users to route around the problem. What if Sam never sent a transaction that could be sandwiched at all, and instead signed only the outcome ("at least 448,772 HBR for my 10,000 USDC") and let professionals compete to deliver it? [[intents]] explains how solvers, batch auctions and Dutch auctions make that work, and whom you then have to trust.
