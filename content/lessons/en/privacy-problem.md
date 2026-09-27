---
id: privacy-problem
prereqs: why-crypto, first-transaction, merkle-trees, zk-apps
demo: privacy-problem
---

# You on a Transparent Ledger: The Privacy Problem

## @hook
Paste Sam's address into a block explorer and you see everything: the 25 USDC early-access pass, Remi's thank-you, the 2,500 HBR airdrop, two trades in the HBR pool, every vote. A public blockchain is a bank with glass walls. What exactly leaks, how do analysts link a "fresh" wallet back to its owner, and which tools can hide what?

## @bridge
In [[zk-apps]] Harbor learned to prove "this player owns a boat and is over 18" without saying which wallet. But the wallets themselves still sit on a ledger that anyone can read, forever. [[why-crypto]] listed transparency as a feature; this lesson counts its cost. It opens the privacy stage and builds Idea ③ — ownership: owning something also means deciding who may *see* what you own. It leans on Idea ②: a chain that everyone can verify is, by the same token, a chain that everyone can read.

## @intuition
Imagine your bank statement pinned to the wall of the town square. Your name is not on it, only an account number. Every payment you ever made is there, with the amount, the time and the other party's account number. Now suppose one person learns which account number is yours — a friend you paid, a shop that delivered to your door, an exchange that checked your passport. From that moment they can read **your entire history, backwards and forwards**, and so can anyone they tell.

That is the situation on Ethereum, Base, Solana and Bitcoin. Addresses are **pseudonymous**: a pseudonym, not a name. Pseudonyms are fragile, because every transaction ties two of them together, and one real-world link unmasks the whole web.

> [!REMI] Sam's glass wallet
> Remi knows Sam's address `0x427a…9081` — Sam paid for the early-access pass from it. On Base, that one address shows: **25 USDC** to Remi (the pass), **0.005 ETH** back from Remi (the thank-you), a claim of **2,500 HBR** from the Harbor airdrop (Sam is player 0 in the list), two buys in the HBR/USDC pool with **1,000** and **10,000 USDC** (the second one sandwiched by Mallory in [[mev]], filled at the 448,772.39 HBR floor), and every Harbor DAO vote. Remi can see Sam's balance. So can Mallory, who only needs to spot one of those payments. Now Sam wants to buy three Harbor Boats for the team's Harbor Cup campaign without rivals — or Mallory — seeing that the fleet belongs to the same wallet that holds half a million HBR.

Sam's first idea is the obvious one: create a new wallet B and buy the boats from there. The trouble is that B needs ETH for the mint and for gas, and that ETH has to come from somewhere. Figure 1 shows what an analyst sees.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Sam's transaction graph and the link an analyst infers between Sam's main wallet and a fresh wallet">
<defs><marker id="privacy-problem-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="16" width="160" height="36" rx="8" class="fx-box"/><text x="100" y="39" text-anchor="middle" class="fx-t-b">Remi · 0xF4Fc…0fd8</text>
<rect x="260" y="16" width="160" height="36" rx="8" class="fx-box"/><text x="340" y="39" text-anchor="middle" class="fx-t-b">Harbor DAO</text>
<rect x="20" y="124" width="160" height="36" rx="8" class="fx-box"/><text x="100" y="147" text-anchor="middle" class="fx-t-b">HarborAirdrop</text>
<rect x="20" y="232" width="160" height="36" rx="8" class="fx-box"/><text x="100" y="255" text-anchor="middle" class="fx-t-b">HBR/USDC pool</text>
<rect x="250" y="120" width="180" height="44" rx="8" class="fx-hl"/><text x="340" y="139" text-anchor="middle" class="fx-t-b">A · Sam · 0x427a…9081</text><text x="340" y="155" text-anchor="middle" class="fx-t-sm">known to Remi (and Mallory)</text>
<rect x="500" y="120" width="160" height="44" rx="8" class="fx-box2"/><text x="580" y="139" text-anchor="middle" class="fx-t-b">Exchange</text><text x="580" y="155" text-anchor="middle" class="fx-t-sm">deposit → hot wallet</text>
<rect x="500" y="232" width="160" height="36" rx="8" class="fx-ok"/><text x="580" y="255" text-anchor="middle" class="fx-t-b">B · fresh wallet</text>
<rect x="270" y="244" width="140" height="36" rx="8" class="fx-box2"/><text x="340" y="267" text-anchor="middle" class="fx-t-b">Harbor Boats</text>
<line x1="250" y1="130" x2="150" y2="54" class="fx-line" marker-start="url(#privacy-problem-ah)" marker-end="url(#privacy-problem-ah)"/><text x="190" y="98" text-anchor="end" class="fx-t-sm">25 USDC · 0.005 ETH back</text>
<line x1="340" y1="120" x2="340" y2="55" class="fx-line" marker-end="url(#privacy-problem-ah)"/><text x="348" y="92" class="fx-t-sm">votes</text>
<line x1="180" y1="142" x2="247" y2="142" class="fx-line" marker-end="url(#privacy-problem-ah)"/><text x="184" y="134" class="fx-t-sm">2,500 HBR</text>
<line x1="265" y1="164" x2="160" y2="230" class="fx-line" marker-end="url(#privacy-problem-ah)"/><text x="204" y="194" text-anchor="end" class="fx-t-sm">1,000 + 10,000 USDC</text>
<line x1="430" y1="142" x2="497" y2="142" class="fx-line-bad" marker-end="url(#privacy-problem-ah)"/><text x="464" y="112" text-anchor="middle" class="fx-t-bad">0.0523 ETH</text><text x="464" y="126" text-anchor="middle" class="fx-t-bad">Thu 14:02</text>
<line x1="580" y1="164" x2="580" y2="229" class="fx-line-bad" marker-end="url(#privacy-problem-ah)"/><text x="588" y="190" class="fx-t-bad">0.0520 ETH</text><text x="588" y="205" class="fx-t-bad">14:08</text>
<line x1="500" y1="258" x2="413" y2="261" class="fx-line" marker-end="url(#privacy-problem-ah)"/><text x="456" y="284" text-anchor="middle" class="fx-t-sm">mints 3 boats</text>
<path d="M430,160 Q470,210 500,244" fill="none" class="fx-line-bad fx-dash"/><text x="454" y="214" text-anchor="end" class="fx-t-bad">same owner?</text>
</svg>
<figcaption>Figure 1 · Sam's public graph. Every edge is on chain. Sam routes the boat money through an exchange so that no direct A → B edge exists, yet an analyst pairs A's 0.0523 ETH deposit with B's 0.0520 ETH withdrawal six minutes later (amount minus a withdrawal fee, plus timing) and draws the dashed red edge. The exchange's own records link them outright.</figcaption>
</figure>

Three words get mixed up, so let's separate them now:

- **Privacy** is the umbrella: control over what others learn about you.
- **Anonymity** hides *who*: nobody can tell which person, or which of your addresses, did something. The group you hide among is your **anonymity set**.
- **Confidentiality** hides *what*: the amount, the asset, the contents — even if everyone knows who the parties are.

A salary paid in USDC to a known employee has no confidentiality. A payment from a mixer to a fresh address can have anonymity but reveals the amount. Different tools deliver different pieces, which is why the rest of this stage has four more lessons.

> [!THINK] Sam skips the exchange and simply sends 0.05 ETH from A to B, then mints the boats from B. B has never been used before. Is B private?
> Predict before you open the answer.
> ---
> No. The transfer A → B is public and permanent, and "who paid for a new wallet's first gas?" is the first question every analyst asks. B now carries A's identity with it. Worse, anything B does later — every boat trade, every vote — joins A's history. A fresh address only helps if nothing on chain connects it to the old one: not the funding, not the timing, not the amounts, not the habits.

We'll take it in five parts:

- ① What leaks: the data every transaction publishes
- ② How analysts link wallets: the heuristics
- ③ Anonymity sets and entropy: measuring how hidden you are
- ④ Why it matters: safety, business, markets — and the case for transparency
- ⑤ The design space: which tool hides what (state of play 2026)

## @mechanics

### ① What leaks: the data every transaction publishes

An Ethereum or Base transaction ([[first-transaction]]) publishes its sender, recipient, value, nonce, gas settings and calldata, and the receipt publishes every event it emitted. From these fields anyone can rebuild:

| On-chain field | What an observer learns |
|---|---|
| `from`, `to`, `value` | who paid whom, how much ETH, when (the block time) |
| token `Transfer` events | every token balance and its full history (HBR, USDC, boats) |
| calldata | which app you used and how: swaps, votes, mints, claims |
| `approve` / permit | which contracts you trust with your tokens |
| nonce | how many transactions this address has ever sent |
| gas settings (tip, max fee) | wallet software and personal habits |

Some leaks happen off chain. Your wallet asks an **RPC provider** for your balances, so that provider sees your IP address next to every address you query. A transaction waiting in a public mempool reveals your intention before it executes; in [[mev]] Mallory used exactly that to sandwich Sam's 10,000 USDC buy for a $106 profit. Exchanges that verify identity (KYC) hold a list that maps real names to deposit and withdrawal addresses. And a name service such as ENS turns an address into a label on purpose.

**Everything on chain is permanent, and analysis only gets better.** A link that nobody can see today may be found in five years with a new heuristic or a leaked database, and it will then apply to all the old data at once.

### ② How analysts link wallets: the heuristics

Chain-analysis firms and hobbyists use the same toolbox. The oldest tool is in the Bitcoin whitepaper itself (§10): when a transaction spends several inputs, they were "necessarily revealed to be owned by the same owner". Bitcoin's UTXO model ([[what-is-blockchain]]) makes this the **common-input-ownership heuristic**; Meiklejohn and colleagues added **change detection** in 2013 (the output that returns to the payer is often recognizable by its odd amount or new address type). Account-based chains have their own:

- **Funding source.** A new address cannot move tokens without ETH for gas. Whoever pays that first gas is, very often, the owner.
- **Exchange deposit addresses.** A centralized exchange gives each customer a personal deposit address and sweeps it into a hot wallet. Two addresses that ever deposit into the *same* deposit address belong to the same customer.
- **Amount and timing correlation.** 0.0523 ETH goes into an exchange at 14:02; 0.0520 ETH comes out to a new address at 14:08. The difference is one withdrawal fee.
- **Behavioral fingerprints.** Active hours (a time zone), a custom tip that almost nobody else uses, the same sequence of apps, the same token list.
- **Consolidation.** Airdrop hunters who sweep tokens from many addresses into one (the Sybil clusters of [[airdrops]]) tie them together.
- **Off-chain anchors.** An ENS name, a social-media post with an address, a KYC record handed to a court.

Each heuristic keeps only a fraction of the candidates. If the analyst starts with \(n\) candidate wallets and heuristic \(i\) keeps a fraction \(f_i\) of them, then

$$
n' = n \prod_{i} f_i, \qquad \Pr[\text{link}] = \frac{1}{n'}
$$

where \(n'\) is the number of candidates left, and \(\Pr[\text{link}]\) is the chance of naming the right wallet by picking any one of them — assuming the true wallet survived every filter and the survivors look equally likely.

> [!EXAMPLE] Four candidates out of 10,000
> 10,000 fresh wallets bought a boat this month. Amount matching keeps 1 in 50: \(10{,}000 \times \tfrac{1}{50} = 200\). Timing (funded within half an hour of Sam's deposit) keeps 1 in 10: \(200 \times \tfrac{1}{10} = 20\). Habits (the same active hours and custom tip) keep 1 in 5: \(20 \times \tfrac{1}{5} = 4\). So \(\Pr[\text{link}] = \tfrac14 = 25\%\), from \(\tfrac{1}{10{,}000}\) at the start — three ordinary clues turned a 0.01% guess into a one-in-four guess.

Heuristics are probabilistic and can be wrong. A filter that excludes the true owner sends the analyst after the wrong wallets, and chain-analysis evidence has been contested in court for exactly this reason. But they work often enough to be sold as a product. The main demo below lets you play the analyst against four of Sam's strategies.

### ③ Anonymity sets and entropy: measuring how hidden you are

The honest way to talk about "how private" is to count. Your **anonymity set** is the group of candidates an observer cannot tell apart from you. If there are \(n\) of them and each is equally likely, the observer is missing

$$
H = \log_2 n \ \text{bits}
$$

of information, where \(H\) is the **entropy** in bits: every bit halves the candidates. 100 deposits in a mixer give \(\log_2 100 = 6.64\) bits; 10,000 give 13.29 bits. The four survivors of the example above leave exactly 2 bits.

Real observers are rarely perfectly unsure. When they hold probabilities \(p_i\) over the candidates (\(\sum_i p_i = 1\)), the right measure is the **Shannon entropy**

$$
H = -\sum_{i=1}^{n} p_i \log_2 p_i
$$

and \(2^{H}\) is the **effective anonymity set**: the number of equally likely candidates that would hide you just as well. It equals \(n\) only when all \(p_i = 1/n\).

> [!EXAMPLE] A hunch shrinks the crowd
> 100 candidates, but the analyst puts 50% on one suspect and spreads the other 50% evenly over the remaining 99 (each gets \(0.5/99\)). Then \(H = 0.5 \log_2 2 + 0.5 \log_2 198 = 0.5 + 0.5 \times 7.63 = 4.31\) bits, and \(2^{4.31} \approx 20\). The set still lists 100 names, but it hides you like a set of 20.

::demo[privacy-problem-entropy]

Two consequences shape every privacy system in the next lessons. First, **anonymity is a crowd you share**: a mixer with ten users protects nobody, and every user who deanonymizes themselves (by withdrawing to their known address, say) shrinks everyone else's set. Measurements on Ethereum found that simple heuristics cut Tornado Cash's anonymity sets by 27% on average (arXiv 2201.09035). Second, **hiding one clue is not enough**: amounts, timing, gas funding and habits must all stop carrying information at once.

### ④ Why it matters: safety, business, markets — and the case for transparency

**Personal safety.** A wallet visibly holding a large balance, linked to a name, is a target for phishing, extortion and physical "wrench attacks" — robberies in which the victim is forced to hand over keys. Such attacks on known holders have been reported in several countries.

**Targeted scams.** The public graph shows exactly whom you pay. Address poisoning exploits that: the attacker sends a tiny transfer from a look-alike of one of your real counterparties, hoping you copy the wrong address later. A 2025 USENIX Security study counted 270 million such attempts against 17 million victims on Ethereum and BSC, with at least $83.8M lost ([[staying-safe]]).

**Business confidentiality.** If Harbor pays its five-person team in USDC from the studio wallet, every employee can read every salary, and so can competitors. Supplier payments reveal suppliers; treasury moves reveal strategy before it is announced. No company would accept a bank that published its statement, which is one reason institutions have been slow to move payments on chain.

**Markets.** A visible pending order invites front-running ([[mev]]). And **fungibility** suffers: coins with a history that analytics firms flag may be refused or frozen by exchanges, so one unit of a token is no longer always worth exactly another.

**The case for transparency is real too.** Public ledgers let anyone audit a stablecoin issuer's supply, verify proof-of-reserves, and trace stolen funds: analytics firms follow hacked coins in real time, and exchanges freeze them on arrival. Chainalysis' 2026 report estimated $154B received by illicit addresses in 2025 — under 1% of the volume it could attribute, with stablecoins making up 84% of illicit volume. Both numbers come from the same transparency: it deters and catches crime, and it exposes everyone else. The legal fight over where the line should run is the topic of [[privacy-law]].

### ⑤ The design space: which tool hides what (state of play 2026)

No single tool hides everything. They differ in *what* they hide and in *whom you must trust* instead:

<figure>
<svg viewBox="0 0 680 340" role="img" aria-label="Privacy techniques placed by what they hide and whom you must trust">
<rect x="140" y="8" width="520" height="28" rx="8" class="fx-area-ok"/><text x="400" y="27" text-anchor="middle" class="fx-t-sm">ZK proofs sit under most boxes: they prove the rules held without showing the data</text>
<line x1="130" y1="306" x2="670" y2="306" class="fx-axis"/><line x1="130" y1="46" x2="130" y2="306" class="fx-axis"/>
<text x="200" y="326" text-anchor="middle" class="fx-t-sm">who ↔ who</text><text x="330" y="326" text-anchor="middle" class="fx-t-sm">who + how much</text><text x="470" y="326" text-anchor="middle" class="fx-t-sm">how much</text><text x="605" y="326" text-anchor="middle" class="fx-t-sm">the computation</text>
<text x="12" y="86" class="fx-t-sm">math only</text><text x="12" y="140" class="fx-t-sm">math + a crowd</text><text x="12" y="200" class="fx-t-sm">math + key holders</text><text x="12" y="252" class="fx-t-sm">hardware, or</text><text x="12" y="266" class="fx-t-sm">parties that</text><text x="12" y="280" class="fx-t-sm">must not collude</text>
<rect x="140" y="64" width="120" height="36" rx="8" class="fx-ok"/><text x="200" y="79" text-anchor="middle" class="fx-t-b">stealth address</text><text x="200" y="93" text-anchor="middle" class="fx-t-sm">hides the receiver</text>
<rect x="140" y="118" width="120" height="36" rx="8" class="fx-hl"/><text x="200" y="133" text-anchor="middle" class="fx-t-b">mixer</text><text x="200" y="147" text-anchor="middle" class="fx-t-sm">Tornado Cash</text>
<rect x="270" y="118" width="130" height="36" rx="8" class="fx-hl"/><text x="335" y="133" text-anchor="middle" class="fx-t-b">shielded pool</text><text x="335" y="147" text-anchor="middle" class="fx-t-sm">Zcash, Railgun, Aztec</text>
<rect x="410" y="178" width="130" height="36" rx="8" class="fx-blue"/><text x="475" y="193" text-anchor="middle" class="fx-t-b">FHE token</text><text x="475" y="207" text-anchor="middle" class="fx-t-sm">Zama, ERC-7984</text>
<rect x="550" y="222" width="110" height="36" rx="8" class="fx-blue"/><text x="605" y="237" text-anchor="middle" class="fx-t-b">MPC</text><text x="605" y="251" text-anchor="middle" class="fx-t-sm">split secrets</text>
<rect x="550" y="262" width="110" height="36" rx="8" class="fx-btc"/><text x="605" y="277" text-anchor="middle" class="fx-t-b">TEE</text><text x="605" y="291" text-anchor="middle" class="fx-t-sm">sealed chip</text>
</svg>
<figcaption>Figure 2 · The privacy design space. Left to right: what stays hidden. Top to bottom: what you rely on besides mathematics — a crowd of other users (the anonymity set), holders of a decryption key, or hardware and parties who must not collude. Each box is a lesson in this stage.</figcaption>
</figure>

| Technique | Hides | You rely on | Where it stands (Sept 2026) | Lesson |
|---|---|---|---|---|
| Fresh and stealth addresses | the link to the receiver | math; no gas-funding leaks | ERC-5564 and ERC-6538 are Final | [[ethereum-privacy]] |
| Mixers and privacy pools | the deposit → withdrawal link | the anonymity set | Tornado Cash ≈ $788M TVL; Privacy Pools ≈ $9.3M | [[ethereum-privacy]] |
| Shielded pools | sender, receiver and amount inside the pool | math + the set | Zcash; Railgun ≈ $98M | [[zcash]] |
| Confidential tokens (FHE) | amounts and balances | a key-holding committee | Zama mainnet since Dec 31, 2025 | [[confidential-compute]] |
| MPC and TEEs | the inputs of a computation | non-collusion, or the chip vendor | BuilderNet builds blocks in TEEs | [[confidential-compute]] |

(TVL figures from DefiLlama, as of Sept 27, 2026.)

> [!FACT] Privacy moved up the agenda (as of September 2026)
> Vitalik Buterin's "maximally simple L1 privacy roadmap" (April 2025) proposed privacy pools inside ordinary wallets, one address per application, private RPC reads and mixnets for the network layer. The Ethereum Foundation renamed its research group "Privacy Stewards of Ethereum" (September 2025) and announced a 47-person privacy cluster building **Kohaku**, a privacy wallet toolkit, in October 2025. Zcash's shielded supply passed 4M ZEC — roughly 30% of supply — by November 2025. None of this makes the default wallet private yet: on Ethereum and Base, **a new address funded from your old one is still the normal case.**

Every design in this table still leaks at its edges — money going in and coming out, gas, timing and habits. That is why the lessons that follow spend as much time on edges as on the cryptography.

## @analogy
A transparent blockchain is a town where every payment is written on a postcard and pinned in the town square. The postcards carry house numbers, not names, and they never come down. The day someone learns which house is yours — because you paid them, or they delivered something to your door — they can walk along the wall and read every postcard you have ever sent or received.

Renting a new mailbox does not help if you walk from your front door to the new box carrying the parcel (the funding transaction), always at 2 p.m. (timing), with the same unusual stamp (a custom gas tip). A mixer is a huge shared post-office box into which hundreds of people drop identical envelopes; you take one out later with a claim ticket, and nobody can tell whose envelope you took. The crowd that uses the box is your protection, and it only works if the envelopes are identical and the crowd is large.

The analogy breaks in two places, both in the wrong direction. Paper postcards fade and can be burned; blockchain records are permanent and copied by thousands of computers. And townspeople get no smarter over time, while chain analysis does: a clue found years from now reads every old postcard at once.

## @misconceptions
- **"Crypto is anonymous."** — Most public chains are pseudonymous. Addresses carry no names, but one link between an address and a person reveals that address's whole history, past and future.
- **"A brand-new address makes me private."** — Only if nothing connects it to your old ones. The funding transaction, matching amounts, timing and habits usually do.
- **"Only criminals need privacy."** — Salaries, supplier payments, medical purchases, donations and personal safety all need it. The opposite argument — that privacy also shields crime — is real, and [[privacy-law]] weighs both.
- **"Using an exchange in between breaks the trail."** — Public analysts can often pair a deposit with a withdrawal by amount and timing, and the exchange itself holds a record that links both addresses to your identity.
- **"My anonymity set is everyone who used the tool."** — Only the users an observer cannot tell apart from you count. Heuristics and hunches shrink it; \(2^{H}\) is usually far smaller than the headline number.
- **"Transparency and privacy cannot coexist."** — Selective disclosure (viewing keys, association sets, zero-knowledge credentials) lets a user prove what an auditor needs and hide the rest. The next lessons build these tools.

## @takeaways
- Public-chain addresses are pseudonyms: one real-world link exposes an address's entire history, and the record is permanent.
- Analysts link wallets through funding sources, exchange deposit addresses, amount and timing correlation, behavioral fingerprints and off-chain anchors; each heuristic divides the candidate set.
- Measure privacy as entropy: \(H = \log_2 n\) bits for \(n\) equally likely candidates, and \(2^{H}\) as the effective anonymity set when an observer has hunches.
- Privacy (control), anonymity (who) and confidentiality (what) are different goals, served by different tools with different trust assumptions.
- Transparency catches thieves and lets anyone audit; it also exposes salaries, balances and intentions. Both sides are real.

## @quiz
1. Sam sends 0.05 ETH from the main wallet A to a brand-new wallet B, then mints boats from B. What can an analyst conclude from the chain alone?
   - [ ] Nothing: B has no history, so it cannot be linked
   - [x] B very likely belongs to the owner of A, because A paid B's first gas
   - [ ] Only that B holds boats; ownership of B is hidden until Sam signs a message
   - [ ] That B belongs to Remi, because Remi deployed the boat contract
   > The funding edge A → B is public and permanent, and "who paid a new wallet's first gas?" is the first question analysts ask. A new address helps only when nothing on chain connects it to the old ones.
2. An analyst starts with 10,000 equally likely candidate wallets. Three heuristics keep 1 in 50, 1 in 10 and 1 in 5. What is left?
   - [ ] 2,500 candidates and about 11 bits
   - [ ] 65 candidates and about 6 bits
   - [x] 4 candidates, 2 bits, and a 25% chance of naming the right wallet
   - [ ] 1 candidate, 0 bits
   > \(n' = 10{,}000 / (50 \times 10 \times 5) = 4\), \(\log_2 4 = 2\) bits and \(\Pr[\text{link}] = 1/4\). Multiplying the divisors (not adding them) is what makes ordinary heuristics so strong.
3. Which of these is *confidentiality* rather than anonymity?
   - [x] Everyone can see that Harbor paid its designer, but not how much
   - [ ] Nobody can tell which of 1,000 depositors made a withdrawal
   - [ ] A payment goes to a fresh address that only the receiver can recognize
   - [ ] A voter proves eligibility without revealing which wallet voted
   > Confidentiality hides *what* (amounts, contents) while the parties may be known. The other three hide *who* — they are forms of anonymity or unlinkability.
4. Why does a privacy pool with a fixed deposit size defeat the amount-matching heuristic?
   - [ ] Because the pool encrypts the amounts
   - [ ] Because exchanges cannot see pool withdrawals
   - [ ] Because fixed sizes make the transactions cheaper
   - [x] Because every withdrawal has the same size, so the amount carries no information about which deposit it came from
   > Amount matching works when amounts are distinctive (0.0523 in, 0.0520 out). Identical denominations make every withdrawal look alike, so the heuristic keeps the whole crowd. Timing and habits still have to be handled separately.
5. Sam routes money through an exchange, withdraws a different amount two days later and changes wallet habits. Public analysis fails. Who can still link A and B most directly?
   - [ ] Nobody, since the chain shows no connection
   - [x] The exchange, whose customer records map both the deposit and the withdrawal to Sam
   - [ ] Remi, because Remi knows Sam's main address
   - [ ] Any validator on Base
   > The exchange knows which customer made the deposit and which customer requested the withdrawal. Those records can be requested by courts and law enforcement, and can leak in a breach.
6. Which of these is a cost of full transparency for a small studio like Harbor?
   - [ ] Its smart contracts run more slowly
   - [ ] It cannot prove its token supply to users
   - [x] Salaries, supplier payments and treasury moves are readable by staff and competitors
   - [ ] Its transactions cannot be traced if they are stolen
   > Transparency makes auditing and theft-tracing easy — those are its benefits. The cost is that every payment is readable by anyone who knows the addresses involved.

## @further
- [Bitcoin: A Peer-to-Peer Electronic Cash System, §10 Privacy](https://bitcoin.org/bitcoin.pdf) — the whitepaper already names the common-input problem and recommends fresh keys.
- [Meiklejohn et al., A Fistful of Bitcoins (IMC 2013)](https://cseweb.ucsd.edu/~smeiklejohn/files/imc13.pdf) — the classic paper on clustering by common inputs and change addresses.
- [On the anonymity of Tornado Cash (arXiv 2201.09035)](https://arxiv.org/abs/2201.09035) — how heuristics shrink real anonymity sets, and what sanctions did to deposits.
- [A maximally simple L1 privacy roadmap (Ethereum Magicians, 2025)](https://ethereum-magicians.org/t/a-maximally-simple-l1-privacy-roadmap/23459) — Vitalik Buterin's plan for wallet-level privacy on Ethereum.
- [Chainalysis 2026 Crypto Crime Report](https://www.chainalysis.com/blog/2026-crypto-crime-report-introduction/) — what analytics firms see, and the illicit share of volume.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course on Bitcoin, where UTXOs and the common-input heuristic come from.

## @next
Could a ledger check that nobody spends the same coin twice without ever seeing which coin was spent? Zcash does exactly that, with commitments in a Merkle tree and a one-time tag called a nullifier. [[zcash]] opens its shielded pool.
