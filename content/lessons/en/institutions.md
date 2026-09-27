---
id: institutions
prereqs: securities-law, rwa, restaking
demo: institutions
---

# Institutions Arrive: ETFs, Banks & Treasury Companies

## @hook
In September 2026 one listed company, BitMine, held 5,983,940 ETH — about 4.9% of all ether — and US spot ether ETFs had taken in about $13.9B of net inflows since 2024. Most institutional crypto sits inside wrappers: a fund share, a company share, a bank's balance sheet. Each wrapper is a promise stacked on somebody's keys, and its price can drift from what it holds. This lesson measures that drift and asks what the wrappers do to the chain.

## @bridge
[[securities-law]] kept HBR out of the securities box by design; institutions live inside that box. [[rwa]] carried real-world assets onto chains; this lesson runs the other way — crypto into regulated wrappers. [[restaking]] already met one of them, BlackRock's staked-ether ETF, as a floor of the yield stack. The lesson builds Idea ④ — incentives: arbitrage keeps some wrappers honest, and a share premium drives treasury companies' buying — and Idea ③ — ownership: in every wrapper, someone other than the investor holds the keys. Nothing here is investment or legal advice.

## @intuition
Picture a pension fund that wants some ether. It cannot write down a seed phrase: its rules say it may hold securities in a brokerage account, through a regulated custodian, with audited prices. So someone else holds the ether and sells the pension fund a **claim** that fits its rules. That claim is a wrapper. Four kinds matter in 2026:

- **A spot ETF** (exchange-traded fund) holds the coins through a custodian and issues fund shares that trade on a stock exchange. Large dealers can swap coins for new shares and back, which keeps the share price close to the coins behind it.
- **A treasury company** (a digital asset treasury company, DAT) is an ordinary listed company whose main asset is a pile of coins. Its share price floats freely, so the market can value the company at more or less than the coins it owns.
- **A bank** can now custody crypto, issue tokens that represent its deposits, and — for stablecoin issuers such as Circle — hold a national trust charter.
- **A tokenized fund** puts fund units on chain for investors who want Treasury yield inside crypto ([[rwa]]).

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="The institutional stack from chains up to investors">
<defs><marker id="institutions-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="640" height="40" rx="8" class="fx-ok"/><text x="340" y="39" text-anchor="middle" class="fx-t-b">Investors: advisers, pensions, companies, people</text>
<rect x="20" y="74" width="640" height="40" rx="8" class="fx-box"/><text x="340" y="99" text-anchor="middle" class="fx-t-b">Brokers, stock exchanges, bank and payment apps</text>
<rect x="20" y="134" width="150" height="64" rx="8" class="fx-hl"/><text x="95" y="156" text-anchor="middle" class="fx-t-b">Spot ETF</text><text x="95" y="173" text-anchor="middle" class="fx-t-sm">fund shares</text><text x="95" y="189" text-anchor="middle" class="fx-t-sm">drift: premium</text>
<rect x="183" y="134" width="150" height="64" rx="8" class="fx-hl"/><text x="258" y="156" text-anchor="middle" class="fx-t-b">Treasury company</text><text x="258" y="173" text-anchor="middle" class="fx-t-sm">listed shares</text><text x="258" y="189" text-anchor="middle" class="fx-t-sm">drift: mNAV</text>
<rect x="346" y="134" width="150" height="64" rx="8" class="fx-hl"/><text x="421" y="156" text-anchor="middle" class="fx-t-b">Bank / issuer</text><text x="421" y="173" text-anchor="middle" class="fx-t-sm">deposits, stablecoins</text><text x="421" y="189" text-anchor="middle" class="fx-t-sm">drift: credit, peg</text>
<rect x="509" y="134" width="151" height="64" rx="8" class="fx-hl"/><text x="584" y="156" text-anchor="middle" class="fx-t-b">Tokenized fund</text><text x="584" y="173" text-anchor="middle" class="fx-t-sm">fund units on chain</text><text x="584" y="189" text-anchor="middle" class="fx-t-sm">drift: NAV, gates</text>
<rect x="20" y="218" width="640" height="40" rx="8" class="fx-gold"/><text x="340" y="243" text-anchor="middle" class="fx-t-b">Custodians and staking providers: they hold the keys</text>
<rect x="20" y="276" width="640" height="36" rx="8" class="fx-box2"/><text x="340" y="299" text-anchor="middle" class="fx-t-b">Chains: Bitcoin · Ethereum · Solana …</text>
<line x1="340" y1="276" x2="340" y2="261" class="fx-line" marker-end="url(#institutions-ah)"/><line x1="340" y1="218" x2="340" y2="201" class="fx-line" marker-end="url(#institutions-ah)"/><line x1="340" y1="134" x2="340" y2="117" class="fx-line" marker-end="url(#institutions-ah)"/><line x1="340" y1="74" x2="340" y2="57" class="fx-line" marker-end="url(#institutions-ah)"/>
</svg>
<figcaption>Figure 1 · The institutional stack. Investors at the top never touch a key; custodians near the bottom hold them for everyone. Each wrapper in the middle has its own way of drifting from the coins behind it — which is what the formulas in this lesson measure.</figcaption>
</figure>

Two numbers will do most of the work. For an ETF, the **premium or discount**: how far the share price sits above or below the value of the coins per share. For a treasury company, **mNAV**: market value of the company divided by the value of its coins. An ETF's premium is usually a fraction of a percent, because arbitrage closes it. A treasury company's mNAV can sit at 2× or at 0.6× for months, because nothing forces it back to 1.

> [!THINK] A company holds $1B of ether, and the stock market values the whole company at $1.5B. Should it sell new shares and buy more ether? What if the market valued it at $0.8B?
> Predict before you open the answer.
> ---
> At $1.5B, yes, from the shareholders' point of view: each new share sells for 1.5 times the ether it represents, so the proceeds buy more ether than the new share dilutes — ether per share rises. At $0.8B, selling shares would *lower* ether per share; the accretive move flips to selling ether and buying back shares. Section ③ does the arithmetic.

> [!REMI] Could the DAO just buy the ETF?
> The Harbor DAO's forum plan puts its 10 ETH into wstETH at about 2.2% ([[restaking]]). A forum post asks: why not hold BlackRock's staked-ether ETF instead — regulated, audited, simple? Remi's answer is short. An ETF share lives in a brokerage account opened by a legal person; the DAO is a timelock contract at `0x31b8…fc6F` with no account, no name and no broker. And the ETF reported a 30-day staking rate of 1.35% against about 2.6% for the network. The wrapper sells access and paperwork, not yield — and the DAO needs neither.

We'll take it in five parts:

- ① Spot ETFs and the creation–redemption loop
- ② Staking inside a wrapper, and the basis trade
- ③ Treasury companies and mNAV
- ④ Banks, payments and market plumbing
- ⑤ What institutions do to the chain — state of play

## @mechanics

### ① Spot ETFs and the creation–redemption loop

The US approved spot bitcoin ETFs on January 10, 2024 (trading began the next day) and spot ether ETFs began trading on July 23, 2024. Through September 25, 2026, Farside's tally shows cumulative net inflows of about **$57.5B** into the bitcoin funds — BlackRock's IBIT alone +$65.2B while Grayscale's GBTC lost $27.8B — and about **$13.9B** into the ether funds. IBIT held $67.1B on that day.

Two SEC decisions widened the menu. From July 29, 2025, crypto funds may create and redeem shares **in kind** — coins in, shares out — instead of only in cash. On September 17, 2025 the SEC approved **generic listing standards** for commodity-based trust shares, so an exchange can list a qualifying crypto fund without a separate approval for each ([[regulation]]). The wave followed: spot SOL funds from October 28, 2025, spot XRP funds from November 13, 2025, SUI funds with staking from February 18, 2026, three HYPE funds between May and June 2026; LINK, ZEC, TRX and NEAR funds registered for listing between December 2025 and September 2026.

**How the price stays honest.** Each share represents a fixed amount of coins, so its net asset value is

$$
\text{NAV} = c \times P, \qquad \pi = \frac{P_{\text{mkt}}}{\text{NAV}} - 1
$$

where \(c\) is the coins behind one share, \(P\) the coin's price, \(P_{\text{mkt}}\) the share's price on the stock exchange and \(\pi\) the **premium** (negative: a discount). A small group of dealers called **authorized participants** (APs) may create new shares by delivering coins to the fund, or redeem shares for coins. When \(\pi\) exceeds an AP's all-in cost \(k\) (trading, custody, financing), creating shares and selling them is profit; when \(-\pi > k\), buying cheap shares and redeeming them is profit. So the price is held inside a band \(|\pi| \le k\).

> [!EXAMPLE] One creation, in numbers
> Illustrative fund: each share holds \(c = 0.0100\) ETH, and ETH trades at $2,700, so \(\text{NAV} = 0.0100 \times 2{,}700 = \$27.00\). Buying pressure pushes the share to $27.10: \(\pi = 27.10 / 27.00 - 1 = +0.37\%\). With an AP cost of \(k = 0.10\%\) ($0.027 per share), the AP buys ETH, delivers it, receives new shares and sells them, earning about \(27.10 - 27.00 - 0.027 = \$0.073\) per share. Each such trade adds shares to the market and pushes the price back toward $27.00 — until the premium is inside the $26.973–$27.027 band.

<figure>
<svg viewBox="0 0 680 248" role="img" aria-label="ETF creation when shares trade at a premium, redemption when at a discount">
<defs><marker id="institutions-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="18" class="fx-t-b">Premium (share above NAV): create</text>
<rect x="20" y="30" width="150" height="50" rx="8" class="fx-box"/><text x="95" y="51" text-anchor="middle" class="fx-t-b">markets</text><text x="95" y="68" text-anchor="middle" class="fx-t-sm">spot ETH · ETF shares</text>
<rect x="265" y="30" width="150" height="50" rx="8" class="fx-hl"/><text x="340" y="51" text-anchor="middle" class="fx-t-b">AP</text><text x="340" y="68" text-anchor="middle" class="fx-t-sm">arbitrageur</text>
<rect x="510" y="30" width="150" height="50" rx="8" class="fx-gold"/><text x="585" y="51" text-anchor="middle" class="fx-t-b">ETF</text><text x="585" y="68" text-anchor="middle" class="fx-t-sm">custodian holds ETH</text>
<line x1="170" y1="46" x2="262" y2="46" class="fx-line" marker-end="url(#institutions-ah2)"/><text x="217" y="41" text-anchor="middle" class="fx-t-sm">① buy ETH</text>
<line x1="415" y1="46" x2="507" y2="46" class="fx-line" marker-end="url(#institutions-ah2)"/><text x="462" y="41" text-anchor="middle" class="fx-t-sm">② ETH in</text>
<line x1="510" y1="66" x2="418" y2="66" class="fx-line-ok" marker-end="url(#institutions-ah2)"/><text x="462" y="94" text-anchor="middle" class="fx-t-ok">③ new shares</text>
<line x1="265" y1="66" x2="173" y2="66" class="fx-line-ok" marker-end="url(#institutions-ah2)"/><text x="217" y="94" text-anchor="middle" class="fx-t-ok">④ sell shares</text>
<text x="20" y="130" class="fx-t-b">Discount (share below NAV): redeem</text>
<rect x="20" y="142" width="150" height="50" rx="8" class="fx-box"/><text x="95" y="163" text-anchor="middle" class="fx-t-b">markets</text><text x="95" y="180" text-anchor="middle" class="fx-t-sm">spot ETH · ETF shares</text>
<rect x="265" y="142" width="150" height="50" rx="8" class="fx-hl"/><text x="340" y="163" text-anchor="middle" class="fx-t-b">AP</text><text x="340" y="180" text-anchor="middle" class="fx-t-sm">arbitrageur</text>
<rect x="510" y="142" width="150" height="50" rx="8" class="fx-gold"/><text x="585" y="163" text-anchor="middle" class="fx-t-b">ETF</text><text x="585" y="180" text-anchor="middle" class="fx-t-sm">custodian holds ETH</text>
<line x1="170" y1="158" x2="262" y2="158" class="fx-line" marker-end="url(#institutions-ah2)"/><text x="217" y="153" text-anchor="middle" class="fx-t-sm">① buy shares</text>
<line x1="415" y1="158" x2="507" y2="158" class="fx-line" marker-end="url(#institutions-ah2)"/><text x="462" y="153" text-anchor="middle" class="fx-t-sm">② shares in</text>
<line x1="510" y1="178" x2="418" y2="178" class="fx-line-ok" marker-end="url(#institutions-ah2)"/><text x="462" y="206" text-anchor="middle" class="fx-t-ok">③ ETH out</text>
<line x1="265" y1="178" x2="173" y2="178" class="fx-line-ok" marker-end="url(#institutions-ah2)"/><text x="217" y="206" text-anchor="middle" class="fx-t-ok">④ sell ETH</text>
<text x="340" y="238" text-anchor="middle" class="fx-t-bad">no redemptions (a closed trust) = no loop: the gap can persist</text>
</svg>
<figcaption>Figure 2 · The loop that keeps an ETF near its NAV. At a premium, APs add shares; at a discount, they remove them. A trust that cannot redeem has no such loop, which is how a closed crypto trust could trade far from its coins for long periods before converting to an ETF.</figcaption>
</figure>

Grayscale's bitcoin trust is the classic case: before it converted to an ETF in January 2024, it had no redemption loop and its shares could drift far from the coins behind them. After the conversion, about $27.8B flowed out of GBTC. Try both structures:

::demo[institutions-etf]

### ② Staking inside a wrapper, and the basis trade

**Staking ETFs.** After SEC staff statements on protocol staking (May 2025) and liquid staking (August 5, 2025) and the generic listing standards, staking moved inside US funds. Grayscale's ether trusts filed 8-Ks on October 6, 2025 saying their “Staking Condition” was satisfied, with third-party validators staking from custodian-held wallets. BlackRock's iShares Staked Ethereum Trust (**ETHB**) launched on February 18, 2026 with a 0.25% fee (0.12% on the first $2.5B for 12 months); on September 25, 2026 it held $1.156B and reported a 30-day staking rewards rate of **1.35%**, while BlackRock's non-staking ETHA held $9.84B. On the Solana side, the REX-Osprey SOL + Staking ETF (SSK) has traded since July 2, 2025.

How much of the network's yield reaches a fund holder? Write it as a pass-through:

$$
y_{\text{fund}} = \phi \cdot r, \qquad \phi = s\,(1 - f)
$$

where \(r\) is the network staking rate, \(s\) the share of the fund's ETH actually staked, \(f\) the share of rewards kept by staking providers, and \(\phi\) the fraction that reaches the fund. With ETHB's reported 1.35% and a network APR of about 2.59% (September 27, 2026), \(\phi \approx 1.35 / 2.59 \approx 0.52\): **roughly half of the network's staking rate reached the fund's reported rate.** A wrapper that must meet redemptions cannot stake everything — the exit queue was about 2 days 19 hours, the entry queue about 28 days — and providers take a cut. Fund fees come on top.

**The basis trade.** Not every ETF buyer is betting on the price. A hedge fund can buy ETF shares (or spot coins) and sell futures against them on a regulated exchange; at expiry the two legs converge, so it earns the gap between them whatever the price does:

$$
b = \left(\frac{F}{S} - 1\right) \times \frac{365}{T}
$$

where \(S\) is the spot price, \(F\) the futures price for delivery in \(T\) days, and \(b\) the annualized basis. Subtract financing and fees to get the net carry.

> [!EXAMPLE] A 90-day carry
> Illustrative prices: ETH spot $2,700, a 90-day future $2,740. The trader buys 1 ETH and sells one future: the locked-in gain is $40, or \(2{,}740/2{,}700 - 1 = 1.48\%\) over 90 days, and \(b = 1.48\% \times 365/90 \approx 6.0\%\) a year before costs. If ETH ends at $1,890 the spot leg loses $810 and the short future gains $850 — still +$40. **Inflows driven by this trade reverse when the basis shrinks, even if nobody's view of ether changed.**

::demo[institutions-basis]

Onshore derivatives grew too: listed spot crypto on CFTC-registered exchanges since December 4, 2025, and a cash-settled bitcoin perpetual listed as a futures contract after the CFTC's May 29, 2026 policy statement ([[perps]] explains funding).

### ③ Treasury companies and mNAV

A treasury company raises money by selling shares or debt and buys coins with it. The largest, Strategy, held 846,000 BTC on September 20, 2026 — about two-thirds of the roughly 1.27M BTC that bitcointreasuries.net counts across 196 public companies. In ether, **BitMine** held 5,983,940 ETH as of September 20–21, 2026 (about 4.9% of supply, against a stated 5% target), with about 5.07M ETH staked; **SharpLink** held 888,938 ETH on August 3, 2026. In Solana, Forward Industries held about 8.16M SOL on September 21, 2026.

The key ratio is the multiple of net asset value:

$$
\text{mNAV} = \frac{\text{MC}}{H \times P}
$$

where \(\text{MC}\) is the company's market capitalization, \(H\) its coin holdings and \(P\) the coin price. Above 1, the market pays more for the company than for its coins; below 1, less. Now suppose the company sells \(\Delta N\) new shares at share price \(P_s\) and buys coins with the money. Coins per share go from \(h = H/N\) to

$$
h' = \frac{H + \Delta N \cdot P_s / P}{N + \Delta N}
$$

where \(N\) is the number of shares. Working through the inequality \(h' > h\) gives \(P_s > H P / N\): **issuing shares raises coins per share exactly when the share trades above the coins it represents, that is when mNAV > 1.** Below 1 the rule flips, and selling coins to buy back shares becomes the accretive move.

> [!EXAMPLE] One company, two market moods
> Illustrative “ETHCo”: \(H = 1{,}000{,}000\) ETH, \(N = 100{,}000{,}000\) shares, ETH at $2,700, so NAV per share is \(1{,}000{,}000 \times 2{,}700 / 10^{8} = \$27\).
> - **mNAV 1.5** (share $40.50): selling 10M shares raises $405M, which buys 150,000 ETH. ETH per share: \(1{,}150{,}000 / 110{,}000{,}000 = 0.010455\), up **4.5%** from 0.0100.
> - **mNAV 0.8** (share $21.60): the same issue raises $216M, which buys only 80,000 ETH: \(1{,}080{,}000 / 110{,}000{,}000 = 0.009818\), down **1.8%**. Selling 80,000 ETH to buy back 10M shares instead gives \(920{,}000 / 90{,}000{,}000 = 0.010222\), up **2.2%**.

This is a **reflexive loop**. At a premium, issuing shares buys coins, which supports the coin price and the story, which supports the premium. In reverse, a discount turns the best move into selling coins — and many treasury companies selling at once is selling pressure. The reverse happened in 2025–26: DWF Ventures counted 16 of the 20 largest treasury companies **below 1× mNAV** in September 2026; ETHZilla sold ether to fund buybacks and redeem notes in October and December 2025; Strategy, which had never sold since 2022, sold about 6,948 BTC over 2026 while still buying more. Index providers are reacting too: MSCI's consultation on “non-operating companies” was due to report by October 16, 2026, with the outcome pending at the time of writing.

> [!WARN] Always ask which mNAV
> There are at least four in use: market cap over coin value (basic), the same with diluted shares, enterprise value (adding debt and preferred stock, subtracting cash) over coin value, and Strategy's 2026 definition, share price over *net* bitcoin per share. The same illustrative company can show 0.88× under one and 1.34× under another. Strategy reported 1.01× on its own 2026 definition on August 21, 2026. The sister course [New Finance Path](https://evidex-cloud.github.io/droplet-labs-finance-path/) takes these capital structures apart.

The main demo below is ETHCo with controls: move ETH's price and the market's mood, then issue, buy back or wait, round by round.

### ④ Banks, payments and market plumbing

**Banks came back in 2025.** The SEC's SAB 122 (January 30, 2025) removed the accounting rule that had discouraged custody; the OCC's Interpretive Letter 1183 (March 7, 2025) confirmed that national banks may custody crypto and run certain stablecoin activities without prior supervisory approval; the Federal Reserve withdrew its restrictive guidance on April 24, 2025. Charters followed. Circle received final approval for a national trust bank in July 2026 and holds a New York trust charter. Ripple received conditional OCC approval in December 2025, with no final approval found by September 2026. Anchorage Digital Bank issues Tether's US coin **USAT** (launched January 27, 2026) and has handled issuance of Ethena's USDtb since October 13, 2025.

**Deposit tokens are not stablecoins.** JPMorgan runs a permissioned blockchain payment network, Kinexys (called Onyx until November 2024), and has reportedly piloted a deposit token (JPMD) on Base. A deposit token is a claim on a bank: it sits on the bank's balance sheet, inside bank capital and supervision rules. A payment stablecoin under GENIUS is a claim on a segregated reserve pool that may not pay interest ([[stablecoins]]). Both are dollars on a chain; they fail in different ways.

**Payments companies are building rails.** Visa reported stablecoin settlement at an annualized run rate of about $7B in March 2026, with 160+ stablecoin-linked card programmes. Stripe bought Bridge (about $1.1B, closed February 2025) and the wallet maker Privy (June 2025), and incubated the Tempo chain with Paradigm (mainnet March 18, 2026). Circle's own chain, Arc, launched its mainnet on September 16, 2026 with USDC as gas and a permissioned founding validator set that includes BlackRock, DTCC, ICE, Mastercard, Visa and Standard Chartered.

**Crypto firms became Wall Street firms.** Circle listed on the NYSE in June 2025; Gemini listed on Nasdaq on September 12, 2025 at $28; Coinbase closed its roughly $2.9B purchase of the options exchange Deribit on August 14, 2025; Kraken had not completed an IPO as of early September 2026, but Nasdaq invested $100M in its parent at a $21B valuation on September 10, 2026. And the plumbing of traditional markets is being tokenized: the SEC approved Nasdaq's tokenized-securities rule on March 19, 2026; DTC began limited live trades in a tokenization pilot on July 15, 2026; the SEC's innovation exemption (September 17, 2026) lets approved venues trade tokenized stocks on chain ([[rwa]]).

### ⑤ What institutions do to the chain — state of play

Wrappers bring money, legitimacy and compliance. They also move **where the keys and the choices sit**:

- **Custody concentrates.** An ETF's coins sit with a small number of custodians, and a staking fund delegates validation to a few providers. BitMine's 5.07M staked ETH is about \(5.07 / 43.4 \approx 11.7\%\) of all staked ether — one company's staking choices now weigh about half as much as Lido's 22.6% ([[staking-economics]]).
- **Compliance travels into block building.** Regulated validators often prefer relays that filter sanctioned transactions; in the week to September 27, 2026, bloXroute's “Regulated” relay was credited with about 24% of MEV-Boost relay deliveries. Inclusion lists (FOCIL, planned for the Hegotá fork) are Ethereum's answer to that kind of pressure ([[tx-lifecycle]]).
- **Holders lose the chain's features.** An ETF share cannot be used as collateral in a lending pool, vote in a DAO or choose a side after a contentious fork; the sponsor decides.
- **Flows can move prices for reasons unrelated to the network**: basis trades unwinding, treasury companies forced to sell below 1× mNAV, index inclusion or exclusion.

> [!FACT] Institutions, as of late September 2026
> - Market: about $2.90T total crypto market cap, bitcoin dominance 58.7% (CoinGecko, September 27, 2026).
> - ETFs: bitcoin funds about $57.5B and ether funds about $13.9B cumulative net inflows (to September 25); staking inside US funds since 2025–26 (ETHB $1.156B).
> - Treasury companies: 196 public companies hold about 1.27M BTC; BitMine about 5.98M ETH; 16 of the 20 largest below 1× mNAV (DWF, September 2026); MSCI decision pending.
> - Banks and payments: Circle's national trust charter (July 2026), Arc mainnet (September 16, 2026), Visa's ~$7B stablecoin settlement run rate (March 2026).

## @analogy
Think of gold. You can keep bars in a safe at home — heavy, awkward, entirely yours. You can buy a gold ETF: a share that tracks bars in a vault in London, which you can hold in a pension account, and whose price stays close to the gold because dealers can swap bars for shares and back. You can buy shares of a company whose only business is owning gold: the market may value it at twice its bars in a gold rush and at half of them in a slump. And you can hold an account at a bank that also stores gold and gives you a paper receipt.

Crypto wrappers are the same menu. The self-custodied wallet is the home safe. The ETF is the vault share, kept honest by the swap loop. The treasury company is the gold-owning company whose share price has a mind of its own — mNAV is its gold-rush thermometer. The bank's deposit token is the receipt. Each step up the menu buys convenience and permission with trust in someone who holds the bars.

Where the analogy breaks: gold does nothing, while staked ether earns a yield that the wrapper may keep part of. A gold vault does not vote on how gold works, but the custodians and staking providers behind crypto wrappers help run the network itself — building blocks, choosing relays, deciding which fork their clients hold. And a gold company cannot print more gold by issuing shares; a treasury company at a premium can buy more coins with every share it sells, which is what makes its loop reflexive in both directions.

## @misconceptions
- **“An ETF holds crypto the way I hold it in my wallet.”** — The coins sit with a custodian; you own fund shares in a brokerage account. You cannot move them on chain, use them as DeFi collateral or vote with them.
- **“ETF prices always equal the coins behind them.”** — They stay close only because authorized participants can create and redeem shares; a trust without redemptions can trade at a large discount or premium for long periods.
- **“A treasury company's share price tracks its coins one to one.”** — Its mNAV floats: in September 2026, 16 of the 20 largest traded below 1×. Issuing shares is accretive only above 1×.
- **“A staking ETF pays the full network staking rate.”** — Some ETH stays unstaked for redemptions and providers take a cut; ETHB reported 1.35% against about 2.6% for the network in September 2026.
- **“Deposit tokens and stablecoins are the same thing.”** — A deposit token is a bank liability inside bank regulation; a GENIUS stablecoin is a claim on a segregated, non-interest-bearing reserve.
- **“ETF inflows are all bets that the price will rise.”** — Some are hedged basis trades that earn the futures premium and reverse when it shrinks.

## @takeaways
- Institutions mostly hold crypto through wrappers — ETFs, treasury companies, banks, tokenized funds — each a promise on top of someone else's keys.
- An ETF's premium \(\pi = P_{\text{mkt}}/\text{NAV} - 1\) is held inside the APs' cost band by creation and redemption; without redemptions the gap can persist.
- A treasury company's mNAV decides its best move: issuing shares is accretive only above 1×; below 1× buybacks funded by coin sales become the accretive move, and that loop is reflexive.
- Wrappers pass through only part of the chain's yield (ETHB: roughly half the network rate in September 2026), and basis-trade flows reverse with the futures premium.
- The cost of wrappers shows up on chain: concentrated custody and staking, compliance-filtered block building, and holders who cannot use or govern what they own.

## @quiz
1. An ether ETF share trades 0.5% above its NAV, and an authorized participant's all-in cost is 0.1%. What does the AP do, and what happens to the price?
   - [ ] Redeems shares for ETH, which pushes the price further above NAV
   - [x] Buys ETH, delivers it for new shares and sells them, pushing the price back toward NAV
   - [ ] Nothing, because only the fund sponsor can change the number of shares
   - [ ] Buys shares on the exchange and holds them until the premium grows
   > At a premium larger than its cost, creating is profitable: new shares add supply and pull the price toward NAV until \(|\pi| \le k\). Redemption is the move at a discount.
2. Why could a closed crypto trust trade at a large discount to its coins for months?
   - [ ] Because trusts are not allowed to hold coins directly
   - [ ] Because its custodian charged a large fee each month
   - [ ] Because discounts are required by the generic listing standards
   - [x] Because without redemptions no arbitrageur can hand in cheap shares for the coins behind them
   > The creation–redemption loop is what pins an ETF near NAV. Remove redemptions and the only exit is selling shares to another buyer, whatever the discount.
3. ETHCo trades at 0.8× mNAV. Which move raises ETH per share?
   - [x] Selling some ETH and buying back shares
   - [ ] Selling new shares and buying ETH
   - [ ] Staking all of its ETH
   - [ ] Doing nothing until the ETH price rises
   > Below 1×, each share costs less than the ETH it represents, so buying shares back with ETH leaves more ETH per remaining share (0.0100 → 0.010222 in the example). Issuing at 0.8× dilutes; the ETH price changes the dollar value, not ETH per share.
4. A treasury company reports an mNAV of 1.3×, while a tracker lists 0.9× for the same day. How can both be right?
   - [ ] One of them must have used the wrong coin price
   - [ ] mNAV is only defined for bitcoin companies
   - [x] They use different definitions, such as enterprise value versus basic market cap, or net versus gross holdings
   - [ ] The company must have issued shares during the day
   > Basic, diluted, enterprise-value and net-per-share versions of mNAV give different numbers for the same company. Always name the definition before comparing.
5. ETHB reported a 30-day staking rewards rate of 1.35% while the network rate was about 2.59%. What fraction of the network rate reached the fund's reported rate, and why is it below 1?
   - [ ] About 1.9, because funds compound their rewards
   - [ ] Exactly 1, because staking rewards cannot be reduced
   - [ ] About 0.25, because the fee is 0.25%
   - [x] About 0.52, because part of the ETH stays unstaked for redemptions and providers keep a share of rewards
   > \(\phi \approx 1.35 / 2.59 \approx 0.52\). A wrapper that must meet redemptions cannot stake everything, and third-party validators take a cut; fund fees come on top.
6. Why can't the Harbor DAO's timelock simply buy shares of a staked-ether ETF instead of holding wstETH?
   - [ ] Because ETFs are banned from holding staked ether
   - [ ] Because the ETF would pay a higher yield, which the DAO's rules forbid
   - [x] Because an ETF share is held in a brokerage account by a legal person, and a smart contract has no such account
   - [ ] Because wstETH is itself an ETF
   > Wrappers trade on-chain composability for regulated access. The DAO lives on chain; the ETF lives in the securities system. That is also why its lower yield would be a price paid for paperwork the DAO doesn't need.

## @further
- [Farside: bitcoin ETF flows](https://farside.co.uk/bitcoin-etf-flow-all-data/) — daily and cumulative flows per fund, the source of this lesson's totals.
- [SEC: generic listing standards for commodity-based trust shares (2025-121)](https://www.sec.gov/newsroom/press-releases/2025-121-sec-approves-generic-listing-standards-commodity-based-trust-shares) — why so many crypto ETFs arrived after September 2025.
- [iShares Staked Ethereum Trust ETF (ETHB)](https://www.ishares.com/us/products/348532/ishares-staked-ethereum-trust-etf) — fees, holdings and the staking rewards rate.
- [OCC: Interpretive Letter 1183 (March 2025)](https://www.occ.gov/news-issuances/news-releases/2025/nr-occ-2025-16.html) — banks' permission to custody crypto and handle stablecoins.
- [Visa: stablecoin settlement (March 2026)](https://usa.visa.com/about-visa/newsroom/press-releases.releaseId.22491.html) — a card network settling in stablecoins.
- [New Finance Path (sister course)](https://evidex-cloud.github.io/droplet-labs-finance-path/) — ETFs, treasury companies, mNAV definitions and capital structures in depth.
- [RWA Path (sister course)](https://evidex-cloud.github.io/droplet-labs-rwa-path/) — custody, tokenized funds and the law of wrappers.

## @next
You now know the chains, the contracts, the incentives, the law and the wrappers around them. The next step is to use all of it at once: how do you design a system so that every trust assumption — who can censor, freeze, upgrade or halt it — is visible and chosen on purpose? [[design-method]] turns the course into a repeatable method and applies it to Harbor.
