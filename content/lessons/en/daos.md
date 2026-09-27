---
id: daos
prereqs: token-features, opsec, rwa
demo: daos
---

# DAOs: Organizations Without a Boss

## @hook
Harbor's treasury holds the DAO's 20% share of HBR (5,000,000 unlocked so far) and 100,000 USDC (illustrative). Until today, a few people with a multisig could move it. A DAO replaces “whoever holds the keys decides” with “a vote decides, and the contract obeys”: propose, wait a day, vote for a week, wait two more days, execute. Nobody can skip a step — not even Remi.

## @bridge
In [[rwa]] the treasury weighed parking its 100,000 idle USDC in a tokenized T-bill fund — but who gets to decide that? So far, the admin Safe and its 48-hour timelock from [[opsec]]. [[token-features]] gave HBR the missing piece: `ERC20Votes` checkpoints that remember who could vote at every block. This lesson assembles Harbor DAO from those parts and follows one proposal from idea to execution. It builds Idea ④ — incentives: a DAO is a rulebook for who gets paid to do what — and leans on Idea ③ — ownership: code, not a person, decides who may move the treasury.

## @intuition
The name sounds grand — decentralized autonomous organization — but the thing itself is simple. **A DAO is a treasury plus rules for deciding what to do with it, and the rules are enforced by smart contracts instead of by a board.** Members hold tokens, tokens carry votes, and a passed vote is carried out by the contract itself.

Every organization must answer three questions. Who may put a question to a vote? How many votes does a decision need? Who carries it out? A company answers: the board, a majority of shares at a meeting, the CEO. Harbor DAO answers with numbers:

1. **Who may propose:** anyone with at least 100,000 HBR of voting power (0.1% of the supply).
2. **What passes:** more votes For than Against, with at least 4,000,000 HBR (4% of the supply) voting For or Abstain.
3. **Who executes:** a contract called a timelock. It holds the money and, two days after a vote passes, performs exactly the calls that were voted on — nothing more.

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="Harbor DAO architecture: holders delegate, the Governor counts votes, the timelock holds the treasury and executes">
<defs><marker id="daos-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="48" rx="8" class="fx-box"/><text x="90" y="40" text-anchor="middle" class="fx-t-b">HBR holders</text><text x="90" y="57" text-anchor="middle" class="fx-t-sm">players · team · backers</text>
<rect x="20" y="130" width="140" height="48" rx="8" class="fx-hl"/><text x="90" y="150" text-anchor="middle" class="fx-t-b">Delegates</text><text x="90" y="167" text-anchor="middle" class="fx-t-sm">e.g. Sam</text>
<rect x="20" y="240" width="140" height="48" rx="8" class="fx-box2"/><text x="90" y="260" text-anchor="middle" class="fx-t-b">HBR token</text><text x="90" y="277" text-anchor="middle" class="fx-t-sm">ERC20Votes checkpoints</text>
<line x1="90" y1="68" x2="90" y2="128" class="fx-line" marker-end="url(#daos-ah)"/><text x="98" y="102" class="fx-t-sm">delegate()</text>
<rect x="208" y="88" width="408" height="128" rx="12" class="fx-line-muted fx-dash" fill="none"/>
<text x="412" y="82" text-anchor="middle" class="fx-t-sm">no admin key: only a passed vote can move the treasury</text>
<rect x="222" y="112" width="170" height="90" rx="8" class="fx-blue"/><text x="307" y="134" text-anchor="middle" class="fx-t-b">HarborGovernor</text><text x="307" y="153" text-anchor="middle" class="fx-t-sm">threshold 100,000 HBR</text><text x="307" y="169" text-anchor="middle" class="fx-t-sm">quorum 4% of supply</text><text x="307" y="185" text-anchor="middle" class="fx-t-sm">delay 1 d · vote 7 d</text>
<rect x="444" y="112" width="160" height="90" rx="8" class="fx-gold"/><text x="524" y="134" text-anchor="middle" class="fx-t-b">TimelockController</text><text x="524" y="153" text-anchor="middle" class="fx-t-sm">= treasury 0x31b8…fc6F</text><text x="524" y="169" text-anchor="middle" class="fx-t-sm">min delay 2 days</text><text x="524" y="185" text-anchor="middle" class="fx-t-sm">holds HBR + USDC</text>
<line x1="160" y1="154" x2="220" y2="154" class="fx-line-hl" marker-end="url(#daos-ah)"/><text x="190" y="146" text-anchor="middle" class="fx-t-sm">vote</text>
<path d="M160,264 C200,264 240,240 262,204" fill="none" class="fx-line fx-dash" marker-end="url(#daos-ah)"/><text x="214" y="284" class="fx-t-sm">getPastVotes(voter, snapshot)</text>
<line x1="392" y1="157" x2="442" y2="157" class="fx-line" marker-end="url(#daos-ah)"/><text x="418" y="149" text-anchor="middle" class="fx-t-sm">queue</text>
<rect x="430" y="246" width="230" height="48" rx="8" class="fx-ok"/><text x="545" y="266" text-anchor="middle" class="fx-t">HBR.transfer(prizes, 50,000)</text><text x="545" y="283" text-anchor="middle" class="fx-t">USDC.transfer(market, 700)</text>
<line x1="524" y1="202" x2="524" y2="244" class="fx-line-ok" marker-end="url(#daos-ah)"/><text x="532" y="236" class="fx-t-ok">execute (after 2 days)</text>
</svg>
<figcaption>Figure 1 · Harbor DAO. Holders lend their votes to delegates, the Governor reads each voter's weight from the token's history, and the timelock — which is the treasury — executes only what passed. The dashed box has no owner key.</figcaption>
</figure>

> [!REMI] Handing over the keys
> Until launch, Harbor's treasury sat behind the studio's multisig and its 48-hour timelock ([[opsec]]). In launch week Remi's team deploys `HarborGovernor`, moves the treasury — the DAO's 20% allocation (5,000,000 HBR unlocked at TGE; the other 15,000,000 vest into it over 48 months) plus its 100,000 USDC (illustrative) — into a TimelockController at `0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F`, gives the proposer role to the Governor, and renounces the admin role. From that block on, nobody at the studio can move one HBR out of the treasury without a vote. (Teaching address — public, never fund it.)

The first idea comes from Sam, Harbor's first paying player. Sam wants the DAO to fund the Harbor Cup final: 50,000 HBR for the prize pool, and 700 USDC to seed a prediction market on who will win it (that market is the subject of [[prediction-markets]]). Sam received 2,500 HBR in the airdrop.

> [!THINK] The proposal threshold is 100,000 HBR. Sam holds 2,500. Can Sam submit the proposal?
> Predict before you open the answer.
> ---
> Not alone — but HBR votes can be **delegated**. If 39 other players who also got 2,500 HBR delegate their votes to Sam, Sam's voting power is \(40 \times 2{,}500 = 100{,}000\) HBR, exactly the threshold. Delegation moves votes, not tokens: every player keeps their HBR and can take the votes back at any time.

Once submitted, a proposal follows a fixed life: a **one-day pause** before voting starts, **seven days of voting**, a count, a **two-day wait** inside the timelock, then execution. Ten days at least. That sounds slow, and it is slow on purpose. The first pause lets people notice the proposal and arrange their delegations; the vote gives everyone a week; the last wait lets anyone who hates the result sell or withdraw before it takes effect. Each delay is a defense.

> [!HISTORY] The first “The DAO”
> The name comes from a 2016 experiment literally called The DAO: a crowdsale from April 30, 2016 raised more than $150M in ETH from over 11,000 investors to fund projects chosen by token vote. On June 17, 2016 an attacker drained 3.6M ETH through a reentrancy bug ([[vulnerabilities]]); Ethereum hard-forked on July 20, 2016 to return the funds, and the unforked chain continued as Ethereum Classic. In July 2017 the SEC concluded that DAO tokens had been securities. Today's DAOs descend from it — with audited, modular contracts and deliberate delays.

Not every DAO votes on-chain. Many hold free, off-chain polls on Snapshot, where a vote is a signed message, and let a multisig carry out the result. That is cheaper and faster, but the multisig must be trusted to obey. On-chain governance, where the vote itself triggers execution, removes that trust — which is what Harbor chooses.

We'll take it in six parts:

- ① The machine: Governor, timelock and `HarborGovernor` in Solidity
- ② The life of a proposal
- ③ Votes: delegation, checkpoints and quorum
- ④ Real DAOs, real parameters
- ⑤ Off-chain votes, multisigs and vetoes
- ⑥ Legal wrappers and the state of play (2026)

## @mechanics

### ① The machine: Governor, timelock and HarborGovernor

On EVM chains the standard building block is **OpenZeppelin's Governor**. It is modular; you inherit the pieces you want:

- `Governor` — the core: proposals, their states, hashing and voting entry points.
- `GovernorSettings` — voting delay, voting period and proposal threshold, changeable later by a governance vote.
- `GovernorCountingSimple` — three kinds of vote: Against (0), For (1), Abstain (2).
- `GovernorVotes` — reads voting power from a token implementing `IVotes` (HBR's `ERC20Votes`).
- `GovernorVotesQuorumFraction` — quorum as a percentage of the token's total supply at the snapshot.
- `GovernorTimelockControl` — routes execution through a `TimelockController`.

Here is Harbor's Governor. It compiles with Solidity 0.8.x and OpenZeppelin Contracts 5:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IVotes} from
  "@openzeppelin/contracts/governance/utils/IVotes.sol";
import {TimelockController} from
  "@openzeppelin/contracts/governance/TimelockController.sol";
import {Governor} from
  "@openzeppelin/contracts/governance/Governor.sol";
import {GovernorSettings} from
  "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import {GovernorCountingSimple} from
  "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import {GovernorVotes} from
  "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import {GovernorVotesQuorumFraction} from
  "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import {GovernorTimelockControl} from
  "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";

/// @title HarborGovernor: HBR holders govern the Harbor DAO treasury
/// @notice Votes come from HBR's ERC20Votes checkpoints; passed
///         proposals wait 2 days in the TimelockController.
contract HarborGovernor is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{
    // HBR counts time in Base blocks (2 s): 1 day = 43,200 blocks
    uint48 public constant VOTING_DELAY = 43_200; // 1 day
    uint32 public constant VOTING_PERIOD = 302_400; // 7 days
    uint256 public constant THRESHOLD = 100_000e18; // 100,000 HBR

    /// @param hbr the HBR token (ERC20Votes)
    /// @param treasury the TimelockController (min delay 2 days)
    constructor(IVotes hbr, TimelockController treasury)
        Governor("HarborGovernor")
        GovernorSettings(VOTING_DELAY, VOTING_PERIOD, THRESHOLD)
        GovernorVotes(hbr)
        GovernorVotesQuorumFraction(4) // 4% of total supply
        GovernorTimelockControl(treasury)
    {}

    // Overrides Solidity requires: two parents implement these.
    function state(uint256 id) public view
        override(Governor, GovernorTimelockControl)
        returns (ProposalState) { return super.state(id); }

    function proposalNeedsQueuing(uint256 id) public view
        override(Governor, GovernorTimelockControl)
        returns (bool) { return super.proposalNeedsQueuing(id); }

    function proposalThreshold() public view
        override(Governor, GovernorSettings)
        returns (uint256) { return super.proposalThreshold(); }

    function _queueOperations(uint256 id, address[] memory t,
        uint256[] memory v, bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
        returns (uint48) {
        return super._queueOperations(id, t, v, c, d);
    }

    function _executeOperations(uint256 id, address[] memory t,
        uint256[] memory v, bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
    { super._executeOperations(id, t, v, c, d); }

    function _cancel(address[] memory t, uint256[] memory v,
        bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
        returns (uint256) { return super._cancel(t, v, c, d); }

    function _executor() internal view
        override(Governor, GovernorTimelockControl)
        returns (address) { return super._executor(); }
}
```

The seven overrides at the bottom contain no logic. Solidity demands them because both `Governor` and `GovernorTimelockControl` (or `GovernorSettings`) implement the same function, and the compiler wants you to confirm the order; `super` walks the linearized inheritance chain you met in [[solidity-advanced]].

| Parameter | Harbor's value | In the contract |
|---|---|---|
| Proposal threshold | 100,000 HBR = 0.1% of supply | `100_000e18` (HBR has 18 decimals) |
| Quorum | 4% of supply = 4,000,000 HBR | `GovernorVotesQuorumFraction(4)` |
| Voting delay | 1 day | 43,200 blocks |
| Voting period | 7 days | 302,400 blocks |
| Timelock | 2 days | `TimelockController` min delay 172,800 s |

> [!DEEP] Blocks or seconds? The ERC-6372 clock
> The Governor asks the token what time it is (`clock()`, standardized by ERC-6372). `ERC20Votes` counts in block numbers unless the token overrides `clock()` — its `CLOCK_MODE()` then returns `mode=blocknumber&from=default`. So delay and period are in blocks: Base produces a block every 2 seconds, which gives \(86{,}400 / 2 = 43{,}200\) blocks per day. If HBR returned `block.timestamp` instead, you would write `1 days` and `7 days`. The timelock always counts seconds. Mixing the units is a classic deployment bug: writing 86,400 for “one day” on a block clock gives two days on Base.

The Governor never holds money. The **TimelockController** does, and its roles decide who can touch it. Harbor wires them like this (a fragment of the deployment script):

```solidity
// fragment: deployment wiring (Foundry script, simplified)
address[] memory none = new address[](0);
TimelockController treasury =
    new TimelockController(2 days, none, none, msg.sender);
HarborGovernor gov = new HarborGovernor(IVotes(hbr), treasury);

treasury.grantRole(treasury.PROPOSER_ROLE(), address(gov));
treasury.grantRole(treasury.CANCELLER_ROLE(), guardianSafe);
treasury.grantRole(treasury.EXECUTOR_ROLE(), address(0));
treasury.renounceRole(treasury.DEFAULT_ADMIN_ROLE(), msg.sender);
```

The proposer role goes to the Governor alone, so only a passed vote can schedule anything. `EXECUTOR_ROLE` for `address(0)` means anyone may execute an operation once its delay has passed. A guardian Safe may cancel a queued operation but cannot create one (more in ⑤). The last line is the one that matters most.

> [!WARN] A DAO in name only
> If the deployer never renounces `DEFAULT_ADMIN_ROLE`, that key can grant itself the proposer role and schedule any transfer — the token vote becomes theater. Before trusting any “DAO”, read its timelock's `RoleGranted` and `RoleRevoked` events on a block explorer: who can propose, who can cancel, and whether any admin is left besides the timelock itself.

### ② The life of a proposal

A proposal is not a text; it is **a list of contract calls**. Sam submits `propose(targets, values, calldatas, description)`: the contracts to call, the ETH to send with each call, the ABI-encoded calldata ([[abi-calldata]]) and a human-readable description. The Governor names the proposal by hashing all of it:

$$
\text{proposalId} = \text{uint256}\Big(\text{keccak256}\big(\text{abi.encode}(\mathbf{t},\, \mathbf{v},\, \mathbf{c},\, H(\text{desc}))\big)\Big)
$$

where \(\mathbf{t}\) is the array of target addresses, \(\mathbf{v}\) the array of ETH values, \(\mathbf{c}\) the array of calldata byte strings, and \(H(\text{desc})\) the Keccak-256 hash of the description text. Because the id commits to every byte, **voters vote on the exact calls, not on the title**.

> [!EXAMPLE] HIP-1, byte for byte
> Targets: mainnet HBR at `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18` (= `createAddress(Remi, 1)`, [[deploy-token]]) and USDC on Base `0x8335…2913`. Values: \([0, 0]\).
> Calldata 1: `transfer(prize pool, 50,000 × 10^18)` = `0xa9059cbb` + 32-byte address + `0x…0a968163f0a57b400000`.
> Calldata 2: `transfer(market, 700 × 10^6)` = `0xa9059cbb` + 32-byte address + `0x…29b92700`.
> (The prize pool and the market contract are teaching addresses — public, never fund them.)
> Description: “HIP-1: Fund the Harbor Cup final”, whose hash is `0x2b4367d7…d41081f1`.
> Result: proposalId = `0x5ca39d669d4d0ee0…a5c63ff2b9` (computed with `_eth.js`, cross-checked against ethers v6). Change 700 USDC to 7,000 and you get a different id — a different proposal that needs its own vote.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="The proposal state machine with Harbor's timings">
<defs><marker id="daos-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="30" width="110" height="40" rx="8" class="fx-box"/><text x="69" y="55" text-anchor="middle" class="fx-t-b">Pending</text>
<rect x="150" y="30" width="110" height="40" rx="8" class="fx-hl"/><text x="205" y="55" text-anchor="middle" class="fx-t-b">Active</text>
<rect x="286" y="30" width="110" height="40" rx="8" class="fx-ok"/><text x="341" y="55" text-anchor="middle" class="fx-t-b">Succeeded</text>
<rect x="422" y="30" width="110" height="40" rx="8" class="fx-gold"/><text x="477" y="55" text-anchor="middle" class="fx-t-b">Queued</text>
<rect x="558" y="30" width="110" height="40" rx="8" class="fx-ok"/><text x="613" y="55" text-anchor="middle" class="fx-t-b">Executed</text>
<rect x="14" y="130" width="110" height="40" rx="8" class="fx-box2"/><text x="69" y="155" text-anchor="middle" class="fx-t-b">Canceled</text>
<rect x="286" y="130" width="110" height="40" rx="8" class="fx-bad"/><text x="341" y="155" text-anchor="middle" class="fx-t-b">Defeated</text>
<line x1="124" y1="50" x2="148" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="260" y1="50" x2="284" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="396" y1="50" x2="420" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="532" y1="50" x2="556" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="69" y1="70" x2="69" y2="128" class="fx-line fx-dash" marker-end="url(#daos-ah2)"/><text x="76" y="104" class="fx-t-sm">proposer cancels</text>
<line x1="230" y1="70" x2="300" y2="128" class="fx-line-bad" marker-end="url(#daos-ah2)"/><text x="286" y="96" class="fx-t-bad">no quorum, or</text><text x="286" y="110" class="fx-t-bad">For ≤ Against</text>
<text x="69" y="20" text-anchor="middle" class="fx-t-sm">day 0 → 1</text><text x="205" y="20" text-anchor="middle" class="fx-t-sm">day 1 → 8</text><text x="341" y="20" text-anchor="middle" class="fx-t-sm">day 8</text><text x="477" y="20" text-anchor="middle" class="fx-t-sm">day 8 → 10</text><text x="613" y="20" text-anchor="middle" class="fx-t-sm">day ≥ 10</text>
<text x="410" y="120" class="fx-t-sm">queue(): timelock.scheduleBatch(…, 2 days)</text>
<text x="410" y="140" class="fx-t-sm">execute(): timelock.executeBatch(…)</text>
<text x="410" y="160" class="fx-t-sm">anyone may call queue() and execute()</text>
<line x1="14" y1="205" x2="668" y2="205" class="fx-axis"/>
<text x="14" y="222" class="fx-t-sm">propose</text><text x="150" y="222" class="fx-t-sm">snapshot t<tspan dy="3">s</tspan></text><text x="286" y="222" class="fx-t-sm">deadline</text><text x="560" y="222" class="fx-t-sm">eta = queue + 2 d</text>
</svg>
<figcaption>Figure 2 · The states a proposal passes through, with Harbor's timings. Votes are weighed at the snapshot, the end of the one-day delay; a proposal that misses quorum or majority is Defeated for good.</figcaption>
</figure>

The states are an enum in `IGovernor`: **Pending** (created, waiting for the snapshot), **Active** (voting open), **Defeated** or **Succeeded** (after the deadline), **Queued** (in the timelock), **Executed**, **Canceled**. There is also **Expired**, used by timelocks that let queued operations lapse; OpenZeppelin's TimelockController has no expiry, so Harbor never shows it. The proposer may cancel only while the proposal is Pending; a holder of the timelock's canceller role can stop it while it is Queued.

How long does the fastest possible decision take?

$$
T_{\min} = T_{\text{delay}} + T_{\text{vote}} + T_{\text{lock}}
$$

where \(T_{\text{delay}}\) is the voting delay, \(T_{\text{vote}}\) the voting period and \(T_{\text{lock}}\) the timelock's minimum delay. For Harbor: \(T_{\min} = 1 + 7 + 2 = 10\) days, that is \(43{,}200 + 302{,}400 = 345{,}600\) blocks plus 172,800 seconds. Uniswap's on-chain path is \(2 + 7 + 2 = 11\) days, Compound's \(2 + 3 + 2 = 7\) days (its docs: “at least one week”). The cost of speed is safety: a DAO that can act in an hour can also be robbed in an hour.

Nobody special is needed to move a proposal forward. Anyone may call `queue(...)` once it Succeeded and `execute(...)` once the timelock delay has passed; both take the same four arguments, recompute the proposalId and check the state.

### ③ Votes: delegation, checkpoints and quorum

In HBR, **a balance is not a vote**. `ERC20Votes` counts voting power only for tokens that have been delegated — to someone else or to yourself — so a player who never calls `delegate` has zero votes. A delegate's power at time \(t\) is

$$
V_d(t) = \sum_{h \,:\, \delta_h(t) = d} \text{bal}_h(t)
$$

where \(V_d(t)\) is the voting power of delegate \(d\) at time \(t\), the sum runs over every holder \(h\) whose chosen delegate \(\delta_h(t)\) at that time is \(d\), and \(\text{bal}_h(t)\) is that holder's HBR balance. Every transfer or re-delegation that changes a delegate's total writes a **checkpoint** — a pair (block, new total) — into the token's storage, and `getPastVotes(d, t)` binary-searches those checkpoints to answer “how many votes did \(d\) have at block \(t\)?”. For Sam: \(V_{\text{Sam}} = 2{,}500 + 39 \times 2{,}500 = 100{,}000\) HBR, which clears the threshold because `propose` checks `getVotes(proposer, clock() - 1) >= threshold`.

From a terminal, a player's delegation and Sam's resulting power look like this (`$HBR` and `$SAM` hold the addresses, `ETH_RPC_URL` points at a Base RPC, and `--account` uses a Foundry keystore, never a plaintext key):

```bash
cast send $HBR "delegate(address)" $SAM --account player
cast call $HBR "getVotes(address)(uint256)" $SAM
```

The Governor weighs every vote at the **snapshot** \(t_s = t_0 + T_{\text{delay}}\), not at the moment the voter clicks. Tokens bought, borrowed or received after \(t_s\) carry no weight in that proposal. This single rule defeats the flash-loan attack that emptied Beanstalk in 2022 — the story is in [[governance]].

Counting then applies two tests:

$$
\underbrace{\text{For} + \text{Abstain}}_{\text{counts toward quorum}} \;\ge\; \frac{4}{100} \times S(t_s) \qquad\text{and}\qquad \text{For} > \text{Against}
$$

where For, Against and Abstain are the vote totals and \(S(t_s)\) is HBR's total supply at the snapshot (100,000,000, so the quorum is 4,000,000 HBR). With 5.2M For, 1.1M Against and 0.3M Abstain: \(5.2\text{M} + 0.3\text{M} = 5.5\text{M} \ge 4\text{M}\) and \(5.2\text{M} > 1.1\text{M}\), so HIP-1 Succeeds. With 3.6M For, 0.1M Against and 0.2M Abstain the vote is 97% in favor, yet \(3.6\text{M} + 0.2\text{M} = 3.8\text{M} < 4\text{M}\): Defeated.

Notice what is left out: **Against votes never count toward quorum.** An opponent who abstains helps a proposal reach quorum; one who votes Against does not. So opponents either vote Against or stay home — and a quiet DAO fails to decide anything.

The quorum is 4% of the *total* supply, but much of that supply cannot vote. The treasury's HBR sits in the timelock, which never delegates; the launch liquidity sits in the HBR/USDC pool. At TGE, of the 20,000,000 HBR circulating, only the 10,000,000 airdropped to players can vote — so 40% of all player tokens must show up For or Abstain. By month 12 about 27,250,000 HBR can vote, and the team's and early backers' unlocked 8,500,000 HBR alone exceed the quorum. Play with it:

::demo[daos-quorum]

That tension — a quorum too high for real turnout early on, too low against concentrated holders later — is why Arbitrum now sets its quorum from *delegated* voting power (④), and why [[governance]] spends a whole lesson on plutocracy.

### ④ Real DAOs, real parameters

Harbor's numbers are not invented from nothing: they copy Uniswap's ratios (0.1% to propose, 4% to pass). Here is how some large DAOs are configured, from their own documentation:

| DAO | To propose | To pass | Minimum timing |
|---|---|---|---|
| Uniswap | 1M UNI delegated | 40M UNI For (≈ 4% of 1B) and For > Against | 7-day forum RFC; 5-day Snapshot needing 10M UNI For; then 2-day delay, 7-day vote, 2-day timelock |
| Compound (GovernorBravo) | > 25,000 COMP (or lock 100 COMP for an “autonomous proposal”) | ≥ 400,000 For and a majority | 2-day review, 3-day vote, 2-day timelock |
| Arbitrum | ≥ 1M ARB delegated | quorum scales with delegated voting power (DVP): \(0.5 \times\) DVP within 150–450M ARB for constitutional AIPs, \(0.4 \times\) DVP within 100–300M for others | 14-day vote (+2 days if quorum is first reached late); 27 or 42 days end to end |
| Harbor | 100,000 HBR (0.1%) | 4,000,000 HBR (4%) and For > Against | 1 + 7 + 2 = 10 days |

Arbitrum's rule is worth a second look because it answers the problem from ③. For a non-constitutional proposal the quorum is \(Q = \min(\max(0.4 \times \text{DVP},\ 100\text{M}),\ 300\text{M})\) ARB: it tracks the votes that actually exist instead of the total supply, with a floor so a tiny electorate can't pass things, and a ceiling so growth in delegation can't make quorum unreachable. Arbitrum's 12-member Security Council can act on emergencies with 9 of 12 signatures — a deliberate, bounded exception to “only votes decide”.

Two DAOs added a second chamber. **Optimism** splits power between a Token House (token-weighted) and a Citizens' House (one member, one vote; since Season 8 in 2025 made of end-users, apps and chains); most decisions pass by “optimistic approval” unless vetoed, and each stakeholder group can veto decisions that unfairly disadvantage it. **Lido** runs *dual governance* (live on Ethereum mainnet since July 4, 2025): stETH holders — who are affected by LDO votes but don't hold LDO — can lock stETH in an escrow. At 1% of the stETH supply, proposals are delayed by a dynamic timelock of 5 to 45 days (“veto signalling”); at 10%, “rage quit” blocks governance until the escrowed stETH has withdrawn. The idea: those who bear a decision's consequences get a brake and an exit.

The machinery does get used for big decisions. Uniswap's “UNIfication” proposal — turning on protocol fees and burning 100M UNI from the treasury — passed with 125,342,017 UNI For and 742 Against against a 40M quorum, closed on December 25, 2025 and was executed on December 28, 2025.

### ⑤ Off-chain votes, multisigs and vetoes

**Snapshot** is the most used voting tool that is not on-chain. A vote is a signed message stored off-chain, so it costs no gas; a “voting strategy” decides the weight (token balance at a given block, delegated balance, NFTs, and so on). The catch is written in Snapshot's own docs: results are **not enforced on-chain** unless the DAO adds an execution bridge — Safe's oSnap/SafeSnap, which executes a passed result after an optimistic challenge window, or Snapshot X for fully on-chain voting on EVM chains and Starknet. Without such a bridge, a multisig reads the result and executes it by hand, and you are trusting the signers to obey.

A **Safe multisig** (M-of-N) appears in almost every DAO in one of three jobs: holding the treasury (for Snapshot-governed DAOs), acting as a *guardian* that can veto or pause, or serving as an emergency council like Arbitrum's. The design question is always the same: how much power can it use without a vote?

| Setup | Enforced by | Cost per vote | Trust you add |
|---|---|---|---|
| On-chain Governor + timelock | the contracts | gas per voter (cents on Base) | only the code and its admin roles |
| Snapshot + multisig executes | the signers' honesty | none | the M-of-N signers |
| Snapshot + oSnap-style bridge | an optimistic challenge | none | watchers who dispute bad executions |
| Governor + guardian that can cancel | contracts, plus a veto | gas | the guardian can block, not steal |

Harbor takes the last row. Its guardian Safe holds only `CANCELLER_ROLE`: during the two queued days it can stop an attack (say, a proposal whose calldata doesn't match its description), but it can never schedule or execute anything. The DAO itself can revoke the guardian by a vote. A common pipeline sits on top: a forum post for discussion, an optional Snapshot temperature check, then the on-chain vote — exactly Uniswap's sequence.

### ⑥ Legal wrappers and the state of play (2026)

Code decides who can move the treasury; it does not decide who gets sued. In the **Ooki DAO** case, a federal court (N.D. Cal., Judge Orrick) entered a default judgment on June 8, 2023 in favor of the CFTC: the DAO was an *unincorporated association* that could be served and was a “person” under the Commodity Exchange Act. Remedies included a civil penalty of $643,542, a permanent injunction and taking down the website, for offering illegal off-exchange leveraged trading without registration or KYC. The lesson for token holders: voting may make you a member of an association — possibly with personal liability — unless the DAO has a legal wrapper.

Wrappers now exist. Wyoming's **DUNA** (Decentralized Unincorporated Nonprofit Association Act; signed March 7, 2024, effective July 1, 2024) needs at least 100 members, lets governing principles live in smart contracts, and falls back to an ordinary association if membership drops below 100. Uniswap governance voted to become one — “DUNI”, adopted around September 9, 2025 — so that it can sign contracts, pay taxes and shield participants. The Marshall Islands offers a **DAO LLC** (2022 Act, amended 2023), and the Cayman **foundation company** is the most common offshore wrapper: no shareholders, can own intellectual property and sign contracts. None of this is legal advice; [[securities-law]] and [[regulation]] take up the rest.

> [!FACT] State of play, as of September 2026
> - **Tooling:** OpenZeppelin Governor (Tally-compatible) is the default on-chain stack; Snapshot dominates off-chain voting; Safe multisigs hold many treasuries.
> - **Money:** DAO treasuries add up to tens of billions of dollars, **mostly in the DAOs' own tokens**, so their dollar value swings with token prices.
> - **Participation:** academic reviews consistently find low turnout and concentrated voting power; delegation is the standard remedy.
> - **Rules are evolving:** Arbitrum's quorum is now based on delegated voting power (2026); Lido's dual governance has been live since July 4, 2025; Uniswap turned on v4 protocol fees by vote (proposal 100: 46.6M For, 1.27M Against, executed July 27, 2026).

What Harbor ends up with: a Governor that anyone with 100,000 HBR of delegated votes can use, a treasury no single key controls, a ten-day minimum between idea and execution, and a guardian that can say “stop” but never “pay”.

## @analogy
Think of a housing co-op with a shared bank account. Each resident owns shares; residents who can't attend meetings give a signed proxy to a neighbor. Any resident with enough shares or proxies may put a motion on the agenda. The motion must be written as exact payment orders — “pay 50,000 to the tournament organizers' account” — not as a wish. After the vote, the bank will execute the orders only two days after the minutes are filed, and only the orders written in the minutes, to the cent.

The pieces map closely. Shares are HBR, proxies are delegation, the agenda rule is the proposal threshold, the attendance rule is the quorum, and the bank with its two-day hold is the timelock. The minutes' exact payment orders are the calldata, and their fingerprint is the proposalId. The building's handyman who can refuse to process an obviously forged set of minutes, but can't write any himself, is the guardian with only a cancel role.

Where the analogy breaks: a co-op has a court, a board and a registrar to fix mistakes; a passed on-chain proposal executes exactly as written, even if it is a mistake. Co-op shares can't be borrowed for one afternoon, while tokens can — which is why votes are counted from a snapshot taken before voting starts. And anyone in the world can buy HBR on the open market and join the next meeting, which the co-op's rules would never allow.

## @misconceptions
- **“A DAO has no one in charge.”** — Someone always has power: large holders, active delegates, and whoever holds roles in the timelock. Read the roles before you believe the label.
- **“If I hold the token, I'm voting.”** — With `ERC20Votes`, undelegated tokens carry no votes. You must delegate once, to yourself or to someone else.
- **“90% For means it passes.”** — Only if For + Abstain reaches the quorum (4,000,000 HBR at Harbor) and For beats Against. A landslide with low turnout is Defeated.
- **“A Snapshot vote moves the treasury.”** — Snapshot is off-chain. Someone — a multisig or an execution bridge — must still carry out the result.
- **“A DAO shields its members from liability.”** — In the Ooki case a court treated the DAO as an unincorporated association. Wrappers such as the DUNA exist precisely because the default is unclear.
- **“The timelock is just a formality.”** — It is the reaction window: the last chance to exit, to spot malicious calldata, or for a guardian to cancel before money moves.

## @takeaways
- A DAO is a treasury plus contract-enforced rules; in the OpenZeppelin stack a Governor counts votes and a TimelockController holds the money and executes.
- A proposal is a list of calls; its id is the Keccak hash of targets, values, calldata and the description hash, so voters approve exact bytes.
- Voting power comes from delegation and is read from checkpoints at the snapshot, one voting delay after proposing.
- A proposal passes only if For + Abstain reaches quorum and For beats Against; Harbor's minimum path is 1 + 7 + 2 = 10 days.
- Real DAOs tune these numbers differently (Uniswap, Compound, Arbitrum's DVP quorum) and add second chambers or vetoes (Optimism, Lido).
- Code controls the treasury, not the law: legal wrappers such as the DUNA answer the liability question the Ooki case raised.

## @quiz
1. Sam holds 2,500 HBR and Harbor's proposal threshold is 100,000 HBR. What lets Sam submit HIP-1?
   - [ ] Buying 97,500 HBR in the same transaction as `propose`
   - [x] Enough players delegating their votes to Sam before the block in which Sam proposes
   - [ ] Asking the guardian Safe to co-sign the proposal
   - [ ] Posting it on Snapshot first, which lowers the threshold
   > `propose` checks `getVotes(proposer, clock() - 1)`, the power Sam had at the previous block. Tokens bought in the same transaction come too late, and neither the guardian nor Snapshot changes the threshold. Delegation from 39 players with 2,500 HBR each is enough.
2. A vote ends with 3.6M For, 0.1M Against and 0.2M Abstain; the quorum is 4% of 100M HBR. What happens?
   - [ ] It Succeeds — 97% of the votes were For
   - [ ] It Succeeds because Abstain votes are ignored
   - [x] It is Defeated — For + Abstain is 3.8M, below the 4M quorum
   - [ ] It is Defeated because Against votes count toward quorum
   > Quorum counts For + Abstain only: \(3.6\text{M} + 0.2\text{M} = 3.8\text{M} < 4\text{M}\). Against votes never count toward quorum in `GovernorCountingSimple`.
3. Mallory buys 3M HBR on day 3 of Harbor's vote and self-delegates them at once. How many votes does that add to this proposal?
   - [x] None — votes are read at the snapshot, the end of the one-day voting delay
   - [ ] 3M, because delegation takes effect immediately
   - [ ] 1.5M, because late votes count at half weight
   - [ ] 3M, but only if Mallory votes Against
   > The Governor calls `getPastVotes(voter, snapshot)`. Anything that happens after the snapshot, one day after proposing, has no effect on that proposal. (It would count for the next one.)
4. In Harbor's setup, which contract actually holds the treasury and performs the transfers of a passed proposal?
   - [ ] HarborGovernor
   - [ ] The HBR token contract
   - [x] The TimelockController at `0x31b8…fc6F`
   - [ ] The guardian Safe
   > The Governor only counts votes and schedules operations; `_executor()` is the timelock, which holds the funds and executes the batch after its 2-day delay. The guardian can cancel but not execute.
5. What is the shortest time from `propose` to `execute` in Harbor DAO?
   - [ ] 7 days
   - [ ] 8 days
   - [x] 10 days
   - [ ] 2 days
   > \(T_{\min} = 1 + 7 + 2\) days: one day of voting delay, seven days of voting and two days in the timelock.
6. What did the Ooki DAO judgment (June 2023) mean for DAO participants?
   - [ ] That DAOs are legally invisible because they are code
   - [x] That a DAO can be treated as an unincorporated association, so voters may face liability unless there is a legal wrapper
   - [ ] That all governance tokens are securities
   - [ ] That on-chain voting is illegal in the United States
   > The court held Ooki DAO was an unincorporated association and a “person” under the Commodity Exchange Act, fined it $643,542 and ordered its site shut. Wrappers such as Wyoming's DUNA respond to that risk.

## @further
- [OpenZeppelin Contracts 5.x: Governance](https://docs.openzeppelin.com/contracts/5.x/governance) — the Governor modules, `ERC20Votes` checkpoints and timelock roles used in this lesson.
- [Uniswap governance process](https://developers.uniswap.org/docs/ecosystem/governance/governance-process) — a real pipeline from forum post to timelock, with every threshold.
- [Arbitrum DAO Constitution](https://docs.arbitrum.foundation/dao-constitution) — delegated-voting-power quorum, long delays and the Security Council.
- [Lido: dual governance overview](https://blog.lido.fi/dual-governance-overview/) — how stETH holders can delay and exit LDO decisions.
- [Snapshot documentation](https://docs.snapshot.box/) — off-chain voting, strategies and execution bridges.
- [CFTC: judgment against Ooki DAO](https://www.cftc.gov/PressRoom/PressReleases/8715-23) — the case that tied DAO voting to legal liability.

## @next
Harbor DAO works — but is it fair? The team and early backers hold 30% of HBR, the players hold their airdrop, and Mallory can borrow a million tokens for a single block. [[governance]] asks which voting rule a DAO should run: token voting, quadratic voting, conviction, futarchy — and how each one gets attacked.
