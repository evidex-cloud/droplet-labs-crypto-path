---
id: audits
prereqs: vulnerabilities, testing, solidity-advanced
demo: audits
---

# Audits, Formal Verification & AI Auditors

## @hook
An audit is not a stamp that says "safe". It is a few weeks of expert attention on one exact version of the code, plus tools that never get tired and proofs that cover every input, but only for the properties someone wrote down. This lesson builds Harbor's review pipeline and shows, with numbers, why a second kind of check beats a fourth checker of the same kind.

## @bridge
[[vulnerabilities]] showed the classic bug classes one at a time, and [[testing]] gave Remi unit, fuzz and invariant tests. Now Harbor's contracts have to survive people who are paid to find what Remi missed. This lesson builds Idea ③ — ownership: an audit checks that the code really enforces who may move what — and borrows Idea ② — verification: "don't trust, verify" applied to the code itself, up to machine-checked proofs.

## @intuition
Before launch, Remi has five contracts: the HBR token, the HarborBoats collection, the HarborRewards voucher contract, the HarborVault for cup fees, and the shop behind its proxy. A few hundred lines in all. Who should check them, and how?

Think of each check as a filter with holes. Remi's own tests catch the bugs Remi thought of. A **static analyzer** reads the code in seconds and flags known patterns: a call before a state write, a `tx.origin`, an unchecked return value. A **fuzzer** throws millions of random call sequences at the contracts and watches whether an **invariant** — a property that must always hold, like "the vault holds at least the sum of all balances" — ever breaks. **Formal verification** tries to *prove* such a property for every possible input. Human **auditors** read the code the way Mallory would, asking what the authors assumed and what happens when the assumption is false. After launch, a **bug bounty** pays anyone who finds what everyone else missed, and monitoring watches the live contracts.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Defense in depth: five layers of checks with holes; one bug passes through aligned holes, others are stopped">
<defs><marker id="audits-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="70" y="30" width="60" height="150" rx="6" class="fx-box2"/><rect x="190" y="30" width="60" height="150" rx="6" class="fx-box2"/><rect x="310" y="30" width="60" height="150" rx="6" class="fx-box2"/><rect x="430" y="30" width="60" height="150" rx="6" class="fx-box2"/><rect x="550" y="30" width="60" height="150" rx="6" class="fx-box2"/>
<rect x="80" y="62" width="40" height="18" rx="8" class="fx-area-hl"/><rect x="80" y="130" width="40" height="18" rx="8" class="fx-area-hl"/>
<rect x="200" y="62" width="40" height="18" rx="8" class="fx-area-hl"/><rect x="200" y="100" width="40" height="18" rx="8" class="fx-area-hl"/>
<rect x="320" y="62" width="40" height="18" rx="8" class="fx-area-hl"/><rect x="320" y="146" width="40" height="18" rx="8" class="fx-area-hl"/>
<rect x="440" y="62" width="40" height="18" rx="8" class="fx-area-hl"/><rect x="440" y="120" width="40" height="18" rx="8" class="fx-area-hl"/>
<rect x="560" y="90" width="40" height="18" rx="8" class="fx-area-hl"/>
<line x1="20" y1="71" x2="545" y2="71" class="fx-line-bad" marker-end="url(#audits-ah1)"/><text x="548" y="62" class="fx-t-bad">caught late</text>
<line x1="20" y1="109" x2="65" y2="109" class="fx-line-muted" marker-end="url(#audits-ah1)"/><text x="24" y="102" class="fx-t-sm">stopped</text>
<line x1="20" y1="139" x2="185" y2="139" class="fx-line-muted" marker-end="url(#audits-ah1)"/>
<text x="100" y="200" text-anchor="middle" class="fx-t-sm">own tests</text><text x="220" y="200" text-anchor="middle" class="fx-t-sm">static analysis</text><text x="340" y="200" text-anchor="middle" class="fx-t-sm">fuzz · proofs</text><text x="460" y="200" text-anchor="middle" class="fx-t-sm">human audit</text><text x="580" y="200" text-anchor="middle" class="fx-t-sm">bounty · monitor</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">each layer has holes; a bug gets through only where the holes line up</text>
</svg>
<figcaption>Figure 1 · Defense in depth. No layer is complete. What matters is that the holes sit in different places: a layer that fails on the same bugs as the previous one adds little.</figcaption>
</figure>

The key idea of this lesson is in that picture. Every layer misses things. Adding a layer helps only if its holes are in *different places*. Two auditors trained the same way tend to miss the same bug; an auditor plus a fuzzer plus a proof miss different ones.

> [!THINK] Three independent auditors each find a given bug with probability 0.6. What is the chance at least one of them finds it? And how much does a fourth auditor of the same kind add?
> Predict before you open the answer.
> ---
> All three miss it with probability \(0.4^3 = 0.064\), so at least one finds it with probability \(1 - 0.064 = 0.936\). A fourth adds only \(0.4^3 - 0.4^4 = 0.0384\), about four points. And that is the optimistic, independent case: real reviewers share blind spots, which ④ puts a number on.

We'll take it in six parts:

- ① The audit process, from scope freeze to fix review
- ② Machines that read and attack code: static analysis and fuzzing
- ③ Proofs: symbolic execution and formal verification
- ④ Many eyes: the arithmetic of reviewers, contests and bounties
- ⑤ AI auditors in 2026
- ⑥ Harbor's checklist and the state of play

## @mechanics

### ① The audit process, from scope freeze to fix review

An audit is a time-boxed, expert review of one version of the code. The steps look the same across firms:

1. **Scope freeze.** The team fixes a commit hash and lists the files in scope. Code outside the list, and every later commit, is not covered. A report that says "audited" without a commit hash tells you little.
2. **Documentation and threat model.** What holds value? Who is trusted and for what: the owner, the timelock, the game server's signing key, an oracle? Which external contracts are assumed honest? Many serious findings are mismatches between the docs and the code.
3. **Manual review.** Reviewers read every line, then think in attacks: for each external function, who can call it, with what arguments, in what state, and in what order with other calls. They check the bug classes of [[vulnerabilities]] and, more importantly, the business logic no tool knows about.
4. **Tool runs.** Static analysis, fuzzing and, where it pays, formal properties (② and ③).
5. **Report.** Each finding gets a severity from impact and likelihood (critical, high, medium, low, informational), a description, a proof of concept and a recommended fix.
6. **Fixes and fix review.** The team fixes; reviewers check each fix. This step is not a formality. The GMX v1 bug that cost $42M in July 2025 had been *introduced by a 2022 fix*. A fix is new code, and new code needs the same scrutiny as old code.
7. **Deploy exactly what was reviewed.** Compile the audited commit with the same compiler settings and check that the deployed bytecode matches, then verify the source on the explorer ([[deploy-token]]).

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="The audit pipeline from scope freeze to deployment and monitoring">
<defs><marker id="audits-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="100" height="44" rx="8" class="fx-hl"/><text x="60" y="40" text-anchor="middle" class="fx-t-b">scope freeze</text><text x="60" y="56" text-anchor="middle" class="fx-t-sm">commit hash</text>
<rect x="140" y="20" width="100" height="44" rx="8" class="fx-box"/><text x="190" y="40" text-anchor="middle" class="fx-t-b">threat model</text><text x="190" y="56" text-anchor="middle" class="fx-t-sm">docs · trust</text>
<rect x="270" y="20" width="100" height="44" rx="8" class="fx-box"/><text x="320" y="40" text-anchor="middle" class="fx-t-b">review + tools</text><text x="320" y="56" text-anchor="middle" class="fx-t-sm">weeks</text>
<rect x="400" y="20" width="100" height="44" rx="8" class="fx-box"/><text x="450" y="40" text-anchor="middle" class="fx-t-b">report</text><text x="450" y="56" text-anchor="middle" class="fx-t-sm">severities</text>
<rect x="530" y="20" width="140" height="44" rx="8" class="fx-bad"/><text x="600" y="40" text-anchor="middle" class="fx-t-b">fixes → fix review</text><text x="600" y="56" text-anchor="middle" class="fx-t-sm">new code, new risk</text>
<line x1="110" y1="42" x2="137" y2="42" class="fx-line" marker-end="url(#audits-ah2)"/><line x1="240" y1="42" x2="267" y2="42" class="fx-line" marker-end="url(#audits-ah2)"/><line x1="370" y1="42" x2="397" y2="42" class="fx-line" marker-end="url(#audits-ah2)"/><line x1="500" y1="42" x2="527" y2="42" class="fx-line" marker-end="url(#audits-ah2)"/>
<rect x="270" y="96" width="180" height="44" rx="8" class="fx-ok"/><text x="360" y="116" text-anchor="middle" class="fx-t-b">deploy audited bytecode</text><text x="360" y="132" text-anchor="middle" class="fx-t-sm">match + verify source</text>
<rect x="490" y="96" width="180" height="44" rx="8" class="fx-box2"/><text x="580" y="116" text-anchor="middle" class="fx-t-b">bounty + monitoring</text><text x="580" y="132" text-anchor="middle" class="fx-t-sm">after launch, forever</text>
<path d="M600,64 v16 h-240 v14" fill="none" class="fx-line" marker-end="url(#audits-ah2)"/><line x1="450" y1="118" x2="487" y2="118" class="fx-line" marker-end="url(#audits-ah2)"/>
</svg>
<figcaption>Figure 2 · The pipeline. An audit covers one commit; everything after the report (fixes, upgrades, configuration) needs its own review, and the live system needs a bounty and monitoring.</figcaption>
</figure>

> [!REMI] Harbor's scope
> Remi freezes one commit and lists five contracts for review. HBR itself is short and immutable, so reviewers focus on its roles and the permit. HarborBoats gets the `_safeMint` ordering question from [[vulnerabilities]], HarborRewards the voucher digest, HarborVault the withdrawal order, and the shop its upgrade path and storage layout. Out of scope, and written down as such: the game server's signing infrastructure, the web front end and the admin keys. Those are real risks; they get their own plan in [[opsec]].

### ② Machines that read and attack code: static analysis and fuzzing

**Static analysis** examines code without running it. Slither, the most widely used open-source analyzer for Solidity, compiles the project, converts it to an intermediate representation and runs detectors over it: an external call followed by a state write (possible reentrancy), `tx.origin` used for authorization, an ignored return value of a low-level call or an ERC-20 `transfer`, a state variable that shadows another, a function that sends ETH to an arbitrary address. It finishes in seconds, so it belongs in continuous integration and runs on every commit. Its weakness is the mirror of its strength: it knows patterns, not intentions. It reports false positives (a call-then-write that is harmless because the callee is trusted) and it cannot know that "the shop's price must never be zero" is a rule of Harbor's business.

**Fuzzing and invariant testing** run the code with generated inputs. [[testing]] introduced Foundry's fuzz and invariant tests; Echidna and Medusa are dedicated fuzzers built for the same job. The idea is to state what must always be true and let the machine look for a counterexample:

```solidity
// fragment: invariant tests for HarborVault and HBR (forge-std)
function invariant_vaultSolvent() public view {
    assertGe(address(vault).balance, handler.sumOfBalances());
}
function invariant_supplyConserved() public view {
    assertEq(handler.sumOfHolderBalances(), hbr.totalSupply());
}
```

A handler contract calls `deposit` and `withdraw` in random orders, with random amounts, from random actors, including an actor whose `receive()` calls back. Against HarborVault v0 the solvency invariant breaks within a few calls; against v1 it holds for millions. Good fuzzers are **coverage-guided**: they keep inputs that reach new branches and mutate those, so they reach deep states that pure random inputs almost never hit. They still only check what you asserted. A fuzzer will never complain that the reward per quest is ten times too high unless an invariant says what "too high" means.

### ③ Proofs: symbolic execution and formal verification

A fuzzer tries many inputs; a **formal verification** tool reasons about all of them at once. The property usually takes the shape of an *inductive invariant* over the state transition function you met in [[accounts-state]]:

$$
I(\sigma) \;\wedge\; \sigma' = \Upsilon(\sigma, T) \;\Rightarrow\; I(\sigma') \qquad \text{for every } \sigma \text{ and } T
$$

where \(\sigma\) is the contract's state before a transaction, \(T\) any transaction (any caller, any function, any arguments), \(\Upsilon\) the state transition function (the EVM running the code), \(\sigma'\) the state after, and \(I\) the invariant, for example "vault ETH \(\ge\) sum of all balances". If \(I\) holds at deployment and the implication holds for every \(\sigma\) and \(T\), then by induction it holds forever.

> [!EXAMPLE] One proof that fails, one that passes
> Take \(I(\sigma)\): \(\text{balance}(\text{vault}) \ge \sum_a \text{balanceOf}[a]\). Start from \(\sigma\) with 11 ETH in the vault and \(\sum_a \text{balanceOf}[a] = 11\) ETH, so \(I\) holds. For v0, the tool finds a transaction \(T\) (a withdraw by a contract that re-enters) after which the vault holds 0 ETH while the records still sum to 10 ETH: \(0 \ge 10\) is false, so the implication fails, and the tool prints that trace as a counterexample. For v1 every path through `withdraw` first subtracts \(d\) from the records and then pays at most \(d\), so \(\text{balance} - d \ge \sum - d\) whenever \(\text{balance} \ge \sum\): the implication holds for all \(\sigma\) and \(T\).

The tools differ in how they search. **Symbolic execution** (Halmos, which reuses Foundry-style tests; hevm) runs the code on symbols instead of numbers and hands each path's conditions to an SMT solver, which either finds concrete inputs that break an assertion or shows none exist, within bounds such as loop unrolling depth. **Rule-based provers** such as the Certora Prover check properties written in a specification language against the compiled bytecode. The Solidity compiler itself ships an **SMTChecker** that can prove simple assertions, overflow freedom and similar properties.

What does "formally verified" mean, then? *The code satisfies these properties, under these assumptions.* Three gaps remain:

- **The spec can be wrong or incomplete.** A proof that the vault is solvent says nothing about who may call `setServer`.
- **The tools and the compiler are trusted.** The Curve/Vyper loss of July 2023 came from a compiler that miscompiled reentrancy locks; a proof about the source would not have seen it.
- **The environment is modeled, not verified.** Admin keys, oracles, bridges and front ends sit outside the proof. Bybit (2025, about $1.44–1.5B) and, according to rekt.news, KelpDAO (2026, about $290M) lost their money through exactly those parts ([[hack-casebook]]).

Zero-knowledge systems show the same limits: in 2026 a JALR bug in the SP1 zkVM (v6.0.2) was caught by compliance tests and fixed in v6.1.0 (May 20, 2026), and a soundness bug in Aztec's Alpha V5 proving system was found on July 27, 2026. Heavy review and partial formal verification reduce risk; they do not make it zero ([[zkvms]]).

### ④ Many eyes: the arithmetic of reviewers, contests and bounties

If reviewers found bugs independently, adding reviewers would quickly push the miss rate to zero:

$$
P_{\text{found}} = 1 - \prod_{i=1}^{m} (1 - p_i)
$$

where \(m\) is the number of independent reviewers or methods and \(p_i\) the probability that reviewer \(i\) finds a given bug. Three reviewers at \(p = 0.6\) give \(1 - 0.4^3 = 0.936\); four give \(1 - 0.4^4 = 0.974\).

Real reviewers are not independent. People with the same training, reading the same code with the same checklist, share **blind spots**. A simple model: a fraction \(s\) of bugs is invisible to everyone using a given method, and the rest are found independently:

$$
P_{\text{found}} = (1 - s)\left(1 - \prod_{i=1}^{m} (1 - p_i)\right)
$$

where \(s\) is the shared blind-spot fraction for that method.

> [!EXAMPLE] A fourth auditor or a fuzzing campaign?
> Human review with \(s = 0.2\) and three auditors at \(p = 0.6\): \(0.8 \times 0.936 = 0.749\). A fourth auditor of the same kind: \(0.8 \times 0.974 = 0.779\), plus 3 points. An invariant fuzzing campaign that halves the blind spot (\(s = 0.1\), because it attacks exactly the deep state sequences humans miss) with the same three auditors: \(0.9 \times 0.936 = 0.842\), plus 9 points. **Diversity of methods beats headcount.** The numbers are illustrative; the shape is the point.

::demo[audits-detect]

**Competitive audits** apply the formula at scale. On platforms such as Code4rena, Sherlock and Cantina, many independent reviewers study the same frozen code for a fixed period, and a prize pool is split among valid findings, with duplicates sharing a finding's reward. More eyes with more varied backgrounds lower \(s\); the price is a flood of low-quality submissions for the team to judge.

**Bug bounties** keep paying after launch, often through platforms such as Immunefi. They exist because the other layers have holes, and because every whitehat who finds a bug faces a choice. A rational finder discloses when the bounty beats the expected value of exploiting:

$$
B \;\ge\; (1 - \pi)\,\lambda\,V
$$

where \(B\) is the bounty, \(V\) the value at risk, \(\lambda\) the fraction an attacker could actually extract and keep (after slippage, freezes and laundering costs), and \(\pi\) the probability that the attacker is identified, frozen or forced to return the funds. Most finders are honest and would disclose for far less; the inequality matters for the one who is not.

> [!EXAMPLE] Sizing Harbor's bounty
> Suppose a bug could drain the HBR/USDC launch pool: 100,000 USDC plus 5,000,000 HBR at the $0.02 spot price, so \(V = \$100{,}000 + 5{,}000{,}000 \times \$0.02 = \$200{,}000\). With \(\lambda = 0.5\) and \(\pi = 0.3\) (illustrative): \(B \ge 0.7 \times 0.5 \times \$200{,}000 = \$70{,}000\). A $10,000 cap would be out of line with the value at risk. After the fact, protocols often negotiate: GMX v1 got about $37M back in exchange for a $5M bounty, roughly \(5/42 \approx 12\%\) of the loss.

::demo[audits-bounty]

### ⑤ AI auditors in 2026

Large language models now read code well enough to take part in reviews, and 2026 produced concrete evidence of both sides of that.

> [!FACT] AI-assisted review, as of September 2026
> - **Zcash, May 2026.** On May 29, 2026 Taylor Hornby, working for Shielded Labs, found a soundness bug in Zcash's Orchard circuit that could have allowed undetectable counterfeit ZEC; Shielded Labs says the find came from an AI-assisted review using Anthropic's Opus 4.8. The bug had existed since May 2022. An emergency soft fork disabled Orchard, and NU6.2 re-enabled it with a corrected circuit on June 3, 2026. Whether it was ever exploited "cannot be proven". AI-assisted auditing also produced a wave of other Zcash node fixes in 2026 (ZIP 256). See [[zcash]].
> - **zkSync, September 2026.** Announcing the retirement of its EraVM execution environment on September 4, 2026, Matter Labs cited the risk of AI-driven exploits among its reasons.
> - **Proofs.** The Ethereum Foundation's "better.codes" challenge (August 20, 2026) has AI agents submit machine-checked Lean proofs.

What AI reviewers tend to do well follows from how they work: they read a whole codebase quickly, recognize known bug classes across files, compare documentation against code, and draft tests and invariants a human can run. What they miss, or invent, follows too: they can report plausible findings that are false, miss novel economic attacks that need a model of markets and incentives, and know nothing about configuration and keys outside the repository unless told. A workable rule for Harbor: an AI reviewer runs as a first pass on every pull request, and **a finding counts only when it arrives with a failing test or a concrete execution trace**. Humans triage, decide and own the result.

The same tools serve attackers. When scanning deployed code for known patterns becomes cheap, the time between a vulnerable deployment and its exploitation shrinks. That argues for doing the AI pass *before* deployment, and for the fast detection and pause powers of [[opsec]].

### ⑥ Harbor's checklist and the state of play

| Stage | What Remi does | Why |
|---|---|---|
| before the audit | tests at ≥ 90% line coverage, invariant suites for solvency and supply, a Slither run with every finding fixed or explained, docs and a threat model | auditors' time goes to hard problems, not to bugs a tool finds |
| during | scope freeze on one commit, a channel for questions, no new features | findings apply to the code that ships |
| fixes | one fix per finding, each reviewed; re-run all tools | fixes are new code (GMX's 2025 bug came from a 2022 fix) |
| deployment | compile the audited commit, compare bytecode, verify source | "audited" must mean *this* bytecode |
| after launch | a bounty sized to value at risk, monitoring and a pause role, re-review of every upgrade | the other layers have holes |

> [!FACT] Tooling and track record, as of September 2026
> Foundry's latest stable release is v1.8.3 (September 15, 2026); Hardhat 3 is at 3.18.0 on npm; Solidity 0.8.37 (September 10, 2026) is the latest compiler; OpenZeppelin Contracts 5.6.1 was npm `latest` on September 27, 2026 (5.7.0 is on GitHub and the `dev` tag). Reviewed protocols still lost money in 2025 to code bugs (GMX v1, Cetus, Balancer v2), but the largest losses of 2025–26 came from keys, front ends and configuration, which no code audit covers.

"Audited" is a statement about a process on one commit. It is worth a lot, and it is not a guarantee. The right question to ask a project is not "were you audited?" but "which commit, by whom, what did they find, what did you fix, and what is outside the scope?".

## @analogy
Buying a house, you hire an inspector. The inspector walks through the house as it stands on one day, with a checklist and years of experience, and writes a report: the roof is fine, the wiring in the kitchen is not, a crack in the basement needs watching. That report is valuable, and everyone understands its limits. It covers this house, on this day. If the owner rebuilds the kitchen next month, the report says nothing about the new wiring. If the inspector never went into the attic, nothing in the report is about the attic. And the report does not cover the neighborhood, the locks or who has copies of the keys.

The other layers have household equivalents too. A smoke detector is monitoring: it cannot prevent a fire, but it shortens the time to react. A structural engineer's calculation is formal verification: a proof that the beams carry the load, as long as the load is what the plans say it is. A reward for anyone who reports a weakness in the building is a bug bounty. Two inspectors from the same school walk the same route and miss the same corner; an inspector plus an engineer plus a smoke detector fail in different ways.

Where the analogy breaks: a house's burglars have to come to the house, one at a time, and the neighbors may notice. A contract's code is public, so every attacker in the world can study it at leisure, rehearse on a copy, and strike in a single transaction. That is why audits for contracts are deeper than house inspections, why the bounty must be large enough to compete with theft, and why monitoring must react in minutes, not days.

## @misconceptions
- **“Audited means safe.”** — An audit reviews one commit, within a scope, for a limited time. Code changed afterwards, code outside the scope, keys, configuration and front ends are not covered, and reviewed protocols still lose money.
- **“Formally verified means bug-free.”** — A proof covers the properties that were written down, under the assumptions made. A wrong or missing property, a compiler bug or an unmodeled external system remains possible.
- **“More auditors of the same kind always help a lot.”** — Reviewers who share training and tools share blind spots, so each extra one adds less. A different method (fuzzing, a proof, a contest) usually adds more.
- **“Static analyzers and AI reviewers make human auditors obsolete.”** — Tools are fast and tireless on known patterns; they produce false positives and cannot judge business intent or new economic attacks. Humans decide which findings are real.
- **“A small bounty is fine, because honest researchers do not need money.”** — Most are honest, but the bounty is sized for the one who is not: it has to compete with what exploiting the bug would pay, \(B \ge (1 - \pi)\lambda V\).

## @takeaways
- An audit is a time-boxed expert review of one frozen commit; its value depends on scope, fix review, and deploying exactly the reviewed bytecode.
- Static analysis catches known patterns in seconds, fuzzing searches for invariant violations, and formal verification proves properties for all inputs, each within its own assumptions.
- Detection with independent reviewers is \(1 - \prod_i (1 - p_i)\), but shared blind spots cap it; adding a different method beats adding more of the same.
- Bounties must compete with theft: \(B \ge (1 - \pi)\lambda V\); after launch they are the layer that stays on.
- AI reviewers in 2026 find real bugs (Zcash's Orchard flaw) and invent false ones; accept a finding only with a failing test, and assume attackers have the same tools.

## @quiz
1. Three auditors independently find a given bug with probability 0.6 each. What is the probability that at least one of them finds it?
   - [ ] 0.6
   - [ ] 1.0, because \(3 \times 0.6 \ge 1\)
   - [x] 0.936
   - [ ] 0.216
   > All three miss with probability \(0.4^3 = 0.064\), so at least one finds it with \(1 - 0.064 = 0.936\). Probabilities of "at least one" never add up linearly, and 0.216 is the chance that all three find it.
2. A prover shows that "vault ETH ≥ sum of all balances" holds for every transaction on HarborVault v1. What does that proof NOT tell you?
   - [x] That the admin keys, the front end and the compiler that built the deployed bytecode are safe
   - [ ] That a reentrant withdrawal cannot make the vault insolvent
   - [ ] That no sequence of deposits and withdrawals breaks solvency
   - [ ] That the invariant holds after any number of transactions, if it held at deployment
   > The proof covers the code and the property, by induction over all transactions. Keys, front ends, configuration and the toolchain are assumptions outside the proof, which is exactly where Bybit, KelpDAO and the Curve/Vyper incident failed.
3. Why does an invariant fuzzing campaign often add more than a fourth auditor from the same team?
   - [ ] Because fuzzers are always more accurate than people
   - [ ] Because a fourth auditor makes the other three less careful
   - [ ] Because fuzzing proves the absence of bugs
   - [x] Because same-kind reviewers share blind spots, and a different method attacks the bugs they all miss
   > In the blind-spot model, \(P = (1 - s)(1 - \prod_i(1 - p_i))\): more of the same only raises the second factor, which is already near 1. A different method lowers \(s\), the fraction nobody in the first group can see.
4. GMX v1's July 2025 exploit came from a bug introduced by a 2022 fix. Which practice does that argue for most directly?
   - [ ] Never fixing audited code, so that the audit stays valid
   - [x] Reviewing every fix and upgrade with the same care as the original code
   - [ ] Replacing audits with a larger bug bounty
   - [ ] Keeping the fix secret so attackers cannot study it
   > A fix is new code with new failure modes. Fix review, re-running the tools and re-auditing upgrades close the gap between "audited once" and "safe now"; freezing buggy code or hiding fixes does not.
5. An AI reviewer reports 40 findings on HarborRewards. What is a sound way to handle them?
   - [ ] Fix all 40, because an AI would not report something that is not there
   - [ ] Ignore them, because AI findings are mostly noise
   - [x] Triage them and accept a finding only when it comes with a failing test or a concrete trace
   - [ ] Forward them to the auditors instead of the real audit
   > AI reviewers find real bugs and also produce plausible false ones. Requiring a reproducible test or trace turns each claim into evidence, keeps humans deciding, and lets the useful findings improve the test suite.

## @further
- [Slither, the Solidity static analyzer (GitHub)](https://github.com/crytic/slither) — its detector list is a compact catalog of known bug patterns.
- [Foundry documentation](https://getfoundry.sh/) — fuzz and invariant testing with handlers, as used in this lesson.
- [Halmos: symbolic testing for EVM smart contracts (GitHub)](https://github.com/a16z/halmos) — formal checks written as ordinary Foundry-style tests.
- [Solidity docs: SMTChecker and formal verification](https://docs.soliditylang.org/en/latest/smtchecker.html) — what the compiler can prove on its own, and its limits.
- [Shielded Labs: the Orchard counterfeiting vulnerability](https://shieldedlabs.net/the-orchard-counterfeiting-vulnerability/) — an AI-assisted review that found a soundness bug in production cryptography.
- [ZIP 257 (Zcash improvement proposal)](https://zips.z.cash/zip-0257) — the network's response to that bug.
- [rekt.news: GMX](https://rekt.news/gmx-rekt/) — a 2025 exploit of a bug introduced by an earlier fix.

## @next
Harbor's code is now reviewed, tested and partly proven. But the largest thefts of 2025 and 2026 did not break any code: they stole keys, tricked signers and poisoned a front end. Who holds Harbor's admin keys, how many must agree, and how long must everyone wait before a change takes effect? [[opsec]] designs the setup.
