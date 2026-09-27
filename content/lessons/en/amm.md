---
id: amm
prereqs: defi-intro, erc20
demo: amm
---

# Automated Market Makers: x · y = k

## @hook
HBR needs a market on day one, and no professional market maker will quote a two-cent game token at 3 a.m. An automated market maker replaces the order book with a pool of two tokens and one rule — never let \(x \cdot y\) fall. Anyone can trade at any time, and the price moves by itself.

## @bridge
In [[defi-intro]] DeFi became a set of open contracts you can snap together, and [[erc20]] showed that a token is just a balance table inside a contract. So how can a contract *trade* one token for another, with nobody on the other side? This lesson opens the simplest answer: the constant-product pool behind Harbor's launch. It builds Idea ④ — incentives: nobody is paid to quote a price, yet liquidity providers earn fees and arbitrageurs keep the price honest. It rests on Idea ① — state: a pool is two numbers, and every swap is a state transition.

## @intuition
Picture how a stock exchange works. Buyers post bids, sellers post asks, and an **order book** matches them. Professional market makers stand in the middle, quoting both sides all day and earning the spread. That works for Apple shares. It works badly for HBR on launch day: the token is new, trading is thin, and a market maker would have to hold inventory, run servers and watch the price around the clock — for a token worth two cents.

An **automated market maker** (AMM) drops the order book. It is a contract that holds two tokens and follows one rule. Remi seeds Harbor's launch pool with the 5,000,000 HBR of the liquidity allocation and 100,000 USDC. The pool's price is simply the ratio of what it holds:

$$
P = \frac{y}{x} = \frac{100{,}000 \text{ USDC}}{5{,}000{,}000 \text{ HBR}} = \$0.02 \text{ per HBR}
$$

Here \(x\) is the pool's HBR reserve, \(y\) its USDC reserve, and \(P\) the price quoted in USDC per HBR. At that price the 100,000,000 HBR supply has a fully diluted value of $2,000,000.

The rule is **constant product**: after any trade, the product \(x \cdot y\) must not go down. Before anyone trades it is \(k = 5{,}000{,}000 \times 100{,}000 = 5 \times 10^{11}\). If Sam puts USDC in, the contract lets HBR out only as far as the product allows. There is no admin, no price feed and no counterparty — just the curve.

<figure>
<svg viewBox="0 0 640 320" role="img" aria-label="The constant-product curve with the launch pool and Sam's swap">
<defs><marker id="amm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="70" y1="270" x2="628" y2="270" class="fx-axis" marker-end="url(#amm-ah)"/>
<line x1="70" y1="270" x2="70" y2="24" class="fx-axis" marker-end="url(#amm-ah)"/>
<text x="70" y="288" text-anchor="middle" class="fx-t-sm">2.5M</text>
<text x="250" y="288" text-anchor="middle" class="fx-t-sm">5M</text>
<text x="430" y="288" text-anchor="middle" class="fx-t-sm">7.5M</text>
<text x="610" y="288" text-anchor="middle" class="fx-t-sm">10M</text>
<text x="62" y="260" text-anchor="end" class="fx-t-sm">50k</text>
<text x="62" y="194" text-anchor="end" class="fx-t-sm">100k</text>
<text x="62" y="127" text-anchor="end" class="fx-t-sm">150k</text>
<text x="62" y="61" text-anchor="end" class="fx-t-sm">200k</text>
<text x="620" y="310" text-anchor="end" class="fx-t-sm">HBR in the pool (x)</text>
<text x="80" y="20" class="fx-t-sm">USDC in the pool (y)</text>
<polyline points="70.0,56.7 79.0,69.4 88.0,80.9 97.0,91.4 106.0,101.1 115.0,110.0 124.0,118.2 133.0,125.8 142.0,132.9 151.0,139.4 160.0,145.6 169.0,151.3 178.0,156.7 187.0,161.7 196.0,166.5 205.0,171.0 214.0,175.2 223.0,179.2 232.0,183.0 241.0,186.6 250.0,190.0 259.0,193.3 268.0,196.3 277.0,199.3 286.0,202.1 295.0,204.8 304.0,207.4 313.0,209.9 322.0,212.2 331.0,214.5 340.0,216.7 349.0,218.8 358.0,220.8 367.0,222.7 376.0,224.6 385.0,226.4 394.0,228.1 403.0,229.8 412.0,231.4 421.0,232.9 430.0,234.4 439.0,235.9 448.0,237.3 457.0,238.7 466.0,240.0 475.0,241.3 484.0,242.5 493.0,243.7 502.0,244.9 511.0,246.0 520.0,247.1 529.0,248.2 538.0,249.3 547.0,250.3 556.0,251.3 565.0,252.2 574.0,253.2 583.0,254.1 592.0,255.0 601.0,255.8 610.0,256.7" fill="none" class="fx-line-hl"/>
<line x1="142" y1="150" x2="358" y2="230" class="fx-line-muted fx-dash"/>
<line x1="250" y1="190" x2="217.4" y2="176.7" class="fx-line-bad"/>
<circle cx="250" cy="190" r="5" class="fx-fill-orange"/>
<circle cx="217.4" cy="176.7" r="5" class="fx-fill-red"/>
<circle cx="144.6" cy="134.8" r="4" class="fx-fill-muted"/>
<text x="256" y="183" class="fx-t-b">A</text>
<text x="222" y="167" class="fx-t-b">C</text>
<text x="152" y="120" class="fx-t-sm">D · price 2×: 141,421 USDC</text>
<rect x="392" y="34" width="238" height="106" rx="8" class="fx-box"/>
<text x="404" y="54" class="fx-t-sm">A · launch: 5.00M HBR, 100,000 USDC</text>
<text x="404" y="72" class="fx-t-sm">C · after Sam's 10,000 USDC buy:</text>
<text x="404" y="88" class="fx-t-sm">     4.55M HBR, 110,000 USDC</text>
<text x="404" y="108" class="fx-t-sm">dashed tangent at A: slope $0.0200</text>
<text x="404" y="126" class="fx-t-bad">red chord A→C: slope $0.0221</text>
</svg>
<figcaption>Figure 1 · The launch pool lives on the curve \(x \cdot y = 5 \times 10^{11}\). A swap moves the pool along it: the slope of the tangent is the spot price, the slope of the chord is the average price Sam actually pays. Doubling the price (point D) takes 41,421 USDC before fees. The curve never touches either axis, so the pool can never be emptied.</figcaption>
</figure>

> [!REMI] Sam's first HBR
> Sam wants HBR for the in-game shop and asks two questions: what do 1,000 USDC buy, and what do 10,000 USDC buy? The pool's answer: **49,357.90 HBR** for 1,000 USDC (an average of $0.02026, 1.3% above the $0.02 spot price) and **453,305.45 HBR** for 10,000 USDC (an average of $0.02206, 9.3% above spot). Ten times the money buys only 9.2 times the tokens.

> [!THINK] The pool quotes $0.02. Why don't 10,000 USDC buy 500,000 HBR?
> Predict before you open the answer.
> ---
> Because every HBR Sam takes makes the rest scarcer. The pool never sells at one price: it walks along the curve, and each step costs a little more than the last. Without the fee the pool would pay 454,545 HBR. The missing 45,455 HBR are the price moving against Sam; only about 1,240 HBR are the 0.30% fee. Keep buying and the price rises without limit: the curve never reaches the axis, so no amount of USDC can take the last HBR.

Two groups of people make this machine work, and the machine pays both. **Liquidity providers** (LPs) deposit the two tokens; every trade pays a 0.30% fee that stays in the pool, so their share of it grows. **Arbitrageurs** compare the pool's price with other markets; when Sam's big buy lifts the pool above the price elsewhere, someone sells HBR into it for a profit, and that trade pulls the price back. The contract has no idea what HBR is "worth". It only knows its two reserves; the market outside supplies the rest.

We'll take it in six parts:

- ① The invariant and the swap formula
- ② Price impact, slippage and the router's safety checks
- ③ The exact on-chain math: Uniswap v2 in integers
- ④ Liquidity providers and LP shares
- ⑤ Arbitrage: who keeps the price honest
- ⑥ Other curves, and the state of play (2026)

## @mechanics

### ① The invariant and the swap formula

A pool's state is two numbers, the reserves \((x, y)\). A swap pays in \(\Delta x\) of one token and takes out \(\Delta y\) of the other. The fee \(f\) is charged on the input: only \(\Delta x(1-f)\) counts toward the invariant, while the whole \(\Delta x\) stays in the pool. Requiring \((x + \Delta x(1-f))(y - \Delta y) = xy\) and solving for the output gives the swap formula:

$$
\Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}
$$

where \(x\) is the reserve of the token you pay in, \(y\) the reserve of the token you receive, \(\Delta x\) the amount you pay, \(\Delta y\) the amount you get, and \(f = 0.003\) the fee. Sam pays USDC and receives HBR, so in Sam's trades the USDC reserve plays the role of \(x\).

> [!EXAMPLE] Sam's two buys, step by step
> 1,000 USDC in; after the fee, \(1{,}000 \times 0.997 = 997\) USDC count:
> $$
> \Delta_{\text{HBR}} = \frac{5{,}000{,}000 \times 997}{100{,}000 + 997} = 49{,}357.90 \text{ HBR}
> $$
> 10,000 USDC in: \(\dfrac{5{,}000{,}000 \times 9{,}970}{109{,}970} = 453{,}305.45\) HBR.
>
> | Buy | HBR out | Average price | Price impact (ex-fee) | Spot after |
> |---|---|---|---|---|
> | 1,000 USDC | 49,357.90 | $0.0202602 | 0.987% | $0.0204014 (+2.01%) |
> | 10,000 USDC | 453,305.45 | $0.0220602 | 9.066% | $0.0241934 (+20.97%) |
>
> The fees are $3 and $30. They stay in the pool, so \(k\) grows: after the 1,000 USDC buy it is \(4{,}950{,}642.10 \times 101{,}000 \approx 5.00015 \times 10^{11}\).

Three prices are in play, and it helps to keep them apart. The **spot price** \(P = y/x\) is the slope of the tangent at the pool's current point on the curve (Figure 1): the price of an infinitely small trade. The **execution price** is what a real trade averages — \(10{,}000 / 453{,}305.45 = \$0.02206\) for Sam's big buy, the slope of the chord between the start and end points. The **new spot price** is where the trade leaves the pool, and it is what the next trader faces.

### ② Price impact, slippage and the router's safety checks

**Price impact** is how far your own trade moves the price against you. Leaving the fee out, it has a clean form, and so does the move of the spot price:

$$
I = \frac{\Delta_{\text{in}}(1-f)}{R_{\text{in}} + \Delta_{\text{in}}(1-f)}, \qquad \frac{P'}{P} \approx \left(1 + \frac{\Delta_{\text{in}}}{R_{\text{in}}}\right)^{2}
$$

where \(\Delta_{\text{in}}\) is what you pay, \(R_{\text{in}}\) the pool's reserve of that same token, \(I\) the shortfall of your average price against spot (fee excluded), and \(P'/P\) the factor by which the spot price moves. For Sam's 10,000 USDC, \(I = 9{,}970 / 109{,}970 = 9.066\%\) and the spot price rises by about \((1.1)^{2} = 1.21\); the pool shows +20.97%, the small gap being the fee. A rule of thumb for small trades: **impact ≈ trade size ÷ reserve, and the spot price moves about twice as much.**

**Slippage** is something else: the price moving *between* the moment Sam's wallet quotes the trade and the moment it executes, because other transactions landed first. Sam cannot control other people, so the router lets Sam cap the damage. The Uniswap v2 router's entry point is:

```solidity
// fragment — IUniswapV2Router02
function swapExactTokensForTokens(
    uint amountIn,            // 10,000 USDC in base units
    uint amountOutMin,        // revert if fewer HBR arrive
    address[] calldata path,  // [USDC, HBR]
    address to,               // who receives the HBR
    uint deadline             // revert if mined after this
) external returns (uint[] memory amounts);
```

With a 1% tolerance Sam's wallet sets `amountOutMin` to \(453{,}305.45 \times 0.99 = 448{,}772.39\) HBR. If the pool would pay less, the whole transaction reverts and Sam keeps the USDC. The `deadline` stops a signed transaction from lingering in the mempool and executing hours later at a stale price.

> [!WARN] Your slippage tolerance is a budget someone else can spend
> A tolerance is not just a safety net: it tells everyone watching the mempool how much worse a price Sam will accept. Mallory can buy right before Sam (a front-run), push the price to exactly Sam's limit, and sell right after (a back-run). On the 10,000 USDC buy with a 1% tolerance, the engine finds a front-run of 528.54 USDC: Sam receives exactly 448,772.39 HBR — 4,533.05 HBR less, about $100 — and Mallory keeps $106.07 before gas. [[mev]] takes this attack apart; the short version is to keep tolerances tight and route big trades privately.

<figure>
<svg viewBox="0 0 660 330" role="img" aria-label="The path of Sam's swap through the router and the pair contract">
<defs><marker id="amm-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="90" y="34" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<rect x="260" y="10" width="140" height="38" rx="8" class="fx-box"/><text x="330" y="34" text-anchor="middle" class="fx-t-b">Router</text>
<rect x="500" y="10" width="140" height="38" rx="8" class="fx-box2"/><text x="570" y="34" text-anchor="middle" class="fx-t-b">HBR/USDC pair</text>
<line x1="90" y1="48" x2="90" y2="292" class="fx-line-muted fx-dash"/><line x1="330" y1="48" x2="330" y2="292" class="fx-line-muted fx-dash"/><line x1="570" y1="48" x2="570" y2="292" class="fx-line-muted fx-dash"/>
<line x1="90" y1="76" x2="327" y2="76" class="fx-line-hl" marker-end="url(#amm-ah2)"/>
<text x="210" y="69" text-anchor="middle" class="fx-t-hl">① swapExactTokensForTokens</text>
<text x="210" y="92" text-anchor="middle" class="fx-t-sm">in 10,000 USDC · min 448,772 HBR</text>
<path d="M330,110 h40 v16 h-37" fill="none" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="378" y="123" class="fx-t-sm">② deadline ok · quote 453,305 ≥ min</text>
<line x1="330" y1="160" x2="567" y2="160" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="450" y="153" text-anchor="middle" class="fx-t-sm">③ USDC.transferFrom(Sam → pair)</text>
<line x1="330" y1="196" x2="567" y2="196" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="450" y="189" text-anchor="middle" class="fx-t-sm">④ swap(453,305 HBR, 0, Sam, "")</text>
<path d="M570,224 h40 v16 h-37" fill="none" class="fx-line-bad" marker-end="url(#amm-ah2)"/>
<text x="560" y="238" text-anchor="end" class="fx-t-bad">⑤ send HBR first, then check K</text>
<line x1="570" y1="276" x2="93" y2="276" class="fx-line-ok" marker-end="url(#amm-ah2)"/>
<text x="330" y="269" text-anchor="middle" class="fx-t-ok">⑥ 453,305 HBR arrive · Swap + Sync events</text>
<text x="330" y="314" text-anchor="middle" class="fx-t-sm">If any check fails, the whole transaction reverts and Sam keeps the 10,000 USDC.</text>
</svg>
<figcaption>Figure 2 · One swap, three contracts. The router checks the deadline and the minimum, moves Sam's USDC into the pair, and asks the pair for the HBR. The pair sends first and checks the invariant afterwards — the order that makes flash swaps possible.</figcaption>
</figure>

### ③ The exact on-chain math: Uniswap v2 in integers

The EVM has no decimals. Tokens move in integer **base units**: USDC has 6 decimals, HBR 18 ([[erc20]]). Sam's 1,000 USDC is 1,000,000,000 base units; the pool's 5,000,000 HBR is \(5 \times 10^{24}\). Uniswap v2 writes the fee as 997/1000 and divides last, rounding down. Here is the same function as a small library that compiles with Solidity 0.8:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Constant-product swap math (Uniswap v2 style, 0.30% fee)
library HarborAmmMath {
    error InsufficientInput();
    error InsufficientLiquidity();

    /// @notice Output for an exact input, rounded down
    /// @param amountIn Base units paid into the pool
    /// @param reserveIn Pool reserve of the token paid in
    /// @param reserveOut Pool reserve of the token paid out
    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) internal pure returns (uint256) {
        if (amountIn == 0) revert InsufficientInput();
        if (reserveIn == 0 || reserveOut == 0) {
            revert InsufficientLiquidity();
        }
        uint256 inWithFee = amountIn * 997;
        return (inWithFee * reserveOut)
            / (reserveIn * 1000 + inWithFee);
    }
}
```

Plugging in Sam's 1,000 USDC:

$$
\begin{aligned}
\text{out} &= \left\lfloor \frac{997 \times 10^{9} \times 5 \times 10^{24}}{10^{11} \times 1000 + 997 \times 10^{9}} \right\rfloor \\
&= 49{,}357{,}901{,}719{,}853{,}064{,}942{,}523 \text{ base units}
\end{aligned}
$$

that is, 49,357.901719853064942523 HBR — the same 49,357.90 as before, now exact to all 18 decimals. The floor matters: rounding always favors the pool, so \(k\) can never shrink through rounding. (Sam's 10,000 USDC buy is Uniswap v2-core's own test vector \((1, 10, 5) \to 0.453305446940074565\), scaled up.)

The pair contract does not trust this calculation. `UniswapV2Pair.swap` sends the requested output **first**, then checks the invariant with fee-adjusted balances:

$$
\big(1000\,x_1 - 3\,\Delta x_{\text{in}}\big)\big(1000\,y_1 - 3\,\Delta y_{\text{in}}\big) \ge 1000^{2} \cdot x_0\,y_0
$$

where \(x_0, y_0\) are the stored reserves before the swap, \(x_1, y_1\) the pair's token balances after it, and \(\Delta x_{\text{in}}, \Delta y_{\text{in}}\) whatever was paid in. If the check fails, the call reverts with `UniswapV2: K`. Sending first and checking afterwards is what makes **flash swaps** possible: you may receive the HBR, use it, and pay within the same call — the atomicity [[defi-intro]] met as flash loans.

Why balances rather than arguments? The pair reads its real token balances with `balanceOf` and compares them with its stored reserves; whatever arrived since the last update counts as input. That is why the router moves Sam's USDC *into the pair* before calling `swap`, and why fee-on-transfer tokens ([[token-features]]) need special router functions: the pair only counts what actually arrived. In Harbor's pair on Base, HBR (`0x81e2…DB18`, Remi's mainnet deployment) sorts below USDC (`0x8335…2913`), so HBR is `token0` and the call is `swap(453,305 HBR, 0, …)`.

### ④ Liquidity providers and LP shares

Who owns the pool? The LPs, in proportion to their **LP tokens** — an ERC-20 the pair contract mints itself. The first deposit sets the supply to the geometric mean of the two amounts, and a tiny amount is locked forever; later deposits get shares in proportion:

$$
s_0 = \sqrt{\Delta x \cdot \Delta y} - 1{,}000, \qquad s = \min\!\left(\frac{\Delta x}{x},\ \frac{\Delta y}{y}\right) \cdot T
$$

where \(s_0\) is the first depositor's LP tokens in base units, 1,000 base units is `MINIMUM_LIQUIDITY` (sent to the zero address so the supply can never return to zero, which blocks share-price manipulation on an empty pool), \(s\) the shares minted to a later depositor, \(x, y\) the reserves before the deposit, and \(T\) the LP-token supply before it.

> [!EXAMPLE] Remi seeds the pool, Sam joins it
> Remi deposits \(5 \times 10^{24}\) HBR base units and \(10^{11}\) USDC base units: \(\sqrt{5 \times 10^{35}} = 707{,}106{,}781{,}186{,}547{,}524\), so Remi receives 707,106,781,186,546,524 base units (0.7071 LP tokens, which Remi then hands to the DAO treasury) and 1,000 are locked. Right after launch Sam adds 2,500 HBR from the airdrop plus the matching 50 USDC — \(2{,}500 / 5{,}000{,}000 = 0.05\%\) of the reserves — receives 353,553,390,593,273 base units, and owns \(0.0005 / 1.0005 = 0.04998\%\) of the pool.

The geometric mean makes the share count independent of the price at which the pool starts, and it equals \(\sqrt{k}\): the pool's **liquidity** \(L\), the quantity the next lesson is built on. Withdrawing burns shares and pays out the same fraction of both reserves. Because fees stay in the reserves, every LP token redeems for a little more after each trade.

The catch is that every trade rebalances the LPs. When HBR's price moves by a factor \(r\), a full-range LP ends up with less value than someone who simply held the two tokens:

$$
\mathrm{IL}(r) = \frac{2\sqrt{r}}{1+r} - 1
$$

where \(r = P_{\text{new}}/P_{\text{old}}\) and \(\mathrm{IL}\) is the LP's value relative to holding, minus one. If HBR doubles, \(\mathrm{IL}(2) = -5.72\%\); if it goes 5×, \(-25.46\%\); if it halves, \(-5.72\%\) again. Whether the fees make up for this is the question of [[lp-economics]].

### ⑤ Arbitrage: who keeps the price honest

The pool has no price feed. Suppose HBR trades at $0.02 everywhere else, and Sam's 10,000 USDC buy leaves the pool at $0.0241934. An arbitrageur buys HBR elsewhere at $0.02 and sells it into the pool. Selling \(d\) HBR yields \(\gamma d y / (x + \gamma d)\) USDC, and each extra HBR fetches less than the one before. The arbitrageur stops where the next HBR would fetch exactly the outside price \(P_{\text{ext}}\):

$$
d^{*} = \frac{\sqrt{\gamma\,x\,y / P_{\text{ext}}} - x}{\gamma}
$$

where \(\gamma = 1 - f = 0.997\), \(x = 4{,}546{,}694.55\) HBR and \(y = 110{,}000\) USDC are the reserves after Sam's buy, and \(P_{\text{ext}} = \$0.02\) is the outside price.

> [!EXAMPLE] Where Sam's extra $934 goes
> \(d^{*} = 447{,}824\) HBR, for which the pool pays 9,836.00 USDC. Bought elsewhere, those HBR cost \(447{,}824 \times 0.02 = \$8{,}956.48\), so the arbitrageur keeps **$879.52**. The pool ends at $0.020055, inside the fee band \(0.02 / 0.997 = \$0.02006\), where no further arbitrage pays.
> Measured at $0.02, Sam paid \(10{,}000 - 453{,}305.45 \times 0.02 = \$933.89\) more than the tokens are worth. That sum splits exactly: **$879.52** to the arbitrageur plus **$54.37** to the LPs (the fees on both trades). Nothing vanishes: price impact is a transfer.

::demo[amm-arb]

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="Pool reserves at launch, after Sam's buy and after the arbitrage">
<defs><marker id="amm-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="110" y="24" text-anchor="middle" class="fx-t-b">① Launch</text>
<text x="320" y="24" text-anchor="middle" class="fx-t-b">② After Sam's buy</text>
<text x="530" y="24" text-anchor="middle" class="fx-t-b">③ After arbitrage</text>
<rect x="64" y="70" width="40" height="120" rx="3" class="fx-fill-blue"/><rect x="116" y="70" width="40" height="120" rx="3" class="fx-fill-green"/>
<rect x="274" y="80.9" width="40" height="109.1" rx="3" class="fx-fill-blue"/><rect x="326" y="58" width="40" height="132" rx="3" class="fx-fill-green"/>
<rect x="484" y="70.1" width="40" height="119.9" rx="3" class="fx-fill-blue"/><rect x="536" y="69.8" width="40" height="120.2" rx="3" class="fx-fill-green"/>
<text x="84" y="64" text-anchor="middle" class="fx-t-sm">5.00M</text><text x="136" y="64" text-anchor="middle" class="fx-t-sm">100k</text>
<text x="294" y="75" text-anchor="middle" class="fx-t-sm">4.55M</text><text x="346" y="52" text-anchor="middle" class="fx-t-sm">110k</text>
<text x="504" y="64" text-anchor="middle" class="fx-t-sm">4.99M</text><text x="556" y="64" text-anchor="middle" class="fx-t-sm">100.2k</text>
<text x="84" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="136" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="294" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="346" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="504" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="556" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="110" y="226" text-anchor="middle" class="fx-t-b">spot $0.02000</text>
<text x="320" y="226" text-anchor="middle" class="fx-t-bad">spot $0.02419</text>
<text x="530" y="226" text-anchor="middle" class="fx-t-ok">spot $0.02005</text>
<text x="110" y="244" text-anchor="middle" class="fx-t-sm">k = 500.00 bn</text>
<text x="320" y="244" text-anchor="middle" class="fx-t-sm">k = 500.14 bn</text>
<text x="530" y="244" text-anchor="middle" class="fx-t-sm">k = 500.27 bn</text>
<line x1="162" y1="110" x2="266" y2="110" class="fx-line-hl" marker-end="url(#amm-ah3)"/>
<text x="214" y="88" text-anchor="middle" class="fx-t-sm">Sam pays</text><text x="214" y="102" text-anchor="middle" class="fx-t-sm">10,000 USDC</text>
<line x1="372" y1="110" x2="476" y2="110" class="fx-line-ok" marker-end="url(#amm-ah3)"/>
<text x="424" y="88" text-anchor="middle" class="fx-t-sm">arbitrageur sells</text><text x="424" y="102" text-anchor="middle" class="fx-t-sm">447,824 HBR</text>
</svg>
<figcaption>Figure 3 · The pool as two numbers of state. Sam's buy drains HBR and adds USDC, lifting the price 21%; an arbitrageur pushes it back to within the fee band of $0.02. \(k\) only ever grows — by the fees.</figcaption>
</figure>

Two consequences reach far. First, LPs always trade at the pool's *old* price against someone who already knows the new one; that systematic loss is called loss-versus-rebalancing, and [[lp-economics]] measures it. Second, the pool's price is only as good as the arbitrage around it. In a thin pool it can be pushed far from the market for a moment, which is why reading it as a price feed is dangerous — the subject of [[oracles]].

### ⑥ Other curves, and the state of play (2026)

Constant product is one choice of curve. Other designs make the same trade-off differently:

- **Constant sum** \(x + y = k\): a fixed price and zero impact — until one side is emptied, which arbitrageurs do the moment the outside price moves.
- **StableSwap** (Curve): for assets that should trade near 1:1, a blend of constant sum and constant product controlled by an amplification parameter \(A\):
  $$
  A\,n^{n} \sum_i x_i + D = A\,D\,n^{n} + \frac{D^{\,n+1}}{n^{n} \prod_i x_i}
  $$
  where \(n\) is the number of coins, \(x_i\) their balances and \(D\) the pool's total value when balanced. (Curve's contracts store \(A \cdot n^{n-1}\); the numbers below use the on-chain value 100.) A 100,000 USDC swap into a 1,000,000/1,000,000 stablecoin pool returns **99,860.15** of the other coin; the same trade on constant product returns **90,876.03** (both with a 0.04% fee).
- **Weighted pools** (Balancer): \(\prod_i x_i^{w_i} = k\), for example 80/20, so the pool holds more of one token.
- **Virtual reserves**: pump.fun-style launch curves are constant product on reserves that partly do not exist ([[launch-mechanisms]]).
- **Concentrated liquidity**: constant product restricted to a price range, the next lesson.

::demo[amm-curve]

> [!FACT] DEXs as of September 2026
> - DEXs handled a record **25.88%** as much spot volume as centralized exchanges in September 2026 (month to date, The Block); in December 2024 the ratio was 9.07%.
> - DEX volume was about **$4.7 trillion** in 2025 (DefiLlama). The top venues over the 30 days to Sept 27, 2026: Uniswap v3 ($47.2B), Uniswap v4 ($42.5B), PancakeSwap v3 ($19.7B), PumpSwap ($16.3B).
> - Uniswap v2 has run since May 18, 2020 with a flat 0.30% fee. Since the “UNIfication” fee switch was executed (Dec 28, 2025), v2 pools where the switch is on split that 0.30% into 0.25% for LPs and 0.05% for the protocol; this lesson's Harbor numbers keep the classic 0.30% to LPs.
> - Curve, the StableSwap pioneer, holds $1.42B, down from a $24.3B peak in January 2022.

For Harbor, a plain constant-product pool is a defensible launch choice: there is no range to manage and no price to guess, and the pool can never be emptied. Its weakness is depth. With 100,000 USDC on the USDC side, a 10,000 USDC trade costs 9%, and that is the problem [[concentrated-liquidity]] attacks.

## @analogy
Think of an unstaffed exchange booth on Harbor's quay with two glass jars: one full of marbles (HBR), one full of coins (USDC). A single rule is painted on the wall: *the number of marbles times the number of coins may never go down.* You may take marbles if you drop in enough coins to keep the product where it was, plus a small tip that stays in the jar.

Take a handful of marbles and the rule barely notices. Take a bucketful and each extra marble costs more coins than the one before, because the marble jar is emptying. You can never take the last marble: the product would need infinitely many coins. The booth's "price" is nothing but how full the two jars are. When a traveler empties part of the marble jar, the booth now sells marbles dearer than the shop across the street; a sharp-eyed merchant buys marbles over there, pours them in here for coins, and the jars drift back to the street price. The people who filled the jars own them together, and the tips pile up for them.

The picture breaks in three places. On a public mempool everyone can see a traveler walking toward the booth before they arrive, and someone may step in front of them — that is a sandwich. The owners never get back exactly what they put in; the merchants' trades keep rebalancing the jars, which is where impermanent loss comes from. And a real booth closes at night, while this one is code that keeps running as long as the chain does.

## @misconceptions
- **“Uniswap, or the pool's creator, sets the price.”** — Nobody sets it. The price is the ratio of the reserves; trades move it, and arbitrageurs pull it back toward other markets.
- **“Price impact and slippage are the same thing.”** — Impact is the move your own trade causes and is known before you sign (9.066% for Sam's 10,000 USDC). Slippage is the extra move others cause between quote and execution; `amountOutMin` caps it.
- **“A big enough buy can drain the pool.”** — On \(x \cdot y = k\) each HBR costs more than the last; taking half the HBR costs about as much USDC as the pool already holds, and the last HBR is infinitely expensive. Pools get drained by bugs and bad oracles, not by the curve.
- **“A high slippage tolerance just makes sure my trade goes through.”** — It also tells sandwich bots how much they may take. With 1% on 10,000 USDC, about $100 is on the table.
- **“LPs earn 0.30% risk-free.”** — Every trade rebalances the LPs against the market, so they end up holding more of whatever fell. Fees have to beat impermanent loss and arbitrage losses ([[lp-economics]]).
- **“The pool's price is a reliable price feed.”** — It is right only after arbitrage and only in deep pools; within one transaction anyone with enough capital, even borrowed, can move it.

## @takeaways
- A constant-product pool holds reserves \(x, y\), quotes \(P = y/x\), and only allows trades that keep \(x \cdot y\) from falling; the fee stays in the pool, so \(k\) grows.
- A swap pays \(\Delta y = \dfrac{y\,\Delta x(1-f)}{x + \Delta x(1-f)}\): 1,000 USDC buy 49,357.90 HBR and 10,000 USDC buy 453,305.45 HBR — the bigger the trade relative to the reserve, the worse the average price.
- Price impact comes from your own size; slippage comes from others. `amountOutMin` and `deadline` guard against the second, and a loose tolerance invites sandwiches.
- On-chain the math runs in integers with the fee as 997/1000, rounding toward the pool; the pair sends first and checks the invariant afterwards.
- LPs own the pool through LP shares (the first mint is \(\sqrt{xy}\) minus 1,000 locked units) and are rebalanced by every trade; arbitrageurs keep the price aligned and are paid out of other traders' price impact.

## @quiz
1. Sam's 10,000 USDC buy returns 453,305 HBR instead of the 500,000 the spot price suggests. Where does most of the shortfall come from?
   - [ ] The 0.30% fee
   - [x] The price moving along the curve as the pool's HBR runs down
   - [ ] Rounding down in the Solidity integer math
   - [ ] An arbitrageur trading in the same block
   > Without any fee the pool would pay \(5{,}000{,}000 \times 10{,}000 / 110{,}000 = 454{,}545\) HBR. The fee costs about 1,240 HBR; the curve costs about 45,455 HBR. Price impact dominates, and rounding affects only the last base unit.
2. Sam sets a 1% slippage tolerance, so `amountOutMin` is 448,772 HBR. What does it protect against?
   - [ ] The 9% price impact of Sam's own trade
   - [ ] Impermanent loss
   - [x] The price moving more than 1% against Sam before the swap executes
   - [ ] The pool running out of HBR
   > The quote already includes Sam's own impact. The minimum protects against other transactions landing first: if they push the output below 448,772 HBR, the swap reverts. The flip side is that a sandwich bot can take right up to that limit.
3. After Sam's buy the pool quotes $0.0242 while HBR trades at $0.02 elsewhere. What brings the pool back?
   - [ ] The pool contract resets its price every block
   - [ ] Remi, who created the pool, adjusts the reserves
   - [ ] Nothing: the price stays at $0.0242 until the next buyer
   - [x] An arbitrageur who buys HBR at $0.02 elsewhere and sells it into the pool for a profit
   > Nobody controls the reserves. Selling about 447,824 HBR earns the arbitrageur about $880 and returns the price to within the fee band around $0.02. Sam's overpayment is split between that arbitrageur and the LPs' fees.
4. Right after launch, Sam deposits 2,500 HBR and 50 USDC into the 5,000,000 HBR / 100,000 USDC pool. What share of the pool does Sam own?
   - [x] About 0.05%
   - [ ] About 2.5%
   - [ ] 50%, because Sam supplied both tokens
   - [ ] It depends on how many LP tokens Remi's deposit locked
   > Shares are proportional: \(2{,}500 / 5{,}000{,}000 = 0.05\%\) of the reserves, so Sam ends with \(0.0005/1.0005 = 0.04998\%\). The 1,000 base units locked at the first mint are negligible.
5. You are designing a pool for USDC/USDT, two coins that should trade near 1:1. Which curve gives traders the best prices near balance?
   - [ ] Constant product \(x \cdot y = k\)
   - [x] StableSwap, which behaves like constant sum near balance and like constant product far from it
   - [ ] Constant sum \(x + y = k\) with no limits
   - [ ] A weighted 80/20 pool
   > With Curve's on-chain \(A = 100\), a 100,000 swap into a 1,000,000/1,000,000 pool returns 99,860 on StableSwap but 90,876 on constant product. Pure constant sum would be emptied the moment one coin slipped off its peg.
6. `getAmountOut` rounds down. Whom does that favor, and why does it matter?
   - [ ] The trader, so that small trades are not rejected
   - [x] The pool, so that rounding can never make \(k\) shrink
   - [ ] The router, which keeps the rounding error as a fee
   - [ ] Nobody — the EVM rounds to the nearest integer
   > Integer division truncates. Paying the trader slightly less than the exact real-number answer keeps the invariant at least as large as before, so no sequence of tiny trades can pull value out through rounding. Rounding bugs elsewhere have been exploited for real money — see [[hack-casebook]].

## @further
- [Uniswap v2 core contracts (GitHub)](https://github.com/Uniswap/v2-core) — `UniswapV2Pair.sol`: `swap`, the K check, `mint` and `MINIMUM_LIQUIDITY` in about 200 lines.
- [Uniswap: launch of Uniswap v2 (May 2020)](https://blog.uniswap.org/launch-uniswap-v2) — flash swaps, the price oracle and the design goals of v2.
- [Uniswap docs: fees](https://developers.uniswap.org/llms.mdx/docs/get-started/concepts/fees) — where the fee goes, including the protocol share.
- [StableSwap whitepaper (Egorov, 2019)](https://docs.curve.finance/pdf/whitepapers/whitepaper_stableswap.pdf) — the invariant behind Curve and what \(A\) does.
- [The Block: DEX to CEX spot volume](https://www.theblock.co/data/decentralized-finance/dex-non-custodial/dex-to-cex-spot-trade-volume) — the dated share figure used above.
- [Constant function market maker (Wikipedia)](https://en.wikipedia.org/wiki/Constant_function_market_maker) — the family of AMM curves in one place.

## @next
Remi's pool spreads its 100,000 USDC over every price from zero to infinity, so most of it waits for prices HBR will never see. What if each LP could choose the range where its money works? [[concentrated-liquidity]] shows how Uniswap v3 and v4 do it — and what it costs.
