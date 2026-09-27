---
id: data-availability
prereqs: merkle-trees, gas-eip1559, rollups, optimistic-rollups, zk-rollups
demo: data-availability
---

# Data Availability: Blobs, PeerDAS & DA Layers

## @hook
A rollup can prove its new state is correct and still trap you: if the data behind it is never published, nobody can compute a balance, challenge a fraud or build a withdrawal proof. Data availability asks one question — was the data published for anyone who wants it? — and Ethereum now answers it without making every node download everything.

## @bridge
[[rollups]] showed where a rollup's batches go: into blobs on Ethereum. [[optimistic-rollups]] needs that data so anyone can challenge a bad state root, and [[zk-rollups]] proves every root correct — but a proof of correctness is not a proof of publication. This lesson is about that gap. It builds Idea ② — verification: how can thousands of small nodes check that megabytes were published without each of them downloading every byte?

## @intuition
Start with an attack. Picture a rollup whose sequencer has fallen into Mallory's hands. Mallory posts batch N to Ethereum as usual: a new state root and, because this is a ZK rollup, a validity proof that the root follows the rules. The L1 contract checks the proof. It passes. The root is **correct**.

But Mallory never publishes the transactions behind it. Now try to leave. To withdraw, Sam must show the bridge contract a Merkle proof ([[merkle-trees]]) that the new state gives Sam 25 USDC. Building that proof needs the state, and rebuilding the state needs the data. Sam holds a correct root and no way to use it. Mallory can demand a ransom for the data, or simply walk away, and every user is frozen. On an optimistic rollup it is worse: the root might be **wrong**, and nobody can prove it, because a fraud proof needs the same data.

<figure>
<svg viewBox="0 0 680 206" role="img" aria-label="A rollup posts a proven state root but withholds the batch data">
<defs><marker id="data-availability-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="166" rx="10" class="fx-box2"/>
<text x="90" y="96" text-anchor="middle" class="fx-t-b">Rollup operator</text>
<text x="90" y="114" text-anchor="middle" class="fx-t-sm">posts batch N</text>
<rect x="260" y="20" width="180" height="56" rx="8" class="fx-ok"/>
<text x="350" y="43" text-anchor="middle" class="fx-t-b">L1 rollup contract</text>
<text x="350" y="62" text-anchor="middle" class="fx-t-sm">new root, proof verified ✓</text>
<rect x="260" y="130" width="180" height="56" rx="8" class="fx-bad"/>
<text x="350" y="153" text-anchor="middle" class="fx-t-b">Batch data</text>
<text x="350" y="172" text-anchor="middle" class="fx-t-bad">never published ✗</text>
<line x1="160" y1="48" x2="257" y2="48" class="fx-line-ok" marker-end="url(#data-availability-ah)"/>
<text x="208" y="40" text-anchor="middle" class="fx-t-sm">root + proof</text>
<line x1="160" y1="158" x2="257" y2="158" class="fx-line-bad fx-dash" marker-end="url(#data-availability-ah)"/>
<text x="208" y="150" text-anchor="middle" class="fx-t-bad">withheld</text>
<rect x="540" y="20" width="120" height="166" rx="10" class="fx-hl"/>
<text x="600" y="96" text-anchor="middle" class="fx-t-b">Sam, Remi</text>
<text x="600" y="114" text-anchor="middle" class="fx-t-sm">and everyone else</text>
<line x1="540" y1="48" x2="443" y2="48" class="fx-line" marker-end="url(#data-availability-ah)"/>
<text x="490" y="40" text-anchor="middle" class="fx-t-sm">withdraw?</text>
<line x1="540" y1="158" x2="443" y2="158" class="fx-line-bad fx-dash" marker-end="url(#data-availability-ah)"/>
<text x="490" y="150" text-anchor="middle" class="fx-t-bad">need it</text>
<text x="350" y="100" text-anchor="middle" class="fx-t-sm">a withdrawal needs a Merkle proof,</text>
<text x="350" y="116" text-anchor="middle" class="fx-t-sm">and the proof needs the data</text>
</svg>
<figcaption>Figure 1 · The withholding attack. The top path succeeds: the contract accepts a correct root. The bottom path never happens: the data stays with the operator. Everything users want to do next — prove a balance, withdraw, challenge — runs through the missing box.</figcaption>
</figure>

So a rollup rests on two separate guarantees:

1. **Validity** — the new state follows the rules. Fraud proofs and validity proofs deliver this.
2. **Availability** — the data behind the state was published, so anyone who wanted it could download it. No proof about the state delivers this.

**Data availability (DA)** is the second guarantee. The wording is careful on purpose: not "stored forever", not "downloaded by everyone", but *published so that anyone who wanted it during a window could get it*. Once one honest party holds the data, it can rebuild the state, serve it to others and raise the alarm.

The obvious way to check availability is to download everything. Full nodes did exactly that until PeerDAS arrived in December 2025, and it caps throughput at whatever a home connection can swallow — the trilemma from [[scaling-problem]] again. The trick Ethereum adopted has two halves:

- **Erasure coding.** Stretch the data to twice its size so that *any* half of the stretched version rebuilds all of it. An attacker who wants to hide even one byte must now hide more than half of the stretched data; otherwise honest nodes reconstruct the missing part.
- **Random sampling.** Each node asks for a few random pieces. If more than half is missing, every request fails with probability at least one half. Thirty requests that all succeed leave less than one chance in a billion that the data is unrecoverable.

Try the first half yourself. Four numbers become eight chunks; throw away any four:

::demo[data-availability-rs]

> [!THINK] Without erasure coding, Mallory hides just 1 of the 4,096 chunks of a blob. You check 30 random chunks. What is the chance you notice?
> Predict before you open the answer.
> ---
> About 0.7%. Each check hits the missing chunk with probability \(1/4{,}096\), so 30 checks catch it with probability \(1 - (4{,}095/4{,}096)^{30} \approx 0.0073\). With 2× erasure coding Mallory must hide more than half of 8,192 chunks, and the same 30 checks catch that with probability \(1 - 2^{-30}\). The code turns "hide a needle" into "hide half the haystack".

> [!REMI] Where Sam's payment lives
> Sam's 25 USDC payment to Remi is one of about 7.1 million Base transactions on a typical day (26 Sep 2026, growthepie). Base packs them into blobs: about 1.04 GB that day, roughly \(1.04 \times 10^{9} / 7.10 \times 10^{6} \approx 146\) bytes per transaction, for about $14 in blob fees — \(\$14 / 7.1\text{M} \approx \$0.000002\) per transaction. Remi asks: "If Base's company vanished tomorrow, would Sam's payment vanish too?" No. The data sits in Ethereum blobs, so anyone can rebuild Base's state and Sam can exit through the L1 bridge. Two millionths of a dollar buys that guarantee.

We'll take it in six parts:

- ① The withholding attack and what "available" means
- ② Blobs: the data lane Ethereum built for rollups
- ③ The blob fee market and its reserve price
- ④ Erasure coding and sampling, with numbers
- ⑤ PeerDAS: sampling on mainnet since Fusaka
- ⑥ Alt-DA, validiums and the state of play (September 2026)

## @mechanics

### ① The withholding attack and what "available" means

What breaks when data is withheld depends on the proof system:

| Rollup type | Data withheld, root correct | Data withheld, root wrong |
|---|---|---|
| Optimistic | users cannot compute the state; nobody else can take over sequencing | nobody can build a fraud proof, so the bad root finalizes when the challenge window ends |
| ZK (validity) | users cannot build withdrawal proofs; the operator can hold funds hostage | impossible: the proof would not verify |

Withholding is sneaky for a second reason: **it is not attributable after the fact**. Suppose Sam raises the alarm "the data is missing" and Mallory publishes it the moment anyone complains. Observers who look later see the data and cannot tell who lied — the "fisherman's dilemma" from Vitalik Buterin's early notes on data availability. So you cannot punish withholding with a slashing game the way you punish a bad state root. Every node has to check availability for itself, and the check has to be cheap.

Availability also has an expiry date. Ethereum keeps blobs for 4,096 epochs:

$$
4{,}096 \text{ epochs} \times 32 \,\tfrac{\text{slots}}{\text{epoch}} \times 12\,\text{s} = 1{,}572{,}864\,\text{s} \approx 18.2 \text{ days}
$$

where an epoch is 32 slots and a slot is 12 seconds ([[ethereum-consensus]]). Eighteen days is longer than any challenge window (about a week at most, see [[optimistic-rollups]]) and long enough for everyone who cares — the rollup's own nodes, indexers, explorers, archivists — to copy the data. After that the protocol keeps only 32-byte commitments. **DA means "published for long enough", not "stored forever".**

### ② Blobs: the data lane Ethereum built for rollups

Until March 2024 rollups posted their batches as calldata: bytes inside ordinary transactions, stored by every node forever and priced at 16 gas per non-zero byte. EIP-4844 (Dencun, 13 Mar 2024) added a cheaper lane, the **blob**:

- A blob is 4,096 **field elements** of 32 bytes each: \(4{,}096 \times 32 = 131{,}072\) bytes = 128 KiB. Each element must be smaller than the BLS12-381 scalar modulus, so rollups usually pack 31 bytes per element: \(4{,}096 \times 31 = 126{,}976\) usable bytes.
- Blobs ride in a **type-3 transaction** (`0x03`) with two extra fields, `max_fee_per_blob_gas` and `blob_versioned_hashes`.
- The blob itself travels next to the beacon block as a **sidecar** on the consensus layer. The EVM never sees its contents; it sees a 32-byte **versioned hash**, readable with the `BLOBHASH` opcode (`0x49`).
- Each blob has a **KZG commitment**: one 48-byte point on the BLS12-381 curve that commits to the blob read as a polynomial of degree below 4,096. The versioned hash is `0x01 ‖ sha256(commitment)[1:]`.
- The **point-evaluation precompile** at `0x0A` (50,000 gas) checks a 48-byte proof that the blob's polynomial takes the value \(y\) at a point \(z\). ZK rollups use it to tie their validity proof to exactly the blob they posted.

<figure>
<svg viewBox="0 0 680 236" role="img" aria-label="The life of a blob: execution-layer hash and consensus-layer sidecar">
<defs><marker id="data-availability-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="88" width="140" height="60" rx="8" class="fx-hl"/>
<text x="86" y="113" text-anchor="middle" class="fx-t-b">Rollup (e.g. Base)</text>
<text x="86" y="132" text-anchor="middle" class="fx-t-sm">compressed batches</text>
<rect x="230" y="16" width="200" height="60" rx="8" class="fx-box"/>
<text x="330" y="41" text-anchor="middle" class="fx-t-b">Type-3 transaction</text>
<text x="330" y="60" text-anchor="middle" class="fx-t-sm">versioned hash (32 B)</text>
<rect x="230" y="160" width="200" height="60" rx="8" class="fx-blue"/>
<text x="330" y="185" text-anchor="middle" class="fx-t-b">Blob sidecar (beacon)</text>
<text x="330" y="204" text-anchor="middle" class="fx-t-sm">128 KiB + KZG commitment (48 B)</text>
<rect x="490" y="16" width="174" height="60" rx="8" class="fx-box2"/>
<text x="577" y="41" text-anchor="middle" class="fx-t-b">EVM sees the hash</text>
<text x="577" y="60" text-anchor="middle" class="fx-t-sm">BLOBHASH, precompile 0x0A</text>
<rect x="490" y="160" width="174" height="60" rx="8" class="fx-btc"/>
<text x="577" y="185" text-anchor="middle" class="fx-t-b">Pruned after ~18 days</text>
<text x="577" y="204" text-anchor="middle" class="fx-t-sm">4,096 epochs, then gone</text>
<path d="M156,104 H192 V46 H227" fill="none" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<path d="M156,132 H192 V190 H227" fill="none" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="430" y1="46" x2="487" y2="46" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="430" y1="190" x2="487" y2="190" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="330" y1="76" x2="330" y2="160" class="fx-line-muted fx-dash"/>
<text x="340" y="112" class="fx-t-sm">versioned hash =</text>
<text x="340" y="128" class="fx-t-sm fx-mono">0x01 ‖ sha256(commitment)[1:]</text>
</svg>
<figcaption>Figure 2 · One blob, two paths. The execution layer carries only a 32-byte hash that contracts can read; the 128 KiB of data travels on the consensus layer, where nodes sample it and drop it after about 18 days. The dashed link is the whole bridge between the two: a hash of the KZG commitment.</figcaption>
</figure>

Why treat data as a polynomial? Two reasons. A polynomial of degree below \(k\) is fixed by any \(k\) of its values — the fact behind erasure coding in ④. And KZG lets anyone check one value against the 48-byte commitment without seeing the rest. How KZG works (pairings, the trusted setup) belongs to [[snarks-starks]]; here you need only its promise: *this piece really belongs to the committed blob*. Its setup came from Ethereum's 2023 KZG ceremony, which collected 141,416 contributions and stays secure if a single contributor destroyed their secret.

### ③ The blob fee market and its reserve price

Blobs have their own EIP-1559-style market, separate from ordinary gas ([[gas-eip1559]]). Each blob uses 131,072 **blob gas**, and the protocol tracks the **excess blob gas** \(E\): how far usage has run above target, accumulated over time.

$$
E_{n+1} = \max\!\big(0,\ E_n + 131{,}072\,(B_n - B_{\text{target}})\big), \qquad p_{\text{blob}} \approx e^{E/U}
$$

where \(B_n\) is the number of blobs in block \(n\), \(B_{\text{target}} = 14\) since BPO2 (7 Jan 2026), \(p_{\text{blob}}\) is the blob base fee in wei per blob gas (computed exactly by the integer function `fake_exponential`), and \(U = 11{,}684{,}671\) is the BPO2 update fraction. Like the base fee, blob fees are burned.

How fast does it move? A full block (21 blobs, 7 above target) raises \(E\) by \(7 \times 131{,}072 = 917{,}504\), so the price is multiplied by \(e^{917{,}504/11{,}684{,}671} \approx 1.082\): +8.2% per block. An empty block multiplies it by \(e^{-14 \times 131{,}072/11{,}684{,}671} \approx 0.855\): −14.5%. Thirty full blocks in a row — six minutes — multiply the price by about ten.

For long stretches of 2024 rollups used fewer blobs than the target, so \(E\) sat at zero and blob gas cost **1 wei**. Data was nearly free and the blob price stopped signalling anything. EIP-7918 (Fusaka, 3 Dec 2025) added a **reserve price**: while blobs are cheaper than a fixed amount of execution gas, the excess can only rise, never fall. In effect

$$
p_{\text{blob}} \gtrsim \frac{b \times 8{,}192}{131{,}072} = \frac{b}{16}
$$

where \(b\) is the execution base fee and \(8{,}192 = 2^{13}\) is the constant `BLOB_BASE_COST`. So one whole blob costs at least \(8{,}192 \times b\).

> [!EXAMPLE] The floor on 27 September 2026
> The median execution base fee was about 0.064 gwei. The floor for one blob is \(8{,}192 \times 0.064 \text{ gwei} \approx 524 \text{ gwei} \approx 5.24 \times 10^{-7}\) ETH, about $0.0014 at an illustrative $2,700 per ETH. Measured that morning: about 4.2 blobs per block against a target of 14 (≈ 30%) and a blob base fee of about 3.65–3.9 million wei per blob gas — right at the floor. That is how Base could post roughly 7,900 blobs on 26 Sep 2026 for about $14.

Play with the market: push demand to the maximum and watch the price climb; drop it and switch off the reserve price to see why EIP-7918 exists.

::demo[data-availability-fees]

### ④ Erasure coding and sampling, with numbers

**Reed–Solomon coding.** Treat \(k\) data values as the values \(p(0), \dots, p(k-1)\) of a polynomial \(p\) of degree below \(k\) over a finite field. Evaluate the same polynomial at \(n = 2k\) points. Any \(k\) of the \(2k\) values pin down \(p\) (Lagrange interpolation), and with it every other value.

> [!EXAMPLE] Four numbers, eight chunks
> Over \(\mathbb{F}_{97}\) the data \([7, 42, 13, 88]\) defines \(p(x) = 28x^{3} + 78x^{2} + 26x + 7\), whose values at \(x = 0, \dots, 7\) are \([7, 42, 13, 88, 47, 58, 95, 35]\). Keep only the chunks at \(x = 1, 3, 4, 5\) — values 42, 88, 47, 58 — and interpolation returns exactly \([7, 42, 13, 88]\). So does every one of the \(\binom{8}{4} = 70\) ways to keep four chunks. Three chunks are not enough: 97 different cubics pass through any three points of \(\mathbb{F}_{97}\).

This is why an attacker must withhold **more than half**. If \(k\) of the \(2k\) chunks are public, honest nodes rebuild the rest. The most an attacker can publish while keeping the data unrecoverable is \(k - 1\) chunks, a fraction \(f = \tfrac{k-1}{2k}\), just under one half.

**Sampling.** A node picks \(s\) random chunks and asks the network for them. If the data is unrecoverable, each request succeeds with probability at most \(f\), so

$$
\Pr[\text{fooled}] \le f^{\,s}, \qquad s_{\min} = \left\lceil \frac{\ln \varepsilon}{\ln f} \right\rceil
$$

where \(s\) is the number of samples, \(f\) the largest fraction an attacker can show while the data stays unrecoverable, and \(\varepsilon\) the risk you are willing to accept.

> [!EXAMPLE] How many samples?
> One-dimensional code, \(f = \tfrac12\): 8 samples leave \(2^{-8} \approx 0.39\%\); 30 samples leave \(2^{-30} \approx 9.3 \times 10^{-10}\), so \(s_{\min} = 30\) for \(\varepsilon = 10^{-9}\). A two-dimensional code (Celestia's \(2k \times 2k\) square) lets an attacker show up to about \(f = \tfrac34\) while blocking recovery, so the same guarantee needs \(\lceil \ln 10^{-9} / \ln 0.75 \rceil = 73\) samples.

Why would anyone pick the 2-D code, then? Because each row and column is its own small code. A node that spots a badly encoded row can prove it by publishing that one row — a "bad-encoding fraud proof", Celestia's approach — and reconstruction can proceed row by row across many nodes. Ethereum handles bad encoding differently: every piece arrives with a KZG proof that it lies on the committed polynomial, so a wrongly computed piece is rejected on arrival. (That is the "Mallory alters a chunk" case in the demo above: with exactly \(k\) chunks and no proofs, a bad chunk slips through.)

Three conditions keep sampling honest:

- **Many samplers.** One node's 8 samples give it 99.6% confidence. The network's safety comes from thousands of nodes sampling independently: an attacker cannot satisfy each of them while keeping more than half hidden.
- **Unlinkable requests.** An attacker who can tell which node is asking could answer the first few samplers and ignore the rest. Random, hard-to-link requests matter.
- **Enough custodians.** Somebody must actually hold and serve the pieces, or reconstruction has nothing to work with.

The simulator under this lesson runs the whole attack: hide one chunk of raw data and watch 8 samples miss it almost every time; hide just enough of a 2×-extended blob and watch nearly every node catch it.

### ⑤ PeerDAS: sampling on mainnet since Fusaka

Fusaka (3 Dec 2025) shipped **PeerDAS** (EIP-7594), Ethereum's first data availability sampling:

- Each blob is extended 2× with a one-dimensional Reed–Solomon code: 4,096 values become 8,192, cut into **128 cells** of 64 values (2,048 bytes) each.
- A **column** is the same cell position across every blob in a block. The 128 columns are grouped into 128 custody groups.
- Every node **custodies** at least 4 groups; a validator node custodies one group per 32 ETH of stake behind it, but never fewer than 8. Every node also **samples** at least 8 columns per slot.
- Any 64 of the 128 columns — 50% — rebuild every blob.
- Blob senders attach a KZG proof to every cell ("cell proofs"), so each cell can be checked on its own.

<figure>
<svg viewBox="0 0 680 232" role="img" aria-label="PeerDAS: blobs extended into columns; nodes custody and sample columns">
<text x="155" y="34" text-anchor="middle" class="fx-t-sm">original: 4,096 values per blob</text>
<text x="363" y="34" text-anchor="middle" class="fx-t-sm">extension (2×)</text>
<rect x="52" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="78" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="104" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="130" y="46" width="24" height="132" rx="3" class="fx-ok"/><rect x="156" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="182" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="208" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="234" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="260" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="286" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="312" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="338" y="46" width="24" height="132" rx="3" class="fx-ok"/><rect x="364" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="390" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="416" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="442" y="46" width="24" height="132" rx="3" class="fx-blue"/>
<line x1="52" y1="68" x2="466" y2="68" class="fx-line-muted"/><line x1="52" y1="90" x2="466" y2="90" class="fx-line-muted"/><line x1="52" y1="112" x2="466" y2="112" class="fx-line-muted"/><line x1="52" y1="134" x2="466" y2="134" class="fx-line-muted"/><line x1="52" y1="156" x2="466" y2="156" class="fx-line-muted"/>
<text x="46" y="61" text-anchor="end" class="fx-t-sm">blob 1</text><text x="46" y="83" text-anchor="end" class="fx-t-sm">blob 2</text><text x="46" y="105" text-anchor="end" class="fx-t-sm">blob 3</text><text x="46" y="127" text-anchor="end" class="fx-t-sm">blob 4</text><text x="46" y="149" text-anchor="end" class="fx-t-sm">blob 5</text><text x="46" y="171" text-anchor="end" class="fx-t-sm">blob 6</text>
<path d="M84,192 L96,192 L90,182 z" class="fx-fill-orange"/><path d="M214,192 L226,192 L220,182 z" class="fx-fill-orange"/><path d="M292,192 L304,192 L298,182 z" class="fx-fill-orange"/><path d="M422,192 L434,192 L428,182 z" class="fx-fill-orange"/><circle cx="142" cy="187" r="5" class="fx-fill-green"/><circle cx="350" cy="187" r="5" class="fx-fill-green"/>
<circle cx="60" cy="216" r="5" class="fx-fill-green"/><text x="72" y="220" class="fx-t-sm">custodied column (≥ 4 per node)</text>
<path d="M264,221 L276,221 L270,211 z" class="fx-fill-orange"/><text x="284" y="220" class="fx-t-sm">sampled column (≥ 8 per slot)</text>
<text x="490" y="62" class="fx-t-b">128 columns on mainnet</text>
<text x="490" y="80" class="fx-t-sm">(16 drawn here)</text>
<text x="490" y="110" class="fx-t">any 64 columns</text>
<text x="490" y="128" class="fx-t">rebuild every blob</text>
<text x="490" y="158" class="fx-t-sm">each cell: 2,048 bytes</text>
<text x="490" y="176" class="fx-t-sm">plus its own KZG proof</text>
</svg>
<figcaption>Figure 3 · PeerDAS in one picture. Each row is a blob extended to twice its length; each column is the same cell position across all blobs. A node stores a few whole columns (green) and spot-checks a few more (orange). Because any half of the columns rebuilds everything, hiding data means hiding more than half of them — and that is what the samples catch.</figcaption>
</figure>

The saving is easy to compute. A node that fetches 8 of 128 columns of data that was doubled in size downloads

$$
\frac{8}{128} \times 2 = \frac{1}{8}
$$

of what it would download by fetching every blob whole: the "8× increase in theoretical blob capacity" the Ethereum Foundation cites. PeerDAS came with **blob-parameter-only (BPO) forks** (EIP-7892), configuration-only upgrades that raise blob counts without a full hard fork: BPO1 on 9 Dec 2025 set target/max to 10/15, and BPO2 on 7 Jan 2026 to 14/21. Throughput at the target is

$$
\begin{aligned}
\frac{B_{\text{target}} \times 131{,}072 \text{ B}}{12 \text{ s}} &= \frac{14 \times 131{,}072}{12} \\
&\approx 152{,}917 \text{ B/s} \approx 149 \text{ KiB/s}
\end{aligned}
$$

where \(B_{\text{target}}\) is the blob target per block and 12 s the slot time. That target alone is 4.7 times the 32 KiB/s of the original 3-blob target in 2024; at the maximum of 21 blobs it is about 224 KiB/s. Where blob counts and DA go next is part of [[ethereum-roadmap]].

> [!WARN] Sampling is only as good as the peer network
> The math protects you only if many independent, honest nodes custody columns and answer requests. A network whose nodes mostly sit with a few cloud providers, or where an attacker can see who is sampling, weakens the guarantee. That is one reason blob counts rise in small BPO steps rather than jumping to a theoretical maximum; in January 2026 developers said a third BPO is "not a priority until blob usage ticks up".

### ⑥ Alt-DA, validiums and the state of play (September 2026)

A chain does not have to put its data on Ethereum. Three alternative DA layers dominate the conversation:

- **Celestia** — a chain built only to order and publish data: 6-second blocks, block size raised to 32 MB on 3 Dec 2025 (at most about 5.33 MiB/s), a 2-D Reed–Solomon code, light nodes that take at least 16 samples.
- **EigenDA** — operators who restake ETH through EigenLayer attest that they store the data; V2 launched on 30 Jul 2025. L2BEAT lists its economic security as "no slashing".
- **Avail** — 4 MB blocks, at most about 0.2 MiB/s.

A chain that posts its data elsewhere is no longer a rollup in L2BEAT's sense. A ZK chain with off-chain data is a **validium**; an optimistic one is an **optimium**. Often "elsewhere" is a **data availability committee (DAC)**: a handful of named parties who sign that they hold the data. Security becomes the weakest link among Ethereum, the DA layer and the bridge that reports "the data was published" back to L1 — an Ethereum contract cannot sample Celestia or EigenDA itself, so it trusts a committee's signatures or a light client. If a DAC withholds, a validium's funds freeze; an optimium's bad state cannot be challenged. [[appchains]] shows why some chains accept that trade anyway.

> [!FACT] Data availability, as of September 2026
> - **Ethereum blobs:** target/max 14/21 since 7 Jan 2026; average use about 4.2 blobs per block (27 Sep 2026), about 29% of target capacity per L2BEAT; the blob base fee sits at the EIP-7918 floor, about $0.0014 per blob. Base posts the most (about 30% of blob data).
> - **Who relies on what:** about $39.02B of L2 value secured relies on Ethereum DA, against about $954M on alternative layers (L2BEAT, 27 Sep 2026). Mantle left EigenDA for Ethereum DA in April 2026.
> - **Alt-DA use:** Celestia's past-day usage was 0.16% of its capacity, 84% of it from one chain (Eclipse); about $664M relies on EigenDA and about $7M on Avail.
> - **Next:** no third BPO fork is scheduled.

The honest reading: in 2026 Ethereum blob space is abundant and cheap. When about a gigabyte of Ethereum DA costs a chain like Base around $14 a day, moving data elsewhere saves little and adds trust. The case for alt-DA now rests on raw throughput for chains that need far more than 224 KiB/s — and on the risk that blob prices climb exponentially if demand ever exceeds the target for long. Both sides have a point; watch the usage-to-target ratio.

## @analogy
A publisher tells the town library: "My new 1,000-page rulebook is on your shelf." Readers need the whole book to settle disputes, yet nobody wants to read 1,000 pages just to check it is really there. Flip to one random page? A crafty publisher could have torn out a single page — the one with the rule that matters — and your random page would almost never be it.

So the library adopts a printing rule: every book comes with 1,000 extra "repair pages", computed so that any 1,000 of the 2,000 pages let a machine reprint the whole book. Now the crafty publisher cannot hide one page; the library would simply reprint it. To make the book unrecoverable they must pull more than 1,000 pages off the shelf. And now a quick check works: open 30 random pages, and if all 30 are there, the chance that more than half are missing is below one in a billion. Thousands of readers doing the same check keep the book safe without anyone reading it cover to cover.

The pieces map: the book is a block's blob data, the repair pages are the Reed–Solomon extension, the random page checks are sampling, and a seal on every page that proves it belongs to this book is the KZG proof. The library also clears its shelves after 18 days, so anyone who wants a permanent copy must photocopy it in time.

Where the analogy breaks: a real library cannot tell which reader is asking, but a network attacker might, and could show pages only to the first few readers. And a torn-out page stays visibly missing, whereas missing data can reappear the moment someone complains — which is why nobody can be punished for withholding after the fact, and why everyone must check for themselves.

## @misconceptions
- **"A validity proof makes data availability unnecessary."** — The proof shows the new root is correct. Without the data, users still cannot compute their balances or build withdrawal proofs, and the operator can freeze everyone.
- **"Data availability means the chain stores the data forever."** — Ethereum keeps blobs for 4,096 epochs, about 18 days, and only their commitments after that. Long-term copies are the job of rollup nodes, indexers and archives.
- **"Smart contracts can read blob data."** — The EVM sees only each blob's versioned hash (`BLOBHASH`). A contract can check one value against the commitment with the point-evaluation precompile, but it never loads the blob.
- **"Sampling is just checking a random 1% and hoping."** — Without erasure coding it would be. The 2× extension forces an attacker to hide more than half, which turns a few random samples into overwhelming evidence.
- **"Alt-DA is just a cheaper Ethereum."** — It has different trust: another validator set, sometimes no slashing, and a bridge that reports availability to L1. That is why L2BEAT does not call such chains rollups.
- **"Blob space is full and expensive."** — In September 2026 blocks carried about 4 blobs against a target of 14, and blob fees sat at the EIP-7918 floor, about $0.0014 per blob.

## @takeaways
- Validity and availability are separate guarantees: proofs make a root correct; published data makes it usable and challengeable.
- Blobs (EIP-4844) are 128 KiB data packets on the consensus layer, committed by 48-byte KZG commitments, kept about 18 days, and priced in their own market with an EIP-7918 floor of base fee / 16 per blob gas.
- With 2× erasure coding an attacker must hide more than half, so \(s\) random samples miss with probability at most \(2^{-s}\); 30 samples reach one in a billion.
- PeerDAS (Fusaka, Dec 2025) lets each node custody at least 4 and sample at least 8 of 128 columns, about one-eighth of the data, which made the 14/21 blob target/max possible.
- Validiums, optimiums and alt-DA layers swap Ethereum's guarantee for other trust; in September 2026 about $39B of L2 value relied on Ethereum DA against about $1B on alternatives.

## @quiz
1. A ZK rollup posts a valid proof for its new state root but never publishes the batch data. What goes wrong?
   - [ ] Nothing: the proof already guarantees that users can withdraw
   - [ ] The L1 contract rejects the proof because the data is missing
   - [x] Users cannot rebuild the state, so they cannot build the Merkle proofs needed to withdraw — the operator can freeze them
   - [ ] The operator can now steal funds by posting a false root
   > The root is correct, so nobody can steal with a false one. But withdrawals need proofs against the state, and the state needs the data: frozen funds and ransom are the risk. The L1 contract verifies the proof; it does not check that the data was published.
2. After a 2× Reed–Solomon extension, an attacker hides just enough to make a block unrecoverable. A node takes 10 random samples and all of them succeed. Roughly what is the chance it was fooled?
   - [ ] About 50%
   - [ ] About 10%
   - [ ] About 1%
   - [x] About 0.1%
   > The attacker must hide more than half, so each sample succeeds with probability below one half: \((\tfrac12)^{10} = 1/1{,}024 \approx 0.1\%\). Thirty samples would push it below \(10^{-9}\).
3. Ethereum prunes blobs after about 18 days. Why does that not break optimistic rollups?
   - [ ] Because optimistic rollups do not need their data after posting it
   - [x] Because 18 days outlasts the challenge window, and anyone who needs the data later can copy it within that time
   - [ ] Because blobs are copied into Ethereum's state before they are pruned
   - [ ] Because a pruned blob can be recomputed from its KZG commitment
   > DA means "published long enough for anyone to fetch it". Challenges finish within about a week, and nodes, indexers and archives keep copies. A 48-byte commitment cannot regenerate 128 KiB of data.
4. The execution base fee is 0.064 gwei and blob demand is far below the target. What is the minimum price of one blob under EIP-7918?
   - [ ] 1 wei, because blob fees fall to the minimum when demand is low
   - [ ] \(0.064 \text{ gwei} \times 131{,}072 \approx 8{,}389\) gwei
   - [x] \(8{,}192 \times 0.064 \text{ gwei} \approx 524\) gwei, about $0.0014 at $2,700 per ETH
   - [ ] \(0.064 / 16 = 0.004\) gwei per blob
   > The floor is base fee / 16 per blob gas, and a blob uses 131,072 blob gas, so one blob costs at least \(131{,}072 / 16 = 8{,}192\) times the base fee. 1 wei was the situation before Fusaka; 0.004 gwei is the price per blob gas, not per blob.
5. Under PeerDAS, which statement is correct?
   - [ ] Every node still downloads every blob, just faster
   - [ ] A node needs at least 64 columns before it may follow the chain
   - [ ] Blobs are split so that each byte is stored by exactly one node
   - [x] Each node custodies at least 4 and samples at least 8 of 128 columns, and any 64 columns rebuild every blob
   > That is the design of EIP-7594: extension to 128 columns, reconstruction from 50%, custody plus sampling. A node fetches about one-eighth of what it would otherwise download — the source of the 8× theoretical capacity gain.
6. A chain proves its state with ZK proofs on Ethereum but keeps its data with a 5-of-7 committee. What is it, and what is the new risk?
   - [x] A validium: if the committee withholds the data, users' funds can freeze even though every proof is valid
   - [ ] A rollup: Ethereum verifies the proofs, so nothing changes
   - [ ] An optimium: the committee can post fraudulent state roots
   - [ ] A sidechain: its validators can mint tokens at will
   > ZK proofs plus off-chain data make a validium. Proofs still stop invalid states, but the committee now holds the availability guarantee — the withholding attack of ① in a smaller room. An optimium is the optimistic version.

## @further
- [EIP-4844: Shard Blob Transactions](https://eips.ethereum.org/EIPS/eip-4844) — the blob format, type-3 transactions, versioned hashes and the blob fee market.
- [EIP-7594: PeerDAS](https://eips.ethereum.org/EIPS/eip-7594) — columns, custody, sampling and the 50% reconstruction rule.
- [EIP-7918: Blob base fee bounded by execution cost](https://eips.ethereum.org/EIPS/eip-7918) — the reserve price, and why blobs stopped costing 1 wei.
- [Fusaka mainnet announcement (Ethereum Foundation)](https://blog.ethereum.org/2025/11/06/fusaka-mainnet-announcement) — PeerDAS and the BPO schedule.
- [Al-Bassam, Sonnino and Buterin: Fraud and Data Availability Proofs (2018)](https://arxiv.org/abs/1809.09044) — the paper behind erasure-coded sampling.
- [L2BEAT data availability dashboard](https://l2beat.com/data-availability/summary) — which chains use which DA layer, with live numbers.

## @next
You now know what an L2 must publish and what it costs. But who runs these chains, who can change their rules overnight, and how do you tell a Stage 0 chain from a Stage 2 one? [[l2-landscape]] maps the L2 world and hands you the ruler.
