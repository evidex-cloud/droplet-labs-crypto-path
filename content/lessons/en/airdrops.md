---
id: airdrops
prereqs: merkle-trees, gas-optimization, supply-emissions, value-accrual
demo: airdrops
---

# Airdrops & Distribution: Merkle Drops, Points & Sybils

## @hook
10,000,000 HBR for 5,000 players — without Remi paying for 5,000 transfers, without storing 5,000 balances on-chain, and without Mallory's 400 fake accounts eating a slice. The recipe: one 32-byte Merkle root, a record of who has claimed, a deadline — and an honest answer to the hardest question, who counts as a real player.

## @bridge
[[merkle-trees]] built Harbor's airdrop tree — 5,000 leaves, root `0x242d…a5f8`, 13-hash proofs; [[gas-optimization]] showed that a bitmap packs 256 “claimed” flags into one storage slot; [[supply-emissions]] put the airdrop at 10% of supply, fully unlocked at TGE, and [[value-accrual]] explained why who holds the float matters. Now Remi turns that root into a contract, `HarborAirdrop`, and faces the economic problem behind every airdrop: rewarding people, not wallets. This lesson builds Idea ④ — incentives, because every eligibility rule is an invitation to game it — and Idea ③ — ownership: an airdrop is how a project hands ownership from insiders to users.

## @intuition
An **airdrop** gives tokens to a list of addresses for free. Projects do it for four reasons: to spread ownership widely (so no small group controls votes), to reward the people who used the product early, to seed governance with many independent holders, and to attract attention. The costs are just as clear: many recipients sell at once, some recipients are one person pretending to be hundreds, and the legal status of free tokens is still being worked out.

> [!HISTORY] 400 UNI for everyone who showed up
> On September 16, 2020, Uniswap launched UNI with 1 billion tokens, 60% for the community. Every address that had used Uniswap v1 or v2 before the snapshot of September 1, 2020 could claim **400 UNI** — about 251,534 addresses. Arbitrum's drop in March 2023 was more selective: 1.162 billion ARB (11.62%) to users by a points score, from 625 to 10,250 ARB per address, and only for addresses with at least 3 points.

Harbor's list is simpler, because Harbor knows its players. It is the same list [[merkle-trees]] hashed:

| Group | Players | HBR each | Subtotal |
|---|---|---|---|
| Early-access pass holders (Sam is #0) | 1,000 | 2,500 | 2,500,000 |
| Other players | 4,000 | 1,875 | 7,500,000 |
| **Total** | **5,000** | | **10,000,000** |

Now the delivery problem. Sending 5,000 transfers makes Remi pay every fee — including for players who quit long ago — and storing 5,000 allocations in a contract mapping costs about 110 million gas before anyone has claimed anything. The Merkle trick avoids both: Remi publishes the list off-chain, puts only its **root** on-chain, and each player proves their own row when they want their tokens.

<figure>
<svg viewBox="0 0 700 290" role="img" aria-label="The Merkle airdrop claim flow from player list to claim and sweep">
<defs><marker id="airdrops-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="8" width="222" height="164" rx="10" class="fx-box2 fx-dash"/><text x="14" y="24" class="fx-t-sm">off-chain: Remi publishes the list</text>
<rect x="10" y="34" width="210" height="40" rx="8" class="fx-box"/><text x="115" y="59" text-anchor="middle" class="fx-t">5,000 rows (account, HBR)</text>
<rect x="245" y="34" width="210" height="40" rx="8" class="fx-box"/><text x="350" y="59" text-anchor="middle" class="fx-t">Merkle tree: 13 levels</text>
<rect x="480" y="34" width="210" height="40" rx="8" class="fx-hl"/><text x="585" y="59" text-anchor="middle" class="fx-t-b">HarborAirdrop stores root</text>
<rect x="10" y="124" width="210" height="40" rx="8" class="fx-ok"/><text x="115" y="149" text-anchor="middle" class="fx-t">Sam's app fetches 13 hashes</text>
<rect x="245" y="124" width="210" height="40" rx="8" class="fx-box"/><text x="350" y="148" text-anchor="middle" class="fx-t fx-mono">claim(Sam, 2500, proof)</text>
<rect x="480" y="124" width="210" height="40" rx="8" class="fx-hl"/><text x="585" y="149" text-anchor="middle" class="fx-t">checks: deadline, record, proof</text>
<rect x="10" y="226" width="210" height="40" rx="8" class="fx-blue"/><text x="115" y="251" text-anchor="middle" class="fx-t-sm">after deadline: sweep() to DAO</text>
<rect x="245" y="226" width="210" height="40" rx="8" class="fx-ok"/><text x="350" y="251" text-anchor="middle" class="fx-t">Sam marked, 2,500 HBR sent</text>
<rect x="480" y="226" width="210" height="40" rx="8" class="fx-bad"/><text x="585" y="251" text-anchor="middle" class="fx-t-sm">else revert with a custom error</text>
<line x1="220" y1="54" x2="243" y2="54" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="455" y1="54" x2="478" y2="54" class="fx-line" marker-end="url(#airdrops-ah)"/><text x="467" y="92" text-anchor="middle" class="fx-t-sm">32 bytes</text>
<line x1="585" y1="74" x2="585" y2="122" class="fx-line-hl" marker-end="url(#airdrops-ah)"/>
<line x1="220" y1="144" x2="243" y2="144" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="455" y1="144" x2="478" y2="144" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="540" y1="164" x2="380" y2="224" class="fx-line-ok" marker-end="url(#airdrops-ah)"/>
<line x1="610" y1="164" x2="610" y2="224" class="fx-line-bad" marker-end="url(#airdrops-ah)"/>
<line x1="115" y1="74" x2="115" y2="122" class="fx-line fx-dash" marker-end="url(#airdrops-ah)"/>
</svg>
<figcaption>Figure 1 · A Merkle airdrop. The list and the tree live off-chain; only the 32-byte root goes into `HarborAirdrop`. Sam's app downloads Sam's 13 sibling hashes from the published list and calls `claim`; the contract checks the deadline, its record of who has claimed, and the proof, then pays. Whatever is unclaimed at the deadline goes to the DAO treasury in one sweep.</figcaption>
</figure>

> [!REMI] Sam claims
> Sam is entry #0 on the list, the first early-access pass holder, with 2,500 HBR. Sam opens Harbor's claim page on Base; the page fetches Sam's 13-hash proof from the published list, and Sam signs one transaction. The contract checks the proof against the root `0x242d91e4…5776a5f8`, marks Sam as claimed and transfers 2,500 HBR — worth $50 at the illustrative $0.02. Sam never had to trust the page with anything except the proof: if the page lied about the amount, the root would not match.

> [!THINK] Remi could simply push 10,000,000 HBR to the 5,000 addresses in a batch. Why do almost all large airdrops use a claim instead?
> Predict before you open the answer.
> ---
> A push makes the project pay gas for every recipient, including the thousands who left and will never use the tokens — and it cannot be undone if the list had an error. A claim lets only active players pay (a fraction of a cent on Base), leaves tokens for inactive players unclaimed so they can be swept back to the DAO, and gives a window to fix mistakes before the sweep. The cost is friction: some real players never claim.

The main demo below the lesson builds the real tree for all 5,000 players in your browser and lets you claim, double-claim, tamper and sweep. Inside the mechanics you can also run Mallory's farm.

We'll take it in five parts:

- ① The Merkle distributor: leaves, proofs and what the proof does not prove
- ② `HarborAirdrop` in Solidity: record of claims, deadline and sweep
- ③ What a claim costs — and when a packed bitmap pays off
- ④ Sybils: the economics of farming, and how to fight it
- ⑤ Points, vesting drops, geo-blocking and the law — state of play (2026)

## @mechanics

### ① The Merkle distributor

Each row of the list becomes a **leaf**: the OpenZeppelin StandardMerkleTree format hashes the ABI-encoded row twice (`airdropLeaf` in the course engine),

$$
\text{leaf} = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(\text{account},\ \text{amount}))\big)
$$

where \(\text{account}\) is the player's address and \(\text{amount}\) the allocation in base units (2,500 HBR = \(2{,}500 \times 10^{18}\)). Hashing twice keeps a 64-byte leaf from ever being confused with an inner node, which is also the hash of 64 bytes ([[merkle-trees]]). Pairs are hashed in sorted order, so a proof is just the list of sibling hashes, and verification folds them in one at a time:

$$
h_0 = \text{leaf}, \qquad h_{k+1} = H\big(\min(h_k, p_k) \mathbin{\|} \max(h_k, p_k)\big), \qquad \ell = \lceil \log_2 n \rceil
$$

where \(p_k\) is the \(k\)-th sibling in the proof, \(H\) is Keccak-256, and the proof is valid if the last \(h\) equals the root. With \(n = 5{,}000\) leaves the tree has 13 levels, so a proof has at most \(\ell = \lceil \log_2 5{,}000 \rceil = 13\) hashes; because the course engine carries a lone node up unchanged, 4,096 players have 13-hash proofs, 896 have 11 and 8 have 7.

For Sam, computed with the course engine: the leaf for \((\text{Sam},\ 2{,}500 \times 10^{18})\) is `0xa3c61cbc…3b2aa282`, the proof is 13 hashes (416 bytes), and the root over all 5,000 rows is `0x242d91e4…5776a5f8` — exactly the root from [[merkle-trees]] (the other 4,999 addresses are hash-derived placeholders). Change the amount to 25,000 HBR and the recomputed root no longer matches: `InvalidProof`. Put Mallory's address in Sam's row and it fails the same way.

> [!WARN] What a sorted-pair proof does not prove
> A proof shows that a leaf is *somewhere* in the tree, not *where*. That matters for how the contract remembers claims. It is tempting to take an index from the claimer and set bit \(i\) in a packed bitmap — but Harbor's leaf does not contain an index, so Sam could submit the same valid proof as #0, then #1, then #2, each a fresh bit, and claim again and again. `HarborAirdrop` therefore records claims **by account**, the thing the leaf commits to. A packed bitmap is safe only when the index is hashed into the leaf, as Uniswap's original distributor did with (index, account, amount) — see ③.

### ② HarborAirdrop in Solidity

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {MerkleProof} from
    "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/// @title HarborAirdrop: each listed player claims HBR once
contract HarborAirdrop {
    using SafeERC20 for IERC20;

    IERC20 public immutable hbr;
    bytes32 public immutable merkleRoot; // leaves: (account, amount)
    uint256 public immutable deadline;   // claims close after this
    address public immutable dao;        // receives the leftovers
    mapping(address => bool) public claimed;

    event Claimed(address indexed account, uint256 amount);
    error AlreadyClaimed(address account);
    error InvalidProof();
    error ClaimsClosed();
    error ClaimsOpen();

    constructor(IERC20 t, bytes32 root, uint256 end, address dao_) {
        hbr = t; merkleRoot = root; deadline = end; dao = dao_;
    }

    /// @notice Pay `account` its HBR; anyone may submit the proof.
    function claim(address account, uint256 amount,
        bytes32[] calldata proof) external {
        if (block.timestamp > deadline) revert ClaimsClosed();
        if (claimed[account]) revert AlreadyClaimed(account);
        bytes32 leaf = keccak256(bytes.concat(
            keccak256(abi.encode(account, amount))));
        if (!MerkleProof.verifyCalldata(proof, merkleRoot, leaf))
            revert InvalidProof();
        claimed[account] = true;             // effects first
        emit Claimed(account, amount);
        hbr.safeTransfer(account, amount);   // interaction last
    }

    /// @notice After the deadline, send all unclaimed HBR to the DAO.
    function sweep() external {
        if (block.timestamp <= deadline) revert ClaimsOpen();
        hbr.safeTransfer(dao, hbr.balanceOf(address(this)));
    }
}
```

Read it top to bottom:

- **Immutables.** The token, root, deadline and DAO address are fixed at deployment and live in the bytecode, so reading them costs a few gas instead of a 2,100-gas cold storage read. There is no owner and no function to change the root: once deployed, the list cannot be edited — by Remi or by an attacker who steals Remi's key. Remi deploys it on Base with the HBR token (`0x81e2…DB18`, Harbor's mainnet deployment from [[deploy-token]]) and root `0x242d…a5f8`, then transfers the 10,000,000 HBR into it.
- **The record of claims.** `claimed[account]` is one storage slot per claimer, set to `true` on the first successful claim; the public getter lets any app show “already claimed”.
- **Checks, effects, interactions.** The record is set and the event emitted *before* the external token call, the pattern from [[vulnerabilities]] that makes re-entering `claim` useless.
- **Anyone may submit.** `claim` pays `account`, not `msg.sender`, so a relayer or Harbor's own backend can submit claims for players and pay the gas — a gasless claim. A stranger submitting Sam's proof only sends Sam's tokens to Sam.
- **Deadline and sweep.** After `deadline`, claims revert with `ClaimsClosed` and anyone can call `sweep()`, which moves the whole remaining balance to the Harbor DAO treasury (`0x31b8…fc6F`).

A Foundry test file pins the behavior (`forge-std` cannot be compiled here, so this is a sketch):

```solidity
// fragment — test/HarborAirdrop.t.sol (forge-std)
function test_SamClaimsOnce() public {
    drop.claim(SAM, 2_500e18, samProof);
    assertEq(hbr.balanceOf(SAM), 2_500e18);
    vm.expectRevert(abi.encodeWithSelector(
        HarborAirdrop.AlreadyClaimed.selector, SAM));
    drop.claim(SAM, 2_500e18, samProof);
}

function test_MalloryCannotReuseSamsProof() public {
    vm.expectRevert(HarborAirdrop.InvalidProof.selector);
    drop.claim(MALLORY, 2_500e18, samProof);
}

function test_SweepAfterDeadline() public {
    vm.warp(drop.deadline() + 1);
    drop.sweep();
    assertEq(hbr.balanceOf(DAO), 10_000_000e18);
}
```

### ③ What a claim costs — and when a packed bitmap pays off

A claim's gas is the sum of a few big pieces, all taken from the course's EVM engine: 21,000 intrinsic gas; calldata of 548 bytes (a 4-byte selector, two 32-byte arguments, the array offset and length, and 13 proof hashes); the claim record; the token transfer; two events.

> [!EXAMPLE] Sam's claim, piece by piece (estimate)
> - Intrinsic: \(21{,}000 + 16 \times 447 + 4 \times 101 = 28{,}556\) gas (447 non-zero and 101 zero calldata bytes).
> - Claim record: a fresh slot, cold, zero to non-zero: \(22{,}100\).
> - HBR transfer: \(2{,}600\) to call a cold contract, \(5{,}000\) to lower the airdrop's balance, \(22{,}100\) to create Sam's balance slot, \(1{,}756\) for the `Transfer` log; plus \(1{,}381\) for `Claimed`.
> - Proof and bookkeeping: about \(100\) gas per proof level plus about \(1{,}400\).
>
> Total \(\approx 86{,}000\) gas. On Ethereum L1 at a 2021-style 50 gwei that is \(86{,}000 \times 50 = 4{,}300{,}000\) gwei \(= 0.0043\) ETH \(\approx \$11.61\) at the illustrative $2,700; at late-September-2026 L1 fees (about 0.074 gwei) about $0.017; on Base, a fraction of a cent.

About a quarter of that is the claim record. [[gas-optimization]] showed the cheaper structure: a **bitmap** that stores flag \(i\) in word \(\lfloor i/256 \rfloor\), bit \(i \bmod 256\), so 5,000 flags fit in \(\lceil 5{,}000/256 \rceil = 20\) slots. The first claim in a word pays 22,100; every later one only flips a bit in a non-zero word, 5,000. Per claim, on average,

$$
\text{saved} \approx (22{,}100 - 5{,}000) \times \frac{255}{256} \approx 17{,}000 \text{ gas}
$$

The catch is the warning in ①: a bitmap key must be an index the leaf commits to. A version 2 of the list would hash \((i, \text{account}, \text{amount})\) — a different root — and change three lines:

```solidity
// fragment — HarborAirdrop v2: index in the leaf, packed bitmap
using BitMaps for BitMaps.BitMap;   // OpenZeppelin utils/structs
BitMaps.BitMap private claimedBits; // 256 claim flags per slot

// inside claim(uint256 index, address account, uint256 amount, …):
if (claimedBits.get(index)) revert AlreadyClaimed(account);
bytes32 leaf = keccak256(bytes.concat(
    keccak256(abi.encode(index, account, amount))));
claimedBits.set(index);
```

In the demo's simulated season, where 3,459 players (about 70%) claim, the per-account record costs about 297.8M gas in total (about 86,100 per claim) and the indexed bitmap about 239.0M (about 69,100) — 3,459 slots written against 20. Harbor keeps version 1: on Base the whole difference is worth a few dollars across the season, and every app and lesson already uses the published root. On Ethereum L1 in a busy year, v2 would be the obvious choice.

The alternatives are worse for Harbor. Storing all 5,000 allocations in a mapping costs \(5{,}000 \times 22{,}100 = 110{,}500{,}000\) gas — more than six times the 16,777,216-gas cap on a single transaction (EIP-7825), so at least seven transactions just to write the list, all paid by Remi. Pushing tokens costs a comparable amount of gas per recipient, again paid by Remi, and lands tokens in wallets that may never be used.

### ④ Sybils: the economics of farming

A **Sybil** is one actor posing as many identities; the name comes from John Douceur's 2002 paper, which showed that without a central authority such attacks are always possible except under unrealistic assumptions. For an airdrop, a Sybil farmer creates \(n\) accounts, spends \(c\) on each to look eligible, and expects a reward \(r\) per account that survives detection with probability \(1 - d\):

$$
\Pi = n\,\big(r(1-d) - c\big), \qquad d^{*} = 1 - \frac{c}{r}
$$

where \(\Pi\) is the farm's expected profit and \(d^{*}\) the detection rate at which it breaks even.

> [!EXAMPLE] Mallory's 400 accounts
> Each fake account plays one season with a bot, costing about \(c = \$8\) in gas and machine time, and expects the average allocation of 2,000 HBR: \(r = 2{,}000 \times \$0.02 = \$40\). If Harbor's filters catch \(d = 60\%\):
> \(\Pi = 400 \times (40 \times 0.4 - 8) = 400 \times 8 = \$3{,}200\). Break-even: \(d^{*} = 1 - 8/40 = 80\%\).
> If eligibility also requires owning a 25 USDC early-access pass (like Sam's), \(c = \$33\) and \(d^{*} = 1 - 33/40 = 17.5\%\): at 60% detection the farm loses \(400 \times (16 - 33) = -\$6{,}800\).

::demo[airdrops-sybil]

The lesson of the formula: **making fake accounts expensive is often worth more than detecting them perfectly.** Projects combine several defenses, each with a cost to real users:

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="A Sybil cluster funded from one address next to independent real players">
<circle cx="150" cy="130" r="20" class="fx-bad"/><text x="150" y="134" text-anchor="middle" class="fx-t-b">M</text>
<line x1="170" y1="130" x2="222" y2="130" class="fx-line-bad"/><line x1="164" y1="144" x2="201" y2="181" class="fx-line-bad"/><line x1="150" y1="150" x2="150" y2="202" class="fx-line-bad"/><line x1="136" y1="144" x2="99" y2="181" class="fx-line-bad"/><line x1="130" y1="130" x2="78" y2="130" class="fx-line-bad"/><line x1="136" y1="116" x2="99" y2="79" class="fx-line-bad"/><line x1="150" y1="110" x2="150" y2="58" class="fx-line-bad"/><line x1="164" y1="116" x2="201" y2="79" class="fx-line-bad"/>
<circle cx="230" cy="130" r="8" class="fx-bad"/><circle cx="207" cy="187" r="8" class="fx-bad"/><circle cx="150" cy="210" r="8" class="fx-bad"/><circle cx="93" cy="187" r="8" class="fx-bad"/><circle cx="70" cy="130" r="8" class="fx-bad"/><circle cx="93" cy="73" r="8" class="fx-bad"/><circle cx="150" cy="50" r="8" class="fx-bad"/><circle cx="207" cy="73" r="8" class="fx-bad"/>
<text x="150" y="238" text-anchor="middle" class="fx-t-bad">one funder, same minute, same moves</text>
<text x="150" y="254" text-anchor="middle" class="fx-t-sm">then every claim is swept to one address</text>
<line x1="330" y1="20" x2="330" y2="250" class="fx-line-muted fx-dash"/>
<rect x="380" y="20" width="90" height="28" rx="6" class="fx-box2"/><text x="425" y="39" text-anchor="middle" class="fx-t-sm">exchange A</text>
<rect x="490" y="20" width="80" height="28" rx="6" class="fx-box2"/><text x="530" y="39" text-anchor="middle" class="fx-t-sm">bridge</text>
<rect x="590" y="20" width="80" height="28" rx="6" class="fx-box2"/><text x="630" y="39" text-anchor="middle" class="fx-t-sm">exchange B</text>
<line x1="410" y1="48" x2="380" y2="110" class="fx-line-ok"/><line x1="440" y1="48" x2="470" y2="150" class="fx-line-ok"/><line x1="520" y1="48" x2="540" y2="100" class="fx-line-ok"/><line x1="540" y1="48" x2="600" y2="170" class="fx-line-ok"/><line x1="620" y1="48" x2="640" y2="120" class="fx-line-ok"/><line x1="610" y1="48" x2="520" y2="200" class="fx-line-ok"/><line x1="430" y1="48" x2="410" y2="200" class="fx-line-ok"/>
<circle cx="380" cy="118" r="8" class="fx-ok"/><circle cx="472" cy="158" r="8" class="fx-ok"/><circle cx="542" cy="108" r="8" class="fx-ok"/><circle cx="602" cy="178" r="8" class="fx-ok"/><circle cx="642" cy="128" r="8" class="fx-ok"/><circle cx="518" cy="208" r="8" class="fx-ok"/><circle cx="408" cy="208" r="8" class="fx-ok"/>
<text x="510" y="238" text-anchor="middle" class="fx-t-ok">real players: many funders, varied timing</text>
</svg>
<figcaption>Figure 2 · What Sybil detection looks for. Left: a star cluster — one address funds many wallets that act in lockstep and later sweep their tokens back. Right: independent players funded from different sources at different times. Clustering tools flag the star; careful farmers randomize to look like the independent players, which is why detection is never perfect.</figcaption>
</figure>

- **Costly eligibility.** Require things that are expensive to fake: seasons played, a paid pass, holding a Harbor Boat, on-chain activity over many months.
- **Clustering.** Link wallets by shared funding sources, identical timing and identical action sequences, as in Figure 2. False positives hit families and friends who share a funding exchange.
- **Proof of personhood.** Ask for a credential that one human can hold once — World ID had 18M+ Orb-verified users by July 2026; Human Passport counted about 2.18M verified accounts in September 2026 — with privacy costs and exclusion of people who won't or can't verify ([[proof-of-personhood]]).
- **Self-reporting.** Offer farmers a smaller, clean allocation if they confess. LayerZero reportedly did this before its 2024 ZRO airdrop.
- **Thresholds and caps.** Minimum scores (Arbitrum's 3 points) and maximum per-address amounts reduce the reward per fake account.

### ⑤ Points, vesting drops, geo-blocking and the law

**Points programmes** became a common prelude to airdrops: users earn off-chain points for activity, and the project later converts points to tokens at a rate announced only at the end. Points keep users engaged without a token, and avoid a sale; they also invite farming, and their opaque criteria can feel like moving goalposts. **Vesting airdrops** release claimed tokens over time, some drops start **non-transferable**, and **geo-blocking** excludes users in some countries. EigenLayer's 2024 EIGEN stakedrop was widely reported to do both — tokens that could not be transferred at first, and terms that shut out restricted jurisdictions — and drew criticism for it.

On the law: the SEC's March 17, 2026 interpretive release covers airdrops and says most crypto assets are not themselves securities, but how a project promotes an airdrop and what it promises still matter ([[securities-law]]); tax treatment varies by country and can count airdropped tokens as income when received. This is not legal or tax advice.

> [!FACT] State of play, September 2026
> - Largest airdrops depend on the method: CoinGecko's ranking (all-time-high value, 2020–2023 only) puts UNI first at $6.43B, then APE, DYDX, ARB ($1.97B) and ENS — its window excludes Hyperliquid's HYPE genesis of November 29, 2024, spread across about 94,000 addresses (about 31% of supply, as reported).
> - Proof-of-personhood credentials are growing but far from universal (World ID 18M+ Orb-verified, July 2026).
> - Harbor's plan: 10,000,000 HBR, 5,000 players, one root `0x242d…a5f8`, a claim record per player, unclaimed HBR swept to the DAO after the deadline.

## @analogy
A town gives every resident a share in the new community garden. Instead of mailing 5,000 certificates (a push), the town clerk seals a list of residents and pins only its fingerprint on the town-hall door (the root). A resident who wants their share brings their row of the list and a chain of thirteen stamped receipts showing how that row links to the fingerprint (the proof). The clerk checks the chain, ticks the resident's name in a ledger (the claim record) and hands over the share. After the deadline, whatever is left goes to the garden committee (the DAO sweep). Meanwhile someone rents 400 mailboxes under fake names to collect extra shares (Sybils), and the town has to decide whether to demand a library card, a utility bill or an in-person visit (costly eligibility, personhood).

Where the analogy breaks: the clerk here is a contract with no judgment at all. It cannot hear “I lost my receipt” or “that's my old address”; it pays whoever the list names, even if someone else brings the paperwork; and once the fingerprint is pinned, nobody — not even the mayor — can amend the list. That rigidity is the point: nobody can quietly add a friend to the list after the fact.

## @misconceptions
- **“A Merkle airdrop stores everyone's allocation on-chain.”** — Only the 32-byte root is stored; the list is published off-chain and each claimer supplies their own proof.
- **“The Merkle root keeps the list private.”** — A root is a commitment, not encryption. Airdrop lists are usually published so apps can build proofs.
- **“A packed claimed-bitmap is always the better choice.”** — It saves about 17,000 gas per claim, but it is safe only if the index is inside the leaf; with an (account, amount) leaf, one proof could be claimed under many indices.
- **“Sybil detection can be made perfect.”** — Every filter trades missed farmers against excluded real users; raising the cost of fake accounts is often more effective than chasing them.
- **“Airdropped tokens are free money with no strings.”** — Recipients may owe tax, face geo-restrictions or vesting, and often sell into a thin market at once.

## @takeaways
- A Merkle distributor stores one root; each claim proves a leaf \((\text{account}, \text{amount})\) with at most \(\lceil \log_2 n \rceil\) hashes — 13 for Harbor's 5,000 players, root `0x242d…a5f8`.
- `HarborAirdrop` combines `MerkleProof.verifyCalldata`, a per-account claim record, a deadline and a sweep to the DAO.
- A claim costs about 86,000 gas — cents on L1 at 2026 fees, a fraction of a cent on Base; a packed bitmap would save about 17,000 but needs the index in the leaf.
- Sybil farms pay when \(r(1-d) > c\); raising \(c\) with costly eligibility is often stronger than raising \(d\).
- Points, vesting, non-transferability and geo-blocking shape who really ends up owning a token.

## @quiz
1. How many sibling hashes does a claimer need, at most, to prove one entry in HarborAirdrop's 5,000-leaf tree?
   - [ ] 5,000
   - [ ] 256
   - [x] 13
   - [ ] 1
   > \(\lceil \log_2 5{,}000 \rceil = 13\). Each hash climbs one level of the tree; the contract only stores the root.
2. HarborAirdrop's leaf is (account, amount). Why would it be unsafe to record claims in a packed bitmap at an index the claimer supplies?
   - [ ] Bitmaps cannot store more than 256 flags
   - [x] The proof doesn't fix the index, so the same valid proof could be claimed under index 0, 1, 2 … each a fresh bit
   - [ ] Mallory could change the amount without breaking the proof
   - [ ] Bitmaps are more expensive than mappings
   > A sorted-pair proof shows membership, not position. Keying the record by account (the thing the leaf commits to) is safe; a packed bitmap needs the index hashed into the leaf, which gives a different root.
3. Mallory runs 400 fake accounts, each costing $8, each expecting $40 of HBR. Harbor's filters catch 60%. What is the expected profit, and the break-even detection rate?
   - [ ] $16,000 profit; break-even at 100%
   - [ ] −$3,200 loss; break-even at 20%
   - [ ] $6,400 profit; break-even at 60%
   - [x] $3,200 profit; break-even at 80%
   > \(\Pi = 400 \times (40 \times 0.4 - 8) = \$3{,}200\); \(d^{*} = 1 - 8/40 = 80\%\). Requiring a 25 USDC pass would lower break-even to 17.5%.
4. In a version with the index inside the leaf and a packed bitmap, why does the 23rd claim in a bitmap word cost about 17,000 gas less than the first?
   - [x] The first claim turns the word from zero to non-zero (22,100 gas); later claims only change a non-zero word (5,000)
   - [ ] Later claims have shorter proofs
   - [ ] The contract caches the root after the first claim
   - [ ] Base discounts repeated transactions
   > SSTORE pricing: a cold zero-to-non-zero write costs 22,100; a cold non-zero-to-non-zero write costs 5,000. 256 flags share each word, so 5,000 players need only 20 slots.
5. After the deadline, 3,078,750 HBR remain in HarborAirdrop. What happens?
   - [ ] They are burned automatically
   - [ ] Remi's address can withdraw them
   - [x] Anyone can call `sweep()`, which sends the whole balance to the DAO treasury
   - [ ] They stay locked forever
   > `sweep` checks that the deadline has passed and transfers the full balance to the immutable `dao` address. Late claims revert with `ClaimsClosed`.

## @further
- [Uniswap: introducing UNI (2020)](https://blog.uniswap.org/uni) — the 400-UNI retroactive airdrop and its snapshot rules.
- [Arbitrum: airdrop eligibility and distribution](https://docs.arbitrum.foundation/airdrop-eligibility-distribution) — a points-based drop with Sybil filters, documented in detail.
- [OpenZeppelin merkle-tree library](https://github.com/OpenZeppelin/merkle-tree) — the StandardMerkleTree leaf format used here.
- [OpenZeppelin Contracts: utilities (MerkleProof, BitMaps)](https://docs.openzeppelin.com/contracts/5.x/api/utils) — the verification and bitmap libraries.
- [Uniswap merkle-distributor](https://github.com/Uniswap/merkle-distributor) — the classic claim contract with index, account and amount in the leaf and a packed bitmap.
- [Douceur, “The Sybil Attack” (2002)](https://www.microsoft.com/en-us/research/publication/the-sybil-attack/) — why identities are cheap without a central authority.

## @next
The airdrop hands 10% to players; the pool will hold another 5%. But what sets HBR's very first price — a sale, an auction, a curve? [[launch-mechanisms]] compares token sales, Dutch auctions, bonding curves and memecoin launchpads, and makes Harbor's choice.
