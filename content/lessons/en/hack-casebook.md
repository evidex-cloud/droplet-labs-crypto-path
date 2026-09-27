---
id: hack-casebook
prereqs: vulnerabilities, audits, opsec
demo: hack-casebook
---

# The Hack Casebook: From The DAO to Bybit

## @hook
Ten years of crypto thefts read like one long incident report. Each case has a date, an amount, a single broken assumption, and a defense that would have stopped it. Put eighteen of them side by side and a pattern jumps out: the early losses came from code, and the recent big ones came from keys, people and infrastructure.

## @bridge
[[vulnerabilities]] took the classic bug classes apart, [[audits]] built Harbor's review pipeline, and [[opsec]] set up who holds Harbor's keys and how long everyone waits. This last lesson of the security stage turns the tools around: it reads real, publicly reported incidents as a dataset and asks, for each one, which of those tools it needed. It builds Idea ③ — ownership: every theft is a moment when someone other than the owner got to move value — and Idea ④ — incentives: attackers go where the cheapest path to the most money runs, and that path has moved.

## @intuition
Remi has a security checklist from the last three lessons. It is long, and every line costs time. Which lines actually matter? One way to find out is to study how other teams lost money. Security engineers call a written account of an incident a **post-mortem**: what happened, why, what stopped it, and what should change. Crypto has hundreds of them, many written in public within days.

Read enough post-mortems and every theft answers the same three questions:

1. **Where did the attacker get in?** Through the contract's code, through a bridge's verifier, through a market price, or through the people and machines that hold the keys.
2. **What did the system trust that it should not have?** A ledger it had not updated yet, a signature it had not really checked, a price anyone could push, a screen that showed the wrong transaction.
3. **Which single defense would have stopped it?** Almost always one line that already exists in this course.

Sort the answers to the first question and you get five families of **root cause** (the first thing that went wrong, as opposed to the damage that followed):

- **Keys, people and infrastructure.** Private keys, signers, front ends, servers and hardware. The attacker never touches a bug; they borrow someone's authority.
- **Contract code.** The contract did exactly what it said, and what it said was wrong: reentrancy, a missing access check, a rounding direction.
- **Verification bugs.** A bridge or proof system accepted a message or a proof that was never valid.
- **Market and oracle manipulation.** Nothing was broken; the attacker pushed a price the protocol trusted.
- **Compilers and shared libraries.** The code was fine; the tool that built it, or a library it relied on, was not.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="Six layers where attacks landed, the cases in each layer, and the defense that addresses each layer">
<text x="95" y="16" text-anchor="middle" class="fx-t-sm">layer that broke</text><text x="340" y="16" text-anchor="middle" class="fx-t-sm">cases in this casebook</text><text x="590" y="16" text-anchor="middle" class="fx-t-sm">the defense</text>
<rect x="20" y="26" width="160" height="34" rx="8" class="fx-bad"/><text x="100" y="48" text-anchor="middle" class="fx-t-b">People & keys</text>
<rect x="190" y="26" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="48" text-anchor="middle" class="fx-t">Ronin · Drift · Coldcard</text>
<text x="590" y="48" text-anchor="middle" class="fx-t-sm">thresholds, timelocks, keys</text>
<rect x="20" y="68" width="160" height="34" rx="8" class="fx-bad"/><text x="100" y="90" text-anchor="middle" class="fx-t-b">Front ends & infra</text>
<rect x="190" y="68" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="90" text-anchor="middle" class="fx-t">Bybit (front end) · KelpDAO (RPC)</text>
<text x="590" y="90" text-anchor="middle" class="fx-t-sm">verify what you sign</text>
<rect x="20" y="110" width="160" height="34" rx="8" class="fx-blue"/><text x="100" y="132" text-anchor="middle" class="fx-t-b">Verifiers & bridges</text>
<rect x="190" y="110" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="132" text-anchor="middle" class="fx-t">Wormhole · Nomad · Liquid</text>
<text x="590" y="132" text-anchor="middle" class="fx-t-sm">several verifiers, audits</text>
<rect x="20" y="152" width="160" height="34" rx="8" class="fx-hl"/><text x="100" y="174" text-anchor="middle" class="fx-t-b">Contract code</text>
<rect x="190" y="152" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="174" text-anchor="middle" class="fx-t">DAO · Parity · Poly · Euler · Balancer</text>
<text x="590" y="174" text-anchor="middle" class="fx-t-sm">CEI, access checks, rounding</text>
<rect x="20" y="194" width="160" height="34" rx="8" class="fx-box"/><text x="100" y="216" text-anchor="middle" class="fx-t-b">Compilers & libs</text>
<rect x="190" y="194" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="216" text-anchor="middle" class="fx-t">Curve/Vyper · Cetus</text>
<text x="590" y="216" text-anchor="middle" class="fx-t-sm">pin and test the toolchain</text>
<rect x="20" y="236" width="160" height="34" rx="8" class="fx-btc"/><text x="100" y="258" text-anchor="middle" class="fx-t-b">Markets & oracles</text>
<rect x="190" y="236" width="300" height="34" rx="8" class="fx-box2"/><text x="340" y="258" text-anchor="middle" class="fx-t">bZx · Mango · Tectonic</text>
<text x="590" y="258" text-anchor="middle" class="fx-t-sm">hard-to-move prices, caps</text>
</svg>
<figcaption>Figure 1 · Where the attacks landed. A code audit reads the middle two rows. The top two rows sit outside every audit's scope, and that is where the largest losses of 2025–26 came from. KelpDAO appears once but touched two layers: compromised servers fed a bridge that trusted a single verifier.</figcaption>
</figure>

The striking part is how the mix changed. In this casebook's cases from 2016 to 2023, key compromise is about 28% of the reported dollars. In its cases from 2025 and 2026, it is about 73%. The contracts got better; the attackers moved to the people.

> [!THINK] Bybit alone is about $1.44B, half of the 2025–26 dollars in this casebook. If you remove it, does "keys dominate recent losses" still hold?
> Predict before you open the answer.
> ---
> Yes, but less dramatically. Without Bybit, the 2025–26 cases total about $1,485M, of which key and infrastructure compromises (Drift, KelpDAO, Coldcard) are about $705M, or 47.5%: still the largest single family, ahead of code, verification, markets and toolchain. One giant case can move a share a lot, which is why ⑥ looks at the full-year totals as well.

> [!REMI] The casebook as a checklist
> Remi does not read post-mortems for drama. For each case Remi writes one line: *which line of Harbor's checklist would have stopped this, and do we have it?* The DAO maps to the vault's checks-effects-interactions order, Nomad to "review every upgrade like new code", Bybit to "verify the Safe transaction hash on the device", Drift to the 3-of-5 threshold and the 48-hour timelock. A case with no matching line is a missing line.

We'll take it in six parts:

- ① Reading a post-mortem: the casebook in one table
- ② Code that did what it said: contract and toolchain cases
- ③ Verifiers that believed a lie: bridge and proof bugs
- ④ Prices that could be pushed: market and oracle cases
- ⑤ Keys, people and infrastructure: where the big money went
- ⑥ The numbers, the caveats and the state of play (2026)

## @mechanics

### ① Reading a post-mortem: the casebook in one table

Every row below is a publicly reported incident. Amounts are as reported at the time, in US dollars; 2026 figures come from rekt.news post-mortems and are "reportedly" figures until others confirm them. Where the course's fact sheets give a range, the table gives the range and the arithmetic uses its lower bound.

| Date | Case | Amount (as reported) | Root cause | Defense (lesson) |
|---|---|---|---|---|
| 2016-06-17 | The DAO | 3.6M ETH (~$50M then) | reentrancy | CEI + guard ([[vulnerabilities]]) |
| 2017-07-19 | Parity multisig | 153,037 ETH (~$30M) | re-callable initializer | locked initializers ([[deploy-upgrade]]) |
| 2020-02 | bZx | small; see ④ | flash loan + spot price | resistant oracles ([[oracles]]) |
| 2021-08-10 | Poly Network | ~$611M (returned) | access control | least privilege ([[vulnerabilities]]) |
| 2022-02-02 | Wormhole | $326M | signature check bypass | verifier audits ([[bridges]]) |
| 2022-03-23 | Ronin | ~$624M | 5 of 9 keys | independent signers ([[opsec]]) |
| 2022-08-01 | Nomad | ~$190M | upgrade trusted 0x00 root | upgrade review ([[audits]]) |
| 2022-10-11 | Mango Markets | ~$115M | oracle manipulation | resistant oracles ([[oracles]]) |
| 2023-03-13 | Euler | ~$197M | missing health check | invariants ([[audits]]) |
| 2023-07-30 | Curve / Vyper | ~$69.3M | compiler lock bug | toolchain ([[audits]]) |
| 2025-02-21 | Bybit | ~$1.44–1.5B | front end + blind signing | verify what you sign ([[opsec]]) |
| 2025-05-22 | Cetus (Sui) | ~$223M | wrong overflow bound | arithmetic ([[vulnerabilities]]) |
| 2025-11-03 | Balancer v2 | ~$116–128M | rounding direction | round to protocol ([[vulnerabilities]]) |
| 2026-04-01 | Drift | ~$285M | social engineering, 2-of-5, no timelock | threshold + timelock ([[opsec]]) |
| 2026-04-18 | KelpDAO rsETH | ~$290M | RPC compromise + 1-of-1 verifier | several verifiers ([[bridges]]) |
| 2026-07-30 | Coldcard | ~$130M | predictable firmware randomness | key generation ([[wallets-keys]]) |
| 2026-08-30 | Tectonic | $120.4M | looped thin collateral | borrow caps ([[lending]]) |
| 2026-09-06 | Liquid Network | ~$320M | proof-cache bug | verifier audits ([[bridges]]) |

To read any post-mortem, including the next one you meet, ask four questions in order. **Entry point**: which layer of Figure 1 did the attacker first control? **Broken assumption**: which sentence did the system believe that was false ("this message was proven", "these five signers are independent", "this price is fair")? **Amplifier**: what turned a small foothold into a large loss (a flash loan, one key that controlled everything, a batch of chained steps, copycats)? **Recovery**: did anything get the money back, and who had the power to do it? The first two point to the defense; the third tells you how large the impact could be; the fourth tells you who is really in charge.

To see the pattern in numbers, measure each root-cause family's share of the losses:

$$
s_c = \frac{L_c}{\sum_{k} L_k}
$$

where \(L_c\) is the total reported loss of category \(c\) in the set of cases you are measuring, the sum runs over every category \(k\) in the same set, and \(s_c\) is that category's share, between 0 and 1.

> [!EXAMPLE] Keys' share, three ways
> Over the whole casebook (lower bounds, bZx not summed) the five key and infrastructure cases total \(624 + 1{,}440 + 285.26 + 290 + 130 = 2{,}769.26\) million dollars out of \(5{,}136.96\) million, so \(s_{\text{keys}} = 2{,}769.26 / 5{,}136.96 \approx 53.9\%\). Split by era: 2016–2023 gives \(624 / 2{,}212.3 \approx 28.2\%\) (Ronin is the only key case), while 2025–2026 gives \(2{,}145.26 / 2{,}924.66 \approx 73.4\%\). Same formula, same definitions; the attackers changed.

Filter the casebook yourself, by root cause and by era, and follow each case to the lesson that teaches its defense:

::demo[hack-casebook]

### ② Code that did what it said: contract and toolchain cases

These are the cases [[vulnerabilities]] and [[audits]] were written for. In each, the contract executed its code faithfully; the code encoded a false assumption.

**The DAO (June 2016)** paid before it updated its ledger, so a recursive callback withdrew again and again: 3.6M ETH, about a third of the 11.5M ETH it held. Ethereum hard-forked at block 1,920,000 on July 20, 2016 to return the funds, and the unforked chain continued as Ethereum Classic ([[crypto-history]]). The defense is the checks-effects-interactions order plus a reentrancy guard.

**Parity (2017)** was an access-control failure twice. In July, `initWallet` could be called again after initialization through the wallet's `delegatecall` fallback, so an attacker made itself owner and took 153,037 ETH. In November, a user initialized the shared library contract itself, became its owner and self-destructed it, freezing over 500,000 ETH in every wallet that relied on it. The defenses are initializers that run exactly once, `_disableInitializers()` in implementation constructors, and no blanket forwarding of calls ([[deploy-upgrade]]).

**Poly Network (August 2021)** was a confused deputy: a privileged cross-chain manager could be steered into calling the contract that stored its own keeper keys, and crafted messages replaced them, moving about $611M across three chains. The attacker returned the funds by August 25. The defense is least privilege: a relay that executes other people's messages must never be able to call its own privileged contracts.

**Euler (March 2023)** had a `donateToReserves` function that did not check the donor's account health. The attacker made its own position insolvent on purpose, then liquidated it from a second account at a discount larger than the loss: about $197M. Unusually, about $240M of assets came back by April 3, 2023. An invariant such as "no action may leave the caller's account insolvent", fuzzed across every function, is the kind of check that finds this ([[testing]]).

**Balancer v2 (November 2025)** rounded the wrong way. Exact-out swaps rounded down while scaling amounts, each error below one base unit; with pool balances pushed very low and many steps chained in one `batchSwap`, the errors moved Composable Stable Pool prices, and about $116–128M left across six chains (rekt.news gives $128M). Part of it was later recovered or frozen; reported figures range from about $21M to about $38M. The defense: round in the protocol's favor, and treat tiny balances as an attack surface ([[defi-attacks]] walks through the mechanism).

Two cases broke *beneath* the contract. **Curve/Vyper (July 2023)**: Vyper 0.2.15, 0.2.16 and 0.3.0 gave each function its own storage slot for the same `@nonreentrant` key, so the "one lock" was several, and cross-function reentrancy drained about $69.3M from several Curve pools. **Cetus on Sui (May 2025)**: the overflow guard in `checked_shlw`, in a shared math library, tested the wrong bound, so a deposit of one unit in a narrow range minted enormous liquidity; about $223M was taken, and Sui validators froze about $162M of it ([[move-chains]]). Neither bug was visible in the protocol's own source. **The compiler and the libraries are part of what you trust**, so pin their versions, follow their advisories and test the protections themselves (does the lock actually block a second function?), not just your use of them.

### ③ Verifiers that believed a lie: bridge and proof bugs

A bridge's whole job is to decide whether a message from another chain is real ([[bridges]] takes the designs apart). When the verification code is wrong, the attacker does not need a key: they present something false and the verifier accepts it.

- **Wormhole (February 2022).** The Solana-side signature check could be spoofed through a deprecated system-instructions check, so 120,000 wETH (about $326M) was minted with no backing. Jump Crypto replaced the ETH within about a day.
- **Nomad (August 2022).** A routine upgrade initialized the value `0x00` as a trusted root, which meant every message counted as proven. Once the first attacker showed the way, a crowd copied the transaction with their own addresses, and about $190M left in about 2.5 hours. What broke it was not the original design but an upgrade, which is new code.
- **Liquid Network (September 2026).** On this Bitcoin sidechain, a range-proof verification cache used a key that did not cover every input, so different inputs could share a cached "valid" result. About 4,000 unbacked L-BTC (about $320M) were minted, according to rekt.news, and the normal peg-out paid them. About 3,400 BTC came back within 24 hours; 598 BTC did not, and the self-described "whitehats" are disputed. No key was compromised.

The common defense is to treat verification code as the most critical code in the system: audit every input the verifier reads, test the rejection paths as hard as the acceptance paths ("an unproven message is never accepted" is an invariant you can fuzz), and re-review every upgrade to it. Formal methods earn their cost here, because the property is precise ([[audits]]).

### ④ Prices that could be pushed: market and oracle cases

Here nothing was broken. The attacker used the protocol exactly as written, after moving a number it trusted.

**bZx (February 2020)** hosted the first well-known **flash-loan** attacks: borrow a large amount for the length of one transaction, move a thin on-chain price, profit from a protocol that read that price, repay. The dollar amounts were small by later standards: Qin et al. measured returns beyond 500,000% and showed that the two attacks could have been optimized to profits of about $829.5k and $1.1M. The lesson was the shape, not the size. **Mango Markets (October 2022)**, about $115M, pushed up the price of a thin market and borrowed against it; Avraham Eisenberg's convictions were vacated on May 23, 2025, and prosecutors appealed. **Tectonic on Cronos (August 2026)**, according to rekt.news, looped a governance token with a 20% collateral factor 98 times in one transaction to inflate its value about 195×, and borrowed $120.4M; Cronos validators then rolled back 10,961 blocks, recovering $111.2M.

The defenses are prices that are expensive to move (time-weighted averages, oracle networks), borrow caps on thin collateral, and conservative listings. [[oracles]] and [[defi-attacks]] derive the profit condition these attacks satisfy; this lesson only files them.

### ⑤ Keys, people and infrastructure: where the big money went

The largest cases share one feature: the attacker did not find a bug. They acquired the authority to move money, or tricked the people who had it.

> [!HISTORY] Ronin, March 2022: five of nine
> Axie Infinity's Ronin bridge released funds when 5 of its 9 validators signed. The attacker held 4 keys run by Sky Mavis, plus an allowlist signature from the Axie DAO that had never been revoked. Five signatures, about $624M (173,600 ETH and 25.5M USDC), and nobody noticed for six days. The theft was reportedly attributed to North Korea's Lazarus group. A 5-of-9 threshold looks strong on paper; in practice, most of the keys sat in one organization, plus one forgotten permission.

**Bybit (February 2025)**, about $1.44–1.5B, remains the largest crypto theft on record. As [[opsec]] told in detail: a Safe{Wallet} developer's machine was compromised, malicious JavaScript was planted in the web app, and during a routine transfer the signers' hardware wallets signed a `delegatecall` that swapped Bybit's Safe for a malicious implementation. The FBI attributed it to North Korea's TraderTraitor group. **Drift (April 2026)**, about $285M according to rekt.news, followed a roughly six-month social-engineering campaign that compromised contributor keys; the admin was a 2-of-5 multisig with zero timelock, so the attacker could act the moment two keys were in hand. **Coldcard (July 2026)**, about $130M, came from a firmware build error on Mk2/Mk3 hardware wallets that swapped hardware randomness for a predictable generator, so seeds could be guessed; those seeds cannot be repaired, only abandoned ([[wallets-keys]]).

> [!WARN] KelpDAO: infrastructure plus one setting
> According to rekt.news, on April 18, 2026 attackers replaced binaries on two LayerZero RPC node clusters and fed forged chain state to KelpDAO's rsETH route, which was configured with a **single verifier** (a 1-of-1 DVN). That verifier signed a fake message saying 116,500 rsETH had been burned on another chain, and the adapter released about $290M. The stolen rsETH was posted as collateral on Aave, which faced about $123–230M of potential bad debt, and Arbitrum's Security Council froze 30,766 ETH. The messaging layer supported several independent verifiers; the application ran with one. LayerZero said it will stop signing for single-verifier configurations.

Why do these cases dominate the dollar totals? Think in **expected loss**: for each way things can fail, the chance it happens times how much it can reach.

$$
\E[L] = \sum_{i} p_i \, I_i
$$

where \(\E[L]\) is the expected loss over a period (say a year), \(i\) runs over the failure modes, \(p_i\) is the probability that failure mode \(i\) happens in that period, and \(I_i\) its impact: the value that failure can reach.

> [!EXAMPLE] A vault bug versus an admin key, with illustrative numbers
> Take an admin multisig that controls an illustrative $1,000,000 and a per-signer compromise chance \(c = 5\%\). Using the theft formula from [[opsec]], a 2-of-5 setup (Drift's shape) is stolen with probability 2.26%, so \(\E[L] = 0.0226 \times \$1{,}000{,}000 \approx \$22{,}600\). Harbor's 3-of-5 gives 0.116%, so \(\E[L] \approx \$1{,}160\). Now a code bug in HarborVault with a much higher illustrative probability, \(p = 5\%\), but an impact capped by what the vault holds, 11 ETH \(= 11 \times \$2{,}700 = \$29{,}700\): \(\E[L] = 0.05 \times \$29{,}700 = \$1{,}485\). **A key's impact is everything the key controls**, often a whole treasury or cold wallet; a code bug's impact is usually one contract's balance. That is why one key failure can outweigh years of contract bugs.

Match each case to the defense that would have cut its root cause, and notice how many "safe-sounding" answers miss:

::demo[hack-casebook-defence]

### ⑥ The numbers, the caveats and the state of play (2026)

A casebook is a hand-picked sample, so check the pattern against full-year totals. Chainalysis counts stolen funds across all incidents it tracks, and attributes a share to North Korea-linked groups (DPRK).

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="Stolen funds per year 2022 to 2025, with the North Korea-linked share for 2023 to 2025">
<line x1="70" y1="200" x2="620" y2="200" class="fx-axis"/>
<line x1="70" y1="157.5" x2="620" y2="157.5" class="fx-grid"/><line x1="70" y1="115" x2="620" y2="115" class="fx-grid"/><line x1="70" y1="72.5" x2="620" y2="72.5" class="fx-grid"/><line x1="70" y1="30" x2="620" y2="30" class="fx-grid"/>
<text x="62" y="204" text-anchor="end" class="fx-t-sm">$0</text><text x="62" y="161" text-anchor="end" class="fx-t-sm">$1B</text><text x="62" y="119" text-anchor="end" class="fx-t-sm">$2B</text><text x="62" y="76" text-anchor="end" class="fx-t-sm">$3B</text><text x="62" y="34" text-anchor="end" class="fx-t-sm">$4B</text>
<rect x="110" y="42.75" width="80" height="157.25" class="fx-fill-muted"/><text x="150" y="36" text-anchor="middle" class="fx-t-b">$3.7B</text>
<rect x="240" y="127.75" width="80" height="44.18" class="fx-fill-muted"/><rect x="240" y="171.93" width="80" height="28.07" class="fx-fill-red"/><text x="280" y="190" text-anchor="middle" class="fx-t-inv">39%</text><text x="280" y="121" text-anchor="middle" class="fx-t-b">$1.7B</text>
<rect x="370" y="106.5" width="80" height="36.55" class="fx-fill-muted"/><rect x="370" y="143.05" width="80" height="56.95" class="fx-fill-red"/><text x="410" y="176" text-anchor="middle" class="fx-t-inv">61%</text><text x="410" y="100" text-anchor="middle" class="fx-t-b">$2.2B</text>
<rect x="500" y="55.5" width="80" height="58.65" class="fx-fill-muted"/><rect x="500" y="114.15" width="80" height="85.85" class="fx-fill-red"/><text x="540" y="162" text-anchor="middle" class="fx-t-inv">59%</text><text x="540" y="49" text-anchor="middle" class="fx-t-b">$3.4B+</text>
<text x="150" y="218" text-anchor="middle" class="fx-t">2022</text><text x="280" y="218" text-anchor="middle" class="fx-t">2023</text><text x="410" y="218" text-anchor="middle" class="fx-t">2024</text><text x="540" y="218" text-anchor="middle" class="fx-t">2025</text>
<rect x="150" y="231" width="12" height="12" class="fx-fill-red"/><text x="168" y="241" class="fx-t-sm">North Korea-linked (DPRK)</text>
<rect x="360" y="231" width="12" height="12" class="fx-fill-muted"/><text x="378" y="241" class="fx-t-sm">other (2022: not split here)</text>
</svg>
<figcaption>Figure 2 · Stolen funds per year, per Chainalysis (2022 and 2023 totals from its January 2024 report, 2024 and 2025 from the December reports of those years; 2023's DPRK share uses the figure revised in December 2024, $660.5M). Bars are to scale; percentages are DPRK's share of that year's total, \(d_t = D_t / L_t\).</figcaption>
</figure>

The share attributed to one actor is the same formula as before, applied to a year:

$$
d_t = \frac{D_t}{L_t}
$$

where \(D_t\) is the value stolen by DPRK-linked groups in year \(t\) and \(L_t\) the total stolen that year. For 2025: \(d = 2.02 / 3.4 \approx 59.4\%\). Because Chainalysis reports the 2025 total as *more than* $3.4B, this is an upper bound: a larger denominator gives a smaller share. For 2024: \(1.34 / 2.2 \approx 60.9\%\), which Chainalysis rounds to 61%. For 2023, with the revised figure: \(0.6605 / 1.7 \approx 38.9\%\).

> [!FACT] Stolen funds and who took them, as of September 2026
> - **2024** (Chainalysis): $2.2B across 303 incidents; DPRK $1.34B across 47 incidents, 61%; private-key compromises were **43.8%** of stolen value.
> - **2025** (Chainalysis, January to early December): more than $3.4B; Bybit alone about 44%; DPRK **$2.02B** (+51%), 76% of service compromises and $6.75B all-time; personal wallets 20% ($713M) across 158,000 incidents; DeFi hack losses "remained suppressed" even as value locked recovered; DPRK laundering takes about 45 days.
> - **2026 so far**: no Chainalysis mid-year figure exists as of late September, so name incidents instead of a total. The five 2026 cases in this casebook alone reportedly total about $1.15B gross (Drift, KelpDAO, Coldcard, Tectonic, Liquid), though much of Tectonic's and Liquid's was recovered. DefiLlama's database counts about $21.1B across 1,288 hacks of all kinds up to September 24, 2026, by its own classification.

Four caveats make you a better reader of any hack statistic:

- **Numbers are revised.** Chainalysis first put DPRK's 2023 take at about $1.0B, then revised it to $660.5M a year later. Always cite the report year.
- **Gross is not net.** Poly Network's $611M was returned, Euler's attacker sent back about $240M, Tectonic's was mostly rolled back. A casebook of gross amounts overstates final losses; a list of net losses hides how close the disasters came.
- **Categories are judgment calls.** KelpDAO was infrastructure compromise *and* a configuration choice; Nomad was a verification bug *introduced by an upgrade*. Different trackers file the same case differently.
- **Recovery reveals power.** Sui validators froze funds after Cetus, Cronos validators rolled back 10,961 blocks after Tectonic, Arbitrum's Security Council froze ETH after KelpDAO. Each recovery helped victims and showed exactly who can override "code is law". [[threat-model]] asks you to name those parties for your own system.

> [!REMI] Harbor's checklist, audited against the casebook
> Remi's table now has one column more: the case that proves each line matters.
>
> | Harbor checklist line | Case that proves it |
> |---|---|
> | CEI + `nonReentrant` on every writer in HarborVault | The DAO; Curve/Vyper (test the lock itself) |
> | `_disableInitializers()`, proxy initialized atomically | Parity |
> | every upgrade reviewed like new code, with invariants | Nomad, Euler |
> | round toward the protocol; no tiny-balance edge cases | Balancer v2, Cetus |
> | 3-of-5 Safe on separate hardware, 48 h timelock | Ronin, Drift |
> | signers compare the Safe hash on the device | Bybit |
> | HBR bridged only over routes with several verifiers | KelpDAO, Wormhole |
> | no lending against HBR without caps and a manipulation-resistant oracle | Mango, Tectonic |
>
> Two lines had no case attached when Remi started: "revoke stale permissions" and "signing keys never touch email". Ronin and Drift filled them in.

## @analogy
Think of an air-accident investigation board. After every crash, investigators recover the wreckage, reconstruct the sequence, and publish a report that names a probable cause and makes recommendations. Nobody reads those reports for the drama. Engineers and pilots read them because every line of a pre-flight checklist exists because someone once crashed without it. Reading enough reports, you also see the pattern move: once one kind of failure is engineered out, the remaining accidents start somewhere else, and the checklists follow.

The hack casebook is the same institution for crypto. Each post-mortem names an entry point (the layer that failed), a probable cause (the assumption that was false) and a recommendation (the defense). Remi's security checklist is the pre-flight checklist, and each of its lines is paid for by someone else's loss. The pattern has moved too: contract bugs have been partly engineered out by better compilers, audits and invariants, and the large losses now start with people and machines.

Where the analogy breaks: aircraft do not want to crash, and weather does not adapt to your checklist. Crypto attackers are intelligent, well funded and patient, and they read the same post-mortems you do, so every published defense also tells them where to go next. Air investigators get the black box and full cooperation; a crypto post-mortem is often written by the victim while the stolen funds are being laundered, which is why the numbers carry ranges and later revisions.

## @misconceptions
- **“Most crypto theft comes from smart-contract bugs.”** — That was true of the early years. In 2024 private-key compromises alone were 43.8% of stolen value, and 2025 was dominated by Bybit, a front-end and signing compromise; Chainalysis described DeFi hack losses as "suppressed".
- **“An audited protocol cannot be hacked.”** — GMX v1, Cetus and Balancer v2 were mature, reviewed protocols and still lost money to code bugs, and no code audit covers keys, front ends or configuration, where the largest recent losses came from.
- **“Stolen crypto is gone forever, because blockchains never roll back.”** — Poly Network's and Euler's attackers returned funds, Sui validators froze about $162M after Cetus, and Cronos rolled back 10,961 blocks after Tectonic. Those recoveries are real, and they also show who holds override power.
- **“The biggest hacks are the 2022 bridge hacks.”** — The largest theft on record is Bybit (February 2025, about $1.44–1.5B), and 2026 added Liquid Network (about $320M) and KelpDAO (about $290M).
- **“A hack total is a precise number.”** — Amounts are reported at the time, in ranges, gross of recoveries, and revised: DPRK's 2023 figure fell from about $1.0B to $660.5M between two Chainalysis reports.

## @takeaways
- Read every incident with four questions: entry point, broken assumption, amplifier, recovery; the first two point to the defense.
- In this casebook, key and infrastructure compromise went from about 28% of reported losses (2016–2023) to about 73% (2025–2026); full-year data agrees, with private keys at 43.8% of 2024's losses and Bybit about 44% of 2025's.
- North Korea-linked groups took about \(2.02 / 3.4 \approx 59\%\) of 2025's stolen funds (an upper bound, since the total was "more than" $3.4B) and about 61% in 2024.
- Keys dominate because expected loss is probability times impact, and a key's impact is everything it controls; a code bug is usually capped by one contract's balance.
- Every case maps to a defense already in this course: CEI and access control, upgrade review and invariants, rounding toward the protocol, several verifiers, manipulation-resistant oracles, thresholds and timelocks, and verifying what you sign.

## @quiz
1. Ronin's bridge needed 5 of 9 validator signatures, yet about $624M was taken. What was the root cause?
   - [ ] A reentrancy bug in the bridge contract
   - [x] The attacker controlled 4 keys run by one company plus a never-revoked allowlist signature, so the signers were not independent
   - [ ] An oracle reported a wrong ETH price
   - [ ] The Vyper compiler miscompiled the multisig
   > A threshold only protects you if the keys fail independently. Four keys in one organization plus a stale permission turned 5-of-9 into a much weaker gate, and without outflow monitoring the theft went unnoticed for six days.
2. At Nomad, a routine upgrade made every message count as proven. Which defense targets that root cause most directly?
   - [ ] A larger bug bounty
   - [ ] A higher multisig threshold for the bridge admin
   - [ ] A time-weighted average price oracle
   - [x] Reviewing every upgrade like new code, with an invariant test that an unproven message is never accepted
   > The bug arrived with the upgrade, which initialized `0x00` as a trusted root. An upgrade is new code; an invariant on the rejection path would have failed immediately. A bounty pays after the fact, and neither a threshold nor an oracle touches message verification.
3. Chainalysis reported more than $3.4B stolen in 2025, with North Korea-linked groups taking about $2.02B. What is their share, and how should you read it?
   - [x] About 59%, and an upper bound, because the total was "more than" $3.4B
   - [ ] About 41%, because \(3.4 - 2.02 = 1.38\)
   - [ ] About 169%, because \(3.4 / 2.02 \approx 1.69\)
   - [ ] Exactly 76%, the share quoted for service compromises
   > \(d = D / L = 2.02 / 3.4 \approx 59.4\%\). A larger true total would make the share smaller, so 59% is a ceiling. The 76% figure is DPRK's share of *service* compromises, a different denominator.
4. Why do key compromises produce the largest single losses, even though code bugs are more common?
   - [ ] Because private keys are easier to guess than contract bugs are to find
   - [ ] Because audits make code bugs impossible
   - [x] Because a key's impact is everything it controls, while a code bug is usually capped by one contract's balance
   - [ ] Because stolen keys cannot be traced on-chain
   > Expected loss is \(\sum_i p_i I_i\). A key controlling a whole cold wallet or treasury has an enormous \(I\), so even a small \(p\) dominates; a vault bug's \(I\) is what that vault holds. Keys are not easy to guess (Coldcard's was a firmware defect), and audits reduce but do not remove code bugs.
5. KelpDAO's rsETH route accepted messages confirmed by a single verifier, and forged chain state from compromised servers released about $290M. What is the transferable lesson?
   - [ ] Bridges are unsafe and should never be used
   - [x] Configuration is part of security: require several independent verifiers and data sources, even when the protocol makes one possible
   - [ ] Make the rsETH contract immutable
   - [ ] Add a reentrancy guard to the bridge adapter
   > According to rekt.news, the messaging layer supported several independent verifiers and the application ran with one. With several, the attacker must fool several at once. The contracts were not the weak point, so immutability or a reentrancy guard would not have helped.

## @further
- [rekt.news leaderboard](https://rekt.news/leaderboard/) — the running list of the largest incidents, each linked to a post-mortem.
- [Chainalysis: crypto hacking and stolen funds (2025 data)](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — the yearly totals and the North Korea share used in this lesson.
- [FBI/IC3 public service announcement on the Bybit theft](https://www.ic3.gov/PSA/2025/PSA250226) — the attribution of the largest theft on record.
- [Qin et al. on flash-loan attacks (arXiv, 2020)](https://arxiv.org/abs/2003.03810) — the academic analysis of the bZx attacks and how far they could have been optimized.
- [Euler: behind the scenes of the exploit recovery](https://www.euler.finance/blog/war-peace-behind-the-scenes-of-eulers-240m-exploit-recovery) — a rare first-hand account of how stolen funds came back.
- [DefiLlama hacks database](https://defillama.com/hacks) — every incident it tracks, filterable by year, chain and technique.

## @next
The casebook showed how value held on-chain gets stolen. The next stage asks the question underneath: why should value sit in a token at all, and should Harbor have one? [[token-types]] sorts tokens by the rights they carry and where their value comes from.
