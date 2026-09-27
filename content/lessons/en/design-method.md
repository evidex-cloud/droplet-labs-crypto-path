---
id: design-method
prereqs: institutions, bridges, opsec, l2-landscape, daos
demo: design-method
---

# A Design Method: From Requirements to Trust Assumptions

## @hook
You now know the parts: keys, contracts, rollups, pools, DAOs and bridges. A product is not a pile of parts. This lesson turns the course into a ten-step method whose core is one question asked of every component: who could censor, steal, freeze, upgrade or halt it, and what would that cost them?

## @bridge
[[institutions]] finished the tour of who uses crypto at scale. Before that, [[bridges]] and [[opsec]] showed where value actually leaks: through verifiers, keys and settings far more often than through broken math. Stage 21 stops adding parts and starts designing with them. This lesson builds all four ideas at once and makes them usable as a checklist: ① what lives in shared state, ② who must verify what, ③ who holds which keys, and ④ who is paid to behave, and who is paid to misbehave.

## @intuition
Harbor launches in a few weeks. Remi pins every moving part of it to the studio wall: the HBR token, the Harbor Boats collection, the airdrop contract, the HBR/USDC pool, the DAO and its treasury, the web shop, the game servers, the players' wallets, Base itself. Above them Remi writes one question:

**"If this part turned against us tomorrow, what could it do?"**

Every answer fits one of five verbs. Call them the **five powers**:

- **Censor**: refuse to include someone's transaction. Base's sequencer can ignore a player for up to 12 hours before the player's transaction is forced in through Ethereum ([[l2-landscape]]).
- **Steal**: move assets that are not yours. Anyone holding enough of an admin key can do this.
- **Freeze**: stop particular assets from moving. Circle can freeze the USDC held at any address.
- **Upgrade**: change the rules. Base's Security Council can upgrade Base's contracts instantly; whoever controls a proxy can swap the code behind it.
- **Halt**: stop everything. Base's sequencer stopped for 116 minutes on 25 June 2026.

A **trust assumption** is a sentence of the form "we assume that party X will not use power P over asset A". Harbor has a dozen of them whether Remi writes them down or not. Writing them down, with a price next to each, is most of what good design in this field comes down to.

> [!REMI] The whiteboard
> Remi's requirements fit on one line each. About 5,000 players at launch, each making about 20 on-chain actions a month. Each action costs a player at most one cent and confirms in under three seconds. Players own their boats and tokens and can leave without asking the studio. HBR's supply is 100,000,000, forever. Under the list Remi adds the question that the rest of this lesson answers: for each part of Harbor, who could break one of these promises, and what would it cost them to try?

The method has ten steps. Each is one question, and each question is a stage of this course:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The ten-step design canvas, with a loop back from the threat model to the trust assumptions">
<defs><marker id="design-method-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="69" y="54" text-anchor="middle" class="fx-t-b">1 Requirements</text><text x="69" y="72" text-anchor="middle" class="fx-t-sm">in numbers</text>
<rect x="144" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="203" y="54" text-anchor="middle" class="fx-t-b">2 Actors</text><text x="203" y="72" text-anchor="middle" class="fx-t-sm">assets and values</text>
<rect x="278" y="30" width="118" height="58" rx="8" class="fx-hl"/><text x="337" y="54" text-anchor="middle" class="fx-t-b">3 Trust</text><text x="337" y="72" text-anchor="middle" class="fx-t-sm">five powers ② ③</text>
<rect x="412" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="471" y="54" text-anchor="middle" class="fx-t-b">4 On/off chain</text><text x="471" y="72" text-anchor="middle" class="fx-t-sm">what is state ①</text>
<rect x="546" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="605" y="54" text-anchor="middle" class="fx-t-b">5 Chain</text><text x="605" y="72" text-anchor="middle" class="fx-t-sm">whom to trust ②</text>
<rect x="546" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="605" y="174" text-anchor="middle" class="fx-t-b">6 Contracts</text><text x="605" y="192" text-anchor="middle" class="fx-t-sm">upgrade policy ③</text>
<rect x="412" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="471" y="174" text-anchor="middle" class="fx-t-b">7 Incentives</text><text x="471" y="192" text-anchor="middle" class="fx-t-sm">who is paid ④</text>
<rect x="278" y="150" width="118" height="58" rx="8" class="fx-bad"/><text x="337" y="174" text-anchor="middle" class="fx-t-b">8 Threat model</text><text x="337" y="192" text-anchor="middle" class="fx-t-sm">cheapest attack</text>
<rect x="144" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="203" y="174" text-anchor="middle" class="fx-t-b">9 Operations</text><text x="203" y="192" text-anchor="middle" class="fx-t-sm">and compliance</text>
<rect x="10" y="150" width="118" height="58" rx="8" class="fx-ok"/><text x="69" y="174" text-anchor="middle" class="fx-t-b">10 Metrics</text><text x="69" y="192" text-anchor="middle" class="fx-t-sm">is it working?</text>
<line x1="128" y1="59" x2="142" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="262" y1="59" x2="276" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="396" y1="59" x2="410" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="530" y1="59" x2="544" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="605" y1="88" x2="605" y2="148" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="546" y1="179" x2="532" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="412" y1="179" x2="398" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="278" y1="179" x2="264" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="144" y1="179" x2="130" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<path d="M337,150 C337,120 337,118 337,90" fill="none" class="fx-line-bad fx-dash" marker-end="url(#design-method-ah)"/>
<text x="345" y="126" class="fx-t-bad">found a cheap attack? back to 3</text>
<text x="340" y="236" text-anchor="middle" class="fx-t-sm">① state · ② verification · ③ ownership · ④ incentives</text>
</svg>
<figcaption>Figure 1 · The design canvas. Requirements come first because every later answer is a trade-off against them. Trust comes before the chain, because choosing a chain is mostly choosing whom to trust. The threat model comes after the contracts, because you can only attack a design that exists, and it usually sends you back to step 3.</figcaption>
</figure>

Why a method at all? Because the expensive failures of 2024–2026 were rarely clever cryptography. Drift lost $285.26M in April 2026 through an admin multisig of 2 of 5 keys with no timelock. KelpDAO lost about $290M the same month because its bridge accepted messages checked by a single verifier. Bybit lost about $1.44–1.5B in February 2025 when a compromised wallet interface showed its signers one transaction and had them sign another. On a canvas, each of these would have been one visible row: a big value, guarded by a small number of people or one setting.

Pick any part of Harbor below and see which of the five powers someone holds over it, which real incident shows the danger, and what Harbor does about it:

::demo[design-method-wrong]

> [!THINK] The Harbor Cup final decides who wins a prediction market worth real money. Should the race itself run on chain, so that nobody has to trust Harbor's game servers?
> Predict before you open the answer.
> ---
> No. A sailing race is thousands of physics updates a second: far too much for any chain, and nobody needs to re-execute it. What strangers must verify is the *result*, because money depends on it. So the result goes on chain through a resolution process that someone can challenge (a bond and a challenge window, as in [[market-design]]). Running the race on chain would not remove trust; it would only move it into the servers feeding the chain. **Put on chain what strangers must verify, not everything you can.**

We'll take it in six parts:

- ① The canvas: ten questions, in order
- ② Requirements, actors and assets, in numbers
- ③ Trust assumptions: the five powers and the trust register
- ④ The on-chain/off-chain split
- ⑤ Contracts, incentives, operations and metrics
- ⑥ Harbor's canvas, filled in, and the red flags it caught

## @mechanics

### ① The canvas: ten questions, in order

| Step | The question | Harbor's short answer | Where the course taught it |
|---|---|---|---|
| 1 Requirements | What must be true for users, in numbers? | 5,000 players, ~20 actions a month, ≤ $0.01 and ≤ 3 s per action, players can leave | [[why-crypto]], [[scaling-problem]] |
| 2 Actors and assets | Who takes part, and what is worth taking? | players, studio, DAO, providers, Mallory; HBR, USDC, boats, treasury, pool | [[token-types]] |
| 3 Trust assumptions | Who can censor, steal, freeze, upgrade or halt? | the register in ③ | [[l2-landscape]], [[bridges]] |
| 4 On/off-chain split | What must strangers be able to verify? | ownership and money on chain, gameplay off | [[smart-contracts]], [[merkle-trees]] |
| 5 Chain | Where does the verified part live? | Base, re-examined in [[choosing-a-chain]] | [[appchains]] |
| 6 Contracts | What can change, who can change it, how fast? | HBR immutable; shop upgradeable behind a 3-of-5 Safe and 48 h | [[deploy-upgrade]] |
| 7 Incentives | Who is paid to do what? | vesting, airdrop, pool fees, paymaster budget | [[supply-emissions]], [[value-accrual]] |
| 8 Threat model | What is the cheapest attack? | [[threat-model]] | [[hack-casebook]] |
| 9 Operations and compliance | Who watches, who acts, under which law? | monitors, runbook, launch path | [[regulation]], [[securities-law]] |
| 10 Metrics | How will we know it works? | retention, cost per player, time to detect | [[landscape-2026]] |

Three rules keep the method honest. **Write numbers, not adjectives**: "cheap" is not a requirement, "≤ $0.01 per action" is. **Name a party for every power**: "the protocol can pause" hides a person; "the 3-of-5 Safe can pause" does not. **Loop**: step 8 almost always finds something that sends you back to step 3 or 6, and a design is finished when the loop stops finding cheap attacks, not when the page is full.

### ② Requirements, actors and assets, in numbers

A requirement you cannot test is a wish. Harbor's list, with the number that shows each one is met:

| Requirement | Threshold | Harbor on Base (27 Sep 2026) |
|---|---|---|
| Cost per player action | ≤ $0.01 | a sponsored 150,000-gas action at 0.006 gwei costs \(150{,}000 \times 0.006 = 900\) gwei ≈ $0.0024 at $2,700 |
| Confirmation | ≤ 3 s | 2 s blocks, 200 ms Flashblocks |
| Final settlement for big treasury moves | irreversible | wait for the L1 batch to finalize, about 13–19 minutes |
| Leaving without permission | always | self-custody, forced inclusion within 12 h, withdrawal to L1 in 5 days (about 1 day with two proofs) |
| Fixed supply | 100,000,000 HBR | a non-upgradeable token whose cap is fully minted at deployment; the Safe renounces HBR's admin role at launch, so no one can ever grant `MINTER_ROLE` to re-mint burned HBR |
| Payments | native USDC | Circle-issued USDC on Base |

The actors: players such as Sam; the five-person studio; the DAO's token holders; the providers Harbor leans on (Base and its operator Coinbase, Circle, an oracle network, RPC providers, the issuer of the tokenized T-bill fund); and Mallory, who plays every hostile role in the next two lessons.

The assets, valued at the illustrative launch price of $0.02 per HBR and $2,700 per ETH. These values become the "value at risk" column of the register:

| Asset | Where it lives | Illustrative value |
|---|---|---|
| HBR's fixed supply | the token contract | $2,000,000 FDV |
| Launch pool | 5,000,000 HBR + 100,000 USDC | $200,000 |
| DAO treasury | 5,000,000 HBR, 100,000 USDC in a T-bill fund, 10 ETH lent against | about $227,000 gross |
| Players' airdrop | 10,000,000 HBR over 5,000 players | $200,000 |
| Shop float | up to 2,000 passes × 25 USDC | 50,000 USDC |
| Harbor Cup market | the DAO's 700 USDC subsidy plus traders' stakes | about $1,200 at Sam's first trade |
| Reputation and uptime | everywhere | not in dollars, but real |

### ③ Trust assumptions: the five powers and the trust register

The **trust register** is the heart of the canvas: one row per party that holds one of the five powers over an asset, with two numbers. The **value at risk** (VaR) is what the party could take, freeze or break. The **cost of corruption** (CoC) is what an attacker must spend or lose to make that party misbehave: stake that gets slashed, keys that must be stolen, votes that must be bought. Compare the two:

$$
m_r = \frac{\mathrm{CoC}_r}{\mathrm{VaR}_r}, \qquad \text{row } r \text{ is economically safe only if } m_r > 1
$$

where \(m_r\) is the **security margin** of row \(r\). The engine function `isEconomicallySecure` in `_eth.js` tests exactly \(\mathrm{CoC} > \mathrm{VaR}\). A margin barely above 1 is not comfort, because both numbers are estimates and an attacker may get part of the cost back.

> [!EXAMPLE] Three margins, three verdicts
> **Ethereum settlement.** Controlling a third of 43.4M staked ETH at $2,700 costs \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$39.06\text{B}\) (`costToAttack`). Against Harbor's whole $2,000,000 FDV: \(m = 39.06\text{B} / 2\text{M} \approx 19{,}530\).
>
> **A Harbor app-chain** secured by staked HBR ([[appchains]]): if 30% of supply were staked, a third of it costs \(10{,}000{,}000 \times \$0.02 = \$200{,}000\), guarding the pool and treasury, \(\$200{,}000 + \$227{,}000 = \$427{,}000\). So \(m = 200{,}000 / 427{,}000 \approx 0.47\). The attack pays.
>
> **The DAO.** Quorum is 4,000,000 HBR. Buying that much from the launch pool takes `cpGetAmountIn(4,000,000, 100,000, 5,000,000)` = $401,203.61 and drives the price from $0.02 to about $0.50. Against the $227,000 treasury: \(m \approx 1.77\), and only if the attacker cannot get that capital back. Thin, which is why the DAO also needs a timelock and a cancel-only guardian.

An asset is usually guarded by several trust points at once: the chain, the contract's admin, the governance above the admin. An attacker picks the cheapest:

$$
\mathrm{CoC}(a) = \min_{r \in T(a)} \mathrm{CoC}_r
$$

where \(T(a)\) is the set of register rows that can move or freeze asset \(a\). This is the same weakest-link rule you met for bridged tokens in [[bridges]]. If Harbor's treasury sits behind a DAO that costs $401,203.61 to buy, but the Timelock contract could be upgraded by a 2-of-3 studio multisig, the treasury is worth exactly the price of two stolen keys.

Finally, add up the value that sits behind trust points cheaper to corrupt than what they guard:

$$
U = \sum_{r} \mathrm{VaR}_r \cdot \mathbf{1}\!\left[\mathrm{CoC}_r \le \mathrm{VaR}_r\right]
$$

where \(\mathbf{1}[\cdot]\) is 1 when the condition holds and 0 otherwise, and \(U\) is the **unprotected value**. The design goal is \(U = 0\). There are only two ways to get there: **raise CoC** (more independent signers, delays someone watches, slashable stake) or **lower VaR** (rate limits, caps, less value behind any one key, immutability that deletes a row altogether).

Harbor's register, as designed (values illustrative, as of September 2026):

| Party | Powers | Asset and value at risk | What corrupting it takes | Mitigation |
|---|---|---|---|---|
| Ethereum validators | halt with ⅓, rewrite with ⅔ | final settlement of everything | ≈ $39.06B, slashed | none needed |
| Base Security Council | upgrade, instantly | every Base contract | ≥ 75% of ≥ 8 named members: legal and reputational, not stake | watch Base upgrades; exit runbook |
| Base sequencer (Coinbase) | censor ≤ 12 h, halt | timing, not funds | one company | forced inclusion; UI shows "delayed" |
| Circle | freeze | 100,000 USDC in the pool, 100,000 in the treasury | a legal order | accepted, stated in docs |
| Admin Safe, 3-of-5 + 48 h | upgrade shop, pause | shop float ≤ 50,000 USDC | 3 keys (≈ $60,000 at an assumed $20,000 each) and 48 unwatched hours | hardware signers, alerts |
| DAO voters | move treasury | $227,000 | $401,203.61 to buy quorum, 10 public days | snapshot, timelock, guardian |
| ETH/USD oracle network | misprice | the DAO's 10 ETH ($27,000) | a majority of the oracle's nodes | health factor 1.485 |
| Game servers | report results | Cup market ≈ $1,200 | the studio itself | bond + challenge window |
| Bridge verifiers (phase 2) | mint on Solana | pool USDC via unbacked HBR | 2 required + 2 of 3 optional operators | rate limit → ≤ $28,510 |
| Front end, DNS, packages | show a malicious prompt | players' approvals | several independent release accounts (signed builds) | IPFS + ENS, bundle-hash monitor, readable prompts |
| HBR token | none after launch (the Safe renounces the admin role) | supply | row deleted: non-upgradeable, admin renounced | — |

<figure>
<svg viewBox="0 0 680 350" role="img" aria-label="Harbor's trust-boundary map: players, front end and game servers above; Base with Harbor's contracts in the middle; external trust points and Ethereum below">
<defs><marker id="design-method-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="190" height="44" rx="8" class="fx-hl"/><text x="115" y="29" text-anchor="middle" class="fx-t-b">Players</text><text x="115" y="45" text-anchor="middle" class="fx-t-sm">passkey smart accounts</text>
<rect x="245" y="10" width="190" height="44" rx="8" class="fx-box"/><text x="340" y="29" text-anchor="middle" class="fx-t-b">Front end</text><text x="340" y="45" text-anchor="middle" class="fx-t-sm">IPFS + ENS, signed builds</text>
<rect x="470" y="10" width="190" height="44" rx="8" class="fx-box"/><text x="565" y="29" text-anchor="middle" class="fx-t-b">Game servers</text><text x="565" y="45" text-anchor="middle" class="fx-t-sm">results → challengeable root</text>
<rect x="236" y="4" width="208" height="56" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="461" y="4" width="208" height="56" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="14" y="76" width="652" height="170" rx="12" fill="none" class="fx-line-bad fx-dash"/>
<text x="132" y="94" class="fx-t-bad">Base L2 · sequencer (censor, halt) + Security Council (upgrade)</text>
<rect x="30" y="104" width="112" height="44" rx="8" class="fx-ok"/><text x="86" y="123" text-anchor="middle" class="fx-t-b">HBR</text><text x="86" y="139" text-anchor="middle" class="fx-t-sm">immutable</text>
<rect x="152" y="104" width="112" height="44" rx="8" class="fx-box"/><text x="208" y="123" text-anchor="middle" class="fx-t-b">Boats</text><text x="208" y="139" text-anchor="middle" class="fx-t-sm">5,000 · ERC-721</text>
<rect x="274" y="104" width="112" height="44" rx="8" class="fx-box"/><text x="330" y="123" text-anchor="middle" class="fx-t-b">Airdrop</text><text x="330" y="139" text-anchor="middle" class="fx-t-sm">Merkle root</text>
<rect x="396" y="104" width="120" height="44" rx="8" class="fx-box"/><text x="456" y="123" text-anchor="middle" class="fx-t-b">Pool</text><text x="456" y="139" text-anchor="middle" class="fx-t-sm">LP locked to m48</text>
<rect x="526" y="104" width="126" height="44" rx="8" class="fx-box"/><text x="589" y="123" text-anchor="middle" class="fx-t-b">Shop</text><text x="589" y="139" text-anchor="middle" class="fx-t-sm">UUPS proxy</text>
<rect x="30" y="176" width="234" height="52" rx="8" class="fx-hl"/><text x="147" y="198" text-anchor="middle" class="fx-t-b">DAO: Governor + Timelock</text><text x="147" y="216" text-anchor="middle" class="fx-t-sm">treasury ≈ $227,000 · 10-day path</text>
<rect x="274" y="176" width="242" height="52" rx="8" class="fx-btc"/><text x="395" y="198" text-anchor="middle" class="fx-t-b">USDC</text><text x="395" y="216" text-anchor="middle" class="fx-t-sm">issuer can freeze any address</text>
<rect x="526" y="176" width="126" height="52" rx="8" class="fx-gold"/><text x="589" y="198" text-anchor="middle" class="fx-t-b">Admin Safe</text><text x="589" y="216" text-anchor="middle" class="fx-t-sm">3-of-5 → 48 h</text>
<rect x="520" y="170" width="138" height="64" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<line x1="589" y1="176" x2="589" y2="150" class="fx-line" marker-end="url(#design-method-ah2)"/>
<line x1="115" y1="54" x2="115" y2="102" class="fx-line" marker-end="url(#design-method-ah2)"/>
<rect x="20" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="120" y="285" text-anchor="middle" class="fx-t">ETH/USD oracle network</text>
<rect x="240" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="340" y="285" text-anchor="middle" class="fx-t">bridge verifiers (phase 2)</text>
<rect x="460" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="560" y="285" text-anchor="middle" class="fx-t">T-bill fund issuer</text>
<rect x="14" y="254" width="652" height="52" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="14" y="316" width="652" height="28" rx="8" class="fx-fill-ink"/><text x="340" y="335" text-anchor="middle" class="fx-t-inv">Ethereum L1: data, proofs, final settlement (≈ $39B to corrupt a third)</text>
</svg>
<figcaption>Figure 2 · Harbor's trust-boundary map. Every red dashed line encloses a party that holds at least one of the five powers. Green means a row was deleted: HBR cannot be upgraded, and at launch the Safe renounces its admin role, so no one can ever grant the minter role again. The widest boundary is Base itself, which is why step 5, the chain, gets a lesson of its own.</figcaption>
</figure>

Try the arithmetic on the three kinds of trust point Harbor has: stake on a chain, keys in a multisig, and votes bought on a market.

::demo[design-method-trust]

> [!WARN] Keys are counted; failures must be independent
> A 3-of-5 Safe is only as strong as the number of *independent* failures an attacker needs. At Ronin in 2022, one company ran four of the nine validator keys ([[bridges]]). At Bybit in 2025, every signer used the same compromised interface. At Drift in 2026, a six-month social-engineering campaign reached several contributors. When you estimate CoC for a multisig, ask what a single breach yields: one key, or three?

> [!FACT] Where losses came from, as of September 2026
> Chainalysis counted $2.2B stolen in 2024, with private-key compromises 43.8% of the value, and more than $3.4B in 2025, with North Korean groups taking $2.02B, 76% of service compromises. The large 2026 incidents in the course's casebook point the same way: Drift (keys, no timelock), KelpDAO (a 1-of-1 verifier setting), Liquid Network (a verification-code bug). The trust register is where these show up before launch.

### ④ The on-chain/off-chain split

Everything on a public chain is replicated, paid for and visible forever. So the split follows three tests. Put a thing on chain if it **holds value** (tokens, boats, the treasury), if **strangers must verify it** (who owns what, the rules of the pool), or if it **must outlive the company** (the airdrop claims, the DAO). Keep it off chain if it is fast (gameplay), private (player data, which a public chain would publish forever) or bulky (boat images).

Between the two sits the most useful tool in the course: **commit off-chain data with one on-chain hash**. A season's 5,000 race results become a Merkle root; any player proves their own row with

$$
\ell = \lceil \log_2 n \rceil = \lceil \log_2 5{,}000 \rceil = 13 \text{ hashes}
$$

where \(\ell\) is the proof length and \(n\) the number of records, exactly as for the airdrop in [[merkle-trees]]. Writing all 5,000 results into fresh storage slots instead would cost about \(5{,}000 \times 22{,}100 = 110{,}500{,}000\) gas: nearly twice an Ethereum block's 60M limit, and about \(\$1.79\) on Base at 0.006 gwei. Cheap there, but it buys nothing the root does not, and it publishes every result for good.

| Harbor data | Where | Why |
|---|---|---|
| HBR balances, boats, pool, treasury | on chain (Base) | value; strangers verify |
| Airdrop list of 5,000 players | off chain, root on chain | one 32-byte root, 13-hash proofs |
| Boat images and metadata | IPFS, CID in `tokenURI` | bulky; content addressing makes tampering detectable |
| Races and physics | game servers | fast, nobody needs to re-run them |
| Season results, Cup final | root on chain, challengeable | money depends on them: an oracle problem |
| Player emails and support tickets | private database | never on a public chain |

The last-but-one row deserves the most care. **Whenever an off-chain fact decides on-chain money, you have built an oracle**, and it needs a resolution process: who posts, who can dispute, with what bond, within how long ([[oracles]], [[market-design]]).

### ⑤ Contracts, incentives, operations and metrics

**Upgrade policy.** Each contract gets one line: can it change, who decides, and how much warning users get.

| Contract | Mutable? | Who | Delay | Reason |
|---|---|---|---|---|
| HBR | no | — | — | a fixed supply is only credible if nobody can ever mint again: `MINTER_ROLE` goes to nobody and the admin role is renounced |
| Harbor Boats | metadata frozen after reveal | — | — | owners must know what they own |
| Airdrop | no; unclaimed HBR swept to the DAO after the deadline | — | — | claims must not depend on the studio |
| Shop | UUPS proxy | 3-of-5 Safe | 48 h | prices and items will change |
| Governor + Timelock | only through its own proposals | token holders | 1 + 7 + 2 = 10 days | the DAO should be able to evolve slowly |
| Bridge adapter (phase 2) | configuration only | DAO | 2-day timelock | a verifier setting *is* the security |
| Pause guardian | pause only, cannot move funds | Safe | none | emergencies need speed |

The rule behind the table: **every power gets a delay, and every delay gets a watcher**. A 48-hour timelock that nobody reads protects no one. Harbor's monitor alerts all five signers on every `CallScheduled` and `Upgraded` event.

**Incentives.** For each actor, write what they earn by behaving and what they could earn by misbehaving. LPs earn fees but lose to arbitrage ([[lp-economics]]). Voters earn nothing directly, which is why turnout is low and quorum matters ([[daos]]). The paymaster costs Harbor \(5{,}000 \times 20 \times 150{,}000 \times 0.006\) gwei = 0.09 ETH, about $243 a month ([[account-abstraction]]). Searchers earn from Sam's swaps unless the default slippage caps them: at 0.5% the most a sandwich can take from a 10,000 USDC buy is about $50 ([[mev]]).

**Operations and compliance.** Who is on call, which monitors run, who may press pause, and how the team rehearses. Which laws touch the launch: the token's status ([[securities-law]]), stablecoin and exchange rules where players live ([[regulation]]). This course gives no legal advice; the canvas only makes sure somebody has asked.

**Metrics.** Pick few, and pick them before launch: monthly active players and retention; cost per active player (fees plus subsidies); float and pool depth; time to detect an incident; the number of open red flags; the largest value behind a single key.

### ⑥ Harbor's canvas, filled in, and the red flags it caught

Remi's first draft looked fine on a slide. Run through the register, it had five red flags. Each one resembles a real incident, and each fix either raised CoC or lowered VaR:

1. **HBR owned by Remi's wallet, with a `mint` function "for future rewards".** VaR: the whole $2,000,000 FDV behind one laptop. Fix: community rewards come from the fixed 35% allocation. HBR is non-upgradeable, all 100,000,000 are minted in the constructor, nobody holds `MINTER_ROLE`, and the Safe renounces the admin role at launch, so nobody can ever grant it. The row disappears.
2. **The shop's upgrade key on the same laptop.** Fix: a 3-of-5 Safe with hardware signers behind a 48-hour timelock ([[opsec]]).
3. **LP tokens handed straight to the DAO treasury.** Remi seeds the pool and hands the LP tokens to the DAO as protocol-owned liquidity ([[launch-mechanisms]], [[value-accrual]]), which is right: the players' DAO, not the studio, should own Harbor's liquidity. But this one is subtle. An attacker who buys 4,000,000 HBR for $401,203.61 pushes that USDC *into the pool*. If the winning proposal hands the LP tokens to the attacker, withdrawing the liquidity returns the attacker's own dollars plus the pool's original 100,000 USDC. The vote would pay for itself. Fix: the DAO still owns the LP tokens, but receives them through a lock contract that releases them only at month 48, so no vote can withdraw the liquidity before then.
4. **The bridge's default verifier setting, 1 of 1.** That is the KelpDAO configuration. Fix: two required verifiers from independent operators plus 2 of 3 optional ones, and a rate limit of 1,000,000 HBR plus 250,000 per hour. Because HBR's supply on Base can never grow, the bridge locks HBR on Base and mints only on Solana ([[bridges]]). If Mallory still forged a message and it took 4 hours to notice, the most that could be minted or released is 2,000,000 HBR, and dumping it into the pool yields about $28,510, not the pool's whole 100,000 USDC.
5. **Cup results written by one server with no appeal.** Fix: results are posted with a bond and a 2-hour challenge window.

> [!REMI] The canvas Remi hands to the capstone
> Requirements: 5,000 players, 20 actions a month, ≤ $0.01 and ≤ 3 s per action, free exit, fixed supply. Chain: Base, settled on Ethereum. Contracts: HBR immutable, admin role renounced at launch; Boats and airdrop immutable; shop upgradeable behind a 3-of-5 Safe and 48 h; DAO with a 10-day path and a cancel-only guardian that expires after a year. Off chain: races, images on IPFS, results committed as roots. Incentives: the vesting table, a $243-a-month paymaster, 0.5% default slippage. Register: 10 rows, unprotected value \(U = 0\) on Harbor's own estimates. The thinnest margins are the admin Safe at 1.2 on an assumed $20,000 per key, which is why its 48-hour delay must be watched, and the DAO at 1.77 on market prices. Next: [[choosing-a-chain]] tests the chain line and [[threat-model]] attacks everything else.

Build your own canvas below and watch the register, the unprotected value and the red flags respond.

## @analogy
Think of a museum preparing a new exhibition. Before a single painting is hung, the insurer walks through with a clipboard. For every room it writes down what hangs there and what it is worth. For every door it writes down who holds a key, whether the lock needs one key or three, whether opening it trips an alarm, and how long the guards take to arrive. Then it compares each room's value with the effort of getting in. A room holding one cheap sketch can have a simple lock. A room holding the star painting cannot hang behind a door whose only key sits in the director's coat pocket. The curator can still move paintings, but only by filing a request two days ahead that the guards can read.

That is the trust register. Rooms are assets, keyholders are parties with powers, alarms and delays are timelocks and monitors, and "value versus effort" is the security margin.

The analogy breaks in three places. A museum's floor plan is secret, while a dApp's contracts, keys and settings are public, so every attacker gets the insurer's clipboard for free and can rehearse on a copy of the chain. Some on-chain locks can never be changed once the doors open, which is both the point of immutability and its price. And when a painting leaves an on-chain museum, it usually leaves in seconds and nobody can call the police to bring it back.

## @misconceptions
- **"A decentralized design has no trust assumptions."** — Every design has them; the question is how many, over what, and at what price. Base users trust a Security Council, USDC holders trust Circle, and even Ethereum's settlement assumes that a third of the stake is not willing to burn about $39B.
- **"If the contracts are audited, the design is safe."** — An audit checks code. The largest recent losses (Bybit's signing interface, Drift's keys, KelpDAO's verifier setting) were outside the audited code, in the rows of a trust register.
- **"A 3-of-5 multisig means five parties must be hacked."** — Three, and only if they fail independently. Shared devices, shared interfaces and shared employers turn several keys into one.
- **"Put everything on chain and nothing needs to be trusted."** — On-chain data is public forever and still has to come from somewhere. Moving a race result on chain moves trust into whoever posts it; the fix is a challengeable resolution process, not more data.
- **"Upgradeable contracts are bad and immutable ones are good."** — Immutability deletes a trust row but also deletes the ability to fix bugs. The honest design picks per contract, and every power that remains gets a delay and a watcher.

## @takeaways
- A design method turns the course into ten questions, and the core one is: for each part, who can censor, steal, freeze, upgrade or halt it?
- A trust register lists each such power with its value at risk and its cost of corruption; a row is economically safe only when \(\mathrm{CoC} > \mathrm{VaR}\), and a thin margin needs non-economic defenses.
- An asset is only as safe as the cheapest trust point that can move it: \(\mathrm{CoC}(a) = \min_r \mathrm{CoC}_r\).
- Put on chain what holds value, what strangers must verify and what must outlive the company; commit the rest with hashes and roots; every off-chain fact that moves money is an oracle.
- Drive the unprotected value \(U\) to zero by raising the cost of corruption (independent signers, watched delays) or lowering the value at risk (rate limits, locks, immutability).

## @quiz
1. Which of these is a trust assumption written the way the method asks?
   - [ ] "Harbor is decentralized and secure."
   - [x] "We assume Base's Security Council (≥ 75% of ≥ 8 named members) will not use its instant-upgrade power to take the ~$227,000 treasury."
   - [ ] "We assume nothing bad will happen to the treasury."
   - [ ] "The treasury uses best-practice security."
   > A usable trust assumption names a party, a power and an asset with its value, so it can be priced and mitigated. The other options describe feelings, not trust.
2. A Harbor app-chain would be secured by staked HBR: a third of the stake costs about $200,000, and the chain would guard about $427,000 of pool and treasury. What does the security margin say?
   - [ ] \(m \approx 2.1\): comfortably safe
   - [ ] \(m\) cannot be computed for a new chain
   - [x] \(m \approx 0.47\): attacking the chain could pay, so this design fails the register
   - [ ] \(m = 1\): the attacker exactly breaks even
   > \(m = 200{,}000 / 427{,}000 \approx 0.47 < 1\). When the stake securing a chain is worth less than the value it guards, a rational attacker can profit, which is why [[appchains]] advised Harbor to stay on a shared chain.
3. The DAO needs $401,203.61 of HBR to pass a vote, but a first draft let a 2-of-3 studio multisig upgrade the Timelock that holds the treasury. What is the treasury's cost of corruption?
   - [x] The cost of stealing two of the three multisig keys, because an attacker takes the cheapest path
   - [ ] $401,203.61, because the DAO is the official owner
   - [ ] The sum of both, because both must be broken
   - [ ] Zero, because any upgradeable contract is already lost
   > \(\mathrm{CoC}(a) = \min_r \mathrm{CoC}_r\) over every party that can move the asset. An upgrade key over the Timelock is a second, cheaper door into the same room.
4. The DAO owns Harbor's LP tokens. Why does it receive them through a lock contract that releases them only at month 48, instead of holding them directly in the treasury's timelock?
   - [ ] Because LP tokens cannot legally be held by a DAO
   - [ ] To earn a higher fee APR
   - [ ] Because locked liquidity raises the HBR price
   - [x] Because the USDC spent buying a voting quorum would flow into the very pool a winning vote could withdraw, so the attack would pay for itself
   > Buying 4,000,000 HBR puts about $401,204 into the pool. If governance can hand over the LP tokens, the attacker withdraws that money plus the pool's original 100,000 USDC. Locking the LP breaks the loop.
5. Which data should Harbor keep off chain but commit with a Merkle root on chain?
   - [ ] HBR balances
   - [x] The season's 5,000 race results, so any player can prove their row with 13 hashes
   - [ ] Player email addresses
   - [ ] The DAO's treasury
   > Results matter to strangers (rewards, the Cup market) but are bulky and change often; one 32-byte root plus \(\lceil \log_2 5{,}000 \rceil = 13\)-hash proofs gives verifiability without publishing everything. Emails must never touch a public chain; balances and the treasury are value and belong on chain.
6. The bridge adapter gets a rate limit of 1,000,000 HBR plus 250,000 HBR per hour. How does that change the register?
   - [ ] It raises the cost of corrupting the verifiers
   - [ ] It deletes the bridge row entirely
   - [x] It lowers the value at risk: after 4 hours at most 2,000,000 HBR can be minted, worth about $28,510 when dumped into the pool
   - [ ] It makes the bridge immutable
   > Rate limits act on VaR, not CoC. The verifiers are exactly as hard to corrupt as before, but what a forged message can release is capped, so \(U\) shrinks even if the attack succeeds.

## @further
- [L2BEAT: The Stages Framework](https://forum.l2beat.com/t/the-stages-framework/291) — the most complete public example of a trust register: who can upgrade, censor or halt a rollup, and with how much warning.
- [Chainalysis: crypto hacking and stolen funds (December 2025)](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — the 2025 totals and the dominance of key and service compromises.
- [rekt.news leaderboard](https://rekt.news/leaderboard/) — post-mortems that read like trust registers written too late.
- [OpenZeppelin Contracts 5.x: Governance](https://docs.openzeppelin.com/contracts/5.x/governance) — Governor, Timelock and their roles, the building blocks of Harbor's DAO row.
- [Safe documentation](https://docs.safe.global/) — thresholds, modules and guards for the multisig rows.
- [Ethereum Foundation: How L1 and L2s can build the strongest possible Ethereum](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) — why the EF asks L2s for Stage 1 and the walkaway test.

## @next
The canvas says "chain: Base" in one short line, but that line carries the widest trust boundary in Figure 2. Now that you have toured Solana, app-chains and Hyperliquid, is Base still the right home, and what would make Remi move? [[choosing-a-chain]] puts every option on one scorecard.
