---
id: depin
prereqs: verifiable-ai, supply-emissions, value-accrual
demo: depin
---

# DePIN: Building Physical Networks With Tokens

## @hook
Who pays for a wireless network, a street map or a rack of GPUs before a single customer exists? DePIN's answer: pay the people who install the hardware in newly minted tokens, and hope customers arrive before the tokens run out of buyers. As of September 2026 the hardware is real — tens of millions of devices — but most networks earn only a few million dollars a year from customers.

## @bridge
[[verifiable-ai]] asked how you can trust a GPU that someone else runs. This lesson asks the question that comes first: why would anyone buy that GPU, radio or dashcam and plug it in for strangers? DePIN — decentralized physical infrastructure networks — pays them with token emissions, the same tool [[supply-emissions]] used for HBR's community rewards, and hopes that customer fees will eventually carry the network, the test [[value-accrual]] applied to every token. It builds Idea ④ — incentives: a DePIN is an incentive scheme with hardware attached — and Idea ② — verification: the chain has to check work it cannot see.

## @intuition
Start with a problem Harbor's harbourmaster agent already has. Every time it plans a route it buys map data for $0.01 a call through x402 ([[agent-payments]]). Map data comes from someone who drove the roads, sailed the coast or measured the wind. Collecting it used to need one company with a fleet of cars and a big budget. DePIN tries something else: recruit thousands of strangers to do the work with their own hardware, and pay them in a token.

The pitch has four steps, and it is usually drawn as a circle — the **flywheel**:

1. **Subsidize supply.** The network mints tokens on a schedule and pays them to people who install hardware: a hotspot in a window, a dashcam in a car, a GPU in a rack, a satellite-positioning reference station on a roof.
2. **Coverage appears.** Thousands of devices cover a city or a continent far faster than one company could build, and the network never paid for the hardware.
3. **Customers arrive.** A mobile carrier offloads phone traffic, a mapping firm buys fresh street imagery, an AI lab rents GPUs, a surveyor buys centimetre-accurate positioning.
4. **Fees support the token.** Customers pay, usually in dollars that are turned into tokens and burned, and the token keeps paying the hardware owners even as emissions shrink.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The DePIN flywheel and how it can spin backwards">
<defs><marker id="depin-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="235" y="10" width="210" height="46" rx="10" class="fx-hl"/><text x="340" y="30" text-anchor="middle" class="fx-t-b">① Token rewards</text><text x="340" y="46" text-anchor="middle" class="fx-t-sm">new tokens paid to operators</text>
<rect x="478" y="122" width="196" height="46" rx="10" class="fx-box"/><text x="576" y="142" text-anchor="middle" class="fx-t-b">② Hardware deployed</text><text x="576" y="158" text-anchor="middle" class="fx-t-sm">hotspots, dashcams, GPUs</text>
<rect x="235" y="234" width="210" height="46" rx="10" class="fx-ok"/><text x="340" y="254" text-anchor="middle" class="fx-t-b">③ Coverage and service</text><text x="340" y="270" text-anchor="middle" class="fx-t-sm">a network no company paid for</text>
<rect x="6" y="122" width="196" height="46" rx="10" class="fx-btc"/><text x="104" y="142" text-anchor="middle" class="fx-t-b">④ Customers pay fees</text><text x="104" y="158" text-anchor="middle" class="fx-t-sm">dollars → tokens burned</text>
<path d="M445,33 Q576,33 576,118" fill="none" class="fx-line-thick" marker-end="url(#depin-ah)"/>
<path d="M576,168 Q576,257 449,257" fill="none" class="fx-line-thick" marker-end="url(#depin-ah)"/>
<path d="M235,257 Q104,257 104,172" fill="none" class="fx-line-thick" marker-end="url(#depin-ah)"/>
<path d="M104,122 Q104,33 231,33" fill="none" class="fx-line-thick" marker-end="url(#depin-ah)"/>
<text x="340" y="100" text-anchor="middle" class="fx-t-b">the flywheel</text>
<text x="340" y="130" text-anchor="middle" class="fx-t-bad">if the token price falls:</text>
<text x="340" y="148" text-anchor="middle" class="fx-t-bad">rewards shrink → hosts unplug</text>
<text x="340" y="166" text-anchor="middle" class="fx-t-bad">→ coverage drops → customers leave</text>
<text x="340" y="190" text-anchor="middle" class="fx-t-sm">(the same wheel, spinning backwards)</text>
</svg>
<figcaption>Figure 1 · The DePIN flywheel. Emissions pay for hardware (① → ②), hardware creates coverage (③), coverage attracts paying customers (④), and their fees support the token that pays the next round of rewards. The red text in the middle is the same wheel in reverse: nothing guarantees which way it turns.</figcaption>
</figure>

The idea works when step 3 happens before steps 1 and 2 run out of steam. The catch is that token rewards are only worth something if people want the token, and in the early years the main reason to want it is the hope that customers will come. If the token price falls, hardware owners earn less, some unplug, coverage shrinks, and the network becomes less attractive to customers: the flywheel spins backwards. That self-reinforcing loop is the same **reflexivity** you met with algorithmic stablecoins in [[stablecoin-designs]].

> [!REMI] “Harbor Winds”
> A player who also sails in real life pitches Remi an idea. Players mount a small wind sensor ($120, illustrative) on a boat or a pier; the game uses the live wind for its weather; outside apps — including other games' harbourmaster agents — buy the wind feed at $0.01 a call through x402. Sensor owners earn HBR from the community-rewards pool: 250,000 HBR a month, about 34% of the pool's 729,166.67 HBR monthly stream and worth $5,000 at the illustrative $0.02. At launch 500 sensors each earn 500 HBR ($10) a month, and outside buyers make 60,000 calls a month: $600 of revenue. Remi's question is the question behind every DePIN: **what happens when rewards are $5,000 a month and customers pay $600?**

The ratio of those two numbers has a name, the **subsidy ratio**. At 8.3, every dollar a customer pays is matched by $8.33 of newly minted rewards. That is normal for a young network, and dangerous if it never falls.

> [!THINK] Harbor Winds sells $600 of data a month and emits $5,000 of HBR. Who pays the other $4,400?
> Predict before you open the answer.
> ---
> HBR holders. The new tokens go to sensor owners, most of whom sell some to cover their costs; the buyers of those tokens, and every holder through dilution, fund the gap. A subsidy is not free money: it is a transfer from token holders to hardware owners, justified only if it builds a network that later earns more than it cost.

This is not a hypothetical worry. By September 2026 Helium, the oldest large DePIN, had voted to stop paying for “coverage” altogether (HIP-149), and the mapping network Hivemapper had switched its contributors from its HONEY token to USDC. Both are lessons in what the flywheel can and cannot do, and we will look at both with numbers.

We'll take it in five parts:

- ① The flywheel as an equation: emissions, revenue and the subsidy ratio
- ② Burn-and-mint equilibrium: tying the token to usage
- ③ Proof of physical work: verifying what the chain cannot see
- ④ The contributor's side: payback, dilution and why hosts leave
- ⑤ State of play (September 2026): Helium, Hivemapper, compute and storage

## @mechanics

### ① The flywheel as an equation

Strip the flywheel down to two cash flows per period (say, a month): the value paid out to operators and the value paid in by customers.

$$
R_{\text{sub}} = \frac{E \times P}{F}
$$

where \(E\) is the number of tokens emitted to operators in the period, \(P\) the token price in dollars (so \(E \times P\) is the dollar value of the rewards), and \(F\) the fees customers paid, in dollars. \(R_{\text{sub}} > 1\) means the network pays operators more than customers pay the network; the difference comes from token holders.

> [!EXAMPLE] Harbor Winds at launch
> \(E = 250{,}000\) HBR, \(P = \$0.02\) (illustrative), \(F = 60{,}000 \times \$0.01 = \$600\):
> \(R_{\text{sub}} = \dfrac{250{,}000 \times 0.02}{600} = \dfrac{5{,}000}{600} \approx 8.3\).
> For every dollar of real demand, $8.33 of rewards. To reach \(R_{\text{sub}} = 1\) at the same emissions and price, customers would have to buy 500,000 calls a month, 8.3 times today's demand.

Three levers move the ratio, and each has a cost:

- **Cut emissions (\(E\)).** Halvings and decaying schedules ([[supply-emissions]]) lower \(E\) over time. Helium halved its emissions on August 1, 2025, from 15M to 7.5M HNT a year. Cutting emissions also cuts every operator's income.
- **Grow fees (\(F\)).** The only lever that makes the network self-sustaining, and the one the token cannot pull by itself.
- **Hope the price (\(P\)) moves.** Look at what a higher \(P\) does to the formula: the subsidy ratio gets *worse*, because the same emissions are now worth more dollars. A rising token price makes the network look healthier to operators while making it more expensive for holders. Judging a DePIN by its token price reads the story backwards.

The emission schedule itself is usually a decaying curve. A schedule that emits \(E_1\) in the first year and shrinks by a fraction \(\delta\) each year emits

$$
E_t = E_1 (1 - \delta)^{t-1}, \qquad \sum_{t=1}^{\infty} E_t = \frac{E_1}{\delta}
$$

where \(t\) counts years and the sum is everything that will ever be emitted. Halving every two years means \(\delta \approx 29.3\%\) a year, because \((1 - 0.293)^2 \approx 0.5\). Harbor Winds' 3,000,000 HBR in year 1 (\(12 \times 250{,}000\)) would become 2,121,000 in year 2 and 1,499,547 in year 3 (computed with `emissionSchedule` in `_defi.js`), and about 10.24M in total if it ran forever. The network has a few years to find customers before its rewards shrink to a trickle.

### ② Burn-and-mint equilibrium

Most DePINs tie the token to usage with a **burn-and-mint equilibrium** (BME). Customers don't pay in the volatile token directly. They buy **credits** priced in dollars — Helium's Data Credits, Render's credits, Akash's ACT — and the network burns the dollar-equivalent amount of tokens to create them. Operators are paid from a separate, scheduled mint. Each period the token supply then changes by

$$
\Delta S = E - B, \qquad B = \frac{F}{P}, \qquad P^{*} = \frac{F}{E}
$$

where \(\Delta S\) is the net change in supply, \(B\) the number of tokens burned when customers spend \(F\) dollars at price \(P\), and \(P^{*}\) the price at which burning exactly offsets minting (\(\Delta S = 0\)).

> [!EXAMPLE] Harbor Winds under BME
> Customers spend $600, so \(B = 600 / 0.02 = 30{,}000\) HBR are burned. The mint is 250,000. Net: \(\Delta S = 250{,}000 - 30{,}000 = +220{,}000\) HBR a month; supply keeps growing. Balance would need \(P^{*} = 600 / 250{,}000 = \$0.0024\), or \(250{,}000 \times 0.02 = \$5{,}000\) of fees a month at today's price.

Read two things from the formula. First, **\(P^{*}\) is not a price forecast and not a floor.** It is a bookkeeping identity: the price at which today's demand would burn exactly today's mint. Markets price tokens on expectations, liquidity and much else, and nothing pulls the price toward \(P^{*}\). Second, BME's appeal is real: customers get stable dollar prices, and every dollar of genuine demand removes tokens from circulation. But supply only *falls* when the dollar value of burns beats the dollar value of mints, which is the subsidy ratio in disguise:

$$
\Delta S < 0 \iff F > E \times P \iff R_{\text{sub}} < 1
$$

Move the three inputs yourself and watch where supply turns from growing to shrinking:

::demo[depin-bme]

> [!RECALL] A burn is only as big as the fees behind it
> [[value-accrual]] made the same point about Ethereum's EIP-1559 burn. A BME network that burns $600 of tokens a month and mints $5,000 is inflating, however loudly it advertises its burn.

### ③ Proof of physical work

A blockchain can check a signature, but not whether a hotspot really sits on a roof in Lisbon or whether a GPU really rendered a frame. Every DePIN therefore needs a way to **prove physical work**, and every such proof becomes a target, because the rewards go to whoever can fake it most cheaply.

**Proof of coverage**, Helium's original design, asked the radios to test each other. A challenge picks a hotspot; that hotspot transmits a beacon; other hotspots that hear it report what they heard as **witnesses**; the network checks that the reports are physically plausible. Radio signals fade with distance. In free space the loss at 915 MHz, a common IoT band in the US, is

$$
L_{\text{dB}} = 20 \log_{10} d_{\text{km}} + 20 \log_{10} f_{\text{MHz}} + 32.44
$$

where \(L_{\text{dB}}\) is the path loss in decibels, \(d_{\text{km}}\) the distance in kilometres and \(f_{\text{MHz}}\) the frequency in megahertz. At \(f = 915\): 0.2 km gives 77.7 dB, 1 km gives 91.7 dB and 10 km gives 111.7 dB. A witness that claims to be 10 km away but reports a signal 40 dB stronger than that distance allows is almost certainly not where it says it is. (This is the simplified free-space model; real terrain, walls and antennas add large errors, which is part of the problem.)

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="An honest proof-of-coverage challenge next to a gaming cluster of hotspots in one room">
<defs><marker id="depin-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="22" class="fx-t-b">Honest challenge</text>
<rect x="20" y="36" width="110" height="26" rx="6" class="fx-box2"/><text x="75" y="53" text-anchor="middle" class="fx-t-sm">challenger</text>
<line x1="120" y1="62" x2="158" y2="130" class="fx-line fx-dash" marker-end="url(#depin-ah2)"/><text x="136" y="50" class="fx-t-sm">“transmit now”</text>
<circle cx="165" cy="140" r="85" fill="none" class="fx-line-muted fx-dash"/>
<line x1="165" y1="140" x2="105" y2="100" class="fx-line-ok"/><line x1="165" y1="140" x2="232" y2="112" class="fx-line-ok"/><line x1="165" y1="140" x2="200" y2="205" class="fx-line-ok"/>
<circle cx="165" cy="140" r="10" class="fx-hl"/><text x="165" y="168" text-anchor="middle" class="fx-t-sm">beacon</text>
<circle cx="105" cy="100" r="8" class="fx-ok"/><circle cx="232" cy="112" r="8" class="fx-ok"/><circle cx="200" cy="205" r="8" class="fx-ok"/>
<text x="20" y="262" class="fx-t-ok">witness signals fit their distances</text>
<text x="20" y="280" class="fx-t-sm">→ rewards are paid</text>
<line x1="340" y1="10" x2="340" y2="285" class="fx-line-muted fx-dash"/>
<text x="360" y="22" class="fx-t-b">Gaming cluster</text>
<rect x="372" y="170" width="120" height="70" rx="8" class="fx-area-bad"/>
<line x1="395" y1="195" x2="420" y2="62" class="fx-line-bad fx-dash"/><line x1="420" y1="215" x2="558" y2="58" class="fx-line-bad fx-dash"/><line x1="450" y1="195" x2="638" y2="142" class="fx-line-bad fx-dash"/><line x1="470" y1="218" x2="588" y2="214" class="fx-line-bad fx-dash"/>
<circle cx="395" cy="195" r="7" class="fx-bad"/><circle cx="420" cy="215" r="7" class="fx-bad"/><circle cx="450" cy="195" r="7" class="fx-bad"/><circle cx="470" cy="218" r="7" class="fx-bad"/>
<circle cx="420" cy="60" r="9" fill="none" class="fx-line-bad"/><circle cx="560" cy="56" r="9" fill="none" class="fx-line-bad"/><circle cx="640" cy="140" r="9" fill="none" class="fx-line-bad"/><circle cx="590" cy="214" r="9" fill="none" class="fx-line-bad"/>
<text x="490" y="40" text-anchor="middle" class="fx-t-sm">claimed locations</text>
<text x="422" y="260" text-anchor="middle" class="fx-t-bad">one room, 4 hotspots</text>
<text x="512" y="252" class="fx-t-sm">they witness only each other</text>
<text x="512" y="268" class="fx-t-sm">no honest radio in the loop</text>
<text x="512" y="284" class="fx-t-bad">→ detection chance q ≈ 0</text>
</svg>
<figcaption>Figure 2 · Left: an honest challenge. The beacon is heard by nearby witnesses whose reported signal strengths fit their distances, so everyone is paid. Right: four hotspots in one room each claim a different location (hollow circles) and witness only each other. If they report honest signals, the signals are far too strong for the claimed distances; if they coordinate fake numbers and no honest radio ever takes part, no check can see them.</figcaption>
</figure>

The attacks came fast. **Location spoofing**: owners claimed a remote, high-reward spot for a hotspot that sat somewhere else. **Gaming clusters**: several hotspots in one room, each claiming a different location and witnessing each other — a Sybil attack on geography. Honest reports are noisy too, so strict plausibility checks also punish honest hosts. The detection odds follow the spot-check rule you met in [[verifiable-ai]]:

$$
\Pr[\text{caught within } k \text{ challenges}] = 1 - (1 - q)^{k}
$$

where \(q\) is the chance that one challenge exposes a spoofer and \(k\) the number of challenges it takes part in. With \(q = 10\%\), 20 challenges catch a spoofer with probability \(1 - 0.9^{20} \approx 87.8\%\). But colluding spoofers who fake consistent numbers and only ever witness each other push \(q\) toward zero, because no honest radio is ever in the loop. Run the challenges yourself (a simplified model, simulated, no network):

::demo[depin-coverage]

Other networks prove other kinds of work:

| Network | Work | How it is checked (simplified) |
|---|---|---|
| Filecoin | storing data | proofs of replication and spacetime: the provider proves, again and again, that it holds a unique copy |
| Render, Akash | GPU and cloud compute | the paying customer receives the output; marketplaces with reputation ([[verifiable-ai]] covers TEEs and proofs) |
| Hivemapper / Bee Maps | street imagery | uploaded frames checked for GPS consistency, freshness and quality |
| GEODNET | satellite-positioning reference stations | station data cross-checked against neighbors and satellites |
| DIMO | vehicle data | data signed by a device fitted to the car |

The deepest lesson is Filecoin's. As of September 2026 its **raw** storage power is about 1.34 EiB, while its **quality-adjusted** power is about 12.08 EiB (filfox), roughly nine times more. The gap is not paying customers: it comes from the Filecoin Plus program, which multiplies the counted power (and the rewards) of “verified” deals by 10. **Proving that work happened is not the same as proving that anyone wanted it.** A proof of storage shows that bytes are stored; it cannot show that the bytes are worth storing.

> [!WARN] Reward what customers pay for
> When the reward is for a proxy — coverage, storage capacity, uptime — operators maximize the proxy. Helium's HIP-149 (June 2026) retired Proof-of-Coverage rewards and moved toward rewarding data actually carried. The design rule: pay for usage that someone outside the network paid for, or accept that you are paying for a proxy that will be farmed.

### ④ The contributor's side: payback, dilution and why hosts leave

For a host, a DePIN device is a small investment. The simplest test is the payback period:

$$
T_{\text{payback}} = \frac{C_{\text{hw}}}{r \times P - c_{\text{op}}}
$$

where \(C_{\text{hw}}\) is the hardware cost, \(r\) the tokens the device earns per month, \(P\) the token price and \(c_{\text{op}}\) the monthly running cost (power, data, a mounting fee). The result is in months.

> [!EXAMPLE] One Harbor Winds sensor
> \(C_{\text{hw}} = \$120\), \(r = 500\) HBR, \(P = \$0.02\), \(c_{\text{op}} = \$2\): \(T = 120 / (10 - 2) = 15\) months.
> If the price halves (a scenario, not a forecast): \(T = 120 / (5 - 2) = 40\) months, longer than a cheap sensor may live.
> If the network grows to 1,000 sensors sharing the same 250,000 HBR: each earns 250 HBR, and again \(T = 40\) months.

The last line matters: in a fixed-emission network **every new device dilutes every old one**. Rewards per device, \(E / N\) for \(N\) devices, fall as the network grows unless usage-based rewards grow with it. Hosts join while payback is short and stop joining, or unplug, when it lengthens. That is how a network finds its size: the marginal host just breaks even. It is also how the flywheel reverses: a lower \(P\) lengthens payback, hosts leave, coverage drops, and customers see a worse product.

Two fixes appear in practice. **Pay in dollars out of revenue**: from August 2026 Hivemapper's contributors receive USDC instead of HONEY, so their income is whatever customers pay. That removes the reflexive loop, and also removes the subsidy that bootstraps new areas. **Pay for usage, not presence**: the direction of Helium's HIP-149. Both admit that the subsidy phase has to end.

The main demo below the lesson runs this whole loop for 48 months. Set the emissions, their decay, the price, the device cost and the growth of demand, and watch devices, fees, burn and the subsidy ratio evolve. The token price is an input you hold fixed or shock, never a forecast.

### ⑤ State of play (September 2026)

> [!FACT] DePIN by the numbers, as of September 27, 2026
> - **Size depends on the taxonomy.** DePINscan counts $6.46B of market value across 440 projects and 40.9M devices; CoinGecko's DePIN category shows $11.4B, partly because it includes Bittensor's TAO.
> - **Measured fees are small.** DefiLlama trailing-year fees: Aethir about $72.9M (on-chain deposits; how much is outside demand is unknown), GEODNET about $8.2M, Helium buybacks about $2.3M, Filecoin about $2.2M, Akash about $2.0M, Render about $1.9M, Hivemapper about $0.5M.
> - **Devices are real.** GEODNET about 22,766 reference stations in 136 countries; DIMO about 162,716 active vehicle devices (DePINscan).

**Helium** is the longest case study. It moved from its own chain to Solana on April 18, 2023; halved emissions from 15M to 7.5M HNT a year on August 1, 2025; made rewards HNT-only (HIP-138, which ended the IOT and MOBILE sub-tokens); and shut about 4,000 CBRS radios by March 1, 2025 (HIP-139). Its mobile network found real customers through **carrier offload**: Movistar Mexico (announced February 20, 2025, with 2.3M subscribers) and AT&T Wi-Fi (April 24, 2025), and Helium says “nearly 2.5 million people daily” use the network, mostly offload users. Then the reality check, in Helium's own proposals. HIP-149 (June 2026) retires Proof-of-Coverage; it notes that data carried grew about 4× (from about 24,000 to 97,000 GB a day) while the HNT price more than halved; and it adds about 141M HNT over 36 months, raising the effective maximum supply from about 206M to about 347M HNT. HIP-150 (August 2026) states that carriers actually pay about **$0.10 per GB**, against the $0.50 per GB Data Credit peg. Usage grew; the price per unit of usage fell; the supply plan was loosened.

**Hivemapper / Bee Maps** claims 37% global road coverage. Its HONEY rewards end in August 2026 and contributors are paid in USDC; Bee Maps ended its agreement with the Hivemapper Foundation on July 16, 2026.

**Compute and storage.** Render moved to Solana on November 2, 2023 and added an AI-compute network (RNP-019, March 2025). Akash switched to burn-and-mint equilibrium on March 23, 2026. Filecoin (mainnet 2020, smart contracts through the FVM since 2023) proves storage, but, as ③ showed, much of its counted power is multiplied rather than paid for. **peaq**, a layer 1 aimed at DePIN, launched its mainnet on November 12, 2024.

The fair summary has two sides. **For DePIN:** the hardware is real; some networks have paying customers (carrier offload, precise positioning, GPU rental); and a token subsidy can bootstrap coverage that no single company would fund. **Against:** outside revenue is tiny next to emissions and market values; much “usage” is subsidized or self-dealing; and the two most mature networks have both moved away from paying for proxies in their own token. The test for any DePIN fits in one line: **fees from outside customers, in dollars; burn versus mint, in dollars; and whether usage survives when rewards fall.** The same test reappears for the whole on-chain economy in [[new-economy]].

For Harbor Winds, Remi's decision is modest: start with a small, capped HBR budget and a published end date, pay a share of real data revenue in USDC from day one, and publish the subsidy ratio every month.

## @analogy
A new town wants a bus network but has neither buses nor riders. The mayor makes an offer: anyone who buys a minibus and drives a route is paid in town vouchers, freshly printed every month. Soon there are hundreds of minibuses, and the town has coverage it could never have built itself. Riders pay their fares in dollars, and the town uses those dollars to buy vouchers back and shred them (the burn). While vouchers are worth a lot, drivers are happy. But if riders are few, the printing press does most of the paying, and whoever holds vouchers carries the cost. If vouchers lose value, drivers park their minibuses; fewer routes run; fewer riders come; vouchers lose more value. The mayor's best move is to switch from paying drivers for “being on a route” to paying them per passenger, and eventually in dollars out of the fares.

Where the analogy breaks: a town can see its minibuses. A DePIN cannot. It has to prove, with radio beacons, GPS traces or cryptographic storage proofs, that a device exists and did the work, and every weakness in that proof is paid out to whoever exploits it. And a town's vouchers are not traded around the clock on a global market by people who never ride a bus, which is what makes the loop turn so fast in both directions.

## @misconceptions
- **“More devices means a healthier network.”** — Devices are paid to exist. Health means outside customers paying in dollars; the sector's 40.9M devices sit next to trailing-year fees of a few million dollars for most networks.
- **“Burn-and-mint equilibrium makes the token deflationary.”** — Supply shrinks only when the dollar value of burns exceeds that of mints (\(R_{\text{sub}} < 1\)). Harbor Winds burns 30,000 HBR and mints 250,000 a month.
- **“The BME equilibrium price is where the token will trade.”** — \(P^{*} = F/E\) is a bookkeeping identity, not a forecast and not a floor.
- **“A proof that work was done proves demand.”** — Filecoin's quality-adjusted power is about nine times its raw power because of a reward multiplier; verified storage is not paid storage.
- **“A rising token price fixes a DePIN.”** — It raises the dollar value of emissions, so the subsidy ratio gets worse. Only fees fix it.

## @takeaways
- A DePIN pays hardware operators with token emissions before customers exist; it works only if outside fees eventually carry the network.
- Subsidy ratio \(R_{\text{sub}} = E P / F\): Harbor Winds starts at 8.3, or $8.33 of rewards per dollar of demand.
- Burn-and-mint equilibrium (BME): \(\Delta S = E - F/P\); supply shrinks only when \(R_{\text{sub}} < 1\), and \(P^{*} = F/E\) is an identity, not a forecast.
- Proofs of physical work (coverage, storage, compute) can be spoofed or farmed; reward what customers pay for, not a proxy.
- As of September 2026 the mature networks moved toward paying for usage and in dollars: Helium's HIP-149 retired Proof-of-Coverage, and Hivemapper pays USDC.

## @quiz
1. Harbor Winds emits 250,000 HBR a month (illustrative $0.02 each) and earns $600 a month from customers. What is its subsidy ratio?
   - [ ] About 0.12
   - [x] About 8.3
   - [ ] About 417
   - [ ] Exactly 1, because burns match mints
   > \(R_{\text{sub}} = (250{,}000 \times 0.02) / 600 = 5{,}000 / 600 \approx 8.3\): $8.33 of new rewards per dollar customers pay. 417 is \(250{,}000 / 600\), which forgets to price the tokens.
2. Under burn-and-mint equilibrium, when does the token supply actually fall?
   - [x] When customers' dollar fees exceed the dollar value of the emissions
   - [ ] Whenever any tokens are burned
   - [ ] Whenever the token price rises
   - [ ] Whenever emissions are halved
   > \(\Delta S = E - F/P < 0 \iff F > E P\), which is \(R_{\text{sub}} < 1\). A burn that is smaller than the mint still leaves supply growing.
3. The token price doubles and nothing else changes. What happens to the subsidy ratio?
   - [ ] It halves, because the network looks healthier
   - [ ] It stays the same, because fees are in dollars
   - [x] It doubles, because the same emissions are now worth twice as many dollars
   - [ ] It falls to 1
   > \(R_{\text{sub}} = E P / F\) is proportional to \(P\). A higher price rewards operators more, paid for by holders; only higher fees lower the ratio.
4. Four hotspots sit in one room, each claims a different location, and they only witness each other with coordinated fake signal readings. Why does a simple proof-of-coverage check miss them?
   - [x] No honest radio ever takes part, so the chance \(q\) that a challenge exposes them drops toward zero
   - [ ] Radio signal strength does not depend on distance
   - [ ] Blockchains cannot store locations
   - [ ] Challenges happen too often to check
   > The check compares reports with physics, but the only reports come from the colluders. With \(q \approx 0\), \(1 - (1-q)^k\) stays near zero however many challenges run.
5. Filecoin's quality-adjusted power (about 12.08 EiB) is about nine times its raw power (about 1.34 EiB). What does the gap show?
   - [ ] Customers pay nine times more than the raw figure suggests
   - [ ] Each file is stored nine times
   - [x] A reward multiplier inflates counted work, so verified storage is not the same as paid demand
   - [ ] The raw power figure is miscounted
   > Filecoin Plus multiplies the counted power of verified deals by 10. The proofs show bytes are stored; they cannot show that anyone paid to store them.
6. Hivemapper's contributors are paid in USDC from August 2026 instead of HONEY. How does that change the flywheel?
   - [ ] USDC is burned, so supply falls faster
   - [x] Contributor income now depends on what customers pay, removing the token subsidy and its reflexive loop, and also the subsidy that bootstraps new areas
   - [ ] It increases emissions, because USDC is minted for each image
   - [ ] Nothing changes, because USDC and HONEY are both tokens
   > Paying out of revenue ends the transfer from token holders to operators. The price is slower expansion: nobody is paid in advance to map a road no customer wants yet.

## @further
- [Helium HIP-149: utility and emissions realignment](https://raw.githubusercontent.com/helium/HIP/main/0149-helium-utility-and-emissions-realignment.md) — the proposal that retired Proof-of-Coverage, with its data and supply figures.
- [Helium HIP-150: mobile deployer prioritization](https://raw.githubusercontent.com/helium/HIP/main/0150-mobile-deployer-prioritization.md) — where the $0.10 per GB carrier price comes from.
- [Render RNP-001: burn-and-mint equilibrium](https://raw.githubusercontent.com/rendernetwork/RNPs/main/RNP-001.md) — BME as a DePIN wrote it down.
- [Bee Maps: get paid in USDC to map your city](https://beemaps.com/blog/get-paid-in-usdc-to-map-your-city) — the switch from HONEY to USDC.
- [Helium HNT token documentation](https://docs.helium.com/tokens/hnt-token/) — emissions, halvings and HNT-only rewards.
- [DefiLlama fees](https://defillama.com/fees) — check any network's fees yourself, and always note the date.

## @next
DePIN's hardest problem was proving that a device is real and unique. The same problem for people is harder still: how does Harbor know that 400 accounts in the Cup qualifier are 400 humans and not Mallory's bots, without learning who anyone is? [[proof-of-personhood]] takes it on.
