---
id: threat-model
prereqs: choosing-a-chain, design-method, hack-casebook, opsec, defi-attacks, mev, governance
demo: threat-model
---

# Threat Modeling: How Your dApp Gets Attacked

## @hook
Mallory doesn't attack the strongest part of Harbor. Mallory attacks the cheapest. A threat model is how you find that cheapest path before Mallory does, and the 2024–2026 casebook says it is usually a key, a person or a setting, not the math.

## @bridge
[[design-method]] listed who holds which power over Harbor, and [[choosing-a-chain]] settled its widest trust boundary. [[hack-casebook]] and [[opsec]] showed how such boundaries break in real life. Now we attack our own design on purpose, before launch. This lesson builds Idea ③ — ownership: who can move what, and under which conditions? — and leans on Idea ④, because a rational attacker follows incentives like everyone else.

## @intuition
Remi asks a friend who reviews smart contracts for a living: "Here is Harbor. How would you rob it?" The friend does not open the Solidity first. The friend asks three questions. **What is worth taking?** **How do you get in?** **Who would try, and with how much money and patience?**

Then the friend draws a tree for each goal. The goal sits at the top: "drain the treasury". Below it go the ways to reach it, and below those the steps each way needs, until every leaf is one concrete thing an attacker could do and pay for: steal a signer's key, buy 4,000,000 HBR before a vote's snapshot, find a bug. That drawing is an **attack tree**. Two rules turn it into a price:

- An **OR** node ("any one of these works") costs as much as its **cheapest** child.
- An **AND** node ("all of these are needed") costs the **sum** of its children.

The root's price is the **cheapest attack path**: the cheapest way, among everything you thought of, to reach the goal. Here is the tree for Harbor's treasury, with Harbor's defenses in place:

<figure>
<svg viewBox="0 0 680 318" role="img" aria-label="Harbor's attack tree for draining the treasury, with the cheapest path highlighted">
<rect x="220" y="8" width="240" height="44" rx="8" class="fx-bad"/><text x="340" y="27" text-anchor="middle" class="fx-t-b">Drain the treasury (≈ $227,000)</text><text x="340" y="44" text-anchor="middle" class="fx-t-sm">OR · cheapest: $230,000</text>
<line x1="340" y1="52" x2="90" y2="92" class="fx-line-hl"/><line x1="340" y1="52" x2="260" y2="92" class="fx-line-muted"/><line x1="340" y1="52" x2="430" y2="92" class="fx-line-muted"/><line x1="340" y1="52" x2="595" y2="92" class="fx-line-muted"/>
<rect x="10" y="92" width="160" height="48" rx="8" class="fx-hl"/><text x="90" y="112" text-anchor="middle" class="fx-t-b">A · win a bad vote</text><text x="90" y="130" text-anchor="middle" class="fx-t-sm">AND · $230,000</text>
<rect x="180" y="92" width="160" height="48" rx="8" class="fx-box2"/><text x="260" y="112" text-anchor="middle" class="fx-t-b">B · seize the Safe</text><text x="260" y="130" text-anchor="middle" class="fx-t-sm">∞ · Safe can't move it</text>
<rect x="350" y="92" width="160" height="48" rx="8" class="fx-box"/><text x="430" y="112" text-anchor="middle" class="fx-t-b">C · exploit a bug</text><text x="430" y="130" text-anchor="middle" class="fx-t-sm">$250,000 (assumed)</text>
<rect x="520" y="92" width="150" height="48" rx="8" class="fx-box"/><text x="595" y="112" text-anchor="middle" class="fx-t-b">D · corrupt Base</text><text x="595" y="130" text-anchor="middle" class="fx-t-sm">council: not priced</text>
<line x1="90" y1="140" x2="85" y2="180" class="fx-line-hl"/><line x1="90" y1="140" x2="255" y2="180" class="fx-line-hl"/>
<rect x="10" y="180" width="150" height="48" rx="8" class="fx-hl"/><text x="85" y="200" text-anchor="middle" class="fx-t-b">A1 · ≥ 4M votes</text><text x="85" y="218" text-anchor="middle" class="fx-t-sm">OR · $80,000</text>
<rect x="170" y="180" width="170" height="48" rx="8" class="fx-hl"/><text x="255" y="200" text-anchor="middle" class="fx-t-b">A2 · beat guardian</text><text x="255" y="218" text-anchor="middle" class="fx-t-sm">+ 2-day timelock · $150,000</text>
<line x1="85" y1="228" x2="60" y2="262" class="fx-line-muted"/><line x1="85" y1="228" x2="175" y2="262" class="fx-line-muted"/><line x1="85" y1="228" x2="290" y2="262" class="fx-line-hl"/>
<rect x="10" y="262" width="100" height="46" rx="8" class="fx-box2"/><text x="60" y="281" text-anchor="middle" class="fx-t">flash loan</text><text x="60" y="298" text-anchor="middle" class="fx-t-sm">∞ (snapshot)</text>
<rect x="120" y="262" width="110" height="46" rx="8" class="fx-box"/><text x="175" y="281" text-anchor="middle" class="fx-t">buy 4M HBR</text><text x="175" y="298" text-anchor="middle" class="fx-t-sm">$401,204</text>
<rect x="240" y="262" width="100" height="46" rx="8" class="fx-hl"/><text x="290" y="281" text-anchor="middle" class="fx-t">rent votes</text><text x="290" y="298" text-anchor="middle" class="fx-t-sm">$80,000</text>
<text x="370" y="186" class="fx-t-sm">OR node = cheapest child</text>
<text x="370" y="204" class="fx-t-sm">AND node = sum of children</text>
<text x="370" y="222" class="fx-t-hl">highlighted = cheapest path</text>
<text x="370" y="250" class="fx-t-sm">$401,204 is computed by the engine;</text>
<text x="370" y="266" class="fx-t-sm">the other costs are Harbor's estimates</text>
<text x="370" y="296" class="fx-t-b">$230,000 ≥ $227,000: the attack barely fails</text>
</svg>
<figcaption>Figure 1 · Harbor's attack tree for the treasury, with defenses on. Snapshot voting makes the flash-loan leaf impossible; handing the treasury to the DAO removes the Safe as a way in; the guardian and the public timelock add $150,000 of cost to any bad vote. What is left costs about as much as the prize, which is a thin margin, not a comfortable one.</figcaption>
</figure>

The tree also shows where effort pays. Making the audit twice as thorough changes nothing on the cheapest path, because branch C is already dearer than A. Making the guardian harder to get past, or vote-renting more expensive, does.

Mallory wears six hats in this course, and each one reads Harbor differently: the **phisher** after players' signatures, the **MEV searcher** after their swaps, the **oracle manipulator** after anything priced from the thin pool, the **governance attacker** after the treasury, the **insider** with a key or a deploy right, and the **state-level actor** with months of patience and a team.

> [!THINK] HBR is immutable and audited, and the treasury sits behind a 10-day vote with a guardian. If you were Mallory and wanted money from Harbor's players rather than its treasury, where would you look first?
> Predict before you open the answer.
> ---
> At the pipes around the contracts. Harbor's website decides what signing prompts players see, so a hijacked domain, a poisoned JavaScript package or a stolen hosting account can put a drainer in front of thousands of players without touching a single audited line. That was the shape of Bybit's loss in 2025: the Safe contracts were fine, the interface was not. **Audits price one branch of the tree; attackers shop across all of them.**

> [!REMI] Six steps on one page
> Remi adopts the friend's method as a checklist that sits next to the design canvas: list the **assets**, list the **entry points**, name the **adversaries**, draw an **attack tree** per asset, write the **mitigations** and, last, the **residual risk** Harbor knowingly accepts. The first pass takes one afternoon. It finds that the cheapest way to hurt players runs through the website, not the chain.

We'll take it in six parts:

- ① Assets and entry points
- ② Adversaries: Mallory's six hats, and the rational-attacker test
- ③ Attack trees: pricing the cheapest path
- ④ Risk = likelihood × impact: the risk register
- ⑤ Mitigations and defense in depth
- ⑥ Monitoring, incident response and the state of play (2026)

## @mechanics

### ① Assets and entry points

Start from the design canvas's asset list ([[design-method]]) and add, for each asset, every way in. An **entry point** is any place where input from outside can change what happens to the asset: a function anyone can call, a signature someone can be tricked into giving, a key, a setting, a server, a person.

| Asset (illustrative value) | Lives in | Entry points |
|---|---|---|
| DAO treasury (≈ $227,000) | Governor + Timelock | proposals and votes, the guardian, strategies the treasury uses (T-bill fund, lending market), oracle feeding the loan |
| Launch pool ($200,000) | pool contract; LP tokens DAO-owned, locked to month 48 | swaps (MEV), anyone reading its price |
| HBR supply (100,000,000) | non-upgradeable token on Base, admin renounced; in phase 2 a lockbox on Base and a Token-2022 mint on Solana | bridge verifiers and their settings |
| Players' holdings (10M airdropped HBR ≈ $200,000, USDC, boats) | players' smart accounts | signatures through Harbor's site or look-alike sites, address poisoning, delegation prompts |
| Shop float (≤ 50,000 USDC) | UUPS proxy | the 3-of-5 admin Safe, the shop's functions |
| Harbor Cup market (≈ $1,211) | resolution process | game servers, the challenge window |
| Harbourmaster's budget (≤ $140 worst case) | the agent's smart account, session key `cast("harbourmaster")` | prompt injection through data it reads, a stolen session key; capped by $0.05 per payment, $20 a day, a 7-day key and 150 USDC a week ([[ai-x-crypto]]) |
| Uptime and reputation | Base, RPC, website, servers | outages, DNS, denial of service |

Two entry points appear on almost every row and are easy to forget: **the front end** (domain, hosting, dependencies, build pipeline), which controls what players are asked to sign, and **people** (fake job offers, fake support accounts, a signer's laptop), who control keys. Chainalysis attributed 43.8% of 2024's stolen value to private-key compromises, and in 2025 North Korean groups took $2.02B, 76% of all service compromises: the entry points that matter most are rarely in the audit scope.

### ② Adversaries: Mallory's six hats, and the rational-attacker test

| Hat | Goal | Capability and budget | What it costs Harbor's users (engine numbers where possible) |
|---|---|---|---|
| Phisher | drain wallets at scale | drainer kits, look-alike sites, poisoned addresses | drainers took $494M in 2024 and $83.85M in 2025; Permit signatures were 56.7% of large 2024 cases |
| MEV searcher | profit from swaps | bots, private order flow | at 0.5% slippage a 10,000 USDC buy loses at most $50 (the sandwich nets $53.06) |
| Oracle manipulator | borrow against a faked price | flash loans | doubling the HBR pool price takes 41,483.60 USDC of capital; the round trip loses only $175.97 |
| Governance attacker | move the treasury | capital, bribes, low turnout | buying the 4,000,000-HBR quorum costs $401,203.61 and pushes the price about 25× |
| Insider | anything a role allows | a key, a deploy right, a password | Drift's 2-of-5 admin with zero timelock lost $285.26M in April 2026 |
| State-level actor | large, liquid prizes | months of social engineering, supply-chain attacks | Bybit (about $1.44–1.5B, 2025) and Drift (six-month campaign, 2026) |

Most attackers are rational: they attack when the expected profit is positive.

$$
\E[\Pi] = (1 - q)\,V - C
$$

where \(V\) is the value the attack extracts, \(C\) what it costs to mount (keys stolen, capital locked, bribes paid), and \(q\) the probability that the attack is caught and stopped in time: a timelock someone reads, a guardian who cancels, a monitor that pages. A defense can work on any of the three terms.

> [!EXAMPLE] The shop's admin key, three ways
> The shop holds up to \(V = \$50{,}000\). Assume, as Harbor does, that stealing one independent signer's key costs \(\$20{,}000\).
>
> **One EOA, no delay:** \(C = \$20{,}000\), \(q = 0\): \(\E[\Pi] = 50{,}000 - 20{,}000 = +\$30{,}000\). The attack pays.
>
> **3-of-5 Safe, no delay, some monitoring (\(q = 0.1\)):** \(\E[\Pi] = 0.9 \times 50{,}000 - 60{,}000 = -\$15{,}000\).
>
> **3-of-5 Safe + 48-hour timelock that alerts every signer (\(q = 0.9\)):** \(\E[\Pi] = 0.1 \times 50{,}000 - 60{,}000 = -\$55{,}000\).
>
> The engine's `cheatEV(gain, penalty, pDetect)` in `_eth.js` computes the related case where the cost is lost only if the attacker is caught: `cheatEV(50000, 60000, 0.9)` \(= 0.1 \times 50{,}000 - 0.9 \times 60{,}000 = -\$49{,}000\).

Two caveats keep this honest. State-level groups spread their costs over many targets, so the \(C\) they pay for *your* project can be tiny: the same fake-job-offer kit works on a hundred teams. And some attackers are not after money at all: a griefer who halts your shop on launch day has \(V\) in a different currency. For those, lower the impact rather than count on deterrence.

### ③ Attack trees: pricing the cheapest path

Formally, with \(c_k\) the cost of child \(k\):

$$
c(\text{OR}) = \min_k c_k, \qquad c(\text{AND}) = \sum_k c_k
$$

and, if you work with probabilities of success \(p_k\) instead of costs and the children fail independently,

$$
p(\text{OR}) = 1 - \prod_k (1 - p_k), \qquad p(\text{AND}) = \prod_k p_k
$$

Costs are easier to argue about than probabilities, and they line up with the rational-attacker test: the attack is worth trying when \((1 - q)V\) exceeds the root's cost.

**The treasury tree, in Remi's first draft.** No snapshot voting (Beanstalk-style), the treasury still in the studio's Safe with no timelock, nothing audited. Branch A: a flash-loaned vote costs only the loan fee, say \(\$2{,}000\) (assumed), and nothing stands between the vote and execution. Branch B: \(3 \times \$20{,}000 = \$60{,}000\) for three independent keys, or a single \(\$20{,}000\) breach if the signers share one laptop or interface. Branch C: an unaudited bug, \(\$50{,}000\) (assumed). Cheapest: **$2,000** against a $227,000 prize.

**The same tree, as designed** (Figure 1). Snapshot voting (`ERC20Votes`) makes the flash-loan leaf infinite; the treasury's handover to the DAO makes branch B infinite, because the Safe keeps only cancel and pause rights; the guardian plus a public 2-day timelock adds an AND leaf of \(\$150{,}000\) (assumed); the audit and invariant tests raise C to \(\$250{,}000\) (assumed). Now

$$
c(\text{root}) = \min\big(\underbrace{80{,}000 + 150{,}000}_{\text{A}},\ \infty,\ \underbrace{250{,}000}_{\text{C}},\ \text{D}\big) = \$230{,}000
$$

where A's \(\$80{,}000\) is the cheaper of buying 4,000,000 HBR ($401,203.61, computed by the engine) and renting delegated votes (assumed). The cheapest path now costs slightly more than the treasury holds, even before multiplying by \(1 - q\). Thin, but the direction is right, and the tree tells Remi exactly which leaves to strengthen next: vote renting and the guardian.

Notice what the tree added to [[design-method]]'s register. There, the DAO's margin of 1.77 priced only *buying* the quorum. Renting delegated votes is a cheaper way in, and it only appeared once the attacker's options were drawn as a tree. That is the loop from step 8 back to step 3 at work.

The main demo at the end of the lesson lets you edit every leaf, switch each defense on and off, and watch the cheapest path move across three trees: the treasury, HBR's supply on Solana, and the players' wallets.

### ④ Risk = likelihood × impact: the risk register

Attack trees price single goals. To decide what to fix first across everything, rank threats on two scales:

$$
R = L \times I
$$

where \(L\) is the likelihood over the next year and \(I\) the impact if it happens, each scored from 1 (rare, minor) to 5 (almost certain, severe), so \(R\) runs from 1 to 25. When you have dollar numbers, the same idea reads \(\E[\text{loss}] = p \times \text{impact}\). Scores are judgments; their job is to force an order and a conversation.

| # | Threat | L | I | R | Mitigation | Residual L × I |
|---|---|---|---|---|---|---|
| 1 | contract bug (shop, airdrop, Boats, Governor) | 3 | 5 | 15 | audits, invariant tests, bounty | 2 × 4 = 8 |
| 2 | front end, DNS or package hijack | 3 | 4 | 12 | IPFS + ENS, signed builds, pinned dependencies | 2 × 3 = 6 |
| 3 | players phished (Permit, 7702 batches, poisoning) | 5 | 2 | 10 | passkey limits, exact approvals, readable prompts | 4 × 1 = 4 |
| 4 | governance capture | 2 | 5 | 10 | snapshot, timelock, guardian | 1 × 4 = 4 |
| 5 | forged bridge mint (phase 2) | 2 | 5 | 10 | 2 required + 2 of 3 verifiers, rate limit | 1 × 2 = 2 |
| 6 | HBR pool read as an oracle elsewhere | 3 | 3 | 9 | never read spot; ask markets not to list HBR | 2 × 2 = 4 |
| 7 | admin Safe compromise | 2 | 3 | 6 | hardware signers, 48 h timelock, alerts | 1 × 2 = 2 |
| 8 | Base outage or censorship | 3 | 2 | 6 | accepted; UI shows "delayed" | 3 × 2 = 6 |
| 9 | sandwiches on player swaps | 5 | 1 | 5 | 0.5% default slippage | 5 × 1 = 5 |
| 10 | Circle freezes a Harbor address | 1 | 4 | 4 | accepted and documented | 1 × 4 = 4 |

The last column is the **residual risk**: what is left after the mitigation, and what Harbor knowingly accepts. Writing it down matters as much as the fixes. After this pass, the top three residuals are a contract bug (8), the front end (6) and Base's outages (6). The first two are Harbor's to keep working on; the third was accepted in [[choosing-a-chain]].

### ⑤ Mitigations and defense in depth

Each hat has its standard defenses, most of them taught earlier in the course:

- **Phisher.** Passkey smart accounts with daily spending limits ([[account-abstraction]]); the shop asks for exact-amount approvals only; prompts are readable EIP-712; a published list of Harbor's official addresses so nobody copies an address from their history.
- **MEV searcher.** A 0.5% default slippage; a private RPC wherever a public mempool exists ([[mev]]).
- **Oracle manipulator.** No Harbor contract reads the pool's spot price; the DAO's loan uses a median-of-sources ETH/USD feed ([[oracles]], [[defi-attacks]]).
- **Governance attacker.** Snapshot voting, a 1-day delay, a 7-day vote, a 2-day timelock and a cancel-only guardian with a one-year sunset ([[governance]]).
- **Insider.** Roles split so that nobody can both propose and execute; every privileged action queued in public; hardware signers on dedicated devices ([[opsec]]).
- **State-level actor.** All of the above, plus assuming that any single laptop, account or dependency can fall, and designing so that one fall is never enough.

That last line is **defense in depth**: stack layers so that an attacker must beat all of them. If the layers fail independently,

$$
\Pr[\text{breach}] = \prod_{k=1}^{m} p_k
$$

where \(p_k\) is the chance the attacker gets past layer \(k\) and \(m\) the number of layers.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Defense in depth against a malicious shop upgrade: three layers with the chance of getting past each, and how a shared cause collapses them">
<defs><marker id="threat-model-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="78" width="96" height="44" rx="8" class="fx-bad"/><text x="58" y="105" text-anchor="middle" class="fx-t-b">Mallory</text>
<rect x="150" y="20" width="120" height="124" rx="10" class="fx-box"/><text x="210" y="42" text-anchor="middle" class="fx-t-b">1 · the prompt</text><text x="210" y="62" text-anchor="middle" class="fx-t-sm">a malicious call</text><text x="210" y="77" text-anchor="middle" class="fx-t-sm">reaches signers</text><text x="210" y="128" text-anchor="middle" class="fx-t-hl">p₁ = 0.3</text>
<rect x="320" y="20" width="120" height="124" rx="10" class="fx-box"/><text x="380" y="42" text-anchor="middle" class="fx-t-b">2 · the device</text><text x="380" y="62" text-anchor="middle" class="fx-t-sm">3 of 5 approve</text><text x="380" y="77" text-anchor="middle" class="fx-t-sm">without a hash check</text><text x="380" y="128" text-anchor="middle" class="fx-t-hl">p₂ = 0.1</text>
<rect x="490" y="20" width="120" height="124" rx="10" class="fx-box"/><text x="550" y="42" text-anchor="middle" class="fx-t-b">3 · the queue</text><text x="550" y="62" text-anchor="middle" class="fx-t-sm">48 h pass with</text><text x="550" y="77" text-anchor="middle" class="fx-t-sm">no cancel</text><text x="550" y="128" text-anchor="middle" class="fx-t-hl">p₃ = 0.1</text>
<line x1="106" y1="100" x2="640" y2="100" class="fx-line-bad fx-dash" marker-end="url(#threat-model-ah)"/>
<text x="340" y="172" text-anchor="middle" class="fx-t-b">independent layers: 0.3 × 0.1 × 0.1 = 0.003</text>
<rect x="150" y="186" width="290" height="44" rx="10" class="fx-area-bad"/><text x="295" y="206" text-anchor="middle" class="fx-t-bad">one poisoned interface + blind signing</text><text x="295" y="222" text-anchor="middle" class="fx-t-sm">layers 1 and 2 share a cause: p₂ → 1</text>
<text x="550" y="214" text-anchor="middle" class="fx-t-bad">0.3 × 1 × 0.1 = 0.03</text>
</svg>
<figcaption>Figure 2 · Defense in depth against a malicious upgrade of Harbor's shop (probabilities are illustrative). Three independent layers multiply to 0.3%. When signers approve whatever their screen shows, as at Bybit in 2025, the prompt and the device fail together and the breach becomes ten times likelier. Independence, not the number of layers, is what you buy.</figcaption>
</figure>

> [!WARN] A layer that shares a cause with another is not a layer
> Bybit's signers used hardware wallets and a multisig, and a compromised web interface still led all of them to sign one malicious upgrade. Drift's 2-of-5 multisig fell to one long social-engineering campaign. Coldcard's July 2026 firmware bug (about $130M) broke the randomness of every affected device at once. Before you multiply probabilities, ask what one breach could take out together: a shared interface, a shared vendor, a shared office.

### ⑥ Monitoring, incident response and the state of play (2026)

A timelock is only a defense if someone reads the queue. Harbor's monitors watch, every block:

- **the supply invariant**: \(S_{\text{Solana}} + S_{\text{in flight}} \le L_{\text{Base}}\), the HBR held in the Base lockbox, and HBR's total supply on Base never above \(10^{8}\) ([[bridges]]);
- **privileged events**: `CallScheduled` and `CallExecuted` on both timelocks, `Upgraded` on the shop proxy, owner or threshold changes on the Safe;
- **governance**: every new proposal, and any sudden jump in delegated votes or in the HBR price before a snapshot (buying the quorum would push it about 25×);
- **the pool and the loan**: price deviations from other venues, and the DAO's health factor (1.485, liquidation at $1,818.18);
- **the website**: the hash of the bundle actually served, compared with the signed release;
- **the platform**: Base's status and upgrade announcements, and freeze events on Harbor's addresses.

When an alarm fires, a written **incident runbook** turns panic into five steps: **detect and declare** (anyone on call may declare), **contain** (pause the bridge or the shop with the pause-only guardian, cancel a queued call, point the domain at the last signed IPFS release), **communicate** (facts, what is paused, what players should do, and a warning about fake "support" accounts), **eradicate and recover** (root cause, a fix that goes through the timelock, a DAO proposal to restore any backing), and **learn** (a public post-mortem).

Minutes matter because losses grow with time. For a forged bridge message, at most \(C + rT\) HBR can be minted on Solana or released from the Base lockbox before the pause ([[bridges]]):

$$
\text{minted}(T) = \min\big(V,\ 1{,}000{,}000 + 250{,}000\,T\big)
$$

where \(T\) is hours until the pause and \(V\) what the attacker could mint without a limit. Dumped into the launch pool (`cpGetAmountOut`), 1 hour lets out about $19,952 of USDC, 4 hours about $28,510, and a whole unnoticed day (7,000,000 HBR) about $58,260. Practice the first steps below:

::demo[threat-model-drill]

> [!REMI] Drills on the calendar
> Harbor runs a drill every quarter, each time with a different scenario and a different person as incident lead. The pause guardian is tested on Base Sepolia first. The contact list (the messaging layer's security team, Circle, the lending markets that list HBR, Base's status channel) is checked at every drill, because an out-of-date phone number is a slow incident.

> [!FACT] The state of play, as of September 2026
> Losses still concentrate in keys, infrastructure and settings: Drift ($285.26M, April 2026: 2-of-5 admin, zero timelock, a six-month social-engineering campaign attributed to North Korea-linked actors), KelpDAO (about $290M, April 2026: a single verifier fed forged data through compromised RPC infrastructure), Coldcard (about $130M, July 2026: a firmware randomness bug), Liquid Network (about $320M of unbacked L-BTC, September 2026: a verification-cache bug). Responses have become more active, and more debated: Arbitrum's Security Council froze 30,765.67 ETH of KelpDAO proceeds, Cronos validators rolled back 10,961 blocks after the Tectonic exploit, and LayerZero said it would stop signing for single-verifier setups. Phishing losses fell 83% in 2025 to $83.85M while new forms appeared, such as malicious EIP-7702 batch signatures. When it announced the retirement of its EraVM in September 2026, Matter Labs cited the risk of AI-driven exploits: finding bugs is getting cheaper for attackers too.

## @analogy
A good locksmith, asked to secure a house, starts by walking around it as a burglar would. The front door has three locks, so the locksmith doesn't linger there. The kitchen window is open. There is a spare key under the mat. The dog is friendly. The alarm company's code is written on a sticky note by the panel. For each way in, the locksmith estimates the effort and the noise, notes which ways need two things at once (the window *and* a ladder), and puts a price on the cheapest. The fixes follow from that walk: close the window, move the key, change the code, and put a camera where the cheapest path starts. Some risks stay, written down: a determined crew with a battering ram will get in, but the alarm gives the police eight minutes.

That walk is an attack tree, the price list is the risk register, the camera is monitoring, and "eight minutes" is the timelock's reaction window.

The analogy breaks where it matters most. A burglar works one house at a time; an on-chain attacker can run the same trick against thousands of wallets at once, and a drainer kit costs the same whether it hits one player or five thousand. A burglar cannot rehearse inside your house; Mallory can copy the whole chain to a local fork and practice the attack as often as needed. And stolen furniture can sometimes be traced and returned, while value that leaves a chain usually leaves in seconds and for good. So the tour must happen before launch, and again after every change.

## @misconceptions
- **"Our contracts are audited, so we have a threat model."** — An audit prices one branch of the tree: the code. Keys, people, the website, dependencies and settings are other branches, and in 2024–2026 they produced most of the largest losses.
- **"Attackers go after the biggest prize."** — They go after the best ratio of prize to cost. That is why drainers target thousands of small wallets, and why a $227,000 treasury behind a $230,000 path is less attractive than a $50,000 shop behind one key.
- **"More signers always means more security."** — Only if the signers fail independently. A shared interface, device or employer can turn five keys into one, as Bybit showed.
- **"We'll work out what to do if we get hacked."** — Losses grow by the hour: each hour a forged bridge message goes unnoticed lets up to 250,000 more HBR out. A pre-written runbook, a pause-only guardian and rehearsed drills are what make minutes possible.
- **"A threat model is written once, before launch."** — Every new feature, chain, dependency or setting changes the tree. Harbor re-runs the model on every such change and at least once a quarter.

## @takeaways
- A threat model has six steps: assets, entry points, adversaries, attack trees, mitigations and residual risk.
- An attack tree prices goals: OR nodes cost their cheapest child and AND nodes the sum, so the root is the cheapest attack path; defend the cheapest path first.
- A rational attacker strikes when \((1 - q)V > C\); defenses work by lowering the value at risk, raising the cost, or raising the chance of being caught in time.
- Rank everything with \(R = L \times I\), fix from the top, and write down the residual risk you accept.
- Defense in depth multiplies only when layers fail independently; monitoring and a rehearsed runbook turn a timelock's delay into real protection.

## @quiz
1. An attack tree's root is an OR of three branches: an AND of three $20,000 leaves; a single $50,000 leaf; and an AND of an $80,000 leaf and a $150,000 leaf. What is the cheapest attack path?
   - [ ] $20,000
   - [x] $50,000
   - [ ] $60,000
   - [ ] $230,000
   > The first branch costs \(3 \times 20{,}000 = 60{,}000\) (AND = sum), the third \(80{,}000 + 150{,}000 = 230{,}000\), and the root takes the minimum of \(60{,}000\), \(50{,}000\) and \(230{,}000\).
2. The shop holds $50,000. Stealing three signers' keys costs $60,000 in total, and a 48-hour timelock with alerts catches the attack in time with probability 0.9. What is the attacker's expected profit?
   - [ ] +$5,000
   - [ ] −$10,000
   - [x] −$55,000
   - [ ] +$45,000
   > \(\E[\Pi] = (1 - q)V - C = 0.1 \times 50{,}000 - 60{,}000 = -\$55{,}000\). The timelock matters because it raises \(q\), not because it makes keys harder to steal.
3. Bybit's signers used hardware wallets and a multisig. Why did those layers fail together?
   - [ ] Hardware wallets cannot sign multisig transactions
   - [x] They shared a cause: a compromised interface showed one transaction while the signers approved another, so the prompt and device layers were not independent
   - [ ] The multisig threshold was 1 of 1
   - [ ] The Safe contracts had a reentrancy bug
   > \(\Pr[\text{breach}] = \prod_k p_k\) holds only for independent layers. When every signer trusts the same screen, beating that screen beats them all.
4. In Harbor's risk register, which threat should be worked on first?
   - [ ] Sandwiches on player swaps: they happen almost every day
   - [ ] A Circle freeze: the impact is severe
   - [ ] A Base outage: it is out of Harbor's control
   - [x] A contract bug: \(L = 3\), \(I = 5\), so \(R = 15\), the highest score
   > Rank by \(R = L \times I\). Sandwiches are likely but small (\(5 \times 1 = 5\)); a freeze is severe but rare (\(1 \times 4 = 4\)). The contract bug combines a real chance with the worst impact.
5. A forged message hits Harbor's bridge. The rate limit is 1,000,000 HBR plus 250,000 HBR per hour, and the team pauses the bridge after 4 hours. At most how much HBR can be minted?
   - [ ] 1,000,000 HBR
   - [x] 2,000,000 HBR
   - [ ] 7,000,000 HBR
   - [ ] 100,000,000 HBR
   > \(1{,}000{,}000 + 250{,}000 \times 4 = 2{,}000{,}000\) HBR, which dumped into the launch pool yields about $28,510. After a full unnoticed day it would be 7,000,000 HBR: detection time is a cost term.
6. Which entry point would a smart-contract audit of HBR, the Boats and the Governor *not* examine?
   - [ ] A reentrancy path in the shop's `buy` function
   - [ ] The Governor's quorum setting
   - [x] The account that controls Harbor's domain and web hosting
   - [ ] The airdrop's Merkle proof check
   > The website decides what players are asked to sign, but it lives outside the audited code. That is why the front end has its own branch in the players' attack tree.

## @further
- [Bruce Schneier: Attack Trees (1999)](https://www.schneier.com/academic/archives/1999/12/attack_trees.html) — the original description of OR/AND trees with costs on the leaves.
- [OWASP: Threat Modeling](https://owasp.org/www-community/Threat_Modeling) — a general, tool-neutral introduction to assets, entry points and mitigations.
- [Chainalysis: crypto hacking and stolen funds (December 2025)](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — why keys and service compromises dominate the losses.
- [Scam Sniffer: 2025 phishing report](https://drops.scamsniffer.io/scam-sniffer-2025-crypto-phishing-losses-fall-83-to-84-million/) — the phisher's hat in numbers, including EIP-7702 batch signatures.
- [rekt.news: Drift Protocol](https://rekt.news/drift-protocol-rekt/) — a 2026 case study of social engineering, a 2-of-5 multisig and a missing timelock.
- [DefiLlama hacks](https://defillama.com/hacks) — the incident database behind the bridge and hack totals used in this course.

## @next
You now have a design canvas, a chosen chain with its decision record, and an attack tree for every asset. The last step is to put them together and launch Harbor for real, in order, with every artifact the course has built. [[capstone]] is that launch.
