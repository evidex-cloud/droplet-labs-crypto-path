---
id: stablecoin-designs
prereqs: stablecoins, erc20
demo: stablecoin-designs
---

# Stablecoin Designs: Collateral, Synthetic & Algorithmic

## @hook
Can you build a dollar without a bank account behind it? There are three answers. Lock up more crypto than the dollars you mint (DAI, USDS). Hold crypto and short the same amount (USDe). Or promise to swap the coin for a sister token (Terra's UST, which collapsed from an $18.77B supply). Each design buys stability with something: capital, a counterparty or confidence.

## @bridge
In [[stablecoins]] the dollar behind USDC was a real dollar at a bank, which is why an issuer can freeze coins and why a bank failure could shake the peg. This lesson asks what happens if you take the bank out. It builds Idea ④ — incentives: every design here is a set of rewards and penalties that is supposed to make someone restore the peg. It also touches Idea ① — state: the backing is now on-chain state that anyone can inspect. The same machinery reappears in [[lending]] (health factors), [[perps]] (funding) and [[defi-attacks]] (death spirals).

## @intuition
Picture four balance sheets, one per design. On each, the right side is the same: one coin, which promises to be worth one dollar. What differs is the left side, the thing that is supposed to make the promise true.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Four stablecoin designs as balance sheets">
<text x="85" y="18" text-anchor="middle" class="fx-t-b">Fiat-backed</text><text x="85" y="34" text-anchor="middle" class="fx-t-sm">USDC, USDT</text>
<rect x="15" y="100" width="66" height="100" rx="6" class="fx-area-ok"/><text x="48" y="140" text-anchor="middle" class="fx-t-sm">$1 of</text><text x="48" y="156" text-anchor="middle" class="fx-t-sm">T-bills,</text><text x="48" y="172" text-anchor="middle" class="fx-t-sm">repo, cash</text>
<rect x="89" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="122" y="155" text-anchor="middle" class="fx-t">1 coin</text>
<text x="255" y="18" text-anchor="middle" class="fx-t-b">Over-collateralized</text><text x="255" y="34" text-anchor="middle" class="fx-t-sm">DAI, USDS, GHO</text>
<rect x="185" y="50" width="66" height="150" rx="6" class="fx-area-hl"/><text x="218" y="115" text-anchor="middle" class="fx-t-sm">$1.50+</text><text x="218" y="131" text-anchor="middle" class="fx-t-sm">of ETH in</text><text x="218" y="147" text-anchor="middle" class="fx-t-sm">a vault</text>
<rect x="259" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="292" y="155" text-anchor="middle" class="fx-t">1 coin</text>
<text x="425" y="18" text-anchor="middle" class="fx-t-b">Synthetic</text><text x="425" y="34" text-anchor="middle" class="fx-t-sm">USDe</text>
<rect x="355" y="100" width="66" height="50" rx="6" class="fx-area-hl"/><text x="388" y="122" text-anchor="middle" class="fx-t-sm">$1 of</text><text x="388" y="138" text-anchor="middle" class="fx-t-sm">spot ETH</text>
<rect x="355" y="150" width="66" height="50" rx="6" class="fx-area-bad"/><text x="388" y="172" text-anchor="middle" class="fx-t-sm">+ short</text><text x="388" y="188" text-anchor="middle" class="fx-t-sm">$1 perp</text>
<rect x="429" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="462" y="155" text-anchor="middle" class="fx-t">1 coin</text>
<text x="595" y="18" text-anchor="middle" class="fx-t-b">Algorithmic</text><text x="595" y="34" text-anchor="middle" class="fx-t-sm">UST (2022)</text>
<rect x="525" y="60" width="66" height="140" rx="6" class="fx-box2 fx-dash"/><text x="558" y="115" text-anchor="middle" class="fx-t-sm">a promise</text><text x="558" y="131" text-anchor="middle" class="fx-t-sm">of $1 of</text><text x="558" y="147" text-anchor="middle" class="fx-t-sm">new LUNA</text>
<rect x="599" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="632" y="155" text-anchor="middle" class="fx-t">1 coin</text>
<text x="85" y="222" text-anchor="middle" class="fx-t-sm">risk: issuer, bank</text><text x="255" y="222" text-anchor="middle" class="fx-t-sm">risk: ETH crash</text><text x="425" y="222" text-anchor="middle" class="fx-t-sm">risk: funding &lt; 0</text><text x="595" y="222" text-anchor="middle" class="fx-t-bad">risk: confidence</text>
<text x="340" y="244" text-anchor="middle" class="fx-t-sm">left box = what backs the coin · right box = the coin (a $1 promise)</text>
</svg>
<figcaption>Figure 1 · Same promise, four backings. The fiat coin holds a dollar; the over-collateralized coin holds more than a dollar of something volatile; the synthetic coin holds a volatile asset plus a hedge that cancels its moves; the algorithmic coin holds only a promise to mint a sister token, whose value depends on the coin itself.</figcaption>
</figure>

**Over-collateralized.** You lock $1.50 or more of ETH in a smart contract, called a vault, and mint $1 of stablecoin against it, much as you would borrow against a house. If ETH falls far enough, the contract sells your ETH to repay the dollars before the backing drops below $1. There is no bank and no company that can freeze the collateral. The price of that independence is capital: $1.50 locked up to create $1.

**Synthetic (delta-neutral).** You hold $1 of ETH and at the same time *short* $1 of ETH with a perpetual future ([[perps]]). If ETH rises 30%, the ETH gains 30 cents and the short loses 30 cents; if it falls, the opposite. The pair stays worth $1 whatever ETH does. Better still, traders who want to be long with leverage usually *pay* the shorts a fee called funding, so the pair earns income. The price is a counterparty: the short lives on exchanges, and funding can turn negative.

**Algorithmic.** You promise that 1 coin can always be swapped for $1 worth of a second token, newly printed. If the coin trades at 98 cents, arbitrageurs buy it, swap it for $1 of the sister token, and sell. That holds the peg as long as the sister token is worth something. But the sister token is worth something only because people believe the coin works. When belief cracks, every redemption prints more of the sister token and makes the next redemption worth less. This is **reflexivity**, and in May 2022 it destroyed Terra's UST.

> [!REMI] Could Harbor's treasury print its own dollars?
> Harbor's treasury, which Harbor DAO will govern, plans to hold 10 ETH (illustrative $27,000; [[defi-intro]] shows it buying them in one transaction) and needs 15,000 dollars for next season's servers. In [[lending]] it will *borrow* 15,000 USDC against the ETH. The alternative here is to *mint* 15,000 DAI in a vault: nobody lends the dollars; they are created against the ETH, and they vanish again when the treasury repays. Two things appeal to Remi: no company can freeze DAI minted this way, and the ETH is not sold. The cost is the question this lesson answers: at what ETH price does the vault get liquidated, and who pays when a crash is too fast?

> [!THINK] UST's backing token, LUNA, was worth more than all the UST in circulation (illustratively $28B of LUNA against $18.77B of UST). Coverage of about 1.5×. Why was that not enough?
> Predict before you open the answer.
> ---
> Because the backing was not independent of the thing it backed. LUNA's value came from belief in UST. Redeeming UST meant *printing* LUNA and selling it, so the act of using the backing destroyed it: the more UST was redeemed, the lower LUNA fell and the less each redemption fetched. A vault full of ETH does not lose value because DAI is repaid; LUNA lost value precisely because UST was redeemed. Coverage ratios mean little when collateral and liability share one fate.

We'll take it in six parts:

- ① Over-collateralized vaults: collateral ratio and liquidation price
- ② Liquidations, bad debt and the peg: auctions, the PSM, savings rates
- ③ Synthetic dollars: the delta-neutral trade behind USDe
- ④ Algorithmic dollars: Terra's UST and the death spiral
- ⑤ Yield-bearing wrappers and the failures of 2025–26
- ⑥ The trade-off, and the state of play (September 2026)

## @mechanics

### ① Over-collateralized vaults: collateral ratio and liquidation price

MakerDAO created DAI in 2017; it renamed itself **Sky** on 27 August 2024 and issues **USDS** alongside DAI. The core object is a **collateral debt position** (CDP), called a vault: a contract that holds your collateral and records the stablecoins you minted against it. Two numbers describe it. The **collateral ratio** is

$$
\mathrm{CR} = \frac{n \cdot P}{D}
$$

where \(n\) is the amount of collateral (ETH), \(P\) its price in dollars and \(D\) the debt in stablecoins. Each vault type has a minimum \(\mathrm{CR}_{\min}\) set by governance. Setting \(\mathrm{CR} = \mathrm{CR}_{\min}\) and solving for the price gives the **liquidation price**:

$$
P_{\text{liq}} = \frac{D \cdot \mathrm{CR}_{\min}}{n}
$$

> [!EXAMPLE] The treasury's vault
> The treasury locks \(n = 10\) ETH at $2,700 and mints \(D = 15{,}000\) DAI. With an illustrative \(\mathrm{CR}_{\min} = 150\%\):
> $$
> \mathrm{CR} = \frac{10 \times 2{,}700}{15{,}000} = 180\%, \qquad P_{\text{liq}} = \frac{15{,}000 \times 1.5}{10} = \$2{,}250
> $$
> ETH may fall \(1 - 2{,}250/2{,}700 = 16.7\%\) before the vault can be liquidated. The same vault read as a lending position ([[lending]]) has a liquidation threshold \(\mathrm{LT} = 1/\mathrm{CR}_{\min} = 66.7\%\) and a health factor \(\mathrm{HF} = \mathrm{CR}/\mathrm{CR}_{\min} = 1.8/1.5 = 1.2\) (computed with `healthFactor` in `_defi.js`).

Minting is not free. The vault's debt grows at a **stability fee** \(s\), an interest rate set by governance, compounding every second, so after \(t\) years

$$
D(t) = D_0\,(1 + s)^{t}
$$

where \(D_0\) is the debt minted. With an illustrative \(s = 5\%\), after one year the treasury owes \(15{,}000 \times 1.05 = 15{,}750\) DAI, and its liquidation price has crept up to \(15{,}750 \times 1.5 / 10 = \$2{,}362.50\) without ETH moving at all. Governance uses the fee as a monetary lever: raise it and vault owners repay (shrinking supply, pushing the price up); cut it and they mint more.

### ② Liquidations, bad debt and the peg: auctions, the PSM, savings rates

When a vault falls below its minimum ratio, anyone can trigger its liquidation. The system seizes the collateral and auctions it to raise the debt plus a **liquidation penalty**. Whatever collateral is left over goes back to the owner. The penalty compensates the system for the trouble, and it is the owner's real loss.

Take Harbor's vault with an illustrative 13% penalty, and suppose ETH drops to $2,200. The CR is \(22{,}000 / 15{,}000 = 146.7\% < 150\%\). The auction must raise \(15{,}000 \times 1.13 = 16{,}950\) DAI, which at $2,200 takes \(16{,}950 / 2{,}200 = 7.70\) ETH. The treasury gets back 2.30 ETH ($5,050) and has lost the $1,950 penalty compared with repaying on its own.

The danger is a gap. If ETH jumps from $2,300 to $1,400 before anyone liquidates, the 10 ETH are worth $14,000 against 15,000 DAI of debt. Even selling everything leaves at least $1,000 of **bad debt**: stablecoins in circulation with no collateral behind them. The system first covers it from its surplus buffer (accumulated fees and penalties); if that runs dry, it mints and sells new governance tokens, diluting their holders. That is what happened on 12 March 2020, “Black Thursday”: ETH collapsed, a congested network kept liquidation bots (keepers) from bidding, some Maker auctions cleared at zero, and the shortfall was covered by minting and auctioning new MKR. Liquidation design since then (Dutch auctions, rate limits, better oracles) is aimed at that failure. The simulator at the end of this lesson lets you create it.

What holds the *price* of DAI or USDS at $1? Three forces, from weak to strong:

1. **Vault owners.** If DAI trades at $0.98, owners can buy it cheaply to repay debt that counts it at $1. That demand lifts the price, but slowly.
2. **The stability fee.** Governance can make minting dearer or cheaper.
3. **The peg stability module (PSM).** A contract that swaps USDC for DAI/USDS 1:1 in either direction; for USDS today, **USDC ↔ USDS is 1:1 with zero fees**. That makes the peg as tight as USDC's own.

The PSM is also the design's biggest compromise. A large part of the backing becomes USDC, and with it USDC's bank and freeze risk. In March 2023, when USDC fell to $0.8767, DAI fell to $0.8859. A “decentralized” dollar inherits the risks of whatever sits in its vaults.

Holders can deposit USDS in **sUSDS**, a savings vault that pays the Sky Savings Rate, funded by what vault owners and the protocol's other assets earn. The rate went from 7.3% (February 2025) to about 3.6% (September 2026), with about $4.83B deposited; the older sDAI pays 1.25%. Other CDP designs: Aave's **GHO** (an all-time high of $0.70B in September 2026) is minted against Aave collateral; Curve's **crvUSD** ($0.25B) replaces sudden liquidations with **LLAMMA**, which converts collateral gradually across price bands (“soft liquidation”); Frax's **frxUSD** is $0.10B.

### ③ Synthetic dollars: the delta-neutral trade behind USDe

Ethena's **USDe** is minted when a whitelisted participant deposits assets (about 100 USDT buys about 100 USDe); Ethena pairs the volatile part of the backing with a short perpetual position of about the same size. A position whose value does not depend on the price is called **delta-neutral**. For \(n\) units of ETH bought at \(P_0\) and \(n\) units shorted at \(P_0\):

$$
V(P) = \underbrace{n\,P}_{\text{spot ETH}} + \underbrace{n\,(P_0 - P)}_{\text{short perp P\&L}} = n\,P_0
$$

where \(P\) is the ETH price now. The \(P\) cancels, so the pair is a dollar amount. With 10 ETH at $2,700 and ETH down 30% to $1,890: the spot is worth $18,900 and the short has gained \(10 \times (2{,}700 - 1{,}890) = \$8{,}100\) (from `perpPnl`), still $27,000 in total.

The income comes from **funding**. A perpetual has no expiry, so exchanges tie its price to the spot price with a periodic payment between longs and shorts. When the perp trades above spot (usually, because leveraged longs are keen), longs pay shorts. A funding rate of 0.01% every 8 hours, the common baseline, annualizes to

$$
F = 0.0001 \times 3 \times 365 = 10.95\%
$$

where 3 is the number of 8-hour periods per day (`fundingAPR` in `_defi.js`; this is simple interest). On the $27,000 short that is $2,956.50 a year. The backing's yield, roughly, is

$$
Y \approx h\,(F + y_{\text{stake}} - c) + (1 - h)\,y_s
$$

where \(h\) is the hedged share of the backing, \(y_{\text{stake}}\) the staking yield earned on the hedged part (when its spot leg is held as liquid-staked ETH), \(c\) exchange and custody costs, and \(y_s\) the yield on the part held in stablecoins and short-dated real-world assets. With illustrative inputs (half the backing hedged at the baseline 10.95%, half of that hedge held as staked ETH at 2.525%, which adds 1.26% on the hedged part, 0.3% of costs, and 3.6% on the other half): \(Y \approx 0.5 \times (10.95\% + 1.26\% - 0.3\%) + 0.5 \times 3.6\% = 7.76\%\). The demo below lets you move each input. Stakers of **sUSDe** (an ERC-4626 vault) receive the protocol's rewards, paid every 8 hours. The rewards are discretionary and never negative: when \(Y\) turns negative, stakers simply earn nothing and the shortfall falls on Ethena's reserve fund, then on the backing itself. Because only part of USDe is staked (about 27% in September 2026: $1.31B of $4.94B), each point of backing yield can become several points for stakers, while the losses stay with the protocol.

::demo[stablecoin-designs-funding]

The risks are specific and real:

- **Negative funding.** When shorts crowd in, shorts pay longs. Ethena's reserve fund was about $62.1M against about $4.95B of backing in September 2026.
- **Exchange and custody risk.** The shorts sit on exchanges; the backing sits with off-exchange custodians. An exchange failure breaks the hedge.
- **Collateral and venue risk.** Liquid-staked ETH can depeg from ETH, and prices on a single venue can go haywire.

> [!EXAMPLE] A month of negative funding
> If the whole $4.95B backing were hedged and funding sat at −0.01% per 8 hours for 30 days, the shorts would pay
> $$
> 4.95\text{B} \times 0.0001 \times 3 \times 30 = \$44.55\text{M}
> $$
> which is 72% of the $62.1M reserve fund. Ethena's backing is no longer all hedged crypto: by 2026 it also included stablecoins, short-dated real-world assets, non-crypto basis trades and lending.

The track record so far: USDe was $5.88B at the start of 2025, peaked at **$14.82B on 4 October 2025**, and was $4.94B on 27 September 2026. On 10 October 2025, during a crash in which more than $19B of leveraged positions were liquidated market-wide, USDe traded as low as **$0.6500** on Binance's USDE/USDT market (21:54 UTC), while its aggregated market price only fell to about $0.972; wBETH and BNSOL collapsed on the same venue. The Binance print has been attributed to that exchange's internal pricing rather than to the backing, though that explanation is not independently confirmed here. sUSDe's yield tracks funding: a monthly average of 37.7% in March 2024, about 5% in mid-2025 and 4.8% in September 2026.

### ④ Algorithmic dollars: Terra's UST and the death spiral

Terra's rule was elegant. The protocol would always swap **1 UST for $1 worth of LUNA**, and $1 of LUNA for 1 UST, using an oracle price. Minting UST burned LUNA; redeeming UST minted LUNA. If UST traded at $0.98, an arbitrageur could buy it, swap it for $1 of new LUNA and sell. Redeeming \(q\) UST mints

$$
\Delta S_{\text{LUNA}} = \frac{q}{P_{\text{LUNA}}}
$$

new LUNA, where \(S_{\text{LUNA}}\) is LUNA's supply and \(P_{\text{LUNA}}\) its price. The “backing” of all UST is LUNA's market value, and the coverage ratio is

$$
c = \frac{P_{\text{LUNA}} \cdot S_{\text{LUNA}}}{S_{\text{UST}}}
$$

where \(S_{\text{UST}}\) is the UST outstanding. With illustrative numbers of 350M LUNA at $80 against $18.77B of UST, \(c = 28/18.77 = 1.49\). Redeeming 5% of UST in a day means minting \(938.5\text{M} / 80 = 11.7\text{M}\) LUNA, 3.4% more supply, which arbitrageurs then sell. If that selling drives LUNA down, the next redemption prints more LUNA per UST and fetches fewer dollars. Falling LUNA makes UST holders nervous, more of them redeem, and LUNA falls further. That feedback is a **death spiral**.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="The UST and LUNA death spiral">
<defs><marker id="stablecoin-designs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="12" width="180" height="46" rx="10" class="fx-bad"/><text x="340" y="32" text-anchor="middle" class="fx-t-b">UST trades below $1</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">holders start to leave</text>
<rect x="470" y="110" width="200" height="46" rx="10" class="fx-box"/><text x="570" y="130" text-anchor="middle" class="fx-t-b">Redeem UST for LUNA</text><text x="570" y="147" text-anchor="middle" class="fx-t-sm">q UST → q / P new LUNA</text>
<rect x="250" y="208" width="180" height="46" rx="10" class="fx-box"/><text x="340" y="228" text-anchor="middle" class="fx-t-b">New LUNA is sold</text><text x="340" y="245" text-anchor="middle" class="fx-t-sm">LUNA price P falls</text>
<rect x="10" y="110" width="200" height="46" rx="10" class="fx-box"/><text x="110" y="130" text-anchor="middle" class="fx-t-b">Backing shrinks</text><text x="110" y="147" text-anchor="middle" class="fx-t-sm">each UST fetches less</text>
<path d="M430,40 Q560,50 568,106" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M568,158 Q560,225 434,230" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M250,230 Q120,225 112,160" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M112,108 Q120,50 246,38" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<text x="340" y="128" text-anchor="middle" class="fx-t-bad">reflexive loop:</text><text x="340" y="146" text-anchor="middle" class="fx-t-sm">using the backing</text><text x="340" y="162" text-anchor="middle" class="fx-t-sm">destroys the backing</text>
</svg>
<figcaption>Figure 2 · The same arbitrage that holds the peg in calm times runs in reverse in a panic. Each lap mints more LUNA per UST and pays out fewer dollars, so the loop speeds up. Nothing outside the system, no dollar in a bank and no ETH in a vault, can break it.</figcaption>
</figure>

::demo[stablecoin-designs-ust]

> [!HISTORY] Terra, May 2022
> UST's supply peaked at **$18.77B on 7 May 2022**. Much of the demand came from Anchor, a savings app on Terra that paid close to 20% a year on UST deposits, a yield with no durable source. When large withdrawals and sales began, UST slipped below $1, redemptions minted LUNA at an accelerating pace, and within a week UST and LUNA had reportedly lost almost $45B of value. LUNA's supply ballooned while its price fell to fractions of a cent. The collapse spread: lenders and funds that held UST or LUNA failed in the following weeks ([[crypto-history]]).

Algorithmic designs keep being proposed because they are capital-efficient: no dollar in a bank, no $1.50 locked per $1. Terra showed the cost. A peg backed only by the market value of a token whose value depends on the peg has no floor.

### ⑤ Yield-bearing wrappers and the failures of 2025–26

Since 2024 a large market has grown in “stablecoins that pay”. Most are **vaults** in the ERC-4626 standard: you deposit a stablecoin and receive shares; the vault's strategy earns yield, and the price of a share rises:

$$
\text{share price} = \frac{\text{total assets}}{\text{total shares}}
$$

where total assets are the stablecoins the vault holds and total shares are the claims outstanding. If 1,000 shares were minted for 1,000 USDS and a year at 3.6% brings the vault to 1,036 USDS, each share is worth \(1{,}036/1{,}000 = 1.036\) USDS. That is honest and transparent **when the strategy is**.

| Product (27 Sep 2026) | Size | Yield | Where the yield comes from |
|---|---|---|---|
| sUSDS | $4.83B | 3.60% | Sky's vault fees and reserve assets |
| Maple syrupUSDC | $2.93B | 5.17% | loans to institutions |
| Ondo USDY | $2.19B | 3.59% | short Treasuries (a tokenized note) |
| sUSDe | $1.31B | 4.74% | funding, staking, reserve assets |
| sDAI | $0.20B | 1.25% | the DAI Savings Rate |

> [!WARN] 2025–26: when the yield had no visible source
> In November 2025 several yield-bearing “stablecoins” collapsed within days. Stream Finance's **xUSD** went from $1.26 (2 November) to $0.24 (4 November), after the project reported a $93M loss of user funds, and later to $0.044. Elixir's **deUSD** fell from $0.997 to $0.012 on 6 November, and Stables Labs' **USDX** from $0.999 to $0.04 by 10 November. In March 2026 an attacker used a leaked infrastructure key to mint unbacked **USR** at Resolv (reportedly about 80M USR; $24.5M taken); USR traded near $0.11 by early April. The damage traveled: curators of lending vaults had reportedly routed USDC into loops backed by xUSD ($285–700M at risk across protocols, by one estimate), and the USR mint reportedly hit 15 Morpho vaults. **If you cannot see where the yield comes from, you are the yield.**

### ⑥ The trade-off, and the state of play (September 2026)

No design gets all three of the properties people want. That is the stablecoin **trilemma**: stability (holds $1 in a crisis), decentralization (no company, bank or court can freeze or fail it) and capital efficiency (no more than $1 locked per $1 issued).

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="The stablecoin trilemma">
<polygon points="340,40 90,236 590,236" class="fx-area-hl"/><polygon points="340,40 90,236 590,236" fill="none" class="fx-line"/>
<text x="340" y="28" text-anchor="middle" class="fx-t-b">Stability</text>
<text x="80" y="256" text-anchor="middle" class="fx-t-b">Decentralization</text>
<text x="600" y="256" text-anchor="middle" class="fx-t-b">Capital efficiency</text>
<circle cx="468" cy="138" r="7" class="fx-fill-green"/><text x="482" y="134" class="fx-t">USDC, USDT</text><text x="482" y="150" class="fx-t-sm">stable, efficient; a company</text>
<circle cx="212" cy="138" r="7" class="fx-fill-orange"/><text x="198" y="134" text-anchor="end" class="fx-t">DAI, USDS</text><text x="198" y="150" text-anchor="end" class="fx-t-sm">stable; $1.50 per $1</text>
<circle cx="430" cy="200" r="7" class="fx-fill-blue"/><text x="444" y="204" class="fx-t">USDe</text><text x="444" y="220" class="fx-t-sm">efficient; exchanges</text>
<circle cx="340" cy="236" r="7" class="fx-fill-red"/><text x="340" y="212" text-anchor="middle" class="fx-t-bad">UST</text>
</svg>
<figcaption>Figure 3 · Each design sits near two corners and pays with the third. Fiat coins give up decentralization; CDP coins give up capital efficiency (and borrow stability from USDC via the PSM); synthetic coins lean on exchanges; UST chose decentralization and efficiency and lost stability.</figcaption>
</figure>

| Design | Backing | What holds the peg | Who can freeze | Failure mode | Example, size (27 Sep 2026) |
|---|---|---|---|---|---|
| Fiat-backed | cash, T-bills, repo | mint/redeem arbitrage | the issuer | bank or issuer failure, seizure | USDT $183.75B, USDC $76.50B |
| Over-collateralized | ETH and other crypto in vaults (plus USDC via the PSM) | liquidations, stability fee, PSM | governance; the USDC inside | gap crashes, bad debt, USDC risk | USDS $6.66B, DAI $4.80B, GHO $0.70B |
| Synthetic | spot crypto + short perps, plus stable assets | whitelisted mint/redeem, hedge | exchanges, custodians | negative funding, exchange failure | USDe $4.94B |
| Algorithmic | a sister token | mint/burn arbitrage | nobody | reflexive death spiral | UST (collapsed May 2022) |

> [!FACT] Where the designs stand, as of 27 September 2026
> - The non-fiat designs are a small share: USDS, DAI, USDe, GHO, crvUSD and frxUSD together are about $17.45B, 5.6% of the $311.6B market. USDS ($6.66B) has overtaken DAI ($4.80B, against a $9.95B peak in February 2022).
> - USDe is a third of its October 2025 peak ($14.82B → $4.94B); sUSDe holds $1.31B, down from about $6.0B in September 2025. Ethena also issues USDtb (mainly backed by BlackRock's BUIDL fund; issuance moved to Anchorage Digital Bank on 13 October 2025), $0.54B today. sUSDe is not offered to EU/EEA residents.
> - From 1 January to 27 September 2026, USDT, USDC, DAI, USDS, PYUSD, RLUSD and USD1 never had a daily low below $0.997; USDe's lowest was $0.979 (2 February 2026).
> - Under the GENIUS Act, a US *payment stablecoin* must be fully reserved in cash-like assets and may not pay interest ([[stablecoins]]). Crypto-backed and synthetic dollars do not hold the reserves the law requires, and how they will be treated is one of the open questions in the pending rules ([[regulation]]).

## @analogy
Think of three ways to make a gift card that is always worth $100.

The first is a **pawnshop voucher**. You hand the pawnshop a watch worth $150 and walk out with a $100 voucher that anyone in town accepts. If watch prices slide, the pawnshop sells your watch before it is worth less than the voucher, keeps a fee for its trouble and gives you the rest. Nobody can freeze your voucher, but you had to hand over $150 of watch to get $100 of spending power. If watch prices collapse overnight while the shop is shut, some vouchers end up backed by less than $100, and the town's merchants share the loss.

The second is a **hedged warehouse**. A merchant buys $100 of grain and at the same moment sells a promise to deliver $100 of grain later. Whether grain goes up or down, the pair is worth $100, and buyers of the promise even pay the merchant a small premium. The voucher is solid as long as the buyers of the promise keep paying, and the market where the promise is traded stays open.

The third is a **voucher backed by shares in the voucher company**. Any voucher can be swapped for $100 of newly printed shares. It works beautifully while people want vouchers, because swapping vouchers in retires shares. The day people want out, every swap prints shares, the shares fall, the next swap needs more of them, and the company is diluted to nothing in a week.

Where the analogy breaks: on-chain, everyone sees the collateral in real time, liquidations are performed by bots that anyone can run, and the rules are code. That transparency makes the first two designs stronger than their paper versions. It did nothing to save the third.

## @misconceptions
- **“A decentralized stablecoin can't be affected by banks.”** — Only if it holds no bank-linked assets. DAI fell to $0.8859 in March 2023 because a large part of its backing was USDC through the peg stability module.
- **“Over-collateralization means the system can never lose money.”** — Only if liquidations happen before collateral falls below the debt. A price gap or stalled keepers leave bad debt, as on Black Thursday in March 2020, which Maker covered by minting and selling MKR.
- **“USDe's yield is risk-free because the position is delta-neutral.”** — Delta-neutral removes price risk, not funding, exchange, custody or collateral risk. Funding can turn negative, and the reserve fund ($62.1M in September 2026) covers only so much.
- **“UST failed because it wasn't backed.”** — It was “backed” by LUNA, worth more than all UST at the peak. The flaw was that redeeming UST printed the very asset that backed it, so the backing collapsed exactly when it was needed.
- **“A yield-bearing stablecoin is just a stablecoin that pays interest.”** — It is usually a vault share whose value depends on a strategy. xUSD, deUSD and USDX all collapsed within days in November 2025.

## @takeaways
- Every stablecoin design is a balance sheet plus an incentive that is supposed to restore the peg; what differs is what backs the coin and who can break it.
- CDP coins lock more collateral than they mint: \(\mathrm{CR} = nP/D\) and \(P_{\text{liq}} = D \cdot \mathrm{CR}_{\min}/n\). Their risk is a crash faster than liquidations, which leaves bad debt.
- Synthetic dollars hedge spot with a short perp, \(V = nP_0\), and earn funding. Their risk is negative funding and the exchanges holding the hedge.
- Algorithmic dollars backed by a sister token are reflexive: redemptions print the backing and destroy it. UST collapsed from $18.77B in May 2022.
- Stability, decentralization and capital efficiency trade off; as of September 2026 non-fiat designs are about 5.6% of the stablecoin market.

## @quiz
1. A vault holds 10 ETH and owes 15,000 DAI. The minimum collateral ratio is 150%. At what ETH price can it be liquidated?
   - [ ] $1,818
   - [x] $2,250
   - [ ] $1,500
   - [ ] $2,025
   > \(P_{\text{liq}} = D \cdot \mathrm{CR}_{\min}/n = 15{,}000 \times 1.5 / 10 = \$2{,}250\). $1,818 is the liquidation price of the same position at an 82.5% liquidation threshold (the [[lending]] example), a looser rule than a 150% minimum ratio.
2. Why did DAI, a crypto-collateralized stablecoin, fall to about $0.886 in March 2023?
   - [ ] ETH crashed and DAI vaults were liquidated
   - [ ] Maker governance paused DAI transfers
   - [ ] DAI's price oracle stopped updating
   - [x] A large part of its backing was USDC, held through the peg stability module, and USDC itself had depegged
   > The PSM made DAI's peg as tight as USDC's and, by the same token, imported USDC's risk. A design is only as decentralized as what sits in its vaults.
3. A position holds 10 ETH bought at $2,700 and a 10 ETH short perp opened at $2,700. ETH falls 30%. Ignoring funding and fees, what is the position worth?
   - [ ] $18,900
   - [ ] $35,100
   - [x] $27,000
   - [ ] $8,100
   > Spot falls to $18,900 and the short gains \(10 \times (2{,}700 - 1{,}890) = \$8{,}100\); together \(V = nP_0 = \$27{,}000\). That cancellation is what “delta-neutral” means.
4. Where does USDe's yield mainly come from, and when does it turn into a loss?
   - [x] From funding paid by leveraged longs to shorts (plus staking and reserve-asset yield); it turns into a loss when funding goes negative and shorts must pay
   - [ ] From lending USDe to Ethena's users; it turns into a loss when they default
   - [ ] From interest on dollars at a bank; it turns into a loss when rates fall to zero
   - [ ] From trading fees on Ethena's own exchange; it turns into a loss when volume falls
   > The hedge earns funding while perps trade above spot. When funding flips negative the shorts pay, and a reserve fund absorbs losses only up to its size.
5. In Terra's design, why did redemptions make UST's situation worse instead of restoring the peg?
   - [ ] Redemptions were paid in USDC, draining the reserve
   - [x] Each redeemed UST minted new LUNA that was sold, pushing LUNA down so the next redemption fetched fewer dollars
   - [ ] Redemptions burned LUNA, making it too scarce to trade
   - [ ] The oracle stopped reporting prices during redemptions
   > \(\Delta S_{\text{LUNA}} = q/P_{\text{LUNA}}\): the lower LUNA went, the more of it each redemption printed. The backing was consumed by the act of redeeming — a reflexive loop.
6. A new “stablecoin” offers 20% a year and says its strategy is managed by curators across several protocols. What should you ask first?
   - [ ] Which chain it is deployed on
   - [ ] How large its market cap is
   - [ ] Whether its token has a governance vote
   - [x] Where exactly the yield comes from, and who takes the loss if the strategy fails
   > Yield is payment for a risk. xUSD, deUSD and USDX show what happens when nobody can name the source; size and chain say nothing about solvency.

## @further
- [Sky (formerly MakerDAO): developer summary](https://sky.money/llms.txt) — USDS, sUSDS, the Sky Savings Rate and the USDC ↔ USDS conversion.
- [How USDe works (Ethena docs)](https://docs.ethena.fi/overview/how-usde-works.md) — the delta-neutral backing, minting and redemption.
- [Staking USDe (Ethena docs)](https://docs.ethena.fi/technical-design/staking-usde.md) — how sUSDe rewards are paid, and why they are never negative.
- [Ethena reserve fund](https://docs.ethena.fi/protocol-overview/reserve-fund.md) — the buffer against negative funding.
- [DefiLlama: UST supply history](https://stablecoins.llama.fi/stablecoin/3) — the supply path of Terra's UST through May 2022.
- [Options Path: perpetuals and funding](https://evidex-cloud.github.io/droplet-labs-options-path/) — the derivatives behind synthetic dollars, in depth.

## @next
Every design in this lesson is built from the same parts: pools that swap, vaults that lend, oracles that price and positions that hedge. What happens when anyone can snap those parts together inside one transaction? [[defi-intro]] opens the toolbox.
