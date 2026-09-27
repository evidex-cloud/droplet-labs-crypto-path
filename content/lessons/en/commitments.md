---
id: commitments
prereqs: hashes, signatures, merkle-trees
demo: commitments
---

# Commitments & Randomness: Lock Now, Reveal Later

## @hook
A fair coin toss over the internet sounds impossible: whoever calls second can always win. **Commitments** fix it — lock your choice inside a hash now, reveal it later, and prove you did not change it. The same idea powers sealed bids, fair NFT reveals, hidden amounts in Zcash, and the randomness Ethereum itself uses to pick its block proposers.

## @bridge
[[merkle-trees]] showed that one hash can lock in a whole list before anyone sees the details; [[signatures]] showed how a key vouches for a message. This lesson locks in a *secret* and opens it later, provably unchanged. Then it turns to the hardest customer of commitments: randomness on a public, deterministic computer, where the last one to act always has an edge. It builds Idea ② — verification — and Idea ④ — incentives, because every randomness scheme is a game against whoever moves last.

## @intuition
Play rock–paper–scissors with Sam over a chat app. Whoever types second simply waits for the other's move and picks the winner. The fix in the physical world is a pair of **sealed envelopes**: both write their move, seal it, swap envelopes, then open. Nobody can change a move after seeing the other's, because the envelopes are already on the table.

A **commitment** is the digital sealed envelope. To commit to a value \(v\), pick a long random **salt** \(s\) and publish

$$
c = H(v \,\|\, s)
$$

where \(H\) is a hash function such as Keccak-256, \(v\) the value you are locking in, \(s\) a fresh random 32-byte salt and \(\|\) concatenation. Later you **reveal** \(v\) and \(s\); anyone recomputes \(H(v \,\|\, s)\) and checks that it equals \(c\). Two properties make it work:

- **Hiding.** Until the reveal, \(c\) says nothing about \(v\).
- **Binding.** You cannot open \(c\) to any other value; that would require a second input with the same hash.

Why the salt? Rock–paper–scissors has three possible moves. Without a salt, `keccak256("rock")` can be recognized by anyone who hashes the three candidates. With 32 random bytes appended, an observer would have to guess among \(2^{256}\) possibilities.

> [!REMI] Harbor's loot-box raffle
> Every hour Harbor raffles a legendary boat among 100 tickets. Mallory holds tickets 0–4, a fair 5% chance. The winning ticket is computed on chain from three random 32-byte contributions — from the Harbor server, from Sam and from Mallory — as \(t = H(v_1 \,\|\, v_2 \,\|\, v_3) \bmod 100\). In the first version everyone simply posted their value in turn, and Mallory, posting last, tried values on a laptop until the ticket landed on 0–4: about 20 tries per round, a win every hour. The fix is commit first, reveal second.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Commit–reveal timeline for three participants">
<defs><marker id="commitments-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="190" y="22" text-anchor="middle" class="fx-t-b">Phase 1 · commit</text><text x="450" y="22" text-anchor="middle" class="fx-t-b">Phase 2 · reveal</text>
<line x1="320" y1="32" x2="320" y2="190" class="fx-line-bad fx-dash"/><text x="320" y="206" text-anchor="middle" class="fx-t-bad">commit deadline</text>
<text x="20" y="62" class="fx-t-b">Server</text><text x="20" y="112" class="fx-t-b">Sam</text><text x="20" y="162" class="fx-t-b">Mallory</text>
<rect x="100" y="42" width="180" height="32" rx="7" class="fx-box2"/><text x="190" y="63" text-anchor="middle" class="fx-t-sm">c₁ = H(v₁ ‖ s₁)</text>
<rect x="100" y="92" width="180" height="32" rx="7" class="fx-box2"/><text x="190" y="113" text-anchor="middle" class="fx-t-sm">c₂ = H(v₂ ‖ s₂)</text>
<rect x="100" y="142" width="180" height="32" rx="7" class="fx-box2"/><text x="190" y="163" text-anchor="middle" class="fx-t-sm">c₃ = H(v₃ ‖ s₃)</text>
<rect x="360" y="42" width="170" height="32" rx="7" class="fx-ok"/><text x="445" y="63" text-anchor="middle" class="fx-t-sm">reveal v₁, s₁ ✓</text>
<rect x="360" y="92" width="170" height="32" rx="7" class="fx-ok"/><text x="445" y="113" text-anchor="middle" class="fx-t-sm">reveal v₂, s₂ ✓</text>
<rect x="360" y="142" width="170" height="32" rx="7" class="fx-bad"/><text x="445" y="163" text-anchor="middle" class="fx-t-sm">reveal, or withhold and lose D</text>
<line x1="280" y1="58" x2="356" y2="58" class="fx-line-muted" marker-end="url(#commitments-ah)"/><line x1="280" y1="108" x2="356" y2="108" class="fx-line-muted" marker-end="url(#commitments-ah)"/><line x1="280" y1="158" x2="356" y2="158" class="fx-line-muted" marker-end="url(#commitments-ah)"/>
<rect x="556" y="80" width="116" height="60" rx="8" class="fx-hl"/><text x="614" y="104" text-anchor="middle" class="fx-t-b">ticket t</text><text x="614" y="124" text-anchor="middle" class="fx-t-sm">H(v₁‖v₂‖v₃) mod 100</text>
<line x1="530" y1="110" x2="552" y2="110" class="fx-line" marker-end="url(#commitments-ah)"/>
<text x="340" y="236" text-anchor="middle" class="fx-t-sm">Mallory's value is fixed before anyone else's is visible. The only move left is to refuse to open.</text>
</svg>
<figcaption>Figure 1 · Commit–reveal. Every commitment is on chain before the deadline, so no one can pick a value after seeing the others. The last revealer keeps one option: withhold. A deposit \(D\) that is forfeited on withholding prices that option (see ③).</figcaption>
</figure>

> [!THINK] Why not skip all this and use the block's hash or its timestamp as the random number?
> Predict before you open the answer.
> ---
> Because someone sees those values first and can influence them. The block producer chooses the timestamp within a small range and decides whether to publish a block at all; on an L2 the sequencer orders every transaction and sees the result before anyone else. For a loot box worth more than a block reward, the “random” number has an owner. It is the rock–paper–scissors problem again, with the block producer typing last.

We'll take it in five parts:

- ① Hash commitments: hiding, binding, salts and where they are used
- ② Pedersen commitments: hiding amounts you can still add up
- ③ Randomness on a public computer, and the last-revealer problem
- ④ RANDAO: how Ethereum's beacon chain makes randomness, and its one-bit bias
- ⑤ VRFs and choosing a randomness source (state of play 2026)

## @mechanics

### ① Hash commitments: hiding, binding and salts

A hash commitment is secure because of the hash properties from [[hashes]]. **Binding** reduces to collision resistance: to open \(c\) as both \((v, s)\) and \((v', s')\) you would need \(H(v \,\|\, s) = H(v' \,\|\, s')\), a collision, about \(2^{128}\) work for Keccak-256. **Hiding** needs the salt to be unguessable: with a fresh 32-byte random \(s\), the commitment looks like any other random 32 bytes.

> [!EXAMPLE] A salted and an unsalted commitment
> Sam commits to the number 42 (as a 32-byte word) with the salt `0xce757965…dc4a2dfa`:
> \(c = \text{keccak256}(42 \,\|\, s)\) = `0x1fc631c2…fad7a3a5`.
> Without the salt, `keccak256(42)` = `0xbeced095…5f7545d2` — and if everyone knows Sam picked a number from 0 to 99, an observer hashes all 100 candidates and finds 42 in at most 100 tries, in well under a millisecond. With the salt, the observer faces \(100 \times 2^{256}\) candidates.

In a contract, commit–reveal is a few lines:

```solidity
// fragment: commit–reveal inside a contract
mapping(address => bytes32) public commitOf;

function commit(bytes32 c) external {
    commitOf[msg.sender] = c;
}

function reveal(uint256 v, bytes32 salt) external {
    bytes32 c = keccak256(abi.encode(v, salt, msg.sender));
    if (c != commitOf[msg.sender]) revert BadReveal();
    // … use v
}
```

Note `msg.sender` inside the hash. Without it, Mallory could copy Sam's commitment byte for byte, wait for Sam's reveal to appear in the mempool, and submit the same \((v, s)\) as Mallory's own — a copy-cat attack. Binding the committer's address into the commitment makes each commitment unusable by anyone else.

Where commit–reveal shows up:

- **Sealed-bid auctions and votes.** Bids or ballots are committed during one window and opened in the next, so late bidders and voters learn nothing from early ones.
- **Front-running protection.** ENS name registrations are made in two steps — commit to a hidden name, wait a short minimum time, then register — so a bot watching the mempool cannot see and snipe the name first.
- **Fair NFT reveals.** A collection commits to the hash of its metadata before minting and reveals after, so nobody can steer rare traits to insiders; Harbor Boats does this in [[build-nft]].
- **Merkle roots.** The airdrop root in [[merkle-trees]] is a commitment to a whole list, opened one line at a time.

### ② Pedersen commitments: hiding amounts you can still add

A hash commitment is an opaque box: you can open it, but you cannot compute with it. A **Pedersen commitment** lives on an elliptic curve ([[signatures]]) and can be added:

$$
C = v\,G + r\,H
$$

where \(v\) is the committed value (an amount), \(r\) a random **blinding factor**, \(G\) the usual generator and \(H\) a second generator whose discrete logarithm with respect to \(G\) nobody knows. The course engine finds \(H\) by hashing a public label onto the curve (a “nothing up my sleeve” construction), so no one can know \(\log_G H\).

- **Hiding** is perfect: for every possible \(v\) there is some \(r\) that gives the same \(C\), so even unlimited computing power cannot read \(v\) from \(C\).
- **Binding** is computational: opening \(C\) two ways, \(vG + rH = v'G + r'H\), would reveal \(\log_G H = (v - v')/(r' - r)\) — a discrete logarithm, about \(2^{128}\) work on secp256k1.
- **Additively homomorphic:** commitments add like the values inside them,

$$
C(v_1, r_1) + C(v_2, r_2) = (v_1 + v_2)\,G + (r_1 + r_2)\,H = C(v_1 + v_2,\; r_1 + r_2)
$$

where the left side adds two curve points and the right side is a commitment to the sum.

> [!EXAMPLE] Adding two hidden airdrop amounts (real secp256k1)
> With tiny blinding factors for printing (real ones are random 256-bit numbers): \(C(2{,}500, 11)\) = `0x032a013c…4aea8bcc` and \(C(1{,}875, 22)\) = `0x020c6e57…66ae51e6`. Their point sum is `0x021b6afa…b3d0f50f`, which is exactly \(C(4{,}375, 33)\). A checker who sees only the three points confirms that the two hidden amounts add up to the hidden total.

This is the root of **confidential transactions**: a payment proves that hidden inputs equal hidden outputs plus a public fee by showing that \(\sum C_{\text{in}} - \sum C_{\text{out}} - \text{fee}\cdot G\) is a multiple of \(H\) alone. Zcash's shielded pools, Monero and Blockstream's Liquid sidechain build on this idea ([[zcash]]). Try the homomorphism, and the cheat that comes next:

::demo[commitments-pedersen]

> [!WARN] Negative amounts wrap around
> Curve arithmetic is modulo \(n\), so “−1,875” is just the huge number \(n - 1{,}875\), and its commitment looks like any other point. A system that only checks “inputs = outputs” would let someone commit to a negative output and create coins from nothing. Every confidential-amount system therefore attaches a **range proof** showing each amount lies in, say, \([0, 2^{64})\). When range-proof checking fails, money appears: on 6 September 2026 a cache-key bug in the range-proof verification of Elements, the software behind Liquid, let an attacker mint about 4,000 unbacked L-BTC (roughly $320M); about 3,400 BTC was returned within a day and 598 was not (per rekt.news).

Pedersen is also the simplest member of a family: a **KZG commitment** commits to a whole polynomial in 48 bytes and can be opened at any single point. Ethereum's blobs are committed this way ([[data-availability]]), and many zero-knowledge proof systems rely on it.

### ③ Randomness on a public computer

The EVM is deterministic: every node must compute exactly the same result, so a contract's “random” number must come from data every node sees. Each common source has an owner:

- `block.timestamp` is set by the block producer, within narrow limits.
- `blockhash(n)` is known to the producer of block \(n\) before anyone else, and the producer may choose not to publish; contracts can only read the last 256 block hashes (older ones return zero).
- On an L2, the sequencer orders every transaction and can simulate the outcome before committing to an order.

Commit–reveal among the participants removes the producer from the picture but leaves the **last-revealer problem** of the raffle above. Once every other value is public, the last participant knows the outcome of revealing, and can refuse to reveal if it loses. If a refusal forces a re-draw without that value, withholding is a free second ticket. Its expected value, per round, is

$$
\E[\text{gain from withholding}] = (1 - p)\,\max\big(pV - D,\; 0\big)
$$

where \(p\) is the chance a draw wins (5% for Mallory's tickets), \(V\) the prize's value, \(D\) the deposit forfeited for not revealing, and \((1 - p)\) the chance the first draw loses so that withholding is even considered. The rule of thumb: **make the penalty for not revealing at least as large as what a re-draw is worth**, \(D \ge pV\).

> [!EXAMPLE] Mallory's second ticket
> With \(p = 0.05\) and a boat worth \(V = \$200\) (illustrative), a re-draw is worth \(pV = \$10\).
> - \(D = \$0\): gain \(= 0.95 \times 10 = \$9.50\) per round; Mallory's win rate rises from 5% to \(1 - 0.95^2 = 9.75\%\).
> - \(D = \$5\): gain \(= 0.95 \times (10 - 5) = \$4.75\) per round.
> - \(D \ge \$10\): withholding no longer pays, and Mallory is back to a fair 5%.

The main demo below plays this raffle a thousand rounds at a time, with and without commitments, and lets you move \(V\) and \(D\).

### ④ RANDAO: how the beacon chain makes randomness

Ethereum's consensus layer needs randomness to choose who proposes each block and who sits on which committee ([[ethereum-consensus]]). It uses a running commit–reveal called **RANDAO**. Each block proposer must include a `randao_reveal`: its BLS signature over the current epoch number. That value is fixed in advance by the proposer's key — a commitment the proposer cannot tweak — yet unpredictable to everyone else. The chain mixes it in:

$$
\text{mix}_{\text{new}} = \text{mix}_{\text{old}} \oplus H(\text{randao\_reveal})
$$

where \(\oplus\) is bitwise XOR and \(H\) is SHA-256 (the consensus layer's hash). A 4-bit toy shows the arithmetic: if the mix is 1011 and the hashed reveal is 0110, the new mix is \(1011 \oplus 0110 = 1101\); had the proposer skipped its block, the mix would have stayed 1011. The mix at the end of each epoch seeds the proposer and committee choices of a later epoch, and the EVM exposes the previous block's mix to contracts through the `PREVRANDAO` opcode (`0x44`, formerly `DIFFICULTY`, EIP-4399).

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="RANDAO accumulates one reveal per slot; the last proposer can publish or skip">
<defs><marker id="commitments-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="22" class="fx-t-b">Last slots of an epoch</text>
<rect x="20" y="40" width="90" height="50" rx="8" class="fx-box"/><text x="65" y="60" text-anchor="middle" class="fx-t-b">slot 28</text><text x="65" y="78" text-anchor="middle" class="fx-t-sm">⊕ H(reveal)</text>
<rect x="130" y="40" width="90" height="50" rx="8" class="fx-box"/><text x="175" y="60" text-anchor="middle" class="fx-t-b">slot 29</text><text x="175" y="78" text-anchor="middle" class="fx-t-sm">⊕ H(reveal)</text>
<rect x="240" y="40" width="90" height="50" rx="8" class="fx-box"/><text x="285" y="60" text-anchor="middle" class="fx-t-b">slot 30</text><text x="285" y="78" text-anchor="middle" class="fx-t-sm">⊕ H(reveal)</text>
<rect x="350" y="40" width="90" height="50" rx="8" class="fx-box"/><text x="395" y="60" text-anchor="middle" class="fx-t-b">slot 31</text><text x="395" y="78" text-anchor="middle" class="fx-t-sm">⊕ H(reveal)</text>
<rect x="460" y="40" width="90" height="50" rx="8" class="fx-btc"/><text x="505" y="60" text-anchor="middle" class="fx-t-b">slot 32</text><text x="505" y="78" text-anchor="middle" class="fx-t-sm">last proposer</text>
<line x1="110" y1="65" x2="126" y2="65" class="fx-line" marker-end="url(#commitments-ah2)"/><line x1="220" y1="65" x2="236" y2="65" class="fx-line" marker-end="url(#commitments-ah2)"/><line x1="330" y1="65" x2="346" y2="65" class="fx-line" marker-end="url(#commitments-ah2)"/><line x1="440" y1="65" x2="456" y2="65" class="fx-line" marker-end="url(#commitments-ah2)"/>
<rect x="400" y="130" width="130" height="44" rx="8" class="fx-ok"/><text x="465" y="150" text-anchor="middle" class="fx-t-b">publish</text><text x="465" y="166" text-anchor="middle" class="fx-t-sm">mix A</text>
<rect x="545" y="130" width="130" height="44" rx="8" class="fx-bad"/><text x="610" y="150" text-anchor="middle" class="fx-t-b">skip the slot</text><text x="610" y="166" text-anchor="middle" class="fx-t-sm">mix B, lose rewards</text>
<line x1="490" y1="90" x2="468" y2="126" class="fx-line-ok" marker-end="url(#commitments-ah2)"/><line x1="520" y1="90" x2="600" y2="126" class="fx-line-bad" marker-end="url(#commitments-ah2)"/>
<text x="20" y="130" class="fx-t-sm">mix ← mix ⊕ H(reveal), one reveal per block</text>
<text x="20" y="150" class="fx-t-sm">each reveal = the proposer's BLS signature</text>
<text x="20" y="170" class="fx-t-sm">of the epoch number: fixed, not choosable</text>
<text x="340" y="212" text-anchor="middle" class="fx-t-sm">The last proposer's only lever is 1 bit: publish or skip. Controlling k tail slots gives 2<tspan baseline-shift="super" font-size="9">k</tspan> choices.</text>
</svg>
<figcaption>Figure 2 · RANDAO accumulation. No proposer can pick its reveal, but the proposer of the final slot sees both possible outcomes and may skip its block to keep the other one, paying with the block's rewards. Consecutive tail slots held by the same party multiply the options.</figcaption>
</figure>

RANDAO inherits the last-revealer problem. A proposer cannot choose its reveal, but it can **skip its block**, which leaves the mix unchanged: one bit of influence, bought with the rewards and fees of the missed block. A party that controls the last \(k\) slots of an epoch can pick the best of \(2^{k}\) outcomes. For Ethereum's own purposes this bias is tolerable, and proposals to replace RANDAO have not been adopted: as of September 2026 a hash-chain variant (EIP-8321) was declined for the Hegotá upgrade, while Fusaka (Dec 2025) made the proposer lookahead deterministic (EIP-7917). For a contract, `PREVRANDAO` is fine for low-value choices; for a prize worth more than a block's rewards, assume the proposer can steer one bit. On an L2, what `PREVRANDAO` returns depends on the rollup's design and the sequencer usually sees it first, so check the chain's documentation.

### ⑤ VRFs and choosing a randomness source (2026)

A **verifiable random function** (VRF) is a keyed hash with a proof. The holder of a secret key computes, for any input \(x\), an output \(y\) and a proof \(\pi\); anyone with the public key checks that \(y\) is correct. The crucial property is **uniqueness**: for each \(x\) there is exactly one valid \(y\). The key holder therefore cannot shop among outcomes; it can only answer or refuse. The elliptic-curve construction ECVRF is standardized in RFC 9381 (2023).

**Chainlink VRF** (version 2.5 as of 2026) packages this as a service: a contract requests randomness, an oracle node computes \(y\) and \(\pi\) from a seed that includes data from the request, and an on-chain coordinator verifies \(\pi\) before calling the contract back with \(y\) ([[chainlink]]). The remaining trust is liveness and key security: the operator can delay or withhold a response, so the contract must never let a missing answer favor anyone (no free re-rolls).

| Source | Who can bias it | Price of biasing | Fits |
|---|---|---|---|
| `block.timestamp`, `blockhash` | block producer / sequencer | little or nothing | nothing of value |
| Commit–reveal among players | the last revealer (withhold) | the deposit \(D\) | games with deposits \(D \ge pV\) |
| RANDAO via `PREVRANDAO` | the last proposer(s): 1 bit per slot | a block's rewards | low-value choices on L1 |
| VRF oracle (e.g. Chainlink VRF) | nobody can choose; operator can withhold | reputation, stake | raffles, NFT reveals, loot |
| Threshold beacons (e.g. drand) | a threshold of the group's members | colluding past the threshold | public lotteries, off-chain draws |

The design lesson generalizes beyond randomness: **find the last mover, list what they can still do, and price it.** You will meet the same move in MEV ([[mev]]), in optimistic rollups and in prediction-market resolution.

## @analogy
A commitment is a **sealed envelope pinned to a public noticeboard**. Everyone can see that Sam's envelope is there and when it was pinned; nobody can read it; and Sam cannot swap it for another, because everybody is watching the board. At the agreed time Sam opens it in public.

The pieces map cleanly. The noticeboard is the chain; pinning is posting \(c\); the envelope's opacity is hiding; the fact that the pinned envelope cannot be swapped is binding; opening in public is the reveal, checked by anyone. A deposit is a note on the board: “if this envelope is not opened by Friday, its owner pays $10.”

The analogy breaks in useful places. A paper envelope hides its contents no matter what is written inside; a hash envelope hides only unguessable contents, which is why Sam adds a salt — otherwise Mallory could simply try “rock”, “paper” and “scissors” against it. A paper envelope can be steamed open by a patient spy; a Pedersen envelope cannot be opened even with unlimited computing power, though a hash envelope could in principle be brute-forced. Two paper envelopes cannot be added together without opening them; two Pedersen envelopes can, which is the trick behind hidden amounts. And nothing forces anyone to open an envelope. That last gap — the option to stay silent — is the whole difficulty of fair randomness, and the reason deposits, penalties and VRFs exist.

## @misconceptions
- **“Hashing the value is a commitment.”** — Only if the value is unguessable. A vote, a move or a small number needs a random salt, or anyone can hash every candidate and read it.
- **“Once I commit, I have to reveal.”** — Nothing forces a reveal. Protocols must make silence costly (a forfeited deposit) or harmless (no re-draw that helps the silent party).
- **“`blockhash` or `block.timestamp` is random enough for a lottery.”** — The block producer (or an L2 sequencer) sees them first and can influence them. Use them only when nothing of value depends on the outcome.
- **“RANDAO is unbiasable.”** — A proposer cannot choose its reveal but can skip its slot: one bit of influence per slot, bought with the lost block rewards.
- **“A VRF oracle cannot affect the outcome at all.”** — It cannot choose the value, but it can delay or withhold it. Designs must not reward a missing answer.
- **“Pedersen commitments hide the amounts, so the totals must be honest.”** — Without range proofs a negative amount wraps around and creates coins from nothing; the Liquid incident of September 2026 is what a failed range check looks like.

## @takeaways
- A commitment \(c = H(v \,\|\, s)\) hides \(v\) until the reveal and binds the committer to it; the random salt makes hiding real, and including the committer's address blocks copy-cats.
- Pedersen commitments \(C = vG + rH\) hide perfectly, bind computationally and add up: \(C_1 + C_2\) commits to \(v_1 + v_2\) — with range proofs to stop negative amounts.
- A deterministic chain has no private randomness; every source has a last mover who can bias it.
- In commit–reveal the last revealer's withholding option is worth \((1 - p)\max(pV - D, 0)\) per round; a deposit \(D \ge pV\) removes it.
- RANDAO mixes one unpickable reveal per block but leaves a one-bit, one-slot bias; VRFs give unique, verifiable outputs whose operator can only withhold.

## @quiz
1. Why does rock–paper–scissors over a chat app need commitments?
   - [ ] Because chat messages can be forged
   - [ ] Because hashes are needed to encode the three moves
   - [ ] Because both players must sign their moves
   - [x] Because whoever answers second can always choose after seeing the first move
   > The problem is ordering, not forgery. Committing first fixes both moves before either is visible; the reveals then only prove what was fixed.
2. Sam commits to a guess between 0 and 99 by publishing `keccak256(guess)` with no salt. What is wrong?
   - [ ] Keccak-256 cannot hash small numbers
   - [x] Anyone can hash all 100 possible guesses and read Sam's guess immediately
   - [ ] Sam can later open the commitment to a different guess
   - [ ] The commitment is too large to store on chain
   > Hiding only works for unguessable inputs. With 100 candidates an observer finds the match in at most 100 hashes. A 32-byte random salt restores hiding; binding was never the problem.
3. With Pedersen commitments on the same curve, \(C(2{,}500, 11) + C(1{,}875, 22)\) equals:
   - [x] \(C(4{,}375, 33)\)
   - [ ] \(C(4{,}375, 11)\)
   - [ ] \(C(4{,}375, 242)\)
   - [ ] Nothing useful: commitments cannot be added
   > \((2{,}500G + 11H) + (1{,}875G + 22H) = 4{,}375G + 33H\). Values add and blinding factors add; that homomorphism is what lets hidden amounts be checked for balance.
4. In Harbor's raffle Mallory holds tickets worth a 5% chance at a $200 boat, reveals last, and a withheld reveal forces a re-draw. The deposit forfeited for withholding is $5. What is Mallory's expected extra take per round from the option to withhold?
   - [ ] $0, because commitments are binding
   - [ ] $10.00
   - [x] $4.75
   - [ ] $9.50
   > \((1 - p)\max(pV - D, 0) = 0.95 \times (0.05 \times 200 - 5) = 0.95 \times 5 = \$4.75\). Binding stops Mallory changing the value, not refusing to reveal it. $9.50 is the answer with no deposit.
5. A lottery contract on L1 draws its winner from `PREVRANDAO`. What can a block proposer do about the result?
   - [ ] Nothing: RANDAO values are unbiasable
   - [ ] Choose any value it likes for its reveal
   - [ ] Read the value in advance but not change it
   - [x] Skip its block to keep the old value instead — one bit of influence, paid for with the lost block rewards
   > The reveal is a BLS signature fixed by the proposer's key, so it cannot be chosen; but publishing or not changes the mix. That is worth doing whenever the prize exceeds the block's rewards.
6. What can a VRF oracle operator *not* do for a given request?
   - [ ] Delay the response
   - [x] Choose among several valid outputs
   - [ ] Refuse to respond
   - [ ] Lose its secret key to an attacker
   > Uniqueness: each input has exactly one valid output, and the on-chain check rejects anything else. Delay, refusal and key compromise remain possible, so designs must not reward a missing answer.

## @further
- [RFC 9381: Verifiable Random Functions (VRFs)](https://www.rfc-editor.org/rfc/rfc9381) — the ECVRF construction and the uniqueness property.
- [Chainlink VRF documentation](https://docs.chain.link/vrf) — how a contract requests and verifies randomness from an oracle.
- [EIP-4399: Supplant DIFFICULTY opcode with PREVRANDAO](https://eips.ethereum.org/EIPS/eip-4399) — what contracts actually read, with its security considerations.
- [Ethereum consensus specs: phase 0 beacon chain](https://github.com/ethereum/consensus-specs/blob/master/specs/phase0/beacon-chain.md) — `process_randao` and how the mix seeds proposer selection.
- [Commitment scheme (Wikipedia)](https://en.wikipedia.org/wiki/Commitment_scheme) — hiding, binding and Pedersen commitments in one overview.
- [drand](https://drand.love/) — a public threshold randomness beacon, the main alternative to oracles and RANDAO.

## @next
With hashes, signatures, Merkle proofs and commitments we can check data, authorship, membership and fairness without trusting anyone. One question is left for the ledger itself: thousands of computers must agree on a single order of transactions, even when some of them lie or crash. How many liars can a network survive? [[consensus-problem]] starts with the Byzantine generals.
