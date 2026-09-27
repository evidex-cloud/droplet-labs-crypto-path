---
id: zcash
prereqs: privacy-problem, merkle-trees, commitments, zk-intuition
demo: zcash
---

# Zcash: Shielded Pools, Commitments & Nullifiers

## @hook
A shielded Zcash payment shows the world three things: a random-looking tag, two sealed boxes and a fee. No sender, no receiver, no amount — and still nobody can spend a coin twice or print new ones. The trick is three ideas you already know, snapped together: commitments, a Merkle tree and a zero-knowledge proof, plus one new one, the nullifier.

## @bridge
[[privacy-problem]] showed how much a transparent ledger leaks and how analysts link wallets. Zcash's answer is to stop writing the sensitive data on chain at all. It reuses three earlier tools: the hiding and binding **commitments** of [[commitments]], the membership proofs of [[merkle-trees]], and the "prove it without showing it" of [[zk-intuition]]. This lesson builds Idea ③ — ownership: a coin becomes a secret note that only its owner can spend — on top of Idea ②, verification: the network checks every rule without seeing the data.

## @intuition
Picture a ballot box made of glass, bolted to the wall of the town hall. Instead of coins, people drop in **sealed envelopes**. Each envelope holds a value and the name of its owner, but from outside all envelopes look the same. Everyone can count the envelopes; nobody can read one.

To spend an envelope you do not take it out — that would show which one it was. Instead, each envelope has a **tear-off stub** with a serial number printed inside, and only the owner knows how to compute that number. To spend, you tear off the stub and pin it on a public board labeled "spent". You also hand over a certificate — the zero-knowledge proof — that says: *this stub belongs to one of the envelopes in the box, I am its owner, and the new envelopes I am dropping in hold exactly as much value as the old one, minus the fee.* The clerk checks the certificate and checks that the serial number is not already on the board. Nobody learns which envelope was spent.

In Zcash's words: the envelopes are **notes**, the sealed outside of each is a **note commitment** stored in a Merkle tree, the serial number is a **nullifier**, the box is a **shielded pool**, and the certificate is a zk-SNARK.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="What the chain records for Sam's shielded payment, next to what stays in the wallets">
<defs><marker id="zcash-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="14" width="316" height="262" rx="10" class="fx-box"/><text x="172" y="36" text-anchor="middle" class="fx-t-b">On chain: what everyone sees</text>
<rect x="30" y="50" width="284" height="30" rx="6" class="fx-box2"/><text x="40" y="70" class="fx-t">anchor (tree root) 0x1e34…b2bd</text>
<rect x="30" y="88" width="284" height="30" rx="6" class="fx-bad"/><text x="40" y="108" class="fx-t">nullifier nf 0x0a75…b056</text>
<rect x="30" y="126" width="284" height="30" rx="6" class="fx-hl"/><text x="40" y="146" class="fx-t">new commitment 0xfa11…ca75</text>
<rect x="30" y="164" width="284" height="30" rx="6" class="fx-hl"/><text x="40" y="184" class="fx-t">new commitment 0x7370…eb37</text>
<rect x="30" y="202" width="284" height="30" rx="6" class="fx-box2"/><text x="40" y="222" class="fx-t">fee 0.0001 ZEC · proof π · ciphertexts</text>
<text x="172" y="262" text-anchor="middle" class="fx-t-sm">no address, no amount, no link to any old note</text>
<rect x="364" y="14" width="302" height="262" rx="10" class="fx-area-hl"/><text x="515" y="36" text-anchor="middle" class="fx-t-b">In the wallets only</text>
<rect x="380" y="50" width="270" height="44" rx="6" class="fx-box"/><text x="392" y="68" class="fx-t">input: Sam's note, 1 ZEC</text><text x="392" y="86" class="fx-t-sm">its leaf in the tree · Sam's key nsk</text>
<rect x="380" y="126" width="270" height="30" rx="6" class="fx-ok"/><text x="392" y="146" class="fx-t">output 1: 0.3 ZEC to Remi</text>
<rect x="380" y="164" width="270" height="30" rx="6" class="fx-ok"/><text x="392" y="184" class="fx-t">output 2: 0.6999 ZEC change to Sam</text>
<rect x="380" y="202" width="270" height="30" rx="6" class="fx-box"/><text x="392" y="222" class="fx-t">1 = 0.3 + 0.6999 + 0.0001 ✓</text>
<line x1="380" y1="80" x2="318" y2="103" class="fx-line-bad fx-dash" marker-end="url(#zcash-ah)"/><text x="349" y="84" text-anchor="middle" class="fx-t-bad">nf</text>
<line x1="380" y1="141" x2="318" y2="141" class="fx-line-hl" marker-end="url(#zcash-ah)"/><text x="349" y="134" text-anchor="middle" class="fx-t-sm">H</text>
<line x1="380" y1="179" x2="318" y2="179" class="fx-line-hl" marker-end="url(#zcash-ah)"/><text x="349" y="172" text-anchor="middle" class="fx-t-sm">H</text>
</svg>
<figcaption>Figure 1 · Sam's shielded payment, as the chain records it (left) and as only the wallets know it (right). Each output is published only as a hash commitment; the spent input is marked only by its nullifier, which nobody can match to its commitment. The proof π convinces every node that the right-hand side is consistent without revealing it. Hashes from the toy engine (`_zk.js`).</figcaption>
</figure>

> [!REMI] What if Sam had paid in shielded ZEC?
> Harbor sells on Base, but suppose Remi also accepted ZEC. Sam holds a shielded note of **1 ZEC** (100,000,000 zatoshis) and pays **0.3 ZEC**. The transaction spends that note and creates two new ones: 0.3 ZEC for Remi and 0.6999 ZEC of change for Sam, with a **0.0001 ZEC** fee. The chain sees one nullifier, two commitments and the fee — nothing like the glass wallet of the last lesson. When the studio's accountant needs to check Harbor's income, Remi can hand over a **viewing key** that reveals Harbor's incoming notes and nothing else.

> [!THINK] If nobody can see which note was spent, what stops Sam from spending the same note twice?
> Predict before you open the answer.
> ---
> The nullifier. Every note has exactly one nullifier, computed from a secret only the owner holds and from a value unique to that note. Spending publishes it. A second spend of the same note would have to publish *the same* nullifier (the proof checks it was computed correctly), and every node refuses a nullifier it has already seen. The network never learns which note a nullifier belongs to — only that this one has been used.

We'll take it in six parts:

- ① Notes and note commitments
- ② Nullifiers: spending without pointing
- ③ The spend statement: what the proof proves
- ④ Proof systems and trusted setups: Sprout, Sapling, Orchard
- ⑤ Pools, turnstiles and the 2026 Orchard bug
- ⑥ Keys, addresses and the state of play (September 2026)

## @mechanics

### ① Notes and note commitments

A shielded coin is a **note**: a small record containing a value \(v\), the recipient's shielded address, a unique seed \(\rho\) and a random blinding value \(r\). When a transaction creates a note, the chain stores only its **note commitment**:

$$
\text{cm} = H(v \,\|\, \mathsf{pk} \,\|\, \rho \,\|\, r)
$$

where \(v\) is the amount in zatoshis (1 ZEC = \(10^{8}\) zatoshis), \(\mathsf{pk}\) the recipient's address key, \(\rho\) a value unique to this note, \(r\) fresh randomness and \(H\) a commitment function. It is the salted commitment of [[commitments]]: \(r\) makes it **hiding** (the same amount to the same person looks different every time) and the hash makes it **binding** (the note cannot later be opened as a different amount or owner).

The formula above is the course's simplified version, and it is exactly what the toy engine computes. Real Zcash uses algebraic hashes that are cheap inside a proof circuit: a Pedersen hash on the Jubjub curve for Sapling, and the Sinsemilla hash on the Pallas curve for Orchard.

Every commitment is appended as a leaf of an ever-growing Merkle tree ([[merkle-trees]]), 32 levels deep in Sapling and Orchard — room for \(2^{32} \approx 4.3\) billion notes. A recent root of that tree, called the **anchor**, is what a spend proves membership against. Leaves are never removed. The anonymity set of a shielded spend is therefore, in principle, *every note ever created in that pool*.

How does Remi learn that a note belongs to Remi? The transaction also carries the note's contents **encrypted to the recipient** (a key agreement on the recipient's address key). A wallet tries to decrypt every new output with its viewing key; the few that succeed are its own. That trial decryption is why a shielded wallet needs a while to sync.

> [!EXAMPLE] Sam's payment in numbers (toy engine)
> With `shieldedKey("sam")` and a 1 ZEC note (`makeNote` tag `sam-1`), the engine gives \(\text{cm} =\) `0x1e34…b2bd` (with only this note in the tree, it is also the root). Spending it creates two commitments, `0xfa11…ca75` (0.3 ZEC to Remi) and `0x7370…eb37` (the change). The values balance exactly: \(100{,}000{,}000 = 30{,}000{,}000 + 69{,}990{,}000 + 10{,}000\) zatoshis, the last term being the fee.

### ② Nullifiers: spending without pointing

Bitcoin marks a spent coin by naming it: "output 3 of transaction such-and-such". That is a link, and links are what chain analysis feeds on. Zcash marks a spent note by publishing a value that cannot be traced back to the note:

$$
\text{nf} = H(\mathsf{nsk} \,\|\, \rho)
$$

where \(\mathsf{nsk}\) is the owner's secret nullifier key and \(\rho\) the note's unique seed. Three properties do all the work:

- **Deterministic.** One note has exactly one nullifier. Spend it twice and the same \(\text{nf}\) appears twice.
- **Unforgeable.** Without \(\mathsf{nsk}\), nobody can compute a note's nullifier — not to spend it, and not to watch for its spending.
- **Unlinkable.** \(\text{nf}\) and \(\text{cm}\) are two independent-looking hashes. Nothing public connects them.

Every full node keeps the **nullifier set**: all nullifiers ever published. It only grows. The consensus rule is short: *reject any transaction that reveals a nullifier already in the set.* Try it below: change the note, change the owner, or let Mallory compute with the wrong key.

::demo[zcash-nullifier]

> [!DEEP] The real Orchard nullifier
> The one-line formula hides some care. In Orchard the nullifier is \(\text{nf} = \mathrm{Extract}_{\mathbb{P}}\big([(F_{\mathsf{nk}}(\rho) + \psi) \bmod q_{\mathbb{P}}]\,\mathcal{K} + \text{cm}\big)\): a keyed pseudorandom function of \(\rho\), shifted by a per-note randomizer \(\psi\), multiplied onto a fixed curve point \(\mathcal{K}\) and added to the commitment itself, on the Pallas curve. The extra terms guard against subtle attacks on uniqueness and privacy, and \(\rho\) is taken from the nullifier of a note spent in the same action, which guarantees every note a unique \(\rho\). The idea is the one above: only the key holder can compute it, and it never repeats.

### ③ The spend statement: what the proof proves

A shielded transaction carries a zk-SNARK proving the following, without revealing the witness (the note, its position, the key):

1. **Membership.** The input note's commitment is a leaf of the tree whose root is the public anchor — a Merkle path checked inside the circuit.
2. **Ownership.** The prover knows the spending key that controls the note's address.
3. **Correct nullifier.** The published \(\text{nf}\) was computed from that note and that key.
4. **Well-formed outputs.** Each new commitment encodes a valid note.
5. **Balance.** No value is created:

$$
\sum v_{\text{in}} = \sum v_{\text{out}} + v_{\text{bal}}
$$

where \(v_{\text{in}}\) are the hidden input values, \(v_{\text{out}}\) the hidden output values, and \(v_{\text{bal}}\) the **value balance**: the one public number, the net amount leaving the shielded part of the transaction (the fee, plus anything sent to a transparent address; negative when value enters). For Sam's payment \(v_{\text{bal}}\) is just the 10,000-zatoshi fee.

The balance check does not happen inside one big proof. Each input and output carries a **value commitment** — a Pedersen commitment \(vG + r_v H\) from [[commitments]] — and because Pedersen commitments add, the sum of input commitments minus the sum of output commitments must equal a commitment to \(v_{\text{bal}}\) with some leftover randomness. The transaction proves it knows that leftover with a **binding signature**. Orchard also bundles one spend and one output into each **action**, padding with dummy notes, so an observer cannot even count real inputs and outputs.

**Fees.** ZIP 317 sets the conventional fee at 5,000 zatoshis per "logical action", with a minimum of two. Sam's payment has one spend and two outputs, which Orchard packs into two actions: \(2 \times 5{,}000 = 10{,}000\) zatoshis, or 0.0001 ZEC.

### ④ Proof systems and trusted setups: Sprout, Sapling, Orchard

Zcash launched in **October 2016**, built on the Zerocoin (2013) and Zerocash (2014) research papers. Its proving system has changed twice, and each change was about trust:

| Pool | Activated | Proof system | Setup |
|---|---|---|---|
| Sprout | Oct 2016 | BCTV14 | circuit-specific ceremony, six participants |
| Sapling | Oct 2018 | Groth16 on BLS12-381, 192-byte proofs | Powers of Tau (87 contributions) + a Sapling phase |
| Orchard | May 31, 2022 (NU5) | Halo 2 | **none** (transparent) |

A **trusted setup** ([[snarks-starks]]) produces public parameters from secret randomness that must be destroyed. Whoever kept it could forge proofs — and in a shielded pool a forged proof means counterfeit coins nobody can see. Multi-party ceremonies make that safe as long as *one* participant destroyed their share.

> [!HISTORY] The first counterfeiting bug (2018)
> On March 1, 2018 a flaw was found in the BCTV14 parameters Sprout depended on: it could have allowed someone to create shielded ZEC out of nothing. The team fixed it quietly by moving to Sapling's Groth16 system (October 28, 2018) and disclosed it on February 5, 2019, reporting no evidence of exploitation. The episode is one reason Zcash wanted a proof system with no setup at all.

**Halo 2**, used by Orchard, needs no trusted setup. It arithmetizes circuits PLONK-style ([[circuits]]), commits with an inner-product argument over the Pallas/Vesta pair of curves, and supports recursion — proofs that verify other proofs.

### ⑤ Pools, turnstiles and the 2026 Orchard bug

Zcash is not one pool but several: the **transparent** pool (t-addresses that work like Bitcoin's, fully visible) and the shielded pools Sprout, Sapling, Orchard and, since July 2026, **Ironwood**. Moving value between pools reveals the amount that crosses: shielding 1 ZEC from a transparent address is public, which is why the demo marks those amounts "visible".

That visibility is also a safety feature. A soundness bug in a shielded circuit would let an attacker mint notes that look like any other commitment, so inflation *inside* a pool would be invisible. ZIP 209 therefore tracks each shielded pool's balance from the public value balances and forbids it from going negative — the **turnstile**:

$$
B_{\text{pool}} = \sum_{\text{into the pool}} v \;-\; \sum_{\text{out of the pool}} v \;\ge\; 0
$$

where the sums run over all value that has crossed the pool boundary in public.

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="Zcash's transparent pool and four shielded pools, separated by turnstiles; Orchard sealed and migrating to Ironwood">
<defs><marker id="zcash-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="160" height="66" rx="10" class="fx-box2"/><text x="100" y="118" text-anchor="middle" class="fx-t-b">Transparent pool</text><text x="100" y="136" text-anchor="middle" class="fx-t-sm">t-addresses, all visible</text>
<line x1="300" y1="10" x2="300" y2="232" class="fx-line-bad fx-dash"/>
<rect x="420" y="16" width="240" height="36" rx="8" class="fx-box"/><text x="540" y="39" text-anchor="middle" class="fx-t">Sprout · 2016 · closing</text>
<rect x="420" y="66" width="240" height="36" rx="8" class="fx-box"/><text x="540" y="89" text-anchor="middle" class="fx-t">Sapling · 2018</text>
<rect x="420" y="116" width="240" height="36" rx="8" class="fx-bad"/><text x="540" y="139" text-anchor="middle" class="fx-t">Orchard · 2022 · sealed Jul 2026</text>
<rect x="420" y="196" width="240" height="36" rx="8" class="fx-ok"/><text x="540" y="219" text-anchor="middle" class="fx-t">Ironwood · Jul 28, 2026 · live</text>
<line x1="180" y1="118" x2="417" y2="34" class="fx-line" marker-end="url(#zcash-ah2)"/>
<line x1="180" y1="122" x2="417" y2="84" class="fx-line" marker-end="url(#zcash-ah2)"/>
<line x1="417" y1="134" x2="183" y2="128" class="fx-line-bad" marker-end="url(#zcash-ah2)"/>
<line x1="180" y1="140" x2="417" y2="214" class="fx-line-ok" marker-end="url(#zcash-ah2)"/>
<line x1="540" y1="152" x2="540" y2="193" class="fx-line-ok" marker-end="url(#zcash-ah2)"/><text x="532" y="172" text-anchor="end" class="fx-t-ok">3.1M+ ZEC crossed</text><text x="532" y="186" text-anchor="end" class="fx-t-ok">by Aug 20, 2026</text>
<text x="292" y="28" text-anchor="end" class="fx-t-sm">amounts crossing</text><text x="292" y="42" text-anchor="end" class="fx-t-sm">are public</text>
<text x="300" y="252" text-anchor="middle" class="fx-t-bad">turnstile: each shielded pool keeps B ≥ 0</text>
</svg>
<figcaption>Figure 2 · One transparent pool, four shielded pools. Value crossing the dashed turnstile line is public, so every shielded pool has a publicly known balance that may never go negative. Since July 28, 2026 Orchard accepts no new value; its funds leave through the turnstile, mostly into Ironwood, and are counted on the way.</figcaption>
</figure>

Counterfeit notes can still be spent *inside* the pool, but they can only ever leave it up to \(B_{\text{pool}}\): a hidden-inflation bug is capped at the pool's balance, and whoever holds real notes when the pool runs dry cannot get out. The demo below lets you forge a note and hit the turnstile.

> [!WARN] The Orchard counterfeiting bug (2026)
> On May 29, 2026 Taylor Hornby, working for Shielded Labs, found a soundness bug in the Orchard circuit that "could have allowed… theft of funds" — undetectable counterfeit ZEC. Shielded Labs says the finding came from an AI-assisted review (with Anthropic's Opus 4.8). The bug had existed since Orchard launched in May 2022. An emergency soft fork disabled Orchard around June 2, and **NU6.2** re-enabled it with a corrected circuit on **June 3, 2026**. Whether it was ever exploited "cannot be proven" either way.

The response used the turnstile as an audit tool. **NU6.3 "Ironwood"** activated on **July 28, 2026** (height 3,428,143) with a new shielded pool. Orchard is **sealed**: no new value can enter it, and funds leave through the turnstile — to Ironwood or to transparent addresses — so every coin that exits is counted. If more tried to leave than ever entered, counterfeit would be exposed. By August 20, 2026, more than 3.1M ZEC had crossed, about 80% of Orchard had migrated, and "supply verification" stood at about 95.7% (per the Zcash community forum).

Both readings are fair. Critics point to a four-year-old counterfeiting bug whose exploitation cannot be ruled out, and to the governance turmoil of 2026. Defenders point out that the turnstile confined the damage to one pool, the fix shipped within days, the migration has verified most of the supply, and the node software is now memory-safe Rust.

### ⑥ Keys, addresses and the state of play (September 2026)

One Zcash spending key unfolds into a small family:

- the **spending key** authorizes spends; it never leaves the wallet;
- the **full viewing key** sees incoming and outgoing notes and can compute nullifiers, so it can tell when notes are spent — but cannot spend;
- the **incoming viewing key** sees only incoming notes: Remi's accountant gets this one;
- **diversified addresses**: one key can issue many unlinkable addresses, one per customer.

**Unified addresses** (ZIP 316) bundle several receivers — say Orchard, Sapling and transparent — into one string, and the sender's wallet picks the most private one it supports.

> [!FACT] Zcash as of September 2026
> - **Supply**: hard cap 21M; about 16.95M circulating (CoinGecko, Sept 27, 2026). Blocks every **75 s**; the November 23, 2024 halving cut the reward to **1.5625 ZEC**. Of each reward, 80% goes to miners, 8% to Zcash Community Grants and 12% to a coinholder-controlled fund (until the third halving).
> - **Shielded use**: over 4M ZEC — roughly 30% of supply — was shielded by November 2025. No September 2026 breakdown by pool is available.
> - **People**: the Electric Coin Company team left after a governance dispute on January 8, 2026 and continues as **ZODL**; the Zashi wallet is now **Zodl** (shielded by default). The legacy `zcashd` node is retired in favor of Rust nodes such as the Zcash Foundation's Zebra.
> - **Markets**: Grayscale's Zcash ETF (ZCSH) became effective on August 24, 2026, with a NYSE Arca uplisting on or about August 25.
> - **Next**: NU7 is tentatively set for November 5, 2026, with 25-second blocks, the Network Sustainability Mechanism and the deactivation of Sprout. Zcash Shielded Assets and the Crosslink finality layer are **not** in NU7.
> - **Regulation**: Japan's exchanges delisted privacy coins in 2018, and Binance's possible delisting in April 2025 drew industry objections. The EU's AML Regulation is widely reported to bar crypto service providers from handling "anonymity-enhancing coins" from July 10, 2027 — it does not ban individuals from holding them ([[privacy-law]]).

The long-running debate is about **opt-in privacy**. Critics note that transparent use shrinks everyone's anonymity set, and 2018 research showed usage patterns could weaken shielded privacy. Defenders reply that wallets now shield by default, shielded supply grew sharply in 2025, viewing keys make compliance possible, and a 2020 RAND study found Zcash in under 1% of dark-web crypto mentions, against 27% for Monero.

## @analogy
Think of a theatre cloakroom run on strict privacy rules. Every coat goes into an opaque, identical bag hung on an enormous public wall; the wall only grows. Each bag has a tag with a serial number sealed inside, and only the coat's owner knows how to compute it. To collect a coat you do not point at a bag. You call out the serial number and show the attendant a certificate proving "this serial belongs to one of the bags on the wall, and I own it". The attendant crosses the serial off on a public list — anyone calling the same number again is turned away — and hands over a coat of the same value from the common stock. Nobody in the queue learns which bag was yours.

The bags are note commitments, the wall is the Merkle tree, the called-out serial is the nullifier, the crossed-off list is the nullifier set, and the certificate is the zk-SNARK. Cloakroom tickets you can show your accountant are viewing keys.

Where it breaks: a real cloakroom returns *your* coat, while Zcash destroys nothing and creates fresh notes, so the wall keeps every bag forever — which is what makes the anonymity set large. And a cloakroom attendant who is fooled by a forged certificate loses one coat; a circuit that accepts forged proofs can mint coats nobody can see. That is why the turnstile at the cloakroom door — counting the value that walks in and out — matters.

## @misconceptions
- **"Zcash hides everything by default."** — Zcash has a fully transparent pool too. Privacy applies inside the shielded pools, and moving value between the transparent and shielded sides reveals the amount that crosses. Current wallets shield by default, but not every user does.
- **"The nullifier reveals which note was spent."** — It reveals only that *some* note was spent. Without the owner's key, a nullifier cannot be matched to any commitment in the tree.
- **"Zcash still depends on a trusted setup."** — Sprout and Sapling did; Orchard uses Halo 2, which needs none. Older pools still rely on their original ceremonies.
- **"If amounts are hidden, nobody could ever detect inflation."** — Turnstiles track each pool's public balance and forbid it from going negative. That capped the risk of the 2026 Orchard bug and powered the Ironwood supply check.
- **"A viewing key lets the viewer spend my coins."** — Viewing keys reveal notes (incoming only, or incoming and outgoing); spending needs the spending key, which never leaves the wallet.
- **"Privacy coins are banned in the EU."** — The AML Regulation, from July 2027, is reported to stop crypto service providers from handling them; it does not ban individuals from holding or using them.

## @takeaways
- A shielded note appears on chain only as a commitment \(\text{cm} = H(v \,\|\, \mathsf{pk} \,\|\, \rho \,\|\, r)\) in an append-only Merkle tree.
- Spending publishes a nullifier \(\text{nf} = H(\mathsf{nsk} \,\|\, \rho)\): one per note, computable only by the owner, unlinkable to the commitment; nodes reject any repeat.
- A zk-SNARK proves membership, ownership, the correct nullifier and balance \(\sum v_{\text{in}} = \sum v_{\text{out}} + v_{\text{bal}}\), with value commitments and a binding signature.
- Zcash moved from a six-person setup (Sprout) to Groth16 (Sapling) to Halo 2 with no setup (Orchard); a 2018 bug and the 2026 Orchard bug show why soundness matters.
- Turnstiles cap hidden inflation at each pool's public balance; after the 2026 bug, Ironwood sealed Orchard and verified the supply as funds crossed.

## @quiz
1. What does the Zcash chain store when a shielded note is created?
   - [ ] The note's value and the recipient's address, encrypted with the network's public key
   - [x] A commitment to the note, appended as a leaf of a Merkle tree
   - [ ] The note's nullifier, so that it can be spent later
   - [ ] Nothing: shielded notes live only in wallets
   > The chain stores \(\text{cm}\), which hides and binds the value, owner and randomness; the encrypted note travels alongside for the recipient. The nullifier appears only when the note is spent.
2. Mallory sees Sam's note commitment in the tree and wants to know when Sam spends it. Why can't Mallory simply watch for its nullifier?
   - [ ] Nullifiers are encrypted until the block is final
   - [ ] Nullifiers are only visible to miners
   - [ ] The nullifier is published before the commitment, so it is already too late
   - [x] Computing a note's nullifier needs the owner's secret key, and nothing public links a nullifier to its commitment
   > \(\text{nf} = H(\mathsf{nsk} \,\|\, \rho)\) needs \(\mathsf{nsk}\). Only the owner — or someone holding the owner's full viewing key — can compute it, and \(\text{nf}\) and \(\text{cm}\) look unrelated.
3. Sam's input note holds 1 ZEC; outputs are 0.3 ZEC to Remi and 0.6999 ZEC to Sam. What is the value balance \(v_{\text{bal}}\) of this fully shielded transaction?
   - [ ] 0.3 ZEC, the amount paid
   - [ ] 0 — shielded transactions have no public numbers
   - [x] 0.0001 ZEC, the fee, which is the only value leaving the shielded part
   - [ ] 1 ZEC, the input
   > \(\sum v_{\text{in}} = \sum v_{\text{out}} + v_{\text{bal}}\): \(1 = 0.3 + 0.6999 + 0.0001\). The fee leaves the shielded pool, so it is the one public number.
4. What is the job of a Zcash turnstile (ZIP 209)?
   - [ ] To decrypt suspicious shielded transactions for regulators
   - [x] To forbid any shielded pool's publicly tracked balance from going negative, capping hidden inflation at that pool's balance
   - [ ] To rate-limit how many notes one address can create
   - [ ] To force every note to be spent within a year
   > Inside a pool, counterfeit notes look like real ones. At the boundary, only as much value can leave as ever entered. That is what let Ironwood verify the supply by moving funds out of sealed Orchard.
5. Why did Orchard (NU5, 2022) move to Halo 2?
   - [ ] To make proofs bigger and therefore safer
   - [ ] Because Groth16 cannot verify Merkle paths
   - [ ] To allow the Zcash Foundation to audit every transaction
   - [x] Because Halo 2 needs no trusted setup, removing the risk that leftover ceremony secrets could forge proofs
   > A leaked setup secret would allow invisible counterfeiting. Halo 2 is transparent and supports recursion. (It did not remove the risk of circuit bugs — the 2026 Orchard bug was one.)
6. Remi wants the studio's accountant to see all payments Harbor receives, without being able to spend them or see Remi's other outgoing payments. What should Remi share?
   - [ ] The spending key
   - [x] The incoming viewing key
   - [ ] The full viewing key
   - [ ] A list of Harbor's nullifiers
   > The incoming viewing key decrypts incoming notes only. The full viewing key would also reveal outgoing notes and spends; the spending key could move the money.

## @further
- [Zcash Improvement Proposals (ZIPs)](https://zips.z.cash/) — the specs behind turnstiles (ZIP 209), fees (ZIP 317), unified addresses (ZIP 316) and the 2026 upgrades.
- [Zerocash: Decentralized Anonymous Payments from Bitcoin](http://zerocash-project.org/paper) — the 2014 paper that introduced notes, commitments and serial numbers (nullifiers).
- [ZIP 257: the Orchard counterfeiting fix (NU6.2)](https://zips.z.cash/zip-0257) — the 2026 emergency upgrade.
- [ZIP 258: Ironwood and the Orchard turnstile](https://zips.z.cash/zip-0258) — sealing Orchard and verifying the supply.
- [Shielded Labs: the Orchard counterfeiting vulnerability](https://shieldedlabs.net/the-orchard-counterfeiting-vulnerability/) — how the 2026 bug was found and handled.
- [Halo: Recursive Proof Composition without a Trusted Setup (eprint 2019/1021)](https://eprint.iacr.org/2019/1021) — the paper behind Halo 2.

## @next
Ethereum has no shielded pool in its base layer. Can the same commitment-and-nullifier trick live inside a smart contract — and can a payment find its receiver without anyone else noticing? [[ethereum-privacy]] covers mixers, privacy pools, stealth addresses and Aztec.
