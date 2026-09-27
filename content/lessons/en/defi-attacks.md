---
id: defi-attacks
prereqs: defi-intro, oracles, lending, mev
demo: defi-attacks
---

# Price Manipulation, Flash Loans & Liquidation Cascades

## @hook
Mallory owns 500,000 HBR and almost no cash. In one transaction Mallory borrows 100,000 USDC, quadruples HBR's price on the pool a lending market trusts, borrows $19,970 against HBR that is really worth $10,000, sells the HBR back and repays the loan — and walks away about $9,620 richer. No key was stolen and no line of code was broken. The rules were simply read more carefully than they were written.

## @bridge
[[oracles]] showed how a pool's spot price can be pushed and why averages and medians resist; [[lending]] turned a price into a health factor and a liquidation; [[mev]] and [[intents]] showed who controls the order of trades. This lesson combines them into the attacks that have actually drained DeFi: flash-loan-funded price manipulation, flash-loan votes, accounting and rounding exploits, liquidation cascades and contagion between protocols. It builds Idea ④ — incentives: an attacker reads the same payoff rules as everyone else, so a design is safe only if every attack costs more than it pays — and Idea ③ — ownership: code decides who can take what, even when its authors did not mean it.

## @intuition
A new permissionless lending market lists HBR as collateral. To value it, the market reads the spot price of Harbor's launch pool (5,000,000 HBR and 100,000 USDC, so $0.02 per HBR), and it lends 50% of the collateral's value. Mallory has been quietly buying HBR for weeks and now holds 500,000 of them — worth $10,000.

Here is what Mallory's contract does, all inside **one transaction**:

1. **Borrow** 100,000 USDC from a flash-loan pool (fee 0.05%, so $50 — illustrative).
2. **Buy** HBR with all of it. The pool pays out 2,496,244 HBR and its price jumps from $0.02 to **$0.07988**, almost 4×.
3. **Deposit** Mallory's own 500,000 HBR in the lending market. The market reads the pool: \(500{,}000 \times \$0.07988 = \$39{,}940\) of collateral. At 50% it lends Mallory **$19,970**.
4. **Sell** the 2,496,244 HBR back into the pool for 99,699.55 USDC. The price drops back to about $0.02006.
5. **Repay** 100,050 USDC. Mallory keeps \(19{,}970 + 99{,}699.55 - 100{,}050 = \$19{,}619.55\).

Mallory gave up 500,000 HBR worth $10,000 and kept $19,619.55: a profit of about **$9,620**. The lending market is left holding HBR worth about $10,030 against a $19,970 loan — roughly **$9,940 of bad debt**, which its depositors now own.

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="A flash-loan price manipulation in one transaction: borrow, pump, deposit and borrow at the fake price, dump, repay">
<defs><marker id="defi-attacks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="36" rx="8" class="fx-bad"/><text x="90" y="33" text-anchor="middle" class="fx-t-b">Mallory's contract</text>
<rect x="185" y="10" width="130" height="36" rx="8" class="fx-box2"/><text x="250" y="33" text-anchor="middle" class="fx-t-b">flash lender</text>
<rect x="355" y="10" width="130" height="36" rx="8" class="fx-box"/><text x="420" y="33" text-anchor="middle" class="fx-t-b">HBR/USDC pool</text>
<rect x="525" y="10" width="130" height="36" rx="8" class="fx-hl"/><text x="590" y="33" text-anchor="middle" class="fx-t-b">lending market</text>
<line x1="90" y1="46" x2="90" y2="272" class="fx-line-muted fx-dash"/><line x1="250" y1="46" x2="250" y2="272" class="fx-line-muted fx-dash"/><line x1="420" y1="46" x2="420" y2="272" class="fx-line-muted fx-dash"/><line x1="590" y1="46" x2="590" y2="272" class="fx-line-muted fx-dash"/>
<rect x="12" y="56" width="656" height="220" rx="10" class="fx-area-bad fx-dash"/>
<text x="505" y="74" text-anchor="middle" class="fx-t-sm">one transaction:</text><text x="505" y="90" text-anchor="middle" class="fx-t-sm">all or nothing</text>
<line x1="250" y1="86" x2="93" y2="86" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="170" y="79" text-anchor="middle" class="fx-t-sm">① 100,000 USDC</text>
<line x1="90" y1="120" x2="417" y2="120" class="fx-line-bad" marker-end="url(#defi-attacks-ah)"/><text x="255" y="113" text-anchor="middle" class="fx-t-bad">② buy HBR with 100,000 USDC</text>
<text x="428" y="124" class="fx-t-bad">price $0.02 → $0.0799</text>
<line x1="90" y1="154" x2="587" y2="154" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="170" y="147" text-anchor="middle" class="fx-t-sm">③ deposit 500,000 HBR</text><text x="505" y="147" text-anchor="middle" class="fx-t-sm">oracle reads $0.0799</text>
<line x1="590" y1="188" x2="93" y2="188" class="fx-line-bad" marker-end="url(#defi-attacks-ah)"/><text x="505" y="181" text-anchor="middle" class="fx-t-bad">④ borrow 19,970 USDC</text>
<line x1="90" y1="222" x2="417" y2="222" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="255" y="215" text-anchor="middle" class="fx-t-sm">⑤ sell 2,496,244 HBR → 99,699.55 USDC</text>
<text x="428" y="226" class="fx-t-sm">price → $0.0201</text>
<line x1="90" y1="256" x2="247" y2="256" class="fx-line-ok" marker-end="url(#defi-attacks-ah)"/><text x="170" y="249" text-anchor="middle" class="fx-t-ok">⑥ repay 100,050</text>
<text x="340" y="300" text-anchor="middle" class="fx-t-b">Mallory +$9,620 · lending market −$9,940 (bad debt)</text>
</svg>
<figcaption>Figure 1 · The attack is one transaction (dashed box). The oracle reads the pool at step ③, exactly when Mallory has pushed it to four times its true value. If step ⑥ could not be paid, the whole transaction would revert and nothing would have happened.</figcaption>
</figure>

Nothing in that transaction is a bug in the usual sense. The flash loan did what it promised, the pool priced trades correctly, and the lending market lent exactly 50% of what its oracle said. The flaw is a **design** flaw: the market trusted a number that anyone with enough money for ten seconds could move. Most economic exploits share four ingredients:

- **free capital for one transaction** (a flash loan),
- **a number the protocol trusts that someone can move** (a price, a share price, a vote count, a rounding direction),
- **a way to take value at the wrong number** (borrow, mint, withdraw, vote),
- **an exit before anyone can react** (the whole thing is atomic).

> [!THINK] Mallory has only 500 USDC in cash. Does that stop the attack?
> Predict before you open the answer.
> ---
> No. The 100,000 USDC is borrowed and returned inside the same transaction, so Mallory's own cash only has to cover gas and the $50 fee. **Capital is not a defense in DeFi.** The only thing that stops the attack is the profit condition: if the manipulated loan is not worth more than the trading losses and fees, the attack does not pay — and if Mallory cannot repay, the transaction simply reverts.

> [!REMI] Should HBR be collateral anywhere?
> Remi finds out about the new HBR market from a player on Discord. HBR has one market — the launch pool with $100,000 on each side — so any oracle reading it can be pushed with borrowed money. Remi posts on the market's forum asking it to delist HBR, or to list it only with a tiny supply cap, a much lower loan-to-value and a time-averaged price. The rest of this lesson explains why each of those helps, and which do not.

The main demo below the lesson lets you run Mallory's attack with different loan sizes, collateral, loan-to-value ratios and oracles.

We'll take it in six parts:

- ① Flash loans: free capital for one transaction
- ② Oracle manipulation: the profit inequality
- ③ Beyond prices: votes, accounting and rounding
- ④ Liquidation cascades: when selling causes more selling
- ⑤ Contagion: depegs, curators and borrowed trust
- ⑥ Defenses and state of play (2026)

## @mechanics

### ① Flash loans: free capital for one transaction

A **flash loan** lends any amount the pool holds, with no collateral, on one condition: it must be repaid, plus a fee, before the transaction ends. The lender checks at the end of its own function call:

$$
\text{bal}_{\text{end}} \;\ge\; \text{bal}_{\text{start}} + \phi \cdot F
$$

where \(F\) is the amount lent, \(\phi\) the fee rate, and \(\text{bal}\) the lender's balance of that token before and after. If the check fails, the lender reverts — and because Ethereum transactions are atomic, **every step before it is undone too**. For Mallory, \(F = 100{,}000\) and an illustrative \(\phi = 0.05\%\) give a fee of \(\$50\). Fees across lenders range from zero to a few basis points.

The standard interface (ERC-3156) is one callback. The lender sends the tokens, calls the borrower, then pulls back amount plus fee:

```solidity
// fragment — ERC-3156 borrower callback
function onFlashLoan(
    address initiator,
    address token,
    uint256 amount,
    uint256 fee,
    bytes calldata data
) external returns (bytes32);
// must return keccak256("ERC3156FlashBorrower.onFlashLoan")
```

Everything the attacker wants to do happens inside that callback. Flash loans became famous in February 2020 with the **bZx** attacks, the first well-known flash-loan exploits; a study of them measured returns on capital “beyond 500k%”. In October 2020 **Harvest Finance** lost $33.8M: the attacker flash-borrowed $50M and, 32 times, pushed a Curve pool's price, deposited into Harvest's vault at the distorted share price and withdrew — the vault valued its shares with a price the attacker was moving.

**Flash loans do not create vulnerabilities; they remove the capital barrier to exploiting them.** Any attack that works with a million dollars of capital now works for anyone who can pay gas.

### ② Oracle manipulation: the profit inequality

Every price-manipulation attack is a trade-off between what the fake price lets you take and what it costs to fake it:

$$
\underbrace{\text{extract}(m)}_{\text{value taken at the fake price}} \;>\; \underbrace{\text{RT}(m)}_{\text{round-trip trading loss}} + \underbrace{\phi F}_{\text{loan fee}} + \text{gas}
$$

where \(m\) is how many times the price is multiplied and \(\text{RT}\) is what the attacker loses by pushing the price and pulling it back. For a lending market that values collateral at the pool's spot price:

$$
\Pi = \mathrm{LTV} \cdot C \cdot P_0 \cdot m \;-\; C \cdot P_0 \;-\; \text{RT}(m) \;-\; \phi F
$$

where \(C\) is the collateral amount, \(P_0\) its true price, \(\mathrm{LTV}\) the loan-to-value the market allows, and \(\Pi\) the attacker's profit. The first term is the loan; the second is the collateral the attacker abandons.

> [!EXAMPLE] Mallory's numbers, computed with the engine
> Buying with \(F = 100{,}000\) USDC moves the pool from \(\$0.02\) to \(\$0.07988\), so \(m = 3.994\). Selling straight back returns 99,699.55 USDC, so \(\text{RT} = \$300.45\) — only fees and a little curvature, because the pool never has time to be arbitraged.
> $$
> \begin{aligned}
> \Pi &= 0.5 \times 500{,}000 \times 0.02 \times 3.994 - 10{,}000 - 300.45 - 50 \\
>     &= 19{,}970 - 10{,}350.45 = \$9{,}619.55
> \end{aligned}
> $$
> At \(m = 2\) (a 41,483.60 USDC push) the loan is exactly \(\$10{,}000\) and \(\Pi = -\$196.71\): the attack loses money. Ignoring costs, it pays only when \(m > 1/\mathrm{LTV}\) — above 2× for a 50% market.

The capital needed to multiply a constant-product price by \(m\) is \(d = y(\sqrt{m} - 1)\) before fees ([[oracles]]): \(100{,}000 \times (\sqrt{4} - 1) = 100{,}000\) USDC for 4× on this pool. **Thin pools are cheap to move, and flash loans make “cheap” mean “free”.**

The defenses all attack one side of the inequality:

- **Time-weighted prices (TWAP).** Uniswap's oracles record the price before a block's first trade and average it across blocks, so a manipulation inside one transaction never enters the average at all. To move a TWAP over \(N\) blocks the attacker must hold the price for \(k\) of them:
  $$
  \overline{P} = P_0\left(1 + (m - 1)\,\frac{k}{N}\right)
  $$
  where \(\overline{P}\) is the average and \(m\) the multiple held for \(k\) blocks. A 30-minute TWAP on Base is \(N = 900\) blocks; holding 4× for \(k = 300\) blocks (ten minutes) only doubles it — while arbitrageurs sell into the inflated price every block, and **no flash loan can span two blocks**. At 2× the loan again equals the collateral's true value, so the attack is pointless.
- **Medians of independent sources.** A Chainlink-style feed takes the median of many reporters, and each of them watches many venues; one pool cannot move a median.
- **Risk limits.** Neither defense helps an asset with a single thin market: a patient attacker with real capital can move a TWAP, and a median of one venue is that venue. The real protection is a low LTV and a supply cap, so that \(\mathrm{LTV} \cdot C \cdot P_0 \cdot m\) never becomes worth the effort.

> [!WARN] An oracle is only as strong as the thinnest market it reads
> **Mango Markets** (October 11, 2022): Avraham Eisenberg pushed the price of the MNGO token on the thin markets its oracle read and borrowed about $116M (SEC figure) against the inflated position. He then voted with MNGO for a DAO proposal letting him keep part of it as a “bounty”; his criminal convictions were vacated on May 23, 2025, and prosecutors appealed. **Tectonic** on Cronos (August 30, 2026): a thin governance token accepted at a 20% collateral factor was looped 98 times in one transaction, inflating its value about 195×, and $120.4M was borrowed; Cronos validators rolled back 10,961 blocks and recovered $111.2M, while $9.19M escaped.

### ③ Beyond prices: votes, accounting and rounding

Prices are not the only numbers a protocol trusts.

**Votes.** Beanstalk's governance (April 17, 2022) counted voting power at the moment of the vote, with no snapshot. The attacker flash-borrowed about $1B from Aave, Uniswap and SushiSwap, reached a two-thirds supermajority, and called `emergencyCommit` on a proposal (BIP-18) submitted a day earlier. About $182M was drained, for an attacker profit of about $76–80M; a second proposal sent about $250k to a Ukraine donation address. The fix is a snapshot: `ERC20Votes` reads voting power at a past block, so tokens borrowed afterwards carry no votes ([[governance]] covers the design).

**Accounting.** Euler (March 13, 2023, about $197M) had a `donateToReserves` function that did not check the donor's health. Using flash-borrowed funds, the attacker built a large leveraged position, donated collateral away to make it deeply insolvent, and liquidated it from a second account at a discount larger than the loss. The attacker returned about $240M of assets by April 3, 2023. The trusted number here was an account's own solvency.

**Rounding.** Every integer division rounds. On a balance of \(b\) base units, rounding by one unit changes the value by at most

$$
\varepsilon \le \frac{1}{b}, \qquad \text{after } n \text{ biased steps: } (1 - \varepsilon)^n
$$

where \(\varepsilon\) is the relative error per operation and \(n\) the number of operations that round the same way. With \(b = 10^{18}\) the error is invisible. But an attacker who first drains a pool down to about 100 units makes each step err by up to 1%, and 50 such steps compound to \(0.99^{50} = 0.605\): a price off by roughly 40% (illustrative). That is the shape of the **Balancer v2** exploit (November 3, 2025, about $116–128M across six chains): exact-out swaps rounded down in `_upscaleArray`, and many steps chained inside one `batchSwap` pushed the pool-token price down in Composable Stable Pools; tens of millions were later recovered or frozen. [[vulnerabilities]] shows the code patterns; the lesson here is that **rounding must always favor the protocol**, and tiny balances must be treated as an attack surface.

In each case the pattern repeats: a number the protocol trusts (a price, a vote count, an account's health, a rounding direction) could be pushed inside one transaction.

### ④ Liquidation cascades: when selling causes more selling

Liquidations protect lenders — until the liquidations themselves move the price. The loop is simple: the price falls, some positions drop below a health factor of 1, liquidators seize their collateral and sell it, the selling pushes the price lower, and more positions fall below 1. If the collateral is sold into a constant-product market with \(x\) units of collateral in reserve, selling \(\Delta x\) moves the price by

$$
\frac{P'}{P} = \left(\frac{x}{x + \Delta x}\right)^2
$$

where \(P\) and \(P'\) are the prices before and after (fees ignored). Selling 500 ETH into a pool holding 10,000 ETH gives \((10{,}000/10{,}500)^2 = 0.907\): **one wave of forced selling knocks 9.3% off the price**. If another 500 ETH of collateral had its liquidation price inside that 9.3%, a second wave follows. The cascade stops only when the next band of positions is thin compared with the market's depth.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The liquidation cascade loop">
<defs><marker id="defi-attacks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="14" width="180" height="44" rx="10" class="fx-bad"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">price falls</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">shock, or the last wave</text>
<rect x="470" y="102" width="190" height="44" rx="10" class="fx-box"/><text x="565" y="121" text-anchor="middle" class="fx-t-b">HF &lt; 1 for more loans</text><text x="565" y="137" text-anchor="middle" class="fx-t-sm">collateral × LT &lt; debt</text>
<rect x="250" y="190" width="180" height="44" rx="10" class="fx-box"/><text x="340" y="209" text-anchor="middle" class="fx-t-b">liquidators sell</text><text x="340" y="225" text-anchor="middle" class="fx-t-sm">seized collateral, fast</text>
<rect x="20" y="102" width="190" height="44" rx="10" class="fx-box2"/><text x="115" y="121" text-anchor="middle" class="fx-t-b">thin market absorbs it</text><text x="115" y="137" text-anchor="middle" class="fx-t-sm">P′/P = (x / (x + Δx))²</text>
<line x1="430" y1="44" x2="520" y2="100" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="520" y1="146" x2="432" y2="200" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="250" y1="210" x2="160" y2="148" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="160" y1="102" x2="248" y2="46" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<text x="340" y="112" text-anchor="middle" class="fx-t-hl">stops when the next band</text><text x="340" y="130" text-anchor="middle" class="fx-t-hl">of loans is thin vs depth</text>
</svg>
<figcaption>Figure 2 · The cascade loop. Each turn sells collateral into the market, and the market's depth decides how far each sale pushes the price. Deep markets damp the loop; thin markets and crowded leverage let it run.</figcaption>
</figure>

The largest cascade on record ran on **October 10–11, 2025**: more than $19B of positions were liquidated across venues, and Hyperliquid used cross-margin auto-deleveraging for the first time ([[perps]]). The same night showed how wrong a local price can be in a panic: on Binance's own USDE/USDT market, USDe traded at $0.65 at 21:54 UTC (and wBETH/ETH at 0.2012) while USDe's aggregated market price only dipped to about $0.972. Any system that valued collateral by that single venue would have liquidated accounts that were healthy everywhere else.

A cascade can even start with no market move at all. On **March 10, 2026**, a configuration mismatch in Aave's CAPO oracle (which caps how fast an asset's exchange rate may grow) priced wstETH 2.85% below the market. Thirty-four healthy accounts were liquidated, touching $27.78M of positions; Aave's DAO refunded 512.19 ETH.

> [!REMI] The treasury's loan in a cascade
> Harbor's treasury position from [[lending]]: 10 ETH at an illustrative $2,700, liquidation threshold 82.5%, 15,000 USDC borrowed, health factor 1.485, liquidation at \(\$1{,}818.18\) (32.7% down). A 20% drop alone leaves it at \(10 \times 2{,}160 \times 0.825 / 15{,}000 = 1.188\) — comfortable. But if liquidations elsewhere push ETH another 15% lower, to \(\$1{,}836\), the factor is \(1.01\): one bad candle from liquidation. **Size a position for the cascade, not for the first shock.**

Run a cascade yourself. The positions and the market are simulated, but the price rule is the formula above:

::demo[defi-attacks-cascade]

### ⑤ Contagion: depegs, curators and borrowed trust

Composability means a protocol inherits the risks of every asset it accepts. When one link fails, the damage travels along the links.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Three contagion chains: USDC to DAI, a bridge verifier to rsETH to Aave, an off-chain fund to xUSD to curated vaults">
<defs><marker id="defi-attacks-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="33" text-anchor="middle" class="fx-t-b">$3.3B stuck at SVB</text><text x="110" y="49" text-anchor="middle" class="fx-t-sm">Mar 2023</text>
<rect x="240" y="14" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">USDC low $0.8767</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">reserves in doubt</text>
<rect x="470" y="14" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="33" text-anchor="middle" class="fx-t-b">DAI low $0.8859</text><text x="570" y="49" text-anchor="middle" class="fx-t-sm">backed largely by USDC</text>
<rect x="10" y="82" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="101" text-anchor="middle" class="fx-t-b">single bridge verifier</text><text x="110" y="117" text-anchor="middle" class="fx-t-sm">forged message, Apr 2026</text>
<rect x="240" y="82" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="101" text-anchor="middle" class="fx-t-b">116,500 rsETH released</text><text x="340" y="117" text-anchor="middle" class="fx-t-sm">no longer fully backed</text>
<rect x="470" y="82" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="101" text-anchor="middle" class="fx-t-b">Aave: $123–230M at risk</text><text x="570" y="117" text-anchor="middle" class="fx-t-sm">rsETH posted as collateral</text>
<rect x="10" y="150" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="169" text-anchor="middle" class="fx-t-b">off-chain fund loss</text><text x="110" y="185" text-anchor="middle" class="fx-t-sm">$93M reported, Nov 2025</text>
<rect x="240" y="150" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="169" text-anchor="middle" class="fx-t-b">xUSD $1.26 → $0.044</text><text x="340" y="185" text-anchor="middle" class="fx-t-sm">a yield-bearing coin</text>
<rect x="470" y="150" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="169" text-anchor="middle" class="fx-t-b">curated lending vaults</text><text x="570" y="185" text-anchor="middle" class="fx-t-sm">loops backed by xUSD</text>
<line x1="210" y1="36" x2="237" y2="36" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="36" x2="467" y2="36" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
<line x1="210" y1="104" x2="237" y2="104" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="104" x2="467" y2="104" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
<line x1="210" y1="172" x2="237" y2="172" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="172" x2="467" y2="172" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
</svg>
<figcaption>Figure 3 · Three contagion chains. In each, the protocol at the end of the chain did nothing wrong in its own code; it accepted an asset whose backing failed somewhere else.</figcaption>
</figure>

- **USDC and SVB, March 2023.** Circle disclosed that $3.3B of its roughly $40B of reserves sat at the failed Silicon Valley Bank. USDC traded as low as $0.8767 and DAI, which was largely backed by USDC through its peg module, as low as $0.8859 (about 08:00 UTC on March 11). Both were back near $1 by March 13 once deposits were guaranteed.
- **Curators and vaults, 2025–26.** Lending vaults whose allocations are chosen by third-party **curators** routed deposits into leveraged loops backed by yield-bearing coins. When Stream Finance reported a $93M loss (November 2025), its xUSD fell from $1.26 to $0.24 in two days and to $0.044 by December; a Morpho forum post estimated $285–700M at risk across protocols. Elixir's deUSD collapsed from $0.997 to $0.012 two days later. In March 2026 a leaked infrastructure key let an attacker mint unbacked Resolv USR (about $24.5M taken; USR fell to about $0.27), and reports counted 15 affected Morpho vaults.
- **Bridged collateral, April 2026.** A forged message on a single-verifier bridge route released 116,500 rsETH; 89,567 of them were deposited on Aave v3 to borrow WETH and wstETH. Aave froze its rsETH markets and faced about $123–230M of potential bad debt, depending on how losses are allocated. ([[bridges]] explains the single-verifier flaw.)

The exposure of a vault or lender to such chains is a weighted sum:

$$
L = \sum_i w_i\,(1 - \rho_i)
$$

where \(w_i\) is the share of assets in exposure \(i\) and \(\rho_i\) the fraction eventually recovered. A vault with 20% in loops backed by a coin that ends at $0.09 loses about \(0.2 \times (1 - 0.09) = 18.2\%\) (illustrative). **“Diversified across ten vaults” means little if all ten hold the same collateral.**

### ⑥ Defenses and state of play (2026)

| Attack | Defense | What it costs |
|---|---|---|
| spot-price manipulation | TWAP, medians of many sources, caps on how fast a rate may grow | slower reaction to real moves |
| thin collateral | low LTV, supply and borrow caps, isolated markets | less capital efficiency |
| flash-loan votes | voting-power snapshots, timelocks | slower governance |
| rounding and accounting | round toward the protocol, health checks on every path, invariant and fuzz tests ([[testing]]) | engineering time |
| cascades | conservative thresholds, partial liquidations, bonuses sized to market depth, auto-deleveraging on perps | fewer loans, less leverage |
| contagion | exposure caps, curator limits, knowing what backs each collateral | lower yields |

Protocols also keep emergency brakes: pause guardians, rate limits on minting and bridging, and — as a last resort — interventions below the application layer. Cronos validators rolled back 10,961 blocks after Tectonic (2026), Sui validators froze about $162M after the Cetus exploit (2025), and Arbitrum's Security Council froze 30,766 ETH after the rsETH theft (2026). They recovered money, and they also showed exactly who can override “code is law”; both points are fair.

> [!FACT] How big is the problem? (as of September 2026)
> Chainalysis counted $2.2B stolen in 2024 (303 incidents; private-key compromises 43.8% of value) and more than $3.4B in 2025, with Bybit about 44% and North Korea-linked groups $2.02B; it described DeFi hack losses as “suppressed” relative to the value locked. DefiLlama's hacks database lists about $21.1B across 1,288 incidents since records began (to September 24, 2026). The largest losses now come from key and infrastructure compromises ([[hack-casebook]]); the economic exploits in this lesson keep recurring at the $10M–$300M scale — Balancer's $116–128M, Tectonic's $120.4M.

## @analogy
Imagine a pawnshop that values gold rings by phoning the jeweller next door and asking what a ring sold for five minutes ago. Mallory borrows cash from a friend for ten minutes, buys one ring next door at four times its value, and walks into the pawnshop with a box of rings. The pawnshop phones next door — “four times the usual!” — and lends Mallory half of that inflated value. Mallory sells the expensive ring back next door, repays the friend and leaves the rings behind. The pawnshop now holds a box worth half its loan.

A liquidation cascade is a crowded theatre when someone smells smoke: each person who runs makes the exit narrower for the next, and the narrower the exit, the more people panic. Contagion is the same theatre discovering that its fire exits all lead into the building next door.

Where the analogy breaks: on chain the whole trick happens in one indivisible transaction — there are no ten minutes in which the jeweller might notice, and if any step fails every step is undone, so Mallory risks almost nothing by trying. And the pawnshop cannot pick up a phone to check with a second jeweller unless someone wrote that call into its code in advance.

## @misconceptions
- **“Flash loans are the vulnerability.”** — A flash loan only removes the need for capital. The vulnerability is trusting a number that can be moved inside one transaction; the same attack works for anyone rich enough without a flash loan.
- **“A TWAP makes an oracle manipulation-proof.”** — It makes same-transaction manipulation useless and multi-block manipulation expensive. A patient attacker with real capital can still move the average of a thin market, and a TWAP also lags genuine crashes.
- **“Every exploit breaks the code.”** — Most economic exploits use the code exactly as written. Whether that is theft is contested: Mango's exploiter was convicted and then had the convictions vacated in 2025.
- **“More liquidations always make lending safer.”** — Forced selling into a thin market deepens the fall and can take out positions that were healthy a minute earlier. Liquidation design has to match market depth.
- **“If my protocol's code is perfect, I'm safe.”** — Composability imports risk: Aave's rsETH exposure came from a bridge failure elsewhere, and DAI's 2023 dip from a bank failure.
- **“Blockchains never roll back, so losses are final.”** — Rollbacks and freezes happened in 2025–26 (Cronos, Sui validators, Arbitrum's Security Council). They are rare, controversial, and reveal who holds override power.

## @takeaways
- A flash loan gives anyone unlimited capital for one atomic transaction; the only barrier left is whether the attack pays.
- Price manipulation pays when \(\mathrm{LTV} \cdot C \cdot P_0 \cdot m\) exceeds the abandoned collateral plus round-trip losses and fees; thin pools make \(m\) cheap.
- TWAPs, medians and risk limits each attack one side of that inequality; for an asset with one thin market, only low LTVs and caps really help.
- Votes, account health and rounding are trusted numbers too; snapshots, health checks on every path and rounding toward the protocol close those doors.
- Cascades and contagion turn one failure into many; size positions for the cascade and know what backs every collateral you accept.

## @quiz
1. What does a flash loan change about a price-manipulation attack?
   - [ ] It creates the bug, since without it the pool could not be moved
   - [x] It removes the need for the attacker's own capital; if the loan is not repaid in the same transaction, everything reverts
   - [ ] It lets the attacker keep the borrowed funds if the attack fails
   - [ ] It makes the oracle read a different pool
   > The loan is borrowed and returned inside one atomic transaction. It turns “needs $100,000” into “needs gas money”, but the underlying flaw is the movable price the market trusts.
2. A market lends 50% of collateral value using a pool's spot price. Mallory can double the price for a round-trip cost of $176. Why is the attack still unprofitable?
   - [ ] Because doubling a price is impossible within one block
   - [ ] Because the flash-loan fee is always larger than the gain
   - [x] Because at 2× the loan equals the collateral's true value, so the gain is zero before costs and negative after them
   - [ ] Because the market would detect the flash loan
   > \(\mathrm{LTV} \cdot m = 0.5 \times 2 = 1\): Mallory borrows exactly what the abandoned HBR is worth. The engine gives \(-\$196.71\). The attack needs \(m > 1/\mathrm{LTV}\) plus enough margin to cover costs.
3. Why can't a same-transaction flash-loan pump move a Uniswap-style TWAP oracle?
   - [ ] Because TWAP oracles ignore trades above a size limit
   - [ ] Because flash-loaned tokens are marked and excluded
   - [ ] Because TWAPs use Chainlink data underneath
   - [x] Because the oracle records the price before a block's first trade and averages across blocks, and a flash loan cannot stay open across blocks
   > The pumped price exists only inside the attacker's transaction and never enters the accumulator. Moving the average means holding the price for many blocks with real capital while arbitrageurs trade against you.
4. Liquidators sell 500 ETH into a constant-product pool holding 10,000 ETH. Roughly how far does that one wave move the price?
   - [ ] About 5%
   - [x] About 9%
   - [ ] About 25%
   - [ ] It does not move, because liquidations are not trades
   > \((10{,}000 / 10{,}500)^2 = 0.907\), a 9.3% drop. If more positions have liquidation prices inside that band, the next wave follows — that is the cascade.
5. What design change stops a Beanstalk-style flash-loan governance attack?
   - [x] Reading voting power from a snapshot taken before the vote, so tokens borrowed later carry no votes
   - [ ] Raising the quorum to two-thirds
   - [ ] Banning flash loans on the governance token's pools
   - [ ] Letting only the team submit proposals
   > Beanstalk counted votes at the current moment, so borrowed tokens voted. With checkpoints (`ERC20Votes`), power is read at a past block; a timelock adds time for people to react. A supermajority threshold was exactly what the attacker reached.
6. In April 2026 Aave faced up to $123–230M of potential bad debt from rsETH although Aave's own contracts worked as designed. What is the lesson?
   - [ ] Lending protocols should never accept any token as collateral
   - [ ] Bridges are always safe if the token is audited
   - [x] Composability imports risk: accepting a collateral means trusting whatever backs it, including a bridge's verifier set
   - [ ] Bad debt only happens when the oracle is manipulated
   > The rsETH was released by a forged message on a single-verifier bridge route, then deposited as collateral. Exposure caps and knowing what backs each asset are the defenses.

## @further
- [Qin et al., “Attacking the DeFi Ecosystem with Flash Loans for Fun and Profit” (arXiv 2003.03810)](https://arxiv.org/abs/2003.03810) — the bZx attacks dissected, with the optimization of flash-loan profits.
- [EIP-3156: Flash Loans](https://eips.ethereum.org/EIPS/eip-3156) — the standard lender and borrower interfaces.
- [SEC v. Eisenberg (Mango Markets) press release](https://www.sec.gov/newsroom/press-releases/2023-13) — the regulator's account of the oracle manipulation.
- [OpenZeppelin: understanding the Balancer v2 exploit](https://www.openzeppelin.com/news/understanding-the-balancer-v2-exploit) — rounding direction and batched swaps, step by step.
- [Euler: behind the scenes of the $240M exploit recovery](https://www.euler.finance/blog/war-peace-behind-the-scenes-of-eulers-240m-exploit-recovery) — how a missing health check was exploited and the funds returned.
- [rekt.news leaderboard](https://rekt.news/leaderboard/) — post-mortems of the largest DeFi incidents, including 2026 cases.
- [Chainalysis: crypto hacking and stolen funds (2025 report)](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — yearly totals and the split between key compromises and DeFi exploits.

## @next
Every attack in this lesson moved a price that lived entirely on chain. What happens when the thing behind the token lives off chain — a Treasury bill in a custodian's account, a share on a transfer agent's register — and the “oracle” is a fund administrator's daily NAV? [[rwa]] looks at tokenized real-world assets, and at why Harbor's treasury might park its idle USDC in one.
