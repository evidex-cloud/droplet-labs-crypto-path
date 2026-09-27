---
id: hyperliquid
prereqs: perps, value-accrual, oracles, tron
demo: hyperliquid
---

# Hyperliquid: An Exchange That Is a Blockchain

## @hook
A normal exchange runs a private matching engine and asks you to trust its books. Hyperliquid put the matching engine inside consensus: every order, cancel, liquidation, and funding payment is a state transition on its own layer 1. What does that buy you, what did it cost in the crashes, and who, in the end, runs the chain?

## @bridge
[[perps]] explained perpetual futures — funding, leverage, liquidation — and [[value-accrual]] showed buybacks as one way fees reach token holders. [[tron]] showed a chain shaped by one dominant application. Hyperliquid goes all the way: the chain was *built* for one application, a perpetual-futures exchange, and only later opened itself to other builders. This lesson builds Idea ④ — incentives: fees flow to a market-making vault and to buybacks, and builders must stake to list markets. It leans on Idea ② — verification: every fill is on-chain and checkable, yet about half of the stake that finalizes those fills belongs to one foundation.

## @intuition
Sam wants to go long 1 ETH with leverage, like the position in [[perps]]. On a centralized exchange, Sam's order lands in a database owned by a company; the company matches it, holds the collateral, and publishes whatever it chooses. On Hyperliquid, Sam signs the order with a wallet key. Validators put the signed order into the next block. *Executing the block is matching the order*: every node runs the same matching rules, updates the same positions and margin, and ends with the same state. The exchange's books **are** the chain's state.

That changes three things. First, **transparency**: every order, every liquidation, and every funding payment is public and recomputed by every node, so an exchange cannot quietly lend out your collateral. Second, **ordering rules become protocol rules**: who gets filled first is decided by code that everyone can read, not by a company's server room. Third, **the fees have an owner**: they go to a community vault (HLP), to builders who deploy markets, and to an Assistance Fund that buys the HYPE token and burns it.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Hyperliquid architecture: HyperBFT validators, HyperCore, and HyperEVM sharing one state">
<defs><marker id="hyperliquid-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="140" height="44" rx="8" class="fx-hl"/><text x="80" y="33" text-anchor="middle" class="fx-t-b">Sam's wallet</text><text x="80" y="49" text-anchor="middle" class="fx-t-sm">signs an order</text>
<rect x="210" y="14" width="260" height="44" rx="8" class="fx-box2"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">Validators · HyperBFT</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">27 active · one-block finality</text>
<line x1="150" y1="36" x2="207" y2="36" class="fx-line" marker-end="url(#hyperliquid-ah)"/>
<line x1="340" y1="58" x2="340" y2="84" class="fx-line" marker-end="url(#hyperliquid-ah)"/>
<rect x="30" y="88" width="620" height="120" rx="12" fill="none" class="fx-line-muted fx-dash"/><text x="42" y="104" class="fx-t-sm">one L1, one state</text>
<rect x="60" y="112" width="250" height="84" rx="8" class="fx-hl"/><text x="185" y="132" text-anchor="middle" class="fx-t-b">HyperCore</text><text x="185" y="150" text-anchor="middle" class="fx-t-sm">perp and spot order books</text><text x="185" y="166" text-anchor="middle" class="fx-t-sm">margin · liquidations · funding</text><text x="185" y="182" text-anchor="middle" class="fx-t-sm">oracle · vaults (HLP)</text>
<rect x="370" y="112" width="250" height="84" rx="8" class="fx-blue"/><text x="495" y="132" text-anchor="middle" class="fx-t-b">HyperEVM</text><text x="495" y="150" text-anchor="middle" class="fx-t-sm">Solidity, gas paid in HYPE</text><text x="495" y="166" text-anchor="middle" class="fx-t-sm">fast blocks: 1 s · 3M gas</text><text x="495" y="182" text-anchor="middle" class="fx-t-sm">big blocks: 1 min · 30M gas</text>
<line x1="370" y1="140" x2="313" y2="140" class="fx-line-hl" marker-end="url(#hyperliquid-ah)"/><text x="340" y="134" text-anchor="middle" class="fx-t-sm">write</text>
<line x1="310" y1="172" x2="367" y2="172" class="fx-line" marker-end="url(#hyperliquid-ah)"/><text x="340" y="166" text-anchor="middle" class="fx-t-sm">read</text>
<text x="30" y="230" class="fx-t-sm">write: CoreWriter contract 0x3333…3333 sends orders to HyperCore, delayed a few seconds on purpose</text>
<text x="30" y="248" class="fx-t-sm">read: precompiles (from 0x…0800) return live HyperCore state to EVM contracts</text>
</svg>
<figcaption>Figure 1 · One chain, two engines. HyperCore is the exchange, written into the node software rather than as contracts; HyperEVM runs ordinary Solidity on the same state. Contracts can read the order book directly and send orders into it — but with a deliberate delay, so the EVM cannot be used to jump the queue.</figcaption>
</figure>

> [!REMI] Could Harbor use an exchange-chain?
> In [[perps]] the DAO looked at hedging its 10 ETH with a short perp and shelved the idea: a hedge on another venue is two positions with two liquidation prices. Remi now asks a different question. Could *Harbor itself* use Hyperliquid — list HBR for spot trading, get an HBR perpetual, or build the boats marketplace on HyperEVM right next to a real order book? What would each option cost, and whom would Harbor be trusting?

> [!THINK] A market maker quotes ETH at $2,700.50. News breaks; ETH is now worth $2,720. In the same instant, the maker sends a cancel and a fast trader sends a buy order. On a chain that processes transactions in arrival order, who wins? And what rule could protect the maker?
> Predict before you open the answer.
> ---
> Whoever arrives first. If the trader's buy lands first, it fills against the stale $2,700.50 quote and pockets about $19.50 per ETH at the maker's expense. Makers who expect to be picked off like this quote wider spreads, and every trader pays for it. Hyperliquid's rule: inside each block, process **all cancels before any new orders**. The maker's cancel then always beats a taker's order in the same block. You can replay this race in the demo at the end of the lesson.

We'll take it in seven parts:

- ① One chain, two engines: HyperBFT, HyperCore, HyperEVM
- ② An order book inside consensus
- ③ Funding, every hour
- ④ The backstop: HLP, liquidations, and auto-deleveraging
- ⑤ HYPE: supply, fees, and the buyback
- ⑥ Builders and dollars: HIPs, USDC, and USDH
- ⑦ Validators, criticisms, and competition

## @mechanics

### ① One chain, two engines: HyperBFT, HyperCore, HyperEVM

**Consensus.** Hyperliquid's L1 is secured by **HyperBFT**, a Byzantine-fault-tolerant protocol "inspired by HotStuff" (the family you met in [[l1-design-space]]). A block is final once validators holding more than two-thirds of the stake sign it: one-block finality, no reorgs to wait out. The docs claim about **200,000 orders per second** and a median latency of 0.2 seconds (99th percentile 0.9 s) for co-located clients.

**HyperCore** is the exchange: order books for perpetuals and spot, margining, liquidations, the price oracle, funding, and vaults. None of it is a smart contract; it is part of the node software, so matching an order runs no EVM code and no contract can re-enter it.

**HyperEVM**, live since **2025-02-18** (chain ID 999), runs ordinary Solidity, and it "is not a separate chain": it shares the L1's state and validators. It has two kinds of blocks — **fast blocks every second with 3M gas** and **big blocks every minute with 30M gas** — so small transactions confirm quickly while heavy ones (deploying a contract) still fit. Gas is paid in HYPE, and EIP-1559 base fees *and* priority fees are burned ([[gas-eip1559]]).

Add up the EVM's capacity and a surprise appears:

$$
\begin{aligned}
\text{HyperEVM:}\quad & \frac{3\text{M gas}}{1\ \text{s}} + \frac{30\text{M gas}}{60\ \text{s}} = 3.5\text{M gas/s} \\[6pt]
\text{Ethereum L1:}\quad & \frac{60\text{M gas}}{12\ \text{s}} = 5\text{M gas/s}
\end{aligned}
$$

where the first row is HyperEVM's gas per second from its two block types and the second is Ethereum mainnet's 60M gas limit per 12-second slot. HyperEVM's raw gas throughput is *lower* than Ethereum L1's. The speed lives in HyperCore, where orders are native operations rather than EVM code.

**Linking the two.** Contracts read live HyperCore state (prices, positions, balances) through **read precompiles** starting at address `0x…0800`. To act, a contract calls the **CoreWriter** contract at `0x3333…3333` (about 47k gas for a basic call), which forwards an order or transfer to HyperCore — **delayed a few seconds on purpose**, so that the EVM cannot be used to jump ahead of orders sent to HyperCore directly.

### ② An order book inside consensus

Orders match by **price-time priority**: the best price first, and among equal prices, the earliest order first ([[amm]] contrasted this with pools). What is unusual is the order *inside a block*: first non-order actions (such as transfers or leverage changes), then **all cancels**, then all new orders (GTC — good till canceled — and IOC — immediate or cancel). The docs say plainly why: this shields makers from fast takers. A maker who sees news can always get a cancel in before any taker's order in the same block, so makers can afford tighter spreads.

Compare [[mev]] on Ethereum, where a block builder may order transactions however it profits most. Here the ordering rule is part of the state-transition function; a validator that broke it would produce a block the others reject.

**The oracle.** Funding and margin need an outside price. Every **3 seconds** each validator posts a spot price for each asset: the weighted median of Binance (weight 3), OKX (2), Bybit (2), and Kraken, KuCoin, Gate, MEXC, and Hyperliquid's own spot market (1 each). The final oracle price is the **stake-weighted median** of the validators' submissions. A weighted median is the first price, in sorted order, at which the accumulated weight reaches half the total:

$$
p^{*} = \min\Big\{ p_{(j)} : \sum_{i \le j} w_{(i)} \ge \tfrac{1}{2} \sum_i w_i \Big\}
$$

where \(p_{(j)}\) are the venue prices sorted from low to high and \(w_{(i)}\) their weights (total 12). With ETH at 2,698.0 on Hyperliquid spot, 2,699.5 on KuCoin, 2,699.8 on Bybit, 2,700.0 on Binance, 2,700.2 on Gate, 2,700.4 on OKX, 2,701.0 on Kraken, and 2,702.0 on MEXC, the running weights are 1, 2, 4, 7 — crossing 6 at Binance, so \(p^{*} = 2{,}700.0\). Push MEXC alone to 2,800 and the median does not move. To move it, an attacker must move venues holding at least half the weight — in practice Binance, OKX, and Bybit together. That is the median argument from [[oracles]], applied to exchange prices: one bad source cannot move the answer.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The same block processed in arrival order and in Hyperliquid's order">
<rect x="10" y="10" width="320" height="210" rx="10" class="fx-area-bad"/><rect x="350" y="10" width="320" height="210" rx="10" class="fx-area-ok"/>
<text x="170" y="34" text-anchor="middle" class="fx-t-b">arrival order</text><text x="510" y="34" text-anchor="middle" class="fx-t-b">Hyperliquid: cancels first</text>
<rect x="24" y="48" width="292" height="30" rx="6" class="fx-bad"/><text x="34" y="68" class="fx-t">1 · Mallory: market buy 12 ETH</text>
<rect x="24" y="84" width="292" height="30" rx="6" class="fx-box"/><text x="34" y="104" class="fx-t">2 · Maker: cancel asks 2,700.5–2,702</text>
<rect x="24" y="120" width="292" height="30" rx="6" class="fx-box"/><text x="34" y="140" class="fx-t">3 · Maker: new asks from 2,720.5</text>
<rect x="364" y="48" width="292" height="30" rx="6" class="fx-ok"/><text x="374" y="68" class="fx-t">1 · Maker: cancel asks 2,700.5–2,702</text>
<rect x="364" y="84" width="292" height="30" rx="6" class="fx-box"/><text x="374" y="104" class="fx-t">2 · Mallory: market buy 12 ETH</text>
<rect x="364" y="120" width="292" height="30" rx="6" class="fx-box"/><text x="374" y="140" class="fx-t">3 · Maker: new asks from 2,720.5</text>
<text x="170" y="180" text-anchor="middle" class="fx-t-bad">Mallory fills 12 ETH at ≈ 2,701.2</text><text x="170" y="198" text-anchor="middle" class="fx-t-bad">≈ +$225 against oracle 2,720</text>
<text x="510" y="180" text-anchor="middle" class="fx-t-ok">no stale ask left: the IOC order</text><text x="510" y="198" text-anchor="middle" class="fx-t-ok">fills nothing and is canceled</text>
</svg>
<figcaption>Figure 2 · One block, two orderings. With plain arrival order, a fast taker picks off the maker's stale quotes; with Hyperliquid's rule the maker's cancel lands first. The numbers come from the main demo's toy book (three maker asks of 3, 5, and 8 ETH, oracle jumping from 2,700 to 2,720).</figcaption>
</figure>

### ③ Funding, every hour

Perpetuals never expire, so funding ties their price to the oracle; [[perps]] derived the formula. What is specific to an exchange-chain is where the inputs come from: the premium is read straight from HyperCore's on-chain book. Every 5 seconds the protocol samples the book's *impact prices* — the average fill for a standard-size market order on each side:

$$
P_{\text{sample}} = \frac{\max(b_{\text{imp}} - o,\ 0) - \max(o - a_{\text{imp}},\ 0)}{o}
$$

where \(b_{\text{imp}}\) is the impact bid, \(a_{\text{imp}}\) the impact ask, and \(o\) the oracle price. The samples are averaged into the hour's premium \(P\), and the funding rate for 8 hours is

$$
F = P + \operatorname{clamp}\big(I - P,\ -0.05\%,\ +0.05\%\big), \qquad I = 0.01\%
$$

where \(I\) is the fixed interest component per 8 hours and \(\operatorname{clamp}(x, lo, hi)\) limits \(x\) to that band. Funding is **paid every hour at \(F/8\)**, and the hourly rate is capped at **4%**. Positive \(F\) means longs pay shorts. Two regimes follow from the clamp: while \(P\) stays between −0.04% and +0.06%, \(F\) equals exactly 0.01%; outside that band the premium passes through, pulled 0.05% back toward the interest rate.

> [!EXAMPLE] Sam's 1-ETH long, fed by the book
> Sam's long from [[perps]]: 1 ETH, notional $2,700.
> - Calm book, \(P = 0\): \(F = 0 + \operatorname{clamp}(0.01\%) = 0.01\%\) per 8 h, so \(0.00125\%\) per hour. Sam pays \(2{,}700 \times 0.0000125 = \$0.034\) an hour, \(0.00125\% \times 24 \times 365 = 10.95\%\) a year simple (11.57% compounded, the docs' "about 11.6%").
> - Eager longs push the impact bid to 2,702.70 against an oracle of 2,700: \(P = 2.7 / 2{,}700 = 0.1\%\). Then \(F = 0.1\% + \operatorname{clamp}(-0.09\%) = 0.1\% - 0.05\% = 0.05\%\) per 8 h, \(0.00625\%\) per hour: Sam pays \(2{,}700 \times 0.0000625 = \$0.17\) an hour, five times as much, 54.75% a year simple.
> - Eager shorts, \(P = -0.1\%\): \(F = -0.05\%\), and Sam's long now *receives* $0.17 an hour.
>
> In the main demo at the end, a large bid resting above the oracle moves the impact bid, and you can watch \(P\) and \(F\) follow.

::demo[hyperliquid-funding]

### ④ The backstop: HLP, liquidations, and auto-deleveraging

**Leverage tiers** (September 2026): BTC up to **40×** for positions up to $150M notional (then 20×), ETH **25×** (15× above $100M), SOL and XRP 20×, large altcoins such as HYPE, LINK, NEAR, and ZEC 10×, and TRX and BNB 10× only up to $3M. The **maintenance margin is half the initial margin at maximum leverage**: for ETH, \(1/25 = 4\%\) initial, so 2% maintenance; for BTC, 2.5% and 1.25%. A 40× BTC long is therefore liquidated after a fall of only about 1.3%.

[[perps]] computed Sam's 10× liquidation price ($2,479.59) and walked down the three rungs of the ladder: market orders on the book (positions above $100k closed 20% at a time), then HLP's liquidator vault once equity falls below two-thirds of maintenance margin, then auto-deleveraging. Here we look at what exists only because the exchange is a chain: a vault owned by its depositors, and a public queue for ADL.

**HLP, the community market maker.** HLP (the Hyperliquidity Provider) is a protocol vault: anyone can deposit USDC (deposits are locked for 4 days), and the vault quotes on the books and takes over positions that fall through the first rung. Its profit and loss has three parts:

$$
\Pi_{\text{HLP}} = \underbrace{h \cdot V}_{\text{spread earned}} - \underbrace{A}_{\text{adverse selection}} + \underbrace{\textstyle\sum_j (c_j - \ell_j)}_{\text{liquidations}}
$$

where \(h\) is the half-spread HLP captures per dollar it trades as a maker, \(V\) the volume it makes markets in, \(A\) what it loses to better-informed traders who hit its quotes just before prices move (the order-book cousin of LVR in [[lp-economics]]), \(c_j\) the collateral that came with a liquidated position \(j\), and \(\ell_j\) the loss HLP realizes closing it. The first term is small and steady; the other two are occasionally large. DefiLlama showed only about $0.18 billion in the vault on 2026-09-27; vault-size figures differ between sources, so check before quoting.

> [!EXAMPLE] Insurance economics
> A toy vault (illustrative numbers, not HLP's books): capturing a half-spread of \(h = 0.02\%\) on \(V = \$50\text{M}\) of volume a day earns \(0.0002 \times 50{,}000{,}000 = \$10{,}000\) a day. On 2025-11-13, about $3M spread over 19 wallets built $20–30M of POPCAT longs next to a ~$20M buy wall, then pulled the wall; HLP was left with about **$4.9M of bad debt**. That is \(4{,}900{,}000 / 10{,}000 = 490\) days of the toy vault's spread income, lost in a single day. A backstop vault sells insurance: many small premiums, rare large claims — and the claims arrive exactly when a thin market is pushed.

**Auto-deleveraging.** When even the vault cannot absorb a loss, the protocol closes profitable positions on the other side, ranked by

$$
\text{key} = \frac{\text{mark}}{\text{entry}} \times \frac{\text{notional}}{\text{equity}}
$$

where mark/entry measures how far a (long) winner is up and notional/equity how leveraged it is; the highest key is closed first, and users with no open position never share losses. In the toy market below, trader E bought 40,000 tokens at $0.50 with $4,000 of margin; with the mark at $2.00, E's notional is $80,000 and equity $64,000, so the key is \((2.00/0.50) \times (80{,}000/64{,}000) = 5.0\), first in line. Because the ranking is a public formula over public positions, every trader can compute their own place in the queue at any moment:

::demo[hyperliquid-adl]

**Where the backstop was tested.** [[perps]] told the story of October 10–11, 2025: more than 6,300 wallets lost money on Hyperliquid, **cross-margin ADL fired for the first time**, billions of dollars of positions were auto-deleveraged, and the exchange ended without bad debt. The earlier JELLYJELLY episode (March 2025) matters here for a different reason. By most accounts, a trader pushed a large short into the liquidator vault and then squeezed the thin spot price, and **validators delisted the market and settled it at a price favorable to HLP**; reports differ on the details, so treat this as an outline. *The defense:* the published rules protected depositors and left no bad debt. *The critique:* on an exchange-chain, the validators who finalize blocks can also decide the fate of a market, and ADL closes winning trades, hedges included, at the worst moment.

### ⑤ HYPE: supply, fees, and the buyback

**Genesis.** HYPE was created on **2024-11-29 at 06:45 UTC** with a maximum supply of **1 billion**, spread across about 94,000 genesis addresses — the airdrop you met in [[airdrops]]. The widely reported split is 31% to the community at genesis, about 38.9% for future emissions, 23.8% for core contributors, 6% for the Foundation, and 0.3% for grants; the genesis balances match those shares, but no official split page was found, so treat the percentages as reported, not confirmed. On 2026-09-27 the Hyperliquid API showed a total supply of 998.9M, **298.7M circulating**, and 411.2M reserved for future emissions; CoinGecko showed 222.45M circulating and 955.3M total. Always say which source you use. Hyperliquid Labs says it is self-funded and took **no external capital**.

**Fees.** Perpetuals charge **0.045% taker / 0.015% maker** (falling to 0.024% and 0% above $7B of 14-day volume); spot 0.07% / 0.04%; staking HYPE cuts fees by 5–40%. Opening Sam's 1-ETH long ($2,700 notional) as a taker costs \(0.00045 \times 2{,}700 \approx \$1.22\). The docs say fees go "entirely… to the community (HLP, the assistance fund, and deployers)". The **Assistance Fund** buys HYPE automatically, and "HYPE in the assistance fund is burned". CoinDesk reported in June 2026 that roughly 99% of fees go to buybacks — a figure the docs do not state. DefiLlama counted about **$1.59 billion** of fees all-time and about **$72.6 million** in the 30 days to 2026-09-27.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Where Hyperliquid's trading fees flow">
<defs><marker id="hyperliquid-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="84" width="180" height="52" rx="8" class="fx-hl"/><text x="100" y="106" text-anchor="middle" class="fx-t-b">Traders' fees</text><text x="100" y="124" text-anchor="middle" class="fx-t-sm">0.045% taker · 0.015% maker</text>
<rect x="240" y="14" width="190" height="48" rx="8" class="fx-box"/><text x="335" y="34" text-anchor="middle" class="fx-t-b">HLP vault</text><text x="335" y="52" text-anchor="middle" class="fx-t-sm">market-making + backstop</text>
<rect x="240" y="86" width="190" height="48" rx="8" class="fx-btc"/><text x="335" y="106" text-anchor="middle" class="fx-t-b">Assistance Fund</text><text x="335" y="124" text-anchor="middle" class="fx-t-sm">buys HYPE on the market</text>
<rect x="240" y="158" width="190" height="48" rx="8" class="fx-box2"/><text x="335" y="178" text-anchor="middle" class="fx-t-b">Deployers (HIP-3)</text><text x="335" y="196" text-anchor="middle" class="fx-t-sm">share of their own markets</text>
<line x1="190" y1="104" x2="237" y2="42" class="fx-line" marker-end="url(#hyperliquid-ah2)"/><line x1="190" y1="110" x2="237" y2="110" class="fx-line" marker-end="url(#hyperliquid-ah2)"/><line x1="190" y1="116" x2="237" y2="180" class="fx-line" marker-end="url(#hyperliquid-ah2)"/>
<rect x="490" y="86" width="170" height="48" rx="8" class="fx-bad"/><text x="575" y="106" text-anchor="middle" class="fx-t-b">HYPE burned</text><text x="575" y="124" text-anchor="middle" class="fx-t-sm">supply shrinks</text>
<line x1="430" y1="110" x2="487" y2="110" class="fx-line-bad" marker-end="url(#hyperliquid-ah2)"/>
<text x="446" y="32" class="fx-t-sm">+ spread · ± liquidations</text><text x="446" y="50" class="fx-t-sm">− adverse selection · − bad debt</text>
<text x="446" y="186" class="fx-t-sm">rates set by each HIP-3 dex</text>
</svg>
<figcaption>Figure 3 · Where the fees go, per the docs: the HLP vault, the Assistance Fund (whose HYPE is burned), and market deployers. The docs name the destinations but no percentages; a CoinDesk report (June 2026) put roughly 99% into buybacks. HLP's own result is not a fee share but a trading P&amp;L, which can be negative.</figcaption>
</figure>

Using the buyback-yield formula from [[value-accrual]] and CoinGecko's market cap of about $20.7B (222.4M HYPE circulating) on 2026-09-27:

$$
y = \frac{R \times s}{\mathrm{MC}} \approx \frac{\$883\text{M} \times 0.99}{\$20.7\text{B}} \approx 4.2\%
$$

where \(R\) is annual fee revenue (the last 30 days annualized: \(72.6\text{M} \times 365/30 \approx \$883\text{M}\)), \(s\) the share spent on buybacks (0.99, a secondary-source figure), and \(\mathrm{MC}\) the market cap of the circulating supply. [[value-accrual]] used DefiLlama's trailing-year buybacks instead (about $688M) and got about 3.3%; measured against the fully diluted value of about $88.9B, both estimates fall to roughly 0.8–1.0%. The window and the denominator decide the answer. Two more caveats: fees swing with trading volume, and burning only helps holders if emissions do not add tokens faster — the API still shows 411.2M HYPE reserved for future emissions.

**Staking.** Delegators lock HYPE for a day and wait **7 days** to unstake; there is **no automatic slashing** (misbehaving validators can be jailed). Rewards scale like Ethereum's ([[staking-economics]]), inversely with the square root of total stake: about 2.37% a year at 400M staked, so \(2.37\% \times \sqrt{400 / 441.3} \approx 2.26\%\) at the 441.3M staked in September 2026. US ETFs have held HYPE since May 2026: 21Shares THYP (05-12), Bitwise BHYP (05-15), and Grayscale's HYPG (06-03), which stakes its HYPE ([[institutions]]).

### ⑥ Builders and dollars: HIPs, USDC, and USDH

Hyperliquid improvement proposals (HIPs) opened the exchange to other builders:

- **HIP-1** — a native spot-token standard with capped supply. A ticker is sold in a **31-hour Dutch auction** that bottoms out at 500 HYPE.
- **HIP-2** — "Hyperliquidity": an operator-less on-chain market maker that keeps a 0.3% spread on a new spot/USDC pair, refreshed every 3 seconds.
- **HIP-3** — builder-deployed perpetuals, live since **2025-10-13**. A deployer stakes **500,000 HYPE for at least 183 days**, slashable by validator vote, and runs its own "perp dex" with its own oracle and collateral, setting its own fee share (the docs allow 0–300%). A "growth mode" (November 2025) cut fees by 90% or more for new markets. HIP-3 open interest reached $1.2B on 2026-03-10, led by oil and equity-index perps. On 2026-09-27 there were **10 HIP-3 dexes**, and one of them, `xyz` (TSLA, NVDA, GOLD, and more), held about **$3.85B of the ~$3.93B** HIP-3 open interest. Ventuals shut its OpenAI and Anthropic pre-IPO perps on 2026-06-15 and settled positions.
- **HIP-4** — outcome markets: fully collateralized, bounded contracts with no leverage and no liquidation; the first is a daily BTC binary ([[prediction-markets]]).

> [!WARN] A HIP-3 market is only as good as its deployer
> Each HIP-3 dex chooses its own oracle, collateral, and fees. The deployer's 500,000 staked HYPE can be slashed by a validator vote, but nothing in the protocol automatically makes traders whole if the deployer's oracle is wrong or the market is closed: when Ventuals shut its OpenAI and Anthropic pre-IPO perps on 2026-06-15, the positions were simply settled. For a company that is not yet listed there is no public spot price at all — the oracle *is* the deployer's judgment. Before trading a builder-deployed market, ask who sets its price and who can close it.

**Dollars.** Native USDC arrives through Circle's CCTP; the legacy Arbitrum bridge now holds less than 10%. On 2026-09-27 about **$7.56 billion of USDC** sat on Hyperliquid, about 9.9% of all USDC. According to a JPMorgan note (July 2026), Coinbase passes 90% of the reserve income on that USDC to Hyperliquid. The chain also tried a home-grown dollar: in the **USDH** vote of 2025-09-14, validators picked Native Markets (about 70%) over Paxos (about 20%), Ethena, Frax, Sky, and Agora, with Stripe's Bridge as issuer. USDH peaked at about **$106M** (2026-05-08) and stood at about **$7.6M** on 2026-09-27; the reasons for the decline are not documented. The newer "aligned quote assets" design asks stablecoin issuers to share about 90% of reserve yield with the protocol (paid to the Assistance Fund) and to stake 500k HYPE.

### ⑦ Validators, criticisms, and competition

**The validator set.** The active set is the top 27 validators by stake; each needs a **10,000 HYPE self-stake locked for a year**. On 2026-09-27, 35 validators were registered, 27 active, with about **441.3M HYPE** staked. The five **Hyper Foundation** validators held about **211.6M — about 48%**. Since HyperBFT needs more than two-thirds of stake to sign a block:

$$
\frac{211.6}{441.3} \approx 0.48 > \frac{1}{3} \quad\Longrightarrow\quad \text{others} \le 52\% < \tfrac{2}{3}
$$

where the first inequality compares the Foundation's share with one-third, and the conclusion is that, without it, no block can be finalized. The **Nakamoto coefficient** (the fewest entities able to halt the chain) is therefore 1. Compare the payment chains: halting the XRPL's default list takes 8 of 35 validators ([[xrp-ledger]]); stalling TRON's solidification takes 9 of 27 Super Representatives, if they are independent ([[tron]]).

**The critiques, and the defense.** *Critics:* nearly half the stake is Foundation-run; validators in the delegation program must pass KYC/KYB; there is no automatic slashing; validators have delisted a market by decision (JELLY, March 2025); Lazarus-linked (North Korean) wallets sold more than $30M of BTC on Hyperliquid in the three weeks to 2026-08-31, and Bitwise's ETF filing lists sanctions exposure as a risk; and on 2026-09-16 US prosecutors in New York charged two Robinhood engineers with trading Hyperliquid perps ahead of Robinhood listings. *Defenders:* no venture-capital insiders; fees flow to buybacks and to the community vault; and every order, liquidation, and validator vote is on-chain — the same transparency that makes such trades traceable.

**The US door.** On 2026-08-19 President Trump said the CFTC is working to bring Hyperliquid to the US "in fully compliant and legal fashion" — a statement, not an approval. On 2026-09-16 Payward (Kraken's parent) announced a plan to offer HIP-3 perps to US clients through regulated intermediaries, pending approval ([[regulation]]).

**Competition.** Hyperliquid held about 70% or more of on-chain perp volume in early 2025, fell to about 38% in September 2025 as Aster and Lighter ran incentive programs, led again by January 2026 (week to 2026-01-19: $40.7B against Aster's $31.7B and Lighter's $25.3B), and had about **58%** in the 30 days to 2026-08-28. Scale: more than $5 trillion of all-time perp volume, $205 billion in the 30 days to 2026-08-31, and a record **$14.3 billion** of open interest on 2026-09-08. Yet across *all* venues, centralized exchanges still dominate: Hyperliquid had about **9% of global perp open interest** in September 2026. Rivals include Aster, Lighter (a ZK order-book exchange whose volume dropped after its airdrop), edgeX, Variational, and Paradex.

> [!REMI] What Harbor takes from Hyperliquid
> Spot listing: HBR on HyperCore would need a HIP-1 ticker (a 31-hour Dutch auction, at least 500 HYPE) and HBR bridged over from Base; HIP-2 could then quote HBR/USDC automatically at a 0.3% spread. A perp: under HIP-3, **500,000 HYPE staked for 183 days** — out of reach for a five-person studio, and a thin HBR perp would invite exactly the squeeze of section ④. HyperEVM: a boats marketplace could read live prices through precompiles, but its gas capacity (3.5M gas/s) is below Ethereum L1's, and Harbor's players, pool, and DAO all live on Base. Remi's verdict: watch, don't move. [[choosing-a-chain]] weighs Hyperliquid next to Base and Solana.

> [!FACT] State of play, September 2026
> HyperBFT with 27 active validators (~441.3M HYPE staked, ~48% Foundation); HyperEVM live since 2025-02-18 with 1 s and 1 min blocks; hourly funding with a 4%/h cap; BTC 40× maximum leverage; HIP-3 live with 10 dexes (~$3.9B open interest); USDC ~$7.56B via CCTP (about $7.7B of stablecoins on the L1 in all); USDH ~$7.6M; about 58% of DEX perp volume but ~9% of global perp open interest; three US HYPE ETFs; US access discussed, not approved.

## @analogy
Imagine a town market where the auctioneer is not a person but a public rulebook, and every stallholder keeps a copy. Each minute, a clerk collects the slips that traders drop in the box — buy orders, sell orders, and withdrawals of old offers — and reads them out in a fixed order: first every "I withdraw my offer", then every new order. Everyone applies the same rulebook to the same slips and ends up with the same ledger of who owns what. Nobody can fake a trade, lose your deposit, or quietly let a friend go first.

The market also runs a shared stall, owned by anyone who chips in, that quotes prices and takes over the goods of traders who go bust. When even that stall cannot absorb a disaster, the rulebook forces the luckiest winners on the other side to cash out early. The market's fees buy back the market's own shares and burn them.

Where the analogy breaks: the "clerks" of this market are validators, and five of them, run by one foundation, hold nearly half the votes on which slips get read at all. Market-town rules are enforced by courts; Hyperliquid's by code — and, when code was not enough, by validators voting to shut a market. And a town market does not let outside programs (HyperEVM contracts) place orders by mail, with a built-in delay so they cannot cut the line.

## @misconceptions
- **“HyperEVM is a separate chain or an L2.”** — It shares the Hyperliquid L1's state and validators; it has its own block types (1 s and 1 min), and contracts reach HyperCore through precompiles and CoreWriter.
- **“On-chain means anyone can front-run you.”** — Inside each block Hyperliquid processes cancels before new orders, and CoreWriter orders from contracts are delayed on purpose. Ordering is a protocol rule, not an auction.
- **“Funding is paid every 8 hours, like on most exchanges.”** — Hyperliquid quotes an 8-hour rate but pays it every hour at \(F/8\), with a 4% hourly cap.
- **“ADL means everybody shares the losses.”** — Only profitable positions on the other side are closed, highest key first; accounts with no open position never pay.
- **“Hyperliquid is fully decentralized because everything is on-chain.”** — Transparency is not decentralization: about 48% of stake sits with five Foundation validators, enough to halt the chain alone, and validators have delisted a market by decision.
- **“Hyperliquid has 4 (or 16, or 21) validators and BTC trades at 50× leverage.”** — As of September 2026: 27 active validators and 40× maximum BTC leverage.

## @takeaways
- Hyperliquid is an L1 whose state *is* an exchange: HyperBFT finalizes each block; HyperCore matches orders, margins, liquidates, and pays funding natively; HyperEVM runs Solidity on the same state.
- In every block, cancels come before new orders, protecting makers from fast takers; the oracle is a stake-weighted median of validators' weighted medians of eight venues.
- Funding: \(F = P + \operatorname{clamp}(0.01\% - P, \pm 0.05\%)\) per 8 hours, paid hourly at \(F/8\) and capped at 4% an hour — about 11% a year to shorts in calm markets.
- HLP, the community vault, earns small steady spreads and absorbs rare large losses (about $4.9M of bad debt in the POPCAT squeeze); beyond it, ADL closes winners ranked by (mark/entry) × (notional/equity), a queue anyone can compute.
- Fees fund HLP, deployers, and an Assistance Fund that buys and burns HYPE — a buyback yield of about 3–4% of market cap, under 1% of FDV (September 2026); HIP-3 lets builders list perps for a 500,000-HYPE stake, and the deployer sets the oracle.
- The strongest critique is concentration: five Foundation validators hold about 48% of stake — enough to halt the chain — while Hyperliquid's share of global perp open interest is still about 9%.

## @quiz
1. In one Hyperliquid block, a market maker's cancel and a taker's buy order for the same stale quote both arrive — the taker's first. What happens?
   - [ ] The taker fills, because it arrived first
   - [x] The cancel is processed first, so the taker cannot fill against the stale quote
   - [ ] Both are rejected as conflicting
   - [ ] The validator picks whichever paid the higher priority fee
   > Within a block Hyperliquid processes non-order actions, then all cancels, then new orders. That rule, not arrival time or tips, decides the race, and it is what lets makers quote tight spreads.
2. This hour's average premium is \(P = 0.03\%\) per 8 hours. What is the 8-hour funding rate \(F\)?
   - [ ] 0.03%, because the premium passes straight through
   - [ ] 0.04%, the premium plus the interest part
   - [ ] 0.00375%, one-eighth of the premium
   - [x] 0.01%
   > \(F = 0.03\% + \operatorname{clamp}(0.01\% - 0.03\%, \pm 0.05\%) = 0.03\% - 0.02\% = 0.01\%\). Any premium between −0.04% and +0.06% gives exactly the 0.01% interest rate; one-eighth of \(F\) is then paid each hour.
3. Where does most of Hyperliquid's speed come from?
   - [x] HyperCore's native order-book operations; HyperEVM's own gas throughput (about 3.5M gas/s) is below Ethereum L1's (about 5M gas/s)
   - [ ] HyperEVM's big blocks of 30M gas every second
   - [ ] Skipping signature checks on orders
   - [ ] Sending every order through CoreWriter in parallel
   > Matching, margin, and liquidations are part of the node software, not EVM code. HyperEVM adds 3M gas per second in fast blocks plus 30M per minute in big blocks. Orders are still signed, and CoreWriter is deliberately *delayed*, not a fast path.
4. Why could the five Hyper Foundation validators, holding about 48% of stake, halt the chain on their own?
   - [ ] They hold an admin key to HyperCore
   - [ ] Any validator above 40% has a veto by rule
   - [x] HyperBFT needs more than two-thirds of stake to sign; without their 48%, at most 52% remains
   - [ ] Because Hyperliquid has no automatic slashing
   > It is quorum arithmetic, not a special power: \(0.48 > 1/3\), so the rest cannot reach \(2/3\). No slashing matters for punishment after the fact, not for whether they can halt.
5. Where do Hyperliquid's trading fees go, according to its docs?
   - [ ] To the venture investors of Hyperliquid Labs
   - [x] To the community: HLP, market deployers, and the Assistance Fund, which buys HYPE that is burned
   - [ ] To validators as block rewards
   - [ ] They are burned directly as USDC
   > The docs say fees go "entirely… to the community". Hyperliquid Labs reports no external capital, and validators are paid through staking rewards, not trading fees. The ~99% buyback share is a secondary-source figure.
6. Which statement about HyperEVM is correct?
   - [ ] It is an optimistic rollup that settles to Ethereum
   - [ ] It is a separate chain linked to HyperCore by a multisig bridge
   - [ ] EVM contracts can place orders that execute before HyperCore orders in the same block
   - [x] It shares state with HyperCore; contracts read the book through precompiles and send orders through CoreWriter, with a deliberate delay
   > The docs say HyperEVM "is not a separate chain". Read precompiles expose Core state; CoreWriter forwards orders a few seconds later on purpose, precisely so contracts cannot jump ahead of Core orders.

## @further
- [Hyperliquid docs: About Hyperliquid](https://hyperliquid.gitbook.io/hyperliquid-docs/about-hyperliquid) — HyperBFT, HyperCore, and HyperEVM from the source.
- [Hyperliquid docs: Order book](https://hyperliquid.gitbook.io/hyperliquid-docs/hypercore/order-book) — price-time priority and the in-block ordering rule.
- [Hyperliquid docs: Funding](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding) — the premium, the clamp, and hourly payments.
- [Hyperliquid docs: Liquidations](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations) — the book, the liquidator vault, and ADL.
- [Hyperliquid docs: Interacting with HyperCore](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/hyperevm/interacting-with-hypercore) — precompiles and CoreWriter.
- [Hyperliquid docs: HIP-3 builder-deployed perpetuals](https://hyperliquid.gitbook.io/hyperliquid-docs/hyperliquid-improvement-proposals-hips/hip-3-builder-deployed-perpetuals) — the 500k-HYPE stake and what deployers control.
- [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) — the sister course on perps, funding, and hedging in depth.

## @next
Every venue in this stage leaned on outside prices: the XRPL's path-finding, TRON's dollar, Hyperliquid's oracle of eight exchanges. The next lesson is about the network whose whole business is bringing such data on-chain — and moving messages between chains. How do many independent nodes agree on one price, and what does it cost to corrupt them? [[chainlink]] answers.
