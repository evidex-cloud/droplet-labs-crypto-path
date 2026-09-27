---
id: perps
prereqs: lending, oracles, lp-economics
demo: perps
---

# On-chain Perpetuals: Funding, Leverage & Liquidation

## @hook
A perpetual future lets Sam bet on ETH with ten times leverage and no expiry date. Two small mechanisms carry the whole design: funding, a payment every hour that drags the contract back toward the spot price, and liquidation, which closes a position before its losses outrun its margin. When liquidation is too slow, someone else pays.

## @bridge
In [[lending]] Harbor's treasury borrowed 15,000 USDC against 10 ETH and met health factors and liquidations; in [[oracles]] we saw how a price reaches a contract; [[lp-economics]] showed that an LP sells volatility to traders. A perpetual future is the other side of that trade: price exposure with leverage, but without borrowing the asset or ever settling. This lesson builds Idea ④ — incentives: funding pays whoever balances the market, and liquidators are paid to close losing positions. It leans on Idea ② — verification: one oracle price decides who is solvent.

## @intuition
Sam thinks ETH will rise and has 270 USDC to bet with. One ETH costs $2,700 (illustrative). There are two ways to get the exposure of a whole ETH.

The slow way is [[lending]]: deposit collateral, borrow USDC, buy ETH, and watch a health factor. The fast way is a **perpetual future**, or **perp**: a contract between a long and a short in which nothing is ever delivered. For every dollar ETH rises, the long receives a dollar per ETH of position from the short; for every dollar it falls, the long pays. Sam opens a 1-ETH long with 270 USDC of **margin**, which is 10× leverage: a 1% move in ETH is a 10% move in Sam's margin.

A futures contract that expires is pulled to the spot price on its last day, because at expiry it *is* spot. A perp never expires, so something else must keep its price honest. That something is **funding**. Every hour the venue compares the perp's price with an **index** (an oracle price built from spot markets). If the perp trades above the index, too many people want to be long, and the longs pay the shorts a small fee proportional to their position. If it trades below, shorts pay longs. Being on the crowded side costs rent, so traders drift to the other side and the perp's price drifts back to the index.

<figure>
<svg viewBox="0 0 660 260" role="img" aria-label="Funding: the perp's premium over the oracle becomes a payment from longs to shorts, which pushes the premium back down">
<defs><marker id="perps-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="60" y1="40" x2="60" y2="200" class="fx-axis"/>
<line x1="54" y1="70" x2="66" y2="70" class="fx-line-thick"/>
<text x="74" y="66" class="fx-t-btc">perp (impact bid)</text>
<text x="74" y="82" class="fx-t-sm">$2,702.70</text>
<line x1="54" y1="150" x2="66" y2="150" class="fx-line-thick"/>
<text x="74" y="146" class="fx-t-hl">oracle / index</text>
<text x="74" y="162" class="fx-t-sm">$2,700.00</text>
<path d="M196,70 h8 v80 h-8" fill="none" class="fx-line"/>
<text x="190" y="114" text-anchor="end" class="fx-t-b">+0.10%</text>
<line x1="208" y1="110" x2="226" y2="110" class="fx-line" marker-end="url(#perps-ah)"/>
<rect x="230" y="80" width="190" height="60" rx="10" class="fx-hl"/>
<text x="325" y="104" text-anchor="middle" class="fx-t-b">funding rate F</text>
<text x="325" y="124" text-anchor="middle" class="fx-t-sm">P + clamp(I − P, ±0.05%)</text>
<line x1="420" y1="96" x2="466" y2="62" class="fx-line" marker-end="url(#perps-ah)"/>
<rect x="470" y="28" width="170" height="50" rx="10" class="fx-bad"/>
<text x="555" y="50" text-anchor="middle" class="fx-t-b">longs (crowded)</text>
<text x="555" y="68" text-anchor="middle" class="fx-t-sm">pay N × F/8 each hour</text>
<line x1="555" y1="78" x2="555" y2="146" class="fx-line-btc" marker-end="url(#perps-ah)"/>
<text x="562" y="116" class="fx-t-btc">USDC</text>
<rect x="470" y="150" width="170" height="50" rx="10" class="fx-ok"/>
<text x="555" y="172" text-anchor="middle" class="fx-t-b">shorts</text>
<text x="555" y="190" text-anchor="middle" class="fx-t-sm">receive it</text>
<path d="M555,200 v26 H40 v-72 h14" fill="none" class="fx-line fx-dash" marker-end="url(#perps-ah)"/>
<text x="300" y="244" text-anchor="middle" class="fx-t-sm">longs trim, hedgers short the perp and buy spot → the premium shrinks</text>
</svg>
<figcaption>Figure 1 · The funding loop. The perp's premium over the oracle sets the funding rate; the crowded side pays the other side every hour; positions shift and the premium shrinks. Below the oracle, every arrow reverses and shorts pay longs. The venue only runs the meter.</figcaption>
</figure>

Leverage has a price. Losses come out of the margin, and the venue will not let the margin run to zero: once it falls to a small **maintenance margin**, the position is **liquidated** — closed automatically. If the price jumps so fast that the losses exceed the whole margin before anyone can close the position, the shortfall is **bad debt**, and it has to be paid by someone: first an insurance fund or a backstop vault, and as a last resort traders on the winning side, whose profitable positions are cut down by **auto-deleveraging (ADL)**.

> [!REMI] Sam's first perp
> Sam, now trading from the same wallet that paid for Harbor's early-access pass, opens a 1-ETH long at $2,700 on a Hyperliquid-style exchange with 10× leverage: margin \(2{,}700/10 = \$270\). At the baseline funding rate Sam pays \(2{,}700 \times 0.00125\% = \$0.03375\) an hour, $0.81 a day, whatever ETH does. If ETH rises to $2,900, Sam is up $200, 74% on the margin; if it falls to $2,500, Sam is down $200, 74% of the margin, and still alive. The venue's engine says the position is liquidated at $2,479.59.

> [!THINK] With 10× leverage, a 10% fall wipes out Sam's $270. So is Sam liquidated at a 10% fall, $2,430?
> Predict before you open the answer.
> ---
> Earlier: at $2,479.59, a fall of about 8.2%. The venue closes the position while some margin is left, the maintenance margin (2% of the position's value for ETH here), so that the closing trade itself can't create a loss for anyone else. $2,430 is the **bankruptcy price**, where equity would be exactly zero; the liquidation price sits above it with a safety buffer. Section ③ derives both.

We'll take it in five parts:

- ① The contract: P&L, margin and leverage
- ② Funding: the tether to spot
- ③ Liquidation: maintenance margin, the backstop and ADL
- ④ Two on-chain designs: order books and oracle pools
- ⑤ October 10–11, 2025, and the state of play (2026)

## @mechanics

### ① The contract: P&L, margin and leverage

Most on-chain perps are **linear** and USDC-margined: profits and losses are paid in USDC. A position of \(Q\) ETH opened at entry price \(E\) has

$$
\text{PnL} = s \cdot Q \cdot (M - E), \qquad N = |Q| \cdot M, \qquad \text{IM} = \frac{N}{L}, \qquad \text{MM} = m \cdot N
$$

where \(s = +1\) for a long and \(-1\) for a short, \(M\) is the **mark price** (the price the venue uses for margin, not the last trade), \(N\) the notional value, \(L\) the leverage, IM the initial margin, and MM the maintenance margin with rate \(m\). On Hyperliquid (as of September 2026) ETH allows up to 25× (15× above $100M of notional) and BTC up to 40×; the maintenance margin is half the initial margin at maximum leverage, so for ETH \(m = \tfrac12 \times \tfrac{1}{25} = 2\%\).

Why a separate mark price? A single trade at a silly price on a thin book should not liquidate thousands of positions. Hyperliquid's validators post a spot oracle every 3 seconds: a weighted median of eight venues (Binance weight 3, OKX 2, Bybit 2, then Kraken, KuCoin, Gate, MEXC and Hyperliquid's own spot at 1 each), and the final price is the stake-weighted median of the validators' submissions. That oracle is what makes the mark hard to push around, and it is the attack surface discussed in [[oracles]].

Margin can be **isolated** (each position has its own margin, and only that margin can be lost) or **cross** (all positions share the account's equity, so a winner can support a loser, and a loser can drag down a winner). Sam uses isolated margin: at worst the $270 is gone.

Sam's position in numbers: \(Q = 1\), \(E = 2{,}700\), \(L = 10\) give IM \(= 2{,}700/10 = \$270\) and, at entry, MM \(= 0.02 \times 2{,}700 = \$54\). With ETH at $2,900 the PnL is \(1 \times (2{,}900 - 2{,}700) = +\$200\), a return on margin of \(200/270 = +74\%\). With ETH at $2,500 it is \(-\$200\); equity is \(270 - 200 = \$70\), still above the MM of \(0.02 \times 2{,}500 = \$50\), so the position survives.

### ② Funding: the tether to spot

Hyperliquid, like Binance, computes an 8-hour funding rate from a **premium** and an interest term:

$$
F = P + \operatorname{clamp}\!\big(I - P,\; -0.05\%,\; +0.05\%\big), \qquad \text{payment per hour} = N \cdot \frac{F}{8}
$$

where \(P\) is the premium of the perp over the oracle averaged over the hour, \(I = 0.01\%\) per 8 hours is a fixed interest component, and \(\operatorname{clamp}(x, a, b)\) limits \(x\) to \([a, b]\). Hyperliquid pays every hour, one-eighth of \(F\) at a time, and caps funding at 4% per hour. A positive payment flows from longs to shorts, a negative one from shorts to longs; the venue is not a party to it. The premium itself comes from the order book, measured with **impact prices**, the average price at which a standard-size order would fill:

$$
P = \frac{\max(b_{\text{imp}} - O,\,0) - \max(O - a_{\text{imp}},\,0)}{O}
$$

where \(b_{\text{imp}}\) and \(a_{\text{imp}}\) are the impact bid and ask and \(O\) the oracle price. If the oracle sits inside the impact spread, \(P = 0\). Sampled every 5 seconds and averaged over the hour, it becomes the hour's premium.

> [!EXAMPLE] Sam's funding bill in three markets
> Notional \(N = \$2{,}700\), interest \(I = 0.01\%\) per 8 h.
> - **Calm**, \(P = 0\): \(I - P = 0.01\%\) is inside the clamp, so \(F = 0 + 0.01\% = 0.01\%\); per hour \(2{,}700 \times 0.01\%/8 = \$0.03375\); per day $0.81; per year \(\$295.65\), which is 10.95% of the notional and **109.5% of Sam's margin**.
> - **Crowded longs**, \(P = 0.08\%\): \(I - P = -0.07\%\), clamped to \(-0.05\%\), so \(F = 0.03\%\): $2.43 a day, 32.85% a year of notional.
> - **Panic**, \(P = -0.10\%\): \(I - P = 0.11\%\), clamped to \(0.05\%\), so \(F = -0.05\%\): shorts now pay, and Sam *receives* $4.05 a day.
>
> An impact bid of $2,702.70 against a $2,700 oracle is a premium of \(2.70/2{,}700 = 0.10\%\).

The clamp creates a dead zone: for any premium between −0.04% and +0.06%, \(I - P\) stays inside ±0.05% and \(F\) is exactly the 0.01% baseline. That is why funding so often prints the same number for days. Try it:

::demo[perps-funding]

Two consequences matter on-chain. First, funding is how leveraged demand pays for itself, and it is the income behind "delta-neutral" products: a vault that holds ETH and shorts the same amount of ETH perp has no price exposure and collects funding while it is positive — the design of Ethena's USDe in [[stablecoin-designs]]. Funding flips negative in sell-offs, which is exactly when such products are stressed. Second, venues quote funding on different clocks (hourly on Hyperliquid, every 8 hours on many centralized venues); compare them only after converting to the same interval. The sister course [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) covers funding, the dated-futures basis and basis trades in depth.

### ③ Liquidation: maintenance margin, the backstop and ADL

A long is liquidated when its equity falls to the maintenance margin. Ignoring funding for the moment, equity at mark \(M\) is \(\text{IM} + Q(M - E)\), and the condition is \(\text{IM} + Q(M - E) = m \cdot Q \cdot M\). With \(\text{IM} = QE/L\), solving for \(M\):

$$
P_{\text{liq}}^{\text{long}} = \frac{E\,(1 - 1/L)}{1 - m}, \qquad P_{\text{liq}}^{\text{short}} = \frac{E\,(1 + 1/L)}{1 + m}
$$

where \(E\) is the entry price, \(L\) the leverage and \(m\) the maintenance-margin rate (Hyperliquid's isolated-margin formula, `perpLiqPrice` in the engine). The **bankruptcy price** is where equity is zero: \(E(1 - 1/L)\) for a long.

| Leverage | Sam's liquidation price | Distance from $2,700 | Bankruptcy price |
|---|---|---|---|
| 2× | $1,377.55 | −49.0% | $1,350 |
| 5× | $2,204.08 | −18.4% | $2,160 |
| 10× | $2,479.59 | −8.2% | $2,430 |
| 20× | $2,617.35 | −3.1% | $2,565 |
| 25× (ETH maximum) | $2,644.90 | −2.0% | $2,592 |

Funding moves the line. Every dollar of funding Sam pays comes out of equity, so after $30 of funding the liquidation price has crept up from $2,479.59 to \((2{,}700 - (270 - 30))/0.98 = \$2{,}510.20\). A perp held for weeks at high funding gets closer to liquidation even if the price never moves.

> [!WARN] The distance to liquidation is roughly \(1/L - m\)
> At 25× an ordinary hour of ETH volatility can close you out; at the 1001× that some venues advertise (Aster's "Simple Mode", per DefiLlama), \(1/L\) is below 0.1% and a single tick is enough. High leverage doesn't raise the odds of being right about the direction; it lowers the price move you can survive before being right.

What happens after the trigger is a **waterfall**, and each step exists because the previous one can fail:

<figure>
<svg viewBox="0 0 660 285" role="img" aria-label="The liquidation waterfall: margin, liquidation on the book, the backstop vault or insurance fund, and auto-deleveraging">
<defs><marker id="perps-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="16" width="200" height="54" rx="10" class="fx-box"/>
<text x="120" y="38" text-anchor="middle" class="fx-t-b">① margin</text>
<text x="120" y="56" text-anchor="middle" class="fx-t-sm">equity above MM: nothing happens</text>
<rect x="170" y="86" width="220" height="54" rx="10" class="fx-btc"/>
<text x="280" y="108" text-anchor="middle" class="fx-t-b">② liquidation on the book</text>
<text x="280" y="126" text-anchor="middle" class="fx-t-sm">market orders close the position</text>
<rect x="320" y="156" width="230" height="54" rx="10" class="fx-hl"/>
<text x="435" y="178" text-anchor="middle" class="fx-t-b">③ backstop</text>
<text x="435" y="196" text-anchor="middle" class="fx-t-sm">HLP liquidator vault / insurance fund</text>
<rect x="460" y="224" width="190" height="54" rx="10" class="fx-bad"/>
<text x="555" y="246" text-anchor="middle" class="fx-t-b">④ ADL</text>
<text x="555" y="264" text-anchor="middle" class="fx-t-sm">winning positions are cut</text>
<path d="M120,70 v42 h46" fill="none" class="fx-line" marker-end="url(#perps-ah2)"/>
<text x="112" y="100" text-anchor="end" class="fx-t-sm">equity &lt; MM</text>
<path d="M280,140 v42 h36" fill="none" class="fx-line" marker-end="url(#perps-ah2)"/>
<text x="272" y="166" text-anchor="end" class="fx-t-sm">book too thin</text>
<path d="M435,210 v41 h21" fill="none" class="fx-line" marker-end="url(#perps-ah2)"/>
<text x="428" y="240" text-anchor="end" class="fx-t-sm">backstop exhausted</text>
<text x="20" y="196" class="fx-t-sm">Sam, 10× long from $2,700:</text>
<text x="20" y="214" class="fx-t-sm">MM reached at $2,479.59</text>
<text x="20" y="232" class="fx-t-sm">bankruptcy at $2,430</text>
<text x="20" y="250" class="fx-t-bad">gap to $2,376 → equity −$54:</text>
<text x="20" y="268" class="fx-t-bad">bad debt for step ③, then ④</text>
</svg>
<figcaption>Figure 2 · The liquidation waterfall on a Hyperliquid-style venue. A position is first closed on the order book; if the book can't absorb it, a backstop vault takes it over at a loss; only if the backstop can't cover the shortfall are profitable traders on the other side auto-deleveraged. Sam's gap scenario lands in step ③.</figcaption>
</figure>

On Hyperliquid (as of September 2026) the steps are published rules. Liquidation first sends market orders to the book; positions above $100,000 are closed 20% at a time. If equity falls below two-thirds of the maintenance margin, HLP's **liquidator vault** takes the position over. **ADL** is the last resort: it ranks positions on the opposite side by \((\text{mark}/\text{entry}) \times (\text{notional}/\text{equity})\), a mix of profit and leverage, and closes the top-ranked ones against the bankrupt position. Users with no open positions never share the losses. Venues without a vault use an **insurance fund** filled from liquidation fees; the order is the same.

> [!EXAMPLE] A gap through the bankruptcy price
> ETH drops 12% in one hour, from $2,700 to $2,376. Sam's equity: \(270 + 1 \times (2{,}376 - 2{,}700) = -\$54\). The liquidation price ($2,479.59) and the bankruptcy price ($2,430) were both skipped. The book closes the position at $2,376, and the $54 the short side is owed but Sam can't pay is bad debt: the backstop absorbs it, and if the backstop were empty, ADL would close some winning short positions early to balance the books.

### ④ Two on-chain designs: order books and oracle pools

On-chain perps come in two families that differ in who takes the other side.

| | Order book (CLOB) | Oracle pool (peer-to-pool) |
|---|---|---|
| Examples (2026) | Hyperliquid, Lighter, dYdX v4 | GMX, Jupiter Perps (JLP) |
| Counterparty | another trader or market maker | a pool of LPs |
| Trade price | set by the book | set by an oracle, plus fees and price impact rules |
| Main risks | thin books, liquidation cascades | oracle latency and manipulation, LPs losing when traders win |

**Order books on their own chains.** A central limit order book needs thousands of cancels and updates per second, which is why the leaders built their own execution layers. Hyperliquid runs HyperCore, its order books and margining, directly in the state of its own L1 (HyperBFT consensus), and claims about 200,000 orders per second with one-block finality. Within each block it processes cancels before new orders, which shields makers from fast takers. Lighter is a ZK-proven order book whose standard accounts pay no trading fees (premium accounts pay 0.004% maker and 0.028% taker); dYdX v4 runs as a Cosmos app-chain ([[appchains]]). Hyperliquid charges 0.045% taker and 0.015% maker at the base tier. Its HLP vault is a community-owned market maker and backstop.

**Oracle pools.** In GMX or Jupiter Perps, traders open positions against a pool at the oracle price. LPs in the pool earn fees and traders' losses, and pay traders' profits. It is [[lp-economics]] again with a twist: when the oracle lags the real market, a trader who knows the new price trades against a stale quote, the same "toxic flow" that costs an AMM's LPs. Pools defend with fees, price-impact rules and open-interest caps, and they are only as safe as their pricing code. GMX v1 on Arbitrum lost $42M on July 9, 2025 through reentrancy combined with manipulation of the global average short price used to value GLP; about $37M was reportedly returned in exchange for a $5M bounty.

Backstop vaults face their own version of manipulation. On November 13, 2025, about $3M spread over 19 wallets built $20–30M of POPCAT longs on Hyperliquid next to a $20M buy wall that was then pulled; HLP took roughly $4.9M of bad debt (as reported by CoinDesk). A March 2025 episode on the thin JELLY market ended with validators delisting the market; accounts of it differ, so treat it as an outline only. A market whose oracle is set by a thin spot market can be pushed, and whoever is the backstop pays.

> [!REMI] Should the treasury hedge its ETH with a short perp?
> The treasury's 10 ETH (illustrative $27,000) sits in the lending market backing the 15,000 USDC loan: health factor 1.485, liquidation at $1,818.18. Someone on Remi's team proposes shorting 10 ETH of perps to hedge. At the baseline the short *receives* funding: \(27{,}000 \times 0.00125\% = \$0.3375\) an hour, about $2,957 a year, while funding stays positive. The catch is that the hedge sits on another venue. If ETH falls 30%, the short gains $8,100 on the perp venue, but the loan's health factor drops to \(27{,}000 \times 0.7 \times 0.825 / 15{,}000 = 1.04\); the profit protects nothing until someone moves it. If ETH rises 30%, the short loses $8,100 and needs fresh margin there, even though the loan got safer. A hedge on a different venue is two positions, each with its own liquidation price.

### ⑤ October 10–11, 2025, and the state of play (2026)

On October 10–11, 2025, after a US tariff headline hit markets, more than $19B of leveraged crypto positions were liquidated in about a day, the largest liquidation event on record (and likely an undercount, since some venues under-report). On Hyperliquid, 6,300+ wallets lost money and **cross-margin ADL fired for the first time**; billions of dollars of positions were auto-deleveraged, though estimates vary by source. The defense: ADL is a published rule, and the platform ended with no bad debt. The critique: traders who were right, and hedged, were closed out at the worst moment. Venue-specific prices mattered too. On Binance's own order book, Ethena's USDe traded as low as $0.65 against USDT and wBETH at 0.2012 ETH during the crash, while aggregated prices barely moved (USDe about $0.972): a position is liquidated at the price *its* venue marks it at.

Two mechanisms from this lesson turn a sell-off into a cascade. Each forced sale pushes the price down, which triggers the next liquidations; and funding flips negative just as delta-neutral products are forced to unwind. [[defi-attacks]] models the cascade loop, and [[hyperliquid]] opens up the exchange-chain that ran this lesson's example.

> [!FACT] Perp DEXs, as of September 2026
> - Perp DEX volume was 11.94% of centralized-exchange futures volume in September 2026 (month to date), after a peak of 21.6% in November 2025 (The Block). Perp DEX monthly volume first passed $1T in September 2025.
> - Hyperliquid's share of DEX perp volume fell from about 70% in early 2025 to about 38% in September 2025 as Aster and Lighter ran incentives, and recovered to about 58% in the 30 days to August 28, 2026. Its open interest hit a record $14.3B on September 8, 2026; across all venues it held about 9% of global perp open interest, so centralized exchanges still dominate.
> - HIP-3 lets builders deploy their own perp markets on Hyperliquid by staking 500k HYPE; the largest such markets trade equities and oil.
> - Lighter's TVL peaked at $1.46B (December 18, 2025) and was $761M in late September 2026; dYdX v4 did about $42M of volume a day as its team moved to a new venue, Arcus.
> - The perpetual swap itself was introduced by BitMEX in May 2016; BitMEX announced in September 2026 that it is closing its exchange.

The main demo below puts Sam's position on a simulated 30-day price path. Change the leverage, the funding regime and the side, and switch on the day-10 gap to watch a position fall through the whole waterfall.

## @analogy
A perp is like a bet between two neighbors on the price of the house next door, settled in cash every hour and never ending. Each neighbor leaves a deposit with a referee. Each hour the referee checks the price with a panel of estate agents (the oracle), moves money from the loser's deposit to the winner's, and adds a small hourly fee paid by whichever side the whole street is crowding onto (funding). If everyone wants to bet on rising prices, betting "up" costs rent, and a few people switch sides.

When a neighbor's deposit runs low, the referee doesn't wait for it to hit zero. At a small reserve (the maintenance margin), the referee sells the bet to someone else at the going rate (liquidation). On a normal day that works smoothly. On a day when the house price collapses between two checks, the deposit is already gone by the time the referee looks, and the neighbor owes more than they left. Then the referee pays from a common kitty (the insurance fund or backstop vault), and if the kitty is empty, trims the winnings of the people who bet the other way (ADL).

Where the analogy breaks: the "house price" in a perp is set by a machine-readable oracle that attackers can try to move, and the referee is code that runs the same rules for everyone, every hour, without discretion. Also, there's no house: nobody ever owns the ETH, only the promise.

## @misconceptions
- **"Positive funding is a fee the exchange charges."** — It flows from longs to shorts (or back when negative). The venue runs the meter; it is not the recipient.
- **"At 10× leverage I'm liquidated after a 10% move."** — Earlier. The venue closes the position while the maintenance margin is still left: about 8.2% for Sam's 10× ETH long, and the line creeps closer as funding is paid.
- **"My losses can't exceed my margin, so nobody else is affected."** — Your *account* can't go below zero on isolated margin, but a fast gap can still leave a shortfall. Someone pays it: the insurance fund, a backstop vault, or winning traders through ADL.
- **"On-chain perps are trustless, so the price can't be manipulated."** — The contract rules are transparent, but the mark comes from an oracle and thin markets can be pushed; GMX v1's $42M loss and HLP's POPCAT bad debt both came through pricing.
- **"A short perp hedges my collateral elsewhere."** — Only economically. The gains and losses sit on the perp venue, and a loan on another protocol keeps its own health factor until you move money in time.

## @takeaways
- A perp pays \(s \cdot Q \cdot (M - E)\) with no expiry; margin \(N/L\) buys the exposure, and the mark price decides solvency.
- Funding \(F = P + \operatorname{clamp}(I - P, \pm 0.05\%)\) turns the premium over the oracle into an hourly payment between traders; the baseline is 10.95% of notional a year, more than 100% of the margin at 10×.
- A long is liquidated at \(E(1 - 1/L)/(1 - m)\), above the bankruptcy price \(E(1 - 1/L)\); funding pushes the line closer.
- Past the bankruptcy price losses become bad debt: book, then backstop vault or insurance fund, then ADL.
- Order books (Hyperliquid, Lighter) put traders against traders; oracle pools (GMX, JLP) put them against LPs, whose risk looks like LVR and oracle manipulation.

## @quiz
1. Funding on an ETH perp is positive. Where does Sam's hourly payment as a long go?
   - [ ] To the exchange, as a trading fee
   - [x] To the traders holding short positions
   - [ ] To the oracle providers who post the index price
   - [ ] It is burned to keep the perp near spot
   > Funding passes between traders: with the perp above the index, longs pay shorts. That makes the crowded side pay rent and pulls the premium back toward zero.
2. Sam opens a 1-ETH long at $2,700 with 10× leverage and a 2% maintenance margin. Roughly where is the liquidation price?
   - [ ] $2,430, where the $270 margin is exactly used up
   - [x] About $2,480, a fall of about 8.2%
   - [ ] $2,645, a fall of 2%
   - [ ] $2,160, a fall of 20%
   > \(P_{\text{liq}} = 2{,}700 \times (1 - 1/10)/(1 - 0.02) = 2{,}479.59\). $2,430 is the bankruptcy price; the venue closes the position before it is reached, keeping the maintenance margin as a buffer.
3. The perp's premium over the oracle averages 0.08% during the hour. With \(I = 0.01\%\) per 8 h and a ±0.05% clamp, what is the 8-hour funding rate?
   - [ ] 0.08%
   - [ ] 0.01%
   - [ ] −0.05%
   - [x] 0.03%
   > \(I - P = -0.07\%\), clamped to \(-0.05\%\), so \(F = 0.08\% - 0.05\% = 0.03\%\) per 8 hours, paid hourly as 0.00375%.
4. ETH gaps 12% in one hour, from $2,700 to $2,376. What happens to Sam's 10× long?
   - [ ] Nothing, because the drop is smaller than 1/L
   - [ ] It is liquidated at exactly $2,479.59, so Sam keeps the maintenance margin
   - [x] It closes with equity of −$54; that shortfall is bad debt for the backstop, and ADL if the backstop can't cover it
   - [ ] Sam receives a margin call and has a day to add funds
   > The gap jumped over both the liquidation price and the bankruptcy price ($2,430). \(270 + (2{,}376 - 2{,}700) = -54\): Sam loses the margin, and the missing $54 is paid by the waterfall.
5. In an oracle-pool perp such as GMX or Jupiter's JLP, who takes the other side of Sam's trade, and what is their main risk?
   - [x] The pool's LPs, who lose when traders win and when trades happen at stale or manipulated oracle prices
   - [ ] Another trader matched on an order book, who risks only funding
   - [ ] The protocol's token holders, who risk only governance attacks
   - [ ] Nobody: the pool only records bets and never pays out
   > Pool LPs are the counterparty. When the oracle lags, informed traders trade against stale quotes, the same toxic flow that costs AMM LPs; and a manipulated price can drain the pool, as GMX v1 learned in July 2025.
6. Why doesn't a short ETH perp on Hyperliquid, by itself, protect the treasury's loan from liquidation in a crash?
   - [ ] Because perps can only be used to bet on rising prices
   - [ ] Because funding would cancel the short's profit
   - [x] Because the short's profit sits on another venue, while the loan's health factor depends only on the collateral in the lending market
   - [ ] Because perps and lending use different stablecoins
   > The hedge works economically but not mechanically: the lending market sees only its own collateral. Unless someone moves the perp profit into the loan in time, the loan can still be liquidated.

## @further
- [Hyperliquid docs: funding](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding) — the 8-hour formula, hourly payments, the interest term and the cap.
- [Hyperliquid docs: liquidations](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations) — book liquidations, the liquidator vault and partial closes.
- [Hyperliquid docs: auto-deleveraging](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/auto-deleveraging) — the ranking rule for ADL.
- [CoinDesk: largest-ever liquidation event wipes out 6,300 wallets on Hyperliquid](https://www.coindesk.com/markets/2025/10/11/largest-ever-crypto-liquidation-event-wipes-out-6-300-wallets-on-hyperliquid) — October 10–11, 2025 as it happened.
- [Binance: introduction to funding rates](https://www.binance.com/en/support/faq/360033525031) — the same clamp formula on an 8-hour clock.
- [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) — perps vs options, funding, margin engines and basis trades in depth.

## @next
Funding is a yield paid by leveraged traders, and it vanishes when they leave. The treasury's ETH could earn a different kind of yield: rewards for securing Ethereum itself, then "restaking" the same ETH for more. Where does each layer of that yield come from, and what new ways to lose does each layer add? [[restaking]] takes the stack apart.
