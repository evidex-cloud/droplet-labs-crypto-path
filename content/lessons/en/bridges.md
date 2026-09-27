---
id: bridges
prereqs: other-networks, optimistic-rollups, hack-casebook, chainlink
demo: bridges
---

# Bridges & Interoperability: Trust Assumptions & Billions Stolen

## @hook
Sam wants to use 2,500 HBR on Solana. HBR lives on Base, and neither chain can see the other. Every bridge answers one question — who tells chain B what happened on chain A? — and the wrong answers have cost about $3.7B across 94 bridge incidents. This lesson teaches you to read any bridge by that one question.

## @bridge
[[other-networks]] ended with a map of islands: chains that cannot read each other's state. [[optimistic-rollups]] showed one bridge that inherits Ethereum's security at the cost of a days-long exit, and [[hack-casebook]] listed the bridges that did not. You have also already met two bridges in disguise: [[chainlink]]'s CCIP and NEAR's chain signatures. This lesson builds Idea ② — verification: how chain B can know an event on chain A — and Idea ③ — ownership: a bridged token is a claim, and you own only what the claim's backing and rules guarantee.

## @intuition
Picture two islands with no telephone. On Base, Sam hands 2,500 HBR to a vault. On Solana, someone must now create 2,500 tokens for Sam. The Solana program cannot look at Base. It can only receive a **message** — "Sam locked 2,500 HBR" — together with some reason to believe it.

So tokens never actually travel. A bridge either **locks** tokens on A and **mints** a representation on B (lock-and-mint), or **burns** them on A and **mints** fresh native tokens on B (burn-and-mint), and runs the reverse to come back. What arrives on Solana is a claim: a token whose value depends on the vault on Base still holding the HBR, and on the rule that decides when minting is allowed.

<figure>
<svg viewBox="0 0 680 226" role="img" aria-label="Lock-and-mint: a vault on chain A, a verifier in the middle, a minter on chain B, and the trust boundary">
<defs><marker id="bridges-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="28" width="200" height="160" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="20" class="fx-t-sm">Base (chain A)</text>
<rect x="30" y="48" width="170" height="40" rx="8" class="fx-hl"/><text x="115" y="73" text-anchor="middle" class="fx-t-b">Sam · 2,500 HBR</text>
<rect x="30" y="120" width="170" height="50" rx="8" class="fx-box"/><text x="115" y="141" text-anchor="middle" class="fx-t-b">Vault: lock 2,500</text><text x="115" y="159" text-anchor="middle" class="fx-t-sm">admin can upgrade</text>
<line x1="115" y1="88" x2="115" y2="118" class="fx-line" marker-end="url(#bridges-ah)"/>
<rect x="250" y="64" width="180" height="96" rx="12" fill="none" class="fx-line-bad fx-dash"/><text x="340" y="58" text-anchor="middle" class="fx-t-bad">trust boundary</text>
<rect x="262" y="84" width="156" height="56" rx="8" class="fx-gold"/><text x="340" y="107" text-anchor="middle" class="fx-t-b">Verifier</text><text x="340" y="125" text-anchor="middle" class="fx-t-sm">committee or proof</text>
<line x1="200" y1="145" x2="260" y2="122" class="fx-line" marker-end="url(#bridges-ah)"/><text x="230" y="118" text-anchor="middle" class="fx-t-sm">event</text>
<line x1="418" y1="122" x2="478" y2="145" class="fx-line" marker-end="url(#bridges-ah)"/><text x="450" y="118" text-anchor="middle" class="fx-t-sm">attest</text>
<rect x="470" y="28" width="200" height="160" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="480" y="20" class="fx-t-sm">Solana (chain B)</text>
<rect x="480" y="48" width="170" height="40" rx="8" class="fx-ok"/><text x="565" y="73" text-anchor="middle" class="fx-t-b">Sam · 2,500 wHBR</text>
<rect x="480" y="120" width="170" height="50" rx="8" class="fx-box"/><text x="565" y="141" text-anchor="middle" class="fx-t-b">Minter: mint 2,500</text><text x="565" y="159" text-anchor="middle" class="fx-t-sm">holds mint authority</text>
<line x1="565" y1="118" x2="565" y2="90" class="fx-line" marker-end="url(#bridges-ah)"/>
<text x="340" y="214" text-anchor="middle" class="fx-t-b">Invariant: wrapped supply on B ≤ amount locked on A</text>
</svg>
<figcaption>Figure 1 · Lock-and-mint. Everything inside the red dashed line is what you must believe: that the verifier only attests to real lock events. Around it sit two more trust points — the vault's upgrade key on A and the minter's authority on B. Break any one and wrapped tokens appear without HBR behind them.</figcaption>
</figure>

That last line in the figure is the whole game. If \(L_A\) is what is locked on A and \(S_B\) is the wrapped supply on B, a healthy bridge keeps

$$
\beta = \frac{L_A}{S_B} \ge 1, \qquad \text{worst-case value of one wrapped token} = \min(1, \beta)
$$

where \(\beta\) is the **backing ratio**. If an attacker mints 250,000 wrapped HBR with no lock behind them on top of 1,000,000 honest ones, \(\beta = 1{,}000{,}000 / 1{,}250{,}000 = 0.8\): if everyone redeems, the last 20% get nothing, so every holder's claim is really worth at most 0.8 HBR. **Nearly every large bridge hack broke this inequality**, either by minting on B without a lock on A (Wormhole, BNB Bridge, Liquid Network) or by releasing locked funds without a burn on the other side (Ronin, Harmony, Nomad).

Try both kinds of attack on a toy bridge and watch the ratio:

::demo[bridges-backing]

> [!THINK] A bridge needs 5 of 9 validator signatures. Each key, on its own, has a 5% chance of being stolen this year. What is the chance an attacker gets 5? And why did the Ronin bridge, which used exactly 5 of 9, lose about $624M in 2022?
> Predict before you open the answer.
> ---
> If the nine keys were independent, the chance of five or more being stolen is about \(3.3 \times 10^{-5}\) — roughly one in 30,000. But they were not independent. According to Ronin's post-mortem, four of the nine validators were run by one company, and a fifth signature could be obtained through an old allowlist entry, so the attacker needed to breach far fewer organizations than keys. **A threshold counts keys; security depends on how many independent failures an attacker needs.**

> [!REMI] Sam's 2,500 HBR, and Remi's question
> Sam wants the airdropped 2,500 HBR on Solana, where a friend runs a game-items market. Remi has three routes: let some third-party bridge create a wrapped "wHBR" that Harbor does not control; make HBR *natively* multichain through a messaging layer Harbor configures itself (locked on Base, minted and burned on Solana); or skip moving HBR at all and let users swap across chains through intents. By the end of this lesson Remi picks one — and writes down exactly whom it trusts.

We'll take it in six parts:

- ① The design space: who tells chain B?
- ② The security arithmetic
- ③ The casebook: how bridges failed, 2021–2026
- ④ Messaging layers and USDC in 2026
- ⑤ Wrapped assets and Ethereum's interop roadmap
- ⑥ Bridging HBR, and the state of play (September 2026)

## @mechanics

### ① The design space: who tells chain B?

Every bridge picks an answer to "who attests that the event on A happened?" — and inherits that answer's strengths and failure modes.

| Design | Who must be honest | Speed | Examples | Typical failure |
|---|---|---|---|---|
| External verifier set | \(t\) of \(n\) signers (multisig, guardians, DVNs, a DON) | minutes | Wormhole (13 of 19), LayerZero DVNs, CCIP, Ronin (5 of 9) | stolen keys, bad configuration |
| Issuer burn-and-mint | the token's issuer | minutes (seconds with fast modes) | Circle CCTP for USDC | issuer failure — but you already trust the issuer for the token itself |
| Liquidity network / intents | a relayer fronts funds; settlement is verified later | seconds | Across, NEAR Intents | settlement-verification bugs; relayer bears most risk |
| Optimistic | one honest watcher within a challenge window | days | rollup canonical bridges, optimistic messaging | watchers offline, bad upgrades |
| Light client / ZK | the source chain's consensus plus correct verifier code | minutes to hours | IBC, ZK light-client bridges | proof-verification bugs |

A **rollup's canonical bridge** belongs in the last two rows: its L1 contract accepts a withdrawal only after a fraud-proof window or a validity proof ([[optimistic-rollups]], [[zk-rollups]]). That is why it is slow — OP Mainnet about 7 days, Arbitrum One about 6.4 days, Base 5 days with one proof or about 1 day when its TEE and ZK proofs agree, ZK rollups hours (September 2026) — and why third-party bridges exist to be fast. L2BEAT even marks how much of each L2's value sits behind "additional trust assumptions" such as third-party bridges: about 31% on Base, 37% on Arbitrum and 65% on Linea.

<figure>
<svg viewBox="0 0 680 206" role="img" aria-label="The bridge design spectrum from trusting people and keys to trusting math and the source chain">
<defs><marker id="bridges-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="124" height="100" rx="8" class="fx-bad"/><text x="72" y="38" text-anchor="middle" class="fx-t-b">Committee</text><text x="72" y="60" text-anchor="middle" class="fx-t-sm">t of n signers</text><text x="72" y="78" text-anchor="middle" class="fx-t-sm">Ronin, Wormhole</text><text x="72" y="96" text-anchor="middle" class="fx-t-sm">fast · keys</text>
<rect x="144" y="14" width="124" height="100" rx="8" class="fx-gold"/><text x="206" y="38" text-anchor="middle" class="fx-t-b">Issuer</text><text x="206" y="60" text-anchor="middle" class="fx-t-sm">burn-and-mint</text><text x="206" y="78" text-anchor="middle" class="fx-t-sm">Circle CCTP</text><text x="206" y="96" text-anchor="middle" class="fx-t-sm">fast · issuer</text>
<rect x="278" y="14" width="124" height="100" rx="8" class="fx-blue"/><text x="340" y="38" text-anchor="middle" class="fx-t-b">Intents</text><text x="340" y="60" text-anchor="middle" class="fx-t-sm">relayer fronts</text><text x="340" y="78" text-anchor="middle" class="fx-t-sm">Across</text><text x="340" y="96" text-anchor="middle" class="fx-t-sm">fast · oracle</text>
<rect x="412" y="14" width="124" height="100" rx="8" class="fx-box"/><text x="474" y="38" text-anchor="middle" class="fx-t-b">Optimistic</text><text x="474" y="60" text-anchor="middle" class="fx-t-sm">1 honest watcher</text><text x="474" y="78" text-anchor="middle" class="fx-t-sm">rollup exits</text><text x="474" y="96" text-anchor="middle" class="fx-t-sm">days · watchers</text>
<rect x="546" y="14" width="124" height="100" rx="8" class="fx-ok"/><text x="608" y="38" text-anchor="middle" class="fx-t-b">Light client/ZK</text><text x="608" y="60" text-anchor="middle" class="fx-t-sm">verify consensus</text><text x="608" y="78" text-anchor="middle" class="fx-t-sm">IBC, ZK bridges</text><text x="608" y="96" text-anchor="middle" class="fx-t-sm">slow · code bugs</text>
<line x1="20" y1="140" x2="660" y2="140" class="fx-line-thick" marker-end="url(#bridges-ah2)"/>
<text x="20" y="162" class="fx-t-sm">trust people and keys</text><text x="660" y="162" text-anchor="end" class="fx-t-sm">trust math and the source chain</text>
<text x="340" y="192" text-anchor="middle" class="fx-t-sm">a rollup's canonical bridge = optimistic or ZK proofs checked on L1</text>
</svg>
<figcaption>Figure 2 · The bridge design spectrum. Moving right replaces "trust these signers" with "trust the source chain and this code" — usually slower or costlier, and never free of risk: the rightmost designs fail through bugs in verification code rather than stolen keys.</figcaption>
</figure>

### ② The security arithmetic

**The weakest link.** A bridged asset cannot be safer than any of the three systems it depends on:

$$
\text{Sec}_{\text{bridged}} \le \min\big(\text{Sec}_A,\ \text{Sec}_B,\ \text{Sec}_{\text{bridge}}\big)
$$

where \(\text{Sec}_A\) and \(\text{Sec}_B\) are the security of the two chains (their consensus and finality) and \(\text{Sec}_{\text{bridge}}\) is the security of the verifier and its contracts. Wrapped HBR on Solana can be ruined by a Base reorg, a Solana failure or the bridge — whichever breaks first.

**Committees.** If a bridge needs \(t\) of \(n\) signatures and each key is independently compromised with probability \(c\) over some period,

$$
\Pr[\text{forge}] = \sum_{i=t}^{n} \binom{n}{i}\, c^{i} (1-c)^{n-i}
$$

where \(\binom{n}{i}\) counts which \(i\) keys fall. The formula is honest only if the keys really fail independently.

> [!EXAMPLE] Four committees, one correlation
> With \(c = 5\%\) per key per year: a **1-of-1** verifier fails with probability 5%; a **2-of-5** multisig (Harmony's Horizon bridge, 2022) with about 2.3%; **5-of-9** (Ronin) with \(3.3 \times 10^{-5}\); **13-of-19** (Wormhole's guardians) with about \(2.5 \times 10^{-13}\). Now make the keys correlated: if one operator holds 4 of the 9 keys and a fifth is reachable through the same breach, compromising that one operator (5%) is enough — the real risk is about 1,500 times the independent estimate. **Count independent failures, not keys.**

**Economics.** A bridge is safe against a rational attacker only when corrupting it costs more than the value it can release. With a **rate limit** (a token bucket of capacity \(C\) refilling at \(r\) per hour, as in [[chainlink]]'s CCIP) and \(T\) hours until someone notices and pauses,

$$
\text{safe} \iff \text{CoC} > \text{VaR}(T) = \min\big(V,\ C + r\,T\big)
$$

where CoC is the cost of corruption (keys to steal, stake to lose, bribes to pay) and \(V\) the total value locked. Without a rate limit, VaR is all of \(V\). With \(C = 1{,}000{,}000\) HBR, \(r = 250{,}000\) HBR per hour and a 4-hour detection time, at most \(1{,}000{,}000 + 250{,}000 \times 4 = 2{,}000{,}000\) HBR can leave, whatever else fails. CCIP builds rate limits into its token pools, and any bridge adapter can add one. Play with committee size, correlation and rate limits in the lab at the end of the lesson.

### ③ The casebook: how bridges failed, 2021–2026

| Date | Incident | Loss | Design | Root cause |
|---|---|---|---|---|
| 2021-08-10 | Poly Network | ~$611M (mostly returned) | keeper set | access control |
| 2022-02-02 | Wormhole (Portal) | $326M (120k wETH) | guardians | signature-verification bypass on Solana; backing restored in < 24 h |
| 2022-03-23 | Ronin | ~$624M | 5-of-9 validators | attacker controlled 5 signatures; unnoticed for 6 days |
| 2022-06-23 | Harmony Horizon | $100M | 2-of-5 multisig | keys compromised |
| 2022-08-01 | Nomad | ~$190M | optimistic messaging | an upgrade made 0x00 a trusted root: any message counted as proven; copy-paste mass exploit |
| 2022-10-06 | BNB Bridge | ~$570–586M minted | light-client proofs | proof-verification bug; about $127M got out before BSC halted |
| 2023-07-06 | Multichain | ~$126M | operator keys | key-control failure after months of problems |
| **2026-04-18** | **KelpDAO rsETH (LayerZero OFT)** | **~$290M** | **DVN stack** | **a single 1-of-1 DVN fed false data** |
| **2026-09-06** | **Liquid Network (BTC sidechain)** | **~4,000 BTC ≈ $320M; ~3,400 returned** | **federation / proofs** | **range-proof verification cache bug created unbacked L-BTC; no key compromised** |

The totals, from DefiLlama's hacks database (data to 2026-09-24): 94 incidents flagged as bridge hacks, about **$3.68B** in all — $656M in 2021, **$1.91B in 2022**, $301M in 2023, $37M in 2024, $38M in 2025, and **$747M across 44 incidents in 2026 so far**, a record count. Liquid and KelpDAO alone account for about $610M of 2026's losses. Back in August 2022, Chainalysis counted about $2B stolen in 13 bridge hacks — 69% of all funds stolen that year to date — and named bridges a top target for North Korean groups.

The pattern is clear: **key and operator compromise** (Ronin, Harmony, Multichain, and smaller 2025–26 cases such as Orbit, IoTeX and AFX), **verification-code bugs** (Wormhole, Nomad, BNB Bridge, Hyperbridge, Liquid), and **configuration** (KelpDAO).

> [!WARN] KelpDAO: the verifier was a setting, not a law of nature
> LayerZero v2 lets each application choose its own verifier stack. On 2026-04-18 KelpDAO's rsETH was configured to accept messages verified by a **single DVN** (1 of 1). False data through that one verifier released about 116,500 rsETH — roughly 18% of supply — and the attacker posted the stolen rsETH as collateral on Aave, spreading the damage into lending; a preliminary attribution pointed to Lazarus. On 2026-04-21 Arbitrum's Security Council froze 30,765.67 ETH of the proceeds by temporarily upgrading its L1 Inbox to act as the attacker — a live demonstration of both the power of emergency councils and the neutrality debate around them. **The protocol offered multi-verifier security; the application turned it off.**

### ④ Messaging layers and USDC in 2026

Most token bridges today are built on a few general **messaging layers**, each with its own answer to "who attests?":

- **LayerZero v2**: each application (an OApp, or an OFT for tokens) sets a **Security Stack** of **Decentralized Verifier Networks** — all *required* DVNs plus a threshold of *optional* ones must attest to the message's hash ("X of Y of N"). The documented defaults use two required DVNs (for example Google Cloud and LayerZero Labs) or a "Dead DVN" placeholder that forces the app to choose. LayerZero's metadata listed V2 endpoints on about 180 mainnet chains (2026-09-27).
- **Wormhole**: **19 Guardians**; a signed message (a VAA) needs **13 of 19** signatures, with delegated Guardian subsets on some chains. The company claims $68B of all-time transfer volume and 45+ chains.
- **Chainlink CCIP**: committing and executing DONs, CCT token pools, rate limits, and an on-chain RMN contract as an emergency stop; the directory listed 78–79 mainnet chains in late September 2026. It secures the Base–Solana bridge.
- **IBC**: light-client messaging between Cosmos chains, connected to Ethereum since 2025-04-10 (IBC Eureka) — see [[appchains]].

The configuration an application chooses is the security it gets. Simplified from LayerZero's receive-side config:

```solidity
// fragment: simplified from LayerZero v2's UlnConfig
struct UlnConfig {
    uint64 confirmations;       // source blocks to wait
    uint8 requiredDVNCount;     // every one of these must verify
    uint8 optionalDVNCount;     // Y
    uint8 optionalDVNThreshold; // X of the Y optional DVNs
    address[] requiredDVNs;
    address[] optionalDVNs;
}
// KelpDAO-style (April 2026): 1 required, 0 optional -> one verifier
// Harbor plan: 2 required (independent operators) + 2 of 3 optional
```

**USDC** avoids wrapped tokens entirely. Circle's **CCTP** (now just "CCTP"; V1 is "Legacy") burns USDC on the source chain; Circle attests; the destination **mints native USDC**. There is no pool to drain and no wrapped version — you trust Circle, which you already do by holding USDC. **Fast Transfer** attests after the source chain's soft finality instead of full finality; **Hooks** let the destination run an action on arrival. CCTP listed 30 chains in September 2026 (Ethereum, Base, Arbitrum, Solana, Aptos, Stellar, Monad, HyperEVM, Plasma, Arc and more) and also carries EURC and cirBTC. On L2BEAT's interop dashboard for the 24 hours to 2026-09-27, CCTP carried $848M of $1.92B tracked volume — about 44%.

**Across** is the leading intent-based design. A user asks for a quote; a **relayer** pays the user on the destination from its own inventory within seconds; relayers are later repaid from pooled funds after a "Dataworker" proposes a bundle of fills that UMA's optimistic oracle accepts unless disputed (HubPool on Ethereum, SpokePools on each chain). Across reports more than $40B bridged across 26+ chains. The user's exposure lasts seconds; the relayers and the settlement layer carry the rest. DefiLlama lists a roughly $4.5M Across incident on 2026-07-17 attributed to a "spoofed event log"; the details were not confirmed with Across.

### ⑤ Wrapped assets and Ethereum's interop roadmap

A wrapped token is a claim on a vault plus a set of rules. Three consequences:

- **Depegs are backing failures.** When \(\beta\) falls below 1, the wrapped token trades at a discount until someone restores the backing (Wormhole's missing 120,000 wETH were replaced within a day in 2022) — or forever.
- **Same name, different asset.** USDC bridged by a third party ("USDC.e") and native USDC minted by CCTP are different claims; Binance-Peg USDT on BSC is not Tether-issued ([[other-networks]]).
- **Contagion.** Lending markets accept wrapped assets as collateral. An unbacked wrapped token posted as collateral lets an attacker borrow real assets against nothing, as the KelpDAO rsETH case showed.

Ethereum's answer to L2 fragmentation is standards and shared infrastructure rather than one official bridge:

- **ERC-7683** (Cross Chain Intents, created 2024-04-11): a common order format so any filler can serve any intent-based bridge. Still **Draft** in September 2026; erc7683.org claims 70 supporting protocols.
- **ERC-7930** (Interoperable Addresses, binary chain-specific addresses) and **ERC-7828** (Interoperable Names such as `alice.eth@ethereum`): both in **Review**.
- The **Open Intents Framework** (open-source contracts, solver and aggregator), which the Ethereum Foundation told L2s to "look into", together with the Fast Confirmation Rule (March 2026).
- The **Ethereum Interop Layer** — a proposal from the EF's account-abstraction team (2025-11-18) in which users sign once and settle cross-L2 actions from their own wallets, "not through relayers or solvers". A proposal, not EF consensus.
- Chain-native interop: ZKsync's messaging among Gateway chains (since 2025-10-06) and Polygon's Agglayer, whose pessimistic proofs ensure "a compromised chain cannot drain more than its own deposits". The OP Superchain's native interop was **not live** as of September 2026.

### ⑥ Bridging HBR, and the state of play (September 2026)

Remi's decision, with the reasoning written down:

1. **No third-party wrapper.** A wHBR minted by someone else's bridge would make every Solana holder depend on a verifier Harbor does not control.
2. **Harbor's own bridge adapter, configured by the DAO: lock on Base, burn-and-mint on Solana.** All 100M HBR already exist on Base and, after launch, no one can mint more there ([[deploy-token]]), so the Base side is a *lockbox*: the adapter holds HBR while it is away (a LayerZero OFT Adapter or a CCIP lock-release pool). HBR on Solana is a Token-2022 mint whose only mint authority is the same adapter, which mints on arrival and burns on departure (burn-and-mint). There is no third party's vault, and HBR's fixed supply on Base is never touched; the one vault left is Harbor's own lockbox, which is exactly what the verifier policy and rate limits below protect.
3. **Verifier policy.** At least two required verifiers run by independent operators plus a 2-of-3 optional set — never 1-of-1 — and any change to that configuration goes through the DAO's timelock, because configuration *is* the security.
4. **Rate limits and a pause.** A bucket of 1,000,000 HBR refilling at 250,000 HBR per hour in each direction, and a pause guardian held by the treasury multisig.
5. **Monitoring.** A bot checks the supply invariant every block and pages the team on any mismatch.
6. **For users who only want to trade**, intents: swap HBR on Base for SOL on Solana without HBR ever moving.

> [!REMI] One number that must never change
> HBR's supply on Base stays at \(10^{8}\) HBR \(= 10^{26}\) base units forever; what moves is how much of it sits in the lockbox, \(L_{\text{Base}}\). Every HBR on Solana must be backed by one locked on Base:
> \(S_{\text{Solana}} + S_{\text{in flight}} \le L_{\text{Base}}\).
> When Sam bridges 2,500 HBR, the lockbox rises by 2,500 (Base's total supply is still 100,000,000), 2,500 are in flight for a few minutes, then Solana's supply rises by 2,500. A monitor that sees Solana's supply exceed the lockbox even once has found an unbacked mint — the signature of almost every bridge hack in this lesson. Remi tests the whole flow on Base Sepolia and Solana devnet before touching mainnet ([[choosing-a-chain]]).

> [!FACT] Interoperability, as of September 2026
> - **Volume**: L2BEAT's interop dashboard tracked $1.92B and 116.9K transfers in the 24 hours to 2026-09-27; CCTP v2 was the top protocol ($848M, about 44%), and USDC the top token ($1.44B).
> - **Reach**: LayerZero V2 on about 180 chains; CCIP 78–79 mainnet chains; Wormhole 45+ chains (company claim); CCTP 30 chains.
> - **Losses**: 2026 already holds the record for the number of bridge incidents (44, $747M to 2026-09-24), driven by KelpDAO (a configuration failure) and Liquid Network (a verification bug).
> - **Standards**: ERC-7683 is still a Draft; ERC-7930 and ERC-7828 are in Review; Superchain interop is not live.

The through-line: every bridge is a verifier plus a vault or a mint authority. Ask who attests, how many independent failures an attacker needs, how much can leave before anyone notices, and whether the backing invariant is checked — and most of the $3.7B would have been visible in advance.

## @analogy
A bridge is a coat check that spans two buildings. You hand your coat to the attendant in building A and receive a ticket. In building B, a second attendant hands out a coat — or a voucher for one — to anyone holding a valid ticket. The ticket never *is* the coat; it is only as good as two things: that building A still has your coat, and that building B hands out coats only for real tickets.

Every design is a different way for B to trust the ticket. A committee of attendants stamps each ticket (lose enough stamps to a thief and fake tickets flow). The coat maker itself shreds your coat in A and sews an identical one in B (CCTP: you trust the maker, which you already did). A runner in B hands you a coat from their own rack at once and settles with building A later (intents). B waits a day to see if anyone objects to the ticket (optimistic). Or B's attendant phones A's own records office and checks the stamp against the ledger (light client).

The famous robberies map neatly: a thief who steals five of nine stamps (Ronin), a printer bug that made every blank ticket valid (Nomad), a building that accepted tickets checked by a single attendant who could be fooled (KelpDAO).

Where the analogy breaks: in a real coat check the voucher is worthless to a thief without a coat behind it, but on-chain a wrapped token *without* backing can still be sold or posted as collateral to borrow real assets before anyone notices — the damage leaks into every market that accepts the ticket.

## @misconceptions
- **“A bridge moves my tokens to the other chain.”** — Tokens never leave their chain. A bridge locks or burns on one side and mints or releases on the other; what you hold on B is a claim, as good as its backing and its verifier.
- **“A 5-of-9 multisig means nine independent parties must be hacked.”** — Only if the keys fail independently. At Ronin, according to its post-mortem, one company ran four of the nine validators and a fifth signature was reachable through a leftover allowlist.
- **“LayerZero (or any messaging layer) is secure by default.”** — The application chooses its verifier stack. KelpDAO's 1-of-1 DVN configuration, not the protocol's design, let false data release about $290M.
- **“Rollup canonical bridges are as risky as third-party bridges.”** — A canonical bridge accepts withdrawals only after fraud or validity proofs checked on L1; its main risks are the proof system and upgrade keys (the L2's stage), and its price is a slow exit.
- **“Intent-based bridges need no trust.”** — The user's exposure is short, but relayers must be repaid through a settlement layer that verifies fills — an optimistic oracle for Across — and that layer can have bugs.
- **“Bridge hacks were a 2022 problem.”** — 2022 had the largest dollar losses, but 2026 set the record for the number of bridge incidents, including KelpDAO (~$290M) and Liquid Network (~$320M).

## @takeaways
- Every bridge answers one question — who attests to chain B that something happened on chain A? — and its security is that answer's security.
- Keep the backing invariant: wrapped supply on B must never exceed what is locked on A; nearly every large hack minted unbacked tokens or released funds without a burn.
- Security is bounded by the weakest of chain A, chain B and the bridge; a \(t\)-of-\(n\) threshold is only as strong as the number of *independent* failures it requires.
- Rate limits turn "lose everything" into "lose at most \(C + rT\)"; configuration changes deserve the same timelocks as code upgrades.
- As of September 2026, CCTP dominates USDC transfers with native burn-and-mint, messaging layers leave verifier choice to apps, and Ethereum's interop standards (ERC-7683, ERC-7930) are still drafts or in review.

## @quiz
1. Sam bridges 2,500 HBR from Base to Solana through a third-party lock-and-mint bridge. What does Sam hold on Solana?
   - [ ] The same 2,500 HBR, moved across by the bridge
   - [x] A wrapped token whose value depends on the vault on Base and on the bridge's verifier and mint rules
   - [ ] A copy of HBR guaranteed by Solana's validators
   - [ ] Native HBR minted by the Harbor DAO
   > Tokens never leave Base. The Solana token is a claim on the locked HBR, as good as the backing invariant and whoever is allowed to trigger mints.
2. The Ronin bridge needed 5 of 9 signatures. With independent keys and a 5% compromise chance each, a forgery is about a 1-in-30,000 event. Why did it happen anyway?
   - [ ] Because 5 of 9 is below the BFT threshold of 2/3
   - [ ] Because the attacker broke the elliptic-curve signatures
   - [x] Because the keys were not independent: one company ran four validators and a fifth signature was reachable through the same breach
   - [ ] Because Ronin used a 1-of-1 verifier
   > The binomial estimate assumes independence. When one breach yields several keys, the real probability is closer to that of compromising one organization — about 1,500 times higher in the lesson's example.
3. What was the root cause of the KelpDAO rsETH loss in April 2026?
   - [ ] A bug in LayerZero's core contracts that affected every application
   - [x] The application's own configuration: a single 1-of-1 DVN whose false data was accepted
   - [ ] A 51% attack on Ethereum
   - [ ] Circle's CCTP attesting a fake burn
   > LayerZero v2 lets each app set its verifier stack; KelpDAO's used one DVN. The lesson: verifier configuration is part of the security and deserves timelocks and review.
4. Wrapped HBR on Solana is secured by a bridge with a strong committee. Which bound describes its security?
   - [ ] The security of the bridge committee alone
   - [ ] The security of Solana alone, since that is where the token lives
   - [ ] The sum of the security of Base, Solana and the bridge
   - [x] At most the minimum of Base's, Solana's and the bridge's security
   > A failure in any of the three — a Base reorg, a Solana failure or a bridge compromise — can break the backing. The weakest link sets the ceiling.
5. A bridge has a rate limit with capacity 1,000,000 HBR and a refill of 250,000 HBR per hour. The team needs 4 hours to notice and pause. What is the most that can leave after a total compromise?
   - [ ] 1,000,000 HBR
   - [x] 2,000,000 HBR
   - [ ] 7,000,000 HBR
   - [ ] All 100,000,000 HBR
   > \(C + rT = 1{,}000{,}000 + 250{,}000 \times 4 = 2{,}000{,}000\). The 7,000,000 figure is the 24-hour bound; without a rate limit the whole locked value is at risk.
6. In an intent-based bridge such as Across, what happens when Sam asks to move USDC from Base to Arbitrum?
   - [x] A relayer pays Sam on Arbitrum from its own inventory within seconds and is repaid later, after a bundle of fills passes an optimistic-oracle check
   - [ ] Sam's USDC is locked on Base until a 7-day challenge window ends
   - [ ] Circle burns Sam's USDC and mints new USDC on Arbitrum
   - [ ] A committee of 13 of 19 guardians signs Sam's transfer
   > Across fronts the funds and settles later through UMA's optimistic oracle. The user's exposure lasts seconds; relayers and the settlement layer carry the remaining risk.

## @further
- [L2BEAT interop](https://l2beat.com/interop/summary) — daily cross-chain volume by protocol and token, and trust assumptions per bridge.
- [LayerZero: security stack and DVNs](https://docs.layerzero.network/v2/concepts/modular-security/security-stack-dvns) — how X-of-Y-of-N verification is configured per application.
- [Circle CCTP documentation](https://developers.circle.com/cctp) — burn-and-mint for USDC, Fast Transfer and Hooks.
- [Wormhole Guardians](https://wormhole.com/docs/protocol/infrastructure/guardians/) — the 13-of-19 guardian set and how VAAs are signed.
- [ERC-7683: Cross Chain Intents](https://eips.ethereum.org/EIPS/eip-7683) — the draft order format for intent-based bridges.
- [Ethereum Foundation: the Ethereum Interop Layer](https://blog.ethereum.org/2025/11/18/eil) — a proposal for wallet-native cross-L2 actions.
- [DefiLlama hacks](https://defillama.com/hacks) — the incident database behind this lesson's bridge totals.

## @next
Every bridge in this lesson asks chain B to believe something about chain A. The strongest answer is a proof that anyone can check and nobody can fake — without revealing more than necessary. [[zk-intuition]] starts that story: how do you prove you know something without showing it?
