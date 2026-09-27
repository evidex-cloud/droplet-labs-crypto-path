---
id: appchains
prereqs: consensus-problem, data-availability, l2-landscape, parallel-evms
demo: appchains
---

# App-chains: Cosmos, Polkadot & Beyond

## @hook
Harbor could stop renting blockspace and run a chain of its own: its own validators, fee rules and upgrade schedule. That buys control and quiet — and costs security, liquidity and a great deal of operations. In September 2026 the Cosmos Hub, the original hub of the Cosmos network, halted its own chain after an attacker who had seized a neighboring chain's governance moved stolen ATOM onto it.

## @bridge
[[parallel-evms]] made one shared chain faster for everyone. [[data-availability]] showed that a rollup can post its data to a separate layer, and [[l2-landscape]] mapped the chains that settle on Ethereum. This lesson takes the opposite road — one application, one chain — and asks how separate chains can still trust each other's messages. It builds Idea ② — verification: an IBC light client checks another chain's consensus instead of trusting a middleman — and Idea ① — state: each app-chain is its own sovereign state machine.

## @intuition
Think of where a business can set up shop. A **smart contract on a shared chain** is a shop in a busy mall: cheap to open, crowds walk past (other protocols and their liquidity are one call away), but the mall's rules, opening hours and crowds are yours too — when another shop runs a frenzy sale, your customers queue as well. An **app-chain** is a building on your own land: your rules (a custom order book, gasless game moves, your own fee policy), no noisy neighbors — but you hire your own security guards, and customers must travel to reach you. **Shared security** is a building on a guarded estate: the estate's guards protect every building, and you pay rent for that service.

In blockchain terms, an app-chain gains three things:

- **Sovereignty** — its own execution rules, fee market, upgrade schedule and governance. dYdX runs its order book in validators' memory, something no smart contract can do.
- **Performance isolation** — nobody else's memecoin launch fills its blocks.
- **Value capture** — fees and MEV go to its own validators and token rather than to a host chain.

It pays three prices:

- **A security budget** — someone must stake value to make attacks expensive, and a young token rarely has much value to stake.
- **Liquidity and composability** — stablecoins, pools and users live elsewhere; everything arrives through bridges.
- **Operations** — validators to recruit, upgrades to coordinate, halts to handle at 3 a.m.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Four ways an application chain can be secured">
<text x="87" y="20" text-anchor="middle" class="fx-t-b">Own validators</text>
<text x="87" y="36" text-anchor="middle" class="fx-t-sm">Cosmos SDK, Avalanche L1</text>
<rect x="15" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="35" y="62" width="105" height="36" rx="6" class="fx-hl"/><text x="87" y="85" text-anchor="middle" class="fx-t-b">app-chain</text>
<circle cx="45" cy="130" r="9" class="fx-fill-orange"/><circle cx="75" cy="130" r="9" class="fx-fill-orange"/><circle cx="105" cy="130" r="9" class="fx-fill-orange"/><circle cx="135" cy="130" r="9" class="fx-fill-orange"/>
<text x="87" y="160" text-anchor="middle" class="fx-t-sm">its own stake</text>
<text x="87" y="176" text-anchor="middle" class="fx-t-sm">secures it</text>
<text x="262" y="20" text-anchor="middle" class="fx-t-b">Shared validators</text>
<text x="262" y="36" text-anchor="middle" class="fx-t-sm">Polkadot relay chain</text>
<rect x="190" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="200" y="62" width="60" height="30" rx="6" class="fx-hl"/><text x="230" y="82" text-anchor="middle" class="fx-t-sm">rollup A</text>
<rect x="266" y="62" width="60" height="30" rx="6" class="fx-blue"/><text x="296" y="82" text-anchor="middle" class="fx-t-sm">rollup B</text>
<rect x="205" y="112" width="115" height="30" rx="6" class="fx-btc"/><text x="262" y="132" text-anchor="middle" class="fx-t-sm">relay validators</text>
<text x="262" y="164" text-anchor="middle" class="fx-t-sm">one validator set</text>
<text x="262" y="180" text-anchor="middle" class="fx-t-sm">checks every rollup</text>
<text x="437" y="20" text-anchor="middle" class="fx-t-b">Rollup</text>
<text x="437" y="36" text-anchor="middle" class="fx-t-sm">OP Stack, Arbitrum chain</text>
<rect x="365" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="385" y="62" width="105" height="30" rx="6" class="fx-hl"/><text x="437" y="82" text-anchor="middle" class="fx-t-sm">app-rollup</text>
<rect x="385" y="120" width="105" height="30" rx="6" class="fx-ok"/><text x="437" y="140" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<line x1="437" y1="94" x2="437" y2="116" class="fx-line-ok"/>
<text x="437" y="168" text-anchor="middle" class="fx-t-sm">data + proofs on L1;</text>
<text x="437" y="184" text-anchor="middle" class="fx-t-sm">own sequencer</text>
<text x="612" y="20" text-anchor="middle" class="fx-t-b">Sovereign rollup</text>
<text x="612" y="36" text-anchor="middle" class="fx-t-sm">on Celestia</text>
<rect x="540" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="560" y="62" width="105" height="30" rx="6" class="fx-hl"/><text x="612" y="82" text-anchor="middle" class="fx-t-sm">rollup nodes</text>
<rect x="560" y="120" width="105" height="30" rx="6" class="fx-blue"/><text x="612" y="140" text-anchor="middle" class="fx-t-sm">Celestia (DA)</text>
<line x1="612" y1="94" x2="612" y2="116" class="fx-line-blue"/>
<text x="612" y="168" text-anchor="middle" class="fx-t-sm">data ordered there;</text>
<text x="612" y="184" text-anchor="middle" class="fx-t-sm">nodes judge validity</text>
<text x="350" y="232" text-anchor="middle" class="fx-t-sm">dashed box = what you must trust for the chain's state to be right</text>
</svg>
<figcaption>Figure 1 · Four ways to secure an application's own chain. From left to right the app gives up some sovereignty or pays rent in exchange for borrowing someone else's security — except the sovereign rollup, which borrows only data ordering and availability and keeps judging validity itself.</figcaption>
</figure>

Separate chains still need to talk: Harbor's players would want USDC from elsewhere, and HBR would need to reach exchanges. The Cosmos answer is **IBC**, the Inter-Blockchain Communication protocol: each chain runs a **light client** of the other — a small program that tracks the other chain's validator set and checks their signatures — so chain B can verify, by itself, that chain A really committed to a message. The messengers between chains, called **relayers**, are untrusted couriers: anyone can run one, and they can't forge anything.

> [!REMI] Harbor Chain?
> A Cosmos developer pitches Remi an idea: launch “Harbor Chain”, secured by staked HBR, with free in-game moves and IBC to the rest of Cosmos. Remi runs the numbers. If 30% of HBR's 100,000,000 supply were staked at the launch pool's illustrative $0.02, the stake is worth \(30{,}000{,}000 \times \$0.02 = \$600{,}000\). Controlling a third of it — enough to halt the chain — costs about $200,000, less than the treasury and pool it would protect. Base inherits Ethereum, where the same third costs about $39 billion. Remi keeps Harbor on Base for now and notes when an app-chain would start to make sense (part ⑥).

> [!THINK] A relayer carries Remi's 2,500 HBR packet from Harbor Chain to the Cosmos Hub. Mallory runs that relayer. Can Mallory steal or change the transfer?
> Predict before you open the answer.
> ---
> No. The Hub's light client checks that more than two-thirds of Harbor Chain's voting power signed the header, checks a Merkle proof that the packet's commitment is in Harbor Chain's state, and recomputes the commitment from the packet Mallory delivered. Any edit breaks the match. Mallory can only delay or refuse to relay — and after the packet's timeout, Harbor Chain refunds Remi. Try it in the stepper in part ②.

We'll take it in six parts:

- ① The Cosmos stack: CometBFT, the SDK and an app-chain's security budget
- ② IBC: how two chains verify each other
- ③ Interchain Security, and September 2026 on the Cosmos Hub
- ④ Polkadot: shared security as a service
- ⑤ Other routes: Avalanche L1s, app-rollups and sovereign rollups
- ⑥ Choosing: the trade-off triangle and state of play

## @mechanics

### ① The Cosmos stack: CometBFT, the SDK and an app-chain's security budget

A Cosmos app-chain has two layers joined by a narrow interface:

- **CometBFT** (a 2023 fork of Tendermint Core) is the consensus engine. Validators, weighted by stake (“voting power”), run propose → prevote → precommit rounds ([[consensus-problem]]). It stays safe and live while Byzantine voting power is **below one third**, and a committed block is **final immediately** — there are no probabilistic reorganisations to wait out.
- The **Cosmos SDK** is the application framework: modules for bank balances, staking, governance and so on, plus your own. CometBFT orders transactions and hands them to the application through ABCI, the interface between engine and app; the app executes them and returns the new app hash.

The SDK has kept moving: v0.54 (from April 2026) added Block-STM parallel execution, sustaining about 1,000 TPS where blocks used to slow or halt above about 200 TPS, plus proof-of-authority modules; v0.55.0 (July 28, 2026) added consensus-key rotation and post-quantum key types. Cosmos Labs' 2026 roadmap targets 5,000 TPS and 500 ms blocks by the end of 2026 — a target, not a measurement. Cosmos EVM, an open-sourced EVM module, is still pre-1.0 (v0.7.3, September 2026).

The part the SDK can't provide is value at stake. With equal voting power and \(n\) validators, the thresholds follow from the one-third rule (the course engine's `bftQuorum` computes them); in dollars, attacking costs a share of everything staked:

$$
\text{cost}_{\text{halt}} = \tfrac{1}{3} \cdot N_{\text{staked}} \cdot P, \qquad \text{cost}_{\text{rewrite}} = \tfrac{2}{3} \cdot N_{\text{staked}} \cdot P
$$

where \(N_{\text{staked}}\) is the number of staked tokens, \(P\) the token's price, “halt” means stopping finality (more than a third refuses to sign) and “rewrite” means finalizing anything the attacker wants (more than two-thirds sign it). With \(n = 180\) equal validators — the Cosmos Hub's maximum — that is \(f = 59\) tolerated faults, a quorum of 121 signatures, and 60 validators enough to halt.

> [!EXAMPLE] Harbor Chain versus Ethereum
> Harbor Chain with 30,000,000 HBR staked at an illustrative $0.02: \(\text{cost}_{\text{halt}} = \tfrac13 \times 30{,}000{,}000 \times \$0.02 = \$200{,}000\) and \(\text{cost}_{\text{rewrite}} = \$400{,}000\) (computed with `costToAttack`). Ethereum, 43.4M ETH staked at an illustrative $2,700: \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$39.1\text{B}\) to halt finality — about 195,000 times more. In practice an attacker would not buy HBR on the market (the launch pool holds only 5,000,000 HBR); bribing or hacking a handful of small validators is cheaper still. **An app-chain is only as secure as the value its own token can stake.**

Push the numbers yourself — and compare them with the value the chain would hold:

::demo[appchains-attack]

### ② IBC: how two chains verify each other

IBC connects chains that never trust a middleman. Each side keeps a **light client** of the other: the other chain's current validator set and a list of headers it has verified. A header commits to the chain's **app hash**, the root of a Merkle tree over its whole state ([[merkle-trees]]). To prove a fact about chain A to chain B, you show B a header signed by more than two-thirds of A's voting power and a Merkle proof that the fact sits under that header's app hash.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The life of an IBC packet from chain A to chain B and back">
<defs><marker id="appchains-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="15" width="190" height="170" rx="10" class="fx-box2"/>
<text x="110" y="36" text-anchor="middle" class="fx-t-b">Chain A (harbor-1)</text>
<rect x="30" y="48" width="160" height="28" rx="6" class="fx-hl"/><text x="110" y="67" text-anchor="middle" class="fx-t-sm">① sendPacket: escrow HBR</text>
<rect x="30" y="84" width="160" height="28" rx="6" class="fx-box"/><text x="110" y="103" text-anchor="middle" class="fx-t-sm">commitment in state</text>
<rect x="30" y="120" width="160" height="28" rx="6" class="fx-box"/><text x="110" y="139" text-anchor="middle" class="fx-t-sm">② header signed (&gt; 2/3)</text>
<text x="110" y="172" text-anchor="middle" class="fx-t-sm">⑤ ack arrives: delete it</text>
<rect x="255" y="70" width="170" height="60" rx="10" class="fx-box"/>
<text x="340" y="94" text-anchor="middle" class="fx-t-b">Relayer</text>
<text x="340" y="112" text-anchor="middle" class="fx-t-sm">untrusted courier</text>
<rect x="475" y="15" width="190" height="170" rx="10" class="fx-box2"/>
<text x="570" y="36" text-anchor="middle" class="fx-t-b">Chain B (the Hub)</text>
<rect x="490" y="48" width="160" height="28" rx="6" class="fx-box"/><text x="570" y="67" text-anchor="middle" class="fx-t-sm">③ light client: sigs ✓</text>
<rect x="490" y="84" width="160" height="28" rx="6" class="fx-box"/><text x="570" y="103" text-anchor="middle" class="fx-t-sm">Merkle proof ✓</text>
<rect x="490" y="120" width="160" height="28" rx="6" class="fx-ok"/><text x="570" y="139" text-anchor="middle" class="fx-t-sm">④ mint voucher ibc/…</text>
<text x="570" y="172" text-anchor="middle" class="fx-t-sm">write acknowledgement</text>
<line x1="205" y1="95" x2="251" y2="95" class="fx-line-hl" marker-end="url(#appchains-ah)"/>
<line x1="425" y1="95" x2="471" y2="95" class="fx-line-hl" marker-end="url(#appchains-ah)"/>
<path d="M570,190 C570,215 110,215 110,190" fill="none" class="fx-line-ok fx-dash" marker-end="url(#appchains-ah)"/>
<text x="340" y="226" text-anchor="middle" class="fx-t-sm">ack (or, after the timeout, proof of non-receipt → refund)</text>
</svg>
<figcaption>Figure 2 · One IBC transfer. Chain A commits to the packet in its state; a relayer carries the header, the packet and a Merkle proof; chain B's light client checks the signatures and the proof itself, mints a voucher and writes an acknowledgement, which returns to A. The relayer is needed for delivery, not for trust.</figcaption>
</figure>

Here is the walk-through for Remi sending 2,500 HBR from a hypothetical `harbor-1` chain to Sam on the Cosmos Hub, using the ICS-20 token-transfer application over classic IBC v1 channels. The packet commitment follows ibc-go's layout — 8-byte timeout timestamp, 8-byte timeout revision number, 8-byte timeout height, then the hash of the data — and the voucher name records the path the token took:

```ts
// IBC v1 (ibc-go) packet commitment and ICS-20 voucher denom
import { concat, numberToBytes, sha256, stringToBytes } from "viem";

const data = stringToBytes(JSON.stringify({   // keys sorted
  amount: "2500000000000000000000", denom: "ahbr", memo: "",
  receiver: "cosmos1sam…", sender: "harbor1remi…",
}));

const commitment = sha256(concat([
  numberToBytes(1790000600000000000n, { size: 8 }), // timeout ns
  numberToBytes(0n, { size: 8 }),   // timeout revision number
  numberToBytes(0n, { size: 8 }),   // timeout revision height
  sha256(data, "bytes"),            // hash of the packet data
]));
// stored on harbor-1 under the key
// commitments/ports/transfer/channels/channel-0/sequences/1

// the token Sam receives on the Hub (channel-1100 is hypothetical)
const voucher = "ibc/" + sha256(
  stringToBytes("transfer/channel-1100/ahbr"),
).slice(2).toUpperCase();
```

Step by step: ① `harbor-1`'s transfer module escrows the 2,500 HBR and stores the commitment. ② Its validators sign the next header, which commits to the new app hash. ③ A relayer submits `MsgUpdateClient` (the header and signatures) and `MsgRecvPacket` (the packet and a Merkle proof) to the Hub. ④ The Hub's light client checks the signatures and the proof, recomputes the commitment from the delivered packet, and the transfer module mints 2,500 vouchers named `ibc/277C…20BD`. ⑤ The Hub writes an acknowledgement; a relayer carries it back, and `harbor-1` deletes the commitment. If nobody delivers before the timeout, anyone can prove to `harbor-1` that the Hub never received the packet, and the escrow is refunded. The same rule names real tokens: the ATOM voucher on Osmosis, `ibc/27394FB092D2ECCD56123C74F36E4C1F926001CEADA9CA97EA622B25F41E5EB2`, is exactly the SHA-256 of `transfer/channel-0/uatom`.

::demo[appchains-ibc]

What does it cost chain B to check a header? Roughly one signature check per validator needed to pass two-thirds:

$$
C_{\text{header}} \approx m \cdot c_{\text{sig}}, \qquad m = \left\lfloor \tfrac{2n}{3} \right\rfloor + 1 \ \text{(equal power)}
$$

where \(m\) is the number of signatures that must be verified, \(n\) the number of validators on the other chain, and \(c_{\text{sig}}\) the cost of one ed25519 signature check on the verifying chain. Between Cosmos chains that is cheap: for a 180-validator chain, \(m = 121\) native ed25519 checks, well under a second of CPU. On Ethereum it is not: there is no ed25519 precompile (the signature precompiles cover secp256k1 through `ecrecover`, P-256 since Fusaka and BLS12-381 since Pectra), so 121 checks in EVM code would be prohibitively expensive. The fix is to verify a proof of the verification: an off-chain prover checks the signatures, and the Ethereum contract checks one succinct proof. SP1's Groth16-wrapped proofs cost about 270,000 gas to verify (SP1 docs) — at a quiet-day L1 fee of 0.074 gwei that is \(270{,}000 \times 0.074 = 19{,}980\) gwei, about $0.05 at an illustrative $2,700 per ETH. That is how **IBC v2 (“Eureka”)**, which drops the connection and channel handshakes so it fits gas-metered chains, went live between Ethereum and Cosmos on April 10, 2025: routing through the Cosmos Hub and using Succinct's SP1 proofs for light-client verification, with fees reported under $1.

> [!DEEP] Skipping verification and the trust period
> A light client that has been offline need not check every header in between. CometBFT's light client may jump to a new header if validators holding more than one third of the voting power it last trusted also signed the new one — at least one honest validator vouches for the jump — and more than two-thirds of the new set signed it. This only works within a **trust period** shorter than the unbonding period (21 days on the Hub): after that, validators who signed a fake history could already have withdrawn their stake, so slashing no longer deters them.

### ③ Interchain Security, and September 2026 on the Cosmos Hub

For years the Cosmos Hub tried to rent out its security. **Interchain Security** launched as Replicated Security on March 15, 2023 (Hub v9 “Lambda”): Hub validators also validated **consumer chains** such as Neutron (May 2023) and Stride (July 2023), which paid fees to ATOM stakers. Neutron left in April 2025. On February 20, 2026 Cosmos Labs announced a wind-down, citing no product-market fit; Gaia v27 blocked new consumer chains in March 2026, and **Gaia v28 (Proposal 1052, September 2026) deleted the provider module**. The Hub no longer secures anyone else's chain.

> [!WARN] September 22, 2026: an attack next door reaches the Hub
> An attacker seized admin control through Neutron's governance and moved stolen ATOM to the Cosmos Hub. Hub validators **halted the Hub at block 33,086,741** and restarted it on Gaia v28.3.0, with a patch that moved **1,227,121 ATOM** to a 4-of-6 validator recovery multisig. Cosmos Labs stated: “There was no vulnerability on the Cosmos Hub.” (Cosmos forum, September 24, 2026.)

Read that carefully. IBC worked exactly as designed: the Hub's light client correctly verified that Neutron's chain had authorized the transfers. What failed was Neutron's governance, and IBC faithfully carried its consequences. **A light client proves what the other chain decided, not that it decided well** — every chain that accepts assets over IBC inherits some governance risk from the chains it accepts them from. The Hub's response then used the same social power we met with Sui's Cetus freeze in [[move-chains]]: validators coordinating to stop the chain and move funds without the holder's key. Supporters point to stolen funds recovered within days; critics to a precedent of a hub rewriting balances by validator agreement.

The Hub's own state, as of September 27, 2026: gaia v28.3.0 on CometBFT v0.38.x with ibc-go v10.7.0; at most 180 validators; a 21-day unbonding period; no EVM. ATOM inflation floats between 7% and 10% to target 67% of supply bonded; with only about 63% bonded it sits at the 10% maximum, on a supply of about 532.9M ATOM. A tokenomics redesign is in progress, with nothing enacted. Around it, the ecosystem has thinned: Osmosis, once the Cosmos DEX hub with $1.83B locked in March 2022, holds about $11.6M, and a proposal to merge it into the Hub was rejected in April 2026; Circle is winding down USDC on Noble, the Cosmos USDC issuer chain, with legacy CCTP support ending between October 31 and December 1, 2026; and Sei switched off IBC entirely in July 2026 on its way to becoming EVM-only ([[parallel-evms]]).

### ④ Polkadot: shared security as a service

Polkadot started from the opposite premise: one validator set secures many chains. Validators on the **relay chain** check the blocks of every connected chain (parachains, which Polkadot now also calls rollups) and keep their data available, so a small chain gets the full validator set's protection without recruiting its own. **Polkadot 2.0** — three changes, all live by late 2025 — reshaped how chains rent that service:

- **Agile Coretime** replaced the slot auctions and crowdloans (canceled in March 2024). A chain buys **bulk coretime** in 28-day regions, sold as NFTs, or pays **on demand** per block. Live on Polkadot since September 19, 2024.
- **Async backing** (Polkadot, April–May 2024) cut parachain block time from 12 s to 6 s and raised execution time per block from 0.5 s to 2 s.
- **Elastic scaling** (live October 23, 2025) lets one chain use several cores at once.

$$
B = c \cdot \frac{t_{\text{exec}}}{t_{\text{block}}}
$$

where \(B\) is a chain's blockspace in seconds of execution per second of wall-clock time, \(c\) the number of cores it rents, \(t_{\text{exec}}\) the execution time allowed per block and \(t_{\text{block}}\) the block time. Before async backing, \(B = 1 \times 0.5/12 \approx 0.042\); after it, \(B = 1 \times 2/6 \approx 0.33\) — eight times more, as Polkadot's wiki says. With three cores, \(B = 3 \times 2/6 = 1.0\): a full second of execution every second, delivered as 2 s blocks.

Balances, staking and governance moved off the relay chain to **Polkadot Hub** on November 4, 2025, where 600 validators are elected as of September 2026; since January 2026 the Hub also runs smart contracts through `pallet_revive`, with an unmodified EVM (REVM) and PolkaVM, a RISC-V machine that Solidity reaches through the `resolc` compiler, both behind Ethereum's JSON-RPC.

The token changed too. **Referendum 1710** (confirmed September 14, 2025, 81.1% aye) capped DOT at 2.1 billion, replacing a fixed 120M DOT per year with stepped issuance: every two years, yearly issuance is reset to 13.14% of the headroom left under the cap (our reading of the referendum; the dated numbers below bear it out).

$$
I = 0.1314 \times \left(S_{\max} - S_{\text{step}}\right)
$$

where \(I\) is the yearly issuance until the next step, \(S_{\max} = 2{,}100\)M DOT the cap and \(S_{\text{step}}\) the supply when the step takes effect. The first step (March 14, 2026) cut emissions by about 53.6%, from 120M to about 55.7M DOT a year, which implies \(S_{\text{step}} \approx 2{,}100 - 55.7/0.1314 \approx 1{,}676\)M. That is consistent with the measured supply of about 1,705M on September 27, 2026 (\(1{,}676 + 55.7 \times 0.54 \approx 1{,}706\)M, derived here from the two dated facts). If the rule holds, the next step in 2028 gives \(0.1314 \times (2{,}100 - 1{,}787) \approx 41\)M DOT a year.

Next is **JAM**, the Join-Accumulate Machine, planned as the relay chain's successor: parachains become one “service” among many on a RISC-V virtual machine, with DOT as the native token. Its Gray Paper reached v0.8.0 on June 3, 2026; **JAM is not on mainnet as of September 2026**, and launch-date claims are unverified.

### ⑤ Other routes: Avalanche L1s, app-rollups and sovereign rollups

**Avalanche L1s.** The Etna upgrade (December 16, 2024) turned Avalanche “subnets” into **Avalanche L1s** (ACP-77): their validators no longer stake 2,000 AVAX or validate the Primary Network, and instead pay a continuous fee to the P-Chain of at least 512 nAVAX per second. Per validator and 30-day month: \(512 \times 10^{-9}\ \text{AVAX/s} \times 2{,}592{,}000\ \text{s} \approx 1.33\) AVAX. A five-validator Harbor L1 would pay about 6.6 AVAX a month in protocol fees — but its security would still rest on whatever its own validators stake, exactly as in ①. Avalanche's consensus and its September 2026 Helicon upgrade are covered in [[other-networks]].

**App-rollups on Ethereum.** An application can run its own rollup with the OP Stack or the Arbitrum stack (Orbit is now documented as “Arbitrum chains”): its own sequencer and fee rules, while data and proofs settle on Ethereum ([[l2-landscape]]). **Robinhood Chain**, built on “Arbitrum Dedicated Blockchains” for tokenized stocks, opened its mainnet to the public on July 1, 2026 and held about $2.88B by September 27; L2BEAT does not yet rate it even Stage 0 (fraud proofs limited to two whitelisted actors, and transaction filtering that can block forced transactions). **Lighter**, an app-specific ZK rollup for perpetual futures, launched in October 2025 and produces about 70% of all transactions L2BEAT tracks. **Unichain** is Uniswap's rollup, at Stage 1. The appeal is control plus Ethereum settlement; the cost is running a sequencer and, until Stage 1, asking users to trust your upgrade keys.

**Sovereign rollups on Celestia.** Celestia (mainnet beta October 31, 2023, itself built on forks of the Cosmos SDK and CometBFT) orders and stores data: 6-second blocks of up to 32 MB. A **sovereign rollup** posts its blocks there but has no settlement contract anywhere; its own nodes read the data and apply the rollup's rules, so validity — and upgrades — are decided by the rollup's community, as on an L1. As of September 2026 Celestia runs far below capacity (about 0.16% of it, 84% of that from Eclipse), with about $264M of value relying on it.

Chains also move between models. Celo left its own L1 to become an OP Stack L2 on March 26, 2025; Sei gave up Cosmos's IBC and CosmWasm for EVM-only; dYdX went the other way, from an Ethereum L2 in its v3 to its own Cosmos chain in v4 (genesis October 26, 2023, about $72.6M locked today); Hyperliquid built an L1 around its exchange ([[hyperliquid]]).

### ⑥ Choosing: the trade-off triangle and state of play

<figure>
<svg viewBox="0 0 640 290" role="img" aria-label="The app-chain trade-off triangle with deployment options placed">
<polygon points="320,30 80,250 560,250" class="fx-box2"/>
<text x="320" y="20" text-anchor="middle" class="fx-t-b">Sovereignty</text>
<text x="70" y="272" text-anchor="middle" class="fx-t-b">Shared security</text>
<text x="630" y="272" text-anchor="end" class="fx-t-b">Liquidity and composability</text>
<circle cx="320" cy="72" r="7" class="fx-fill-orange"/><text x="332" y="76" class="fx-t">Cosmos app-chain</text>
<circle cx="300" cy="96" r="7" class="fx-fill-orange"/><text x="312" y="100" class="fx-t">Avalanche L1</text>
<circle cx="230" cy="150" r="7" class="fx-fill-blue"/><text x="242" y="154" class="fx-t">sovereign rollup</text>
<circle cx="180" cy="190" r="7" class="fx-fill-blue"/><text x="192" y="194" class="fx-t">Polkadot rollup</text>
<circle cx="350" cy="205" r="7" class="fx-fill-green"/><text x="362" y="209" class="fx-t">app-rollup on Ethereum</text>
<circle cx="330" cy="238" r="7" class="fx-fill-green"/><text x="342" y="242" class="fx-t">contract on Base</text>
</svg>
<figcaption>Figure 3 · The trade-off triangle (a qualitative picture, not a measurement). Moving toward sovereignty means giving up borrowed security, easy liquidity, or both. A contract on Base sits between shared security and liquidity with almost no sovereignty; a Cosmos app-chain sits at the sovereignty corner and must earn the other two.</figcaption>
</figure>

No design reaches all three corners. The practical questions are the ones the decision tool at the end of this lesson asks: Does the app need custom execution or fee rules that a contract can't have? Does it need same-block composability with Ethereum DeFi? How much load, and how noisy are the neighbors? Can the team run infrastructure around the clock? Must it control who may transact? And is there enough value to stake — compared with the value the chain will hold?

> [!FACT] App-chain ecosystems, as of September 27, 2026
> - **Cosmos:** the chain registry lists 226 mainnet chains as live; Cosmos Labs (renamed from Interchain Labs on September 4, 2025) maintains the stack. dYdX Chain holds about $72.6M, Osmosis about $11.6M, the Cosmos Hub about $0.2M in DeFi. On August 24, 2026 a Cosmos EVM bug at Nesa was exploited for about $50M, exiting through a bridge to Ethereum.
> - **Polkadot:** DOT capped at 2.1B with about 1.705B issued; JAM not on mainnet; the largest DeFi app, Hydration, holds about $59.5M; the Hyperbridge link to Ethereum lost about $2.5M to a proof-verification bug in April 2026 (1B DOT minted on the Ethereum side).
> - **Avalanche:** Avalanche L1 validators pay about 1.33 AVAX a month; the Helicon upgrade (September 22, 2026) shortened the minimum Primary Network staking period to 48 hours.
> - **Ethereum app-rollups:** Robinhood Chain (about $2.88B), Lighter (about $1.41B) and Unichain are the leading app-specific L2s by value or activity.

The balanced picture: app-chains are the right tool when an application needs rules a shared chain can't offer — an in-memory order book, a regulated venue with its own sequencer — and has the users and value to secure them. For most applications, including Harbor today, the costs dominate: a thin security budget, liquidity that must be bridged in, and the burden of running a chain. The recent trend runs in both directions — Celo and Sei moved toward Ethereum and the EVM, while exchanges moved onto their own chains — which is itself evidence that the answer depends on the application, not on fashion.

## @analogy
Picture a street of shops versus a private island. A contract on a shared chain is a shop on a busy high street: the council sets the rules, keeps the streets safe and lets customers walk from shop to shop without showing a passport — but when the shop next door holds a riot of a sale, your doorway is blocked too. An app-chain is a private island: you write its laws, schedule its ferries and keep its beaches quiet. You also pay for its coastguard, and every visitor must take a ferry — a bridge — to reach you.

IBC is the diplomatic mail between islands. Each island keeps a register of the other island's official seals (the light client). A courier, who might be anyone and might be a crook, carries sealed letters; the receiving island checks the seals against its register and the letter against a certified copy of the sender's records. A crooked courier can lose the letter, never forge it. Polkadot is a federation that shares one coastguard among all its islands and charges each one rent for patrol hours (coretime).

Where the analogy breaks: real islands can't be halted and rewound, but chains can — the Cosmos Hub's validators did exactly that in September 2026. And the diplomatic mail proves only that a letter truly came from the other island's government, not that the government was lawful: when Neutron's governance was captured, IBC delivered the thief's letters faithfully.

## @misconceptions
- **“An app-chain is more secure because nobody else runs on it.”** — Isolation protects against noisy neighbors, not attackers. Security comes from stake: a chain secured by $600,000 of its own token can be halted for about $200,000.
- **“IBC relayers are trusted bridge operators.”** — Relayers are untrusted couriers. The receiving chain's light client checks signatures and Merkle proofs itself; a relayer can delay or refuse, and timeouts refund the sender.
- **“IBC only connects Cosmos chains.”** — Since April 10, 2025, IBC v2 (“Eureka”) connects Ethereum and Cosmos, routing through the Cosmos Hub and using SP1 zero-knowledge proofs for light-client verification.
- **“The Cosmos Hub secures consumer chains with Interchain Security.”** — Not any more: new consumer chains were blocked in March 2026 and Gaia v28 (September 2026) deleted the provider module.
- **“Polkadot chains win slots in auctions and crowdloans.”** — Agile Coretime replaced auctions and crowdloans; chains buy coretime in 28-day regions or on demand, and elastic scaling lets one chain use several cores.
- **“A sovereign rollup inherits its DA layer's security for everything.”** — Celestia orders and stores the data; which state is valid is decided by the rollup's own nodes, with no settlement contract to enforce it.

## @takeaways
- An app-chain trades borrowed security and easy liquidity for sovereignty, performance isolation and value capture — the trade-off triangle has no design at all three corners.
- CometBFT gives instant finality and tolerates less than one third Byzantine power, but the dollar security of a Cosmos chain is a third of its own staked value: $200,000 to halt a Harbor Chain with $600,000 staked.
- IBC connects chains through light clients and untrusted relayers: a header signed by more than two-thirds, a Merkle proof and a recomputed commitment; relayers can delay, never forge.
- The Cosmos Hub ended Interchain Security in 2026, and in September 2026 halted and patched itself after an attack via Neutron's governance — light clients prove what a chain decided, not that it decided well.
- Polkadot rents shared security through coretime (with DOT now capped at 2.1B), Avalanche L1s pay per-validator fees, app-rollups settle on Ethereum, and sovereign rollups borrow only data from Celestia.

## @quiz
1. Before chain B accepts an IBC packet from chain A, what does B's light client check?
   - [ ] That the relayer who delivered it is on an approved list
   - [ ] That a multisig of bridge operators signed the packet
   - [x] That more than two-thirds of A's voting power signed the header, and that a Merkle proof places the packet's commitment in A's state
   - [ ] That A's validators are also validators on B
   > B trusts only A's consensus, checked by its own light client: signatures on the header, a Merkle proof against the header's app hash, and a commitment recomputed from the packet actually delivered.
2. Mallory runs the only relayer between two chains and wants to hurt a transfer. What is the worst Mallory can do?
   - [x] Delay or refuse to relay it until it times out, after which the sender is refunded
   - [ ] Change the recipient address inside the packet
   - [ ] Mint extra vouchers on the receiving chain
   - [ ] Deliver the packet twice to double the amount
   > Any edit breaks the commitment match, and packets carry sequence numbers, so replays fail. Relayers are needed for delivery, not trust — and anyone else can start a relayer.
3. A “Harbor Chain” is secured by 30,000,000 staked HBR at an illustrative $0.02. Roughly what does it cost to halt its finality?
   - [ ] $600,000
   - [ ] $400,000
   - [ ] $39 billion
   - [x] $200,000
   > Halting needs more than a third of the stake: \(\tfrac13 \times 30{,}000{,}000 \times \$0.02 = \$200{,}000\). $400,000 is two-thirds (enough to finalize anything); $600,000 is all of it; $39 billion is the cost for Ethereum.
4. What happened on the Cosmos Hub in September 2026?
   - [ ] A bug in the Hub's IBC code let an attacker mint ATOM
   - [x] After an attacker seized Neutron's governance and moved stolen ATOM to the Hub, validators halted the Hub at block 33,086,741, restarted on Gaia v28.3.0 and moved 1,227,121 ATOM to a 4-of-6 recovery multisig
   - [ ] Interchain Security slashed the Hub's validators for a double sign on Neutron
   - [ ] The Hub merged with Osmosis after a governance vote
   > Cosmos Labs said there was no vulnerability on the Hub; the attack came through Neutron's governance, and IBC carried its consequences. The recovery was a validator-coordinated halt and patch, and Interchain Security had already been removed.
5. What did Polkadot's Agile Coretime replace?
   - [x] Parachain slot auctions and crowdloans — chains now buy bulk coretime in 28-day regions or pay on demand per block
   - [ ] The relay chain's validators, which were replaced by JAM
   - [ ] DOT staking, which moved to coretime NFTs
   - [ ] Async backing, which was rolled back
   > Coretime turned multi-year slot leases won in auctions into a market for execution time. Async backing and elastic scaling are separate Polkadot 2.0 changes, and JAM is not on mainnet.
6. A game launches a sovereign rollup that posts its blocks to Celestia. Who decides which state of the game chain is valid?
   - [ ] Celestia's validators, who execute the rollup's transactions
   - [ ] A settlement contract on Ethereum
   - [x] The rollup's own nodes, applying its rules to the data ordered on Celestia
   - [ ] Whoever runs the sequencer, with no way to check
   > Celestia provides ordering and data availability only. With no settlement contract, validity — and upgrades — are decided by the rollup's own nodes and community, much as on an L1; anyone can check because the data is available.

## @further
- [IBC documentation (Cosmos)](https://docs.cosmos.network/ibc/) — light clients, packets, acknowledgements and IBC v2.
- [CometBFT on GitHub](https://github.com/cometbft/cometbft) — the consensus engine behind Cosmos app-chains, with its light-client specification.
- [Cosmos forum: the September 2026 Hub incident](https://forum.cosmos.network/t/17364) — the halt, the patch and the recovery multisig in the maintainers' words.
- [Polkadot wiki: Polkadot 2.0](https://wiki.polkadot.com/learn/learn-polkadot-2/) — async backing, Agile Coretime and elastic scaling.
- [Polkadot referendum 1710](https://polkadot.subsquare.io/referenda/1710) — the vote that capped DOT at 2.1 billion.
- [ACP-77: Reinventing Subnets](https://github.com/avalanche-foundation/ACPs/blob/main/ACPs/77-reinventing-subnets/README.md) — how Avalanche subnets became L1s with a continuous validator fee.
- [Celestia: mainnet is live](https://blog.celestia.org/celestia-mainnet-is-live/) — the data-availability chain behind sovereign rollups.

## @next
This stage compared designs; the next one tours the networks that won real users with them. The first is older than Ethereum: the XRP Ledger, running since 2012, with no mining and no staking — each server chooses which validators to listen to. How can that ever reach agreement? [[xrp-ledger]] opens the tour.
