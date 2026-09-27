---
id: consensus-problem
prereqs: what-is-blockchain, signatures, commitments
demo: consensus-problem
---

# The Consensus Problem: Byzantine Generals & 3f + 1

## @hook
Four servers must agree on who won a race, and one of them has been hacked. Thousands of blockchain nodes face the same problem every few seconds, with money at stake. The answer is a piece of arithmetic: if fewer than a third of the voters lie, any two two-thirds majorities share an honest member, so the group can never finalize two different answers.

## @bridge
Stage 2 gave us tools to check data without trusting whoever sent it: hashes ([[hashes]]), signatures ([[signatures]]), Merkle proofs, and commitments ([[commitments]]). But a signature proves *who* said something. It does not prove that everyone heard the *same* thing. [[what-is-blockchain]] promised one ledger that the whole world shares; this lesson asks how independent machines agree on its next page when some of them lie. It builds Idea ② — verification: agreement you can check instead of trust.

## @intuition
Start with a game, not a blockchain.

> [!REMI] Four servers, one of them hacked
> Harbor runs its weekend regatta on four regional servers: Lisbon, Virginia, São Paulo and Singapore. Team Gull and team Tern cross the line in a photo finish, and each server received its players' packets in a slightly different order. The four servers must write **one** winner into the season table. Mallory has broken into the Singapore server and will say whatever does the most damage.

What does Mallory do? Mallory does not need to pick a winner. Singapore tells Lisbon “I saw Gull” and tells Virginia “I saw Tern”. Saying different things to different listeners is called **equivocation**, and it is the signature move of a **Byzantine fault**: a node that does not just stop, but behaves arbitrarily — lies, contradicts itself, colludes, or times its messages to cause the most harm.

> [!THINK] Suppose Harbor had only three servers: Lisbon (which saw Gull), Virginia (which saw Tern), and Mallory's Singapore. Each server writes down the winner that at least two of the three servers vouch for. Can the two honest servers end up writing different winners?
> Predict before you open the answer.
> ---
> Yes. Singapore tells Lisbon “Gull” and Virginia “Tern”. Lisbon now counts two votes for Gull (its own and Singapore's), and Virginia counts two votes for Tern. Each honest server has its 2-of-3 majority, and the season table holds two different winners. With one liar, three servers are not enough.

Now give Harbor four servers and a stricter rule: **write a winner only when three of the four vouch for it.** Mallory can still add Singapore's vote to both sides, so each side needs two honest votes on top of it. For Gull *and* Tern to both reach three, the honest servers would have to cast four votes — but there are only three of them, and each vouches for one winner. If they split two for Gull and one for Tern, Gull reaches three votes and Tern stops at two. Only one winner can ever be written.

The reason is a counting fact. **Any two groups of three, chosen from four servers, share at least two servers.** At most one of those two is Mallory's, so at least one honest server sits in both groups — and an honest server never vouches for two different winners. A group of votes large enough to make a decision official is called a **quorum**.

A consensus system owes its users two promises:

- **Safety** — nothing bad ever happens: no two honest nodes ever finalize different answers. Break it once and you have a double spend: Sam's payment is in one version of history and not in the other.
- **Liveness** — something good eventually happens: the honest nodes do finalize an answer, instead of waiting forever.

Harbor's four servers keep both promises with one liar. The general rule, which the rest of this lesson derives: to survive \(f\) Byzantine nodes you need \(n \ge 3f + 1\) nodes and quorums of \(2f + 1\).

<figure>
<svg viewBox="0 0 640 240" role="img" aria-label="Two quorums of five among seven nodes overlap in three nodes">
<circle cx="300" cy="22" r="7" class="fx-box"/><text x="312" y="26" class="fx-t-sm">honest</text>
<circle cx="400" cy="22" r="7" class="fx-bad"/><text x="412" y="26" class="fx-t-sm">Mallory's (Byzantine)</text>
<rect x="48" y="58" width="384" height="82" rx="12" class="fx-area-hl"/>
<rect x="208" y="76" width="384" height="82" rx="12" class="fx-area-blue"/>
<text x="56" y="52" class="fx-t-hl">Quorum A: 5 of 7 signed “Gull”</text>
<text x="584" y="176" text-anchor="end" class="fx-t-blue">Quorum B: 5 of 7 signed “Tern”</text>
<circle cx="80" cy="108" r="20" class="fx-box"/><text x="80" y="113" text-anchor="middle" class="fx-t-b">1</text>
<circle cx="160" cy="108" r="20" class="fx-box"/><text x="160" y="113" text-anchor="middle" class="fx-t-b">2</text>
<circle cx="240" cy="108" r="20" class="fx-box"/><text x="240" y="113" text-anchor="middle" class="fx-t-b">3</text>
<circle cx="320" cy="108" r="20" class="fx-bad"/><text x="320" y="113" text-anchor="middle" class="fx-t-b">4</text>
<circle cx="400" cy="108" r="20" class="fx-bad"/><text x="400" y="113" text-anchor="middle" class="fx-t-b">5</text>
<circle cx="480" cy="108" r="20" class="fx-box"/><text x="480" y="113" text-anchor="middle" class="fx-t-b">6</text>
<circle cx="560" cy="108" r="20" class="fx-box"/><text x="560" y="113" text-anchor="middle" class="fx-t-b">7</text>
<line x1="220" y1="194" x2="420" y2="194" class="fx-line-thick"/><line x1="220" y1="186" x2="220" y2="202" class="fx-line"/><line x1="420" y1="186" x2="420" y2="202" class="fx-line"/>
<text x="320" y="214" text-anchor="middle" class="fx-t-b">overlap ≥ 2q − n = 2·5 − 7 = 3 nodes</text>
<text x="320" y="232" text-anchor="middle" class="fx-t-sm">at most f = 2 of them are Mallory's, so node 3 is honest and signs only one answer</text>
</svg>
<figcaption>Figure 1 · Quorum intersection with \(n = 7\), \(f = 2\), \(q = 5\). Two quorums always share \(2q - n = 3\) nodes. Mallory can put both liars in the overlap, but a third overlap node must be honest, and it will not sign both “Gull” and “Tern”. That one honest node is what keeps the system safe.</figcaption>
</figure>

Why is this harder on a blockchain than among four servers owned by one studio? Three reasons. The nodes are **strangers**: nobody vouches for any of them. The network **delays messages**, so a silent node might be dead or might just be slow. And on an open network **anyone can join**, so Mallory can create a thousand fake nodes instead of hacking one. Blockchains answer with two families of designs: **vote-based BFT consensus** (a known list of voters, instant finality) and **Nakamoto consensus** (anyone can take part, finality grows with every block). Ethereum combines the two ([[ethereum-consensus]]).

We'll take it in six parts:

- ① The model: nodes, messages, and two promises
- ② Why 3f + 1: the quorum-intersection argument
- ③ Timing: synchrony, FLP, and why chains pause
- ④ Voting in rounds: PBFT and Tendermint
- ⑤ Nakamoto consensus and the Sybil problem
- ⑥ State of play (September 2026)

## @mechanics

### ① The model: nodes, messages, and two promises

Precisely, a consensus protocol runs among \(n\) nodes (for a blockchain: validators). Each node has a key pair, so every message it sends is signed and cannot be forged ([[signatures]]). Up to \(f\) nodes are **faulty**. For every position in the chain — every block height — the protocol must guarantee:

- **Agreement (safety):** no two honest nodes finalize different blocks at the same height.
- **Termination (liveness):** every honest node eventually finalizes some block at that height.
- **Validity:** the finalized block was actually proposed and follows the rules. This rules out cheap tricks like “always finalize an empty block”, which would be safe and live but useless.

Faults come in two strengths. A **crash fault** is a node that stops: it sends correct messages or none at all. A **Byzantine fault** is anything else: wrong messages, contradictory messages, messages timed to hurt. Crash tolerance is the everyday business of databases. Protocols such as Paxos and Raft use **majority quorums**: any two majorities of \(n\) nodes share at least one node, and when nobody lies one shared node is enough to carry the decision forward. That gives \(n \ge 2f + 1\): a five-node Raft cluster keeps working with two machines down.

Byzantine faults cost more, because the shared node might be the liar. A blockchain must assume Byzantine faults: validators are strangers, some are hacked, and some are paid to misbehave.

Safety and liveness are not equally urgent. A liveness failure is a pause: the chain stops for an hour and restarts. A safety failure is permanent: two finalized histories exist, and Mallory spent the same coins in both. **Most designs therefore protect safety first and accept pauses.**

> [!HISTORY] Generals around a city (1982)
> Leslie Lamport, Robert Shostak and Marshall Pease framed the problem as Byzantine generals camped around an enemy city who must agree to attack or retreat, while some generals are traitors and messengers carry the only means of communication. With spoken (forgeable) messages they proved agreement is possible only if **more than two-thirds** of the generals are loyal: three generals with one traitor cannot agree. With unforgeable signed messages, the synchronous version works with any number of traitors — but only if every message arrives within a known time, an assumption the internet does not grant (③).

### ② Why 3f + 1: the quorum-intersection argument

Let \(q\) be the quorum size: the number of signed votes that makes a block final. Two facts pin \(q\) down. First, two quorums must overlap. If \(Q_1\) and \(Q_2\) each hold \(q\) of the \(n\) nodes, then by simple counting

$$
|Q_1 \cap Q_2| \;\ge\; |Q_1| + |Q_2| - n \;=\; 2q - n
$$

where \(|Q|\) is the number of nodes in a group and \(\cap\) means “in both groups”. Two groups of \(q\) cannot both fit into \(n\) seats without sharing at least \(2q - n\) of them. Second, write down both promises as inequalities:

$$
\begin{aligned}
&\text{liveness:} && q \le n - f \\
&\text{safety:} && 2q - n \ge f + 1 \\
&\Rightarrow && 2(n - f) - n \ge f + 1 \;\Longrightarrow\; n \ge 3f + 1
\end{aligned}
$$

Here \(n\) is the number of nodes, \(f\) the number of Byzantine nodes, and \(q\) the quorum. **Liveness:** up to \(f\) nodes may stay silent, so a quorum must be reachable with the other \(n - f\). **Safety:** the overlap of any two quorums must contain at least one honest node; since up to \(f\) nodes of the overlap may be liars, the overlap needs at least \(f + 1\) members. Put the largest quorum that liveness allows, \(q = n - f\), into the safety line — a bigger quorum only makes the overlap bigger, so this is the best case — and \(n \ge 3f + 1\) falls out: \(2(n - f) - n = n - 2f\), and \(n - 2f \ge f + 1\) means \(n \ge 3f + 1\). With exactly \(n = 3f + 1\), the quorum is \(q = 2f + 1\), a bit more than two-thirds.

> [!EXAMPLE] The numbers for 4, 7 and 100 nodes
> - \(n = 4\): \(f = 1\), \(q = 3\), overlap \(2 \times 3 - 4 = 2 \ge f + 1 = 2\). Harbor's four servers.
> - \(n = 7\): \(f = 2\), \(q = 5\), overlap \(2 \times 5 - 7 = 3\). Figure 1.
> - \(n = 100\): \(f = 33\), \(q = 67\), overlap \(2 \times 67 - 100 = 34 = f + 1\). If Mallory controls **34** nodes, all 34 overlap seats can be Mallory's and two conflicting blocks can both collect 67 signatures. With 33 nodes, that is impossible.
>
> Blockchains count **stake** instead of heads. Ethereum finalizes with at least two-thirds of the staked ETH: with 43.4M ETH staked (September 2026) that is \(\tfrac{2}{3} \times 43.4\text{M} \approx 28.93\text{M ETH}\), so breaking safety takes validators holding at least \(\tfrac{1}{3} \times 43.4\text{M} \approx 14.47\text{M ETH}\) — the overlap of two such majorities. What that stake costs is the subject of [[pow-pos]].

Move \(n\) and watch the quorum, the tolerated faults and the overlap update. The calculator uses `bftQuorum` from the course engine:

::demo[consensus-problem-quorum]

The derivation hides a useful symmetry. For any quorum \(q\), the protocol stays **safe** with up to \(f_{\text{safe}} = 2q - n - 1\) liars and stays **live** with up to \(f_{\text{live}} = n - q\) silent nodes. Raising \(q\) buys safety and costs liveness. The two tolerances are equal exactly when \(q = 2f + 1\) and \(n = 3f + 1\): **one-third is the point where both promises break at the same time.** Other points on the dial are real design choices. The XRP Ledger requires 80% of its trusted validators: with \(n = 100\) and \(q = 80\), safety survives 59 liars but liveness only 20 silent nodes ([[xrp-ledger]]).

> [!DEEP] Accountable safety: turning a violation into evidence
> Suppose safety does break: two conflicting blocks each hold a quorum certificate. Every node in the overlap signed both, and signatures are proof. So a safety failure is never anonymous: at least \(2q - n\) nodes — about one-third of the total — have signed a contradiction that anyone can verify. Ethereum's Casper FFG builds on exactly this property: provable contradictions are **slashed**, so breaking finality destroys at least a third of all stake ([[ethereum-consensus]], [[staking-economics]]).

### ③ Timing: synchrony, FLP, and why chains pause

So far we have counted votes. The other enemy is time. Three network models matter:

- **Synchronous:** every message arrives within a known delay \(\Delta\). A node that has not answered within \(\Delta\) is certainly faulty.
- **Asynchronous:** messages arrive eventually, with no bound at all.
- **Partially synchronous:** a bound exists, but only after an unknown moment called the Global Stabilization Time (GST). Before GST the network may be chaotic. This model (Dwork, Lynch and Stockmeyer, 1988) is the one most blockchain protocols are built for.

The **FLP impossibility result** (Fischer, Lynch and Paterson, 1985) says: in a fully asynchronous network, no deterministic protocol can guarantee that it always terminates if even a single node may crash. The intuition is simple: you cannot tell a dead node from a slow one, so the protocol can always be kept waiting at the wrong moment. FLP does not say consensus is impossible in practice. It says you must give something up: either assume some timing (partial synchrony), or use randomness.

Practical BFT protocols make a clean trade: **safety holds always**, even while the network is chaotic; **liveness returns after GST**, when messages flow again. Timeouts grow round by round until they are long enough.

The same trade explains what happens when the network splits in two. A BFT chain has no quorum on either side, so it **stops** (safe, not live). A Nakamoto chain keeps producing blocks on both sides (live, not safe); when the halves reconnect, one side's blocks are thrown away. Ethereum does both at once: blocks keep coming through its fork-choice rule while finality pauses until two-thirds of stake can vote again ([[ethereum-consensus]]).

### ④ Voting in rounds: PBFT and Tendermint

Castro and Liskov's **PBFT** (1999) was the first Byzantine protocol fast enough for real systems: a leader proposes, replicas exchange two rounds of votes (prepare and commit), and a view change replaces a bad leader. **Tendermint** (2014–2018, today maintained as **CometBFT**) adapted the idea to blockchains with rotating proposers and stake-weighted votes. For each height it runs rounds \(r = 0, 1, 2, \dots\):

<figure>
<svg viewBox="0 0 680 232" role="img" aria-label="One Tendermint round: propose, prevote, precommit, commit, with a timeout path to the next round">
<defs><marker id="consensus-problem-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="40" width="140" height="54" rx="8" class="fx-box"/><text x="86" y="63" text-anchor="middle" class="fx-t-b">① Propose</text><text x="86" y="81" text-anchor="middle" class="fx-t-sm">one proposer sends B</text>
<rect x="186" y="40" width="140" height="54" rx="8" class="fx-hl"/><text x="256" y="63" text-anchor="middle" class="fx-t-b">② Prevote</text><text x="256" y="81" text-anchor="middle" class="fx-t-sm">all broadcast a vote</text>
<rect x="356" y="40" width="140" height="54" rx="8" class="fx-hl"/><text x="426" y="63" text-anchor="middle" class="fx-t-b">③ Precommit</text><text x="426" y="81" text-anchor="middle" class="fx-t-sm">all broadcast a vote</text>
<rect x="526" y="40" width="140" height="54" rx="8" class="fx-ok"/><text x="596" y="63" text-anchor="middle" class="fx-t-b">④ Commit</text><text x="596" y="81" text-anchor="middle" class="fx-t-sm">B is final</text>
<line x1="156" y1="67" x2="183" y2="67" class="fx-line" marker-end="url(#consensus-problem-ah)"/>
<line x1="326" y1="67" x2="353" y2="67" class="fx-line" marker-end="url(#consensus-problem-ah)"/>
<line x1="496" y1="67" x2="523" y2="67" class="fx-line" marker-end="url(#consensus-problem-ah)"/>
<text x="86" y="118" text-anchor="middle" class="fx-t-sm">proposer of (height h,</text><text x="86" y="134" text-anchor="middle" class="fx-t-sm">round r) rotates,</text><text x="86" y="150" text-anchor="middle" class="fx-t-sm">weighted by stake</text>
<text x="256" y="118" text-anchor="middle" class="fx-t-sm">prevote B if B is valid</text><text x="256" y="134" text-anchor="middle" class="fx-t-sm">and not locked on</text><text x="256" y="150" text-anchor="middle" class="fx-t-sm">another block</text>
<text x="426" y="118" text-anchor="middle" class="fx-t-sm">saw ≥ 2/3 prevotes for B</text><text x="426" y="134" text-anchor="middle" class="fx-t-sm">(a “polka”): lock on B,</text><text x="426" y="150" text-anchor="middle" class="fx-t-sm">precommit B</text>
<text x="596" y="118" text-anchor="middle" class="fx-t-sm">saw ≥ 2/3 precommits</text><text x="596" y="134" text-anchor="middle" class="fx-t-sm">for B: commit it.</text><text x="596" y="150" text-anchor="middle" class="fx-t-sm">No reorg, ever.</text>
<path d="M426,160 V190 H86 V164" fill="none" class="fx-line-bad fx-dash" marker-end="url(#consensus-problem-ah)"/>
<text x="330" y="214" text-anchor="middle" class="fx-t-bad">no 2/3 in time → timeout → round r + 1, next proposer (locks carry over)</text>
</svg>
<figcaption>Figure 2 · One Tendermint round. Two voting steps, each needing two-thirds of the stake. The lock taken in step ③ is what keeps later rounds from finalizing a different block at the same height; the growing timeouts are what restore liveness after the network calms down.</figcaption>
</figure>

The **lock** matters. A validator that saw two-thirds prevotes for B and precommitted B will not prevote any other block at this height unless it later sees a newer two-thirds majority. Even if round 0 times out, round 1 cannot finalize a conflicting block, because the locked validators refuse to supply the votes. The result is **instant finality**: once committed, a block is never reverted.

The price is communication. Every validator sends its vote to every other validator, twice per height:

$$
M \approx 2n^2
$$

where \(M\) is the number of messages per finalized block and \(n\) the number of validators. With the Cosmos Hub's cap of 180 validators, that is \(2 \times 180^2 = 64{,}800\) messages per block: easy. With Ethereum's roughly 891,000 validators (September 2026) it would be \(2 \times 891{,}000^2 \approx 1.6 \times 10^{12}\) messages every 12 seconds: impossible. That is why Ethereum splits validators into committees and compresses thousands of signatures into one with BLS aggregation, and why newer BFT protocols in the HotStuff family route votes through a leader to make the cost grow linearly in \(n\).

### ⑤ Nakamoto consensus and the Sybil problem

Bitcoin solved consensus in 2008 without any vote at all. Its rule is: **follow the valid chain with the most accumulated work.** Making a block requires solving a costly puzzle ([[pow-pos]]); when two blocks appear at once, nodes keep both and switch to whichever branch grows first. There is no member list and no quorum. Anyone can join or leave at any moment.

What you get instead of instant finality is **probabilistic finality**: every block built on top of yours makes reversing it exponentially less likely. Bitcoin's blocks come about every 10 minutes, and waiting about six blocks is a common convention for large payments. The trade-offs are the mirror image of BFT: Nakamoto consensus stays live through partitions and scales to an unknown number of participants, but it never reaches a point after which a block is mathematically certain. (The sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) covers Bitcoin's version in depth.)

Both families hit the same wall on an open network: **the Sybil problem.** The \(n\) in \(n \ge 3f + 1\) counts identities, and on the internet identities are free. Mallory does not need to hack a third of the validators; Mallory can simply start 10,000 new ones. A voting rule only works if a vote is scarce. There are three ways to make it scarce:

- **a permission list** — someone decides who may vote (consortium chains, the XRP Ledger's recommended validator list); the list's author becomes a trust assumption;
- **proof of work** — votes are weighted by computation, which costs electricity and hardware;
- **proof of stake** — votes are weighted by money locked up as collateral, which can be destroyed.

Nakamoto's own phrase for the second option was “one-CPU-one-vote”. [[pow-pos]] compares the last two.

### ⑥ State of play (September 2026)

> [!FACT] How major networks reach agreement, as of September 2026
> | Network | Family | Who votes | Finality | Tolerates |
> |---|---|---|---|---|
> | Bitcoin | Nakamoto, proof of work | hash power (~0.9 ZH/s) | probabilistic (~6 blocks by convention) | an attacker below half of the hash power |
> | Ethereum | Gasper: LMD-GHOST + Casper FFG, proof of stake | about 891,000 validators, 43.4M ETH | ~12.8 minutes | less than 1/3 of stake for finality |
> | Cosmos Hub | Tendermint (CometBFT) | up to 180 validators | immediate, one block | less than 1/3 of voting power |
> | Solana | Tower BFT; Alpenglow on testnet since Sept 23–24, 2026, not on mainnet | 687 vote accounts | 32-slot rooting today; Alpenglow targets ~150 ms | “20 + 20” under Alpenglow (20% adversarial plus 20% offline) |
> | XRP Ledger | UNL voting, no staking | 35 validators on the default list | a few seconds | up to 20% (7 of 35) faulty; 80% quorum |

Three lessons from the table. First, **a threshold means little without the distribution behind it.** Solana's top 18 vote accounts hold more than one-third of its stake; on Hyperliquid the five Foundation validators hold about 48% of stake, enough to stall a two-thirds system on their own ([[hyperliquid]]). Second, BFT chains halt and restart through human coordination: on September 22, 2026, Cosmos Hub validators deliberately halted the chain at block 33,086,741 after a governance attack on Neutron, then restarted it on patched software. Third, the frontier is speed without giving up safety: Solana's Alpenglow, Ethereum's research on faster finality, and DAG-based protocols like Sui's Mysticeti ([[l1-design-space]]).

> [!REMI] Who agreed that Sam paid?
> When Sam paid 25 USDC for the early-access pass, Remi's wallet showed “confirmed” within seconds. On Base, that first confirmation comes from **one** machine, the sequencer, which orders transactions without any vote. Base's safety comes from something else: it posts its data to Ethereum, and Ethereum's consensus decides what is final. The rest of this stage opens that consensus up; [[rollups]] explains the posting.

## @analogy
Think of a company board with seven directors and a strict bylaw: **a resolution is official only with five signatures.** The board suspects that two directors have been bribed by Mallory. Can two contradictory resolutions — “sell the company to Gull Ltd” and “sell the company to Tern Ltd” — both become official?

Count the signatures. Two resolutions with five signatures each need ten signatures from seven people, so at least three directors signed both. Mallory owns only two. The third double-signer would have to be an honest director, and honest directors do not sign contradictions. The bylaw makes contradiction impossible as long as bribery stays below that line. If the bylaw said “four signatures”, two contradictory resolutions would need only one shared signer, and a single bribed director could make both official.

The board also shows the cost. If three directors are ill, only four can sign, the five-signature rule cannot be met, and the board is stuck: safe, but not live. That is exactly the one-third bound, seen from the liveness side.

Where the analogy breaks: a board knows its directors by name, and nobody can invent a new director overnight; on an open network anyone can, which is why blockchains need proof of work or proof of stake. A board also meets in one room, while validators talk over a network that can delay any message for an unknown time. And a company can sue a bribed director afterwards; a blockchain needs the evidence — two signatures on conflicting blocks — to be enough on its own.

## @misconceptions
- **“A simple majority is enough for any vote.”** — Only if nobody lies. A Byzantine node can sign for both sides, so two 51% majorities may overlap only in liars. Byzantine agreement needs quorums of more than two-thirds.
- **“Digital signatures solve the Byzantine generals problem.”** — Signatures stop forgery, not equivocation or delay. On a real network, where messages can be held up for an unknown time, the one-third bound holds even with signatures.
- **“A chain that halts is broken.”** — Halting is the designed answer when no quorum can be reached: the protocol chose safety over liveness. The dangerous failure is finalizing two conflicting blocks, not pausing.
- **“If two-thirds of validators agree, anything goes.”** — Consensus decides the order of valid blocks. Every full node checks validity itself, so a block that breaks the rules is rejected even if two-thirds of validators sign it; they can halt or split the chain, but not make an invalid transaction valid for nodes that verify ([[nodes-clients]]).
- **“Nakamoto consensus has no finality at all.”** — It has probabilistic finality: the chance of a reversal shrinks exponentially with every block on top. It is never mathematically certain, but it becomes very expensive to reverse.

## @takeaways
- Consensus must deliver safety (never two finalized answers) and liveness (eventually an answer); when both cannot be had, BFT designs keep safety and pause.
- With Byzantine faults you need \(n \ge 3f + 1\) nodes and quorums of \(2f + 1\), because any two quorums overlap in \(2q - n \ge f + 1\) nodes, at least one of them honest.
- One-third is where the safety tolerance \(2q - n - 1\) and the liveness tolerance \(n - q\) meet; other quorums trade one for the other.
- FLP rules out guaranteed termination in a fully asynchronous network; practical protocols stay safe always and become live again once the network behaves.
- Vote-based BFT gives instant finality with a known voter list and \(O(n^2)\) messages; Nakamoto consensus gives open membership with probabilistic finality.
- On an open network votes must be weighted by something scarce, or a Sybil attacker simply creates more voters.

## @quiz
1. Why does Byzantine agreement need \(n \ge 3f + 1\), while crash-tolerant systems such as Raft work with \(n \ge 2f + 1\)?
   - [ ] Because Byzantine nodes crash more often than ordinary ones
   - [x] Because a Byzantine node can vote for two conflicting values, so two quorums must share at least one honest node, not just any node
   - [ ] Because signatures use extra bandwidth that must be paid for with more nodes
   - [ ] Because Byzantine protocols need a leader and crash-tolerant ones do not
   > In a crash-only system the shared node of two majorities tells the truth, so one shared node is enough. A Byzantine node can sign both sides, so the overlap must hold \(f + 1\) nodes; combined with liveness (\(q \le n - f\)) this gives \(n \ge 3f + 1\).
2. A BFT committee has \(n = 100\) members and a quorum of \(q = 67\). What is the smallest number of Byzantine members that could make two conflicting blocks both collect a quorum?
   - [ ] 33
   - [ ] 67
   - [x] 34
   - [ ] 51
   > Any two quorums share at least \(2 \times 67 - 100 = 34\) members. If all 34 overlap seats are Byzantine, both certificates can form. With 33, at least one overlap member is honest and refuses to sign the second block.
3. The network splits into two halves that cannot talk for an hour. What does a Tendermint-style chain do, and what does Bitcoin do?
   - [x] Tendermint halts because neither half has two-thirds; Bitcoin keeps producing blocks on both sides and discards one side's blocks when they reconnect
   - [ ] Both keep producing blocks and merge the two histories later
   - [ ] Tendermint splits into two finalized chains; Bitcoin halts
   - [ ] Both halt until the network heals
   > BFT protocols choose safety over liveness: no quorum, no progress. Nakamoto consensus chooses liveness: both halves keep mining, and the branch with less work is reorganized away. Ethereum's hybrid keeps producing blocks but pauses finality.
4. What does the FLP impossibility result actually say?
   - [ ] Consensus is impossible whenever a third of the nodes are Byzantine
   - [ ] Blockchains can never reach finality
   - [ ] Nakamoto consensus is less secure than BFT consensus
   - [x] In a fully asynchronous network, no deterministic protocol can guarantee that it always terminates if even one node may crash
   > FLP is about timing: you cannot distinguish a dead node from a slow one. Real protocols escape it by assuming partial synchrony (safe always, live after the network stabilizes) or by using randomness.
5. Why can an open, permissionless blockchain not simply finalize a block when two-thirds of all running nodes vote for it?
   - [ ] Because counting nodes takes too long
   - [x] Because identities are free: an attacker can start thousands of nodes and exceed one-third (a Sybil attack)
   - [ ] Because nodes on an open network cannot sign messages
   - [ ] Because a two-thirds quorum is too high for liveness
   > The \(n\) in \(n \ge 3f + 1\) counts identities. Without a cost per identity, Mallory manufactures them. Proof of work and proof of stake weight votes by something scarce instead.
6. Suppose two-thirds of a chain's validators sign a block that creates 1,000,000 coins out of nowhere, breaking the rules. What does an honest full node do?
   - [ ] Accepts it, because two-thirds is the finality threshold
   - [ ] Accepts it but flags it for review
   - [x] Rejects the block as invalid; consensus orders valid blocks but cannot make an invalid one valid
   - [ ] Deletes its copy of the chain and resyncs from the validators
   > Every full node re-executes and checks each block. Validators can halt or split the chain for nodes that verify, but they cannot make those nodes accept broken rules. This is why running your own node matters ([[nodes-clients]]).

## @further
- [Lamport, Shostak & Pease (1982), The Byzantine Generals Problem](https://doi.org/10.1145/357172.357176) — the original paper: the generals story and the two-thirds bound.
- [Fischer, Lynch & Paterson (1985), Impossibility of Distributed Consensus with One Faulty Process](https://doi.org/10.1145/3149.214121) — FLP in nine pages; the reason every chain assumes some timing.
- [Buchman, Kwon & Milosevic (2018), The latest gossip on BFT consensus](https://arxiv.org/abs/1807.04938) — Tendermint's propose, prevote and precommit steps and its locking rules, precisely.
- [CometBFT repository](https://github.com/cometbft/cometbft) — the Tendermint engine that Cosmos chains run today.
- [ethereum.org: Consensus mechanisms](https://ethereum.org/en/developers/docs/consensus-mechanisms/) — a plain-language overview of how Ethereum and other chains agree.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course on Bitcoin, including Nakamoto consensus and mining.

## @next
Counting votes only works if you know who may vote, and on an open network anyone can invent a thousand voters. [[pow-pos]] shows the two ways blockchains make a vote expensive — burning electricity or locking up money that can be destroyed — and what it would cost Mallory to buy a third.
