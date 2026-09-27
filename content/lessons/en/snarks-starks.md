---
id: snarks-starks
prereqs: circuits, data-availability
demo: snarks-starks
---

# SNARKs & STARKs: Polynomial Commitments & Trusted Setups

## @hook
For a real program, the polynomial identity from the last lesson has degree in the millions. A SNARK lets Ethereum check it with a proof of about 256 bytes and roughly 200,000 gas; a STARK does it with nothing but hash functions and no trusted setup, at the price of a proof hundreds of kilobytes long. Both rest on one move: lock in a polynomial, then test it at a point nobody could predict.

## @bridge
[[circuits]] reduced any computation to a single identity, \(A(x)B(x) - C(x) = H(x)Z(x)\). [[data-availability]] used a 48-byte KZG commitment to seal every blob and promised to explain how it works. This lesson keeps that promise. It shows how a prover can commit to a giant polynomial and convince a verifier with a handful of bytes, and why the two big families, SNARKs and STARKs, make opposite trade-offs. It builds Idea ② — verification: making the check of a computation exponentially cheaper than the computation.

## @intuition
Imagine Remi hands Sam a table of a million numbers and claims they all come from one simple formula, a polynomial of low degree. Sam cannot read a million numbers, let alone redo the computation behind them. Two observations save Sam.

**First, polynomials are rigid.** Two *different* polynomials of degree \(d\) can agree on at most \(d\) points. So if Remi's claim is false and the true table differs from any low-degree formula, it disagrees with the claimed one almost everywhere. Sam picks one point at random in a huge field and compares: a lie survives only if Sam happens to land on one of at most \(d\) coincidences out of \(|\mathbb{F}|\) possibilities. With \(d\) a million and a 254-bit field, that is about one chance in \(10^{70}\). This is the **Schwartz–Zippel lemma**, and it is why a single random evaluation can stand in for checking millions of constraints.

**Second, order matters.** If Remi knew in advance which point Sam would test, Remi could make the table correct at that one point and wrong everywhere else. So Remi must first **commit** to the whole polynomial, publishing a short fingerprint that cannot later be opened to a different polynomial. Only then does Sam choose the random point. Finally Remi **opens** the commitment at that point: reveals the value there, together with a short proof that the value matches the fingerprint. Commit, challenge, open: it is the cave from [[zk-intuition]] again, with a polynomial instead of a branch.

Try the random-point test yourself. Watch how often a cheater slips through in a tiny field and how the chance vanishes in a large one:

::demo[snarks-starks-sz]

Everything else in this lesson is about *how to commit*. There are two main answers:

- **KZG commitments** fold the whole polynomial into one elliptic-curve point, 48 bytes, and open it with another 48 bytes. The catch: they need a secret number from a **trusted setup** ceremony, a secret that must be destroyed afterwards. SNARKs such as Groth16 and PLONK are built this way, and so are Ethereum's blobs.
- **FRI and Merkle commitments** hash the polynomial's values into a Merkle tree and check low degree by repeatedly folding the polynomial in half. No secrets and no ceremony (the system is **transparent**), and nothing an ideal quantum computer could break, but the proofs are hundreds of kilobytes. This is how **STARKs** work.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="SNARK and STARK pipelines side by side">
<defs><marker id="snarks-starks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="220" y="10" width="240" height="40" rx="8" class="fx-box2"/>
<text x="340" y="35" text-anchor="middle" class="fx-t-b">circuit → polynomials</text>
<line x1="280" y1="50" x2="170" y2="76" class="fx-line" marker-end="url(#snarks-starks-ah)"/>
<line x1="400" y1="50" x2="510" y2="76" class="fx-line" marker-end="url(#snarks-starks-ah)"/>
<text x="170" y="96" text-anchor="middle" class="fx-t-b">SNARK (KZG-based)</text>
<text x="510" y="96" text-anchor="middle" class="fx-t-b">STARK (FRI-based)</text>
<rect x="40" y="108" width="260" height="40" rx="8" class="fx-hl"/>
<text x="170" y="133" text-anchor="middle" class="fx-t">commit: one curve point, 48 B</text>
<rect x="380" y="108" width="260" height="40" rx="8" class="fx-ok"/>
<text x="510" y="133" text-anchor="middle" class="fx-t">commit: Merkle root of evaluations</text>
<rect x="40" y="160" width="260" height="40" rx="8" class="fx-box"/>
<text x="170" y="185" text-anchor="middle" class="fx-t">challenge τ: hash of the commitments</text>
<rect x="380" y="160" width="260" height="40" rx="8" class="fx-box"/>
<text x="510" y="185" text-anchor="middle" class="fx-t">challenges β: hash of each layer</text>
<rect x="40" y="212" width="260" height="40" rx="8" class="fx-hl"/>
<text x="170" y="237" text-anchor="middle" class="fx-t">open + check with a pairing</text>
<rect x="380" y="212" width="260" height="40" rx="8" class="fx-ok"/>
<text x="510" y="237" text-anchor="middle" class="fx-t">fold, then spot-check with queries</text>
<text x="170" y="274" text-anchor="middle" class="fx-t-sm">~256 B proof · ~200–300k gas · trusted setup</text>
<text x="510" y="274" text-anchor="middle" class="fx-t-sm">~100s of kB · hashes only · no setup</text>
</svg>
<figcaption>Figure 1 · One recipe, two commitment schemes. Both turn the circuit into polynomials, commit, derive random challenges by hashing (Fiat–Shamir), and open at those points. KZG buys tiny proofs with a trusted setup and pairing-friendly curves; FRI buys transparency and plausible post-quantum security with bigger proofs.</figcaption>
</figure>

> [!THINK] Why must the random point be unknown to the prover when the polynomials are committed? What could a prover do who knew \(\tau\) in advance?
> Predict before you open the answer.
> ---
> The prover could skip the real polynomials entirely. The verifier's check is one equation among four numbers: \(A(\tau)B(\tau) - C(\tau) = H(\tau)Z(\tau)\). Knowing \(\tau\), a cheater picks any values for \(A(\tau)\), \(B(\tau)\), \(C(\tau)\), computes \(Z(\tau)\) and solves for the "\(H(\tau)\)" that makes the equation true, with no valid witness at all. That is why KZG hides \(\tau\) inside curve points from a ceremony, and why Fiat–Shamir derives challenges from a hash of the commitments, so they exist only after the prover is locked in.

> [!REMI] Choosing a proof system for Harbor
> Remi's contractor has the eligibility circuit. Now they must pick how to prove it, on Base, for every player who enters the Harbor Cup. Groth16 gives the smallest proof and the cheapest check but needs a ceremony for this particular circuit. PLONK-style systems need one universal ceremony, reusable for any circuit. A STARK needs no ceremony at all but produces a proof far too big to post as is. Part ⑥ makes the call with numbers.

We'll take it in six parts:

- ① The recipe: random points, commitments and Fiat–Shamir
- ② KZG: a whole polynomial in one curve point
- ③ Trusted setups: toxic waste and 1-of-N ceremonies
- ④ Groth16 and PLONK: sizes and gas on Ethereum
- ⑤ STARKs and FRI: folding a polynomial in half
- ⑥ Security bits, the 2025 soundness shock, and the state of play

## @mechanics

### ① The recipe: random points, commitments and Fiat–Shamir

The Schwartz–Zippel lemma, stated for one variable:

$$
\Pr_{r \leftarrow \mathbb{F}}\big[f(r) = g(r)\big] \le \frac{d}{|\mathbb{F}|} \quad \text{for } f \ne g
$$

where \(f\) and \(g\) are different polynomials of degree at most \(d\), \(r\) is drawn uniformly from the field \(\mathbb{F}\), and \(|\mathbb{F}|\) is the number of field elements. The reason is short: \(f - g\) is a nonzero polynomial of degree at most \(d\), so it has at most \(d\) roots.

How big must the field be? Three cases, computed with the course engine:

- A circuit whose polynomials have degree \(d = 10^6\), over the BN254 field (\(|\mathbb{F}| \approx 2^{254}\)): \(10^6 / 2^{254} \approx 4.57 \times 10^{-71} \approx 2^{-233.7}\). One point is overwhelming evidence.
- Degree 10 over \(\mathbb{F}_{97}\): \(10/97 \approx 10.3\%\). Useless, which is why the course's toy examples are for reading, not for security.
- Degree \(10^6\) over the 31-bit BabyBear field: \(10^6 / 2^{31} \approx 4.7 \times 10^{-4}\), only about 11 bits. Systems built on small fields therefore draw their random challenges from an **extension field**, four copies of the base field glued together, about 124 bits.

A modern proof system strings this together into a **polynomial interactive oracle proof**, then removes the interaction with Fiat–Shamir ([[zk-intuition]]):

1. The prover commits to its polynomials, for a QAP \(A\), \(B\), \(C\) and \(H\).
2. The challenge \(\tau\) is computed as a hash of those commitments and the public inputs.
3. The prover opens each commitment at \(\tau\), giving values and short opening proofs.
4. The verifier checks the openings, computes \(Z(\tau)\) itself, and tests \(A(\tau)B(\tau) - C(\tau) = H(\tau)Z(\tau)\).

What differs between systems is the commitment scheme in steps 1 and 3.

### ② KZG: a whole polynomial in one curve point

A **KZG commitment** (Kate, Zaverucha and Goldberg, 2010) works on a pairing-friendly elliptic curve with generators \(G_1\) and \(G_2\). A setup ceremony produces the **structured reference string**: the points \(G_1, \tau G_1, \tau^2 G_1, \dots, \tau^d G_1\) and \(\tau G_2\), for a secret \(\tau\) that nobody keeps. To commit to \(f(x) = \sum_i f_i x^i\), the prover combines the published points:

$$
C = \sum_{i=0}^{d} f_i \,(\tau^i G_1) = f(\tau)\,G_1
$$

where \(f_i\) are the coefficients and \(\tau^i G_1\) the setup points. The prover computes \(f(\tau)G_1\) without ever knowing \(\tau\): the secret stays hidden "in the exponent".

To **open** at a point \(z\), the prover claims \(y = f(z)\). If the claim is true, \(f(x) - y\) has a root at \(z\), so it divides exactly by \(x - z\), giving a quotient polynomial \(q(x) = (f(x) - y)/(x - z)\). The proof is one more point, \(\pi = q(\tau)G_1\). The verifier checks

$$
e\big(C - y\,G_1,\; G_2\big) = e\big(\pi,\; \tau G_2 - z\,G_2\big)
$$

where \(e\) is a **pairing**, a function on curve points with the single property \(e(aG_1, bG_2) = e(G_1, G_2)^{ab}\). "In the exponent", both sides say \(f(\tau) - y = q(\tau)(\tau - z)\). If \(y\) were wrong, no polynomial \(q\) would exist, and a cheater would have to guess \(\tau\).

> [!EXAMPLE] KZG with the numbers in plain sight
> Take the quotient from [[circuits]], \(f(x) = 72x^2 + 44x + 61\) over \(\mathbb{F}_{97}\), and open it at \(z = 5\):
> - the claimed value is \(y = f(5) = 44\);
> - the quotient is \(q(x) = (f(x) - 44)/(x - 5) = 72x + 16\), with no remainder;
> - with a toy secret \(\tau = 11\): \(f(11) = 42\) and \(q(11) = 32\);
> - check: \(f(\tau) - y = 42 - 44 \equiv 95\), and \(q(\tau)(\tau - z) = 32 \times 6 = 192 \equiv 95\). Equal.
>
> In real KZG the verifier never sees 42 or 32, only the curve points \(42\,G_1\) and \(32\,G_1\) and the pairing check. On BLS12-381 each point compresses to **48 bytes**, which is exactly the size of an EIP-4844 blob commitment and its proof. Ethereum's point-evaluation precompile at `0x0A` runs this check for 50,000 gas, and ZK rollups use it to bind their validity proofs to the blob data they posted ([[data-availability]]).

### ③ Trusted setups: toxic waste and 1-of-N ceremonies

Everything in KZG depends on nobody knowing \(\tau\). If someone does, forging is trivial. Keep the toy numbers and suppose Mallory knows \(\tau = 11\) and wants to "prove" the false claim \(f(5) = 50\). Mallory needs \(\pi\) with \(f(\tau) - 50 = \pi(\tau - 5)\), so \(\pi = (42 - 50)/6 \equiv 31\). Check: \(31 \times 6 = 186 \equiv 89\), and \(42 - 50 \equiv 89\). The forged opening passes. For a SNARK, that means proofs of false statements: in a privacy coin, money from nothing. \(\tau\) is therefore called **toxic waste**.

A **ceremony** makes the waste disappear without trusting any single person. Participants take turns: each one mixes a fresh secret \(\tau_k\) into the current points (multiplying the \(i\)-th point by \(\tau_k^i\)), publishes the result with a proof of correct work, and deletes \(\tau_k\). The final secret is the product of all of them:

$$
\tau = \tau_1 \cdot \tau_2 \cdots \tau_N
$$

where \(\tau_k\) is participant \(k\)'s contribution and \(N\) the number of participants. Nobody knows \(\tau\) unless *every* participant kept and shared their piece. Security is **1-of-N**: one honest participant who really deleted their secret is enough.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="A powers-of-tau ceremony: each participant multiplies in a secret and deletes it">
<defs><marker id="snarks-starks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="40" width="110" height="60" rx="8" class="fx-box2"/>
<text x="75" y="66" text-anchor="middle" class="fx-t-b">start</text>
<text x="75" y="86" text-anchor="middle" class="fx-t-sm">τ = 1</text>
<rect x="170" y="40" width="110" height="60" rx="8" class="fx-box"/>
<text x="225" y="66" text-anchor="middle" class="fx-t-b">participant 1</text>
<text x="225" y="86" text-anchor="middle" class="fx-t-sm">× τ₁, delete τ₁</text>
<rect x="320" y="40" width="110" height="60" rx="8" class="fx-box"/>
<text x="375" y="66" text-anchor="middle" class="fx-t-b">participant 2</text>
<text x="375" y="86" text-anchor="middle" class="fx-t-sm">× τ₂, delete τ₂</text>
<text x="465" y="74" text-anchor="middle" class="fx-t-b">…</text>
<rect x="500" y="40" width="160" height="60" rx="8" class="fx-hl"/>
<text x="580" y="66" text-anchor="middle" class="fx-t-b">final SRS</text>
<text x="580" y="86" text-anchor="middle" class="fx-t-sm">τ = τ₁ · τ₂ ⋯ τ_N</text>
<line x1="130" y1="70" x2="166" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="280" y1="70" x2="316" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="430" y1="70" x2="452" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="478" y1="70" x2="496" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<rect x="20" y="126" width="640" height="46" rx="8" class="fx-area-ok"/>
<text x="340" y="146" text-anchor="middle" class="fx-t-b">secure if at least one participant really deleted their secret</text>
<text x="340" y="164" text-anchor="middle" class="fx-t-sm">Ethereum's KZG ceremony (2023): 141,416 contributions, so a forger would need all of them</text>
</svg>
<figcaption>Figure 2 · A powers-of-tau ceremony. Each contribution re-randomizes the secret; the published points never reveal it. The trust assumption is "at least one of \(N\)", so adding participants only helps.</figcaption>
</figure>

History, with dates:

| Ceremony | When | Participants | Notes |
|---|---|---|---|
| Zcash Sprout | 2016 | 6 | machines destroyed afterwards |
| Zcash Powers of Tau | 2017–18 | 87 contributions | universal first phase for Sapling |
| Ethereum KZG Summoning | Jan 13 – Aug 8, 2023 (208 days) | **141,416** contributions | for EIP-4844 blobs; 1-of-N |

Two kinds of setup matter for builders. Groth16 needs a **circuit-specific** setup: change the circuit and you need a new second phase. PLONK and KZG-based systems use a **universal** setup: one ceremony serves every circuit up to a maximum size, and it is **updatable**, since anyone can add a contribution later.

**A setup bug that could have minted Zcash from nothing.** On March 1, 2018, a cryptographer found that the parameters generated for Zcash's original proof system (BCTV14) contained extra elements that would have let an attacker forge proofs, and so create counterfeit shielded coins. The fix shipped quietly with the Sapling upgrade on October 28, 2018, and the bug was disclosed on February 5, 2019; there was no evidence it had been exploited. The lesson: the setup is part of the security proof, and a mistake in what it publishes is as dangerous as a leaked \(\tau\).

### ④ Groth16 and PLONK: sizes and gas on Ethereum

**Groth16** (2016) is the smallest pairing-based SNARK in wide use. A proof is three curve points, \(A\) and \(C\) in \(G_1\) and \(B\) in \(G_2\), and verification is one pairing-product equation. The size depends on curve and encoding: 128 bytes compressed on BN254, 192 bytes on BLS12-381 (Zcash's constant), and **256 bytes** as uncompressed calldata to an Ethereum verifier. Since 2019 (EIP-1108), a BN254 pairing check costs \(34{,}000k + 45{,}000\) gas for \(k\) pairings. Groth16 needs four, plus one elliptic-curve multiplication and addition per public input:

$$
g_{\text{verify}} \approx \underbrace{34{,}000 \times 4 + 45{,}000}_{181{,}000} + 6{,}150\,\ell
$$

where \(\ell\) is the number of public inputs and 6,150 gas is one ECMUL (6,000) plus one ECADD (150). With 4 public inputs that is 205,600 gas; real verifier contracts land around 200,000–300,000. A generated verifier exposes an interface like this one, from snarkjs:

```solidity
// fragment: the interface of a snarkjs-generated Groth16 verifier
interface IGroth16Verifier {
    // pA and pC are points in G1, pB is a point in G2:
    // 8 numbers of 32 bytes = the 256-byte proof
    function verifyProof(
        uint256[2] calldata pA,
        uint256[2][2] calldata pB,
        uint256[2] calldata pC,
        uint256[1] calldata pubSignals // e.g. out = 35
    ) external view returns (bool);
}
```

**PLONK** (2019) trades a slightly bigger proof for a universal setup: commitments to the wire polynomials, a permutation polynomial for the copy constraints and a quotient polynomial, all opened at a random point with KZG. Descendants such as UltraHonk add lookups and custom gates ([[circuits]]). As a data point, SP1's PLONK wrapper is about 868 bytes and costs about 300,000 gas to verify, against about 260 bytes and 270,000 gas for its Groth16 wrapper (SP1 documentation, September 2026).

What does one verification cost? For a Groth16-wrapped proof at 270,000 gas:

- on Ethereum L1 at a quiet 0.074 gwei: \(270{,}000 \times 0.074 = 19{,}980\) gwei \(\approx 2.0 \times 10^{-5}\) ETH \(\approx \$0.054\) at an illustrative $2,700;
- at a 2021-style 50 gwei: \(270{,}000 \times 50\) gwei \(= 0.0135\) ETH \(\approx \$36\);
- on Base at 0.012 gwei (Remi's max fee from [[first-transaction]]): \(270{,}000 \times 0.012 = 3{,}240\) gwei \(\approx \$0.0087\).

The demo below compares all the common proof types, including the calldata cost of posting them.

::demo[snarks-starks-cost]

### ⑤ STARKs and FRI: folding a polynomial in half

A **STARK** (Ben-Sasson et al., 2018) avoids curves and setups. The prover evaluates each polynomial on a domain several times larger than its degree bound, the **blowup** (4 here, so the **rate** \(\rho = 1/4\)), and commits to the list of values with a Merkle tree. Now the prover must convince the verifier that those committed values really come from a *low-degree* polynomial, not from an arbitrary list. That is the job of **FRI** (Fast Reed–Solomon Interactive Oracle Proof of Proximity).

The key identity splits any polynomial into its even and odd coefficients:

$$
f(x) = f_e(x^2) + x\,f_o(x^2) \;\longrightarrow\; f'(x) = f_e(x) + \beta\,f_o(x)
$$

where \(f_e\) collects the even-power coefficients, \(f_o\) the odd ones, and \(\beta\) is a random challenge. The folded \(f'\) has *half* the degree and lives on a domain of half the size. Fold \(\log_2\) of the degree bound times and an honest prover ends with a constant.

> [!EXAMPLE] One polynomial folded to a constant (over \(\mathbb{F}_{97}\), \(\beta = 5\))
> Start with \(f(x) = 6x^7 + 2x^6 + 9x^5 + 5x^4 + x^3 + 4x^2 + x + 3\), claimed degree below 8.
> - Split: \(f_e(x) = 2x^3 + 5x^2 + 4x + 3\) and \(f_o(x) = 6x^3 + 9x^2 + x + 1\).
> - Fold: \(f_e + 5 f_o = 32x^3 + 50x^2 + 9x + 8\) (degree 3), then \(16x + 53\) (degree 1), then the constant **36**.
>
> In the evaluation view the domains shrink \(32 \to 16 \to 8 \to 4\), and the last layer is \([36, 36, 36, 36]\). A cheater with a degree-11 polynomial who claims "below 8" folds \(11 \to 5 \to 2 \to 1\) and ends with \(89x + 36\), not a constant: rejected.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="FRI layers: degree 7 to 3 to 1 to 0, domain 32 to 16 to 8 to 4">
<defs><marker id="snarks-starks-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="260" height="34" rx="6" class="fx-hl"/>
<text x="150" y="52" text-anchor="middle" class="fx-t">layer 0 · degree 7 · 32 values</text>
<rect x="20" y="80" width="150" height="34" rx="6" class="fx-hl"/>
<text x="95" y="102" text-anchor="middle" class="fx-t">layer 1 · deg 3 · 16</text>
<rect x="20" y="130" width="76" height="34" rx="6" class="fx-hl"/>
<text x="58" y="152" text-anchor="middle" class="fx-t-sm">deg 1 · 8</text>
<rect x="20" y="180" width="40" height="26" rx="6" class="fx-ok"/>
<text x="40" y="198" text-anchor="middle" class="fx-t-b">36</text>
<text x="70" y="198" class="fx-t-sm">deg 0 · 4 values, all equal</text>
<text x="290" y="52" class="fx-t-sm">fold with β₀</text>
<text x="190" y="102" class="fx-t-sm">fold with β₁</text>
<text x="112" y="152" class="fx-t-sm">fold with β₂</text>
<rect x="400" y="30" width="260" height="34" rx="6" class="fx-bad"/>
<text x="530" y="52" text-anchor="middle" class="fx-t">cheater · degree 11 (claims &lt; 8)</text>
<rect x="400" y="80" width="200" height="34" rx="6" class="fx-bad"/>
<text x="500" y="102" text-anchor="middle" class="fx-t">degree 5</text>
<rect x="400" y="130" width="140" height="34" rx="6" class="fx-bad"/>
<text x="470" y="152" text-anchor="middle" class="fx-t">degree 2</text>
<rect x="400" y="176" width="140" height="30" rx="6" class="fx-bad"/>
<text x="470" y="196" text-anchor="middle" class="fx-t-b">89x + 36 ✗</text>
<text x="552" y="196" class="fx-t-bad">not constant</text>
</svg>
<figcaption>Figure 3 · FRI on the standard example. Each fold halves the degree and the domain. An honest degree-7 polynomial reaches a constant after \(\log_2 8 = 3\) folds; a degree-11 cheater still has a line left, so the final check fails.</figcaption>
</figure>

A clever cheater does not fold honestly; it commits to a *fake* constant last layer. The verifier catches this with **queries**: it picks random positions and asks for the values of \(f\) at \(x\) and \(-x\) in each layer, with Merkle paths, then checks that each layer is the correct fold of the one before, using

$$
f'(x^2) = \frac{f(x) + f(-x)}{2} + \beta\,\frac{f(x) - f(-x)}{2x}
$$

where \(f\) is one layer, \(f'\) the next, and the formula recomputes the fold from two values of \(f\). A fake layer must disagree with the true fold at many positions, so each query has a good chance of landing on one. In the main demo the cheater fakes the last layer as \([28, 28, 28, 28]\) while the true fold is \([28, 54, 44, 18]\): each query survives with probability \(1/4\), ten queries with \((1/4)^{10} \approx 10^{-6}\).

::demo[snarks-starks]

Because FRI uses only hashes, STARKs are **transparent** (no setup) and **plausibly post-quantum**: Shor's algorithm breaks the discrete logarithms and pairings under KZG and Groth16 but not hash functions. The price is size: a RISC Zero succinct receipt is about 200 kB, and OpenVM 2.0 proofs are under 300 kB (2026). Modern STARKs also run over small, fast fields: BabyBear and Mersenne-31 are 31-bit primes, and StarkWare's S-two prover, built on Circle STARKs over Mersenne-31, proves Starknet today, according to L2BEAT.

### ⑥ Security bits, the 2025 soundness shock, and the state of play

How many FRI queries are enough? For a list that is far from every low-degree polynomial, one query passes with probability about \(\rho\) under the "up-to-capacity" conjectures, and about \(\sqrt{\rho}\) under what can actually be *proven* (the Johnson bound). With \(s\) queries, simplified:

$$
\begin{aligned}
\lambda_{\text{conjectured}} &\approx s \log_2 \frac{1}{\rho} \\
\lambda_{\text{proven}} &\approx \frac{s}{2} \log_2 \frac{1}{\rho}
\end{aligned}
$$

where \(\lambda\) is the security in bits, \(s\) the number of queries and \(\rho\) the rate (\(1/4\) for a blowup of 4). For 100 bits at \(\rho = 1/4\), that is 50 queries on the conjecture and 100 on the proven bound, twice the proof size and verifier work.

> [!WARN] The 2025 soundness shock
> In October and November 2025, three papers (eprint 2025/2010, 2025/2046 and 2025/2055) refuted the up-to-capacity proximity-gap conjectures that many hash-based systems had used to set their parameters. The Ethereum Foundation summed up the impact as: what was advertised as 100 bits might actually be 80. Moving to provably secure parameters roughly doubles proof size and verifier time, with little extra prover cost, and the EF now requires *provable* security for L1 proofs: 100 bits (a milestone due in May 2026 that had slipped as of September) and then **128 bits with proofs of at most 300 KiB** by the end of 2026. It also funds a $1M "Proximity Prize" for progress on the underlying math, open until the end of 2027.

**Recursion and wrapping.** A proof can verify another proof inside its circuit. Production zkVMs exploit this: they prove fast with STARKs over small fields, recursively compress many proofs into one, and finally **wrap** that proof in a Groth16 or PLONK SNARK so Ethereum pays about 270,000 gas instead of millions ([[zk-rollups]]). The trusted setup reappears only in the last, tiny step; SP1's wrappers reuse the setup from Aztec's Ignition ceremony. For proving Ethereum's own blocks, EIP-8025 (a draft) avoids the EVM altogether: proofs of up to 400 KiB travel over the consensus network and are checked by clients directly ([[zkvms]]).

**The sum-check revival.** A third family verifies claims about sums over a hypercube with the **sum-check protocol** (1990). The prover claims \(\sum_{b \in \{0,1\}^3} g(b) = 36\) for the table \(g = [1, \dots, 8]\) over \(\mathbb{F}_{97}\). Each round it sends a one-variable restriction, and the verifier checks it against the previous claim and replies with a random challenge (11, 22, 33 here): the rounds send \((g_0, g_1) = (10, 26), (91, 95), (89, 90)\), and the final value 25 matches one evaluation of \(g\)'s multilinear extension. A prover claiming 40 can pass every round's local check, but its final value is 14, not 25. Jolt, Binius and SP1 Hypercube build on sum-check and GKR, the "sum-check revival" of 2023–25.

| Family | Proof size | Verify on Ethereum | Setup | Post-quantum? |
|---|---|---|---|---|
| Groth16 | 128–256 B | ~200–300k gas | per circuit | no (pairings) |
| PLONK (KZG) | ~0.9 KB (SP1 wrapper) | ~300k gas | universal, updatable | no |
| STARK (FRI) | ~100–300 kB | not directly; wrapped | none | plausibly yes |
| Lattice-based (research) | e.g. ~58 KB (LaBRADOR) | not in production | none | designed to be |

> [!FACT] Proof systems, as of September 2026
> - Groth16 (2016) and PLONK-family SNARKs dominate on-chain verification; STARKs dominate large-scale proving, usually wrapped in a SNARK for Ethereum.
> - The Ethereum KZG ceremony (2023, 141,416 contributions) secures blob commitments; KZG, Groth16 and PLONK all fall to a future quantum computer, STARKs plausibly do not.
> - The open research problem is provable soundness for hash-based systems at 128 bits with small proofs, after the 2025 refutations.

> [!REMI] Harbor's choice
> For the Cup gate on Base, a proof costs less than a cent to verify either way: at 0.012 gwei, 300,000 gas is \(300{,}000 \times 0.012 = 3{,}600\) gwei \(\approx \$0.0097\). Remi's contractor picks a PLONK-style system with a universal setup, because the eligibility rules will change every season and a per-circuit ceremony for each change would be a liability. Groth16 would save about 30,000 gas per entry; a raw STARK would not fit in a transaction worth sending.

## @analogy
Think of a written exam with a **sealed envelope**. The student writes all the answers, a million of them, seals them in an envelope and hands it over. Only then does the examiner pick one question at random and ask the student to open the envelope at that answer alone. The student's answers are supposed to follow one simple rule, so a student who faked them can match the rule on only a handful of questions; one random question almost surely lands on a fake. That is Schwartz–Zippel with a commitment.

The two families are two kinds of envelope. The KZG envelope is a magic wax seal: it lets the student reveal one answer and prove it belongs to the sealed set, without opening anything else. The seal was cast in a ceremony whose mould had to be destroyed, and if anyone kept the mould, they could fake any answer. The FRI envelope is a stack of small envelopes sealed with fingerprints, the Merkle tree. To show the answers follow a simple rule, the student folds the stack in half again and again under the examiner's random instructions, and the examiner spot-checks a few folds. No mould is needed, but the stack is bulky.

The analogy breaks in useful places. A real exam catches a cheat with a probability you feel; here the numbers are astronomically small, like \(10^{-70}\), yet they are still probabilities, and in 2025 some of the estimates for the folding envelope turned out to be too optimistic. And a real examiner sees the answer that is opened; in a zero-knowledge SNARK the opening itself can be masked so that even the checked value reveals nothing about the witness.

## @misconceptions
- **"A Groth16 proof is always 128 bytes."** — It depends on the curve and encoding: 128 bytes compressed on BN254, 192 on BLS12-381, 256 as uncompressed calldata to an Ethereum verifier.
- **"PLONK has no trusted setup."** — It needs a universal, updatable setup (a structured reference string). Only hash-based systems like STARKs and inner-product-argument systems like Halo 2 are transparent.
- **"A trusted setup means trusting a few people."** — Ceremonies are 1-of-N: one honest, deleted contribution suffices, and Ethereum's KZG ceremony had 141,416.
- **"STARKs are too big to ever be used with Ethereum."** — zkVMs wrap them in Groth16 or PLONK proofs of a few hundred bytes, and EIP-8025 (draft) would carry proofs of up to 400 KiB over the consensus network rather than in the EVM.
- **"The security of hash-based proofs is settled."** — In late 2025 the conjectures behind many parameter choices were refuted; provably secure parameters cost about twice the proof size.

## @takeaways
- One random evaluation catches a false polynomial identity except with probability \(d/|\mathbb{F}|\), about \(2^{-234}\) for degree \(10^6\) over BN254, provided the prover committed before the point was chosen.
- KZG commits to a polynomial with one curve point \(C = f(\tau)G_1\) and opens it with one more, checked by a pairing; the price is a trusted setup whose secret \(\tau\) must be destroyed.
- Ceremonies are 1-of-N; Ethereum's 2023 KZG ceremony had 141,416 contributions. Groth16 needs a per-circuit setup, PLONK a universal one.
- Groth16 proofs are 128–256 bytes and cost about 181,000 + 6,150 gas per public input to verify; PLONK-family proofs are a bit larger and verify for about 300,000 gas.
- STARKs commit with Merkle trees and prove low degree with FRI folding: transparent, plausibly post-quantum, but hundreds of kilobytes, so they are wrapped in SNARKs for Ethereum; their provable security is the open problem after 2025.

## @quiz
1. Two different polynomials of degree at most \(10^6\) are compared at one random point of the BN254 field. Roughly how likely is it that they agree there?
   - [ ] About 50%, since each point either matches or not
   - [ ] About \(10^{-6}\)
   - [x] At most about \(4.6 \times 10^{-71}\)
   - [ ] Exactly zero
   > Schwartz–Zippel: \(\Pr \le d/|\mathbb{F}| = 10^6 / 2^{254} \approx 4.57 \times 10^{-71}\). It is not zero, since the difference polynomial has up to \(10^6\) roots, but it is astronomically small.
2. In KZG, why can the prover compute the commitment \(f(\tau)G_1\) without knowing \(\tau\)?
   - [ ] Because the verifier sends \(\tau\) after the commitment
   - [x] Because the setup published \(\tau^i G_1\) for every power \(i\), and the commitment is a combination of those points weighted by \(f\)'s coefficients
   - [ ] Because \(\tau\) is always zero in practice
   - [ ] Because the prover guesses \(\tau\) by brute force
   > \(C = \sum_i f_i(\tau^i G_1)\). The secret sits "in the exponent" of published points; recovering it would mean solving a discrete logarithm.
3. Mallory learns the toxic waste \(\tau\) of a KZG setup. What can Mallory do?
   - [ ] Nothing, as long as the verifier contract is audited
   - [ ] Read every prover's witness
   - [ ] Only slow down proof verification
   - [x] Forge openings of committed polynomials to false values, so false statements get accepted
   > With \(\tau\) known, a "proof" for any claimed value \(y\) is \(\pi = (f(\tau) - y)/(\tau - z)\), as in the toy example where the false \(f(5) = 50\) passed with \(\pi = 31\). Soundness is lost; the zero-knowledge property is not.
4. Ethereum's KZG ceremony had 141,416 contributions. What must be true for its setup to be secure?
   - [x] At least one contributor generated a random secret and deleted it
   - [ ] A majority of contributors were honest
   - [ ] All contributors deleted their secrets
   - [ ] The Ethereum Foundation kept the final \(\tau\) safe
   > The final secret is the product \(\tau_1 \tau_2 \cdots \tau_N\). Reconstructing it needs every factor, so a single deleted secret protects everyone: 1-of-N trust.
5. In FRI, an honest prover's degree-7 polynomial reaches a constant after three folds. A cheater commits to a fake constant last layer. How does the verifier catch it?
   - [ ] By downloading every layer in full
   - [ ] By checking that the Merkle root is shorter than 32 bytes
   - [x] By querying random positions and checking that each layer is the correct fold of the previous one; a fake layer fails at many positions
   - [ ] It cannot: a constant last layer always passes
   > Each query recomputes \(f'(x^2)\) from \(f(x)\) and \(f(-x)\) and compares it with the committed next layer. In the demo the fake passes at 1 of 4 positions, so \(s\) queries leave a \((1/4)^s\) chance.
6. Why did proof sizes for hash-based systems roughly double in the move to "provable" security after late 2025?
   - [ ] Because Merkle trees had to switch from Keccak to SHA-256
   - [ ] Because a quantum computer broke FRI
   - [ ] Because Ethereum raised calldata prices
   - [x] Because the conjectures that allowed about \(\log_2(1/\rho)\) bits per query were refuted, and the proven bound gives about half as many bits per query
   > With \(\rho = 1/4\): 2 bits per query conjectured versus 1 proven, so 100 bits need about 100 queries instead of 50. The EF summarized it as "what was advertised as 100 bits might actually be 80".

## @further
- [Groth16: On the Size of Pairing-based Non-interactive Arguments (eprint 2016/260)](https://eprint.iacr.org/2016/260) — three group elements and one pairing equation.
- [STARKs: Scalable, transparent, and post-quantum secure computational integrity (eprint 2018/046)](https://eprint.iacr.org/2018/046) — the original STARK paper with FRI at its core.
- [EF: Wrapping up the KZG Ceremony (January 2024)](https://blog.ethereum.org/2024/01/23/kzg-wrap) — how 141,416 contributions were collected and verified.
- [EIP-4844: Shard Blob Transactions](https://eips.ethereum.org/EIPS/eip-4844) — KZG commitments, the point-evaluation precompile and its 50,000-gas price.
- [EF: Shipping an L1 zkEVM #2: The Security Foundations (December 2025)](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) — the proximity-gap refutations and the 100- and 128-bit milestones.
- [Justin Thaler: Proofs, Arguments, and Zero-Knowledge](https://people.cs.georgetown.edu/jthaler/ProofsArgsAndZK.html) — sum-check, KZG, FRI and their security proofs, for the ambitious reader.

## @next
We can now prove any circuit, but writing circuits by hand for something as large as an Ethereum client would take years and invite bugs. What if we proved a CPU instead, and ran ordinary programs on it? [[zkvms]] shows how RISC-V zkVMs prove whole programs, and how that got fast enough to prove every Ethereum block in real time.
