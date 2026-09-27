---
id: lp-economics
prereqs: amm, concentrated-liquidity
demo: lp-economics
---

# LP Economics: Fees, Impermanent Loss & LVR

## @hook
Harbor's launch pool earns 0.30% on every trade, and a dashboard happily turns that into a "fee APR". Yet the same pool can lose money every day it is open. An LP's result is fees minus what arbitrageurs take from stale prices, and only the first number ever shows up on a dashboard.

## @bridge
[[lending]] priced the treasury's loan; now we turn to the other half of Harbor's DeFi footprint, its pool. In [[amm]] we built the HBR/USDC launch pool (5,000,000 HBR + 100,000 USDC, 0.30% fee) and saw that arbitrageurs keep its price in line with the outside world. [[concentrated-liquidity]] let an LP pick a price range. This lesson asks who pays whom when the price moves: when does providing liquidity make money, and where does the difference go? It builds Idea ④ — incentives: traders pay the LP, and the LP pays the arbitrageur.

## @intuition
Start with numbers. The pool quotes HBR at \(100{,}000 / 5{,}000{,}000 = \$0.02\) and is worth $200,000. Now suppose HBR's price everywhere else doubles to $0.04 (illustrative: a good week for Harbor). The pool doesn't read the news. It keeps quoting $0.02 until someone trades with it, and the first people to trade are **arbitrageurs**: they buy HBR from the pool, cheaply, and sell it elsewhere at $0.04. They keep buying until the pool's price is $0.04 too.

When they stop, the pool holds 3,535,534 HBR and 141,421 USDC, worth \(3{,}535{,}534 \times 0.04 + 141{,}421 = \$282{,}843\). Had Harbor simply kept the original 5,000,000 HBR and 100,000 USDC in a wallet, they would be worth \(5{,}000{,}000 \times 0.04 + 100{,}000 = \$300{,}000\). The LP is **$17,157 behind** (5.72%) — the famous **impermanent loss**.

Where did the $17,157 go? To the arbitrageurs. On the way from $0.02 to $0.04 the pool sold HBR at every price in between, always a moment late, to traders who already knew the new price. On the way down it does the mirror image: it buys HBR a moment too late, from traders who know the price has fallen. **An AMM is a market maker that never updates its own quote; the first person who knows better trades against it.**

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="Value of the Harbor LP position vs simply holding, as a function of the HBR price">
<defs><marker id="lp-economics-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="60" y1="250" x2="620" y2="250" class="fx-axis" marker-end="url(#lp-economics-ah)"/>
<line x1="60" y1="250" x2="60" y2="18" class="fx-axis" marker-end="url(#lp-economics-ah)"/>
<line x1="60" y1="195" x2="600" y2="30" class="fx-line-muted fx-dash"/>
<polyline points="60,250 61.4,240.3 65.6,230.6 71.3,222.4 82.5,211.1 93.8,202.3 105,195 150,172.2 195,154.7 240,140 285,127 330,115.3 375,104.5 420,94.4 465,85 510,76.1 555,67.6 600,59.5" class="fx-line-hl" fill="none"/>
<circle cx="240" cy="140" r="5" class="fx-fill-orange"/>
<text x="248" y="160" class="fx-t-sm">start: $0.02, $200,000</text>
<line x1="420" y1="85" x2="420" y2="94.4" class="fx-line-bad"/>
<circle cx="420" cy="85" r="4" class="fx-fill-muted"/>
<circle cx="420" cy="94.4" r="4" class="fx-fill-orange"/>
<text x="380" y="122" class="fx-t-bad">$0.04: LP $282,843, HODL $300,000</text>
<text x="380" y="138" class="fx-t-bad">IL = −5.72%</text>
<line x1="150" y1="167.5" x2="150" y2="172.2" class="fx-line-bad"/>
<text x="120" y="205" class="fx-t-bad">$0.01: −5.72% too</text>
<text x="300" y="70" class="fx-t-sm">HODL (straight line)</text>
<text x="560" y="90" class="fx-t-hl">LP = 2√(kP)</text>
<text x="600" y="285" text-anchor="end" class="fx-t-sm">HBR price (USDC)</text>
<text x="105" y="268" text-anchor="middle" class="fx-t-sm">0.005</text>
<text x="240" y="268" text-anchor="middle" class="fx-t-sm">0.02</text>
<text x="420" y="268" text-anchor="middle" class="fx-t-sm">0.04</text>
<text x="600" y="268" text-anchor="middle" class="fx-t-sm">0.06</text>
<text x="66" y="24" class="fx-t-sm">value (USD)</text>
</svg>
<figcaption>Figure 1 · The LP's value (blue curve, \(2\sqrt{kP}\)) touches the HODL line at the starting price and lies below it everywhere else. The gap is impermanent loss. It is the same 5.72% whether HBR doubles or halves: the LP is always "sold too early on the way up, bought too early on the way down".</figcaption>
</figure>

So an LP runs a small business with two lines in its books:

- **Income:** every trade pays the 0.30% fee into the pool.
- **Cost:** every time the outside price moves, arbitrageurs trade against the pool's stale price and keep the difference.

Whether liquidity provision pays depends on which line is bigger. Play with the first line, impermanent loss, before we measure the second:

::demo[lp-economics-il]

> [!THINK] HBR doubles to $0.04 and, a month later, falls back to exactly $0.02. How much has the LP lost, compared with holding?
> Predict before you open the answer.
> ---
> Impermanent loss is back to zero: at the starting price the pool holds exactly what it started with, apart from the fees it collected. But the arbitrageurs who bought HBR from the pool on the way up and sold it back on the way down kept their profits, and nothing refunds them. The fees they paid stay with the LP; their profit is gone for good. That permanent part is called **LVR**, and it is the real cost of being an LP.

> [!REMI] Is the pool making money?
> The 5,000,000 HBR and 100,000 USDC in the pool are Harbor's 5% liquidity allocation. On a good day about $20,000 of HBR changes hands, 10% of the pool, so the fee line reads \(0.003 \times 20{,}000 = \$60\) a day and the dashboard shows a fee APR of \(0.003 \times 0.10 \times 365 = 10.95\%\). Remi asks the obvious question: "Are we earning 11%?" Sam, who is thinking of adding liquidity too, asks the better one: "11% minus what?"

We'll take it in five parts:

- ① Impermanent loss, derived
- ② LVR: the cost of quoting stale prices
- ③ Fees vs LVR: the break-even volume
- ④ Concentrated ranges, JIT liquidity and toxic flow
- ⑤ Designs that fight LVR, and the evidence (state of play, 2026)

## @mechanics

### ① Impermanent loss, derived

A constant-product pool keeps \(x \cdot y = k\) (ignoring fees). After arbitrage the pool's price \(P = y/x\) equals the outside price, so the reserves are pinned down by \(P\) alone:

$$
x = \sqrt{k/P}, \qquad y = \sqrt{kP}, \qquad V_{\text{LP}} = xP + y = 2\sqrt{kP}
$$

where \(x\) is the HBR in the pool, \(y\) the USDC, \(k\) the invariant (\(5 \times 10^{11}\) for the Harbor pool) and \(V_{\text{LP}}\) the pool's value in USDC. Holding instead keeps the starting amounts \(x_0 = \sqrt{k/P_0}\) and \(y_0 = \sqrt{kP_0}\). With the price ratio \(r = P/P_0\):

$$
\begin{aligned}
V_{\text{hold}} &= x_0 P + y_0 = \sqrt{kP_0}\,(r + 1), \qquad V_{\text{LP}} = 2\sqrt{kP_0}\,\sqrt{r} \\
\mathrm{IL}(r) &= \frac{V_{\text{LP}}}{V_{\text{hold}}} - 1 = \frac{2\sqrt{r}}{1+r} - 1
\end{aligned}
$$

Here \(\mathrm{IL}(r)\) is the LP's shortfall against holding, as a fraction; it is never positive and depends only on how far the price moved, not on the path it took.

For the Harbor pool:

| HBR price | \(r\) | IL | LP vs HODL on $200,000 |
|---|---|---|---|
| $0.025 | 1.25 | −0.62% | −$1,393 |
| $0.03 | 1.5 | −2.02% | −$5,051 |
| $0.04 | 2 | −5.72% | −$17,157 |
| $0.08 | 4 | −20.00% | −$100,000 |
| $0.10 | 5 | −25.46% | −$152,786 |
| $0.01 | 0.5 | −5.72% | −$8,579 |

For \(r = 2\): \(2\sqrt{2}/3 - 1 = 0.94281 - 1 = -5.72\%\). A halving gives the same percentage, \(2\sqrt{0.5}/1.5 - 1 = -5.72\%\), on a smaller HODL value ($150,000).

Three properties to keep. **Symmetry:** \(\mathrm{IL}(r) = \mathrm{IL}(1/r)\), so direction doesn't matter, only distance. **Convexity:** small moves cost little (1.25× costs 0.62%), big moves a lot (5× costs 25%). **"Impermanent":** if the price comes back, \(r = 1\) and the loss vanishes, which is why the name is misleading. IL compares two endpoints and ignores what happened in between. The next measure doesn't.

### ② LVR: the cost of quoting stale prices

Holding is a poor yardstick for an LP, because holding carries more HBR price risk than the pool does. A fairer benchmark is a **rebalancing portfolio**: at every moment it holds exactly what the pool holds, but whenever it needs to change its holdings it trades at the *market* price, like a professional market maker who re-hedges on an exchange. The pool makes the same trades at *stale* prices. The difference between the two is **loss-versus-rebalancing (LVR)**, defined by Milionis, Moallemi, Roughgarden and Zhang (2022). For a constant-product pool it has a closed form:

$$
\frac{d\,\mathrm{LVR}}{dt} = \frac{\sigma^2}{8}\,V
$$

where \(\sigma\) is the asset's annualised volatility, \(V\) the pool's value and \(t\) measured in years. Where the \(\tfrac18\) comes from: the general LVR rate is \(\tfrac12\sigma^2P^2\,|x'(P)|\), how fast the pool must sell as the price rises, times the variance of the price; for \(x = \sqrt{k/P}\) that is

$$
\tfrac12\sigma^2P^2 \cdot \tfrac12\sqrt{k}\,P^{-3/2} = \tfrac{\sigma^2}{4}\sqrt{kP} = \tfrac{\sigma^2}{8} \cdot 2\sqrt{kP} = \tfrac{\sigma^2}{8}\,V
$$

> [!EXAMPLE] LVR on the Harbor pool
> Take an illustrative volatility for a small game token of \(\sigma = 100\%\) a year. Then \(\sigma^2/8 = 1/8 = 12.5\%\) of pool value per year: \(0.125 \times 200{,}000 = \$25{,}000\) a year, about $68 a day, flowing to arbitrageurs whatever the price's direction. For a calmer asset with \(\sigma = 50\%\): \(0.25/8 = 3.125\%\) a year. A useful daily version: at 5% daily volatility, \(0.05^2/8 = 3.125\) basis points of pool value per day, about 11% a year.

LVR differs from IL in the ways that matter. It is **path-dependent**: a price that zig-zags and ends where it started produces zero IL but plenty of LVR. It is **permanent**: nothing refunds it. It **scales with \(\sigma^2\)**: double the volatility, quadruple the cost. And it has an owner: LVR is, trade for trade, the arbitrageurs' profit (plus the fees they pay back into the pool). In a public mempool those arbitrageurs then compete for the right to go first, which moves much of the money on to block builders and validators — the subject of [[mev]].

The rebalancing portfolio also splits an LP's result cleanly into three parts:

$$
\Delta V_{\text{LP}} = \underbrace{\Delta R}_{\text{market exposure}} + \underbrace{\text{fees}}_{\text{income}} - \underbrace{\mathrm{LVR}}_{\text{cost}}
$$

where \(\Delta R\) is the rebalancing portfolio's gain or loss — pure exposure to the HBR price, which an LP could hedge away by shorting HBR. What is left, fees minus LVR, is the actual business of market making. For the Harbor pool at \(\sigma = 100\%\) and $20,000 of daily volume, the last two terms are about \(0.1095 \times 200{,}000 = +\$21{,}900\) and \(-0.125 \times 200{,}000 = -\$25{,}000\) a year, whatever \(\Delta R\) turns out to be. The LVR paper reports that more than 99.991% of the variance of LP returns in its sample is market exposure: day to day an LP's statement is dominated by the price, while the slow leak underneath is fees minus LVR.

An options trader would recognize the formula. The LP's value \(V(P) = 2\sqrt{kP}\) is concave in the price: its gamma is \(V''(P) = -\tfrac12\sqrt{k}\,P^{-3/2}\). A position that is short gamma pays \(\tfrac12\sigma^2P^2|V''|\) per unit of time to stay hedged, the same term that balances theta in the Black-Scholes equation, and \(\tfrac12\sigma^2P^2 \cdot \tfrac12\sqrt{k}P^{-3/2} = \tfrac{\sigma^2}{8}V\). **LVR is the theta of a short-volatility position**: an LP sells volatility and collects fees as the premium. The sister course [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) teaches gamma and theta in depth.

### ③ Fees vs LVR: the break-even volume

Fee income per year is the fee rate times the volume that passes through, relative to the pool's size:

$$
\text{fee APR} = f \times \frac{V_{\text{day}}}{\text{TVL}} \times 365, \qquad \text{net APR} \approx \text{fee APR} - \frac{\sigma^2}{8}
$$

where \(f\) is the fee (0.003 for 0.30%), \(V_{\text{day}}\) the daily trading volume and TVL the pool's value. Setting the two equal gives the volume a pool needs just to stand still:

$$
\frac{V_{\text{day}}}{\text{TVL}}\bigg|_{\text{break-even}} = \frac{\sigma^2}{8 \times 365 \times f}
$$

> [!EXAMPLE] Remi's 10.95% fee APR, net
> Harbor pool, \(f = 0.003\), \(\sigma = 100\%\), volume $20,000 a day (10% of TVL): fee APR \(= 0.003 \times 0.10 \times 365 = 10.95\%\); LVR \(= 12.5\%\); net \(\approx -1.55\%\) a year. Break-even volume \(= 1^2 / (8 \times 365 \times 0.003) = 1/8.76 \approx 11.4\%\) of TVL, about $22,800 a day. For comparison, the a16z write-up of the LVR paper finds that a 30-basis-point pool on an asset with 5% daily volatility breaks even at daily volume of about 10.4% of TVL.

<figure>
<svg viewBox="0 0 640 270" role="img" aria-label="Fee APR grows linearly with volume; LVR is flat; the crossing point is the break-even volume">
<defs><marker id="lp-economics-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="267.6" y="30" width="322.4" height="128.6" class="fx-area-ok"/>
<line x1="70" y1="230" x2="610" y2="230" class="fx-axis" marker-end="url(#lp-economics-ah2)"/>
<line x1="70" y1="230" x2="70" y2="20" class="fx-axis" marker-end="url(#lp-economics-ah2)"/>
<line x1="70" y1="230" x2="590" y2="42.3" class="fx-line-ok"/>
<line x1="70" y1="230" x2="590" y2="198.7" class="fx-line-ok fx-dash"/>
<line x1="70" y1="158.6" x2="590" y2="158.6" class="fx-line-bad"/>
<line x1="70" y1="212.1" x2="590" y2="212.1" class="fx-line-bad fx-dash"/>
<circle cx="267.6" cy="158.6" r="5" class="fx-fill-red"/>
<circle cx="119.4" cy="212.1" r="4" class="fx-fill-red"/>
<circle cx="366.4" cy="212.1" r="4" class="fx-fill-red"/>
<text x="470" y="122" class="fx-t-ok">fee APR, 0.30% tier</text>
<text x="440" y="190" class="fx-t-ok">fee APR, 0.05% tier</text>
<text x="600" y="152" text-anchor="end" class="fx-t-bad">LVR at σ = 100%: 12.5%</text>
<text x="600" y="225" text-anchor="end" class="fx-t-bad">LVR at σ = 50%: 3.1%</text>
<text x="275" y="176" class="fx-t-b">11.4% a day</text>
<text x="100" y="204" class="fx-t-sm">2.85%</text>
<text x="372" y="227" class="fx-t-sm">17.1%</text>
<text x="290" y="48" class="fx-t-ok">profit zone (σ = 100%)</text>
<text x="610" y="252" text-anchor="end" class="fx-t-sm">daily volume ÷ TVL (0 → 30%)</text>
<text x="78" y="22" class="fx-t-sm">APR</text>
</svg>
<figcaption>Figure 2 · Fees grow in a straight line with volume; LVR doesn't depend on volume at all, only on \(\sigma^2\). Each red dot is a break-even point. A 0.30% pool on a \(\sigma = 100\%\) asset needs 11.4% of its TVL traded every day; a 0.05% pool on a \(\sigma = 50\%\) asset needs 17.1%.</figcaption>
</figure>

Move the sliders and watch the crossing point jump:

::demo[lp-economics-breakeven]

The formula explains the fee tiers you met in [[concentrated-liquidity]]. Stablecoin pairs have tiny \(\sigma\), so 0.01–0.05% fees and enormous volume work. A volatile small-cap needs 0.30–1%, because its LVR is high and its volume is usually thin.

> [!WARN] A dashboard's fee APR is half an income statement
> "Fee APR" is usually last 24 hours of fees × 365 ÷ TVL. It shows the income line only, it annualises one lucky day, and it ignores LVR entirely. A pool can show 30% fee APR and still lose money against a hedged benchmark if its volatility is high enough. When you can't see who is paying you or why, assume the other side knows something you don't.

### ④ Concentrated ranges, JIT liquidity and toxic flow

**Ranges multiply everything.** A v3 position on \([P_a, P_b]\) behaves, inside its range, exactly like a full-range position with liquidity \(L\). Its dollar shortfall against holding is

$$
V_{\text{LP}} - V_{\text{hold}} = -\frac{L\,(\sqrt{P} - \sqrt{P_0})^2}{\sqrt{P_0}}
$$

where \(L\) is the position's liquidity, \(P_0\) the starting price and \(P\) the current one (both inside the range). Check it on the full-range pool, whose liquidity is \(L = \sqrt{k} = 707{,}107\): from $0.02 to $0.04, \(707{,}107 \times (0.2 - 0.1414)^2 / 0.1414 = \$17{,}157\), the impermanent loss from the intuition. The same \(L\) earns the same fees and pays the same LVR, since both are proportional to \(L\). Concentrating a deposit into a narrow range buys more \(L\) per dollar, by the capital-efficiency factor \(E\), so fees, IL and LVR per dollar all grow by the same factor \(E\).

> [!REMI] Sam's range position
> Sam considers putting money into the range $0.01–$0.04 instead of the full curve. The engine (`v3Position`) gives a capital efficiency of \(E = 3.41\). If HBR goes to $0.03, the range position is 6.90% behind holding versus 2.02% for full range (\(2.02\% \times 3.41 \approx 6.90\%\)); at $0.04, the top of the range, 19.53% versus 5.72%. Above $0.04 the position is entirely USDC, earns no fees, and falls further behind as HBR keeps rising. A narrow range ($0.016–$0.025, \(E = 9.47\)) loses 5.87% after a mere 25% move. More fees per dollar come with more IL and LVR per dollar, not instead of them.

**JIT liquidity.** Because a range can be as narrow as one tick, a searcher who sees a large swap waiting in the public mempool can add a huge position just around the current price in the same block, immediately before the swap, collect most of its fee, and remove the position right after. Passive LPs see their share of that trade's fee shrink. JIT providers carry almost no price risk because they hold the position for one block. (We describe the mechanism only; reliable 2026 statistics on how common it is aren't available.)

**Toxic and uninformed flow.** Trades differ in how much they know. An arbitrageur trades only when the pool's price is stale, and always in the direction that hurts the LP: that flow is **toxic**. A player swapping USDC for HBR to buy a boat pass knows nothing about where HBR goes next: that **uninformed** flow pays the fee and, on average, costs the LP nothing. An LP's economics depend on the mix, so routing matters: whoever controls where uninformed orders go (wallets, aggregators, intent protocols in [[intents]]) decides which pools get the good flow.

### ⑤ Designs that fight LVR, and the evidence

**The evidence.** Loesch and co-authors studied 17 Uniswap v3 pools holding 43% of v3's TVL from May 5 to September 20, 2021. LPs earned $199.3M in fees but suffered $260.1M of impermanent loss, leaving them $60.8M worse off than holding, and 49.5% of individual LPs lost money on net. Fees are visible; the loss is not. That gap is why LP returns are an active research topic, and why protocols now try to hand some of the arbitrage profit back.

**Designs.** Three families, each attacking a different term:

- **Charge arbitrageurs more.** Uniswap v4 lets a pool's hook change the fee dynamically, for example raising it when volatility rises, so that more of the LVR comes back as fees.
- **Sell the rebalancing rights.** CoW AMM, on Balancer, lets solvers compete in batch auctions to rebalance the pool; the competition passes the arbitrage surplus to the LPs instead of to the fastest searcher. Uniswap's governance approved "protocol fee discount auctions" in its UNIfication package (voted December 2025), in which searchers bid for the right to swap without the protocol fee, so some of that value is captured by the protocol.
- **Change the exposure.** Yield Basis runs a 2× leveraged position in Curve's BTC/ETH pools so that the LP share tracks the asset one-for-one, aiming to remove IL while keeping fees; its TVL peaked at $247M (January 15, 2026) and was $138M in late September 2026.

> [!FACT] State of play, as of September 2026
> Uniswap v4 overtook v3 in monthly volume in April–May 2026; over the 30 days to September 27, 2026, v3 did $47.2B and v4 $42.5B. Total Uniswap TVL was $4.0B, against a $10.24B peak in May 2021; Curve's was $1.42B, against $24.3B in January 2022. Since Uniswap's fee switch (executed December 28, 2025), a v2 pool with the protocol fee on splits its 0.30% into 0.25% for LPs and 0.05% for the protocol. DEXs handled a record 25.88% of spot trading volume in September 2026 (month to date).

In the main demo below, the price path is random and the LP faces both kinds of trader for a year. Watch the three lines: LP, HODL and the rebalancing benchmark. The LVR the simulation measures (arbitrage profit plus the fees arbitrageurs pay) lands within a percent or two of \(\int \tfrac{\sigma^2}{8}V\,dt\) along the path, which is the formula at work.

## @analogy
Picture a fruit stall on a busy street. The stallholder never checks the wholesale market. Instead, the price card updates itself by a rule: every apple sold raises the price a little, every apple bought back lowers it (the curve). Commuters stop by all day, buy a few apples and drop a small tip in a jar each time (the fee). They don't care what apples cost at the wholesale market; they just want an apple.

Down the road is a wholesaler who hears the moment apple prices jump. They rush to the stall and buy apples at the old card price until the card catches up, then sell them at the new market price. When prices crash they do the reverse, selling apples to the stall before the card drops. The tip jar is the LP's income; the wholesaler's profit is the LVR. On calm days with a crowd of commuters, the jar wins. On days when prices swing wildly and few commuters come, the wholesaler empties the stall.

Impermanent loss is a different comparison: what the stall's stock is worth compared with keeping the original apples and cash at home. If the market price comes back to where it started, that comparison evens out; the wholesaler's profits never come back.

Where the analogy breaks: the wholesaler isn't a thief. Without them the card would never show the right price, and the commuters would be overcharged or undercharged forever. On a blockchain the right to be the first wholesaler is itself auctioned off every block, and some new stalls now run that auction themselves and keep the proceeds.

## @misconceptions
- **"Impermanent loss is only real if you withdraw."** — The shortfall against holding exists at every moment and is part of your position's value. What is truly permanent is LVR: even if the price returns and IL goes to zero, the arbitrageurs' profits are not refunded.
- **"The fee APR on the dashboard is my return."** — It is gross income, often one day annualised. Subtract LVR (about \(\sigma^2/8\) a year) and account for your exposure to the token before calling anything a return.
- **"I only lose if the price falls."** — IL is symmetric: a doubling and a halving cost the same 5.72%. LVR doesn't care about direction either; it grows with volatility.
- **"A narrower range is strictly better because it earns more fees."** — Per dollar, a range multiplies fees, IL and LVR by the same capital-efficiency factor, and outside the range it earns nothing while sitting entirely in the losing token.
- **"Arbitrageurs are attackers stealing from LPs."** — They are the mechanism that keeps the pool's price right. The design question is how much the pool pays them, and newer designs auction that right or raise fees when they trade.

## @takeaways
- An LP's result is market exposure plus fees minus LVR; only fees minus LVR is the business of providing liquidity.
- \(\mathrm{IL}(r) = 2\sqrt{r}/(1+r) - 1\) compares with holding: symmetric, convex and zero if the price returns.
- LVR \(= \tfrac{\sigma^2}{8}V\) per year is path-dependent and permanent; it is what arbitrageurs earn from stale quotes.
- A pool breaks even when daily volume reaches \(\sigma^2/(8 \times 365 \times f)\) of TVL; doubling volatility quadruples that bar.
- Concentrated ranges multiply fees, IL and LVR per dollar by the capital efficiency; dynamic fees, batch-auction AMMs and rebalancing auctions try to give LVR back to LPs.

## @quiz
1. HBR rises from $0.02 to $0.04 and later falls back to exactly $0.02. What best describes a full-range LP's position against holding?
   - [ ] It has permanently lost 5.72%, the IL at the peak
   - [x] Impermanent loss is back to zero, but the arbitrageurs' profits on the way up and down are gone for good; the LP kept only the fees
   - [ ] It is ahead, because the price round trip earned it fees and nothing else changed
   - [ ] It has lost exactly twice the IL of a doubling, one for each direction
   > At \(r = 1\) the pool holds its original amounts, so IL is zero. But each stale-price trade along the path transferred value to arbitrageurs (LVR), and only the fees they paid came back. That is why LVR, not IL, is the LP's true cost.
2. A pool has \(\sigma = 100\%\), a 0.30% fee and daily volume equal to 10% of its TVL. Roughly what is its net APR against the rebalancing benchmark?
   - [ ] +10.95%, the fee APR
   - [ ] +23.45%, fees plus LVR
   - [x] About −1.6%: 10.95% of fees minus 12.5% of LVR
   - [ ] −12.5%, because fees don't count against LVR
   > Fee APR \(= 0.003 \times 0.10 \times 365 = 10.95\%\); LVR \(= \sigma^2/8 = 12.5\%\). The difference is about −1.55%. The dashboard would show only the first number.
3. Volatility doubles from 50% to 100% a year. What happens to the daily volume a 0.30% pool needs to break even?
   - [ ] It stays the same, since the fee hasn't changed
   - [ ] It doubles
   - [x] It quadruples, because LVR grows with \(\sigma^2\)
   - [ ] It halves, because more volatility brings more trading
   > Break-even volume \(= \sigma^2/(8 \times 365 \times f)\): from 2.85% to 11.4% of TVL per day. Volatility may bring more volume, but the bar rises with its square.
4. Sam puts money into the range $0.01–$0.04 (capital efficiency 3.41) instead of the full range. HBR goes to $0.04. How does Sam's position compare with holding?
   - [ ] About −5.7%, the same as full range
   - [x] About −19.5%, roughly 3.41 times the full-range loss
   - [ ] About −1.7%, because a range reduces IL
   - [ ] Exactly 0%, because $0.04 is inside the range
   > Inside its range a v3 position behaves like a full-range one with \(E\) times more liquidity per dollar, so its IL per dollar is about \(E\) times larger: \(5.72\% \times 3.41 \approx 19.5\%\). The extra fees come at exactly this price.
5. Which kind of trade is "toxic" flow for an LP?
   - [ ] A player buying HBR to pay for a boat pass
   - [ ] A large order split into many small swaps
   - [ ] Any trade that pays the 0.30% fee
   - [x] An arbitrage trade that arrives right after the outside price has moved
   > Toxic flow trades only when the pool's quote is stale, and always in the direction that hurts the LP. Uninformed flow, like the player's purchase, pays the fee without systematically knowing where the price goes next.
6. Which design tackles LVR itself rather than just adding income?
   - [ ] Paying LPs extra token emissions
   - [ ] Showing the fee APR more prominently
   - [x] Auctioning the right to rebalance the pool, as CoW AMM's batch auctions do, so the arbitrage surplus goes to the LPs
   - [ ] Lowering the fee tier to attract more volume
   > Emissions and dashboards change nothing about who captures the stale-price profit. A rebalancing auction makes arbitrageurs compete, handing the surplus to the pool; dynamic fees work in a similar direction.

## @further
- [Milionis, Moallemi, Roughgarden, Zhang: Automated Market Making and Loss-Versus-Rebalancing](https://arxiv.org/abs/2208.06046) — the paper that defines LVR and derives \(\sigma^2/8\).
- [a16z crypto: LVR, quantifying the cost of providing liquidity](https://a16zcrypto.com/posts/article/lvr-quantifying-the-cost-of-providing-liquidity-to-automated-market-makers/) — the plain-language version with the break-even volume.
- [Loesch et al.: Impermanent Loss in Uniswap v3](https://arxiv.org/abs/2111.09192) — the empirical study behind "fees $199.3M, IL $260.1M".
- [CoW AMM](https://cow.fi/cow-amm) — a batch-auction AMM designed to protect LPs from LVR.
- [Uniswap: the UNIfication proposal](https://blog.uniswap.org/unification) — the fee switch and the protocol fee discount auctions.
- [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) — gamma, theta and why an LP is short volatility.

## @next
An LP sells volatility and pays for it in LVR. Traders who want to *buy* price exposure with leverage go elsewhere: to perpetual futures, where the counterparty may be another pool of LPs. How does a contract with no expiry stay tied to the spot price, and who pays when a leveraged trader can't? [[perps]] follows the money.
