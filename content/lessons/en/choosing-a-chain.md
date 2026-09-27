---
id: choosing-a-chain
prereqs: design-method, l2-landscape, solana, appchains, hyperliquid, bridges
demo: choosing-a-chain
---

# Choosing a Chain: L1, L2, App-chain or Solana

## @hook
Every chain in this course is somebody's best home for apps, and Harbor can have only one home. This lesson turns "which chain?" into gates, weights, a monthly bill per player and a written decision, then re-checks the call Remi made on two facts back in the L2 lessons.

## @bridge
[[design-method]] filled in every line of Harbor's canvas except the widest one: the chain. That choice was made early, in [[l2-landscape]], on two facts: Base's fees were about a tenth of a cent and USDC was already there. Since then you have toured [[solana]], [[appchains]], [[hyperliquid]] and a dozen other networks, and [[bridges]] showed what every extra chain costs. This lesson builds Idea ② — verification: whom do Harbor's players end up trusting? — and Idea ④ — incentives: who pays what, per player, and who is paid to keep the chain honest?

## @intuition
The question arrives in Harbor's Discord. A player who trades on Solana asks why Harbor isn't there: "the fees are lower." Another suggests a Harbor chain of its own. Remi realizes the Base decision rests on two facts and a feeling, and redoes it properly, in a form other people can check and argue with.

Start with a picture. Three things pull against each other when you pick where a product lives: **security** (how hard it is to rewrite, censor or freeze what is recorded), **cost** (what each action costs the person paying for it) and **speed** (how soon a player can act on a confirmation). No chain sits in all three corners.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The security, cost and speed triangle with six candidate homes placed qualitatively">
<polygon points="340,24 70,270 610,270" class="fx-box2"/>
<text x="340" y="16" text-anchor="middle" class="fx-t-b">Security (hard to rewrite or censor)</text>
<text x="60" y="292" class="fx-t-b">Low cost</text>
<text x="620" y="292" text-anchor="end" class="fx-t-b">Speed</text>
<circle cx="340" cy="78" r="8" class="fx-fill-ink"/><text x="354" y="82" class="fx-t">Ethereum L1</text>
<circle cx="296" cy="170" r="8" class="fx-fill-orange"/><text x="282" y="174" text-anchor="end" class="fx-t">Base</text>
<circle cx="372" cy="170" r="8" class="fx-fill-blue"/><text x="386" y="174" class="fx-t">Arbitrum One</text>
<circle cx="300" cy="236" r="8" class="fx-fill-green"/><text x="286" y="240" text-anchor="end" class="fx-t">Solana</text>
<circle cx="500" cy="230" r="8" class="fx-fill-btc"/><text x="514" y="234" class="fx-t">HyperEVM</text>
<circle cx="440" cy="252" r="8" class="fx-fill-red"/><text x="454" y="262" class="fx-t-sm">app-chain</text>
<text x="160" y="120" class="fx-t-sm">L2s borrow L1 settlement</text>
<text x="160" y="136" class="fx-t-sm">and add a sequencer + council</text>
</svg>
<figcaption>Figure 1 · The trade-off triangle (a qualitative picture drawn from the scores in part ④, not a measurement). Ethereum settles most securely but charges the most per action. The L2s sit lower because they add a sequencer and a Security Council to Ethereum's settlement. Solana and the exchange chain trade validator breadth for speed and cost; a small app-chain is fast but guarded by little stake, and cheap per player only at scale.</figcaption>
</figure>

Remi's method, borrowed from the scorecard in [[other-networks]], asks three questions in order:

1. **Gates.** Can the chain do what Harbor must do at all? Run Harbor's contracts, hold native USDC, let players leave without anyone's permission. A gate is yes or no; a chain that fails one is out, however well it scores elsewhere.
2. **Weights.** Of what is left, which trade-offs matter most *for this product*? A game with 5,000 small spenders weights cost and speed heavily; a treasury that moves twice a year would weight security above everything.
3. **Path.** Where are the players, the money and the code already? Moving costs something, and that cost belongs in the decision.

> [!THINK] Solana's fees are lower than Base's. Harbor's players make about 20 actions a month. How much would Harbor save per player per month by moving?
> Predict before you open the answer.
> ---
> About 3.6 cents. On Base a sponsored 150,000-gas action at 0.006 gwei costs about $0.0024, so 20 actions are about $0.049. On Solana a quiet 5,200-lamport transaction costs about $0.00065 at $125 per SOL, so 20 are about $0.013. For 5,000 players that is roughly $180 a month, against rewriting HBR, the Boats, the airdrop and the DAO in Rust, bridging HBR, and asking every player to install a new wallet. **Fees are one weight among nine, not the decision.**

> [!REMI] The brief
> Remi writes the brief on one page. Harbor needs one home for everything that must be settled strongly: HBR, the Boats, the pool, the DAO and its treasury. It may need outposts where players already are, for distribution and payments, as long as each outpost adds trust that is bounded and written down. The decision must say what would make Harbor move.

We'll take it in six parts:

- ① The criteria and the evidence behind them
- ② Gates, weights and the score
- ③ Cost per active player
- ④ The contenders, side by side
- ⑤ One home, several outposts
- ⑥ Harbor's decision record, and what would make Remi move

## @mechanics

### ① The criteria and the evidence behind them

A criterion is only useful if it names what to measure and where the number comes from. Harbor's nine, with the evidence used for each (all dated late September 2026):

| Criterion | What to measure | Evidence used |
|---|---|---|
| Security and exit | cost to corrupt settlement; for an L2, its stage, forced-inclusion delay, exit window and withdrawal delay | `costToAttack`; L2BEAT; [[l2-landscape]] |
| Cost per action | fee for Harbor's typical action | engine gas math; growthepie medians |
| Speed | time to a confirmation a player can act on; time to finality | block times; finality rules |
| Users and liquidity | stablecoins, TVL and trading where *Harbor's* players are | DefiLlama, growthepie |
| Tooling and code reuse | can HBR, Boats and the Governor move unchanged? | EVM or not |
| Composability | DeFi next door: pools, lending, oracles | lessons of Tiers 5–6 |
| Decentralization | validator or sequencer set, Nakamoto coefficient, client mix | [[solana]], [[hyperliquid]] |
| Regulatory posture | native regulated stablecoins, known legal exposure, who runs the network | [[regulation]] |
| Roadmap stability | migrations and big changes due soon | fact sheets |

For an L2 the security row needs two numbers from [[l2-landscape]]. The exit window tells you how long you have to leave before an unwanted upgrade; the worst-case escape time tells you how long leaving takes if the sequencer censors you:

$$
T_{\text{escape}} = D_{\text{force}} + D_{\text{withdraw}}
$$

where \(D_{\text{force}}\) is the longest the sequencer can keep a transaction out before the L1 path forces it in, and \(D_{\text{withdraw}}\) is the proof or challenge delay. Base: \(12\text{ h} + 5\text{ d} = 5.5\) days, or about 1.5 days when both of its proof systems agree. Arbitrum One: \(1\text{ d} + 6\text{ d } 8\text{ h} \approx 7.3\) days. For an L1 the matching number is the cost of corrupting a third of the stake: about $39.06B for Ethereum (43.4M ETH at $2,700) and about $18.23B for Solana (437.5M SOL staked at an illustrative $125).

### ② Gates, weights and the score

Harbor's three gates:

- **G1 · contracts**: the chain runs HBR, the Boats and the DAO (in any language).
- **G2 · native USDC**: Circle issues USDC there (listed on CCTP), so payments need no bridged dollar.
- **G3 · free exit**: a player can leave without the operator's permission: an L1 with an open validator set, or an L2 at Stage 1 or above with forced inclusion.

Each surviving chain \(j\) then gets a score from 0 to 5 on each criterion \(i\), and Harbor's weights combine them:

$$
S_j = G_j \cdot \frac{\sum_i w_i\, s_{ij}}{\sum_i w_i}, \qquad G_j = \prod_k g_{jk} \in \{0, 1\}
$$

where \(s_{ij}\) is chain \(j\)'s score on criterion \(i\), \(w_i\) is how much Harbor cares about that criterion, \(g_{jk}\) is 1 if chain \(j\) passes gate \(k\) and 0 otherwise, and \(S_j\) is the result on the same 0–5 scale. The gates multiply, so failing any one sets the score to zero.

Harbor's weights: security and exit 5, cost 4, users and liquidity 4, speed 3, tooling 3, composability 3, decentralization 2, regulatory posture 2, roadmap stability 2, a total of 28.

> [!EXAMPLE] Base against Arbitrum One
> Scores (security, cost, speed, users, tooling, composability, decentralization, regulation, roadmap): Base 4, 5, 5, 5, 5, 4, 2, 4, 3; Arbitrum One 4, 4, 5, 4, 5, 4, 3, 4, 4.
> $$
> \begin{aligned}
> S_{\text{Base}} &= \tfrac{20+20+15+20+15+12+4+8+6}{28} = \tfrac{120}{28} = 4.29 \\
> S_{\text{Arb}} &= \tfrac{20+16+15+16+15+12+6+8+8}{28} = \tfrac{116}{28} = 4.14
> \end{aligned}
> $$
> Base leads on cost (median transaction $0.0010 against $0.0046 on 26 Sep 2026) and on where players already are; Arbitrum leads on decentralization (a DAO, permissionless BoLD proofs, a 10-day exit window instead of none) and roadmap stability (Base moved to its own stack in 2026). Raise decentralization and roadmap stability from weight 2 to 4 each and both reach 130: a tie. At 5 each, Arbitrum leads, 137 to 135. **The two are within the method's noise.** What separates them for Harbor is the third question, the path: HBR, the airdrop, the pool and the players are already on Base.

The honest reading of any scorecard is therefore not "the top score wins" but "which weights would have to change to flip the result, and do we believe that change?" The demo at the end shows the flip point for every weight.

### ③ Cost per active player

Fees are paid per action, but some designs also carry fixed costs: validators and infrastructure for an app-chain, monitors and relayers for every extra chain. Per active player per month:

$$
c(N) = n_a \, f + \frac{F}{N}
$$

where \(n_a\) is actions per player per month (Harbor: 20), \(f\) the fee per action, \(F\) the chain-specific fixed cost per month and \(N\) the number of active players. For an EVM chain \(f = g \times p \times P_{\text{ETH}}\): gas per action \(g\) (150,000 for a sponsored smart-account action, from [[account-abstraction]]), gas price \(p\), ETH price \(P_{\text{ETH}}\).

| Home | Fee per action \(f\) | Per player per month | 5,000 players |
|---|---|---|---|
| Base, 0.006 gwei | $0.00243 | $0.0486 | $243 |
| Ethereum L1, quiet (0.064 + 0.01 gwei) | $0.0300 | $0.60 | $2,997 |
| Ethereum L1, a 50-gwei peak | $20.25 | $405 | $2,025,000 |
| Arbitrum One (median transaction) | $0.0046 | $0.092 | $460 |
| Solana, quiet (5,200 lamports) | $0.00065 | $0.013 | $65 |
| Solana, busy (25,000 lamports) | $0.0031 | $0.0625 | $313 |
| Harbor app-chain (\(F\) = $5,000 assumed) | ≈ 0 | $1.00 | $5,000 |

Base and L1 rows are computed with `txCostWei` from `_evm.js`; Arbitrum uses its 26 September median transaction cost (growthepie) because the fact sheets give no Arbitrum gas price; Solana uses the fee formula from [[solana]]. The app-chain's $5,000 a month for validators, RPC nodes and indexing is an assumption for illustration, not a quote.

> [!WARN] Fixed costs flip at scale, in both directions
> The app-chain's cost per player falls as \(F/N\): it matches Base's $0.0486 only when \(N = 5{,}000 / 0.0486 \approx 102{,}900\) active players. Below that, "no gas for players" is paid by Harbor. The reverse is also true: L1's quiet $0.60 is fine for a treasury that moves ten times a year, and ruinous for 5,000 players at a 2021-style peak. **Price the busy day, not only the quiet one.**

Move the sliders to find your own crossover:

::demo[choosing-a-chain-cost]

### ④ The contenders, side by side

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="Harbor's decision matrix: nine criteria by six chains, with weighted scores and gate results">
<text x="239" y="24" text-anchor="middle" class="fx-t-b">Eth L1</text><text x="317" y="24" text-anchor="middle" class="fx-t-b">Base</text><text x="395" y="24" text-anchor="middle" class="fx-t-b">Arbitrum</text><text x="473" y="24" text-anchor="middle" class="fx-t-b">Solana</text><text x="551" y="24" text-anchor="middle" class="fx-t-b">HyperEVM</text><text x="629" y="24" text-anchor="middle" class="fx-t-b">App-chain</text>
<text x="190" y="50" text-anchor="end" class="fx-t">Security and exit (5)</text>
<text x="190" y="74" text-anchor="end" class="fx-t">Cost per action (4)</text>
<text x="190" y="98" text-anchor="end" class="fx-t">Speed (3)</text>
<text x="190" y="122" text-anchor="end" class="fx-t">Users, liquidity (4)</text>
<text x="190" y="146" text-anchor="end" class="fx-t">Tooling, reuse (3)</text>
<text x="190" y="170" text-anchor="end" class="fx-t">Composability (3)</text>
<text x="190" y="194" text-anchor="end" class="fx-t">Decentralization (2)</text>
<text x="190" y="218" text-anchor="end" class="fx-t">Regulatory (2)</text>
<text x="190" y="242" text-anchor="end" class="fx-t">Roadmap stability (2)</text>
<rect x="202" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="50" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="60" width="74" height="20" rx="3" class="fx-bad"/><text x="239" y="74" text-anchor="middle" class="fx-t">1</text>
<rect x="202" y="84" width="74" height="20" rx="3" class="fx-bad"/><text x="239" y="98" text-anchor="middle" class="fx-t">2</text>
<rect x="202" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="122" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="170" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="180" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="194" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="202" y="228" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="242" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="50" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="74" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="122" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="317" y="194" text-anchor="middle" class="fx-t">2</text>
<rect x="280" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="317" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="358" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="50" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="74" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="358" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="122" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="358" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="180" width="74" height="20" rx="3" class="fx-gold"/><text x="395" y="194" text-anchor="middle" class="fx-t">3</text>
<rect x="358" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="228" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="242" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="36" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="50" text-anchor="middle" class="fx-t">3</text>
<rect x="436" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="74" text-anchor="middle" class="fx-t">5</text>
<rect x="436" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="436" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="122" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="132" width="74" height="20" rx="3" class="fx-bad"/><text x="473" y="146" text-anchor="middle" class="fx-t">1</text>
<rect x="436" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="180" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="194" text-anchor="middle" class="fx-t">3</text>
<rect x="436" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="36" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="50" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="60" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="74" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="551" y="98" text-anchor="middle" class="fx-t">4</text>
<rect x="514" y="108" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="122" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="551" y="146" text-anchor="middle" class="fx-t">4</text>
<rect x="514" y="156" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="170" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="194" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="204" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="218" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="592" y="36" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="50" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="60" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="74" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="629" y="98" text-anchor="middle" class="fx-t">4</text>
<rect x="592" y="108" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="122" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="132" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="146" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="156" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="170" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="194" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="204" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="218" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="228" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="242" text-anchor="middle" class="fx-t">2</text>
<line x1="200" y1="256" x2="668" y2="256" class="fx-line"/>
<text x="190" y="276" text-anchor="end" class="fx-t-b">Weighted score</text>
<text x="239" y="276" text-anchor="middle" class="fx-t-b">3.96</text><text x="317" y="276" text-anchor="middle" class="fx-t-hl">4.29</text><text x="395" y="276" text-anchor="middle" class="fx-t-b">4.14</text><text x="473" y="276" text-anchor="middle" class="fx-t-b">3.61</text><text x="551" y="276" text-anchor="middle" class="fx-t-b">2.89</text><text x="629" y="276" text-anchor="middle" class="fx-t-bad">(1.71)</text>
<text x="190" y="302" text-anchor="end" class="fx-t-b">Gates G1–G3</text>
<text x="239" y="302" text-anchor="middle" class="fx-t-ok">pass</text><text x="317" y="302" text-anchor="middle" class="fx-t-ok">pass</text><text x="395" y="302" text-anchor="middle" class="fx-t-ok">pass</text><text x="473" y="302" text-anchor="middle" class="fx-t-ok">pass</text><text x="551" y="302" text-anchor="middle" class="fx-t-ok">pass</text><text x="629" y="302" text-anchor="middle" class="fx-t-bad">fails G2, G3</text>
</svg>
<figcaption>Figure 2 · Harbor's decision matrix (weights in brackets; scores are Harbor's judgments from dated facts, as of late September 2026). Green 4–5, gold 3, red 1–2. The app-chain's 1.71 is shown in brackets because two gates set it to zero anyway. Base and Arbitrum are separated by 4 weighted points (120 against 116), about 0.14 on the 0–5 scale: less than one changed score.</figcaption>
</figure>

The strongest case for and against each, with the facts behind the scores:

- **Ethereum L1 (3.96).** For: the deepest settlement (about $39.06B to corrupt a third of stake), about $162.6B of stablecoins and $53.8B of DeFi, the widest client and validator base, finality in about 12.8 minutes. Against: a quiet-day transaction was about $0.044 at the median (26 Sep 2026), and Harbor's players would pay $0.60 a month on a quiet day and hundreds of dollars at a peak.
- **Base (4.29).** For: median cost $0.0010, 2-second blocks with 200 ms Flashblocks, the largest L2 by value secured ($16.49B) with $4.97B of stablecoins, Stage 1 with TEE and ZK multiproofs, same EVM code. Against: one sequencer run by Coinbase (halted 33 minutes in August 2025 and 116 + 20 minutes in June 2026), a Security Council that can upgrade instantly with no exit window, and a young in-house stack (Base announced its own stack in February 2026 and left the Superchain in March).
- **Arbitrum One (4.14).** For: Stage 1 with permissionless BoLD proofs, a DAO-governed chain with an exit window of about 10 days, 0.25-second blocks, $11.76B secured and $4.64B of stablecoins. Against: forced inclusion can take 24 hours, withdrawals 6 days 8 hours, and a median transaction about 4.6 times Base's.
- **Solana (3.61).** For: the most DEX volume of any chain ($76.7B in 30 days), $17.53B of stablecoins, sub-cent fees and 250 ms slots, no full network halt since 6 February 2024. Against: HBR, Boats and the DAO rewritten in Rust; a vote-account Nakamoto coefficient of 18 and one client family on about 85% of stake; Alpenglow's migration is due in October 2026 and not live yet.
- **HyperEVM (2.89).** For: an EVM next to the busiest on-chain order book, about $7.56B of USDC on Hyperliquid, one-block finality. Against: 27 active validators, of which the 5 foundation validators hold about 48% of stake, no automatic slashing, and US access not approved as of September 2026. [[hyperliquid]] concluded: watch, don't move.
- **A Harbor app-chain (gated out).** For: custom fee rules and instant finality. Against: stake worth about $200,000 to corrupt a third while guarding about $427,000, no native USDC, and a team that would have to run a network around the clock. The Cosmos world shows what that means in practice: on 22 September 2026 an attacker seized Neutron's admin control through its governance, and Cosmos Hub validators halted the Hub and moved 1,227,121 ATOM to a recovery multisig.

### ⑤ One home, several outposts

Multichain sounds like more users for free. Each extra chain actually adds a codebase to secure, a bridge whose security is capped by the weakest link ([[bridges]]), a supply invariant to monitor, and liquidity split across venues. So Harbor separates **the home**, where everything that must be settled strongly lives, from **outposts**, each with a narrow job and a bounded trust cost:

| Role | Chain | What lives there | Trust it adds | When |
|---|---|---|---|---|
| Home | Base | HBR, Boats, airdrop, pool, DAO, shop | Base's council and sequencer (already accepted) | now |
| Settlement anchor | Ethereum L1 | nothing moves; Base settles here | none new | now |
| Token outpost | Solana | HBR locked in a lockbox on Base; a Token-2022 mint on Solana (burn-and-mint there) | 2 required + 2 of 3 optional verifiers, capped by the rate limit | when players ask |
| Payments intake | TRON | nothing; a processor accepts USDT and settles USDC | the processor, Tether's freeze power | when demand shows |
| Prize payouts | XRPL | nothing; a provider pays winners | the provider, the stablecoin issuer | Cup season |
| Distribution | TON | "Harbor Pocket" mini-game, no treasury | Telegram's platform rules | if built |
| Watch list | Hyperliquid | nothing | — | re-check yearly |

The rule that keeps outposts safe: **an outpost may hold claims, never the keys to the home**. The DAO's treasury, HBR's canonical supply and the admin Safe stay on Base. HBR is never minted on Base, which is what lets the Safe renounce HBR's admin role at launch: the bridge locks HBR there and only Harbor's adapter may mint the Solana copy, so the invariant is \(S_{\text{Solana}} + S_{\text{in flight}} \le L_{\text{Base}}\), the lockbox balance ([[bridges]]). A failure on any outpost is capped by its rate limit or its job.

### ⑥ Harbor's decision record, and what would make Remi move

Decisions age. Harbor writes this one down in a short, standard form so that the capstone, a new team member or a skeptical player can re-check it later:

```text
ADR-001  Harbor's home chain          (teaching record)
Status   accepted, 27 Sep 2026
Decision Base stays Harbor's home; Ethereum L1 is the
         settlement anchor; outposts per the table.
Scores   Base 4.29 · Arbitrum 4.14 · Ethereum 3.96
         Solana 3.61 · HyperEVM 2.89 · app-chain gated out
Cost     $0.0486 per player-month, $243/month for 5,000
Accept   Base Security Council can upgrade instantly
         one sequencer: censor <= 12 h, outages happen
         withdrawals 5 d (about 1 d with two proofs)
         Circle can freeze USDC
Mitigate big treasury moves wait for L1 finality
         UI shows "delayed" during outages
         contracts stay portable: plain EVM, no Base-only
         APIs; HBR 0x81e2…DB18 = createAddress(Remi, 1)
Tripwires Base below L2BEAT stage 1, or no forced inclusion
         tx filtering that hits players
         median fee > $0.01 for 30 days
         an outage longer than 24 h
Review   every 12 months, or on any tripwire
```

The tripwires are the point. Each is a fact someone can check, and each would reopen the scorecard, not trigger an automatic move. Portability makes reopening cheap. HBR on Base mainnet sits at `0x81e2…DB18`, which is `createAddress(Remi, 1)`: it depends only on Remi's account and nonce, not on the chain. On any other EVM chain where Remi's account deploys at nonce 1, the same contract lands at the same address ([[deploy-upgrade]]), and nothing in Harbor's code calls a Base-only feature such as Base's B20 token precompile.

> [!FACT] The inputs, as of late September 2026
> Base: Stage 1, forced inclusion within 12 hours, exit window "none" (upgrades need the Security Council), withdrawals 5 days or about 1 with two proofs, median transaction $0.0010. Arbitrum One: Stage 1, 24 hours, about 10 days, 6 days 8 hours, $0.0046. Ethereum: 12-second slots, finality about 12.8 minutes, median $0.044. Solana: 250 ms slots since 16 September 2026; Alpenglow on testnet and devnet, "expected October 2026". Hyperliquid: 27 active validators, foundation about 48% of stake. Re-check every number before reusing the scorecard: several changed within the last six months.

## @analogy
Choosing a chain is like a shipping line choosing its home port. The port authority decides who may enter and whether it can close the harbor (security and censorship). Berth fees are charged per call (cost per action). Some ports clear cargo in minutes, others in hours (speed and finality). The customers and the other shipping lines are either already there or not (users, liquidity, composability). And your cranes either fit the quays or have to be rebuilt (tooling and code reuse). The company registers its fleet and keeps its safe in one home port, then opens branch offices in the ports where its customers live, linked by ferries.

Harbor's plan reads the same way: the registry and the safe (HBR, the DAO, the treasury) stay in the home port, Base; branch offices handle ticket sales on TRON, prize payouts on the XRPL and a mini-game on TON; a ferry (the bridge) carries HBR to Solana, and the ferry's capacity is limited on purpose.

The analogy breaks in two places. A real port does not change its rules overnight by a council vote, and a chain can: Base's Security Council can upgrade instantly, which is why the decision record lists tripwires. And cargo really travels on a ferry, while tokens never leave their chain: a bridge locks or burns on one side and mints a claim on the other, so a ferry accident on-chain can print cargo that never existed.

## @misconceptions
- **"The chain with the lowest fees wins."** — Fees are one of nine weights. At 20 actions a month, moving Harbor from Base to Solana saves about 3.6 cents per player, against a rewrite, a bridge and new wallets.
- **"An L2 is exactly as secure as Ethereum."** — It inherits what Ethereum enforces: data, proofs, settlement. Base's Security Council can still upgrade instantly and its sequencer can delay players for up to 12 hours; the stage tells you how much of that remains.
- **"Launching on more chains is free reach."** — Each chain adds a codebase, a bridge whose security is at most the minimum of both chains and itself, and an invariant to monitor. Outposts should hold claims, never the keys to the home.
- **"An app-chain is cheaper because players pay no gas."** — Someone pays the validators and infrastructure. With an assumed $5,000 a month, Harbor's app-chain costs $1 per player per month at 5,000 players and matches Base only near 103,000, while its stake guards less than it is worth.
- **"A weighted scorecard gives the objective answer."** — Scores and weights are judgments. The value of the method is that anyone can see them, argue with a specific number, and find the weight change that would flip the result; for Base and Arbitrum that change is small.

## @takeaways
- Choose a chain in three steps: gates (can it run what you must run, with native money and free exit?), weights (which trade-offs matter for this product?) and path (where are the users, money and code already?).
- The score \(S_j = G_j \sum_i w_i s_{ij} / \sum_i w_i\) makes judgments explicit; always ask which weight change would flip the ranking.
- Price the bill per active player, \(c(N) = n_a f + F/N\), on a busy day as well as a quiet one; fixed costs only pay off at scale.
- Keep one home for what must be settled strongly and add outposts with narrow jobs and bounded trust; an outpost holds claims, never the keys to the home.
- Write the decision down with its accepted trade-offs and tripwires, and keep contracts portable so that reopening it stays cheap.

## @quiz
1. A Harbor app-chain would score 4 out of 5 on speed. Why is it still out of the running?
   - [ ] Because its weighted score is below 3
   - [ ] Because app-chains cannot run smart contracts
   - [ ] Because its tooling score is too low
   - [x] Because it fails two gates, native USDC and exit without the operator's permission, and a failed gate sets the score to zero
   > Gates multiply: \(G_j = \prod_k g_{jk}\). A chain Harbor's own team would run, with only bridged dollars, fails requirements that no amount of speed can buy back.
2. Harbor weights security 5 and cost 4 and nothing else. Chain A scores 5 and 1; chain B scores 4 and 5. Which ranks higher?
   - [ ] A, because security always comes first
   - [x] B: \((5 \times 4 + 4 \times 5)/9 \approx 4.44\) against A's \((5 \times 5 + 4 \times 1)/9 \approx 3.22\)
   - [ ] They tie, because both have one high score
   - [ ] It cannot be computed without all nine criteria
   > The score is the weighted average. A high weight on security does not rescue a chain whose cost score is 1 when cost also carries a large weight.
3. An app-chain has near-zero fees but an assumed $5,000 a month of fixed costs. Base costs $0.0486 per player per month. From about how many active players does the app-chain become cheaper per player?
   - [ ] About 5,000
   - [ ] About 10,300
   - [x] About 103,000
   - [ ] Never, because fixed costs never fall
   > Setting \(F/N = n_a f\): \(N = 5{,}000 / 0.0486 \approx 102{,}900\). Below that, "players pay no gas" means Harbor pays more.
4. Base scores 4.29 and Arbitrum 4.14. Raising the weights of decentralization and roadmap stability from 2 to 4 makes them tie. What should Remi conclude?
   - [x] The two are within the method's noise; the decision rests on the path (players, pool and HBR are already on Base) and should be recorded with tripwires
   - [ ] Base is objectively the better chain, because 4.29 is higher
   - [ ] Harbor must move to Arbitrum, because decentralization matters most
   - [ ] The scorecard is useless and should be dropped
   > A scorecard's job is to expose judgments. When a plausible change of weights flips the ranking, the honest answer names the tie-breaker explicitly and writes down what would reopen the decision.
5. HBR is bridged to Solana by locking it on Base and minting a Token-2022 copy on Solana, with independent verifiers. How secure is HBR on Solana?
   - [ ] As secure as Solana
   - [ ] As secure as Base, because Base holds the canonical supply
   - [x] At most as secure as the weakest of Base, Solana and the bridge's verifiers, with losses capped by the rate limit
   - [ ] As secure as the sum of all three
   > \(\text{Sec} \le \min(\text{Sec}_A, \text{Sec}_B, \text{Sec}_{\text{bridge}})\). That is why the outpost holds claims only and the rate limit caps what a forged message can mint.
6. Which event is written in Harbor's decision record as a tripwire that reopens the chain decision?
   - [ ] A new chain announces lower fees
   - [ ] HBR's price falls below $0.02
   - [ ] A player complains on Discord
   - [x] Base falls below Stage 1 or removes forced inclusion
   > Tripwires are checkable facts that change the trust Harbor accepted: the council's limits and the escape path. Price moves and marketing claims are not tripwires.

## @further
- [L2BEAT scaling summary](https://l2beat.com/scaling/summary) — stages, value secured, forced inclusion and exit windows for every tracked L2; the security row of the scorecard.
- [growthepie](https://www.growthepie.com) — median transaction costs, activity and stablecoin supply per chain, the source of the cost column.
- [Base: The next chapter for Base Chain](https://blog.base.dev/next-chapter-for-base-chain-1) — why Base moved to its own stack in 2026, a roadmap item in Harbor's scorecard.
- [SIMD-0326: Alpenglow](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md) — the consensus change that would transform Solana's finality, still awaiting mainnet as of September 2026.
- [Hyperliquid: running a validator](https://hyperliquid.gitbook.io/hyperliquid-docs/validators/running-a-validator) — how the active set is chosen, behind HyperEVM's decentralization score.
- [Circle CCTP](https://developers.circle.com/cctp) — the list of chains with native USDC, Harbor's gate G2.
- [Ethereum Foundation: How L1 and L2s can build the strongest possible Ethereum](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) — the L1-as-hub framing and why Stage 1 plus the walkaway test matter.

## @next
The chain is chosen and its trust is written down. Now think like Mallory: with HBR immutable, the treasury behind a 10-day vote and the bridge rate-limited, where is the cheapest way in? [[threat-model]] builds Harbor's attack trees and prices every path.
