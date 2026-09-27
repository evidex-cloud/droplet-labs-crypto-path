---
id: vulnerabilities
prereqs: solidity-advanced, token-features, deploy-upgrade, abi-calldata
demo: vulnerabilities
---

# Classic Vulnerabilities: Reentrancy, Access Control & Signature Replay

## @hook
Most contract losses need no genius. They need code that pays before it writes things down, a function with no lock on its door, or a signed note that works twice. The DAO lost 3.6M ETH to the first. This lesson takes the classic bug classes apart on Harbor's own contracts, and shows the few lines that fix each one.

## @bridge
Stage 9 ended with real value on chain: HBR, 5,000 boats and 8 ETH of mint revenue ([[nft-beyond-art]]). In [[solidity-advanced]] Remi learned checks-effects-interactions and `nonReentrant` as rules to follow; [[token-features]] added signed permits, and [[deploy-upgrade]] showed how proxies and initializers go wrong. Now the security part of the course begins, and it begins by breaking those rules on purpose, in toy contracts, to see exactly what an attacker gains. This lesson builds Idea ③ — ownership: code decides who can move what, even when its authors did not mean it — and Idea ④ — incentives: Mallory reads the same code you do, and is paid for every mistake in it.

## @intuition
Picture the desk where players pay their Harbor Cup entry fees. Players leave ETH with the cashier, and a ledger records who paid what. Mallory walks up and asks for their 1 ETH back. The cashier checks the ledger (yes, 1 ETH), counts out the coins, and only then reaches for the pen to cross out Mallory's line. But before the pen touches the paper, Mallory asks again. The ledger still says 1 ETH, so the cashier pays again. And again, until the drawer is empty.

That is **reentrancy**, and on a blockchain "asking again before the pen moves" is not a trick of timing. When a contract sends ETH to another contract, the receiving contract's code runs *in the middle of* the sender's function. If that code calls back, the first function has not finished, and whatever it had not yet written down is still true.

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="A vulnerable withdraw pays Mallory's contract, which calls withdraw again before the ledger is updated">
<defs><marker id="vulnerabilities-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="60" y="10" width="170" height="36" rx="8" class="fx-hl"/><text x="145" y="33" text-anchor="middle" class="fx-t-b">HarborVault v0</text>
<rect x="360" y="10" width="170" height="36" rx="8" class="fx-bad"/><text x="445" y="33" text-anchor="middle" class="fx-t-b">Mallory's contract</text>
<line x1="145" y1="46" x2="145" y2="270" class="fx-line-muted fx-dash"/><line x1="445" y1="46" x2="445" y2="270" class="fx-line-muted fx-dash"/>
<line x1="445" y1="72" x2="148" y2="72" class="fx-line" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="65" text-anchor="middle" class="fx-t-sm">1. withdraw()</text>
<line x1="145" y1="104" x2="442" y2="104" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="97" text-anchor="middle" class="fx-t-bad">2. send 1 ETH (ledger still says 1)</text>
<line x1="445" y1="136" x2="148" y2="136" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="129" text-anchor="middle" class="fx-t-bad">3. receive() calls withdraw() again</text>
<line x1="145" y1="168" x2="442" y2="168" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="161" text-anchor="middle" class="fx-t-bad">4. check passes: send 1 ETH again</text>
<text x="295" y="196" text-anchor="middle" class="fx-t-sm">… repeats while the vault still holds ETH …</text>
<path d="M145,222 h40 v18 h-37" fill="none" class="fx-line-muted" marker-end="url(#vulnerabilities-ah1)"/><text x="192" y="236" class="fx-t-sm">last: balanceOf[Mallory] = 0, too late</text>
<rect x="560" y="60" width="90" height="170" rx="8" class="fx-box2"/>
<text x="605" y="80" text-anchor="middle" class="fx-t-sm">vault ETH</text>
<text x="605" y="108" text-anchor="middle" class="fx-t-b">11</text><text x="605" y="138" text-anchor="middle" class="fx-t-b">10</text><text x="605" y="168" text-anchor="middle" class="fx-t-b">9</text><text x="605" y="196" text-anchor="middle" class="fx-t-sm">…</text><text x="605" y="222" text-anchor="middle" class="fx-t-bad">0</text>
</svg>
<figcaption>Figure 1 · Reentrancy. The vault pays before it updates its ledger, and the payment runs Mallory's code, which calls back. Every nested call sees the same untouched line "Mallory: 1 ETH". The fix is to write the ledger first.</figcaption>
</figure>

Reentrancy is the most famous bug, but most classic bugs fall to three plain questions:

1. **Order.** Does the function finish updating its own records before it hands control to anyone else? If not: reentrancy.
2. **Who.** Can the wrong caller reach this function at all? If yes: an **access-control** bug — a missing modifier, an initializer anyone can call, an owner check that trusts the wrong address.
3. **Which message.** Can a signature, once seen, be used again: twice, on another chain, or in another contract? If yes: **signature replay**.

Two quieter families complete the list. *Numbers*: integer math that wraps, truncates or rounds in the wrong direction. And *time and gas*: functions whose result depends on who gets into a block first, or loops that one bad participant can make too expensive to run.

> [!THINK] HarborVault v0 holds 11 ETH: 10 ETH of other players' entry fees and 1 ETH that Mallory deposited. Mallory withdraws through a contract that calls back once per payment. How much can leave the vault?
> Predict before you open the answer.
> ---
> All 11 ETH. Each nested call reads "Mallory: 1 ETH" and pays 1 ETH, and nothing stops the loop until the vault cannot pay any more. Mallory's profit is 10 ETH, every other player's deposit. The formula and the fix are in ① below.

None of this needs exotic cryptography. Each bug is a sentence the code forgot to say: "I already paid you", "only the timelock may call this", "this voucher is for Base mainnet, contract 0xa7A1…D2f7, and only once". The rest of the lesson writes those sentences in Solidity.

We'll take it in seven parts:

- ① Reentrancy, precisely
- ② Reentrancy's relatives: other functions, other contracts, views and token hooks
- ③ Access control: who may call this?
- ④ Signature replay: nonce, chain id and domain
- ⑤ Arithmetic and rounding
- ⑥ Ordering and denial of service
- ⑦ State of play (2026): what still bites

## @mechanics

### ① Reentrancy, precisely

Here is the heart of HarborVault v0, the entry-fee vault from the intuition. It is a toy, written to be wrong:

```solidity
// fragment: HarborVault v0, the vulnerable order (do NOT ship)
function withdraw() external {
    uint256 amount = balanceOf[msg.sender];
    if (amount == 0) revert NothingToWithdraw();
    (bool ok, ) = msg.sender.call{value: amount}("");  // pays…
    if (!ok) revert TransferFailed();
    balanceOf[msg.sender] = 0;                          // …then records
}
```

Read it the way the EVM runs it. `msg.sender.call{value: amount}("")` is a message call with empty calldata. If `msg.sender` is an externally owned account, it simply receives ETH. If it is a contract, its `receive()` function runs, and `call` forwards it almost all the remaining gas. Nothing forbids that code from calling `withdraw()` again. The second call starts at the top, reads `balanceOf[msg.sender]` (still 1 ETH, because the line that zeroes it has not run yet), and pays again. Only when the innermost call finally returns does that last line run, once per level, writing zero over a balance that has been paid out many times.

How much leaves? Each level pays the attacker's recorded balance \(d\), and the loop stops when the vault cannot pay another \(d\) or the gas runs out:

$$
D = d \times \min\!\left(k,\ \left\lfloor \frac{V}{d} \right\rfloor\right)
$$

where \(D\) is the ETH drained, \(d\) the attacker's recorded balance (paid once per level), \(V\) the ETH the vault holds when the attack starts (including the attacker's own \(d\)), and \(k\) the number of nested calls the gas allows. The attacker's profit is \(D - d\).

> [!EXAMPLE] Draining HarborVault v0
> \(V = 11\) ETH (10 ETH of players' fees plus Mallory's 1 ETH) and \(d = 1\) ETH. Then \(\lfloor 11 / 1 \rfloor = 11\) levels, far below the gas limit, so \(D = 1 \times 11 = 11\) ETH and the profit is \(11 - 1 = 10\) ETH, or \(10 \times \$2{,}700 = \$27{,}000\) at the illustrative ETH price. The contract's own solvency invariant, "the vault holds at least the sum of all recorded balances", broke at the second payment: after it the vault held 9 ETH against 11 ETH of records.

Can gas stop the loop? Barely. Since EIP-150 a call may forward at most 63/64 of the gas left, so the gas available at depth \(j\) shrinks geometrically:

$$
g_j \approx G \left(\frac{63}{64}\right)^{j}
\quad\Rightarrow\quad
k \lesssim \frac{\ln(G/g)}{\ln(64/63)}
$$

where \(G\) is the gas at the top of the transaction, \(g\) the gas one level needs, and \(\ln\) the natural logarithm. With the per-transaction cap of \(G = 2^{24} = 16{,}777{,}216\) gas (EIP-7825) and an illustrative \(g = 30{,}000\) gas per level, \(k \lesssim \ln(559)/0.01575 \approx 402\) levels. The 1,024-frame call-depth limit is never reached. **Gas limits are not a defense**; they only decide how many levels an attacker gets, and a few hundred is plenty.

> [!HISTORY] The DAO, June 2016
> The DAO was an investment fund run by a contract. On June 17, 2016 an attacker used a recursive-call bug of exactly this shape to drain **3.6M ETH**, about a third of the 11.5M ETH it held (about $50M then). Ethereum hard-forked on July 20, 2016 at block 1,920,000 to return the funds; the chain that did not fork continues as Ethereum Classic. The episode is why every Solidity course since teaches the order below.

The fix has three layers. First, **checks-effects-interactions** (CEI): do the checks, then write your own state, and only then call out. Second, a **reentrancy guard**: a lock set on entry and cleared on exit, so any nested entry reverts. Third, where possible, **pull instead of push**: let each player withdraw their own funds instead of looping over many payments. HarborVault v1 uses the first two:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {ReentrancyGuardTransient} from
    "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

/// @title HarborVault v1: players park ETH for Harbor Cup fees
contract HarborVault is ReentrancyGuardTransient {
    mapping(address => uint256) public balanceOf;
    event Deposited(address indexed player, uint256 amount);
    event Withdrawn(address indexed player, uint256 amount);
    error NothingToWithdraw();
    error TransferFailed();

    /// @notice Deposit ETH for the caller.
    function deposit() external payable {
        balanceOf[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    /// @notice Withdraw everything the caller deposited.
    function withdraw() external nonReentrant {
        uint256 amount = balanceOf[msg.sender];       // checks
        if (amount == 0) revert NothingToWithdraw();
        balanceOf[msg.sender] = 0;                     // effects
        emit Withdrawn(msg.sender, amount);
        (bool ok, ) = msg.sender.call{value: amount}(""); // call
        if (!ok) revert TransferFailed();
    }
}
```

With CEI alone, a nested `withdraw()` reads a balance of zero and reverts with `NothingToWithdraw`. With the guard alone, the nested call reverts with OpenZeppelin's `ReentrancyGuardReentrantCall`. Having both means one mistake in a future edit does not reopen the hole. `ReentrancyGuardTransient` keeps its lock in transient storage (EIP-1153), so setting and clearing it costs about 100 gas each instead of a storage write, and the lock is wiped automatically at the end of the transaction.

> [!DEEP] Two accidental brakes that are not defenses
> In Solidity 0.8 and later, writing `balanceOf[msg.sender] -= amount` *after* the call often makes the outer frames underflow and revert with `Panic(0x11)`. That is an accident of checked arithmetic, not a guard, and it disappears the moment someone writes `= 0`. The second accident is `transfer()` and `send()`, which forward only 2,300 gas, too little for the receiver to call back. Gas costs change: the Ethereum Foundation warned on August 24, 2026 that contracts relying on the 2,300 stipend may break under the Glamsterdam repricing. Send ETH with `call`, and protect the function with CEI and a guard.

### ② Reentrancy's relatives: other functions, other contracts, views and token hooks

A guard on `withdraw()` protects `withdraw()`. The callback can go anywhere else.

**Cross-function reentrancy.** Suppose HarborVault also had `transferBalance(to, amount)` to move an entry fee between two players, without a guard. During the callback in v0, Mallory's contract calls `transferBalance` and moves the still-recorded 1 ETH to a second account; the outer `withdraw` then zeroes a balance that has already been paid *and* moved. OpenZeppelin's guard uses one lock per contract, so marking every state-changing function `nonReentrant` closes this. The **Curve/Vyper incident of July 30, 2023** is the cautionary tale: Vyper versions 0.2.15, 0.2.16 and 0.3.0 gave each function its own storage slot for the same `@nonreentrant` key, so the "one lock" was really several, and several Curve pools lost about $69.3M in total. The contracts were written correctly; the compiler broke the lock.

**Cross-contract reentrancy.** Two contracts that share state (a vault and its accounting module, a pool and its price calculator) can be re-entered through the one that is not locked. On July 9, 2025 GMX v1 on Arbitrum lost $42M this way: a reentrancy path through `executeDecreaseOrder` let the attacker manipulate `globalShortAveragePrices`, which inflated the price of the GLP pool token. The bug had been introduced by a 2022 fix. About $37M came back in exchange for a $5M bounty.

**Read-only reentrancy.** A `view` function cannot change state, so nobody guards it. But a *different* protocol may call your view (say, "what is one pool share worth?") from inside your callback, while half of your update is done: tokens have left, the share supply has not yet dropped. The view returns a wrong number, and the other protocol lends against it. The defense belongs to both sides: the pool can make its views revert while locked (OpenZeppelin exposes `_reentrancyGuardEntered()` for this), and integrators should not trust a view that the pool marks as unsafe mid-call.

**Token hooks.** "Safe" transfers are external calls. ERC-721's `safeTransferFrom` and `_safeMint` call `onERC721Received` on a receiving contract, ERC-1155 calls `onERC1155Received`, and the older ERC-777 calls hooks on every transfer. Each is a door for a callback.

| Variant | What gets re-entered | Defense that works | Incident |
|---|---|---|---|
| single-function | the same function | CEI + guard | The DAO (2016) |
| cross-function | another function sharing state | one lock on every writer | Curve/Vyper (2023) |
| cross-contract | a sibling contract | shared lock or finished state before calls | GMX v1 (2025) |
| read-only | a `view` another protocol reads | views revert while locked | (pattern) |
| token hook | mint or transfer logic | CEI around `_safeMint` | (pattern) |

> [!REMI] HarborBoats on the checklist
> Remi's audit list for [[build-nft|HarborBoats]] flags one line: the allowlist mint calls `_safeMint`, which calls `onERC721Received` on the minter. If the "this player has claimed" flag were written *after* `_safeMint`, a contract on the allowlist could mint again from inside that callback and take several boats with one Merkle proof. The fix is the same as the vault's: mark the claim first, mint last, and add `nonReentrant` to both mint functions.

### ③ Access control: who may call this?

Access control bugs are the plainest class and some of the most expensive. The question for every state-changing function is: *who* is allowed to call it, and where does the code say so?

**Missing checks.** A `mint(to, amount)` without `onlyRole(MINTER_ROLE)`, a `setPrice` without `onlyOwner`, an `upgradeToAndCall` without `_authorizeUpgrade`. Solidity functions are callable by anyone unless the code says otherwise; before version 0.5 functions were even `public` by default. A useful audit habit is to list every `external` and `public` function that writes state next to the role that may call it. An empty cell is a finding.

**Initializers.** A proxy never runs the implementation's constructor, so upgradeable contracts use `initialize`, and an initializer that can run twice, or that nobody ran on the implementation itself, hands ownership to the first caller. [[deploy-upgrade]] told the Parity story of 2017 (153,037 ETH stolen in July, over 500,000 ETH frozen in November). The defenses are `initializer` modifiers, `_disableInitializers()` in the implementation's constructor, and deploying the proxy and calling `initialize` in the same transaction, so nobody can slip in between (⑥).

**`tx.origin` is the wrong address.** `msg.sender` is whoever called *this* contract; `tx.origin` is the account that signed the transaction, however many contracts sit in between.

```solidity
// fragment: an owner check that trusts the wrong address
function sweep(address to) external {
    require(tx.origin == owner, "not owner"); // WRONG
    payable(to).transfer(address(this).balance);
}
// Remi calls Mallory's "free boat" contract, which calls
// sweep(mallory): tx.origin is Remi, so the check passes.
// RIGHT: require(msg.sender == owner) or onlyOwner
```

If Remi can be tricked into calling any contract Mallory wrote (a fake airdrop, a "claim your boat" page), that contract can call `sweep` and the check passes, because the transaction's origin is still Remi. Since EIP-7702 there is a second reason to distrust `tx.origin`: an externally owned account can now carry delegated code, so `msg.sender == tx.origin` no longer proves "no contract code is running" ([[account-abstraction]]).

**Confused deputies.** A privileged contract that executes calls on behalf of others can be steered into calling itself or its neighbors. On August 10, 2021 Poly Network lost about $611M across three chains when crafted cross-chain messages made its `EthCrossChainManager` call `EthCrossChainData` and replace the keeper keys; the attacker returned the funds by August 25. `delegatecall` to an address a user can influence is the extreme version: it runs foreign code with *your* storage and *your* balance, which is exactly what the Bybit payload did ([[opsec]]).

**Least privilege.** Give each role the smallest power it needs, and give the dangerous powers to the slowest, most-checked holder. For Harbor: HBR cannot be upgraded and its 100M cap was fully minted at deployment, so its one admin power, granting roles, can at most re-mint burned HBR, and that power sits with Harbor's multisig ([[deploy-token]]); the shop's upgrade right sits behind a multisig and a 48-hour timelock; a pause role can stop the shop but cannot move funds. [[opsec]] designs that setup.

### ④ Signature replay: nonce, chain id and domain

Harbor's game server rewards quests in HBR. Instead of sending a transaction per reward, the server signs a voucher ("Sam may claim 250 HBR") and Sam submits it to a HarborRewards contract, which checks the signature and pays. Version 0 hashes only what seems obvious:

```solidity
// fragment: HarborRewards v0 (do NOT ship)
function claim(uint256 amount, bytes calldata sig) external {
    bytes32 h = keccak256(abi.encodePacked(msg.sender, amount));
    bytes32 digest = MessageHashUtils.toEthSignedMessageHash(h);
    require(ECDSA.recover(digest, sig) == server, "bad sig");
    hbr.transfer(msg.sender, amount); // return value unchecked
}
```

The signature proves one thing: the server once signed "(Sam, 250 HBR)". It does not say *how many times*, *on which chain*, *for which contract* or *until when*. Each missing word is a replay:

1. **No nonce: replay in the same contract.** Sam submits the same voucher again, and again. Every call recovers the server's address.
2. **No chain id: replay on another chain.** Harbor's deployer ran the same script on Base Sepolia and on Base, so HarborRewards sits at `0xa7A1…D2f7` on both ([[deploy-upgrade]] explains why the addresses match). A voucher signed during the testnet playtest is equally valid on mainnet. Ethereum learned this lesson at the protocol level: after the 2016 split, a transaction signed for one chain was valid on the other, and EIP-155 (late 2016) put the chain id inside every transaction signature ([[transactions]]).
3. **No contract address: replay in a sibling contract.** If a second rewards contract uses the same signer and the same message format, vouchers work in both.
4. **No deadline:** a leaked voucher never expires.

EIP-712 exists to put all of that inside the signed digest:

$$
\begin{aligned}
\text{digest} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{Claim})\big)
\end{aligned}
$$

where \(\|\) is byte concatenation; the **domain separator** is the hash of the domain `{name: "HarborRewards", version: "1", chainId, verifyingContract}`, so it differs per chain and per contract; and \(\text{hashStruct}(\text{Claim})\) hashes the type string `Claim(address player,uint256 amount,uint256 nonce,uint256 deadline)` together with the four values. The nonce makes each voucher single-use, and the deadline gives it an expiry.

> [!EXAMPLE] One voucher, two chains, two digests
> Sam's voucher: 250 HBR (\(250 \times 10^{18}\) base units), nonce 0, deadline \(1{,}790{,}000{,}000 + 7 \times 86{,}400 = 1{,}790{,}604{,}800\), contract `0xa7A1…D2f7`. Computed with the course engine and cross-checked with ethers v6:
> - chain id 84532 (Base Sepolia): domain separator `0xb3b3…e43a`, digest `0x80d7…3a65`
> - chain id 8453 (Base): domain separator `0x52c2…7fd2`, digest `0xdafb…3a78`
>
> A signature over the first digest recovers to a random-looking address under the second, so the mainnet contract rejects it. v0's digest, `0x75e5…14b9`, is the same on every chain.

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Without a chain id one voucher works on both chains; with an EIP-712 domain the digests differ">
<defs><marker id="vulnerabilities-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="10" width="180" height="46" rx="8" class="fx-hl"/><text x="330" y="30" text-anchor="middle" class="fx-t-b">server's voucher</text><text x="330" y="47" text-anchor="middle" class="fx-t-sm">Sam · 250 HBR · signed once</text>
<rect x="20" y="100" width="200" height="56" rx="8" class="fx-box"/><text x="120" y="122" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="120" y="141" text-anchor="middle" class="fx-t-sm">HarborRewards 0xa7A1…D2f7</text>
<rect x="440" y="100" width="200" height="56" rx="8" class="fx-box"/><text x="540" y="122" text-anchor="middle" class="fx-t-b">Base mainnet</text><text x="540" y="141" text-anchor="middle" class="fx-t-sm">HarborRewards 0xa7A1…D2f7</text>
<line x1="290" y1="56" x2="150" y2="98" class="fx-line" marker-end="url(#vulnerabilities-ah2)"/>
<line x1="370" y1="56" x2="510" y2="98" class="fx-line-bad" marker-end="url(#vulnerabilities-ah2)"/>
<text x="470" y="72" class="fx-t-bad">replayed</text>
<rect x="20" y="176" width="300" height="62" rx="8" class="fx-area-bad"/><text x="170" y="198" text-anchor="middle" class="fx-t-bad">v0: keccak(player, amount)</text><text x="170" y="218" text-anchor="middle" class="fx-t-sm">same digest 0x75e5…14b9 on every chain</text>
<rect x="340" y="176" width="300" height="62" rx="8" class="fx-area-ok"/><text x="490" y="198" text-anchor="middle" class="fx-t-ok">v1: EIP-712 domain + nonce</text><text x="490" y="218" text-anchor="middle" class="fx-t-sm">0x80d7…3a65 here, 0xdafb…3a78 there</text>
</svg>
<figcaption>Figure 2 · Cross-chain replay. Same deployer script, same address on both chains: a digest that does not name the chain is valid on both. Put the chain id and the contract into the signed domain, and a nonce into the message.</figcaption>
</figure>

Try it: sign one voucher with the server's teaching key, then submit it twice, and on the other chain, with and without each protection:

::demo[vulnerabilities-replay]

HarborRewards v1 does it properly, with OpenZeppelin's `EIP712`, `ECDSA` and `Nonces`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {EIP712} from
    "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ECDSA} from
    "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {Nonces} from "@openzeppelin/contracts/utils/Nonces.sol";

/// @title HarborRewards v1: HBR quest rewards signed by the server
contract HarborRewards is EIP712, Nonces {
    using SafeERC20 for IERC20;
    bytes32 private constant CLAIM_TYPEHASH = keccak256(
        "Claim(address player,uint256 amount,"
        "uint256 nonce,uint256 deadline)"
    );
    IERC20 public immutable hbr;
    address public immutable server;
    error Expired(uint256 deadline);
    error BadSigner(address recovered);

    constructor(IERC20 hbr_, address server_)
        EIP712("HarborRewards", "1")
    { hbr = hbr_; server = server_; }

    /// @notice Claim a server-signed voucher; each works once.
    function claim(uint256 amount, uint256 deadline, bytes calldata sig)
        external
    {
        if (block.timestamp > deadline) revert Expired(deadline);
        bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
            CLAIM_TYPEHASH, msg.sender, amount,
            _useNonce(msg.sender), deadline)));
        address signer = ECDSA.recover(digest, sig);
        if (signer != server) revert BadSigner(signer);
        hbr.safeTransfer(msg.sender, amount);
    }
}
```

Four details carry the security. `EIP712("HarborRewards", "1")` builds the domain separator from the name, the version, `block.chainid` and `address(this)`, and rebuilds it if the chain id ever changes (after a fork). The digest uses `msg.sender` as the player, so a voucher leaked from Sam's screen cannot be claimed by Mallory. `_useNonce` returns the current nonce and increments it, so each voucher works once, and they must be used in order. And `ECDSA.recover` rejects "high-s" signatures: for any valid \((r, s)\) the pair \((r, n - s)\), with \(n\) the curve order, also verifies under raw `ecrecover` (EIP-2 banned it only for transactions), so **never use the signature bytes themselves as a "used" marker**; mark the nonce or the message.

> [!REMI] The playtest vouchers
> During the Base Sepolia playtest Harbor's server signed thousands of test vouchers, some for large amounts to test edge cases. With v0 at the same address on Base, every one of them would have been cash on launch day, claimable again and again until the rewards pool was empty. Remi's checklist line now reads: "every signed message names chain id, contract, nonce and deadline; test by replaying a Sepolia signature against a mainnet fork."

### ⑤ Arithmetic and rounding

**Overflow.** Before Solidity 0.8, `uint8(255) + 1` silently became 0; since 0.8 it reverts with `Panic(0x11)`. An `unchecked { … }` block switches the old behavior back on to save gas, which is safe only with a written proof that the value cannot overflow. Two traps survive checked arithmetic. **Downcasts truncate silently**: `uint128(x)` keeps the low 128 bits of a larger `x` without reverting (OpenZeppelin's `SafeCast` reverts instead). And hand-written overflow checks can check the wrong thing: on May 22, 2025 the Cetus exchange on Sui lost about $223M because an overflow guard in a shared math library tested the wrong bound, so a deposit of one unit in a narrow range minted enormous liquidity ([[move-chains]]).

**Division truncates.** Integer division throws away the remainder, so the order of operations matters. A 30-basis-point fee on 999 base units: \(999 \times 30 / 10{,}000 = 2\) (the exact value 2.997 is truncated), but \(999 / 10{,}000 \times 30 = 0 \times 30 = 0\). **Multiply before you divide**, and use `Math.mulDiv` when the product could overflow 256 bits.

**Rounding direction.** A share vault turns assets into shares with \(s = \lfloor a \cdot S / A \rfloor\), where \(a\) is the deposit, \(S\) the share supply and \(A\) the assets held. Every such division is off by less than one base unit. That is harmless, *if* the error always falls on the protocol's side. If it falls on the user's side, each operation leaks up to one unit, and an attacker can repeat operations:

$$
|E_n| < n \cdot u, \qquad \frac{|E_n|}{b} < \frac{n}{b}
$$

where \(E_n\) is the total error after \(n\) operations that round the same way, \(u\) one base unit, and \(b\) the pool's balance in base units. With \(b = 10^{18}\) and \(n = 1{,}000\) the relative error is below \(10^{-15}\), invisible. Drain the pool to \(b = 100\) units first, and 50 favorable roundings can move up to half its value. That is the shape of the Balancer v2 exploit of November 3, 2025 (about $116–128M across six chains), where exact-out swaps rounded down during scaling and many steps were chained in one `batchSwap`; [[defi-attacks]] walks through it.

The rule: **round down whatever you pay out, round up whatever you take in.** ERC-4626 vaults do exactly that: `deposit` mints \(\lfloor a S / A \rfloor\) shares, and `withdraw` burns \(\lceil a S / A \rceil\):

```solidity
// fragment: rounding in the vault's favor (OpenZeppelin Math)
using Math for uint256;
uint256 sharesOut = assets.mulDiv(supply, total, Math.Rounding.Floor);
uint256 sharesIn  = assets.mulDiv(supply, total, Math.Rounding.Ceil);
```

::demo[vulnerabilities-rounding]

### ⑥ Ordering and denial of service

**Ordering.** Every pending transaction is visible before it is included, and whoever pays more or controls the block decides the order ([[mev]]). Any function whose outcome depends on being first is exposed. Three classics:

- *The approve race.* Sam has approved a spender for 100 HBR and wants to lower it to 50. The spender sees the `approve(50)` transaction pending, spends the 100 first, then spends the new 50: \(100 + 50 = 150\) HBR instead of at most 100. Fixes: set the allowance to 0 before the new value, approve exact amounts just before use, or use a permit that names the value, a nonce and a deadline ([[token-features]]).
- *Initialize after deploy.* If a proxy is deployed in one transaction and initialized in the next, anyone can initialize it in between. Pass the initializer call as the proxy's constructor data so both happen atomically.
- *Guessable outcomes.* A loot box that uses `block.timestamp` or `blockhash` as randomness lets the block's producer choose. Use commit–reveal or a VRF ([[commitments]]).

**Denial of service.** A contract can be made unusable without stealing anything. Two patterns:

- *Unbounded loops.* A function that loops over a list anyone can grow will eventually cost more gas than a transaction may use:
  $$
  n_{\max} \approx \frac{G_{\text{cap}}}{g_{\text{iter}}}
  $$
  where \(n_{\max}\) is the most iterations one transaction can run, \(G_{\text{cap}}\) the per-transaction gas cap (\(2^{24} = 16{,}777{,}216\)) and \(g_{\text{iter}}\) the gas per iteration. A "refund every HarborPass holder" loop that reads a cold slot and sends ETH to a cold address costs roughly 15,000 gas per holder (illustrative), so \(n_{\max} \approx 16{,}777{,}216 / 15{,}000 \approx 1{,}118\): the 1,000 passes just fit today, and a repricing or a bigger list would freeze the function.
- *Reverting receivers.* In the same loop, one holder that is a contract whose `receive()` reverts makes the whole refund revert, for everyone, forever.

The cure for both is the pull pattern: record what each holder is owed, and let each one withdraw. Then a slow or hostile receiver only blocks itself.

### ⑦ State of play (2026): what still bites

> [!FACT] Code bugs in context, as of September 2026
> - **Keys now cost more than code.** Chainalysis counted $2.2B stolen in 2024, with private-key compromises 43.8% of the value, and more than $3.4B in 2025, dominated by the Bybit key-and-front-end compromise; it described DeFi hack losses as "suppressed" relative to value locked. [[hack-casebook]] has the full picture.
> - **Classic classes still appear.** GMX v1 (July 2025, reentrancy, $42M), Cetus (May 2025, a wrong overflow bound, about $223M) and Balancer v2 (November 2025, rounding, about $116–128M) were all code bugs in mature, reviewed protocols.
> - **Tooling.** Solidity 0.8.37 (September 10, 2026) is the latest compiler; `transient` variables exist since 0.8.28. OpenZeppelin Contracts 5.6.1 was npm `latest` on September 27, 2026; `ReentrancyGuardTransient` has shipped since 5.1 (October 2024). Glamsterdam's gas repricing is in public testing, not on mainnet; the EF asks developers to check contracts that hard-code gas amounts.

A compact checklist that covers this lesson, and the question an auditor asks for each line:

| Class | The question | Standard fix |
|---|---|---|
| reentrancy | Is every state write finished before any external call or hook? | CEI, `nonReentrant` on every writer, pull payments |
| access control | Who may call each state-changing function, and where does the code say so? | roles, `msg.sender`, locked initializers |
| signature replay | Does the digest name chain id, contract, nonce and deadline? | EIP-712 + `Nonces` + expiry |
| arithmetic | Which way does each division round, and can a cast truncate? | round toward the protocol, `mulDiv`, `SafeCast` |
| ordering | Does the outcome depend on who is first? | slippage limits, commit–reveal, atomic init |
| DoS | Can anyone grow a loop or block a payment? | bounded loops, pull payments |

Every row can be tested: unit tests for the obvious paths, fuzzing and invariants such as "vault ETH ≥ sum of balances" for the rest ([[testing]]). [[audits]] turns this table into a review process.

## @analogy
Think of a busy bank branch with a careless teller. The teller pays out cash and only afterwards stamps the withdrawal slip, so a customer who keeps saying "and my withdrawal, please" before the stamp lands gets paid again and again: reentrancy. The staff-only door to the vault has a sign but no lock: missing access control. A customer arrives with a note from a manager saying "pay the bearer 250 coins", and because the note names no branch, no serial number and no date, it is honoured at this branch today, at the branch across town tomorrow, and a photocopy works too: signature replay. Each currency exchange is rounded to the customer's advantage by a fraction of a coin, invisible until someone makes a million tiny exchanges: rounding. And a rule that no one may leave until everyone in the queue has been served lets one customer who refuses to take their change lock the whole branch: denial of service.

The fixes map one to one: stamp the slip before handing over cash, lock the door and keep the key with the right person, write branch, serial number and expiry on every note, round every exchange in the bank's favor, and let each customer collect their own money.

Where the analogy breaks: a real bank has a manager who notices a customer being paid eleven times, a camera, and the power to reverse a payment tomorrow. A contract has none of these. The whole attack happens inside one transaction, in seconds; the teller's manual (the code) is public, so the attacker can rehearse on a copy; and once a block is final there is no chargeback, only the rare and contested emergency rollbacks that [[hack-casebook]] describes.

## @misconceptions
- **“Solidity 0.8 fixed overflow, so arithmetic bugs are gone.”** — Checked arithmetic stops silent wraparound. It does not stop wrong rounding directions, division before multiplication, silently truncating downcasts or `unchecked` blocks; Balancer's 2025 loss was a rounding bug.
- **“Sending ETH with `transfer()` prevents reentrancy.”** — Its 2,300-gas stipend blocked callbacks by accident, and gas costs change; the Ethereum Foundation warned in August 2026 that contracts relying on it may break under Glamsterdam's repricing. Use CEI plus a guard and send with `call`.
- **“`nonReentrant` on `withdraw` makes the contract safe.”** — The lock covers only functions that carry it. Other functions that share state, sibling contracts and `view` functions read by other protocols can still be entered mid-update.
- **“A valid signature from our server proves the claim is legitimate.”** — It proves who signed a message, not that it is the first use, the right chain or the right contract. Nonce, chain id, contract address and deadline must be inside the signed digest.
- **“`tx.origin == owner` is a stricter check than `msg.sender`.”** — It is weaker: any contract the owner can be tricked into calling passes it, because the transaction's origin is still the owner.

## @takeaways
- Reentrancy happens whenever a contract hands control to someone else before its own records are final; fix the order (checks → effects → interactions), then add a guard on every state-changing function.
- Every state-changing function needs an explicit answer to "who may call this?", enforced with `msg.sender` and roles, with initializers locked.
- A signed message must name its chain id, contract, nonce and deadline, which is what an EIP-712 domain plus a nonce give you; otherwise it can be replayed.
- Checked arithmetic is not correct arithmetic: multiply before dividing, round in the protocol's favor, and treat tiny balances as an attack surface.
- Loops over growing lists and pushed payments can be frozen by one participant; pull payments keep a bad actor's problem their own.

## @quiz
1. HarborVault v0 pays with `call` and only then sets `balanceOf[msg.sender] = 0`. It holds 11 ETH, 1 ETH of it Mallory's. Mallory withdraws through a contract whose `receive()` calls `withdraw()` again while the vault still has ETH. What happens?
   - [ ] The second call reverts, because Mallory's balance is already zero
   - [x] Every nested call still sees 1 ETH recorded, so the vault pays until it is empty
   - [ ] Only 2 ETH leave, because a transaction can re-enter a contract only once
   - [ ] Nothing: Solidity 0.8 forbids recursive calls
   > The ledger line is written only after the call returns, so each nested `withdraw()` reads the same 1 ETH and pays it. The loop ends when the vault cannot pay another 1 ETH: \(D = 1 \times \lfloor 11/1 \rfloor = 11\) ETH. Gas would allow hundreds of levels, and Solidity has no rule against recursion.
2. Which single change fixes HarborVault v0's order bug, even without a modifier?
   - [ ] Sending the ETH with `transfer()` instead of `call`
   - [ ] Checking `tx.origin == msg.sender` at the top of `withdraw`
   - [ ] Emitting the `Withdrawn` event before the call
   - [x] Setting `balanceOf[msg.sender] = 0` before making the call
   > That is checks-effects-interactions: a nested call now reads zero and reverts with `NothingToWithdraw`. `transfer()` only blocks callbacks by an accident of gas pricing, `tx.origin` checks are unreliable since EIP-7702 and break legitimate contract users, and moving the event changes nothing about the state.
3. HarborRewards v0 accepts a server signature over `keccak256(abi.encodePacked(player, amount))`. The contract sits at the same address on Base Sepolia and on Base. What can Sam do with a testnet voucher?
   - [x] Claim it on Base mainnet too, and repeat the claim as long as the contract has HBR
   - [ ] Nothing: a signature is tied to the chain it was made on
   - [ ] Claim it once on mainnet, because contracts remember used signatures
   - [ ] Claim it only after the server re-signs it with a mainnet key
   > The digest contains no chain id, no contract address and no nonce, so it is identical on every chain and never marked as used. EIP-712's domain separator (chain id, contract) plus a per-player nonce and a deadline close all three holes.
4. A vault computes shares with integer division, \(s = a \cdot S / A\). Which rounding rule protects the vault's other depositors?
   - [ ] Always round up, so users never lose dust
   - [ ] Round to nearest, so the errors cancel out on average
   - [x] Round down when minting shares or paying out, round up when burning shares for a withdrawal
   - [ ] Rounding does not matter when tokens have 18 decimals
   > Each operation's error is under one base unit, but an attacker can repeat operations and first shrink the balance so that one unit matters. Rounding every error toward the protocol means repetition gains nothing; "cancel on average" fails because the attacker picks only the favorable cases.
5. Why is `require(tx.origin == owner)` a dangerous owner check?
   - [ ] Anyone can forge `tx.origin` by signing a transaction
   - [x] If the owner calls any malicious contract, that contract can call yours and the check still passes
   - [ ] `tx.origin` is always the zero address inside contract calls
   - [ ] It costs far more gas than reading `msg.sender`
   > `tx.origin` is the account that signed the transaction, however many contracts sit in between. A phishing contract the owner calls can forward the call and inherit the owner's origin. `msg.sender` is the immediate caller, which is what an authorization check must look at.

## @further
- [Solidity docs: Security considerations](https://docs.soliditylang.org/en/latest/security-considerations.html) — the language team's own list of pitfalls, including reentrancy, `tx.origin` and gas.
- [EIP-712: Typed structured data hashing and signing](https://eips.ethereum.org/EIPS/eip-712) — the domain separator and `hashStruct` behind every safe signed message.
- [EIP-155: Simple replay attack protection](https://eips.ethereum.org/EIPS/eip-155) — how Ethereum put the chain id into transaction signatures.
- [OpenZeppelin Contracts 5.x: utilities](https://docs.openzeppelin.com/contracts/5.x/api/utils) — `ReentrancyGuard`, `ReentrancyGuardTransient`, `Nonces`, `Math.mulDiv` and `SafeCast`.
- [Vyper: nonreentrancy lock vulnerability post-mortem](https://hackmd.io/@vyperlang/HJUgNMhs2) — how a compiler bug split one lock into several (Curve, July 2023).
- [OpenZeppelin: Understanding the Balancer v2 exploit](https://www.openzeppelin.com/news/understanding-the-balancer-v2-exploit) — rounding direction turned into a nine-figure loss.
- [Ethereum Foundation: Glamsterdam repricing testing](https://blog.ethereum.org/en/2026/08/24/glamsterdam-repricing-testing) — why hard-coded gas assumptions such as the 2,300 stipend may break.

## @next
Every bug in this lesson fits in a few lines, once you know where to look. How do professionals look systematically through thousands of lines, and what do fuzzers, formal proofs and AI reviewers add to human eyes? [[audits]] builds Harbor's review pipeline.
