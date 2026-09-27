---
id: securities-law
prereqs: regulation, token-types, launch-mechanisms
demo: securities-law
---

# Is Your Token a Security? Howey & Compliant Launches

## @hook
Two wallets each hold 2,500 HBR. Sam earned theirs by playing four seasons of Harbor. A fund bought theirs before the game existed, on a promise that the studio would make the price rise. Same contract, same bytes — and possibly a different answer to “is this a security?”. US securities law looks at the deal, not the code. Since 2025 the SEC even says the token itself is not the security; the promises around it are, and those promises can end.

## @bridge
[[regulation]] mapped Harbor's activities country by country and left one cell open in every column: how HBR reaches people. [[token-types]] sorted tokens by the rights they carry, and [[launch-mechanisms]] showed how tokens are sold — and how ICO after ICO ended in an SEC settlement. This lesson opens the test that decides whether a sale is a securities offering, walks through the cases and the SEC's 2026 proposals, and designs Harbor's launch around them. It builds Idea ④ — incentives, because the law bites exactly where buyers are paid in expected profit — and Idea ③ — ownership, because what a buyer really owns is sometimes a token and sometimes a claim on someone's promise. Nothing here is legal advice.

## @intuition
In the 1940s the W. J. Howey Company owned citrus groves in Florida. It sold rows of orange trees to visitors — many of them guests at its resort hotel — and offered them a service contract under which a Howey affiliate would tend the trees, harvest the fruit and sell it. Most buyers never touched a tree. They had bought a piece of land, but what they expected was a share of the profits from someone else's farming. In 1946 the Supreme Court held that this was an **investment contract**, and therefore a security that had to be registered.

The Court's definition has become the most-quoted sentence in crypto law. An investment contract is a scheme in which a person *invests money* in a *common enterprise* and is led to *expect profits* from *the efforts of the promoter or a third party*. Teachers break it into four questions:

1. Did the buyer **invest money** (or other value, such as crypto)?
2. Is there a **common enterprise** — are buyers' fortunes pooled or tied together?
3. Do buyers **expect profits**?
4. Do those profits come from **the efforts of others** — the promoter's essential work?

**All four must be true.** If any one fails, there is no investment contract (other laws — fraud, consumer protection, gambling, tax — still apply).

<figure>
<svg viewBox="0 0 680 400" role="img" aria-label="The Howey test as a decision flow, with the SEC's 2026 question of whether the contract has ended">
<defs><marker id="securities-law-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="290" height="40" rx="8" class="fx-box"/><text x="165" y="39" text-anchor="middle" class="fx-t-b">① Investment of money?</text>
<rect x="20" y="74" width="290" height="40" rx="8" class="fx-box"/><text x="165" y="99" text-anchor="middle" class="fx-t-b">② A common enterprise?</text>
<rect x="20" y="134" width="290" height="40" rx="8" class="fx-box"/><text x="165" y="159" text-anchor="middle" class="fx-t-b">③ Expectation of profits?</text>
<rect x="20" y="194" width="290" height="40" rx="8" class="fx-box"/><text x="165" y="219" text-anchor="middle" class="fx-t-b">④ From the efforts of others?</text>
<rect x="20" y="254" width="290" height="44" rx="8" class="fx-bad"/><text x="165" y="272" text-anchor="middle" class="fx-t-b">Investment contract (a security)</text><text x="165" y="289" text-anchor="middle" class="fx-t-sm">register, or use an exemption</text>
<rect x="20" y="318" width="290" height="44" rx="8" class="fx-box2"/><text x="165" y="336" text-anchor="middle" class="fx-t-b">Essential managerial efforts done?</text><text x="165" y="353" text-anchor="middle" class="fx-t-sm">SEC 2026 view: the contract can end</text>
<line x1="165" y1="54" x2="165" y2="71" class="fx-line-ok" marker-end="url(#securities-law-ah)"/><text x="173" y="67" class="fx-t-ok">yes</text>
<line x1="165" y1="114" x2="165" y2="131" class="fx-line-ok" marker-end="url(#securities-law-ah)"/><text x="173" y="127" class="fx-t-ok">yes</text>
<line x1="165" y1="174" x2="165" y2="191" class="fx-line-ok" marker-end="url(#securities-law-ah)"/><text x="173" y="187" class="fx-t-ok">yes</text>
<line x1="165" y1="234" x2="165" y2="251" class="fx-line-ok" marker-end="url(#securities-law-ah)"/><text x="173" y="247" class="fx-t-ok">yes</text>
<line x1="165" y1="298" x2="165" y2="315" class="fx-line" marker-end="url(#securities-law-ah)"/>
<rect x="420" y="20" width="240" height="214" rx="10" class="fx-ok"/><text x="540" y="112" text-anchor="middle" class="fx-t-b">No investment contract</text><text x="540" y="134" text-anchor="middle" class="fx-t-sm">fraud, consumer, gambling</text><text x="540" y="150" text-anchor="middle" class="fx-t-sm">and tax law still apply</text>
<line x1="310" y1="34" x2="417" y2="34" class="fx-line" marker-end="url(#securities-law-ah)"/><text x="360" y="28" text-anchor="middle" class="fx-t-sm">no</text>
<line x1="310" y1="94" x2="417" y2="94" class="fx-line" marker-end="url(#securities-law-ah)"/><text x="360" y="88" text-anchor="middle" class="fx-t-sm">no</text>
<line x1="310" y1="154" x2="417" y2="154" class="fx-line" marker-end="url(#securities-law-ah)"/><text x="360" y="148" text-anchor="middle" class="fx-t-sm">no</text>
<line x1="310" y1="214" x2="417" y2="214" class="fx-line" marker-end="url(#securities-law-ah)"/><text x="360" y="208" text-anchor="middle" class="fx-t-sm">no</text>
<rect x="420" y="300" width="240" height="64" rx="10" class="fx-gold"/><text x="540" y="321" text-anchor="middle" class="fx-t-b">The contract has ended</text><text x="540" y="338" text-anchor="middle" class="fx-t-sm">the token trades as a non-security</text><text x="540" y="354" text-anchor="middle" class="fx-t-sm">(proposed safe harbor)</text>
<line x1="310" y1="340" x2="417" y2="334" class="fx-line-ok" marker-end="url(#securities-law-ah)"/><text x="362" y="330" text-anchor="middle" class="fx-t-ok">yes</text>
<text x="165" y="386" text-anchor="middle" class="fx-t-sm">no → securities obligations continue</text>
</svg>
<figcaption>Figure 1 · Howey is a chain of four “yes” answers; one “no” breaks it. The bottom step is the SEC's 2025–26 addition: an investment contract around a token can end once the issuer's essential managerial efforts are done. That step is an agency interpretation and a proposal, not a statute.</figcaption>
</figure>

Now run the two HBR wallets through the chain. Sam paid nothing for the 2,500 HBR; they were earned by playing, after the game already worked. The fund paid cash, before the game existed, into a pot that paid the studio's salaries, and it was told the studio's work would make the price rise. **The fund's purchase answers “yes” four times; Sam's answers “no” at the first question.** The token is identical. The transaction is not.

> [!THINK] A player buys 500 more HBR in the pool, paying USDC, to cover tournament entries next week. Nobody promised them anything. Which Howey question is now the interesting one?
> Predict before you open the answer.
> ---
> The third: expectation of profits. Money is invested, and the token is fungible, so fortunes are loosely tied together. But a buyer who wants HBR to *spend* inside a working game is buying for use, not for profit. Courts ask what a reasonable buyer was led to expect — which is why marketing, buybacks and who the buyers are matter so much.

What turns a plain sale into an investment offering is mostly **words and deals**: what the team says, who it sells to, and what it promises to do with the money. Try it on Remi's first draft of the launch page — click each sentence to see which Howey question it feeds:

::demo[securities-law-copy]

> [!REMI] Two deals that look different on purpose
> Remi's first draft of the launch page had two sentences a lawyer circled at once: “Get in early — HBR could be worth 10× once we list” and “The studio will use 20% of game revenue to buy back HBR”. Both invite buyers to expect profits from the studio's efforts, so both go. One deal *is* a securities transaction and is treated as one: the early backers who funded Harbor's second year paid money before the game was finished, expecting a return from the team's work. That sale was done privately, only with accredited investors, as a securities offering under an exemption, with the 12-month cliff from [[supply-emissions]] as a lock-up.

We'll take it in five parts:

- ① The test, prong by prong
- ② The cases that set the pattern: Telegram, LBRY, Ripple
- ③ The SEC's 2025–26 turn: the token is not the security
- ④ Other routes and other places: exemptions, MiCA, airdrops and points
- ⑤ Designing Harbor's launch

## @mechanics

### ① The test, prong by prong

*SEC v. W. J. Howey Co.*, 328 U.S. 293, was decided on May 27, 1946. Written as logic, its test is a conjunction:

$$
\mathrm{IC} = M \wedge E \wedge P \wedge O
$$

where \(\mathrm{IC}\) is “this transaction is an investment contract”, \(M\) “money was invested”, \(E\) “there is a common enterprise”, \(P\) “profits are expected” and \(O\) “those profits come from the efforts of others”; \(\wedge\) means “and”. A conjunction is only as strong as its weakest term: \(\mathrm{IC}\) is false as soon as any one term is false. That is the logic every token design plays with.

**\(M\) — investment of money.** Cash counts, and so do other assets such as ETH or USDC. Tokens given away free raised a harder question: recipients sometimes “paid” with tasks that promoted the project (sign-ups, referrals, posts), which gave the issuer value. The SEC's March 2026 interpretive release addresses airdrops within its framework, but how an airdrop is promoted still matters ([[airdrops]]).

**\(E\) — common enterprise.** Courts look for pooling: buyers' money goes into one pot that funds the project, and every holder's fortune rises or falls together. A fungible token whose sale funds development fits this easily; US courts differ on the finer versions of the test, but crypto cases rarely turned on this prong.

**\(P\) — expectation of profits.** What was a reasonable buyer led to expect? Price talk, promised exchange listings, team-funded buybacks and burns, revenue sharing and discounts to insiders all point one way. Buying something in order to use it — a ticket, a sail, a tournament entry — points the other.

**\(O\) — efforts of others.** Howey says “solely”, but courts have long read it as asking whether others' efforts are the *essential managerial* ones: building the product, steering the treasury, arranging listings. When the network runs without the team and holders' outcomes no longer depend on it, this prong weakens. Deciding when that has happened is the heart of the 2026 debate (③).

| | Sam's airdrop | The fund's presale |
|---|---|---|
| \(M\) money | no — earned by play | yes — cash |
| \(E\) common enterprise | weak — nothing pooled | yes — funds the studio |
| \(P\) profit expected | little — HBR is spent in game | yes — sold as an investment |
| \(O\) others' efforts | the studio still builds the game | yes — the game doesn't exist yet |
| \(\mathrm{IC}\) | no (fails \(M\)) | yes, on these facts |

> [!HISTORY] The DAO Report, 2017
> The first time the SEC applied Howey to tokens was not an ICO but a DAO. The DAO's 2016 crowdsale raised more than $150M in ETH from over 11,000 investors to fund projects chosen by token vote ([[daos]]). In July 2017 the SEC's report concluded that DAO tokens were securities: money went in, profits were expected, and they depended on the managerial efforts of the curators and founders. The ICO boom went ahead anyway — and its legal record came next.

### ② The cases that set the pattern: Telegram, LBRY, Ripple

Three cases show the same test landing on three different kinds of sale.

| Case | What was sold, to whom | Outcome | The lesson |
|---|---|---|---|
| **Telegram** (settled June 26, 2020) | about 2.9B “Grams” for about $1.224B, to 171 buyers, before the network launched | return more than $1.2B, pay an $18.5M penalty, give notice before issuing digital assets for 3 years | a pre-launch sale to investors is an offering, even if the tokens were meant to be used later |
| **LBRY** (summary judgment November 7, 2022) | LBC tokens sold while the network existed, to fund development | offered as securities; penalty $111,614 (2023); the company announced closure in July 2023 | a working product does not save a sale that funds the team and promises growth |
| **Ripple** (July 13, 2023; judgment August 7, 2024) | XRP sold directly to institutions under contracts, and XRP sold on exchanges | institutional sales were investment contracts; programmatic exchange sales and other distributions were not; $125,035,150 penalty and an injunction; both sides dropped their appeals in August 2025 | the same token can be sold in a way that is an investment contract and a way that is not |

> [!EXAMPLE] How big were Telegram's buyers?
> \(\$1.224\text{B} / 171 \approx \$7.16\text{M}\) per buyer on average. These were not players buying a messaging feature; they were investors placing seven-figure bets on a network that did not yet run. That is \(M\), \(E\), \(P\) and \(O\) all at full strength — and why the whole sale was unwound.

Ripple's split is the most important for token design. Institutional buyers signed contracts with Ripple, knew they were funding it, and were told about its plans for XRP. Buyers on exchanges bought blind — through order books where they could not know whether the seller was Ripple or anyone else — so the court reasoned they could not have been led to expect profits from Ripple's efforts in the same way. **How and to whom a token is sold is part of what the token is.** The judge also refused, in June 2025, to cut the penalty to $50M; the $125M judgment stands.

### ③ The SEC's 2025–26 turn: the token is not the security

From 2025 the SEC changed direction, in steps of increasing weight:

- **February 27, 2025 — meme coins.** A staff statement: buyers' profits come from speculation, not from the managerial efforts of others, so meme coins are generally not securities. Fraud law still applies.
- **May and August 5, 2025 — staking.** Staff statements that protocol staking and, on the facts described, liquid staking are not securities offerings ([[restaking]]).
- **November 12, 2025 — a token taxonomy.** Chair Atkins's speech sorted tokens into digital commodities (network tokens), digital collectibles, digital tools and tokenized securities, and said an investment contract “can end” once its promises are fulfilled.
- **March 17, 2026 — the Commission's interpretive release.** Five categories: digital commodities, digital collectibles, digital tools, stablecoins and digital securities. “Most crypto assets are not themselves securities”; investment contracts “can come to an end”; the release covers airdrops, protocol mining, protocol staking and wrapping.
- **August 18, 2026 — proposed “Regulation Crypto Assets”.** A proposal with a 60-day comment period (below).

The idea tying these together is **contract versus asset**. In Howey, the orange grove was never the security — the package of land plus a promise to farm it for you was. Likewise, says the SEC, HBR is just a token; what may be a security is the investment contract formed by selling it with promises. Promises can be fulfilled or abandoned, so the contract can end, and afterwards the token trades as a non-security. Adding time to the formula:

$$
\mathrm{IC}(t) = M \wedge E \wedge P(t) \wedge O(t)
$$

where \(t\) is time and \(P(t)\), \(O(t)\) ask whether profits are *still* expected from the issuer's *remaining* essential efforts. The proposal's safe harbor makes this concrete: an asset leaves “investment contract” status once the issuer “has completed or permanently ceased all essential managerial efforts”.

The same proposal adds two **offering exemptions**: a small one of up to **$5M over four years**, and a larger one of up to **$75M per 12 months** with financial statements and ongoing reports. It sets principles-based disclosure and would pre-empt state securities registration. For a token sold at price \(p\), the dollars raised are

$$
\text{raised} = q \times p \;\le\; L
$$

where \(q\) is the number of tokens sold and \(L\) the exemption's cap for its window. **As of September 2026 all of this is a proposal, not law.**

> [!EXAMPLE] Would the caps bind Harbor?
> Selling 5,000,000 HBR at the pool's $0.02 would raise \(5{,}000{,}000 \times 0.02 = \$100{,}000\) — 2% of the $5M small cap. At $0.02 the $5M cap would cover \(5{,}000{,}000 / 0.02 = 250{,}000{,}000\) HBR, two and a half times HBR's entire supply. For a project Harbor's size the dollar caps are not the constraint; the conditions — disclosure, financial statements, reports — are.

Try the caps with your own prices and tranches (a simplified reading of a proposal):

::demo[securities-law-exempt]

The turn is contested, and both sides have serious arguments. **Supporters** say it matches Howey's own text — the grove was never the security — gives projects a legal exit once they are truly decentralized, and ends years of case-by-case enforcement. **Critics**, including investor advocates, say token prices still depend heavily on insiders long after launch, that “essential efforts are done” is easy to claim and hard to verify, and that interpretations can be reversed by a future Commission and do not bind courts. No statute settles it, because the market-structure bill stalled ([[regulation]]).

### ④ Other routes and other places: exemptions, MiCA, airdrops and points

A sale that *is* a securities offering is not illegal; it must be registered or fit an exemption. The usual US routes, as commonly described:

- **Regulation D (506(b) and 506(c))** — sales to accredited investors with no dollar cap; the securities are restricted and cannot be freely resold for a period. This is how most private token rounds were done.
- **Regulation S** — offers made outside the United States.
- **Regulation A+ Tier 2** — up to $75M per 12 months, qualified by the SEC, open to the public, with ongoing reporting.

**In the EU**, MiCA replaces the Howey question for most tokens with a disclosure rule. Anyone who offers a crypto-asset to the public or seeks its admission to trading must publish a **crypto-asset white paper** and notify the national authority. The paper is not reviewed or approved in advance, and it must say so; since December 23, 2025 it must be machine-readable (iXBRL), and ESMA lists notified papers in a public register. Tokens that are financial instruments — tokenized shares or bonds — stay under the EU's securities laws instead. **The UK** regulates crypto promotions to consumers since October 2023, and **Japan** plans issuer disclosure under its securities-style law ([[regulation]]).

**Airdrops and points** raise the same questions in softer form. An airdrop to players who earned it by using a working product is the easiest case, but it is not automatically safe: a campaign that promises “early points will be worth a lot”, or that lets people buy points, brings \(M\) and \(P\) back in. Many projects exclude some jurisdictions — EigenLayer's stakedrop terms, for example, barred “Prohibited Jurisdictions” with geographic and VPN blocking. And airdropped tokens can be taxable income when received, depending on the country.

> [!WARN] “We called it a utility token” is not a defense
> Courts look at economic reality, not labels. Telegram's Grams were meant to power a messaging network; LBRY's tokens ran a working video platform. What mattered was that money was raised from people who were told, directly or not, that the team's work would make the tokens worth more.

### ⑤ Designing Harbor's launch

The design goal follows from the formula: make sure that, for the people who receive HBR, at least one term of the conjunction is clearly false — and where a term cannot be false (the backers' deal), use an exemption instead of hoping.

<figure>
<svg viewBox="0 0 680 248" role="img" aria-label="Harbor's compliance path from the backers' round to month 12">
<defs><marker id="securities-law-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="18" class="fx-t-b">players</text><text x="20" y="242" class="fx-t-b">investors</text>
<line x1="20" y1="124" x2="664" y2="124" class="fx-line-thick" marker-end="url(#securities-law-ah2)"/>
<circle cx="70" cy="124" r="6" class="fx-fill-ink"/><circle cx="185" cy="124" r="6" class="fx-fill-ink"/><circle cx="300" cy="124" r="6" class="fx-fill-orange"/><circle cx="415" cy="124" r="6" class="fx-fill-orange"/><circle cx="530" cy="124" r="6" class="fx-fill-orange"/><circle cx="630" cy="124" r="6" class="fx-fill-ink"/>
<line x1="70" y1="130" x2="70" y2="160" class="fx-line-muted"/><rect x="15" y="160" width="110" height="60" rx="8" class="fx-box2"/><text x="70" y="178" text-anchor="middle" class="fx-t-sm">backers fund</text><text x="70" y="194" text-anchor="middle" class="fx-t-sm">year 2: private</text><text x="70" y="210" text-anchor="middle" class="fx-t-sm">sale, exempt</text>
<line x1="185" y1="118" x2="185" y2="88" class="fx-line-muted"/><rect x="130" y="28" width="110" height="60" rx="8" class="fx-box"/><text x="185" y="46" text-anchor="middle" class="fx-t-sm">utility first:</text><text x="185" y="62" text-anchor="middle" class="fx-t-sm">a working game</text><text x="185" y="78" text-anchor="middle" class="fx-t-sm">before any token</text>
<line x1="300" y1="118" x2="300" y2="88" class="fx-line-muted"/><rect x="245" y="28" width="110" height="60" rx="8" class="fx-hl"/><text x="300" y="46" text-anchor="middle" class="fx-t-sm">TGE: airdrop</text><text x="300" y="62" text-anchor="middle" class="fx-t-sm">10M HBR to</text><text x="300" y="78" text-anchor="middle" class="fx-t-sm">5,000 players</text>
<line x1="415" y1="118" x2="415" y2="88" class="fx-line-muted"/><rect x="360" y="28" width="110" height="60" rx="8" class="fx-hl"/><text x="415" y="46" text-anchor="middle" class="fx-t-sm">pool: 5M HBR</text><text x="415" y="62" text-anchor="middle" class="fx-t-sm">+ 100k USDC</text><text x="415" y="78" text-anchor="middle" class="fx-t-sm">sets $0.02</text>
<line x1="530" y1="118" x2="530" y2="88" class="fx-line-muted"/><rect x="475" y="28" width="110" height="60" rx="8" class="fx-hl"/><text x="530" y="46" text-anchor="middle" class="fx-t-sm">the DAO takes</text><text x="530" y="62" text-anchor="middle" class="fx-t-sm">the treasury</text><text x="530" y="78" text-anchor="middle" class="fx-t-sm">(timelock)</text>
<line x1="630" y1="130" x2="630" y2="160" class="fx-line-muted"/><rect x="580" y="160" width="95" height="60" rx="8" class="fx-box2"/><text x="627" y="178" text-anchor="middle" class="fx-t-sm">month 12:</text><text x="627" y="194" text-anchor="middle" class="fx-t-sm">team and</text><text x="627" y="210" text-anchor="middle" class="fx-t-sm">backer cliffs</text>
<rect x="245" y="160" width="225" height="60" rx="8" class="fx-area-bad fx-dash"/><text x="357" y="184" text-anchor="middle" class="fx-t-bad">never: a public sale with</text><text x="357" y="202" text-anchor="middle" class="fx-t-bad">price promises or buybacks</text>
</svg>
<figcaption>Figure 2 · Harbor's path. Above the line, players receive HBR for using a product that already works (\(M\) false). Below it, the one deal where all four terms are true — the backers' round — is done as an exempt private sale with a lock-up. The red box is what Harbor never does.</figcaption>
</figure>

A checklist that follows from the four terms (education, not legal advice):

1. **Utility before tokens.** Ship the game first; distribute HBR only when it has uses.
2. **Distribute by use, not by sale.** Airdrops for play and rewards for seasons, rather than selling HBR to the public for money.
3. **Where money is raised, use an exemption.** Private rounds to accredited investors, restricted and locked; never a presale dressed as a “community sale”.
4. **Let a market, not the studio, set the price.** An on-chain pool with protocol-owned liquidity ([[launch-mechanisms]]); no studio-funded buybacks sold as price support; no listing promises.
5. **Say what HBR does, not what it will be worth.** Every channel — website, Discord, posts by team members.
6. **Disclose anyway.** A white-paper-style document with supply, allocations, vesting, risks and who controls what; in the EU it is required for public offers.
7. **Decide on geography.** Terms of service and eligibility checks for places where the answer is unclear.
8. **Be honest about \(O(t)\).** Handing the treasury to the DAO removes one managerial lever, but the studio still builds the game that gives HBR its uses. Under the SEC's proposed safe harbor, that is not yet “completed or permanently ceased” — which is exactly why Harbor avoids selling HBR as an investment in the first place.

> [!REMI] The launch page, rewritten
> The final page says: “HBR is Harbor's in-game token. Earn it by playing; spend it on sails and tournament entries; vote with it on the Harbor DAO treasury. Supply is capped at 100,000,000 HBR; the allocation and vesting schedule are published below. HBR is not an investment and the studio makes no promises about its price.” Remi also adds the white-paper-style disclosure and asks counsel in each of the six places from [[regulation]] whether the airdrop needs anything more.

The main demo below is the same reasoning as a tool: pick a launch variant for Harbor, toggle the facts, and watch which Howey term becomes the weakest link.

## @analogy
Think of buying a lemon tree. If you buy one at a garden center and plant it in your yard to have lemons for your kitchen, you have bought a tree. If you buy “row 14” of a grove you will never visit, from a company that will tend it, pick the fruit and send you a share of the proceeds, you have bought a promise — an investment. The tree in both cases is identical. What differs is the deal around it: your money, pooled with others, betting on someone else's farming.

HBR is the tree. Sam planted theirs: earned in the game, spent on sails. The fund bought row 14 before the grove existed. The SEC's 2026 idea adds an ending: once the grove company has finished its promised work — handed the grove to a farmers' co-operative and walked away — what you hold is just a tree again, and you can sell it like any other.

Where the analogy breaks: trees don't trade 24 hours a day on exchanges in every country, where a single tweet from the grove company can move the price. “Walking away” is rarely clean in crypto; Remi's studio keeps building the game that gives HBR its uses. And a court, not an analogy, decides when the promise has ended — the SEC's view is an interpretation and a proposal that a court or a future Commission may read differently.

## @misconceptions
- **“If it's called a utility token, it isn't a security.”** — Labels don't matter; courts look at the economic reality of the sale. Telegram and LBRY both described useful tokens and both lost.
- **“The SEC now says no token is a security.”** — The March 2026 release says *most* crypto assets are not themselves securities. Investment contracts around sales still exist, tokenized shares remain securities, and interpretations can be revised.
- **“Ripple proved XRP is not a security.”** — The court split: institutional sales were investment contracts, programmatic exchange sales were not. The $125,035,150 penalty and the injunction stand.
- **“Airdrops can never be securities offerings.”** — Giving tokens to users of a working product is the easy case, but promotion, sold points and profit promises can bring the Howey terms back.
- **“The $5M and $75M crypto exemptions are available now.”** — They are part of a proposal published on August 18, 2026 with a 60-day comment period. They are not law.
- **“A MiCA white paper is approved by the regulator.”** — It is notified, not pre-approved, and must say that no authority has reviewed it.

## @takeaways
- Howey is a conjunction: money, a common enterprise, expected profits and others' efforts. One clear “no” means no investment contract.
- The same token can be sold in ways that are and are not securities offerings (Ripple, 2023); how and to whom you distribute is part of what the token is.
- Telegram and LBRY show that pre-launch sales and development-funding sales with growth promises are offerings, whatever the token is called.
- Since 2025 the SEC treats the token as distinct from the investment contract, which can end; the March 2026 release is an interpretation and the August 2026 exemptions and safe harbor are only proposed.
- Harbor's design: utility first, distribution by use, exemptions for the one real investment deal, market price discovery, no price talk, disclosure anyway. Not legal advice.

## @quiz
1. Under Howey, a team shows that buyers' profits do not depend on anyone's essential managerial efforts. Everything else about the sale looks like an investment. What follows?
   - [ ] It is still an investment contract, because three of four elements are present
   - [ ] It depends on whether the token is called a utility token
   - [x] There is no investment contract, because all four elements must hold — though fraud and other laws still apply
   - [ ] The token becomes a stablecoin under the SEC's categories
   > Howey is a conjunction, \(\mathrm{IC} = M \wedge E \wedge P \wedge O\). One false term makes the whole false. Other laws do not disappear, and courts judge the facts as a whole.
2. In *SEC v. Ripple* (2023), why were programmatic exchange sales treated differently from institutional sales?
   - [x] Anonymous exchange buyers could not know they were buying from Ripple, so they were not led to expect profits from Ripple's efforts in the same way
   - [ ] Because exchange buyers paid in crypto rather than dollars
   - [ ] Because XRP had become a stablecoin by then
   - [ ] Because institutional buyers resold their XRP on exchanges
   > Institutional buyers signed contracts with Ripple and knew they were funding it; exchange buyers bought blind through order books. Same token, different transactions — the core lesson for token distribution.
3. Sam received 2,500 HBR for playing; a fund bought 2,500 HBR before the game existed on a promise of price growth. Which Howey terms differ most?
   - [ ] Only the common enterprise, since both hold the same token
   - [ ] None — identical tokens must get identical answers
   - [ ] Only the efforts of others, since the studio builds the game for both
   - [x] Investment of money and expectation of profits from the studio's efforts
   > Sam paid nothing and uses HBR in a working game; the fund paid cash before launch and was sold on the studio's future work. The token is identical; the transactions are not.
4. Under the SEC's proposed small exemption (up to $5M over four years), Harbor sells 5,000,000 HBR at $0.02. What share of the cap does it use, and can Harbor rely on it today?
   - [ ] 20%, and yes, it applies today
   - [x] 2%, but no — it is only a proposal as of September 2026
   - [ ] 2%, and yes, because Harbor is small
   - [ ] 200%, so the sale is not allowed
   > \(5{,}000{,}000 \times \$0.02 = \$100{,}000\), which is 2% of $5M. The exemption was proposed on August 18, 2026 with a 60-day comment period; it is not law.
5. In the SEC's “contract versus asset” view of 2025–26, what exactly is the security when a token is sold with promises?
   - [ ] The token's smart-contract code
   - [ ] Every copy of the token forever
   - [x] The investment contract formed by the sale and its promises, which can end once essential managerial efforts are completed
   - [ ] The blockchain the token runs on
   > Just as the orange grove was never the security in Howey, the token is treated as distinct from the investment contract around it. The proposed safe harbor would mark the end once the issuer has completed or permanently ceased its essential managerial efforts.
6. Which sentence on Harbor's launch page creates the most Howey risk?
   - [ ] “Spend HBR on cosmetic sails and tournament entries.”
   - [ ] “HBR's supply is capped at 100,000,000.”
   - [ ] “Earn HBR by playing seasons.”
   - [x] “The studio will use 20% of game revenue to buy back HBR and support its price.”
   > A team-funded buyback promised as price support invites buyers to expect profits from the studio's efforts (\(P\) and \(O\)). The others describe uses or facts.

## @further
- [SEC v. W. J. Howey Co., 328 U.S. 293 (1946)](https://supreme.justia.com/cases/federal/us/328/293/) — the orange-grove case; short enough to read in full.
- [SEC: interpretive release on crypto assets, March 17, 2026](https://www.sec.gov/newsroom/press-releases/2026-30-sec-clarifies-application-federal-securities-laws-crypto-assets) — five categories, and why investment contracts can end.
- [SEC: proposed Regulation Crypto Assets, August 18, 2026](https://www.sec.gov/newsroom/press-releases/2026-76-sec-proposes-new-regulation-crypto-assets) — the $5M and $75M exemptions and the safe harbor (proposal only).
- [SEC: Telegram to return $1.2 billion (2020)](https://www.sec.gov/news/press-release/2020-146) — a pre-launch sale unwound.
- [SEC staff statement on meme coins (February 2025)](https://www.sec.gov/newsroom/speeches-statements/staff-statement-meme-coins) — why buying for speculation alone is not an investment contract.
- [ESMA: Markets in Crypto-Assets (MiCA)](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) — white papers and the interim register.
- [RWA Path (sister course)](https://evidex-cloud.github.io/droplet-labs-rwa-path/) — when a token *is* a security: tokenized funds, custody and securities law in depth.

## @next
HBR stays out of the securities box by design. But some of the biggest buyers in crypto *want* the box: funds, banks and listed companies that can only hold crypto inside regulated wrappers. [[institutions]] opens those wrappers — spot ETFs, treasury companies and bank charters — and asks what they do to prices and to the chain itself.
