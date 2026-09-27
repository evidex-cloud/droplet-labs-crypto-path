---
id: confidential-compute
prereqs: ethereum-privacy, commitments, zk-intuition, mev, near
demo: confidential-compute
---

# Computing on Secrets: FHE, MPC & TEEs

## @hook
A zero-knowledge proof lets you show a result without showing your inputs — but someone still computes on the plaintext. What if nobody may see the data at all, not even the machine doing the work? Three technologies try: FHE computes on encrypted numbers, MPC splits the secret among several parties, and a TEE locks the computation inside a sealed chip. Each moves the trust somewhere different.

## @bridge
[[ethereum-privacy]] hid *who* paid *whom*. [[commitments]] showed Pedersen commitments that can be added while hidden, and [[zk-intuition]] proved facts about secrets you hold yourself. This lesson tackles the harder case: **shared private state** — sealed-bid auctions, encrypted balances, private order flow ([[mev]]), where many people's secrets meet in one computation. It builds Idea ② — verification: for each technique, what exactly must you trust, and how would you know if that trust were broken? Idea ③ follows: who controls the keys that can open the data.

## @intuition
Imagine Harbor DAO must count a secret vote among its council. Here are three ways to do it without anyone seeing a single ballot.

1. **The locked box that can add (FHE).** Each voter locks their ballot in a box with a special property: anyone can combine two locked boxes into one locked box holding the *sum*, without opening either. The counting clerk adds all the boxes together and hands one box to the keyholders, who open only the total.
2. **Torn ballots (MPC).** Each voter writes their vote as three random-looking numbers that add up to the real vote, and gives one number to each of three counters. Each counter adds up the numbers they received — meaningless on their own — and the three sums together reveal the total. No counter ever sees a vote, unless counters collude.
3. **The sealed room (TEE).** Everyone hands their ballot to a notary who works inside a locked room. The room's maker has built in a camera that produces a signed certificate: "this room is sealed and running exactly this counting program". You trust the room and its maker.

**Fully homomorphic encryption** (FHE), **secure multi-party computation** (MPC) and **trusted execution environments** (TEEs) are these three ideas made precise. They are not rivals so much as three different places to put your trust.

> [!REMI] Harbor's sealed-bid auction
> Harbor DAO wants to auction the first legendary boat with sealed bids. The commit–reveal design from [[commitments]] works, but every losing bid becomes public at the reveal, and the last bidder to reveal keeps the option of staying silent. With FHE the contract receives *encrypted* bids, compares them while encrypted, and reveals only the winner and the price; losing bids are never decrypted. This is not hypothetical: Zama sold its own token in January 2026 through an auction with FHE-encrypted bids — $118.5M was committed, and $44M was actually paid for 880M tokens at $0.05.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Where the data is visible and whom you trust in FHE, MPC and TEE">
<rect x="14" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="119" y="38" text-anchor="middle" class="fx-t-b">FHE</text>
<rect x="30" y="52" width="178" height="40" rx="6" class="fx-hl"/><text x="119" y="76" text-anchor="middle" class="fx-t">data encrypted by users</text>
<rect x="30" y="104" width="178" height="40" rx="6" class="fx-box2"/><text x="119" y="122" text-anchor="middle" class="fx-t">any server computes</text><text x="119" y="137" text-anchor="middle" class="fx-t-sm">on ciphertexts (slow)</text>
<rect x="30" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="119" y="174" text-anchor="middle" class="fx-t">decryption key</text><text x="119" y="189" text-anchor="middle" class="fx-t-sm">held by a committee</text>
<text x="119" y="222" text-anchor="middle" class="fx-t-sm">trust: the math, plus the</text><text x="119" y="238" text-anchor="middle" class="fx-t-sm">key holders not colluding</text>
<rect x="236" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="341" y="38" text-anchor="middle" class="fx-t-b">MPC</text>
<rect x="252" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="278" y="76" text-anchor="middle" class="fx-t-sm">share 1</text>
<rect x="315" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="341" y="76" text-anchor="middle" class="fx-t-sm">share 2</text>
<rect x="378" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="404" y="76" text-anchor="middle" class="fx-t-sm">share 3</text>
<rect x="252" y="104" width="178" height="40" rx="6" class="fx-box2"/><text x="341" y="122" text-anchor="middle" class="fx-t">parties compute</text><text x="341" y="137" text-anchor="middle" class="fx-t-sm">together, many messages</text>
<rect x="252" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="341" y="174" text-anchor="middle" class="fx-t">no single party</text><text x="341" y="189" text-anchor="middle" class="fx-t-sm">ever sees the secret</text>
<text x="341" y="222" text-anchor="middle" class="fx-t-sm">trust: fewer than t parties</text><text x="341" y="238" text-anchor="middle" class="fx-t-sm">collude or are hacked</text>
<rect x="458" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="563" y="38" text-anchor="middle" class="fx-t-b">TEE</text>
<rect x="474" y="52" width="178" height="40" rx="6" class="fx-hl"/><text x="563" y="76" text-anchor="middle" class="fx-t">data sent encrypted</text>
<rect x="474" y="104" width="178" height="40" rx="6" class="fx-btc"/><text x="563" y="122" text-anchor="middle" class="fx-t">decrypted inside the chip</text><text x="563" y="137" text-anchor="middle" class="fx-t-sm">fast, near native speed</text>
<rect x="474" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="563" y="174" text-anchor="middle" class="fx-t">attestation quote</text><text x="563" y="189" text-anchor="middle" class="fx-t-sm">signed by the vendor's key</text>
<text x="563" y="222" text-anchor="middle" class="fx-t-sm">trust: the chip vendor and</text><text x="563" y="238" text-anchor="middle" class="fx-t-sm">whoever holds the hardware</text>
</svg>
<figcaption>Figure 1 · Three places to put your trust. In FHE the data stays encrypted everywhere and the risk moves to whoever can decrypt; in MPC no party ever holds the whole secret, as long as not enough of them collude; in a TEE the data is decrypted inside the processor, and you trust the chip, its vendor's signing key and the physical security of the machine.</figcaption>
</figure>

> [!THINK] In the torn-ballot scheme with three counters, what happens if two of them compare their numbers?
> Predict before you open the answer.
> ---
> With three shares that add up to each vote, two counters still miss the third share, so they learn nothing. All three together could reconstruct every vote. MPC's promise is always conditional: "private unless at least \(t\) of the \(n\) parties collude or are hacked". Choosing \(t\) and \(n\), and choosing parties that are genuinely independent, is the whole security design.

We'll take it in five parts:

- ① FHE: computing on ciphertexts, and the noise problem
- ② FHE on chain: the state of play in 2026
- ③ MPC: secret sharing, threshold signatures and their costs
- ④ TEEs: sealed hardware, remote attestation and the 2025–26 attacks
- ⑤ Choosing and combining: a design guide

## @mechanics

### ① FHE: computing on ciphertexts, and the noise problem

**Homomorphic** encryption lets you compute on ciphertexts: an operation on encrypted values produces the encryption of the result. The simplest example uses the curve arithmetic you already know. **Exponential ElGamal** encrypts a small number \(m\) under a public key \(K = kG\) as

$$
\mathrm{Enc}(m) = (rG,\; mG + rK)
$$

where \(G\) is the curve generator, \(k\) the secret decryption key, and \(r\) fresh randomness chosen for every encryption. The second half is a Pedersen commitment ([[commitments]]) whose second generator is the public key — but this time someone *does* know its discrete logarithm, \(k\), and can open it: \(mG = (mG + rK) - k(rG)\). Add two ciphertexts point by point and you get \(\big((r_1 + r_2)G,\ (m_1 + m_2)G + (r_1 + r_2)K\big)\) — an encryption of \(m_1 + m_2\). Try it: the demo below tallies an encrypted Harbor DAO poll, and splits \(k\) among three holders so that only all three together can decrypt the total.

::demo[confidential-compute-tally]

ElGamal only adds. **Fully** homomorphic encryption supports both addition and multiplication, and with those two operations any computation can be expressed as a circuit ([[circuits]]). Craig Gentry showed the first construction in 2009. Modern schemes rest on lattice problems such as learning with errors, and every ciphertext carries a little random **noise** that hides the message. Schematically, a message \(m\) is stored as \(\Delta m + e\), and decryption works only while

$$
|e| < \frac{\Delta}{2}
$$

where \(\Delta\) is the gap between encoded message values and \(e\) the accumulated noise. Additions add noises; multiplications make noise grow much faster, roughly with the product of the two noises in simple schemes. When the budget runs out, decryption returns garbage.

> [!EXAMPLE] A noise budget
> Suppose \(\Delta = 2^{28}\) and each fresh ciphertext has \(|e| \le B = 2^{10}\). A sum of \(k\) ciphertexts has noise at most \(kB\), so decryption stays correct while \(kB < \Delta/2\), that is \(k < 2^{28} / 2^{11} = 2^{17} = 131{,}072\) additions. A few multiplications in a row, by contrast, can use up the same budget.

Gentry's key idea is **bootstrapping**: homomorphically run the decryption circuit on a noisy ciphertext, producing a fresh encryption of the same value with small noise. **TFHE** — FHE over the *Torus*, not "threshold FHE" — bootstraps after every gate; its 2016 paper reported about 13 ms per bootstrapping. That per-operation cost is why FHE is still orders of magnitude slower than computing on plaintext.

FHE leaves one question open: **who decrypts?** Whoever holds the key can read everything. On-chain systems therefore split the key among a committee using MPC (③), so a decryption happens only when a threshold of members agrees and only for values the rules allow — the total of a poll, the winner of an auction, your own balance.

### ② FHE on chain: the state of play in 2026

Zama's protocol is the most complete deployment. Contracts on an ordinary chain hold **handles** to encrypted values; the heavy FHE work runs on off-chain coprocessors; and the decryption key sits in a threshold-MPC key-management service run by "13 nodes with a 2/3 majority rule". A token standard for this model, **ERC-7984** (Confidential Fungible Token), is a Draft from OpenZeppelin and Zama: balances and transfer amounts are ciphertexts, while addresses stay visible.

> [!FACT] Confidential computing on chain, as of September 2026
> - **Zama**: "On December 31, 2025, Zama Protocol went live on mainnet"; the first confidential USDT transfer reportedly cost about $0.13 in gas. Zama's own throughput figures: "over 20 transactions per second on CPU", a target of 500–1,000 TPS per chain on GPUs by the end of 2026, and ASICs aimed at 100,000+ TPS in 2027–28 (vendor claims). Zama reportedly raised $57M in June 2025 at a valuation above $1B.
> - **Reality check**: in May–June 2026 a US court order made Circle freeze Zama's confidential USDC wrapper for four days (May 29 to June 2) — **confidential tokens still inherit the issuer's freeze powers**. A confidential Morpho lending vault passed $40M within seven weeks.
> - **Others**: Fhenix's CoFHE runs on testnets, with mainnet "coming soon" (it acquired Sunscreen in July 2026). **Inco Lightning is TEE-based, not FHE**, and went live on Base on June 15, 2026.

### ③ MPC: secret sharing, threshold signatures and their costs

MPC lets \(n\) parties compute a function of their private inputs so that each learns only the output. Its basic tool is **secret sharing**. In **Shamir's scheme** a dealer hides the secret \(s\) as the constant term of a random polynomial of degree \(t - 1\) over a prime field and hands party \(i\) the point \((i, f(i))\):

$$
f(x) = s + a_1 x + \dots + a_{t-1} x^{t-1} \pmod p, \qquad s = f(0) = \sum_{j} y_j \prod_{m \ne j} \frac{x_m}{x_m - x_j}
$$

where \(a_1, \dots, a_{t-1}\) are random coefficients, \(p\) a prime, \((x_j, y_j)\) the shares brought together, and the right-hand formula is **Lagrange interpolation** at \(x = 0\). Any \(t\) points determine a degree-\((t-1)\) polynomial exactly; with \(t - 1\) points, *every* value of \(s\) is equally consistent, so the shares reveal nothing at all.

> [!EXAMPLE] A 3-of-5 split you can do by hand
> Modulo \(p = 97\), take \(s = 42\) and \(f(x) = 42 + 7x + 3x^2\). The shares are \(f(1) = 52\), \(f(2) = 68\), \(f(3) = 90\), \(f(4) = 21\), \(f(5) = 55\). From the first three, the Lagrange weights at 0 are \(\tfrac{2 \cdot 3}{1 \cdot 2} = 3\), \(\tfrac{1 \cdot 3}{(-1) \cdot 1} = -3\) and \(\tfrac{1 \cdot 2}{(-2)(-1)} = 1\), so \(s = 3 \cdot 52 - 3 \cdot 68 + 1 \cdot 90 = 42\). The main demo does the same over the prime \(2^{127} - 1\) for Harbor's 120-bit recovery secret.

A Shamir **backup** has one weak moment: to use the secret, someone reconstructs it on one machine. **Threshold signatures** avoid that moment. Each party holds a share of a signing key and the parties run a protocol that outputs an ordinary signature for the group's public key; the full private key never exists anywhere. For Schnorr-style signatures this is simple, because the signature equation is linear (\(s = r + cx\) adds up across parties — the main demo signs with three shares). ECDSA is not linear, so threshold ECDSA needs heavier machinery; Fireblocks' MPC-CMP protocol, built on Canetti, Makriyannis and Peled's 2020 design, signs in one online round. MPC wallets, exchange custody systems and NEAR's chain signatures ([[near]]), which let one NEAR account sign transactions for other chains, all rest on this.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Three council members sign with key shares; the combined signature verifies against the group key, and the full key never exists">
<defs><marker id="confidential-compute-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="16" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="35" text-anchor="middle" class="fx-t-b">Remi · x₁</text><text x="96" y="51" text-anchor="middle" class="fx-t-sm">one share of the key</text>
<rect x="16" y="76" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="95" text-anchor="middle" class="fx-t-b">Sam · x₂</text><text x="96" y="111" text-anchor="middle" class="fx-t-sm">one share of the key</text>
<rect x="16" y="136" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="155" text-anchor="middle" class="fx-t-b">Council 3 · x₃</text><text x="96" y="171" text-anchor="middle" class="fx-t-sm">one share of the key</text>
<rect x="240" y="30" width="200" height="44" rx="8" class="fx-box2"/><text x="340" y="49" text-anchor="middle" class="fx-t">round 1: publish Rᵢ = rᵢG</text><text x="340" y="65" text-anchor="middle" class="fx-t-sm">R = R₁ + R₂ + R₃, c = H(R‖P‖m)</text>
<rect x="240" y="116" width="200" height="44" rx="8" class="fx-box2"/><text x="340" y="135" text-anchor="middle" class="fx-t">round 2: sᵢ = rᵢ + c·xᵢ</text><text x="340" y="151" text-anchor="middle" class="fx-t-sm">s = s₁ + s₂ + s₃</text>
<line x1="176" y1="38" x2="237" y2="50" class="fx-line" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="98" x2="237" y2="58" class="fx-line" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="158" x2="237" y2="66" class="fx-line" marker-end="url(#confidential-compute-ah)"/>
<line x1="176" y1="46" x2="237" y2="128" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="106" x2="237" y2="136" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="166" x2="237" y2="144" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/>
<line x1="340" y1="74" x2="340" y2="113" class="fx-line" marker-end="url(#confidential-compute-ah)"/>
<rect x="490" y="72" width="176" height="60" rx="8" class="fx-ok"/><text x="578" y="94" text-anchor="middle" class="fx-t-b">signature (R, s)</text><text x="578" y="112" text-anchor="middle" class="fx-t-sm">valid: sG = R + cP</text><text x="578" y="126" text-anchor="middle" class="fx-t-sm">P = P₁ + P₂ + P₃</text>
<line x1="440" y1="138" x2="487" y2="112" class="fx-line-ok" marker-end="url(#confidential-compute-ah)"/>
<text x="340" y="206" text-anchor="middle" class="fx-t-bad">x = x₁ + x₂ + x₃ is never computed by anyone, anywhere</text>
</svg>
<figcaption>Figure 2 · A 3-of-3 threshold Schnorr signature, as in the main demo. Each member contributes a nonce in round 1 and a partial signature in round 2; the sum verifies against the group key \(P\), built from public key shares. Schemes such as FROST add Shamir shares and Lagrange weights so that any \(t\) of \(n\) members can sign.</figcaption>
</figure>

**The costs.** MPC trades computation for communication. In the classic honest-majority protocols, every multiplication gate requires each party to send a message to every other party:

$$
\text{messages per multiplication} \approx n(n-1)
$$

where \(n\) is the number of parties. Thirteen parties exchange \(13 \times 12 = 156\) messages per multiplication, so a circuit with a million multiplications needs about 156 million messages, and speed is bounded by the network, not the processors. Two-party computation often uses **garbled circuits** instead, an approach dating back to the 1980s.

**Implementations fail too.** In August 2023 two disclosures hit MPC wallets: **BitForge** (Fireblocks) found flaws in GG18, GG20 and Lindell17 implementations at more than 15 wallet providers, and **TSSHOCK** (Verichains) showed key extraction after one or two signatures. The mathematics was sound; the implementations skipped checks.

> [!HISTORY] The sugar-beet auction (2008)
> The first large practical use of MPC was agricultural. In January 2008 Danish farmers traded sugar-beet production contracts in a double auction whose bids were secret-shared among three parties — the farmers' association, the sugar company and the research project — so the market-clearing price was computed without anyone seeing an individual bid.

In 2026 several networks sell MPC as infrastructure: Arcium on Solana (Mainnet Alpha since February 2, 2026), Ika on Sui (mainnet July 2025) and Nillion, among others.

### ④ TEEs: sealed hardware, remote attestation and the 2025–26 attacks

A **trusted execution environment** is an isolated area of a processor whose memory is encrypted and hidden from the operating system, the hypervisor and the machine's owner. Intel SGX isolated small enclaves (now deprecated on client CPUs); **Intel TDX** and **AMD SEV-SNP** protect whole virtual machines; AWS offers Nitro Enclaves; NVIDIA's H100 and later GPUs add confidential computing for AI workloads, paired with a confidential CPU VM.

The key feature is **remote attestation**. The processor measures (hashes) the code it loaded and produces a **quote**: that measurement, signed with a key that chains up to the vendor. A remote user checks the quote and sends secrets only to an enclave running exactly the expected code. TEEs are fast — tuned GPU-TEE overheads are in the single-digit percent — which is why they appear wherever latency matters.

That speed comes with a different trust model. You trust the vendor's keys and design, and the physical security of the machine. Research in 2025–26 showed how much that second part matters:

> [!WARN] Physical attacks on TEEs (2025–26)
> **Battering RAM** (October 2025) used a DDR4 memory interposer costing about $50. **WireTap** extracted an SGX attestation key in about 45 minutes. **TEE.fail** (October 28, 2025) used a DDR5 interposer costing under $1,000 to forge TDX attestation quotes, and extracted Secret Network's consensus seed and secrets from BuilderNet. **DDRop** (September 2026) cost about $159. Intel's position is that physical interposers are "outside the scope" of its threat model, so there is no CVE. As Flashbots put it in April 2026, attestation "provides no evidence of the processor's physical location" — a valid quote does not prove the machine is not on an attacker's bench.

TEEs are in production anyway, usually where a failure is recoverable or backed by other checks:

- **Private order flow**: Flashbots' **BuilderNet** builds Ethereum blocks inside TDX machines, so searchers can send bundles without revealing them to the builder operator; it built about 19% of relay-delivered blocks in the week to September 27, 2026 ([[mev]]). Unichain has run a TEE block builder since May 2025.
- **Proof systems**: Taiko requires two proofs, at least one of them ZK — "a TEE-only pair … is not accepted"; Base's Azul upgrade combines TEE and ZK proofs.
- **Private AI**: NEAR AI runs private inference inside Intel TDX with NVIDIA confidential computing ([[verifiable-ai]]).
- **Private chains**: Secret Network (SGX, now also TDX/SEV) and Oasis (Sapphire; ROFL on mainnet since July 2025).

### ⑤ Choosing and combining: a design guide

| | FHE | MPC | TEE | ZK proof |
|---|---|---|---|---|
| Who sees the data | nobody (until decryption) | nobody alone | the chip | only the prover |
| You trust | the math + key committee | fewer than \(t\) collude | vendor + physical security | the math (+ setup, if any) |
| Speed | very slow per operation | network-bound | near native | slow to prove, fast to verify |
| Typical failure | key committee colludes | parties collude; buggy implementations | side channels, interposers | circuit bugs |
| 2026 examples | Zama, ERC-7984 | MPC wallets, Arcium, chain signatures | BuilderNet, Unichain, NEAR AI | rollups, Zcash, Aztec |

One sentence per technique: **ZK verifies someone else's computation; FHE computes on ciphertext but still needs someone to decrypt; MPC computes jointly assuming non-collusion; a TEE is fast but trusts the chip vendor and whoever physically hosts it.**

Real systems combine them. Zama pairs FHE with an MPC committee for decryption. Taiko and Base pair TEEs with ZK proofs, so that breaking the TEE alone is not enough. MPC wallets often run each share inside a TEE. For Harbor, the sealed-bid auction fits FHE (few bids, value in hiding losing bids), the treasury's signing keys fit a threshold signature across independent council members, and nothing that holds real money should rest on a TEE alone.

## @analogy
Think of three ways to get a tax return prepared by someone you do not want reading your finances.

With **FHE**, you mail your papers inside a locked glovebox. The accountant works through rubber gloves, never seeing a page, and mails back a locked box containing the finished return. It works, but everything takes a hundred times longer — and someone still holds the key that opens the box at the end.

With **MPC**, you shred each page into three stacks of random-looking strips and send one stack to each of three accountants. Each works on meaningless strips; only when all three pass their partial results back does the finished return appear. You are safe unless the accountants meet for coffee and compare strips — and they spend most of their time on the phone to each other.

With a **TEE**, you send your papers to a sealed office in a building whose maker certifies: "this office is locked and the accountant inside follows exactly this checklist". It is fast and convenient. But you are trusting the building's maker, and a determined burglar with a $1,000 tool once got into such an office.

Where the analogy breaks: none of these is a person's discretion. FHE and MPC guarantees are mathematical, provided the key holders or parties behave as assumed, and a TEE's certificate is a real cryptographic signature — just one whose meaning depends on hardware you cannot inspect.

## @misconceptions
- **"FHE is too slow to use on chain."** — Zama's mainnet has run since December 31, 2025 at about 20 transactions per second by its own figure. That is slow next to plaintext, but enough for payments, auctions and confidential balances.
- **"FHE removes the need to trust anyone."** — Someone must decrypt results. On chain that key sits with a threshold committee, and a regulator or court can still act on the issuer of a wrapped token, as the cUSDC freeze showed.
- **"Not even the host can read a TEE's memory."** — Physical interposers costing $50 to $1,000 extracted secrets and forged attestations in 2025–26. TEEs raise the cost of attack; they do not make the host irrelevant.
- **"MPC wallets can't leak keys."** — BitForge and TSSHOCK (2023) extracted keys from flawed implementations. The protocols were sound; the code skipped checks.
- **"Shamir secret sharing and threshold signing are the same thing."** — A Shamir backup reconstructs the key on one machine when used; a threshold signature produces a valid signature while the full key never exists anywhere.
- **"TFHE means threshold FHE, and every confidential chain uses FHE."** — TFHE is FHE over the Torus; threshold decryption is added separately. Inco Lightning, for example, is TEE-based.

## @takeaways
- FHE computes on ciphertexts: additions and multiplications on encrypted data, limited by noise (\(|e| < \Delta/2\)) and made unlimited by bootstrapping — at a large speed cost, with a key committee deciding what gets decrypted.
- Exponential ElGamal, \((rG,\ mG + rK)\), is additively homomorphic: a Pedersen commitment whose key someone holds.
- MPC splits secrets among parties: Shamir shares, Lagrange reconstruction and threshold signatures that never assemble the key; it is network-bound (about \(n(n-1)\) messages per multiplication) and fails if \(t\) parties collude or the code is wrong.
- TEEs run plaintext inside attested hardware — fast, but you trust the vendor and physical security; 2025–26 interposer attacks broke real deployments.
- Serious systems combine them (FHE + MPC key management, TEE + ZK proofs), matching each trust assumption to what is at stake.

## @quiz
1. Six encrypted yes/no votes are added together as exponential-ElGamal ciphertexts. What can the key holders learn when they decrypt the sum?
   - [ ] Every individual vote, since the sum contains them all
   - [x] Only the total number of yes votes
   - [ ] Nothing, because a sum of ciphertexts cannot be decrypted
   - [ ] The total and the identity of the last voter
   > Adding ciphertexts gives an encryption of \(\sum v_i\) with combined randomness. Decrypting it reveals the total; no individual ciphertext is ever decrypted.
2. Why does Zama keep its FHE decryption key in a threshold MPC committee (13 nodes, 2/3 rule)?
   - [ ] Because FHE ciphertexts can only be added by a committee
   - [ ] To make encryption faster
   - [x] Because whoever holds the key could read every encrypted value, so no single party should hold it
   - [ ] Because the chain requires 13 validators
   > FHE hides data from the computers doing the work, but the decryption key sees everything. Splitting it means a decryption happens only when a supermajority of independent nodes agrees.
3. A 3-of-5 Shamir split: Mallory steals two shares. What does Mallory learn about the secret?
   - [ ] Two thirds of its bits
   - [ ] Enough to guess it with about 50% probability
   - [ ] The secret, if the shares are adjacent
   - [x] Nothing: with two points, every possible secret is equally consistent with some degree-2 polynomial
   > \(t - 1\) shares of a degree-\((t-1)\) polynomial leave \(f(0)\) completely undetermined. This is information-theoretic, not just computationally hard.
4. What did TEE.fail (October 2025) demonstrate?
   - [x] A memory interposer costing under $1,000 could forge TDX attestation quotes and extract secrets from deployed systems
   - [ ] That FHE bootstrapping can be broken in 13 ms
   - [ ] That MPC wallets leak keys after one signature
   - [ ] That remote attestation cannot be implemented on GPUs
   > It extracted Secret Network's consensus seed and BuilderNet secrets. Intel considers physical interposers outside its threat model, which is why TEE designs pair hardware with other safeguards.
5. What is the key difference between a Shamir backup of Harbor's treasury key and a threshold signature by the council?
   - [ ] Shamir needs more shares than threshold signing
   - [ ] Threshold signatures use hashes, Shamir uses curves
   - [ ] Shamir is only for Bitcoin keys
   - [x] Using a Shamir backup reconstructs the full key on one machine; a threshold signature is produced without the full key ever existing
   > The reconstruction moment is the weak point of a backup. Threshold signing moves the whole signing protocol into MPC, so there is never a single key to steal.
6. An MPC network with 13 parties evaluates one multiplication gate in a classic honest-majority protocol. About how many messages does that take?
   - [ ] 13
   - [x] 156
   - [ ] 26
   - [ ] 169
   > Each party sends one message to each of the other 12: \(13 \times 12 = 156\). Multiply by the number of multiplication gates and the network, not the CPU, becomes the bottleneck.

## @further
- [Zama Protocol litepaper](https://docs.zama.org/protocol/zama-protocol-litepaper) — how FHE coprocessors and the threshold key service fit together, and the throughput claims.
- [Gentry, Fully homomorphic encryption using ideal lattices (STOC 2009)](https://dl.acm.org/doi/10.1145/1536414.1536440) — the first FHE construction and the bootstrapping idea.
- [Secure multiparty computation goes live (eprint 2008/068)](https://eprint.iacr.org/2008/068) — the Danish sugar-beet auction.
- [Canetti, Makriyannis, Peled: UC non-interactive, proactive, threshold ECDSA (eprint 2020/492)](https://eprint.iacr.org/2020/492) — the basis of one-round MPC signing.
- [Fireblocks: BitForge](https://www.fireblocks.com/blog/bitforge-fireblocks-researchers-uncover-vulnerabilities-in-over-15-major-wallet-providers/) — how sound MPC protocols leaked keys through implementation shortcuts.
- [TEE.fail](https://tee.fail/) — the DDR5 interposer attack on Intel TDX and AMD SEV-SNP.
- [Flashbots: Mind the gap](https://writings.flashbots.net/mind-the-gap-tee-poc) — what TEE attestation proves, and what it does not.

## @next
Privacy tools now work well enough that the hard questions are no longer only technical. Can a government sanction a piece of code? Is the developer of a non-custodial mixer a money transmitter? How can a user stay private and still prove their money is clean? [[privacy-law]] follows the Tornado Cash cases and the selective-disclosure designs that answer them.
