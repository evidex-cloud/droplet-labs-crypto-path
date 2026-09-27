---
id: governance
prereqs: daos, airdrops, defi-attacks
demo: governance
---

# Governance: Token Voting, Delegation, Quadratic Voting & Attacks

## @hook
In Harbor DAO one HBR is one vote. The team and early backers hold 30% of the supply; 5,000 players share a 10% airdrop. Is that a democracy or a shareholder meeting? Every voting rule is a mechanism that decides whose preferences count and how much — and attackers read each rule like a price list.

## @bridge
[[daos]] built the machine: a Governor that counts votes and a timelock that executes. It left open which rule the machine should run. [[airdrops]] decided who holds HBR in the first place and showed how Sybil farmers fake many users; [[defi-attacks]] showed flash loans renting a fortune for one transaction. This lesson compares the rules — token voting with delegation, quadratic voting, quadratic funding, conviction voting, futarchy, optimistic and dual governance — and the attacks that break them. It builds Idea ④ — incentives: a voting rule is a price list for influence.

## @intuition
Start with the rule Harbor already uses: **one token, one vote**. It has real virtues. It is Sybil-proof — splitting 1,000 HBR across ten wallets still gives 1,000 votes. It gives power to people with “skin in the game”, who lose money if the DAO makes bad choices. And it is simple to count.

Its weakness is just as plain: **votes are proportional to wealth**. At month 12 of HBR's schedule, the team has 4,500,000 HBR unlocked and the early backers 4,000,000. Together, 8,500,000 HBR — more than twice the 4,000,000 HBR quorum. The 5,000 players hold the 10,000,000 HBR airdrop plus whatever community rewards they have earned, but most of them won't vote on a given Tuesday. Two failure modes follow. Either a few large holders outvote everyone, or almost nobody shows up and a small, organized group decides.

The standard patch is **delegation**: a player who won't follow every proposal lends their votes to someone who will, like Sam in [[daos]]. Delegation fixes apathy but creates politicians — a few delegates end up holding most of the active votes.

A second family of ideas makes influence **cost more the more you buy**. In **quadratic voting**, casting \(v\) votes on one issue costs \(v^2\) credits: 1 vote costs 1, 2 votes cost 4, 10 votes cost 100. With 100 credits, Sam can put 10 votes on one issue or 5 votes on each of four issues. The rule makes people reveal *how much* they care, not just which side they are on.

The same idea applied to money is **quadratic funding**: a matching pool rewards projects by how many people chipped in, not by how much. Harbor tries it for its first community grants round.

> [!REMI] Harbor's first grants round
> The DAO sets aside a 10,000 USDC matching pool for community projects. Project A, a fan wiki, gets 100 donations of $1. Project B gets a single $100 donation. Project C, a live stream of the Cup, gets 10 donations of $10. Each raised $100. Quadratic funding pays out **$9,166.67 to A, $0 to B and $833.33 to C** (computed with `quadraticFunding` in `_defi.js`). Breadth of support, not size, earns the match.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Quadratic funding matches before and after Mallory splits a donation into 100 accounts">
<line x1="30" y1="210" x2="330" y2="210" class="fx-axis"/><line x1="360" y1="210" x2="660" y2="210" class="fx-axis"/>
<text x="180" y="22" text-anchor="middle" class="fx-t-b">Honest round</text><text x="510" y="22" text-anchor="middle" class="fx-t-b">Mallory splits B's $100 into 100 accounts</text>
<rect x="55" y="54" width="60" height="156" class="fx-fill-orange"/><text x="85" y="46" text-anchor="middle" class="fx-t-sm">$9,166.67</text>
<rect x="145" y="208" width="60" height="2" class="fx-fill-red"/><text x="175" y="198" text-anchor="middle" class="fx-t-sm">$0</text>
<rect x="235" y="196" width="60" height="14" class="fx-fill-green"/><text x="265" y="188" text-anchor="middle" class="fx-t-sm">$833.33</text>
<rect x="385" y="129" width="60" height="81" class="fx-fill-orange"/><text x="415" y="121" text-anchor="middle" class="fx-t-sm">$4,782.61</text>
<rect x="475" y="129" width="60" height="81" class="fx-fill-red"/><text x="505" y="121" text-anchor="middle" class="fx-t-sm">$4,782.61</text>
<rect x="565" y="203" width="60" height="7" class="fx-fill-green"/><text x="595" y="195" text-anchor="middle" class="fx-t-sm">$434.78</text>
<text x="85" y="228" text-anchor="middle" class="fx-t-sm">A · 100 × $1</text><text x="175" y="228" text-anchor="middle" class="fx-t-sm">B · 1 × $100</text><text x="265" y="228" text-anchor="middle" class="fx-t-sm">C · 10 × $10</text>
<text x="415" y="228" text-anchor="middle" class="fx-t-sm">A · 100 × $1</text><text x="505" y="228" text-anchor="middle" class="fx-t-bad">B · 100 × $1</text><text x="595" y="228" text-anchor="middle" class="fx-t-sm">C · 10 × $10</text>
<text x="505" y="244" text-anchor="middle" class="fx-t-bad">(fake accounts)</text>
<text x="180" y="262" text-anchor="middle" class="fx-t-sm">pool 10,000 · scale 0.9259</text><text x="510" y="262" text-anchor="middle" class="fx-t-sm">pool 10,000 · scale 0.4831</text>
</svg>
<figcaption>Figure 1 · The same 10,000 USDC matching pool, before and after a Sybil attack. Every project raised exactly $100; only the number of donors changed. Splitting one donation into 100 fake accounts takes almost half the pool from the honest projects.</figcaption>
</figure>

> [!THINK] Mallory controls project B. What happens if Mallory re-sends B's $100 as 100 donations of $1 from 100 fresh wallets?
> Predict before you open the answer.
> ---
> B now looks exactly like A: 100 donors of $1. Both get the same match, **$4,782.61 each**, and C falls to $434.78. Mallory spent nothing extra except gas and turned $0 of matching into $4,782.61. Quadratic rules reward splitting, so they only work with a way to tell people apart: **proof of personhood** ([[proof-of-personhood]]).

The same logic runs through every attack on governance. A rule that counts tokens can be gamed by **renting tokens** — the flash-loan attack that emptied Beanstalk. A rule that counts people can be gamed by **faking people**. A rule that counts whoever shows up can be gamed by **showing up when others don't**. And a rule that executes whatever code passed can be gamed by **hiding code** inside an innocent-looking proposal. Good governance design is choosing which of these risks to accept, and putting a defense in front of each.

We'll take it in six parts:

- ① Token voting, delegation and plutocracy
- ② Quadratic voting: paying for intensity
- ③ Quadratic funding: matching breadth
- ④ Beyond counting: conviction, futarchy, optimistic and dual governance
- ⑤ Attacks, with numbers
- ⑥ Defenses and Harbor's choices

## @mechanics

### ① Token voting, delegation and plutocracy

Under `ERC20Votes` a delegate's weight is its delegated balance at the snapshot ([[daos]]). Three properties follow. **Splitting doesn't help**: weight is linear, so ten wallets with 100 HBR equal one with 1,000. **Votes are transferable**: anyone can buy or borrow them. **Power depends on turnout**, not just on holdings. The share of the votes actually cast that a group \(g\) controls is

$$
s_g = \frac{w_g\,\theta_g}{\sum_h w_h\,\theta_h}
$$

where \(w_g\) is the group's votable HBR, \(\theta_g\) the fraction of it that votes, and the sum runs over all groups \(h\). At month 12, suppose team and backers (\(w = 8.5\text{M}\)) vote with everything, while players and community-reward earners (\(w = 18.75\text{M}\)) turn out at 10%. Then \(s_{\text{insiders}} = \dfrac{8.5}{8.5 + 0.1 \times 18.75} = \dfrac{8.5}{10.375} = 81.9\%\): holding 31% of the votable supply, the insiders cast 82% of the votes.

| Group (month 12) | Unlocked HBR | Share of votable 27.25M |
|---|---|---|
| Airdrop (players) | 10,000,000 | 36.7% |
| Community rewards (players) | 8,750,000 | 32.1% |
| Team | 4,500,000 | 16.5% |
| Early backers | 4,000,000 | 14.7% |

**Delegation** is the standard remedy for apathy. Uniswap's thresholds are stated in *delegated* UNI and Arbitrum's quorum now scales with delegated voting power. It works, but it concentrates: in most large DAOs a handful of delegates — often funds, universities or professional delegate firms — cast most active votes.

What low turnout allows was shown by **Compound Proposal 289** (July 2024). A whale-led group of delegates proposed moving 499,000 COMP (about $24M) from the treasury into a “goldCOMP” vault they controlled. It passed on July 28, 2024 by 51.84% to 48.16%. Two days later the group agreed to rescind it in exchange for a new proposal paying 30% of reserves to COMP stakers. No code was exploited; the rules were followed.

Is token voting fair? Its supporters argue that those with the most at stake should decide, that splitting-proofness matters more than equality, and that delegation lets small holders pool their voice. Its critics answer that it is plutocracy by design, that turnout is chronically low, and that votes can be bought. Both are right about different DAOs — which is why several large ones added other mechanisms (④).

### ② Quadratic voting: paying for intensity

Each voter gets a budget of **voice credits**. Casting \(v\) votes on one issue (positive for, negative against) costs

$$
C(v) = v^2, \qquad C(v) - C(v-1) = 2v - 1
$$

where \(C(v)\) is the total cost of \(v\) votes and \(2v - 1\) the marginal cost of the \(v\)-th vote. The 1st vote costs 1 credit, the 5th costs 9, the 10th costs 19. A voter who values each extra vote on an issue at \(u\) credits keeps adding votes while \(2v - 1 \le u\), so they stop near \(v^* \approx (u + 1)/2\): **votes grow in proportion to how much you care**, which neither one-person-one-vote nor one-token-one-vote can express.

> [!EXAMPLE] Sam's ballot
> Sam has 100 credits and four issues: double the Cup prize pool (+6), night-sailing mode (+5), launch on Solana (+3), a season-2 airdrop (−5). Cost: \(6^2 + 5^2 + 3^2 + (-5)^2 = 36 + 25 + 9 + 25 = 95 \le 100\). Putting everything on one issue would buy only \(\sqrt{100} = 10\) votes.

Quadratic voting has one hard requirement: **identity**. If every person gets equal credits, a Sybil with \(k\) identities gets \(k\) times the credits. If credits are bought with tokens, a budget \(B\) spread over \(k\) wallets buys

$$
k\sqrt{B/k} = \sqrt{kB}
$$

votes instead of \(\sqrt{B}\) — a \(\sqrt{k}\) gain: splitting across 4 wallets doubles your votes, across 100 wallets multiplies them by 10. Quadratic voting is also more exposed to collusion (paying others to vote your way). That is why it appears mostly in polls and funding rounds with identity checks, and rarely in binding token governance; private voting systems such as MACI ([[zk-apps]]) try to make vote buying unverifiable.

### ③ Quadratic funding: matching breadth

Quadratic funding (also called CLR matching) applies the same square-root trick to donations. For a project with contributions \(c_1, \dots, c_n\):

$$
M_p^{\text{ideal}} = \Big(\sum_{i=1}^{n} \sqrt{c_i}\Big)^2 - \sum_{i=1}^{n} c_i, \qquad M_p = M_p^{\text{ideal}} \times \frac{\text{pool}}{\sum_q M_q^{\text{ideal}}}
$$

where \(M_p^{\text{ideal}}\) is the match the formula would like to give project \(p\), \(c_i\) the \(i\)-th donation, and the second step scales every match so that they add up to the matching pool. With \(n\) equal donations of size \(c\), the ideal match is \((n\sqrt{c})^2 - nc = n(n-1)\,c\): it grows with the *square* of the number of donors.

For Harbor's round: A has \(100 \times 99 \times \$1 = 9{,}900\), B has \(1 \times 0 \times \$100 = 0\), C has \(10 \times 9 \times \$10 = 900\). The ideal matches sum to 10,800, more than the 10,000 pool, so each is scaled by \(10{,}000 / 10{,}800 = 0.9259\): A $9,166.67, B $0, C $833.33. After Mallory's split the ideal total becomes 20,700, the scale 0.4831, and A and B each get $4,782.61.

The mechanism's best-known home is **Gitcoin**, which reports roughly $60M+ distributed since 2019 (its own cumulative figures differ between pages). Its GG24 round (October 14–28, 2025, the first “Gitcoin 3.0” round, across six domains) distributed about $1.8M: $1.175M from Gitcoin and $632.5k from partners. Optimism tried a different public-goods tool, *retroactive* funding: RetroPGF round 3 allocated 30M OP to 501 projects, judged after the fact by badge-holders.

Try the round yourself — split Mallory's donation, change the pool, switch on a personhood filter:

::demo[governance]

The defenses are about identity and collusion: **proof-of-personhood** checks (Human Passport, formerly Gitcoin Passport; World ID; passport proofs — see [[proof-of-personhood]]), matching that discounts donors who always appear together, and caps per project.

### ④ Beyond counting: conviction, futarchy, optimistic and dual governance

**Conviction voting** replaces a fixed voting window with accumulation: your support for a proposal grows the longer your tokens stay on it, \(y_t = \alpha\,y_{t-1} + x_t\), where \(x_t\) is the stake currently backing it, \(y_t\) the accumulated conviction and \(\alpha < 1\) a decay factor. With \(\alpha = 0.9\) per day conviction approaches \(x/(1-\alpha) = 10x\), with a half-life of \(\ln 0.5 / \ln 0.9 \approx 6.6\) days. A proposal passes when conviction crosses a threshold that rises with the amount requested. It suits continuous grant budgets: no deadlines to snipe, and a last-minute whale needs days to build weight.

**Futarchy** — Robin Hanson's slogan is “vote on values, but bet on beliefs” — lets token holders fix a goal (say, the token price or TVL) and lets **markets** decide which proposal best serves it. For each proposal two conditional markets trade: the metric *if it passes* and *if it fails*; the proposal is adopted if the pass-market price is higher, and trades in the branch that didn't happen are reverted. **MetaDAO** on Solana runs decision markets like this for its own governance and for an “ownership coin” launchpad (reportedly about $25.6M across 8 raises by late December 2025). **Optimism's futarchy v1** (mid-March to June 12, 2025) used play money to pick 5 of 22 grant candidates (100k OP each) to maximize Superchain TVL, in parallel with the Grants Council's 5 picks. After removing 4,122 suspected bots, 430 forecasters remained, making 5,898 trades. The futarchy-only picks added about $32.5M more TVL than the Council's, but forecasters over-predicted by about $200M, and the authors warn about small samples and confounders. How the markets themselves work is the subject of [[prediction-markets]] and [[market-design]].

**Optimistic governance** flips the default: a proposal passes unless enough people veto it within a window. Optimism uses it for most decisions, with vetoes available to its stakeholder groups. **Dual governance** gives a second constituency a brake: at Lido, stETH holders can delay LDO decisions by 5–45 days (at 1% of stETH escrowed) or freeze them until they have exited (at 10%). **Vote-escrow** (ve) tokens weigh votes by lock length — voting power = amount × remaining lock / maximum lock ([[value-accrual]]) — trading liquidity for commitment.

### ⑤ Attacks, with numbers

**Beanstalk, April 17, 2022.** Beanstalk measured voting power from *current* balances, with no snapshot. The attacker flash-borrowed about $1B from Aave, Uniswap and SushiSwap, turned it into governance power, reached the two-thirds supermajority and called `emergencyCommit` on a proposal (BIP-18) submitted a day earlier. About $182M left the protocol; the attacker's profit was about $76–80M after repaying the loans (a second proposal, BIP-19, sent about $250k to a Ukraine donation address). All of it inside one transaction. The whole difference between that design and Harbor's is one line — where the weight is read:

```solidity
// fragment: where a governor reads a voter's weight
// Beanstalk-style (vulnerable): the balance right now
uint256 weight = token.balanceOf(voter);
// OpenZeppelin Governor: delegated votes at the snapshot
uint256 weight = token.getPastVotes(voter, proposalSnapshot(id));
```

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="A flash-loan vote succeeds with current-balance voting and fails against a snapshot">
<defs><marker id="governance-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="22" class="fx-t-b">Votes read from the current balance (Beanstalk, 2022)</text>
<rect x="20" y="34" width="640" height="70" rx="10" class="fx-area-bad"/><text x="30" y="50" class="fx-t-sm">one transaction</text>
<rect x="34" y="58" width="130" height="36" rx="8" class="fx-box"/><text x="99" y="81" text-anchor="middle" class="fx-t">borrow ≈ $1B</text>
<rect x="190" y="58" width="130" height="36" rx="8" class="fx-box"/><text x="255" y="81" text-anchor="middle" class="fx-t">votes = balance</text>
<rect x="346" y="58" width="150" height="36" rx="8" class="fx-bad"/><text x="421" y="81" text-anchor="middle" class="fx-t">emergencyCommit</text>
<rect x="522" y="58" width="126" height="36" rx="8" class="fx-box"/><text x="585" y="81" text-anchor="middle" class="fx-t">$182M out, repay</text>
<line x1="164" y1="76" x2="188" y2="76" class="fx-line" marker-end="url(#governance-ah)"/><line x1="320" y1="76" x2="344" y2="76" class="fx-line" marker-end="url(#governance-ah)"/><line x1="496" y1="76" x2="520" y2="76" class="fx-line" marker-end="url(#governance-ah)"/>
<text x="20" y="138" class="fx-t-b">Votes read at a snapshot (ERC20Votes)</text>
<line x1="30" y1="200" x2="660" y2="200" class="fx-axis" marker-end="url(#governance-ah)"/>
<line x1="80" y1="190" x2="80" y2="210" class="fx-line-thick"/><text x="80" y="226" text-anchor="middle" class="fx-t-sm">propose t₀</text>
<line x1="230" y1="160" x2="230" y2="210" class="fx-line-hl fx-dash"/><text x="230" y="226" text-anchor="middle" class="fx-t-hl">snapshot t<tspan dy="3">s</tspan></text><text x="238" y="158" class="fx-t-sm">weights frozen here</text>
<rect x="400" y="168" width="170" height="26" rx="6" class="fx-ok"/><text x="485" y="186" text-anchor="middle" class="fx-t">flash loan: 0 votes</text>
<text x="485" y="226" text-anchor="middle" class="fx-t-sm">during voting (t &gt; t<tspan dy="3">s</tspan><tspan dy="-3">)</tspan></text>
<text x="660" y="242" text-anchor="end" class="fx-t-sm">time (blocks)</text>
</svg>
<figcaption>Figure 2 · Top: with voting power read from current balances, borrowing, voting and repaying fit in one transaction. Bottom: with a snapshot, weights are frozen before voting opens, so tokens borrowed later carry no votes.</figcaption>
</figure>

The economics are a single inequality. An attack pays if the loot exceeds its cost:

$$
\text{profit} = L - \underbrace{f \times V \times P}_{\text{flash-loan fee}} > 0
$$

where \(L\) is what can be extracted, \(f\) the flash-loan fee rate, \(V\) the tokens needed to win and \(P\) their price. Suppose (hypothetically) some market lent HBR and Harbor counted current balances. Honest holders vote 2M Against; Mallory borrows 6M HBR, enough to clear the 4M quorum alone and outvote them three to one. At an illustrative 0.05% fee (real flash-loan fees are a few basis points or less) that is \(6{,}000{,}000 \times 0.0005 = 3{,}000\) HBR \(= \$60\). The loot: the treasury's 5,000,000 unlocked HBR is worth $100,000 at spot, but dumping it into the 5,000,000 HBR / 100,000 USDC launch pool returns only $49,924.89 (price impact), plus the treasury's idle 100,000 USDC from [[rwa]] (illustrative) — about $149,925. Sixty dollars to steal a hundred and fifty thousand.

With `ERC20Votes`, the same loan carries zero votes: \(V_{\text{Mallory}}(t_s) = 0\). What remains is **borrowing across the snapshot**: Mallory borrows before the proposal and holds through the vote (1 + 7 = 8 days). At an illustrative 20% APR the interest is only \(6\text{M} \times \$0.02 \times 0.20 \times 8/365 \approx \$526\) — but any lender will demand collateral worth more than the $120,000 borrowed, locked for eight days, and a successful vote still lands in the 2-day timelock, where holders can exit and Harbor's guardian can cancel.

::demo[governance-flash]

> [!WARN] Flash-loan-proof is not attack-proof
> Snapshots stop *atomic* vote rental. They do nothing against votes bought or borrowed ahead of time, bribes, a coordinated minority in a quiet week, or malicious code inside a proposal. Each needs its own defense (⑥).

Other cases, each a different weakness:

- **Build Finance DAO (February 2022)** — a hostile takeover: one holder amassed enough BUILD to pass a proposal on February 10, 2022 giving themselves the treasury and minting rights, minted and dumped, and took about $470k.
- **Mango Markets (October 2022)** — after manipulating the MNGO oracle price and extracting about $116M (the SEC's figure), Avraham Eisenberg used MNGO he still held to vote for a DAO proposal letting him keep tens of millions as a “bounty”. It passed. His 2024 criminal convictions were vacated on May 23, 2025; prosecutors appealed.
- **Tornado Cash DAO (May 20–21, 2023)** — a proposal that looked like an earlier approved one hid logic the attacker could later swap via `emergencyStop` and self-destruct; the attacker granted themselves 1.2M fake votes (against about 700k legitimate ones) and took control. TORN fell about 40%; control was restored around May 26 after the attacker proposed reversing the change.
- **Vote buying and bribes** — “governance-extractable value”: whenever controlling a vote is worth more than buying it, someone will offer to buy it. Compound 289 and the UMA oracle disputes in [[market-design]] are examples.

### ⑥ Defenses and Harbor's choices

| Defense | What it stops | What it costs |
|---|---|---|
| Snapshot at vote start (`ERC20Votes`) | flash-loan votes | nothing; it is the default |
| Voting delay | surprise proposals; gives time to delegate | one day |
| Timelock | gives holders an exit and reviewers a window | two days per decision |
| Guardian with cancel-only role | malicious calldata that slipped through | trust in the guardian; needs a sunset |
| Quorum from delegated power (Arbitrum) | low-turnout capture | a more complex rule |
| `GovernorPreventLateQuorum` | a whale swinging the vote at the last block | voting can be extended |
| Simulating and diffing calldata | Tornado-style hidden code | tooling and reviewers |
| Spending caps and streams | one-shot treasury drains | slower spending |
| Proof of personhood | Sybil splits in QF and QV | privacy and exclusion trade-offs |

`GovernorPreventLateQuorum` is an OpenZeppelin extension: if quorum is first reached near the deadline, voting is extended by a fixed period so the other side can react — the same idea as Arbitrum's two-day extension.

Harbor's choices, as HIP-2 proposes them: keep token voting with delegation for **treasury** decisions (snapshot, 10-day path, guardian with a one-year sunset); use **quadratic funding with a personhood check** for community grants; and run a small **futarchy-style experiment** — markets on whether a proposal raises player retention — before trusting markets with money. No rule is fair to everyone; each one only chooses which unfairness to guard against.

> [!FACT] State of play, as of September 2026
> Token voting with delegation (OpenZeppelin Governor, Snapshot) remains the default. Alternatives are live but narrower: Optimism's two houses and vetoes, Lido's dual governance (live since July 2025), Arbitrum's delegated-power quorum, Gitcoin's quadratic funding (roughly $60M+ since 2019), MetaDAO's futarchy on Solana, and Optimism's play-money futarchy test (2025). Academic reviews keep finding low turnout and concentrated power.

## @analogy
Picture a harbor town deciding how to spend its festival fund. The old rule gives one vote per share of the fishing co-op, so the families with the most boats decide (token voting), and busy fishermen hand their proxies to the harbor master (delegation). A reformer suggests megaphones at the meeting: anyone can shout louder, but each step up in volume costs more than the last (quadratic voting). A local shop promises to match donations to festival stalls, weighting them by how many neighbors chipped in rather than how much (quadratic funding) — until a stranger turns up wearing ten different masks (a Sybil). So the town closes the list of voters the day before the meeting, making it pointless to hire a crowd on the morning of the vote (the snapshot against flash loans), and holds every decision for two days before the money leaves the strongbox (the timelock).

Where the analogy breaks: in a town you can see faces. On a chain an address has no face, so every rule that counts *people* needs a separate proof of personhood, while token voting — which never looks at faces — stays the default despite its flaws. And no town lets anyone on earth buy a share of the co-op in the middle of the meeting.

## @misconceptions
- **“Quadratic voting fixes plutocracy.”** — Only if you can tell people apart. Without identity, splitting a budget over \(k\) wallets multiplies votes by \(\sqrt{k}\) (or by \(k\) if credits are per account).
- **“ERC20Votes makes a DAO attack-proof.”** — It defeats atomic flash-loan votes. Borrowing across the snapshot, vote buying, low-turnout capture and hidden code remain.
- **“Low turnout is harmless: people who care will vote.”** — Compound 289 moved a $24M treasury decision with 51.84% of a small turnout; the rest of the holders were simply absent.
- **“Quadratic funding matches in proportion to money raised.”** — It matches breadth: 100 donors of $1 earn $9,166.67 while one donor of $100 earns nothing.
- **“Futarchy has been shown to beat committees.”** — Optimism's 2025 test used play money and a small sample, and forecasts overshot by about $200M. The evidence is suggestive, not settled.

## @takeaways
- Token voting is Sybil-proof and simple but proportional to wealth; turnout decides who really holds power (\(s_g = w_g\theta_g / \sum_h w_h\theta_h\)).
- Quadratic voting prices influence at \(v^2\), so votes track intensity — if and only if identities are real.
- Quadratic funding matches \((\sum\sqrt{c_i})^2 - \sum c_i\), rewarding breadth of support; Sybil splits are its main attack.
- Conviction, futarchy, optimistic approval, dual governance and ve-locks change what is counted and when — each with its own trade-offs.
- Flash-loan votes die at the snapshot; borrowing ahead, bribes, quiet-week capture and hidden code need timelocks, guardians, delegated-power quorums and calldata review.

## @quiz
1. Sam has 100 voice credits in a quadratic vote. What is the most votes Sam can put on a single issue?
   - [ ] 100
   - [ ] 50
   - [x] 10
   - [ ] 25
   > \(C(v) = v^2 \le 100\) gives \(v \le 10\). The 10th vote alone costs \(2 \times 10 - 1 = 19\) credits.
2. In Harbor's grants round, why does project B (one $100 donation) get no match?
   - [x] With a single donor, \((\sqrt{100})^2 - 100 = 0\): quadratic funding matches breadth of support, not size
   - [ ] Because donations over $50 are excluded
   - [ ] Because the pool ran out before B was counted
   - [ ] Because B raised less money than A
   > All three projects raised $100. With \(n\) equal donations the ideal match is \(n(n-1)c\), which is zero for \(n = 1\). A's 100 donors earn \(100 \times 99 \times \$1 = 9{,}900\) before scaling.
3. Mallory splits B's $100 into 100 donations from fresh wallets, and B's match jumps to $4,782.61. Which defense addresses the cause?
   - [ ] A larger matching pool
   - [ ] A longer voting delay
   - [ ] A timelock on payouts
   - [x] A proof-of-personhood check so one human counts as one donor
   > The formula only sees accounts. A bigger pool or longer delays leave the split untouched; counting humans instead of wallets removes the gain.
4. Why does `ERC20Votes` stop a Beanstalk-style flash-loan vote?
   - [ ] It forbids borrowing governance tokens
   - [x] Votes are read at the snapshot block, before the loan exists, so borrowed tokens carry no weight
   - [ ] It charges a fee on every vote
   - [ ] It requires a two-thirds supermajority
   > The Governor calls `getPastVotes(voter, t_s)`. A flash loan lives inside one transaction after \(t_s\), so it adds nothing. Beanstalk read current balances.
5. With snapshots in place, which attack path on Harbor is still open, and what stands in its way?
   - [ ] Flash-borrowing during the vote; nothing stands in its way
   - [ ] Minting new HBR; the quorum stops it
   - [x] Borrowing HBR before the snapshot and holding through the vote; collateral requirements, the 2-day timelock and the guardian's cancel right
   - [ ] Voting twice from the same address; the proposal threshold stops it
   > Holding across the snapshot makes borrowed votes count. It is cheap in interest (about $526 for 6M HBR over 8 days at 20% APR) but needs over-collateral, and a passed vote still waits two days in the timelock.
6. What does Compound Proposal 289 (July 2024) illustrate?
   - [x] A coordinated group can pass a large treasury transfer within the rules when turnout is low
   - [ ] A flash-loan attack on a DAO without snapshots
   - [ ] A bug in the timelock contract
   - [ ] A Sybil attack on quadratic funding
   > The proposal to move 499,000 COMP (about $24M) passed 51.84% to 48.16% with no exploit at all, then was rescinded after negotiation.

## @further
- [OpenZeppelin Contracts 5.x: Governance](https://docs.openzeppelin.com/contracts/5.x/governance) — checkpoints, snapshots and the extensions (including late-quorum protection) discussed here.
- [Optimism: futarchy v1 preliminary findings](https://gov.optimism.io/t/futarchy-v1-preliminary-findings/10062) — the primary report on the 2025 play-money experiment, caveats included.
- [Gitcoin: GG24 case study](https://gitcoin.co/case-studies/gg24-first-funding-round-of-gitcoin-3-0) — a recent quadratic-funding round with its numbers.
- [Halborn: explaining the Beanstalk hack](https://www.halborn.com/blog/post/explained-the-beanstalk-hack-april-2022) — step by step through the flash-loan governance attack.
- [The Block: Compound Proposal 289](https://www.theblock.co/post/307943/24-million-compound-finance-proposal-passed-by-whale-over-dao-objections) — how a low-turnout vote moved a $24M decision.
- [Lido: dual governance overview](https://blog.lido.fi/dual-governance-overview/) — a second constituency's brake and exit, in production.

## @next
Futarchy asked markets to make decisions. But what is a prediction market in the first place — why does a price of 62 cents mean “62% likely”, how do you trade one with an edge, and why are courts split over whether it is gambling? [[prediction-markets]] opens the Harbor Cup market.
