---
id: landscape-2026
prereqs: crypto-history
demo: landscape-2026
---

# The Crypto Map in 2026: Chains, Assets & Users

## @hook
On September 27, 2026, all crypto assets together were valued at about $2.90 trillion. What is actually inside that number? Split it into five layers, from settlement chains up to users, and learn the handful of traps that make most crypto statistics mean less than they seem.

## @bridge
[[crypto-history]] brought the story up to September 2026. This lesson takes stock of the present: which chains settle what, where the assets and the users are, and how big each piece really is. It builds Idea ① — state, since every number here is a reading of some chain's shared state — and Idea ④ — incentives, since every metric is also something people are paid to inflate.

## @intuition

Picture the crypto world as a stack of five layers. Each one builds on the one below it, and each has its own giants, its own numbers and its own traps.

<figure>
<svg viewBox="0 -12 700 366" role="img" aria-label="The crypto stack in September 2026: settlement, execution, assets, apps and users, with Harbor's place in each layer">
<defs><marker id="landscape-2026-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="30" y="10" width="510" height="56" rx="8" class="fx-box"/>
<text x="44" y="28" class="fx-t-b">5 · Users and institutions</text>
<text x="44" y="44" class="fx-t-sm">wallets, exchanges, ETFs, treasury companies, banks</text>
<text x="44" y="60" class="fx-t-hl">US spot BTC ETFs: ~$57.5B cumulative net inflows</text>
<rect x="30" y="72" width="510" height="56" rx="8" class="fx-box"/>
<text x="44" y="90" class="fx-t-b">4 · Apps</text>
<text x="44" y="106" class="fx-t-sm">exchanges (DEXs), lending, prediction markets, perps, agents</text>
<text x="44" y="122" class="fx-t-hl">on-chain lending: ~$55.2B deposited</text>
<rect x="30" y="134" width="510" height="56" rx="8" class="fx-box"/>
<text x="44" y="152" class="fx-t-b">3 · Assets</text>
<text x="44" y="168" class="fx-t-sm">stablecoins, tokens, tokenized funds and stocks, NFTs</text>
<text x="44" y="184" class="fx-t-hl">stablecoins ~$311.6B · tokenized RWAs ~$38B</text>
<rect x="30" y="196" width="510" height="56" rx="8" class="fx-box"/>
<text x="44" y="214" class="fx-t-b">2 · Execution</text>
<text x="44" y="230" class="fx-t-sm">layer-2 rollups (Base, Arbitrum, OP Mainnet …), app-chains</text>
<text x="44" y="246" class="fx-t-hl">value secured by L2s: ~$44.7B</text>
<rect x="30" y="258" width="510" height="56" rx="8" class="fx-box2"/>
<text x="44" y="276" class="fx-t-b">1 · Settlement</text>
<text x="44" y="292" class="fx-t-sm">Bitcoin, Ethereum, Solana, TRON, BNB Chain, Hyperliquid …</text>
<text x="44" y="308" class="fx-t-hl">BTC is 58.7% of the $2.90T market</text>
<line x1="18" y1="312" x2="18" y2="14" class="fx-line-muted" marker-end="url(#landscape-2026-ah)"/>
<text x="620" y="6" text-anchor="middle" class="fx-t-b">Harbor</text>
<rect x="548" y="20" width="144" height="36" rx="8" class="fx-hl"/><text x="620" y="43" text-anchor="middle" class="fx-t-sm">players' wallets</text>
<rect x="548" y="82" width="144" height="36" rx="8" class="fx-hl"/><text x="620" y="105" text-anchor="middle" class="fx-t-sm">pool, DAO, Cup</text>
<rect x="548" y="144" width="144" height="36" rx="8" class="fx-hl"/><text x="620" y="167" text-anchor="middle" class="fx-t-sm">USDC, HBR, Boats</text>
<rect x="548" y="206" width="144" height="36" rx="8" class="fx-hl"/><text x="620" y="229" text-anchor="middle" class="fx-t-sm">Base</text>
<rect x="548" y="268" width="144" height="36" rx="8" class="fx-hl"/><text x="620" y="291" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<text x="350" y="344" text-anchor="middle" class="fx-t-sm">law surrounds every layer: GENIUS (US), MiCA (EU), licenses in Hong Kong …</text>
</svg>
<figcaption>Figure 1 · The stack as of September 2026 (numbers dated September 25–27, 2026; sources in the lesson). Each layer depends on the one below: apps hold assets, assets live on execution layers, execution layers post their data to a settlement chain. The right-hand column shows where Remi's Harbor sits in each layer.</figcaption>
</figure>

1. **Settlement layers** are the base chains with their own consensus, where final history is recorded: Bitcoin, Ethereum, Solana, TRON, BNB Chain and others.
2. **Execution layers** process transactions on top of a settlement chain. The largest are Ethereum's layer-2 networks, such as Base and Arbitrum, which run their own blocks but post data and proofs to Ethereum.
3. **Assets** are what moves: stablecoins, native coins like ETH, tokens of projects, tokenized funds and stocks, and NFTs.
4. **Apps** are the programs people use: exchanges, lending markets, prediction markets, derivatives and, increasingly, software agents that pay for services.
5. **Users and institutions** are who shows up: individuals with wallets, exchanges, exchange-traded funds, companies that hold crypto on their balance sheets, and banks and payment companies.

Around all five sits the law, which in 2026 differs sharply from place to place.

> [!REMI] Where Harbor sits on the map
> Remi's choices already place Harbor on every layer. Final settlement: Ethereum. Execution: Base, where a USDC transfer costs about a tenth of a cent and about $4.3B of USDC already circulates. Assets: USDC for payments now, and later HBR and the Harbor Boats. Apps: the HBR/USDC pool, Harbor DAO and the Harbor Cup market. Users: players holding their own keys. Whether Base is the right home, and what Base itself trusts, is the question of [[l2-landscape]].

Maps come with numbers, and crypto numbers need care. Many look precise but measure something other than what their headline implies. Toggle the most common traps and watch the same data give very different answers:

::demo[landscape-2026-traps]

> [!THINK] RWA.xyz counts about $38B of tokenized real-world assets; The Block's dashboard shows about $119B for the same month. Which one is wrong?
> Predict before you open the answer.
> ---
> Probably neither. They measure different things. RWA.xyz counts mainly **distributed** assets, which can move to wallets outside the issuing platform, and excludes stablecoins. The Block's figure includes assets that are only **represented** on a chain as a record, plus categories RWA.xyz treats differently. A third tracker, CoinGecko's “RWA” category at about $52.8B, even mixes in governance tokens of RWA projects. When two numbers disagree by 3×, look for the definition before you look for the error.

We'll take it in six parts:

- ① Reading size: market cap, dominance and their limits
- ② Settlement and execution: the chains
- ③ Assets: stablecoins, tokenized funds, NFTs
- ④ Apps: DeFi, prediction markets, derivatives and agents
- ⑤ Users, institutions and the rules
- ⑥ How to read a crypto metric without being fooled

## @mechanics

### ① Reading size: market cap, dominance and their limits

The headline number is **market capitalization**: the price of one unit times the number of units in circulation.

$$
\mathrm{MC} = P \times S_{\text{circ}}, \qquad D_i = \frac{\mathrm{MC}_i}{\sum_j \mathrm{MC}_j}
$$

where \(\mathrm{MC}\) is market capitalization, \(P\) the price, \(S_{\text{circ}}\) the circulating supply, and \(D_i\) the **dominance** of asset \(i\): its share of the total market capitalization of all assets \(j\).

> [!EXAMPLE] Checking a dominance figure yourself
> CoinGecko reported, at 09:00 UTC on September 27, 2026, a total market capitalization of $2.90T, bitcoin dominance of 58.7% and ether dominance of 11.4%, with ETH at $2,711.64. The ETH supply that day was 122,078,724 (ultrasound.money). So
> $$
> \mathrm{MC}_{\text{ETH}} = 2{,}711.64 \times 122{,}078{,}724 \approx \$331.0\text{B}, \qquad D_{\text{ETH}} = \frac{331.0}{2{,}900} \approx 11.4\%
> $$
> which matches. Bitcoin's share implies \(0.587 \times 2.90\text{T} \approx \$1.70\text{T}\).

Market cap is useful for comparing sizes, but it is easy to over-read:

- **It is not money invested.** If a token with 1 billion units trades a single unit at $1, its “market cap” is $1B, although nobody paid $1B for anything. Thin trading makes the number fragile.
- **Circulating is not total.** Many tokens have most of their supply locked and scheduled to unlock later. The value at full supply is the **fully diluted valuation**, \(\mathrm{FDV} = P \times S_{\max}\), and for some tokens it is several times the market cap ([[supply-emissions]]).
- **Dominance measures price times supply, not use.** Bitcoin's 58.7% says nothing about how many payments are made in bitcoin.

### ② Settlement and execution: the chains

> [!FACT] The chains, as of late September 2026
> - **Bitcoin** is the largest asset (58.7% dominance) but a modest settlement layer for other assets; bitcoin used in DeFi mostly travels as wrapped tokens such as WBTC (about 116,000) and cbBTC (about 97,000).
> - **Ethereum** leads DeFi with about $53.8B of value locked in its applications and hosts about $146.5B of stablecoins. About 43.4M ETH (35.5% of supply) is staked by about 891,000 validators, and the base layer processed about 1.91M transactions a day.
> - **Solana** is second in DeFi at about $6.64B, third in stablecoins at about $17.5B, and first in decentralized-exchange volume at about $76.7B in the 30 days to September 27.
> - **TRON** holds about $94.0B of stablecoins, nearly all of it USDT: about half of all USDT in existence lives there.
> - **BNB Chain** has about $5.85B in DeFi and $13.8B in stablecoins; **Hyperliquid's** own chain holds about $7.7B of stablecoins, used mainly as trading collateral.
> - **Layer 2s**: L2BEAT tracked 101 active projects securing about $44.7B. Base ($16.49B) and Arbitrum One ($11.76B) together hold about 63%. Six projects had reached “Stage 1” of decentralization (Base, Arbitrum One, OP Mainnet, Starknet, Ink, Unichain), 71 were at Stage 0, and no large one was at Stage 2.
>
> Sources: DefiLlama and CoinGecko (September 27, 2026), L2BEAT (September 27), validatorqueue.com for staking (September 27).

Two patterns stand out. First, **the chain with the most value is not the chain with the most activity**. Ethereum's base layer holds the most value and settles the biggest transactions, while day-to-day activity has moved to layer 2s and to fast chains like Solana. Second, **stablecoins decide where payments happen**: TRON has little DeFi but handles a huge share of USDT transfers because they are cheap and exchanges support it. You will meet each of these chains again in their own lessons, from [[solana]] to [[tron]].

### ③ Assets: stablecoins, tokenized funds, NFTs

**Stablecoins** are the largest asset class that is actually *used*: about $311.6B on September 27, 2026 (DefiLlama). Two issuers dominate: USDT at about $183.75B (59.0%) and USDC at about $76.50B (24.5%), together about 83.5%. Where they live:

<figure>
<svg viewBox="0 0 640 260" role="img" aria-label="Bar chart of stablecoins by chain, September 27, 2026">
<text x="20" y="18" class="fx-t-b">Stablecoins by chain, $ billions (DefiLlama, September 27, 2026)</text>
<text x="20" y="44" class="fx-t">Ethereum</text><rect x="140" y="30" width="380" height="20" rx="3" class="fx-fill-orange"/><text x="528" y="44" class="fx-t-sm">146.5 (47.6%)</text>
<text x="20" y="74" class="fx-t">TRON</text><rect x="140" y="60" width="244" height="20" rx="3" class="fx-fill-blue"/><text x="392" y="74" class="fx-t-sm">94.0 (30.6%)</text>
<text x="20" y="104" class="fx-t">Solana</text><rect x="140" y="90" width="45" height="20" rx="3" class="fx-fill-blue"/><text x="193" y="104" class="fx-t-sm">17.5 (5.7%)</text>
<text x="20" y="134" class="fx-t">BNB Chain</text><rect x="140" y="120" width="36" height="20" rx="3" class="fx-fill-blue"/><text x="184" y="134" class="fx-t-sm">13.8 (4.5%)</text>
<text x="20" y="164" class="fx-t">Hyperliquid L1</text><rect x="140" y="150" width="20" height="20" rx="3" class="fx-fill-blue"/><text x="168" y="164" class="fx-t-sm">7.7 (2.5%)</text>
<text x="20" y="194" class="fx-t">Base</text><rect x="140" y="180" width="13" height="20" rx="3" class="fx-fill-orange"/><text x="161" y="194" class="fx-t-sm">5.0 (1.6%)</text>
<text x="20" y="224" class="fx-t">Arbitrum</text><rect x="140" y="210" width="10" height="20" rx="3" class="fx-fill-orange"/><text x="158" y="224" class="fx-t-sm">3.7 (1.2%)</text>
<text x="20" y="252" class="fx-t-sm">brand-color bars: Ethereum and its layer 2s · violet bars: other chains · shares of the $307.6B chain total</text>
</svg>
<figcaption>Figure 2 · Where the dollars live. Ethereum and TRON together hold about 78% of all stablecoins. Base, Harbor's chain, holds only 1.6% of them, yet that is still about $5.0B of liquidity for players' payments.</figcaption>
</figure>

Market share is the same formula as dominance:

$$
s_i = \frac{x_i}{\sum_j x_j}
$$

where \(x_i\) is the amount on chain \(i\) and the sum runs over all chains. For Ethereum, \(146.5 / 307.6 \approx 47.6\%\). Note the denominator: DefiLlama's chain-by-chain sum is $307.6B, slightly below its $311.6B headline, and its stablecoin list even includes some tokenized money-market funds (USYC, USDY, BUIDL). Totals depend on what a tracker decides to count.

**Tokenized real-world assets (RWAs)**, meaning funds, bonds, stocks, credit and commodities issued as tokens, were about $38B per RWA.xyz in September 2026, more than half of it tokenized money-market funds. Circle's USYC (about $2.4B) and BlackRock's BUIDL (about $2.29B) are the largest treasury funds. Tokenized gold added about $5.05B. As the THINK box showed, other trackers report $52.8B or $119B for the same market ([[rwa]]).

**NFTs** shrank to about $2.05B of market capitalization (CoinGecko, September 27, 2026), down from about $17B in early 2022; CryptoPunks alone are about 45% of it. **Memecoins** as a category were about $36.7B, led by DOGE at about $15.3B.

### ④ Apps: DeFi, prediction markets, derivatives and agents

**DeFi.** On-chain lending markets held about $55.2B of deposits against $31.0B of loans (DefiLlama, September 27, 2026), led by Aave. Decentralized exchanges traded about $4.7T in 2025, and in September 2026 their spot volume reached a record 25.88% relative to centralized exchanges (The Block's DEX-to-CEX ratio). Monthly DEX volume in 2026 ran between about $179B (July) and $335B (January). You will build the pieces in [[defi-intro]], [[amm]] and [[lending]].

**Prediction markets** were 2026's fastest-growing category, with a catch. In August 2026, Kalshi reported about $37.17B of volume and Polymarket about $8.16B, about $45.33B combined. But Kalshi is a regulated US exchange with a central order book and dollar accounts: it is **not on-chain**. Polymarket settles on Polygon. Both count volume as notional, where each $1-payout contract counts as $1 ([[prediction-markets]]).

**Perpetual futures** moved on-chain at scale: open interest on Hyperliquid, a chain built for one exchange, hit a record $14.3B on September 8, 2026 ([[perps]]).

**Agents** are the newest and noisiest. The x402 standard, which lets software pay per request over HTTP, reported about 75.4M transactions and $24.2M of volume in the 30 days to late September 2026 (self-reported by x402.org), but an Artemis analysis in March 2026 found roughly half of observed activity artificial. Tokens of AI-agent projects fell from about $15.5B at the end of 2024 to about $4.3B. The real part, agents that hold wallets and pay for services, is small but growing ([[ai-x-crypto]]).

### ⑤ Users, institutions and the rules

**Institutions** became major holders:

- **Exchange-traded funds.** US spot bitcoin ETFs had about $57.5B of cumulative net inflows by September 25, 2026, and spot ether ETFs about $13.9B (Farside); BlackRock's IBIT alone held $67.1B. BlackRock's ETHB, a US ETF that stakes its ETH, held about $1.16B.
- **Treasury companies.** Public companies that hold crypto as their main asset grew large: Bitmine reported about 5.98M ETH, roughly 4.9% of all ETH. Many now trade below the value of their holdings; one count had 16 of the 20 largest below 1× (September 2026).
- **Payments and banks.** Visa reported stablecoin settlement at an annualized run rate of about $7B (March 2026). Stripe incubated Tempo, a payments chain live since March 2026, and Circle launched Arc on September 16, 2026.

**Users** are harder to count than money. Addresses are not people: one person can hold hundreds, and one exchange address can hold millions of customers' funds. Registered is not active: Farcaster, a decentralized social network, had about 3.35M registered accounts but about 250,000 monthly actives. Smart-account counts from ERC-4337 (about 67.8M accounts with at least one operation, BundleBear) measure accounts, not humans.

> [!FACT] The rules, as of September 27, 2026
> - **United States.** The GENIUS Act (July 18, 2025) regulates payment stablecoins and takes effect by January 18, 2027 at the latest; its implementing rules are still proposals. The market-structure bill CLARITY passed the House but failed a Senate cloture vote 49–50 on September 15, 2026. The SEC said in March 2026 that most crypto assets are not themselves securities, proposed “Regulation Crypto Assets” in August 2026, and on September 17, 2026 issued a limited “innovation exemption” for trading tokenized stocks.
> - **European Union.** MiCA has applied since December 2024, and the transition period for existing crypto firms ended on July 1, 2026.
> - **Elsewhere.** Hong Kong licensed its first two stablecoin issuers on April 10, 2026. The UK's new regime starts on October 25, 2027.
>
> [[regulation]] maps these in detail. Nothing here is legal advice.

### ⑥ How to read a crypto metric without being fooled

Most confusion comes from five traps. Learn to spot them and you can read any dashboard.

**1. Double counting in TVL.** **Total value locked (TVL)** adds up the assets deposited in protocols. But one deposit often produces a receipt token that is deposited again elsewhere:

$$
\text{TVL}_{\text{naive}} = \sum_p D_p, \qquad \text{TVL}_{\text{net}} = \sum_p D_p - \sum_p R_p
$$

where \(D_p\) is the value deposited in protocol \(p\) and \(R_p\) the part of that deposit which is itself a receipt or loan from another protocol in the same sum.

> [!EXAMPLE] One 10 ETH deposit, counted three times
> At an illustrative $2,700, Harbor DAO's treasury stakes 10 ETH ($27,000) with a liquid-staking protocol and receives 10 stETH. It deposits the stETH in a lending market and borrows 15,000 USDC, which it deposits in a trading pool. The liquid-staking protocol counts $27,000, the lending market counts $27,000 of stETH, and the pool counts $15,000:
> $$
> \text{TVL}_{\text{naive}} = 27{,}000 + 27{,}000 + 15{,}000 = \$69{,}000
> $$
> Only $27,000 of outside money came in, so \(\text{TVL}_{\text{net}} = 69{,}000 - 27{,}000 - 15{,}000 = \$27{,}000\). The naive total is about 2.6 times the real one.

**2. Volume that isn't what it seems.** Volume can be washed: the same party trading with itself to look busy, which is common with incentives or airdrops in play. It can be **notional**, like prediction-market contracts counted at their $1 payout. And it can come from different units: Robinhood reports the *number* of event contracts, not dollars, so it must never be added to dollar volumes.

**3. Activity concentrated in one app.** L2BEAT counted about 199M transactions a day across layer 2s in late September 2026, about 2,308 per second. About 70% of that came from a single perpetuals exchange rollup, Lighter. Without it, the rate is about 685 per second.

**4. Tracker scope.** RWAs at $38B, $52.8B or $119B; stablecoins at $307.6B or $311.6B or $314.2B; DePIN at $6.5B or $11.4B. Before comparing numbers, check what each tracker includes.

**5. Prices move the dollar figures.** TVL, market cap and value secured are mostly quantities of tokens times their price. When ETH falls 20%, Ethereum's TVL falls about 20% even if nobody withdraws. Compare in units (ETH, BTC, number of transactions) when you want to see real change.

> [!WARN] Every metric is also an incentive
> Protocols, chains and tokens are rewarded, with listings, investors and attention, for looking big. Points programmes and airdrops pay people to generate activity. Whenever a number is a target, expect it to be gamed. Ask: who counted this, what did they include, and who benefits if it is high?

## @analogy
Think of a city seen from a tourist brochure and from a city planner's desk. The brochure says: two million people, a thousand restaurants, the busiest airport in the region. The planner's map shows districts on top of each other: the ground and the water pipes, the roads, the buildings, the shops, and the people moving between them. Our five layers are that map, with settlement as the ground, execution as the roads, assets as the goods, apps as the shops and users as the people.

The planner also knows how the brochure's numbers are made. “Two million people” may count commuters who live elsewhere. “A thousand restaurants” may include kiosks that closed last year. “Busiest airport” may count every connecting passenger twice. Crypto statistics have the same habits: deposits counted once per protocol they pass through, trades counted at face value, a single busy exchange making a whole district look crowded.

Where the analogy breaks: a city's population changes slowly, while crypto numbers can halve in a month because a price moved. Anyone can open a new “district” in crypto overnight, from a new chain to a new token, and inflate its numbers with incentives. And unlike a city, every transaction in the public-chain layers is recorded where anyone can check it, which is why careful readers can do better than the brochure.

## @misconceptions
- **“Market cap is the money people put in.”** — It is price times circulating supply. A thinly traded token can show a large market cap that no one ever paid, and many tokens have large locked supplies on top.
- **“TVL is the users' money at risk, counted once.”** — The same collateral is often counted in several protocols. One outside deposit can appear two or three times in a naive total.
- **“More transactions per second means more adoption.”** — In late September 2026 about 70% of layer-2 transactions came from one exchange rollup. Activity can be concentrated, automated or paid for with incentives.
- **“All prediction markets run on blockchains.”** — Kalshi, the largest by reported volume, is a regulated off-chain exchange. Polymarket settles on-chain.
- **“Stablecoins mostly live on the newest fast chains.”** — About 78% sit on Ethereum and TRON. Solana holds about 5.7% and Base about 1.6%.
- **“There is one correct size for tokenized RWAs.”** — Trackers report $38B, $52.8B or $119B depending on whether they count only distributed assets, represented ones, or even the tokens of RWA projects.

## @takeaways
- The crypto world is a stack: settlement chains, execution layers, assets, apps, and users with the institutions, all wrapped in law that differs by country.
- In September 2026 the market was about $2.90T with bitcoin at 58.7%; stablecoins at about $311.6B are the largest asset actually used, mostly on Ethereum (47.6%) and TRON (30.6%).
- Layer 2s secured about $44.7B, with Base and Arbitrum holding about 63%; only six projects had reached Stage 1.
- Read metrics with five questions: is it double-counted, is it notional or washed, is it one app, what does the tracker include, and is it just the price moving?
- Every number that is a target gets gamed; always ask who counted it and who benefits.

## @quiz
1. On September 27, 2026 the total crypto market cap was about $2.90T and bitcoin dominance 58.7%. What was bitcoin's market cap, approximately?
   - [ ] $58.7B
   - [x] $1.70T
   - [ ] $2.90T
   - [ ] $1.19T
   > Dominance is a share of the total: \(0.587 \times 2.90\text{T} \approx \$1.70\text{T}\). $1.19T is what remains for everything else, and $2.90T is the whole market.
2. Harbor DAO stakes 10 ETH ($27,000 at an illustrative price) for 10 stETH, deposits the stETH in a lending market, borrows 15,000 USDC and deposits it in a pool. What do a naive TVL total and the real outside money show?
   - [ ] $27,000 and $27,000: TVL never double-counts
   - [ ] $42,000 counted and $15,000 of outside money
   - [x] $69,000 counted but only $27,000 of outside money
   - [ ] $69,000 counted and $69,000 of outside money
   > The staking protocol counts $27,000, the lending market counts the same value again as stETH, and the pool counts the borrowed $15,000. Only the original 10 ETH came from outside.
3. RWA.xyz reports about $38B of tokenized real-world assets and The Block about $119B. What is the best explanation?
   - [ ] One of them has a bug in its code
   - [x] They include different things: distributed tokens only, or also assets merely represented on a chain, and different categories
   - [ ] The Block counts in euros
   - [ ] RWA.xyz only counts assets on Ethereum
   > Scope, not arithmetic: RWA.xyz focuses on distributed assets and excludes stablecoins, while The Block's dashboard includes represented assets and other categories. Always read a tracker's definition first.
4. Layer 2s processed about 2,308 transactions per second in late September 2026. What is the most important caveat?
   - [ ] The figure counts only transfers of ETH
   - [ ] Layer-2 transactions are not real transactions
   - [ ] The figure includes Ethereum's base layer
   - [x] About 70% of it came from one perpetuals exchange rollup, Lighter
   > Remove Lighter's roughly 1,623 per second and the rest of the layer-2 world did about 685. Activity metrics are easily dominated by one busy, automated application.
5. Kalshi reported about $37.17B of August 2026 volume and Polymarket about $8.16B. Which statement is accurate?
   - [x] Kalshi is an off-chain regulated exchange; only Polymarket settles on a blockchain, and both count volume at notional value
   - [ ] Both settle on Ethereum's base layer
   - [ ] Kalshi's figure is in contract counts, so it is really much smaller
   - [ ] Prediction markets are illegal everywhere in the US
   > Kalshi runs a central order book with dollar accounts under the CFTC. Polymarket settles on Polygon. Both count each $1-payout contract as $1 of volume. Robinhood is the one that reports contract counts.
6. Where did most stablecoins sit in September 2026?
   - [ ] Evenly spread over a dozen chains
   - [ ] Mostly on Solana
   - [x] Mostly on Ethereum (about 47.6%) and TRON (about 30.6%)
   - [ ] Mostly on Base
   > About 78% sat on those two chains; Solana held about 5.7%, BNB Chain 4.5%, and Base 1.6%. TRON's share is almost all USDT, used for cheap transfers.

## @further
- [DefiLlama: stablecoins](https://defillama.com/stablecoins) — supply by coin and by chain, updated daily; the source of Figure 2.
- [L2BEAT: scaling summary](https://l2beat.com/scaling/summary) — value secured, activity and decentralization stage of every layer 2.
- [RWA.xyz: tokenization types](https://docs.rwa.xyz/frameworks/tokenization-type) — the distributed vs represented distinction behind the RWA numbers.
- [The Block: real-world assets dashboard](https://www.theblock.co/data/decentralized-finance/real-world-assets) — a broader RWA count to compare against.
- [Pew Research: prediction-market volume (May 2026)](https://www.pewresearch.org/short-reads/2026/05/27/trading-volume-on-prediction-markets-has-soared-in-recent-months/) — how Kalshi and Polymarket volumes are counted.
- [ESMA: Markets in Crypto-Assets (MiCA)](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) — the EU regime and its registers.
- [New Finance Path · sister course](https://evidex-cloud.github.io/droplet-labs-finance-path/) — ETFs, treasury companies and the macro context around these numbers.

## @next
The map is drawn, and every layer of it starts with the same object: a key. In [[wallets-keys]] Remi turns twelve words into a wallet, and you watch every step from seed phrase to address.
