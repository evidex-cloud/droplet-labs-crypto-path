---
id: optimistic-rollups
prereqs: rollups, ethereum-consensus, merkle-trees
demo: optimistic-rollups
---

# Optimistic Rollups: Fraud Proofs & the Challenge Window

## @hook
An optimistic rollup posts a claim, "after this batch, the state root is 0xabc…", and nobody checks it unless something looks wrong. If something is wrong, one honest computer anywhere can prove it, by narrowing a billion-step disagreement down to a single instruction that Ethereum re-executes itself. The price of this laziness is waiting: days before money can leave.

## @bridge
[[rollups]] showed that a rollup publishes its data and state roots on Ethereum, and that something on L1 must referee the roots. This lesson opens the first referee: *assume the root is valid, allow anyone to challenge it*. [[ethereum-consensus]] gave Ethereum finality in about 13 minutes, so why do optimistic withdrawals take five to seven days? And how can a dispute over billions of steps end with Ethereum running just one of them? This lesson builds Idea ② — verification — and Idea ④ — incentives: bonds, deadlines and who gets paid decide who bothers to check.

## @intuition
Picture a noticeboard in the Ethereum town square. Every hour or so, the rollup's proposer pins a note: "After batch 4,211, the state root is `0xabc…`. I stake a bond on it." A clock starts. For the next several days, anyone who recomputes the batch from the published data and gets a different root may pin an objection, with a bond of their own. If the clock runs out with no successful objection, the root is **final**, and the bridge will pay withdrawals against it. That is the whole *optimistic* bet: most of the time nothing is wrong, so Ethereum does nothing at all.

The interesting part is what happens when someone does object. The batch may contain a billion machine steps. Ethereum cannot re-run a billion steps in one transaction, and it does not need to. The proposer, say Mallory, and the challenger, say Sam's node, play a game of "where exactly do we first disagree?":

- Both agree on the state *before* the batch (step 0). They disagree on the state *after* it (step N).
- Mallory must reveal the claimed state at the halfway point, step \(N/2\). Sam's node compares it with its own computation. Same? Then the first error is in the second half. Different? Then it is in the first half.
- Repeat. Each round halves the disputed range. After about \(\log_2 N\) rounds, the range is a single step: "we agree on the state after step \(k-1\), but disagree after step \(k\)."
- Now Ethereum can afford to be the judge. A contract on L1 executes **that one instruction** from the agreed state and sees who told the truth. The liar loses the bond.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The bisection game narrowing a 16-step dispute down to one step">
<defs><marker id="optimistic-rollups-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-sm">round</text>
<text x="60" y="24" class="fx-t-sm">step 0</text>
<text x="620" y="24" text-anchor="end" class="fx-t-sm">step 16</text>
<text x="20" y="49" class="fx-t-b">1</text>
<rect x="60" y="36" width="560" height="18" rx="3" class="fx-bad"/>
<line x1="340" y1="30" x2="340" y2="60" class="fx-line-thick"/>
<text x="346" y="72" class="fx-t-ok">step 8: same</text>
<text x="20" y="99" class="fx-t-b">2</text>
<rect x="60" y="86" width="280" height="18" rx="3" class="fx-ok"/>
<rect x="340" y="86" width="280" height="18" rx="3" class="fx-bad"/>
<line x1="480" y1="80" x2="480" y2="110" class="fx-line-thick"/>
<text x="486" y="122" class="fx-t-bad">step 12: different</text>
<text x="20" y="149" class="fx-t-b">3</text>
<rect x="60" y="136" width="280" height="18" rx="3" class="fx-ok"/>
<rect x="340" y="136" width="140" height="18" rx="3" class="fx-bad"/>
<line x1="410" y1="130" x2="410" y2="160" class="fx-line-thick"/>
<text x="416" y="172" class="fx-t-ok">step 10: same</text>
<text x="20" y="199" class="fx-t-b">4</text>
<rect x="60" y="186" width="350" height="18" rx="3" class="fx-ok"/>
<rect x="410" y="186" width="70" height="18" rx="3" class="fx-bad"/>
<line x1="445" y1="180" x2="445" y2="210" class="fx-line-thick"/>
<text x="439" y="222" text-anchor="end" class="fx-t-bad">step 11: different</text>
<rect x="470" y="228" width="200" height="20" rx="6" class="fx-hl"/>
<text x="570" y="242" text-anchor="middle" class="fx-t-b">L1 runs step 10 → 11 only</text>
<text x="60" y="242" class="fx-t-sm">green = agreed · red = still disputed</text>
</svg>
<figcaption>Figure 1 · Sixteen steps, four rounds. Each round Mallory reveals the claimed state at the midpoint of the red range, and the challenger keeps the half where they first disagree. After \(\log_2 16 = 4\) rounds a single step is left, and Ethereum re-executes only that step.</figcaption>
</figure>

Why is **one** honest watcher enough? Because the truth is checkable. If Mallory lied anywhere, then somewhere there is a first step where the claimed state stops following the rules, and an honest challenger who computes correctly will always steer the game to it. Mallory cannot win a game against someone who is right; the only hope is that nobody plays.

Play it yourself. You are Sam's node; Mallory has cheated at one hidden step among up to a million:

::demo[optimistic-rollups]

> [!THINK] A batch executes about one billion instructions. At most how many rounds does the bisection game need?
> Predict before you open the answer.
> ---
> Thirty. \(2^{30} = 1{,}073{,}741{,}824\), so \(\lceil \log_2 10^{9} \rceil = 30\). Each round halves the range, so a billion steps shrink to one in thirty moves. Doubling the batch adds just one more round.

> [!REMI] Remi wants the studio's revenue on Ethereum
> Harbor's early-access passes have earned Remi 5 ETH on Base, and Remi wants it on Ethereum L1. The withdrawal is an L2 transaction confirmed in seconds, but the bridge pays only once the state root containing it is final. On Base that takes **5 days** with a single proof. Since Base's 2026 upgrades, it takes **about 1 day** when the TEE proof and the zk proof both back the root. Remi can wait, or pay a liquidity provider to be paid now, as part ⑤ works out.

We'll take it in six parts:

- ① The optimistic bet: post, wait, finalize
- ② The bisection game, round by round
- ③ The one-step proof: Ethereum as the final judge
- ④ Bonds, delay attacks and BoLD
- ⑤ Withdrawals: waiting, or paying someone else to wait
- ⑥ State of play (September 2026)

## @mechanics

### ① The optimistic bet: post, wait, finalize

A proposer posts a state root with a bond. The root becomes final if it survives a **challenge window** of length \(d\). The design question is how long \(d\) must be. It must be long enough for an honest party to notice, compute and respond, even if someone is actively trying to stop them. The most dangerous version is **L1 censorship**: if a majority of Ethereum validators refused to include challenge transactions, the community would need time to notice and respond, in the extreme by forking the censors out.

L2BEAT's reasoning, as of 2026: the classic 7 days assumed about 6 days to detect and respond to "strong" 51% censorship plus 1 day to play the game. On **30 April 2026** L2BEAT cut the minimum for **Stage 1** rollups to **5 days**: 1 day for economic or soft-censorship games plus 4 days for network-level delays. Stage 2 still requires 7 days. As of September 2026, Base uses 5 days, Arbitrum One 6 days 8 hours, and OP Mainnet about 7 days.

The security assumption is **1-of-N**: at least one honest, online, well-funded party must be able to challenge in time. How likely is it that nobody does? If \(n\) independent watchers are each online and honest with probability \(h\):

$$
\Pr[\text{no challenge}] = (1 - h)^{n}
$$

where \(n\) is the number of independent parties able to submit a fraud proof and \(h\) the probability that any one of them is online, honest and funded when needed.

> [!EXAMPLE] Why "anyone can challenge" matters more than the bond
> With \(n = 5\) watchers, each reliable only 60% of the time: \(0.4^{5} \approx 1.0\%\). If Mallory could steal a bridge holding $16.49B (Base's value secured) by posting a false root with a 3,600 ETH bond (Arbitrum BoLD's size; about $9.7M at $2,700), Mallory's expected value would be \(0.010 \times \$16.49\text{B} - 0.990 \times \$9.7\text{M} \approx +\$159\text{M}\). Cheating pays whenever \((1-h)^{n}\) exceeds \(\$9.7\text{M} / (\$16.49\text{B} + \$9.7\text{M}) \approx 0.06\%\). With \(n = 30\), \(0.4^{30} \approx 10^{-12}\), and it doesn't. The bond deters spam; **security comes from permissionless challenging**: anyone, anywhere, can be the watcher. This is why L2BEAT's Stage 0 requires at least five external actors able to submit fraud proofs.

::demo[optimistic-rollups-watch]

### ② The bisection game, round by round

Execution is a sequence of machine states \(s_0, s_1, \dots, s_N\). Each side commits to its sequence with hashes: \(h_j = \text{keccak256}(j, s_j)\), or in production a Merkle root of the whole machine state at step \(j\). Both sides agree on \(h_0\), the state before the batch; they disagree on \(h_N\). Each round, the defender reveals \(h_m\) at the midpoint \(m = \lfloor (lo + hi)/2 \rfloor\), and the challenger keeps whichever half still contains a disagreement. The number of rounds is

$$
R = \lceil \log_2 N \rceil \qquad \text{or, splitting into } k \text{ parts per round,} \qquad R = \lceil \log_k N \rceil
$$

where \(N\) is the number of steps in dispute and \(k\) the number of pieces each round divides the range into. \(k = 2\) is bisection; larger \(k\) means fewer rounds but more hashes posted per round.

From a billion steps to one:

- \(N = 2^{30} \approx 1.07\) billion: \(R = 30\) with bisection, \(\lceil \log_{8} 2^{30} \rceil = 10\) if each round splits into 8.
- The demo above at \(N = 1{,}048{,}576\): \(R = 20\).
- OP Mainnet's dispute game tree is 73 levels deep. The upper levels bisect over L2 output roots, block by block; the lower levels bisect over the instruction trace inside one block. A tree of depth 73 can single out one position among \(2^{73}\).

Two real-world details matter. First, **time**. Each move is an L1 transaction, and each side has a clock: in OP's game, each player's chess clock starts at **3 days 12 hours**. A player who runs out of time loses. Second, **the game is played on commitments, not on data**. Only 32-byte hashes go on chain during bisection; the full states stay off-chain until the very last step.

### ③ The one-step proof: Ethereum as the final judge

At the end, the dispute is about a single instruction: "from the agreed state \(s_{k-1}\), does instruction \(k\) produce \(s_k\) or \(s'_k\)?" To answer, Ethereum needs an **on-chain interpreter** for the rollup's execution. That is why optimistic rollups compile their node software to a simple instruction set that a Solidity contract can emulate one step at a time:

- **OP Stack (Cannon).** The rollup's state-transition program is compiled to **MIPS** and run by a MIPS emulator written in Solidity. Since Upgrade 19b "Karst" (executed 25 June 2026), OP Mainnet's fault proofs run the Rust `kona-client` on Cannon instead of the Go `op-program`; the trust model did not change.
- **Arbitrum (BoLD).** The node's state transition is compiled to **WebAssembly**, and a WASM `OneStepProver` contract executes one instruction on L1.

The contract cannot hold a whole machine state, so the step comes with **witnesses**: Merkle proofs ([[merkle-trees]]) of just the registers and memory words that instruction touches, checked against the agreed commitment \(h_{k-1}\). Data from outside the program, such as L1 block headers or batch bytes, comes through a **preimage oracle**: the challenger supplies the bytes, and the contract checks them against their hash.

> [!DEEP] Fraud proofs without bisection: the zk shortcut
> A newer design replaces the whole interactive game with one move. The challenger (or the proposer) submits a **zk proof** of the correct execution of the disputed range, and L1 verifies it at once. L2BEAT classifies Base's state validation as "fraud proofs (1R, ZK)": one round, zk-based. OP Succinct Lite (used by Celo) follows the same idea. The optimistic *bet* stays: roots are accepted unless challenged. The *dispute* becomes a single proof verification instead of 30 rounds on a chess clock. [[zk-rollups]] explains what such a proof is.

### ④ Bonds, delay attacks and BoLD

Bonds make lying expensive and keep spam out. The loser's bond pays the winner's costs, and in Arbitrum's BoLD it is sized so an attacker pays heavily:

- **Arbitrum BoLD** (live on Arbitrum One since February 2025): assertion bond **3,600 ETH**; sub-challenge stakes of 555 ETH and 79 ETH at the lower levels; challenge period **6 days 8 hours**, extended by 2 days if the top assertion is challenged; worst case to confirm an edge **12 days 17 hours**.
- **OP Mainnet**: bonds grow with depth in the game tree; a game played to full depth locks about **691 ETH** cumulatively.

The subtle threat is not losing the dispute but **delaying** it. In early designs a challenge was a duel between two parties. Mallory could line up many sock-puppet claims, and if each dispute had to be fought one after another, every honest win would buy only one more week of delay. BoLD ("Bounded Liquidity Delay") makes the dispute **all-versus-all**: any number of honest parties defend the one correct history together, and the protocol guarantees the correct claim is confirmed within a fixed maximum time, however many attackers join. The remaining worry, which L2BEAT flags, is **resource exhaustion**. An attacker with more ETH than the defenders might try to outspend them on stakes, so the stake ratios matter.

> [!WARN] Training wheels are real
> Fraud proofs protect you only while they are switched on and open to everyone. OP Mainnet's permissionless fault proofs went live on 10 June 2024, were **temporarily disabled** after a bug was found in August 2024, and came back with the Granite upgrade. Robinhood Chain, with about $2.9B secured, limits fraud proofs to two whitelisted actors, and L2BEAT does not yet rate it Stage 0 (September 2026). Always ask: *who* is allowed to challenge, and who can switch the proof system off?

### ⑤ Withdrawals: waiting, or paying someone else to wait

For users, the challenge window shows up in one place: **withdrawals to L1**. Transfers inside the rollup are final in the rollup's own sense within seconds. Leaving takes \(d\) days, and waiting costs the return the money could have earned elsewhere:

$$
C_{\text{wait}} = V \times r \times \frac{d}{365}
$$

where \(V\) is the value withdrawn, \(r\) the annual return you give up (an opportunity cost; illustrative here), and \(d\) the waiting time in days.

> [!EXAMPLE] Remi's 5 ETH
> At an illustrative $2,700, 5 ETH is $13,500. With \(r = 5\%\):
> - OP Mainnet, \(d = 7\): \(13{,}500 \times 0.05 \times 7/365 \approx \$12.95\).
> - Base, single proof, \(d = 5\): \(\approx \$9.25\).
> - Base, both proofs agree, \(d \approx 1\): \(\approx \$1.85\).
>
> A liquidity provider who pays Remi at once, and then waits out the window itself, breaks even at a fee of \(r \times d/365 = 0.05 \times 5/365 \approx 0.07\%\), about 7 basis points, plus whatever it charges for risk.

This is the business of **fast bridges** and intent-based bridges ([[bridges]]): an LP pays you on L1 from its own inventory within minutes and collects your withdrawal when it matures. For USDC, Circle's CCTP avoids the window differently: it burns on L2 and mints natively on L1 after Circle's attestation, so you trust Circle rather than wait.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Withdrawal waiting times on different chains, in days">
<line x1="160" y1="200" x2="640" y2="200" class="fx-axis"/>
<text x="160" y="218" text-anchor="middle" class="fx-t-sm">0</text>
<text x="266" y="218" text-anchor="middle" class="fx-t-sm">2 d</text>
<text x="373" y="218" text-anchor="middle" class="fx-t-sm">4 d</text>
<text x="480" y="218" text-anchor="middle" class="fx-t-sm">6 d</text>
<text x="586" y="218" text-anchor="middle" class="fx-t-sm">8 d</text>
<text x="150" y="30" text-anchor="end" class="fx-t-b">OP Mainnet</text>
<rect x="160" y="16" width="373" height="20" rx="4" class="fx-bad"/>
<text x="540" y="31" class="fx-t-sm">~7 d</text>
<text x="150" y="64" text-anchor="end" class="fx-t-b">Arbitrum One</text>
<rect x="160" y="50" width="338" height="20" rx="4" class="fx-bad"/>
<rect x="498" y="50" width="106" height="20" rx="4" fill="none" class="fx-line-bad fx-dash"/>
<text x="610" y="65" class="fx-t-sm">+2 d</text>
<text x="150" y="98" text-anchor="end" class="fx-t-b">Base (1 proof)</text>
<rect x="160" y="84" width="266" height="20" rx="4" class="fx-bad"/>
<text x="433" y="99" class="fx-t-sm">5 d</text>
<text x="150" y="132" text-anchor="end" class="fx-t-b">Base (2 proofs)</text>
<rect x="160" y="118" width="53" height="20" rx="4" class="fx-blue"/>
<text x="220" y="133" class="fx-t-sm">~1 d</text>
<text x="150" y="166" text-anchor="end" class="fx-t-b">Fast bridge</text>
<rect x="160" y="152" width="4" height="20" class="fx-fill-green"/>
<text x="172" y="167" class="fx-t-sm">minutes, for a fee; the LP waits instead</text>
</svg>
<figcaption>Figure 2 · How long the bridge makes you wait (September 2026). Arbitrum's 6 d 8 h grows by 2 days if the top assertion is challenged. Base's second proof cuts the wait to about a day, and a fast bridge moves the wait onto a liquidity provider.</figcaption>
</figure>

Try the trade-off:

::demo[optimistic-rollups-exit]

### ⑥ State of play (September 2026)

> [!FACT] Optimistic rollups, as of September 2026
> - **OP Mainnet.** Permissionless fault proofs since June 2024; the game switched to the Rust Kona client on 25 June 2026 ("Karst"). Each player's chess clock starts at 3 d 12 h; forced inclusion within 12 h. Upgrade 20 (announced 25 September 2026) moves proofs to multi-chain "super roots" as groundwork for Superchain interop, which is **not live**.
> - **Arbitrum One.** BoLD since February 2025: 3,600 ETH assertion bond, 6 d 8 h window. DAO upgrades wait 8 days on L2 plus 3 on L1, leaving users an exit window of about 10 days; a 9-of-12 Security Council can act instantly. In April 2026 it used that power to freeze about 30,766 ETH linked to the KelpDAO exploit, a live example of both the protection and the power of a council.
> - **Base.** No longer an OP Stack chain (2026). Multiproofs (TEE + SP1 zk; Azul, May 2026) and a withdrawal delay cut from 7 to 5 days (Beryl, 25 June 2026), about 1 day when both proofs agree. L2BEAT: "fraud proofs (1R, ZK)", Stage 1.
> - **Stages.** Base, Arbitrum One and OP Mainnet are Stage 1 and pass L2BEAT's "walkaway test": users can exit even if operators turn malicious and the Security Council is absent. No large optimistic rollup is Stage 2. [[l2-landscape]] covers the stage rules.

The direction of travel is clear. Pure interactive games are giving way to hybrids, in which zk proofs settle disputes in one move or back roots from the start, and the window shrinks as confidence grows. The next lesson asks what happens if you insist on the proof every time.

## @analogy
Think of a tax office that accepts every return on trust but keeps it open to audit for a week. Anyone who spots an error may file an objection. Suppose Mallory's return is a thousand pages long, and Sam, the objector, disagrees with the final total. The judge does not re-audit a thousand pages. The judge asks both: "Do you agree on the running total at page 500?" If yes, the error is in pages 501–1,000; if no, in 1–500. Ten questions later they are staring at one line on one page, and the judge recomputes that line alone. Whoever misstated it pays the court costs and loses the deposit they put down to file. Refunds, the withdrawals, are paid only once the audit week has passed.

The pieces map cleanly. The return is the state root, the audit week is the challenge window, the halving questions are bisection, and the judge's recomputation of one line is the one-step proof on L1. The deposits are bonds.

Where the analogy breaks: here *anyone* in the world may be the auditor, with no license needed, and the judge is a deterministic contract that cannot be persuaded or bribed; it only runs one instruction. Real tax offices also don't face an adversary who can try to block the post so objections never arrive. That L1-censorship scenario is exactly what the length of the window is designed to survive.

## @misconceptions
- **"Optimistic rollups trust the sequencer to be honest."** — They trust that at least one honest party is watching and able to challenge (1-of-N). The sequencer can order and delay, but a false state root can be overturned by anyone who recomputes it.
- **"The seven-day wait is because transactions are slow."** — Transfers on the rollup confirm in seconds. Only withdrawals to L1 wait, because a false root must stay challengeable long enough to survive censorship.
- **"A fraud proof re-executes the whole batch on Ethereum."** — Bisection narrows the dispute to one instruction in \(\lceil \log_2 N \rceil\) rounds; L1 executes that single step with Merkle-proven inputs.
- **"Optimistic rollups never had working fraud proofs."** — OP Mainnet has had permissionless fault proofs since June 2024 (Kona since June 2026) and Arbitrum has had BoLD since February 2025, though some chains still restrict who may challenge.
- **"The challenge window is always 7 days."** — Since April 2026, Stage 1 allows 5 days. As of September 2026 Base uses 5 days (about 1 day with two proofs), Arbitrum 6 d 8 h, and OP Mainnet about 7 days.

## @takeaways
- An optimistic rollup accepts a state root unless someone disputes it within a challenge window (5–7 days as of September 2026).
- Bisection finds the first disagreeing step in \(\lceil \log_2 N \rceil\) rounds, about 30 for a billion steps. Ethereum then executes one instruction to decide.
- Security is 1-of-N: permissionless challenging matters more than the bond. \(\Pr[\text{no challenge}] = (1-h)^{n}\) must be tiny.
- BoLD makes disputes all-versus-all with a bounded delay; zk "one-round" fraud proofs remove the game entirely.
- Waiting costs \(V r d/365\). Fast bridges sell you the wait; faster proofs (Base's second proof) shrink it.

## @quiz
1. A batch executes \(2^{30}\) steps (about 1.07 billion). At most how many bisection rounds are needed?
   - [ ] About 1 billion, one per step
   - [x] 30
   - [ ] 73
   - [ ] 7, one per day of the window
   > Each round halves the disputed range: \(\lceil \log_2 2^{30} \rceil = 30\). 73 is the depth of OP's whole game tree, which covers output roots as well as instructions; 7 confuses rounds with days.
2. At the end of the bisection game, what does the L1 contract actually execute?
   - [ ] The whole batch, to be safe
   - [ ] The last block of the batch
   - [ ] Nothing; the side with the bigger bond wins
   - [x] One instruction, starting from the state both sides agreed on, with Merkle proofs of the data it touches
   > That is the one-step proof: Cannon's MIPS emulator on OP, a WASM one-step prover on Arbitrum. The bond decides who pays, not who is right.
3. What is the core security assumption of an optimistic rollup?
   - [x] At least one honest, online party can challenge a false root within the window
   - [ ] The sequencer is honest
   - [ ] A majority of L2 validators is honest
   - [ ] The proposer's bond is larger than the bridge's value
   > It is 1-of-N. A false root survives only if nobody challenges it in time. Bonds deter spam and delay, but for a bridge worth billions they cannot match the prize, which is why permissionless challenging matters most.
4. Remi's transfer on Base confirms in seconds, yet a withdrawal to L1 takes days. Why?
   - [ ] Ethereum needs days to finalize any block
   - [ ] The bridge contract is rate-limited to one withdrawal per day
   - [x] The state root containing the withdrawal must stay challengeable long enough for an honest party to act, even under L1 censorship
   - [ ] Coinbase reviews every withdrawal manually
   > Ethereum finalizes in about 13 minutes. The wait exists so that a false root can always be disputed; L2BEAT sizes it against a censorship attack on L1 (5 days for Stage 1 since April 2026).
5. Remi withdraws 5 ETH (an illustrative $13,500) through Base's 5-day window, giving up a 5% annual return. What does the wait cost?
   - [ ] About $0.93
   - [x] About $9.25
   - [ ] About $67.50
   - [ ] About $675
   > \(13{,}500 \times 0.05 \times 5/365 \approx \$9.25\). With Base's second proof (about 1 day) it drops to about $1.85, and that is roughly what a fast-bridge LP must earn to take the wait off Remi's hands.
6. What problem does Arbitrum's BoLD solve?
   - [ ] It removes the need for any challenge window
   - [ ] It replaces fraud proofs with zk proofs
   - [ ] It lets the Security Council approve every state root
   - [x] Delay attacks: with all-versus-all disputes, the honest claim is confirmed within a bounded time no matter how many attackers join
   > In one-on-one designs, an attacker with many sock puppets could force disputes one after another. BoLD bounds the delay (worst case about 12 d 17 h to confirm), with large bonds (3,600 ETH) at the top level.

## @further
- [L2BEAT: Arbitrum One](https://l2beat.com/scaling/projects/arbitrum) — BoLD's parameters, bonds, upgrade delays and the Security Council.
- [L2BEAT: OP Mainnet](https://l2beat.com/scaling/projects/op-mainnet) — the fault-dispute game, chess clocks, Kona and the proof history.
- [L2BEAT: Stage 1 challenge period cut from 7 to 5 days (April 2026)](https://forum.l2beat.com/t/stage-1-update-minimum-challenge-period-reduction-from-7d-to-5d/425) — the censorship reasoning behind the window's length.
- [L2BEAT: The Stages Framework](https://forum.l2beat.com/t/the-stages-framework/291) — Stage 0/1/2 requirements, including who may submit fraud proofs.
- [Base: Introducing Beryl](https://blog.base.dev/introducing-base-beryl) — how Base cut its standard withdrawal delay to 5 days.
- [Optimism: Upgrade 20](https://www.optimism.io/blog/upgrade-20-preparing-the-fault-proof-system-for-interop) — moving fault proofs to super roots as groundwork for interop.

## @next
Optimistic rollups pay for cheap verification with days of waiting and a 1-of-N watchman. What if every batch arrived with a proof Ethereum could check in one transaction, so there is nothing to dispute and no window to wait out? [[zk-rollups]] follows the validity proof.
