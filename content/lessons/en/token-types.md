---
id: token-types
prereqs: erc20, build-erc20, hack-casebook
demo: token-types
---

# Why Tokens Exist: Money, Governance, Utility & Securities

## @hook
HBR already exists: 100,000,000 units in a balance mapping on Base Sepolia. But code alone gives nobody a reason to want one. A token is a bundle of rights plus a story about who pays for them. This lesson sorts tokens by what they let you do and where their value comes from — and asks whether Harbor needs a token at all.

## @bridge
In [[erc20]] and [[build-erc20]] Remi learned what a token is technically: a mapping from addresses to numbers inside one contract. [[hack-casebook]] then showed how value held on-chain gets stolen. Stage 11 asks the economic question behind all of it: why should value sit in a token at all, and where does it leak out? This lesson builds Idea ④ — incentives — and leans on Idea ③ — ownership: a token is a programmable bundle of rights, and its price is whatever people pay to hold those rights.

## @intuition
Open Sam's wallet on Base and you might find five tokens:

- **ETH**, which pays for every transaction Sam sends;
- **USDC**, a digital dollar that Circle promises to redeem one for one;
- **UNI**, which votes on Uniswap's rules and, since December 2025, can be burned to claim a share of Uniswap's protocol fees;
- a **Harbor Boat**, an NFT that is a boat inside the game;
- a **memecoin** a friend sent as a joke, which gives its holder no rights at all.

Apart from ETH, which is built into the chain itself, each is a contract with nearly the interface you wrote in [[build-erc20]]: `balanceOf`, `transfer`, `approve` (the boat uses ERC-721's cousin of those calls). What differs is not the code but **the rights attached** and **who needs to hold the token**. Some rights live inside code (pay gas, cast a vote, stake to do work). Others live outside code, in promises and laws (Circle redeems USDC; a fund owes BUIDL holders their share). A token with no rights at all can still have a price — but only while people keep paying attention.

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="Tokens placed by use inside a protocol and by claim on cash flows or assets">
<defs><marker id="token-types-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="60" y1="300" x2="660" y2="300" class="fx-axis" marker-end="url(#token-types-ah)"/>
<line x1="60" y1="300" x2="60" y2="20" class="fx-axis" marker-end="url(#token-types-ah)"/>
<text x="655" y="320" text-anchor="end" class="fx-t-sm">claim on cash flows or assets →</text>
<text x="18" y="170" text-anchor="middle" class="fx-t-sm" transform="rotate(-90 18 170)">use inside a protocol →</text>
<rect x="175" y="45" width="150" height="30" rx="8" class="fx-hl"/><text x="250" y="65" text-anchor="middle" class="fx-t-b">ETH · gas + stake</text>
<rect x="335" y="75" width="185" height="30" rx="8" class="fx-btc"/><text x="427" y="95" text-anchor="middle" class="fx-t-b">HYPE · stake + buybacks</text>
<rect x="85" y="115" width="150" height="30" rx="8" class="fx-ok"/><text x="160" y="135" text-anchor="middle" class="fx-t-b">HBR · votes + items</text>
<rect x="298" y="145" width="178" height="30" rx="8" class="fx-blue"/><text x="387" y="165" text-anchor="middle" class="fx-t-b">UNI 2026 · vote + fees</text>
<rect x="95" y="185" width="150" height="30" rx="8" class="fx-box2"/><text x="170" y="205" text-anchor="middle" class="fx-t-b">UNI 2020–25 · vote</text>
<line x1="245" y1="196" x2="296" y2="172" class="fx-line fx-dash" marker-end="url(#token-types-ah)"/>
<text x="252" y="232" class="fx-t-sm">fee switch, Dec 2025</text>
<rect x="485" y="165" width="150" height="30" rx="8" class="fx-box"/><text x="560" y="185" text-anchor="middle" class="fx-t-b">USDC · 1:1 redeem</text>
<rect x="485" y="235" width="150" height="30" rx="8" class="fx-gold"/><text x="560" y="255" text-anchor="middle" class="fx-t-b">BUIDL · fund shares</text>
<rect x="70" y="250" width="172" height="30" rx="8" class="fx-bad"/><text x="156" y="270" text-anchor="middle" class="fx-t-b">memecoin · no rights</text>
</svg>
<figcaption>Figure 1 · Same ERC-20 interface, different bundles of rights. Up means the token is needed to use a protocol (gas, staking, votes, items); right means it carries a claim on cash flows or assets (fees, redemption, fund shares). UNI moved right when its fee switch went live in December 2025.</figcaption>
</figure>

So the first question for any token is not “what will it be worth?” but **“who has to hold it, and why?”** A person who must hold a token to use something (gas, a stake, a vote) creates steady demand. A person who only passes it through on the way to something else creates almost none — you will see why with the equation of exchange in a moment.

> [!REMI] Remi's first list
> Remi writes down what HBR could do inside Harbor: pay for cosmetic sails and tournament entry, reward players for seasons played, and let players vote on how the DAO treasury is spent. Then Remi crosses out one idea a friend suggested — “promise holders a cut of the studio's profits” — because that line would turn a game token into something that looks very much like a share.

> [!THINK] Harbor could sell sails and passes for USDC, as Sam's 25 USDC pass already showed. Why issue HBR at all?
> Predict before you open the answer.
> ---
> Only if HBR does a job that dollars cannot: owning a vote over a shared treasury, turning early players into owners, or rewarding contributions in something whose supply the community controls. If HBR would just be a detour on the way to buying a sail, it adds price risk for players, legal risk for Remi and a speculative distraction — and USDC plus an ordinary database does the job better.

Everything in this lesson follows from that test. Tokens exist because some rights are easier to hold, trade and enforce as balances in a shared state machine ([[what-is-blockchain]]) than as rows in a company database. When that is not true, a token is usually a liability.

Try the velocity argument yourself before we formalise it:

::demo[token-types-velocity]

We'll take it in five parts:

- ① The families of tokens, precisely: which right lives in code and which in a promise
- ② Money and gas tokens: \(MV = PQ\) and why velocity kills the naive model
- ③ Cash-flow tokens: valuing a fee share with a discounted cash flow
- ④ The legal lens: securities, commodities, collectibles, stablecoins
- ⑤ Harbor's “token or no token?” test and the state of play (2026)

## @mechanics

### ① The families of tokens, precisely

A token family is defined by two things: the **right** it carries and **who enforces** that right. Code enforces a right the same way for everyone and cannot be talked out of it; a promise is only as good as the issuer and the courts behind it.

| Family | Right the holder gets | Enforced by | Example (dated) |
|---|---|---|---|
| Network money / gas | pay fees; often stake for security | protocol rules | ETH: every transaction pays gas; 43.4M ETH staked (Sept 2026) |
| Governance | vote on parameters and a treasury | a Governor contract + timelock | UNI: 1B supply; 1M UNI delegated to propose, 40M to pass |
| Cash-flow claim | a share of protocol fees (burn, buyback or payout) | contracts, sometimes governance | UNI since Dec 28, 2025: burn UNI to claim fees from the fee jar |
| Work token | stake to perform a service; slashable | protocol rules | HYPE: 10,000 HYPE self-stake per validator; 500,000 HYPE to deploy a HIP-3 market |
| Utility / access | spend on a product (items, entry, compute) | the product's contracts | HBR sails and tournament entry |
| Stablecoin | redeem 1:1 for dollars | issuer + regulation | USDC ≈ $76.5B (Sept 2026) |
| Tokenized security | legal claim on fund shares or assets | securities law, custodians | BUIDL ≈ $2.29B (Sept 2026) |
| Memecoin | none beyond ownership | nobody | memecoin category ≈ $36.7B (CoinGecko, Sept 27, 2026) |

Two warnings sit behind this table. First, **a code right is only as credible as the admin keys**. If an owner can pause transfers, mint new tokens or upgrade the contract ([[token-features]]), every holder's “right” is really “a right unless the owner changes it” — which is why [[hack-casebook]] kept returning to keys and multisigs. Second, many real tokens combine families: ETH is gas, staking collateral and DeFi collateral at once; HYPE pays gas on HyperEVM, is staked by validators and is bought back with trading fees. Combinations are where both value and confusion come from.

### ② Money and gas tokens: MV = PQ and velocity

Economists describe money with the **equation of exchange**. It is an identity, true by definition, and it is the cleanest way to see how much value a “payment token” can hold:

$$
M \cdot V = P \cdot Q \quad\Longrightarrow\quad M = \frac{P\,Q}{V}
$$

where \(M\) is the total value of the token that must exist (its market value), \(V\) is its **velocity** — how many times a typical unit changes hands per year — and \(P \cdot Q\) is the dollar value of everything bought with it in a year. Velocity is easier to feel as a holding time: if a unit is held for \(h\) days on average, then

$$
V = \frac{365}{h} \quad\Longrightarrow\quad M = \frac{P\,Q \cdot h}{365}
$$

> [!EXAMPLE] How much HBR value do players' purchases need?
> Suppose (illustrative) Harbor players spend \(P Q = \$600{,}000\) a year on items priced in HBR. If a typical HBR is held one week before it is spent, \(V = 365/7 \approx 52\) and
> \(M = \$600{,}000 / 52 \approx \$11{,}500\). If players buy HBR at checkout and the shop sells it on the same day (\(h = 1\)), \(M = \$600{,}000 / 365 \approx \$1{,}644\).
> Compare the fully diluted value at the illustrative $0.02: \(10^{8} \times \$0.02 = \$2{,}000{,}000\). Payments explain well under 1% of it.

This is the **velocity problem**. A token that people only pass through — buy, spend, and the receiver sells at once — needs almost no value, however large the economy it serves. Payment rails worth billions can run on a token worth thousands, because each unit is reused hundreds of times a year. What raises the value a token must hold is anything that makes people **hold** it: staking that locks it up, collateral in loans, gas that is burned rather than passed on, votes that only count if you keep the token, or simply a belief that it will be worth more later (speculation, which the equation cannot see).

ETH shows the difference. It is spent on gas, but part of every fee is burned ([[gas-eip1559]]); 43.4M ETH (35.5% of supply) sits in staking as of September 2026 ([[staking-economics]]); more is locked as collateral in DeFi. Each of these is a **sink** that lowers the effective velocity of the whole supply. A game token used only to buy sails has no such sink unless its designers build one — which is the subject of [[value-accrual]].

### ③ Cash-flow tokens: valuing a fee share

When a token entitles its holders to a stream of cash — directly, or through buybacks and burns that shrink the supply — you can value it like any other asset that pays: discount the future cash to today. With cash growing at a steady rate, the sum collapses into a single fraction (the growing perpetuity):

$$
\text{Value} = \sum_{t=1}^{\infty} \frac{\mathrm{CF}_1 (1+g)^{t-1}}{(1+r)^{t}} = \frac{\mathrm{CF}_1}{r - g} \qquad (r > g)
$$

where \(\mathrm{CF}_1\) is the cash paid to all holders next year, \(r\) is the discount rate (the return an investor demands for the risk; high for a young game), and \(g\) is the long-run growth rate of that cash. Divide by the supply \(S\) to get a value per token.

> [!EXAMPLE] A hypothetical HBR fee share
> Suppose (illustrative) Harbor's player marketplace earns \(R = \$120{,}000\) a year in fees and 50% went to HBR holders: \(\mathrm{CF}_1 = \$60{,}000\). With \(r = 30\%\) and \(g = 10\%\):
> \(\text{Value} = \$60{,}000 / (0.30 - 0.10) = \$300{,}000\), or \(\$300{,}000 / 10^{8} = \$0.003\) per token on the full supply.
> At the illustrative $0.02 price, the fee share would justify about 15% of the price; the rest would be expectations of much faster growth — or reasons that are not cash at all.

::demo[token-types-dcf]

Three lessons hide in this formula. It is **brutally sensitive** when \(g\) approaches \(r\): move \(g\) from 10% to 20% and the value doubles. It makes **supply** part of the price: if new tokens keep being issued, the same cash is divided among more units ([[supply-emissions]]). And it explains why the “fee switch” debate matters so much: a governance token without a pipe to cash has \(\mathrm{CF}_1 = 0\) in this model, which is why Uniswap's December 2025 decision to switch fees on and burn UNI changed how people analyze UNI. The same pipe is what makes regulators ask whether a token is an investment contract — the next subsection.

### ④ The legal lens

Securities law cares less about the code than about **what was promised and how the token was sold**. The US test comes from *SEC v. W. J. Howey Co.* (1946): an investment contract exists when someone invests money in a common enterprise expecting profits from the efforts of others. [[securities-law]] works through the test in detail; here is the map as of September 2026.

- On **March 17, 2026** the SEC issued a Commission-level interpretive release naming five categories — **digital commodities, digital collectibles, digital tools, stablecoins and digital securities** — stating that “most crypto assets are not themselves securities” and that an investment contract around a token “can come to an end”. It covers airdrops, protocol mining, staking and wrapping.
- A staff statement of **February 27, 2025** said meme coins are generally not securities, because buyers' profits come from speculation rather than the managerial efforts of others. Fraud law still applies.
- On **August 18, 2026** the SEC *proposed* “Regulation Crypto Assets”, including exemptions for raising up to $5M over four years or $75M per twelve months and a safe harbor. It is a proposal, not law.
- Stablecoins have their own statute: the **GENIUS Act** (law since July 18, 2025) requires 1:1 reserves and bans issuers from paying interest; it takes effect by January 18, 2027 at the latest. In the EU, **MiCA** requires a crypto-asset white paper for public offers and has been fully in force since the transition ended on July 1, 2026.

Mapping the families onto the SEC's five categories is a heuristic, not a ruling: gas and work tokens tend to be treated as network tokens (digital commodities), access tokens as digital tools, memecoins and many NFTs as collectibles, stablecoins as stablecoins, and anything with a legal claim on assets as a digital security. Interpretations can be revised by a future Commission and do not bind courts; this is education, not legal advice ([[regulation]]).

> [!WARN] Same code, different legal facts
> HBR earned by players inside a working game and HBR sold to investors before the game exists, with a promise that the team will make the price go up, can be byte-for-byte the same contract. *SEC v. Ripple* (2023) turned on exactly this kind of difference: the court treated XRP sold directly to institutions as investment contracts, and programmatic exchange sales differently. How you distribute a token is part of what the token is.

### ⑤ Harbor's test and the state of play (2026)

Putting the pieces together gives a short test any team can run before minting anything:

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="Decision tree: should Harbor issue a token?">
<defs><marker id="token-types-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="12" width="330" height="36" rx="8" class="fx-box"/><text x="185" y="35" text-anchor="middle" class="fx-t-b">① A job only a transferable token can do?</text>
<rect x="20" y="82" width="330" height="36" rx="8" class="fx-box"/><text x="185" y="105" text-anchor="middle" class="fx-t-b">② Will people hold it, not pass it through?</text>
<rect x="20" y="152" width="330" height="36" rx="8" class="fx-box"/><text x="185" y="175" text-anchor="middle" class="fx-t-b">③ Can code enforce the rights?</text>
<rect x="20" y="222" width="330" height="36" rx="8" class="fx-box"/><text x="185" y="245" text-anchor="middle" class="fx-t-b">④ Sold for money, profits from your work?</text>
<rect x="20" y="276" width="330" height="36" rx="8" class="fx-ok"/><text x="185" y="299" text-anchor="middle" class="fx-t-b">Token: HBR = votes + items + rewards</text>
<line x1="185" y1="48" x2="185" y2="80" class="fx-line" marker-end="url(#token-types-ah2)"/><text x="192" y="68" class="fx-t-ok">yes</text>
<line x1="185" y1="118" x2="185" y2="150" class="fx-line" marker-end="url(#token-types-ah2)"/><text x="192" y="138" class="fx-t-ok">yes</text>
<line x1="185" y1="188" x2="185" y2="220" class="fx-line" marker-end="url(#token-types-ah2)"/><text x="192" y="208" class="fx-t-ok">yes</text>
<line x1="185" y1="258" x2="185" y2="274" class="fx-line" marker-end="url(#token-types-ah2)"/><text x="192" y="271" class="fx-t-ok">no</text>
<rect x="410" y="12" width="260" height="36" rx="8" class="fx-box2"/><text x="540" y="35" text-anchor="middle" class="fx-t">USDC + a normal database</text>
<rect x="410" y="82" width="260" height="36" rx="8" class="fx-box2"/><text x="540" y="105" text-anchor="middle" class="fx-t">points or credits, not a token</text>
<rect x="410" y="152" width="260" height="36" rx="8" class="fx-box2"/><text x="540" y="175" text-anchor="middle" class="fx-t">a legal instrument (shares, notes)</text>
<rect x="410" y="222" width="260" height="36" rx="8" class="fx-bad"/><text x="540" y="245" text-anchor="middle" class="fx-t">securities route (exemption)</text>
<line x1="350" y1="30" x2="408" y2="30" class="fx-line-bad" marker-end="url(#token-types-ah2)"/><text x="379" y="24" text-anchor="middle" class="fx-t-bad">no</text>
<line x1="350" y1="100" x2="408" y2="100" class="fx-line-bad" marker-end="url(#token-types-ah2)"/><text x="379" y="94" text-anchor="middle" class="fx-t-bad">no</text>
<line x1="350" y1="170" x2="408" y2="170" class="fx-line-bad" marker-end="url(#token-types-ah2)"/><text x="379" y="164" text-anchor="middle" class="fx-t-bad">no</text>
<line x1="350" y1="240" x2="408" y2="240" class="fx-line-bad" marker-end="url(#token-types-ah2)"/><text x="379" y="234" text-anchor="middle" class="fx-t-bad">yes</text>
</svg>
<figcaption>Figure 2 · Harbor's “token or no token?” test. Every “no” in the first three questions points to a simpler tool than a token; a “yes” to the fourth points to the securities route. HBR passes because it carries votes over the DAO treasury and in-game uses, and it reaches players by being earned and airdropped rather than sold with profit promises.</figcaption>
</figure>

Harbor's answers: ① yes — a treasury that players govern, and items that players truly own and trade, both need a transferable balance; ② partly — votes and staked rewards give reasons to hold, but pure item purchases will have high velocity, so [[value-accrual]] has work to do; ③ yes — votes run through a Governor contract, items through Harbor's contracts; ④ no public sale with profit promises: HBR reaches players through rewards and an [[airdrops|airdrop]], and liquidity through a pool ([[launch-mechanisms]]). Passes and sails stay priced in USDC so players never need to speculate to play. The token design canvas below the lesson runs the same test on any bundle of rights you tick.

> [!FACT] State of play, September 2026
> - Stablecoins ≈ $311.6B (USDT ≈ 59%, USDC ≈ 24.5%) — by far the most-used token type (DefiLlama, Sept 26–27, 2026).
> - Tokenized real-world assets ≈ $38B per RWA.xyz, or ≈ $119B per The Block — the trackers count different things, so always name one ([[rwa]]).
> - Memecoins ≈ $36.7B (CoinGecko, Sept 27, 2026); TRUMP was about 97% below its all-time high.
> - Governance tokens are gaining cash pipes: Uniswap's fee switch has been live since December 28, 2025 (v4 fees since July 27, 2026), and Hyperliquid's Assistance Fund buys HYPE with trading fees and burns it.

## @analogy
Think of a county fair. At the gate you buy **ride tickets**: nobody keeps them for long — you buy a strip, ride, and the operator hands them back to the ticket booth by evening. The fair needs very few tickets in circulation however many rides happen: that is velocity. Some locals own a **season pass** that lets them in all summer (access). The fair committee's members hold **voting cards** for deciding next year's rides and how to spend the fair's savings (governance). A few investors own **shares** in the company that runs the fair and receive part of the takings (a cash-flow claim — and, legally, a security). Stall owners take **fair dollars** that the fair's bank promises to swap back for real dollars at closing time (a stablecoin). And someone is selling **souvenir badges** that do nothing except look good and are trading for surprising prices (memecoins).

Each piece of paper has a price for a different reason, and you would value each one differently: tickets by how many are needed at any moment, shares by the takings, fair dollars by the bank's reserves, badges by attention. Where the analogy breaks: at a fair these are separate pieces of paper with separate rules, printed by an organizer you can see. A token can carry several of these rights at once in one contract, trade around the world at any hour, and have its rules changed by whoever holds its admin keys — which is exactly why classifying tokens is hard and why the classification keeps moving.

## @misconceptions
- **“A utility token is valuable because people use it.”** — Use and holding are different things. A token spent and resold at once needs very little total value (\(M = PQ/V\)); value comes from reasons to hold it, such as staking, collateral, burning or governance.
- **“Governance tokens are worthless because they pay no cash.”** — Votes can control treasuries and fee switches, as UNI's December 2025 fee switch showed. The value is an option on control — which can also be captured by a few large holders.
- **“If the team calls it a utility token, it isn't a security.”** — Labels don't decide it. Regulators and courts look at what was promised and how the token was sold; the same contract can be treated differently depending on the facts.
- **“Every crypto project needs its own token.”** — Many would work better with USDC, points or ordinary shares. A token is worth adding only for a job that needs a transferable, programmable balance.
- **“Stablecoins and tokenized securities are the same kind of thing.”** — A stablecoin is a redeemable money claim whose issuer may not pay interest under the GENIUS Act; a tokenized security carries investor rights in a fund or asset under securities law.

## @takeaways
- A token is a bundle of rights; the ERC-20 code is nearly identical across families, while the rights and their enforcers (code vs promises) differ.
- Ask first who must hold the token and why: holding demand, not usage, is what supports value.
- The equation of exchange \(M = PQ/V\) shows why pure payment tokens need little value; sinks such as staking, collateral and burning raise it.
- Fee-sharing tokens can be valued like cash flows, \(\mathrm{CF}_1/(r-g)\), which is also what draws securities-law attention.
- Harbor issues HBR for votes, items and rewards, keeps prices in USDC, and avoids selling HBR with profit promises.

## @quiz
1. Harbor players spend $600,000 a year on items priced in HBR, and each HBR is held for about one day before being sold on. Roughly how much HBR value do those payments require?
   - [ ] About $600,000 — the whole year's spending
   - [x] About $1,600 — spending divided by a velocity of 365
   - [ ] About $2,000,000 — the fully diluted value
   - [ ] It cannot be estimated without the price of HBR
   > \(M = PQ/V = \$600{,}000/365 \approx \$1{,}644\). Payment demand scales with holding time, not with the size of the economy; the FDV reflects other reasons to hold (or speculation).
2. Which change would most increase the value that holders need to keep in HBR, according to the equation of exchange?
   - [ ] Lowering item prices so players buy more often
   - [ ] Letting the shop sell HBR the moment it receives it
   - [ ] Making HBR transfers cheaper
   - [x] Requiring HBR to be staked for a season to enter tournaments
   > Staking locks units up and lengthens the average holding time, cutting velocity. The other changes either speed tokens through the economy or don't affect how long they are held.
3. A token pays holders $60,000 next year, growing 10% a year, and investors demand 30%. What does the growing-perpetuity model give?
   - [x] $300,000
   - [ ] $200,000
   - [ ] $600,000
   - [ ] $180,000
   > \(\mathrm{CF}_1/(r-g) = 60{,}000/(0.30-0.10) = \$300{,}000\). $200,000 ignores growth (\(60{,}000/0.30\)); the formula is very sensitive to \(r - g\).
4. HBR earned by players in a working game, and identical HBR sold before launch to investors with a promise that the team will push the price up. What best describes the legal picture?
   - [ ] Identical code means identical legal treatment
   - [ ] Both are always securities because they are tokens
   - [x] The sale with profit promises looks far more like an investment contract; the facts of distribution matter
   - [ ] Neither can be a security after the SEC's 2026 interpretation
   > Howey looks at money invested, a common enterprise, and profits expected from others' efforts. The SEC's March 2026 release says most crypto assets are not themselves securities, but an investment contract can still surround a sale; this is not legal advice.
5. Why is a code-enforced right (such as a vote or a stake) not automatically credible?
   - [ ] Because code can never be audited
   - [x] Because an admin key that can pause, mint or upgrade the contract can change the right
   - [ ] Because votes only count off-chain
   - [ ] Because the EVM runs code differently on each node
   > Code applies rules the same way for everyone, but only within what its owner lets it do. Pausing, minting and upgrades ([[token-features]]) turn “a right” into “a right unless the owner changes it” — hence multisigs and timelocks.

## @further
- [SEC: interpretive release on crypto assets (March 17, 2026)](https://www.sec.gov/newsroom/press-releases/2026-30-sec-clarifies-application-federal-securities-laws-crypto-assets) — the five categories and “investment contracts can end”.
- [SEC staff statement on meme coins (February 2025)](https://www.sec.gov/newsroom/speeches-statements/staff-statement-meme-coins) — why a token with no rights is treated as a collectible.
- [Uniswap: UNIfication](https://blog.uniswap.org/unification) — the fee switch and burn that gave a governance token a cash pipe.
- [SEC v. W. J. Howey Co. (1946)](https://supreme.justia.com/cases/federal/us/328/293/) — the original test, short enough to read in full.
- [ESMA: Markets in Crypto-Assets (MiCA)](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) — white papers and the EU's categories.
- [New Finance Path](https://evidex-cloud.github.io/droplet-labs-finance-path/) — the sister course on money, valuation and TradFi instruments.

## @next
HBR's rights are settled: votes, items, rewards. But how many HBR exist, who receives them when, and what happens when 9.5 million unlock in a single month? [[supply-emissions]] reads Harbor's 48-month calendar.
