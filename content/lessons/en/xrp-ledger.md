---
id: xrp-ledger
prereqs: consensus-problem, stablecoins, amm, appchains
demo: xrp-ledger
---

# The XRP Ledger: Payments, Consensus & RLUSD

## @hook
Most blockchains pay their validators to behave. The XRP Ledger pays them nothing, lets every server choose whom it trusts, and still settles a payment in about four seconds with no mining and no staking. How can that be safe, and what exactly are you trusting instead?

## @bridge
[[appchains]] closed our tour of chain *designs* with chains that pick their own validators. This stage visits named networks, each in the same order: the problem it set out to solve, the design, the token, what runs on it today, the criticisms with the best defense, and what Harbor could do with it. We start with the XRP Ledger (XRPL), live since 2012 and built for payments, the job that [[stablecoins]] do on every chain. It stress-tests the voting math of [[consensus-problem]]: what happens when servers do not even agree on *who* the voters are? This lesson builds Idea ② — verification — and touches Idea ④ — incentives, because here nobody is paid to validate.

## @intuition
Picture a payment network designed before smart contracts were fashionable. Its designers wanted three things: payments that are final in seconds, fees too small to notice, and currency exchange built into the ledger itself, so that dollars can turn into euros without a separate exchange. In 2012 they launched the XRP Ledger with a native asset, XRP, and a consensus method that uses neither mining nor staking.

Here is the whole idea in four beats.

1. **Everyone keeps a list.** Every server is configured with a **Unique Node List (UNL)**: the validators it trusts not to collude. A validator is simply a server that publishes signed opinions about what the next ledger should contain. In September 2026 the default list has 35 validators.
2. **Validators propose, then converge.** Every few seconds each validator proposes a set of transactions for the next ledger. Transactions that too few trusted validators include are dropped from the proposal, and the bar rises round after round.
3. **Four out of five seal the page.** When at least **80%** of a server's UNL signs the *same* resulting ledger, that ledger is final for that server. There is no longest-chain race and no waiting for extra confirmations.
4. **Nobody gets paid.** There is no block reward and no staking yield. Every transaction burns a tiny fee, at least 10 drops (0.00001 XRP), and that XRP is destroyed.

<figure>
<svg viewBox="0 0 700 210" role="img" aria-label="One XRPL consensus round from transactions to a validated ledger">
<defs><marker id="xrp-ledger-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="20" width="124" height="48" rx="8" class="fx-box"/><text x="70" y="40" text-anchor="middle" class="fx-t-b">Transactions</text><text x="70" y="57" text-anchor="middle" class="fx-t-sm">arrive at servers</text>
<rect x="146" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="208" y="40" text-anchor="middle" class="fx-t-b">Propose</text><text x="208" y="57" text-anchor="middle" class="fx-t-sm">round 1: ≥ 50%</text>
<rect x="284" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="346" y="40" text-anchor="middle" class="fx-t-b">Re-propose</text><text x="346" y="57" text-anchor="middle" class="fx-t-sm">the bar rises</text>
<rect x="422" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="484" y="40" text-anchor="middle" class="fx-t-b">Agree</text><text x="484" y="57" text-anchor="middle" class="fx-t-sm">≥ 80% same set</text>
<rect x="560" y="20" width="124" height="48" rx="8" class="fx-ok"/><text x="622" y="40" text-anchor="middle" class="fx-t-b">Validated</text><text x="622" y="57" text-anchor="middle" class="fx-t-sm">28 of 35 sign</text>
<line x1="132" y1="44" x2="143" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="270" y1="44" x2="281" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="408" y1="44" x2="419" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="546" y1="44" x2="557" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/>
<rect x="170" y="141" width="40" height="39" class="fx-fill-orange"/><text x="190" y="134" text-anchor="middle" class="fx-t-sm">50%</text>
<rect x="250" y="130" width="40" height="50" class="fx-fill-orange"/><text x="270" y="123" text-anchor="middle" class="fx-t-sm">65%</text>
<rect x="330" y="126" width="40" height="54" class="fx-fill-orange"/><text x="350" y="119" text-anchor="middle" class="fx-t-sm">70%</text>
<rect x="464" y="118" width="40" height="62" class="fx-fill-green"/><text x="484" y="111" text-anchor="middle" class="fx-t-sm">80%</text>
<line x1="150" y1="180" x2="530" y2="180" class="fx-axis"/>
<text x="150" y="200" class="fx-t-sm">threshold to keep a disputed transaction (simplified steps)</text>
<text x="560" y="140" class="fx-t-sm">≈ 3.9 s per ledger</text><text x="560" y="156" class="fx-t-sm">(Sept 2026)</text>
<text x="10" y="100" class="fx-t-sm">dropped transactions</text><text x="10" y="116" class="fx-t-sm">wait for the next ledger</text>
</svg>
<figcaption>Figure 1 · One consensus round. A transaction survives only if a rising share of your trusted validators also includes it; a ledger is final once 80% of your list signs the same result. Nothing is mined, nothing is staked, and a transaction that misses the cut simply waits a few seconds for the next ledger.</figcaption>
</figure>

Compare this with what you know. In Ethereum ([[ethereum-consensus]]) everybody agrees on the validator set because it is written in the chain: whoever staked 32 ETH is in. On the XRPL, the validator set is a *configuration choice* each server makes. That is the design's boldest idea and its most debated one. If everybody's lists overlap enough, everybody ends up with the same ledger. If two groups trust lists that barely overlap, they could each finalize a different history. You will measure exactly how much overlap is enough in section ① and in the simulator at the end.

> [!REMI] A prize run across borders
> The first Harbor Cup ends with prize money for players in many countries. Remi has heard that the XRP Ledger was built for exactly this: cheap cross-border payments, a Ripple-issued dollar called RLUSD, and currency exchange inside the ledger. Before choosing, Remi wants to know what a payout costs, what a winner must set up first, and whom Harbor would be trusting.

> [!THINK] Validators on the XRPL earn nothing: no block reward, no fees, no staking yield. Why would anyone run one?
> Predict before you open the answer.
> ---
> For the same reason companies run their own mail servers: they depend on the service. Exchanges, stablecoin issuers, payment firms, universities, and Ripple itself need the ledger to work and to be neutral, and running a validator gives them a voice when new features are voted on. The XRPL FAQ argues that paying validators would "warp" their behavior. The cost of the choice: a validator set drawn from institutions that have a business reason to show up, not from anyone with capital, which is part of the centralization debate in section ⑥.

We'll take it in six parts:

- ① Consensus: trusted lists, rising thresholds, an 80% quorum
- ② Accounts, reserves, fees, and a fixed supply
- ③ Tokens, trust lines, and an exchange inside the ledger
- ④ The payments toolkit and its compliance switches
- ⑤ XRP, Ripple, and RLUSD
- ⑥ Trade-offs, criticisms, and what Harbor could use

## @mechanics

### ① Consensus: trusted lists, rising thresholds, an 80% quorum

**The lists.** Each server's UNL names the validators whose votes it counts. Anyone can run a validator; the XRPL's own FAQ counts "150+ validators" on the network in 2026. What matters is the **default UNL**, the list most servers load unchanged. On 2026-08-24 Ripple and the XRP Ledger Foundation published identical default lists of **35 validators**, and Ripple runs one of them. The list-publishing role moved to a new XRPL Foundation key and URL; the old publisher shut down on 2025-09-30.

**The rounds.** At each ledger close, every validator broadcasts a *proposal*: the set of candidate transactions it wants in the next ledger. A transaction some validators include and others do not is *disputed*. In each new round a validator keeps a disputed transaction only if at least a threshold share of its UNL includes it, and that threshold rises: from 50% in the first round to 80% at the end (the demo uses the simplified steps 50, 65, 70, and 80%). A transaction that does not make it is not lost; it waits for the next ledger, a few seconds later. Once 80% agree on the set, each validator applies it and signs a *validation* of the resulting ledger hash.

**The quorum.** A server considers a ledger fully validated when a quorum of its UNL has signed the same hash:

$$
Q = \lceil 0.8\,n \rceil, \qquad k_{\text{halt}} = n - Q + 1
$$

where \(n\) is the number of validators on your UNL, \(Q\) the signatures you need (the *validation quorum*), and \(k_{\text{halt}}\) the number of validators that must go silent (or vote differently) to stop you from validating anything. For the default list, \(n = 35\) gives \(Q = \lceil 28 \rceil = 28\), which is exactly the `validation_quorum` a live server reported on 2026-09-27, and \(k_{\text{halt}} = 35 - 28 + 1 = 8\). Ledgers then close about every **3.87 seconds** on average (the last 100,000 ledgers before ledger 107,267,407, read on 2026-09-27).

Set that against the \(n \ge 3f + 1\) rule from [[consensus-problem]]. A classic BFT protocol keeps running with up to a third of validators faulty and needs a two-thirds quorum. The XRPL makes a different trade: it keeps running only while **no more than 20%** of trusted validators are faulty or offline (7 of the 35 on the default list), but corrupting it into validating an invalid transaction would take **80% or more** colluding (28 of 35). Less tolerance for silence, a higher bar for lies.

**Overlap.** Now the hard part. Suppose side A trusts UNL A and side B trusts UNL B, two lists of \(n\) validators that share \(m\) of them. A quorum on side A can use all \(n - m\) validators that only A trusts plus \(Q - (n - m)\) shared ones; the same holds for B. Two such quorums are forced to share at least

$$
2\big(Q - (n - m)\big) - m = 2Q - 2n + m
$$

validators, where \(m\) is the number of shared validators. If more than \(f\) of them must be shared, at least one *honest* validator signed on both sides, and an honest validator never signs two different ledgers of the same height. So a fork is impossible by counting alone when

$$
m \;\ge\; 2n - 2Q + f + 1
$$

where \(f\) is the number of faulty validators (assume, pessimistically, that they all sit in the shared part and tell each side what it wants to hear). With full overlap (\(m = n\)) the condition becomes \(f \le 2Q - n - 1\), exactly the safety bound from [[consensus-problem]]: for the default list, \(2 \times 28 - 35 - 1 = 20\) liars. Every validator the two lists do not share eats into that margin one for one.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Two overlapping UNLs and the minimum intersection of two quorums">
<rect x="50" y="30" width="156" height="30" rx="6" class="fx-box"/><text x="128" y="50" text-anchor="middle" class="fx-t">A only: 13</text>
<rect x="206" y="30" width="264" height="30" rx="6" class="fx-box2"/><text x="338" y="50" text-anchor="middle" class="fx-t-b">shared: m = 22</text>
<rect x="470" y="30" width="156" height="30" rx="6" class="fx-box"/><text x="548" y="50" text-anchor="middle" class="fx-t">B only: 13</text>
<circle cx="56" cy="84" r="4" class="fx-fill-orange"/><circle cx="68" cy="84" r="4" class="fx-fill-orange"/><circle cx="80" cy="84" r="4" class="fx-fill-orange"/><circle cx="92" cy="84" r="4" class="fx-fill-orange"/><circle cx="104" cy="84" r="4" class="fx-fill-orange"/><circle cx="116" cy="84" r="4" class="fx-fill-orange"/><circle cx="128" cy="84" r="4" class="fx-fill-orange"/><circle cx="140" cy="84" r="4" class="fx-fill-orange"/><circle cx="152" cy="84" r="4" class="fx-fill-orange"/><circle cx="164" cy="84" r="4" class="fx-fill-orange"/><circle cx="176" cy="84" r="4" class="fx-fill-orange"/><circle cx="188" cy="84" r="4" class="fx-fill-orange"/><circle cx="200" cy="84" r="4" class="fx-fill-orange"/>
<circle cx="212" cy="84" r="4" class="fx-fill-muted"/><circle cx="224" cy="84" r="4" class="fx-fill-muted"/><circle cx="236" cy="84" r="4" class="fx-fill-muted"/><circle cx="248" cy="84" r="4" class="fx-fill-muted"/><circle cx="260" cy="84" r="4" class="fx-fill-muted"/><circle cx="272" cy="84" r="4" class="fx-fill-muted"/><circle cx="284" cy="84" r="4" class="fx-fill-muted"/><circle cx="296" cy="84" r="4" class="fx-fill-red"/><circle cx="308" cy="84" r="4" class="fx-fill-red"/><circle cx="320" cy="84" r="4" class="fx-fill-red"/><circle cx="332" cy="84" r="4" class="fx-fill-red"/><circle cx="344" cy="84" r="4" class="fx-fill-red"/><circle cx="356" cy="84" r="4" class="fx-fill-red"/><circle cx="368" cy="84" r="4" class="fx-fill-red"/><circle cx="380" cy="84" r="4" class="fx-fill-green"/><circle cx="392" cy="84" r="4" class="fx-fill-muted"/><circle cx="404" cy="84" r="4" class="fx-fill-muted"/><circle cx="416" cy="84" r="4" class="fx-fill-muted"/><circle cx="428" cy="84" r="4" class="fx-fill-muted"/><circle cx="440" cy="84" r="4" class="fx-fill-muted"/><circle cx="452" cy="84" r="4" class="fx-fill-muted"/><circle cx="464" cy="84" r="4" class="fx-fill-muted"/>
<circle cx="476" cy="84" r="4" class="fx-fill-blue"/><circle cx="488" cy="84" r="4" class="fx-fill-blue"/><circle cx="500" cy="84" r="4" class="fx-fill-blue"/><circle cx="512" cy="84" r="4" class="fx-fill-blue"/><circle cx="524" cy="84" r="4" class="fx-fill-blue"/><circle cx="536" cy="84" r="4" class="fx-fill-blue"/><circle cx="548" cy="84" r="4" class="fx-fill-blue"/><circle cx="560" cy="84" r="4" class="fx-fill-blue"/><circle cx="572" cy="84" r="4" class="fx-fill-blue"/><circle cx="584" cy="84" r="4" class="fx-fill-blue"/><circle cx="596" cy="84" r="4" class="fx-fill-blue"/><circle cx="608" cy="84" r="4" class="fx-fill-blue"/><circle cx="620" cy="84" r="4" class="fx-fill-blue"/>
<rect x="50" y="102" width="336" height="18" rx="4" class="fx-area-hl"/><text x="56" y="115" class="fx-t-hl">A's quorum: 28 signatures</text>
<rect x="290" y="126" width="336" height="18" rx="4" class="fx-area-ok"/><text x="620" y="139" text-anchor="end" class="fx-t-ok">B's quorum: 28 signatures</text>
<rect x="290" y="74" width="96" height="76" rx="4" fill="none" class="fx-line-bad fx-dash"/>
<text x="338" y="170" text-anchor="middle" class="fx-t-bad">forced overlap: 2Q − 2n + m = 8 validators</text>
<text x="338" y="188" text-anchor="middle" class="fx-t-sm">7 of them may be faulty (red); at least 1 honest one (green) signed both sides —</text>
<text x="338" y="204" text-anchor="middle" class="fx-t-sm">but an honest validator never signs two ledgers, so the two quorums cannot conflict</text>
</svg>
<figcaption>Figure 2 · The counting argument with \(n = 35\), \(Q = 28\), \(m = 22\) and \(f = 7\). Each side's quorum must spill into the shared zone; the two spills overlap in at least 8 validators. With one more faulty validator, or one fewer shared one, the overlap could be all faulty — and two sides could finalize different ledgers.</figcaption>
</figure>

> [!EXAMPLE] How much overlap does the default list need?
> With \(n = 35\) and \(Q = 28\): \(2n - 2Q = 70 - 56 = 14\).
> - No faulty validators: \(m \ge 14 + 0 + 1 = 15\), i.e. the lists must share at least 15 of 35 (43%).
> - Seven faulty (20%, the most a 35-validator list can lose and still gather 28 signatures): \(m \ge 14 + 7 + 1 = 22\), i.e. 63%.
>
> This is only the counting bound for the final signing step. Analyses of the full multi-round protocol by Ripple's own researchers concluded that the real protocol needs considerably more overlap in the worst case — one reason why, in practice, nearly every server runs the same default list.

That last sentence is the heart of the centralization debate. The overlap requirement pushes everyone toward one shared list, and one shared list makes its publishers important. Section ⑥ weighs both sides.

**Changing the rules.** New features ship as *amendments*. An amendment activates only after **more than 80% of trusted validators support it for two continuous weeks**. That is how the features in section ④ went live, and why several finished features were still waiting for votes in September 2026. Settings such as the reserves of section ② change by a separate mechanism, *fee voting*: each validator publishes the values it prefers, and the ledger switches once enough trusted validators vote for the same new value.

### ② Accounts, reserves, fees, and a fixed supply

An XRPL account has an address that starts with `r`, a balance in **drops** (1 XRP = 1,000,000 drops), and a `Sequence` number that plays the role of Ethereum's nonce: each transaction uses the next number, so a signed payment cannot be replayed. The address comes from the same kind of key you met in [[wallets-keys]]. The XRPL supports secp256k1 (and ed25519); from a public key it computes SHA-256, then RIPEMD-160, and encodes the resulting 20-byte *Account ID* in base58 with its own alphabet. Try it with Remi's and Sam's teaching keys:

::demo[xrp-ledger-address]

**Reserves.** An account only exists once it holds a minimum balance, and every object it owns on the ledger (a trust line, an open offer, an escrow, a check, an MPT holding) raises that minimum:

$$
R = R_{\text{base}} + R_{\text{owner}} \cdot k
$$

where \(R\) is the XRP that must stay locked in the account, \(R_{\text{base}}\) the base reserve, \(R_{\text{owner}}\) the owner reserve per object and \(k\) the number of objects the account owns. Since **2024-12-02** the values are \(R_{\text{base}} = 1\) XRP and \(R_{\text{owner}} = 0.2\) XRP, cut from 10 and 2 XRP by a validator fee vote; a live check on 2026-09-27 still read 1 and 0.2 (a further cut was debated in July 2026 without a change). Reserves are the ledger's defense against spam: storing things costs locked capital. They are *locked*, not spent — deleting an object releases its 0.2 XRP.

::demo[xrp-ledger-reserve]

**Fees.** Every transaction pays a cost of at least **10 drops**, and "the XRP is irrevocably destroyed". When the ledger is busy, the cost to get into the current open ledger rises exponentially, so a spammer's costs explode long before honest users are priced out.

**Supply.** All 100 billion XRP were created at genesis; no mechanism can create more. Fees only ever shrink the total:

$$
S_{\text{now}} = S_{\text{genesis}} - \sum_{\text{all tx}} \text{fee}_i
$$

where \(S\) is total supply and the sum runs over every fee ever paid. On 2026-09-27 a live `ledger` call reported `total_coins` = 99,985,608,557 XRP, so \(100{,}000{,}000{,}000 - 99{,}985{,}608{,}557 = 14{,}391{,}443\) XRP have been burned since 2012.

> [!EXAMPLE] Reserves and burns in numbers
> - Harbor's XRPL account with 1 trust line (to RLUSD), 2 open offers, and 1 escrow owns \(k = 4\) objects: \(R = 1 + 0.2 \times 4 = 1.8\) XRP locked.
> - Onboarding 5,000 players, each with a new account plus one trust line: \(5{,}000 \times (1 + 0.2) = 6{,}000\) XRP locked across the players; under the pre-2024 rules \(5{,}000 \times (10 + 2) = 60{,}000\) XRP.
> - Could minimum fees explain the 14.4 million burned XRP? The ledger has closed about 107 million ledgers. Even at 1,000 transactions per ledger, all paying 10 drops: \(1.07 \times 10^{8} \times 10^{3} \times 10 = 1.07 \times 10^{12}\) drops \(= 1.07\) million XRP. So the average fee actually paid over the ledger's life must have been far above the minimum; escalated fees in busy periods and during spam waves are the likely reason.

Ripple, the company, still holds a large share of the supply. Up to **1 billion XRP** is released from its escrow on the 1st of each month, and Ripple usually re-locks 700–900 million; about **31.28 billion** remained in escrow in September 2026, and CoinGecko counted about 62.88 billion XRP circulating (both secondary sources).

### ③ Tokens, trust lines, and an exchange inside the ledger

**Issued tokens and trust lines.** On Ethereum a token is a contract with a balance mapping ([[erc20]]). On the XRPL anyone can *issue* a token without writing code, but a holder must first open a **trust line** to the issuer: a ledger object that says "I accept up to this much of your USD". The balance lives on that trust line. Such a token is literally an IOU — worth what the issuer's promise is worth — which is why the issuer's identity matters so much. Currency codes are three letters or a 40-hex-digit code: RLUSD is `524C555344` (the ASCII bytes of "RLUSD") padded with zeros.

**Multi-Purpose Tokens (MPTs)**, live since October 2025, are a simpler native standard with a fixed maximum supply, an optional transfer fee, holder authorization, clawback, and metadata. Holding one still creates an object and so still costs the 0.2 XRP owner reserve.

**The built-in exchange.** The ledger has native order books (anyone can place an *offer*) and, since **2024-03-22**, automated market makers (XLS-30) that work like the constant-product pools of [[amm]]. A cross-currency payment does not need a DEX contract: the sender states what the receiver must get and the most the sender will spend, and the ledger routes through whichever order books and AMM pools give the better rate, including a hop through XRP when that is cheaper (*auto-bridging*).

```json
{
  "TransactionType": "Payment",
  "Account": "rPS5XbXdBZ6NdNLFMrjyYwQm8yqwcTfRLi",
  "Destination": "rMEftZVHspqPfBvGQTEdDY1RwsVxqGq2zK",
  "Amount": {
    "currency": "524C555344000000000000000000000000000000",
    "issuer": "r… (RLUSD issuer)",
    "value": "25"
  },
  "SendMax": { "currency": "EUR", "issuer": "r…", "value": "24" },
  "Fee": "10",
  "Sequence": 7
}
```

Sam (teaching key, `rPS5…fRLi`) pays Remi (`rMEf…q2zK`) exactly 25 RLUSD while spending at most 24 of a euro token. If no path can deliver 25 RLUSD for 24 euros or less, the whole payment fails; nothing half-happens.

<figure>
<svg viewBox="0 0 700 220" role="img" aria-label="A cross-currency payment routed through the XRPL's order books and AMM">
<defs><marker id="xrp-ledger-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="140" height="34" rx="8" class="fx-box2"/><text x="80" y="32" text-anchor="middle" class="fx-t">EUR issuer</text>
<rect x="540" y="10" width="150" height="34" rx="8" class="fx-box2"/><text x="615" y="32" text-anchor="middle" class="fx-t">RLUSD issuer</text>
<rect x="10" y="94" width="120" height="44" rx="8" class="fx-hl"/><text x="70" y="113" text-anchor="middle" class="fx-t-b">Sam</text><text x="70" y="129" text-anchor="middle" class="fx-t-sm">pays ≤ 24 EUR</text>
<rect x="170" y="94" width="130" height="44" rx="8" class="fx-box"/><text x="235" y="113" text-anchor="middle" class="fx-t-b">EUR/XRP</text><text x="235" y="129" text-anchor="middle" class="fx-t-sm">order book</text>
<rect x="340" y="94" width="150" height="44" rx="8" class="fx-box"/><text x="415" y="113" text-anchor="middle" class="fx-t-b">XRP/RLUSD</text><text x="415" y="129" text-anchor="middle" class="fx-t-sm">AMM pool</text>
<rect x="560" y="94" width="130" height="44" rx="8" class="fx-ok"/><text x="625" y="113" text-anchor="middle" class="fx-t-b">Remi</text><text x="625" y="129" text-anchor="middle" class="fx-t-sm">gets 25 RLUSD</text>
<line x1="130" y1="116" x2="167" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/>
<line x1="300" y1="116" x2="337" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/><text x="318" y="108" text-anchor="middle" class="fx-t-sm">XRP</text>
<line x1="490" y1="116" x2="557" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/>
<line x1="70" y1="94" x2="70" y2="44" class="fx-line-muted fx-dash"/><text x="78" y="72" class="fx-t-sm">trust line</text>
<line x1="625" y1="94" x2="625" y2="44" class="fx-line-muted fx-dash"/><text x="617" y="72" text-anchor="end" class="fx-t-sm">trust line</text>
<path d="M70,138 C70,196 625,196 625,138" fill="none" class="fx-line fx-dash" marker-end="url(#xrp-ledger-ah2)"/>
<text x="348" y="210" text-anchor="middle" class="fx-t-sm">alternative: a direct EUR/RLUSD order book — the ledger picks the cheaper route</text>
</svg>
<figcaption>Figure 3 · One Payment transaction, several hops. The ledger's path-finding compares a direct EUR/RLUSD book with an auto-bridged route through XRP (an order book, then an AMM pool) and uses whichever delivers 25 RLUSD for fewer euros. Both ends hold their tokens on trust lines to the issuers, so each end trusts a different issuer.</figcaption>
</figure>

> [!WARN] Mallory's partial payment
> A Payment can carry the *partial payment* flag, which lets it deliver less than `Amount` if the path runs dry. Mallory sends a shop a payment whose `Amount` says 25 RLUSD but which delivers 0.01. A shop that credits customers by reading `Amount` hands Mallory 25 dollars of goods. The fix: read the `delivered_amount` field in the transaction's result metadata, never `Amount`. The XRPL documentation warns about exactly this trap.

### ④ The payments toolkit and its compliance switches

Instead of general smart contracts, the XRPL mainnet grows by adding built-in transaction types through amendments. As of September 2026 (enable dates confirmed by a live `feature` call on 2026-09-27):

| Feature | Live since | What it does |
|---|---|---|
| Escrow (XRP) | before 2024 | lock XRP until a time or a condition |
| TokenEscrow | 2026-02-12 | the same for issued tokens |
| Payment channels, Checks | before 2024 | off-ledger claims settled in bulk; deferred payments |
| Clawback | 2024-02-08 | an issuer can take back its token |
| DID, PriceOracle | 2024-10-30 / 11-02 | identifiers and on-ledger price data |
| DeepFreeze | 2025-05-04 | an issuer can stop a holder sending and receiving |
| Credentials | 2025-09-04 | attestations such as “passed KYC” |
| MPTokensV1 | 2025-10-01 | Multi-Purpose Tokens |
| PermissionedDomains | 2026-02-04 | allow-lists built from credentials |
| PermissionedDEX | 2026-02-18 | order books only listed members can use |

The pattern is clear: **the newer features are compliance tools for regulated issuers and traders.** A bank can issue a token, require a credential to hold it, freeze or claw it back under a court order, and trade it on an order book open only to verified members, all without deploying a contract.

Two limits matter. First, these controls apply to *issued tokens only*: **native XRP cannot be frozen or clawed back.** After the Bitget hack in September 2026 (about $387.5 million, including about 103 million XRP), CoinDesk noted that Ripple has no built-in way to block the attacker's XRP. Second, several features were still waiting in September 2026: a native **lending protocol** (37.14% support; server version 3.4.0 added a revised `LendingProtocolV1_1`), **single-asset vaults** (45.71%), and **batch transactions**. The first batch amendment was withdrawn after a researcher using an AI auditing tool found, on 2026-02-19, a critical signature flaw that could have moved funds from victims' accounts without their keys; it was never active, so nothing was lost, and its replacement `BatchV1_1` had passed the 80% line with activation expected on 2026-09-29.

Programmability lives elsewhere. **Hooks** (small on-ledger programs) run on **Xahau**, a separate network live since 2023-10-31, not on the XRPL. The **XRPL EVM sidechain** (mainnet 2025-06-30) is a separate Cosmos-SDK chain that runs Solidity with XRP as gas, connected to the XRPL through the Axelar bridge — so its security is its own validator set plus a bridge ([[bridges]]). The server software itself was renamed from `rippled` to **`xrpld`** in version 3.2.0 (2026-06-15), a symbolic step away from the company's name.

### ⑤ XRP, Ripple, and RLUSD

**XRP** has no issuance at all. There is no staking, so there is no yield from the protocol, and the supply falls only by burned fees. What moves the circulating supply is Ripple's escrow schedule from section ②.

**RLUSD** is Ripple's US-dollar stablecoin, launched in December 2024 and issued by Standard Custody & Trust, a New York (NYDFS)-regulated Ripple subsidiary, with Deloitte attestations. It passed $1 billion in November 2025 and reached about **$2.49 billion** on 2026-09-27 (DefiLlama), of which about $1.39 billion is on Ethereum and $1.10 billion on the XRPL, with small deployments on Base, Optimism, Ink, Unichain, and the EVM sidechain. For scale: USDT was about $183.75 billion on the same day ([[stablecoins]]). RLUSD is a regulated dollar with a clear issuer — exactly the kind of token the credential and freeze tools of section ④ were built for.

**The SEC case.** In July 2023 the court ruled that Ripple's programmatic sales of XRP on exchanges were not securities offerings, while its institutional sales were. The August 2024 judgment imposed a **$125 million penalty and an injunction on institutional XRP sales**; the judge refused a later request to cut the penalty to $50 million. On **2025-08-07** both sides dismissed their appeals, so that judgment stands. [[securities-law]] uses this case to explain the Howey test.

**Wall Street.** The first US spot XRP ETF, Canary's **XRPC**, began trading on 2025-11-13, followed by Bitwise (2025-11-20) and Grayscale's GXRP (2025-11-24) — see [[institutions]]. Ripple the company has been buying financial plumbing: Hidden Road (announced April 2025, $1.25 billion, now Ripple Prime), GTreasury (about $1 billion, now Ripple Treasury), Rail, and others, and the OCC gave **conditional** approval for a Ripple National Trust Bank in December 2025 (no final approval found by September 2026). There is no verified public figure for how much volume Ripple's payment product actually moves, so treat any headline number with suspicion.

### ⑥ Trade-offs, criticisms, and what Harbor could use

**Centralization.** *The critique:* in practice almost every server uses the same curated 35-validator list from two publishers, one of which is Ripple, and the overlap math of section ① says that deviating from the common list is risky. Whoever controls the list controls who votes. *The defense:* no rule forces anyone to use the list; Ripple runs 1 of 35 validators; more than 150 validators exist; and the 2025 Foundation handover and the 2026 `xrpld` rename deliberately separate the ledger from the company. Both are true at once: the *validators* are diverse, the *list* is concentrated.

**Ripple's XRP.** *The critique:* monthly escrow releases hang over the market, and a court found that the company's institutional sales were unregistered securities offerings. *The defense:* the escrow is public and mostly re-locked, and programmatic sales were found not to be securities offerings.

**Design trade-offs** that are not scandals, just choices: finality in seconds without mining, but less tolerance for silent validators (20% instead of a third); no contract bugs on mainnet because there are no contracts, but also no permissionless innovation — new features wait for an 80% vote, and the Batch bug shows that protocol code can still be wrong; reserves that stop spam but make onboarding a new user cost 1 XRP before the first payment; tokens that are IOUs, so you trust each issuer separately.

> [!REMI] Harbor Cup payouts on the XRPL
> Suppose 40 prize winners are paid 25 RLUSD each. Each winner needs an activated account and a trust line: \(40 \times (1 + 0.2) = 48\) XRP of reserves, which someone has to fund before the first payout. The payments themselves burn \(40 \times 10 = 400\) drops — 0.0004 XRP. On Base the same 40 USDC transfers cost about \(40 \times \$0.001 = \$0.04\) with no setup, but no built-in currency exchange. Remi's conclusion: the XRPL is a strong *payout rail*, especially if winners want their local currency, but HBR and the Harbor Boats need smart contracts, so the game stays on Base and a payments provider could use the XRPL behind the scenes. [[choosing-a-chain]] returns to this decision with all the chains side by side.

> [!FACT] State of play, September 2026
> Live: UNL consensus with a 35-validator default list (quorum 28), ~3.9-second ledgers, 1 + 0.2 XRP reserves, a native DEX with AMMs, MPTs, credentials, permissioned domains, and a permissioned DEX, RLUSD at about $2.49 billion. Pending: native lending (below the 80% line), single-asset vaults, `BatchV1_1` (expected 2026-09-29). Elsewhere: Hooks on Xahau, Solidity on the separate EVM sidechain. Settled: the SEC case, with the $125 million penalty standing. Trading: US spot XRP ETFs since November 2025.

## @analogy
Think of a town's land registry kept by notaries. Every town office keeps its own list of notaries it trusts. Every few seconds the notaries compare the page of changes they would add to the registry book; a change that too few of them have seen is set aside for the next page. A page becomes official in your office when four out of every five notaries on *your* list stamp the identical page. Nobody pays the notaries per stamp: they are the banks, trading houses, and universities of the town, and they turn up because their own business depends on the book being right. The small stamp duty each change pays is thrown into the fire, not handed to anyone.

The registry also has a currency desk built in. If you want to pay in euros and the seller wants dollars, the clerk finds the cheapest chain of exchanges on the spot and records it all as one entry. To keep the book from filling with junk, every entry you own ties up a small deposit that you get back when you remove the entry.

The danger in this picture is obvious once you see it: two offices whose notary lists barely overlap could each stamp a different page and both call it official. So every office ends up copying nearly the same list, which keeps the town on one book but makes the list's publishers powerful. Where the analogy breaks: notaries are people you can see, while validators are keys you cannot; a notary's stamp can be forged by a clever forger, while a signature cannot; and a registry clerk could quietly fix a mistake, while a validated ledger can never be edited — not even for the XRP a thief just stole.

## @misconceptions
- **“XRP and Ripple are the same thing.”** — Ripple is a company. The XRP Ledger is an open network with more than 150 validators, of which Ripple runs one; XRP is the ledger's native asset, which Ripple happens to hold a lot of.
- **“XRPL validators earn XRP for their work.”** — There are no rewards at all. Fees are burned, and validators are run by organizations that depend on the ledger.
- **“The account reserve is a fee.”** — It is locked, not spent. Deleting an object (a trust line, an offer) releases its 0.2 XRP.
- **“Ripple can freeze any XRP.”** — Freeze and clawback exist only for issued tokens such as RLUSD. Native XRP cannot be frozen, which is why stolen XRP from the September 2026 Bitget hack could not be blocked.
- **“The XRPL has Ethereum-style smart contracts.”** — Mainnet has built-in transaction types voted in as amendments. Hooks run on the separate Xahau network and Solidity on the separate EVM sidechain; native lending was not live as of September 2026.
- **“SEC v. Ripple ended in a $50 million settlement.”** — The judge refused that reduction. The $125 million penalty and the injunction on institutional sales stand; both appeals were dropped on 2025-08-07.

## @takeaways
- Each XRPL server trusts a Unique Node List; a ledger is final for it once 80% of that list signs the same ledger (28 of 35 on the default list, September 2026), about every 3.9 seconds.
- The ledger keeps running while no more than 20% of trusted validators are faulty (7 of 35); safety across servers depends on their lists overlapping enough — at least \(m \ge 2n - 2Q + f + 1\) by counting — which pushes everyone toward one default list.
- No mining, no staking, no rewards: fees (at least 10 drops) are burned, and reserves of 1 XRP plus 0.2 XRP per owned object stop spam.
- Tokens are IOUs on trust lines or MPTs, traded on a built-in order book and AMM; new features are compliance tools (credentials, deep freeze, clawback, permissioned DEX) — but native XRP cannot be frozen.
- RLUSD (~$2.49 billion, September 2026) is Ripple's regulated dollar; the SEC case ended with a $125 million penalty standing; spot XRP ETFs trade since November 2025.

## @quiz
1. A server's UNL lists 35 validators and it needs 80% of them to validate a ledger. How many validators must go silent before it can no longer validate anything?
   - [ ] 12
   - [x] 8
   - [ ] 18
   - [ ] 28
   > The quorum is \(Q = \lceil 0.8 \times 35 \rceil = 28\). With 8 silent, only 27 can sign, one short: \(k_{\text{halt}} = n - Q + 1 = 8\). Twelve is the classic BFT figure for 35 nodes (more than a third), which the XRPL does not use.
2. Why does it matter how much two servers' UNLs overlap?
   - [ ] Validators on both lists are paid twice, which inflates the supply
   - [ ] The account reserve is computed from the overlap
   - [x] If the lists share too few validators, each side can reach its own 80% quorum on a different ledger — a fork
   - [ ] The overlap sets how often ledgers close
   > Two quorums must share at least \(2Q - 2n + m\) validators. If that shared group could be entirely faulty, the two sides can validate conflicting ledgers. Validators are never paid, and ledger timing has nothing to do with overlap.
3. Remi's XRPL account owns 3 trust lines and 2 open offers. How much XRP must it keep locked under the rules in force since December 2024?
   - [x] 2 XRP
   - [ ] 1 XRP
   - [ ] 20 XRP
   - [ ] 5 XRP
   > \(R = 1 + 0.2 \times 5 = 2\) XRP. 20 XRP is the old rule (\(10 + 2 \times 5\)); 1 XRP ignores the owned objects.
4. What happens to the 10-drop fee Sam pays for a payment?
   - [ ] It goes to the validator that proposed the ledger
   - [ ] It goes to Ripple's escrow
   - [ ] It is shared by the 35 validators on the default list
   - [x] It is destroyed, permanently shrinking the XRP supply
   > XRPL fees are burned. That is why total supply fell from 100 billion to 99,985,608,557 XRP by September 2026, and why validators earn nothing.
5. A web shop credits customers by reading the `Amount` field of incoming XRPL payments. What can Mallory exploit?
   - [ ] Reverse the payment seven days later
   - [x] Send a partial payment whose `Amount` shows the full price but which delivers almost nothing
   - [ ] Freeze the shop's XRP balance
   - [ ] Lower the validation quorum for the shop's server
   > With the partial-payment flag, a Payment may deliver less than `Amount`. Integrations must read `delivered_amount` from the result metadata. XRPL payments are final, native XRP cannot be frozen, and Mallory cannot change anyone's quorum.
6. As of September 2026, which statement about SEC v. Ripple is accurate?
   - [ ] It ended with a $50 million settlement
   - [ ] The court found that every sale of XRP was a securities offering
   - [x] A $125 million penalty and an injunction on institutional sales stand; both sides dropped their appeals in August 2025
   - [ ] The case is still before the Court of Appeals
   > The July 2023 ruling split programmatic sales (not securities offerings) from institutional sales (securities offerings); the August 2024 judgment set the penalty and the injunction; the appeals were dismissed on 2025-08-07. The $50 million reduction was refused.

## @further
- [XRPL docs: Consensus protocol](https://xrpl.org/docs/concepts/consensus-protocol) — the official description of UNLs, proposal rounds, and validation.
- [XRPL docs: Reserves](https://xrpl.org/docs/concepts/accounts/reserves) — base and owner reserves and which objects count.
- [XRPL: Known amendments](https://xrpl.org/resources/known-amendments) — every feature, its status, and its vote.
- [XRPL docs: Multi-Purpose Tokens](https://xrpl.org/docs/concepts/tokens/fungible-tokens/multi-purpose-tokens) — the newer native token standard.
- [XRPL docs: Permissioned DEXes](https://xrpl.org/docs/concepts/tokens/decentralized-exchange/permissioned-dexes) — how credentials and domains gate an order book.
- [XRPL FAQ](https://xrpl.org/about/faq) — validator counts and the reasoning behind unpaid validators.
- [Ripple: XRPL EVM sidechain mainnet is live](https://ripple.com/insights/xrpl-evm-sidechain-mainnet-is-live/) — where Solidity runs in the XRP world.

## @next
The XRPL pays nobody to validate and stayed a niche in stablecoins. TRON took the opposite route — 27 elected block producers paid in newly issued TRX — and ended up holding half of all USDT. How does its energy model price a transfer, and why did so many of the world's digital dollars settle there? [[tron]] answers.
