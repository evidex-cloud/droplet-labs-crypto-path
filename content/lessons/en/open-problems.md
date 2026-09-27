---
id: open-problems
prereqs: capstone, signatures, zkvms, ethereum-roadmap
demo: open-problems
---

# Open Problems: Quantum, Decentralization & the Next Decade

## @hook
Harbor is live, and every key that runs it is an elliptic-curve key that a large enough quantum computer could compute from its public half. That is the sharpest of a dozen problems the field has not solved. This lesson maps them — what breaks, what is being built, what is still research — and dates each one, because the next decade is where you come in.

## @bridge
[[capstone]] launched Harbor with everything the course built, and [[cheat-sheet]] packed it onto one page. Every row of that page rests on assumptions that are still open: that ECDSA ([[signatures]]) outlives the quantum computer, that a handful of block builders ([[mev]]) keep including everyone, that a hundred L2s ([[l2-landscape]]) will one day feel like one chain, that ordinary people can still run a node. This lesson builds all four ideas by showing where each one is unfinished: ② verification (quantum-safe signatures, provers, clients) first, then ① state (state growth), ③ ownership (keys, privacy) and ④ incentives (ordering, governance, token models, agents).

## @intuition
By launch day Remi's address, `0xF4Fc…0fd8`, has sent several transactions on Base, starting with the 0.005 ETH thank-you to Sam and the deployment of HBR. Each carried a signature, and from a signature anyone can recover the signer's **public key**. That is exactly what `ecrecover` does ([[signatures]]). Today this costs Remi nothing. Going from a public key back to the private key means solving the elliptic-curve discrete-logarithm problem, and classical computers would need longer than the age of the universe.

A quantum computer running **Shor's algorithm** would solve it quickly. No such machine exists in September 2026. But the estimates of how big it must be keep falling. In March 2026 a Google team estimated that breaking a 256-bit elliptic curve needs fewer than 1,200 logical qubits, fewer than half a million physical qubits, and minutes of running time. That is a paper estimate, not a demonstration: the largest real attack so far, rewarded with a 1-BTC prize in April 2026, broke a 15-bit key. The gap is enormous, and it is closing.

Picture a public key as a padlock that anyone can look at, and the private key as the one key that opens it. Shor's algorithm is a machine that looks at any padlock and cuts the matching key. It needs to *see* the padlock. An Ethereum address is only a hash of the public key, so an address that has never signed shows a fingerprint of the padlock, not the padlock itself. The day the machine arrives is called **Q-day**. On Q-day every padlock that is already on display can be opened at once.

> [!THINK] Sam made a brand-new address to receive boats privately, and has only ever received into it. On Q-day, is that address exposed?
> Predict before you open the answer.
> ---
> Not yet. The chain knows only the address, the last 20 bytes of Keccak-256 of the public key, and Shor's algorithm needs the public key itself. But the first time Sam *spends* from it, the signature reveals the key, and a plain account (an EOA) can never change its key afterwards. So "never signed" is a temporary shield. The lasting fix is to keep value in accounts whose keys can be changed: smart accounts.

Quantum is the open problem with a date attached. It is not the only one. Harbor's launch leaned on at least ten other assumptions that nobody has fully solved, and each belongs to one of the four ideas:

<figure>
<svg viewBox="0 0 680 318" role="img" aria-label="The map of open problems, one column per idea, colored by status">
<rect x="10" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="88" y="30" text-anchor="middle" class="fx-t-inv">① State</text>
<rect x="178" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="256" y="30" text-anchor="middle" class="fx-t-inv">② Verification</text>
<rect x="346" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="424" y="30" text-anchor="middle" class="fx-t-inv">③ Ownership</text>
<rect x="514" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="592" y="30" text-anchor="middle" class="fx-t-inv">④ Incentives</text>
<rect x="10" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="88" y="71" text-anchor="middle" class="fx-t-b">State growth</text><text x="88" y="87" text-anchor="middle" class="fx-t-sm">80% untouched &gt; 1 yr</text>
<rect x="10" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="88" y="123" text-anchor="middle" class="fx-t-b">L2 fragmentation</text><text x="88" y="139" text-anchor="middle" class="fx-t-sm">101 projects, 6 Stage 1</text>
<rect x="178" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="256" y="71" text-anchor="middle" class="fx-t-b">Post-quantum keys</text><text x="256" y="87" text-anchor="middle" class="fx-t-sm">EF target: Dec 2029</text>
<rect x="178" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="256" y="123" text-anchor="middle" class="fx-t-b">Provers</text><text x="256" y="139" text-anchor="middle" class="fx-t-sm">mandatory: K* or later</text>
<rect x="178" y="156" width="156" height="44" rx="8" class="fx-ok"/><text x="256" y="175" text-anchor="middle" class="fx-t-b">Client diversity</text><text x="256" y="191" text-anchor="middle" class="fx-t-sm">Lighthouse ≈ 52% of CL</text>
<rect x="178" y="208" width="156" height="44" rx="8" class="fx-box2"/><text x="256" y="227" text-anchor="middle" class="fx-t-b">Sequencers</text><text x="256" y="243" text-anchor="middle" class="fx-t-sm">one operator per L2</text>
<rect x="346" y="52" width="156" height="44" rx="8" class="fx-ok"/><text x="424" y="71" text-anchor="middle" class="fx-t-b">Keys and UX</text><text x="424" y="87" text-anchor="middle" class="fx-t-sm">phishing $84M in 2025</text>
<rect x="346" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="424" y="123" text-anchor="middle" class="fx-t-b">Privacy vs law</text><text x="424" y="139" text-anchor="middle" class="fx-t-sm">Privacy Pools ≈ $9M</text>
<rect x="514" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="592" y="71" text-anchor="middle" class="fx-t-b">MEV, censorship</text><text x="592" y="87" text-anchor="middle" class="fx-t-sm">top 3 builders 91.5%</text>
<rect x="514" y="104" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="123" text-anchor="middle" class="fx-t-b">Governance capture</text><text x="592" y="139" text-anchor="middle" class="fx-t-sm">turnout, vote buying</text>
<rect x="514" y="156" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="175" text-anchor="middle" class="fx-t-b">Token models</text><text x="592" y="191" text-anchor="middle" class="fx-t-sm">emissions vs fees</text>
<rect x="514" y="208" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="227" text-anchor="middle" class="fx-t-b">Agent security</text><text x="592" y="243" text-anchor="middle" class="fx-t-sm">software holds keys</text>
<rect x="60" y="276" width="18" height="14" rx="3" class="fx-ok"/><text x="84" y="288" class="fx-t-sm">mitigations live today</text>
<rect x="250" y="276" width="18" height="14" rx="3" class="fx-gold"/><text x="274" y="288" class="fx-t-sm">specified, draft or on testnets</text>
<rect x="480" y="276" width="18" height="14" rx="3" class="fx-box2"/><text x="504" y="288" class="fx-t-sm">open research</text>
<text x="340" y="310" text-anchor="middle" class="fx-t-sm">status as of September 2026</text>
</svg>
<figcaption>Figure 1 · The open-problem map. Each column is one of the course's four ideas. Green does not mean solved; it means working mitigations are live (several clients, passkeys and smart accounts). Most of the map is gold: the fix is written down but not yet running on mainnet.</figcaption>
</figure>

The problems differ in kind. Quantum is a question of **cryptography and timing**: the replacement algorithms exist, and the hard part is migrating a live system with billions of dollars behind old keys. Ordering, provers and sequencers are questions of **who holds power** in systems that work. Keys, privacy and governance are questions about **people**, which is why code alone has not closed them.

We'll take it in six parts:

- ① Quantum: what breaks, what doesn't, and how close it is
- ② Hash-based signatures and the one-time rule
- ③ Migrating a live chain: exposed keys, Bitcoin and Ethereum
- ④ Ordering: MEV, builders and censorship
- ⑤ Verification at scale: fragmentation, state, provers and clients
- ⑥ People: keys, privacy, governance, tokens and agents

## @mechanics

### ① Quantum: what breaks, what doesn't, and how close it is

Two quantum algorithms matter for this course, and they do very different damage.

**Shor's algorithm** solves factoring and discrete logarithms in polynomial time. Everything whose security rests on those problems falls: ECDSA over secp256k1 (Ethereum and Bitcoin accounts), Schnorr (Taproot), Ed25519 (Solana, Sui, Aptos, NEAR), BLS (the votes of Ethereum's validators), P-256 (the passkeys of [[account-abstraction]]), and the pairing-based tools, KZG commitments for blobs and Groth16 proofs ([[snarks-starks]]).

**Grover's algorithm** speeds up brute-force search, but only quadratically:

$$
T_{\text{classical}} = 2^{n} \quad\longrightarrow\quad T_{\text{quantum}} \approx 2^{n/2}
$$

where \(n\) is the number of bits an attacker must guess and \(T\) the number of steps. A Keccak-256 preimage drops from \(2^{256}\) to about \(2^{128}\) steps, which is still out of reach (the real cost is higher, because Grover's steps are slow and hard to run in parallel). So **hashes survive and curve-based signatures do not**. Bitcoin mining is not the main risk either; the risk is signatures on keys that are already public.

| Scheme | Used for | Broken by Shor? |
|---|---|---|
| ECDSA (secp256k1) | Ethereum and Bitcoin accounts | yes |
| Ed25519, Schnorr | Solana, Sui, Aptos, NEAR; Taproot | yes |
| BLS12-381 | Ethereum validator votes | yes |
| P-256 | passkeys | yes |
| KZG, Groth16 | blob commitments, many SNARKs | yes |
| Keccak-256, SHA-256 | addresses, Merkle trees, mining | no; Grover halves the bits |
| STARKs (FRI) | zkVM proofs | plausibly no |
| ML-DSA, SLH-DSA, Falcon | NIST post-quantum signatures | no known attack |

> [!FACT] How close is a code-breaking quantum computer? (as of September 2026)
> - **Standards.** NIST approved FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) on August 13, 2024; FIPS 206 (FN-DSA, Falcon) is not final. A NIST draft (IR 8547) would deprecate 112-bit RSA and elliptic-curve keys after 2030 and disallow all quantum-vulnerable algorithms after 2035.
> - **Estimates** (all theoretical): RSA-2048 in under a week with under a million noisy qubits (Gidney, May 2025); a 256-bit elliptic curve with fewer than 1,200 logical qubits and under 90 million Toffoli gates, fewer than half a million physical qubits, in minutes (Google, March 2026); secp256k1 in about 25.7 days with 19,397 trapped-ion qubits (September 2026).
> - **Hardware.** Google's Willow chip has 105 qubits (December 2024); Quantinuum's Helios has 98 physical and 48 error-corrected logical qubits (November 2025); IBM targets 200 logical qubits with its Starling machine in 2029.
> - **Expert opinion.** In a Global Risk Institute survey (December 2024), experts put the chance of such a machine (one that breaks RSA-2048 within 24 hours) within 10 years at about 34% on an optimistic reading and 19% on a pessimistic one.

The honest summary is "not yet, and nobody knows when". A planner treats that as a deadline anyway, because migrating a blockchain takes years. One asymmetry helps: "harvest now, decrypt later" threatens *encrypted* data recorded today, but a signature can only be forged once the machine exists. The flip side is that on Q-day **every exposed key becomes stealable at once**.

### ② Hash-based signatures and the one-time rule

If hashes survive, can you sign with hashes alone? [Leslie Lamport](https://en.wikipedia.org/wiki/Leslie_Lamport) showed how in 1979. The idea needs no curve at all.

**Key generation.** Pick 256 pairs of random 32-byte secrets \((s_{i,0}, s_{i,1})\). The public key is the list of their hashes, \(\mathsf{pk}_{i,b} = H(s_{i,b})\).

**Signing.** Hash the message to 256 bits \(b_0 \dots b_{255}\). For each position \(i\), reveal one secret: the one numbered \(b_i\).

**Verifying.** Hash each revealed secret and compare:

$$
\sigma_i = s_{i,\,b_i}, \qquad \text{valid} \iff H(\sigma_i) = \mathsf{pk}_{i,\,b_i} \;\text{ for all } i \in \{0, \dots, 255\}
$$

where \(\sigma_i\) is the \(i\)-th piece of the signature, \(b_i\) the \(i\)-th bit of the message digest, and \(H\) SHA-256. A forger who sees the public key must find a secret that hashes to a given value, which is a preimage attack: \(2^{256}\) classical steps, \(2^{128}\) quantum. The price is size:

$$
|\mathsf{pk}| = 2 \times 256 \times 32 = 16{,}384 \text{ B}, \qquad |\sigma| = 256 \times 32 = 8{,}192 \text{ B}
$$

A Lamport signature is \(8{,}192 / 65 \approx 126\) times an ECDSA one. The public key can be hashed down to 32 bytes, but then the whole list must travel with each signature.

The real catch is in the name: **one-time signature**. Each signature reveals half the secrets. Sign a second message with the same key, and at every position where the two digests differ, *both* secrets are now public. On average that is half the positions. With Remi's teaching key, signing "pay sam 1 ETH" and "pay remi 2 ETH" leaks both secrets at 141 of the 256 positions. Mallory can immediately assemble a valid signature on a digest nobody ever signed. To forge a *chosen* message, Mallory must find a message whose digest bits fall only on known secrets:

$$
\E[\text{tries}] = 2^{c}
$$

where \(c\) is the number of positions where only one secret is known (the digest bit there is pinned). Here \(c = 256 - 141 = 115\), so about \(2^{115} \approx 4.2 \times 10^{34}\) tries: safe for now. But every further signature roughly halves \(c\), and the margin is gone after a handful of reuses. With a 16-bit toy digest you can watch it happen: 11 positions leak, \(c = 5\), and the demo below finds the payment "pay mallory 1000 ETH #41" after 42 tries, where \(2^{5} = 32\) were expected.

**Winternitz (WOTS)** trades size for hashing. Write the digest as 64 hexadecimal digits \(d_i \in \{0, \dots, 15\}\). For each digit keep one secret and publish the end of a 15-step hash chain, \(\mathsf{pk}_i = H^{15}(\mathsf{sk}_i)\). To sign digit \(d_i\), reveal the chain after \(d_i\) steps; to verify, finish the chain:

$$
\sigma_i = H^{d_i}(\mathsf{sk}_i), \qquad H^{\,15 - d_i}(\sigma_i) \overset{?}{=} \mathsf{pk}_i, \qquad C = \sum_{i=0}^{63} (15 - d_i)
$$

where \(H^{k}\) means "hash \(k\) times" and \(C\) is a **checksum** signed as three more digits. Without it, anyone could hash a revealed value once more and turn digit 3 into digit 4: hashing forward needs no secret. Raising any message digit lowers \(C\), and lowering a checksum digit would mean walking a chain *backwards*, which needs the secret. For "pay sam 1 ETH", \(C = 543\), written as the digits \([2, 1, 15]\). With 67 chains of 32 bytes, keys and signatures are \(67 \times 32 = 2{,}144\) bytes, a quarter of a Lamport signature.

Try all three below: make a Lamport signature, break it by signing twice, and watch the Winternitz checksum stop a forgery that works without it.

::demo[open-problems]

One-time keys become many-time schemes by stacking them. **XMSS** puts thousands of WOTS keys under one Merkle root ([[merkle-trees]]); it is *stateful*, since the signer must never use a leaf twice. **SLH-DSA** (SPHINCS+) removes the state with a hypertree and random leaf choice, at 7,856 bytes per signature for its small variant. Lattice schemes are the other family: **ML-DSA-44** has a 1,312-byte public key and a 2,420-byte signature, about 38 times an ECDSA signature, and **Falcon-512** 897 and 666 bytes. **Post-quantum signatures are not a drop-in replacement**: on a chain, every extra byte is block space someone pays for.

> [!DEEP] Why Ethereum's validators suit hash-based signatures
> A validator signs roughly once per slot, and slots are numbered. That makes the dangerous part of a stateful scheme, never reusing a leaf, almost free: leaf \(i\) is slot \(i\). Lean Ethereum's consensus devnets use exactly this, leanSig (XMSS-style hash-based signatures) with leanMultisig aggregation, so that hundreds of thousands of big signatures can still be checked as one proof.

### ③ Migrating a live chain: exposed keys, Bitcoin and Ethereum

An algorithm is not a migration. The hard part is the value already sitting behind old keys, and above all behind keys whose owners will never come back.

**Bitcoin.** According to a Google paper (March 2026), about 6.9 million BTC sit behind public keys already visible on chain, "a little over 1.7 million" of them in old pay-to-public-key outputs; Chaincode Labs estimated 6.26 million (May 2025); definitions differ. That is roughly a third of all bitcoin, whose supply is just under 20 million. The Satoshi-era coins, about 1.1 million by estimate, have not moved in over fifteen years. Google also modeled an attack on a coin *while it is being spent*, taking roughly 9–12 minutes, which would race a transaction waiting for a 10-minute block.

A simple model shows why migration speed alone cannot save everyone:

$$
\text{exposed}(Y) = L + (E_0 - L)\,(1 - m)^{Y}
$$

where \(E_0\) is the value exposed today, \(L\) the part that can never move because its keys are lost, \(m\) the share of the rest migrated each year, and \(Y\) the years until Q-day. With \(E_0 = 6.9\text{M}\), \(L = 1.1\text{M}\), \(m = 20\%\) and \(Y = 5\): \(1.1 + 5.8 \times 0.8^{5} = 1.1 + 1.90 \approx 3.0\)M BTC, about 15% of supply, is still exposed. Raise \(m\) as high as you like; \(L\) never moves. Bitcoin therefore argues about a policy question, not a technical one: freeze lost coins, or let the first quantum attacker take them.

The concrete proposals, as of September 2026: **BIP-360**, renamed Pay-to-Merkle-Root (P2MR), is a new SegWit version 2 output type (`bc1z…`), Taproot without the key-path spend. It hides keys that would otherwise sit exposed for years, but adds no post-quantum signature scheme; it is a Draft, merged into the BIPs repository on February 11, 2026. **BIP-361** (Draft, April 2026) would stop sends to quantum-vulnerable addresses about three years after activation, then restrict legacy spends to a quantum-safe rescue protocol, a softened version of a 2025 draft that critics called confiscation. The deep treatment belongs to the sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/).

**Ethereum** has a harder version of the exposure problem and an easier version of the fix. Harder, because accounts are reused for life: after its first transaction, almost every active EOA has a public key on chain, and an EOA can never change its key. Easier, because accounts can become code. The plan:

- **Execution.** Move value into accounts whose signature check is a program: ERC-4337 smart accounts today, and native frame transactions (EIP-8141, Draft, scheduled for Hegotá) as the protocol's own off-ramp from ECDSA. A smart account can switch to a hash-based or lattice signature without changing its address.
- **Consensus.** Replace BLS with hash-based signatures plus aggregation (lean consensus). Hegotá's one scheduled post-quantum item is retiring old BLS withdrawal credentials (EIP-8365).
- **Data and proofs.** Replace KZG blob commitments with hash-based ones (lean data); STARK-based zkVMs are already plausibly post-quantum ([[zkvms]]).
- **Emergency.** In 2024 Vitalik Buterin sketched a quantum-emergency hard fork: roll back the theft, disable plain EOA signatures, and let owners recover funds with a STARK proving they know the seed phrase. It works because the path from a seed phrase to a private key runs through hash functions, which a STARK can prove without revealing the seed ([[wallets-keys]]).

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Post-quantum migration timeline: standards and estimates above, chain plans below">
<line x1="88" y1="125" x2="100" y2="125" class="fx-axis"/><line x1="168" y1="125" x2="180" y2="125" class="fx-axis"/><line x1="248" y1="125" x2="260" y2="125" class="fx-axis"/><line x1="328" y1="125" x2="340" y2="125" class="fx-axis"/><line x1="408" y1="125" x2="420" y2="125" class="fx-axis"/><line x1="488" y1="125" x2="500" y2="125" class="fx-axis"/><line x1="568" y1="125" x2="580" y2="125" class="fx-axis"/><line x1="648" y1="125" x2="660" y2="125" class="fx-axis"/>
<text x="20" y="22" class="fx-t-b">Standards and estimates</text>
<text x="20" y="244" class="fx-t-b">Chains</text>
<rect x="20" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="54" y="130" text-anchor="middle" class="fx-t-sm">2024</text>
<rect x="100" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="134" y="130" text-anchor="middle" class="fx-t-sm">2025</text>
<rect x="180" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="214" y="130" text-anchor="middle" class="fx-t-sm">early 2026</text>
<rect x="260" y="113" width="68" height="24" rx="5" class="fx-hl"/><text x="294" y="130" text-anchor="middle" class="fx-t-b">Sep 2026</text>
<rect x="340" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="374" y="130" text-anchor="middle" class="fx-t-sm">2027</text>
<rect x="420" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="454" y="130" text-anchor="middle" class="fx-t-sm">2029</text>
<rect x="500" y="113" width="68" height="24" rx="5" class="fx-bad"/><text x="534" y="130" text-anchor="middle" class="fx-t-sm">2030</text>
<rect x="580" y="113" width="68" height="24" rx="5" class="fx-bad"/><text x="614" y="130" text-anchor="middle" class="fx-t-sm">2035</text>
<text x="54" y="70" text-anchor="middle" class="fx-t-sm">FIPS 203–205</text><text x="54" y="86" text-anchor="middle" class="fx-t-sm">final (Aug)</text>
<text x="134" y="70" text-anchor="middle" class="fx-t-sm">RSA-2048:</text><text x="134" y="86" text-anchor="middle" class="fx-t-sm">&lt; 1M qubits</text>
<text x="214" y="70" text-anchor="middle" class="fx-t-sm">ECC-256:</text><text x="214" y="86" text-anchor="middle" class="fx-t-sm">&lt; 0.5M qubits</text>
<text x="454" y="70" text-anchor="middle" class="fx-t-sm">IBM target:</text><text x="454" y="86" text-anchor="middle" class="fx-t-sm">200 logical</text>
<text x="534" y="54" text-anchor="middle" class="fx-t-bad">NIST draft:</text><text x="534" y="70" text-anchor="middle" class="fx-t-bad">ECC</text><text x="534" y="86" text-anchor="middle" class="fx-t-bad">deprecated</text>
<text x="614" y="54" text-anchor="middle" class="fx-t-bad">NIST draft:</text><text x="614" y="70" text-anchor="middle" class="fx-t-bad">all</text><text x="614" y="86" text-anchor="middle" class="fx-t-bad">disallowed</text>
<line x1="54" y1="92" x2="54" y2="111" class="fx-line-muted"/><line x1="134" y1="92" x2="134" y2="111" class="fx-line-muted"/><line x1="214" y1="92" x2="214" y2="111" class="fx-line-muted"/><line x1="454" y1="92" x2="454" y2="111" class="fx-line-muted"/><line x1="534" y1="92" x2="534" y2="111" class="fx-line-muted"/><line x1="614" y1="92" x2="614" y2="111" class="fx-line-muted"/>
<text x="54" y="170" text-anchor="middle" class="fx-t-sm">emergency</text><text x="54" y="186" text-anchor="middle" class="fx-t-sm">fork idea</text>
<text x="134" y="170" text-anchor="middle" class="fx-t-sm">lean</text><text x="134" y="186" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<text x="214" y="170" text-anchor="middle" class="fx-t-sm">EF PQ team;</text><text x="214" y="186" text-anchor="middle" class="fx-t-sm">BIP-360</text><text x="214" y="202" text-anchor="middle" class="fx-t-sm">P2MR</text>
<text x="294" y="170" text-anchor="middle" class="fx-t-hl">PQ L1 goal:</text><text x="294" y="186" text-anchor="middle" class="fx-t-hl">Dec 2029</text>
<text x="374" y="170" text-anchor="middle" class="fx-t-sm">Hegotá:</text><text x="374" y="186" text-anchor="middle" class="fx-t-sm">frames</text>
<text x="454" y="170" text-anchor="middle" class="fx-t-sm">I* – L* forks:</text><text x="454" y="186" text-anchor="middle" class="fx-t-sm">PQ ready</text>
<text x="534" y="170" text-anchor="middle" class="fx-t-sm">EF plans for</text><text x="534" y="186" text-anchor="middle" class="fx-t-sm">Q-day from 2030</text>
<line x1="54" y1="139" x2="54" y2="158" class="fx-line-muted"/><line x1="134" y1="139" x2="134" y2="158" class="fx-line-muted"/><line x1="214" y1="139" x2="214" y2="158" class="fx-line-muted"/><line x1="294" y1="139" x2="294" y2="158" class="fx-line-hl"/><line x1="374" y1="139" x2="374" y2="158" class="fx-line-muted"/><line x1="454" y1="139" x2="454" y2="158" class="fx-line-muted"/><line x1="534" y1="139" x2="534" y2="158" class="fx-line-muted"/>
<text x="294" y="210" text-anchor="middle" class="fx-t-hl">you are here</text>
</svg>
<figcaption>Figure 2 · The post-quantum timeline. Above the axis: standards and published estimates (all theoretical); the NIST dates are from a draft. Below: plans, not promises. The EF set its December 2029 goal in September 2026, treats a Q-day "as early as 2030" as a deliberately aggressive planning assumption, and will reassess in January 2027. The spacing is by event, not to scale.</figcaption>
</figure>

> [!FACT] Post-quantum plans, as of September 2026
> - **Ethereum:** an EF post-quantum team formed in January 2026. On September 7, 2026 the EF Protocol team set the goal of an L1 that is quantum-resistant across execution, consensus and data by **December 2029**. The Strawmap places a post-quantum key registry in fork I\*, a minimum-viable post-quantum Ethereum in J\* and full readiness in L\*; these are placeholder names, not dates.
> - **Others:** a Solana Winternitz Vault (January 2025) is opt-in, not a protocol change; Algorand has Falcon state proofs (2022) and native Falcon-1024 accounts (August 2026); QRL has used XMSS since 2018; Aptos merged an SLH-DSA proposal (AIP-136) in December 2025.

Which of Harbor's accounts would be stealable on Q-day? Check each one below. Remi's public key is recovered live from the signed thank-you transaction:

::demo[open-problems-exposure]

> [!REMI] Harbor's Q-day plan
> Remi goes through the list. HBR is non-upgradeable and the Safe renounced its admin role at launch, so the token itself holds nothing to steal. The DAO treasury is a contract with no key. The admin Safe and the players' passkey accounts are contracts too, so their signers can be swapped for post-quantum ones when wallets support them. The weak spots are the plain accounts, Remi's `0xF4Fc…0fd8` and Sam's `0x427a…9081`, which have signed and can never change keys. Remi's rule for the studio: after launch, nothing of value sits behind an EOA that has ever signed. The deployer account keeps only gas money; everything else lives behind contracts whose keys can change.

### ④ Ordering: MEV, builders and censorship

Whoever orders transactions can profit from the order and can leave transactions out. In [[mev]] Mallory's sandwich took $100 from Sam's 10,000 USDC buy at a 1% tolerance. The structural problem is concentration. In the week to September 27, 2026, about 91–92% of Ethereum blocks came through MEV-Boost relays, and three builders made about 91.5% of those blocks: Titan 54.4%, BuilderNet 19.3%, Quasar 17.8%. Relays are trusted middlemen. Exclusive order flow makes the biggest builder richer in MEV, so it wins more auctions, so it gets more order flow: an equilibrium, not a bug.

Censorship under this concentration means delay, not denial. If a share \(c\) of all blocks would refuse a transaction, the chance it is still excluded after \(k\) slots is \(c^{k}\) ([[tx-lifecycle]]). If the three largest builders all refused it, \(c \approx 0.92 \times 0.915 \approx 0.84\), and after 10 slots (2 minutes) \(0.84^{10} \approx 0.17\). The protocol's planned fix changes the base of that power:

$$
\Pr[\text{left out of every list}] = c^{\,16}
$$

where 16 is the size of the FOCIL committee: in each slot 16 validators publish **inclusion lists** of transactions they see, and a block that ignores listed transactions loses in fork choice. \(c\) is now the chance that one includer censors. Even if half of them did (\(c = 0.5\)), \(0.5^{16} = 1/65{,}536 \approx 0.0015\%\).

The status, as of September 2026: **ePBS** (EIP-7732) moves the builder auction into the protocol and removes relays as trusted parties. It is scheduled for Glamsterdam, which forks the Sepolia testnet on October 6, 2026 and targets mainnet in Q4 2026; it is not live. **FOCIL** (EIP-7805, Draft) is a headliner of the following fork, Hegotá, which ethereum.org lists for 2027. **Encrypted mempools** such as EIP-8105 (Draft, December 2025) would hide a transaction's contents until its position is fixed, at the cost of trusting a key-holding committee. On L2s the question is starker: Base has one sequencer run by one company, forced inclusion can take up to 12 hours, and on June 25, 2026 the sequencer halted for 116 minutes ([[l2-landscape]]). Shared and based sequencing are research answers, not deployed ones.

### ⑤ Verification at scale: fragmentation, state, provers and clients

**L2 fragmentation.** Scaling by rollups worked: L2BEAT tracks 101 active projects (87 L2s and 14 L3s) as of September 27, 2026. It also split users and liquidity. Moving HBR from Base to Arbitrum needs a bridge or an intent ([[bridges]], [[intents]]). Only 6 projects reached Stage 1 and 4 small ones Stage 2; 71 are Stage 0. The standards work is real but unfinished: cross-chain intents (ERC-7683, Draft, with about 70 supporting protocols by its own count), the Open Intents Framework, interoperable addresses and names (ERC-7930, ERC-7828, in Review), and the EF's Ethereum Interop Layer proposal (November 2025). Optimism's Superchain interop is not live on mainnet. The open question is whether hundreds of chains can ever feel like one computer, with one address, one balance and atomic calls across them.

**State growth.** Every account and storage slot ever written is kept by every full node, forever. An EF team found about 80% of Ethereum's state untouched for more than a year (December 2025). The long-term answer is **statelessness**: validators check blocks with small proofs of just the state each block touches, instead of storing it all. That needs a tree with short proofs. Verkle trees were dropped; a unified binary tree (EIP-7864, Draft) is the plan, with the migration starting in fork I\* or later. History is easier: since July 2025, clients may drop pre-Merge blocks, saving 300–500 GB, so a node fits on a 2 TB disk.

**Provers.** Real-time proving of Ethereum blocks works: on September 27, 2026 Ethproofs showed clusters of 8 to 16 RTX 5090 GPUs averaging 3.5–7.8 seconds per block for about a cent per proof. Two things are open. Security: the EF's sprint toward 100 provable bits slipped past its May 2026 date, and 128 bits is due at the end of 2026; soundness bugs keep being found (SP1 fixed one in May 2026; the zkbugs catalog lists 139). And power: mandatory proofs are pencilled for fork K\* or later, and prover markets could concentrate in a few operators.

**Client diversity.** A consensus bug hurts in proportion to the share of validators running the buggy client:

$$
s > \tfrac{1}{3} \;\Rightarrow\; \text{finality stops}, \qquad s > \tfrac{2}{3} \;\Rightarrow\; \text{an invalid chain can be finalized}
$$

where \(s\) is that client's share of stake ([[nodes-clients]]). Lighthouse runs about 51.8% of consensus clients by one count (September 2026; the data are poor): a bug there would halt finality, but could not finalize an invalid chain on its own. On the execution side, estimates put Geth at 43–50%. Diversity is social work, not protocol work: operators choose clients one by one.

### ⑥ People: keys, privacy, governance, tokens and agents

**Keys and user experience.** Most money is lost through keys and people, not broken math. In 2024, private-key compromises were 43.8% of the $2.2B stolen; in 2025 more than $3.4B was stolen, with North Korean groups taking $2.02B and Bybit's roughly $1.44–1.5B the largest case ([[hack-casebook]]). In April 2026 Drift lost $285.26M through a 2-of-5 multisig with no timelock. There is progress: phishing-drainer losses fell from $494M (2024) to about $84M (2025), and passkeys with smart accounts remove the seed phrase from daily life. Still open: recovery without a custodian, signing prompts a human can actually read, and keys that last decades.

**Privacy versus compliance.** A public ledger publishes Sam's whole financial life ([[privacy-problem]]). The tools exist: Privacy Pools (live since March 2025, about $9.3M in value), Railgun with its proofs of innocence (about $98M), stealth addresses ([[ethereum-privacy]]). The law is moving too: Tornado Cash was removed from the sanctions list in March 2025, while Roman Storm, convicted in August 2025 on one count and not sentenced, faces a retrial that is scheduled but not yet held as of September 2026; the EU's AML regulation will bar anonymous accounts and privacy coins at regulated providers from 2027. The open problem is selective disclosure that regulators accept, with anonymity sets large enough to protect anyone ([[privacy-law]]).

**Governance capture.** Token voting is plutocratic and turnout is low. In July 2024 a whale-led group passed Compound Proposal 289, to move 499,000 COMP (about $24M) into a vault it controlled, by 51.84% to 48.16%, before rescinding it in a deal. Harbor's own quorum could be bought from the pool for $401,203.61 ([[design-method]]). Delegated-power quorums, dual governance and futarchy are experiments, not answers ([[governance]]).

**Sustainable token models.** Many tokens still pay holders with newly issued tokens. Whether fees can replace emissions, for DeFi, DePIN or a game like Harbor, is open ([[value-accrual]], [[depin]]).

**Agent security.** Agents now hold keys and pay per call ([[agent-payments]]). A model can be talked into anything, so the only reliable limits are those enforced outside it: session keys, caps and allow-lists. Identity and reputation registries (ERC-8004) are still Drafts, and payment volumes are noisy: one 2026 analysis found about half of x402 traffic was wash or self-dealing.

> [!KEY] One pattern under all twelve problems
> Each open problem is a trust point from [[design-method]] that the field has not yet priced low enough: a key that cannot rotate, a builder that cannot be bypassed, a sequencer with no rival, a client with too large a share, a vote that can be bought. The fixes follow the course's four ideas: make **state** smaller, make **verification** cheaper and quantum-safe, let **ownership** change keys, and point **incentives** at inclusion instead of extraction.

## @analogy
Think of an old harbor town that knows the sea is rising. The town works today: ships dock, shops open, people trade. The engineers agree the water will come higher, but they cannot say whether in five years or fifteen, and it might arrive as a single storm surge rather than a slow creep. So they walk the streets with a map. Some houses stand on stilts that can be jacked up in a weekend: those are smart accounts, whose keys can be swapped for post-quantum ones. Some are stone cottages built at street level: plain accounts, whose owners can only move out before the water arrives. And some cottages have had no owner for fifteen years, their doors locked, their keys lost. The town must decide whether to board them up or let the first scavenger with a boat walk in.

The water is not the town's only problem. There is one main road into the harbor, controlled by three haulage firms (the builders). The town has spread over a hundred islands with ferries between them (the L2s). The archive in the town hall grows every day and nobody may throw a page away (state growth). And some houses have glass walls (a public ledger). The town council is working on each of these, and some fixes are already on the drawing board.

Where the analogy breaks: a real sea rises slowly and everyone can see it; a quantum computer may be built in secret, and Q-day may be announced by the first theft rather than by a press release. On the other hand, a blockchain town can rehearse its whole evacuation on copies of itself, the testnets and devnets, before a single real house moves. No coastal town has ever had that luxury.

## @misconceptions
- **"Quantum computers will break Bitcoin mining and every hash."** — Grover's algorithm only halves the security bits of a hash, so Keccak-256 keeps about 128 bits. The real threat is Shor's algorithm against signatures on public keys that are already visible.
- **"Post-quantum cryptography isn't standardized yet."** — NIST approved ML-KEM, ML-DSA and SLH-DSA (FIPS 203–205) in August 2024. What is missing is migration: wallets, protocols and the block space for bigger signatures.
- **"Hash-based signatures are quantum-safe, so just swap them in."** — Keys for Lamport signatures and Winternitz signatures are one-time: signing twice leaks secrets and allows forgeries. Many-time schemes (XMSS, SLH-DSA) and lattice schemes cost kilobytes per signature.
- **"If my address has received funds, its key is exposed."** — Receiving reveals nothing but the address, which is a hash. The public key appears the first time the account signs, and an EOA can never change it afterwards.
- **"Ethereum has no quantum plan."** — An EF post-quantum team has existed since January 2026, and the stated goal is a quantum-resistant L1 across execution, consensus and data by December 2029, with smart accounts and frame transactions as the path off ECDSA.
- **"MEV and censorship are solved by ePBS."** — ePBS removes trusted relays but not builder concentration; FOCIL's inclusion lists target censorship, and both are drafts or testnet features as of September 2026.

## @takeaways
- Shor's algorithm breaks every elliptic-curve and pairing scheme in the course (ECDSA, Ed25519, BLS, P-256, KZG, Groth16); Grover only halves hash security, so hashes and STARKs survive.
- An address hides its public key until it first signs; after that an EOA is exposed for life, while contract accounts can change their keys.
- Lamport signatures and Winternitz signatures need only hashes, but they are one-time: reuse leaks secrets, and a checksum is what stops Winternitz digits being pushed up.
- Migration is the hard part: roughly a third of all bitcoin sits behind visible keys, lost coins can never move, and Ethereum targets a quantum-resistant L1 by December 2029.
- Beyond quantum, the open problems are concentrations of power and people problems: builders, sequencers, clients and provers; state growth and fragmentation; keys, privacy, governance, token models and agents.

## @quiz
1. Which of these would a large quantum computer running Shor's algorithm break?
   - [ ] Keccak-256 preimage resistance
   - [x] The ECDSA signatures that control Ethereum accounts
   - [ ] A STARK proof built on FRI
   - [ ] Bitcoin's proof-of-work mining
   > Shor solves the discrete-logarithm problem behind every elliptic-curve signature. Hashes, FRI-based STARKs and mining only face Grover's quadratic speed-up, which halves the security bits and leaves them out of reach.
2. Why is an address that has only ever received funds safer on Q-day than Remi's account?
   - [ ] Because receiving funds encrypts the address
   - [ ] Because Base hides addresses that have not sent transactions
   - [x] Because the chain holds only a hash of its public key, and Shor's algorithm needs the public key itself
   - [ ] Because quantum computers cannot read Base
   > An address is the last 20 bytes of Keccak-256 of the public key. The key appears in a signature the first time the account spends; from then on an EOA stays exposed, since it cannot change its key.
3. Remi signs two different messages with the same Lamport key. What goes wrong?
   - [ ] Nothing: Lamport keys can sign up to 256 messages
   - [ ] The second signature is simply invalid
   - [ ] The private key can be recomputed with Shor's algorithm
   - [x] Wherever the two digests differ, both secrets become public, so signatures on digests Remi never signed can be forged
   > With Remi's teaching key, 141 of 256 positions leak both secrets. A digest nobody signed can be forged at once; a chosen message still needs about \(2^{115}\) tries, and each further reuse makes that far easier.
4. What does the Winternitz checksum prevent?
   - [x] Raising a digit of the message by hashing a revealed chain value one more time
   - [ ] Using the same key twice
   - [ ] Quantum attacks on SHA-256
   - [ ] Replaying a signature on another chain
   > Hashing forward needs no secret, so without a checksum anyone could turn digit 3 into digit 4. Raising a message digit lowers the checksum, and lowering a checksum digit would require walking a chain backwards, which needs the secret key.
5. FOCIL uses 16 includers per slot. If each one independently censors a transaction with probability 0.5, how likely is the transaction to be left out of every inclusion list?
   - [ ] 50%
   - [ ] \(1/16 \approx 6\%\), one chance per includer
   - [x] \(0.5^{16} \approx 0.0015\%\), about 1 in 65,536
   - [ ] 0%, because includers cannot censor
   > The transaction is excluded only if all 16 leave it out: \(c^{16}\). Compare today's builder market, where a single concentrated group decides what most blocks contain.
6. A consensus client runs on 51.8% of stake and a bug makes it follow an invalid block. What happens?
   - [ ] The invalid block is finalized immediately
   - [x] Finality stops, because more than a third of stake is on the wrong fork, but the invalid chain cannot be finalized without two thirds
   - [ ] Nothing, because clients never disagree
   - [ ] The other clients switch to the buggy fork automatically
   > Above one third, the remaining stake cannot reach the two-thirds supermajority, so finality halts. Only a client above two thirds could finalize an invalid chain on its own, which is why diversity targets keep every client below one third.

## @further
- [NIST: first three post-quantum standards approved (August 2024)](https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved) — FIPS 203, 204 and 205, the algorithms chains are migrating to.
- [Ethereum post-quantum roadmap](https://pq.ethereum.org/) — the EF's plan and devnets for a quantum-resistant L1.
- [Ethereum Foundation: protocol priorities (September 2026)](https://blog.ethereum.org/2026/09/07/protocol-priorities) — the December 2029 goal, FOCIL, frames and the five research arcs.
- [Google Quantum AI: resource estimate for 256-bit elliptic curves (arXiv 2603.28846)](https://arxiv.org/abs/2603.28846) — the March 2026 estimate and the exposed-bitcoin analysis.
- [BIP-360: Pay to Merkle Root](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) — Bitcoin's draft output type against long-exposure attacks.
- [How to hard-fork to save most users' funds in a quantum emergency (ethresear.ch)](https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901) — the STARK-based recovery idea.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course, for Bitcoin's side of the migration debate.

## @next
You have seen what is still unsolved, and every problem on the map needs people. The last lesson asks what you will do next — as a builder, a researcher, a founder or an analyst — and turns the course into a plan: [[what-next]].
