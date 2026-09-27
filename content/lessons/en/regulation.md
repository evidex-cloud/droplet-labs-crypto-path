---
id: regulation
prereqs: privacy-law, stablecoins, prediction-markets
demo: regulation
---

# The Regulatory Map: US, EU & Asia

## @hook
Harbor takes USDC from players in many countries, has a token, a pool, a DAO treasury, a prediction market and an agent that pays per call. Which laws apply? There is no single “crypto law”. Regulators govern **activities** — issuing money, offering investments, running a market, holding other people's funds, taking bets — and every country fills that grid differently. As of September 2026 some cells are law, some are rules, some are only proposals.

## @bridge
In [[new-economy]] Harbor grew into a small economy. [[stablecoins]] met the US stablecoin law, [[prediction-markets]] met the fight between the CFTC and the states, and [[privacy-law]] showed sanctions and courts reaching code. This lesson puts those pieces on one map. It builds Idea ④ — incentives: law is the outermost layer of incentive design, the part enforced by courts instead of code. It also touches Idea ③ — ownership, because several rules decide who may hold, freeze or move other people's funds. Nothing here is legal advice.

## @intuition
Start with what Harbor actually does, not with what technology it uses. Remi's studio sells early-access passes for USDC. It launched HBR, seeded an HBR/USDC pool, handed its treasury to a DAO, ran a market on the Harbor Cup final, and lets its harbourmaster agent pay for map data. The same USDC transfer can mean very different things in law:

- When Sam pays Remi 25 USDC for a pass, Harbor is a **merchant** being paid for its own product.
- If Harbor held players' USDC in accounts and moved it on request, it would be a **custodian** or a **money transmitter**.
- If Harbor minted its own “Harbor dollar” redeemable for USD, it would be a **stablecoin issuer**.
- If Harbor sold HBR to investors with a promise to grow its value, it might be making a **securities offering**.
- If players stake money on who wins the Harbor Cup, someone may be running **gambling** or a **derivatives market**.

Same bytes on chain, five different legal activities. That is the first rule of the map: **regulators look at the activity and who is at risk, not at the technology.** A blockchain changes how an activity is done; it rarely changes what the activity is.

The second rule is that every jurisdiction draws its own grid. The United States splits the work between Congress and several agencies. The European Union has written one rulebook, MiCA, that works across all 27 member states. The UK, Hong Kong, Singapore and Japan each have their own licenses and timetables. A game that is online everywhere is, in law, in all of these places at once.

> [!REMI] Remi writes the activity list
> Remi takes a sheet of paper and draws a table: eight Harbor activities down the side (sell passes for USDC, airdrop HBR, seed the pool, hold the treasury, run the Harbor Cup market, pay APIs with the agent, and two ideas not yet built — a custodial in-game wallet and a “Harbor dollar”), and six places across the top where players live. Sam, the first paying player, lives in another country, so from day one there is more than one column. Each cell gets one question: does this activity need a license here, and is that rule in force today?

The third rule is about **status words**, because headlines blur them. A rule can be at very different stages:

| Word | What it means | Example (as of Sept 2026) |
|---|---|---|
| proposed | a published draft; not binding | SEC “Regulation Crypto Assets”, August 18, 2026 |
| enacted | passed and signed; may not apply yet | the GENIUS Act, signed July 18, 2025 |
| in force | binding today | MiCA; its last transition period ended July 1, 2026 |
| interpretation or guidance | an agency's reading of existing law; can be revised, and courts are not bound by it | the SEC's interpretive release of March 17, 2026 |
| court ruling | binds the parties and that court's region; courts can split | 3rd vs 9th Circuit on sports event contracts |
| stalled | not law | the CLARITY Act, after the Senate cloture vote failed 49–50 |

Reading a headline well means asking which of these words applies. **“The SEC says” is not “the law says”, and “passed” is not “in force”.**

In the United States the activities map onto agencies like this:

<figure>
<svg viewBox="0 0 680 364" role="img" aria-label="US agency map: which agency oversees which crypto activity">
<defs><marker id="regulation-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="145" y="18" text-anchor="middle" class="fx-t-b">Activity</text><text x="545" y="18" text-anchor="middle" class="fx-t-b">Who oversees it (US)</text>
<rect x="20" y="32" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="51" text-anchor="middle" class="fx-t">issue a payment stablecoin</text>
<rect x="20" y="68" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="87" text-anchor="middle" class="fx-t">offer an investment contract</text>
<rect x="20" y="104" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="123" text-anchor="middle" class="fx-t">run a securities trading venue</text>
<rect x="20" y="140" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="159" text-anchor="middle" class="fx-t">event contracts, derivatives</text>
<rect x="20" y="176" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="195" text-anchor="middle" class="fx-t">hold or move money for others</text>
<rect x="20" y="212" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="231" text-anchor="middle" class="fx-t">bank custody, deposit tokens</text>
<rect x="20" y="248" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="267" text-anchor="middle" class="fx-t">deal with sanctioned persons</text>
<rect x="20" y="284" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="303" text-anchor="middle" class="fx-t">broker tax reporting</text>
<rect x="20" y="320" width="250" height="28" rx="6" class="fx-box"/><text x="145" y="339" text-anchor="middle" class="fx-t">sports-style wagers</text>
<rect x="430" y="40" width="230" height="44" rx="8" class="fx-hl"/><text x="545" y="58" text-anchor="middle" class="fx-t-b">SEC</text><text x="545" y="75" text-anchor="middle" class="fx-t-sm">securities: offerings, venues</text>
<rect x="430" y="104" width="230" height="44" rx="8" class="fx-blue"/><text x="545" y="122" text-anchor="middle" class="fx-t-b">CFTC</text><text x="545" y="139" text-anchor="middle" class="fx-t-sm">derivatives, event contracts</text>
<rect x="430" y="168" width="230" height="44" rx="8" class="fx-ok"/><text x="545" y="186" text-anchor="middle" class="fx-t-b">Banking regulators</text><text x="545" y="203" text-anchor="middle" class="fx-t-sm">OCC · Fed · FDIC · NCUA</text>
<rect x="430" y="232" width="230" height="44" rx="8" class="fx-gold"/><text x="545" y="250" text-anchor="middle" class="fx-t-b">Treasury</text><text x="545" y="267" text-anchor="middle" class="fx-t-sm">FinCEN (AML) · OFAC · IRS</text>
<rect x="430" y="296" width="230" height="44" rx="8" class="fx-box2"/><text x="545" y="314" text-anchor="middle" class="fx-t-b">States</text><text x="545" y="331" text-anchor="middle" class="fx-t-sm">money transmission · gambling</text>
<line x1="270" y1="46" x2="427" y2="186" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="46" x2="427" y2="306" class="fx-line-muted fx-dash" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="82" x2="427" y2="62" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="118" x2="427" y2="66" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="154" x2="427" y2="126" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="190" x2="427" y2="250" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="190" x2="427" y2="312" class="fx-line-muted fx-dash" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="226" x2="427" y2="194" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="262" x2="427" y2="256" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="298" x2="427" y2="262" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="334" x2="427" y2="324" class="fx-line" marker-end="url(#regulation-ah)"/>
<line x1="270" y1="334" x2="427" y2="132" class="fx-line-bad fx-dash" marker-end="url(#regulation-ah)"/>
<text x="545" y="359" text-anchor="middle" class="fx-t-bad">red dashed: contested (CFTC vs states)</text>
</svg>
<figcaption>Figure 1 · The US map by activity. No agency regulates “crypto” as such: a stablecoin issuer answers to banking regulators (or a state, below $10B outstanding), an investment contract to the SEC, an event contract to the CFTC — and sports-style contracts sit on a contested line between the CFTC and the states. Congress writes the statutes the agencies apply.</figcaption>
</figure>

Dates matter as much as agencies. Scroll through the policy timeline — filter by region and by status, and notice how many entries are scheduled for the future:

::demo[regulation-timeline]

> [!THINK] The GENIUS Act takes effect on the earlier of January 18, 2027 and 120 days after its final regulations. On September 27, 2026 only proposed rules exist. Can the law still take effect before January 18, 2027?
> Predict before you open the answer.
> ---
> No. Count back 120 days from January 18, 2027 and you land on September 20, 2026. Final rules issued on any later day produce a “120 days after” date later than January 18, 2027, so the January date wins. Unless Congress changes the statute, the Act takes effect on January 18, 2027 (the formula is in ① below).

We'll take it in five parts:

- ① The United States, part 1: Congress and the two bills
- ② The United States, part 2: agencies fill the gap
- ③ The European Union: one rulebook, 27 markets
- ④ The UK and Asia: Hong Kong, Singapore, Japan
- ⑤ AML, sanctions, tax — and what a builder does

## @mechanics

### ① The United States, part 1: Congress and the two bills

**The GENIUS Act** (S.1582, Public Law 119-27) is the first US federal crypto statute. The Senate passed it 68–30 on June 17, 2025, the House 308–122 on July 17, 2025, and it was signed on July 18, 2025. Its core rules for a **payment stablecoin**:

- **Reserves 1:1**, limited to cash, demand deposits, Treasury bills of 93 days or less, overnight repo, government money-market funds and similar assets, with monthly reserve reports.
- **No interest or yield** paid “solely in connection with the holding” of the coin.
- Issuers must be able to **freeze and burn** tokens and must follow lawful orders ([[why-crypto]] showed why this switch exists).
- A **state route** for issuers with up to $10B outstanding; above that, federal oversight.
- Holders have **priority** over other creditors if the issuer fails.

Enacted is not the same as in force. The Act states its own start date:

$$
t_{\text{eff}} = \min\big(\,t_{\text{rules}} + 120\ \text{days},\ \ \text{Jan 18, 2027}\,\big)
$$

where \(t_{\text{eff}}\) is the date the Act takes effect and \(t_{\text{rules}}\) the date final implementing regulations are issued. The regulators had a statutory deadline of July 18, 2026 and missed it. As of late September 2026 there were only **proposals**: the OCC (March 2, 2026), the FDIC and FinCEN/OFAC (April 2026), the NCUA (May 18, 2026) and Treasury (August 18, 2026). The OCC said it was aiming to finish in November 2026.

> [!EXAMPLE] When does GENIUS start?
> Suppose the OCC meets its own target and final rules appear on November 30, 2026. Then \(t_{\text{rules}} + 120\ \text{days} = \) March 30, 2027, and \(t_{\text{eff}} = \min(\text{Mar 30, 2027},\ \allowbreak \text{Jan 18, 2027}) = \) January 18, 2027. The 120-day route could only have won if rules had been final by September 20, 2026 (\(\text{Jan 18, 2027} - 120\ \text{days}\)). A second date follows from the statute: from **July 18, 2028**, service providers may no longer offer payment stablecoins that are not permitted under the Act.

Drag the date of the final rules and watch the minimum switch branches:

::demo[regulation-genius]

**The CLARITY Act** (H.R. 3633) is the market-structure bill: which agency oversees which crypto markets, with a separate title for the CFTC. The House passed it 294–134 on July 17, 2025, with 78 Democrats voting yes. In the Senate, the Agriculture Committee advanced its CFTC title 12–11 (January 29, 2026) and the Banking Committee advanced the bill 15–9 (May 14, 2026). On **September 15, 2026 the cloture vote failed 49–50** — 60 votes were needed to end debate. The dispute centred on ethics and conflict-of-interest rules for officials' own crypto holdings. **CLARITY is not law.** Everything the US does about crypto trading therefore still rests on older statutes plus agency action.

One more statute passed quietly: a ban on a Federal Reserve retail CBDC through December 31, 2030 became law in July 2026, carried in a housing bill.

> [!WARN] An open policy fight: stablecoin “rewards”
> GENIUS bans *issuers* from paying interest. Banks argue that exchanges paying “rewards” on stablecoin balances recreate interest through a side door and pull deposits out of banks. Crypto firms answer that a third party sharing its own revenue is ordinary competition, and that the ban was meant to keep issuers narrow, not to protect bank deposits. The question fed into the stalled market-structure talks and is not settled.

### ② The United States, part 2: agencies fill the gap

With no market-structure statute, the agencies moved on their own. Each tool carries different legal weight, so the tool matters as much as the message:

| Tool | Weight | Crypto example |
|---|---|---|
| staff statement | staff view only; the Commission is not bound | meme coins (Feb 27, 2025); protocol staking (May 2025); liquid staking (Aug 5, 2025) |
| Commission interpretation | the agency's official reading; courts are not bound; a later Commission can revise it | SEC release of Mar 17, 2026: “most crypto assets are not themselves securities” |
| proposed rule | a draft for comment | SEC “Regulation Crypto Assets” (Aug 18, 2026); CFTC prediction-market rule (Jun 12, 2026) |
| exemptive order | binding relief, with conditions and an end date | SEC innovation exemption for tokenized stocks (Sep 17, 2026, five years) |
| enforcement or dismissal | ends or starts a case | Coinbase case dismissed Feb 27, 2025; Kraken's in March 2025 |

**The SEC** under Chair Paul Atkins (sworn in April 21, 2025) turned from enforcement to rule-writing. A Crypto Task Force led by Commissioner Hester Peirce began on January 21, 2025. SAB 122 (January 30, 2025) removed the accounting rule that had discouraged banks from offering crypto custody. “Project Crypto” started in late July 2025. On September 17, 2025 generic listing standards let exchanges list commodity-based trust shares, including crypto funds, without a separate approval for each ([[institutions]]). The Commission's March 17, 2026 interpretive release sorted crypto assets into five categories and said investment contracts “can come to an end”. The August 18, 2026 proposal would add offering exemptions and a safe harbor; the September 17, 2026 innovation exemption lets approved venues trade tokenized stocks on chain ([[rwa]]). [[securities-law]] takes these apart.

**The CFTC** oversees derivatives — futures, swaps, options — and fraud in commodity markets, which include bitcoin and ether. Michael Selig was sworn in as Chairman on December 22, 2025; reports say he is the sole sitting commissioner. Listed spot crypto trading on CFTC-registered exchanges (designated contract markets, **DCMs**) began on December 4, 2025; a May 29, 2026 policy statement came with the approval of a cash-settled bitcoin perpetual listed as a futures contract. On prediction markets the CFTC withdrew its 2024 proposal, issued a new **proposed** rule on June 12, 2026, and used its emergency authority on August 11, 2026 to keep Kalshi operating under federal rules after a New York lawsuit ([[prediction-markets]]). The two agencies signed a memorandum of understanding on March 11, 2026 to coordinate.

**Banking regulators** reopened the door: the OCC's Interpretive Letter 1183 (March 7, 2025) confirmed that national banks may offer crypto custody and certain stablecoin activities without prior supervisory approval, and the Federal Reserve withdrew its restrictive guidance on April 24, 2025. **The Department of Justice** narrowed its approach on April 7, 2025: no more charging exchanges, mixers or wallet makers for their users' acts or for unwitting registration violations, and fraud charges preferred over litigating whether a token is a security. **Treasury** holds three levers: FinCEN (anti-money-laundering rules for money transmitters), OFAC (sanctions) and the IRS (tax). And **the states** license money transmitters and regulate gambling — the reason sports event contracts are contested.

> [!WARN] Guidance can move both ways
> Most of the 2025–26 turn came through staff statements, interpretations, dismissals and proposals — tools a future Commission can revise, and that do not bind courts. A statute, such as the failed CLARITY Act, would have been much harder to reverse. When a builder relies on an agency's current reading, that is a bet on its durability.

### ③ The European Union: one rulebook, 27 markets

The EU took the opposite route: one regulation, **MiCA** (Markets in Crypto-Assets, Regulation (EU) 2023/1114), applied directly in every member state. It has separate titles for ordinary crypto-assets (white papers), for stablecoins — **asset-referenced tokens** and **e-money tokens** (EMTs) — for **crypto-asset service providers** (CASPs: exchanges, custodians, brokers, transfer services), and for market abuse. Its timeline:

- June 30, 2024: the stablecoin titles apply.
- December 30, 2024: the rest applies, including CASP authorization.
- July 1, 2026 at the latest: the transitional period for firms already operating under national rules ends (some member states chose shorter windows). **Since then, a firm serving EU customers needs a MiCA authorization.**

A MiCA authorization from one national authority is valid across the Union — this is **passporting**. That changes the arithmetic of entering a market. For any single regulated activity in jurisdiction \(j\):

$$
V_j = m_j \, R - C_j
$$

where \(V_j\) is the yearly value of serving that market, \(m_j\) the share of revenue that comes from there, \(R\) total yearly revenue and \(C_j\) the yearly cost of the license and compliance needed for that activity. Passporting means one \(C\) buys 27 markets instead of 27 separate costs. It also means one authority's approval can open the whole Union.

> [!EXAMPLE] Should Harbor run a custodial wallet for EU players?
> Illustrative numbers, not quotes: Harbor earns \(R = \$650{,}000\) a year (the $600,000 of item sales from [[new-economy]] plus $50,000 of passes), \(m_{\text{EU}} = 30\%\) of it from the EU, and a CASP authorization for custody costs \(C = \$250{,}000\) a year in staff, audits, capital and legal work. Then \(V_{\text{EU}} = 0.30 \times 650{,}000 - 250{,}000 = -\$55{,}000\). Without custody — players keep their own keys, and Harbor is only a merchant — that activity's \(C\) is zero and \(V_{\text{EU}} = +\$195{,}000\). **For a small studio the cheapest license is often a design that doesn't need one.** A large exchange with \(R\) in the tens of millions faces the opposite sign.

MiCA's effects are visible. EU venues restricted **USDT** for EEA users between December 2024 and March 2025, because Tether had no MiCA authorization to issue an e-money token, while Circle had obtained a French e-money license for USDC and EURC on July 1, 2024. For ordinary tokens, whoever offers them to the public or seeks admission to trading must publish a **crypto-asset white paper** and notify the national authority. The paper is not approved in advance and must say so; since December 23, 2025 it must be machine-readable (iXBRL), and ESMA keeps a public register.

Three more EU laws surround MiCA:

- **DAC8** (Directive (EU) 2023/2226) makes crypto service providers report EU users' transactions to tax authorities. It applies from January 1, 2026 — 2026 is the first reporting year — and member states first exchange the data by September 30, 2027. It follows the OECD's Crypto-Asset Reporting Framework (CARF).
- The **Transfer of Funds Regulation** extends the “travel rule” to crypto: a CASP sending a transfer must pass on who sent it and who receives it.
- The **AML Regulation** (Regulation (EU) 2024/1624), applying from July 10, 2027, is widely reported to bar CASPs from keeping anonymous accounts or accounts that allow the holder to be anonymised, including for anonymity-enhancing coins. It does not ban individuals from holding privacy coins or self-custodying ([[privacy-law]]).

### ④ The UK and Asia: Hong Kong, Singapore, Japan

**United Kingdom.** Crypto firms have had to register with the Financial Conduct Authority for anti-money-laundering purposes since January 10, 2020, and crypto promotions to UK consumers have been regulated since October 8, 2023. A full authorization regime is coming: the FCA published final rules on June 30, 2026 for firms authorized “on or after 25 October 2027”, which is the regime's start date. **Until then, the UK runs on registration plus promotion rules.**

**Hong Kong.** The Stablecoins Ordinance (Cap. 656) took effect on August 1, 2025: issuing a fiat-referenced stablecoin in or into Hong Kong needs a license from the Hong Kong Monetary Authority. The first two licenses — **Anchorpoint Financial** and **HSBC** — took effect on April 10, 2026. Trading platforms are licensed separately by the Securities and Futures Commission.

**Singapore.** Under the digital token service provider regime, a Singapore-based firm serving **only customers overseas** has needed a license since June 30, 2025, and the Monetary Authority of Singapore said on June 6, 2025 that it “will generally not issue a license” to such firms. Those without one had to wind down. **Being offshore from everyone is not an exemption; it is the thing being regulated.**

**Japan.** Crypto exchanges are registered under the Payment Services Act today. A working group of the Financial Services Agency reported on December 10, 2025 and recommended moving crypto-assets under the Financial Instruments and Exchange Act, as financial instruments distinct from securities: issuer and exchange disclosure (white papers), insider-trading rules with investigative powers, and permission for bank and insurer subsidiaries to deal in crypto. NFTs and payment-law stablecoins would stay outside the new definition. Whether the bill passed in 2026 is not confirmed in our sources, so treat it as a reform in progress.

**Elsewhere.** Mainland China banned ICOs in September 2017 and crypto trading and mining from September 24, 2021. South Korea and the United Arab Emirates run dedicated regimes that this lesson does not cover in detail; check the regulators directly.

### ⑤ AML, sanctions, tax — and what a builder does

Three layers apply almost everywhere, whatever the license map says.

**Anti-money-laundering and the travel rule.** The Financial Action Task Force (FATF) sets the global standard. Its July 2026 targeted update found that 83% of surveyed jurisdictions had passed travel-rule laws, up from 73% a year earlier — but only 34% were largely compliant with its virtual-asset recommendation. Laws spread faster than enforcement.

**Sanctions.** OFAC's designation of Tornado Cash in August 2022 ended after *Van Loon v. Treasury* (5th Circuit, November 26, 2024) held that immutable contracts are not “property”; Treasury delisted it on March 21, 2025. Sanctions on people and entities remain fully in force: paying a sanctioned address is a violation whatever the software. Developer cases continue: Roman Storm was convicted in August 2025 only of conspiracy to operate an unlicensed money-transmitting business, with a hung jury on the other counts; a retrial is scheduled, not yet held as of Sept 2026, and he has not been sentenced. The Samourai Wallet founders pleaded guilty. [[privacy-law]] tells these stories in full.

**Tax.** In the US, brokers report gross proceeds on Form 1099-DA for 2025 transactions and cost basis from 2026; the separate “DeFi broker” rule was repealed by Congress in April 2025. In the EU, DAC8 does the same job. Tax usually applies to individual players regardless of which platform they used.

<figure>
<svg viewBox="0 0 680 338" role="img" aria-label="Where major crypto rules sit on the path from proposal to force, September 2026">
<text x="20" y="20" class="fx-t-b">Rule</text>
<text x="315" y="20" text-anchor="middle" class="fx-t-b">proposed</text><text x="460" y="20" text-anchor="middle" class="fx-t-b">enacted, not yet</text><text x="605" y="20" text-anchor="middle" class="fx-t-b">in force</text>
<line x1="245" y1="28" x2="245" y2="330" class="fx-grid"/><line x1="388" y1="28" x2="388" y2="330" class="fx-grid"/><line x1="532" y1="28" x2="532" y2="330" class="fx-grid"/>
<text x="20" y="50" class="fx-t">US · GENIUS Act</text><rect x="398" y="34" width="124" height="24" rx="12" class="fx-gold"/><text x="460" y="51" text-anchor="middle" class="fx-t-sm">by Jan 18, 2027</text>
<text x="20" y="80" class="fx-t">US · CLARITY Act</text><rect x="253" y="64" width="124" height="24" rx="12" class="fx-bad"/><text x="315" y="81" text-anchor="middle" class="fx-t-sm">stalled 49–50</text>
<text x="20" y="110" class="fx-t">SEC · Reg. Crypto Assets</text><rect x="253" y="94" width="124" height="24" rx="12" class="fx-blue"/><text x="315" y="111" text-anchor="middle" class="fx-t-sm">Aug 18, 2026</text>
<text x="20" y="140" class="fx-t">SEC · innovation exemption</text><rect x="542" y="124" width="124" height="24" rx="12" class="fx-ok"/><text x="604" y="141" text-anchor="middle" class="fx-t-sm">Sep 17, 2026</text>
<text x="20" y="170" class="fx-t">CFTC · prediction-market rule</text><rect x="253" y="154" width="124" height="24" rx="12" class="fx-blue"/><text x="315" y="171" text-anchor="middle" class="fx-t-sm">Jun 12, 2026</text>
<text x="20" y="200" class="fx-t">EU · MiCA</text><rect x="542" y="184" width="124" height="24" rx="12" class="fx-ok"/><text x="604" y="201" text-anchor="middle" class="fx-t-sm">fully, Jul 1, 2026</text>
<text x="20" y="230" class="fx-t">EU · AML Regulation</text><rect x="398" y="214" width="124" height="24" rx="12" class="fx-gold"/><text x="460" y="231" text-anchor="middle" class="fx-t-sm">Jul 10, 2027</text>
<text x="20" y="260" class="fx-t">UK · crypto regime</text><rect x="398" y="244" width="124" height="24" rx="12" class="fx-gold"/><text x="460" y="261" text-anchor="middle" class="fx-t-sm">Oct 25, 2027</text>
<text x="20" y="290" class="fx-t">HK · stablecoin licenses</text><rect x="542" y="274" width="124" height="24" rx="12" class="fx-ok"/><text x="604" y="291" text-anchor="middle" class="fx-t-sm">first: Apr 10, 2026</text>
<text x="20" y="320" class="fx-t">Japan · move to FIEA</text><rect x="253" y="304" width="124" height="24" rx="12" class="fx-blue"/><text x="315" y="321" text-anchor="middle" class="fx-t-sm">report Dec 2025</text>
</svg>
<figcaption>Figure 2 · The same month, ten rules at different stages. Blue: proposed or recommended. Gold: enacted with a future start date. Green: in force. Red: stalled. Only the green column binds a builder today — but the gold column fixes dates you can plan around.</figcaption>
</figure>

What does a builder actually do with this map? The pattern that repeats across every column:

1. **List activities, not features.** “Wallet”, “pool” and “agent” are features; custody, exchange, issuance, offering and wagering are activities.
2. **Avoid the regulated activity when the product allows it.** Self-custody instead of custody; paying in a regulated stablecoin instead of issuing one; an on-chain pool instead of running an exchange desk.
3. **Where the activity is the product, license it or partner with a licensed firm** — and use passporting where it exists.
4. **Know where users are.** Terms of service, geofencing and eligibility checks are how a global app draws columns on its grid.
5. **Date every claim**, and separate proposals from law.
6. **Get counsel for each jurisdiction that matters.** This lesson is education, not legal advice.

> [!REMI] Filling in the grid
> Remi's table ends up mostly empty, on purpose. Selling passes for USDC is merchant activity. Players hold HBR and USDC in their own wallets, so Harbor never custodies funds. The “Harbor dollar” idea is dropped: USDC already exists, its issuer holds an EU e-money license and, since July 2026, a US national trust bank charter, and issuing money would need a license in every column. Two cells stay red. The Harbor Cup market with real money touches gambling and derivatives law, so until Remi has advice for each country, the DAO runs the next Cup forecast with non-transferable points. And HBR itself carries the securities question — the next lesson.

The main demo below is Remi's table, made interactive: tick activities and places, move the date forward, and watch cells change as scheduled regimes switch on.

## @analogy
Picture a food truck that can park in six cities at once. Selling sandwiches needs almost nothing beyond ordinary health and tax rules. Selling beer needs a liquor license, and each city issues its own — except in one federation of 27 cities that agreed a single license works in all of them. Taking bets on tonight's football match is illegal in some cities, licensed in others, and in one country two courts disagree about which authority is even in charge. Some cities have passed new codes that start next January; others have only published drafts; one city says a truck that parks there but serves only customers abroad must shut down.

The truck is Harbor. Its menu is the activity list: passes (sandwiches), a custodial wallet or a stablecoin (beer), the Harbor Cup market (bets). The owner doesn't ask “is my truck legal?” but “which items on my menu need which license in which city, and from what date?” — and often the smartest move is to take the beer off the menu.

Where the analogy breaks: a truck can only be in one place at a time, while a website is in every city the moment it goes live. A truck owner knows which rules exist; crypto builders face rules still being written, courts that split, and agencies whose current reading may change after an election. And a truck's recipe cannot be prosecuted — but in crypto, the people who write the software have sometimes been.

## @misconceptions
- **“The US passed its crypto market-structure law in 2025.”** — The 2025 statute was GENIUS, which covers payment stablecoins. The market-structure bill, CLARITY, passed the House but failed Senate cloture 49–50 on September 15, 2026; it is not law.
- **“GENIUS is already in force.”** — It was signed on July 18, 2025 but takes effect on the earlier of January 18, 2027 and 120 days after final rules; only proposed rules existed in September 2026.
- **“The SEC's 2026 statements are the law now.”** — The March 2026 release is an interpretation, and Regulation Crypto Assets is only a proposal. A later Commission can revise them, and courts are not bound by them.
- **“In the EU you need 27 separate licenses.”** — A MiCA authorization from one member state passports across the Union. Since July 1, 2026 a firm serving EU customers needs one.
- **“Serve only foreigners from an offshore base and local rules don't apply.”** — Singapore requires a license for exactly that business and says it will generally not grant one; MiCA and US law reach firms that serve their residents.
- **“Regulators regulate blockchains.”** — They regulate activities: issuing money, offering investments, running markets, holding funds, taking bets. Paying for your own product in USDC is ordinary commerce in most places.

## @takeaways
- The regulatory map is a grid of activities × jurisdictions; the same on-chain transfer can be a sale, custody, issuance or a bet.
- US, September 2026: GENIUS is enacted and takes effect on January 18, 2027 at the latest; CLARITY stalled; agencies act through interpretations, proposals and exemptions that can be revised.
- The EU runs one rulebook: MiCA is fully in force since the transition ended July 1, 2026, with passporting, DAC8 tax reporting from 2026 and the AML Regulation from July 2027.
- The UK regime starts October 25, 2027; Hong Kong licensed its first stablecoin issuers in April 2026; Singapore closed the offshore-only door; Japan plans to move crypto under securities-style law.
- For builders, the cheapest compliance is often design: avoid custody and issuance you don't need, know where users are, and date every rule. Not legal advice.

## @quiz
1. Sam pays Remi 25 USDC for a pass, and Harbor later holds players' USDC in accounts and moves it on request. Why can these two uses of the same token face different rules?
   - [ ] Because the second one uses a different blockchain
   - [x] Because regulators classify activities: the first is a merchant being paid, the second is custody or money transmission for others
   - [ ] Because USDC becomes a security once it is held in an account
   - [ ] Because only the first transfer is recorded on chain
   > The token and the chain are the same; the activity differs. Being paid for your own product is ordinary commerce, while holding and moving other people's funds is what custody and money-transmission rules exist for.
2. The GENIUS Act takes effect on the earlier of January 18, 2027 and 120 days after final rules. If final rules were issued on November 30, 2026, when would it take effect?
   - [ ] November 30, 2026
   - [ ] March 30, 2027
   - [x] January 18, 2027
   - [ ] July 18, 2028
   > \(t_{\text{eff}} = \min(\text{Mar 30, 2027},\ \allowbreak \text{Jan 18, 2027}) = \) January 18, 2027. Any final rule after September 20, 2026 gives a later 120-day date, so January 18, 2027 wins. July 18, 2028 is the separate deadline for service providers.
3. As of September 2026, which statement about US crypto market structure is accurate?
   - [ ] The CLARITY Act became law after passing the House in July 2025
   - [ ] The SEC's Regulation Crypto Assets is a final rule
   - [ ] Spot crypto cannot trade on any CFTC-registered exchange
   - [x] CLARITY failed a Senate cloture vote 49–50, so agencies act through interpretations, proposals and exemptions
   > The House passed CLARITY 294–134, but the Senate cloture vote failed on September 15, 2026. Regulation Crypto Assets is a proposal (August 18, 2026), and listed spot crypto has traded on DCMs since December 4, 2025.
4. A crypto exchange licensed in France wants to serve customers in Spain and Italy under MiCA. What does it need?
   - [x] Nothing more than its MiCA authorization, which passports across the EU
   - [ ] A separate national license in each country
   - [ ] Nothing at all, because MiCA only covers stablecoin issuers
   - [ ] Approval of its white paper by ESMA before each country opens
   > MiCA authorizations are valid across the Union, which is why one compliance cost can open 27 markets. White papers are about offering tokens, and they are notified, not pre-approved.
5. A Singapore-based startup serves only customers outside Singapore, hoping to avoid local rules. What happened to that model in 2025?
   - [ ] Nothing: businesses serving only foreigners are exempt everywhere
   - [ ] It became legal only for stablecoin issuers
   - [x] Since June 30, 2025 it needs a license, which MAS said it will generally not issue, so such firms had to wind down
   - [ ] It must register with the FCA instead
   > Singapore's digital token service provider regime targets exactly the offshore-only model. Being offshore from every customer is the activity regulated, not an escape from regulation.
6. Harbor wants to run the Harbor Cup market with real money for US players. Why is that the hardest cell on Remi's grid?
   - [ ] Because the GENIUS Act bans prediction markets
   - [ ] Because MiCA applies to US players
   - [ ] Because prediction markets must be run by banks
   - [x] Because it sits on a contested line: the CFTC treats event contracts on DCMs as swaps, states treat sports-style contracts as gambling, and the courts have split
   > The 3rd Circuit sided with Kalshi and the 9th with Nevada in 2026, and the CFTC's rule is only proposed. A small on-chain market on a game faces the same unresolved question; that is why Remi switches to points until there is advice.

## @further
- [GENIUS Act, Public Law 119-27 (full text)](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm) — reserves, the interest ban, freezing, and the effective-date formula.
- [CLARITY Act, H.R. 3633 (congress.gov)](https://www.congress.gov/bill/119th-congress/house-bill/3633) — the market-structure bill and its votes.
- [SEC: interpretive release on crypto assets, March 17, 2026](https://www.sec.gov/newsroom/press-releases/2026-30-sec-clarifies-application-federal-securities-laws-crypto-assets) — the five categories and “investment contracts can end”.
- [ESMA: Markets in Crypto-Assets (MiCA)](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica) — the EU rulebook, white papers and the interim register.
- [FCA: cryptoassets](https://www.fca.org.uk/firms/cryptoassets) — the UK's current registration and the regime starting October 25, 2027.
- [HKMA: register of licensed stablecoin issuers](https://www.hkma.gov.hk/eng/regulatory-resources/registers/register-of-licensed-stablecoin-issuers/) — Hong Kong's first licenses.
- [MAS: digital token service providers (June 6, 2025)](https://www.mas.gov.sg/news/media-releases/2025/mas-clarifies-regulatory-regime-for-digital-token-service-providers) — why Singapore closed the offshore-only model.

## @next
Remi's grid left one question open in every column: HBR itself. A token earned by players and a token sold to investors can be the same contract — so what decides whether HBR is a security? [[securities-law]] walks through the Howey test, the court cases and the SEC's 2026 proposals, and designs Harbor's launch around them.
