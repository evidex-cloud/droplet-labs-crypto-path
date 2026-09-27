---
id: defi-intro
prereqs: stablecoin-designs, stablecoins, smart-contracts, erc20
demo: defi-intro
---

# DeFi: Composable Money Legos

## @hook
A bank needs a license, a branch and a back office to swap, lend or insure. In decentralized finance each of those services is a contract anyone can call, and one transaction can call ten of them: if any step fails, every step is undone. That property, composability, is DeFi's superpower and its systemic risk.

## @bridge
The last two lessons built money: [[stablecoins]] gave us on-chain dollars, and [[stablecoin-designs]] showed dollars assembled from vaults, hedges and swap rules. Those parts are also the building blocks of everything else in finance. This lesson steps back and looks at the whole toolbox: what the pieces are, why they snap together, and what breaks when they do. It builds Idea ① — state: every protocol is a contract in one shared state machine ([[smart-contracts]]), so a transaction can move through many of them at once. It also builds Idea ④ — incentives: every piece works because someone is paid to supply liquidity, lend, liquidate or arbitrage.

## @intuition
Harbor's treasury — a Safe run by the studio for now, governed by Harbor DAO from [[daos]] on — has 30,000 USDC of pass revenue it can put to work (illustrative). The signers want to hold some ETH, and they also need 15,000 USDC for next season's servers, without selling the ETH they have just bought. In traditional finance this is three institutions and several days: a broker to buy the ETH, a custodian to hold it, a bank to lend against it. Forms, business hours, credit checks.

On-chain it is one transaction:

1. **Swap** 27,100 USDC for ETH in a trading pool.
2. **Deposit** the ETH into a lending pool as collateral.
3. **Borrow** 15,000 USDC against it.

Three different protocols, written by different teams, none of which asked permission from the others. They work together because each one is a public contract with a known interface, and because the tokens that flow between them follow one standard ([[erc20]]). The ETH that comes out of the pool is exactly the thing the lending pool accepts. People call this **composability**, or “money legos”: the output of one protocol is the input of the next.

> [!REMI] One click, three protocols
> The treasury's Safe signs a single batched transaction. The swap returns 10.0019 ETH (an average price of $2,709.48 against a $2,700 spot, because the trade moves the pool 0.05%). The ETH goes in as collateral, and 15,000 USDC comes out. The treasury ends with 17,900 USDC in cash, 10.0019 ETH of collateral and a health factor of 1.485 ([[lending]] explains what that number protects). Nothing was filed, nobody was called, and the whole thing settled in one Base block.

**DeFi** (decentralized finance) is the name for financial services built this way: exchanges, lending, derivatives and asset management as open contracts. Four properties set it apart. It is **non-custodial**: users keep their keys, and pooled funds sit in contracts that follow code, not a company's discretion. It is **permissionless**: anyone can use a protocol or build on top of it. It is **transparent**: every balance and every rule can be read on-chain. And it is **composable**.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The DeFi stack from settlement to users">
<rect x="20" y="250" width="640" height="38" rx="8" class="fx-box2"/><text x="340" y="274" text-anchor="middle" class="fx-t">Settlement: Ethereum L1 and rollups (Base, Arbitrum, …)</text>
<rect x="20" y="200" width="640" height="38" rx="8" class="fx-box"/><text x="340" y="224" text-anchor="middle" class="fx-t">Assets: ETH · stablecoins (USDC, USDT, USDS) · tokens (HBR)</text>
<rect x="20" y="136" width="148" height="52" rx="8" class="fx-hl"/><text x="94" y="158" text-anchor="middle" class="fx-t-b">Exchange</text><text x="94" y="176" text-anchor="middle" class="fx-t-sm">AMMs, order books</text>
<rect x="184" y="136" width="148" height="52" rx="8" class="fx-hl"/><text x="258" y="158" text-anchor="middle" class="fx-t-b">Lending</text><text x="258" y="176" text-anchor="middle" class="fx-t-sm">pools, vaults, CDPs</text>
<rect x="348" y="136" width="148" height="52" rx="8" class="fx-hl"/><text x="422" y="158" text-anchor="middle" class="fx-t-b">Derivatives</text><text x="422" y="176" text-anchor="middle" class="fx-t-sm">perps, options</text>
<rect x="512" y="136" width="148" height="52" rx="8" class="fx-hl"/><text x="586" y="158" text-anchor="middle" class="fx-t-b">Oracles</text><text x="586" y="176" text-anchor="middle" class="fx-t-sm">prices on-chain</text>
<rect x="20" y="86" width="640" height="38" rx="8" class="fx-box"/><text x="340" y="110" text-anchor="middle" class="fx-t">Aggregators and vaults: routers · intents · yield vaults · curators</text>
<rect x="20" y="36" width="640" height="38" rx="8" class="fx-box"/><text x="340" y="60" text-anchor="middle" class="fx-t">Users: wallets · DAOs (Harbor) · bots · AI agents</text>
<text x="340" y="22" text-anchor="middle" class="fx-t-sm">each layer calls the contracts below it; any contract can call any other, in one transaction</text>
</svg>
<figcaption>Figure 1 · The DeFi stack. The primitives in the middle row are the subjects of the coming lessons: exchange in [[amm]], lending in [[lending]], derivatives in [[perps]], prices in [[oracles]]. Aggregators and vaults on top route and repackage them; everything settles on one chain's shared state.</figcaption>
</figure>

There is a second property hiding in the one-click story, and it matters as much as the first. The three steps are **atomic**: they happen together or not at all. If the swap returns less ETH than the treasury accepted, the swap fails, and the deposit and borrow never happen. If the borrow is too large, the swap and deposit that already ran are undone as well. The chain never shows a half-finished state.

> [!THINK] Mallory spots the treasury's pending transaction and buys $500,000 of ETH from the same pool first, pushing the price up about 1.8%. The treasury accepted at most 0.5% slippage. The swap now fails its minimum. What happens to the deposit and the borrow in the same transaction?
> Predict before you open the answer.
> ---
> They never happen. The swap reverts with `INSUFFICIENT_OUTPUT_AMOUNT`, the revert unwinds the entire transaction, and the treasury still holds 30,000 USDC and no debt. The only cost is the gas for the work done before the revert. Atomicity turns “I got a bad price, and then I was stuck with a half-built position” into “nothing happened”. [[mev]] shows how Mallory makes money on the trades that *don't* revert.

We'll take it in six parts:

- ① The primitives: what DeFi is made of
- ② Composability and atomic transactions
- ③ Flash loans: credit that lasts one transaction
- ④ TVL and how it double-counts
- ⑤ DeFi versus CeFi, and composability's systemic risk
- ⑥ State of play (September 2026)

## @mechanics

### ① The primitives: what DeFi is made of

A handful of building blocks account for almost all activity. Each gets its own lesson; here is the map, with dated sizes to anchor it.

| Primitive | What it does | Leading examples (September 2026) | Lesson |
|---|---|---|---|
| Stablecoins | on-chain dollars, the unit everything is priced in | USDT $183.75B, USDC $76.50B | [[stablecoins]] |
| Exchange | swaps one token for another through a pool or an order book | Uniswap v3 and v4: $47.2B and $42.5B of volume in the 30 days to 27 September | [[amm]] |
| Lending | pools deposits and lends them against collateral | Aave v3 $18.3B TVL (plus v4 $637M); Morpho $11.08B, a record | [[lending]] |
| Derivatives | leverage and hedging without expiry | perpetual DEXs: 11.94% of centralized futures volume in September | [[perps]] |
| Oracles | bring outside prices on-chain | push and pull feeds, pool TWAPs | [[oracles]] |
| Vaults and aggregators | route orders, bundle strategies, rebalance | ERC-4626 vaults, curated lending vaults, routers, intents | [[intents]] |

The honest caveat about “decentralized”: many protocols keep **admin keys** that can upgrade contracts or pause markets, most users reach them through a company's **front end**, and a growing share of lending runs through **curators** who choose where vault deposits go. “Non-custodial” means no one can take your deposit at will; it does not mean no one can change the rules.

### ② Composability and atomic transactions

Composability works because a contract can call another contract in the middle of its own execution, and because the EVM treats the whole transaction as one unit. A transaction either finishes and commits every change it made, or hits a revert somewhere and commits none of them:

$$
\sigma_{t+1} =
\begin{cases}
\Upsilon(\sigma_t, T) & \text{if every call succeeds} \\
\sigma_t \text{ (only the gas fee is charged)} & \text{if any call reverts}
\end{cases}
$$

where \(\sigma_t\) is the state before the transaction \(T\) and \(\Upsilon\) the state-transition function from [[accounts-state]]. A revert deep inside a nested call bubbles up and unwinds every storage write, balance change and log of the transaction, unless the calling contract deliberately catches it (`try/catch` or a low-level `call` whose return value it checks).

The treasury's three steps can be sent as a batch from its Safe, or packaged in a small contract. A simplified version, using the real Uniswap v2 router and Aave v3 pool interfaces:

```solidity
// fragment: one transaction, three protocols (simplified)
function swapDepositBorrow(
    uint256 usdcIn, uint256 minWeth, uint256 borrowUsdc
) external onlyTreasury {
    address[] memory path = new address[](2);
    path[0] = USDC;
    path[1] = WETH;
    IERC20(USDC).approve(address(router), usdcIn);
    uint256[] memory out = router.swapExactTokensForTokens(
        usdcIn, minWeth, path, address(this), block.timestamp
    ); // reverts below minWeth: INSUFFICIENT_OUTPUT_AMOUNT
    IERC20(WETH).approve(address(pool), out[1]);
    pool.supply(WETH, out[1], address(this), 0);
    // mode 2 = variable rate; reverts if it breaks the LTV
    pool.borrow(USDC, borrowUsdc, 2, 0, address(this));
}
```

Three details carry the safety. `minWeth` is the slippage limit: the treasury's wallet quoted about 10.0019 ETH, and a 0.5% tolerance sets the minimum at \(10.0019 \times 0.995 = 9.9519\) ETH. The lending pool's own checks (enough collateral, enough liquidity) sit inside `borrow`. And because it is one transaction, nobody can act *between* the steps. Sent as three separate transactions, a price move after the first would leave the treasury holding ETH it no longer wanted to borrow against.

> [!DEEP] Batching without writing a contract
> A Safe batches calls through its MultiSend library; smart accounts under ERC-4337 and EOAs upgraded with EIP-7702 can batch too ([[account-abstraction]]). The atomicity is the same: one transaction, one outcome. What batching cannot give you is protection from someone who sees the transaction *before* it is included. That is the mempool problem of [[mev]], handled with private order flow and tight slippage limits.

### ③ Flash loans: credit that lasts one transaction

Atomicity allows something with no equivalent in traditional finance: a loan with **no collateral and no credit check**, of any size the lender's pool can supply, as long as it is repaid in the same transaction. The lender sends the tokens, calls back into the borrower's contract (in Aave v3, `flashLoanSimple` calls the borrower's `executeOperation`), and when control returns it checks one condition:

$$
\text{balance}_{\text{after}} \;\ge\; \text{balance}_{\text{before}} + \varphi \cdot L
$$

where \(L\) is the amount lent and \(\varphi\) the flash-loan fee (a few basis points; the demos use an illustrative 5 bp, i.e. 0.05%). If the condition fails, the lender reverts, and with it the borrower's entire transaction: the loan never happened. The lender takes no credit risk at all. The borrower's profit is

$$
\pi = G(L) - \varphi\,L - g
$$

where \(G(L)\) is what the borrower gains by using \(L\) inside the transaction and \(g\) the gas cost.

> [!EXAMPLE] Arbitrage with borrowed money
> Two ETH/USDC pools disagree: pool A (20,000 ETH / 54M USDC) prices ETH at $2,700, and pool B (10,000 ETH) prices it 2% higher. `optimalArb` in `_defi.js` finds the best size: flash-borrow **125,196.80 USDC**, buy 46.123 ETH in A, sell it in B, for a gross gain of \(G = \$866.44\). The fee is \(0.0005 \times 125{,}196.80 = \$62.60\); with $1 of gas, \(\pi = 866.44 - 62.60 - 1 = \$802.84\), earned with zero capital. The trade also closes most of the gap between the two pools, which is the useful service arbitrage performs. Below a gap of about 0.6% (the two pools' 0.30% fees) there is nothing to gain and the optimal size is zero.

::demo[defi-intro-flash]

Flash loans pay for liquidations (borrow the debt asset, repay a bad loan, seize the collateral at a discount, sell it, repay), collateral swaps, refinancing and self-liquidation. They also fund attacks. The first famous ones hit bZx in February 2020, where researchers measured returns “beyond 500k%”. Harvest Finance lost $33.8M in October 2020 to an attacker who used a $50M flash loan to push a Curve pool's price back and forth 32 times. Beanstalk lost about $182M in April 2022 when an attacker flash-borrowed enough governance tokens to pass a proposal in one transaction.

> [!WARN] A flash loan is not the bug
> In every one of those cases the flaw already existed: a price read from a manipulable pool, or voting power counted at the moment of the vote. The flash loan only removed the need for the attacker to own millions. Design as if every user is a whale for one transaction, which is exactly what [[defi-attacks]] and [[oracles]] teach.

### ④ TVL and how it double-counts

**Total value locked** (TVL) is the dollar value of the assets deposited in a protocol's contracts. It is the most quoted DeFi metric, and it has two traps.

The first is **double counting**. Suppose Sam stakes 10 ETH ($27,000 at an illustrative $2,700) with a liquid-staking protocol and receives 10 stETH, a receipt token. Sam deposits the stETH in a lending pool and borrows 15,000 USDC that another user had supplied, then deposits the USDC in a yield vault. Each protocol honestly reports what it holds: staking $27,000; lending \(27{,}000 + 15{,}000 = \$42{,}000\); vault $15,000. Summing protocols gives

$$
\mathrm{TVL}_{\text{naive}} = \sum_i V_i, \qquad \mathrm{TVL}_{\text{net}} = \sum_i V_i - \sum_j R_j - \sum_k B_k
$$

where \(V_i\) is the value reported by protocol \(i\), \(R_j\) is receipt tokens that are already counted at the protocol that issued them, and \(B_k\) is borrowed funds that reappear as deposits elsewhere. Here \(\mathrm{TVL}_{\text{naive}} = 27{,}000 + 42{,}000 + 15{,}000 = \$84{,}000\), while \(\mathrm{TVL}_{\text{net}} = 84{,}000 - 27{,}000 - 15{,}000 = \$42{,}000\): exactly the outside money, Sam's ETH plus the supplier's USDC. **The naive figure counts the same dollars twice.** DefiLlama, the most used tracker, excludes borrowed funds by default for this reason.

::demo[defi-intro-tvl]

The second trap is **price**. TVL is measured in dollars, so it rises and falls with the tokens deposited even when nobody deposits or withdraws: at $2,000 instead of $2,700 per ETH, Sam's stack reports $14,000 less in the naive sum without a single transaction. Aave v3's TVL fell from $45.4B at its peak (7 October 2025) to $18.3B (27 September 2026); a TVL chart alone cannot tell you how much of such a fall is prices and how much is withdrawals. And TVL is not usage. Uniswap held about $4.0B of TVL on 27 September 2026 while its v3 and v4 pools processed about $89.7B of volume in the preceding 30 days, a volume-to-TVL ratio above 20. Curve, a $24.3B giant in January 2022, held $1.42B.

### ⑤ DeFi versus CeFi, and composability's systemic risk

Centralized finance in crypto (CeFi: exchanges and lenders that hold your coins) and DeFi fail in different ways.

| | CeFi (exchange, lender) | DeFi (protocol) |
|---|---|---|
| Who holds the assets | the company | a contract; you keep your keys |
| What you can verify | what the company publishes | every balance and rule, live |
| Main failure modes | fraud, misuse of deposits, insolvency (FTX, Celsius, 2022) | contract bugs, oracle failures, admin-key and bridge compromises, bad parameters |
| Hours and access | business rules, KYC, jurisdiction | 24/7, anyone with a wallet (front ends may geoblock) |
| When it goes wrong | bankruptcy court | code decides; recovery depends on governance and goodwill |

Composability makes DeFi efficient, and it also makes it **contagious**: when one lego breaks, everything stacked on it wobbles. Three recent chains of failure show the pattern. In March 2023 USDC's SVB exposure pulled DAI below $0.89 through its peg module ([[stablecoin-designs]]). In November 2025 lending-vault curators had reportedly routed USDC into loops backed by Stream Finance's xUSD, which then collapsed. And in April 2026 a bridge failure traveled straight into the largest lending market:

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="How the April 2026 rsETH bridge exploit reached Aave">
<defs><marker id="defi-intro-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="460" height="40" rx="8" class="fx-box"/><text x="250" y="35" text-anchor="middle" class="fx-t">Kelp's LayerZero route (Unichain → Ethereum), one verifier</text>
<rect x="20" y="70" width="460" height="40" rx="8" class="fx-bad"/><text x="250" y="95" text-anchor="middle" class="fx-t">A forged message releases 116,500 rsETH</text>
<rect x="20" y="130" width="460" height="40" rx="8" class="fx-box"/><text x="250" y="155" text-anchor="middle" class="fx-t">89,567 rsETH deposited on Aave v3 as collateral</text>
<rect x="20" y="190" width="460" height="40" rx="8" class="fx-box"/><text x="250" y="215" text-anchor="middle" class="fx-t">WETH and wstETH borrowed out against it</text>
<rect x="20" y="250" width="460" height="40" rx="8" class="fx-bad"/><text x="250" y="275" text-anchor="middle" class="fx-t">Aave freezes rsETH markets; bad debt at risk</text>
<line x1="250" y1="50" x2="250" y2="67" class="fx-line-bad" marker-end="url(#defi-intro-ah)"/><line x1="250" y1="110" x2="250" y2="127" class="fx-line-bad" marker-end="url(#defi-intro-ah)"/><line x1="250" y1="170" x2="250" y2="187" class="fx-line-bad" marker-end="url(#defi-intro-ah)"/><line x1="250" y1="230" x2="250" y2="247" class="fx-line-bad" marker-end="url(#defi-intro-ah)"/>
<text x="500" y="35" class="fx-t-sm">bridge layer</text><text x="500" y="95" class="fx-t-sm">token layer</text><text x="500" y="155" class="fx-t-sm">lending layer</text><text x="500" y="215" class="fx-t-sm">real ETH leaves</text><text x="500" y="275" class="fx-t-sm">every lender exposed</text>
</svg>
<figcaption>Figure 2 · 18 April 2026. A token that looked like staked ETH was only as good as the bridge message that minted it. Because Aave accepted it as collateral, a bridge failure became a lending-market problem within hours; estimates of Aave's potential bad debt ranged from about $123M to $230M depending on how losses are allocated (reported).</figcaption>
</figure>

The lesson is not “never compose”. It is that **your risk is the union of every protocol you touch, directly or through the tokens you hold.** A position in a yield vault that lends to a market that accepts a bridged token carries the vault's, the market's, the oracle's and the bridge's risks at once. Harbor's treasury rule follows from that: use only protocols whose dependencies you can list, cap the exposure to each, and prefer collateral whose value does not depend on a single bridge or curator.

### ⑥ State of play (September 2026)

> [!FACT] DeFi as of 27 September 2026
> - **Trading:** DEX spot volume reached a record **25.88% of centralized-exchange spot volume** in September 2026 (month to date; The Block's DEX-to-CEX ratio), up from 9.07% in December 2024. DEX volume was about $4.7T in 2025 (vs $2.58T in 2024) and $247B in September 2026 to the 27th. Uniswap v4 overtook v3 by monthly volume in April–May 2026; Uniswap's fee switch has been live since 28 December 2025.
> - **Lending:** DefiLlama's lending category held $55.2B of TVL with $31.0B borrowed. Aave (v3 plus v4, live since 30 March 2026) had about 34% of the TVL and 42% of the borrowing; Morpho reached a record $11.08B of TVL.
> - **Derivatives:** perpetual DEX volume was 11.94% of centralized futures volume in September 2026 (it peaked at 21.6% in November 2025). The 10–11 October 2025 crash liquidated more than $19B of leveraged positions across the market.
> - **Where DeFi lives:** Ethereum alone held $53.8B of DeFi TVL; Solana, second, $6.64B.
> - **Losses:** the biggest thefts of 2024–2025 were key and infrastructure compromises rather than DeFi contract bugs, and DeFi hack losses stayed low relative to TVL. KelpDAO's rsETH loss in April 2026 (reportedly about $290M) started in a bridge's verifier setup, not in the lending contracts it then hit.

What is real: trading, lending and stablecoin settlement run on DeFi at a scale of trillions of dollars a year, around the clock, with public books. What is hype: TVL headlines that count the same dollar twice, yields with no named source, and “decentralized” labels on systems with admin keys and single points of failure.

## @analogy
DeFi is a **shared kitchen where every appliance is bolted to the counter and labeled with its rules**. The blender (the exchange) takes any fruit and returns juice at a posted rate. The fridge (the lending pool) lends you ingredients if you leave something more valuable on the shelf. Anyone may walk in, and any appliance can feed another: pour the blender's output straight into the fridge.

The kitchen has one magic rule: **a recipe either finishes or never started**. If step three burns, the fruit un-blends and goes back to the bowl, and all you lose is the electricity. That rule makes a strange thing possible: you may borrow the entire fridge for the length of one recipe, as long as everything is back on the shelf, plus a small tip, when you finish. Most cooks use that to make something clever. A few use it to find the appliance with a faulty dial.

Now count the food. The blender says it processed ten apples, the fridge says it holds ten apples' worth of juice, the jar says it holds ten apples' worth of jam. Thirty apples on paper, ten in reality: that is TVL.

The analogy breaks in two places. A real kitchen has an owner who can throw you out and a fire brigade on call; DeFi has neither, only code and whatever governance the protocol kept. And in a real kitchen one broken appliance stays broken on its own; in DeFi, the jam jar that accepted juice from a faulty blender now holds bad jam, and so does everyone who took jam as payment.

## @misconceptions
- **“DeFi means nobody controls anything.”** — Many protocols keep admin keys that can upgrade contracts or pause markets, users mostly reach them through company-run front ends, and curators decide where vault deposits go. Non-custodial is not the same as rule-free.
- **“If one step of my transaction fails, the earlier steps still happen.”** — A transaction is atomic: any revert that isn't deliberately caught undoes every step. You pay only the gas used before the revert.
- **“Flash loans are a hacking tool.”** — They are a way to borrow for one transaction with no credit risk, used every day for arbitrage and liquidations. In attacks the flaw already existed; the flash loan only removed the need to own the capital.
- **“TVL tells you how big and how used a protocol is.”** — Summing TVL across protocols double-counts receipt tokens and borrowed funds, and TVL moves with prices. Uniswap handled over 20 times its TVL in volume in one month; a high TVL can sit idle.
- **“DeFi is safer than CeFi,”** or the reverse. — They fail differently: CeFi through custody, fraud and insolvency; DeFi through code, oracles, keys, bridges and contagion. Each risk has to be named separately.

## @takeaways
- DeFi is finance built from public contracts: exchange, lending, derivatives, oracles and vaults, with stablecoins as the money.
- Composability means any contract can call any other with standard tokens in between; atomicity means one transaction either commits every step or none.
- Flash loans exploit atomicity: borrow any amount for one transaction, repay \(L(1 + \varphi)\) or revert. They make arbitrage and liquidation capital-free, and they turn existing bugs into whale-sized attacks.
- TVL double-counts receipt tokens and borrowed funds and moves with prices; \(\mathrm{TVL}_{\text{net}}\) subtracts both.
- Your risk is the union of everything you touch: the April 2026 rsETH exploit moved from a bridge to Aave's markets within hours.

## @quiz
1. The treasury's transaction swaps, deposits and borrows. The borrow step reverts because it exceeds the loan-to-value limit. What is the state afterwards?
   - [ ] The swap and deposit remain; only the borrow is canceled
   - [ ] The USDC is refunded in the next block, minus a penalty
   - [x] As if the transaction never ran, except that the gas used up to the revert is paid
   - [ ] The transaction is retried automatically with a smaller borrow
   > The EVM unwinds every change in a transaction when a revert is not caught. That is why the treasury never ends up with ETH it cannot borrow against.
2. Why can a flash-loan lender safely lend millions with no collateral and no credit check?
   - [x] If the amount plus the fee is not back by the end of the same transaction, the lender reverts and the whole transaction, including the loan, is undone
   - [ ] The borrower must lock an NFT as collateral first
   - [ ] Flash loans are limited to a small share of the borrower's balance
   - [ ] The lender can sue the borrower if the loan is not repaid within a day
   > The repayment check \(\text{balance}_{\text{after}} \ge \text{balance}_{\text{before}} + \varphi L\) runs inside the same transaction. A loan that is not repaid never existed.
3. Sam stakes 10 ETH ($27,000), deposits the stETH in a lending pool, borrows 15,000 USDC supplied by another user and puts it in a vault. The protocols report $27,000, $42,000 and $15,000. How much outside money is in this system?
   - [ ] $84,000
   - [ ] $27,000
   - [ ] $69,000
   - [x] $42,000
   > \(84{,}000 - 27{,}000\) (stETH counted again at the lender) \(- 15{,}000\) (borrowed USDC deposited again) \(= 42{,}000\): Sam's ETH plus the supplier's USDC. $69,000 removes only the borrowed funds.
4. Flash-loan attacks are often described as “an existing bug plus free leverage”. What does that mean?
   - [ ] Flash loans let attackers forge signatures
   - [x] The flaw (a manipulable price, votes counted at the moment of voting) already existed; the flash loan lets an attacker without capital exploit it at full size for one transaction
   - [ ] Flash loans let attackers skip paying gas
   - [ ] Flash loans are unregulated, so attacks with them are legal
   > bZx, Harvest and Beanstalk were all design flaws. The fix is to design as if every user can be a whale for one transaction: time-weighted or external prices, voting-power snapshots, rate limits.
5. On 27 September 2026 Uniswap held about $4.0B of TVL, and its v3 and v4 pools handled about $89.7B of volume in the previous 30 days. What does this say about TVL?
   - [ ] Uniswap's TVL figure must be wrong
   - [ ] High volume means the pools are about to run out of liquidity
   - [x] TVL measures deposits, not usage or revenue; a pool can turn over many times its size, while a large TVL can sit idle
   - [ ] Volume and TVL always move together
   > The volume-to-TVL ratio was above 20 in a month. To judge a protocol, look at usage, fees and who bears which risk, not a single headline number.
6. Compared with keeping coins on a centralized exchange, which risk does a DeFi protocol remove, and which does it add?
   - [x] It removes custody by a company that could misuse deposits, and adds smart-contract, oracle, admin-key and contagion risk
   - [ ] It removes all risk, because code cannot fail
   - [ ] It removes price risk, and adds regulatory risk only
   - [ ] It removes nothing, because DeFi front ends hold user keys
   > FTX and Celsius failed through custody and misuse of deposits; DeFi failures come from code, prices, keys, bridges and the protocols a position depends on.

## @further
- [Qin et al., “Attacking the DeFi Ecosystem with Flash Loans for Fun and Profit”](https://arxiv.org/abs/2003.03810) — the bZx flash-loan attacks, measured and optimized.
- [DefiLlama](https://defillama.com/) — TVL, volume and fees by protocol and chain; note its default of excluding borrowed funds.
- [The Block: DEX-to-CEX spot volume](https://www.theblock.co/data/decentralized-finance/dex-non-custodial/dex-to-cex-spot-trade-volume) — the ratio behind the September 2026 record.
- [Aave v4 is live on Ethereum](https://aave.com/blog/aave-v4-live-ethereum) — the hub-and-spoke redesign of the largest lending protocol.
- [Aave governance: the rsETH incident](https://governance.aave.com/t/24580) — how a bridge exploit became a lending-market emergency.
- [New Finance Path](https://evidex-cloud.github.io/droplet-labs-finance-path/) — the traditional-finance plumbing that DeFi rebuilds, for comparison.

## @next
Every swap in this lesson went through a pool that somehow always had a price, with no order book and no market maker quoting it. Who sets that price, and why does a bigger trade get a worse one? [[amm]] opens \(x \cdot y = k\) with Harbor's HBR/USDC launch pool.
