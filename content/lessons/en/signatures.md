---
id: signatures
prereqs: wallets-keys, hashes
demo: signatures
---

# Public Keys & Signatures: Elliptic Curves & ECDSA

## @hook
Remi's private key is a secret number; the address everyone sees is derived from it. A digital signature proves “the holder of that secret approved exactly this message” without revealing the secret — and anyone can check it with a few operations on an elliptic curve. This lesson makes that arithmetic visible, first on a curve small enough to draw, then on the real one.

## @bridge
In [[hashes]] the studio started publishing a fingerprint of every Harbor build, and we hit the limit: Mallory can publish a fingerprint too. In [[wallets-keys]] Remi's address came out of a private key “via secp256k1” with no explanation of why that is safe. This lesson connects the two: public-key signatures, elliptic curves over a finite field, ECDSA, and the recovery trick that lets Ethereum learn who sent a transaction from 65 bytes. It builds Idea ② — verification — and Idea ③ — ownership: whoever can sign for an address controls what it holds.

## @intuition
A signature scheme is three procedures:

1. **Key generation.** Pick a secret number, the **private key** \(\mathsf{sk}\), and compute from it a **public key** \(\mathsf{pk}\) that you can show the world.
2. **Signing.** Combine the private key with a message to produce a short signature \(\sigma\).
3. **Verification.** Anyone holding the message, the signature and the public key can check the signature, and gets a plain yes or no.

Three promises come with it. Anyone can verify; only the holder of \(\mathsf{sk}\) can sign; and the signature belongs to *this exact message* — change one byte of the message and the old signature no longer fits.

How can a public key be computed from a private key but never reversed? Ethereum uses an **elliptic curve**, a set of points satisfying one short equation:

$$
y^{2} = x^{3} + 7
$$

where \(x\) and \(y\) are the coordinates of a point. The magic is that points on this curve can be **added**. Draw a straight line through two points \(P\) and \(Q\) on the curve; it meets the curve at exactly one more point; reflect that third point across the horizontal axis, and the result is called \(P + Q\). To add a point to itself, use the tangent line at that point instead.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Adding two points on the curve y squared equals x cubed plus 7 with the chord rule">
<line x1="40" y1="150" x2="650" y2="150" class="fx-axis"/><line x1="280" y1="8" x2="280" y2="292" class="fx-axis"/>
<path d="M610,288 L564,265 L520,246 L478,231 L438,219 L400,212 L364,208 L331,206 L300,206 L271,206 L244,205 L219,205 L196,203 L176,201 L158,198 L141,194 L127,189 L116,184 L106,178 L98,171 L93,164 L90,157 L89,150 L90,143 L93,136 L98,129 L106,122 L116,116 L127,111 L141,106 L158,102 L176,99 L196,97 L219,95 L244,95 L271,94 L300,94 L331,94 L364,92 L400,88 L438,81 L478,69 L520,54 L564,35 L610,12" fill="none" class="fx-line-thick"/>
<line x1="70" y1="133" x2="590" y2="38" class="fx-line-hl"/>
<line x1="536" y1="48" x2="536" y2="252" class="fx-line-ok fx-dash"/>
<circle cx="100" cy="127" r="6" class="fx-fill-orange"/><text x="92" y="116" text-anchor="end" class="fx-t-hl">P</text>
<circle cx="280" cy="94" r="6" class="fx-fill-blue"/><text x="286" y="82" class="fx-t-blue">Q</text>
<circle cx="536" cy="48" r="6" class="fx-fill-red"/><text x="548" y="70" class="fx-t-bad">third point −R</text>
<circle cx="536" cy="252" r="6" class="fx-fill-green"/><text x="548" y="256" class="fx-t-ok">R = P + Q</text>
<text x="548" y="142" class="fx-t-sm">reflect</text>
<text x="300" y="286" class="fx-t-sm">y² = x³ + 7 over the real numbers</text>
</svg>
<figcaption>Figure 1 · The chord rule. The line through \(P\) and \(Q\) meets the curve at a third point; its mirror image across the \(x\)-axis is \(P + Q\). Doubling (\(P + P\)) uses the tangent at \(P\). On a blockchain the same rule runs on a curve over a finite field, where the picture turns into a scatter of points but the formulas stay the same.</figcaption>
</figure>

Now the one-way street. Fix a public starting point \(G\) (the “generator”). Remi's public key is \(G\) added to itself \(d\) times, where \(d\) is Remi's private key:

$$
Q = d \cdot G = \underbrace{G + G + \cdots + G}_{d \text{ times}}
$$

Going forward is fast: by doubling (\(G, 2G, 4G, 8G, \dots\)) and adding the right doublings together, even a 77-digit \(d\) needs at most 256 doublings and 256 additions — milliseconds on a phone. Going backward, from \(Q\) to \(d\), is the **discrete logarithm problem**, and on a well-chosen curve nobody knows anything much better than trying: about \(2^{128}\) steps.

Real Ethereum keys use a curve over a 256-bit prime field, far too big to draw. So here is the same equation over the numbers 0 to 96, where everything is computed modulo 97. It has 78 points plus one extra “point at infinity”. Add points, double them, and multiply \(G\) by a secret \(k\):

::demo[signatures-curve]

> [!REMI] Remi signs the build fingerprint
> The studio no longer just posts a hash; Remi signs a short announcement with the teaching key (public — never fund it): “Harbor build 0.9.0 sha256:45c1f297…2ef9f3d3”. The wallet computes the 32-byte digest `0xe56bf55e…53af425f` and signs it. The signature is 65 bytes: \(r\) = `0x0ca7ae16…8bedb2ff`, \(s\) = `0x121a753b…4f1c0dd0`, \(v = 27\). A player's software recovers the signer from those bytes alone and gets `0xF4Fc…0fd8`, Remi's address. Change “0.9.0” to “0.9.1” and the same 65 bytes recover `0x6618…e173` — an address nobody owns.

> [!THINK] Mallory copies Remi's valid signature from the 0.9.0 announcement and attaches it to a fake 0.9.1 announcement pointing to a doctored installer. What does a player's wallet show?
> Predict before you open the answer.
> ---
> A different signer. The signature was computed from the hash of the 0.9.0 text; paired with the 0.9.1 text it “recovers” a random address such as `0x6618…e173`, which is not Remi's. A signature cannot be lifted from one message to another. Mallory could sign the fake announcement with Mallory's own key — valid, but it recovers Mallory's address, which is exactly what the player needs to see.

We'll take it in six parts:

- ① Elliptic curves over a finite field: the addition formulas, worked by hand
- ② secp256k1: the curve behind Ethereum's keys, and why \(2^{128}\)
- ③ ECDSA: signing and verifying, with a toy example you can check
- ④ Ethereum's version: 65 bytes, `ecrecover`, low-s and the message prefix
- ⑤ The nonce \(k\): the secret you must never reuse
- ⑥ Other schemes and what comes next (2026): Ed25519, BLS, passkeys, post-quantum

## @mechanics

### ① Elliptic curves over a finite field

A **finite field** \(\mathbb{F}_p\) is the numbers \(0, 1, \dots, p-1\) with addition and multiplication taken modulo a prime \(p\). Division works too: dividing by \(a\) means multiplying by the number \(a^{-1}\) with \(a \cdot a^{-1} \equiv 1 \pmod p\). In \(\mathbb{F}_{97}\), for example, \(56^{-1} = 26\) because \(56 \times 26 = 1{,}456 = 15 \times 97 + 1\).

The curve \(E\) is every pair \((x, y)\) in \(\mathbb{F}_p\) with \(y^2 = x^3 + ax + b\), plus a special point at infinity \(\infty\) that acts as zero (\(P + \infty = P\)). For secp256k1 and our toy, \(a = 0\) and \(b = 7\). The chord-and-tangent picture becomes these formulas:

$$
\lambda = \begin{cases} \dfrac{y_2 - y_1}{x_2 - x_1} & P \ne Q \\[8pt] \dfrac{3x_1^{2} + a}{2y_1} & P = Q \end{cases} \qquad
\begin{aligned} x_3 &= \lambda^{2} - x_1 - x_2 \\ y_3 &= \lambda(x_1 - x_3) - y_1 \end{aligned}
$$

where \(P = (x_1, y_1)\) and \(Q = (x_2, y_2)\) are the points being added, \(\lambda\) is the slope of the chord (or tangent), \((x_3, y_3) = P + Q\), and every operation is modulo \(p\). If \(x_1 = x_2\) and \(y_1 = -y_2\), the line is vertical and the answer is \(\infty\).

> [!EXAMPLE] 2G and 3G on \(y^2 = x^3 + 7\) over \(\mathbb{F}_{97}\)
> Take \(G = (1, 28)\). Check it is on the curve: \(28^2 = 784 = 8 \times 97 + 8\) and \(1^3 + 7 = 8\). ✓
> - **Doubling:** \(\lambda = \dfrac{3 \cdot 1^2}{2 \cdot 28} = \dfrac{3}{56} = 3 \times 26 = 78\); \(x_3 = 78^2 - 1 - 1 = 6{,}082 \equiv 68\); \(y_3 = 78\,(1 - 68) - 28 = -5{,}254 \equiv 81\). So \(2G = (68, 81)\).
> - **Adding \(G\) again:** \(\lambda = \dfrac{28 - 81}{1 - 68} = \dfrac{44}{30} = 44 \times 55 = 92\); \(x_3 = 92^2 - 68 - 1 \equiv 53\); \(y_3 = 92\,(68 - 53) - 81 \equiv 38\). So \(3G = (53, 38)\).
>
> This curve has 79 points including \(\infty\). Since 79 is prime, every point except \(\infty\) generates all of them: \(79 \cdot G = \infty\). The number of points a generator cycles through is its **order** \(n\), here 79.

On this toy curve, finding \(k\) from \(k \cdot G\) takes at most 79 tries. That is the only thing that changes when the prime becomes 256 bits long: the formulas stay, the number of tries explodes.

### ② secp256k1: the curve behind Ethereum's keys

Bitcoin chose, and Ethereum inherited, a curve named **secp256k1** (from the SECG standards: **sec**, **p**rime field, **256** bits, **k**oblitz-type, variant **1**). Its parameters:

- field prime \(p = 2^{256} - 2^{32} - 977\)
- equation \(y^2 = x^3 + 7\) (so \(a = 0\), \(b = 7\))
- generator \(G\) with coordinates `0x79be667e…16f81798` and `0x483ada77…fb10d4b8`
- order of \(G\): \(n\) = `0xffffffff…d0364141`, a prime \(\approx 1.158 \times 10^{77}\); every point is a multiple of \(G\)

A private key is any integer \(d\) with \(1 \le d < n\). The public key is the point \(Q = d \cdot G\): two 32-byte coordinates, 64 bytes in all (33 bytes “compressed”, keeping \(x\) and one byte for the parity of \(y\)). Remi's has \(x\) = `0x2c17488c…4b497400` and \(y\) = `0x9212d3dc…d85d14fa`; compressed it is `0x022c1748…4b497400`. And, as [[wallets-keys]] showed, the address is the last 20 bytes of \(\text{keccak256}(Q)\).

How hard is it to go back? The best known generic attack on the discrete logarithm (Pollard's rho) needs about \(\sqrt{n}\) group operations:

$$
\sqrt{n} \approx \sqrt{2^{256}} = 2^{128} \text{ operations}
$$

where \(n\) is the order of \(G\). At \(10^{18}\) operations per second that is about \(1.08 \times 10^{13}\) years, some 781 times the age of the universe. This is where “128-bit security” comes from, the same level as a 256-bit hash's collision resistance in [[hashes]].

### ③ ECDSA: signing and verifying

**ECDSA** (the Elliptic Curve Digital Signature Algorithm) signs a number \(z\): the message's hash, read as an integer. To sign with private key \(d\):

1. Pick a secret one-time number, the **nonce** \(k\), with \(1 \le k < n\).
2. Compute the point \(R = k \cdot G\) and let \(r\) be its \(x\)-coordinate modulo \(n\).
3. Compute

$$
s = k^{-1}\,(z + r\,d) \bmod n
$$

where \(z\) is the message hash as a number, \(d\) the private key, \(k^{-1}\) the inverse of the nonce modulo \(n\), and \(n\) the curve order. The signature is the pair \((r, s)\).

To verify with the public key \(Q\), compute \(w = s^{-1} \bmod n\) and the point

$$
R' = (z\,w)\,G + (r\,w)\,Q, \qquad \text{accept if } x(R') \bmod n = r
$$

where \(x(R')\) is the \(x\)-coordinate of \(R'\). It works because \(Q = dG\): \((zw)G + (rw)dG = w\,(z + rd)\,G = kG = R\), since \(w = s^{-1} = k / (z + rd)\). The verifier never learns \(d\) or \(k\); it only checks that the two sides meet at the same point.

> [!EXAMPLE] A toy ECDSA signature you can check by hand (curve over \(\mathbb{F}_{97}\), \(n = 79\))
> Private key \(d = 7\), so \(Q = 7G = (12, 38)\). Message hash \(z = 42\). Nonce \(k = 10\): \(R = 10G = (32, 59)\), so \(r = 32\).
> Since \(10 \times 8 = 80 \equiv 1 \pmod{79}\), \(k^{-1} = 8\), and \(s = 8\,(42 + 32 \times 7) = 8 \times 266 = 2{,}128 \equiv 74 \pmod{79}\). Signature: \((r, s) = (32, 74)\).
> **Verify:** \(w = 74^{-1} = 63\) (since \(74 \times 63 = 4{,}662 = 59 \times 79 + 1\)); \(u_1 = 42 \times 63 \equiv 39\), \(u_2 = 32 \times 63 \equiv 41\). Then \(39G + 41Q = 39G + 287G = 326G = 10G\) (because \(326 = 4 \times 79 + 10\)) \(= (32, 59)\), whose \(x\) is \(32 = r\). ✓

On secp256k1 the same steps run with 77-digit numbers. Remi's announcement above has \(z\) = `0xe56bf55e…53af425f`, \(r\) = `0x0ca7ae16…8bedb2ff` and \(s\) = `0x121a753b…4f1c0dd0`.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Remi signs privately; anyone verifies publicly by recovering the address">
<defs><marker id="signatures-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-b">Remi signs (private)</text>
<rect x="20" y="36" width="140" height="44" rx="8" class="fx-box"/><text x="90" y="63" text-anchor="middle" class="fx-t">message m</text>
<rect x="190" y="36" width="140" height="44" rx="8" class="fx-box"/><text x="260" y="63" text-anchor="middle" class="fx-t">z = H(prefix ‖ m)</text>
<rect x="360" y="36" width="140" height="44" rx="8" class="fx-hl"/><text x="430" y="63" text-anchor="middle" class="fx-t-b">sign with d, k</text>
<rect x="530" y="36" width="140" height="44" rx="8" class="fx-btc"/><text x="600" y="63" text-anchor="middle" class="fx-t-b">σ = (r, s, v)</text>
<rect x="352" y="28" width="156" height="60" rx="10" class="fx-line-bad fx-dash" fill="none"/><text x="430" y="104" text-anchor="middle" class="fx-t-bad">secret: d and k</text>
<line x1="160" y1="58" x2="186" y2="58" class="fx-line" marker-end="url(#signatures-ah)"/><line x1="330" y1="58" x2="350" y2="58" class="fx-line" marker-end="url(#signatures-ah)"/><line x1="510" y1="58" x2="526" y2="58" class="fx-line" marker-end="url(#signatures-ah)"/>
<line x1="600" y1="80" x2="600" y2="128" class="fx-line-btc"/><line x1="600" y1="128" x2="90" y2="128" class="fx-line-btc"/><line x1="90" y1="128" x2="90" y2="152" class="fx-line-btc" marker-end="url(#signatures-ah)"/>
<text x="250" y="122" text-anchor="middle" class="fx-t-sm">published: m and 65 bytes</text>
<text x="104" y="148" class="fx-t-b">Anyone verifies (public)</text>
<rect x="20" y="156" width="140" height="44" rx="8" class="fx-box"/><text x="90" y="183" text-anchor="middle" class="fx-t">m and σ</text>
<rect x="190" y="156" width="140" height="44" rx="8" class="fx-box"/><text x="260" y="183" text-anchor="middle" class="fx-t">z = H(prefix ‖ m)</text>
<rect x="360" y="156" width="140" height="44" rx="8" class="fx-blue"/><text x="430" y="183" text-anchor="middle" class="fx-t-b">ecrecover → Q</text>
<rect x="530" y="156" width="140" height="44" rx="8" class="fx-ok"/><text x="600" y="175" text-anchor="middle" class="fx-t-sm">address(Q) =</text><text x="600" y="192" text-anchor="middle" class="fx-t-sm">0xF4Fc…0fd8 ?</text>
<line x1="160" y1="178" x2="186" y2="178" class="fx-line" marker-end="url(#signatures-ah)"/><line x1="330" y1="178" x2="356" y2="178" class="fx-line" marker-end="url(#signatures-ah)"/><line x1="500" y1="178" x2="526" y2="178" class="fx-line" marker-end="url(#signatures-ah)"/>
<text x="340" y="232" text-anchor="middle" class="fx-t-sm">The verifier needs no secret and no public key on file: only the address it expects.</text>
</svg>
<figcaption>Figure 2 · Sign and verify, Ethereum style. Only the dashed box is secret. The verifier recomputes the digest, recovers a public key from the signature, hashes it into an address and compares it with the address it expected; a match means the key behind that address signed exactly this message.</figcaption>
</figure>

### ④ Ethereum's version: 65 bytes, `ecrecover`, low-s and the prefix

**Recovery instead of lookup.** Given \(z\) and \((r, s)\), there are two points on the curve with \(x\)-coordinate \(r\) (one with even \(y\), one with odd \(y\)). One extra value, \(v\), says which one was \(R\). With \(R\) known, the public key can be solved for directly:

$$
Q = r^{-1}\,(s\,R - z\,G)
$$

where \(R\) is the point with \(x = r\) and the parity chosen by \(v\). That is why Ethereum signatures are **65 bytes** — \(r\) (32) ‖ \(s\) (32) ‖ \(v\) (1) — and why a transaction has **no “from” field**: every node recovers the sender from the signature. Remi's first transaction carries \(r\) = `0x99170ff5…9a0a4393`, \(s\) = `0x5f9a751a…30542cf8` and yParity 0, and recovery gives `0xF4Fc…0fd8` ([[transactions]] finds these bytes in the raw transaction). In `personal_sign` messages \(v\) is 27 or 28; in typed transactions it is the bare parity 0 or 1 (“yParity”); in old legacy transactions EIP-155 folds the chain id in, \(v = 2 \cdot \text{chainId} + 35 + \text{yParity}\).

Contracts get the same power from the **`ecrecover` precompile** at address `0x01`, which costs 3,000 gas and returns the signer's address.

> [!WARN] `ecrecover` never says “invalid”
> Given garbage, `ecrecover` returns the zero address; given a valid signature by *anyone*, it returns *that* signer. Contracts must compare the result with the expected signer and reject `address(0)`. Libraries such as OpenZeppelin's `ECDSA.recover` do this and also enforce the low-s rule below. Trusting a raw `ecrecover` result is a classic audit finding.

**Malleability and low-s (EIP-2).** If \((r, s)\) is valid, so is \((r, n - s)\) with \(v\) flipped: it corresponds to the mirror point \(-R\) and recovers the same key. Anyone can turn a valid signature into its twin without the private key. Ethereum's Homestead upgrade (EIP-2, 2016) made transactions with \(s > n/2\) invalid, so each transaction has one canonical signature and a third party cannot change its hash. The precompile itself still accepts high-\(s\) twins, which is why a contract must never use the signature bytes themselves as a “used” marker; it should track a nonce or the signed message instead.

**The message prefix (EIP-191).** Wallets never sign a raw 32-byte value from a web page. `personal_sign` hashes

$$
z = \text{keccak256}\big(\texttt{"\textbackslash x19Ethereum Signed Message:\textbackslash n"} \,\|\, \text{len}(m) \,\|\, m\big)
$$

where \(m\) is the message bytes and \(\text{len}(m)\) its length written in decimal (90 for Remi's announcement). The `0x19` byte guarantees that a signed text can never double as a valid transaction, whose signing payload starts differently. EIP-712 typed data uses `0x19 0x01` and a domain separator for the same reason — the format behind the permits in [[staying-safe]].

### ⑤ The nonce \(k\): the secret you must never reuse

ECDSA has a sharp edge. If the same \(k\) signs two different messages \(z_1\) and \(z_2\), both signatures share the same \(r\), and the attacker has two linear equations in two unknowns:

$$
\begin{aligned}
s_1 &= k^{-1}(z_1 + r\,d), \quad s_2 = k^{-1}(z_2 + r\,d) \pmod n \\
\Rightarrow\; k &= \frac{z_1 - z_2}{s_1 - s_2}, \qquad d = \frac{s_1 k - z_1}{r} \pmod n
\end{aligned}
$$

where everything used to compute \(k\) and \(d\) is public: the two hashes, \(r\) and both \(s\) values. One subtraction reveals \(k\), and then \(d\) — the private key — falls out.

> [!EXAMPLE] Recovering the toy key
> Keep \(d = 7\), \(k = 10\), \(z_1 = 42\) (so \(s_1 = 74\), \(r = 32\)) and sign a second hash \(z_2 = 20\) with the **same** \(k\): \(s_2 = 8\,(20 + 224) = 1{,}952 \equiv 56\).
> The attacker, working modulo 79 (where \(18^{-1} = 22\), \(698 \equiv 66\) and \(32^{-1} = 42\)):
> $$
> \begin{aligned}
> k &= \frac{42 - 20}{74 - 56} = \frac{22}{18} = 22 \times 22 = 484 \equiv 10 \\
> d &= \frac{74 \times 10 - 42}{32} = \frac{698}{32} \equiv 66 \times 42 = 2{,}772 \equiv 7
> \end{aligned}
> $$
> The private key is out.

The same arithmetic breaks a real key in microseconds. Here a (teaching) Harbor server signs two loot-box announcements with a buggy library that reuses \(k\):

::demo[signatures-nonce]

> [!HISTORY] 2010: a console's master key
> In December 2010 the fail0verflow group showed at the Chaos Communication Congress that Sony signed PlayStation 3 software with ECDSA using the same \(k\) every time. Two signatures were enough to compute Sony's private signing key. Randomness failures have kept costing money since: in July 2026 about 2,055 BTC was reportedly stolen from wallets whose seeds had been created on certain Coldcard hardware wallets, because a firmware build error had swapped the hardware random-number generator for a predictable one.

Even a *partly* predictable \(k\) is dangerous: with enough signatures, a few leaked or biased bits per nonce can be combined (with lattice techniques) to recover the key. The standard fix is **RFC 6979** (2013): derive \(k\) deterministically from the private key and the message hash with HMAC. The same message always gets the same \(k\) (harmless); different messages get unrelated \(k\) values; no random-number generator is needed at signing time. The course engine, and most wallet libraries, sign this way.

### ⑥ Other schemes and what comes next (2026)

| Scheme | Where you meet it | Public key | Signature | Why it's there |
|---|---|---|---|---|
| ECDSA on secp256k1 | Ethereum accounts; Bitcoin's older outputs | 64 B (33 compressed) | 65 B with \(v\) | recoverable sender |
| Schnorr (BIP-340) on secp256k1 | Bitcoin Taproot (2021) | 32 B | 64 B | linear: easy multisig and aggregation |
| Ed25519 | Solana, NEAR, Sui, Aptos | 32 B | 64 B | nonce derived from the message by design |
| BLS on BLS12-381 | Ethereum validators | 48 B | 96 B | thousands of signatures aggregate into one |
| ECDSA on P-256 | passkeys (Face ID, Windows Hello) | 64 B | 64 B | built into phones and laptops |
| ML-DSA-44 (FIPS 204) | post-quantum standard | 1,312 B | 2,420 B | survives quantum computers |

A few notes on the table, as of September 2026:

- **Ed25519.** A Solana address *is* a 32-byte Ed25519 public key written in base58. Its signing nonce is a hash of a secret prefix and the message, so the PS3 mistake cannot happen by accident. Keys are not interchangeable with secp256k1 ([[solana]]).
- **BLS.** Ethereum's roughly 891,000 active validators (about 43.4M ETH staked, Sept 2026) sign attestations with BLS. Signatures on the same message add up into a single 96-byte signature that is checked against the sum of the public keys, which is what makes a consensus with that many voters practical ([[ethereum-consensus]]). Pectra (May 2025) also gave contracts BLS12-381 precompiles at `0x0b`–`0x11`.
- **Passkeys.** Phones and laptops keep P-256 keys in secure hardware. Since Fusaka (Dec 2025) L1 verifies P-256 at the precompile `0x100` for 6,900 gas (EIP-7951); L2s had it at the same address for 3,450 gas (RIP-7212). Smart wallets use it to sign with a fingerprint or face instead of a seed phrase ([[account-abstraction]]).
- **Quantum.** Shor's algorithm would break every elliptic-curve scheme in the table, ECDSA, Schnorr, Ed25519 and BLS alike. NIST finalized ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) in August 2024, but an ML-DSA-44 signature is about 38 times an ECDSA one — a block-space problem. The Ethereum Foundation aims to make L1 quantum-resistant by December 2029. One free precaution already exists: an address that has *never signed* reveals only the hash of its public key ([[open-problems]]).

## @analogy
When you open a bank account you leave a **specimen signature** on a card. A cashier compares each check against the specimen before paying. A digital signature keeps the idea — a public specimen (your address) that anyone can compare against — and fixes the two weaknesses of ink.

First, an ink signature looks the same on every check, so a forger who sees one can trace it onto another. An ECDSA signature is computed from the hash of the document, so it is different for every message: lifting Remi's signature onto the 0.9.1 announcement produces a “signature” that matches a stranger, not Remi. Second, only the bank holds your specimen card; with Ethereum the “card” is public, and any wallet, contract or player can do the cashier's job in a few milliseconds without asking anyone.

The analogy breaks in two instructive places. Signing with a pen needs no randomness, but ECDSA does: every signature uses a fresh secret nonce, and reusing it is like leaving your hand and your pen in the bank lobby — two checks later, someone can sign as you forever. And a cashier might notice that you look nervous; a signature proves only that the key signed, not that the person behind it understood what the wallet showed. That is why [[staying-safe]] insisted on reading what you sign.

## @misconceptions
- **“A signature encrypts the message.”** — Nothing is hidden: the message stays public. The signature is a proof about the message that only the private key could produce.
- **“Ethereum stores my public key on chain.”** — Accounts are identified by the address, a hash of the public key. The public key becomes visible the first time you sign, because anyone can recover it from a signature; an address that has never signed exposes only the hash.
- **“Two different valid signatures on the same message mean one is forged.”** — With a random nonce every signing gives a new \((r, s)\), and \((r, n - s)\) is always a valid twin. RFC 6979 makes signing deterministic, and EIP-2 makes only the low-\(s\) twin valid for transactions.
- **“Deriving a private key from a public key just needs a big enough computer.”** — The best known attack takes about \(2^{128}\) curve operations: roughly 10 trillion years at \(10^{18}\) per second. Keys are lost through bad randomness, malware and phishing, not brute force.
- **“If `ecrecover` returns an address, the signature is valid.”** — It returns the zero address for garbage and *some* address for any well-formed signature. Validity means “recovered address equals the expected signer”.
- **“Signing a message off-chain is harmless.”** — An off-chain signature can be an authorization, such as a permit that lets someone move your tokens. What matters is what the signed bytes say, not whether a transaction is sent.

## @takeaways
- A signature scheme lets anyone verify, lets only the private-key holder sign, and ties each signature to one exact message.
- On an elliptic curve, \(Q = d \cdot G\) is fast to compute and infeasible to reverse: about \(2^{128}\) steps on secp256k1.
- ECDSA signs with \(s = k^{-1}(z + rd) \bmod n\); verifiers check that \((zs^{-1})G + (rs^{-1})Q\) lands on \(R\).
- Ethereum signatures are 65 bytes \((r, s, v)\); the sender is recovered with `ecrecover`, low-\(s\) is mandatory for transactions, and signed messages carry the `0x19` prefix.
- Reusing (or leaking bits of) the nonce \(k\) reveals the private key; RFC 6979 derives \(k\) deterministically.
- Ed25519, BLS and P-256 trade features (deterministic nonces, aggregation, device keys); all elliptic-curve schemes need a post-quantum successor.

## @quiz
1. Mallory copies Remi's valid signature from the 0.9.0 announcement onto a fake 0.9.1 announcement. What does a player's wallet do?
   - [ ] Accepts it, because the signature itself is valid
   - [ ] Rejects it as malformed, because the signature is now 66 bytes
   - [x] Recovers some other address instead of Remi's, so the check fails
   - [ ] Asks Remi's server to confirm the signature
   > The signature was computed over the hash of the 0.9.0 text. With the 0.9.1 text the digest changes, so recovery yields an unrelated address (in our example `0x6618…e173`). A signature cannot be moved to another message.
2. Which value must be secret and different for every ECDSA signature made with the same key?
   - [x] The nonce \(k\)
   - [ ] The message hash \(z\)
   - [ ] The public key \(Q\)
   - [ ] The value \(v\)
   > If \(k\) repeats, two signatures share \(r\) and anyone can solve for \(k\) and then the private key \(d\). \(z\), \(Q\) and \(v\) are public anyway.
3. Why does an Ethereum transaction have no “from” field?
   - [ ] Because the sequencer fills it in when it builds the block
   - [ ] Because transactions are anonymous until they are finalized
   - [ ] Because the “to” field implicitly identifies the sender
   - [x] Because every node recovers the sender's public key, and so the address, from the signature and the transaction hash
   > With \(r\), \(s\), the parity \(v\) and the signing hash \(z\), anyone computes \(Q = r^{-1}(sR - zG)\) and hashes it into the address. Storing the sender would be redundant.
4. A block explorer shows two signatures from the same address with the same \(r\) value. What follows?
   - [ ] Nothing: \(r\) is the x-coordinate of the public key, so it is always the same
   - [x] The nonce was reused, so anyone can compute the private key from the two signatures
   - [ ] The two messages must have been identical
   - [ ] One of the two signatures must be invalid
   > \(r\) comes from \(R = kG\), so an equal \(r\) means an equal \(k\). Two equations \(s_i = k^{-1}(z_i + rd)\) then give \(k\) and \(d\) — the PS3 mistake.
5. What problem does EIP-2's low-\(s\) rule solve?
   - [ ] It makes signatures shorter
   - [ ] It stops replaying transactions on another chain
   - [x] Both \((r, s)\) and \((r, n - s)\) are valid, so without one canonical form anyone could alter a transaction's signature and hash
   - [ ] It prevents the private key from being recovered
   > The twin signature recovers the same key. Allowing only \(s \le n/2\) removes this malleability for transactions. Cross-chain replay is handled by the chain id (EIP-155), not by low-\(s\).
6. Why do Ethereum's validators sign attestations with BLS rather than ECDSA?
   - [ ] BLS is the only scheme safe against quantum computers
   - [x] BLS signatures on the same message aggregate into one short signature, so hundreds of thousands of votes are cheap to check
   - [ ] BLS signatures need no private key
   - [ ] ECDSA cannot sign 32-byte messages
   > Aggregation turns many signatures into one 96-byte signature checked against the sum of public keys. BLS, like ECDSA, would fall to a quantum computer; that is a separate migration.

## @further
- [SEC 2: Recommended Elliptic Curve Domain Parameters](https://www.secg.org/sec2-v2.pdf) — where secp256k1's \(p\), \(G\) and \(n\) are defined.
- [RFC 6979: Deterministic usage of DSA and ECDSA](https://www.rfc-editor.org/rfc/rfc6979) — how to derive \(k\) so it can never repeat by accident.
- [EIP-2: Homestead hard-fork changes](https://eips.ethereum.org/EIPS/eip-2) — the low-\(s\) rule for transaction signatures.
- [EIP-191: Signed data standard](https://eips.ethereum.org/EIPS/eip-191) — the `0x19` prefix and why signed messages cannot become transactions.
- [RFC 8032: Edwards-Curve Digital Signature Algorithm (EdDSA)](https://www.rfc-editor.org/rfc/rfc8032) — Ed25519, the scheme behind Solana keys.
- [EIP-7951: Precompile for secp256r1 curve support](https://eips.ethereum.org/EIPS/eip-7951) — passkey verification on L1 since Fusaka.
- [Ethereum post-quantum roadmap](https://pq.ethereum.org/) — the plan to replace elliptic-curve signatures by 2029.

## @next
A signature proves that one key approved one message. Remi now wants to give 10,000,000 HBR to 5,000 players: sign 5,000 messages? Store 5,000 balances in a contract? [[merkle-trees]] shows how a single 32-byte hash can commit to the whole list, and how each player proves their share with just 13 hashes.
