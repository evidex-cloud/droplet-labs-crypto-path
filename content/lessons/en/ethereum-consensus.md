---
id: ethereum-consensus
prereqs: consensus-problem, pow-pos, commitments, signatures
demo: ethereum-consensus
---

# Ethereum Consensus: Slots, Epochs & Finality

## @hook
Every 12 seconds one validator proposes a block and about 27,800 others vote on it. Every 6.4 minutes those votes add up to a checkpoint. Two checkpoints later — about 12.8 minutes — the block is final: undoing it would destroy at least a third of all staked ETH. This lesson opens that clock.

## @bridge
[[consensus-problem]] showed why two-thirds quorums keep a vote safe, and [[pow-pos]] turned stake into collateral that can be slashed. [[commitments]] introduced RANDAO, Ethereum's shared source of randomness. Now we put the pieces together into **Gasper**, the protocol that lets Ethereum keep producing blocks every 12 seconds *and* finalize them every few minutes. It builds Idea ② — verification: a finality you can check, backed by evidence that costs the cheater real money.

## @intuition
Think of Ethereum's consensus as a clock with two hands.

The **fast hand** ticks every 12 seconds. Each tick is a **slot**, and in each slot one validator, chosen at random in proportion to its stake, may propose a block. A slice of the other validators — one thirty-second of them — then votes on what they see as the tip of the chain. Those votes steer a rule called the **fork choice**, which tells every node which block is the current head. The fast hand keeps the chain moving: blocks keep coming even when things go wrong.

The **slow hand** ticks every 32 slots, 6.4 minutes. That span is an **epoch**. The first block of each epoch is a **checkpoint**, and every validator votes exactly once per epoch, so by the end of an epoch the whole validator set has spoken. If validators holding at least two-thirds of the stake vote for a checkpoint, it becomes **justified**. When two checkpoints in a row are justified, the earlier one becomes **finalized** — and so does every block before it.

<figure>
<svg viewBox="0 0 680 252" role="img" aria-label="Three epochs of 32 slots with checkpoints being justified and then finalized">
<text x="40" y="22" class="fx-t-sm">slot = 12 s · epoch = 32 slots = 6.4 min · every validator votes once per epoch</text>
<rect x="40" y="36" width="200" height="36" rx="4" class="fx-box2"/><rect x="240" y="36" width="200" height="36" rx="4" class="fx-box2"/><rect x="440" y="36" width="200" height="36" rx="4" class="fx-box2"/>
<line x1="65" y1="36" x2="65" y2="72" class="fx-grid"/><line x1="90" y1="36" x2="90" y2="72" class="fx-grid"/><line x1="115" y1="36" x2="115" y2="72" class="fx-grid"/><line x1="165" y1="36" x2="165" y2="72" class="fx-grid"/><line x1="190" y1="36" x2="190" y2="72" class="fx-grid"/><line x1="215" y1="36" x2="215" y2="72" class="fx-grid"/>
<line x1="265" y1="36" x2="265" y2="72" class="fx-grid"/><line x1="290" y1="36" x2="290" y2="72" class="fx-grid"/><line x1="315" y1="36" x2="315" y2="72" class="fx-grid"/><line x1="365" y1="36" x2="365" y2="72" class="fx-grid"/><line x1="390" y1="36" x2="390" y2="72" class="fx-grid"/><line x1="415" y1="36" x2="415" y2="72" class="fx-grid"/>
<line x1="465" y1="36" x2="465" y2="72" class="fx-grid"/><line x1="490" y1="36" x2="490" y2="72" class="fx-grid"/><line x1="515" y1="36" x2="515" y2="72" class="fx-grid"/><line x1="565" y1="36" x2="565" y2="72" class="fx-grid"/><line x1="590" y1="36" x2="590" y2="72" class="fx-grid"/><line x1="615" y1="36" x2="615" y2="72" class="fx-grid"/>
<text x="140" y="59" text-anchor="middle" class="fx-t-sm">epoch e</text><text x="340" y="59" text-anchor="middle" class="fx-t-sm">epoch e + 1</text><text x="540" y="59" text-anchor="middle" class="fx-t-sm">epoch e + 2</text>
<path d="M40,98 Q140,78 240,98" fill="none" class="fx-line-ok"/><path d="M240,98 Q340,78 440,98" fill="none" class="fx-line-muted fx-dash"/>
<circle cx="40" cy="104" r="9" class="fx-fill-green"/><circle cx="240" cy="104" r="9" class="fx-ok"/><circle cx="440" cy="104" r="9" class="fx-box"/><circle cx="640" cy="104" r="9" class="fx-box"/>
<text x="40" y="130" text-anchor="middle" class="fx-t-sm">C(e)</text><text x="240" y="130" text-anchor="middle" class="fx-t-sm">C(e+1)</text><text x="440" y="130" text-anchor="middle" class="fx-t-sm">C(e+2)</text><text x="640" y="130" text-anchor="middle" class="fx-t-sm">C(e+3)</text>
<text x="440" y="160" text-anchor="middle" class="fx-t-b">at the end of epoch e + 1</text>
<text x="440" y="176" text-anchor="middle" class="fx-t-sm">≥ 2/3 of stake voted the link C(e) → C(e+1)</text>
<text x="440" y="192" text-anchor="middle" class="fx-t-ok">C(e+1) justified, so C(e) is finalized</text>
<text x="440" y="214" text-anchor="middle" class="fx-t-b">how long a transaction waits</text>
<text x="440" y="230" text-anchor="middle" class="fx-t-sm">block at the start of an epoch: final after 2 epochs = 12.8 min</text>
<text x="440" y="246" text-anchor="middle" class="fx-t-sm">block just after it: covered by the next checkpoint, ≈ 3 epochs ≈ 19 min</text>
</svg>
<figcaption>Figure 1 · The slow hand, seen at the end of epoch \(e + 1\). The green arc is a link voted by at least two-thirds of the stake: it justifies C(e+1) and thereby finalizes C(e). The dashed link is still collecting votes during epoch \(e + 2\). Blocks keep arriving every 12 seconds throughout; finality lags a little behind the head.</figcaption>
</figure>

Why two hands? Because the two promises of [[consensus-problem]] pull in different directions. A pure voting protocol stops when a third of the voters disappear (safe but not live). A pure longest-chain protocol keeps going but never becomes certain (live but not safe). Ethereum runs both at once: the fast hand guarantees the chain always has a head, and the slow hand periodically nails the history behind it in place.

> [!THINK] Suppose a bug knocks 40% of validators offline for a week. What happens to blocks, and what happens to finality?
> Predict before you open the answer.
> ---
> Blocks keep coming — about 60% of slots still get a block, because proposers are chosen from all validators and the online ones still propose. But no checkpoint can gather two-thirds of the stake, so nothing new is finalized. After four epochs without finality, the **inactivity leak** starts draining the offline validators' balances, slowly at first and then faster, until the online 60% again hold two-thirds of the stake. With these numbers that takes about two weeks. Section ④ computes it, and the main demo lets you replay it.

> [!REMI] When is Sam's payment really final?
> Sam paid 25 USDC on Base. Base's sequencer confirmed it within about two seconds (Base blocks are 2 s, with 200 ms “Flashblocks” preconfirmations), but that is one machine's promise. Base then posts its transaction data to Ethereum. Once the Ethereum block carrying that data is finalized — 12.8 to about 19 minutes after it lands, depending on where in the epoch it falls — Sam's payment can no longer be reordered away without slashing a third of Ethereum's stake. (Moving money *out* of Base back to Ethereum is a separate, slower story; see [[optimistic-rollups]].)

We'll take it in six parts:

- ① The clock: slots, epochs, proposers and committees
- ② Casper FFG: justification and finalization
- ③ LMD-GHOST: choosing the head between finalizations
- ④ Slashing and the inactivity leak
- ⑤ Randomness, lookahead and sync committees
- ⑥ Two clients, one node, and the state of play (September 2026)

## @mechanics

### ① The clock: slots, epochs, proposers and committees

The consensus spec fixes the clock: `SECONDS_PER_SLOT = 12` and `SLOTS_PER_EPOCH = 32`, so an epoch lasts 384 seconds and a day has 225 epochs. Every active validator has two kinds of duty.

**Proposing.** For each slot the protocol picks one proposer from the active set, using a RANDAO-seeded shuffle (⑤). A validator's chance is proportional to its **effective balance** — whole ETH, capped at 2,048 since Pectra — so a validator with 2,048 ETH is 64 times as likely to propose as one with 32 ETH, exactly as if it were 64 separate validators. Since Fusaka the proposer schedule for the next epoch is deterministic and visible in the state (EIP-7917). If the chosen proposer is offline, the slot stays empty.

**Attesting.** Every validator is assigned to exactly one slot per epoch and to one **committee** within it. It publishes an **attestation**, a signed vote with this content:

```python
class AttestationData(Container):
    slot: Slot
    index: CommitteeIndex    # 0 since Electra (EIP-7549)
    beacon_block_root: Root  # LMD-GHOST vote: "this is the head"
    source: Checkpoint       # FFG: last justified checkpoint
    target: Checkpoint       # FFG: this epoch's checkpoint

class Checkpoint(Container):
    epoch: Epoch
    root: Root
```

One message carries two votes: a **head vote** for the fork choice (③) and a **checkpoint link** from `source` to `target` for finality (②). Attesters vote about 4 seconds into the slot (a third of the way in); aggregators then combine a committee's votes into one BLS signature plus a bitfield of who signed, so a block can carry thousands of votes in a few kilobytes. Since Pectra the committee index sits outside the signed data (EIP-7549), so identical votes from different committees aggregate together.

How big are the committees? The spec sets the number per slot as

$$
k = \min\!\Big(64,\ \max\!\Big(1,\ \Big\lfloor \frac{V}{32 \times 128} \Big\rfloor\Big)\Big)
$$

where \(V\) is the number of active validators, 32 the slots per epoch, 128 the target committee size and 64 the maximum number of committees per slot.

> [!EXAMPLE] 890,865 validators on the clock
> With \(V = 890{,}865\) (September 27, 2026): \(\lfloor 890{,}865 / 4{,}096 \rfloor = 217\), capped at \(k = 64\) committees per slot. Each slot has \(890{,}865 / 32 \approx 27{,}840\) attesters, so each committee holds about \(27{,}840 / 64 \approx 435\) validators. Over one epoch all 890,865 vote once; over a day each validator votes 225 times. Proposals are rarer: a validator with 32 ETH of effective balance expects \(7{,}200 \times 32 / 43.6\text{M} \approx 0.0053\) proposals a day, about one every six months. (Validator count times 32 no longer equals stake: the same set holds 43.6M ETH, because many validators have consolidated up to 2,048 ETH.)

### ② Casper FFG: justification and finalization

Casper FFG (the “Friendly Finality Gadget”) works on checkpoints only. A checkpoint is a pair (epoch, block root): the block at the first slot of that epoch, or the latest block before it if that slot was empty.

Each attestation's `source → target` pair is a vote for a **link** between two checkpoints. At the end of every epoch, the state tallies these links:

- A checkpoint becomes **justified** when links to it from an already justified source carry at least two-thirds of the total active effective balance.
- A justified checkpoint becomes **finalized** when the next checkpoint is justified with it as the source. (The spec also handles a few non-consecutive cases, but this is the normal path.)

The two-thirds test, written with stake weights, is

$$
\sum_{v \,\in\, \text{link voters}} b_v \;\ge\; \frac{2}{3} \sum_{v \,\in\, \text{active}} b_v
$$

where \(b_v\) is validator \(v\)'s effective balance. With 43.6M ETH of effective balance, a link needs votes from validators holding at least \(\tfrac{2}{3} \times 43.6\text{M} \approx 29.07\text{M ETH}\). In the best case a checkpoint is justified at the end of its own epoch and finalized at the end of the next:

$$
t_{\text{final}} = 2 \times 32 \times 12\ \text{s} = 768\ \text{s} = 12.8\ \text{min}
$$

where 2 is the number of epochs, 32 the slots per epoch and 12 s the slot time (`finalityMinutes()` in the engine). A transaction that lands in the middle of an epoch is covered by the *next* checkpoint, so it waits the rest of its epoch as well: about 13 to 19 minutes in normal operation.

Two rules make finality accountable. A validator must never sign:

1. **A double vote:** two different attestations with the same target epoch.
2. **A surround vote:** two attestations where one link surrounds the other, \(s_1 < s_2 < t_2 < t_1\) for sources \(s\) and targets \(t\).

<figure>
<svg viewBox="0 0 640 200" role="img" aria-label="The two slashable offences: a double vote and a surround vote">
<defs><marker id="ethereum-consensus-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="22" text-anchor="middle" class="fx-t-b">Double vote</text>
<text x="480" y="22" text-anchor="middle" class="fx-t-b">Surround vote</text>
<line x1="30" y1="140" x2="290" y2="140" class="fx-axis"/><line x1="350" y1="140" x2="620" y2="140" class="fx-axis"/>
<line x1="320" y1="14" x2="320" y2="190" class="fx-line-muted fx-dash"/>
<text x="60" y="158" text-anchor="middle" class="fx-t-sm">11</text><text x="130" y="158" text-anchor="middle" class="fx-t-sm">12</text><text x="200" y="158" text-anchor="middle" class="fx-t-sm">13</text><text x="270" y="158" text-anchor="middle" class="fx-t-sm">14</text>
<path d="M60,138 Q160,40 262,136" fill="none" class="fx-line-bad" marker-end="url(#ethereum-consensus-ah)"/>
<path d="M60,138 Q170,90 278,136" fill="none" class="fx-line-blue" marker-end="url(#ethereum-consensus-ah)"/>
<text x="160" y="46" text-anchor="middle" class="fx-t-bad">11 → 14 (block X)</text><text x="160" y="66" text-anchor="middle" class="fx-t-blue">11 → 14 (block Y)</text>
<text x="160" y="182" text-anchor="middle" class="fx-t-sm">same target epoch, two different blocks</text>
<text x="360" y="158" text-anchor="middle" class="fx-t-sm">10</text><text x="410" y="158" text-anchor="middle" class="fx-t-sm">11</text><text x="460" y="158" text-anchor="middle" class="fx-t-sm">12</text><text x="510" y="158" text-anchor="middle" class="fx-t-sm">13</text><text x="560" y="158" text-anchor="middle" class="fx-t-sm">14</text><text x="610" y="158" text-anchor="middle" class="fx-t-sm">15</text>
<path d="M360,138 Q485,20 607,136" fill="none" class="fx-line-bad" marker-end="url(#ethereum-consensus-ah)"/>
<path d="M410,138 Q485,80 557,136" fill="none" class="fx-line-blue" marker-end="url(#ethereum-consensus-ah)"/>
<text x="485" y="52" text-anchor="middle" class="fx-t-bad">10 → 15</text><text x="485" y="100" text-anchor="middle" class="fx-t-blue">11 → 14</text>
<text x="485" y="182" text-anchor="middle" class="fx-t-sm">10 &lt; 11 &lt; 14 &lt; 15: one link inside the other</text>
</svg>
<figcaption>Figure 2 · The two things an attester must never sign. Either pair of signatures is self-contained proof; anyone who submits it to the chain gets a small whistleblower reward, and the signer is slashed.</figcaption>
</figure>

These rules give Casper FFG its two theorems. **Accountable safety:** if two conflicting checkpoints are ever both finalized, validators holding at least a third of the stake must have broken one of the rules, and their signatures prove it. **Plausible liveness:** honest validators can always keep voting in a way that finalizes new checkpoints without breaking either rule. The first is the formal version of [[pow-pos]]'s economic finality; the second means the rules can never trap an honest validator.

### ③ LMD-GHOST: choosing the head between finalizations

Finality lags a few minutes behind the tip. In between, when two blocks compete — a late block, two proposers' views of a slot, a deliberate attack — every node needs the same answer to “which block is the head?”. Ethereum's answer is **LMD-GHOST**: *latest-message-driven, greedy heaviest observed subtree*.

- **Latest message:** only each validator's most recent head vote counts. A validator that changes its mind does not count twice.
- **Heaviest subtree:** start from the latest justified checkpoint. At every fork, step into the child whose whole subtree carries the most weight, where the weight of a block is the total effective balance of validators whose latest vote points to that block or any of its descendants. Repeat until you reach a leaf: that is the head.
- **Proposer boost:** a block that arrives on time in the current slot temporarily gets extra weight equal to 40% of one slot's committee weight. This stops an attacker from holding back votes to split honest validators between two blocks.

Note what the rule does *not* do: it does not pick the longest chain. A long branch built with few votes loses to a shorter branch that most validators have voted for. Try it:

::demo[ethereum-consensus-forkchoice]

Short reorganizations still happen, usually when a proposer publishes too late and the next proposer builds on its parent instead. They are rarely deeper than a block, and they can never reach behind the last finalized checkpoint. For applications this gives three useful levels of certainty, exposed by every node's JSON-RPC interface as block tags: `latest` (the current head, may still reorg), `safe` (in practice the latest justified checkpoint; very unlikely to change) and `finalized` (cannot change without slashing a third of the stake).

### ④ Slashing and the inactivity leak

**Slashing** punishes provable lies: the double and surround votes above, and a proposer signing two different blocks for the same slot. Since Pectra a slashed validator immediately loses \(1/4{,}096\) of its effective balance, is forced to exit, and about 18 days later pays a **correlation penalty** proportional to how much other stake was slashed around the same time: three times the slashed fraction of total stake, up to its whole balance. A lone mistake costs little; a coordinated attack by a third of the stake costs everything. [[staking-economics]] works through the numbers.

The **inactivity leak** handles the opposite problem: validators that are not lying, just absent. If the chain has not finalized for more than four epochs, every validator that fails to vote for the correct target gains 4 points of **inactivity score** per epoch, and loses a slice of its balance proportional to that score:

$$
\text{penalty}_t = \frac{b \cdot s_t}{4 \cdot 2^{24}}, \qquad s_t = 4t \;\;\Longrightarrow\;\; b(t) \approx b_0\, e^{-t^2 / 2^{25}}
$$

where \(b\) is the validator's effective balance, \(s_t\) its inactivity score after \(t\) epochs of leak, \(4\) the score bias, \(2^{24}\) the inactivity penalty quotient (Bellatrix), and \(b_0\) the balance when the leak began. Because the score grows each epoch, the penalty grows linearly and the total loss quadratically: a short outage costs almost nothing, a long one becomes severe.

> [!EXAMPLE] How long until finality comes back?
> Suppose 40% of stake goes offline and stays offline. Finality needs the online 60% to hold two-thirds, i.e. the offline stake must shrink to \(0.75\) of its size: \(0.6 / (0.6 + 0.4 \times 0.75) = 2/3\). Solving \(e^{-t^2/2^{25}} = 0.75\) gives \(t = \sqrt{2^{25} \ln(4/3)} \approx 3{,}107\) epochs \(\approx 13.8\) days. The epoch-by-epoch simulation in the demo gets there a little sooner — about 2,950 epochs, 13 days — because votes are weighed by *effective* balance, which the protocol keeps in whole ETH: it drops from 25 to 24 ETH as soon as the actual balance falls below 24.75 ETH, and 24 is exactly \(0.75 \times 32\). With half the stake offline, the offline balances must halve: \(\sqrt{2^{25} \ln 2} \approx 4{,}823\) epochs, about 21 days, which is also when a 32-ETH validator reaches the 16-ETH ejection balance and is forced out.

The leak is also how Ethereum survives a network split. Each side of a long partition keeps producing blocks, leaks the validators it cannot see, and eventually regains two-thirds on its own. Liveness is restored; if both sides get there, they finalize conflicting histories, and humans must pick one. This is a deliberate choice: the protocol prefers to become usable again and hand the rare catastrophic case to social coordination.

> [!HISTORY] A bad day that finality survived (December 4, 2025)
> The day after the Fusaka upgrade, a bug in the Prysm consensus client made nodes replay old states when validating certain attestations. Participation fell to about 75% for roughly two hours; 248 blocks were missed over 42 epochs and validators lost about 382 ETH in attestation rewards. Because 75% is above two-thirds, **finality was never lost**. The last widely reported loss of finality on mainnet dates back to May 2023. On the Holešky testnet in February 2025, a misconfiguration led to a long loss of finality with extensive inactivity leaks — one reason the Hoodi testnet was launched.

### ⑤ Randomness, lookahead and sync committees

**RANDAO.** Every block carries a `randao_reveal`: the proposer's BLS signature over the current epoch number, which only that proposer can produce and anyone can verify. The beacon state keeps a running mix, updated as \(\text{mix} \leftarrow \text{mix} \oplus H(\text{reveal})\), where \(\oplus\) is bitwise XOR and \(H\) a hash. The mix from an earlier epoch seeds the shuffle that assigns proposers and committees, so duties are known about an epoch in advance. As [[commitments]] explained, the last proposers before the seed is sampled can bias it slightly by withholding their block — one bit of influence per withheld slot, paid for with a lost block reward.

**Sync committees.** A light client ([[nodes-clients]]) cannot process 27,800 attestations per slot. So every 256 epochs (about 27.3 hours) the protocol picks a **sync committee** of 512 validators whose job is to sign every block header. A light client that knows the current committee checks one aggregate signature, typically requiring at least two-thirds of the members — 342 of 512 — and follows the chain at the cost of a few kilobytes per day. The trade-off is security: a sync committee is 512 validators, not the whole stake, and it is the backbone of wallet light clients and of many cross-chain light-client bridges ([[bridges]]).

### ⑥ Two clients, one node, and the state of play (September 2026)

Since the Merge an Ethereum node is two programs. The **consensus client** runs everything in this lesson: gossip, fork choice, attestations, finality. The **execution client** runs the EVM, holds the state and the mempool, and answers JSON-RPC. They talk through the **Engine API**: the consensus client hands over each block's execution payload with `engine_newPayload` (“is this valid?”), announces the head, safe and finalized blocks with `engine_forkchoiceUpdated`, and asks for a new payload to propose with `engine_getPayload`. [[nodes-clients]] looks at the software, and at why its diversity matters.

> [!FACT] Ethereum consensus, as of September 2026
> - **Size:** 890,865 active validators holding 43.6M ETH of effective balance, about 35.7% of supply (beacon state, September 27). The public tracker validatorqueue.com showed 43.4M ETH (35.5%) the same day — trackers count slightly differently — and the course's staking calculations use that 43.4M figure. 23,263 validators use 0x02 compounding credentials and hold 15.84M ETH, about 36% of the stake.
> - **Rules in force:** 12-second slots, 32-slot epochs, finality after two epochs, 64 committees per slot, sync committee of 512, proposer boost 40%, Electra slashing quotient 4,096.
> - **Next fork, not live:** Glamsterdam adds enshrined proposer-builder separation (EIP-7732): the beacon block carries a builder's bid, a 512-member Payload Timeliness Committee attests that the payload appeared, and attestations move to 3 seconds into the slot ([[tx-lifecycle]] explains the builders it brings into the protocol). It activates on Sepolia on October 6, 2026; mainnet is targeted for Q4 2026 with no date set.
> - **Research, not scheduled:** faster finality by “decoupling finality from block production” is aimed at a fork after Hegotá; shorter slots are drafts (EIP-7782 for 6 s, EIP-8198 “Quick Slots”); the lean-consensus effort is testing 4-second slots and hash-based signatures on devnets. Single-slot finality is not on any fork schedule ([[ethereum-roadmap]]).

## @analogy
Picture a parliament that never adjourns. Every 12 seconds one member, drawn by lot, tables a bill. A rotating thirty-second of the members stands up and says which bill they think is the latest one on the table; the Speaker simply follows wherever the most recent statements point, which keeps business moving even in chaos. That is the fork choice.

Every 6.4 minutes the Speaker calls a formal roll-call vote on the record so far. If members holding two-thirds of the seats vote to ratify it, the record is provisionally approved. When two roll calls in a row succeed, everything up to the earlier one becomes law. Repealing it would require a third of parliament to have signed two contradictory roll-call ballots — which is perjury, punished by confiscating their seats' deposits.

If too many members stay home, the roll calls fail but the tabling continues. From the fifth failed roll call on, the absentees' salaries are docked, a little at first and more every day, until the members who do show up once again hold two-thirds of the voting weight and the roll calls start passing.

Where the analogy breaks: real parliaments count heads, while Ethereum weighs votes by stake; a real Speaker can be bribed, while fork choice is a formula every node computes for itself; and no parliament votes 27,800 times every 12 seconds, compressing all those votes into a few kilobytes with signature aggregation.

## @misconceptions
- **“A block is final as soon as it appears in the chain.”** — A new block is only the current head; it can still be reorganized. It becomes final when a later checkpoint is finalized, about 13 to 19 minutes later.
- **“Every validator votes on every block.”** — Each validator votes once per epoch, in one committee of about 435 for one slot. The whole set votes over 32 slots.
- **“If a third of validators go offline, Ethereum stops.”** — Blocks keep coming; only finality pauses. The inactivity leak drains the absent validators until finality can resume.
- **“The fork-choice rule picks the longest chain.”** — LMD-GHOST picks the subtree with the most stake behind validators' latest votes, starting from the last justified checkpoint. A long, lightly voted branch loses.
- **“Twelve-point-eight minutes is the finality time for every transaction.”** — It is the best case, for a block at the start of an epoch. A transaction in the middle of an epoch waits for the next checkpoint too, so 13 to 19 minutes is typical.

## @takeaways
- Gasper = LMD-GHOST (a fork choice that always has a head) + Casper FFG (checkpoints that become final with two-thirds of the stake).
- Slots are 12 s and epochs 32 slots; every validator votes once per epoch, about 27,840 per slot in committees of about 435 (September 2026).
- A checkpoint is justified by a two-thirds link and finalized when the next checkpoint is justified: \(2 \times 32 \times 12\ \text{s} = 12.8\) minutes in the best case.
- Double votes and surround votes are slashable; that makes any conflicting finalization cost at least a third of the stake (accountable safety).
- When finality stalls, the inactivity leak drains absent validators quadratically: 40% offline means about two weeks until finality returns.
- RANDAO picks proposers and committees about an epoch ahead; 512-member sync committees let light clients follow the chain cheaply.

## @quiz
1. With 890,865 active validators, about how many of them attest in any single slot?
   - [ ] All 890,865
   - [x] About 27,800, one thirty-second of the set
   - [ ] 128, the target committee size
   - [ ] 512, the sync committee
   > Every validator attests exactly once per epoch, so each of the 32 slots gets about \(890{,}865 / 32 \approx 27{,}840\) attesters, split into 64 committees of about 435.
2. The checkpoint of epoch 100 is justified. At the end of epoch 101, validators holding 70% of the stake have voted the link 100 → 101. What changes?
   - [ ] Nothing: finality needs three justified checkpoints in a row
   - [ ] Checkpoint 101 becomes finalized
   - [x] Checkpoint 101 becomes justified, and checkpoint 100 becomes finalized
   - [ ] Both checkpoints are finalized at once
   > 70% passes the two-thirds test, so 101 is justified with 100 as its source. A justified checkpoint followed by a justified child is finalized, together with every block before it.
3. A validator signs the link 10 → 15 and, later, the link 11 → 14. What has it done?
   - [ ] Nothing wrong: the target epochs are different
   - [ ] A double vote
   - [ ] A missed attestation
   - [x] A surround vote, which is slashable
   > \(10 < 11 < 14 < 15\): the first link surrounds the second. Together the two signatures are proof that could help finalize conflicting histories, so the protocol slashes the signer.
4. From the last justified checkpoint the chain forks. Branch B has three blocks and the latest votes of 35% of the stake; branch C has two blocks and the latest votes of 65%. There is no proposer boost. Which block does LMD-GHOST choose as the head?
   - [x] The tip of branch C
   - [ ] The tip of branch B, because it is longer
   - [ ] The fork point, until one branch has two-thirds
   - [ ] Whichever block arrived first
   > GHOST compares the weight of whole subtrees, not their length. C's subtree carries 65% of the latest votes, so the walk steps into C and ends at its tip.
5. A bug takes 40% of the stake offline for several days. What happens?
   - [ ] The chain halts completely until the bug is fixed
   - [ ] The offline validators are slashed
   - [x] Blocks keep coming, but nothing is finalized; after four epochs the inactivity leak starts draining the offline validators until the online ones hold two-thirds
   - [ ] Finality continues, because 60% is more than half
   > Two-thirds is the finality threshold, not one-half. Being offline is not slashable; the leak is a gradually increasing penalty that restores finality in about two weeks with these numbers.
6. Harbor's web shop credits a player only when a deposit can no longer be reversed on Ethereum. Which block tag should it wait for?
   - [ ] `latest`
   - [ ] `pending`
   - [ ] `safe`
   - [x] `finalized`
   > `latest` can still reorg and `safe` is very unlikely to change but carries no slashing guarantee. `finalized` means reversing the deposit would require a third of all stake to be slashed.

## @further
- [Buterin et al. (2020), Combining GHOST and Casper](https://arxiv.org/abs/2003.03052) — the Gasper paper: LMD-GHOST, Casper FFG, and the proofs of safety and liveness.
- [Buterin & Griffith (2017), Casper the Friendly Finality Gadget](https://arxiv.org/abs/1710.09437) — the two slashing conditions and accountable safety.
- [Ethereum consensus specs](https://github.com/ethereum/consensus-specs) — the executable specification: configs, presets and the beacon-chain functions quoted in this lesson.
- [Upgrading Ethereum (Ben Edgington)](https://eth2book.info/) — a detailed, readable walk through the beacon chain, rewards and fork choice.
- [ethereum.org: Gasper](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/gasper/) — the official overview of how the two halves fit.
- [Prysm mainnet postmortems](https://prysm.offchainlabs.com/docs/misc/mainnet-postmortems/) — primary account of the December 2025 incident.

## @next
Validators are rewarded for all this voting and punished for failing at it. How much do they earn, why does the yield fall as more ETH is staked, and is ETH's supply growing or shrinking? [[staking-economics]] prices the whole machine.
