---
id: stablecoins
prereqs: why-crypto, erc20, launch-mechanisms
demo: stablecoins
---

# Stablecoins: Dollars On-chain

## @hook
Sam paid Remi 25 USDC: an ERC-20 balance inside a contract on Base. Nothing in that code says “worth one dollar”. Two things keep it there: a promise (a dollar in reserve for every token) and a trade (whoever may redeem profits when the price slips). This lesson opens both, and shows who can freeze your coins.

## @bridge
In [[launch-mechanisms]] HBR's price was meant to move: bonding curves and pools let the market decide what the token is worth. Harbor also needs the opposite, a token whose price never moves, so a pass costs 25 dollars today and next month. That token is a stablecoin: an [[erc20]] balance with a company, a bank account and an arbitrage loop behind it. Back in [[why-crypto]] we saw how cheap the payment itself is; now we look at the dollar being paid. This lesson builds Idea ④ — incentives: arbitrageurs are paid to hold the peg and the issuer is paid by the interest on its reserves. It also builds Idea ③ — ownership: the issuer can freeze any address.

## @intuition
Suppose Harbor priced its early-access pass in ETH instead. At an illustrative $2,700 per ETH, a $25 pass is \(25 / 2{,}700 \approx 0.00926\) ETH. If ETH falls 10% next week, the same 0.00926 ETH is worth $22.50, and Remi has to reprice every item in the shop. Players hate that, and so do accountants. Anyone who wants to *pay* on a blockchain, rather than speculate, wants a unit that stays put.

A **stablecoin** is a token designed to be worth exactly one unit of something else, almost always one US dollar. There are several ways to build one ([[stablecoin-designs]] compares them). This lesson is about the kind that dominates by far: the **fiat-backed** stablecoin, where a company holds a real dollar (or a Treasury bill) for every token. USDT (issued by Tether) and USDC (issued by Circle) are the two giants.

The machine has three moves:

1. **Mint.** A verified business customer, such as an exchange or a market maker, wires $1,000,000 to the issuer. The issuer calls `mint` and 1,000,000 new tokens appear in the customer's address. The issuer now owes $1,000,000 more and holds $1,000,000 more.
2. **Circulate.** From then on the tokens move like any [[erc20]] balance. When Sam pays Remi, nobody asks the issuer; the token contract subtracts from Sam and adds to Remi.
3. **Redeem.** A customer sends tokens back. The issuer burns them and wires dollars out. Supply shrinks by exactly what was paid out.

The mint/redeem window is only open to onboarded businesses. Sam and Remi never use it. So why does USDC in Sam's wallet stay at $1? Because of the people who *can* use the window.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The mint and redeem loop that keeps a fiat-backed stablecoin near one dollar">
<defs><marker id="stablecoins-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="170" rx="10" class="fx-box"/><text x="85" y="52" text-anchor="middle" class="fx-t-b">Issuer (Circle)</text>
<rect x="22" y="66" width="126" height="120" rx="8" class="fx-area-ok"/><text x="85" y="88" text-anchor="middle" class="fx-t-b">Reserves</text>
<text x="85" y="110" text-anchor="middle" class="fx-t-sm">overnight repo</text><text x="85" y="128" text-anchor="middle" class="fx-t-sm">T-bills</text><text x="85" y="146" text-anchor="middle" class="fx-t-sm">cash at banks</text><text x="85" y="172" text-anchor="middle" class="fx-t-sm">assets A ≥ coins L</text>
<rect x="265" y="80" width="150" height="80" rx="10" class="fx-hl"/><text x="340" y="112" text-anchor="middle" class="fx-t-b">Verified customer</text><text x="340" y="132" text-anchor="middle" class="fx-t-sm">exchanges, traders</text>
<rect x="520" y="30" width="150" height="120" rx="10" class="fx-box2"/><text x="595" y="52" text-anchor="middle" class="fx-t-b">Market</text><text x="595" y="74" text-anchor="middle" class="fx-t-sm">DEX pools,</text><text x="595" y="90" text-anchor="middle" class="fx-t-sm">exchanges</text><text x="595" y="124" text-anchor="middle" class="fx-t-hl">price p</text>
<rect x="520" y="210" width="150" height="56" rx="10" class="fx-box"/><text x="595" y="234" text-anchor="middle" class="fx-t-b">Holders</text><text x="595" y="252" text-anchor="middle" class="fx-t-sm">Sam, Remi, …</text>
<line x1="160" y1="96" x2="262" y2="96" class="fx-line-ok" marker-end="url(#stablecoins-ah)"/><text x="212" y="72" text-anchor="middle" class="fx-t-ok">① mint</text><text x="212" y="88" text-anchor="middle" class="fx-t-sm">$1 in, coin out</text>
<line x1="265" y1="146" x2="163" y2="146" class="fx-line-bad" marker-end="url(#stablecoins-ah)"/><text x="212" y="166" text-anchor="middle" class="fx-t-bad">④ redeem</text><text x="212" y="182" text-anchor="middle" class="fx-t-sm">coin in, $1 out</text>
<line x1="415" y1="96" x2="517" y2="96" class="fx-line" marker-end="url(#stablecoins-ah)"/><text x="467" y="72" text-anchor="middle" class="fx-t">② sell</text><text x="467" y="88" text-anchor="middle" class="fx-t-sm">when p &gt; $1</text>
<line x1="520" y1="134" x2="418" y2="134" class="fx-line" marker-end="url(#stablecoins-ah)"/><text x="467" y="154" text-anchor="middle" class="fx-t">③ buy</text><text x="467" y="170" text-anchor="middle" class="fx-t-sm">when p &lt; $1</text>
<line x1="595" y1="153" x2="595" y2="206" class="fx-line-muted" marker-start="url(#stablecoins-ah)" marker-end="url(#stablecoins-ah)"/><text x="588" y="186" text-anchor="end" class="fx-t-sm">everyday trades</text>
<text x="340" y="290" text-anchor="middle" class="fx-t-sm">Each loop mints or burns coins until the market price is back near $1</text>
</svg>
<figcaption>Figure 1 · The peg is a loop, not a law. When the market price \(p\) is above $1, a verified customer mints at $1 and sells (②); when it is below, the customer buys cheap and redeems at $1 (③ then ④). Ordinary holders only ever touch the market box.</figcaption>
</figure>

Suppose a large holder dumps USDC on a DEX and the price drops to $0.995. A verified customer spends $1,000,000 there, receives about 1,005,025 USDC, and redeems them at the issuer for $1,005,025. That is roughly $5,000 before costs for a day's work, and the customer's buying pushes the market price back up. If USDC trades at $1.005 instead, the customer mints at $1 and sells. **The peg holds because deviating from it pays someone to fix it.**

> [!THINK] Sam can't redeem at Circle, and Remi can't either. If every verified customer took a week off, what would hold USDC at $1 on a DEX?
> Predict before you open the answer.
> ---
> Nothing mechanical. The price would drift with supply and demand in the pool, held only by traders who *expect* the window to reopen and buy cheap coins to redeem later. That expectation is worth something, but it is weaker than arbitrage: in March 2023, with the window shut for a weekend and doubts about the reserves, USDC fell to $0.8767 (mechanics ③).

Because a stablecoin is just an ERC-20, a payment is an ordinary contract call. Here is Sam's 25 USDC to Remi byte by byte, plus the two switches only the issuer holds:

::demo[stablecoins-transfer]

> [!REMI] Harbor prices passes in USDC
> Remi lists the early-access pass at 25 USDC: \(25 \times 10^{6} = 25{,}000{,}000\) base units, because USDC has 6 decimals. Suppose Harbor has sold 2,000 passes and holds 50,000 USDC. Remi now has three questions. Is it really worth $50,000? Could the issuer freeze Harbor's address? And who earns the interest on the dollars behind it? The last one has a precise answer: not Harbor. At a 3.5% reserve yield, those 50,000 dollars earn the issuer about \(50{,}000 \times 0.035 = \$1{,}750\) a year.

We'll take it in six parts:

- ① The balance sheet: mint, redeem, reserves
- ② The peg band: why $0.999 and not $0.95
- ③ When the band breaks: runs and impaired reserves
- ④ Issuer economics: a narrow bank that keeps the interest
- ⑤ Admin keys, freezes and chains
- ⑥ State of play (September 2026)

## @mechanics

### ① The balance sheet: mint, redeem, reserves

An issuer is easiest to understand as a balance sheet. Every token outstanding is a **liability**: a promise to pay one dollar. Every asset held against those tokens is a **reserve**. The first number to look at is the coverage ratio:

$$
c = \frac{A}{L}
$$

where \(A\) is the value of the reserves and \(L\) the number of tokens outstanding (each a one-dollar claim). With \(c \ge 1\) every holder could, in principle, be paid in full; the excess \(A - L\) is the issuer's buffer (its equity).

Tether's Q2 2026 attestation (by BDO) reported assets of $187.75B and liabilities of $183.64B, so \(c = 187.75 / 183.64 = 1.0224\) and the buffer is \(A - L = \$4.11\text{B}\), about 2.2%. The buffer matters because Tether's reserves are not only T-bills: at the end of March 2026 it reported about $141B of US Treasury exposure, about $20B of gold (more than 146 tons by June) and about $7B of bitcoin. A 20% fall in bitcoin alone would cost about \(0.2 \times \$7\text{B} = \$1.4\text{B}\) of that buffer.

Circle's reserves are simpler. On 31 July 2026 they were **$71.90B**: $60.72B (84%) in the Circle Reserve Fund, an SEC-registered government money-market fund managed by BlackRock and held at BNY (of which $52.72B was overnight Treasury repo and $7.18B T-bills), $10.61B in cash at regulated banks and $0.50B in T-bills held directly. Deloitte attests them.

| | Tether (USDT) | Circle (USDC) |
|---|---|---|
| Supply, 27 Sep 2026 | $183.75B | $76.50B |
| Reserve mix | Treasuries, repo, gold, bitcoin, other | government money-market fund, repo, cash |
| Assurance | quarterly attestation (BDO); first full audit for FY2025 (KPMG, announced 13 Aug 2026) | monthly attestation (Deloitte) |
| Home base | El Salvador; US coin USAT via Anchorage (since Jan 2026) | US; NYSE-listed since June 2025 |

An **attestation** is an accountant's check that the reserves existed on a given date. An **audit** examines a full year of financial statements and the controls behind them. Tether had only attestations until KPMG's unqualified opinion on its FY2025 accounts, announced on 13 August 2026 (reserves exceeded liabilities by $6.814B at year end); according to Bloomberg the audit report itself has not been published.

Two details of the mint/redeem window matter for everything below. First, **only onboarded business customers** may use it; everyone else reaches the dollar through them. Second, redemptions pay out through **banks**, so they run on banking days. Remember both.

### ② The peg band: why $0.999 and not $0.95

Arbitrage is never free. Redeeming costs fees and operations, and the dollars arrive a day or more later, so the arbitrageur's capital is tied up. A customer redeems only if the market price is low enough to cover all of that. The same logic applies to minting. The result is a **no-arbitrage band**:

$$
1 - f_r - r\,\frac{t}{365} \;\le\; p \;\le\; 1 + f_m + r\,\frac{t}{365}
$$

where \(p\) is the market price in dollars, \(f_r\) and \(f_m\) are the redemption and mint costs as fractions of the amount, \(r\) is the annual interest rate the capital could earn elsewhere, and \(t\) is the number of days until the dollars (or the coins) arrive. Inside the band nobody gains by using the window, so the price wanders with ordinary trading. Outside it, arbitrage pushes it back.

> [!EXAMPLE] How wide is the band?
> Take illustrative costs \(f_r = f_m = 0.10\%\), one day of settlement and a 4% rate: \(r\,t/365 = 0.04/365 = 0.011\%\). The floor is \(1 - 0.001 - 0.00011 = 0.99889\) and the ceiling \(1.00111\). Below about $0.9989 a customer who buys \(Q\) coins at price \(p\) and redeems them earns
> $$
> \pi = Q\,\Big(1 - p - f_r - r\,\frac{t}{365}\Big)
> $$
> With $1,000,000 at \(p = 0.995\): \(Q = 1{,}000{,}000 / 0.995 = 1{,}005{,}025\) coins and \(\pi = 1{,}005{,}025 \times 0.00389 \approx \$3{,}910\), a bit less in practice because the purchase itself pushes the price up.

That is why the big coins spend their lives within a fraction of a cent of $1. From 1 January to 27 September 2026 the daily lows of USDT, USDC, DAI, USDS, PYUSD, RLUSD and USD1 all stayed at or above $0.997.

The formula also tells you how the band **breaks**. It widens when \(t\) grows (weekends, bank holidays, a failed bank: the window is shut) and it moves when the “1” is in doubt (the reserves may not pay a full dollar). The main demo below runs exactly these cases in a Curve-style pool with seeded order flow: a sell wave while the window is open, the same wave on a weekend, and a reserve scare with and without a rescue.

### ③ When the band breaks: runs and impaired reserves

If part of the reserves is lost, the redemption value of a coin is no longer $1. With a loss \(\ell\), a holder's fair claim becomes

$$
p^{*} = \frac{A - \ell}{L}
$$

where \(p^{*}\) is what one coin would be worth if the remaining assets were shared equally among all holders.

> [!HISTORY] USDC and Silicon Valley Bank, March 2023
> On Friday 10 March 2023 Circle disclosed that $3.3B of its roughly $40B of reserves sat at Silicon Valley Bank, which had just failed. That is \(3.3/40 = 8.25\%\). Even if all of it were lost, \(p^{*} \approx 1 - 0.0825 = 0.9175\). Yet on Saturday morning (about 08:00 UTC on 11 March) USDC traded as low as **$0.8767**, below even that worst case, and DAI, which was heavily backed by USDC, fell to $0.8859. The window was shut for the weekend, nobody knew how much would be recovered, and no arbitrage could defend any price. On Sunday 12 March US regulators announced that all SVB depositors would be protected; by Monday 13 March both coins were back near $1.

Why does fear alone push the price below fair value? Because redemption is **first come, first served**. If the issuer pays early redeemers a full dollar, the loss lands on whoever is left. Let \(c < 1\) be the coverage and suppose a fraction \(\varphi\) of holders has already redeemed at par. The assets backing each remaining coin are

$$
v(\varphi) = \frac{c - \varphi}{1 - \varphi}
$$

where the numerator is the assets left per original coin (\(c\) minus the \(\varphi\) paid out) and the denominator the coins still outstanding. With \(c = 0.9175\): at \(\varphi = 0\), \(v = 0.9175\); after half the holders leave, \(v = (0.9175 - 0.5)/0.5 = 0.835\); after 80%, \(v = 0.5875\). **Waiting is punished, so everyone rushes; that is a bank run, in code.** The GENIUS Act gives stablecoin holders priority over other creditors in an issuer's insolvency, which shrinks the loss, but a run is also about *time*: frozen funds pay nothing until a court releases them.

Liquidity decides how long a run can be met. Of Circle's $71.90B at 31 July 2026, overnight repo ($52.72B) plus bank cash ($10.61B) come to \(63.33 / 71.90 = 88\%\) that can be turned into dollars within about a day; the rest are T-bills that mature or sell within days. A reserve can be fully solvent and still illiquid for a weekend.

Depegs are not only about reserves: a coin can break on one venue while its backing is fine. FDUSD traded at $0.8726 on Binance on 2 April 2025 and closed the day at $0.986; the trigger was reportedly a public insolvency claim about its trust company, which was denied. Venue-specific crashes like that come from order books and oracles, not balance sheets. [[stablecoin-designs]] shows a sharper case: USDe at $0.65 on one exchange while its market-wide price stayed above $0.97.

### ④ Issuer economics: a narrow bank that keeps the interest

A fiat-backed issuer takes in dollars, puts them in short Treasuries and repo, and keeps the interest. It lends nothing to anyone, which makes it a **narrow bank**. Its profit over a period is

$$
\Pi = \bar{R}\,y\,\Delta t - D - O
$$

where \(\bar{R}\) is the average reserve balance, \(y\) the annual yield on reserves, \(\Delta t\) the length of the period in years, \(D\) the payments to distribution partners (the exchanges and apps that get users to hold the coin) and \(O\) every other cost.

> [!EXAMPLE] Circle's second quarter of 2026
> Circle reported reserve income of $668M at a reserve return rate of 3.5%. Working backwards gives the average reserve base:
> $$
> \bar{R} = \frac{668}{0.035 \times 0.25} \approx \$76.3\text{B}
> $$
> Distribution costs were $412M, that is \(412/668 \approx 62\%\) of reserve income, mostly to Coinbase. (Each company first earns on the USDC held on its own platform; after Circle's small retention, Coinbase receives half of the remaining reserve income.) Net income was $48M on $701M of revenue. Treating the other costs (about $208M, backed out of those figures) as fixed, this cost structure breaks even at a yield of about 2.85%. Tether, with no comparable partner and with gains on gold and bitcoin, reported $1.50B of net operating profit in the same quarter.

Two consequences follow. First, **the business is a bet on interest rates**: one percentage point on $73.3B of USDC is about $733M a year. Second, **holders get none of it**. The GENIUS Act forbids issuers to pay interest or yield “solely in connection with the holding” of a payment stablecoin. On USDC's $76.5B at 3.5%, holders give up about \(76.5 \times 0.035 \approx \$2.7\text{B}\) a year. Whether an *exchange* may pay “rewards” on the balances it holds is an open fight: banks call it a loophole, crypto firms call it lawful competition. Holders who want the yield buy something that is not a payment stablecoin, such as a savings vault or a tokenized T-bill fund ([[stablecoin-designs]], [[rwa]]).

::demo[stablecoins-issuer]

### ⑤ Admin keys, freezes and chains

A USDC token contract is not a neutral ledger. It is an upgradeable proxy with roles: minters (each with an allowance), a pauser who can stop every transfer, and a blocklister who can bar any address from sending or receiving. The functions and their selectors appear in the demo above (`blacklist(address)` is `0xf9f92be4`); a blocked address's balance stays in the mapping but can no longer move. USDT has an owner-controlled blocklist too. The GENIUS Act *requires* issuers to be able to freeze and burn tokens and to obey lawful orders.

Freezes happen, and in size. The T3 Financial Crime Unit (TRON, Tether and TRM Labs, founded in September 2024) had frozen more than $450M by May 2026. Tether reportedly froze about $344M linked to Iran's central bank in April 2026, and $33M during the Poly Network hack in 2021. On 29 May 2026 a US court order made Circle freeze Zama's confidential cUSDC wrapper (lifted on 2 June): even an encrypted wrapper inherits the issuer's freeze.

> [!WARN] What a freeze means for Harbor
> Keeping Harbor's 50,000 USDC in a 2-of-3 Safe ([[custody]]) protects it from a stolen key, not from the issuer. If a court or a sanctions list names Harbor's address, the coins stay on the books and cannot move. The strongest case *for* the power: stolen funds get stopped, sanctions are enforced and the law demands it. The strongest case *against*: a single company's key sits inside every DeFi pool that holds the coin, and mistakes or overreach hit innocent holders. Holding dollars on-chain means choosing whose rules you accept.

Stablecoins are issued natively on many chains, and where they live says who uses them.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Stablecoin supply by chain, 27 September 2026">
<text x="20" y="18" class="fx-t-sm">USD stablecoins by chain, DefiLlama, 27 Sep 2026 (total $307.6B)</text>
<text x="120" y="44" text-anchor="end" class="fx-t">Ethereum</text><rect x="130" y="32" width="420" height="18" rx="3" class="fx-fill-blue"/><text x="556" y="45" class="fx-t-sm">$146.5B · 47.6%</text>
<text x="120" y="72" text-anchor="end" class="fx-t">TRON</text><rect x="130" y="60" width="269" height="18" rx="3" class="fx-fill-red"/><text x="405" y="73" class="fx-t-sm">$94.0B · 30.6%</text>
<text x="120" y="100" text-anchor="end" class="fx-t">Solana</text><rect x="130" y="88" width="50" height="18" rx="3" class="fx-fill-muted"/><text x="186" y="101" class="fx-t-sm">$17.5B · 5.7%</text>
<text x="120" y="128" text-anchor="end" class="fx-t">BSC</text><rect x="130" y="116" width="40" height="18" rx="3" class="fx-fill-muted"/><text x="176" y="129" class="fx-t-sm">$13.8B · 4.5%</text>
<text x="120" y="156" text-anchor="end" class="fx-t">Hyperliquid L1</text><rect x="130" y="144" width="22" height="18" rx="3" class="fx-fill-muted"/><text x="158" y="157" class="fx-t-sm">$7.7B · 2.5%</text>
<text x="120" y="184" text-anchor="end" class="fx-t-hl">Base</text><rect x="130" y="172" width="14" height="18" rx="3" class="fx-fill-orange"/><text x="150" y="185" class="fx-t-hl">$5.0B · 1.6% (Harbor lives here)</text>
<text x="120" y="212" text-anchor="end" class="fx-t">Arbitrum</text><rect x="130" y="200" width="11" height="18" rx="3" class="fx-fill-muted"/><text x="147" y="213" class="fx-t-sm">$3.7B · 1.2%</text>
<text x="120" y="240" text-anchor="end" class="fx-t">all others</text><rect x="130" y="228" width="56" height="18" rx="3" class="fx-fill-muted"/><text x="192" y="241" class="fx-t-sm">$19.4B · 6.3%</text>
<text x="20" y="270" class="fx-t-sm">USDT: TRON $92.5B (50.3% of all USDT). USDC: Ethereum 61%, Solana 11%, Hyperliquid 9.9%, Base 5.6%.</text>
</svg>
<figcaption>Figure 2 · Two chains hold almost four fifths of all stablecoins. Nearly everything on TRON is USDT, used for cheap transfers in emerging markets ([[tron]]); Ethereum carries the DeFi collateral. Base, where Sam paid Remi, holds a small slice: $5.0B.</figcaption>
</figure>

Moving a stablecoin between chains is done in two ways. **Burn-and-mint**: Circle's CCTP burns USDC on the source chain and, after Circle attests, mints native USDC on the destination (30 chains in September 2026; about 44% of the cross-chain volume L2BEAT tracked in the 24 hours to 27 September). **Bridged or wrapped** versions are IOUs of a bridge, with that bridge's risk ([[bridges]]); bridged USDT such as USDT0 is probably one reason DefiLlama's USDT-by-chain totals differ from Tether's own figures. And issuers now run their own chains: **Plasma** (mainnet beta 25 September 2025, zero-fee USD₮ transfers; stablecoins on it peaked at $6.35B and are $1.46B now), **Tempo** (incubated by Stripe and Paradigm, mainnet 18 March 2026, about $0.3B) and **Arc** (Circle's L1, mainnet 16 September 2026, USDC as gas, a permissioned founding validator set including BlackRock, DTCC, ICE, Mastercard, Visa and Standard Chartered).

### ⑥ State of play (September 2026)

> [!FACT] Stablecoins as of 27 September 2026
> - **Supply:** about **$311.6B** of USD stablecoins (DefiLlama; the total includes tokenized-fund tokens it lists as stablecoins, such as USYC $2.40B, USDY $2.19B and BUIDL $2.11B). **USDT $183.75B (59.0%)**, **USDC $76.50B (24.5%)**; together 83.5%. Next: USDS $6.66B, USDe $4.94B, DAI $4.80B, USD1 $4.41B, USDG $3.18B, PYUSD $2.76B, RLUSD $2.49B. Euro stablecoins are about €0.81B, under 0.3% of the market.
> - **Use:** Circle reported $14.8T of on-chain USDC volume in Q2 2026. That is raw, not activity-adjusted: bots and internal transfers count. Visa reported a stablecoin-settlement run rate of about $7B a year (March 2026). Chainalysis found stablecoins were 84% of illicit crypto volume in 2025, while illicit activity stayed under 1% of attributed volume.
> - **United States:** the **GENIUS Act** (Pub. L. 119-27, signed 18 July 2025) requires 1:1 reserves in cash, deposits, T-bills of 93 days or less, overnight repo and government money-market funds; monthly reserve reports; no interest; the ability to freeze and burn; a state route up to $10B outstanding; and priority for holders in insolvency. It takes effect on the earlier of 18 January 2027 or 120 days after final rules. Regulators missed the July 2026 deadline and only proposals exist. The market-structure bill (CLARITY) had not passed as of 27 September 2026 ([[regulation]]).
> - **Elsewhere:** the EU's MiCA stablecoin titles have applied since 30 June 2024, and EU venues restricted USDT for EEA users because Tether lacks an authorization. Hong Kong licensed its first issuers (Anchorpoint and HSBC) with effect from 10 April 2026.

What is real and what is hype? The real part: stablecoins are the settlement asset of crypto trading and DeFi, a working dollar account for people in countries with weak currencies, and the money that AI agents use in [[agent-payments]]. The hype part: headline “payment volume” figures that mostly count trading and bots, and the assumption that a coin is risk-free because it says “$1” on the label. The risks are a company's reserves, its banks and its keys.

## @analogy
A stablecoin is a **casino chip that can leave the casino**. At the cashier's cage, one chip is worth exactly one dollar, in either direction. Inside the casino nobody visits the cage for every drink or bet; they hand chips to each other. Out on the street, chips change hands too, and they trade at almost exactly a dollar, because anyone who finds one for 99 cents can walk to the cage and cash it.

The pieces map cleanly. The cage is the issuer's mint/redeem window, and the vault behind it is the reserve. The people who walk chips to the cage are the arbitrageurs. The casino earns interest on the cash in its vault while you carry its chips around, and it owes you nothing for the favor. It can also refuse to cash chips it believes are stolen, or chips carried by someone on a list: that is the blocklist.

Now close the cage for a weekend, or spread a rumor that part of the vault was lost in a failed bank. Street prices for chips fall, and they can fall below what the vault is really worth, because the first people to the cage on Monday will be paid in full and the last may not.

The analogy breaks in three places. Chips cannot cross the world in two seconds, and a stablecoin can. Anyone can count every stablecoin in existence on-chain; nobody can count a casino's chips. And a stablecoin can be held by a contract, so it becomes the base money of lending pools and exchanges: when the chip wobbles, everything built on it wobbles too.

## @misconceptions
- **“A stablecoin is always worth exactly $1.”** — It trades inside a band set by redemption costs and settlement time, and it can fall far outside when the window is shut or the reserves are in doubt: USDC touched $0.8767 on 11 March 2023.
- **“Anyone can redeem USDC or USDT for dollars at the issuer.”** — Only onboarded business customers can. Everyone else sells on a market; the peg reaches ordinary holders through the arbitrageurs who can redeem.
- **“My USDC earns interest because the reserves do.”** — The issuer keeps the reserve income (Circle: $668M in Q2 2026) and shares it with distributors, not holders. The GENIUS Act forbids issuers to pay interest for merely holding.
- **“Tokens on a blockchain can't be frozen.”** — USDC and USDT contracts have blocklist and pause functions, US law requires the ability to freeze, and the T3 unit alone had frozen more than $450M by May 2026.
- **“An attestation is an audit.”** — An attestation checks that reserves existed on a date; an audit examines a full year of statements and controls. Tether's first full audit (KPMG, FY2025) was announced only in August 2026.
- **“USDT and USDC are interchangeable.”** — They have different issuers, reserve mixes (Tether also holds gold and bitcoin), assurance, regulators and chains; half of all USDT is on TRON, while most USDC is on Ethereum.

## @takeaways
- A fiat-backed stablecoin is an ERC-20 whose issuer mints against dollars received and burns on redemption; reserves of T-bills, repo and cash back each token.
- The peg is kept by arbitrage through the mint/redeem window. The band is roughly one plus or minus (costs + carry), about a tenth of a percent in normal times.
- The peg breaks when the window shuts or the dollar behind the token is in doubt, and first-come-first-served redemption turns doubt into a run.
- The issuer earns the interest on the reserves (Circle: 3.5% on about $76B in Q2 2026) and holders do not: a rate-sensitive narrow bank.
- The issuer holds admin keys to mint, freeze and pause. Regulators want that power; holders inherit its risk.
- As of September 2026: about $311.6B of supply, USDT 59% and USDC 24.5%; the GENIUS Act is law but not yet in effect.

## @quiz
1. USDC trades at $0.990 on a DEX while Circle's redemption window is open. Who pushes it back toward $1, and how?
   - [x] A verified Circle customer buys the cheap USDC and redeems it at Circle for $1, which shrinks supply
   - [ ] Circle's token contract automatically buys USDC back whenever the price falls
   - [ ] The DEX pool rebalances itself to $1 at the end of every block
   - [ ] Sam redeems their USDC at Circle for a dollar each
   > Only onboarded customers can use the window. Their buy-and-redeem trade earns the gap, lifts the market price and burns supply. Nothing in the token contract knows the price; a DEX pool only reflects the trades made in it.
2. Redemption costs 0.10% of the amount, the dollars arrive one day later and capital costs 4% a year. Below roughly what market price does redemption arbitrage start to pay?
   - [ ] $0.9900
   - [x] About $0.9989
   - [ ] $0.9999
   - [ ] $0.9960
   > Floor \(= 1 - 0.001 - 0.04/365 = 1 - 0.001 - 0.00011 \approx 0.99889\). Above that, redeeming costs more than it earns; below it, every coin bought and redeemed makes money.
3. On Saturday 11 March 2023 USDC traded at $0.8767, although at most 8.25% of its reserves were at risk. Why below the worst-case value of about $0.9175?
   - [ ] Circle paused the USDC contract for the weekend
   - [ ] The 8.25% had already been confirmed lost, plus fees
   - [x] The redemption window was shut for the weekend, so no arbitrage could defend any price, and fear of arriving last in a run pushed the price below fair value
   - [ ] Tether sold its USDC holdings into the market
   > With \(t\) stretched over a weekend and the “1” in doubt, the band disappeared. First-come-first-served redemption means later redeemers bear any loss, so fear alone can push the price below \(p^{*}\). It was back near $1 once regulators protected SVB depositors.
4. A stablecoin has coverage \(c = 0.90\) and pays redeemers at par, first come first served. Half the holders redeem. What backs each remaining coin?
   - [ ] $0.90
   - [x] $0.80
   - [ ] $0.95
   - [ ] $0.45
   > \(v = (c - \varphi)/(1 - \varphi) = (0.90 - 0.50)/0.50 = 0.80\). Each early exit at par takes more than its fair share, which is exactly why a run feeds itself.
5. In Q2 2026, where did most of the interest earned on USDC's reserves go?
   - [ ] To USDC holders, as interest on their balances
   - [ ] It was burned to support the peg
   - [ ] To the US Treasury as a stablecoin tax
   - [x] About 62% to distribution partners (mostly Coinbase), with Circle keeping net income of $48M
   > Reserve income was $668M and distribution costs $412M. The GENIUS Act forbids issuers to pay holders interest for merely holding, so the yield goes to the issuer and whoever brings it users.
6. The USDC issuer blocklists Remi's address. What happens when Sam sends Remi 25 USDC?
   - [x] The transfer reverts, and the USDC already in Remi's address can no longer move either
   - [ ] The transfer succeeds but is flagged for review
   - [ ] Sam's 25 USDC is burned and refunded in dollars
   - [ ] The coins go to an escrow contract until Remi passes KYC
   > The token contract checks both sender and recipient against the blocklist and reverts the whole call. The frozen balance stays in the mapping; only the issuer can unblock it.

## @further
- [GENIUS Act, Pub. L. 119-27 (full text)](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm) — the US rules on reserves, interest, freezing and insolvency priority.
- [DefiLlama stablecoin dashboard](https://defillama.com/stablecoins) — supply by coin and by chain; the source of this lesson's September 2026 numbers.
- [Circle's stablecoin-evm (FiatToken) contracts](https://github.com/circlefin/stablecoin-evm) — the USDC token code with its minter, pauser and blocklister roles.
- [Circle CCTP documentation](https://developers.circle.com/cctp) — burn-and-mint transfers of native USDC between chains.
- [HKMA register of licensed stablecoin issuers](https://www.hkma.gov.hk/eng/regulatory-resources/registers/register-of-licensed-stablecoin-issuers/) — the first licenses under Hong Kong's regime.
- [Agent Path: stablecoins for software](https://evidex-cloud.github.io/droplet-labs-agent-path/) — how agents hold and spend stablecoins over x402.

## @next
A fiat-backed coin needs a company, a bank and a court system. Can you build a dollar with none of them, using only over-collateral, a hedge or a clever mint-and-burn rule? [[stablecoin-designs]] tries all three, including the design that collapsed from an $18.77B supply in May 2022.
