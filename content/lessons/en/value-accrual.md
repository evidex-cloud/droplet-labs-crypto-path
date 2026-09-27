---
id: value-accrual
prereqs: supply-emissions, staking-economics, gas-eip1559
demo: value-accrual
---

# Value Accrual: Fees, Buybacks & Burns

## @hook
A protocol can earn millions while its token receives nothing. Value reaches a token only through a pipe someone built: a burn, a buyback, a fee switch, a lock that pays. This lesson traces each pipe with real 2025–26 numbers — ETH's burn, Hyperliquid's buybacks, Uniswap's fee switch, Aerodrome's locks — and measures what actually flows through it.

## @bridge
[[supply-emissions]] showed how HBR's supply reaches the market; [[staking-economics]] showed how ETH issuance pays stakers; [[gas-eip1559]] showed the base fee being burned. This lesson is the other side of the ledger: the **sinks** that remove tokens and the **flows** that move revenue toward holders. It builds Idea ④ — incentives: a token's design decides who is paid for using, providing and holding, and every choice has someone on the other side.

## @intuition
Start with a number. Harbor's in-game marketplace, where players trade boats and sails, charges a small fee; say it earns **$120,000 a year** (an illustrative figure). The money arrives in USDC. Remi has four places to send it:

1. **Keep it in the DAO treasury** — runway for servers, prizes and grants. HBR holders own a vote over it, nothing more direct.
2. **Buy HBR in the pool and burn it** — the supply shrinks, so every remaining HBR is a larger slice of Harbor.
3. **Buy HBR and hold it in the treasury** — the same market purchase, but the tokens can be spent again later.
4. **Pay USDC to people who stake HBR** — cash in hand, but only for stakers.

None of these makes the marketplace earn more. They only decide **who** gets the $120,000 and in what form. And one thing can quietly undo all four: if the protocol pays stakers in **newly printed HBR**, the “yield” comes from diluting everyone else, not from revenue.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Value flow from users' fees to burns, buybacks, stakers and the treasury, with emissions as a leak">
<defs><marker id="value-accrual-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="122" width="110" height="36" rx="8" class="fx-box2"/><text x="75" y="145" text-anchor="middle" class="fx-t-b">Players</text>
<rect x="165" y="122" width="120" height="36" rx="8" class="fx-box"/><text x="225" y="145" text-anchor="middle" class="fx-t-b">Fees paid</text>
<rect x="165" y="30" width="120" height="36" rx="8" class="fx-box2"/><text x="225" y="53" text-anchor="middle" class="fx-t">LPs, lenders</text>
<rect x="320" y="122" width="150" height="36" rx="8" class="fx-hl"/><text x="395" y="145" text-anchor="middle" class="fx-t-b">Protocol revenue R</text>
<rect x="510" y="24" width="160" height="34" rx="8" class="fx-bad"/><text x="590" y="46" text-anchor="middle" class="fx-t-b">Burn: supply falls</text>
<rect x="510" y="84" width="160" height="34" rx="8" class="fx-btc"/><text x="590" y="106" text-anchor="middle" class="fx-t-b">Buyback: burn or hold</text>
<rect x="510" y="144" width="160" height="34" rx="8" class="fx-ok"/><text x="590" y="166" text-anchor="middle" class="fx-t-b">Stakers: real yield</text>
<rect x="510" y="204" width="160" height="34" rx="8" class="fx-blue"/><text x="590" y="226" text-anchor="middle" class="fx-t-b">DAO treasury</text>
<rect x="320" y="236" width="150" height="36" rx="8" class="fx-box"/><text x="395" y="259" text-anchor="middle" class="fx-t-b">New-token emissions</text>
<line x1="130" y1="140" x2="163" y2="140" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="225" y1="122" x2="225" y2="68" class="fx-line" marker-end="url(#value-accrual-ah)"/><text x="232" y="98" class="fx-t-sm">supply side</text>
<line x1="285" y1="140" x2="318" y2="140" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="470" y1="134" x2="508" y2="43" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="470" y1="137" x2="508" y2="101" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="470" y1="143" x2="508" y2="160" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="470" y1="146" x2="508" y2="218" class="fx-line" marker-end="url(#value-accrual-ah)"/>
<line x1="470" y1="250" x2="508" y2="172" class="fx-line-bad fx-dash" marker-end="url(#value-accrual-ah)"/>
<text x="395" y="292" text-anchor="middle" class="fx-t-bad">inflationary yield: dilutes every holder</text>
</svg>
<figcaption>Figure 1 · Where a protocol's money can go. Fees first pay the supply side (LPs, lenders); only the protocol's cut, \(R\), can reach token holders — through a burn, a buyback, a payout to stakers or the treasury. Emissions look like yield but are paid by everyone who holds and does not receive them.</figcaption>
</figure>

Two distinctions carry the whole lesson. **Fees are not revenue**: on Uniswap, for example, the swap fee goes to liquidity providers by default; token holders see only what a governance vote redirects. And **yield is not value**: a 25% staking APY paid in new tokens can leave a staker with a smaller share of the network than a year before, once the new supply is counted (you computed this in [[supply-emissions]]).

> [!THINK] Remi could burn $60,000 of HBR a year or pay $60,000 of USDC to stakers. Ignoring taxes and price effects, which leaves a patient long-term holder better off?
> Predict before you open the answer.
> ---
> In a frictionless world, neither: the same $60,000 leaves the protocol either way. A burn pays the holders who **sell** into the buyback and raises everyone else's share of the network; a payout hands cash to stakers, who could buy HBR with it themselves. This is the token version of the dividend-irrelevance result from corporate finance. The real differences are who receives the money (sellers vs stakers), tax treatment in each country, how easily the policy can be switched off, and how each design looks under securities law.

> [!REMI] Harbor's pipe
> Remi's proposal for the DAO's first vote: every week, half of the marketplace's USDC fees buy HBR from the HBR/USDC pool and burn it; the other half goes to the treasury. No staking rewards paid in new HBR at launch — community rewards already go to players who play. At the illustrative $0.02, $60,000 a year buys 3,000,000 HBR: 7.3% of the 41M circulating at month 12.

The value-flow simulator below the lesson starts from this plan: move the split, add emissions, switch the month, and watch buyback yield, dilution and float growth respond.

We'll take it in five parts:

- ① Burns: EIP-1559 and why burning is not the same as deflation
- ② Buybacks: the buyback yield and three real programmes
- ③ Fee switches: Uniswap's UNIfication, step by step
- ④ Real yield, emissions and vote-escrow (ve) tokenomics
- ⑤ Critiques and the state of play (2026)

## @mechanics

### ① Burns

A burn sends tokens where nobody can spend them — to an address with no known key, or through a `burn` function that lowers `totalSupply`. Ethereum's EIP-1559 (live since the London upgrade on August 5, 2021) burns the **base fee** of every transaction, and the network's supply change becomes a race between two numbers:

$$
\Delta S = \underbrace{I}_{\text{issuance}} - \underbrace{\textstyle\sum g \cdot b}_{\text{burn}}, \qquad b^{*} = \frac{I}{g_{\text{yr}}}
$$

where \(I\) is yearly issuance (about \(166.3\sqrt{N}\) ETH for \(N\) ETH staked), \(g\) is the gas used by each transaction, \(b\) the base fee it paid, \(g_{\text{yr}}\) the total gas used in a year, and \(b^{*}\) the average base fee at which the burn exactly cancels issuance.

> [!EXAMPLE] How expensive would blocks need to be for ETH to shrink?
> At \(N = 43.4\text{M}\), \(I \approx 1{,}095{,}715\) ETH a year. If blocks average the 30M-gas target, \(g_{\text{yr}} = 30{,}000{,}000 \times 7{,}200 \times 365.25 \approx 7.89 \times 10^{13}\) gas. Then
> \(b^{*} = 1{,}095{,}715 \text{ ETH} / 7.89 \times 10^{13} \approx 1.39 \times 10^{-8}\) ETH \(\approx 13.9\) gwei.
> Late-September 2026 base fees sit well under 1 gwei, so the burn is about 15,500 ETH a year against about 1.075M of actual issuance.

The record matches the arithmetic. By September 27, 2026 the burn had destroyed 4,639,263 ETH since London — yet supply stood at 122.08M ETH, **up 0.82%** over the previous twelve months. “Ultrasound money” (net-deflationary ETH) did hold for a while after the Merge — supply bottomed at 120.06M ETH on April 5, 2024 — but once blobs moved rollup data off expensive calldata (Dencun, March 2024) and fees fell, the burn dropped far below issuance.

::demo[value-accrual-burn]

Other chains burn differently. BNB Chain runs a quarterly **auto-burn** whose size follows a formula based on BNB's price and the number of blocks produced, aiming to shrink total supply to 100,000,000 BNB. A token without a burn function can still “burn” by sending to a dead address: UNI has no burn function, so its `totalSupply()` still reads 1,000,000,000, while the address `0x…dEaD` held 112,285,581 UNI on September 27, 2026. Always check which supply number a “burned” claim refers to.

### ② Buybacks

A buyback uses revenue to purchase the token on the market. The standard yardstick is the **buyback yield** — the share of the token's value bought each year:

$$
y_{\text{bb}} = \frac{R \cdot s_{\text{bb}}}{\mathrm{MC}}
$$

where \(R\) is yearly revenue, \(s_{\text{bb}}\) the share spent on buybacks, and \(\mathrm{MC}\) the market cap (or the FDV, for a view that includes every future unlock).

> [!EXAMPLE] Harbor's buyback, two denominators
> \(R \cdot s_{\text{bb}} = \$120{,}000 \times 0.5 = \$60{,}000\) a year. At month 12, \(\mathrm{MC} = \$820{,}000\): \(y_{\text{bb}} = 60{,}000 / 820{,}000 = 7.3\%\). On FDV (\(\$2{,}000{,}000\)): \(3.0\%\).
> Now add the calendar from [[supply-emissions]]: over months 12–24, scheduled unlocks add 21M HBR (\(51.2\%\) of the float), while the buyback removes 3M (\(7.3\%\)). The float still grows about 44% that year. The buyback wins only after month 48, when unlocks stop.

Three real programmes show the range (all as of September 2026):

- **Hyperliquid.** The docs say trading fees go “entirely” to the community — the HLP vault, the **Assistance Fund** and market deployers — and that HYPE bought by the Assistance Fund is burned; the fund's address held about 47.5M HYPE. DefiLlama counted about $688M of buybacks over the trailing year and about $1.28B in total (read September 27, 2026, with a caveat on data freshness). Against CoinGecko's market cap of about $20.7B that is roughly a **3.3%** buyback yield; against the FDV of about $88.9B, roughly **0.8%** — the denominator matters. A CoinDesk report put the share of fees going to buybacks at “roughly 99%”; the docs give no percentage.
- **Aave.** Buybacks of $1M a week began in March 2025, a $50M-a-year program was proposed in October 2025, and buybacks were **paused on April 19, 2026** after the rsETH bridge exploit left Aave facing possible bad debt; none had resumed by September 2026. A buyback that governance can switch off will be switched off exactly when the protocol needs cash.
- **Chainlink** launched a Reserve on August 7, 2025 that buys LINK with enterprise and on-chain revenue; **pump.fun** earned about $1.32B of all-time revenue (DefiLlama) and has used part of it for PUMP buybacks (the amounts are not verified here).

A buyback of a fixed dollar amount buys more tokens when the price is low and fewer when it is high — mildly stabilizing. But the revenue funding it usually rises and falls with the same market, so in a downturn both shrink together.

### ③ Fee switches: Uniswap's UNIfication

For five years UNI had no pipe to cash: Uniswap's swap fees went entirely to liquidity providers. The “fee switch” — a governance-controlled cut of those fees for the protocol — existed in the contracts but stayed off. On November 10, 2025, Uniswap Labs and the Uniswap Foundation published **UNIfication**; the vote closed December 25 with 125,342,017 UNI for and 742 against, and it was executed on **December 28, 2025**.

With an LP fee rate \(f\) and a protocol fraction \(\phi\):

$$
\text{protocol fee} = \phi\, f, \qquad \text{LP fee} = (1 - \phi)\, f
$$

where both are fractions of each swap's size. On Uniswap v2, \(f = 0.30\%\) and \(\phi = 1/6\), so LPs keep \(0.25\%\) and the protocol takes \(0.05\%\). On the v3 pools the switch covers, the protocol takes \(1/4\) of the fee on the 0.01% and 0.05% tiers and \(1/6\) on the 0.30% and 1% tiers.

> [!EXAMPLE] One million dollars of v2 volume
> \(\$1{,}000{,}000 \times 0.30\% = \$3{,}000\) of fees: \(\$2{,}500\) to LPs, \(\$500\) to the protocol's fee jar.

The fees collect in a contract called the **TokenJar**. Nobody distributes them. Instead, anyone may claim the jar's contents by **burning UNI through the Firepit contract**. A rational claimer burns UNI only while the jar is worth more than the UNI burned plus gas — so the burn becomes a market-priced buyback, run by searchers rather than by a treasury. The package also burned **100M UNI** from the treasury at once, sent Unichain sequencer fees (after L1 costs and Optimism's 15%) to the burn, set Labs' own interface fees to zero, and introduced auctions in which searchers bid for fee-free swap rights. **Proposal 100** extended protocol fees to v4 on seven chains, executed **July 27, 2026** (aggregator-hook pools pay 10 bp by default, 3 bp on Base). DefiLlama counted about $52.3M of holder revenue between December 27, 2025 and September 27, 2026.

The switch stayed off for years for a reason: every basis point taken from LPs lowers their return, and liquidity can move to a pool or venue that pays more ([[lp-economics]]). A fee switch is a bet that the protocol's position is strong enough to charge rent.

### ④ Real yield, emissions and vote-escrow

**Real yield** is yield paid out of revenue — in ETH, USDC or bought-back tokens — as opposed to yield paid in newly issued tokens. Emissions do not create value; they redistribute it. Measured as a change in your share of the network, with nominal yield \(y\) and supply growth \(i\):

$$
y_{\text{share}} = \frac{1 + y}{1 + i} - 1
$$

where \(y_{\text{share}}\) is how much your slice of the network grows in a year. A pool advertising 23% (20% in new tokens plus 3% in fees) while supply grows 15% gives stakers \(1.23/1.15 - 1 \approx 7\%\) — and non-stakers \(-13\%\).

**Vote-escrow (ve)** tokenomics, pioneered by Curve's veCRV, adds time. You lock tokens for up to a maximum period (four years in Curve's VotingEscrow contract) and receive voting power that decays linearly as the unlock date approaches:

$$
w(t) = a \cdot \frac{\max(0,\ t_{\text{end}} - t)}{t_{\max}}
$$

where \(a\) is the amount locked, \(t_{\text{end}}\) the unlock time and \(t_{\max}\) the maximum lock. Lock 10,000 HBR for four years and you start with 10,000 votes; a year later 7,500; a one-year lock starts at only 2,500.

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="Vote-escrow voting power decaying over four years">
<line x1="60" y1="200" x2="630" y2="200" class="fx-axis"/><line x1="60" y1="200" x2="60" y2="30" class="fx-axis"/>
<line x1="60" y1="120" x2="620" y2="120" class="fx-grid"/><line x1="60" y1="40" x2="620" y2="40" class="fx-grid"/>
<text x="52" y="204" text-anchor="end" class="fx-t-sm">0</text><text x="52" y="124" text-anchor="end" class="fx-t-sm">5,000</text><text x="52" y="44" text-anchor="end" class="fx-t-sm">10,000</text>
<text x="60" y="218" text-anchor="middle" class="fx-t-sm">0</text><text x="200" y="218" text-anchor="middle" class="fx-t-sm">1 yr</text><text x="340" y="218" text-anchor="middle" class="fx-t-sm">2 yr</text><text x="480" y="218" text-anchor="middle" class="fx-t-sm">3 yr</text><text x="620" y="218" text-anchor="middle" class="fx-t-sm">4 yr</text>
<polyline points="60,40 200,80 200,40 340,80 340,40 480,80 480,40 620,80" class="fx-line-ok fx-dash"/>
<line x1="60" y1="40" x2="620" y2="200" class="fx-line-hl"/>
<line x1="60" y1="160" x2="200" y2="200" class="fx-line-bad"/>
<text x="440" y="112" class="fx-t-hl">4-year lock, not extended</text>
<text x="210" y="26" class="fx-t-ok">re-locked every year: stays near the top</text>
<text x="70" y="152" class="fx-t-bad">1-year lock</text>
<text x="630" y="234" text-anchor="end" class="fx-t-sm">time since locking 10,000 HBR</text>
</svg>
<figcaption>Figure 2 · Vote-escrow power \(w(t)\) for 10,000 locked tokens. Power falls linearly to zero at unlock; keeping it high means extending the lock again and again. Longer commitment buys more influence — and fewer tokens available to sell.</figcaption>
</figure>

::demo[value-accrual-ve]

In Curve's design, ve-holders vote on **gauges** that direct new CRV emissions to pools, receive a share of trading fees and a boost on their own rewards. That turned votes into a market: protocols that wanted emissions for their pool paid ve-holders **bribes** for their votes. Base's Aerodrome refined the model (peak TVL $1.25B in December 2024, about $406M in September 2026, about $212B of volume in 2025) and is merging with Velodrome into **Aero**, launching October 21, 2026 on seven chains with emissions capped at 20% a year (8–12% expected). Pendle went the other way: it replaced vePENDLE with a simpler staked sPENDLE (from January 29, 2026) that has a 14-day cooldown and is funded by buybacks — a sign that long lock-ups had lost their appeal.

A last variant is **protocol-owned liquidity**: instead of renting liquidity with emissions, the protocol owns its pool position. Harbor's 5% liquidity allocation paired with 100,000 USDC is exactly that if the DAO keeps the LP tokens ([[amm]]).

### ⑤ Critiques and the state of play (2026)

- **Reflexivity.** Revenue, token price and emissions' dollar value tend to rise and fall together; a design that looks self-reinforcing on the way up is self-reinforcing on the way down.
- **Opportunity cost.** Every dollar spent on buybacks is a dollar not spent on the product. A young game like Harbor may create more value by paying developers than by shrinking supply.
- **Discretion.** A buyback that governance can pause (Aave, April 2026) is weaker than a burn written into the protocol (EIP-1559). Read whether a pipe is coded or promised.
- **Measurement.** “Revenue” is easy to inflate with wash trading or incentives paid to the same users. Check who paid the fees.
- **Law.** Paying holders from the efforts of a team strengthens the “expectation of profits” element of the Howey test ([[token-types]]). The SEC's March 2026 interpretation says most crypto assets are not themselves securities, but designs still differ in how directly they pay holders; burn-to-claim mechanisms are one way to avoid handing cash to token holders. This is not legal advice.

> [!FACT] State of play, September 2026
> - Uniswap: fee switch live since December 28, 2025 (v2 and some v3 pools), v4 fees on seven chains since July 27, 2026; about $52.3M of holder revenue in nine months.
> - Hyperliquid: fees fund HLP, the Assistance Fund (which buys and burns HYPE) and deployers.
> - Aave: buybacks paused since April 19, 2026. Lighter: daily TWAP buybacks of LIT.
> - Ve-tokenomics: Aerodrome and Velodrome merge into Aero (October 21, 2026); Pendle moved from vePENDLE to sPENDLE.
> - ETH: supply +0.82% in twelve months; the EIP-1559 burn is small at 2026 fee levels.

## @analogy
Think of a successful bakery owned by a thousand people through shares. At the end of the year the till holds a profit. The owners can **leave it in the bank** for the next oven (treasury), **buy back shares** from owners who want out and tear them up (buyback and burn — the remaining owners each hold a bigger slice), **pay a dividend** in cash to everyone who keeps a share in the members' register (real yield to stakers), or — the trick — **print new shares** and hand them to members who promise to stay a year, calling it a “bonus” (emissions). The last option feels generous but only moves slices from the owners who didn't sign up to those who did. Members who lock their shares for four years get a louder voice at the annual meeting on which new products to bake (vote-escrow), and suppliers start paying those members for their votes (bribes).

The analogy breaks in useful places. A bakery's shareholders have legal rights to profits; most token holders have none unless a contract creates the pipe. A bakery's board decides on buybacks behind closed doors; a protocol can hard-code a burn so no one can switch it off — or can promise one and pause it. And bakery shares don't also serve as the currency customers use to buy bread, while many tokens do both, which is why their velocity and their value accrual have to be designed together.

## @misconceptions
- **“Burning makes a token deflationary.”** — Only if the burn beats issuance and unlocks. ETH has burned over 4.6M ETH since 2021, yet its supply grew 0.82% in the year to September 2026.
- **“A high staking APY means the protocol is profitable.”** — If the yield is paid in new tokens, it is a transfer from non-stakers; real yield comes from revenue.
- **“A fee switch is free money for holders.”** — It takes income from LPs, who may leave; and in Uniswap's design holders receive nothing unless someone burns UNI to claim the fees.
- **“A buyback program guarantees price support.”** — Buybacks are only as durable as the revenue and the governance behind them; Aave paused its buybacks in April 2026.
- **“Fees and revenue are the same thing.”** — Most fees pay the supply side (LPs, lenders); only the protocol's cut can reach token holders.

## @takeaways
- Value reaches a token only through a built pipe: burn, buyback, payout to stakers, or a treasury governed by holders.
- \(\Delta S = I - \text{burn}\): ETH's burn would need an average base fee near 13.9 gwei to offset issuance; in 2026 it is far lower.
- Buyback yield \(R \cdot s_{\text{bb}}/\mathrm{MC}\) depends heavily on the denominator and on scheduled unlocks.
- Uniswap's fee switch (live since December 28, 2025) routes a fraction \(\phi\) of LP fees to a jar that is claimed by burning UNI.
- Emission-paid yield is a transfer; vote-escrow trades lock-up time for voting power, and bribes turn votes into a market.

## @quiz
1. Why did ETH's supply grow in the year to September 2026 even though EIP-1559 burns base fees?
   - [ ] The burn was switched off by the Pectra upgrade
   - [ ] Validators receive the burned ETH back
   - [ ] Blob fees are minted rather than burned
   - [x] At 2026 base fees the burn (about 15,500 ETH a year) is far below issuance (about 1.075M ETH a year)
   > \(\Delta S = I - \text{burn}\). With an average base fee well under 1 gwei, the burn is roughly 1–2% of issuance; offsetting it would take an average near 13.9 gwei at 30M gas per block.
2. Harbor spends $60,000 a year buying back HBR. At month 12 the market cap is $820,000 and the FDV $2,000,000. What is the buyback yield on each basis?
   - [x] About 7.3% on market cap and 3.0% on FDV
   - [ ] About 3.0% on market cap and 7.3% on FDV
   - [ ] 50% on both, because half the revenue is used
   - [ ] It cannot be computed without the staking ratio
   > \(60{,}000/820{,}000 \approx 7.3\%\) and \(60{,}000/2{,}000{,}000 = 3.0\%\). The FDV basis anticipates the unlocks still to come.
3. On Uniswap v2 after UNIfication, what happens to $1,000,000 of swap volume's fees?
   - [ ] $3,000 to LPs and $3,000 to UNI holders
   - [ ] All $3,000 goes to the Uniswap treasury
   - [x] $2,500 to LPs and $500 to a fee jar that can be claimed by burning UNI
   - [ ] $2,500 to LPs and $500 paid directly to every UNI wallet
   > \(f = 0.30\%\), \(\phi = 1/6\): LPs keep 0.25%, the protocol takes 0.05%. Fees accrue in the TokenJar; anyone claims them by burning UNI through the Firepit.
4. A staking pool pays 20% in new tokens plus 3% in fees; total supply grows 15% a year. What is a staker's change in network share, roughly?
   - [ ] +23%
   - [ ] +3%
   - [ ] −13%
   - [x] +7%
   > \(1.23/1.15 - 1 \approx 7\%\). The advertised 23% is nominal; after the 15% supply growth, what remains is the real gain — and non-stakers lose about 13%.
5. Someone locks 10,000 tokens in a Curve-style vote-escrow for one year (maximum lock four years). What is their voting power at the start?
   - [ ] 10,000
   - [x] 2,500
   - [ ] 40,000
   - [ ] 0 until the lock ends
   > \(w = a \cdot t_{\text{remaining}}/t_{\max} = 10{,}000 \times 1/4 = 2{,}500\), decaying linearly to zero at unlock. Longer locks buy more votes.

## @further
- [EIP-1559: fee market change](https://eips.ethereum.org/EIPS/eip-1559) — the specification of the base fee and its burn.
- [ultrasound.money](https://ultrasound.money) — live ETH issuance, burn and net supply.
- [Uniswap: UNIfication](https://blog.uniswap.org/unification) — the fee switch, TokenJar, Firepit and the 100M UNI burn.
- [Hyperliquid docs: fees](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees) — where trading fees go and the Assistance Fund burn.
- [Aero launch update](https://aero.xyz/articles/aero-launch-update-all-systems-go/) — the Aerodrome–Velodrome merger and its emission cap.
- [Milionis et al., “Automated Market Making and Loss-Versus-Rebalancing”](https://arxiv.org/abs/2208.06046) — why taking fees from LPs has a cost.

## @next
HBR now has rights, a calendar and a sink. The next decision is the first 10%: 10,000,000 HBR to 5,000 players — without paying 5,000 transfers and without Mallory's fake accounts taking a slice. [[airdrops]] builds the claim contract.
