---
id: staking-economics
prereqs: ethereum-consensus, pow-pos
demo: staking-economics
---

# Staking Economics: Issuance, Yield & Slashing

## @hook
About 43.4 million ETH is staked, and it earns roughly 2.5% a year. Where does that money come from, why does the rate fall as more people stake, and what can the protocol take away? One square root answers the first two questions; a rule that punishes validators for failing *together* answers the third.

## @bridge
[[ethereum-consensus]] listed what validators do: propose, attest, sit on sync committees, never sign two conflicting votes. [[pow-pos]] showed that the stake behind those duties is what makes attacks expensive. This lesson puts prices on everything: the reward for doing the job, the penalty for skipping it, the fine for cheating, the queue for getting in and out, and what all of it does to ETH's supply. It builds Idea ④ — incentives — in service of Idea ② — verification: **the chain is only as safe as the reasons validators have to behave.**

## @intuition
Picture a pot of brand-new ETH that the protocol fills every 6.4 minutes to pay the validators who voted correctly. Two design questions decide everything: how big should the pot be, and how should it be split?

The split is simple: in proportion to effective balance, and only among validators that did their job. The size is the interesting part. If the pot were a fixed amount, every new staker would dilute everyone else, and yields would collapse as participation grew. If the pot paid a fixed percentage, issuance would grow without limit as more ETH was staked. Ethereum picks the middle: **the pot grows with the square root of the total stake.** Double the stake and the pot grows by only about 41%, so each staker's yield falls by about 29%.

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="Annual issuance rises and staking yield falls as the total amount staked grows">
<line x1="70" y1="220" x2="610" y2="220" class="fx-axis"/><line x1="70" y1="40" x2="70" y2="220" class="fx-axis"/><line x1="610" y1="40" x2="610" y2="220" class="fx-axis"/>
<line x1="70" y1="175" x2="610" y2="175" class="fx-grid"/><line x1="70" y1="130" x2="610" y2="130" class="fx-grid"/><line x1="70" y1="85" x2="610" y2="85" class="fx-grid"/><line x1="70" y1="40" x2="610" y2="40" class="fx-grid"/>
<polyline points="70.0,52.6 81.3,83.4 92.5,101.7 103.8,114.2 115.0,123.4 126.3,130.5 137.5,136.3 148.8,141.1 160.0,145.2 171.3,148.6 182.5,151.7 193.8,154.4 205.0,156.7 216.3,158.9 227.5,160.8 238.8,162.6 250.0,164.2 261.3,165.7 272.5,167.1 283.8,168.4 295.0,169.5 306.3,170.6 317.5,171.7 328.8,172.7 340.0,173.6 351.3,174.5 362.5,175.3 373.8,176.0 385.0,176.8 396.3,177.5 407.5,178.2 418.8,178.8 430.0,179.4 441.3,180.0 452.5,180.6 463.8,181.1 475.0,181.6 486.3,182.1 497.5,182.6 508.8,183.0 520.0,183.5 531.3,183.9 542.5,184.3 553.8,184.7 565.0,185.1 576.3,185.5 587.5,185.8 598.8,186.2 610.0,186.5" class="fx-line-hl"/>
<polyline points="70.0,186.5 81.3,179.0 92.5,172.7 103.8,167.1 115.0,162.0 126.3,157.4 137.5,153.1 148.8,149.0 160.0,145.2 171.3,141.5 182.5,138.0 193.8,134.7 205.0,131.4 216.3,128.3 227.5,125.3 238.8,122.4 250.0,119.6 261.3,116.8 272.5,114.2 283.8,111.5 295.0,109.0 306.3,106.5 317.5,104.0 328.8,101.7 340.0,99.3 351.3,97.0 362.5,94.8 373.8,92.5 385.0,90.4 396.3,88.2 407.5,86.1 418.8,84.0 430.0,82.0 441.3,80.0 452.5,78.0 463.8,76.0 475.0,74.1 486.3,72.2 497.5,70.3 508.8,68.4 520.0,66.6 531.3,64.8 542.5,63.0 553.8,61.2 565.0,59.5 576.3,57.7 587.5,56.0 598.8,54.3 610.0,52.6" class="fx-line-blue"/>
<line x1="242.8" y1="40" x2="242.8" y2="220" class="fx-line-muted fx-dash"/>
<circle cx="242.8" cy="163.2" r="5" class="fx-fill-orange"/><circle cx="242.8" cy="121.4" r="5" class="fx-fill-blue"/>
<text x="250" y="192" class="fx-t-hl">APR 2.52%</text><text x="250" y="142" class="fx-t-blue">1.10M ETH/yr</text>
<text x="246" y="34" class="fx-t-sm">43.4M ETH staked (Sept 2026)</text>
<text x="64" y="224" text-anchor="end" class="fx-t-sm">0%</text><text x="64" y="179" text-anchor="end" class="fx-t-sm">2%</text><text x="64" y="134" text-anchor="end" class="fx-t-sm">4%</text><text x="64" y="89" text-anchor="end" class="fx-t-sm">6%</text><text x="64" y="44" text-anchor="end" class="fx-t-sm">8%</text>
<text x="616" y="224" class="fx-t-sm">0</text><text x="616" y="179" class="fx-t-sm">0.5M</text><text x="616" y="134" class="fx-t-sm">1M</text><text x="616" y="89" class="fx-t-sm">1.5M</text><text x="616" y="44" class="fx-t-sm">2M</text>
<text x="70" y="238" text-anchor="middle" class="fx-t-sm">5M</text><text x="160" y="238" text-anchor="middle" class="fx-t-sm">25M</text><text x="250" y="238" text-anchor="middle" class="fx-t-sm">45M</text><text x="340" y="238" text-anchor="middle" class="fx-t-sm">65M</text><text x="430" y="238" text-anchor="middle" class="fx-t-sm">85M</text><text x="520" y="238" text-anchor="middle" class="fx-t-sm">105M</text><text x="610" y="238" text-anchor="middle" class="fx-t-sm">125M</text>
<text x="340" y="256" text-anchor="middle" class="fx-t-sm">total ETH staked, N</text>
<text x="120" y="70" class="fx-t-hl">yield per ETH (left axis)</text><text x="380" y="120" class="fx-t-blue">new ETH per year (right axis)</text>
</svg>
<figcaption>Figure 1 · Ideal consensus-layer issuance \(166.3\sqrt{N}\) (violet, right axis) and yield \(166.3/\sqrt{N}\) (brand blue, left axis), computed with `ethAnnualIssuance` and `ethStakingAPR`. At today's 43.4M ETH the protocol creates about 1.10M ETH a year and pays about 2.52% on each staked ETH.</figcaption>
</figure>

The square root is a compromise between two goals. The protocol wants enough stake to make attacks expensive, so it must pay; it also wants to avoid printing money it does not need, so the yield must fall once plenty of ETH is already staked. At 10M ETH staked the ideal yield would be 5.26%; at today's 43.4M it is 2.52%; if all 122M ETH were staked it would be about 1.5%.

The new ETH is not the whole income. Validators also receive what users pay: **priority fees** (tips) on the transactions in blocks they propose, and **MEV** — extra value that block builders capture by ordering transactions and pass on to proposers through MEV-Boost ([[tx-lifecycle]]). That part is paid by users, not printed.

> [!THINK] Suppose every one of the 122 million ETH were staked. The yield would be about 1.5%. Would stakers be better off than today?
> Predict before you open the answer.
> ---
> Not really. If everyone stakes, the new ETH is spread over everyone in proportion to what they already hold, so everybody's *share* of the supply stays the same. The 1.5% is mostly inflation. Today's 2.5% is worth more precisely because 64.5% of ETH is **not** staked: part of every staker's reward is value shifted away from holders who don't stake. Section ⑤ computes both sides.

> [!REMI] Should Harbor's treasury stake its ETH?
> Later in the course Harbor will hold a treasury, including the 10 ETH it pledges as collateral in [[lending]]. Suppose instead the players ask whether 10 ETH should simply be staked. It cannot run its own validator: activation needs 32 ETH. Through a liquid-staking protocol it would earn about \(10 \times 2.525\% \approx 0.25\) ETH a year before fees (about $682 at an illustrative $2,700), or about 0.23 ETH after a 10% pool fee — in exchange for smart-contract risk, the operators' slashing risk, and days of exit time. [[restaking]] returns to that decision with the numbers for liquid-staking tokens.

We'll take it in six parts:

- ① Where the yield comes from: the square-root rule
- ② Penalties for being offline
- ③ Slashing: small for accidents, total for conspiracies
- ④ Getting in and out: credentials, churn and queues
- ⑤ Supply: issuance in, burn out, and who is diluted
- ⑥ The issuance debate and the state of play (September 2026)

## @mechanics

### ① Where the yield comes from: the square-root rule

Every epoch, each validator can earn a **base reward** per ETH of effective balance. The Altair spec sets it as

$$
\text{base reward per ETH} = \frac{64 \times 10^{9}}{\sqrt{N \times 10^{9}}}\ \text{gwei per epoch}
$$

where 64 is `BASE_REWARD_FACTOR`, \(N\) the total effective balance staked in ETH (so \(N \times 10^{9}\) is in gwei), and one gwei is \(10^{-9}\) ETH. At \(N = 43.4\text{M}\): \(\sqrt{4.34 \times 10^{16}} \approx 2.083 \times 10^{8}\), so each staked ETH can earn about \(64 \times 10^{9} / 2.083 \times 10^{8} \approx 307\) gwei per epoch. The base reward is split by duty, in 64ths: **14** for a timely correct source vote, **26** for the target vote, **14** for the head vote, **8** for proposing (shared out through the blocks proposers include), and **2** for sync-committee duty.

Multiply by 225 epochs a day and 365.25 days a year and you get the course's staking formulas:

$$
I(N) = K\sqrt{N}, \qquad \mathrm{APR}(N) = \frac{I(N)}{N} = \frac{K}{\sqrt{N}}, \qquad K = \frac{64 \times 225 \times 365.25}{\sqrt{10^{9}}} \approx 166.3
$$

where \(I\) is the ideal new ETH per year with perfect participation, \(N\) the ETH staked, and \(K\) the constant that bundles the reward factor with the number of epochs per year (`ETH_ISSUANCE_K` in the engine).

> [!EXAMPLE] The numbers at 43.4M ETH staked
> \(\sqrt{43{,}400{,}000} \approx 6{,}588\), so \(I \approx 166.3 \times 6{,}588 \approx 1{,}095{,}715\) ETH a year and \(\mathrm{APR} \approx 166.3 / 6{,}588 \approx 2.525\%\) (`ethAnnualIssuance`, `ethStakingAPR`). One 32-ETH validator earns about \(32 \times 2.525\% \approx 0.808\) ETH a year, about 0.0022 ETH a day; a 2,048-ETH validator earns about 51.7 ETH. Reality sits close: participation is below 100%, so actual issuance ran at about 1.075M ETH a year in September 2026, and trackers quote 2.5–2.6% (validatorqueue.com showed 2.59% on September 27), depending on how they count participation, tips and MEV.

**Execution-layer income is lumpy.** Priority fees are small at 2026 fee levels (a median tip of about 0.035 gwei per gas), and MEV arrives only when you propose. A 32-ETH validator proposes about once every six months (\(7{,}200 \times 32 / 43.4\text{M} \approx 0.0053\) blocks a day), so for a solo staker MEV is a lottery ticket; pools and liquid-staking protocols smooth it across thousands of validators.

### ② Penalties for being offline

A validator that misses its attestation is not slashed; it simply loses what it would have earned for the source and target votes (a missed head vote costs nothing extra). Averaged over time, a validator that is online for a fraction \(u\) of epochs earns roughly

$$
r(u) \approx \mathrm{APR} \times \Big(u - \tfrac{40}{64}\,(1 - u)\Big)
$$

where \(u\) is the share of epochs with timely, correct votes, and \(40/64\) the source-plus-target weight that is charged as a penalty in each missed epoch. At \(u = 99\%\): \(0.99 - 0.625 \times 0.01 = 0.984\), so a 2.525% validator nets about 2.48%. A 32-ETH validator that is offline for a whole day forgoes the ~0.0022 ETH it would have earned and is charged about \(0.0022 \times 0.625 \approx 0.0014\) ETH in penalties on top. The break-even point, where penalties cancel rewards, is \(u = 40/104 \approx 38\%\). This is the everyday regime. If a third of the stake is offline and finality stalls, the far harsher inactivity leak of [[ethereum-consensus]] takes over.

### ③ Slashing: small for accidents, total for conspiracies

Slashing punishes provable equivocation: double votes, surround votes, and double proposals. After Pectra a slashed validator loses

$$
L = \frac{b}{4{,}096} + \min\!\Big(3 \cdot \frac{S}{N},\; 1\Big) \cdot b
$$

where \(b\) is its effective balance, \(S\) the total effective balance slashed within the surrounding 8,192 epochs (about 36 days), \(N\) the total stake, and 3 the proportional slashing multiplier. The first term is paid at once; the second, the **correlation penalty**, is charged about 18 days later, once the protocol knows how many others were slashed in the same window. On top of that the validator is forced to exit, cannot withdraw for 8,192 epochs, and misses rewards while it waits. The person who reports the evidence receives \(b/4{,}096\) as a whistleblower reward.

> [!EXAMPLE] Same mistake, very different bills
> Computed with `slashingLoss`:
> - A lone 32-ETH validator double-signs (a classic cause: the same key running on two machines as a “backup”): \(32 / 4{,}096 \approx 0.0078\) ETH, plus the missed rewards during its exit.
> - A large operator's key-management bug gets 1% of all stake slashed together: each 32-ETH validator loses \(0.0078 + 3 \times 0.01 \times 32 \approx 0.97\) ETH (3%); a 2,048-ETH validator loses about 61.9 ETH.
> - 10% of stake slashed together: \(0.0078 + 0.30 \times 32 \approx 9.6\) ETH per 32-ETH validator.
> - A third of the stake — an attack on finality: \(3 \times \tfrac{1}{3} = 1\), so every attacking validator loses its **entire** effective balance.

This is the anti-correlation principle: honest accidents are rare and independent, attacks need many validators acting together, so the fine is scaled by how many failed at once. The same idea applied to *offline* penalties (EIP-7716) was rated “declined for inclusion” in the EF protocol team's September 2026 list for the Hegotá fork — an opinion, not a final decision. Explore the curve yourself:

::demo[staking-economics-slashing]

### ④ Getting in and out: credentials, churn and queues

**Deposits.** A validator is created by sending ETH (at least 1 ETH per deposit, 32 ETH to activate) to the deposit contract with a public key and **withdrawal credentials**. Since Pectra the chain reads deposits directly (EIP-6110), cutting processing from about 9 hours to about 13 minutes — but activation still waits in a queue.

**Credentials** decide where the money goes:

| Prefix | Meaning | Effective balance | September 2026 |
|---|---|---|---|
| `0x00` | legacy BLS key; must be upgraded before withdrawing | up to 32 ETH | 8,917 validators |
| `0x01` | an Ethereum address; anything above 32 ETH is swept out automatically | up to 32 ETH | 858,685 validators |
| `0x02` | an address, compounding: rewards stay staked | 32 to 2,048 ETH | 23,263 validators, 15.84M ETH |

Pectra also let a validator's withdrawal address trigger its exit directly (EIP-7002) and let operators **consolidate** many 32-ETH validators into one larger one (EIP-7251). That is why the validator count fell while the stake rose — and why validator count × 32 no longer equals staked ETH.

**Churn** limits how fast the set can change, which protects finality ([[pow-pos]]'s weak-subjectivity argument). Activations and exits are each capped at 256 ETH per epoch, 57,600 ETH a day. The wait in a queue is

$$
t_{\text{queue}} = \frac{Q}{c} \times 6.4\ \text{min}
$$

where \(Q\) is the ETH waiting and \(c\) the churn per epoch. On September 27, 2026, 1,635,873 ETH waited to enter: \(1{,}635{,}873 / 256 \approx 6{,}390\) epochs \(\approx 28.4\) days. About 160,192 ETH waited to exit: \(\approx 626\) epochs \(\approx 2.8\) days. After the exit epoch a validator becomes withdrawable 256 epochs (about 27 hours) later, and the withdrawal sweep, which pays at most 16 validators per block, reaches it within about 7.7 days. Queues swing with sentiment: the exit queue went beyond forty days in September 2025 after a large operator withdrew its whole fleet. Glamsterdam's EIP-8061 (not live) would uncap the exit churn at about stake/32,768, roughly 1,330 ETH per epoch at today's stake.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="A validator's life: deposit, entry queue, active duty, exit queue, withdrawable delay, withdrawal sweep">
<defs><marker id="staking-economics-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="24" width="190" height="52" rx="8" class="fx-box"/><text x="111" y="46" text-anchor="middle" class="fx-t-b">deposit ≥ 32 ETH</text><text x="111" y="64" text-anchor="middle" class="fx-t-sm">seen on chain in ~13 min</text>
<rect x="245" y="24" width="190" height="52" rx="8" class="fx-gold"/><text x="340" y="46" text-anchor="middle" class="fx-t-b">entry queue</text><text x="340" y="64" text-anchor="middle" class="fx-t-sm">256 ETH/epoch: ~28 days</text>
<rect x="474" y="24" width="190" height="52" rx="8" class="fx-ok"/><text x="569" y="46" text-anchor="middle" class="fx-t-b">active</text><text x="569" y="64" text-anchor="middle" class="fx-t-sm">vote, propose, earn ~2.5%</text>
<rect x="474" y="118" width="190" height="52" rx="8" class="fx-gold"/><text x="569" y="140" text-anchor="middle" class="fx-t-b">exit queue</text><text x="569" y="158" text-anchor="middle" class="fx-t-sm">256 ETH/epoch: ~2.8 days</text>
<rect x="245" y="118" width="190" height="52" rx="8" class="fx-box"/><text x="340" y="140" text-anchor="middle" class="fx-t-b">withdrawable delay</text><text x="340" y="158" text-anchor="middle" class="fx-t-sm">256 epochs ≈ 27 h</text>
<rect x="16" y="118" width="190" height="52" rx="8" class="fx-hl"/><text x="111" y="140" text-anchor="middle" class="fx-t-b">withdrawal sweep</text><text x="111" y="158" text-anchor="middle" class="fx-t-sm">≤ 16 per block: ≤ ~7.7 days</text>
<line x1="206" y1="50" x2="242" y2="50" class="fx-line" marker-end="url(#staking-economics-ah)"/><line x1="435" y1="50" x2="471" y2="50" class="fx-line" marker-end="url(#staking-economics-ah)"/>
<line x1="569" y1="76" x2="569" y2="115" class="fx-line" marker-end="url(#staking-economics-ah)"/>
<line x1="474" y1="144" x2="438" y2="144" class="fx-line" marker-end="url(#staking-economics-ah)"/><line x1="245" y1="144" x2="209" y2="144" class="fx-line" marker-end="url(#staking-economics-ah)"/>
<text x="580" y="100" class="fx-t-sm">exit request</text>
</svg>
<figcaption>Figure 2 · A validator's life, with the waits measured on September 27, 2026. The two queues move at the churn limit, so their length depends on how many others want in or out at the same time; a slashed validator waits 8,192 epochs (about 36 days) instead of 256 before it can withdraw.</figcaption>
</figure>

### ⑤ Supply: issuance in, burn out, and who is diluted

Two flows change the amount of ETH that exists. Issuance adds new ETH for validators. The EIP-1559 **burn** destroys the base fee of every transaction ([[gas-eip1559]]):

$$
\Delta S = I - B, \qquad B = \sum_{\text{blocks}} g \times b
$$

where \(\Delta S\) is the change in supply per year, \(I\) the issuance, \(B\) the burn, \(g\) the gas used in a block and \(b\) its base fee.

> [!EXAMPLE] Why ETH's supply is growing in 2026
> Blocks use about 30M gas on average (half of the 60M limit), and a year has about 2,629,800 slots. At the 30-day average base fee of 0.197 gwei, the burn is \(30 \times 10^{6} \times 0.197 \times 10^{-9} \times 2{,}629{,}800 \approx 15{,}500\) ETH a year — matching the ~15.5k ETH/yr that ultrasound.money reports. Issuance ran at about 1.075M ETH a year. So \(\Delta S \approx 1{,}075{,}000 - 15{,}500 \approx +1.06\text{M}\) ETH a year, about +0.87% of the 122.08M supply; over the twelve months to September 27, 2026 supply actually grew by 989,777 ETH (+0.82%). To burn as much as is issued, the average base fee would have to be about \(1{,}075{,}000 / (30 \times 10^{6} \times 2{,}629{,}800) \approx 13.6\) gwei — roughly 70 times the 2026 level. **At today's fees, ETH is mildly inflationary, not deflationary.**

<figure>
<svg viewBox="0 0 660 176" role="img" aria-label="ETH supply as a tank with a large issuance inflow and a thin burn outflow">
<polygon points="20,50 170,50 170,34 214,88 170,142 170,126 20,126" class="fx-fill-green"/>
<rect x="224" y="30" width="212" height="116" rx="12" class="fx-box"/>
<polygon points="446,87.5 596,87.5 596,82 614,88 596,94 596,88.5 446,88.5" class="fx-fill-red"/>
<text x="92" y="84" text-anchor="middle" class="fx-t-inv">issuance</text><text x="92" y="102" text-anchor="middle" class="fx-t-inv">≈ 1.08M ETH/yr</text>
<text x="330" y="70" text-anchor="middle" class="fx-t-b">ETH supply</text><text x="330" y="92" text-anchor="middle" class="fx-t">122.08M ETH</text><text x="330" y="114" text-anchor="middle" class="fx-t-ok">net ≈ +0.87% a year</text>
<text x="530" y="74" text-anchor="middle" class="fx-t-bad">burn ≈ 15.5k ETH/yr</text><text x="530" y="112" text-anchor="middle" class="fx-t-sm">base fee ≈ 0.2 gwei</text>
<text x="330" y="168" text-anchor="middle" class="fx-t-sm">widths to scale: the burn arrow is about 1/70 of the issuance arrow (30-day rates, September 2026)</text>
</svg>
<figcaption>Figure 3 · Supply as a tank. Issuance flows in to validators; the burn of base fees flows out to nowhere. Between the Merge and early 2024, busy periods often made the outflow the bigger one — supply fell from 120.52M ETH at the Merge to a low of 120.06M in April 2024. At September 2026 fee levels the outflow is about one-seventieth of the inflow.</figcaption>
</figure>

**Who pays the yield?** New ETH does not come from nowhere: it dilutes every holder's share of the supply. With ideal issuance at about \(1.096\text{M} / 122.08\text{M} \approx 0.90\%\) of supply a year and 35.5% of supply staked, `stakingDilution` gives a staker's nominal yield of 2.525%, a **real** yield of about +1.61% (their share of the supply grows), and a non-staker's real yield of about −0.89% (their share shrinks), before the small effect of the burn. Staking rewards are part service fee for securing the chain, part transfer from those who don't stake.

### ⑥ The issuance debate and the state of play (September 2026)

Because the yield partly redistributes value, researchers have argued for years about the right curve. **For cutting issuance:** the staked share keeps rising; if nearly all ETH ends up staked, the yield becomes mostly inflation, liquid-staking tokens start to replace ETH as money, and a dominant liquid-staking protocol could approach the one-third line. **Against:** a lower yield squeezes solo stakers first (they have fixed costs), weakens the security budget, and changing monetary policy after the fact hurts credibility. As of September 2026 none of the EIPs scheduled for Glamsterdam or Hegotá changes the issuance curve.

> [!FACT] Staking, as of September 2026
> - **Stake and yield:** 43.4M ETH staked (35.5% of supply) by about 891,000 validators (validatorqueue.com, September 27; the beacon state's own effective-balance sum read 43.6M the same day); ideal consensus yield about 2.52%, trackers 2.5–2.6%.
> - **Queues:** entry about 1.64M ETH (~28 days), exit about 160,000 ETH (~2.8 days); churn 256 ETH per epoch each way.
> - **Supply:** 122,078,724 ETH; +0.82% over twelve months; burn about 15.5k ETH a year at current fees (ultrasound.money).
> - **Liquid staking:** Lido holds about 9.80M ETH, 22.6% of staked ETH, paying about 2.2% after its fee; Binance's wBETH about 3.73M ETH; ether.fi about 1.93M ETH (DefiLlama).
> - **Institutions:** BlackRock's staked-ETH ETF (ETHB) has traded since February 18, 2026, with $1.156B of net assets and a 30-day staking rewards rate of 1.35% on September 25 — well below the protocol yield, a reminder that a fund's staking policy and fees sit between the protocol and the holder. The Ethereum Foundation began solo-staking about 70,000 ETH in February 2026, on minority clients.

Liquid-staking tokens, restaking and the layered yields built on top of this 2.5% are the subject of [[restaking]]; how fees and burns can make a token accrue value is [[value-accrual]]'s question; and who is buying staked ETH through ETFs is part of [[institutions]].

## @analogy
Imagine a town that pays its night watch by printing new coins every night. The rule for how many coins to print is unusual: the more watchers sign up, the more coins are printed, but only by the square root — four times as many watchers means twice as many coins, so each watcher's pay halves. To join, a watcher leaves a deposit at the town hall. A watcher who falls asleep at the post is docked a little pay for that night. A watcher caught letting burglars in is fined — lightly if they were the only one, heavily if a third of the watch turned out to be in on it, because that looks like a conspiracy and not an accident.

Townspeople who don't join the watch notice that their savings buy slightly less each year, because the new coins for the watchers dilute everyone's. Meanwhile, every time someone pays the town's road toll, a few coins are burned, which offsets a little of the printing — very little when traffic is light, as it is this year.

Where the analogy breaks: the real watch is not paid for vigilance in the dark but for signed votes that anyone can check; the deposit, the fines and the printing are all enforced by code rather than a town hall; and there is no human judge deciding who conspired — the correlation penalty simply counts how much stake was slashed in the same 36-day window.

## @misconceptions
- **“ETH staking yields about 4–5%.”** — That was true when far less was staked. With 43.4M ETH staked the consensus yield is about 2.5% (September 2026), and it keeps falling as more ETH is staked.
- **“Staking rewards are free money.”** — Part of the reward is new ETH that dilutes non-stakers. A staker's real gain in supply share is about 1.6% a year; a non-staker's share shrinks by about 0.9%.
- **“ETH has been deflationary since the Merge.”** — Supply grew by about 0.99M ETH (+0.82%) in the year to September 2026. The burn only outweighs issuance when fees are far higher than 2026 levels.
- **“Getting slashed costs you 1 ETH.”** — The immediate penalty is 1/4,096 of effective balance since Pectra (0.0078 ETH for 32 ETH). The real cost is the correlation penalty, which reaches 100% if a third of the stake is slashed together, plus the forced exit.
- **“You can unstake any time and get your ETH the same day.”** — Exits wait in a churn-limited queue (days in September 2026, beyond forty days in September 2025), then 27 hours, then the withdrawal sweep.
- **“Validators × 32 = staked ETH.”** — Since Pectra one validator can hold up to 2,048 ETH; 891,000 validators hold 43.4M ETH.

## @takeaways
- Consensus rewards come from new ETH: \(I \approx 166.3\sqrt{N}\) ETH a year and \(\mathrm{APR} \approx 166.3/\sqrt{N}\); at 43.4M ETH staked that is about 1.10M ETH and 2.5%.
- Tips and MEV add a smaller, lumpy layer that users pay; solo stakers receive it only when they propose, about twice a year per 32 ETH.
- Being offline costs about what being online earns; slashing costs \(b/4{,}096\) plus a correlation penalty of three times the share of stake slashed together, up to everything.
- Churn of 256 ETH per epoch makes entering and leaving slow (about 28 days in and 3 days out in September 2026), which protects finality.
- Supply changes by issuance minus burn: +0.82% over the year to September 2026, because fees near 0.2 gwei burn only about 15.5k ETH a year.
- Staking yield is partly a transfer from non-stakers, which drives the long debate over lowering issuance.

## @quiz
1. The total staked grows from 43.4M to 60M ETH. What happens to the ideal consensus yield and to yearly issuance?
   - [ ] Both stay the same, because the rules are fixed
   - [ ] The yield rises to about 3.5% and issuance rises
   - [x] The yield falls to about 2.15% while issuance rises to about 1.29M ETH a year
   - [ ] The yield falls and issuance falls
   > \(\mathrm{APR} = 166.3/\sqrt{N}\) falls, but \(I = 166.3\sqrt{N}\) rises: more ETH is created in total, shared among more stakers. At 60M: \(166.3/7{,}746 \approx 2.15\%\) and \(166.3 \times 7{,}746 \approx 1.29\text{M}\).
2. A validator is online for 99% of epochs when the ideal yield is 2.525%. About what does it net from consensus rewards?
   - [ ] Exactly 2.525%, because missed epochs are not penalized
   - [x] About 2.48%
   - [ ] About 1.9%
   - [ ] About 0.99%
   > \(r(u) \approx \mathrm{APR} \times (0.99 - 0.625 \times 0.01) = 2.525\% \times 0.984 \approx 2.48\%\). Each missed epoch forfeits the reward and costs the source and target weights as a penalty.
3. A 32-ETH validator is slashed. How much does it lose if it is slashed alone, and how much if 10% of all stake is slashed in the same window?
   - [ ] 1 ETH in both cases
   - [ ] 32 ETH in both cases
   - [ ] About 0.0078 ETH in both cases
   - [x] About 0.0078 ETH alone, about 9.6 ETH in the 10% event
   > The initial penalty is \(32/4{,}096\). The correlation penalty adds \(\min(3 \times 0.10, 1) \times 32 = 9.6\) ETH when 10% is slashed together, and nothing noticeable when the validator is alone. Accidents are cheap; coordinated failures are not.
4. Why did ETH's supply grow in 2026 even though every transaction burns its base fee?
   - [ ] Because the burn was switched off after the Merge
   - [x] Because at base fees near 0.2 gwei the burn is only about 15.5k ETH a year, against about 1.08M ETH of issuance
   - [ ] Because validators are paid from the burn
   - [ ] Because MEV creates new ETH
   > \(B = g \times b\) summed over blocks: \(30\text{M} \times 0.197\ \text{gwei} \times 2{,}629{,}800 \approx 15.5\text{k}\) ETH. Matching issuance would need an average base fee of about 13.6 gwei.
5. Harbor's treasury has 10 ETH it would like to stake. Can it run its own validator?
   - [x] No: a validator needs 32 ETH to activate, so the treasury would have to use a pool or a liquid-staking protocol
   - [ ] Yes: since Pectra the minimum is 1 ETH
   - [ ] Yes, but it would earn 10 times less per ETH
   - [ ] No: treasuries are not allowed to stake
   > 1 ETH is the minimum *deposit*; activation still needs 32 ETH of effective balance. A pool or liquid-staking token lets the treasury earn roughly the same yield minus a fee, with extra smart-contract and operator risk.
6. On September 27, 2026 about 1.64M ETH waited to activate, with a churn limit of 256 ETH per epoch. About how long was the wait?
   - [ ] About 13 minutes
   - [ ] About 27 hours
   - [x] About 28 days
   - [ ] About 251 days
   > \(1{,}635{,}873 / 256 \approx 6{,}390\) epochs, and \(6{,}390 \times 6.4\) minutes \(\approx 28.4\) days. The 13 minutes is only how long the chain takes to see a deposit since EIP-6110.

## @further
- [validatorqueue.com](https://www.validatorqueue.com/) — live entry and exit queues, stake and yield.
- [ultrasound.money](https://ultrasound.money) — issuance, burn and supply over time.
- [Consensus specs: Electra beacon chain](https://github.com/ethereum/consensus-specs/blob/master/specs/electra/beacon-chain.md) — the exact slashing, churn and consolidation rules after Pectra.
- [EIP-7251: Increase the MAX_EFFECTIVE_BALANCE](https://eips.ethereum.org/EIPS/eip-7251) — 0x02 credentials, consolidation and balance-based churn.
- [EIP-7002: Execution layer triggerable withdrawals](https://eips.ethereum.org/EIPS/eip-7002) — exits started from the withdrawal address.
- [Lido docs: wstETH](https://docs.lido.fi/contracts/wsteth) — how the largest liquid-staking token wraps staked ETH, a preview of the restaking lesson.

## @next
We have priced what validators do. But validators, and everyone else who wants to check the chain, run software — and most people never run any, trusting someone else's server instead. [[nodes-clients]] opens up the node: its two clients, what a light client can verify, and why a single client with two-thirds of the network would be dangerous.
