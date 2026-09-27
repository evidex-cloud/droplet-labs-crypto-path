---
id: zk-intuition
prereqs: signatures, commitments, zk-rollups
demo: zk-intuition
---

# Zero-Knowledge Proofs: Proving Without Revealing

## @hook
Can you convince someone that you know a password without saying it, typing it, or dropping a single hint? You can, and as firmly as they like: a cheater's chance of fooling them halves with every round. That strange possibility was defined in 1985. Today it secures rollups, private payments and online age checks.

## @bridge
[[bridges]] ended with a wish: a proof that anyone can check, nobody can fake, and that reveals no more than it must. You already hold two of the pieces. [[commitments]] lock a value now and open it later; [[signatures]] let a key vouch for a message. [[zk-rollups]] then used validity proofs as a sealed black box. This lesson opens the box at its simplest point: how to prove you know a secret without showing it. It builds Idea ② — verification — and prepares Idea ③ — ownership, because the secret being proven is usually a key.

## @intuition
Start with a story, not with math.

**The cave.** A ring-shaped cave has a single entrance. A few steps in, the path forks into a left branch A and a right branch B. At the back, the two branches meet at a door that opens only for a magic word. Sam claims to know the word. Remi wants to be convinced, and Sam refuses to say the word, even to Remi.

So they play a game. Remi waits outside while Sam walks in and takes a branch at random. Then Remi steps up to the fork and shouts either "come out of A!" or "come out of B!". If Sam knows the word, Sam can always obey, crossing through the door when necessary. If Sam does not, Sam can obey only when Remi happens to call the branch Sam already took: a 50% chance.

One round proves little. Twenty rounds in a row prove a lot: an impostor survives all twenty with probability \((1/2)^{20}\), about one in a million. And Remi learns nothing about the word itself. All Remi ever sees is Sam walking out of the branch Remi named, which Remi could have predicted without Sam's help.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="The ring-shaped cave: entrance, fork, branches A and B, and a magic door at the back">
<defs><marker id="zk-intuition-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<path d="M180,250 L180,200" class="fx-line-thick"/>
<path d="M180,200 C60,200 60,50 168,50" fill="none" class="fx-line-thick"/>
<path d="M180,200 C300,200 300,50 192,50" fill="none" class="fx-line-thick"/>
<rect x="166" y="36" width="28" height="28" rx="4" class="fx-gold"/>
<text x="180" y="26" text-anchor="middle" class="fx-t-sm">magic door</text>
<text x="66" y="130" class="fx-t-b">A</text>
<text x="284" y="130" class="fx-t-b">B</text>
<circle cx="262" cy="112" r="10" class="fx-fill-orange"/>
<text x="232" y="98" text-anchor="end" class="fx-t-hl">Sam</text>
<circle cx="180" cy="238" r="10" class="fx-fill-blue"/>
<text x="198" y="244" class="fx-t-blue">Remi, at the fork</text>
<rect x="360" y="20" width="300" height="56" rx="8" class="fx-box"/>
<text x="374" y="42" class="fx-t-b">① Sam enters one branch at random</text>
<text x="374" y="62" class="fx-t-sm">Remi, outside, cannot see which one</text>
<rect x="360" y="96" width="300" height="56" rx="8" class="fx-box"/>
<text x="374" y="118" class="fx-t-b">② Remi calls “A” or “B” at random</text>
<text x="374" y="138" class="fx-t-sm">the challenge comes after Sam is committed</text>
<rect x="360" y="172" width="300" height="76" rx="8" class="fx-hl"/>
<text x="374" y="194" class="fx-t-b">③ Sam must come out of the called side</text>
<text x="374" y="214" class="fx-t-sm">knows the word: always possible</text>
<text x="374" y="234" class="fx-t-sm">does not: only if the guess was right, 1 in 2</text>
<line x1="510" y1="76" x2="510" y2="92" class="fx-line" marker-end="url(#zk-intuition-ah)"/>
<line x1="510" y1="152" x2="510" y2="168" class="fx-line" marker-end="url(#zk-intuition-ah)"/>
</svg>
<figcaption>Figure 1 · The cave protocol. The order is the whole trick: Sam commits to a branch before hearing the challenge. An impostor survives one round with probability \(1/2\) and \(k\) rounds with probability \(2^{-k}\), while Remi only ever sees what Remi asked for.</figcaption>
</figure>

That picture already contains every part of a zero-knowledge proof:

- a **prover** (Sam) who holds a secret, called the **witness**;
- a **verifier** (Remi) who knows only a public **statement**: "Sam knows a word that opens this door";
- random **challenges** that the prover cannot predict;
- and three guarantees. **Completeness**: an honest prover always passes. **Soundness**: a cheater passes rarely, and more rounds make it rarer. **Zero knowledge**: the verifier learns nothing except that the statement is true.

**The color-blind friend.** A second story shows the same shape without a cave. Remi is color-blind and holds two balls, one red and one green, that look identical to Remi. Sam claims they differ. Remi hides them behind the back, swaps them or not by flipping a coin, and shows them again: "Did I swap?" If the colors really differ, Sam answers correctly every time. If they were the same, Sam could only guess, and would be right half the time. After 30 rounds Remi is convinced the balls differ, and still has no idea which one is red.

Play the cave yourself. Watch how fast an impostor's luck runs out, then try to fake a recording:

::demo[zk-intuition-cave]

> [!THINK] Remi films all twenty rounds and posts the video online. Should the viewers be convinced that Sam knows the word?
> Predict before you open the answer.
> ---
> No. Sam and an accomplice could film a hundred takes and cut every round where Sam came out of the wrong side; the edited video would look exactly like an honest one. The proof convinces Remi only because Remi chose the challenges live, after Sam was already inside. That a transcript can be produced without the secret is not a flaw. It is the precise meaning of zero knowledge: whatever the verifier sees, the verifier could have produced alone. Part ④ shows how to build proofs that do convince strangers.

> [!REMI] Why Harbor cares
> Remi is planning a Harbor Cup qualifier open only to players who are over 18 and own a Harbor Boat. The obvious check is invasive. Each player would connect the wallet that holds the boat, exposing its whole history and balances, and upload an ID document that Remi would then have to store and protect. Sam asks for a better deal: "Can I just *prove* I qualify?" This stage builds exactly that, piece by piece. By [[zk-apps]], Sam enters the Cup with a proof of a few hundred bytes that reveals neither Sam's birthday nor which wallet holds Sam's boat.

We'll take it in five parts:

- ① Three guarantees, and what a soundness error means in numbers
- ② Schnorr: a real zero-knowledge proof of knowing a private key
- ③ Why a cheater fails, and why the verifier learns nothing
- ④ Fiat–Shamir: from a conversation to a proof anyone can check
- ⑤ Succinct versus zero-knowledge, and where ZK is used (2026)

## @mechanics

### ① Three guarantees, and the soundness error

A proof system is built for a **statement**, such as "this public key belongs to someone who knows its private key" or "this state root follows from that batch". A prover holds a witness \(w\) that makes the statement true; a verifier holds only the statement. The three guarantees, stated a little more precisely:

- **Completeness.** If the statement is true and the prover follows the protocol, the verifier accepts. In every protocol of this lesson it accepts with probability 1.
- **Soundness.** If the statement is false, or in a *proof of knowledge* if the prover does not know \(w\), the verifier accepts with probability at most \(\varepsilon\), the **soundness error**.
- **Zero knowledge.** There is a **simulator**: a program that does *not* know \(w\), yet produces transcripts that nobody can tell apart from real ones. Whatever the verifier sees, it could therefore have generated itself.

A protocol that a cheater passes with probability \(q\) per round, repeated \(k\) times with fresh challenges, gives

$$
\Pr[\text{cheater passes all } k \text{ rounds}] = q^{k}, \qquad \lambda = k \log_2 \frac{1}{q}
$$

where \(q\) is the chance of passing one round without the secret (\(1/2\) in the cave), \(k\) is the number of rounds, and \(\lambda\) is the **security level** in bits: the cheater's overall chance is \(2^{-\lambda}\).

> [!EXAMPLE] How many rounds are enough?
> Twenty cave rounds: \((1/2)^{20} \approx 9.5 \times 10^{-7}\), which is 20 bits. Forty rounds: \((1/2)^{40} \approx 9.1 \times 10^{-13}\), 40 bits, about the odds of guessing a random 12-digit number at the first try. Production systems aim for 100 to 128 bits; the Ethereum Foundation's target for proofs of L1 blocks is 128 bits by the end of 2026 ([[zkvms]]). By coin-flip rounds that would take 128 rounds, \(2^{-128} \approx 2.9 \times 10^{-39}\). Nobody plays 128 rounds by hand. Real protocols draw each challenge from a huge set instead, so that a single round already gives about 128 bits. That is the next section.

A small but real distinction: most practical systems are **arguments** rather than proofs in the strict sense. Their soundness holds against provers with realistic computing power, who cannot, for example, compute discrete logarithms. That is the "AR" in the acronym SNARK, which you will meet in [[snarks-starks]].

### ② Schnorr: proving you know a private key

The cave is a toy. Here is the real thing, and you already know its ingredients from [[signatures]]. Sam's public key is \(P = x\,G\), where \(x\) is the private key (a number), \(G\) is the curve's generator, and recovering \(x\) from \(P\) is the discrete-logarithm problem, hopeless on secp256k1. Sam wants to prove "I know the \(x\) with \(P = xG\)" without revealing \(x\). Claus-Peter Schnorr's identification protocol does it in three moves:

1. **Commit.** Sam picks a fresh random number \(r\) and sends \(R = r\,G\).
2. **Challenge.** Remi picks a random number \(c\) and sends it back.
3. **Respond.** Sam sends \(s = r + c\,x \bmod n\).

Remi accepts if and only if

$$
s\,G = R + c\,P
$$

where \(n\) is the order of the group generated by \(G\) (about \(2^{256}\) for secp256k1) and all arithmetic on \(s\) is modulo \(n\). For an honest Sam the check always holds, because \(sG = (r + cx)G = rG + c(xG) = R + cP\): that is completeness.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Schnorr identification: commit, challenge, respond, check">
<defs><marker id="zk-intuition-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="190" height="52" rx="8" class="fx-hl"/>
<text x="115" y="36" text-anchor="middle" class="fx-t-b">Sam (prover)</text>
<text x="115" y="54" text-anchor="middle" class="fx-t-sm">knows x, picks fresh r</text>
<rect x="470" y="14" width="190" height="52" rx="8" class="fx-blue"/>
<text x="565" y="36" text-anchor="middle" class="fx-t-b">Remi (verifier)</text>
<text x="565" y="54" text-anchor="middle" class="fx-t-sm">knows only P = xG</text>
<line x1="115" y1="66" x2="115" y2="190" class="fx-line-muted fx-dash"/>
<line x1="565" y1="66" x2="565" y2="190" class="fx-line-muted fx-dash"/>
<line x1="118" y1="100" x2="560" y2="100" class="fx-line-hl" marker-end="url(#zk-intuition-ah2)"/>
<text x="340" y="92" text-anchor="middle" class="fx-t-hl">① commit: R = rG</text>
<line x1="562" y1="140" x2="120" y2="140" class="fx-line" marker-end="url(#zk-intuition-ah2)"/>
<text x="340" y="132" text-anchor="middle" class="fx-t">② challenge: random c</text>
<line x1="118" y1="180" x2="560" y2="180" class="fx-line-hl" marker-end="url(#zk-intuition-ah2)"/>
<text x="340" y="172" text-anchor="middle" class="fx-t-hl">③ respond: s = r + c·x (mod n)</text>
<rect x="410" y="200" width="250" height="40" rx="8" class="fx-ok"/>
<text x="535" y="225" text-anchor="middle" class="fx-t-b">check: sG = R + cP</text>
<text x="20" y="226" class="fx-t-sm">Remi sees R, c, s. Never x, never r.</text>
</svg>
<figcaption>Figure 2 · Schnorr identification. The commitment \(R\) plays the role of the branch Sam enters, the challenge \(c\) is Remi's shout, and the response \(s\) is walking out of the right side. The random \(r\) hides \(x\) inside \(s\) the way a one-time pad hides a message.</figcaption>
</figure>

> [!EXAMPLE] Numbers you can check by hand
> Use the toy curve \(y^2 = x^3 + 7\) over \(\mathbb{F}_{97}\) from [[signatures]], where \(G = (1, 28)\) generates a group of order \(n = 79\).
> - Sam's toy secret is \(x = 13\), so \(P = 13G = (13, 19)\).
> - Commit: Sam picks \(r = 7\) and sends \(R = 7G = (12, 38)\).
> - Challenge: Remi sends \(c = 5\).
> - Respond: \(s = 7 + 5 \times 13 = 72 \bmod 79\).
> - Check: \(72G = (12, 59)\) and \(R + 5P = (12, 59)\). Equal, so Remi accepts, having seen \((12, 38)\), \(5\) and \(72\), none of which is 13.
>
> On the real curve the numbers are 256 bits long. With Sam's teaching key (public, never fund it), \(P\) = `0x02a2388c…a7517bb8`, and the main demo recomputes commitments, challenges, responses and checks live.

### ③ Why a cheater fails, and why nothing leaks

**Soundness, through "special soundness".** Suppose a prover could answer two *different* challenges \(c_1 \ne c_2\) for the *same* commitment \(R\), with responses \(s_1\) and \(s_2\). Subtracting the two verification equations gives \((s_1 - s_2)\,G = (c_1 - c_2)\,P\), and therefore

$$
x = \frac{s_1 - s_2}{c_1 - c_2} \bmod n
$$

where the division is multiplication by the inverse of \(c_1 - c_2\) modulo \(n\). So anyone able to answer two challenges for one \(R\) effectively *has* \(x\): a program called an **extractor** can pull the key out of them. That is the mathematical meaning of "knowing" the secret. A prover who does not know \(x\) can prepare for at most one challenge: choose \(s\) first, guess \(c\), and set \(R = sG - cP\). This passes only if Remi happens to send exactly the guessed \(c\). With challenges drawn from all of \(\{0, \dots, n-1\}\), that chance is \(1/n \approx 2^{-256}\), so one round is plenty. With one-bit challenges \(c \in \{0, 1\}\), the guess is right half the time, exactly like the cave. The main demo lets you switch between the two.

> [!EXAMPLE] Extracting the key on the toy curve
> Same commitment \(R = 7G\), two challenges: \(c_1 = 5\) gets \(s_1 = 72\) and \(c_2 = 9\) gets \(s_2 = 7 + 9 \times 13 = 124 \equiv 45 \pmod{79}\). Then
> $$
> x = \frac{72 - 45}{5 - 9} = \frac{27}{-4} \equiv 13 \pmod{79}
> $$
> which is Sam's toy secret. The same algebra is why an ECDSA signer who reuses a nonce leaks the private key, the PlayStation 3 story in [[signatures]]: two answers to one commitment.

**Zero knowledge, through a simulator.** A program that does not know \(x\) can produce transcripts \((R, c, s)\) with exactly the right distribution: pick \(s\) and \(c\) at random *first*, then set \(R = sG - cP\). On the toy curve, \(s = 20\) and \(c = 3\) give \(R = 20G - 3P = (60, 52)\), and indeed \(20G = (45, 7) = R + 3P\). Real transcripts look exactly like these fakes, so a real transcript tells Remi nothing about \(x\) that Remi could not have generated alone. This argument assumes Remi picks \(c\) at random ("honest-verifier" zero knowledge); protocols that must resist a malicious verifier add machinery, for example making the verifier commit to its challenge first.

> [!WARN] The randomness is part of the proof
> If \(r\) is ever reused or predictable, the extraction formula above works for an attacker too, and the private key leaks. A zero-knowledge protocol is only zero-knowledge as implemented: fresh randomness here, and in the next part a correct hash transcript, are where real-world bugs live.

::demo[zk-intuition]

### ④ Fiat–Shamir: from a conversation to a proof anyone can check

Interactive proofs have two problems on a blockchain. The verifier must be online and take part, and, as the THINK callout showed, a transcript convinces only the party who chose the challenges. The **Fiat–Shamir transform** (Fiat and Shamir, 1986) solves both: the prover computes the challenge itself, by hashing the transcript so far,

$$
c = H(R \,\|\, P \,\|\, m)
$$

where \(H\) is a hash function treated as a source of randomness, \(R\) is the commitment, \(P\) the statement (here the public key), \(m\) an optional message and \(\|\) concatenation. Because \(R\) is inside the hash, the prover cannot choose \(c\) after choosing \(R\): changing \(R\) changes \(c\) unpredictably. The pair \((R, s)\) is now a **non-interactive** proof that anyone can check later, as often as they like, by recomputing \(c\) and testing \(sG = R + cP\).

Put a message in \(m\) and you have exactly a **Schnorr signature**. Bitcoin's Taproot signatures (BIP-340) are this construction with a specific hash and encoding, so every Taproot signature (the kind a key-path spend uses) is a small non-interactive zero-knowledge proof of knowing a key. Every modern SNARK and STARK uses the same move: the prover hashes its commitments to derive each challenge the verifier would have sent ([[snarks-starks]]).

**Hash everything the verifier would have seen.** If an implementation hashes only \(R\) and forgets the statement \(P\) (or, in a circuit, forgets the public inputs), a cheater can pick the challenge first and then choose a statement that fits a forged response. This "weak Fiat–Shamir" bug has been found in several real proof libraries. The rule is short: the transcript hash must bind the statement, every public input and every commitment, in the order the interactive verifier would have seen them.

### ⑤ Succinct versus zero-knowledge, and where ZK is used (2026)

Two different properties travel under the label "ZK":

- **Zero knowledge**: the proof reveals nothing beyond the truth of the statement.
- **Succinctness**: the proof is short and quick to check, far cheaper than redoing the computation it vouches for.

A **zk-SNARK** is a zero-knowledge *Succinct Non-interactive ARgument of Knowledge*; a **STARK** is a *Scalable Transparent ARgument of Knowledge*. A system can have either property without the other:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Two by two grid: succinct or not, zero-knowledge or not">
<text x="200" y="22" text-anchor="middle" class="fx-t-b">not zero-knowledge</text>
<text x="500" y="22" text-anchor="middle" class="fx-t-b">zero-knowledge</text>
<text x="40" y="95" text-anchor="middle" class="fx-t-b" transform="rotate(-90 40 95)">succinct</text>
<text x="40" y="200" text-anchor="middle" class="fx-t-b" transform="rotate(-90 40 200)">not succinct</text>
<rect x="60" y="34" width="280" height="100" rx="10" class="fx-hl"/>
<text x="200" y="62" text-anchor="middle" class="fx-t-b">ZK rollups, L1 zkEVM</text>
<text x="200" y="84" text-anchor="middle" class="fx-t-sm">tiny proof of a huge batch;</text>
<text x="200" y="102" text-anchor="middle" class="fx-t-sm">the data itself is public</text>
<rect x="360" y="34" width="280" height="100" rx="10" class="fx-ok"/>
<text x="500" y="62" text-anchor="middle" class="fx-t-b">zk-SNARKs for privacy</text>
<text x="500" y="84" text-anchor="middle" class="fx-t-sm">Zcash, identity proofs,</text>
<text x="500" y="102" text-anchor="middle" class="fx-t-sm">Harbor's eligibility gate</text>
<rect x="60" y="146" width="280" height="96" rx="10" class="fx-box2"/>
<text x="200" y="176" text-anchor="middle" class="fx-t-b">Re-execute everything</text>
<text x="200" y="198" text-anchor="middle" class="fx-t-sm">a full node replaying blocks:</text>
<text x="200" y="216" text-anchor="middle" class="fx-t-sm">sees all, checks all</text>
<rect x="360" y="146" width="280" height="96" rx="10" class="fx-box"/>
<text x="500" y="176" text-anchor="middle" class="fx-t-b">Interactive ZK proofs</text>
<text x="500" y="198" text-anchor="middle" class="fx-t-sm">the cave, Schnorr identification:</text>
<text x="500" y="216" text-anchor="middle" class="fx-t-sm">private, but about a small fact</text>
</svg>
<figcaption>Figure 3 · Two independent properties. Most "ZK rollups" live in the top-left square: they use succinctness, not privacy. Privacy applications need the top-right square, where the proof is both short and reveals nothing.</figcaption>
</figure>

Where the idea is used, as of September 2026:

| Use | What is proven | Property that matters | Status (Sept 2026) |
|---|---|---|---|
| ZK rollups, L1 zkEVM | a state transition was computed correctly | succinctness | rollups live; L1 execution proofs are a draft (EIP-8025) — [[zkvms]] |
| Private payments | a spend is valid without revealing which coin | both | Zcash live since 2016 — [[zcash]] |
| Identity and age checks | a signed credential satisfies a rule (age ≥ 18) | zero knowledge | ZKPassport, Self, Google Wallet age proofs — [[zk-apps]] |
| Proof of personhood | "a unique human" without saying which | zero knowledge plus nullifiers | World ID: 18M+ Orb-verified people (July 2026, reported) — [[proof-of-personhood]] |
| Coprocessors and light clients | a fact about a chain's history or consensus | succinctness | Brevis, SP1 Helios and others — [[zk-apps]] |

> [!FACT] Zero knowledge in September 2026
> - The concept dates to Goldwasser, Micali and Rackoff (STOC 1985); practical SNARKs arrived with Pinocchio (2013) and Groth16 (2016).
> - Google added zero-knowledge age proofs to Google Wallet in May 2025 and open-sourced the library, longfellow-zk, in July 2025. It proves facts about signed credentials and uses no blockchain at all.
> - Proving whole Ethereum blocks in under ten seconds on about 16 GPUs was reached in 2025–26; the open problem is now *provable* 128-bit security ([[zkvms]]).

The rest of the stage follows one question at a time. [[circuits]] turns an arbitrary computation into equations; [[snarks-starks]] makes checking those equations succinct; [[zkvms]] proves whole programs; [[zk-apps]] builds Harbor's gate.

## @analogy
Think of a *Where's Waldo?* page. You claim you have found Waldo, but you don't want to spoil the puzzle by pointing. So you take a sheet of cardboard far larger than the book, cut a small hole in it, and slide the book behind the cardboard until Waldo, and only Waldo, shows through the hole. Your friend sees Waldo and is convinced he is on the page. Because the cardboard hides the book's edges, your friend learns nothing about *where* on the page he stands.

The pieces map onto a zero-knowledge proof. The page is the public statement; Waldo's position is the witness; the cardboard is the protocol that shows the truth of the claim while hiding everything else. Completeness: if you really found Waldo, the trick always works. Zero knowledge: your friend could have imagined the same view, a Waldo in a hole, without learning any coordinates.

Where the analogy breaks is instructive. The cardboard trick is one-shot and certain, while real ZK proofs are probabilistic: soundness comes from challenges the prover cannot predict, repeated or drawn from a huge set, and a tiny chance of fooling the verifier always remains. Your friend must also trust that the book behind the cardboard is the right page; in a real proof, the statement is fixed by math, not by trust. And the cardboard reveals Waldo's picture itself. A zero-knowledge proof reveals nothing but a single bit: *true*.

## @misconceptions
- **"Zero knowledge means the verifier learns nothing at all."** — The verifier learns that the statement is true, and the statement is public. A badly designed statement, such as "I own address `0xF4Fc…0fd8`", leaks everything; designing what to prove is half the work.
- **"A ZK proof is a certainty."** — It is probabilistic: a cheater succeeds with probability at most \(2^{-\lambda}\). At 128 bits that never happens in practice, but \(\lambda\) is a parameter someone chose and argued for, and in 2025 some advertised levels for hash-based systems turned out to rest on refuted conjectures ([[snarks-starks]]).
- **"ZK rollups hide your transactions."** — Most use proofs only for succinctness; their transaction data is published in blobs for anyone to read. Private L2s are the exception.
- **"A recording of a ZK proof convinces anyone who watches it."** — An interactive transcript can be simulated without the secret. Only non-interactive proofs, built with Fiat–Shamir, convince people who were not there.
- **"ZK needs a blockchain."** — Google Wallet's age proofs and passport-based proofs run without any chain. Blockchains matter because they are a place where cheap, public, permanent verification is valuable.

## @takeaways
- A zero-knowledge proof has a prover with a witness, a verifier with a public statement, and random challenges; it guarantees completeness, soundness and zero knowledge.
- Soundness is quantified: \(k\) rounds at cheating chance \(q\) leave \(q^k\), that is \(\lambda = k \log_2(1/q)\) bits of security; large challenge spaces give ~128 bits in one round.
- Schnorr proves knowledge of \(x\) in \(P = xG\) with \(R = rG\), \(s = r + cx\) and the check \(sG = R + cP\); two answers for one \(R\) reveal \(x\), and a simulator can fake transcripts without \(x\).
- Fiat–Shamir replaces the verifier's challenge with \(c = H(R \,\|\, P \,\|\, m)\), producing non-interactive proofs anyone can check; a Schnorr signature is exactly this.
- "ZK" often means *succinct*, not *private*: rollups use the first property, identity and payment privacy need both.

## @quiz
1. In the cave, Mallory does not know the magic word. What is the chance Mallory passes 10 rounds in a row?
   - [ ] \(1/10\)
   - [ ] \(1/2\)
   - [x] \(1/1{,}024\)
   - [ ] Zero: without the word it is impossible
   > Each round Mallory survives only by having entered the branch Remi calls, probability \(1/2\), independently: \((1/2)^{10} = 1/1{,}024\). It is not zero, which is why soundness is stated as a probability.
2. Why does a Schnorr transcript \((R, c, s)\) reveal nothing about the private key \(x\)?
   - [x] Because transcripts with the same distribution can be produced without \(x\): pick \(s\) and \(c\) first, then set \(R = sG - cP\)
   - [ ] Because \(s\) is encrypted with the verifier's public key
   - [ ] Because reducing \(s\) modulo \(n\) throws away the digits of \(x\)
   - [ ] Because \(R\) is hashed before it is sent
   > This is the simulator argument. If fake transcripts are indistinguishable from real ones, a real transcript cannot carry information about \(x\). Nothing is encrypted; the fresh random \(r\) masks \(x\) inside \(s\).
3. By mistake, Sam's wallet answers two different challenges using the same commitment \(R\). What follows?
   - [ ] Nothing: each answer on its own verifies correctly
   - [x] Anyone who sees both answers can compute \(x = (s_1 - s_2)/(c_1 - c_2) \bmod n\)
   - [ ] Both proofs become invalid
   - [ ] The verifier learns \(r\) but not \(x\)
   > Special soundness cuts both ways: it proves that a prover who can answer two challenges knows \(x\), and it lets anyone extract \(x\) from two such answers. It is the same failure as ECDSA nonce reuse.
4. What does the Fiat–Shamir transform change?
   - [ ] It encrypts the witness so it can be sent safely
   - [ ] It compresses the proof to a fixed 32 bytes
   - [ ] It removes the need for any randomness on the prover's side
   - [x] The challenge is computed as a hash of the transcript, so the proof becomes non-interactive and anyone can check it later
   > \(c = H(R \,\|\, P \,\|\, m)\) replaces the live verifier. The prover still needs a fresh random \(r\), and the proof is still \((R, s)\); what changes is who picks the challenge and who can be convinced.
5. A ZK rollup posts all its transaction data publicly in blobs. Which property of its validity proofs does it mainly rely on?
   - [x] Succinctness: a short proof that is cheap to verify on L1
   - [ ] Zero knowledge: hiding the transactions
   - [ ] Interactivity: L1 challenges the prover live
   - [ ] A trusted setup
   > The proof lets Ethereum accept a state root without re-executing the batch. Nothing is hidden, since the data is public by design. Privacy needs the zero-knowledge property as well.
6. A protocol lets a cheater pass each round with probability \(1/2\). How many independent rounds give 40 bits of security?
   - [ ] 20
   - [ ] 6
   - [x] 40
   - [ ] 80
   > \(\lambda = k \log_2(1/q) = k \times 1\), so 40 rounds give \(2^{-40} \approx 9.1 \times 10^{-13}\). Each round adds one bit when \(q = 1/2\).

## @further
- [Goldwasser, Micali and Rackoff: The Knowledge Complexity of Interactive Proof-Systems (STOC 1985)](https://dblp.org/rec/conf/stoc/GoldwasserMR85.html) — where completeness, soundness and zero knowledge were first defined.
- [Justin Thaler: Proofs, Arguments, and Zero-Knowledge (free textbook)](https://people.cs.georgetown.edu/jthaler/ProofsArgsAndZK.html) — the standard modern text, from interactive proofs to SNARKs.
- [BIP-340: Schnorr Signatures for secp256k1](https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki) — the Fiat–Shamir-transformed Schnorr protocol Bitcoin uses in Taproot.
- [Zero-knowledge proof (Wikipedia)](https://en.wikipedia.org/wiki/Zero-knowledge_proof) — the cave, the color-blind friend and the formal definitions in one place.
- [Google: opening up zero-knowledge proof technology for age assurance](https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/) — a ZK proof in production, with no blockchain involved.

## @next
Schnorr proves one very specific fact: knowledge of a discrete logarithm. Harbor needs "over 18 and owns a boat", and a rollup needs "this whole EVM batch was executed correctly". How do you turn an arbitrary computation into something a proof can check? [[circuits]] flattens programs into equations over a finite field.
