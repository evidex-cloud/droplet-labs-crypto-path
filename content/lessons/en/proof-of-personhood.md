---
id: proof-of-personhood
prereqs: depin, airdrops, governance, zk-apps
demo: proof-of-personhood
---

# Proof of Personhood: Proving You're Human in the AI Era

## @hook
Harbor wants one free entry per human in the Harbor Cup qualifier. Mallory wants 400 — and in 2026 Mallory's bots sail, chat and solve CAPTCHAs well enough to pass as people. Proof of personhood tries to give each human exactly one credential that works everywhere without revealing who they are. The cryptographic core is small: a scoped nullifier. The hard part is everything around it.

## @bridge
[[depin]] had to prove that a device is real and unique; now the device is a person. [[airdrops]] priced Mallory's 400-account farm, and [[governance]] showed quadratic funding collapsing when one donor can pose as a hundred. [[zk-apps]] supplied the cryptographic tool: a credential proved in zero knowledge, with an app-scoped nullifier. This lesson asks who issues that credential, what it costs to fake, whom it wrongly shuts out and what it reveals. It builds Idea ③ — ownership: a personhood credential is something you hold, and who can get one decides who counts — together with Idea ② (verifying uniqueness without identity) and Idea ④ (the Sybil's profit and loss).

## @intuition
On the internet an account is cheap. Email addresses, phone numbers and wallets can be created by the thousand, and today so can convincing behavior: an AI model can play a game, write a forum post or hold a conversation well enough to pass casual checks. Any rule that gives something *per account* — a free entry, an airdrop, a vote, a matching grant — pays whoever controls the most accounts. That attacker is a **Sybil** ([[airdrops]]).

A **proof of personhood** is a credential that says “a unique human stands behind this account” and ideally nothing else. Three properties matter:

1. **Unique**: one human can get one credential, or at least a second one is expensive.
2. **Private**: using it does not reveal who you are, and using it in two apps does not let the apps link you.
3. **Inclusive**: every real human who wants one can get one, without a passport they don't have, a phone they can't afford or a scanner 3,000 km away.

No known design delivers all three at once. Each approach trades them off:

- **Biometrics**: scan a body feature that differs between people (iris, palm) and refuse a second enrolment of the same feature. World's Orb scans irises.
- **Government documents**: the chip in an e-passport is signed by the issuing state. A zero-knowledge proof can show “a valid passport, holder over 18, not used here before” without showing the passport ([[zk-apps]]). Examples: ZKPassport, Self.
- **Social vouching**: existing members vouch for newcomers, so a Sybil needs many real friends.
- **Attestation stamps**: collect evidence — an old account, on-chain history, a verified phone, a passport proof — into a score. Example: Human Passport, formerly Gitcoin Passport.
- **Cost**: require a deposit, a stake or a paid pass, so that each fake costs money.

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="Proof-of-personhood approaches placed by cost to fake and by how many people can obtain one">
<defs><marker id="proof-of-personhood-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="470" y="30" width="176" height="66" rx="8" fill="none" class="fx-line-ok fx-dash"/><text x="558" y="54" text-anchor="middle" class="fx-t-ok">the goal: hard to fake,</text><text x="558" y="70" text-anchor="middle" class="fx-t-ok">open to everyone</text><text x="558" y="86" text-anchor="middle" class="fx-t-sm">(no design is here yet)</text>
<line x1="80" y1="270" x2="652" y2="270" class="fx-axis" marker-end="url(#proof-of-personhood-ah)"/>
<line x1="80" y1="270" x2="80" y2="22" class="fx-axis" marker-end="url(#proof-of-personhood-ah)"/>
<text x="366" y="306" text-anchor="middle" class="fx-t-sm">cost to fake one more identity →</text>
<text x="34" y="146" text-anchor="middle" class="fx-t-sm" transform="rotate(-90 34 146)">share of real people who can get one →</text>
<text x="90" y="288" class="fx-t-sm">low</text><text x="640" y="288" text-anchor="end" class="fx-t-sm">high</text>
<circle cx="145" cy="62" r="8" class="fx-bad"/><text x="158" y="66" class="fx-t">CAPTCHA, phone number</text>
<circle cx="321" cy="115" r="8" class="fx-hl"/><text x="334" y="119" class="fx-t">stamp score</text>
<circle cx="392" cy="160" r="8" class="fx-blue"/><text x="405" y="164" class="fx-t">social vouching</text>
<circle cx="271" cy="190" r="8" class="fx-btc"/><text x="284" y="194" class="fx-t">deposit or paid pass</text>
<circle cx="519" cy="140" r="8" class="fx-ok"/><text x="532" y="144" class="fx-t">passport + ZK</text>
<circle cx="596" cy="214" r="8" class="fx-ok"/><text x="584" y="218" text-anchor="end" class="fx-t">biometric (iris, palm)</text>
</svg>
<figcaption>Figure 1 · The approaches on two axes (a qualitative placement, not measurements). Cheap checks let almost everyone in but stop few bots — and AI keeps making them cheaper to pass. Passports and biometrics are expensive to fake but leave out people without a chip passport or far from a scanner. The top-right corner, where a credential is both hard to fake and open to all, is empty.</figcaption>
</figure>

> [!REMI] A bot-free Harbor Cup
> In season 4 the Harbor Cup qualifier is free: every player gets one entry, and each finished qualifier earns 2,000 HBR ($40 at the illustrative $0.02) from the community-rewards pool. Mallory's 400-account farm from [[airdrops]] is back, now driven by an AI model that sails well enough that Harbor's behavior checks catch only 20% of the bots. Remi asks: can Harbor enforce “one entry per human” without collecting passport scans from 5,000 players?

The trick that makes privacy possible is the **scoped nullifier**. When you register, you create a secret and put a *commitment* to it into a public list of verified humans (a Merkle tree, as in [[merkle-trees]]). To enter the Cup, your wallet proves in zero knowledge “I know the secret behind one of the commitments in the list” without saying which one, and publishes one extra value, the **nullifier**, computed from your secret and the name of the action:

- Enter the season-4 Cup twice → the same nullifier twice → the second entry is rejected.
- Enter the Cup and claim the season-2 airdrop → two different nullifiers → nobody can tell it was the same person.

Try it with real hashes: pick a person and an action, and submit twice.

::demo[proof-of-personhood-nullifier]

> [!THINK] Mallory is a real person too. Behind a proof-of-personhood gate, how many Cup entries can Mallory get?
> Predict before you open the answer.
> ---
> One, the same as Sam. Mallory can register once, like any human, and gets one nullifier per action. The 400 bots cannot register without 400 humans (or 400 passports, or 400 irises) behind them. Proof of personhood does not stop Mallory from playing; it stops Mallory from counting 400 times. What remains is a harder attack: *renting* other people's credentials.

We'll take it in five parts:

- ① Sybil economics: how expensive must a fake be?
- ② The approaches, compared
- ③ Uniqueness without identity: commitments, Merkle membership and scoped nullifiers
- ④ Error rates: who gets through and who is wrongly shut out
- ⑤ Privacy, centralization and law — state of play (2026)

## @mechanics

### ① Sybil economics

From [[airdrops]]: a farmer with \(k\) accounts (that lesson called it \(n\)), each costing \(c\) and each expecting a reward \(r\) that survives detection with probability \(1 - d\), earns \(\Pi = k\,(r(1-d) - c)\). Split the cost into what it takes to *play* (\(c_{\text{play}}\)) and what it takes to obtain one personhood credential (\(c_{\text{id}}\)):

$$
\Pi = k\,\big(r(1-d) - c_{\text{play}} - c_{\text{id}}\big), \qquad c_{\text{id}}^{*} = r(1-d) - c_{\text{play}}
$$

where \(\Pi\) is the farm's expected profit and \(c_{\text{id}}^{*}\) the credential cost at which it breaks even: any credential that costs a faker more than \(c_{\text{id}}^{*}\) per account turns farming into a loss.

> [!EXAMPLE] Mallory's AI farm in the season-4 qualifier
> \(k = 400\), \(r = \$40\), \(c_{\text{play}} = \$8\), and the AI bots cut behavior detection to \(d = 20\%\).
> With no personhood gate: \(\Pi = 400 \times (40 \times 0.8 - 8) = 400 \times 24 = \$9{,}600\), three times the $3,200 of the old, clumsier farm (computed with `sybilFarmProfit`).
> Break-even credential cost: \(c_{\text{id}}^{*} = 32 - 8 = \$24\). A credential that costs a faker $30 turns the farm into \(400 \times (32 - 8 - 30) = -\$2{,}400\).

Two lessons follow. **AI weakens behavior-based detection**: the \(d\) that protected the old airdrop falls, so the defense has to move from “does this account act human?” to “is there a distinct human behind it?”. And **personhood does not need to be perfect; it needs to be expensive to fake at the margin**, measured against what one extra account earns. A $24 hurdle protects a $40 reward; a round that pays thousands per identity needs a much stronger one.

The attacker's best move then changes from *making* identities to *renting* them: paying real people to lend a credential, or to walk up to a scanner on the attacker's behalf. That attack is bounded by what people will accept and by how easily a credential can be handed over. Designs that keep keys on the owner's device and bind each proof to the owner's wallet make renting harder, but no design rules it out.

### ② The approaches, compared

| Approach | Example (Sept 2026) | Cost to fake one more | Who is left out | Who must be trusted |
|---|---|---|---|---|
| Biometric | World (iris Orb); Humanity Protocol (palm) | high: another body | people far from a scanner, or who refuse | the device maker and whoever runs the matching |
| Document + ZK | ZKPassport, Self | another genuine document | people without an NFC passport or ID card | the issuing state and its chip signatures |
| Social vouching | vouching graphs | recruit real vouchers | newcomers without connected friends | the vouchers |
| Stamps and scores | Human Passport | several aged accounts | people with little online history | the stamp providers |
| Deposit or pass | a 25 USDC pass | exactly the deposit | people who can't pay | nobody, but money counts more than people |
| CAPTCHA or phone | common web checks | cents; AI solves many | few | the phone company |

The rows are not rivals. Real systems combine them: a stamp score that counts a passport proof and a biometric credential as strong stamps, or a cheap check for low-value actions and a strong credential for high-value ones. **Match the strength of the check to the value that one extra account would earn.**

### ③ Uniqueness without identity

The zero-knowledge construction, step by step. It is the same pattern as Zcash's notes in [[zcash]] and the mixer in [[ethereum-privacy]]:

1. **Register.** The human generates a secret \(\mathsf{sk}\). An issuer — the Orb, a passport-reading app, a vouching contract — checks uniqueness once, then adds an **identity commitment** to a public Merkle tree of verified humans. The issuer learns that *a* human registered; in a good design it never sees \(\mathsf{sk}\).
2. **Act.** To act in some scope (an app plus an action name), the wallet computes the nullifier.
3. **Prove.** A zero-knowledge proof shows three things at once: “I know an \(\mathsf{sk}\) whose commitment is a leaf under the published root \(R\)”, “the nullifier was computed from that same \(\mathsf{sk}\) and this scope”, and “this proof is bound to this wallet”, so it cannot be copied into someone else's transaction. Public inputs: \(R\), the scope, the nullifier and the wallet. Private inputs: \(\mathsf{sk}\), which leaf, and the Merkle path.
4. **Check.** Harbor's contract verifies the proof, checks that \(R\) is a recent root, and keeps a set of used nullifiers for the scope. Seen before: reject.

The two values the wallet computes are

$$
\text{id} = H(\texttt{"id"} \,\|\, \mathsf{sk}), \qquad \text{nf} = H(\mathsf{sk} \,\|\, \text{scope}), \quad \text{scope} = \text{appId} \,\|\, \text{action}
$$

where \(H\) is a hash function, \(\mathsf{sk}\) the human's secret, \(\|\) concatenation, \(\text{id}\) the identity commitment stored as a Merkle leaf, and \(\text{scope}\) the name of what is being done, such as `harbor.cup/season-4`. The nullifier is the app-scoped nullifier of [[zk-apps]] with the action added.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="One secret gives one registry leaf and a different nullifier in each scope">
<defs><marker id="proof-of-personhood-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="200" height="50" rx="8" class="fx-box2"/><text x="120" y="35" text-anchor="middle" class="fx-t-b">registry Merkle tree</text><text x="120" y="52" text-anchor="middle" class="fx-t-sm">leaf id = H(“id” ‖ sk), root R</text>
<rect x="20" y="138" width="200" height="46" rx="8" class="fx-hl"/><text x="120" y="158" text-anchor="middle" class="fx-t-b">Sam's secret sk</text><text x="120" y="175" text-anchor="middle" class="fx-t-sm">never leaves Sam's wallet</text>
<line x1="120" y1="138" x2="120" y2="68" class="fx-line fx-dash" marker-end="url(#proof-of-personhood-ah2)"/><text x="128" y="106" class="fx-t-sm">register once</text>
<text x="355" y="84" text-anchor="middle" class="fx-t-sm">scope</text><text x="570" y="84" text-anchor="middle" class="fx-t-sm">public nullifier</text>
<rect x="262" y="93" width="190" height="34" rx="6" class="fx-box"/><text x="357" y="115" text-anchor="middle" class="fx-t">H(sk ‖ cup/season-4)</text>
<rect x="262" y="143" width="190" height="34" rx="6" class="fx-box"/><text x="357" y="165" text-anchor="middle" class="fx-t">H(sk ‖ airdrop/season-2)</text>
<rect x="262" y="193" width="190" height="34" rx="6" class="fx-box"/><text x="357" y="215" text-anchor="middle" class="fx-t">H(sk ‖ grants/round-1)</text>
<rect x="484" y="93" width="176" height="34" rx="6" class="fx-ok"/><text x="572" y="115" text-anchor="middle" class="fx-t fx-mono">0xe19f…03e3</text>
<rect x="484" y="143" width="176" height="34" rx="6" class="fx-ok"/><text x="572" y="165" text-anchor="middle" class="fx-t fx-mono">0xfef6…994c</text>
<rect x="484" y="193" width="176" height="34" rx="6" class="fx-ok"/><text x="572" y="215" text-anchor="middle" class="fx-t fx-mono">0x5967…13a7</text>
<line x1="220" y1="154" x2="260" y2="112" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/><line x1="220" y1="161" x2="260" y2="160" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/><line x1="220" y1="168" x2="260" y2="208" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/>
<line x1="452" y1="110" x2="482" y2="110" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/><line x1="452" y1="160" x2="482" y2="160" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/><line x1="452" y1="210" x2="482" y2="210" class="fx-line" marker-end="url(#proof-of-personhood-ah2)"/>
<rect x="262" y="248" width="398" height="36" rx="8" class="fx-bad"/><text x="461" y="271" text-anchor="middle" class="fx-t">2nd Cup entry → 0xe19f…03e3 again → rejected</text>
</svg>
<figcaption>Figure 2 · One secret, one registry leaf, a different nullifier in every scope (values from the example below, Keccak-256 with the teaching encoding). Harbor's three contracts see three unrelated numbers, so they cannot link Sam's actions. Inside one scope the nullifier repeats, which is exactly what makes a second Cup entry detectable.</figcaption>
</figure>

> [!EXAMPLE] Sam's nullifiers, computed with Keccak-256
> Sam's teaching secret is \(\mathsf{sk} = \texttt{0x216a…ce5e}\), from `demoKey("crypto-path:sam-personhood")` (teaching key — public, never use it for anything real). With the teaching encoding “the 32-byte secret, then the UTF-8 bytes of the scope”:
> - `harbor.cup/season-4` → `0xe19f…03e3`
> - `harbor.airdrop/season-2` → `0xfef6…994c`
> - `harbor.grants/round-1` → `0x5967…13a7`
>
> Three unrelated-looking values: Harbor's three contracts cannot tell they came from one person. A second Cup entry recomputes `0xe19f…03e3`, which is already in the used set.

Three details an expert checks:

- **The scope is a privacy decision.** A scope per season lets Sam enter every season (a new nullifier each time) while linking Sam's entries *within* a season. A scope such as `harbor/forever` links everything Sam ever does in Harbor. An unscoped \(H(\mathsf{sk})\) would be the same value in every app in the world: a global tracking ID. World ID 4.0 (April 2026) moved to one-time-use nullifiers for this reason.
- **The hash lives inside the circuit.** Keccak-256 is expensive inside a SNARK, so real systems use a SNARK-friendly hash such as Poseidon for \(H\). The demo uses Keccak-256 because it is the course engine's hash; the structure is the same.
- **The root changes.** Every registration changes \(R\), so verifiers accept a window of recent roots. Revoking a credential that was issued by mistake needs its own mechanism, such as removing the leaf and publishing a new root.

### ④ Error rates: who gets through and who is shut out

Every uniqueness check makes two kinds of mistake. The **false accept rate** \(\alpha\) is the share of fake or duplicate identities that pass; the **false reject rate** \(\beta\) is the share of real, first-time humans who are refused. For a population of \(H\) humans and an attacker who tries \(k\) fakes:

$$
\text{fakes admitted} = \alpha k, \qquad \text{humans excluded} = \beta H, \qquad \text{cost per admitted fake} = \frac{c_{\text{id}}}{\alpha}
$$

where \(c_{\text{id}}\) is the attacker's cost per attempt.

> [!EXAMPLE] A stamp-score threshold for 5,000 players
> Illustrative numbers, not measurements of any product: a threshold with \(\alpha = 10\%\) and \(\beta = 8\%\). Mallory tries \(k = 400\), so \(0.10 \times 400 = 40\) bots get in. Real players excluded: \(0.08 \times 5{,}000 = 400\). If each attempt costs Mallory $3, each admitted bot costs \(3 / 0.10 = \$30\), above the $24 break-even, so the farm loses money even though 40 bots got in. The price of that protection: 400 real players locked out of a free entry.

Raising the threshold lowers \(\alpha\) and raises \(\beta\); no setting of a single score makes both small. Slide the threshold and watch the two error rates move against each other:

::demo[proof-of-personhood-errors]

Two consequences for design. First, **exclusion is not spread evenly**: people with little online history, no passport or no scanner nearby are the ones pushed below the threshold — often exactly the players a global game most wants. Second, **stacking checks multiplies**: requiring two independent checks admits \(\alpha_1 \alpha_2 k\) fakes but excludes a share \(1 - (1 - \beta_1)(1 - \beta_2)\) of humans, which grows with every added requirement. Accepting “any one of several” credentials does the opposite. The main demo below the lesson lets you mix defenses and see both numbers.

### ⑤ Privacy, centralization and law — state of play (2026)

> [!FACT] Proof of personhood, as of September 2026
> - **World** (called Worldcoin until October 2024) said it had 18 million Orb-verified people in April 2026, and reports in July 2026 put it at 18M+ Orb-verified, 39M+ network members and 475M+ World ID proofs. World ID 4.0 (April 17, 2026) added one-time-use nullifiers, multi-key rotation and recovery, a separate World ID app and personal custody. Iris codes have been split by secure multi-party computation across independent nodes since 2024–25. World also launched **AgentKit** (March 2026, as reported), which lets an AI agent prove a unique human stands behind it.
> - **Documents:** ZKPassport reads the NFC chip of ICAO 9303 passports and proves age or nationality in Noir; Aztec Labs acquired it on May 27, 2026. **Self** launched on February 25, 2025 and added India's Aadhaar in September 2025; its user counts are marketing figures.
> - **Stamps:** Human Passport (formerly Gitcoin Passport; Holonym's acquisition was announced in February 2025) counted 2,184,101 verified accounts on September 27, 2026.
> - **Outside crypto:** Google open-sourced its ZK age-proof library longfellow-zk in July 2025, with no blockchain involved; EU member states must offer a Digital Identity Wallet by the end of 2026 (eIDAS 2.0), and the ZK option in the EU age-verification blueprint is still optional and experimental.

**Privacy.** Biometric systems hold the most sensitive data there is: an iris cannot be changed like a password. World's answer is to keep only an iris *code*, split across independent parties so that no single one can read it, and to keep the credential on the user's device. Critics answer that the hardware, the matching system and the rules are still controlled by one organization, and that consent is weak when people enroll in exchange for tokens. Regulators have acted: according to press reports, Kenya suspended World in August 2023 and ordered data deleted in May 2025, Spain and Portugal ordered halts in March 2024, and Indonesia (May 2025) and the Philippines (October 2025) followed. Personhood data sits squarely in the territory of [[privacy-law]] and [[regulation]].

**Centralization and failure.** Every approach has a root of trust: the Orb maker, the passport-issuing states, the vouching elders, the stamp providers. A root can be wrong, coerced or breached. Humanity Protocol, a palm-scan project, reportedly lost about $32M after a key compromise on June 8, 2026, and its founder later said only “a couple million” of about 10M sign-ups had completed credentials — a reminder that sign-ups are not verified humans. Passports put governments in charge of who counts, leaving out stateless people and anyone without a chip passport.

**Uses.** Airdrops ([[airdrops]]) and quadratic funding ([[governance]]) came first. Since its Season 8 reform (2025), Optimism's Citizens' House selects up to 1,000 end-user citizens using activity thresholds and proof of personhood. Agent registries such as ERC-8004 warn in their own text that “Sybil attacks are possible”, and some agent systems ask for a human behind each agent ([[agent-payments]]). And for Harbor, a bot-free Cup.

> [!REMI] Harbor's choice
> Remi picks a layered gate matched to value. Casual matches: no check. The Cup qualifier's 2,000 HBR reward: a stamp score that accepts *any one of* a passport proof, a biometric credential, or a season of play history plus the 25 USDC early-access pass, so no player is forced into a single issuer. The nullifier scope is per season. The DAO's grants round uses the same credential under its own scope, so the two cannot be linked. Harbor stores no documents and no biometrics — only used nullifiers.

## @analogy
A town runs a raffle with one free ticket per resident. The old way is to check IDs at the door and write names in a book: the book is a privacy disaster, and a forger with a stack of fake IDs still wins. The new way: once, a trusted registrar checks that each resident is real and unique, hands them a sealed envelope with a private number inside, and pins the envelope's fingerprint to a public board. At the raffle a resident shows, with a clever puzzle that reveals nothing else, that one of the fingerprints on the board is theirs, and writes down a raffle code derived from their private number and the word “raffle-2026”. Come back for a second ticket and the code comes out the same: rejected. Use the same envelope at the library's reading contest and the code is completely different, so the raffle and the library cannot compare notes.

Where the analogy breaks: the registrar is the whole problem. Somebody has to check uniqueness once — with an eye scan, a passport or the neighbors' word — and that step decides who gets an envelope at all, what the registrar learns, and whether a thief can steal the registrar's keys. And unlike a town, the internet has billions of residents and no town hall that everyone trusts.

## @misconceptions
- **“Proof of personhood means revealing your identity.”** — A well-designed credential proves only “a unique human, not seen before in this scope”; the zero-knowledge proof hides which member you are, and the scoped nullifier stops apps linking you.
- **“A good bot detector is enough.”** — Behavior-based detection weakens as AI imitates people. In the example detection fell from 60% to 20% and the farm's profit tripled; uniqueness has to be anchored outside behavior.
- **“Biometrics solve Sybils, end of story.”** — They raise the cost of a fake sharply, but concentrate trust in one device maker and operator, leave out people far from scanners, and do not stop people renting out their credential.
- **“More checks are always safer.”** — Stacking checks multiplies false accepts down but adds false rejects: every extra requirement shuts out more real people.
- **“A nullifier is just a hash of your key.”** — An unscoped \(H(\mathsf{sk})\) is a global tracking ID. The scope makes nullifiers unlinkable across apps; one-time-use nullifiers go further.

## @takeaways
- A Sybil farm pays while \(r(1-d) > c_{\text{play}} + c_{\text{id}}\); personhood works by making \(c_{\text{id}}\) exceed what one extra account earns, not by being perfect.
- Biometrics, documents with ZK, vouching, stamps and deposits trade uniqueness, privacy and inclusion; none gets all three.
- The core construction: an identity commitment in a Merkle tree, a ZK membership proof, and a nullifier \(H(\mathsf{sk} \,\|\, \text{scope})\) — the same scope gives the same nullifier, different scopes are unlinkable.
- Every check has false accepts \(\alpha\) and false rejects \(\beta\); lowering one raises the other, and exclusion falls hardest on people with the least paperwork.
- As of September 2026: World reports 18M+ Orb-verified people, ZKPassport belongs to Aztec, Human Passport counts about 2.18M accounts, Humanity Protocol was breached, and several countries have halted biometric enrolment.

## @quiz
1. Mallory's AI bots cut Harbor's detection rate to 20%. Each account earns $40 and costs $8 to play. What is the most a personhood credential can cost a faker before the farm stops paying?
   - [ ] $40
   - [x] $24
   - [ ] $32
   - [ ] $8
   > \(c_{\text{id}}^{*} = r(1-d) - c_{\text{play}} = 40 \times 0.8 - 8 = \$24\). At any higher cost per credential, each fake account loses money. $32 forgets the cost of playing.
2. Sam enters the season-4 Cup and claims the season-2 airdrop with the same personhood credential. What can Harbor's two contracts learn by comparing notes?
   - [ ] That both actions used Sam's passport
   - [ ] That the same unknown person did both, because the nullifiers are equal
   - [ ] Sam's secret, because it is a public input of the proof
   - [x] Nothing that links them: the two scopes give two unrelated nullifiers
   > \(\text{nf} = H(\mathsf{sk} \,\|\, \text{scope})\), so different scopes give unrelated hashes. \(\mathsf{sk}\) and the Merkle leaf stay private inputs of the proof.
3. Why is an unscoped nullifier \(H(\mathsf{sk})\) a bad idea?
   - [ ] It cannot stop double entries
   - [ ] It reveals \(\mathsf{sk}\)
   - [x] It is the same in every app, so it works as a global tracking ID
   - [ ] It makes the proof too large
   > It still blocks double use, but every app sees the same value for the same person and can link all of that person's actions. Scoping, or one-time-use nullifiers, prevents this.
4. A stamp score admits 10% of fakes and wrongly refuses 8% of real players. With 5,000 players and 400 bot attempts, what happens?
   - [x] 40 bots get in and 400 real players are excluded
   - [ ] 360 bots get in and 40 players are excluded
   - [ ] No bots get in and 8 players are excluded
   - [ ] 40 bots get in and no players are excluded
   > \(\alpha k = 0.1 \times 400 = 40\) and \(\beta H = 0.08 \times 5{,}000 = 400\). Filters that stop bots also stop some people.
5. Harbor requires *both* a passport proof *and* a stamp score (independent checks). Compared with either check alone, what happens to the errors?
   - [ ] Both false accepts and false rejects fall
   - [ ] Both rise
   - [x] False accepts fall to \(\alpha_1\alpha_2\), but false rejects rise to \(1 - (1-\beta_1)(1-\beta_2)\)
   - [ ] Nothing changes, because the checks are independent
   > A fake must beat both checks, so its pass rate multiplies down; a real player must also clear both hurdles, so more real players are refused.
6. Mallory is a real person. Behind Harbor's personhood gate, what strategy is left for getting many entries?
   - [x] Paying real people to lend their credentials
   - [ ] Registering 400 times with the same iris
   - [ ] Replaying Sam's proof in Mallory's own transaction
   - [ ] Computing other people's nullifiers from the public tree
   > Uniqueness blocks double registration, a proof is bound to its wallet, and a nullifier needs the secret. Renting humans remains, limited by its cost and by how hard a credential is to hand over.

## @further
- [World: World ID, the full-stack proof of human (April 2026)](https://world.org/blog/announcements/world-id-full-stack-proof-of-human) — World ID 4.0: one-time-use nullifiers, key rotation, custody.
- [World: the new SMPC system for iris codes](https://world.org/blog/engineering/worldcoin-foundation-unveils-new-smpc-system-deletes-iris-codes) — how iris codes are split across parties.
- [ZKPassport FAQ](https://docs.zkpassport.id/faq) — passport chips turned into zero-knowledge proofs.
- [Google: opening up zero-knowledge proof technology for age assurance](https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/) — longfellow-zk, a ZK credential without a blockchain.
- [Douceur, “The Sybil Attack” (2002)](https://www.microsoft.com/en-us/research/publication/the-sybil-attack/) — why identities are cheap without a central authority.
- [EU age-verification blueprint: ZKP annex](https://ageverification.dev/av-doc-technical-specification/docs/annexes/annex-B/annex-B-zkp/) — how a government blueprint treats zero knowledge.
- [Human Passport (human.tech)](https://human.tech/) — stamps and scores in practice.

## @next
Harbor now has every piece: a token, boats, a pool, a DAO, private proofs, an agent that pays, a data network and a way to count humans. Step back and ask what economy these pieces add up to — who takes a cut, what is real and what is still a bet — in [[new-economy]].
