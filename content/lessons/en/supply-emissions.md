---
id: supply-emissions
prereqs: token-types, build-erc20, staking-economics
demo: supply-emissions
---

# Supply, Emissions & Unlocks

## @hook
At $0.02, HBR has two sizes: a market cap of $400,000 and a fully diluted valuation of $2,000,000. The gap is 80 million tokens that cannot trade yet — and a calendar that says when they will. This lesson reads Harbor's calendar month by month and shows why “how many, and when” moves a token as much as “what for”.

## @bridge
[[token-types]] settled what HBR is for: votes, items and rewards. [[build-erc20]] minted all 100,000,000 HBR in a single constructor call. Between those two facts sits the question this lesson answers: how does that supply reach the market, and who is diluted along the way? It builds Idea ④ — incentives, because who receives tokens when shapes everyone's behavior — and Idea ① — state, because every unlock is a balance moving out of a vesting contract. The staking side of dilution was introduced for ETH in [[staking-economics]]; here it becomes a design tool.

## @intuition
Four words describe how many tokens exist, and people mix them up constantly:

- **Max supply** — the most that can ever exist. HBR: 100,000,000, fixed in code.
- **Total supply** — how many exist right now. HBR minted everything at deployment, so its total supply is also 100,000,000. Tokens that mint over time (ETH, or a token with ongoing rewards) have a total below or without a maximum.
- **Circulating supply** — how many can actually trade. Tokens sitting in vesting contracts or an untouched treasury are excluded. HBR: 20,000,000 at the token generation event (TGE, the day the token goes live).
- **Float** — circulating as a share of the maximum: 20% for HBR at TGE.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="HBR supply at month 12: max, total, circulating and locked">
<rect x="20" y="20" width="640" height="210" rx="12" class="fx-box2"/>
<text x="36" y="44" class="fx-t-b">Max supply = total supply = 100,000,000 HBR (all minted at deployment)</text>
<rect x="36" y="60" width="262" height="156" rx="10" class="fx-ok"/>
<text x="167" y="86" text-anchor="middle" class="fx-t-b">Circulating: 41,000,000</text>
<text x="167" y="106" text-anchor="middle" class="fx-t-sm">float 41% · tradable now</text>
<text x="167" y="136" text-anchor="middle" class="fx-t">airdrop 10M · liquidity 5M</text>
<text x="167" y="156" text-anchor="middle" class="fx-t">treasury 8.75M · community 8.75M</text>
<text x="167" y="176" text-anchor="middle" class="fx-t">team 4.5M · backers 4M</text>
<rect x="310" y="60" width="334" height="156" rx="10" class="fx-bad"/>
<text x="477" y="86" text-anchor="middle" class="fx-t-b">Still locked: 59,000,000</text>
<text x="477" y="106" text-anchor="middle" class="fx-t-sm">in vesting contracts and the emission schedule</text>
<text x="477" y="136" text-anchor="middle" class="fx-t">community rewards 26.25M</text>
<text x="477" y="156" text-anchor="middle" class="fx-t">team 13.5M · treasury 11.25M</text>
<text x="477" y="176" text-anchor="middle" class="fx-t">early backers 8M</text>
<text x="477" y="202" text-anchor="middle" class="fx-t-sm">FDV counts these at today's price too</text>
</svg>
<figcaption>Figure 1 · HBR one year after TGE (month 12). Every token already exists as a balance, but only the green part can trade. Market cap values the green part at the marginal price; FDV values the whole box at that same price.</figcaption>
</figure>

Two valuations follow. **Market cap** multiplies the price by the circulating supply: \(\$0.02 \times 20{,}000{,}000 = \$400{,}000\) at TGE. **Fully diluted valuation (FDV)** multiplies it by the maximum: \(\$0.02 \times 100{,}000{,}000 = \$2{,}000{,}000\). If nothing else changes, every locked token that unlocks moves the market cap toward the FDV — someone has to buy those tokens for the price to hold.

Harbor's plan splits the 100M like this (all numbers from the course's standard table):

| Allocation | Share | HBR | Schedule |
|---|---|---|---|
| Community rewards | 35% | 35,000,000 | linear over 48 months, no cliff |
| Airdrop | 10% | 10,000,000 | all at TGE |
| Team | 18% | 18,000,000 | 12-month cliff, then linear to month 48 |
| Early backers | 12% | 12,000,000 | 12-month cliff, then linear to month 36 |
| DAO treasury | 20% | 20,000,000 | 5M at TGE, the rest linear over 48 months |
| Liquidity | 5% | 5,000,000 | all at TGE |

A **cliff** is a waiting period with no release; at the cliff, everything that would have vested so far arrives at once. **Linear vesting** then releases an equal slice every month.

> [!REMI] Negotiating the calendar
> The early backers who funded Harbor's second year asked for their 12% with a six-month cliff. Remi held out for twelve months — the same cliff as the team — so that nobody who built or funded Harbor can sell before players have had a full year of seasons. In exchange, the backers' vesting ends at month 36 instead of 48. The airdrop and the pool's liquidity are the only allocations fully live on day one: players, not insiders, hold most of the early float.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="Stacked chart of HBR unlocks over 48 months">
<line x1="70" y1="250" x2="620" y2="250" class="fx-axis"/><line x1="70" y1="250" x2="70" y2="24" class="fx-axis"/>
<line x1="70" y1="195" x2="610" y2="195" class="fx-grid"/><line x1="70" y1="140" x2="610" y2="140" class="fx-grid"/><line x1="70" y1="85" x2="610" y2="85" class="fx-grid"/><line x1="70" y1="30" x2="610" y2="30" class="fx-grid"/>
<text x="62" y="254" text-anchor="end" class="fx-t-sm">0</text><text x="62" y="199" text-anchor="end" class="fx-t-sm">25M</text><text x="62" y="144" text-anchor="end" class="fx-t-sm">50M</text><text x="62" y="89" text-anchor="end" class="fx-t-sm">75M</text><text x="62" y="34" text-anchor="end" class="fx-t-sm">100M</text>
<polygon points="70,228 610,228 610,250 70,250" class="fx-area-ok"/>
<polygon points="70,217 610,217 610,228 70,228" class="fx-box2"/>
<polygon points="70,206 205,197.8 475,181.3 610,173 610,217 70,217" class="fx-area-blue"/>
<polygon points="70,206 205,178.5 475,123.5 610,96 610,173 475,181.3 205,197.8 70,206" class="fx-area-hl"/>
<polyline points="70,206 205,197.8 475,181.3 610,173" class="fx-line-blue"/><polyline points="70,206 205,178.5 475,123.5 610,96" class="fx-line-hl"/>
<polygon points="70,206 205,178.5 205,169.7 475,97.1 610,69.6 610,96 475,123.5 205,178.5 70,206" class="fx-btc"/>
<polygon points="70,206 205,178.5 205,159.8 475,67.4 610,30 610,69.6 475,97.1 205,169.7 205,178.5 70,206" class="fx-bad"/>
<line x1="205" y1="250" x2="205" y2="30" class="fx-line-muted fx-dash"/><line x1="475" y1="250" x2="475" y2="30" class="fx-line-muted fx-dash"/>
<text x="70" y="268" text-anchor="middle" class="fx-t-sm">TGE</text><text x="205" y="268" text-anchor="middle" class="fx-t-sm">12</text><text x="340" y="268" text-anchor="middle" class="fx-t-sm">24</text><text x="475" y="268" text-anchor="middle" class="fx-t-sm">36</text><text x="610" y="268" text-anchor="middle" class="fx-t-sm">48</text>
<text x="340" y="284" text-anchor="middle" class="fx-t-sm">months since TGE</text>
<text x="198" y="170" text-anchor="end" class="fx-t-bad">cliff: +8.5M at once</text>
<text x="520" y="74" class="fx-t-b">team</text><text x="520" y="104" class="fx-t-b">backers</text><text x="520" y="150" class="fx-t-b">community</text><text x="520" y="202" class="fx-t-b">treasury</text><text x="520" y="226" class="fx-t-sm">liquidity</text><text x="520" y="244" class="fx-t-b">airdrop</text>
</svg>
<figcaption>Figure 2 · HBR's circulating supply, stacked by allocation (continuous view). Airdrop and liquidity are live from day one; community rewards and the treasury drip in linearly; the team and backers arrive in one step at month 12 and then linearly. The top edge is the circulating supply: 20M → 41M → 83M (month 36) → 100M.</figcaption>
</figure>

> [!THINK] In monthly steps, how many HBR become tradable between month 11 and month 12 — and by what percentage does the circulating supply grow in that single month?
> Predict before you open the answer.
> ---
> 9,541,667 HBR, a 30.3% jump: from 31,458,333 to 41,000,000. The team's cliff releases 4.5M and the backers' 4M; community rewards and the treasury add their usual 729,167 and 312,500. A typical month adds about 1.04–1.75M. One date carries almost a year's worth of ordinary unlocks.

Play with the calendar in the main demo below the lesson (the vesting designer): shorten a cliff, stretch a vesting period, and watch where the largest single-month unlock lands.

We'll take it in five parts:

- ① Supply words and the two valuations: FDV, market cap, float
- ② Vesting math: cliffs, linear release and HBR's contracts
- ③ Emission curves: linear, halving, fixed-rate and ETH's \(\sqrt{N}\)
- ④ Inflation and dilution: who pays for staking rewards
- ⑤ Low float, high FDV and unlock shocks — state of play (2026)

## @mechanics

### ① Supply words and the two valuations

With \(P\) the price, \(S_{\max}\) the maximum supply and \(S_{\text{circ}}\) the circulating supply:

$$
\mathrm{FDV} = P \cdot S_{\max}, \qquad \mathrm{MC} = P \cdot S_{\text{circ}}, \qquad \text{float} = \frac{S_{\text{circ}}}{S_{\max}}
$$

The ratio \(\mathrm{FDV}/\mathrm{MC} = 1/\text{float}\) tells you how many times over the current float the future supply is.

> [!EXAMPLE] HBR at the illustrative $0.02
> | Month | \(S_{\text{circ}}\) | Float | MC | FDV/MC |
> |---|---|---|---|---|
> | TGE | 20,000,000 | 20% | $400,000 | 5.0× |
> | 12 | 41,000,000 | 41% | $820,000 | 2.44× |
> | 24 | 62,000,000 | 62% | $1,240,000 | 1.61× |
> | 36 | 83,000,000 | 83% | $1,660,000 | 1.20× |
> | 48 | 100,000,000 | 100% | $2,000,000 | 1.0× |
>
> The FDV stays \(\$2{,}000{,}000\) throughout, because the price is held fixed and the maximum never changes.

Neither number is money that exists somewhere. Both multiply a **marginal price** — the price of the last small trade — by millions of tokens that were not traded. Harbor's launch pool holds 5,000,000 HBR and 100,000 USDC ([[amm]]). Selling just 1,000,000 HBR into it, 5% of the TGE float, returns only $16,624.98 and pushes the spot price down 30.5%, to about $0.0139. The “$400,000 market cap” could not be sold for anything close to $400,000.

Circulating supply is also a judgment call. Trackers disagree about which wallets are “locked”: on September 27, 2026, Hyperliquid's own API listed about 298.7M HYPE circulating while CoinGecko showed 222.45M. Always say whose number you are quoting.

### ② Vesting math

For one allocation of size \(A\) with \(T_0\) unlocked at TGE, a cliff of \(c\) months and linear vesting that ends at month \(d\), the amount unlocked at month \(t\) is

$$
v(t) = \begin{cases} T_0, & t < c \\[4pt] T_0 + (A - T_0)\,\dfrac{\min(t,\, d)}{d}, & t \ge c \end{cases}
$$

where the second line accrues from TGE, so the moment \(t\) reaches \(c\), everything accrued since day one arrives in one step. (The course engine counts in whole months; `unlockedAt` and `circulatingSupply` in `_defi.js` implement exactly this.)

> [!EXAMPLE] HBR's four schedules
> - Team, \(A = 18\text{M}\), \(T_0 = 0\), \(c = 12\), \(d = 48\): \(v(11) = 0\); \(v(12) = 18\text{M} \times 12/48 = 4.5\text{M}\); then \(18\text{M}/48 = 375{,}000\) per month; \(v(24) = 9\text{M}\), \(v(48) = 18\text{M}\).
> - Early backers, \(A = 12\text{M}\), \(c = 12\), \(d = 36\): \(v(12) = 4\text{M}\), then \(333{,}333\) per month, fully vested at month 36.
> - DAO treasury, \(A = 20\text{M}\), \(T_0 = 5\text{M}\), \(d = 48\): \(v(t) = 5\text{M} + 15\text{M} \cdot t/48\), i.e. \(312{,}500\) per month.
> - Community rewards, \(A = 35\text{M}\), \(d = 48\): \(729{,}167\) per month from month 1.

On-chain, a vesting schedule is a contract that holds the tokens and releases them by the clock. OpenZeppelin ships one that matches HBR's team schedule almost exactly — a cliff, then linear release from the start date:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {VestingWallet} from
    "@openzeppelin/contracts/finance/VestingWallet.sol";
import {VestingWalletCliff} from
    "@openzeppelin/contracts/finance/VestingWalletCliff.sol";

/// @title HarborTeamVesting
/// @notice Holds one team member's HBR: nothing for 12 months,
///         then linear release until month 48 (30-day months).
contract HarborTeamVesting is VestingWalletCliff {
    uint64 private constant MONTH = 30 days;

    /// @param member receives the HBR (and owns this wallet)
    /// @param tge    the token generation event, as a unix time
    constructor(address member, uint64 tge)
        VestingWallet(member, tge, 48 * MONTH)
        VestingWalletCliff(12 * MONTH)
    {}
}
```

Remi's deployment script creates one wallet per team member and transfers that member's share of the 18M into it. From then on anyone may call `release(hbr)`; the wallet computes `vestedAmount` from `block.timestamp` — zero before the cliff, \(A \cdot (t - \text{start})/\text{duration}\) after it — and sends the difference to the member. The contract releases per second rather than per month, but at month 12 both give exactly 25% of the allocation. Backers get the same contract with a 36-month duration; community rewards are paid by the game's reward contract, not a wallet.

> [!WARN] Vesting limits supply, not exposure
> `VestingWallet` is `Ownable`, and its owner is the beneficiary — who can transfer ownership of the whole wallet to someone else. Locked tokens can therefore be sold forward, over the counter, before they unlock; an insider can also hedge with a short perpetual future ([[perps]]). A vesting contract guarantees when tokens can *move*, not that the holder still carries their price risk. Check who owns the vesting wallets, not only the schedule.

### ③ Emission curves

Allocations are one source of new supply; **emissions** — tokens created or released as ongoing rewards — are the other. Four shapes cover most designs:

| Shape | Rule | Example |
|---|---|---|
| Linear | the same amount each period | HBR community rewards: 729,167 per month for 48 months |
| Halving / geometric | each period emits a fixed fraction less | Bitcoin: the block reward halves every 210,000 blocks, capping supply at 21M ([Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/)) |
| Fixed-rate inflation | a fixed percentage of supply per year | common in proof-of-stake chains; no cap |
| Stake-dependent | issuance depends on how much is staked | ETH: about \(166.3\sqrt{N}\) ETH a year for \(N\) ETH staked |

A geometric schedule is the one whose total you can compute in your head. If year 1 emits \(e_1\) and each year emits a fraction \(\delta\) less, then

$$
e_t = e_1 (1 - \delta)^{t-1}, \qquad \sum_{t=1}^{\infty} e_t = \frac{e_1}{\delta}
$$

where \(e_t\) is the amount emitted in year \(t\). With \(e_1 = 10{,}000{,}000\) and \(\delta = 20\%\), the years emit 10M, 8M, 6.4M, 5.12M … and the total can never pass \(10\text{M}/0.2 = 50\text{M}\); after five years 33.6M (67%) is out. Bitcoin's halving is the same idea in four-year steps with \(\delta = 50\%\).

ETH is the stake-dependent case, and a useful reality check. At \(N = 43.4\text{M}\) staked (September 2026), ideal consensus-layer issuance is \(166.3 \times \sqrt{43{,}400{,}000} \approx 1{,}095{,}715\) ETH a year. The EIP-1559 burn removes some of it ([[gas-eip1559]]), but at 2026 fee levels only about 15,500 ETH a year: ETH supply grew 0.82% in the twelve months to September 27, 2026, to 122.08M. [[value-accrual]] takes the burn apart.

### ④ Inflation and dilution

The **inflation rate** of a token is the new supply over a period divided by the supply at the start:

$$
i = \frac{\Delta S}{S}
$$

For HBR, the maximum never changes, so on an FDV basis inflation is zero. On a circulating basis it is anything but: year 1 takes circulating supply from 20M to 41M (\(i = 105\%\)), year 2 to 62M (\(51.2\%\)), year 3 to 83M (\(33.9\%\)), year 4 to 100M (\(20.5\%\)). Every holder's share of what trades shrinks accordingly — the dilution comes from unlocks, not from minting.

When new tokens are paid only to stakers, issuance becomes a **transfer** from those who do not stake to those who do. With inflation \(i\) and a staked share \(s\) of the supply:

$$
y_{\text{nominal}} = \frac{i}{s}, \qquad y_{\text{staker}} = \frac{1 + i/s}{1 + i} - 1, \qquad y_{\text{holder}} = \frac{1}{1 + i} - 1
$$

where \(y_{\text{staker}}\) and \(y_{\text{holder}}\) are the yearly changes in each group's **share of the whole network** — the only thing that matters if the price of one token simply adjusts to the new supply.

> [!EXAMPLE] Two numbers worth remembering
> - A token with \(i = 5\%\) and half of it staked: nominal yield \(5\% / 0.5 = 10\%\); stakers gain \((1.10/1.05) - 1 = +4.76\%\) of the network per year; non-stakers lose \(1/1.05 - 1 = -4.76\%\).
> - ETH, September 2026: \(i \approx 1{,}095{,}715 / 122{,}078{,}724 = 0.90\%\), \(s = 43.4\text{M}/122.08\text{M} = 35.55\%\). Nominal \(0.90\% / 0.3555 = 2.52\%\) — the ideal staking APR; stakers gain \(+1.61\%\) of the network a year, non-stakers \(-0.89\%\) (before the burn, tips and MEV).

::demo[supply-emissions-dilution]

Two consequences follow. If everyone stakes (\(s = 1\)), the nominal yield equals the inflation rate and the real gain is zero: issuance pays nobody. And a staking reward is only “real yield” to the extent that it comes from somewhere other than new tokens — fees, which is where [[value-accrual]] begins.

### ⑤ Low float, high FDV and unlock shocks

A launch with a small float and a large FDV lets a tiny number of tradable tokens set a price for the whole supply. Binance Research described the pattern in May 2024 and counted about US$155B of tokens scheduled to unlock between 2024 and 2030; it named three drivers — heavy private-market capital, aggressive private valuations and buoyant markets.

> [!FACT] Float and FDV in the wild, as of September 27, 2026 (CoinGecko unless noted)
> - HYPE: 222.4M circulating of a 1B maximum; market cap about $20.7B vs FDV about $88.9B — FDV about 4.3× market cap.
> - TRUMP: 281.9M of 1B circulating (about 28%); market cap about $603M vs FDV about $2.14B. At launch in January 2025, 80% of supply sat with two affiliated companies, unlocking over three years.
> - PUMP: 466.0B circulating of a 1T maximum; market cap about $2.06B vs FDV about $3.68B.

What happens on an unlock date depends on who receives the tokens and what the market has already priced in. Studies of large unlocks generally find price weakness around the event, but the size varies widely. The mechanics are simple enough to compute: if a fifth of HBR's month-12 team and backer release (1.7M of 8.5M) were sold into the launch pool at once, the seller would receive $25,316 and the spot price would fall 44.3%. The same 1.7M sold over a year, against a pool that has grown with fee income and more liquidity, would barely register.

Design choices that soften the shock: prefer monthly unlocks to large cliffs (or several smaller cliffs); stagger groups so the team and backers do not share a date; tie backer unlocks to milestones rather than the calendar alone; publish vesting contracts so anyone can read the schedule on-chain; and grow liquidity before the first large unlock. Harbor chose a single 12-month cliff for simplicity — the vesting designer shows what it costs, and how splitting it would spread the same 8.5M.

## @analogy
Picture a mountain lake fed by six rivers. The lake is the circulating supply: its surface is where boats sail, and the price is set there. Behind dams upstream sit reservoirs — the locked allocations. Each dam has a gate with a timetable: some open a crack every month (linear vesting), some stay shut for a year and then swing open (a cliff), one stream simply flows at a steady rate forever (emissions). FDV measures the lake as if every reservoir had already emptied into it — at today's water level.

The picture explains why calendars matter: a gate that opens all at once raises the lake in a day; the same water released slowly barely moves the level, because the outflow (people buying and holding) has time to absorb it. Where the analogy breaks: water has no opinion, but unlocked tokens do — their owners may hold, stake or sell, and markets try to price a known gate opening before it happens. A lake also cannot grow new demand on its banks, while a useful product can create new holders who soak up supply. And unlike water, tokens can be sold before they reach the lake, when locked positions are traded or hedged.

## @misconceptions
- **“Market cap is how much money is invested in a token.”** — It is the last trade's price multiplied by the circulating supply. Selling 1M HBR (5% of the TGE float) into Harbor's pool raises only about $16,600 and drops the price 30%.
- **“A fixed max supply means no inflation.”** — HBR's maximum never changes, yet its circulating supply more than doubles in year one. Unlocks dilute holders of the float just as minting would.
- **“Staking rewards are free income.”** — When they come from issuance, they are a transfer from non-stakers to stakers; if everyone stakes, the real gain is zero.
- **“Vesting means insiders cannot sell.”** — Vesting stops tokens moving; it does not stop an insider selling the vesting wallet, a forward contract or a hedge.
- **“An unlock always crashes the price.”** — Outcomes depend on the recipients, the liquidity and what was already priced in. Studies generally find weakness around large unlocks, not a fixed rule.

## @takeaways
- Max, total and circulating supply are different numbers; always name the tracker for circulating supply.
- \(\mathrm{MC} = P \cdot S_{\text{circ}}\) and \(\mathrm{FDV} = P \cdot S_{\max}\) both multiply a marginal price; neither is cash that exists.
- Vesting is a piecewise function: nothing before the cliff, a step at the cliff, then linear release — HBR's month 12 adds 9.54M (+30.3%).
- Issuance paid to stakers is a transfer between holders: \(y_{\text{staker}} = (1 + i/s)/(1+i) - 1\).
- Low float and high FDV let a few tokens price the whole supply; monthly unlocks, staggered cliffs and deeper liquidity soften unlock shocks.

## @quiz
1. HBR trades at $0.02 at TGE with 20M of 100M circulating. What are its market cap and FDV?
   - [ ] $2,000,000 and $400,000
   - [ ] $400,000 and $400,000
   - [x] $400,000 and $2,000,000
   - [ ] $20,000,000 and $100,000,000
   > \(\mathrm{MC} = 0.02 \times 20{,}000{,}000 = \$400{,}000\); \(\mathrm{FDV} = 0.02 \times 100{,}000{,}000 = \$2{,}000{,}000\). FDV/MC = 5 = 1/float.
2. Why does HBR's circulating supply jump 30.3% between month 11 and month 12?
   - [x] The team's and backers' 12-month cliffs release everything accrued since TGE at once
   - [ ] The airdrop is paid out at month 12
   - [ ] Community rewards double after the first year
   - [ ] New HBR is minted to cover the treasury
   > Team 4.5M + backers 4M arrive in one step, on top of the usual 1.04M from community rewards and the treasury: 9,541,667 HBR. The airdrop was fully live at TGE, and HBR never mints beyond its 100M.
3. A token issues 8% a year to stakers, and 100% of the supply is staked. What is a staker's real yearly change in ownership share?
   - [ ] +8%
   - [ ] −8%
   - [ ] +16%
   - [x] 0%
   > With \(s = 1\): nominal yield \(= i/s = 8\%\), and \((1 + 0.08)/(1 + 0.08) - 1 = 0\). When everyone receives the new tokens in proportion, nobody's share changes.
4. A team member's HBR sits in a `VestingWalletCliff` until month 12. What can the team member still do today?
   - [ ] Nothing — the tokens and the wallet are frozen until the cliff
   - [x] Transfer ownership of the vesting wallet (or sell forward), keeping the schedule but not the price exposure
   - [ ] Call `release` to take the tokens early
   - [ ] Change the cliff to zero with `setCliff`
   > The wallet is `Ownable` by its beneficiary, so ownership — and the future tokens — can be transferred or sold forward. `release` only pays what has vested, and the cliff is an immutable value set in the constructor.
5. On September 27, 2026, Hyperliquid's API showed about 298.7M HYPE circulating and CoinGecko 222.45M. What is the best lesson from the gap?
   - [ ] One of the two sources must be hacked
   - [ ] Circulating supply is defined in the ERC-20 standard, so the API is right
   - [x] Circulating supply depends on which wallets a tracker treats as locked; name the source
   - [ ] Circulating supply always equals total supply
   > There is no on-chain field called “circulating”. Trackers decide which balances are locked (vesting, foundations, burn addresses), so their numbers differ.

## @further
- [Binance Research: Low Float & High FDV (May 2024)](https://www.binance.com/en/research/analysis/low-float-and-high-fdv-how-did-we-get-here) — the $155B unlock overhang and why launches looked like this.
- [OpenZeppelin Contracts: finance (VestingWallet, VestingWalletCliff)](https://docs.openzeppelin.com/contracts/5.x/api/finance) — the vesting contracts used in this lesson.
- [ultrasound.money](https://ultrasound.money) — ETH issuance, burn and supply, live.
- [CoinGecko: Hyperliquid (HYPE)](https://www.coingecko.com/en/coins/hyperliquid) — a real low-float, high-FDV token; compare its circulating number with other trackers.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — Bitcoin's halving schedule, the original emission curve.

## @next
Unlocks add supply. What takes supply away — and what makes anyone want to hold HBR instead of selling it? [[value-accrual]] follows the money: fee burns, buybacks, fee switches and vote-escrow locks.
