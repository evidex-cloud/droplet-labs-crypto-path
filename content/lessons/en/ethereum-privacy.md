---
id: ethereum-privacy
prereqs: zcash, commitments, merkle-trees, signatures, account-abstraction
demo: ethereum-privacy
---

# Privacy on Ethereum: Privacy Pools, Stealth Addresses & Aztec

## @hook
Ethereum was built transparent, so its privacy comes as add-ons. A mixer breaks the link between a deposit and a withdrawal. Privacy pools add a way to prove your money is clean. Stealth addresses give every payment a fresh address that only the receiver can find. Aztec builds a whole private layer 2. What does each one hide, what does it still leak, and what is actually live in 2026?

## @bridge
[[zcash]] built a shielded pool into the base layer: notes as commitments in a Merkle tree, spent by publishing nullifiers. Ethereum's base layer has nothing like it, so the same idea moves into **smart contracts** (Tornado Cash, Privacy Pools, Railgun) and into **wallets**, where a little elliptic-curve arithmetic from [[signatures]] produces stealth addresses. This lesson builds Idea ③ — ownership: keeping control of what you own *and* of who can see it — and shows how much of that control the account model gives away by default.

## @intuition
Privacy on a transparent chain splits into two separate jobs.

**Job 1: break the link between sender and receiver.** The oldest tool is a **mixer**. Picture a coat check where every guest hands in an identical black coat and receives a claim ticket. Later, anyone holding a valid ticket can collect *a* black coat, and nobody can tell whose coat it was. On Ethereum the coat is a fixed amount of ETH (say 1 ETH), the claim ticket is a secret note, and the attendant is a contract that checks a zero-knowledge proof instead of a paper ticket. The crowd of depositors is the anonymity set of [[privacy-problem]].

**Job 2: let someone receive money without revealing who they are.** If Sam posts one address on a website, every payment to it — and everything Sam does with the money later — is linked. A **stealth address** — think "one-time address" — fixes that. Sam publishes a *recipe* instead of an address. Each payer uses the recipe to cook a brand-new address that nobody has seen before, and only Sam can recognize it and spend from it.

> [!REMI] Remi pays Sam's stealth address
> Sam publishes a stealth meta-address built from two teaching keys (a spending key and a viewing key — teaching keys, public, never fund them). When Remi sends Sam another **0.005 ETH** thank-you, Remi's wallet derives the one-time address `0x8e01…1401` and posts a small announcement with view tag `0x42`. On chain it looks like Remi paying an unknown new address. Sam's wallet scans the announcements, spots the tag, recognizes the payment and derives the private key for `0x8e01…1401`. Mallory, reading the same chain, sees Remi pay *someone*.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="A fixed-denomination mixer: deposits add commitments to a Merkle tree; a withdrawal proves membership and reveals only a nullifier hash">
<defs><marker id="ethereum-privacy-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="152" height="34" rx="8" class="fx-hl"/><text x="86" y="42" text-anchor="middle" class="fx-t-b">Sam · 0x427a…9081</text>
<rect x="10" y="70" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="92" text-anchor="middle" class="fx-t">depositor 2</text>
<rect x="10" y="120" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="142" text-anchor="middle" class="fx-t">depositor 3</text>
<rect x="10" y="170" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="192" text-anchor="middle" class="fx-t">… depositor n</text>
<line x1="162" y1="37" x2="246" y2="92" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="87" x2="246" y2="104" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="137" x2="246" y2="116" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="187" x2="246" y2="128" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/>
<text x="190" y="226" text-anchor="middle" class="fx-t-sm">each: 1 ETH + commitment</text><text x="190" y="240" text-anchor="middle" class="fx-t-sm">H(nullifier ‖ secret)</text>
<rect x="250" y="60" width="180" height="104" rx="10" class="fx-box2"/><text x="340" y="84" text-anchor="middle" class="fx-t-b">mixer contract</text><text x="340" y="104" text-anchor="middle" class="fx-t-sm">Merkle tree of commitments</text><text x="340" y="120" text-anchor="middle" class="fx-t-sm">(depth 20: 1,048,576 leaves)</text><text x="340" y="140" text-anchor="middle" class="fx-t-sm">set of used nullifier hashes</text>
<rect x="490" y="30" width="170" height="44" rx="8" class="fx-box"/><text x="575" y="49" text-anchor="middle" class="fx-t-b">relayer</text><text x="575" y="65" text-anchor="middle" class="fx-t-sm">submits, pays gas, takes a fee</text>
<rect x="490" y="150" width="170" height="44" rx="8" class="fx-ok"/><text x="575" y="169" text-anchor="middle" class="fx-t-b">fresh address B</text><text x="575" y="185" text-anchor="middle" class="fx-t-sm">receives 1 ETH − fee</text>
<line x1="490" y1="62" x2="433" y2="88" class="fx-line-hl" marker-end="url(#ethereum-privacy-ah)"/><text x="470" y="100" class="fx-t-hl">π, root, H(nullifier), B</text>
<line x1="430" y1="140" x2="487" y2="166" class="fx-line-ok" marker-end="url(#ethereum-privacy-ah)"/>
<text x="340" y="196" text-anchor="middle" class="fx-t-bad">which leaf? any of them</text>
</svg>
<figcaption>Figure 1 · A fixed-denomination mixer. Deposits are public (Sam's address is visible going in) but each adds only a commitment. A withdrawal proves "I know the secret behind *some* leaf" and reveals the hash of that leaf's nullifier, so the same deposit cannot be withdrawn twice. A relayer pays the gas, so the fresh address B needs no funding from Sam.</figcaption>
</figure>

> [!THINK] A boat arrives at one of Sam's stealth addresses, which holds no ETH. To move the boat, the address needs gas. What goes wrong if Sam simply sends 0.001 ETH to it from the main wallet?
> Predict before you open the answer.
> ---
> The funding transaction links the stealth address straight back to `0x427a…9081` — exactly the "who paid the first gas?" heuristic from [[privacy-problem]]. The stealth address stays private only if its gas comes from somewhere unlinkable: a paymaster that sponsors the transaction ([[account-abstraction]]), a relayer, or ETH that arrived with the payment itself.

We'll take it in five parts:

- ① Mixers: how Tornado Cash works
- ② Privacy Pools and Railgun: privacy with a way to prove you are clean
- ③ Stealth addresses: ERC-5564 and ERC-6538, byte by byte
- ④ Private layer 2s: Aztec and others
- ⑤ The roadmap and the state of play (September 2026)

## @mechanics

### ① Mixers: how Tornado Cash works

Tornado Cash, released in December 2019, runs one contract per fixed amount (pools of 0.1, 1, 10 and 100 ETH, among others). Its mechanism is the Zcash note idea stripped to the minimum:

**Deposit.** The user's wallet picks two random values, a `nullifier` and a `secret`, keeps them as a private note, and sends the fixed amount together with

$$
\text{commitment} = H(\text{nullifier} \,\|\, \text{secret}), \qquad \text{nullifierHash} = H(\text{nullifier})
$$

where \(H\) is a hash (Tornado used a Pedersen hash for the commitment and MiMC inside its Merkle tree), \(\|\) is concatenation, and only the commitment is sent at deposit time. The contract inserts the commitment as a leaf of a Merkle tree of depth 20, room for \(2^{20} = 1{,}048{,}576\) deposits.

**Withdraw.** Later — ideally much later — the user submits a zk-SNARK (about 28,000 constraints) proving: *I know a `nullifier` and `secret` whose commitment is a leaf of the tree with this recent root, and this `nullifierHash` is the hash of that `nullifier`.* The public inputs also include the recipient address, a relayer address and the relayer's fee. They are bound into the proof, so a relayer who sees it cannot swap in its own address. The contract checks the proof, checks that the `nullifierHash` has never been used, records it, and pays out.

The contract never learns *which* leaf. The `nullifierHash` plays exactly the role of Zcash's nullifier: one per deposit, unforgeable without the note, unlinkable to the commitment. Fixed denominations make every withdrawal look the same, which defeats amount matching. **Relayers** solve the gas problem: the fresh recipient needs no ETH, because the relayer submits the transaction and takes its fee out of the withdrawal.

> [!EXAMPLE] Counting the crowd
> A withdrawal hides among all deposits in the tree at that moment. With 100 deposits the anonymity set gives \(\log_2 100 = 6.64\) bits; with 10,000, 13.29 bits. But timing still leaks: if Sam deposits and withdraws while only 15 deposits exist, the set is 15 — 3.91 bits — whatever the contract's lifetime total. Measurements on Ethereum found that simple heuristics (address reuse, gas prices, timing) cut Tornado's anonymity sets by 27% on average.

::demo[ethereum-privacy-mixer]

A mixer serves anyone. On August 8, 2022 the US Treasury sanctioned Tornado Cash, saying it had laundered "over $7 billion", including hacked funds; OFAC's designation cut daily deposits by more than 80%. A court later ruled that immutable contracts could not be sanctioned as property, and Treasury delisted Tornado Cash on March 21, 2025 — the legal story, including the prosecution of its developers, is in [[privacy-law]]. As of September 27, 2026 Tornado Cash still held about $788M (DefiLlama), and exploiters still use it.

### ② Privacy Pools and Railgun: privacy with a way to prove you are clean

A mixer's weakness is also its political problem: honest users and thieves share one anonymity set. **Privacy Pools**, proposed in a September 2023 paper by Vitalik Buterin, Jacob Illum (Chainalysis), Matthias Nadler, Fabian Schär and Ameen Soleimani, lets a user prove something extra: *my deposit belongs to a set of deposits I choose to be associated with.*

- An **Association Set Provider** (ASP) publishes approved sets of deposit labels — for example, all deposits except those traced to known hacks.
- A withdrawal proves membership in **two** Merkle trees: the pool's tree of all deposits, and the ASP's approved subset.
- A depositor who is not approved can **ragequit**: withdraw publicly, back to the original address, giving up privacy but not the money.

0xbow launched Privacy Pools on Ethereum mainnet on March 31, 2025. It is small: about $6M of volume and 1,500+ users by November 2025, and about $9.3M of deposits on September 27, 2026 (DefiLlama).

**Railgun** is a shielded-balance system in a contract, on Ethereum, BSC, Polygon and Arbitrum: users hold private ERC-20 balances and can transfer or use DeFi from inside it. Its **Private Proofs of Innocence** check that new deposits do not come from addresses on lists maintained by Elliptic, ScamSniffer, SlowMist, the Chainalysis sanctions oracle and others; in February 2025 this blocked the zkLend exploiter from laundering through it. Vitalik moved about 100 ETH (April 2024) and 80 ETH (May 2024) into Railgun. Its deposits were about $98M on September 27, 2026 (DefiLlama). Both designs are forms of **selective disclosure**, weighed against the law in [[privacy-law]].

### ③ Stealth addresses: ERC-5564 and ERC-6538, byte by byte

Stealth addresses hide the *receiver*. Both standards are **Final**: ERC-5564 (the scheme) and ERC-6538 (a registry for meta-addresses).

**Setup.** Sam picks two private keys, a spending key \(k_{\text{spend}}\) and a viewing key \(k_{\text{view}}\), and publishes the two public keys \(K_{\text{spend}} = k_{\text{spend}} G\) and \(K_{\text{view}} = k_{\text{view}} G\) as a **stealth meta-address**, `st:eth:0x` followed by 33 + 33 compressed bytes, registered once with `registerKeys(uint256 schemeId, bytes stealthMetaAddress)` (selector `0x042c7aa3`).

**Sending.** For every payment the sender picks a fresh ephemeral key \(r\) and computes

$$
\begin{aligned}
R &= r\,G, \qquad S = r\,K_{\text{view}}, \qquad s_h = \text{keccak256}(S) \\
P_{\text{stealth}} &= K_{\text{spend}} + s_h\,G
\end{aligned}
$$

where \(G\) is the secp256k1 generator, \(R\) the public ephemeral key, \(S\) a shared secret point that only sender and recipient can compute, \(s_h\) its hash read as a number, and \(P_{\text{stealth}}\) the one-time public key. The stealth address is the last 20 bytes of \(\text{keccak256}(P_{\text{stealth}})\), as for any address ([[wallets-keys]]). The **view tag** is the first byte of \(s_h\).

**Receiving.** Sam computes the same shared secret from the other side, \(k_{\text{view}} R = k_{\text{view}} r\, G = r\, K_{\text{view}} = S\), and the private key of the stealth address:

$$
p_{\text{stealth}} = k_{\text{spend}} + s_h \pmod{n}
$$

where \(n\) is the order of the secp256k1 group. Indeed \(p_{\text{stealth}} G = K_{\text{spend}} + s_h G = P_{\text{stealth}}\). Someone who knows only \(k_{\text{view}}\) and \(K_{\text{spend}}\) — a scanning service — can *detect* the payment but cannot spend it.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Stealth address derivation: Sam's two keys, Remi's ephemeral key and shared secret, and Sam's recovery of the one-time key">
<defs><marker id="ethereum-privacy-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="24" class="fx-t-b">Sam, once</text>
<rect x="16" y="34" width="200" height="54" rx="8" class="fx-hl"/><text x="116" y="55" text-anchor="middle" class="fx-t">k_spend → K_spend</text><text x="116" y="75" text-anchor="middle" class="fx-t">k_view → K_view</text>
<line x1="216" y1="61" x2="266" y2="61" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="270" y="40" width="190" height="42" rx="8" class="fx-box2"/><text x="365" y="58" text-anchor="middle" class="fx-t-b">meta-address</text><text x="365" y="74" text-anchor="middle" class="fx-t-sm">registry (ERC-6538)</text>
<text x="16" y="120" class="fx-t-b">Remi, per payment</text>
<rect x="16" y="130" width="200" height="54" rx="8" class="fx-box2"/><text x="116" y="151" text-anchor="middle" class="fx-t">pick r, R = r·G</text><text x="116" y="171" text-anchor="middle" class="fx-t">S = r·K_view</text>
<line x1="216" y1="157" x2="266" y2="157" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="270" y="130" width="190" height="54" rx="8" class="fx-box2"/><text x="365" y="151" text-anchor="middle" class="fx-t">s_h = keccak256(S)</text><text x="365" y="171" text-anchor="middle" class="fx-t-sm">view tag = first byte (0x42)</text>
<line x1="460" y1="157" x2="496" y2="157" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="500" y="124" width="166" height="66" rx="8" class="fx-ok"/><text x="583" y="145" text-anchor="middle" class="fx-t">K_spend + s_h·G</text><text x="583" y="163" text-anchor="middle" class="fx-t-b">0x8e01…1401</text><text x="583" y="180" text-anchor="middle" class="fx-t-sm">gets 0.005 ETH</text>
<line x1="365" y1="82" x2="365" y2="127" class="fx-line-muted fx-dash" marker-end="url(#ethereum-privacy-ah2)"/><text x="372" y="110" class="fx-t-sm">reads K_spend, K_view</text>
<text x="16" y="222" class="fx-t-b">Sam, scanning</text>
<rect x="16" y="232" width="200" height="40" rx="8" class="fx-hl"/><text x="116" y="257" text-anchor="middle" class="fx-t">S = k_view·R (same S)</text>
<line x1="216" y1="252" x2="496" y2="252" class="fx-line-ok" marker-end="url(#ethereum-privacy-ah2)"/><text x="356" y="244" text-anchor="middle" class="fx-t-ok">tag matches → key = k_spend + s_h</text>
<rect x="500" y="232" width="166" height="40" rx="8" class="fx-ok"/><text x="583" y="257" text-anchor="middle" class="fx-t">spends from 0x8e01…</text>
<line x1="190" y1="184" x2="190" y2="229" class="fx-line-muted fx-dash" marker-end="url(#ethereum-privacy-ah2)"/><text x="198" y="210" class="fx-t-sm">R and tag, via the Announcement event</text>
</svg>
<figcaption>Figure 2 · Stealth-address derivation. Remi combines a fresh ephemeral key with Sam's viewing key to get a secret point \(S\) that Sam can recompute from \(R\). The one-time address depends on \(S\), so it is new for every payment; the view tag lets Sam skip 255 of every 256 strangers' announcements after one hash.</figcaption>
</figure>

**Announcing.** The sender tells the world "there is a payment for *someone*" by calling `announce(uint256 schemeId, address stealthAddress, bytes ephemeralPubKey, bytes metadata)` (selector `0x4d1f9583`) on a singleton announcer contract. It emits

```solidity
// fragment (topic0 = 0x5f0eab80…f0f4e7)
event Announcement(
    uint256 indexed schemeId,        // 1 = secp256k1 with view tags
    address indexed stealthAddress,
    address indexed caller,
    bytes ephemeralPubKey,           // R, 33 bytes
    bytes metadata                   // first byte = view tag
);
```

Recipients scan every announcement: one elliptic-curve multiplication \(k_{\text{view}} R\) and one hash each. If the first byte of the hash differs from the view tag — which happens for 255 of every 256 strangers — they stop. Only matches get the full derivation, so with \(N\) announcements the expected number of full derivations is about \(N/256\) plus the payments that are really yours.

> [!EXAMPLE] Sam's stealth payment, computed
> Sam's keys are `demoKey("crypto-path:sam-spend")` and `demoKey("crypto-path:sam-view")`; the meta-address begins `st:eth:0x03932968…` (66 bytes of keys). Remi's ephemeral key `demoKey("crypto-path:remi-ephemeral-1")` gives \(R =\) `0x027d25…7761e8` and \(s_h =\) `0x428c96ee…c2a95feb`, so the view tag is `0x42` and the stealth address is `0x8e01fbB1b5D5ca156aF064D40616aD26de7C1401`. Sam's scan recovers \(p_{\text{stealth}} =\) `0x437406…b9643f`, and its address matches. A second payment with a new \(r\) lands at `0x62f2…F05b` — nothing links the two.

**What stealth addresses do not hide.** The sender is public (the `caller` field even names Remi), and so are amounts. Gas funding is the classic leak (the THINK above). And users deanonymize themselves by consolidating: a 2023 study managed to identify the recipients of 48.5% of Umbra stealth payments on Ethereum, and 25.8–65.7% on L2s. Adoption is growing but modest: Fluidkey, one wallet built on the scheme, says it has 28,000+ users and $900M+ of volume (company figures, September 2026). The main demo below walks through all seven steps with real keys.

### ④ Private layer 2s: Aztec and others

A mixer or a stealth address hides one hop. A private **rollup** tries to hide whole applications. **Aztec** is the best-known attempt: a ZK rollup ([[zk-rollups]]) whose state is made of Zcash-style notes and nullifiers, where users execute private functions *on their own device*, prove the execution client-side, and send only the proof and the new commitments to the network; public functions run on the network as in any rollup.

Its history is a lesson in how hard this is:

- **Aztec Connect**, an earlier private bridge to DeFi, closed to deposits on March 21, 2023.
- The **Ignition Chain** (decentralized sequencing) launched on mainnet on November 19, 2025; the AZTEC token sale in December 2025 reportedly raised 19,476 ETH from 16,741 participants.
- The **Alpha Network** (March 31, 2026) is "a fully feature-complete, privacy-first network", which the team also calls "an early version of the network with known vulnerabilities". Alpha V5 (July 21, 2026) halved client proving time to about 2.5 s.

> [!WARN] A soundness bug in Aztec Alpha V5 (August 2026)
> Found on July 27 and disclosed on August 7, 2026: an attacker could "construct a proof that passes verification for a transaction the network should reject". The team "cannot determine whether anyone exploited the flaw", told users to treat V5 funds "as exposed", and planned the fix for V6 later in 2026. Like Zcash's Orchard bug, it shows why young proving systems deserve caution: in a private system, a broken proof can hide its own damage.

Other designs take different trade-offs: **INTMAX**, a Plasma-style L2 that keeps most data with users (a "mainnet" was announced in June 2025, per its sponsors); **ZKsync Prividium**, permissioned private chains for institutions (its permissioning engine was open-sourced in September 2026); and **ERC-7984**, a draft standard for confidential fungible tokens from OpenZeppelin and Zama, where balances are encrypted rather than hidden in notes — the subject of [[confidential-compute]].

### ⑤ The roadmap and the state of play (September 2026)

In April 2025 Vitalik posted "a maximally simple L1 privacy roadmap": privacy pools built into ordinary wallets, **one address per application** by default (so your DeFi, your gaming and your donations do not share an address), FOCIL to make censorship of privacy transactions harder, private reads from RPC nodes (first with TEEs, later with private information retrieval), and mixnets for the network layer. The Ethereum Foundation renamed its research team **Privacy Stewards of Ethereum** in September 2025, and in October 2025 announced a 47-person privacy cluster and **Kohaku**, a privacy wallet toolkit. Kohaku's repository bundles Privacy Pools and Tornado libraries, Railgun (under maintenance), a Helios light-client provider and a post-quantum ERC-4337 account — and warns "UNAUDITED CODE".

| Tool | Hides | Status (as of Sept 2026) |
|---|---|---|
| Tornado Cash | deposit → withdrawal link | live; about $788M deposited; delisted by OFAC in March 2025 |
| Privacy Pools (0xbow) | the link, with association sets | live since March 31, 2025; about $9.3M |
| Railgun | balances and transfers, with proofs of innocence | live on four chains; about $98M |
| ERC-5564 / ERC-6538 | the receiver | Final standards; wallet support growing |
| Aztec | private execution on an L2 | Alpha network; open V5 soundness bug, fix planned for V6 |
| ERC-7984 | token amounts (encrypted) | Draft |

(Deposit figures: DefiLlama, September 27, 2026.)

**The pattern to remember:** every tool hides one thing and leaves edges — the deposit, the funding, the timing, the sender — that the user must also handle. Privacy on Ethereum today is something you *assemble*, and the Foundation's roadmap is about making that assembly the wallet's job instead of the user's.

## @analogy
Think of a busy city post office. The **mixer** is its wall of identical lockers: hundreds of people each drop a sealed 1-ETH envelope into a slot, keeping a claim code. Later anyone with a valid code can collect one envelope from a separate hatch — or send a courier to collect it — and the clerk, who checks codes against a list of used ones, never knows which slot it came from. **Privacy Pools** adds a notice on the wall: "codes from this list of slots are fine"; you may prove your code is on the list without saying which slot is yours.

The **stealth address** is a different service. Sam registers a public "lock recipe" at the post office. A sender uses it to have a brand-new mailbox built that only Sam's key can open, puts the letter inside, and pins a flyer with a colored corner on the public board: "new box built, ephemeral code R". Sam walks past the board each day, glances at the corners, and only stops at flyers in Sam's color.

Where it breaks: at a real post office, nobody writes down who walked in carrying the envelope — on Ethereum every deposit's sender is public, and so is the name of whoever pinned the flyer. And a real mailbox needs no fuel; a stealth address needs gas to move anything, and paying for that gas from your known address is like leaving your house key taped to the new box.

## @misconceptions
- **"Stealth addresses hide the sender and the amount."** — They hide only the link to the receiver. The sender's address and the amount are public, and the announcement even records the caller.
- **"Tornado Cash is still sanctioned."** — Treasury delisted it on March 21, 2025, after the Fifth Circuit's *Van Loon* ruling. The criminal case against a developer is a separate matter ([[privacy-law]]).
- **"Withdrawing from a mixer to a new address makes me anonymous."** — Only if the timing, the pool's size, the gas funding and your later behavior do not re-link you. A withdrawal soon after your own deposit, from a small pool, hides you among very few people.
- **"Privacy Pools means a government approves each withdrawal."** — Association Set Providers publish sets; users choose which set to prove membership in, and anyone not approved can still ragequit publicly with their funds.
- **"Aztec is a live, audited private chain."** — As of September 2026 it runs an Alpha network the team itself describes as having known vulnerabilities, with an open soundness bug in V5.
- **"The Ethereum roadmap will make every transaction private at the protocol level."** — The 2025 roadmap is about wallets (privacy pools, one address per app), censorship resistance and private reads; no enshrined shielded pool is scheduled.

## @takeaways
- A mixer hides the deposit → withdrawal link: \(\text{commitment} = H(\text{nullifier} \,\|\, \text{secret})\) in a Merkle tree, and a withdrawal proves membership and reveals only \(H(\text{nullifier})\).
- Fixed denominations and relayers defeat amount matching and gas-funding links; the anonymity set is the deposits in the tree at withdrawal time.
- Privacy Pools and Railgun add selective disclosure — association sets, proofs of innocence — so honest users can separate themselves from stolen funds.
- Stealth addresses (ERC-5564, ERC-6538; Final) hide the receiver: \(P_{\text{stealth}} = K_{\text{spend}} + H(r K_{\text{view}})\,G\); view tags make scanning cheap; sender, amount and gas funding still leak.
- Private L2s such as Aztec hide whole applications but are young — Alpha-stage with a 2026 soundness bug; privacy on Ethereum is still assembled from parts.

## @quiz
1. In a Tornado-style mixer, what does a withdrawal reveal on chain?
   - [ ] The index of the deposit being withdrawn, encrypted
   - [ ] The depositor's address, so the relayer can refund it
   - [x] A recent tree root, the nullifier hash, the recipient and the relayer fee, plus a proof
   - [ ] The secret and the nullifier, so the contract can recompute the commitment
   > The proof shows knowledge of *some* leaf's secret and nullifier without saying which leaf. Revealing the secret or the index would link the withdrawal to its deposit.
2. Why are the recipient and relayer fee public inputs to the Tornado withdrawal proof?
   - [ ] To make the proof smaller
   - [x] So that a relayer or front-runner who sees the proof cannot substitute its own address or a bigger fee
   - [ ] Because the Merkle tree stores recipients
   - [ ] So the contract can check the recipient is not sanctioned
   > Binding them into the proof means any change makes verification fail. Without that, whoever relays the transaction could redirect the money.
3. Remi pays Sam's stealth address. Which of these can a scanning service holding only Sam's viewing key \(k_{\text{view}}\) and \(K_{\text{spend}}\) do?
   - [ ] Spend the 0.005 ETH
   - [ ] Compute the stealth address's private key
   - [ ] Nothing, because it lacks \(k_{\text{spend}}\)
   - [x] Detect that the payment is Sam's, by recomputing \(S = k_{\text{view}} R\) and the stealth address
   > Detection needs \(S\) and \(K_{\text{spend}}\); spending needs \(p_{\text{stealth}} = k_{\text{spend}} + s_h\), which requires the spending key. That split is why view keys can be delegated.
4. There are 25,600 stealth announcements this month. About how many full address derivations does Sam's wallet perform, thanks to one-byte view tags?
   - [ ] 25,600
   - [ ] 12,800
   - [x] About 100, plus Sam's own payments
   - [ ] Exactly 1
   > Every announcement costs one multiplication \(k_{\text{view}} R\) and a hash, but only about 1 in 256 strangers share the tag: \(25{,}600 / 256 = 100\) false positives go on to the full derivation.
5. What does an Association Set Provider do in Privacy Pools?
   - [ ] Holds users' funds and decides who may withdraw
   - [ ] Decrypts withdrawals for law enforcement
   - [ ] Runs the relayers that pay gas
   - [x] Publishes a set of approved deposits that users can prove membership in, without revealing which deposit is theirs
   > The ASP never holds funds or sees which deposit a withdrawal came from. Users who are not in an approved set can ragequit publicly.
6. Which statement about Aztec is accurate as of September 2026?
   - [ ] It is a mixer contract on Ethereum L1
   - [x] Its Alpha network is feature-complete but has known vulnerabilities, including a V5 soundness bug disclosed in August 2026
   - [ ] It was shut down after Aztec Connect closed in 2023
   - [ ] It is fully audited and recommended for large balances
   > Aztec Connect closed in 2023, but the team launched the Ignition Chain (2025) and the Alpha network (March 2026). The V5 bug let invalid transactions pass verification; the fix is planned for V6.

## @further
- [tornado-core (GitHub)](https://github.com/tornadocash/tornado-core) — the contracts and the `withdraw.circom` circuit behind the mixer described here.
- [ERC-5564: Stealth Addresses](https://eips.ethereum.org/EIPS/eip-5564) — the scheme, the announcer event and view tags.
- [ERC-6538: Stealth Meta-Address Registry](https://eips.ethereum.org/EIPS/eip-6538) — where recipients publish their meta-addresses.
- [Vitalik: An incomplete guide to stealth addresses (2023)](https://vitalik.eth.limo/general/2023/01/20/stealth.html) — the intuition, the gas problem and the post-quantum variants.
- [Privacy Pools documentation](https://docs.privacypools.com/) — association sets, ASPs and ragequit.
- [Railgun: Private Proofs of Innocence](https://docs.railgun.org/wiki/assurance/private-proofs-of-innocence) — how deposits are screened without de-anonymizing users.
- [Aztec: announcing the Alpha Network](https://aztec.network/blog/announcing-the-alpha-network) — the private L2's status and its own list of caveats.

## @next
Every tool in this lesson hides *who* or *how much*, but somewhere a program still computes on the real values. What if many parties must compute on secrets together — a sealed-bid auction for Harbor's first legendary boat, an encrypted order book, a private vote? [[confidential-compute]] meets FHE, MPC and TEEs.
