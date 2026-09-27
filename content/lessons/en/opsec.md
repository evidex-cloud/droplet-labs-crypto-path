---
id: opsec
prereqs: audits, custody, deploy-upgrade, account-abstraction
demo: opsec
---

# Operational Security: Multisigs, Timelocks & Key Management

## @hook
The biggest crypto theft on record broke no smart contract. The signers approved what their screens showed as a routine transfer, and the payload was a swap of their multisig for the attacker's. In 2025–26 the biggest losses came from keys, people and front ends, not from code. This lesson designs the part an audit never covers: who holds Harbor's keys, how many must agree, and how long everyone waits.

## @bridge
[[audits]] hardened Harbor's code, and [[custody]] introduced multisigs, hardware signers and the loss-versus-theft trade-off for holding funds. Now the same questions apply to *power*: who may upgrade the shop, mint from a role, move the treasury, or pause the system. This lesson builds Idea ③ — ownership: an admin key is the real owner of a contract's rules — and Idea ④ — incentives: an attacker who cannot break the code will go after the humans who hold the keys, because that is where the cheapest path now runs.

## @intuition
Remi's contracts are audited and mostly immutable, but a few powers have to stay: the shop can be upgraded, HBR's admin role can grant roles, a role can pause the shop in an emergency, and the studio's money has to move from time to time. Each of those powers is a key, and a key is a target.

Start with one key on one laptop. It can do everything, instantly, and if it leaks, everything is gone at once. Split the power across several people, and now an attacker needs several of them; this is a **multisig**, an *m*-of-*n* smart account (like Safe) that executes a transaction only when *m* of its *n* owners have signed. Add a waiting period between "approved" and "executed", and even a successful attacker cannot act in secret; this is a **timelock**. Harbor's admin setup, fixed back in the running example, is a **3-of-5 Safe** whose approved actions then pass through a **48-hour timelock** before any contract obeys them.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Harbor's admin setup: a 3-of-5 Safe proposes, a 48-hour timelock delays, then the contracts execute; a pause role acts immediately but cannot move funds">
<defs><marker id="opsec-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="80" y="20" text-anchor="middle" class="fx-t-sm">5 signers, 3 must sign</text>
<circle cx="30" cy="46" r="11" class="fx-hl"/><circle cx="58" cy="46" r="11" class="fx-hl"/><circle cx="86" cy="46" r="11" class="fx-hl"/><circle cx="114" cy="46" r="11" class="fx-box2"/><circle cx="142" cy="46" r="11" class="fx-box2"/>
<rect x="20" y="74" width="130" height="40" rx="8" class="fx-hl"/><text x="85" y="92" text-anchor="middle" class="fx-t-b">3-of-5 Safe</text><text x="85" y="107" text-anchor="middle" class="fx-t-sm">proposes</text>
<rect x="230" y="74" width="150" height="40" rx="8" class="fx-box"/><text x="305" y="92" text-anchor="middle" class="fx-t-b">48 h timelock</text><text x="305" y="107" text-anchor="middle" class="fx-t-sm">queued, then executable</text>
<rect x="445" y="74" width="225" height="40" rx="8" class="fx-box2"/><text x="557" y="92" text-anchor="middle" class="fx-t-b">HBR · Boats · shop · reserve</text><text x="557" y="107" text-anchor="middle" class="fx-t-sm">obey after the delay</text>
<line x1="150" y1="94" x2="227" y2="94" class="fx-line" marker-end="url(#opsec-ah1)"/><line x1="380" y1="94" x2="442" y2="94" class="fx-line" marker-end="url(#opsec-ah1)"/>
<rect x="205" y="150" width="200" height="38" rx="8" class="fx-bad"/><text x="305" y="168" text-anchor="middle" class="fx-t-b">pause role (2-of-3)</text><text x="305" y="182" text-anchor="middle" class="fx-t-sm">immediate, cannot move funds</text>
<path d="M305,150 v-14 h252 v-22" fill="none" class="fx-line-bad fx-dash" marker-end="url(#opsec-ah1)"/>
</svg>
<figcaption>Figure 1 · Harbor's admin setup. Slow, powerful actions (upgrades, role grants, moving the studio's reserve) need 3-of-5 and then wait 48 hours in public. A separate, weaker pause role acts immediately but can only stop the system, never drain it.</figcaption>
</figure>

The two dials — the threshold *m*-of-*n*, and the delay — trade three risks against each other:

- **Theft:** an attacker compromising enough keys. More signatures required (higher *m*) makes this harder.
- **Lock-out:** honest signers losing their keys or becoming unavailable, so nothing can ever be approved. Fewer signatures required (lower *m*), or more spare signers (higher *n*), makes this harder — the opposite direction from theft.
- **Speed:** how fast the team can react, and how fast an attacker can act. A timelock slows both; the whole point is that it slows the attacker in *public*, where the delay buys time to respond.

> [!THINK] Every signer independently has a 5% chance of being compromised. Is a 4-of-5 multisig safer against theft than 3-of-5? And what does it cost?
> Predict before you open the answer.
> ---
> Yes, much safer against theft: an attacker now needs 4 of the 5 keys, not 3. But it is far more likely to lock you out: with 4-of-5, losing any 2 keys freezes the Safe, while 3-of-5 survives losing 2. The two risks pull in opposite directions, which is why the numbers in ② matter.

We'll take it in six parts:

- ① Multisig thresholds: the arithmetic of theft and lock-out
- ② Timelocks: the reaction-window inequality
- ③ What you sign: blind signing and the Bybit attack chain
- ④ Roles, monitoring and incident response
- ⑤ Social engineering and the supply chain
- ⑥ Harbor's admin setup and the state of play (2026)

## @mechanics

### ① Multisig thresholds: the arithmetic of theft and lock-out

A multisig is an *m*-of-*n* account: *n* owners, and any *m* of their signatures authorize a transaction. Safe is the dominant implementation; it self-reports over 57 million Safes and more than $60B secured as of September 2026. Two failure modes bound the choice of *m* and *n*.

**Theft** happens when an attacker controls at least *m* keys. If each key is independently compromised with probability \(c\), the chance the attacker holds enough is:

$$
P_{\text{theft}} = \sum_{i=m}^{n} \binom{n}{i} c^{i} (1 - c)^{n-i}
$$

where \(\binom{n}{i}\) is the number of ways to choose \(i\) keys, \(c\) the per-key compromise probability, and the sum runs over every count from \(m\) to \(n\).

**Lock-out** happens when so many honest keys are lost that *m* signatures can never be gathered — that is, when more than \(n - m\) keys are gone. If each key is independently lost with probability \(p\):

$$
P_{\text{lock}} = \sum_{i=n-m+1}^{n} \binom{n}{i} p^{i} (1 - p)^{n-i}
$$

Raising *m* pushes \(P_{\text{theft}}\) down and \(P_{\text{lock}}\) up. They pull in opposite directions, so the job is to find a threshold where both are acceptable, then add spare signers (raise *n*) to relax the tension.

> [!EXAMPLE] 1-of-1 vs 2-of-3 vs 3-of-5, with numbers
> Take a per-key compromise chance \(c = 5\%\) and an independent per-key loss chance \(p = 5\%\). Computed with the engine's binomial sum:
>
> | Setup | \(P_{\text{theft}}\) | \(P_{\text{lock}}\) |
> |---|---|---|
> | 1-of-1 | 5.0% | 5.0% |
> | 2-of-3 | 0.72% | 0.72% |
> | 3-of-5 | 0.12% | 0.12% |
> | 4-of-5 | 0.003% | 2.26% |
>
> A single key is bad at both. 2-of-3 cuts each risk sevenfold. 3-of-5 is the balanced choice Harbor uses: theft needs 3 of 5 keys and lock-out needs 3 of 5 keys lost, both about 1 in 860. Pushing to 4-of-5 makes theft almost impossible but makes lock-out almost 20× more likely — worth it only if keys almost never get lost.

The formulas assume keys fail *independently*. The real gains come from breaking that assumption: keep signers on different hardware, in different places, with different people, so one phishing email, one malware strain or one building fire cannot take several at once. A 3-of-5 where three keys live on one laptop is really a 1-of-something.

::demo[opsec]

### ② Timelocks: the reaction-window inequality

A multisig decides *who* may act. A timelock decides *when*. It sits between the multisig and the contracts: an approved action is *queued*, becomes executable only after a delay \(T_{\text{lock}}\), and until then is public on chain. OpenZeppelin's `TimelockController` implements exactly this, with roles for who may propose, execute and cancel.

The delay is worth having only if it is long enough for honest parties to notice a bad action and get out or cancel it:

$$
T_{\text{lock}} \;>\; t_{\text{detect}} + t_{\text{respond}}
$$

where \(T_{\text{lock}}\) is the timelock delay, \(t_{\text{detect}}\) the time for monitoring or users to notice and understand a queued action, and \(t_{\text{respond}}\) the time to react — for users to withdraw, or for a guardian to cancel.

> [!EXAMPLE] Why Harbor's shop uses 48 hours, and why Drift's zero failed
> Suppose spotting a malicious upgrade queued on Harbor's shop takes \(t_{\text{detect}} = 12\) hours (the indexer alarms on any `Upgraded`/queued call, a human confirms) and canceling or withdrawing takes \(t_{\text{respond}} = 4\) hours. Then \(48 > 12 + 4 = 16\): there is a comfortable margin. According to rekt.news, Drift's admin was a 2-of-5 multisig with **zero** timelock, so \(T_{\text{lock}} = 0 < 16\); once contributor keys were compromised in April 2026, the attacker could act instantly, and about $285M was reportedly lost with no window to respond.

A timelock cuts both ways, and the trade-off is real. It cannot sit in front of everything: a market that must react to prices, or an emergency stop, cannot wait 48 hours. That is why Harbor separates a slow, powerful path (upgrades and fund moves through the timelock) from a fast, weak one (a pause role that acts now but can only stop the system). L2BEAT applies the same logic to whole rollups: its "stage" ratings weigh a chain's exit window against its upgrade delay, and in April 2026 it cut the Stage 1 challenge-period minimum to five days ([[l2-landscape]]).

> [!DEEP] Who may cancel, and the guardian problem
> A timelock is only as good as the party that can cancel a queued malicious action. If the same 3-of-5 Safe that proposed the action is the only one that can cancel it, an attacker with 3 keys queues *and* keeps others from canceling. Mature setups give cancellation to a separate guardian (a small, fast multisig or a security council) whose only power is to veto, never to act. That guardian is itself a key to protect, but it can do far less damage than the main one.

### ③ What you sign: blind signing and the Bybit attack chain

A multisig and a timelock assume the signers approve what they think they approve. The most expensive theft in history broke exactly that assumption.

> [!HISTORY] Bybit, February 2025: $1.44–1.5B
> The attack, attributed by the FBI to North Korea's TraderTraitor group, needed no contract bug. A Safe{Wallet} developer's machine was compromised on February 4, 2025; malicious JavaScript was planted on February 19 in the storage bucket serving the Safe web app. During a routine cold-to-hot transfer, the Safe interface showed the signers a normal transaction, but the payload their hardware wallets actually signed was a `delegatecall` that upgraded Bybit's Safe to a malicious implementation. About 401,347 ETH and other assets left in one approved transaction. No flaw was found in Bybit's own infrastructure.

The lesson is **blind signing**: approving a transaction you cannot fully read. A hardware wallet that shows only "sign this hash?" cannot protect you, because the hash *is* the malicious action — a correct signature over the wrong intent. The defense is to verify the *content* on a trusted channel, independently of the interface that proposed it. Concretely: signers check the destination, the value, the calldata and the computed Safe transaction hash on their hardware device against an independently derived value, not against the number the web app shows.

The Safe transaction hash is EIP-712 over the transaction's fields, computed the same way you met in [[token-features]]:

$$
\begin{aligned}
\text{safeTxHash} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{SafeTx})\big)
\end{aligned}
$$

where the domain separator binds the Safe's chain id and address, and \(\text{hashStruct}(\text{SafeTx})\) hashes the `to`, `value`, `data`, `operation` (0 = call, 1 = `delegatecall`), the gas and refund fields, and the Safe's nonce. Two things are worth staring at: an `operation` of 1 means `delegatecall`, which runs foreign code with the Safe's own storage — the Bybit payload's key move — and changing any field changes the hash. If the hash on the device does not match the hash you computed yourself from the intended transaction, do not sign.

> [!EXAMPLE] Harbor's routine transfer vs the swapped payload
> Harbor's 3-of-5 admin Safe (the teaching address `0xa4A2…740a` that received HBR's admin role in [[deploy-token]]) pays 20,000 USDC from its operating float to the studio's hot wallet: `to` = USDC on Base `0x8335…2913`, `value` 0, `data` = `transfer(hotWallet, 20000000000)`, `operation` 0 (a plain call), nonce 42. Computed with the course engine, its safeTxHash is `0xa14c…001d`. A Bybit-style swap keeps the screen looking the same but sets `to` to Mallory's contract and `operation` to 1 (`delegatecall`): the safeTxHash becomes `0x5c5a…9627`. The two hashes share not a single byte. A signer who reads the hash off the device and compares it catches the swap; one who taps "approve" on the web app does not.

Verify what you sign, live, against an independently computed hash:

::demo[opsec-verify]

### ④ Roles, monitoring and incident response

**Least privilege and role separation.** Give each power to the smallest, slowest holder that can wield it, and split powers that do not belong together. For Harbor:

| Power | Held by | Speed |
|---|---|---|
| upgrade the shop | 3-of-5 Safe → 48 h timelock | slow, public |
| grant roles on HBR (`DEFAULT_ADMIN_ROLE`) | 3-of-5 Safe → 48 h timelock | slow, public |
| move the studio's reserve (held by the timelock) | 3-of-5 Safe → 48 h timelock | slow, public |
| pay bills from the operating float | 3-of-5 Safe, hash checked on devices | same day, small |
| pause the shop and rewards | 2-of-3 pause role | immediate |
| mint HBR | nobody holds `MINTER_ROLE`; the 100M cap is already minted | never above the cap |
| sign reward vouchers | game-server key (off-chain, rotatable) | fast, low value |

The mint row matters most. HBR's cap of 100,000,000 is enforced by the contract and was fully minted at deployment ([[token-features]]), and nobody holds `MINTER_ROLE`. An attacker who seized the admin role could at most let a minter re-create HBR that holders had burned, and only after 48 public hours. A limit written into the code cannot be stolen with a key. The float row is the deliberate exception to the timelock: small, routine and fast, so it holds only a few weeks of costs.

**Monitoring.** Watch the chain for the events that matter and alarm on them: any `Upgraded` on the shop, any transaction queued in the timelock, any transfer from the admin Safe, any change to Safe owners or threshold, an unusually large `withdraw` from the vault, a spike in reward claims. The alarm has one job: make \(t_{\text{detect}}\) in ②'s inequality small. Monitoring that nobody reads is \(t_{\text{detect}} = \infty\).

**Incident response.** Decide, in advance and in writing, what happens when the alarm fires: who is on call, who can hit pause, how signers reach each other on a channel the attacker does not control, and the order of moves (pause first, investigate, then decide on funds). Rehearse it. A war room invented during a live drain is a slow war room. And plan for after: the 2025–26 record shows that recovery sometimes came from below the application layer — according to rekt.news, Cronos validators rolled back 10,961 blocks after Tectonic; Sui validators froze about $162M after Cetus, Arbitrum's Security Council froze 30,766 ETH after the rsETH theft ([[hack-casebook]]). These work, and they also show exactly who can override "code is law".

### ⑤ Social engineering and the supply chain

The cheapest attack path in 2025–26 did not go through Solidity. It went through people and the tools they trust.

**Social engineering.** North Korean groups run months-long campaigns: fake job offers with a "coding test" that installs malware, fake recruiters, fake investors, impersonated colleagues. According to rekt.news, Drift's contributor keys were compromised over a roughly six-month campaign that began in October 2025, before about $285M was taken in April 2026. The defenses are procedural: verify identities out of band, never run code from a "recruiter", keep signing keys on dedicated hardware that never touches email or downloads, and assume that anyone being unusually helpful or urgent is a lead.

**The supply chain.** Your code can be perfect and still betray you if the code around it is not. Bybit's loss came through the *front end* of the signing tool, not the contracts. The attack surface includes: a compromised developer machine, a malicious or hijacked npm dependency, a DNS hijack that points your domain at a fake front end, and a build pipeline that ships something other than what was reviewed. Defenses: pin and audit dependencies, reproducible builds, verify deployed bytecode against the audited commit ([[audits]]), lock down DNS and domains, and — the point of ③ — verify transaction *content* on a device you trust, so a poisoned front end cannot get a correct signature over a wrong intent.

> [!REMI] Mallory changes tactics
> Mallory has failed against Harbor's audited contracts, so Mallory goes after the people. A recruiter messages a Harbor developer with a well-paid contract and a "quick technical exercise" — a repository to clone and run. Remi's rule, written into onboarding: signing keys live on hardware wallets that never run project code, code from strangers runs only in a throwaway virtual machine, and any fund move or upgrade is verified hash-by-hash on the device by two signers on a call before anyone approves. The attack that worked on Bybit and Drift has to get past all of that.

### ⑥ Harbor's admin setup and the state of play (2026)

> [!FACT] Where the losses came from, as of September 2026
> Chainalysis put 2024 theft at $2.2B, with private-key compromises 43.8% of the value, and 2025 at more than $3.4B, with North Korea-linked groups about $2.02B and Bybit alone about 44%. The pattern of the biggest recent losses is keys and infrastructure, not code: Bybit (front-end supply chain, February 2025) and, according to rekt.news post-mortems, Drift (social engineering plus a 2-of-5 multisig with no timelock, April 2026) and KelpDAO (a single-verifier bridge plus compromised RPC infrastructure, April 2026). Even hardware wallets were hit: a firmware build error in Coldcard Mk2/Mk3 devices (July 2026) reportedly replaced hardware randomness with a predictable generator, so seeds could be guessed and about $130M was taken. Safe self-reports 57M+ Safes and $60B+ secured; OpenZeppelin's `TimelockController` is the standard delay.

Harbor's setup, stated in one place:

- **Admin:** a **3-of-5 Safe**, keys on five separate hardware wallets held by five people in different places. It proposes upgrades, role grants and moves of the studio's reserve, and pays routine bills from a small operating float it holds itself.
- **Delay:** upgrades, role grants and reserve moves pass through a **48-hour `TimelockController`**; a separate small guardian can cancel a queued action but cannot initiate one.
- **Emergency:** a **2-of-3 pause role** can stop the shop and rewards immediately, and can do nothing else.
- **Bounded mint:** HBR's 100M cap is in the code and fully minted, and `MINTER_ROLE` is granted to nobody, so the most dangerous token power stays capped whichever key falls.
- **Monitoring and response:** alarms on upgrades, timelock queues, fund transfers and owner changes; a written, rehearsed incident plan; out-of-band identity checks; keys that never touch email or project code; hash-by-hash verification before any signature.

None of this is exotic. It is the boring discipline that the biggest thefts of the last two years defeated because it was missing or half-done.

## @analogy
Think of a museum with a very valuable painting. One curator with one key who can move the painting any time is fast and catastrophic if that curator is bribed or fooled — a single key. So the museum requires three of five trustees to turn their keys together to move anything: a multisig. It also posts every planned move on a public board 48 hours in advance, so the press, the insurer and the other trustees can object before it happens: a timelock. A separate night guard can slam the doors shut instantly if an alarm sounds, but the guard cannot take anything out: a pause role with least privilege. And crucially, each trustee reads the actual work order on paper they trust, not the note a stranger handed them at the door — because the classic heist is not picking the lock, it is handing the trustees a forged order that looks exactly like a routine loan to another gallery.

Where the analogy breaks: a museum theft takes time, leaves the building, and can sometimes be reversed by police. An on-chain theft settles in one transaction and, once final, is rarely undone — the 2025–26 rollbacks were rare, contested exceptions. So the delay must be genuinely public and watched, the guard genuinely instant, and every trustee must actually read the order every single time, because there is no recovering the painting after it leaves.

## @misconceptions
- **“A multisig makes us safe.”** — It raises the number of keys an attacker needs, but it does nothing if signers approve a malicious payload (Bybit), if the keys share a failure (one laptop), or if the same signers are the only ones who can cancel a bad action.
- **“A hardware wallet means I can't be tricked.”** — A hardware wallet protects the key, not the intent. If you blind-sign a hash you did not verify, it faithfully signs the attacker's action. And even the hardware can fail: a Coldcard firmware bug (2026) reportedly made seeds guessable.
- **“Timelocks just slow us down.”** — A timelock's delay is what turns a silent theft into a public, cancellable one; it must exceed detection plus response time, and it belongs on slow powers, with a fast pause path beside it.
- **“Immutable contracts have no operational risk.”** — Immutability removes the upgrade key, which is a large win, but treasuries, pause roles, signing keys and front ends remain, and those are where the money went in 2025–26.
- **“Our code is audited, so the keys are a small detail.”** — In 2024 private-key compromises alone were 43.8% of stolen value, and in 2025 one front-end and signing compromise, Bybit, was about 44%; the keys are not a detail, they are the main attack surface.

## @takeaways
- A multisig trades theft risk against lock-out risk: raising the threshold *m* lowers theft and raises lock-out, so choose *m* for balance and raise *n* for spare keys, keeping keys genuinely independent.
- A timelock is worth its delay only when \(T_{\text{lock}} > t_{\text{detect}} + t_{\text{respond}}\); Drift's reported zero delay is why a key compromise became an instant loss of about $285M.
- Blind signing is the core operational risk: verify a transaction's content and hash on a trusted device, because a hardware wallet will faithfully sign the wrong intent.
- Grant each power to the smallest, slowest holder, separate a fast pause from slow upgrades, and where a dangerous power must exist, bound it in code (HBR's supply cap) instead of trusting a key to hold back.
- The cheapest attacks now target people and the supply chain; defenses are procedural — out-of-band checks, dedicated signing hardware, verified builds and a rehearsed incident plan.

## @quiz
1. Each of five signers is independently compromised with probability 5%. Compared with 3-of-5, a 4-of-5 multisig is:
   - [x] Much harder to steal from, but much more likely to lock you out if keys are lost
   - [ ] Safer against both theft and lock-out
   - [ ] Less safe against theft and less likely to lock out
   - [ ] Identical, because both need a majority
   > Raising the threshold means an attacker needs more keys (theft \(P\) falls from 0.12% to 0.003%) but honest signers can lose fewer before nothing can be approved (lock-out \(P\) rises from 0.12% to 2.26%). The two risks move in opposite directions.
2. Harbor's shop sits behind a 48-hour timelock. Detecting a malicious queued upgrade takes about 12 hours and responding takes about 4. What does the inequality \(T_{\text{lock}} > t_{\text{detect}} + t_{\text{respond}}\) say?
   - [x] 48 > 16, so there is a comfortable window to cancel or withdraw
   - [ ] 48 < 16, so the timelock is too short
   - [ ] The timelock removes the need for monitoring
   - [ ] The timelock guarantees the upgrade is safe
   > The delay is useful only if it exceeds detection plus response: \(48 > 12 + 4\). Drift's reported zero delay failed this test, so a key compromise became an instant loss. The timelock does not detect anything by itself — monitoring is what makes \(t_{\text{detect}}\) small.
3. In the Bybit theft, the signers used hardware wallets and a multisig, yet about $1.5B left in one approved transaction. Why did those defenses not help?
   - [ ] The attacker guessed enough private keys
   - [ ] The multisig threshold was set to 1-of-n
   - [x] A poisoned front end showed a normal transfer while the signers blind-signed a delegatecall that swapped the Safe's implementation
   - [ ] The timelock was too long, so the team stopped using it
   > The keys and threshold were intact; the intent was forged. A hardware wallet signs whatever hash it is given, and that hash was the malicious action. Verifying the transaction content and hash on the device, independently of the web app, is the defense.
4. HBR has a `MINTER_ROLE`, but Harbor grants it to nobody, and the constructor already minted the whole 100M cap. What does that buy Harbor?
   - [ ] Cheaper transfers, because an unused role costs no gas
   - [ ] Nothing, because ERC-20 forbids minting after deployment anyway
   - [x] Even an attacker holding the admin key cannot push the supply above 100M; the worst case is re-minting HBR that holders burned
   - [ ] The token can be upgraded later without a timelock
   > Least privilege, enforced by code: the cap is checked by the contract, not by a key, so the most dangerous token power stays bounded whoever is compromised, and the admin role behind the 48-hour timelock adds a public warning before anyone could use the small remaining room. ERC-20 itself allows minting, and HBR is not upgradeable at all.
5. Which practice most directly defends against the social-engineering path that hit Drift?
   - [ ] Increasing the bug bounty
   - [ ] Making all contracts immutable
   - [x] Keeping signing keys on dedicated hardware that never runs project code or opens email, plus out-of-band identity checks
   - [ ] Lowering the multisig threshold so approvals are faster
   > According to rekt.news, Drift lost keys to a months-long social-engineering campaign, not to a contract bug. Isolating signing keys from email and untrusted code, and verifying who you are dealing with out of band, cut that path. Immutability and bounties do not stop a compromised signer, and a lower threshold makes theft easier.

## @further
- [Safe documentation](https://docs.safe.global/) — the m-of-n smart account, its transaction hashing and guardians.
- [OpenZeppelin: TimelockController](https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController) — the standard delay contract, with proposer, executor and canceller roles.
- [FBI/IC3 public service announcement on the Bybit theft](https://www.ic3.gov/PSA/2025/PSA250226) — the attribution and headline figures for the largest crypto theft on record.
- [Sygnia: the Bybit investigation](https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/) — how a poisoned front end turned a routine transfer into a Safe takeover.
- [rekt.news: Drift Protocol](https://rekt.news/drift-protocol-rekt/) — social engineering plus a 2-of-5 multisig with no timelock.
- [L2BEAT](https://l2beat.com/scaling/summary) — the same delay-versus-exit-window logic applied to entire rollups.

## @next
Harbor's keys, delays and response plan are set. The last piece of the security part is memory: dozens of real thefts, each with a date, an amount, a root cause and the one defense that would have stopped it. [[hack-casebook]] reads them as a pattern, and asks which of this stage's tools each attack needed.
