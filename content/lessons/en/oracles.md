---
id: oracles
prereqs: smart-contracts, amm, concentrated-liquidity
demo: oracles
---

# Oracles: Getting Prices On-chain

## @hook
A lending contract has to know what 10 ETH is worth, yet a contract cannot look anything up. Every price on a chain was written there by someone: a pool, a network of nodes, a signed message. So the real question is whom you trust for that number — and how much it costs to make them lie.

## @bridge
[[smart-contracts]] showed that contracts cannot see the internet; [[amm]] gave every pool a price, and [[concentrated-liquidity]] gave v3 pools a built-in tick history. Now Harbor's treasury wants to borrow against its ETH ([[lending]]), and the lending market must ask: what is ETH worth right now? This lesson builds Idea ② — verification: how can a contract know a price is right without trusting a single party? It also builds Idea ④ — incentives: an oracle is safe only while lying costs more than it pays.

## @intuition
A blockchain is a machine that every node re-runs and must agree on. If a contract could call a website, two nodes calling a second apart would get different answers and could never agree on the result. So outside data enters the way everything enters a chain: as a transaction that someone signs and pays for. An **oracle** is whoever writes that transaction, together with the rules that make the number trustworthy.

There are four broad ways to get a price on-chain:

1. **Read a DEX pool.** The price is already there: \(P = y/x\) of some pool. Free and instant — and movable by anyone with enough money for the length of one transaction.
2. **Average a pool over time.** A time-weighted average price (**TWAP**) over, say, 30 minutes can only be moved by holding a distorted price for a long time, against every arbitrageur on the chain.
3. **Ask many independent reporters and take the middle answer.** Oracle networks such as Chainlink read many exchanges, and a set of independent nodes agree on one report whose value is the median. Pull oracles such as Pyth sign prices off-chain and let users carry them on-chain.
4. **Accept an answer unless someone objects.** An optimistic oracle takes a proposed answer backed by a deposit and gives everyone a window to dispute it.

<figure>
<svg viewBox="0 0 660 300" role="img" aria-label="Four ways a price reaches a lending contract, with the trust boundary around the oracle network">
<defs><marker id="oracles-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="520" y="104" width="126" height="92" rx="10" class="fx-hl"/><text x="583" y="144" text-anchor="middle" class="fx-t-b">Lending</text><text x="583" y="162" text-anchor="middle" class="fx-t-b">contract</text>
<rect x="16" y="22" width="190" height="36" rx="8" class="fx-box2"/><text x="111" y="45" text-anchor="middle" class="fx-t-b">DEX pool: spot y/x</text>
<line x1="206" y1="40" x2="523" y2="118" class="fx-line-bad" marker-end="url(#oracles-ah)"/><text x="330" y="54" class="fx-t-bad">① spot, same transaction</text>
<rect x="16" y="84" width="190" height="36" rx="8" class="fx-box2"/><text x="111" y="107" text-anchor="middle" class="fx-t-b">pool price history</text>
<line x1="206" y1="102" x2="517" y2="136" class="fx-line" marker-end="url(#oracles-ah)"/><text x="216" y="95" class="fx-t-sm">② TWAP over 30 min</text>
<rect x="16" y="150" width="110" height="36" rx="8" class="fx-box2"/><text x="71" y="173" text-anchor="middle" class="fx-t-b">exchanges</text>
<rect x="150" y="140" width="130" height="56" rx="8" class="fx-box"/><text x="215" y="163" text-anchor="middle" class="fx-t-b">31 nodes</text><text x="215" y="180" text-anchor="middle" class="fx-t-sm">sign one report</text>
<rect x="300" y="150" width="190" height="36" rx="8" class="fx-box"/><text x="395" y="173" text-anchor="middle" class="fx-t-b">feed: median, updatedAt</text>
<rect x="140" y="130" width="360" height="76" rx="12" fill="none" class="fx-line-muted fx-dash"/>
<text x="320" y="224" text-anchor="middle" class="fx-t-sm">trust boundary: node operators, feed configuration</text>
<line x1="126" y1="168" x2="147" y2="168" class="fx-line" marker-end="url(#oracles-ah)"/>
<line x1="280" y1="168" x2="297" y2="168" class="fx-line" marker-end="url(#oracles-ah)"/>
<line x1="490" y1="168" x2="517" y2="160" class="fx-line-ok" marker-end="url(#oracles-ah)"/>
<text x="400" y="142" class="fx-t-ok">③ push</text>
<rect x="16" y="246" width="190" height="36" rx="8" class="fx-box2"/><text x="111" y="269" text-anchor="middle" class="fx-t-b">signed price (off-chain)</text>
<line x1="206" y1="264" x2="530" y2="199" class="fx-line-blue" marker-end="url(#oracles-ah)"/><text x="300" y="266" class="fx-t-blue">④ pull: carried in the user's tx, checked</text>
</svg>
<figcaption>Figure 1 · Four routes for a price. Route ① costs nothing and can be bent by anyone with capital for one transaction. Route ② makes bending expensive by averaging over time. Routes ③ and ④ move the trust to a set of reporters (dashed box): now the questions are how many of them must collude, and how stale their answer can be.</figcaption>
</figure>

> [!REMI] "Can we use HBR as collateral?"
> A lending market on Base offers to list HBR as collateral, priced straight from Harbor's launch pool. Remi asks the obvious question: what would it cost Mallory to fake that price? Doubling the pool's spot price takes **41,483.60 USDC**. But if Mallory sells the HBR back in the same transaction, the round trip loses only **$175.97** in fees and curvature — and with a flash loan ([[defi-intro]]) Mallory doesn't even need the capital. Remi declines.

> [!THINK] Would a 30-minute TWAP of the same pool be fooled if Mallory held the price at 2× for one 12-second block?
> Predict before you open the answer.
> ---
> Barely. Thirty minutes are 150 Ethereum blocks; one of them at twice the price lifts the arithmetic average by \(1/150\) of the jump: \(0.02 \times (1 + 1/150) = \$0.020133\), or +0.67%. To double the TWAP, Mallory would have to keep the price at 2× for the whole half hour, paying arbitrageurs every single block.

We'll take it in six parts:

- ① What an oracle must guarantee
- ② DEX prices: spot, TWAP and the cost of moving a pool
- ③ Oracle networks: push feeds, deviation and heartbeat
- ④ Pull oracles, optimistic oracles and proof of reserve
- ⑤ When oracles fail, and how protocols defend
- ⑥ State of play (September 2026)

## @mechanics

### ① What an oracle must guarantee

Every oracle design trades three properties against each other:

- **Accuracy**: the number is close to the price at which you could really trade.
- **Freshness**: the number is recent. A price that was right an hour ago can be badly wrong after a crash.
- **Manipulation resistance**: moving the number costs more than anyone can gain from it.

Behind them sits one trust question: *who can write the number, how many of them must collude to write a wrong one, what does that cost them, and what happens if they simply stop?*

| Design | Who writes the price | Latency | Main way to break it |
|---|---|---|---|
| DEX spot | anyone who trades | this transaction | capital (or a flash loan) for one transaction |
| DEX TWAP | the pool's own history | the window, e.g. 30 min | holding a distorted price for many blocks; thin pools |
| Push network (Chainlink) | a committee of node operators | seconds to the heartbeat | corrupting a majority; misconfiguration; staleness |
| Pull network (Pyth, Data Streams) | signers off-chain, a user on-chain | sub-second | picking a favorable signed price within the allowed age |
| Optimistic (UMA) | a proposer with a bond | hours to days | outvoting disputers in the escalation vote |

### ② DEX prices: spot, TWAP and the cost of moving a pool

Reading a pool's spot price inside your own transaction is the cheapest oracle and the most dangerous. How much capital does it take to move a constant-product pool's price by a factor \(m\)? Buying with \(d\) of the quote token until the new price is \(m\) times the old one means solving \((y + d)(y + \gamma d) = m\,y^{2}\); without the fee this is simply:

$$
d = y\left(\sqrt{m} - 1\right)
$$

where \(y\) is the pool's quote reserve (USDC), \(m\) the price multiple the attacker wants, \(d\) the USDC needed, and \(\gamma = 1 - f\) the fee factor when the fee is included.

> [!EXAMPLE] What a price is worth, in USDC
> Harbor's launch pool: \(d = 100{,}000 \times (\sqrt{2} - 1) = 41{,}421.36\) USDC to double the price, **41,483.60** with the 0.30% fee. Selling the HBR straight back loses only **$175.97**. For comparison, an illustrative deep ETH/USDC pool holding 20,000 ETH and 54,000,000 USDC (0.05% fee) needs about **22.37 million USDC** to double, and the round trip costs about **$15,820**. Depth, not cleverness, is what makes a pool price hard to move — and even $22 million is flash-loanable.

A **TWAP** makes the attacker hold the distortion across time. Uniswap v2 keeps a running sum of the price, updated at the first trade of each block with the price that held since the previous one:

$$
\text{TWAP}_{[t_1,\,t_2]} = \frac{c(t_2) - c(t_1)}{t_2 - t_1}, \qquad c(t) = \sum_{\text{blocks}} P_i\,\Delta t_i
$$

where \(c(t)\) is the cumulative price (`price0CumulativeLast`), \(P_i\) the price during interval \(i\), \(\Delta t_i\) that interval's length in seconds, and \(t_1, t_2\) the start and end of the window. A consumer stores \(c(t_1)\), waits, reads \(c(t_2)\), and divides. Uniswap v3 accumulates the **tick** instead, which gives a geometric mean:

$$
\bar{\imath} = \frac{a(t_2) - a(t_1)}{t_2 - t_1}, \qquad P_{\text{geo}} = 1.0001^{\,\bar{\imath}}
$$

where \(a(t)\) is `tickCumulative` and \(\bar{\imath}\) the time-weighted average tick. A geometric mean is always at or below the arithmetic one and is harder to drag with a short spike: if ETH spends half an hour at $2,000 and half at $3,000, the arithmetic TWAP is $2,500 and the geometric one \(\sqrt{2{,}000 \times 3{,}000} = \$2{,}449.49\). A single 12-second block at 2× in a 30-minute window lifts the geometric TWAP by only \(2^{1/150} - 1 = 0.46\%\); to double it with one block the price would have to go up \(2^{150}\) times.

<figure>
<svg viewBox="0 0 640 290" role="img" aria-label="A one-block spike and a 15-minute attack, with the 30-minute TWAP">
<defs><marker id="oracles-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="340" y="40" width="135" height="210" class="fx-area-bad"/>
<line x1="70" y1="250" x2="628" y2="250" class="fx-axis" marker-end="url(#oracles-ah2)"/>
<line x1="70" y1="250" x2="70" y2="30" class="fx-axis"/>
<polyline points="70.0,215.0 178.0,215.0 178.0,75.0 179.8,75.0 179.8,215.0 340.0,215.0 340.0,75.0 475.0,75.0 475.0,215.0 610.0,215.0" fill="none" class="fx-line-bad"/>
<polyline points="70.0,215.0 178.0,215.0 181.6,214.1 340.0,214.1 343.6,212.2 358.0,204.7 376.0,195.4 394.0,186.1 412.0,176.7 430.0,167.4 448.0,158.1 466.0,149.7 476.8,145.0 610.0,145.0" fill="none" class="fx-line-hl fx-line-thick"/>
<text x="62" y="219" text-anchor="end" class="fx-t-sm">$0.02</text>
<text x="62" y="149" text-anchor="end" class="fx-t-sm">$0.03</text>
<text x="62" y="79" text-anchor="end" class="fx-t-sm">$0.04</text>
<text x="70" y="266" text-anchor="middle" class="fx-t-sm">0</text>
<text x="178" y="266" text-anchor="middle" class="fx-t-sm">12 min</text>
<text x="340" y="266" text-anchor="middle" class="fx-t-sm">30 min</text>
<text x="475" y="266" text-anchor="middle" class="fx-t-sm">45 min</text>
<text x="610" y="266" text-anchor="middle" class="fx-t-sm">60 min</text>
<text x="186" y="50" class="fx-t-bad">one block at 2× (flash)</text>
<text x="186" y="236" class="fx-t-hl">TWAP +0.67%</text>
<text x="408" y="66" text-anchor="middle" class="fx-t-bad">2× held for 75 blocks</text>
<text x="488" y="136" class="fx-t-hl">TWAP reaches 1.5×</text>
<text x="620" y="284" text-anchor="end" class="fx-t-sm">time (12-second blocks)</text>
<text x="76" y="26" class="fx-t-sm">HBR price: pool spot (red), 30-minute TWAP (blue)</text>
</svg>
<figcaption>Figure 2 · The pool's spot price (red) and its 30-minute arithmetic TWAP (thick). A one-block spike to 2× barely registers. Holding 2× for 15 minutes lifts the TWAP to 1.5× — but in a simple model where arbitrageurs undo the distortion every block, it costs the attacker about \(75 \times \$12{,}225 \approx \$917{,}000\) on this pool.</figcaption>
</figure>

Where does the $12,225 per block come from? Pushing the pool to 2× costs 41,483.60 USDC and buys 1,462,910 HBR. In the next block arbitrageurs sell HBR into the pool until it is back near $0.02, and the attacker's HBR is again worth only \(1{,}462{,}910 \times 0.02 = \$29{,}258\): a loss of \(41{,}483.60 - 29{,}258.20 = \$12{,}225\) per block held. On Base, with 2-second blocks, the same 30 minutes are 900 blocks. TWAPs still have real weaknesses: a validator who proposes two consecutive blocks can hold a distortion across a boundary with no arbitrage in between; a thin pool is cheap to hold; and in a genuine crash the TWAP *lags* the market by up to the window, so a lending market reading it may liquidate too late.

### ③ Oracle networks: push feeds, deviation and heartbeat

Chainlink's price feeds are run by a **decentralized oracle network** (DON): independent node operators each read many data sources. With **Off-Chain Reporting** (OCR) the nodes run a light consensus protocol among themselves, a quorum signs **one report**, and **one transaction** posts it; the on-chain aggregator checks the signatures and stores the **median** of the observations. As of September 27, 2026, the ETH/USD feed on Ethereum has 31 transmitting nodes.

$$
\tilde p = \operatorname{median}(p_1, p_2, \dots, p_n)
$$

where \(p_1 \dots p_n\) are the nodes' observations and \(\tilde p\) the value the contract stores. The median ignores outliers: the observations 2,701, 2,699.5, 2,702, 5,400 and 2,700 have median **2,701**, although one reporter claimed twice the price. To move the median of 31 reports anywhere an attacker likes, 16 reports must be corrupted.

A push feed does not update every block — that would be expensive and pointless. It updates when the price has moved enough **or** when too much time has passed:

$$
\text{update} \iff \frac{\lvert p - p_{\text{last}} \rvert}{p_{\text{last}}} \ge \theta \quad \text{or} \quad t - t_{\text{last}} \ge h
$$

where \(p\) is the network's current observation, \(p_{\text{last}}\) the value on-chain, \(\theta\) the **deviation threshold**, \(t - t_{\text{last}}\) the time since the last update, and \(h\) the **heartbeat**.

> [!EXAMPLE] When does ETH/USD update?
> On Ethereum mainnet the ETH/USD feed uses \(\theta = 0.5\%\) and \(h = 3{,}600\) seconds (as of Sept 27, 2026). With the last update at $2,700, a new one fires as soon as the network sees \(2{,}700 \times 1.005 = \$2{,}713.50\) or \(\$2{,}686.50\) — or after one hour regardless. A drift to $2,710 (0.37%) triggers nothing until the heartbeat. Stablecoin feeds are looser: USDC/USD uses 0.25% and 86,400 seconds (one day).

So the on-chain value can be up to 0.5% off, and up to an hour old, *by design*. A consumer must check the age itself. Here is the read side of a feed with the two checks every integration needs — the answer is positive, and it is not older than the heartbeat plus a margin:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice Read side of a Chainlink-style push feed
interface AggregatorV3Interface {
    function decimals() external view returns (uint8);
    function latestRoundData() external view returns (
        uint80 roundId, int256 answer, uint256 startedAt,
        uint256 updatedAt, uint80 answeredInRound
    );
}

/// @title Reads ETH/USD and refuses stale or broken answers
contract HarborPriceReader {
    error StalePrice(uint256 updatedAt);
    error BadPrice(int256 answer);

    AggregatorV3Interface public immutable feed;
    uint256 public immutable maxAge; // heartbeat plus a margin

    constructor(AggregatorV3Interface feed_, uint256 maxAge_) {
        feed = feed_;
        maxAge = maxAge_;
    }

    /// @notice ETH price in USD, scaled to 18 decimals
    function ethUsd() external view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) =
            feed.latestRoundData();
        if (answer <= 0) revert BadPrice(answer);
        if (block.timestamp - updatedAt > maxAge) {
            revert StalePrice(updatedAt);
        }
        uint256 scale = 10 ** (18 - uint256(feed.decimals()));
        return uint256(answer) * scale;
    }
}
```

Watch the trade-off on a simulated day of ETH prices: a tighter threshold means more on-chain updates (each one a transaction someone pays for) and smaller errors; a longer heartbeat means fewer transactions and staler quiet periods.

::demo[oracles-heartbeat]

### ④ Pull oracles, optimistic oracles and proof of reserve

**Pull oracles** flip the delivery. Pyth's publishers sign prices off-chain continuously — the docs say every 400 milliseconds — and anyone may post a signed update on-chain and use it in the same transaction. Chainlink's **Data Streams** work the same way: signed reports, verified on-chain only when used; they added 24/5 US equities on January 20, 2026. Pull delivery gives sub-second freshness and saves the cost of updates nobody reads. The catch: the *user* chooses which signed price to bring. A contract must enforce a maximum age, or a trader can pick an older signed price that happens to be more favorable.

An **optimistic oracle** handles questions no feed covers. In UMA's design a proposer posts an answer together with a bond; anyone may dispute it during a challenge window by posting a bond too; disputes escalate to a vote of UMA token holders (24 hours to commit, 24 hours to reveal, at least 65% agreement). About 99.8% of requests are never disputed. Polymarket, for example, resolves markets this way with a $750 bond and a two-hour window. It is slow and its security is the cost of winning the vote — fine for "who won the Harbor Cup final?" ([[market-design]]), far too slow for a liquidation.

**Proof of reserve** feeds report off-chain facts such as a custodian's reserves or a fund's net asset value. They can only report what the custodian's systems show, which is why they help tokenized funds ([[rwa]]) without removing the need to trust the custodian.

### ⑤ When oracles fail, and how protocols defend

An oracle attack is a business decision. It pays when the value a protocol hands out on the strength of a false price exceeds the cost of producing that price:

$$
\underbrace{V_{\text{extract}}}_{\text{what the protocol pays out}} > \underbrace{C_{\text{manip}}}_{\text{capital loss} + \text{fees} + \text{gas}}
$$

where \(V_{\text{extract}}\) is, for a lending market, the loan that the fake collateral value makes available minus the collateral's true value, and \(C_{\text{manip}}\) everything the manipulation itself costs.

Take a lending market that lists HBR at the pool's spot price with a 75% loan-to-value ratio. Mallory holds 1,000,000 HBR, worth $20,000. Mallory flash-borrows 41,483.60 USDC, doubles the pool price, deposits the 1,000,000 HBR — now "worth" $40,000 — borrows \(0.75 \times 40{,}000 = \$30{,}000\), sells back the HBR bought with the flash loan (losing $175.97), repays the flash loan, and walks away. The market holds collateral worth $20,000 against a $30,000 loan: **$10,000 of bad debt** for about $176 plus gas. With the pool's 30-minute TWAP instead, the same one-block trick moves the collateral value by 0.67% and adds about $100 of borrowing power: no attack.

> [!HISTORY] Mango Markets, October 2022
> On October 11–12, 2022, a trader pumped the thinly traded MNGO token from about $0.03 to $0.91 on the markets Mango's oracle read, then borrowed against the unrealized profit and left about $115 million of bad debt. Mango itself called it "not an oracle failure, but rather genuine price manipulation": the oracle faithfully reported a market that had really been moved. The lesson is uncomfortable: **an oracle is only as good as the market it reads.** (The trader's criminal convictions were vacated on May 23, 2025.)

Not every failure is an attack. In February 2026 a misconfigured oracle on Moonwell (Base) reportedly priced cbETH at about $1.12 and left about $1.78 million of bad debt. On March 10, 2026, according to rekt.news, a configuration mismatch in Aave's correlated-asset price oracle priced wstETH 2.85% below market and liquidated 34 healthy accounts holding $27.78 million; the DAO refunded 512.19 ETH. Wrong parameters are as dangerous as dishonest reporters.

> [!WARN] The defensive checklist
> - Never price collateral from a spot price you can move in the same transaction.
> - For assets with a real oracle network, use it; for DEX-native tokens, use a long TWAP on a deep pool — and accept that it lags.
> - Check freshness (`updatedAt`) and sanity (positive, within bounds); compare two independent sources and pause when they disagree too much.
> - Cap exposure to thin assets: low LTVs, supply caps, isolation ([[lending]]). The attack in [[defi-attacks]] works precisely where these caps are missing.

### ⑥ State of play (September 2026)

> [!FACT] Oracles as of September 2026
> - **Chainlink push feeds on Ethereum:** ETH/USD and BTC/USD at 0.5% / 1 hour, LINK/USD 1% / 1 hour, USDC/USD and USDT/USD 0.25% / 24 hours; 31 transmitters on ETH/USD. **Data Streams** (pull) cover crypto, equities and ETFs; **SVR** feeds recapture the MEV that appears around liquidations.
> - **Pyth** runs pull feeds updated every 400 ms; **RedStone** offers push and pull feeds plus proof of reserve (for example for BUIDL and ACRED); **UMA** resolves open questions optimistically.
> - **The debate:** critics point to curated node operators, feeds that can be changed by multisig, and historically weak LINK value capture; defenders cite $34T+ of "transaction value enabled" (Chainlink's own cumulative metric), 31 nodes on the main feed, and staking with slashing. [[chainlink]] takes the network apart.

Harbor's decision follows from the numbers. The treasury's ETH loan will use a lending market whose ETH/USD price comes from an oracle network with staleness checks. HBR will not be accepted as collateral anywhere Harbor can influence until its market is deep — and if it ever is, only through a long TWAP combined with an outside feed, a low LTV and a supply cap.

## @analogy
Think of the tide board at Harbor's quay. Ships decide whether to sail by the number painted on it, and whoever writes that number decides who runs aground.

The cheapest board is a bucket at the end of the pier: whatever water is in the bucket right now is "the tide." Anyone can pour a bucket of seawater in — that is a spot price. A better board shows the average level over the last half hour; a splash moves it a little, and faking it means standing there pouring for thirty minutes while the harbour hands have their eyes on you — that is a TWAP. The harbour authority's board is written by thirty-one independent gauges along the coast, and the middle reading goes up whenever the tide moves half a percent, or every hour anyway — that is a push oracle network. Some captains carry a signed reading from the coastguard in their own logbook and show it at the gate; the gate checks the signature and the time it was taken — a pull oracle. For rare questions, anyone may chalk up an answer with a deposit, and it stands unless someone challenges it before the bell — the optimistic oracle.

The picture fails in one important way. Tides are physics; nobody can pump the sea. Prices are markets, and markets can really be moved: when Mango's oracle read a price that a trader had genuinely pushed up, every gauge agreed and every gauge was right about the wrong thing. And a real tide board never gets stuck; an oracle that stops updating quietly keeps showing yesterday's water.

## @misconceptions
- **“Chainlink updates the price every block.”** — Push feeds update on a deviation threshold or a heartbeat: ETH/USD on Ethereum at 0.5% or once an hour. Between updates the on-chain value is deliberately stale.
- **“A TWAP cannot be manipulated.”** — It is much more expensive to manipulate, not impossible: long distortions, consecutive blocks from one proposer, and thin pools all work. It also lags genuine moves.
- **“If the oracle reports the real market price, the protocol is safe.”** — Mango's oracle reported the real, manipulated market price. Thin markets make honest oracles dangerous.
- **“A decentralized oracle means no trust at all.”** — You trust the node operators, the aggregation rules, whoever can reconfigure the feed, and the data sources behind them. Misconfiguration alone caused 2026 losses.
- **“Pull oracles are always fresher.”** — They can be, but the user decides which signed price to submit; without a maximum-age check a contract accepts a stale one.
- **“Manipulating a pool needs millions of your own money.”** — Flash loans lend the capital for one transaction. What really matters is the round-trip loss — $175.97 to double HBR's launch pool.

## @takeaways
- Contracts cannot fetch data; every on-chain price is a transaction someone wrote, and an oracle design is a choice of whom to trust and how lying is priced.
- Spot prices are free and instant but can be bent for one transaction: doubling HBR's launch pool costs 41,483.60 USDC of (borrowable) capital and only $175.97 of real loss.
- TWAPs make manipulation expensive — one block at 2× moves a 30-minute TWAP by 0.67% (0.46% for the geometric v3 version) — at the price of lagging real moves.
- Push networks store a signed median and update on deviation or heartbeat (ETH/USD: 0.5% / 1 hour); consumers must check age and sanity themselves. Pull and optimistic oracles trade freshness and speed differently.
- An attack pays when the value a false price releases exceeds the cost of producing it; the defense is to make that inequality false with deep markets, TWAPs, independent sources, caps and staleness checks.

## @quiz
1. Why can't a smart contract simply call a price API on the internet?
   - [ ] Because HTTPS is too slow for block times
   - [x] Because every node must re-execute the contract and get the same result, and web answers differ by time and by caller
   - [ ] Because price APIs charge fees that contracts cannot pay
   - [ ] Because the EVM has no floating-point numbers
   > Consensus requires determinism. External data therefore has to arrive inside a transaction, where every node sees exactly the same bytes; whoever writes that transaction is the oracle.
2. With a flash loan, what does it really cost Mallory to double the launch pool's spot price for the length of one transaction?
   - [ ] 41,483.60 USDC, the amount needed to push the price
   - [ ] 100,000 USDC, the whole USDC reserve
   - [x] About $176 in fees and curvature, plus gas and the flash-loan fee
   - [ ] Nothing at all, because the pool refunds the fee
   > The 41,483.60 USDC is borrowed and returned in the same transaction. What Mallory actually loses is the round trip: two 0.30% fees and the curve, $175.97 — which is why spot prices are unsafe as collateral oracles.
3. The ETH/USD feed last updated 20 minutes ago at $2,700. The network now observes $2,710. Does the feed update?
   - [x] No: the move is 0.37%, below the 0.5% threshold, and the one-hour heartbeat has not elapsed
   - [ ] Yes: any change in price triggers an update
   - [ ] Yes: twenty minutes is past the heartbeat
   - [ ] No: feeds only update once a day
   > \(10 / 2{,}700 = 0.37\% < 0.5\%\), and \(20 \text{ min} < 60 \text{ min}\). The feed stays at $2,700 until the price moves past $2,713.50 or $2,686.50, or the hour is up.
4. The ETH/USD aggregator takes the median of 31 node reports. How many reports must an attacker control to set the median anywhere it likes?
   - [ ] 1
   - [ ] 11
   - [x] 16
   - [ ] 31
   > The median of 31 values is the 16th in sorted order. With 15 corrupted reports the attacker can only shift it among the honest values; with 16 the attacker owns the middle.
5. Mallory holds the pool at 2× for exactly one 12-second block. How much does that move a 30-minute arithmetic TWAP?
   - [ ] It doubles it
   - [ ] About +50%
   - [x] About +0.67%
   - [ ] Not at all, because TWAPs ignore spikes
   > 30 minutes are 150 blocks, so one block at twice the price adds \(1/150\) of the jump: \(0.02 \times (1 + 1/150) = \$0.020133\). The spike is not ignored — it is diluted.
6. What went wrong at Mango Markets in October 2022?
   - [ ] The oracle's private key was stolen and it posted fake prices
   - [x] A thin market was genuinely pumped from about $0.03 to $0.91, the oracle reported it faithfully, and the protocol lent against that price
   - [ ] The oracle stopped updating and reported a stale price
   - [ ] A rounding error in the lending contract created unbacked loans
   > Nothing in the oracle was hacked. The market it read was manipulated for real, and the protocol trusted that price for large loans — about $115M of bad debt. An oracle is only as good as the market it reads.

## @further
- [Chainlink: Off-Chain Reporting](https://docs.chain.link/architecture-overview/off-chain-reporting) — how a DON agrees on one signed report and why the contract stores a median.
- [Chainlink: data feeds](https://docs.chain.link/data-feeds) — deviation thresholds, heartbeats and how to read `latestRoundData` safely.
- [Pyth: pull updates](https://docs.pyth.network/price-feeds/core/pull-updates) — how signed prices travel inside the user's transaction.
- [UMA: how the optimistic oracle works](https://docs.uma.xyz/protocol-overview/how-does-umas-oracle-work) — proposals, bonds, disputes and the token-holder vote.
- [Qin et al., “Attacking the DeFi Ecosystem with Flash Loans for Fun and Profit” (2020)](https://arxiv.org/abs/2003.03810) — the bZx attacks, where spot-price oracles met flash loans.
- [rekt.news: Mango Markets](https://rekt.news/mango-markets-rekt) — a detailed account of the October 2022 manipulation.

## @next
Now the lending market can see what the treasury's 10 ETH are worth. How much can the treasury borrow against them, what does the loan cost, and at which ETH price may a stranger sell the collateral? [[lending]] works it out.
