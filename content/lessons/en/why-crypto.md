---
id: why-crypto
prereqs: what-is-blockchain
demo: why-crypto
---

# Why Crypto: Ownership Without a Middleman

## @hook
Sam pays $25 for Harbor's early-access pass. By card, about $1.03 goes to fees, Remi waits days for the money, and Sam can dispute the charge for months. As USDC on Base, the fee is about a tenth of a cent, the payment settles in seconds, and nobody can reverse it. That last property is both the point and the danger.

## @bridge
[[what-is-blockchain]] showed what a blockchain is: one shared state that thousands of machines re-check, at great cost. This lesson asks what that cost buys, and what it costs you in return. It builds Idea ③ — ownership: keys, not institutions, decide who can move what — and Idea ④ — incentives: who gets paid, who can block a payment, and who profits from your mistakes.

## @intuition

> [!REMI] Selling the first pass
> Remi's first plan was a card checkout. The payment processor quoted 2.9% plus 30 cents per charge, a hold of a few days before funds arrive, and the right of any buyer to dispute a charge long after the pass has been used. It also listed countries it would not serve. The second plan: accept **USDC on Base**. Sam, who already holds USDC, pays 25 USDC from a wallet. Remi sees it arrive within seconds, on a Sunday night, with no processor in between and no way for anyone to claw it back.

What changed between the two plans is **who stands in the middle**. A card payment passes through several companies, and each of them can see it, block it or reverse it. An on-chain payment passes through public software that anyone can run, and the only party that can authorize it is the holder of Sam's key.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="A card payment passes through four companies that can block, reverse and see it; a USDC payment on Base passes through public software">
<defs><marker id="why-crypto-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="20" class="fx-t-b">Card payment: four companies in the middle</text>
<rect x="20" y="32" width="95" height="34" rx="8" class="fx-hl"/><text x="67" y="54" text-anchor="middle" class="fx-t">Sam</text>
<rect x="133" y="32" width="95" height="34" rx="8" class="fx-box2"/><text x="180" y="54" text-anchor="middle" class="fx-t-sm">Sam's bank</text>
<rect x="246" y="32" width="95" height="34" rx="8" class="fx-box2"/><text x="293" y="54" text-anchor="middle" class="fx-t-sm">card network</text>
<rect x="359" y="32" width="95" height="34" rx="8" class="fx-box2"/><text x="406" y="54" text-anchor="middle" class="fx-t-sm">processor</text>
<rect x="472" y="32" width="95" height="34" rx="8" class="fx-box2"/><text x="519" y="54" text-anchor="middle" class="fx-t-sm">Remi's bank</text>
<rect x="585" y="32" width="95" height="34" rx="8" class="fx-hl"/><text x="632" y="54" text-anchor="middle" class="fx-t">Remi</text>
<line x1="115" y1="49" x2="131" y2="49" class="fx-line" marker-end="url(#why-crypto-ah)"/>
<line x1="228" y1="49" x2="244" y2="49" class="fx-line" marker-end="url(#why-crypto-ah)"/>
<line x1="341" y1="49" x2="357" y2="49" class="fx-line" marker-end="url(#why-crypto-ah)"/>
<line x1="454" y1="49" x2="470" y2="49" class="fx-line" marker-end="url(#why-crypto-ah)"/>
<line x1="567" y1="49" x2="583" y2="49" class="fx-line" marker-end="url(#why-crypto-ah)"/>
<text x="180" y="86" text-anchor="middle" class="fx-t-bad">can block</text><text x="180" y="102" text-anchor="middle" class="fx-t-bad">can reverse</text><text x="180" y="118" text-anchor="middle" class="fx-t-bad">sees it</text>
<text x="293" y="86" text-anchor="middle" class="fx-t-bad">can block</text><text x="293" y="102" text-anchor="middle" class="fx-t-bad">runs disputes</text><text x="293" y="118" text-anchor="middle" class="fx-t-bad">sees it</text>
<text x="406" y="86" text-anchor="middle" class="fx-t-bad">can block</text><text x="406" y="102" text-anchor="middle" class="fx-t-bad">holds funds</text><text x="406" y="118" text-anchor="middle" class="fx-t-bad">sees it</text>
<text x="519" y="86" text-anchor="middle" class="fx-t-bad">can freeze</text><text x="519" y="102" text-anchor="middle" class="fx-t-bad">can reverse</text><text x="519" y="118" text-anchor="middle" class="fx-t-bad">sees it</text>
<text x="350" y="140" text-anchor="middle" class="fx-t-sm">fee ≈ 2.9% + $0.30 · funds arrive in days · disputes months later</text>
<line x1="20" y1="156" x2="680" y2="156" class="fx-line-muted fx-dash"/>
<text x="20" y="180" class="fx-t-b">USDC on Base: public software in the middle</text>
<rect x="20" y="192" width="110" height="34" rx="8" class="fx-hl"/><text x="75" y="214" text-anchor="middle" class="fx-t-sm">Sam's wallet</text>
<rect x="200" y="192" width="130" height="34" rx="8" class="fx-box"/><text x="265" y="214" text-anchor="middle" class="fx-t-sm">Base sequencer</text>
<rect x="400" y="192" width="130" height="34" rx="8" class="fx-box"/><text x="465" y="214" text-anchor="middle" class="fx-t-sm">USDC contract</text>
<rect x="570" y="192" width="110" height="34" rx="8" class="fx-hl"/><text x="625" y="214" text-anchor="middle" class="fx-t-sm">Remi's wallet</text>
<line x1="130" y1="209" x2="198" y2="209" class="fx-line-ok" marker-end="url(#why-crypto-ah)"/>
<text x="164" y="196" text-anchor="middle" class="fx-t-ok">signed</text>
<line x1="330" y1="209" x2="398" y2="209" class="fx-line-ok" marker-end="url(#why-crypto-ah)"/>
<line x1="530" y1="209" x2="568" y2="209" class="fx-line-ok" marker-end="url(#why-crypto-ah)"/>
<text x="265" y="246" text-anchor="middle" class="fx-t-sm">can delay, not reverse</text>
<text x="465" y="246" text-anchor="middle" class="fx-t-sm">issuer can freeze USDC</text>
<text x="350" y="282" text-anchor="middle" class="fx-t-ok">fee ≈ $0.001 · final in seconds · everyone can see it · nobody can reverse it</text>
</svg>
<figcaption>Figure 1 · Who can block, reverse or see Sam's payment. With a card, four companies can each stop or undo it, and they charge for that service. On Base, the sequencer can delay a transaction (users can force it through Ethereum within hours), Circle can freeze USDC at an address, and everyone can read it, but no one can reverse a confirmed transfer.</figcaption>
</figure>

From that one difference follow the properties people mean when they say “why crypto”. One sentence and one example each:

1. **Bearer ownership.** Whoever holds the key controls the asset, like cash in a pocket. Sam's USDC moves only with Sam's signature; there is no account for a bank to close.
2. **Open access.** Anyone with an internet connection can hold and receive. Remi needs no merchant account and no bank in Sam's country.
3. **Censorship resistance.** No single company can stop a valid transaction from eventually being included. It can be delayed or refused by one operator, but not by all of them.
4. **Credible neutrality.** The rules are public and the same for everyone, and changing them to favor one person would be visible to all.
5. **Always-on, global settlement.** Base produces a block every 2 seconds, on weekends and holidays too. There are no banking hours and no cut-off times.
6. **Programmable money.** A payment can carry rules, such as “release the 25 USDC only when the pass is delivered”, and contracts can call one another like building blocks.
7. **Transparency.** Anyone can audit the flows: for example, a game treasury's every movement. That is also a privacy cost, because anyone who knows Sam's address can read Sam's history.

Each of these comes with a price. The same property that stops a bank from reversing a payment also stops *anyone* from reversing a mistake or a theft. Whoever holds the key controls the money, so losing the key loses the money. Openness lets Mallory in as easily as Sam.

> [!THINK] Mallory tricks Sam into paying 25 USDC to a look-alike address. Who can Sam call to get the money back?
> Predict before you open the answer.
> ---
> Nobody can reverse the transfer. There is no chargeback on Base and Remi has no power over it. The only lever is outside the chain: Circle, which issues USDC, can freeze the tokens at Mallory's address, but typically acts on a lawful order and only if Mallory hasn't moved them yet. Had Sam paid in ETH, there would be no issuer at all. This is the flip side of bearer ownership, and why [[staying-safe]] comes so early in the course.

Drag the payment size and compare the three ways Sam could pay Remi from another country:

::demo[why-crypto-cost]

We'll take it in six parts:

- ① Ownership by keys: bearer assets and their limits
- ② The payment arithmetic: card, wire and stablecoin
- ③ Open, neutral and hard to censor, and where that stops
- ④ The honest costs
- ⑤ Do you need a blockchain? A decision test
- ⑥ State of play: what is used at scale, and what stayed hype (September 2026)

## @mechanics

### ① Ownership by keys: bearer assets and their limits

On a chain, an account is not a contract with an institution; it is a key pair. The **private key** is a secret number, and the address is derived from its public counterpart ([[wallets-keys]]). The rules \(\Upsilon\) accept a transaction if it carries a valid signature from the key that controls the sending address. They do not ask who you are, where you live or whether your bank approves. That is what **bearer asset** means: control follows possession of the key, as control of a banknote follows possession of the paper.

The slogan “not your keys, not your coins” captures half of the story. Assets on an exchange are entries in the exchange's own database, a promise it may or may not keep ([[custody]] tells the stories of Mt. Gox and FTX). But even with your own keys, what you hold depends on the asset:

| What you hold | Who can move it | Who can freeze it | Who can reverse a transfer |
|---|---|---|---|
| ETH in your own wallet | only your key | no one | no one |
| USDC in your own wallet | only your key | Circle, the issuer, via its blocklist | no one |
| USDC on an exchange | the exchange | the exchange, and Circle | the exchange (it is their ledger) |
| Dollars in a bank account | the bank, on your instruction | the bank, courts | the bank; card networks via chargebacks |

A stablecoin is a hybrid: a bearer token that moves like ETH, backed by an issuer's promise to redeem it for a dollar. The issuer keeps a freeze switch, and US law now requires one: the GENIUS Act (signed July 18, 2025) obliges payment-stablecoin issuers to be able to freeze and burn tokens and to follow lawful orders. The switch is used. The T3 Financial Crime Unit, formed by TRON, Tether and TRM Labs, had frozen more than $450M of USDT by May 2026. Whether that is a feature (stolen funds can be stopped) or a flaw (a company can stop you) depends on who you ask. You will meet this debate again in [[stablecoins]] and [[regulation]].

### ② The payment arithmetic: card, wire and stablecoin

A card fee has a percentage part and a fixed part:

$$
f_{\text{card}}(a) = 0.029\,a + 0.30, \qquad s(a) = \frac{f(a)}{a}
$$

where \(a\) is the payment in dollars, \(f(a)\) the fee in dollars and \(s(a)\) the **fee share**, the fraction of the payment lost to fees. The 2.9% + $0.30 schedule is a common online card price; real rates vary by processor, country and card type.

> [!EXAMPLE] Sam's $25 pass, three ways
> - **Card:** \(f = 0.029 \times 25 + 0.30 = 0.725 + 0.30 = \$1.025\), so \(s = 1.025 / 25 = 4.1\%\). Remi receives about $23.98, days later.
> - **USDC on Base:** a token transfer uses roughly 40,000–60,000 gas, and at Base's gas prices in late September 2026 that cost about $0.0007–0.001. With \(f \approx \$0.001\), \(s = 0.001 / 25 = 0.004\%\), about a thousand times smaller than the card's share.
> - **International bank wire:** banks usually charge a fixed fee in the tens of dollars (the exact amount varies by bank and country), plus a currency spread. For a $25 payment that fee is larger than the pass itself.
>
> Card against stablecoin, for the same $25:
> $$
> \frac{s_{\text{card}}(25)}{s_{\text{USDC}}(25)} = \frac{1.025 / 25}{0.001 / 25} = \frac{1.025}{0.001} \approx 1{,}000
> $$
> The amount cancels out: for any payment size, the ratio of the two shares is simply the ratio of the two fees.
>
> At $1, the card takes \((0.029 + 0.30) / 1 = 32.9\%\). At $1,000 it takes \(29.30 / 1{,}000 = 2.93\%\). The fixed part is what kills small payments, which is why Harbor's in-game purchases of a few dollars are hard to sell by card.

Two honest footnotes. First, the Base figure depends on quiet conditions: on Ethereum's main chain the same transfer costs roughly one to a few cents today, but L1 fees were 100 to 1,000 times higher in the 2021 and 2024 peaks, and L2 fees can spike too. Second, Sam must hold a little ETH on Base to pay for gas, a hurdle a card never has; wallets that let someone else pay the fee are the subject of [[account-abstraction]].

The card fee is not pure profit. It pays for **fraud protection, chargebacks, credit, customer support and a network of banks** that will undo mistakes. A signed stablecoin transfer drops all of that, and that is exactly why it can be cheap. Who wants which trade depends on the payment: a $25 pass between friends, a $5 in-game item for a stranger, and a $2,000 laptop from an unknown shop are three different cases.

### ③ Open, neutral and hard to censor, and where that stops

**Open access.** No one issues you permission to hold ETH or USDC, and no one can close your address. Compare a payment processor, which can decline a merchant, a product category or a country, and must under its own rules.

**Censorship resistance** means no single party can stop a valid transaction forever, not that no one can slow it down. On Ethereum L1, a block builder can leave Sam's transaction out of one block, but it cannot stop the next builder from including it; how the protocol guarantees inclusion is part of [[tx-lifecycle]]. On Base, a single sequencer run by Coinbase orders transactions. It could delay Sam, but Sam can force a transaction into Base through Ethereum itself, with a delay of up to 12 hours (L2BEAT, September 2026). “Hard to censor” here means “hard to censor for long”.

**Credible neutrality** is about the rules. Everyone can read them, they apply to Remi, Sam and Mallory alike, and changing them for one party would be visible and would need broad agreement. That neutrality is what lets strangers build on the same system without trusting each other.

**Where it stops:**

- **Issuers freeze.** Stablecoins can be frozen at an address, as §① showed.
- **Companies comply.** Front ends, wallets and exchanges are companies, and they block users, countries and addresses when the law or their own policies require it.
- **Validators can coordinate.** The Cronos rollback reported in August 2026 showed that a small validator set can reverse history when it chooses to.

**Programmable, composable money.** Remi can go beyond “pay and hope”: an **escrow contract** can hold Sam's 25 USDC and release it only when the pass is issued, with the rules visible to both. Contracts can also call other contracts in one transaction, so a payment can be swapped, lent or split automatically. [[smart-contracts]] builds the Harbor escrow.

**Transparency cuts both ways.** Harbor's future treasury can be audited by every player, which builds trust. But Sam's purchases are public too, and anyone who links Sam's address to Sam's name can read everything Sam ever did with it. [[privacy-problem]] takes that seriously.

### ④ The honest costs

> [!WARN] What you give up with the middleman
> - **Irreversibility.** A payment to the wrong address is gone. “Address poisoning”, where attackers plant look-alike addresses in your history, counted about 270 million attempts against 17 million victims on Ethereum and BNB Chain over two years (USENIX Security 2025).
> - **Key loss and theft.** Lose the seed phrase and the funds are lost; leak it and they are stolen. Even hardware fails: a firmware flaw in some Coldcard devices reportedly let attackers guess seeds and take about $130M in July 2026.
> - **Scams and hacks.** More than $3.4B was stolen in 2025 (Chainalysis), and Bybit alone lost about $1.5B in February 2025, the largest theft on record. Wallet-drainer phishing took about $494M in 2024 and about $84M in 2025 (Scam Sniffer).
> - **Volatility.** The TRUMP memecoin sat about 97% below its peak in September 2026. Stablecoins exist to remove price swings from payments, but they carry their own risks: Terra's UST collapsed in 2022, and USDC briefly traded at $0.8767 in March 2023 when a bank holding $3.3B of its reserves failed.
> - **Regulatory uncertainty.** The US stablecoin law (GENIUS, July 2025) takes effect by January 18, 2027 at the latest, with its rules still only proposed. The broader market-structure bill (CLARITY) failed a Senate cloture vote 49–50 on September 15, 2026. The EU's MiCA regulation has applied since December 2024, and its last transition period for existing crypto firms ended on July 1, 2026 at the latest.
> - **User experience.** Addresses of 42 characters, gas tokens, network choices and seed phrases are still harder than a card tap, although smart wallets are closing the gap.

**Energy** deserves its own paragraph because it is the most common objection. Proof-of-work chains such as Bitcoin secure themselves by burning electricity on purpose; that is the security model, not a bug ([[pow-pos]] explains why). Ethereum switched to proof of stake in the Merge on September 15, 2022, which cut its energy use by about 99.95%, and most newer chains use stake as well. So “crypto uses as much energy as a country” is a statement about proof of work, not about every blockchain.

### ⑤ Do you need a blockchain? A decision test

Redundancy costs money, openness invites attackers, and transparency costs privacy. So the first design question for any project is whether it needs a blockchain at all. Four questions settle most cases, adapted from Wüst and Gervais's 2018 paper “Do you need a Blockchain?”:

<figure>
<svg viewBox="0 0 680 400" role="img" aria-label="A decision tree: many writers, trusted operator, ownership or public audit, public data">
<defs><marker id="why-crypto-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="250" height="52" rx="8" class="fx-hl"/><text x="145" y="42" text-anchor="middle" class="fx-t-b">1 · Many writers?</text><text x="145" y="60" text-anchor="middle" class="fx-t-sm">several parties update shared state</text>
<rect x="20" y="112" width="250" height="52" rx="8" class="fx-hl"/><text x="145" y="134" text-anchor="middle" class="fx-t-b">2 · One trusted operator OK?</text><text x="145" y="152" text-anchor="middle" class="fx-t-sm">all would let one party run it</text>
<rect x="20" y="204" width="250" height="52" rx="8" class="fx-hl"/><text x="145" y="226" text-anchor="middle" class="fx-t-b">3 · Ownership or public audit?</text><text x="145" y="244" text-anchor="middle" class="fx-t-sm">users hold assets / anyone verifies</text>
<rect x="20" y="296" width="250" height="52" rx="8" class="fx-hl"/><text x="145" y="318" text-anchor="middle" class="fx-t-b">4 · Fine for data to be public?</text><text x="145" y="336" text-anchor="middle" class="fx-t-sm">everything on-chain is readable</text>
<rect x="420" y="20" width="240" height="52" rx="8" class="fx-box2"/><text x="540" y="42" text-anchor="middle" class="fx-t-b">Use a database</text><text x="540" y="60" text-anchor="middle" class="fx-t-sm">no blockchain needed</text>
<rect x="420" y="112" width="240" height="52" rx="8" class="fx-box2"/><text x="540" y="134" text-anchor="middle" class="fx-t-b">That operator's database</text><text x="540" y="152" text-anchor="middle" class="fx-t-sm">cheaper, faster, reversible</text>
<rect x="420" y="204" width="240" height="52" rx="8" class="fx-box2"/><text x="540" y="226" text-anchor="middle" class="fx-t-b">Shared DB or signed log</text><text x="540" y="244" text-anchor="middle" class="fx-t-sm">consortium or audit log</text>
<rect x="420" y="296" width="240" height="52" rx="8" class="fx-ok"/><text x="540" y="318" text-anchor="middle" class="fx-t-b">Public blockchain</text><text x="540" y="336" text-anchor="middle" class="fx-t-sm">e.g. stablecoins on an L2</text>
<rect x="160" y="362" width="340" height="32" rx="8" class="fx-gold"/><text x="330" y="383" text-anchor="middle" class="fx-t-sm">No → keep data off-chain; commit only a hash or proof</text>
<line x1="270" y1="46" x2="418" y2="46" class="fx-line-muted" marker-end="url(#why-crypto-ah2)"/><text x="344" y="40" text-anchor="middle" class="fx-t-sm">no</text>
<line x1="270" y1="138" x2="418" y2="138" class="fx-line-muted" marker-end="url(#why-crypto-ah2)"/><text x="344" y="132" text-anchor="middle" class="fx-t-sm">yes</text>
<line x1="270" y1="230" x2="418" y2="230" class="fx-line-muted" marker-end="url(#why-crypto-ah2)"/><text x="344" y="224" text-anchor="middle" class="fx-t-sm">no</text>
<line x1="270" y1="322" x2="418" y2="322" class="fx-line-ok" marker-end="url(#why-crypto-ah2)"/><text x="344" y="316" text-anchor="middle" class="fx-t-ok">yes</text>
<line x1="145" y1="72" x2="145" y2="110" class="fx-line" marker-end="url(#why-crypto-ah2)"/><text x="153" y="96" class="fx-t-sm">yes</text>
<line x1="145" y1="164" x2="145" y2="202" class="fx-line" marker-end="url(#why-crypto-ah2)"/><text x="153" y="188" class="fx-t-sm">no</text>
<line x1="145" y1="256" x2="145" y2="294" class="fx-line" marker-end="url(#why-crypto-ah2)"/><text x="153" y="280" class="fx-t-sm">yes</text>
<line x1="100" y1="348" x2="158" y2="376" class="fx-line-muted" marker-end="url(#why-crypto-ah2)"/>
</svg>
<figcaption>Figure 2 · A four-question test. A blockchain earns its cost only when several parties write shared state, no single operator is acceptable to all of them, users must own assets or anyone must be able to verify, and the data can be public. Failing the last question does not mean “no chain”: private data stays off-chain and only a hash or a zero-knowledge proof goes on it.</figcaption>
</figure>

Apply it to Harbor, as Remi did:

- **Payments from players in many countries: yes.** Many payers, no bank all of them share, and ownership of dollars that move without permission. Stablecoins on an L2 pass every question. Remi will still accept cards for players who prefer them.
- **Ownership of in-game boats: plausibly yes.** If players should be able to trade boats among themselves and keep them even if the studio closes, many parties write the ownership record and none wants the studio to hold the only copy. That becomes the Harbor Boats NFT collection in [[nft-standards]]. The honest caveat: what a boat *does* in the game is still decided by the studio's servers.
- **The leaderboard: no.** Only the game server writes scores, and players already trust the studio to run the game. A database is faster and cheaper. At most, Remi can publish the hash of the final standings so no one can quietly change them later.
- **Player data (emails, chat, ages): never on a public chain.** It is private and privacy laws require that it can be deleted. At most, a player proves “over 18” with a zero-knowledge proof in stage 17.

### ⑥ State of play: what is used at scale, and what stayed hype (September 2026)

> [!FACT] Real usage vs faded hype, as of September 2026
> **Used at scale**
> - **Stablecoins:** about $311.6B in circulation (DefiLlama, September 27, 2026), about 59% USDT and 24.5% USDC. Visa reported stablecoin settlement at an annualized run rate of about $7B (March 2026).
> - **Trading:** decentralized exchanges handled about $4.7T in 2025, and their spot volume reached a record 25.88% relative to centralized exchanges in September 2026 to date (The Block's DEX-to-CEX ratio).
> - **Lending:** about $55.2B deposited and $31.0B borrowed across on-chain lending markets (DefiLlama, September 27, 2026).
> - **Tokenized funds and other real-world assets:** about $38B per RWA.xyz, more than half of it tokenized money-market funds.
>
> **Stayed hype or faded**
> - **NFTs:** market capitalization fell from about $17B in early 2022 to about $2.05B (CoinGecko, September 27, 2026), and marketplaces from X2Y2 to Nifty Gateway closed.
> - **AI-agent tokens:** about $15.5B at the end of 2024, about $4.3B in September 2026.
> - **Crypto games:** many shut down, from Starbucks Odyssey (2024) to Pudgy Party (wound down in June 2026).

The pattern is clear enough to state plainly. The use that has survived every cycle so far is **dollars that move on public chains**, followed by trading and lending built on them. Much of the rest is still an experiment, a fashion or a bet. Harbor's plan follows the same order: first payments, then ownership, and only then the more speculative parts.

## @analogy
Think of a banknote you could send by email. Like cash, whoever holds it owns it: nobody can stop you handing it to a friend, nobody can reverse the handover, and if you drop your wallet in the sea, it is gone. A thief who takes it keeps it. Unlike cash, it crosses borders in seconds, at three in the morning, for a fraction of a cent, and it can carry instructions such as “only unlock when the boat is delivered”.

A card is the opposite trade. A bank stands between you and every payment. It charges for that position, can refuse or reverse what you do, and in exchange protects you from fraud and forgives your mistakes. Neither is simply better: one is ownership with responsibility, the other is service with a gatekeeper.

Where the analogy breaks: a paper banknote is private, while every transfer on a public chain is visible to anyone forever. A banknote cannot be frozen from a distance, but a stablecoin can be frozen at an address by its issuer. And cash can be lost only by losing the paper, while crypto can also be lost by leaking a secret: one careless signature can empty a wallet you never let out of your hands.

## @misconceptions
- **“Crypto payments are anonymous.”** — They are pseudonymous and public. Every transfer is visible to everyone forever, and once an address is linked to a name, its entire history is exposed.
- **“Sending crypto is free.”** — On an L2 like Base a transfer cost about a tenth of a cent in September 2026, but on Ethereum's main chain fees have been 100 to 1,000 times higher in busy periods, and you need the chain's gas token to pay at all.
- **“Nobody can ever freeze crypto.”** — No issuer can freeze native ETH or BTC, but USDC and USDT can be frozen at an address, and exchanges freeze accounts routinely.
- **“Putting something on a blockchain makes it better.”** — Most data, such as Harbor's leaderboard and player profiles, is better in a database. A blockchain pays off only when there are many writers, no acceptable single operator, and a real need for ownership or public verification.
- **“Crypto is only speculation.”** — Speculation is huge, but so is use: about $311.6B of stablecoins circulate as payment and settlement money. Both are true at once.
- **“Every blockchain uses as much energy as Bitcoin.”** — Proof of work does; proof of stake does not. Ethereum cut its energy use by about 99.95% in the Merge of September 2022.

## @takeaways
- Crypto's core offer is ownership by keys: a valid signature moves an asset, with no institution in between to block or reverse it.
- The same property removes the safety net: mistakes, thefts and lost keys are permanent, so the costs are real and measured in billions.
- Payment arithmetic: a card takes \(0.029a + 0.30\), which is 4.1% of a $25 pass, while a stablecoin transfer on an L2 costs about $0.001. The card fee pays for protection that on-chain transfers give up.
- Censorship resistance has limits: issuers freeze stablecoins, sequencers can delay, companies comply with law, and small validator sets can coordinate.
- Use a blockchain only when many parties write shared state, no single operator is acceptable, and ownership or public verification matters; otherwise use a database.

## @quiz
1. By mistake, Sam paid 25 USDC on Base to a look-alike address controlled by Mallory. Which statement is true?
   - [ ] Sam can file a chargeback with the Base network within 120 days
   - [ ] Remi can reverse it, because Remi was the intended recipient
   - [x] No one can reverse the transfer; at most, USDC's issuer could freeze the tokens at Mallory's address
   - [ ] The transfer fails automatically because the address was wrong
   > A confirmed on-chain transfer has no undo button, and the network cannot know what Sam “meant”. The only lever is off-chain: Circle can freeze USDC at an address, usually on a lawful order and only if the tokens have not moved. With ETH there would be no issuer to ask.
2. With the card fee \(f(a) = 0.029a + 0.30\), what share of a $10 payment goes to fees?
   - [ ] 2.9%
   - [ ] 0.3%
   - [x] About 5.9%
   - [ ] About 30%
   > \(f(10) = 0.29 + 0.30 = \$0.59\) and \(0.59 / 10 = 5.9\%\). The fixed 30 cents dominates small payments: at $1 the share is 32.9%, at $1,000 only 2.93%.
3. Which statement about censorship on Base, as of September 2026, is correct?
   - [x] Base's sequencer can delay Sam's transaction, but Sam can force it in through Ethereum within about 12 hours
   - [ ] Nobody can delay or block anything on Base
   - [ ] Base's sequencer can reverse Sam's payment after it is included
   - [ ] Only USDC transfers can be delayed on Base
   > One operator orders Base's transactions, so it can delay them, but the forced-inclusion path through Ethereum limits the delay (up to 12 hours per L2BEAT). No one can reverse an included transfer. Freezing USDC is a separate power held by the issuer.
4. Harbor's leaderboard is written only by the game server, and players already trust the studio to run the game. What does the four-question test recommend?
   - [ ] Put it on a public chain so nobody can change it
   - [x] A database: there is one writer and one trusted operator; at most, publish a hash of the final standings
   - [ ] Pay the winners in a stablecoin and store scores in the payment memo
   - [ ] Run a private blockchain among the studio's own servers
   > It stops at question 1: there is only one writer. Even with more writers, question 2 would stop it, because the players already accept the studio as operator. A blockchain would add cost and remove nothing the players actually worry about. Publishing a hash of the final results adds tamper evidence for almost no cost.
5. Which is the strongest evidence of large-scale use of blockchains that is not just speculation, as of September 2026?
   - [ ] The NFT market capitalization
   - [ ] The size of AI-agent token markets
   - [ ] The number of new memecoin launches
   - [x] About $311.6B of stablecoins circulating as payment and settlement money
   > NFTs fell from about $17B to about $2.05B and AI-agent tokens from about $15.5B to about $4.3B. Stablecoins are used to pay, settle and hold dollars, and they have grown through every cycle.
6. A card payment costs far more than a stablecoin transfer on an L2. What does the card fee mainly pay for?
   - [ ] Slower computers at the card networks
   - [x] Services that a stablecoin transfer gives up: fraud protection, chargebacks, credit and support
   - [ ] Government taxes that stablecoins avoid
   - [ ] Gas fees that the card network pays on a blockchain
   > The fee funds a system that can undo mistakes and absorb fraud. A signed on-chain transfer is final, which is why it can be cheap, and why buyers carry the risk themselves.

## @further
- [Do you need a Blockchain? (Wüst and Gervais, IACR ePrint 2017/375)](https://eprint.iacr.org/2017/375) — the decision tree this lesson adapts, with the reasoning behind each question.
- [Credible neutrality as a guiding principle (Vitalik Buterin)](https://nakamoto.com/credible-neutrality/) — what makes a mechanism fair enough for strangers to build on.
- [ethereum.org: Ethereum's energy consumption](https://ethereum.org/en/energy-consumption/) — the Merge's effect on energy use, with methodology.
- [GENIUS Act, Public Law 119-27](https://www.govinfo.gov/content/pkg/PLAW-119publ27/html/PLAW-119publ27.htm) — the US stablecoin law, including the freeze requirement.
- [DefiLlama: stablecoins](https://defillama.com/stablecoins) — live supply by coin and by chain.
- [Chainalysis: crypto theft in 2025](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — where the $3.4B figure comes from.

## @next
None of these trade-offs was designed on a whiteboard. Each was learned the hard way, one invention and one collapse at a time. [[crypto-history]] tells that story, from digital cash in the 1980s to the laws and hacks of 2026.
