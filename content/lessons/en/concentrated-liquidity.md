---
id: concentrated-liquidity
prereqs: amm, nft-standards
demo: concentrated-liquidity
---

# Concentrated Liquidity: Uniswap v3 & v4

## @hook
Remi's launch pool spreads 100,000 USDC over every price from zero to infinity, so most of it waits for prices HBR will never see. Uniswap v3 lets each LP choose a price range. The same money then quotes 3.4 times deeper — until the price leaves the range, when it stops earning and holds only one token.

## @bridge
[[amm]] built one curve, \(x \cdot y = k\), and showed that Sam's 10,000 USDC buy moves the launch pool's price by 21%. This lesson cuts that curve into small price steps called ticks, lets every LP place liquidity on a range of them, and then follows Uniswap v4, which moves all pools into a single contract with plug-in hooks. It builds Idea ④ — incentives: LPs now compete on *where* to put capital, and fee tiers price the risk. It also builds Idea ① — state: a pool's state becomes a square-root price, a tick and a map of liquidity.

## @intuition
Look at what the launch pool's USDC actually does. As long as HBR trades between $0.01 and $0.04, the pool's USDC reserve moves between 70,711 and 141,421. The first 70,711 USDC are touched only if HBR falls *below* one cent; they sit there as insurance against a crash. HBR is no different: 3,535,534 HBR are sold only if the price rises above four cents. Of the pool's $200,000, about $141,421 waits for prices outside the band where HBR really trades, and only about $58,579 does the work.

**Concentrated liquidity** (Uniswap v3, live since May 5, 2021) lets an LP say: "use my money only between $0.01 and $0.04." Inside that range the position behaves exactly like a constant-product pool — but like a much bigger one, because none of its money is held back for the tails.

> [!REMI] What if Remi had chosen a range?
> Suppose Remi puts the same 5,000,000 HBR and 100,000 USDC into a v3 position on the range $0.01–$0.04. Its liquidity is 2,414,214 instead of 707,107 — **3.41 times deeper**. Sam's 10,000 USDC buy would then return **484,356.10 HBR** instead of 453,305.45, with a price impact of 2.84% instead of 9.07%. Same capital, better prices, and more fees per dollar for the LP.

There is no free lunch. Outside its range a position earns nothing and holds only one token: below $0.01 it is all HBR (bought on the way down), above $0.04 it is all USDC (sold on the way up). And the losses from price moves are larger than in a full-range pool, because a range position behaves like a leveraged one.

Different LPs choose different ranges, so the pool's depth changes from price to price — it is deepest where the most LPs expect the price to stay:

<figure>
<svg viewBox="0 0 640 280" role="img" aria-label="Stacked liquidity of four LP positions across a log price axis">
<defs><marker id="concentrated-liquidity-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="60" y="228.8" width="560" height="11.2" class="fx-fill-muted"/>
<rect x="200" y="161.2" width="280" height="67.6" class="fx-fill-blue"/>
<rect x="318.7" y="141.9" width="42.4" height="19.3" class="fx-fill-green"/>
<rect x="334.9" y="63.5" width="10.1" height="78.4" class="fx-fill-btc"/>
<line x1="60" y1="240" x2="628" y2="240" class="fx-axis" marker-end="url(#concentrated-liquidity-ah)"/>
<line x1="340" y1="36" x2="340" y2="240" class="fx-line-bad fx-dash"/>
<text x="340" y="30" text-anchor="middle" class="fx-t-bad">current price $0.02</text>
<text x="206" y="200" class="fx-t-inv">Remi: $0.01–$0.04</text>
<text x="368" y="152" class="fx-t-sm">Sam: $0.018–$0.0222</text>
<text x="352" y="84" class="fx-t-sm">a pro LP: $0.0195–$0.0205</text>
<text x="614" y="222" text-anchor="end" class="fx-t-sm">full-range LPs</text>
<text x="60" y="256" text-anchor="middle" class="fx-t-sm">$0.005</text>
<text x="200" y="256" text-anchor="middle" class="fx-t-sm">$0.01</text>
<text x="340" y="256" text-anchor="middle" class="fx-t-sm">$0.02</text>
<text x="480" y="256" text-anchor="middle" class="fx-t-sm">$0.04</text>
<text x="614" y="256" text-anchor="middle" class="fx-t-sm">$0.08</text>
<text x="620" y="274" text-anchor="end" class="fx-t-sm">price of HBR in USDC (log scale)</text>
<text x="64" y="52" class="fx-t-sm">height = liquidity L</text>
<text x="64" y="68" class="fx-t-sm">(stacked, illustrative)</text>
</svg>
<figcaption>Figure 1 · Liquidity across the price axis. Each block is one LP's range; the pool's depth at any price is the sum of the blocks above that price. At $0.02 all four positions are active (\(L \approx 6.3\) million). A swap that pushes the price past $0.0205 loses the pro LP's block and continues through thinner liquidity.</figcaption>
</figure>

> [!THINK] HBR drops to $0.009. What does Remi's $0.01–$0.04 position hold, and what does it earn?
> Predict before you open the answer.
> ---
> Only HBR — 12,071,068 of them, worth about $108,640 at $0.009 — and it earns nothing. On the way down from $0.02 to $0.01 the position spent all 100,000 USDC buying HBR, at an average of \(\sqrt{0.01 \times 0.02} \approx \$0.0141\). It starts earning fees again only if the price comes back into the range.

We'll take it in six parts:

- ① Ticks and square-root prices
- ② Liquidity \(L\) and virtual reserves
- ③ Capital efficiency, and the price of focus
- ④ Fee tiers, NFT positions, active management and JIT
- ⑤ Uniswap v4: one contract, flash accounting, hooks
- ⑥ State of play (September 2026)

## @mechanics

### ① Ticks and square-root prices

v3 cuts the price axis into discrete steps called **ticks**:

$$
P(i) = 1.0001^{\,i}, \qquad i = \left\lfloor \log_{1.0001} P \right\rfloor
$$

where \(i\) is the tick index, an integer between −887,272 and 887,272, and \(P\) is the price of token0 measured in token1, in raw base units. Each tick is one basis point (0.01%) above the last, so ticks are multiplicative: tick 6,932 is a price of 2.0000, tick 23,028 a price of 10.001, and tick −23,028 a price of 0.09999.

Two details make real tick numbers look strange: token order and decimals. **token0 is the token with the lower address.** On Base mainnet HBR (`0x81e2…DB18`) sorts below USDC (`0x8335…2913`), so in an HBR/USDC pool token0 is HBR and the price is USDC per HBR *in base units*. Because USDC has 6 decimals and HBR 18, $0.02 becomes \(0.02 \times 10^{6-18} = 2 \times 10^{-14}\), and \(\log_{1.0001}(2 \times 10^{-14}) = -315{,}446.2\), so the pool sits at tick **−315,447**: $0.0199984 at that tick, $0.0200004 one tick higher.

The pool does not store \(P\) itself. It stores its square root, as a fixed-point number with 96 fractional bits:

$$
\texttt{sqrtPriceX96} = \sqrt{P} \cdot 2^{96}
$$

where \(2^{96}\) is the scale (the "Q64.96" format: 64 integer bits, 96 fraction bits). Why the root? Because swap math becomes *linear* in \(\sqrt{P}\), as the next section shows. Why 96 bits? So that the value fits in a `uint160` and packs together with the current tick and a few flags into the pool's first storage slot, `slot0`, which every swap reads.

> [!EXAMPLE] USDC/WETH at $2,700, down to the last bit
> In the Ethereum USDC/WETH pool, USDC (`0xA0b8…eB48`) is token0 and WETH is token1, so the raw price is WETH-wei per USDC unit: \(\tfrac{1}{2{,}700} \times 10^{18-6} = 370{,}370{,}370.37\). Then \(\log_{1.0001}\) of that is 197,310.x, so the tick is **197,310**, and `TickMath.getSqrtRatioAtTick(197310)` returns
> `1524746280589381289375816763978363`, which decodes to $2,700.0015 per ETH. One tick higher is $2,699.73: the dollar price of ETH *falls* as the tick rises, because ETH is token1. (All values computed bit-for-bit with the engine's port of `TickMath`.)

Not every tick can be a range boundary. Each fee tier has a **tick spacing**: 1, 10, 60 or 200 ticks, so boundaries sit 0.01%, 0.1%, 0.6% or 2% apart (\(1.0001^{60} = 1.0060\)). Remi's $0.01 and $0.04 map to ticks −322,379 and −308,515; in a 0.30% pool (spacing 60) they round to −322,380 and −308,520, which are $0.009998 and $0.039978.

::demo[concentrated-liquidity-ticks]

### ② Liquidity L and virtual reserves

In [[amm]] the first LP's shares equalled \(\sqrt{xy}\) — the pool's liquidity \(L\). A v3 position on a range \([P_a, P_b]\) behaves like a constant-product pool whose reserves are topped up with *virtual* amounts, just enough to put the range's ends on the curve:

$$
\left(x + \frac{L}{\sqrt{P_b}}\right)\left(y + L\sqrt{P_a}\right) = L^{2}
$$

where \(x\) and \(y\) are the real tokens in the position, \(L\) is its liquidity, \(P_a\) and \(P_b\) are the range's lower and upper prices, and the added terms \(L/\sqrt{P_b}\) and \(L\sqrt{P_a}\) are virtual — they are never deposited. At \(P = P_b\) the real HBR is exactly zero; at \(P = P_a\) the real USDC is zero. Solving for the real amounts at the current price \(P\) inside the range:

$$
x = L\left(\frac{1}{\sqrt{P}} - \frac{1}{\sqrt{P_b}}\right), \qquad y = L\left(\sqrt{P} - \sqrt{P_a}\right)
$$

where below \(P_a\) the position is all token0 (\(x\) with \(P = P_a\), \(y = 0\)) and above \(P_b\) it is all token1.

> [!EXAMPLE] Remi's range position, checked
> With \(L = 2{,}414{,}213.56\) on $0.01–$0.04 at \(P = 0.02\):
> \(x = 2{,}414{,}213.56 \times (7.0711 - 5) = 5{,}000{,}000\) HBR and \(y = 2{,}414{,}213.56 \times (0.14142 - 0.1) = 100{,}000\) USDC — exactly Remi's deposit.
> The virtual reserves are \(L/\sqrt{P} = 17{,}071{,}068\) HBR and \(L\sqrt{P} = 341{,}421\) USDC. A trader near $0.02 sees a pool 3.41 times larger than the launch pool's 5,000,000 HBR and 100,000 USDC.

Inside a range, a swap moves \(\sqrt{P}\) (or \(1/\sqrt{P}\)) in a straight line:

$$
\Delta\sqrt{P} = \frac{\Delta y\,(1-f)}{L}, \qquad \Delta\!\left(\frac{1}{\sqrt{P}}\right) = \frac{\Delta x\,(1-f)}{L}
$$

where \(\Delta y\) is USDC paid in (the price rises) and \(\Delta x\) is HBR paid in (the price falls). For Sam's 10,000 USDC: \(\Delta\sqrt{P} = 9{,}970 / 2{,}414{,}213.56 = 0.0041297\), so \(\sqrt{P}\) goes from 0.1414214 to 0.1455511, the price to $0.021185, and Sam receives \(L(1/\sqrt{P} - 1/\sqrt{P'}) = 484{,}356.10\) HBR. That is the whole point of storing \(\sqrt{P}\): one multiplication and one division per step.

When a swap reaches a range boundary, the pool **crosses the tick**: it adds or subtracts the liquidity that starts or ends there (stored per tick as `liquidityNet`) and continues with the new \(L\). A large trade is a walk from boundary to boundary. Try it on the four positions of Figure 1:

::demo[concentrated-liquidity-walk]

### ③ Capital efficiency, and the price of focus

How much deeper does a range make the same money? For a range centered geometrically on the current price (\(P = \sqrt{P_a P_b}\)):

$$
E = \frac{1}{1 - (P_a/P_b)^{1/4}}
$$

where \(E\) is the capital efficiency: how many times less capital the range needs to quote the same depth as a full-range position — equivalently, how many times deeper the same capital quotes. Remi's range has \(P_a/P_b = 1/4\), so \(E = 1/(1 - 0.7071) = 3.41\).

| Range around $0.02 | \(P_a/P_b\) | Efficiency \(E\) |
|---|---|---|
| $0.01 – $0.04 | 0.25 | 3.41× |
| $0.016 – $0.025 | 0.64 | 9.47× |
| $0.018 – $0.0222 | 0.81 | 19.6× |
| $0.0198 – $0.0202 (±1%) | 0.98 | 200× |

Seen the other way round: the launch pool's depth (\(L = 707{,}107\)) needs only 1,464,466 HBR and 29,289 USDC — $58,578.64, 29% of the $200,000 — if it lives on $0.01–$0.04.

The price of focus shows up when the price moves. Figure 2 plots Remi's $200,000 either way:

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="Value of a range position, a full-range position and holding, as the HBR price moves">
<defs><marker id="concentrated-liquidity-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="160" y="10" width="270" height="250" class="fx-area-hl"/>
<line x1="70" y1="260" x2="628" y2="260" class="fx-axis" marker-end="url(#concentrated-liquidity-ah2)"/>
<line x1="70" y1="260" x2="70" y2="8" class="fx-axis"/>
<line x1="160" y1="10" x2="160" y2="260" class="fx-line-muted fx-dash"/>
<line x1="430" y1="10" x2="430" y2="260" class="fx-line-muted fx-dash"/>
<polyline points="74.5,195.6 83.5,192.4 92.5,189.3 101.5,186.1 110.5,183.0 119.5,179.9 128.5,176.7 137.5,173.6 146.5,170.4 155.5,167.3 164.5,164.1 173.5,161.0 182.5,157.9 191.5,154.7 200.5,151.6 209.5,148.4 218.5,145.3 227.5,142.1 236.5,139.0 245.5,135.9 254.5,132.7 263.5,129.6 272.5,126.4 281.5,123.3 290.5,120.1 299.5,117.0 308.5,113.9 317.5,110.7 326.5,107.6 335.5,104.4 344.5,101.3 353.5,98.1 362.5,95.0 371.5,91.9 380.5,88.7 389.5,85.6 398.5,82.4 407.5,79.3 416.5,76.1 425.5,73.0 434.5,69.9 443.5,66.7 452.5,63.6 461.5,60.4 470.5,57.3 479.5,54.1 488.5,51.0 497.5,47.9 506.5,44.7 515.5,41.6 524.5,38.4 533.5,35.3 542.5,32.1 551.5,29.0 560.5,25.9 569.5,22.7 578.5,19.6 587.5,16.4 596.5,13.3 605.5,10.1" fill="none" class="fx-line-muted"/>
<polyline points="74.5,240.1 83.5,225.6 92.5,215.6 101.5,207.4 110.5,200.4 119.5,194.1 128.5,188.3 137.5,183.0 146.5,178.0 155.5,173.4 164.5,168.9 173.5,164.7 182.5,160.6 191.5,156.7 200.5,153.0 209.5,149.3 218.5,145.8 227.5,142.4 236.5,139.1 245.5,135.9 254.5,132.7 263.5,129.7 272.5,126.7 281.5,123.7 290.5,120.9 299.5,118.0 308.5,115.3 317.5,112.6 326.5,109.9 335.5,107.3 344.5,104.8 353.5,102.2 362.5,99.7 371.5,97.3 380.5,94.9 389.5,92.5 398.5,90.2 407.5,87.9 416.5,85.6 425.5,83.3 434.5,81.1 443.5,78.9 452.5,76.7 461.5,74.6 470.5,72.5 479.5,70.4 488.5,68.3 497.5,66.3 506.5,64.2 515.5,62.2 524.5,60.2 533.5,58.3 542.5,56.3 551.5,54.4 560.5,52.5 569.5,50.6 578.5,48.7 587.5,46.8 596.5,45.0 605.5,43.2" fill="none" class="fx-line-blue"/>
<polyline points="74.5,256.2 83.5,248.6 92.5,241.0 101.5,233.4 110.5,225.9 119.5,218.3 128.5,210.7 137.5,203.1 146.5,195.5 155.5,187.9 164.5,180.4 173.5,173.5 182.5,167.3 191.5,161.5 200.5,156.3 209.5,151.5 218.5,147.1 227.5,143.0 236.5,139.3 245.5,135.9 254.5,132.7 263.5,129.9 272.5,127.2 281.5,124.8 290.5,122.6 299.5,120.6 308.5,118.8 317.5,117.1 326.5,115.6 335.5,114.3 344.5,113.1 353.5,112.1 362.5,111.2 371.5,110.4 380.5,109.8 389.5,109.3 398.5,108.9 407.5,108.6 416.5,108.4 425.5,108.3 434.5,108.2 443.5,108.2 452.5,108.2 461.5,108.2 470.5,108.2 479.5,108.2 488.5,108.2 497.5,108.2 506.5,108.2 515.5,108.2 524.5,108.2 533.5,108.2 542.5,108.2 551.5,108.2 560.5,108.2 569.5,108.2 578.5,108.2 587.5,108.2 596.5,108.2 605.5,108.2" fill="none" class="fx-line-hl fx-line-thick"/>
<circle cx="250" cy="134.3" r="4" class="fx-fill-ink"/>
<circle cx="430" cy="108.2" r="4" class="fx-fill-orange"/><circle cx="430" cy="82.2" r="4" class="fx-fill-blue"/><circle cx="430" cy="71.4" r="4" class="fx-fill-muted"/>
<text x="600" y="38" text-anchor="end" class="fx-t-sm">hold</text>
<text x="600" y="80" text-anchor="end" class="fx-t-blue">full range (v2)</text>
<text x="600" y="100" text-anchor="end" class="fx-t-hl">range $0.01–$0.04</text>
<text x="166" y="250" class="fx-t-sm">P<tspan dy="3" font-size="9">a</tspan></text>
<text x="436" y="250" class="fx-t-sm">P<tspan dy="3" font-size="9">b</tspan></text>
<text x="62" y="264" text-anchor="end" class="fx-t-sm">$0</text>
<text x="62" y="201" text-anchor="end" class="fx-t-sm">$100k</text>
<text x="62" y="138" text-anchor="end" class="fx-t-sm">$200k</text>
<text x="62" y="75" text-anchor="end" class="fx-t-sm">$300k</text>
<text x="160" y="276" text-anchor="middle" class="fx-t-sm">$0.01</text>
<text x="250" y="276" text-anchor="middle" class="fx-t-sm">$0.02</text>
<text x="340" y="276" text-anchor="middle" class="fx-t-sm">$0.03</text>
<text x="430" y="276" text-anchor="middle" class="fx-t-sm">$0.04</text>
<text x="520" y="276" text-anchor="middle" class="fx-t-sm">$0.05</text>
<text x="620" y="294" text-anchor="end" class="fx-t-sm">price of HBR (USDC)</text>
</svg>
<figcaption>Figure 2 · The same $200,000 as a range position (thick), a full-range position and simply held, fees left out. All three agree at $0.02. At $0.04 the range position is worth $241,421 against $282,843 for full range and $300,000 for holding (−19.5% vs holding, against −5.7% for full range). Above \(P_b\) the line goes flat: the position is all USDC and has sold every HBR.</figcaption>
</figure>

At either edge of Remi's range the position is 19.53% behind simply holding, more than three times the full-range loss of 5.72% for the same doubling or halving. A narrow range is a bet that the price stays put; it pays more fees while it does and loses more when it doesn't.

A range entirely *above* the current price holds only HBR, and a range entirely below holds only USDC. That makes a **range order**: Remi deposits 100,000 HBR on $0.025–$0.026. If the price rises through that band, the HBR is converted into 2,549.51 USDC, an average price of

$$
\bar P = \frac{y_{\text{out}}}{x_{\text{in}}} = \sqrt{P_a P_b} = \sqrt{0.025 \times 0.026} = \$0.025495
$$

where \(y_{\text{out}}\) is the USDC received, \(x_{\text{in}}\) the HBR deposited, and the fees earned while the price crossed the band come on top. Unlike a limit order it is not final: if the price falls back through the band the position converts back to HBR, so the LP must withdraw after the fill.

### ④ Fee tiers, NFT positions, active management and JIT

Uniswap v3 pools come in fixed fee tiers, each with its own tick spacing:

| Fee tier | Tick spacing | Boundary step | Typical pairs |
|---|---|---|---|
| 0.01% | 1 | 0.01% | stablecoin pairs (tier added by governance Proposal 9, executed Dec 31, 2021) |
| 0.05% | 10 | 0.10% | liquid majors such as USDC/WETH |
| 0.30% | 60 | 0.60% | most pairs |
| 1% | 200 | 2.02% | volatile or new tokens — HBR at launch |

Fees go only to **in-range** liquidity, split by each position's share of the active \(L\). At $0.02 in Figure 1, Remi's \(L\) of 2.41 million is 38.3% of the active 6.3 million, while the pro LP's 2.8 million — backed by only about $9,840 of tokens — earns 44.4%. The contract tracks this with a global fee-growth counter and a per-tick "fee growth outside" value, so it never loops over positions; fees are not reinvested automatically but claimed with `collect`.

Because every position has its own owner, lower tick and upper tick, positions are not interchangeable the way v2 LP tokens are. The periphery contract mints each one as an **ERC-721 NFT** ([[nft-standards]]); the token id points to the range and its liquidity.

That design invites **active management**. When the price leaves a range, the LP can withdraw, swap to rebalance and deposit into a new range — paying gas and swap fees and locking in whatever loss the move caused. Vault contracts automate this, but they cannot remove the underlying trade-off.

It also invites a specialized trick, **just-in-time (JIT) liquidity**: a searcher sees a large swap waiting in the mempool, adds a huge, very narrow position around the current price in the same block right before it, collects most of that swap's fee, and withdraws right after. The swapper gets a slightly better price; the passive LPs lose most of the fee they would have earned. It is a form of MEV ([[mev]]).

> [!WARN] Narrow ranges amplify the losses you can't see
> An LP in a narrow range is rebalanced much harder by every price move than a full-range LP. Arbitrageurs profit from each of those rebalances (loss-versus-rebalancing), and the narrower the range, the larger that loss relative to the capital. An academic study of 17 large v3 pools from May to September 2021 found that fees of $199.3 million were outweighed by $260.1 million of impermanent loss — LPs ended $60.8 million worse than holding, and 49.5% of them were negative. [[lp-economics]] turns this into a formula.

### ⑤ Uniswap v4: one contract, flash accounting, hooks

Uniswap v4 went live on Jan 30–31, 2025. It keeps v3's concentrated-liquidity math and changes almost everything around it.

**One contract.** In v3 every pool is its own contract, deployed by a factory. In v4 all pools live inside one **PoolManager**; creating a pool is a state update, not a contract deployment. A pool is identified by a small struct:

```solidity
// fragment — v4-core PoolKey
struct PoolKey {
    Currency currency0;  // lower address; address(0) = native ETH
    Currency currency1;
    uint24 fee;          // e.g. 3000 = 0.30%; a flag marks dynamic
    int24 tickSpacing;
    IHooks hooks;        // hook contract, or address(0)
}
```

**Flash accounting.** A caller first *unlocks* the PoolManager, which calls back into it. Inside the callback it can swap, add or remove liquidity in any number of pools; the manager only records each currency's running balance ("delta") in transient storage (EIP-1153, which lives for one transaction). At the end every delta must be zero: the caller *settles* what it owes and *takes* what it is owed. A multi-hop swap HBR → USDC → WETH moves two tokens instead of three, because the USDC delta nets out inside the manager (Figure 3). Native ETH works directly, with no WETH wrapper.

**Hooks.** A pool may name a hook contract that the manager calls at fixed points: before and after initializing, adding or removing liquidity, swapping and donating. Hooks can implement on-chain limit orders, time-weighted market makers, custom oracles, or **dynamic fees**. v4 has no fixed fee tiers at all: a pool creator may set any fee from 0% to 100% in steps of 0.0001%, or mark the pool as dynamic so a hook can change the fee (through `updateDynamicLPFee` or by overriding it in `beforeSwap`). Hook fees are a separate layer on top of the LP fee.

<figure>
<svg viewBox="0 0 660 260" role="img" aria-label="Uniswap v3 per-pool contracts compared with the v4 singleton PoolManager">
<defs><marker id="concentrated-liquidity-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="24" text-anchor="middle" class="fx-t-b">Uniswap v3: a contract per pool</text>
<rect x="30" y="44" width="130" height="44" rx="8" class="fx-box2"/><text x="95" y="64" text-anchor="middle" class="fx-t-b">HBR/USDC</text><text x="95" y="80" text-anchor="middle" class="fx-t-sm">own contract</text>
<rect x="190" y="44" width="130" height="44" rx="8" class="fx-box2"/><text x="255" y="64" text-anchor="middle" class="fx-t-b">USDC/WETH</text><text x="255" y="80" text-anchor="middle" class="fx-t-sm">own contract</text>
<rect x="120" y="180" width="100" height="36" rx="8" class="fx-hl"/><text x="170" y="203" text-anchor="middle" class="fx-t-b">Sam</text>
<line x1="145" y1="180" x2="100" y2="91" class="fx-line" marker-end="url(#concentrated-liquidity-ah3)"/><text x="98" y="140" text-anchor="end" class="fx-t-sm">① HBR in</text>
<line x1="160" y1="66" x2="187" y2="66" class="fx-line" marker-end="url(#concentrated-liquidity-ah3)"/><text x="175" y="110" text-anchor="middle" class="fx-t-sm">② USDC pool → pool</text>
<line x1="250" y1="91" x2="198" y2="180" class="fx-line-ok" marker-end="url(#concentrated-liquidity-ah3)"/><text x="244" y="140" class="fx-t-ok">③ WETH out</text>
<text x="170" y="244" text-anchor="middle" class="fx-t-sm">3 token transfers across 2 contracts</text>
<line x1="342" y1="16" x2="342" y2="250" class="fx-line-muted fx-dash"/>
<text x="500" y="24" text-anchor="middle" class="fx-t-b">Uniswap v4: one PoolManager</text>
<rect x="360" y="36" width="280" height="118" rx="10" class="fx-box"/><text x="500" y="54" text-anchor="middle" class="fx-t-b">PoolManager (singleton)</text>
<rect x="375" y="62" width="250" height="24" rx="6" class="fx-box2"/><text x="500" y="78" text-anchor="middle" class="fx-t-sm">pool HBR/USDC · hook 0x…</text>
<rect x="375" y="92" width="250" height="24" rx="6" class="fx-box2"/><text x="500" y="108" text-anchor="middle" class="fx-t-sm">pool USDC/WETH · no hook</text>
<text x="500" y="140" text-anchor="middle" class="fx-t-hl">deltas: HBR +, USDC 0, WETH −</text>
<rect x="450" y="180" width="100" height="36" rx="8" class="fx-hl"/><text x="500" y="203" text-anchor="middle" class="fx-t-b">Sam</text>
<line x1="478" y1="180" x2="478" y2="157" class="fx-line" marker-end="url(#concentrated-liquidity-ah3)"/><text x="470" y="173" text-anchor="end" class="fx-t-sm">① unlock, swap ×2</text>
<line x1="522" y1="157" x2="522" y2="180" class="fx-line-ok" marker-end="url(#concentrated-liquidity-ah3)"/><text x="530" y="173" class="fx-t-ok">② settle, take</text>
<text x="500" y="244" text-anchor="middle" class="fx-t-sm">2 token transfers: only net deltas settle</text>
</svg>
<figcaption>Figure 3 · The same two-hop trade in v3 and v4. In v3 the USDC really moves from one pool contract to the next. In v4 both pools are entries inside the PoolManager; the USDC delta nets to zero in transient storage, and only HBR in and WETH out are settled at the end.</figcaption>
</figure>

> [!DEEP] Where a hook's permissions live
> Which callbacks a hook receives is encoded in the lowest bits of the hook contract's **address**: the PoolManager checks, for example, whether the "before swap" bit is set before calling it. Hook developers therefore mine a CREATE2 salt until the deployed address has the right bits ([[deploy-upgrade]]). The consequence for users is blunt: a pool's hook is arbitrary code chosen by whoever created the pool, part of the pool's identity, and it can be malicious or buggy. Trusting a v4 pool means trusting its hook.

### ⑥ State of play (September 2026)

> [!FACT] Concentrated liquidity as of September 2026
> - **v4 caught up with v3.** v4 out-traded v3 in April 2026 ($22.6B vs $16.6B) and May ($22.6B vs $16.7B); over the 30 days to Sept 27, 2026 the two were close ($42.5B on v4, $47.2B on v3). Over all of 2025 v3 still led, $729B to $235B (DefiLlama).
> - **TVL.** v4 holds $1.27B; all Uniswap versions together $4.0B, against a $10.24B peak in May 2021.
> - **Protocol fees.** Since the UNIfication vote (executed Dec 28, 2025) on the v3 pools the switch covers, the protocol takes 1/4 of the LP fee on the 0.01% and 0.05% tiers and 1/6 on the 0.30% and 1% tiers; Proposal 100 switched on v4 protocol fees on seven chains, executed July 27, 2026.
> - **Everywhere.** Concentrated-liquidity designs run through the top ten DEX venues by volume: besides Uniswap v3 and v4, PancakeSwap v3 and Infinity, Aerodrome Slipstream on Base, Orca on Solana and Meteora's DLMM.
> - **The math is a security boundary.** On Sui, the Cetus DEX lost about $223M on May 22, 2025, when an overflow check in a shared math library tested the wrong bound and a one-unit deposit in a narrow tick range minted enormous liquidity (validators froze about $162M).

For Harbor, the lesson is timing. At launch nobody knows HBR's price, so a full-range pool (or a very wide range in the 1% tier) is the honest choice: it never goes out of range while the market discovers the price. Once trading settles, concentrated positions around the market price give Sam and the players much better execution for the same capital — as long as someone is willing to manage them.

## @analogy
Picture a very long market street where the stalls are numbered by price: the one-cent stall, the two-cent stall, and on up to the million-dollar stall. Shoppers crowd around whatever stall matches today's price, and the crowd drifts along the street as the price changes.

In the old arrangement (v2), every fishmonger must spread their fish evenly over the entire street, from the first stall to the last. Almost all of it sits at stalls where no shopper will ever stand, and only the handful of crates near the crowd gets sold. In the new arrangement (v3), each fishmonger picks a stretch of the street and puts all their fish there. Pick the stretch where the crowd stands and you sell far more fish per crate than your old spread-out rival. But the crowd moves. If it walks off your stretch you sell nothing, and you are left holding whatever the passing crowd handed you: if prices fell, you ended up buying the sellers' fish all the way down. Some fishmongers move their stalls every hour; a few sprint in with a cart when they see a big buyer coming and leave the moment the sale is made.

The analogy breaks in two ways. A real fishmonger sells at a fixed price per stall; inside a v3 range the price slides continuously with every trade, and the "fish" is always a mix of the two tokens. And moving a stall is not free on a chain: each move costs gas and fees and locks in the loss so far — which is why many LPs never move at all.

## @misconceptions
- **“Concentrated liquidity removes impermanent loss.”** — It amplifies it. At the edges of Remi's $0.01–$0.04 range the position is 19.5% behind holding, against 5.7% for a full-range position.
- **“A v3 position earns fees whenever the pool trades.”** — Only while the price is inside its range, and only in proportion to its share of the active liquidity at that moment.
- **“Ticks are one cent apart.”** — Ticks are multiplicative steps of 0.01% in raw base units. Token order and decimals make real tick numbers look odd: HBR at $0.02 is tick −315,447.
- **“A range order is a limit order.”** — It converts gradually across its band at an average of \(\sqrt{P_a P_b}\), earns fees while doing so, and converts back if the price reverses — unless the LP withdraws.
- **“Narrower is always better.”** — Narrower ranges earn more fees per dollar while in range but fall out of range more often and suffer more loss-versus-rebalancing. They suit stable pairs and active managers, not a newly launched token.
- **“Uniswap audits every v4 hook.”** — Anyone can deploy a hook and create a pool with it. The hook is part of the pool's identity; trusting the pool means trusting that code.

## @takeaways
- v3 prices live on ticks, \(P = 1.0001^{i}\), and the pool stores \(\sqrt{P}\) as `sqrtPriceX96`; token order and decimals decide what a tick number means.
- A position on \([P_a, P_b]\) acts like constant product on virtual reserves; its real amounts are \(x = L(1/\sqrt{P} - 1/\sqrt{P_b})\) and \(y = L(\sqrt{P} - \sqrt{P_a})\), and swaps move \(\sqrt{P}\) linearly.
- Capital efficiency \(1/(1 - (P_a/P_b)^{1/4})\) is 3.41× for Remi's $0.01–$0.04 range: Sam's 10,000 USDC would buy 484,356 HBR instead of 453,305.
- The price of focus: no fees out of range, a one-token position at the edges, and larger losses versus holding; JIT and active management follow from the design.
- Uniswap v4 puts every pool in one PoolManager with flash accounting and hooks; fees can be any value or dynamic, and a pool is only as trustworthy as its hook.

## @quiz
1. Remi's position covers $0.01–$0.04. HBR rises to $0.05. What does the position hold, and what does it earn?
   - [ ] Half HBR and half USDC by value, earning fees on every trade
   - [x] Only USDC — about 241,421 — and no fees until the price returns below $0.04
   - [ ] Only HBR, because the position buys HBR as the price rises
   - [ ] Nothing: the position is closed automatically at the upper bound
   > Above \(P_b\) the position has sold all its HBR on the way up; it holds \(L(\sqrt{P_b} - \sqrt{P_a}) = 241{,}421\) USDC. Trades now happen at prices where it has no liquidity, so it earns nothing. It is not closed; it just waits.
2. A range is centered geometrically on the current price with \(P_a/P_b = 1/16\). What is its capital efficiency compared with a full-range position?
   - [x] 2×
   - [ ] 4×
   - [ ] 16×
   - [ ] 1.06×
   > \(E = 1/(1 - (1/16)^{1/4}) = 1/(1 - 1/2) = 2\). The fourth root appears because both ends of the range, each measured in \(\sqrt{P}\), cut off part of the curve.
3. Why does the HBR/USDC pool sit near tick −315,447 rather than somewhere near tick 0?
   - [ ] Because HBR's price has fallen 315,447 times since launch
   - [ ] Because ticks count cents below $1
   - [x] Because prices are token1 per token0 in base units: \(0.02 \times 10^{6-18} = 2 \times 10^{-14}\), whose logarithm base 1.0001 is about −315,446
   - [ ] Because negative ticks mark pools that charge the 1% fee
   > HBR (18 decimals) is token0 and USDC (6 decimals) token1. In base units the price is tiny, and \(\log_{1.0001}(2 \times 10^{-14}) \approx -315{,}446.2\), floored to −315,447. For USDC/WETH the same logic gives +197,310.
4. What is just-in-time (JIT) liquidity?
   - [ ] Liquidity that is added automatically when a range order fills
   - [x] A narrow position added right before a large visible swap and removed right after, capturing most of its fee
   - [ ] The minimum liquidity locked when a pool is created
   - [ ] Liquidity that a v4 hook borrows during a flash-accounting callback
   > A searcher who sees a big pending swap can concentrate enormous liquidity at the current tick for one block. The trader gets a slightly better price, and the passive LPs lose most of the fee they would have earned.
5. In Uniswap v4, Sam swaps HBR → USDC → WETH through two pools. Which token transfers actually happen?
   - [ ] HBR into pool one, USDC from pool one to pool two, WETH out — three transfers
   - [x] HBR in and WETH out; the USDC delta nets to zero inside the PoolManager
   - [ ] None — v4 swaps only update internal balances until the pool is closed
   - [ ] Only WETH out; the HBR is taken from Sam's wallet later
   > Flash accounting records each currency's delta in transient storage during the unlock callback. At the end only non-zero deltas must be settled: Sam pays HBR and takes WETH. The intermediate USDC never leaves the manager.
6. With the same $200,000, Sam's 10,000 USDC buys 484,356 HBR from Remi's range position but 453,305 from the full-range pool. Why?
   - [ ] The range position charges a lower fee
   - [ ] The range position quotes a lower starting price
   - [x] Its liquidity \(L\) at the current price is 3.41 times larger, so the same trade moves \(\sqrt{P}\) less
   - [ ] v3 swaps skip the constant-product rule inside a range
   > Both start at $0.02 with a 0.30% fee. Inside the range the swap still follows constant product, but on virtual reserves 3.41 times larger; \(\Delta\sqrt{P} = \Delta y(1-f)/L\) is smaller, so the price impact falls from 9.07% to 2.84%.

## @further
- [Uniswap v3 core contracts (GitHub)](https://github.com/Uniswap/v3-core) — `TickMath`, `SqrtPriceMath` and the pool's tick-crossing logic.
- [Uniswap v4 core contracts (GitHub)](https://github.com/Uniswap/v4-core) — the PoolManager, `PoolKey`, flash accounting and the hook interface.
- [Uniswap: v4 is here (Jan 2025)](https://blog.uniswap.org/uniswap-v4-is-here) — the launch post: singleton, hooks, native ETH.
- [Loesch et al., “Impermanent Loss in Uniswap v3” (2021)](https://arxiv.org/abs/2111.09192) — the fee-versus-loss study quoted above.
- [Uniswap: UNIfication](https://blog.uniswap.org/unification) — the fee-switch proposal and how protocol fees are split.
- [Cyfrin: inside the Cetus exploit](https://www.cyfrin.io/blog/inside-the-223m-cetus-exploit-root-cause-and-impact-analysis) — how one wrong bound in liquidity math cost $223M.

## @next
A v3 pool also keeps a running sum of its ticks — a built-in price history. Could a lending market trust that number, or the pool's spot price, to decide what Remi's HBR is worth? [[oracles]] asks who puts prices on-chain, and what it costs to make them lie.
