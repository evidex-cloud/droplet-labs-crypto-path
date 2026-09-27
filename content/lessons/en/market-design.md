---
id: market-design
prereqs: prediction-markets, oracles, amm
demo: market-design
---

# Prediction Market Design: LMSR, Order Books & Resolution

## @hook
The Harbor Cup market will have a few hundred traders at most. An order book would sit empty. Robin Hanson's LMSR market maker always quotes a price, charges every trader by a formula, and caps its own loss in advance — for Harbor, at exactly $693.15. Then someone must still decide, on-chain, who won.

## @bridge
[[prediction-markets]] traded against other people in an order book and scored forecasters with the log rule. Thin markets need an automated counterparty, just as the pool in [[amm]] replaced a book of HBR orders, and every market needs a trustworthy report of the result, the problem [[oracles]] introduced. This lesson designs both halves: the market maker (LMSR, FPMM, order books) and the resolution (optimistic oracles and their disputes). It builds Idea ④ — incentives: the market maker's subsidy is the price of information — and Idea ② — verification: resolution is an oracle problem.

## @intuition
Imagine the Harbor Cup market at 3 a.m. Sam wants to buy YES, but nobody is awake to sell. In an order book nothing happens. What Sam needs is a **market maker**: someone who is always willing to trade, at a price that moves when people trade with it.

A human bookmaker would do that, but would also want to be sure of not going bankrupt. Hanson's **logarithmic market scoring rule** (LMSR) is a bookmaker written as a formula. The contract keeps a tally of how many YES and NO shares it has sold. The more YES it has sold, the more expensive the next YES becomes. Prices are always between 0 and 1 and always add up to 1, so they can be read as probabilities. And the maximum the contract can ever lose is fixed on day one.

> [!REMI] The DAO buys information
> HIP-1 in [[daos]] sent 700 USDC to the Harbor Cup market. That is the subsidy for an LMSR with liquidity parameter \(b = 1{,}000\): its worst-case loss is \(1{,}000 \times \ln 2 = \$693.15\). The market opens at 50% for Gull. Sam and a few other players who, like Sam, put Gull's chances at 70% keep buying until the price stops exactly at 70%: 847.30 YES shares for $510.83 in total, an average of 0.603 per share. If Gull wins, the buyers collect $847.30; if Tern wins, they have lost $510.83. The DAO's money has bought something: a price that now reflects what they know.

Why would a DAO pay for that? Because an honest price is useful — to players deciding whom to cheer, to the studio deciding how to schedule the next season, and to a futarchy-style experiment deciding policy ([[governance]]). The subsidy is the cost of getting people who know something to reveal it. And the loss is *bounded*: however traders behave, the DAO cannot lose more than $693.15.

> [!THINK] The worst-case loss is $693.15. In what situation does the DAO actually lose all of it?
> Predict before you open the answer.
> ---
> When traders push the price of the eventual winner all the way from 50% to (nearly) 100%. Each trader is paid as if scored with the log rule, so the traders' total profit is \(b \ln(p_{\text{final}}/p_{\text{start}}) = 1{,}000 \ln(1/0.5) = \$693.15\) at most. If nobody trades, the DAO loses nothing; if the price ends at 70% and Gull wins, the DAO loses \(1{,}000 \ln(0.7/0.5) = \$336.47\).

A second design, the **fixed-product market maker** (FPMM), is the pool you met in [[amm]] applied to outcome tokens: a pool holds YES and NO tokens and keeps their product constant. It needs liquidity providers instead of a sponsor, and near 50% it behaves almost exactly like an LMSR. For big, busy markets, both give way to an ordinary **order book** of professional market makers.

The other half of market design is less glamorous and more dangerous: **resolution**. A contract cannot watch the Harbor Cup final. Someone must report “Gull won”, and the system must make lying expensive. Polymarket uses UMA's **optimistic oracle**: anyone can propose an answer by posting a bond; if no one disputes it within two hours, it stands; a dispute escalates, eventually to a vote of UMA token holders. It works most of the time — and its failures have been famous.

We'll take it in six parts:

- ① The LMSR cost function
- ② Bounded loss and choosing \(b\)
- ③ FPMM and order books
- ④ Resolution: the optimistic oracle
- ⑤ Manipulation, combinatorial markets and futarchy
- ⑥ Design notes and the state of play (2026)

## @mechanics

### ① The LMSR cost function

Let \(q_i\) be the number of shares of outcome \(i\) the market maker has sold so far. The LMSR keeps one number, the cost function:

$$
C(\mathbf{q}) = b \ln \sum_{i=1}^{n} e^{q_i / b}
$$

where \(\mathbf{q} = (q_1, \dots, q_n)\) are the outstanding shares of the \(n\) outcomes, \(b > 0\) is the liquidity parameter (in dollars), and \(\ln\) the natural logarithm. A trade that changes \(\mathbf{q}\) to \(\mathbf{q}'\) costs \(C(\mathbf{q}') - C(\mathbf{q})\) — the market maker charges the change in \(C\). The instantaneous price of outcome \(i\) is the derivative of \(C\):

$$
p_i = \frac{\partial C}{\partial q_i} = \frac{e^{q_i/b}}{\sum_{j} e^{q_j/b}}
$$

where \(p_i\) is the price of one share of outcome \(i\). This is the **softmax** of \(\mathbf{q}/b\): every price is between 0 and 1, and they sum to exactly 1. For two outcomes it simplifies to a logistic curve, \(p_{\text{YES}} = 1/\big(1 + e^{-(q_{\text{YES}} - q_{\text{NO}})/b}\big)\): the price depends only on the *net* number of YES shares sold.

> [!EXAMPLE] The push to 70%, step by step
> Start: \(\mathbf{q} = (0, 0)\), \(C = 1{,}000 \ln(e^0 + e^0) = 1{,}000 \ln 2 = 693.15\), prices 50/50.
> To reach 70%, the net YES shares must satisfy \(q_{\text{YES}} - q_{\text{NO}} = b \ln\frac{0.7}{0.3} = 1{,}000 \ln\frac{7}{3} = 847.30\).
> New cost: \(C(847.30, 0) = 1{,}000 \ln(e^{0.8473} + 1) = 1{,}000 \ln(10/3) = 1{,}203.97\).
> The buyers pay \(1{,}203.97 - 693.15 = 1{,}000 \ln\frac{5}{3} = \$510.83\) for 847.30 shares: an average of 0.603, between the start price 0.50 and the end price 0.70 (computed with `lmsrSharesForPrice` in `_defi.js`).

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="LMSR YES price against net shares for three values of b">
<line x1="60" y1="210" x2="645" y2="210" class="fx-axis"/><line x1="60" y1="30" x2="60" y2="210" class="fx-axis"/>
<line x1="60" y1="120" x2="640" y2="120" class="fx-grid"/><line x1="60" y1="84" x2="640" y2="84" class="fx-grid"/><line x1="350" y1="30" x2="350" y2="210" class="fx-grid"/>
<text x="52" y="214" text-anchor="end" class="fx-t-sm">0%</text><text x="52" y="124" text-anchor="end" class="fx-t-sm">50%</text><text x="52" y="88" text-anchor="end" class="fx-t-sm">70%</text><text x="52" y="34" text-anchor="end" class="fx-t-sm">100%</text>
<text x="60" y="228" text-anchor="middle" class="fx-t-sm">−3,000</text><text x="205" y="228" text-anchor="middle" class="fx-t-sm">−1,500</text><text x="350" y="228" text-anchor="middle" class="fx-t-sm">0</text><text x="495" y="228" text-anchor="middle" class="fx-t-sm">1,500</text><text x="640" y="228" text-anchor="middle" class="fx-t-sm">3,000</text>
<text x="350" y="246" text-anchor="middle" class="fx-t-sm">net YES shares sold (YES shares − NO shares)</text>
<polyline fill="none" class="fx-line-btc" points="60.0,209.6 84.2,209.3 108.3,208.8 132.5,208.0 156.7,206.8 180.8,204.7 205.0,201.5 229.2,196.3 253.3,188.5 277.5,177.2 301.7,161.6 325.8,142.0 350.0,120.0 374.2,98.0 398.3,78.4 422.5,62.8 446.7,51.5 470.8,43.7 495.0,38.5 519.2,35.3 543.3,33.2 567.5,32.0 591.7,31.2 615.8,30.7 640.0,30.4"/>
<polyline fill="none" class="fx-line-hl fx-line-thick" points="60.0,201.5 84.2,199.2 108.3,196.3 132.5,192.8 156.7,188.5 180.8,183.4 205.0,177.2 229.2,169.9 253.3,161.6 277.5,152.3 301.7,142.0 325.8,131.2 350.0,120.0 374.2,108.8 398.3,98.0 422.5,87.7 446.7,78.4 470.8,70.1 495.0,62.8 519.2,56.6 543.3,51.5 567.5,47.2 591.7,43.7 615.8,40.8 640.0,38.5"/>
<polyline fill="none" class="fx-line-blue" points="60.0,177.2 84.2,173.7 108.3,169.9 132.5,165.9 156.7,161.6 180.8,157.0 205.0,152.3 229.2,147.2 253.3,142.0 277.5,136.7 301.7,131.2 325.8,125.6 350.0,120.0 374.2,114.4 398.3,108.8 422.5,103.3 446.7,98.0 470.8,92.8 495.0,87.7 519.2,83.0 543.3,78.4 567.5,74.1 591.7,70.1 615.8,66.3 640.0,62.8"/>
<circle cx="431.9" cy="84.0" r="5" class="fx-fill-orange"/><text x="440" y="116" class="fx-t-hl">847.30 YES → 70% for $510.83</text>
<line x1="76" y1="44" x2="100" y2="44" class="fx-line-btc"/><text x="106" y="48" class="fx-t-sm">b = 500 (steep, cheap to move)</text>
<line x1="76" y1="62" x2="100" y2="62" class="fx-line-hl fx-line-thick"/><text x="106" y="66" class="fx-t-sm">b = 1,000 (Harbor)</text>
<line x1="76" y1="80" x2="100" y2="80" class="fx-line-blue"/><text x="106" y="84" class="fx-t-sm">b = 2,000 (deep, costly to move)</text>
</svg>
<figcaption>Figure 1 · The LMSR's YES price is a logistic curve in the net shares sold. A larger \(b\) flattens the curve: the same purchase moves the price less, so the market is deeper — and the sponsor's worst-case loss grows in proportion.</figcaption>
</figure>

### ② Bounded loss and choosing b

Why is the market maker's loss capped? Start from equal prices \(1/n\). Whatever happens, the market maker collects \(C(\mathbf{q}_{\text{end}}) - C(\mathbf{0})\) and pays out \(q_i\) for the winning outcome \(i\). Since \(C(\mathbf{q}) \ge q_i\) for every \(i\) (the log of a sum is at least the log of one of its terms), the loss is at most \(C(\mathbf{0}) = b \ln n\):

$$
\text{max loss} = b \ln n
$$

where \(b\) is the liquidity parameter and \(n\) the number of outcomes. For Harbor: \(1{,}000 \ln 2 = \$693.15\). A three-way market with the same \(b\) could lose \(1{,}000 \ln 3 = \$1{,}098.61\); a winner-of-eight-teams market \(1{,}000 \ln 8 = \$2{,}079.44\).

\(b\) sets the market's depth. Differentiating the binary price gives

$$
\frac{\partial p}{\partial q} = \frac{p\,(1 - p)}{b}
$$

where \(p\) is the current YES price and \(q\) the net YES shares. At 50% and \(b = 1{,}000\) one share moves the price by \(0.25/1{,}000 = 0.025\) percentage points; moving from 50% to 51% takes 40.0 shares and costs $20.20. The table shows the trade-off for the same move (50% → 70%) and the matching subsidy:

| \(b\) | Shares to reach 70% | Cost | Worst-case loss \(b \ln 2\) |
|---|---|---|---|
| 100 | 84.73 | $51.08 | $69.31 |
| 1,000 (Harbor) | 847.30 | $510.83 | $693.15 |
| 10,000 | 8,472.98 | $5,108.26 | $6,931.47 |

Everything scales with \(b\): **depth is bought with subsidy**. A rule of thumb follows directly: pick the largest \(b\) you can afford to lose, \(b = \text{budget} / \ln n\). Harbor's 700 USDC budget gives \(b = 700 / \ln 2 \approx 1{,}010\), so \(b = 1{,}000\) fits with a little to spare. Pushing a price to the extremes gets expensive fast: from 50% to 90% costs $1,609.44, to 99% costs $3,912.02. Variants such as the liquidity-sensitive LMSR let \(b\) grow with trading volume, so a busy market deepens itself and the sponsor can take a fee.

> [!DEEP] Why it is called a scoring rule
> In the LMSR, a trader who moves the price of outcome \(i\) from \(p_i\) to \(p_i'\) earns, if \(i\) happens, exactly \(b \ln(p_i'/p_i)\) — the difference of two log scores ([[prediction-markets]]). The buyers moved YES from 0.5 to 0.7: \(1{,}000 \ln(0.7/0.5) = +\$336.47\) if Gull wins, \(1{,}000 \ln(0.3/0.5) = -\$510.83\) if not. Each trader is paid for improving the forecast, as judged by a proper scoring rule; the market maker pays the sum of all improvements, which telescopes to \(b \ln(p_{\text{final}}/p_{\text{start}}) \le b \ln n\). Hanson described this in a working paper dated January 2002, *Logarithmic Market Scoring Rules for Modular Combinatorial Information Aggregation*.

### ③ FPMM and order books

Gnosis's **fixed-product market maker** is Uniswap's \(x \cdot y = k\) ([[amm]]) applied to outcome tokens. The pool holds YES and NO balances \(Y\) and \(N\) with \(Y \cdot N = k\). A buyer of YES with \(a\) dollars (after fees) first mints \(a\) complete sets, adding \(a\) to both balances, then takes out YES until the product is back to \(k\):

$$
\Delta_{\text{YES}} = Y + a - \frac{Y\,N}{N + a}, \qquad p_{\text{YES}} = \frac{N}{Y + N}
$$

where \(\Delta_{\text{YES}}\) is the number of YES shares received, \(Y, N\) the pool's balances before the trade, \(a\) the collateral after fees and \(p_{\text{YES}}\) the pool's price. Harbor's comparison pool with 1,000 YES and 1,000 NO: 100 USDC buys \(1{,}100 - 1{,}000{,}000/1{,}100 = 190.91\) YES at an average of $0.5238; the pool becomes 909.09 YES / 1,100 NO and YES rises to \(1{,}100 / 2{,}009.09 = 54.75\%\). With a 2% fee the same 100 USDC buys 187.25 YES. The same 100 USDC in the \(b = 1{,}000\) LMSR buys 190.90 YES and moves the price to 54.76% — **near 50% the two designs are nearly indistinguishable**.

They differ in who pays. In an LMSR a **sponsor** pays a bounded subsidy. In an FPMM the **liquidity providers** take the other side of every trade and earn fees. At resolution, prices jump to 0 or 1, so the LPs' impermanent loss ([[lp-economics]]) becomes permanent: if Gull wins after the 100 USDC trade, the pool's 909.09 YES are worth $909.09 while its 1,100 NO are worth nothing. LPs in an outcome pool are systematically short the information of informed traders, which is why FPMM markets need fees and incentives, and why their loss is not capped the way an LMSR sponsor's is.

For large markets, both yield to a **central limit order book** (CLOB). Professional market makers post bids and asks, spreads tighten to a cent, and no one has to subsidize depth. Polymarket runs a hybrid CLOB: EIP-712-signed orders matched off-chain, settled on Polygon ([[prediction-markets]]); Kalshi runs an off-chain CLOB. The practical rule: automated market makers for the long tail of small questions, order books where volume can pay for professional liquidity.

### ④ Resolution: the optimistic oracle

A market is only as good as its answer key. Polymarket resolves through **UMA's optimistic oracle** (via its UmaCtfAdapter), with these parameters in its documentation (September 2026):

- A **proposer** posts the answer together with a **$750 pUSD bond**.
- A **2-hour challenge window** follows. If no one disputes, the answer stands and the bond is returned.
- A **disputer** can challenge by posting an equal bond. After a first dispute, a new proposal round runs; a second dispute escalates to UMA's **DVM**, a vote of UMA token holders lasting about 48 hours. An escalated market takes about 4–6 days in total.
- The winner of a dispute gets their bond back **plus half of the loser's bond**.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The optimistic oracle's dispute flow as used by Polymarket">
<defs><marker id="market-design-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="20" width="160" height="50" rx="8" class="fx-hl"/><text x="94" y="41" text-anchor="middle" class="fx-t-b">Propose answer</text><text x="94" y="59" text-anchor="middle" class="fx-t-sm">+ $750 bond</text>
<rect x="224" y="20" width="160" height="50" rx="8" class="fx-box"/><text x="304" y="41" text-anchor="middle" class="fx-t-b">Challenge window</text><text x="304" y="59" text-anchor="middle" class="fx-t-sm">2 hours</text>
<rect x="434" y="20" width="230" height="50" rx="8" class="fx-ok"/><text x="549" y="41" text-anchor="middle" class="fx-t-b">No dispute: settles</text><text x="549" y="59" text-anchor="middle" class="fx-t-sm">bond returned</text>
<rect x="224" y="112" width="160" height="50" rx="8" class="fx-btc"/><text x="304" y="133" text-anchor="middle" class="fx-t-b">Dispute</text><text x="304" y="151" text-anchor="middle" class="fx-t-sm">new proposal round</text>
<rect x="434" y="112" width="230" height="50" rx="8" class="fx-blue"/><text x="549" y="133" text-anchor="middle" class="fx-t-b">2nd dispute: DVM vote</text><text x="549" y="151" text-anchor="middle" class="fx-t-sm">UMA holders, about 48 h</text>
<line x1="174" y1="45" x2="222" y2="45" class="fx-line" marker-end="url(#market-design-ah)"/>
<line x1="384" y1="45" x2="432" y2="45" class="fx-line-ok" marker-end="url(#market-design-ah)"/>
<line x1="304" y1="70" x2="304" y2="110" class="fx-line-bad" marker-end="url(#market-design-ah)"/><text x="312" y="95" class="fx-t-bad">disputer posts $750</text>
<line x1="384" y1="137" x2="432" y2="137" class="fx-line" marker-end="url(#market-design-ah)"/>
<text x="340" y="196" text-anchor="middle" class="fx-t">winner: own bond back + half of the loser's bond</text>
<text x="340" y="216" text-anchor="middle" class="fx-t-sm">an escalated market takes about 4–6 days in total</text>
</svg>
<figcaption>Figure 2 · Resolution by optimistic oracle. Most answers are never disputed and settle after two hours; the rare escalations end in a token-holder vote, which is where the system's real security — and its weakest point — sits.</figcaption>
</figure>

Is lying profitable? A simple model: a dishonest proposer gains \(G\) if the false answer stands; with probability \(d\) someone disputes within the window, and with probability \(h\) the final vote is honest. Ignoring the half-bond reward:

$$
\E[\text{lie}] = (1 - d h)\,G - d h\,B \;<\; 0 \iff d h > \frac{G}{G + B}
$$

where \(G\) is the liar's gain, \(B\) the bond, \(d\) the chance of a dispute and \(h\) the chance of an honest vote. With \(G = \$50{,}000\) and \(B = \$750\), lying loses money only if \(dh > 50{,}000/50{,}750 = 0.9852\). At \(d = 0.95\), \(h = 0.99\) the expected value of lying is \(+\$2{,}270\); at \(d = 1\), \(h = 0.99\) it is \(-\$242.50\). **The bond deters only small lies; for large markets the security rests on watchers who always dispute and on an honest vote.** The inline game below lets you move each input:

::demo[market-design-oracle]

That puts the pressure on the vote. In March 2025 a market on a US–Ukraine minerals deal (over $7M traded) resolved “Yes” although no deal had been signed by the deadline; one holder reportedly cast about 5M UMA across three accounts, roughly a quarter of the vote. Polymarket called the episode “unprecedented” and did not refund traders. Weeks later a market on whether Zelenskyy would wear a suit (reports put volume at $160–240M) turned on what counts as a suit; after disputes it resolved “No” in early July 2025.

> [!WARN] Ambiguity is a vulnerability
> Most resolution fights are not about lies but about **wording**: what counts as “signed”, a “suit”, “by the deadline”, “officially announced”. A market is a contract; write the question with the source of truth, the deadline and the edge cases spelled out (“per the official Harbor Cup results page; if the final is canceled, resolves NO”). Every ambiguity is an option handed to whoever controls the vote.

### ⑤ Manipulation, combinatorial markets and futarchy

**Manipulation.** Anyone can push an LMSR price — at a price. Moving Harbor's market from 70% to 90% costs \(b \ln\frac{0.3}{0.1} = 1{,}000 \ln 3 = \$1{,}098.61\). If the true probability is 70%, the manipulator's expected loss is \(b\) times the Kullback–Leibler divergence between the truth and the pushed price: \(1{,}000\,[0.7 \ln\frac{0.7}{0.9} + 0.3 \ln\frac{0.3}{0.1}] = \$153.66\), which informed traders collect by pushing the price back. Manipulation subsidizes accuracy, as long as someone informed is watching. The dangerous cases are the ones where the manipulator profits *outside* the market: a player who can throw a match, or a trader with a position elsewhere that depends on the quoted probability.

**Combinatorial markets.** One LMSR can price many outcomes with one subsidy — that was the point of Hanson's paper title. “Which of 8 teams wins the Cup?” costs at most \(b \ln 8\). Questions that combine events (“Gull wins *and* the final lasts over 40 minutes”) multiply the outcome space: \(k\) binary events have \(2^k\) joint outcomes, and exact pricing quickly becomes computationally expensive. Real systems restrict which combinations may be traded.

**Futarchy** puts markets in charge of decisions ([[governance]]). For each proposal, two *conditional* markets trade a welfare metric — “HBR price if HIP-3 passes” and “if it fails” — and the proposal is adopted if the first price is higher; trades in the branch that didn't happen are reverted. Both markets need liquidity, which is exactly where an LMSR subsidy helps. MetaDAO on Solana runs decision markets with real money; Optimism's 2025 experiment used play money, with the caveats discussed in [[governance]].

### ⑥ Design notes and the state of play (2026)

| Mechanism | Who pays for liquidity | Loss bound | Best for |
|---|---|---|---|
| LMSR | a sponsor (subsidy) | \(b \ln n\), fixed in advance | small or new markets, many outcomes, futarchy |
| FPMM | liquidity providers (fees) | none for LPs; loss becomes permanent at resolution | medium markets with fee-paying flow |
| CLOB | professional makers (spread) | none; makers manage their own risk | large, liquid markets |

Harbor's final design: an LMSR with \(b = 1{,}000\) funded by HIP-1's 700 USDC; the question written with a named source of truth and a cancellation rule; resolution through an optimistic oracle with a bond; and the DAO's guardian able to pause trading if the question itself turns out to be broken. The price Sam and others produce is public information the studio can use — the reason the DAO paid for it.

> [!FACT] State of play, as of September 2026
> - Polymarket, the largest on-chain venue, runs a hybrid CLOB on Polygon with pUSD collateral and resolves via UMA's optimistic oracle ($750 bond, 2-hour window, escalation to a DVM vote, 4–6 days if disputed).
> - Kalshi, the largest US venue, is an off-chain CLOB regulated by the CFTC.
> - Automated market makers (LMSR, FPMM) survive where volume is thin: small community markets, decision markets and futarchy experiments such as MetaDAO.
> - Resolution disputes (the Ukraine minerals market, March 2025; the Zelenskyy suit market, July 2025) remain the sharpest open problem, together with oracle-vote concentration.

## @analogy
The LMSR is a patient bookmaker with a fixed float in the till. It will always quote you a price, day or night. Each time someone backs Gull, it shortens Gull's odds by a formula, so the next backer pays more. It never needs to find a customer for the other side, because it *is* the other side. And the float in the till — \(b \ln n\) — is the most it can ever pay out beyond what it has taken in: the owner decides that amount on day one and can sleep at night. A bigger float means gentler price moves and a deeper market; it also means a bigger possible bill.

The FPMM is the same bookmaker replaced by a shared tip jar that local shopkeepers stock with YES and NO chits; they earn the fees and bear the losses. The order book is the busy racecourse, where professional bookmakers shout competing prices and no one needs a float from the owner.

Resolution is the steward who declares the winner. In the optimistic design, anyone may call the result by putting money on the table; if nobody objects for two hours, that is the result. An objection sends it to a panel of token holders. Where the analogy breaks: a real racecourse steward is a known, accountable person, and a photo finish is judged by a camera. On-chain, the final judge is a vote of anonymous token holders — and the size of their holdings, not a camera, is what decides a close call.

## @misconceptions
- **“The LMSR sponsor can lose unlimited money if traders are right.”** — The loss is capped at \(b \ln n\) no matter what: $693.15 for Harbor's binary market with \(b = 1{,}000\).
- **“A larger b just means a bigger subsidy.”** — It also means a deeper market: each share moves the price by \(p(1-p)/b\), so the same purchase moves a \(b = 10{,}000\) market ten times less than a \(b = 1{,}000\) one.
- **“FPMM liquidity providers only earn fees.”** — They are the counterparty to every trade; at resolution prices jump to 0 or 1 and their impermanent loss becomes permanent.
- **“A $750 bond keeps a $200M market honest.”** — The bond deters small lies. For large markets the security depends on disputers who always challenge and on an honest token-holder vote.
- **“Resolution fights are about liars.”** — Most are about ambiguous wording (“signed”, “suit”, “officially”). Writing the question precisely is part of market design.

## @takeaways
- The LMSR charges \(C(\mathbf{q}') - C(\mathbf{q})\) with \(C(\mathbf{q}) = b \ln \sum_i e^{q_i/b}\); prices are the softmax of \(\mathbf{q}/b\) and always sum to 1.
- Its worst-case loss is \(b \ln n\) ($693.15 for Harbor); depth per share is \(p(1-p)/b\), so depth is bought with subsidy; choose \(b = \text{budget}/\ln n\).
- Each LMSR trader is paid a log-score improvement \(b \ln(p'/p)\); manipulation costs the manipulator \(b\) times a KL divergence, which informed traders collect.
- The FPMM is \(x \cdot y = k\) on outcome tokens (100 USDC → 190.91 YES, 54.75%); LPs bear the risk; big markets use order books.
- Resolution by optimistic oracle ($750 bond, 2-hour window, token-holder vote) deters small lies; big markets depend on disputers, an honest vote and precise wording.

## @quiz
1. Harbor's LMSR has \(b = 1{,}000\) and two outcomes. What is the most the DAO can lose, whatever traders do?
   - [ ] Nothing, because traders pay for every share
   - [ ] $1,000
   - [ ] $510.83
   - [x] $693.15
   > The bound is \(b \ln n = 1{,}000 \ln 2 = 693.15\). $510.83 is what the buyers paid to move the price from 50% to 70%.
2. Starting from 50/50, traders buy 847.30 YES for $510.83 in total and Gull wins. How much does the market maker lose on these trades?
   - [x] $336.47
   - [ ] $847.30
   - [ ] $510.83
   - [ ] $693.15
   > It pays out $847.30 and collected $510.83: \(847.30 - 510.83 = 336.47 = 1{,}000 \ln(0.7/0.5)\), the buyers' log-score improvement.
3. What happens if Harbor doubles \(b\) from 1,000 to 2,000?
   - [ ] Prices react twice as fast, and the subsidy is halved
   - [ ] Nothing changes except the fee
   - [x] Each share moves the price half as much, and the worst-case subsidy doubles to $1,386.29
   - [ ] The market can then have more than two outcomes
   > Price sensitivity is \(p(1-p)/b\) and the loss bound is \(b \ln 2\): a deeper market costs a proportionally larger subsidy (\(2{,}000 \ln 2 = 1{,}386.29\)).
4. In an FPMM seeded with 1,000 YES and 1,000 NO (no fee), what does 100 USDC of YES buy, and where does the price go?
   - [ ] 100 YES; the price stays at 50%
   - [x] 190.91 YES; the YES price rises to about 54.75%
   - [ ] 181.82 YES; the YES price rises to 60%
   - [ ] 200 YES; the YES price rises to 55%
   > Mint 100 sets (1,100 / 1,100), then remove YES until \(Y \cdot N = 10^6\): \(1{,}100 - 10^6/1{,}100 = 190.91\). The new price is \(1{,}100/(909.09 + 1{,}100) = 54.75\%\).
5. On Polymarket, what happens when nobody disputes a proposed answer within the two-hour window?
   - [ ] The question automatically goes to a UMA token-holder vote
   - [ ] The market is voided and everyone is refunded
   - [ ] Polymarket's staff decide the outcome
   - [x] The proposed answer stands and the proposer's $750 bond is returned
   > Undisputed answers settle optimistically. Only disputes lead to a new proposal round and, on a second dispute, to the DVM vote.
6. Why is a $750 bond not enough, by itself, to keep a very large market honest?
   - [ ] Because bonds are refunded to liars
   - [ ] Because the bond is paid in pUSD rather than ETH
   - [x] Because the gain from a false resolution can dwarf the bond, so honesty depends on someone disputing and on an honest token-holder vote
   - [ ] Because the challenge window is too long
   > Lying is unprofitable only if \(dh > G/(G + B)\). With \(G\) in the millions and \(B = 750\), that requires near-certain disputes and an honest vote — which is why vote concentration (the March 2025 minerals case) matters.

## @further
- [Hanson (2002): Logarithmic Market Scoring Rules for Modular Combinatorial Information Aggregation](https://mason.gmu.edu/~rhanson/mktscore.pdf) — the LMSR, its bounded loss and the scoring-rule view, from the source.
- [Polymarket docs: resolution via UMA](https://docs.polymarket.com/developers/resolution/UMA) — the bond, the 2-hour window and the escalation path.
- [Polymarket docs: Conditional Token Framework](https://docs.polymarket.com/developers/CTF/overview) — the outcome tokens every market design here trades.
- [The Block: the UMA whale and the minerals market](https://www.theblock.co/post/348171/polymarket-says-governance-attack-by-uma-whale-to-hijack-a-bets-resolution-is-unprecedented) — a resolution captured by concentrated votes.
- [CoinDesk: the Zelenskyy suit market](https://www.coindesk.com/markets/2025/07/07/polymarket-embroiled-in-usd160m-controversy-over-whether-zelensky-wore-a-suit-at-nato) — what ambiguous wording costs.
- [Optimism: futarchy v1 preliminary findings](https://gov.optimism.io/t/futarchy-v1-preliminary-findings/10062) — conditional markets used for real decisions, with honest caveats.

## @next
Harbor now has a token, a pool, a treasury governed by a DAO and a market on its own tournament — all on Base. Should it also live on Solana, or on a chain of its own? Before touring chains one by one, [[l1-design-space]] lays out the axes every blockchain chooses along: state model, execution, consensus and fees.
