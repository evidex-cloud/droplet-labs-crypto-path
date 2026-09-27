---
id: lending
prereqs: stablecoin-designs, defi-intro, oracles
demo: lending
---

# Lending: Over-collateralization, Health Factor & Liquidation

## @hook
Harbor's treasury needs 15,000 USDC for next season's servers but wants neither to sell its ETH nor to break its earmarked USDC reserve. A lending pool will lend it — to anyone, with no credit check — because the loan is over-collateralized, and because any stranger may sell part of the collateral the moment ETH drops below $1,818.18.

## @bridge
[[oracles]] gave contracts a trustworthy ETH price; [[stablecoin-designs]] showed a close cousin of today's topic, the vault that mints DAI against collateral; [[defi-intro]] introduced lending as one of DeFi's core building blocks. This lesson opens the pooled lending markets — Aave, Compound, Spark, Morpho — through the treasury's own loan. It builds Idea ④ — incentives: interest rates balance savers and borrowers, and a bonus pays strangers to keep the pool solvent. It leans on Idea ② — verification: every decision rests on the oracle's price.

## @intuition
Picture a pawn shop with no shopkeeper. You leave something valuable on the counter, take out a loan worth clearly less than it, and pay interest while the loan is open. A sign on the wall says what happens if the thing you left loses value: once it is worth too little compared with the loan, *anyone* who walks in may repay part of your loan and take part of your collateral at a small discount. Nobody checks who you are, because nobody needs to. The collateral is the whole guarantee.

That is a DeFi lending pool. On one side, **suppliers** deposit USDC and earn interest. On the other, **borrowers** lock collateral, such as ETH, and borrow USDC from the pool. The interest rate is not negotiated: a formula sets it from how much of the pool is already lent out. The collateral's value comes from an oracle, and **liquidators** — bots competing for the discount — clean up positions that get too risky.

> [!REMI] The treasury's first loan
> Harbor's treasury — soon to be governed by the Harbor DAO ([[daos]]) — keeps a 100,000 USDC reserve, but it is earmarked: Harbor plans to park its idle USDC in a tokenized T-bill fund ([[rwa]]), and 700 USDC is set aside to subsidize the Harbor Cup prediction market (the Cup prize itself will be 50,000 HBR). So instead of breaking the reserve or selling ETH, the treasury deposits **10 ETH**, worth $27,000 at an illustrative $2,700. The market lets ETH count for 82.5% of its value against the loan (the **liquidation threshold**). The treasury borrows **15,000 USDC**. Its **health factor** is \(27{,}000 \times 0.825 / 15{,}000 = 1.485\), and the position can be liquidated if ETH falls below **$1,818.18**, 32.7% below today's price.

<figure>
<svg viewBox="0 0 660 280" role="img" aria-label="Money flows in a pooled lending market">
<defs><marker id="lending-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="92" width="180" height="84" rx="10" class="fx-hl"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">USDC pool</text>
<text x="340" y="132" text-anchor="middle" class="fx-t-sm">supplied S = 1,000,000</text>
<text x="340" y="148" text-anchor="middle" class="fx-t-sm">borrowed B = 900,000</text>
<text x="340" y="164" text-anchor="middle" class="fx-t-sm">utilization U = 90%</text>
<rect x="270" y="16" width="140" height="36" rx="8" class="fx-box2"/><text x="340" y="39" text-anchor="middle" class="fx-t-b">ETH/USD oracle</text>
<line x1="340" y1="52" x2="340" y2="89" class="fx-line" marker-end="url(#lending-ah)"/><text x="348" y="76" class="fx-t-sm">price</text>
<rect x="16" y="36" width="160" height="48" rx="8" class="fx-box"/><text x="96" y="56" text-anchor="middle" class="fx-t-b">Suppliers</text><text x="96" y="73" text-anchor="middle" class="fx-t-sm">deposit USDC</text>
<rect x="484" y="36" width="160" height="48" rx="8" class="fx-box"/><text x="564" y="56" text-anchor="middle" class="fx-t-b">Harbor treasury</text><text x="564" y="73" text-anchor="middle" class="fx-t-sm">10 ETH locked</text>
<line x1="176" y1="66" x2="248" y2="104" class="fx-line" marker-end="url(#lending-ah)"/><text x="160" y="104" text-anchor="end" class="fx-t-sm">USDC in</text>
<line x1="250" y1="122" x2="178" y2="80" class="fx-line-ok fx-dash" marker-end="url(#lending-ah)"/><text x="206" y="130" text-anchor="end" class="fx-t-ok">supply rate</text>
<line x1="430" y1="104" x2="482" y2="72" class="fx-line" marker-end="url(#lending-ah)"/><text x="492" y="104" class="fx-t-sm">15,000 USDC out</text>
<line x1="484" y1="84" x2="432" y2="124" class="fx-line-bad fx-dash" marker-end="url(#lending-ah)"/><text x="470" y="130" class="fx-t-bad">borrow rate</text>
<rect x="16" y="210" width="160" height="48" rx="8" class="fx-box2"/><text x="96" y="230" text-anchor="middle" class="fx-t-b">Protocol reserve</text><text x="96" y="247" text-anchor="middle" class="fx-t-sm">10% of the interest</text>
<line x1="266" y1="176" x2="178" y2="218" class="fx-line" marker-end="url(#lending-ah)"/>
<rect x="484" y="210" width="160" height="48" rx="8" class="fx-bad"/><text x="564" y="230" text-anchor="middle" class="fx-t-b">Liquidators</text><text x="564" y="247" text-anchor="middle" class="fx-t-sm">act when HF &lt; 1</text>
<line x1="484" y1="222" x2="420" y2="178" class="fx-line-bad" marker-end="url(#lending-ah)"/><text x="560" y="274" text-anchor="middle" class="fx-t-bad">repay debt, take ETH + bonus</text>
</svg>
<figcaption>Figure 1 · A pooled lending market. Suppliers' USDC is lent to borrowers against collateral; borrowers pay the borrow rate, suppliers receive the smaller supply rate, and a slice goes to the protocol's reserve. The oracle prices the collateral, and liquidators step in when a position's health factor drops below 1.</figcaption>
</figure>

> [!THINK] ETH falls 20%, to $2,160. Is the treasury liquidated?
> Predict before you open the answer.
> ---
> No. The collateral is now worth $21,600; \(21{,}600 \times 0.825 / 15{,}000 = 1.188\), still above 1. The health factor falls in proportion to the price, so it takes a 32.7% drop — to $1,818.18 — to reach 1. A 20% drop eats more than half of the safety margin, though, which is why a treasury should act long before the line.

We'll take it in six parts:

- ① Pooled lending: supply, borrow, utilization
- ② Interest-rate models: the kink
- ③ LTV, liquidation threshold and the health factor
- ④ Liquidation: close factor, bonus and bad debt
- ⑤ Risk tools and market designs: isolation, e-mode, Morpho, looping
- ⑥ State of play (September 2026)

## @mechanics

### ① Pooled lending: supply, borrow, utilization

In a pooled market, lenders do not pick borrowers. Every supplier's USDC goes into one pool; every borrower draws from it. Suppliers receive an interest-bearing token (aUSDC in Aave, for example) whose balance grows as interest accrues; borrowers' debt grows by a variable index. The key state variable is how much of the pool is lent out:

$$
U = \frac{B}{S}
$$

where \(U\) is the **utilization**, \(B\) the total amount borrowed and \(S\) the total amount supplied. A pool with 1,000,000 USDC supplied and 900,000 borrowed has \(U = 90\%\).

Utilization is also a liquidity warning. The USDC that is lent out is not in the pool: at \(U = 100\%\) suppliers cannot withdraw until someone repays. Rates must therefore climb steeply as \(U\) approaches 100%, both to attract new deposits and to push borrowers to repay.

### ② Interest-rate models: the kink

Most pools use a piecewise-linear **kinked** rate: gentle up to an optimal utilization \(U^{*}\), steep beyond it.

$$
r_b(U) =
\begin{cases}
r_0 + s_1 \dfrac{U}{U^{*}} & U \le U^{*} \\[8pt]
r_0 + s_1 + s_2 \dfrac{U - U^{*}}{1 - U^{*}} & U > U^{*}
\end{cases}
$$

where \(r_b\) is the borrow rate (per year), \(r_0\) the base rate, \(s_1\) the slope up to the kink, \(s_2\) the slope beyond it, and \(U^{*}\) the utilization at the kink. Suppliers earn less than borrowers pay, because only the borrowed part earns interest and the protocol keeps a cut:

$$
r_s = r_b \cdot U \cdot (1 - \mathrm{rf})
$$

where \(r_s\) is the supply rate and \(\mathrm{rf}\) the **reserve factor**, the protocol's share of interest.

> [!EXAMPLE] The course's rate model, point by point
> With \(r_0 = 0\), \(s_1 = 4\%\), \(s_2 = 60\%\), \(U^{*} = 90\%\):
>
> | Utilization | Borrow rate | Supply rate (rf = 10%) |
> |---|---|---|
> | 50% | 2.222% | 1.00% |
> | 90% (the kink) | 4.00% | 3.24% |
> | 95% | 34.00% | 29.07% |
> | 100% | 64.00% | 57.60% |
>
> At the kink, \(r_s = 4\% \times 0.9 \times 0.9 = 3.24\%\). Five points of utilization past the kink multiply the borrow rate by 8.5. Large borrowers move the rate themselves: if the treasury takes its 15,000 USDC from a pool of 1,000,000 that was already at 90%, utilization jumps to 91.5% and the rate from 4.00% to **13.0%**.

Real parameters differ by asset. As of September 27, 2026, Aave v3's USDC market on Ethereum used \(U^{*} = 94\%\), \(s_1 = 4.4\%\), \(s_2 = 10\%\) (a maximum of 14.4%) and a 10% reserve factor. It showed a 4.32% borrow rate, which implies \(U \approx 92.3\%\); the formula then gives a supply rate of about \(4.32\% \times 0.923 \times 0.9 = 3.59\%\) (the market showed 3.58%). The WETH market's kink was at 92% with slopes of 2.2% and 6%. Aave accrues interest every second, so a 4.32% APR compounds to \(e^{0.0432} - 1 = 4.41\%\) APY: on 15,000 USDC about $662 a year — if the rate stayed put, which a variable rate never promises.

::demo[lending-rates]

<figure>
<svg viewBox="0 0 640 290" role="img" aria-label="Kinked borrow-rate curves: the course standard and Aave v3 USDC">
<defs><marker id="lending-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="70" y1="250" x2="628" y2="250" class="fx-axis" marker-end="url(#lending-ah2)"/>
<line x1="70" y1="250" x2="70" y2="28" class="fx-axis" marker-end="url(#lending-ah2)"/>
<line x1="556" y1="40" x2="556" y2="250" class="fx-line-muted fx-dash"/>
<polyline points="70,250 556,238.3 610,62.3" fill="none" class="fx-line-hl fx-line-thick"/>
<polyline points="70,250 577.6,236.8 610,206.8" fill="none" class="fx-line-blue fx-dash"/>
<circle cx="340" cy="243.3" r="4" class="fx-fill-orange"/><circle cx="556" cy="238.3" r="4" class="fx-fill-orange"/><circle cx="583" cy="150.3" r="4" class="fx-fill-red"/><circle cx="568.4" cy="237" r="4" class="fx-fill-blue"/>
<text x="340" y="232" text-anchor="middle" class="fx-t-sm">U 50%: 2.22%</text>
<text x="548" y="224" text-anchor="end" class="fx-t-hl">kink U* = 90%: 4.00%</text>
<text x="575" y="152" text-anchor="end" class="fx-t-bad">U 95%: 34.00%</text>
<text x="600" y="72" text-anchor="end" class="fx-t-bad">100%: 64%</text>
<text x="552" y="198" text-anchor="end" class="fx-t-blue">Aave v3 USDC: 4.32% at U ≈ 92.3%</text>
<text x="80" y="46" class="fx-t-sm">thick: course model (U* 90%, slopes 4% / 60%)</text>
<text x="80" y="64" class="fx-t-blue">dashed: Aave v3 USDC, Sept 2026 (U* 94%, 4.4% / 10%)</text>
<text x="62" y="254" text-anchor="end" class="fx-t-sm">0%</text>
<text x="62" y="194" text-anchor="end" class="fx-t-sm">20%</text>
<text x="62" y="134" text-anchor="end" class="fx-t-sm">40%</text>
<text x="62" y="74" text-anchor="end" class="fx-t-sm">60%</text>
<text x="70" y="266" text-anchor="middle" class="fx-t-sm">0%</text>
<text x="205" y="266" text-anchor="middle" class="fx-t-sm">25%</text>
<text x="340" y="266" text-anchor="middle" class="fx-t-sm">50%</text>
<text x="475" y="266" text-anchor="middle" class="fx-t-sm">75%</text>
<text x="610" y="266" text-anchor="middle" class="fx-t-sm">100%</text>
<text x="620" y="284" text-anchor="end" class="fx-t-sm">utilization U = borrowed ÷ supplied</text>
<text x="76" y="24" class="fx-t-sm">borrow rate (APR)</text>
</svg>
<figcaption>Figure 2 · Two kinked rate curves. Below the kink, borrowing is cheap and rates barely move; past it, every point of utilization costs a lot — the pool is protecting its last dollars of liquidity. Aave's real USDC curve is flatter past its kink than the course model, and sits just below its own kink as of September 2026.</figcaption>
</figure>

### ③ LTV, liquidation threshold and the health factor

Three numbers describe each collateral asset:

- **Loan-to-value (LTV)**: how much you may borrow, as a share of the collateral's value, when you open or increase a loan.
- **Liquidation threshold (LT)**: the share at which the position becomes liquidatable. It is always above the LTV, which leaves a buffer.
- **Liquidation bonus**: the discount a liquidator receives on the collateral it takes.

As of September 27, 2026, Aave v3's WETH market used LTV 80.5%, LT 83% and a 5% bonus; USDC as collateral used LTV 75%, LT 78% and 4.5%. The course's story uses an illustrative LT of 82.5% for ETH. The **health factor** compares the collateral, weighted by its thresholds, with the debt:

$$
\mathrm{HF} = \frac{\sum_i C_i \cdot \mathrm{LT}_i}{D}
$$

where \(C_i\) is the current value of collateral asset \(i\) (from the oracle), \(\mathrm{LT}_i\) its liquidation threshold, and \(D\) the value of all debt including accrued interest. \(\mathrm{HF} \ge 1\) is safe; \(\mathrm{HF} < 1\) invites liquidation. With a single collateral asset, the health factor hits 1 at the **liquidation price**:

$$
P_{\text{liq}} = \frac{D}{n \cdot \mathrm{LT}}
$$

where \(n\) is the number of collateral units (10 ETH) and \(P_{\text{liq}}\) the price per unit at which \(\mathrm{HF} = 1\).

> [!EXAMPLE] The treasury's position
> \(\mathrm{HF} = \dfrac{27{,}000 \times 0.825}{15{,}000} = 1.485\) and \(P_{\text{liq}} = \dfrac{15{,}000}{10 \times 0.825} = \$1{,}818.18\).
> Because \(\mathrm{HF}\) is proportional to the price, a table is easy: $2,400 → 1.32; $2,000 → 1.10; $1,818.18 → 1.00; $1,800 → 0.99; $1,727.27 → 0.95; $1,400 → 0.77.
> Adding 5,000 USDC as extra collateral (LT 78%) lifts it to \((27{,}000 \times 0.825 + 5{,}000 \times 0.78) / 15{,}000 = 1.745\). At Aave's 80.5% LTV the treasury could have borrowed up to $21,735 — but a position opened right at the LTV has \(\mathrm{HF} = \mathrm{LT}/\mathrm{LTV} = 0.83 / 0.805 = 1.03\), a 3% cushion.

Two quiet forces push \(\mathrm{HF}\) down even when nothing dramatic happens: interest adds to \(D\) every second, and the oracle's price can lag or jump ([[oracles]]). Protocols expose the numbers directly; a treasury dashboard or bot reads them with one call:

```solidity
// fragment — Aave v3 IPool
function getUserAccountData(address user)
    external
    view
    returns (
        uint256 totalCollateralBase,  // in the oracle's base unit
        uint256 totalDebtBase,
        uint256 availableBorrowsBase,
        uint256 currentLiquidationThreshold,
        uint256 ltv,
        uint256 healthFactor          // 1e18 = 1.0
    );
```

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="The treasury's health factor as a function of the ETH price, with liquidation zones">
<defs><marker id="lending-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="246.7" y="30" width="363.3" height="220" class="fx-area-ok"/>
<rect x="227.1" y="30" width="19.6" height="220" class="fx-area-hl"/>
<rect x="70" y="30" width="157.1" height="220" class="fx-area-bad"/>
<line x1="70" y1="250" x2="628" y2="250" class="fx-axis" marker-end="url(#lending-ah3)"/>
<line x1="70" y1="250" x2="70" y2="26" class="fx-axis"/>
<line x1="70" y1="145" x2="610" y2="145" class="fx-line-muted fx-dash"/>
<line x1="70" y1="150.3" x2="610" y2="150.3" class="fx-line-muted fx-dash"/>
<line x1="70" y1="192.2" x2="610" y2="47.9" class="fx-line-hl fx-line-thick"/>
<circle cx="437.2" cy="94.1" r="5" class="fx-fill-orange"/>
<circle cx="246.7" cy="145" r="5" class="fx-fill-ink"/>
<circle cx="156.4" cy="169.1" r="5" class="fx-fill-red"/>
<text x="445" y="112" class="fx-t-b">$2,700 · HF 1.485</text>
<text x="254" y="166" class="fx-t-sm">$1,818.18 · HF 1.00</text>
<text x="164" y="188" class="fx-t-bad">$1,400 · HF 0.77</text>
<text x="500" y="48" class="fx-t-ok">safe: HF ≥ 1</text>
<text x="78" y="48" class="fx-t-bad">HF &lt; 0.95: up to 100%</text>
<text x="78" y="64" class="fx-t-bad">of the debt at once</text>
<text x="62" y="254" text-anchor="end" class="fx-t-sm">0</text>
<text x="62" y="201" text-anchor="end" class="fx-t-sm">0.5</text>
<text x="62" y="149" text-anchor="end" class="fx-t-sm">1.0</text>
<text x="62" y="96" text-anchor="end" class="fx-t-sm">1.5</text>
<text x="62" y="44" text-anchor="end" class="fx-t-sm">2.0</text>
<text x="70" y="266" text-anchor="middle" class="fx-t-sm">$1,000</text>
<text x="178" y="266" text-anchor="middle" class="fx-t-sm">$1,500</text>
<text x="286" y="266" text-anchor="middle" class="fx-t-sm">$2,000</text>
<text x="394" y="266" text-anchor="middle" class="fx-t-sm">$2,500</text>
<text x="502" y="266" text-anchor="middle" class="fx-t-sm">$3,000</text>
<text x="610" y="266" text-anchor="middle" class="fx-t-sm">$3,500</text>
<text x="620" y="284" text-anchor="end" class="fx-t-sm">ETH price (illustrative)</text>
<text x="70" y="296" class="fx-t-sm">narrow band: 0.95 ≤ HF &lt; 1, at most 50% of the debt per liquidation</text>
</svg>
<figcaption>Figure 3 · With one collateral asset, the health factor is a straight line through the origin: \(\mathrm{HF} = P / 1{,}818.18\) for the treasury's loan. Above $1,818.18 the position is safe; in the narrow band down to $1,727.27 a liquidator may repay up to half of the debt; below it, all of it.</figcaption>
</figure>

### ④ Liquidation: close factor, bonus and bad debt

When \(\mathrm{HF} < 1\), anyone may call the pool's liquidation function:

```solidity
// fragment — Aave v3 IPool
function liquidationCall(
    address collateralAsset,  // WETH
    address debtAsset,        // USDC
    address user,             // the treasury's address
    uint256 debtToCover,      // up to the close factor
    bool receiveAToken        // take aWETH instead of WETH
) external;
```

The liquidator repays part of the debt and receives collateral worth that amount plus the bonus:

$$
\text{seized} = \text{repay} \times (1 + b), \qquad \mathrm{HF}' = \frac{(C - \text{seized}) \cdot \mathrm{LT}}{D - \text{repay}}
$$

where \(b\) is the liquidation bonus, \(C\) and \(D\) the collateral and debt before, and \(\mathrm{HF}'\) the health factor afterwards. How much may be repaid at once is the **close factor**. Since Aave v3.3 it is up to 50% of the debt while \(\mathrm{HF} > 0.95\) and both collateral and debt are worth at least $2,000; up to 100% when \(\mathrm{HF} \le 0.95\) or either side is below $2,000. A partial liquidation must also leave at least $1,000 on each side, so no unliquidatable dust remains.

> [!EXAMPLE] ETH at $1,800: a partial liquidation
> Collateral $18,000, debt $15,000, \(\mathrm{HF} = 0.99\). The close factor is 50%, so a liquidator repays **$7,500** and receives \(7{,}500 \times 1.05 = \$7{,}875\) of ETH — 4.375 ETH — earning **$375** before gas. The treasury is left with 5.625 ETH and $7,500 of debt, \(\mathrm{HF}' = \dfrac{10{,}125 \times 0.825}{7{,}500} = 1.114\), and a new liquidation price of $1,616.16. The treasury's cost: the $375 bonus, plus having sold 4.375 ETH near the bottom.

Liquidators are paid by the bonus, and they compete for it: bots watch every position and the oracle, and race to be first in the block after a price update — a form of MEV ([[mev]]). A liquidator needs no capital of its own: a flash loan can fund the repayment, the seized ETH can be swapped for USDC, and the loan repaid within the same transaction.

**Bad debt** appears when collateral falls in value faster than liquidators can act. Suppose ETH gaps from just above $1,818 straight to $1,400 before any liquidation lands. The collateral is now worth $14,000, \(\mathrm{HF} = 0.77\), the close factor is 100% — but seizing \(D \times 1.05 = \$15{,}750\) would need more collateral than exists. The liquidator takes all $14,000 of ETH for \(14{,}000 / 1.05 = \$13{,}333.33\) of debt, and **$1,666.67** of debt is left with no collateral behind it. Someone must absorb that loss: the suppliers, or a backstop. In Aave's case the Umbrella system, live since June 2025, burns staked aTokens or GHO to cover bad debt.

> [!WARN] Liquidations can feed on themselves
> A liquidator who seizes ETH usually sells it, pushing the ETH price down, which pushes more positions below \(\mathrm{HF} = 1\), which triggers more selling. On October 10–11, 2025, more than $19 billion of positions were liquidated across crypto markets, the largest cascade on record. Keep a treasury loan far from the line, watch it, and repay or add collateral early; [[defi-attacks]] models the cascade.

### ⑤ Risk tools and market designs: isolation, e-mode, Morpho, looping

Pools do not list every asset on equal terms. Aave uses several tools:

- **Supply and borrow caps** limit how much of an asset can enter the pool or be lent out, bounding the damage a bad price for that asset can do.
- **Isolation mode**: a newly listed or risky collateral can only back borrowing of selected stablecoins, up to a total debt ceiling. It cannot be mixed with other collateral.
- **Efficiency mode (e-mode)**: when collateral and debt move together — ETH against liquid-staking ETH, or one stablecoin against another — the pool allows much higher LTVs and thresholds inside that category.

**Morpho** takes a different route. Instead of one big pool with many assets, Morpho Blue creates **isolated markets**, each defined by five immutable parameters: loan token, collateral token, oracle, interest-rate model and liquidation LTV (LLTV). LLTVs come from a fixed menu (38.5%, 62.5%, 77%, 86%, 91.5%, 94.5%, 96.5%, 98%). Liquidators may repay up to 100% of the debt and earn an incentive of

$$
\mathrm{LIF} = \min\!\left(1.15,\ \frac{1}{0.3 \cdot \mathrm{LLTV} + 0.7}\right)
$$

where \(\mathrm{LIF}\) is the liquidation incentive factor (collateral received per unit of debt repaid). For an 86% LLTV, \(\mathrm{LIF} = 1/0.958 = 1.044\), a 4.4% bonus; the closer the LLTV to 100%, the smaller the bonus. On top of the markets, **vaults** run by curators decide where depositors' money is lent — which moves the risk from the protocol to the curator's judgment.

Finally, **looping**: deposit ETH, borrow USDC, buy more ETH, deposit it, and repeat. Borrowing a fraction \(r\) of each new deposit's value builds exposure

$$
E = \frac{C_0}{1 - r}
$$

where \(C_0\) is the starting collateral and \(r\) the fraction re-borrowed each round. With \(r = 1/2\) the treasury would hold 20 ETH against $27,000 of debt (\(\mathrm{HF} = 1.65\), liquidation at $1,636.36); with \(r = 2/3\), 30 ETH against $54,000 (\(\mathrm{HF} = 1.24\), liquidation at $2,181.82, only 19.2% below today). Looping multiplies both the exposure and the fragility; [[restaking]] shows where it is used for staking yield.

### ⑥ State of play (September 2026)

> [!FACT] Lending markets as of September 27, 2026
> - **Size.** DefiLlama's lending category holds $55.2B of deposits (TVL) with $31.0B borrowed. Aave v3 and v4 together hold about 34% of the TVL and 42% of borrowing; Morpho about 20% and 18%.
> - **Aave.** v3 holds $18.3B, down from a $45.4B peak on Oct 7, 2025. **Aave v4** has been live on Ethereum since March 30, 2026, with a hub-and-spoke design (Core, Prime and Plus liquidity hubs; spokes such as Lido, EtherFi, Kelp, Ethena and Lombard) and $637M of TVL. Aave's GHO stablecoin is about $698M.
> - **Morpho** is at a record $11.08B TVL with $5.43B borrowed (DefiLlama; Morpho reported $14B of deposits in August 2026). Coinbase has offered BTC-backed USDC loans through Morpho on Base since January 2025, and Morpho's fixed-rate, fixed-term product went live on Base on July 21, 2026.
> - **Others.** SparkLend $5.65B TVL ($2.84B borrowed), Maple $3.0B, Compound v3 $1.52B.
> - **Stress.** On April 18, 2026, a forged bridge message released 116,500 rsETH; 89,567 of them were deposited on Aave v3 to borrow WETH and wstETH. Aave froze the markets and, by reported estimates, faced $123–230M of potential bad debt; its token buybacks have been paused since April 19, 2026.

For Harbor's treasury the practical rules are short: borrow well below the limit (the treasury's 1.485 leaves a 32.7% cushion), set alerts at a health factor of about 1.3, keep USDC ready to repay, remember the rate is variable and can jump past the kink, and never loop treasury funds.

## @analogy
Back to the pawn shop with no shopkeeper, now with the whole rulebook on the wall. You leave your gold watch — the treasury's ETH — and take cash worth well under its value. The shop has no appraiser; a clock on the wall, fed by an outside service, shows what gold watches fetch right now. A second board shows the interest rate, and it rises sharply whenever the cash drawer is almost empty, so savers are tempted to add cash and borrowers to bring some back. When the clock says your watch, counted at 82.5% of its value, is worth less than what you owe, the rule kicks in: any passer-by may pay off half your loan and take watch-value worth 5% more than they paid. They come quickly, because that 5% is free money.

Most of this maps cleanly. The savers are suppliers, the drawer's emptiness is utilization, the passer-by is a liquidator, the 5% is the bonus, and "half your loan" is the close factor. The rule that nobody asks who you are is over-collateralization: a loan that is always worth less than the collateral needs no trust.

The analogy fails where it matters most. A real pawnbroker gives you a phone call and a grace period; here the sale can happen in the very next block, at a price chosen by a formula. The clock on the wall is an oracle, and if it lags, jumps or is misconfigured, healthy watches get sold or bad ones don't. And if the price of gold watches collapses overnight, the shop can end up holding watches worth less than the cash it lent — the bad debt that someone, somewhere, must absorb.

## @misconceptions
- **“DeFi lending needs a credit score.”** — It needs collateral instead. Every loan is worth less than what backs it, so the protocol never has to know who the borrower is — and cannot lend to anyone without assets.
- **“Liquidation takes all my collateral.”** — Usually only part of it. While \(\mathrm{HF} > 0.95\) at most half the debt is repaid per liquidation, and you lose roughly the repaid amount plus the bonus; the rest stays yours.
- **“A health factor of exactly 1 is fine.”** — 1 is the line itself. Interest accrual or a small price move pushes it below, and liquidators act in the same block.
- **“LTV and liquidation threshold are the same number.”** — LTV caps how much you can borrow; the threshold decides when you get liquidated. The gap between them (80.5% versus 83% for Aave's WETH) is the buffer.
- **“My borrow rate is fixed when I take the loan.”** — Pool rates are variable and follow utilization; five points past the kink can multiply the rate several times. Fixed-rate products exist separately, such as Morpho's term loans launched on Base in 2026.
- **“Suppliers earn the rate that borrowers pay.”** — Suppliers earn \(r_b \cdot U \cdot (1 - \mathrm{rf})\): 3.24% when borrowers pay 4% at 90% utilization with a 10% reserve factor.

## @takeaways
- Pooled lending lets anyone supply or borrow without identity because every loan is over-collateralized; utilization \(U = B/S\) drives the interest rate.
- Kinked rate models keep rates low up to an optimal utilization and raise them steeply beyond it; suppliers earn \(r_b \cdot U \cdot (1 - \mathrm{rf})\).
- The health factor \(\sum C_i \mathrm{LT}_i / D\) summarizes a position: the treasury's 10 ETH against 15,000 USDC gives 1.485 and a liquidation price of $1,818.18.
- Liquidators repay part of the debt for collateral plus a bonus (50% or 100% close factor on Aave since v3.3); a sudden gap can leave bad debt that suppliers or a backstop must absorb.
- Isolation, e-mode, caps and Morpho's isolated markets are ways of pricing asset-specific risk; looping multiplies exposure and pulls the liquidation price closer.

## @quiz
1. The treasury has 10 ETH as collateral (LT 82.5%) and owes 15,000 USDC. ETH falls to $2,000. What is the health factor?
   - [ ] 1.485
   - [ ] 0.75
   - [x] 1.10
   - [ ] 1.33
   > \(\mathrm{HF} = 20{,}000 \times 0.825 / 15{,}000 = 1.10\). It is still above 1, but the price is now only 9% above the $1,818.18 liquidation line.
2. At $1,800 the treasury's HF is 0.99 and the close factor is 50%. A liquidator repays $7,500 of debt with a 5% bonus. How much ETH does it receive?
   - [ ] $7,500 worth, 4.17 ETH
   - [x] $7,875 worth, 4.375 ETH
   - [ ] All 10 ETH
   - [ ] $15,750 worth, 8.75 ETH
   > Seized = repay × 1.05 = $7,875, and \(7{,}875 / 1{,}800 = 4.375\) ETH. The liquidator earns $375 before gas; the treasury's HF recovers to 1.114.
3. In the course's rate model (kink at 90%, slopes 4% and 60%), utilization rises from 90% to 95%. What happens to the borrow rate, and why is it designed that way?
   - [ ] It rises from 4% to about 4.2%, because the curve is linear
   - [ ] It stays at 4%, because rates only change at governance votes
   - [x] It jumps from 4% to 34%, to attract new deposits and push borrowers to repay before the pool runs dry
   - [ ] It falls, because more borrowing means more interest to share
   > Past the kink the slope is 60% over the last 10% of utilization: \(4\% + 60\% \times 5/10 = 34\%\). The steep part protects the pool's remaining liquidity so suppliers can still withdraw.
4. Borrowers pay 4% at 90% utilization, and the reserve factor is 10%. What do suppliers earn?
   - [ ] 4%
   - [ ] 3.6%
   - [x] 3.24%
   - [ ] 0.4%
   > \(r_s = 4\% \times 0.9 \times (1 - 0.1) = 3.24\%\). Only 90% of the pool earns interest, and the protocol keeps a tenth of what is paid.
5. When does a lending pool end up with bad debt?
   - [ ] Whenever a position is liquidated
   - [ ] When utilization reaches 100%
   - [x] When the collateral's value falls below the debt before liquidations can complete, for example after a sudden price gap
   - [ ] When the borrower stops paying interest for a month
   > Liquidations only work while the collateral covers the debt plus the bonus. A gap from above $1,818 to $1,400 leaves the treasury's collateral at $14,000 against $15,000 of debt: after the liquidator takes all of it, $1,666.67 of debt has nothing behind it.
6. The treasury loops its 10 ETH up to 30 ETH of exposure with $54,000 of debt. What happens to its liquidation price?
   - [ ] It stays at $1,818.18, because the LT is unchanged
   - [ ] It falls to $1,636.36
   - [x] It rises to $2,181.82, only 19.2% below $2,700
   - [ ] It rises to $2,700, so the loop is liquidated immediately
   > \(P_{\text{liq}} = 54{,}000 / (30 \times 0.825) = \$2{,}181.82\). Looping triples the exposure but brings the liquidation line much closer to today's price.

## @further
- [Aave: liquidations (help center)](https://aave.com/help/borrowing/liquidations) — health factor, close factor and bonus explained by the protocol itself.
- [Aave v4 is live on Ethereum (Mar 2026)](https://aave.com/blog/aave-v4-live-ethereum) — hubs, spokes and the other v4 changes.
- [Aave v3 core contracts (GitHub)](https://github.com/aave/aave-v3-core) — the `Pool`, the interest-rate strategy and the liquidation logic.
- [Morpho docs: Morpho Blue markets](https://docs.morpho.org/learn/concepts/blue) — isolated markets defined by five parameters, and the LLTV menu.
- [Morpho docs: liquidation](https://docs.morpho.org/learn/concepts/liquidation) — the liquidation incentive formula used above.
- [Aave governance: the rsETH incident](https://governance.aave.com/t/24580) — how a bridge exploit turned into a lending-market emergency in April 2026.

## @next
The treasury now pays interest, and Remi's pool pays its LPs 0.30% on every trade. But after arbitrageurs have picked at the pool every block, do the LPs actually come out ahead of simply holding? [[lp-economics]] does the accounting: fees, impermanent loss and loss-versus-rebalancing.
