---
id: prediction-markets
prereqs: governance, amm, oracles
demo: prediction-markets
---

# Prediction Markets: Prices Are Probabilities

## @hook
A YES share of “Will team Gull win the Harbor Cup final?” pays $1 if Gull wins and nothing if not. If it trades at 62 cents, the crowd is saying “about 62%”. A prediction market turns beliefs into prices, pays people for being right — and has become a multi-billion-dollar legal battlefield.

## @bridge
[[governance]] ended with futarchy: markets that make decisions. Before designing one, we need the basic instrument: what a share is, why its price reads as a probability, how to trade it with an edge, and how to score a forecaster. Harbor's DAO has just paid to open one — the 700 USDC in HIP-1 from [[daos]]. This lesson builds Idea ④ — incentives: a prediction market pays people to reveal what they know. It leans on [[oracles]] (someone must report who won) and hands the market maker itself to [[market-design]].

## @intuition
Everything starts with a contract that is almost too simple. A **YES share** pays $1 if the event happens and $0 if it doesn't. A **NO share** pays the opposite. Hold one of each and you are paid exactly $1 whatever happens — so a YES and a NO together are always worth $1. Exchanges exploit that: deposit $1 and you receive one YES and one NO (a **complete set**); return a complete set and you get your $1 back.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Payoffs of a YES share bought at 0.63 and a NO share bought at 0.39">
<line x1="40" y1="170" x2="320" y2="170" class="fx-axis"/><line x1="370" y1="170" x2="650" y2="170" class="fx-axis"/>
<text x="180" y="22" text-anchor="middle" class="fx-t-b">YES bought at $0.63</text><text x="510" y="22" text-anchor="middle" class="fx-t-b">NO bought at $0.39</text>
<line x1="40" y1="107" x2="320" y2="107" class="fx-line-muted fx-dash"/><text x="158" y="101" class="fx-t-sm">price paid $0.63</text>
<line x1="370" y1="131" x2="650" y2="131" class="fx-line-muted fx-dash"/><text x="374" y="125" class="fx-t-sm">price paid $0.39</text>
<rect x="80" y="70" width="70" height="100" class="fx-fill-green"/><text x="115" y="62" text-anchor="middle" class="fx-t-ok">$1 · +$0.37</text>
<rect x="210" y="168" width="70" height="2" class="fx-fill-red"/><text x="245" y="160" text-anchor="middle" class="fx-t-bad">$0 · −$0.63</text>
<rect x="410" y="168" width="70" height="2" class="fx-fill-red"/><text x="445" y="160" text-anchor="middle" class="fx-t-bad">$0 · −$0.39</text>
<rect x="540" y="70" width="70" height="100" class="fx-fill-green"/><text x="575" y="62" text-anchor="middle" class="fx-t-ok">$1 · +$0.61</text>
<text x="115" y="188" text-anchor="middle" class="fx-t-sm">Gull wins</text><text x="245" y="188" text-anchor="middle" class="fx-t-sm">Gull loses</text>
<text x="445" y="188" text-anchor="middle" class="fx-t-sm">Gull wins</text><text x="575" y="188" text-anchor="middle" class="fx-t-sm">Gull loses</text>
<text x="340" y="220" text-anchor="middle" class="fx-t">YES + NO pays exactly $1 in every outcome: a complete set, fully collateralized</text>
</svg>
<figcaption>Figure 1 · A share is a bet that pays $1 or nothing. Buying YES at $0.63 risks 63 cents to win 37; buying NO at $0.39 risks 39 to win 61. Because one YES plus one NO always pays $1, every share is backed by collateral already in the contract.</figcaption>
</figure>

Now the key step. Suppose YES trades at $0.62 and you think Gull wins 70% of the time. Each share costs 62 cents and pays, on average, \(0.70 \times \$1 = 70\) cents, so you expect to make 8 cents a share: you buy. Someone who thinks 55% expects to lose 7 cents a share at that price and sells to you instead. The price settles where the most confident buyers and sellers balance, which is why **the price of a $1 share reads as the market's probability**. At $0.62 the market says “about 62%”.

That is also why these markets can be informative. Every trader brings a piece of knowledge — who is injured, how the team sailed last week, what the wind forecast says — and puts money behind it. Traders who are right make money and trade bigger; traders who are wrong lose money and fade out. A price is a running, money-weighted summary of everyone's evidence. The old evidence is encouraging: in the Iowa Electronic Markets, market forecasts beat major opinion polls in 451 of 591 comparisons.

> [!REMI] The Harbor Cup market opens
> The final is Gull against Tern. Thanks to HIP-1, the DAO seeds a market on Base: “Will team Gull win the Harbor Cup final?” (how its 700 USDC keeps a thin market quoting is the next lesson's subject; here, picture an order book like Polymarket's). The first quotes appear: someone will buy YES at $0.61 and someone will sell YES at $0.63. Sam has watched Gull all season and puts their chances at 70%, with a bankroll of 500 USDC. How much should Sam bet? Section ③ answers with the Kelly rule: about $94.59.

> [!THINK] The best YES ask is $0.63 and the best NO ask is $0.39. They add up to $1.02, not $1. What probability does the market assign to Gull?
> Predict before you open the answer.
> ---
> About 62%. Divide each price by the total: \(0.63 / 1.02 \approx 61.8\%\) for Gull and \(0.39/1.02 \approx 38.2\%\) for Tern. The extra 2 cents is the **spread** — the price of trading immediately. It matches the midpoint of the YES book, \((0.61 + 0.63)/2 = 0.62\).

A price is not the truth, though. It moves with the money that happens to be in the market, not just with the evidence: one large trader can push a thin market, fees and spreads blur it, and a price that pays out months later also has to compensate for locked-up cash. We will meet each caveat with numbers.

The subject is not only sports. People trade on elections, central-bank decisions, crypto prices, product launches and the weather; companies run internal markets on ship dates; futarchy uses conditional markets to choose policies ([[governance]]). In 2026 the biggest venues trade tens of billions of dollars a month — and courts disagree about whether they are financial markets or casinos.

We'll take it in six parts:

- ① Shares, complete sets and payoffs
- ② From prices to probabilities
- ③ Trading with an edge: expected value and Kelly
- ④ Scoring forecasters: Brier and log scores
- ⑤ Polymarket and Kalshi: two ways to run a market
- ⑥ Law and integrity: the state of play (2026)

## @mechanics

### ① Shares, complete sets and payoffs

On-chain, outcome shares are tokens. Polymarket uses Gnosis's **Conditional Token Framework** (CTF): outcome shares are ERC-1155 tokens, and each YES + NO pair is backed by exactly $1 of collateral. Three operations exist: *split* (deposit $1, receive 1 YES + 1 NO), *merge* (return a complete set, receive $1) and *redeem* (after resolution, each winning share pays $1). Since April 28, 2026 Polymarket's collateral has been **pUSD**, a Polygon ERC-20 backed 1:1 by USDC. Because every share is fully collateralized, a winner is never paid by a counterparty's promise — only by money already locked in the contract. What you still trust is the **resolution** (who reports the outcome — [[market-design]]) and the collateral token.

If you buy \(n\) YES shares at price \(\pi\), your profit and loss at resolution is

$$
\text{P\&L} = \begin{cases} n\,(1 - \pi) & \text{if the event happens} \\ -\,n\,\pi & \text{if it does not} \end{cases}
$$

where \(n\) is the number of shares and \(\pi\) the price paid per share in dollars. Sam's order (③) buys 150.15 YES at \(\pi = 0.63\), costing \(150.15 \times 0.63 = \$94.59\): if Gull wins, \(150.15 \times 0.37 = +\$55.56\); if Gull loses, \(-\$94.59\).

A NO share bought at \(1 - \pi\) is the mirror image. That symmetry lets a single order book serve both sides: a YES buyer at $0.61 and a NO buyer at $0.39 can be matched by minting a new complete set from their combined $1.

### ② From prices to probabilities

With bids and asks, the market's estimate is usually read from the **midpoint**: \((0.61 + 0.63)/2 = 0.62\). When you only see the prices of each outcome — the asks, or a bookmaker's odds — you normalize them:

$$
\hat p_i = \frac{\pi_i}{\sum_j \pi_j}, \qquad \text{overround} = \sum_j \pi_j - 1
$$

where \(\pi_i\) is the price of outcome \(i\) (a $1 share) and \(\hat p_i\) its implied probability. For the Harbor Cup book: \(0.63 + 0.39 = 1.02\), overround 2%, \(\hat p_{\text{Gull}} = 0.63 / 1.02 = 61.8\%\). A bookmaker quoting decimal odds of 1.50 on Gull and 2.40 on Tern implies prices \(1/1.50 = 0.667\) and \(1/2.40 = 0.417\): they sum to 1.083, an 8.3% overround (the house's margin), and normalize to 61.5% and 38.5%.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The Harbor Cup order book and the implied probability">
<text x="20" y="20" class="fx-t-b">YES order book</text>
<line x1="150" y1="30" x2="150" y2="230" class="fx-axis"/>
<text x="140" y="44" text-anchor="end" class="fx-t-sm">0.70</text><rect x="152" y="34" width="200" height="16" class="fx-fill-red"/><text x="358" y="46" class="fx-t-sm">2,000</text>
<text x="140" y="104" text-anchor="end" class="fx-t-sm">0.66</text><rect x="152" y="94" width="100" height="16" class="fx-fill-red"/><text x="258" y="106" class="fx-t-sm">1,000</text>
<text x="140" y="134" text-anchor="end" class="fx-t-sm">0.64</text><rect x="152" y="124" width="60" height="16" class="fx-fill-red"/><text x="218" y="136" class="fx-t-sm">600</text>
<text x="140" y="149" text-anchor="end" class="fx-t-b">0.63 ask</text><rect x="152" y="141" width="40" height="12" class="fx-fill-red"/><text x="198" y="151" class="fx-t-sm">400</text>
<line x1="150" y1="157" x2="400" y2="157" class="fx-line-hl fx-dash"/><text x="404" y="161" class="fx-t-hl">mid 0.62 → about 62%</text>
<text x="140" y="171" text-anchor="end" class="fx-t-b">0.61 bid</text><rect x="152" y="161" width="50" height="12" class="fx-fill-green"/><text x="208" y="171" class="fx-t-sm">500</text>
<text x="140" y="189" text-anchor="end" class="fx-t-sm">0.60</text><rect x="152" y="179" width="80" height="16" class="fx-fill-green"/><text x="238" y="191" class="fx-t-sm">800</text>
<text x="140" y="219" text-anchor="end" class="fx-t-sm">0.58</text><rect x="152" y="209" width="120" height="16" class="fx-fill-green"/><text x="278" y="221" class="fx-t-sm">1,200</text>
<rect x="440" y="40" width="220" height="100" rx="10" class="fx-box"/>
<text x="550" y="62" text-anchor="middle" class="fx-t">best YES ask 0.63</text>
<text x="550" y="82" text-anchor="middle" class="fx-t">best NO ask 1 − 0.61 = 0.39</text>
<text x="550" y="102" text-anchor="middle" class="fx-t">sum 1.02 (spread 0.02)</text>
<text x="550" y="126" text-anchor="middle" class="fx-t-hl">0.63 / 1.02 = 61.8%</text>
<text x="440" y="186" class="fx-t-sm">sellers of YES above,</text><text x="440" y="202" class="fx-t-sm">buyers of YES below;</text><text x="440" y="218" class="fx-t-sm">bar length = shares offered</text>
</svg>
<figcaption>Figure 2 · The Harbor Cup book. Asks (red) and bids (green) meet around 0.62. Reading the best asks of both outcomes gives the same answer once the 2-cent spread is normalized away.</figcaption>
</figure>

Four things pull a price away from the true probability:

- **Spread and fees.** The overround above is the cost of trading now; a buyer pays the ask, a seller receives the bid.
- **Locked capital.** A share bought for $0.95 that resolves in a year ties up money that could have earned interest elsewhere; the collateral itself (pUSD) pays nothing. Long-dated prices lean below the probability of the favorite.
- **Longshot bias.** In betting markets, cheap long shots are well documented to trade above their true chances — people overpay for lottery tickets.
- **Thin markets and whales.** A single large trader moves a thin book. In the 2024 US presidential market (more than $3.3–3.6B traded, depending on the cut-off date), one French trader reportedly bet about $28M across four accounts on Trump and netted about $85M. Was that information or conviction? The price alone cannot say.

### ③ Trading with an edge: expected value and Kelly

If your probability for the event is \(p\) and the share costs \(\pi\), the expected profit per share and per dollar are

$$
\E[\text{profit per share}] = p - \pi, \qquad \E[\text{profit per dollar}] = \frac{p - \pi}{\pi}
$$

where \(p\) is your probability and \(\pi\) the price. Sam: \(0.70 - 0.63 = +0.07\) per share, or \(0.07 / 0.63 = 11.1\%\) per dollar. A positive edge says *whether* to trade. It does not say *how much*: bet everything on a 70% event and 30% of the time you are wiped out.

The **Kelly rule** chooses the fraction of the bankroll that maximizes the expected logarithm of wealth, which is the long-run growth rate. For a $1 share bought at \(\pi\):

$$
f^* = \frac{p - \pi}{1 - \pi}
$$

where \(f^*\) is the fraction of your bankroll to spend, \(p\) your probability and \(\pi\) the price. If \(f^* \le 0\), don't buy — check the other side instead.

> [!EXAMPLE] Sam's Kelly bet
> \(f^* = \dfrac{0.70 - 0.63}{1 - 0.63} = \dfrac{0.07}{0.37} = 0.189\). With a 500 USDC bankroll Sam spends \(0.189 \times 500 = \$94.59\), which the 400 shares at $0.63 absorb: \(94.59 / 0.63 = 150.15\) YES. Expected profit \(150.15 \times 0.07 = \$10.51\); if Gull wins, +$55.56; if not, −$94.59. The expected log growth per such bet is \(0.7 \ln(1 + 0.189 \times 0.37/0.63) + 0.3 \ln(1 - 0.189) \approx 1.08\%\).
> If Sam believed only 55%, YES would be a bad buy (\(f^* = -0.216\)); Kelly on the other side, NO at $0.39 with \(1 - p = 0.45\), gives \((0.45 - 0.39)/(1 - 0.39) = 0.098\).

In practice traders bet **half Kelly** or less ($47.30 here): your \(p\) is an estimate, and betting twice the Kelly fraction brings the expected growth rate down to about zero while doubling the swings. The main demo below this lesson lets you walk Sam's order through the book, switch between full, half and quarter Kelly, and resolve the market.

### ④ Scoring forecasters: Brier and log scores

How do you know if someone is a good forecaster? Score many forecasts \(f_j\) against outcomes \(o_j \in \{0, 1\}\):

$$
\text{BS} = \frac{1}{N}\sum_{j=1}^{N} (f_j - o_j)^2, \qquad \text{LS} = \frac{1}{N}\sum_{j=1}^{N} \ln\big(o_j f_j + (1 - o_j)(1 - f_j)\big)
$$

where \(\text{BS}\) is the **Brier score** (0 is perfect, lower is better), \(\text{LS}\) the **log score** (the average log of the probability you gave to what actually happened; 0 is perfect, higher is better), \(N\) the number of forecasts. Saying 70% for Gull scores \((0.7 - 1)^2 = 0.09\) if Gull wins and \((0.7 - 0)^2 = 0.49\) if not; the log score is \(\ln 0.7 = -0.357\) or \(\ln 0.3 = -1.204\). Always saying 50% scores exactly 0.25 on Brier and \(\ln 0.5 = -0.693\) on log.

Both are **proper scoring rules**: your expected score is best when you report what you really believe. For one event with true probability \(q\), the expected Brier score of a forecast \(f\) is \(q(1-f)^2 + (1-q)f^2 = (f - q)^2 + q(1 - q)\) — the first term is the distortion you add, the second the luck you can't avoid, so the minimum is at \(f = q\). Try being timid or overconfident:

::demo[prediction-markets-brier]

This is not a side topic. The log score is exactly what Hanson turned into a market maker: in an LMSR market, a trader who moves the price from \(p\) to \(p'\) is paid as if scored with the log rule — the next lesson, [[market-design]], builds it.

> [!HISTORY] Markets versus polls
> The Iowa Electronic Markets, run by the University of Iowa since 1988 with small real-money stakes, are the classic evidence. Berg, Nelson and Rietz found the markets closer to the result than major polls in 451 of 591 comparisons (2001), and 74% of the time across 964 polls from 1988 to 2004 (2008). For 2024 there is now an academic case study of Polymarket's election market. A fair reading: markets are usually well calibrated in liquid questions, not oracles — don't claim a market “predicted” an election without stating the probability it gave and the date.

### ⑤ Polymarket and Kalshi: two ways to run a market

The two largest venues show two architectures.

**Polymarket** (founded June 2020) is a *hybrid* design: an operator matches EIP-712-signed orders off-chain in a central limit order book, and settlement happens on-chain on **Polygon** with CTF outcome tokens and pUSD collateral. Its markets resolve through UMA's optimistic oracle (a $750 bond and a 2-hour challenge window — [[market-design]]). Its regulatory path was winding. On January 3, 2022 the CFTC found its markets were swaps on an unregistered facility; Polymarket paid a $1.4M penalty and blocked US users. In July 2025 it bought QCEX, a CFTC-licensed exchange and clearinghouse, for $112M; on November 25, 2025 the CFTC approved an amended designation allowing intermediated US access, and a US app launched in December 2025, sports first. Today there are two venues: **Polymarket International** (offshore, crypto, geoblocks the US) and **Polymarket US** (CFTC-regulated). ICE, the NYSE's parent, agreed in October 2025 to invest up to $2B; a $1B round on August 31, 2026 reportedly valued Polymarket at about $21B.

**Kalshi** is not a blockchain venue. It is a **designated contract market** (DCM) regulated by the CFTC since November 2020, with a central order book and US-dollar accounts. It was valued at $22B after a $1B round led by Coatue (May 7, 2026) and claims more than 90% of US prediction-market activity. Brokers bring it retail flow: Robinhood since March 2025, and Coinbase announced Kalshi-powered markets in December 2025; FanDuel Predicts (with CME Group), DraftKings and Crypto.com run their own CFTC-regulated event-contract apps.

| Month | Kalshi + Polymarket (reported notional volume) |
|---|---|
| September 2025 | under $5B |
| April 2026 | about $24B |
| July 2026 | over $50B (World Cup) |
| August 2026 | $37.17B + $8.16B = $45.33B (−14.5%, the first monthly fall in a year) |

The mix differs: from July 2024 to April 2026, 80% of Kalshi's volume was sports, while Polymarket International was 39% sports, 32% politics and 20% crypto.

> [!WARN] What “volume” means
> Prediction-market volume is usually **notional**: each contract that pays $1 counts as $1 traded, whatever its price. Trackers differ, and Robinhood reports a *count* of event contracts (about 5.2B in June 2026), not dollars. Never add or compare such figures without saying which is which, and treat any single headline number with care.

### ⑥ Law and integrity: the state of play (2026)

The central legal question: is an event contract a **swap** — a derivative under the Commodity Exchange Act, regulated exclusively by the CFTC — or a **wager**, which US states have always regulated themselves? For elections, Kalshi won: on September 12, 2024 a federal judge ruled the CFTC had exceeded its authority in blocking congressional-control contracts; the D.C. Circuit refused a stay on October 2, 2024, and the CFTC dropped its appeal in May 2025. For sports, the courts have split:

| Court | Date | Holding |
|---|---|---|
| 3rd Circuit (Kalshi v. New Jersey) | April 6, 2026 (2–1) | for Kalshi: sports event contracts on a DCM are swaps; federal law pre-empts state gambling law |
| 9th Circuit (Kalshi v. Nevada) | August 28, 2026 (3–0) | for Nevada: not swaps; no pre-emption |
| 4th Circuit (Maryland) | argued May 2026 | pending |
| 6th Circuit (Ohio, Tennessee) | — | pending |

A split between circuits makes Supreme Court review plausible. Meanwhile states keep suing — Massachusetts, Michigan, Washington, Nevada against Polymarket, criminal charges in Arizona, and a New York attorney-general suit seeking $36B — and on August 11, 2026 the CFTC used its emergency authority to require Kalshi to keep operating under federal core principles. The CFTC withdrew its 2024 rule proposal in February 2026, published an advance notice in March and a **proposed** rule on June 12, 2026 that would define “gaming” and set public-interest factors. It is not final.

Both sides have serious arguments. For federal exclusivity: these are exchange-traded derivatives, a state-by-state patchwork would fragment a national market, and markets produce useful information and hedging. For the states: a bet on a football game is a sports wager whatever the wrapper, gambling has always been a state police power, and Congress never clearly took it away — with real concerns about addiction and match integrity.

Integrity is the other frontier. Anyone who knows the outcome in advance can profit, and some events can be influenced by the people trading them. The CFTC brought its first such cases in 2026: on July 31 against former congressman George Santos, who traded a “Who will attend the State of the Union?” contract while posting misleading claims about attending ($17,569.98 disgorgement, a $17,500 penalty, a 3-year ban), and on August 28 against a White House teleprompter operator who traded presidential “mention” contracts with advance knowledge of speeches ($107,539.02 disgorgement, a $65,000 penalty, a 3-year ban). Other episodes — an account that reportedly made about $400k on Maduro-ouster markets shortly before the news — remain reports.

> [!FACT] State of play, as of September 2026
> - Combined Kalshi + Polymarket volume passed $45B in August 2026 (notional), after a World Cup peak above $50B in July.
> - Polymarket runs two venues (offshore on Polygon with pUSD collateral since April 2026; CFTC-regulated in the US since the November 2025 amended designation); Kalshi is an off-chain CFTC DCM.
> - Courts are split on sports contracts (3rd Circuit for Kalshi, 9th for Nevada); the CFTC's prediction-market rule is only proposed.
> - Insider-trading enforcement on event contracts has begun (July and August 2026 cases; a staff advisory on mention markets on September 22, 2026).

For Harbor, a small on-chain market on a game tournament raises the same questions at a smaller scale — who may trade, whether it counts as gambling where the players live, and who is liable if it resolves wrongly. That is for [[regulation]] and a lawyer, not for this course; nothing here is legal advice.

## @analogy
A prediction market is a weather vane made of money. Each trader is a gust: someone who has seen the injury report blows the vane one way, someone who watched last week's race blows it back. No single gust decides where it points; it settles where the pushes balance, and the stronger and better-informed pushes, which have more money behind them, count for more. Reading the market is reading the vane.

The complete set is what keeps the vane honest: every “yes, it will” is matched by “no, it won't” with the full dollar already in the box, so no one can blow on the vane without risking their own money. The Kelly rule is how hard a sensible gust should blow — enough to move things when you know something, never so hard that one wrong call knocks you over. And the Brier score is the town's record of whose gusts pointed the right way over a whole season.

Where it breaks: a weather vane cannot change the weather, but a trader sometimes can influence the event — a player betting on their own match, an official trading on a speech they wrote. A vane also doesn't care whether it stands in a casino or a stock exchange; courts do, and that decides who may build one.

## @misconceptions
- **“A price of 62 cents means Gull will win 62% of the time, guaranteed.”** — It is the market's current estimate, blurred by spread, fees, locked capital, longshot bias and thin liquidity. Good markets are well calibrated on average, not always right.
- **“A positive edge means you should bet as much as you can.”** — Edge says whether to bet; the Kelly fraction \((p - \pi)/(1 - \pi)\) says how much. Overbetting destroys long-run growth even with an edge.
- **“All prediction markets are on-chain.”** — Kalshi, the largest by US volume, is an off-chain, CFTC-regulated exchange; Polymarket settles on Polygon but also runs a separate CFTC-regulated US venue.
- **“Prediction-market volume is comparable across platforms.”** — Most report notional $1 contracts, trackers differ, and some report counts of contracts rather than dollars.
- **“The courts have settled that event contracts are legal everywhere.”** — The 3rd and 9th Circuits reached opposite conclusions on sports contracts in 2026, and the CFTC's rule is only proposed.

## @takeaways
- A YES share pays $1 or $0; YES + NO is a fully collateralized complete set worth exactly $1.
- The price of a $1 share reads as a probability; normalize by the sum of prices to remove the overround (2% in the Harbor Cup book, 61.8% for Gull).
- Expected profit per share is \(p - \pi\); the Kelly fraction \((p - \pi)/(1 - \pi)\) sizes the bet (Sam: 18.9% of the bankroll, $94.59), and half Kelly is the practical default.
- Brier and log scores are proper scoring rules: honest forecasts score best in expectation; the log score is the root of the LMSR market maker.
- Polymarket (hybrid CLOB, Polygon, pUSD, UMA resolution) and Kalshi (off-chain CFTC DCM) dominate; volume is notional and not directly comparable.
- As of September 2026 the swaps-versus-gambling question is split between federal circuits, the CFTC rule is proposed, and insider-trading enforcement has started.

## @quiz
1. The Harbor Cup YES share trades around $0.62. What is the most accurate reading?
   - [ ] Gull will certainly win, because the price is above 0.5
   - [x] The market's current estimate is about 62%, blurred by spread, fees and liquidity
   - [ ] Gull wins 62% of all finals it plays
   - [ ] 62% of traders bought YES
   > A $1 share's price reads as a probability estimate, not a certainty, a frequency or a head count. The spread (0.61/0.63), fees and thin liquidity add noise around it.
2. The best YES ask is $0.63 and the best NO ask is $0.39. What are the normalized probability for Gull and the overround?
   - [ ] 63% and 0%
   - [ ] 61% and 1%
   - [ ] 64.2% and 2%
   - [x] 61.8% and 2%
   > \(0.63 + 0.39 = 1.02\), so the overround is 2% (the spread), and \(0.63 / 1.02 = 61.8\%\).
3. Sam believes Gull wins with probability 0.70; YES costs $0.63. What fraction of the bankroll does the Kelly rule stake?
   - [x] About 18.9%
   - [ ] 70%
   - [ ] 7%
   - [ ] About 11.1%
   > \(f^* = (0.70 - 0.63)/(1 - 0.63) = 0.07/0.37 = 0.189\). 7% is the edge per share and 11.1% the expected return per dollar, not the stake.
4. Forecaster X always says 50%. Forecaster Y has a Brier score of 0.18 over the same season. What can you conclude?
   - [ ] X is better, because 0.25 > 0.18
   - [ ] They are equal, because both are below 0.5
   - [x] Y is better: X scores exactly 0.25, and lower Brier scores are better
   - [ ] Nothing: Brier scores cannot be compared between forecasters
   > Always forecasting 0.5 gives \((0.5 - o)^2 = 0.25\) on every event. Lower is better, so Y (0.18) beats the coin-flip baseline.
5. Which statement about Kalshi and Polymarket is correct as of September 2026?
   - [ ] Both settle every trade on Ethereum mainnet
   - [x] Kalshi is a CFTC-designated contract market with an off-chain order book; Polymarket International settles on Polygon with pUSD collateral
   - [ ] Kalshi is banned in the United States
   - [ ] Polymarket settles in USDC.e
   > Kalshi has been a DCM since November 2020 and is not on-chain. Polymarket's offshore venue settles CTF tokens on Polygon and has used pUSD since April 28, 2026 (USDC.e is the old collateral).
6. How did federal appeals courts rule on state bans of sports event contracts in 2026?
   - [ ] All circuits ruled for the states
   - [ ] The Supreme Court settled it in Kalshi's favor
   - [ ] No court has ruled yet
   - [x] They split: the 3rd Circuit found federal pre-emption (for Kalshi), the 9th Circuit did not (for Nevada)
   > April 6, 2026 (3rd Circuit, 2–1) and August 28, 2026 (9th Circuit, 3–0) reached opposite results; the 4th and 6th Circuits were pending, making Supreme Court review plausible.

## @further
- [Polymarket docs: Conditional Token Framework](https://docs.polymarket.com/developers/CTF/overview) — how outcome shares are split, merged and redeemed.
- [Hanson (2002): Logarithmic Market Scoring Rules](https://mason.gmu.edu/~rhanson/mktscore.pdf) — the scoring-rule view of markets, with the Iowa evidence; the bridge to the next lesson.
- [Pew Research: prediction-market trading volume](https://www.pewresearch.org/short-reads/2026/05/27/trading-volume-on-prediction-markets-has-soared-in-recent-months/) — dated volume and market-mix data.
- [3rd Circuit opinion, KalshiEX v. Flaherty](https://www2.ca3.uscourts.gov/opinarch/251922p.pdf) — the pre-emption argument in the court's words.
- [CFTC proposed rule: Prediction Markets; Public Interest Determinations](https://www.federalregister.gov/documents/2026/06/12/2026-11854/prediction-markets-public-interest-determinations) — what the regulator proposes to allow and forbid.
- [DLA Piper: tracking prediction-market litigation](https://www.dlapiper.com/en-us/insights/publications/2026/09/legal-status-at-odds-tracking-developments-in-prediction-markets-and-sports-betting) — a dated tracker of the state-versus-federal cases.

## @next
An order book needs people willing to quote both sides, and a 200-player Harbor Cup market won't have them. Can a contract quote every price itself, with a loss capped in advance at exactly $693.15? And who decides, on-chain, that Gull actually won? [[market-design]] builds the LMSR market maker and the optimistic oracle behind it.
