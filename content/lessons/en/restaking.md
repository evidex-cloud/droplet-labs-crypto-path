---
id: restaking
prereqs: staking-economics, lending, perps
demo: restaking
---

# Where Yield Comes From: Liquid Staking & Restaking

## @hook
The 10 ETH in Harbor's treasury could earn about 2.2% a year as staked ETH, a few points more "restaked", and more again with a loop of borrowing. Every extra point is paid by someone for something, or it is paid for with a risk you now carry. The rule for this lesson: if you can't see where the yield comes from, you are the yield.

## @bridge
[[staking-economics]] showed where Ethereum's staking reward comes from: new issuance of about \(166.3/\sqrt{N}\) per year plus tips and MEV. [[lending]] showed how collateral gets liquidated, and [[perps]] showed funding as a yield paid by leveraged traders. This lesson stacks those pieces into the products people actually buy: liquid staking tokens, restaking, liquid restaking tokens and loops. It builds Idea ④ — incentives: every layer of yield has a payer. It leans on Idea ② — verification: restaking sells Ethereum's slashable stake as security to other services, and security is only as real as what can be slashed.

## @intuition
Picture the treasury's ETH as a building with floors. Each floor adds some yield and some ways to lose.

- **Ground floor: plain ETH.** Yield 0%. Risk: the ETH price.
- **Floor 1: staking.** Lock ETH in validators that help secure Ethereum ([[pow-pos]]). The protocol pays new ETH (issuance), users pay priority tips, and block builders pay for the right to order transactions (MEV). About 2.5–2.6% a year in September 2026. New risk: slashing and a queue to get out.
- **Floor 2: liquid staking.** Hand the ETH to a staking pool and receive a token (an **LST**, liquid staking token) that you can trade or use as collateral while the ETH keeps earning. A cut goes to the pool and its operators: Lido reported 2.2% on September 27, 2026. New risks: the pool's smart contracts, and the token's market price slipping below the ETH behind it.
- **Floor 3: restaking.** Pledge the same staked ETH a second time, to secure other services, called **AVSs** (actively validated services): oracles, bridges, data-availability layers. They pay rewards, often in their own tokens or points. New risk: they can slash you too. Wrap that position in a token and you have an **LRT** (liquid restaking token), with a few more contracts and often a bridge in the path.
- **Floor 4: the loop.** Deposit the LST as collateral, borrow ETH, stake it, deposit again. Staking yield on borrowed money minus the borrowing cost. New risk: liquidation if the LST's price slips against ETH.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The yield stack: each floor adds a yield source, a payer and a new risk">
<text x="210" y="20" text-anchor="end" class="fx-t-b">what can go wrong</text>
<text x="470" y="20" class="fx-t-b">who pays the yield</text>
<rect x="220" y="36" width="240" height="42" rx="8" class="fx-bad"/>
<text x="340" y="54" text-anchor="middle" class="fx-t-b">④ loop: borrow ETH, stake again</text>
<text x="340" y="70" text-anchor="middle" class="fx-t-sm">λ × staking − (λ − 1) × borrow rate</text>
<text x="210" y="62" text-anchor="end" class="fx-t-sm">depeg or oracle → liquidation</text>
<text x="470" y="62" class="fx-t-sm">you, by carrying liquidation risk</text>
<rect x="220" y="88" width="240" height="42" rx="8" class="fx-btc"/>
<text x="340" y="106" text-anchor="middle" class="fx-t-b">③ restaking / LRT</text>
<text x="340" y="122" text-anchor="middle" class="fx-t-sm">+ AVS rewards, often tokens or points</text>
<text x="210" y="114" text-anchor="end" class="fx-t-sm">AVS slashing, bridges, exits</text>
<text x="470" y="106" class="fx-t-sm">services buying security;</text>
<text x="470" y="122" class="fx-t-sm">buyers of their tokens</text>
<rect x="220" y="140" width="240" height="42" rx="8" class="fx-hl"/>
<text x="340" y="158" text-anchor="middle" class="fx-t-b">② liquid staking token (LST)</text>
<text x="340" y="174" text-anchor="middle" class="fx-t-sm">− protocol and operator cut → ~2.2%</text>
<text x="210" y="166" text-anchor="end" class="fx-t-sm">contract bug, market depeg</text>
<text x="470" y="166" class="fx-t-sm">nobody new: a cut of floor ①</text>
<rect x="220" y="192" width="240" height="42" rx="8" class="fx-ok"/>
<text x="340" y="210" text-anchor="middle" class="fx-t-b">① staking</text>
<text x="340" y="226" text-anchor="middle" class="fx-t-sm">issuance + tips + MEV → ~2.5–2.6%</text>
<text x="210" y="218" text-anchor="end" class="fx-t-sm">slashing, exit queue</text>
<text x="470" y="210" class="fx-t-sm">non-stakers (dilution),</text>
<text x="470" y="226" class="fx-t-sm">users, block builders</text>
<rect x="220" y="244" width="240" height="42" rx="8" class="fx-box2"/>
<text x="340" y="270" text-anchor="middle" class="fx-t-b">ETH: 0%</text>
<text x="210" y="270" text-anchor="end" class="fx-t-sm">the ETH price</text>
<text x="470" y="270" class="fx-t-sm">—</text>
</svg>
<figcaption>Figure 1 · The yield stack, as of September 2026. Read each floor across: a source of yield in the middle, who pays it in the right-hand column, what it adds to your risk in the left-hand one. Only floor ① creates yield from the protocol itself; floor ② takes a cut of it, floor ③ sells the same stake again, and floor ④ borrows to repeat floor ②.</figcaption>
</figure>

The useful question for every floor is the one in the right-hand column: **who is paying?** Issuance is paid by everyone who holds ETH without staking, whose share of the supply shrinks as new ETH is minted. Tips are paid by users. MEV is paid by searchers competing for order flow, which is to say, indirectly, by traders ([[mev]] is next). AVS rewards are paid by services, often in newly printed tokens whose value depends on later buyers. The loop's extra yield is paid by nobody: it is compensation for a liquidation risk you have taken on.

> [!THINK] A vault advertises 18% a year on ETH. Staking explains about 2.5%. Where could the other 15.5 points come from?
> Predict before you open the answer.
> ---
> Only a few places: token emissions or points (paid by whoever later buys those tokens), leverage (paid for by your liquidation risk), someone else's losses (traders paying funding, borrowers paying interest, a counterparty taking the other side), or undisclosed risk that hasn't shown up yet. If the vault can't tell you which, assume the last one. You are the yield.

> [!REMI] The treasury's 10 ETH
> Harbor's treasury holds 10 ETH (illustrative $27,000), the same ETH that backs its 15,000 USDC loan in the lending market (health factor 1.485, liquidation at $1,818.18). A proposal on Harbor's community forum asks: stake it, restake it, loop it, or leave it? Staking at 2.2% would add about \(10 \times 0.022 = 0.22\) ETH a year, roughly $594 at $2,700. The rest of this lesson prices the risks that come with each floor, and ⑤ returns to the decision.

We'll take it in five parts:

- ① Liquid staking tokens: stETH, wstETH and the exchange rate
- ② Restaking: selling the same stake twice
- ③ Liquid restaking tokens and the rsETH lesson
- ④ Loops: leverage on staking yield
- ⑤ Who is paying: the state of play (2026)

## @mechanics

### ① Liquid staking tokens: stETH, wstETH and the exchange rate

A staking pool takes deposits, runs validators through node operators, and issues a token that represents a claim on the pool. There are two ways to pass rewards to holders.

- **Rebasing** (stETH): your token balance grows at every oracle report, so 10 stETH becomes 10.0006 stETH a day later. Simple to read, awkward for contracts that don't expect balances to change by themselves.
- **Shares** (wstETH, "wrapped stETH"): your balance never changes; instead the number of ETH each token is worth rises. Lido's documentation says rebases "don't work for bridged assets by default", which is why DeFi, bridges and L2s use the wrapped form.

The share price is simply the pool's ETH divided by its shares:

$$
e = \frac{\text{pooled ETH}}{\text{shares}}, \qquad \text{value of a holding} = \text{shares held} \times e
$$

where \(e\) is the exchange rate (ETH per wstETH), which rises as validators earn rewards and falls only if the pool is slashed or loses funds.

> [!EXAMPLE] The treasury wraps 10 ETH (illustrative pool)
> A pool holds 120 ETH for 100 shares: \(e = 120/100 = 1.200\). The treasury deposits 10 ETH and receives \(10/1.2 = 8.3333\) wstETH. A year of rewards at 2.2% makes the pool \(120 \times 1.022 = 122.64\) ETH on the same 100 shares, so \(e = 1.2264\), and the treasury's 8.3333 wstETH are worth \(8.3333 \times 1.2264 = 10.22\) ETH. The rate is an accounting fact of the pool; the *market price* of wstETH on an exchange is something else.

**Where the 2.2% comes from.** The consensus layer pays \(\approx 166.3/\sqrt{N}\): at \(N = 43.4\)M ETH staked that is 2.525% with perfect participation. Actual issuance over the last 30 days ran at about 1.075M ETH a year, 2.48% of the stake. Validatorqueue.com showed a total APR of 2.59% on September 27, 2026, so tips and MEV added roughly a tenth of a point in a quiet fee market (a derived estimate). Lido's 2.2% is what is left after the protocol's and operators' cut. Staking mostly protects a holder from dilution:

$$
y_{\text{real}} = \frac{1 + i/s}{1 + i} - 1
$$

where \(i\) is supply inflation from issuance and \(s\) the staked share of supply. With \(i = 1{,}075{,}000/122{,}078{,}724 = 0.88\%\) and \(s = 35.5\%\): nominal yield \(i/s = 2.48\%\), a staker's real yield \(1.0248/1.0088 - 1 = 1.58\%\), and a non-staker's share of ETH shrinks by \(0.87\%\) a year. Issuance is a transfer from non-stakers to stakers.

**Price vs redemption value.** An LST redeems for its ETH only through Ethereum's exit queue. On September 27, 2026 about 160,000 ETH were waiting to exit (about 2 days 19 hours), plus a withdrawal sweep of about 7.7 days; in September 2025 the exit queue reportedly peaked around 2.67M ETH and 46+ days. When exits are slow, the only fast way out is to sell the token, and its market price can slip below its redemption value. During the October 10, 2025 crash, Binance's own wBETH/ETH market printed 0.2012 ETH at the low. Whatever uses the market price, a lending market or a margin engine, sees that number.

**Market shape.** Lido held 9.80M ETH on September 27, 2026, about 22.6% of all staked ETH (not the one-third feared in 2023). Binance's wBETH held about 3.73M ETH and ether.fi about 1.93M. Lido's Dual Governance, live since July 2025, lets stETH holders delay Lido DAO decisions by locking tokens in escrow (1% of supply delays proposals, 10% freezes governance until they can exit), and Lido V3 (January 30, 2026) added stVaults where a vault owner chooses operators and fees.

### ② Restaking: selling the same stake twice

Validators already post collateral that Ethereum can slash. **Restaking** lets that collateral secure other systems too. On EigenLayer, which DefiLlama now lists as "EigenCloud" with $7.11B locked (September 27, 2026), stakers delegate native or liquid-staked ETH to **operators**, who run the software of one or more AVSs and agree that each AVS may slash them for provable misbehaviour. Slashing went live on April 17, 2025. To stop one pile of ETH from being promised to many services at once, operators use **unique stake allocation**: each AVS gets a slice of an operator's stake that only that AVS can slash.

Why the slices matter is a one-line inequality. A service is economically secure only if corrupting it costs more than it pays:

$$
\text{CoC}_j = a_j \cdot S > \text{PfC}_j \quad \text{for every service } j, \qquad \sum_j a_j \le 1
$$

where \(S\) is the operators' stake in dollars, \(a_j\) the fraction allocated (and slashable) by service \(j\), CoC the cost of corruption and PfC the profit from corruption: the value an attacker could steal by making that service lie.

A worked case with two services and one pile of stake: operators restake 10,000 ETH, \(S = \$27\)M at $2,700. Service A, a price oracle, secures $10M of positions; service B, a bridge, holds $40M. Allocating half to each gives \(\text{CoC}_A = 0.5 \times 27 = \$13.5\text{M} > \$10\text{M}\), secure, and \(\text{CoC}_B = \$13.5\text{M} < \$40\text{M}\), not secure. Even all 10,000 ETH ($27M) can't secure B. Before unique allocation, the same $27M could be pledged to both, so a coordinated attack worth $50M in total faced at most $27M of slashing.

Some faults can't be proven by a contract: an oracle that reports a wrong price for an event only people can judge. For those, the EIGEN token is designed around "intersubjective faults", handled by forking the token and slashing the bad side. The rewards that AVSs pay are often in their own tokens or points, which is why a restaking yield usually needs a second question: rewarded in what? Not every project kept to the original plan: Symbiotic (TVL $481M) pivoted with "Core V2" on July 1, 2026 from shared security to shared collateral for insurance, credit and tokenized assets. Babylon applies the idea to bitcoin, with about 40,500 BTC ($3.43B) staked to secure other chains.

### ③ Liquid restaking tokens and the rsETH lesson

An **LRT** wraps a restaked position into one token: deposit ETH or an LST, receive the LRT, and let the issuer pick operators and AVSs. In 2024 points and airdrop expectations drove fast growth; by September 27, 2026 many had shrunk (TVL): Kelp $1.14B, Renzo $127M, Puffer $32M, Solayer $13.5M, Karak $8.1M. An LRT stacks every risk below it: Ethereum slashing, AVS slashing, the LST's contract and price, the LRT's own contracts, the withdrawal queues of both the restaking protocol and Ethereum, and very often a bridge that carries the LRT to other chains.

> [!WARN] rsETH, April 18, 2026: the weakest link decides
> Kelp's rsETH moved between chains over LayerZero with a **single verifier** (a "1-of-1 DVN"). An attacker compromised LayerZero RPC infrastructure, fed that verifier forged chain data, and got it to sign a message claiming 116,500 rsETH (about $290M) had been burned on Unichain, so the Ethereum side released them. 89,567 rsETH were deposited on Aave v3 as collateral to borrow WETH and wstETH before Aave froze the rsETH markets; estimates of Aave's potential bad debt ranged from $123M to $230M depending on how losses are allocated, and Aave paused its buybacks the next day. The restaking and staking layers worked as designed. A bridge setting nobody looked at decided the outcome, and a lending market spread the damage.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="A restaking dependency graph: ETH to LST to restaking protocol to operators and services, and an LRT bridged to another chain and used as collateral">
<defs><marker id="restaking-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="42" width="100" height="40" rx="8" class="fx-box2"/><text x="70" y="67" text-anchor="middle" class="fx-t-b">ETH</text>
<rect x="150" y="42" width="110" height="40" rx="8" class="fx-hl"/><text x="205" y="60" text-anchor="middle" class="fx-t-b">LST</text><text x="205" y="75" text-anchor="middle" class="fx-t-sm">staking pool</text>
<rect x="290" y="42" width="130" height="40" rx="8" class="fx-box"/><text x="355" y="60" text-anchor="middle" class="fx-t-b">restaking</text><text x="355" y="75" text-anchor="middle" class="fx-t-sm">protocol</text>
<rect x="450" y="42" width="90" height="40" rx="8" class="fx-box"/><text x="495" y="67" text-anchor="middle" class="fx-t-b">operator</text>
<rect x="570" y="10" width="100" height="30" rx="6" class="fx-btc"/><text x="620" y="30" text-anchor="middle" class="fx-t-sm">AVS: oracle</text>
<rect x="570" y="50" width="100" height="30" rx="6" class="fx-btc"/><text x="620" y="70" text-anchor="middle" class="fx-t-sm">AVS: bridge</text>
<rect x="570" y="90" width="100" height="30" rx="6" class="fx-btc"/><text x="620" y="110" text-anchor="middle" class="fx-t-sm">AVS: data</text>
<line x1="120" y1="62" x2="146" y2="62" class="fx-line" marker-end="url(#restaking-ah)"/>
<line x1="260" y1="62" x2="286" y2="62" class="fx-line" marker-end="url(#restaking-ah)"/>
<line x1="420" y1="62" x2="446" y2="62" class="fx-line" marker-end="url(#restaking-ah)"/>
<line x1="540" y1="56" x2="566" y2="27" class="fx-line" marker-end="url(#restaking-ah)"/>
<line x1="540" y1="62" x2="566" y2="65" class="fx-line" marker-end="url(#restaking-ah)"/>
<line x1="540" y1="70" x2="566" y2="103" class="fx-line" marker-end="url(#restaking-ah)"/>
<path d="M620,120 v22 H495 v-56" fill="none" class="fx-line-bad fx-dash" marker-end="url(#restaking-ah)"/>
<text x="560" y="156" text-anchor="middle" class="fx-t-bad">each can slash its slice</text>
<rect x="290" y="170" width="130" height="40" rx="8" class="fx-btc"/><text x="355" y="188" text-anchor="middle" class="fx-t-b">LRT token</text><text x="355" y="203" text-anchor="middle" class="fx-t-sm">e.g. rsETH</text>
<line x1="355" y1="82" x2="355" y2="166" class="fx-line" marker-end="url(#restaking-ah)"/>
<text x="362" y="130" class="fx-t-sm">mint</text>
<rect x="444" y="164" width="140" height="52" rx="8" class="fx-area-bad fx-dash"/>
<rect x="452" y="170" width="124" height="40" rx="8" class="fx-bad"/><text x="514" y="188" text-anchor="middle" class="fx-t-b">bridge verifier</text><text x="514" y="203" text-anchor="middle" class="fx-t-sm">1-of-1 in rsETH</text>
<line x1="420" y1="190" x2="448" y2="190" class="fx-line" marker-end="url(#restaking-ah)"/>
<rect x="400" y="240" width="270" height="40" rx="8" class="fx-box"/><text x="535" y="258" text-anchor="middle" class="fx-t-b">lending market</text><text x="535" y="273" text-anchor="middle" class="fx-t-sm">LRT used as collateral to borrow</text>
<line x1="514" y1="216" x2="514" y2="236" class="fx-line" marker-end="url(#restaking-ah)"/>
<text x="20" y="226" class="fx-t-sm">every arrow is a contract, a key</text>
<text x="20" y="244" class="fx-t-sm">or a committee you now trust;</text>
<text x="20" y="262" class="fx-t-bad">the chain is as strong as its</text>
<text x="20" y="280" class="fx-t-bad">weakest arrow</text>
</svg>
<figcaption>Figure 2 · A restaking dependency graph. The top row is the restaking path: each service can slash its own slice of the operator's stake. The lower branch is how an LRT travels: bridged to other chains and posted as collateral. In April 2026 the rsETH failure came from the dashed box, a bridge verifier, not from staking or restaking.</figcaption>
</figure>

### ④ Loops: leverage on staking yield

A loop turns a small spread into a bigger one. Deposit the LST, borrow ETH against it, stake that ETH into more LST, deposit again. If you keep borrowing a fraction \(\ell\) of what you deposit, the position converges to a leverage of \(\lambda = 1/(1 - \ell)\), and the yield on your own ETH becomes

$$
y_{\text{net}} = \lambda\,y - (\lambda - 1)\,r_b, \qquad p^{*} = \frac{\lambda - 1}{\lambda \cdot \mathrm{LT}}
$$

where \(y\) is the LST's staking yield, \(r_b\) the ETH borrow rate, LT the market's liquidation threshold and \(p^{*}\) the LST/ETH price at which the loop's health factor hits 1. The loan is in ETH and the collateral is ETH-denominated, so the ETH price itself hardly matters. What matters is the **ratio** between the LST and ETH, as reported by the lending market's oracle.

> [!EXAMPLE] Looping at 3× and 5×
> Take \(y = 2.2\%\), and an ETH borrow rate from Aave v3's WETH model (base 0%, slope 2.2% up to 92% utilization) at 85% utilization: \(r_b = 2.2\% \times 0.85/0.92 = 2.03\%\). Use LT \(= 0.83\), Aave v3's WETH threshold, as an illustration (markets and e-modes built for LSTs set their own, often higher, thresholds).
> - \(\lambda = 3\): \(y_{\text{net}} = 3 \times 2.2\% - 2 \times 2.03\% = 2.53\%\); liquidation if the LST falls to \(p^{*} = 2/(3 \times 0.83) = 0.803\) ETH, a 19.7% depeg.
> - \(\lambda = 5\): \(y_{\text{net}} = 11\% - 8.13\% = 2.87\%\), only 0.67 points more than not looping; \(p^{*} = 4/(5 \times 0.83) = 0.964\), so **a 3.6% depeg liquidates it**.
> - If ETH borrowing demand pushes utilization to 95%, the model jumps past its kink: \(r_b = 2.2\% + 6\% \times 0.03/0.08 = 4.45\%\), and the 5× loop earns \(11\% - 17.8\% = -6.8\%\).

::demo[restaking-loop]

Two real events show how the ratio can move without anything being wrong with the staked ETH. On March 10, 2026, a mismatch in Aave's capped wstETH price oracle liquidated 34 healthy accounts holding $27.78M of positions; Aave's DAO refunded 512.19 ETH to those affected. And on October 10, 2025, one exchange's own wBETH/ETH market printed 0.20. A loop's liquidation price is set by whichever oracle its lending market reads, not by the redemption value of the stake.

### ⑤ Who is paying: the state of play (2026)

| Yield source | Who pays | Typical size, Sept 2026 |
|---|---|---|
| Issuance | non-stakers, through dilution | ≈ 2.48% of stake |
| Tips + MEV | users; searchers bidding for order flow | ≈ 0.1 point in a quiet market |
| Staking pool cut | stakers, to the pool and operators | Lido pays out 2.2% |
| AVS service fees | the services' own users | varies; often small |
| AVS tokens / points | later buyers of those tokens | depends on sentiment |
| Funding (delta-neutral dollars) | leveraged perp longs | sUSDe 4.8% in Sept 2026 |
| Leverage spread | you, via liquidation risk | a fraction of a point per turn |
| "Undisclosed" | you | — |

Synthetic dollars show how fast a yield disappears when its payer leaves. Ethena's sUSDe, which earns funding from short perps plus staking on its collateral ([[perps]], [[stablecoin-designs]]), averaged 37.7% a year in March 2024 and 4.8% in September 2026, and its TVL fell from about $6.0B (September 2025) to $1.31B.

Wall Street now sells staking yield too, with a haircut. After SEC staff statements on protocol staking (May 29, 2025) and liquid staking (August 5, 2025) and generic listing standards for commodity trusts (September 17, 2025), BlackRock's iShares Staked Ethereum Trust (ETHB) launched on February 18, 2026. On September 25, 2026 it held $1.156B and reported a 30-day staking rewards rate of 1.35%, well below the ~2.6% network rate: the difference is the price of intermediaries and of keeping ETH liquid for redemptions ([[institutions]] continues the story).

> [!FACT] Staking and restaking, as of September 27, 2026
> - 43.4M ETH staked (35.5% of supply) across 891,429 validators; network staking APR about 2.5–2.6%; entry queue about 1.64M ETH (about 28.5 days), exit queue about 160,000 ETH.
> - Lido: 9.80M ETH, about 22.6% of staked ETH; stETH 7-day average APR 2.24%.
> - EigenCloud (EigenLayer) $7.11B; Symbiotic $481M after its July 2026 pivot to shared collateral; most LRTs far below their 2024 peaks.
> - Staking ETFs trade in the US (ETHB since February 2026); SEC staff consider protocol and liquid staking, as described in their 2025 statements, not to be securities offerings.

> [!REMI] What the treasury decided to consider
> Weighing the floors, the forum draft reads: swap part of the 10 ETH for wstETH, keep it as the loan's collateral, and don't restake or loop. The yield is about 0.22 ETH a year on the full 10 ETH. The cost is a new dependency: the loan's health factor now tracks wstETH's price, so a 3% depeg would move it from 1.485 to \(27{,}000 \times 0.97 \times 0.825/15{,}000 = 1.44\), and the ETH liquidation price from $1,818.18 to \(15{,}000/(10 \times 0.97 \times 0.825) = \$1{,}874.41\). Restaking was rejected for now: its extra yield was mostly points, and each point came with another contract, an AVS and a bridge. Remi's team shelves the final call until the treasury has a proper way to decide, which is the subject of [[daos]].

The main demo below decomposes any of these products into its sources. Try the mystery vault last.

## @analogy
Think of a bike you lend out. On the ground floor you keep it in the garage: no income, and it may lose value. Lend it to a delivery company (staking) and they pay you rent from their own business; but if a rider breaks the rules with it, the city fines you by confiscating part of it. Trade the rental contract for a transferable voucher (an LST) and you can sell or pledge the voucher, though on a bad day buyers pay less than the bike is worth.

Now promise the same bike to three more companies at once: a courier, a bike tour and a messenger service (restaking). Each pays a little extra rent, often in its own vouchers, and each can seize part of the bike if its rules are broken. Wrap all those promises into one new voucher and ship it to another town (an LRT across a bridge): now a courier at the border must honestly report which vouchers are real. Finally, borrow against your vouchers to rent out a second bike, then a third (the loop): more rent, but if the voucher price wobbles, the lender takes everything.

Every bit of income has a payer: the delivery company's customers, the tour's tourists, the buyers of vouchers. Where the analogy breaks: the bike is money, and the "rules" are code enforced automatically, with no appeals and no court to argue the fine. And the delivery company never stops paying, because Ethereum mints the rent itself, taking it quietly from everyone who kept their bike in the garage.

## @misconceptions
- **"Staking yield is free money."** — Most of it is issuance, a transfer from non-stakers to stakers; in real terms a staker gains about 1.6% while a non-staker's share shrinks by about 0.9% a year (September 2026 numbers).
- **"One stETH is always worth one ETH."** — It redeems for its share of the pool through the exit queue, but its market price can slip well below that when exits are slow or markets panic; any lending market or margin engine uses the market or oracle price.
- **"Restaking is just more yield on the same ETH."** — It is the same ETH pledged to more services that can each slash it, usually rewarded in their own tokens, often held through more contracts and a bridge.
- **"Looping at 5× gives five times the staking yield."** — It gives \(\lambda y - (\lambda - 1) r_b\): with a 2.03% borrow rate, 2.87% instead of 2.2%, and a 3.6% depeg or a jump in the borrow rate wipes it out.
- **"Lido controls a third of staked ETH."** — About 22.6% as of September 2026 (9.80M of 43.4M ETH), and stETH holders can now delay Lido DAO decisions through dual governance.

## @takeaways
- Every yield has a payer: issuance (non-stakers), tips and MEV (users, searchers), AVS rewards (services, token buyers), funding (leveraged traders), leverage spreads (your own liquidation risk).
- An LST's value is shares × exchange rate (\(e = \text{pooled ETH}/\text{shares}\)); its market price can still fall below that when exits are slow.
- Restaking is secure only if each service's slashable slice exceeds what corrupting it pays: \(a_j S > \text{PfC}_j\).
- LRTs stack every risk below them, and the weakest link can be a bridge setting, as rsETH showed in April 2026.
- A loop earns \(\lambda y - (\lambda - 1) r_b\) and is liquidated when the LST/ETH price reaches \((\lambda - 1)/(\lambda \cdot \mathrm{LT})\): at 5× a 3.6% depeg.

## @quiz
1. Where does most of Ethereum's ~2.5% staking yield come from in September 2026?
   - [ ] From trading fees that Lido earns on stETH
   - [x] From new ETH issuance, effectively paid by holders who don't stake through dilution
   - [ ] From interest paid by borrowers in lending markets
   - [ ] From AVS rewards paid by restaking services
   > Issuance at about \(166.3/\sqrt{N}\) is most of it; tips and MEV added only about a tenth of a point in 2026's quiet fee market. Non-stakers' share of supply shrinks by about 0.9% a year, which is the other side of the payment.
2. A pool holds 120 ETH for 100 wstETH shares, and Harbor's treasury owns 8.3333 wstETH. After a year of rewards the pool holds 122.64 ETH on the same shares. What are the treasury's tokens worth?
   - [ ] 8.3333 ETH, because wstETH balances never change
   - [ ] 10 ETH, because staking returns exactly the deposit
   - [x] About 10.22 ETH, at the new exchange rate of 1.2264
   - [ ] 12.264 ETH, one exchange rate per 10 tokens
   > The balance stays 8.3333, but each share is now worth \(122.64/100 = 1.2264\) ETH: \(8.3333 \times 1.2264 \approx 10.22\) ETH. That is how a non-rebasing LST pays rewards.
3. Operators restake $27M and allocate half of it to a bridge that holds $40M. Is the bridge economically secure against its operators?
   - [ ] Yes, because $27M of restaked ETH is a lot of collateral
   - [ ] Yes, as long as the bridge also has a multisig
   - [ ] It depends only on the ETH price, not on the bridge's size
   - [x] No: corrupting it could pay $40M while at most $13.5M can be slashed
   > Security needs \(a \cdot S > \text{PfC}\): \(0.5 \times 27 = 13.5 < 40\). Even allocating all $27M wouldn't be enough. Restaking sells security, but only in the amount that can really be slashed.
4. What made the rsETH loss of April 18, 2026 possible?
   - [ ] A bug in Ethereum's slashing code
   - [ ] A validator double-signing on EigenLayer
   - [x] A bridge route secured by a single verifier that was fed forged data, so tokens were released without a real burn
   - [ ] Lido's dual governance freezing withdrawals
   > The staking and restaking layers worked. A 1-of-1 verifier on the LayerZero route signed a forged message, 116,500 rsETH were released, and posting them as collateral on Aave spread the damage.
5. A 5× wstETH loop earns 2.87% with a 2.03% borrow rate and LT 0.83. Which event liquidates it?
   - [ ] ETH falling 20% against the dollar
   - [x] wstETH trading about 3.6% below ETH on the market's oracle
   - [ ] The staking APR falling from 2.2% to 2.0%
   - [ ] Lido's share of staked ETH rising above one-third
   > Collateral and debt are both ETH-based, so the dollar price barely matters. The health factor hits 1 when the LST/ETH price reaches \(4/(5 \times 0.83) = 0.964\).
6. ETHB reported a 30-day staking rewards rate of 1.35% while the network rate was about 2.6%. What best explains the gap?
   - [ ] The ETF stakes on a different, lower-yield network
   - [ ] Staking ETFs are forbidden from receiving MEV
   - [x] Intermediaries take a cut and part of the ETH is kept liquid for redemptions
   - [ ] The SEC caps staking yields for US funds
   > The ETF has to pay its sponsor and staking providers and keep ETH available for redemptions, so its holders get a haircut version of the same yield. The payer is the same; more hands sit in between.

## @further
- [Lido docs: wstETH](https://docs.lido.fi/contracts/wsteth) — rebasing vs shares, and why DeFi uses the wrapped token.
- [Lido blog: Dual Governance overview](https://blog.lido.fi/dual-governance-overview/) — how stETH holders can delay or veto DAO decisions.
- [EIGEN token documentation](https://docs.eigenfoundation.org/eigen-token/token) — intersubjective faults and the token's role in restaking.
- [SEC: statement on certain liquid staking activities (Aug 5, 2025)](https://www.sec.gov/newsroom/speeches-statements/corpfin-certain-liquid-staking-activities-080525) — the staff view on liquid staking and receipt tokens.
- [iShares Staked Ethereum Trust (ETHB)](https://www.ishares.com/us/products/348532/ishares-staked-ethereum-trust-etf) — a staking ETF's fees and reported staking rate.
- [validatorqueue.com](https://www.validatorqueue.com/) — live entry and exit queues and the network staking APR.

## @next
One slice of the staking yield came from MEV: money that searchers and builders pay for the right to order transactions. Where does that money come from in the first place? Partly from traders like Sam, whose 10,000 USDC buy is about to be sandwiched by Mallory. [[mev]] follows it from Sam's slippage setting to the validator's pocket.
