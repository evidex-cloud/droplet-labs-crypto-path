---
id: new-economy
prereqs: proof-of-personhood, depin, agent-payments, rwa, prediction-markets, stablecoins, daos
demo: new-economy
---

# The On-chain Economy in the AI Era

## @hook
One afternoon in Harbor: Sam, in another country, pays 25 USDC and Remi has it two seconds later; the harbourmaster agent buys map data a cent at a time; the DAO parks idle dollars in tokenized T-bills; a market prices the Cup final; one human gets one entry. None of it runs through a platform's private ledger. What kind of economy is that — who takes a cut, and what is still only a bet?

## @bridge
You have now built every piece: dollars that move like data ([[stablecoins]]), funds and shares as tokens ([[rwa]]), markets that price events ([[prediction-markets]]), treasuries governed by votes ([[daos]]), agents that pay per request ([[agent-payments]]), networks paid in tokens ([[depin]]) and a way to count humans ([[proof-of-personhood]]). This lesson puts them on one map and asks what changes when software agents join people as economic actors. It builds Idea ③ — ownership — and Idea ④ — incentives, and it is where all four ideas meet: shared ① state is the ledger everyone uses, ② verification replaces the trusted platform, ③ keys decide who owns what, and ④ incentives decide who shows up to do the work.

## @intuition
Picture Sam's first purchase, the 25-dollar early-access pass, in two worlds.

In the **platform world**, Sam taps “buy” inside an app store. The store charges its standard 30% commission, which also covers the card payment behind it, and Remi receives $17.50 some weeks later. The pass lives as a row in Harbor's database: Sam cannot resell it, and if Harbor shuts down it is gone. The store also decides whether Harbor may sell there at all.

In the **on-chain world**, Sam sends 25 USDC on Base. The network fee is about a tenth of a cent, Remi can spend the money about two seconds later, and a boat bought the same way is an NFT in Sam's wallet that Sam can resell, with a 5% royalty flowing back to the DAO ([[nft-markets]]). Nobody can stop the sale, and nobody can reverse it either.

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="Harbor's money flowing through a platform compared with on-chain rails">
<defs><marker id="new-economy-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="20" class="fx-t-b">Platform flow</text>
<rect x="20" y="30" width="90" height="40" rx="8" class="fx-box"/><text x="65" y="55" text-anchor="middle" class="fx-t-b">Sam</text>
<rect x="150" y="30" width="180" height="40" rx="8" class="fx-bad"/><text x="240" y="48" text-anchor="middle" class="fx-t-b">app store keeps 30%</text><text x="240" y="63" text-anchor="middle" class="fx-t-sm">card fees included</text>
<rect x="370" y="30" width="140" height="40" rx="8" class="fx-box2"/><text x="440" y="48" text-anchor="middle" class="fx-t-b">Remi: $17.50</text><text x="440" y="63" text-anchor="middle" class="fx-t-sm">weeks later</text>
<text x="530" y="46" class="fx-t-sm">item = a row in</text><text x="530" y="62" class="fx-t-sm">Harbor's database</text>
<line x1="110" y1="50" x2="148" y2="50" class="fx-line" marker-end="url(#new-economy-ah)"/><line x1="330" y1="50" x2="368" y2="50" class="fx-line" marker-end="url(#new-economy-ah)"/>
<line x1="20" y1="92" x2="660" y2="92" class="fx-line-muted fx-dash"/>
<text x="20" y="116" class="fx-t-b">On-chain flow</text>
<rect x="20" y="126" width="90" height="40" rx="8" class="fx-box"/><text x="65" y="151" text-anchor="middle" class="fx-t-b">Sam</text>
<rect x="150" y="126" width="180" height="40" rx="8" class="fx-ok"/><text x="240" y="144" text-anchor="middle" class="fx-t-b">25 USDC on Base</text><text x="240" y="159" text-anchor="middle" class="fx-t-sm">gas ≈ $0.001</text>
<rect x="370" y="126" width="140" height="40" rx="8" class="fx-ok"/><text x="440" y="144" text-anchor="middle" class="fx-t-b">Remi: ≈ $25</text><text x="440" y="159" text-anchor="middle" class="fx-t-sm">about 2 seconds</text>
<rect x="530" y="126" width="140" height="40" rx="8" class="fx-hl"/><text x="600" y="144" text-anchor="middle" class="fx-t-b">boat NFT</text><text x="600" y="159" text-anchor="middle" class="fx-t-sm">in Sam's wallet</text>
<line x1="110" y1="146" x2="148" y2="146" class="fx-line" marker-end="url(#new-economy-ah)"/><line x1="330" y1="146" x2="368" y2="146" class="fx-line" marker-end="url(#new-economy-ah)"/>
<text x="20" y="200" class="fx-t-sm">the same rails also carry:</text>
<rect x="20" y="210" width="150" height="44" rx="8" class="fx-btc"/><text x="95" y="228" text-anchor="middle" class="fx-t-b">harbourmaster</text><text x="95" y="244" text-anchor="middle" class="fx-t-sm">x402: $0.01 per call</text>
<rect x="185" y="210" width="150" height="44" rx="8" class="fx-box"/><text x="260" y="228" text-anchor="middle" class="fx-t-b">Harbor Cup market</text><text x="260" y="244" text-anchor="middle" class="fx-t-sm">prices Gull vs Tern</text>
<rect x="350" y="210" width="150" height="44" rx="8" class="fx-box2"/><text x="425" y="228" text-anchor="middle" class="fx-t-b">DAO treasury</text><text x="425" y="244" text-anchor="middle" class="fx-t-sm">idle USDC → T-bills</text>
<rect x="515" y="210" width="155" height="44" rx="8" class="fx-blue"/><text x="592" y="228" text-anchor="middle" class="fx-t-b">5% royalty</text><text x="592" y="244" text-anchor="middle" class="fx-t-sm">on resale → DAO</text>
<line x1="600" y1="166" x2="600" y2="208" class="fx-line" marker-end="url(#new-economy-ah)"/><line x1="515" y1="232" x2="502" y2="232" class="fx-line" marker-end="url(#new-economy-ah)"/>
<rect x="20" y="272" width="650" height="44" rx="8" class="fx-area-hl"/><text x="345" y="290" text-anchor="middle" class="fx-t">one shared state on Base: balances, boats, votes, market shares, used nullifiers</text><text x="345" y="306" text-anchor="middle" class="fx-t-sm">readable and checkable by anyone; no single company keeps the books</text>
</svg>
<figcaption>Figure 1 · The same $25 pass through a platform (top) and on-chain rails (bottom). The platform keeps 30% and the only ledger; on Base the network fee is about a tenth of a cent and the item is Sam's. The bottom row is the rest of this stage: an agent paying per call, a prediction market, a treasury in tokenized T-bills and royalties to the DAO — all on one shared state.</figcaption>
</figure>

That comparison is the heart of the lesson, and it is easy to overstate. The 30% is not all rent: it also pays for being found in a store, one-tap payments with a saved card, refunds, fraud checks and customer support. The on-chain route removes the cost of keeping a private ledger and moving money; it does not remove the cost of finding players, and it adds new ones — getting dollars onto a chain, protecting keys, following the law.

> [!REMI] One pass, three channels
> Remi prices Sam's pass three ways. Through an app store: \(0.30 \times \$25 = \$7.50\) to the store, $17.50 to Harbor. Through Harbor's own web shop with a card: \(0.029 \times 25 + 0.30 = \$1.025\) in card fees, 4.1%. In USDC on Base: about $0.001 of gas, plus whatever Sam paid to get USDC in the first place (an on-ramp fee that varies by provider and country; say 1%, illustrative, or $0.25). On Harbor's illustrative $600,000 a year of item sales, the gap between 30% and about 1% is roughly $175,000 a year.

> [!THINK] If the on-chain route costs about 1% and the store route 30%, why does most game revenue still flow through app stores?
> Predict before you open the answer.
> ---
> Because the store sells more than payment processing. It brings the customers (discovery and trust), stores their cards, handles refunds and disputes, and store rules can limit other ways of paying inside an app. Most players do not hold stablecoins, so a crypto checkout loses some of them at the first step. The take rate is the price of distribution and convenience; crypto only competes on the part that is ledger and payments.

This lesson zooms out from Harbor to the whole on-chain economy as of September 2026: what is real, what is small, what is hype, and which futures are plausible.

We'll take it in six parts:

- ① The map: five building blocks, with dated sizes
- ② Take rates: what the old flow charges and what the new one does
- ③ Agents as economic actors
- ④ Frictions, and how to count honestly
- ⑤ Scenarios for 2030, with evidence and counter-evidence
- ⑥ Harbor as a microcosm

## @mechanics

### ① The map: five building blocks

Stack the pieces of this course and a picture emerges: a settlement layer that everyone can verify, money on top of it, assets on top of money, actors who hold keys, and markets where they meet.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The on-chain economy as five layers, with the four ideas of the course">
<rect x="150" y="14" width="520" height="44" rx="8" class="fx-btc"/><text x="160" y="33" class="fx-t-b">markets and services</text><text x="160" y="50" class="fx-t-sm">AMMs, lending, prediction markets, DePIN services, paid APIs</text>
<rect x="150" y="70" width="520" height="44" rx="8" class="fx-blue"/><text x="160" y="89" class="fx-t-b">actors</text><text x="160" y="106" class="fx-t-sm">humans (with personhood), AI agents (wallets with limits), DAOs (treasuries)</text>
<rect x="150" y="126" width="520" height="44" rx="8" class="fx-hl"/><text x="160" y="145" class="fx-t-b">assets</text><text x="160" y="162" class="fx-t-sm">tokens (HBR), NFTs (Harbor Boats), tokenized funds and stocks</text>
<rect x="150" y="182" width="520" height="44" rx="8" class="fx-ok"/><text x="160" y="201" class="fx-t-b">money</text><text x="160" y="218" class="fx-t-sm">stablecoins: about $311.6B (Sept 2026)</text>
<rect x="150" y="238" width="520" height="44" rx="8" class="fx-box2"/><text x="160" y="257" class="fx-t-b">settlement</text><text x="160" y="274" class="fx-t-sm">Ethereum, rollups such as Base, Solana, TRON, stablecoin chains</text>
<text x="140" y="40" text-anchor="end" class="fx-t-sm">④ incentives</text>
<text x="140" y="96" text-anchor="end" class="fx-t-sm">③ ownership</text>
<text x="140" y="152" text-anchor="end" class="fx-t-sm">③ ownership</text>
<text x="140" y="208" text-anchor="end" class="fx-t-sm">③ ④</text>
<text x="140" y="256" text-anchor="end" class="fx-t-sm">① state</text><text x="140" y="272" text-anchor="end" class="fx-t-sm">② verification</text>
</svg>
<figcaption>Figure 2 · The on-chain economy as a stack. Each layer is a stage of this course, and the left column shows which of the four ideas carries it. The AI era adds a new kind of actor in the fourth layer — software that holds a wallet — without changing the layers below.</figcaption>
</figure>

| Building block | What it does | Size, as of Sept 2026 | Strongest evidence | Main caveat |
|---|---|---|---|---|
| Internet dollars | settle payments and trades 24/7 | stablecoins about $311.6B; USDT 59.0%, USDC 24.5% | GENIUS Act (July 2025); stablecoin chains live (Tempo, Arc) | raw volume counts trading and bots; two issuers hold 83.5% and can freeze |
| Tokenized assets | funds, stocks, credit as tokens | about $38B (RWA.xyz) or $119.4B (The Block) — different scopes | BlackRock, Franklin, Circle funds; SEC innovation exemption (Sept 17, 2026) | tokenized stocks only $2.27B; some tokens cannot leave the issuer's platform (“represented” assets) |
| Machine customers | agents paying per request | x402.org self-reports 75.41M transactions and $24.24M in 30 days | x402 Foundation with 40 members (July 2026) | an analysis found about half of observed traffic artificial |
| Information markets | prices for future events | Kalshi $37.17B + Polymarket $8.16B = $45.33B notional (Aug 2026) | markets on elections, sports, crypto | Kalshi is off-chain; sports contracts split the courts |
| Ownership and coordination | NFTs, DAOs, DePIN, personhood | NFT market cap about $2.05B (from about $17B); DePIN 40.9M devices | Uniswap fee switch: about $52.3M to holders in nine months | NFT closures; DePIN fees small next to emissions; low turnout |

Two readings of the same table are both correct. The optimist sees five working building blocks, all live, all composable on the same state. The skeptic sees one block at real scale (stablecoins), one growing fast from a small base (tokenized assets), and three whose headline numbers shrink sharply once you ask what they count.

### ② Take rates: what the old flow charges and what the new one does

The **take rate** is the share of every sale that intermediaries keep:

$$
\tau = \frac{\text{fees kept by intermediaries}}{\text{gross sales}}
$$

For a basket of \(a\) dollars, the three channels Remi compared charge

$$
\begin{aligned}
\tau_{\text{store}} &= s \\
\tau_{\text{card}}(a) &= 0.029 + \frac{0.30}{a} \\
\tau_{\text{chain}}(a) &= \frac{g}{a} + f_{\text{swap}} + u\,\rho
\end{aligned}
$$

where \(s\) is the store's commission (the headline 30%), \(0.029\) and \(0.30\) are a typical card rate and fixed fee, \(g\) is the gas per payment (about $0.001 for a USDC transfer on Base as of September 2026), \(f_{\text{swap}} = 0.003\) is the pool fee when a player swaps USDC into HBR to buy an item priced in HBR, \(u\) is the share of buyers who first need an on-ramp and \(\rho\) the on-ramp's fee (illustrative: \(u = 60\%\), \(\rho = 1\%\)).

> [!EXAMPLE] Harbor's $600,000 a year of item sales at a $25 average basket
> 24,000 payments. Store: \(0.30 \times 600{,}000 = \$180{,}000\). Card: \(\tau_{\text{card}}(25) = 0.029 + 0.012 = 4.1\%\), so \(\$24{,}600\). Chain: \(\tau_{\text{chain}}(25) = 0.00004 + 0.003 + 0.6 \times 0.01 = 0.904\%\), so \(\$5{,}424\), of which gas is only $24. Harbor keeps $420,000, $575,400 or $594,576.
> One twist: the 0.30% swap fee goes to the HBR/USDC pool's liquidity providers, and the DAO holds Remi's LP tokens, so part of that “fee” returns to Harbor's own treasury.

Two details change the picture. First, **the basket size matters for cards, not for chains**: the card's fixed 30 cents is 30% of a $1 item and 3,000% of a one-cent API call, while gas stays a tenth of a cent. That is why agent micropayments ([[agent-payments]]) exist only on the chain column. Second, **the chain column moves costs rather than deleting them**: the on-ramp, wallet support and fraud losses that a store absorbs now fall on the player or on Harbor. The main demo below the lesson lets you change every input and see all three channels at once.

### ③ Agents as economic actors

The AI era adds a new customer: software that holds a wallet. To act in an economy an agent needs six things, and each one is a lesson of this course:

1. **Money it can hold**: stablecoins ([[stablecoins]]).
2. **A way to pay per request**: x402 and EIP-3009 authorizations ([[agent-payments]]).
3. **Limits it cannot override**: smart accounts with spending policies and session keys ([[account-abstraction]]).
4. **Identity and reputation**: registries such as ERC-8004 (still a Draft).
5. **A human behind it, when that matters**: personhood credentials ([[proof-of-personhood]]).
6. **Work it can prove, and services to buy**: verifiable compute ([[verifiable-ai]]) and data networks ([[depin]]).

The budget arithmetic is simple and shows why chains fit:

$$
B_{\text{day}} = n \times p, \qquad F_{\text{card}} = n \times (0.029\,p + 0.30)
$$

where \(n\) is the number of paid calls a day, \(p\) the price per call, \(B_{\text{day}}\) the agent's daily spend and \(F_{\text{card}}\) what the same calls would cost in card fees alone. On a busy night the harbourmaster makes about 800 map-data calls at \(p = \$0.01\): \(B_{\text{day}} = \$8\), well inside its $20 daily budget ([[agent-payments]]), while \(F_{\text{card}} \approx 800 \times \$0.30029 \approx \$240.23\) of fees — thirty times the purchases.

> [!FACT] How big is the agent economy? It depends on who counts (as of September 2026)
> - **Self-reported:** x402.org showed about 75.41M transactions and $24.24M of volume in the 30 days to September 26, 2026 — an average of \(24.24\text{M} / 75.41\text{M} \approx \$0.32\) per payment.
> - **Measured:** an Artemis analysis found roughly half of observed x402 traffic artificial, and CoinDesk put typical activity at about 131,000 transactions and about $28,000 a day in March 2026.
> - **Plumbing:** the x402 Foundation became operational on July 14, 2026 with 40 members, including AWS, Circle, Cloudflare, Coinbase, Google, Mastercard, Stripe and Visa. ERC-8004 registries went live on mainnet on January 29, 2026, but about 539,000 “registered agents” are minted NFTs, not working agents.
> - **Competition:** card networks run their own agent programmes (Visa Intelligent Commerce, Mastercard Agent Pay), and Google's AP2 and OpenAI and Stripe's ACP work with cards as well as stablecoins.

The honest summary: the rails are real, open and cheap; the traffic is early, noisy and small next to card networks. Crypto's edge for agents is narrow and genuine — sub-cent payments, limits enforced by code, and global access without an account — and the sister course [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) goes deep on it.

### ④ Frictions, and how to count honestly

What stands between the map in ① and everyday use:

- **User experience.** Seed phrases, gas, chains and irreversible mistakes. Smart accounts with passkeys and paymasters ([[account-abstraction]]) remove much of it; many apps still don't use them.
- **Security.** More than $3.4B was stolen in 2025, with DPRK-linked groups responsible for about $2.02B of it (Chainalysis); key and infrastructure compromises, such as Bybit's roughly $1.5B, dominate.
- **Law.** The GENIUS Act became law in July 2025 but takes effect by January 18, 2027 at the latest and its rules were still proposals; the CLARITY market-structure bill failed Senate cloture on September 15, 2026. The next lesson, [[regulation]], maps it.
- **Concentration and control.** Two issuers hold 83.5% of stablecoins, and issuers can freeze: a US court order made Circle freeze Zama's confidential USDC wrapper for several days in May–June 2026. Some stablecoin chains launched with permissioned validator sets, and most L2s still have a single sequencer.
- **Speculation.** The AI-agent token category fell from $15.5B at the end of 2024 to about $4.3B (CoinGecko, September 2026); NFT market value fell about 88% from its peak.

The last friction is intellectual: **counting users**. Network value is often argued with Metcalfe's law, which says a network's value grows with the number of possible connections between its users:

$$
V_{\text{Metcalfe}} \propto n^{2}, \qquad V_{\text{OT}} \propto n \ln n
$$

where \(n\) is the number of active users, \(V_{\text{Metcalfe}}\) the classic claim, and \(V_{\text{OT}}\) the slower growth proposed by Odlyzko and Tilly, who argued that most possible connections are worth little.

> [!EXAMPLE] 5,000 players become 50,000 accounts
> Metcalfe: \((50{,}000 / 5{,}000)^2 = 100\times\) the value. Odlyzko–Tilly: \(\dfrac{50{,}000 \ln 50{,}000}{5{,}000 \ln 5{,}000} \approx 12.7\times\). And if half the new accounts are bots, the real \(n\) is 25,000: \(\dfrac{25{,}000 \ln 25{,}000}{5{,}000 \ln 5{,}000} \approx 5.9\times\). A pitch built on \(n^2\) and wallet counts overstates by a factor of about 17 here.

The general rule for every number in this lesson: **ask what it counts** — wallets or humans, registrations or active users, notional or fees, self-reported or measured — and when. Farcaster had about 3.35M registered IDs but about 250,000 monthly active users; ERC-8004's registered agents are NFTs; Humanity Protocol's sign-ups were mostly not verified. Proof of personhood ([[proof-of-personhood]]) is, among other things, an attempt to measure \(n\) honestly.

### ⑤ Scenarios for 2030, with evidence and counter-evidence

Nobody knows what the on-chain economy will look like in 2030, and this course makes no forecasts. What you can do is hold several **scenarios** — coherent stories of how things could go — and check each against dated evidence for and against it, plus a **signpost** that would tell you it is happening.

| Scenario | Evidence for (dated) | Evidence against (dated) | Signpost to watch |
|---|---|---|---|
| **Internet dollars**: stablecoins become the default for online settlement | about $311.6B supply; GENIUS law (July 2025); Visa's stablecoin settlement run rate about $7B a year (March 2026) | raw volume counts bots and trading; issuers can freeze; GENIUS rules still pending (Sept 2026) | payments volume measured without trading and bots |
| **Tokenized everything**: funds, stocks and credit move on public chains | about $38B tokenized RWAs, up more than 200% in a year (Aug 2026); SEC innovation exemption (Sept 17, 2026) | trackers disagree ($38B vs $119.4B); tokenized stocks $2.27B; permissioned tokens | secondary trading of tokenized assets on public chains |
| **Agents as customers**: software buys data, compute and services per call | x402 Foundation (July 2026); ERC-8004 on mainnet (Jan 2026) | measured x402 activity about $28,000 a day (March 2026); ERC-8004 still Draft | measured, not self-reported, agent payment volume |
| **Ownership economy**: users own items, networks and protocols | Uniswap fee switch paying holders; Hivemapper paying contributors in USDC | NFT value down about 88%; Farcaster sold to Neynar (Jan 2026); DePIN fees small | revenue from outside customers paid to users and holders |
| **Walled gardens absorb crypto**: platforms use stablecoins as plumbing and keep their cut | corporate chains (Base, Robinhood Chain, Tempo, Arc); PayPal's PYUSD | open standards (x402 at the Linux Foundation); DEX share of spot trading at a record 25.9% (Sept 2026) | whether payments stay inside a few apps or cross open wallets |

::demo[new-economy-scenarios]

> [!KEY] Scenarios are not predictions
> Several of these can be true at once — stablecoins may win as plumbing *inside* walled gardens, for example. The value of the exercise is the signposts: they tell you which evidence to look for, and they keep a strong opinion honest when the evidence changes.

### ⑥ Harbor as a microcosm

Harbor has walked through the whole course, and its final shape shows where the four ideas meet:

- **① State.** HBR, Harbor Boats, the HBR/USDC pool, the DAO's votes, the Cup market's shares and the used nullifiers are all entries in one shared state on Base.
- **② Verification.** Sam can check a payment without trusting a bank; players check the airdrop against one Merkle root; the Cup checks one-human-one-entry with a zero-knowledge proof; the harbourmaster's data provider can be checked by what it delivers.
- **③ Ownership.** Players hold their boats and tokens with their own keys; the treasury sits behind a timelock; the agent's wallet has limits it cannot change.
- **④ Incentives.** Token rewards, liquidity fees, royalties, quadratic grants, the Cup market and the Harbor Winds sensors are all prices that invite someone to act — and Mallory reads every one of them.

What stays off-chain is just as important: game servers, matchmaking, anti-cheat, art, customer support, the company's legal duties, and the decision of what to build next.

> [!REMI] Harbor's one-page economy
> In: $600,000 a year of item sales (illustrative), mostly in USDC on Base at about 1% all-in instead of 30%; $120,000 of marketplace fees, half of which buys back and burns HBR ([[value-accrual]]); 5% royalties on boat resales to the DAO. Out: community rewards to players, a capped Harbor Winds budget, $0.01 per map-data call for the harbourmaster, prizes for the Cup. Held: the treasury's HBR, 100,000 USDC partly in tokenized T-bills. Guarded: a multisig and timelock, a guardian with a sunset, a personhood gate on rewards. Unknown: which laws apply where — the next lesson's question.

## @analogy
Think of a harbor town whose shops all used to rent space in one landlord's covered market. The landlord took 30% of every sale, kept the only ledger, decided who could open a stall and could close any stall at will — but also brought the crowds, kept the lights on and refunded unhappy customers. Then the town paved a public square with a ledger carved in stone at its center. Anyone can set up a stall, every payment is recorded for all to see, and the square charges a small toll per cart. Delivery robots start shopping there too, paying a copper coin per errand. Neighbors form guilds that own the square's lamps (DePIN) and hold a shared strongbox (the DAO); a bookmaker's board prices tomorrow's regatta (the prediction market); and to stop one merchant sending 400 puppets to the free-sample stall, every resident receives a single token at the town gate (personhood).

Where the analogy breaks: the square has no night watch — lose your key and nobody opens your box, and its thieves are unusually skilled. The covered market still has most of the customers, because people know it and it refunds bad purchases. The kingdom is still writing the square's laws. And the square is not in one town: it is the same stone ledger in every town at once, open all night.

## @misconceptions
- **“Crypto removes the middleman, so everything gets 30% cheaper.”** — It removes the cost of the ledger and of moving money (about $0.001 per payment on Base); the costs of distribution, support, refunds and getting dollars on-chain remain, and someone still charges for them.
- **“AI agents are already a big on-chain economy.”** — The plumbing is live, but measured x402 activity was about $28,000 a day in March 2026, about half of observed traffic looked artificial, and ERC-8004 is still a Draft.
- **“$311.6B of stablecoins means $311.6B of payments.”** — Supply is not payments; most on-chain stablecoin volume settles trading and DeFi, and raw volume counts bots and internal transfers.
- **“Network value grows with the square of its users.”** — Metcalfe's \(n^2\) overstates growth (\(n \ln n\) is a common correction), and counting wallets or registrations inflates \(n\) itself.
- **“The 2030 scenarios in this lesson are predictions.”** — They are structured hypotheses with dated evidence both ways; the signposts are what to watch.

## @takeaways
- The on-chain economy is five building blocks on shared, verifiable state: internet dollars, tokenized assets, machine customers, information markets, and tools for ownership and coordination.
- Take rates fall from a platform's 30% to about 1% for Harbor (mostly on-ramp costs) — but the platform's cut also paid for distribution, refunds and trust, which do not disappear.
- Agents need money, per-call payments, hard limits, identity, a human behind them and verifiable services; the rails exist, and measured volumes are still small (September 2026).
- The frictions are user experience, security, law, concentration and speculation; read every number with its date, its source and whether it counts humans or accounts.
- Scenarios for 2030 are bets with evidence on both sides; Harbor is the course in miniature, with all four ideas in one design.

## @quiz
1. Sam pays Harbor 25 USDC on Base. Which fee is closest to what the network charges for the transfer itself (as of September 2026)?
   - [ ] $7.50
   - [ ] $1.025
   - [x] About $0.001
   - [ ] About $0.25
   > A USDC transfer on Base cost about a tenth of a cent in September 2026. $7.50 is the store's 30%, $1.025 the card fee, and $0.25 an illustrative 1% on-ramp fee paid before the transfer.
2. The on-chain route costs Harbor about 1% and the store route 30%. Why can the store still win?
   - [x] It bundles distribution, one-tap payments, refunds and trust that the on-chain route does not provide by itself
   - [ ] Blockchains cannot process a $25 payment
   - [ ] Stablecoin payments are illegal in most countries
   - [ ] Gas on Base costs more than 30% of a $25 sale
   > The take rate is the price of a bundle. Crypto competes on the ledger and payments part of it; discovery, refunds and convenience still cost money, and most players don't hold stablecoins yet.
3. x402.org self-reported about 75.41M transactions and $24.24M in 30 days. What is the average payment, and what caveat applies?
   - [ ] About $3.20, and the figures are audited
   - [x] About $0.32, but the figures are self-reported and an independent analysis found about half of observed traffic artificial
   - [ ] About $0.32, measured independently by Artemis
   - [ ] About $24.24, one payment per agent
   > \(24.24\text{M} / 75.41\text{M} \approx \$0.32\). Self-reported and measured figures differ widely; always say which one you quote, and when.
4. A network grows from 5,000 to 50,000 accounts. Metcalfe's \(n^2\) says 100× the value. What does \(n \ln n\) give, and why does it matter?
   - [ ] 10×, because value grows linearly
   - [ ] 100×, the two rules agree
   - [ ] 1,000×, because of network effects
   - [x] About 12.7×; claims built on \(n^2\) overstate, and if many new accounts are bots even 12.7× is too high
   > \(\dfrac{50{,}000 \ln 50{,}000}{5{,}000 \ln 5{,}000} \approx 12.7\). With half the new accounts being bots the real growth is about 5.9×.
5. What best describes the lesson's 2030 scenarios?
   - [ ] Forecasts derived from the fact sheets
   - [ ] The course's recommendations for what to build
   - [x] Structured hypotheses with dated evidence for and against, plus signposts to watch
   - [ ] Price targets for the related tokens
   > The course makes no forecasts. Several scenarios can be true at once; the signposts tell you which evidence would move your view.
6. Which part of Harbor stays off-chain even in the new economy?
   - [ ] Item payments in USDC
   - [ ] Ownership of Harbor Boats
   - [ ] The DAO's treasury votes
   - [x] Game servers, matchmaking and anti-cheat
   > Payments, ownership and governance moved onto the shared state. Real-time gameplay, servers and anti-cheat need speed and secrecy that a public chain cannot give, so they stay with the studio.

## @further
- [DefiLlama stablecoins dashboard](https://defillama.com/stablecoins) — supply by issuer and chain; always note the date.
- [RWA.xyz: distributed vs represented assets](https://docs.rwa.xyz/frameworks/tokenization-type) — why tokenization trackers disagree.
- [x402 specification V2](https://github.com/x402-foundation/x402/blob/main/specs/x402-specification-v2.md) — the payment layer agents use.
- [EIP-8004: Trustless Agents (Draft)](https://eips.ethereum.org/EIPS/eip-8004) — agent identity, reputation and validation registries, with the spec's own Sybil warning.
- [Metcalfe's law (Wikipedia)](https://en.wikipedia.org/wiki/Metcalfe%27s_law) — the claim and its critiques, including \(n \log n\).
- [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) — the sister course on agents, x402, agent wallets and verifiable AI.
- [New Finance Path](https://evidex-cloud.github.io/droplet-labs-finance-path/) — the sister course on how this connects to macro, TradFi and institutions.

## @next
Every building block in this lesson runs into the same question sooner or later: which laws apply? Stablecoin rules, securities tests, prediction-market court fights and anti-money-laundering duties decide what Harbor may launch, and where. [[regulation]] maps them as of September 2026.
