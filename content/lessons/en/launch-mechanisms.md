---
id: launch-mechanisms
prereqs: airdrops, supply-emissions, deploy-token
demo: launch-mechanisms
---

# Launch Mechanisms: Token Sales, Bonding Curves & Memecoin Launchpads

## @hook
How does a token get its first price? In 2017 you sold it for ETH to anyone who sent some — EOS raised about $4 billion that way. Later, a pool's weights slid the price down until buyers bit. Since 2024 a curve on Solana has priced millions of new memecoins from their first trade, and about 85 SOL later a coin “graduates”. Harbor has to pick one — or none.

## @bridge
[[supply-emissions]] fixed HBR's calendar and [[airdrops]] handed 10% to 5,000 players; [[deploy-token]] put the contract on Base. The last piece of Stage 11 is the first trade: who sets the opening price, who gets tokens first, and who gets hurt. This lesson builds Idea ④ — incentives: every launch mechanism is an auction design, and bots, insiders and late buyers read its rules as carefully as the designer does. It touches Idea ③ — ownership — because the launch decides who owns the float on day one.

## @intuition
A new token has no price until someone trades it. Every launch mechanism answers the same five questions:

1. **Who may buy?** Anyone, an allowlist, verified customers of an exchange, or only people who already hold something.
2. **At what price?** Fixed in advance, discovered by bids, or set by a formula that rises as people buy.
3. **In what order?** First come, first served (which rewards bots), all at once (sealed bids), or continuously.
4. **How much each?** Caps per buyer, lotteries, or no limit.
5. **Where does the money go?** To the team, into a liquidity pool, or nowhere (tokens are given away).

The history of token launches is a history of changing the answers after the last answer was exploited. The DAO's 2016 crowdsale raised more than $150M in ETH from over 11,000 investors; a year later the SEC's DAO Report concluded that DAO tokens were securities. The 2017 **ICO** (initial coin offering) boom followed anyway: EOS's sale ran from June 2017 to June 2018 and raised about $4 billion (often quoted as $4.1B); China banned domestic ICOs on September 4, 2017. Exchanges then ran **IEOs** (the exchange vets the project, sells the tokens and lists them), DEX launchpads ran **IDOs**, and DeFi teams used **liquidity bootstrapping pools** and auctions. In 2024 a Solana site called pump.fun made launching a memecoin free and instant with a **bonding curve** — a formula that sets the price from how many tokens have been sold.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="A pump-style bonding curve from launch to graduation">
<line x1="70" y1="230" x2="630" y2="230" class="fx-axis"/><line x1="70" y1="230" x2="70" y2="24" class="fx-axis"/>
<line x1="70" y1="182.4" x2="610" y2="182.4" class="fx-grid"/><line x1="70" y1="134.8" x2="610" y2="134.8" class="fx-grid"/><line x1="70" y1="87.1" x2="610" y2="87.1" class="fx-grid"/><line x1="70" y1="39.5" x2="610" y2="39.5" class="fx-grid"/>
<text x="62" y="234" text-anchor="end" class="fx-t-sm">0</text><text x="62" y="186" text-anchor="end" class="fx-t-sm">1</text><text x="62" y="139" text-anchor="end" class="fx-t-sm">2</text><text x="62" y="91" text-anchor="end" class="fx-t-sm">3</text><text x="62" y="44" text-anchor="end" class="fx-t-sm">4</text>
<text x="20" y="130" text-anchor="middle" class="fx-t-sm" transform="rotate(-90 20 130)">price, 10⁻⁷ SOL per token</text>
<polygon points="70,230 70,216.7 97,215.6 124,214.5 151,213.2 178,211.7 205,210 232,208 259,205.8 286,203.2 313,200.1 340,196.5 367,192.2 394,187 421,180.7 448,172.8 475,163 502,150.3 529,133.7 556,111.2 583,79.9 596.5,59.4 610,34.3 610,230" class="fx-area-hl"/>
<polyline points="70,216.7 97,215.6 124,214.5 151,213.2 178,211.7 205,210 232,208 259,205.8 286,203.2 313,200.1 340,196.5 367,192.2 394,187 421,180.7 448,172.8 475,163 502,150.3 529,133.7 556,111.2 583,79.9 596.5,59.4 610,34.3" class="fx-line-hl"/>
<circle cx="205" cy="210" r="4" class="fx-fill-orange"/><circle cx="340" cy="196.5" r="4" class="fx-fill-orange"/><circle cx="475" cy="163" r="4" class="fx-fill-orange"/><circle cx="610" cy="34.3" r="5" class="fx-fill-green"/>
<text x="205" y="200" text-anchor="middle" class="fx-t-sm">25%: 6.8 SOL in</text>
<text x="340" y="186" text-anchor="middle" class="fx-t-sm">50%: 17.6 SOL</text>
<text x="470" y="152" text-anchor="end" class="fx-t-sm">75%: 37.3 SOL</text>
<text x="600" y="30" text-anchor="end" class="fx-t-ok">graduation: 85.0 SOL raised</text>
<text x="76" y="227" class="fx-t-sm">start: 2.8 × 10⁻⁸</text>
<text x="400" y="222" text-anchor="middle" class="fx-t-hl">shaded area = SOL paid in</text>
<text x="70" y="248" text-anchor="middle" class="fx-t-sm">0</text><text x="206" y="248" text-anchor="middle" class="fx-t-sm">200M</text><text x="342" y="248" text-anchor="middle" class="fx-t-sm">400M</text><text x="479" y="248" text-anchor="middle" class="fx-t-sm">600M</text><text x="610" y="248" text-anchor="middle" class="fx-t-sm">793.1M</text>
<text x="350" y="270" text-anchor="middle" class="fx-t-sm">tokens sold on the curve</text>
</svg>
<figcaption>Figure 1 · A pump.fun-style curve (virtual reserves 30 SOL and 1,073,000,000 tokens). The price starts near \(2.8 \times 10^{-8}\) SOL and rises ever faster; the area under the curve is the SOL buyers paid. A quarter of the tokens cost 6.8 SOL, the last quarter about 48 SOL. When all 793.1M curve tokens are sold, about 85 SOL has been raised and the coin graduates to an AMM pool.</figcaption>
</figure>

> [!THINK] On that curve, one buyer spends 1 SOL at the very first trade. Later, after a whale has bought 40 SOL worth, a second buyer spends 1 SOL. How many times more tokens does the first buyer get?
> Predict before you open the answer.
> ---
> About 5.5 times: 34.61M tokens at launch versus 6.30M after the whale. If the first buyer then sells everything, they receive about 5.04 SOL for their 1 SOL — and every one of those extra SOL came from buyers who arrived later. A bonding curve does not create value; it prices by order of arrival.

> [!REMI] Harbor's first price
> Remi rules out a public sale: selling HBR for money before most players own any would invite exactly the securities questions Harbor has avoided so far, and would put speculators ahead of players. Instead the 10% airdrop reaches players, and the 5% liquidity allocation — 5,000,000 HBR — is paired with 100,000 USDC in a constant-product pool. That pool *is* the launch: its reserves set the first price at \(100{,}000 / 5{,}000{,}000 = \$0.02\), an FDV of $2,000,000.

The simulator below the lesson lets you play every role on a launchpad curve: buy first, let a crowd and a whale arrive, sell into them, and watch the coin graduate.

We'll take it in five parts:

- ① Token sales: ICOs, IEOs, IDOs and the legal lesson
- ② Auctions: Dutch, batch, and liquidity bootstrapping pools
- ③ Bonding curves: price functions and the cost integral
- ④ Memecoin launchpads: pump.fun's virtual reserves and what followed
- ⑤ Harbor's choice and the state of play (2026)

## @mechanics

### ① Token sales

In a fixed-price sale, a contract (or an exchange) sells tokens at a price set in advance, up to a cap. If the price is below what the market will pay once trading opens, the difference goes to whoever gets in first:

$$
\text{left on the table} = (P_{\text{market}} - P_{\text{sale}}) \times Q
$$

where \(P_{\text{market}}\) is the price the token trades at when it opens, \(P_{\text{sale}}\) the sale price and \(Q\) the amount sold. Selling 5,000,000 HBR at $0.01 when the market clears at $0.02 hands \((0.02 - 0.01) \times 5{,}000{,}000 = \$50{,}000\) to the fastest buyers — which is why 2017's sales turned into races of bots and gas bids, and why later sales added caps, allowlists, lotteries and identity checks.

- **ICO**: anyone sends ETH to a sale contract and receives tokens at a fixed rate. Cheap to run, open to the world, and — as regulators concluded again and again — usually a securities offering when the money funded a team promising to build.
- **IEO** (initial exchange offering): an exchange picks the project, checks buyers' identities, runs the sale and lists the token. Trust moves from the team to the exchange.
- **IDO** (initial DEX offering): a launchpad on a decentralized exchange sells the token, often with lotteries or tiers for holders of the launchpad's own token, then seeds a pool.

The legal record is long. The SEC settled with Block.one over the EOS sale on September 30, 2019 for a **$24M** civil penalty. Telegram agreed on June 26, 2020 to return **$1.224B** to 171 buyers of its Grams and pay an **$18.5M** penalty. A court held in November 2022 that LBRY had offered its tokens as securities. Each case turned on the same facts: money raised, a team promising to build, and buyers expecting profit from that work ([[securities-law]]).

### ② Auctions: Dutch, batch and LBPs

An auction lets bids, not the team, set the price. In a **Dutch auction** the price starts high and falls on a schedule; bidders commit when it reaches the most they will pay; the sale ends when committed demand covers the supply. With a linear schedule from \(p_0\) to \(p_{\min}\) over time \(T\), and a uniform clearing price:

$$
p(t) = p_0 - (p_0 - p_{\min})\,\frac{t}{T}, \qquad p^{*} = \max\{\,p : D(p) \ge Q\,\}
$$

where \(D(p)\) is the total quantity bid at or above price \(p\) and \(Q\) the supply. Everyone who wins pays \(p^{*}\), even those who bid more — so no one gains by rushing, and bots lose their edge.

::demo[launch-mechanisms-dutch]

In the demo's illustrative sale of 5,000,000 HBR, the clock falls from $0.06 to $0.005 over an hour; demand covers the supply at \(p^{*} = \$0.022\), at minute 41.5, raising \(5{,}000{,}000 \times 0.022 = \$110{,}000\). Charging each winner their own bid would have raised $161,300 on paper — but bidders who know that would shade their bids down, which is why uniform pricing is the usual choice. A **batch auction** collects sealed bids during a window and clears them all at once at one price; the logic is the same without the clock.

A **liquidity bootstrapping pool (LBP)** is a descending-price auction built from an AMM. It uses a weighted pool (the Balancer design) whose weights shift over time. Its spot price is

$$
P = \frac{B_q / w_q}{B_b / w_b}
$$

where \(B_b\) and \(B_q\) are the pool's balances of the new token and the quote asset (USDC), and \(w_b\), \(w_q\) their weights (\(w_b + w_q = 1\)). With equal weights this is the familiar \(y/x\) of a constant-product pool ([[amm]]).

> [!EXAMPLE] An HBR LBP that Harbor didn't run
> Seed 5,000,000 HBR and 50,000 USDC with weights 80/20, shifting to 50/50 over three days. With no trades, the price slides:
> | Weights (HBR/USDC) | Spot price |
> |---|---|
> | 80/20 | \(\dfrac{50{,}000/0.2}{5{,}000{,}000/0.8} = \$0.040\) |
> | 70/30 | \(\$0.0233\) |
> | 60/40 | \(\$0.015\) |
> | 50/50 | \(\$0.010\) |
>
> Buyers wait until the price reaches what they think fair; a bot that buys in the first minute simply overpays. The team needs only 50,000 USDC of its own capital to start, far less than a 50/50 pool at $0.04 would require.

LBPs still raise money for a team, so they share the legal questions of any sale; and a well-funded buyer can still push the price around within the window.

### ③ Bonding curves

A **bonding curve** is a contract that always quotes a price, set by a formula of the supply \(s\) already sold: it mints (or releases) tokens to buyers and holds what they pay as a reserve. The cost of buying from \(s_0\) to \(s_1\) is the area under the price curve:

$$
C(s_0, s_1) = \int_{s_0}^{s_1} p(s)\,\mathrm{d}s
$$

For a **linear** curve \(p(s) = p_0 + m\,s\) and an **exponential** curve \(p(s) = a\,e^{b s}\):

$$
\begin{aligned}
C_{\text{lin}} &= p_0 (s_1 - s_0) + \tfrac{m}{2}\,(s_1^2 - s_0^2) \\
C_{\text{exp}} &= \tfrac{a}{b}\,\big(e^{b s_1} - e^{b s_0}\big)
\end{aligned}
$$

where \(p_0\) is the starting price, \(m\) the slope, and \(a, b\) the exponential's scale and growth rate. With \(p_0 = \$0.01\) and \(m = 10^{-8}\) dollars per token, the first million tokens cost \(\$15{,}000\) (average \(\$0.015\)) and the second million \(\$25{,}000\) (average \(\$0.025\)). An exponential curve with \(a = 0.01\) and \(b = 10^{-6}\) charges \(\$17{,}183\) for the first million and \(\$46{,}708\) for the second.

Because the reserve holds every payment, a curve can always buy tokens back along the same formula — a token that is never illiquid. But that liquidity is paid for by later buyers: whoever sells last sells at the lowest point, and anyone who sees a large buy coming can buy just before it. A curve prices the order of arrival; it does not add any value of its own.

### ④ Memecoin launchpads

pump.fun, launched on Solana on January 19, 2024, turned the bonding curve into a factory for memecoins: anyone can create a token in one click, with a fixed 1,000,000,000 supply split between the curve and a future pool. Its curve is a constant product on **virtual reserves** — reserves that exist only in the formula — starting at 30 SOL and 1,073,000,000 tokens:

$$
(v_S + \Delta S)(v_T - \Delta T) = k = 30 \times 1{,}073{,}000{,}000, \qquad p = \frac{v_S}{v_T}
$$

where \(v_S\) and \(v_T\) are the virtual SOL and token reserves, \(\Delta S\) the SOL a buyer pays and \(\Delta T\) the tokens they receive. Only 793,100,000 tokens are sold on the curve; the remaining 206,900,000 are held back for the pool the coin moves to later.

> [!EXAMPLE] Early buyer, whale, graduation
> - Start: \(p = 30 / 1{,}073{,}000{,}000 = 2.796 \times 10^{-8}\) SOL, a market cap of 27.96 SOL.
> - The first buyer pays 1 SOL: \(\Delta T = 1{,}073{,}000{,}000 - k/31 = 34{,}612{,}903\) tokens.
> - A whale pays 40 SOL: 585.0M tokens at an average of \(6.84 \times 10^{-8}\) SOL. Now 1 SOL buys only 6.30M.
> - The first buyer sells: 5.04 SOL back, a 5× gain, paid by the whale's overpayment.
> - Graduation: when the 793.1M curve tokens are gone, \(v_T = 279{,}900{,}000\), \(v_S = k / v_T = 115.005\), so 85.005 real SOL has been raised; the final price is \(4.109 \times 10^{-7}\) SOL and the market cap about 410.9 SOL (about $51,000 at an illustrative $125 per SOL).

At graduation anyone can call `migrate`, which moves the liquidity into the **PumpSwap** AMM and burns the LP tokens, so the pool cannot be withdrawn (before PumpSwap launched in March 2025, coins migrated to Raydium). The official program charges a 100 bps fee. In code, one buy is four lines (Rust, simplified; units are lamports and 6-decimal token units):

```rust
// simplified: a pump-style buy on virtual reserves (u128 math)
fn tokens_out(v_sol: u128, v_tok: u128, sol_in: u128) -> u128 {
    let k = v_sol * v_tok;                    // constant product
    let new_v_sol = v_sol + sol_in;
    let new_v_tok = (k + new_v_sol - 1) / new_v_sol; // round up
    v_tok - new_v_tok                         // tokens to the buyer
}
```

Launchpads made token creation almost free — more than 1M pump.fun tokens existed by July 2024 and more than 6M by January 2025 — and the results were mostly short-lived. Two 2025 episodes show the extremes, as reported in public sources:

- **TRUMP** (launched January 17, 2025, on Solana): 1B supply, 200M released at launch and 80% held by two affiliated companies, unlocking over three years. On a thin float it passed a $27B market cap within about a day. By mid-2026 it was about 97% below its peak; the *New York Times* reported (July 2026) that about 990,000 buyers had lost about $3.81B combined while affiliated entities earned about $636M.
- **LIBRA** (February 14, 2025): promoted by Argentina's president minutes after its creation, it rose to $5.20 (a market cap of about $4.6B) in roughly 40 minutes and fell about 85% within hours; investor losses were estimated at about $251M, and Argentina's Congress opened an investigation.

> [!WARN] What a launchpad does not protect you from
> The curve itself cannot be “rugged” — the reserve stays in the program until migration, and the pool's LP tokens are burned. But creators and insiders can buy in the first block through many wallets, hold a large share of the float, and sell into later buyers; promotion can be coordinated; and a coin with no rights has nothing but attention behind its price. The SEC's February 2025 staff statement said meme coins are generally not securities — which also means securities-law protections such as disclosure do not apply. Fraud law still does: a January 2025 class action in New York alleges pump.fun operated as an unregistered securities exchange (an allegation, not a ruling), and the UK's FCA warning led pump.fun to block UK users in December 2024.

### ⑤ Harbor's choice and the state of play (2026)

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Comparison of launch mechanisms against five criteria">
<text x="231" y="30" text-anchor="middle" class="fx-t-sm">price discovery</text><text x="325" y="30" text-anchor="middle" class="fx-t-sm">bot resistance</text><text x="419" y="30" text-anchor="middle" class="fx-t-sm">small buyers</text><text x="513" y="30" text-anchor="middle" class="fx-t-sm">raises money</text><text x="607" y="30" text-anchor="middle" class="fx-t-sm">legal exposure</text>
<text x="10" y="62" class="fx-t-b">Fixed-price sale</text>
<rect x="188" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="231" y="63" text-anchor="middle" class="fx-t">low</text><rect x="282" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="325" y="63" text-anchor="middle" class="fx-t">low</text><rect x="376" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="419" y="63" text-anchor="middle" class="fx-t">low</text><rect x="470" y="44" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="63" text-anchor="middle" class="fx-t">yes</text><rect x="564" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="63" text-anchor="middle" class="fx-t">high</text>
<text x="10" y="102" class="fx-t-b">Dutch / batch auction</text>
<rect x="188" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="231" y="103" text-anchor="middle" class="fx-t">high</text><rect x="282" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="325" y="103" text-anchor="middle" class="fx-t">high</text><rect x="376" y="84" width="86" height="28" rx="6" class="fx-gold"/><text x="419" y="103" text-anchor="middle" class="fx-t">medium</text><rect x="470" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="103" text-anchor="middle" class="fx-t">yes</text><rect x="564" y="84" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="103" text-anchor="middle" class="fx-t">high</text>
<text x="10" y="142" class="fx-t-b">LBP</text>
<rect x="188" y="124" width="86" height="28" rx="6" class="fx-ok"/><text x="231" y="143" text-anchor="middle" class="fx-t">high</text><rect x="282" y="124" width="86" height="28" rx="6" class="fx-gold"/><text x="325" y="143" text-anchor="middle" class="fx-t">medium</text><rect x="376" y="124" width="86" height="28" rx="6" class="fx-gold"/><text x="419" y="143" text-anchor="middle" class="fx-t">medium</text><rect x="470" y="124" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="143" text-anchor="middle" class="fx-t">yes</text><rect x="564" y="124" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="143" text-anchor="middle" class="fx-t">high</text>
<text x="10" y="182" class="fx-t-b">Bonding-curve launchpad</text>
<rect x="188" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="231" y="183" text-anchor="middle" class="fx-t">medium</text><rect x="282" y="164" width="86" height="28" rx="6" class="fx-bad"/><text x="325" y="183" text-anchor="middle" class="fx-t">low</text><rect x="376" y="164" width="86" height="28" rx="6" class="fx-bad"/><text x="419" y="183" text-anchor="middle" class="fx-t">low</text><rect x="470" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="513" y="183" text-anchor="middle" class="fx-t">small</text><rect x="564" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="607" y="183" text-anchor="middle" class="fx-t">fraud risk</text>
<text x="10" y="222" class="fx-t-b">Airdrop + pool (Harbor)</text>
<rect x="188" y="204" width="86" height="28" rx="6" class="fx-gold"/><text x="231" y="223" text-anchor="middle" class="fx-t">medium</text><rect x="282" y="204" width="86" height="28" rx="6" class="fx-gold"/><text x="325" y="223" text-anchor="middle" class="fx-t">medium</text><rect x="376" y="204" width="86" height="28" rx="6" class="fx-ok"/><text x="419" y="223" text-anchor="middle" class="fx-t">high</text><rect x="470" y="204" width="86" height="28" rx="6" class="fx-bad"/><text x="513" y="223" text-anchor="middle" class="fx-t">no</text><rect x="564" y="204" width="86" height="28" rx="6" class="fx-ok"/><text x="607" y="223" text-anchor="middle" class="fx-t">lower</text>
</svg>
<figcaption>Figure 2 · The course's assessment of five launch designs (green = good for that criterion, red = poor). No design wins every column: auctions discover prices best but are sales for money; an airdrop plus a pool raises nothing but puts tokens with users; launchpads are open to everyone but reward whoever is fastest.</figcaption>
</figure>

Harbor's launch, step by step: players claim the airdrop ([[airdrops]]); Remi seeds a constant-product pool on Base with 5,000,000 HBR (`0x81e2…DB18`) and 100,000 USDC (`0x8335…2913`) at a 0.30% fee, and the plan is to hand the LP tokens to the DAO so the liquidity is owned by the protocol ([[value-accrual]]); team and backer tokens stay in vesting contracts ([[supply-emissions]]); nobody is sold HBR with a promise. The pool then does the price discovery. When Sam buys with 1,000 USDC, Sam receives 49,357.90 HBR at an average of about $0.02026 — a 0.99% price impact; a 10,000 USDC buy has a 9.07% price impact, lifts the spot price about 21%, and is a target for sandwich bots ([[amm]], [[mev]]). A thin opening pool is the price of not selling tokens for money.

> [!FACT] State of play, September 2026
> - Token sales are back in curated forms: Coinbase reportedly launched a token-sales platform in late 2025, and MetaDAO's futarchy-governed raises reportedly totaled about $25.6M across 8 raises by late December 2025.
> - pump.fun sold its own PUMP token in July 2025 — reportedly about $600M in about 12 minutes in the public sale — and graduated coins now migrate to PumpSwap.
> - The SEC *proposed* “Regulation Crypto Assets” on August 18, 2026: exemptions for raising up to $5M over four years or $75M per twelve months, plus a safe harbor. It is a proposal only. In the EU, a public offer needs a MiCA crypto-asset white paper.
> - Memecoins totaled about $36.7B (CoinGecko, September 27, 2026).

## @analogy
Think of selling tickets to a concert that has never been held. A **fixed-price sale** puts 5,000 tickets online at $10 at noon; scalpers' bots buy most of them in seconds and resell at $20 — the $50,000 difference went to whoever was fastest. A **Dutch auction** starts the price at $60 and lowers it every minute; fans click when the price reaches what they'll pay, and when all tickets are spoken for, everyone pays the final price — nobody needed to be first. An **LBP** is the same falling price run by a vending machine that also buys tickets back. A **bonding curve** is a booth where each ticket costs a little more than the last: the first fans get seats for pennies and can resell them to latecomers at a profit. A **memecoin launchpad** is a street full of such booths, each selling tickets to a concert someone made up five minutes ago. And Harbor's approach is to give the first rows free to the people who have been rehearsing with the band for four seasons, then let a single box office set the price for everyone else.

Where the analogy breaks: a concert eventually happens, and a ticket gets you in; many tokens promise no event at all. Concert tickets are limited by the size of the hall, while a launchpad can print a new “concert” every second. And a ticket booth does not usually double as the only place to resell your ticket — on a bonding curve, it does.

## @misconceptions
- **“A fair launch means everyone pays the same price.”** — On a bonding curve the price depends on the order of arrival; the first block is usually taken by bots or insiders. Uniform-price auctions come closest to “everyone pays the same”.
- **“A bonding curve guarantees you can't lose because it always buys back.”** — It buys back at the current, lower point on the curve; early sellers are paid by later buyers, and the last holders take the loss.
- **“Graduated pump.fun coins trade on Raydium.”** — Since PumpSwap launched in March 2025 they migrate there, with the LP tokens burned.
- **“ICOs are illegal.”** — Selling tokens for money is not banned in itself, but most ICOs were found to be unregistered securities offerings; in 2026 the SEC proposed exemptions (not yet law) and the EU requires a white paper.
- **“A high launch FDV means a successful launch.”** — FDV multiplies a thin float's price by the whole supply; TRUMP passed a $27B market cap on a 20% float and later fell about 97%.

## @takeaways
- Every launch answers five questions: who may buy, at what price, in what order, how much, and where the money goes.
- Fixed-price sales leave \((P_{\text{market}} - P_{\text{sale}}) \times Q\) to the fastest buyers; uniform-price Dutch and batch auctions remove the race.
- An LBP is a descending-price auction built from a weighted pool: \(P = (B_q/w_q)/(B_b/w_b)\).
- A bonding curve's cost is the area under \(p(s)\); pump.fun's virtual-reserve curve raises about 85 SOL over 793.1M tokens before migrating to PumpSwap.
- Harbor launches with an airdrop plus a DAO-owned pool at $0.02 and no token sale — trading capital raised for broad ownership and lower legal exposure.

## @quiz
1. Why did fixed-price token sales in 2017 so often turn into races won by bots?
   - [ ] Because bots could mint tokens without paying
   - [ ] Because sale contracts only accepted transactions from exchanges
   - [ ] Because the sale price was usually above the market price
   - [x] Because the sale price was below what the market would pay, so being first captured the difference
   > The gap \((P_{\text{market}} - P_{\text{sale}}) \times Q\) goes to whoever buys first. Caps, allowlists, lotteries and auctions were all attempts to stop that race.
2. In a uniform-price Dutch auction, Fund A bids up to $0.045 and the auction clears at $0.022. What does Fund A pay per HBR?
   - [x] $0.022
   - [ ] $0.045
   - [ ] The average of the two, $0.0335
   - [ ] Nothing — only the lowest winning bidder pays
   > Every winner pays the clearing price \(p^{*}\). Because bidding high costs nothing extra, bidders can bid their true value and nobody gains by rushing.
3. An LBP holds 5,000,000 HBR and 50,000 USDC with weights 80/20 (HBR/USDC). What is its spot price?
   - [ ] $0.01
   - [ ] $0.0025
   - [x] $0.04
   - [ ] $0.25
   > \(P = (B_q/w_q)/(B_b/w_b) = (50{,}000/0.2)/(5{,}000{,}000/0.8) = 250{,}000/6{,}250{,}000 = \$0.04\). As weights move to 50/50, the price falls toward $0.01 unless buyers step in.
4. A pump.fun coin sells its 793.1M curve tokens and about 85 SOL has been raised. What happens next?
   - [ ] The creator withdraws the 85 SOL
   - [x] The liquidity migrates to a PumpSwap pool and the LP tokens are burned
   - [ ] The curve restarts at a higher price
   - [ ] The remaining 206.9M tokens are burned
   > Anyone can call `migrate`; the raised SOL and the tokens held back seed a PumpSwap AMM pool whose LP tokens are burned, so the liquidity cannot be pulled.
5. Why does Harbor launch with an airdrop and a DAO-owned pool instead of a public token sale?
   - [ ] Because pools always give a higher price than sales
   - [ ] Because airdrops are guaranteed not to be securities
   - [x] Because it puts tokens with players without selling HBR for money on profit expectations, at the cost of raising no capital and a thin opening pool
   - [ ] Because Base does not allow token sales
   > The trade-off is explicit: no money raised and a pool of 5M HBR / 100k USDC that large buys can move, in exchange for broad ownership and lower legal exposure. Nothing is guaranteed legally; this is not legal advice.

## @further
- [pump.fun program README](https://github.com/pump-fun/pump-public-docs/blob/main/docs/PUMP_PROGRAM_README.md) — the official curve parameters, fee and migration.
- [SEC: Block.one (EOS) settlement, 2019](https://www.sec.gov/news/press-release/2019-202) — the largest ICO and its $24M penalty.
- [SEC: Telegram to return $1.2 billion, 2020](https://www.sec.gov/news/press-release/2020-146) — a pre-launch sale unwound.
- [SEC: Regulation Crypto Assets proposal (August 2026)](https://www.sec.gov/newsroom/press-releases/2026-76-sec-proposes-new-regulation-crypto-assets) — proposed exemptions and safe harbor.
- [SEC staff statement on meme coins](https://www.sec.gov/newsroom/speeches-statements/staff-statement-meme-coins) — why memecoins fall outside securities law, and what that leaves.
- [Wikipedia: Initial coin offering](https://en.wikipedia.org/wiki/Initial_coin_offering) — the 2017 boom, bans and aftermath.

## @next
HBR now trades against USDC. But what exactly is that dollar on a blockchain, who stands behind it, and why does it stay at $1? [[stablecoins]] opens Stage 12.
