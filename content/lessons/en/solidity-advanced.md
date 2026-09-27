---
id: solidity-advanced
prereqs: solidity-basics, abi-calldata, storage-layout
demo: solidity-advanced
---

# Solidity in Depth: Modifiers, Errors, Inheritance & Libraries

## @hook
HarborPass v1 has an owner who can never hand over the keys, error messages that cost 100 bytes each, and access checks copied by hand. Professional contracts are built differently: from audited building blocks, joined with modifiers, custom errors and inheritance. This lesson rebuilds HarborPass on OpenZeppelin in 40 lines and shows exactly which code runs when you write `super`.

## @bridge
In [[solidity-basics]] Remi wrote HarborPass v1: types, functions, `require` and events. Its `withdraw()` guard and its string errors were written by hand, and the owner was fixed forever. This lesson adds the tools that make contracts reusable and safer: modifiers, custom errors, inheritance, interfaces and libraries, plus the rules for calling other contracts safely. It builds Idea ① — state — and Idea ③ — ownership: code decides who may do what, and these are the tools that write those rules.

## @intuition
Look at HarborPass v1 with a critical eye and three problems appear.

First, the owner is carved in stone. `owner = msg.sender` runs once, and no function ever changes it. If Remi loses the key, the ETH in the contract is stuck forever. If Harbor grows into a company with co-founders, the contract cannot move to a shared multisig wallet ([[opsec]]).

Second, errors are sentences. Each `require(…, "wrong price")` stores its text inside the contract's code and returns 100 bytes when it fails, and the text cannot say *what* the wrong price was.

Third, everything is hand-made. The owner check is one line today, but a real project needs owner transfer, roles, a pause switch and protection against reentrancy. Writing these again in every contract means writing their bugs again too.

The answer is the same one engineers use everywhere: build from certified parts. You do not forge your own door lock; you buy one that thousands of people have tried to break. **OpenZeppelin Contracts** is the standard catalog of such parts for Solidity: `Ownable`, `AccessControl`, `Pausable`, `ReentrancyGuard`, token standards and more, all audited and widely reused. Your contract **inherits** a part to get its state and functions, the way a child class inherits from a parent.

> [!REMI] Why Remi wants v2
> Remi plans to move Harbor's admin rights to the studio's 2-of-3 multisig, the one Remi and the two co-founders already share ([[custody]]). With v1 that is impossible: the owner is fixed at deployment. With v2, one call to `transferOwnership(safe)` hands the keys over, and the event it emits is on record for every player to see.

Three new ideas carry most of the weight.

A **modifier** is a guard at the door of a function. `onlyOwner` runs its check *before* the function's body; if the check fails, the body never runs. You write the guard once and attach it by name to every function that needs it.

A **custom error** is an error code with parameters. Instead of the sentence "wrong price", the contract returns `WrongPrice(1000000000000000, 10000000000000000)`: four bytes that identify the error, plus the numbers that explain it. Wallets and explorers decode it with the ABI.

**Inheritance** lets a contract build on others. When a contract inherits from several parents, and those share ancestors, Solidity flattens the family tree into a single line called the **linearization**. The order of that line decides which version of a function runs and where `super` leads, and it is not always what the family tree suggests.

> [!THINK] Contract C inherits only from A. Inside C, `super.who()` calls A's version, right?
> Predict before you open the answer.
> ---
> Only when C is used on its own. If a contract D inherits from both B and C, the linearized order of D is D, C, B, A, and inside D the `super` in C's code calls **B**, a contract C never inherits. The compiled example below returns `"D>C>B>A"`. `super` means "the next contract in the linearized order of the object you are running in", not "my parent".

We'll take it in six parts:

- ① Modifiers and custom errors
- ② Inheritance and C3 linearization
- ③ HarborPass v2, line by line
- ④ Calling other contracts safely
- ⑤ Libraries, `using for` and the OpenZeppelin toolbox
- ⑥ State of play (September 2026)

## @mechanics

### ① Modifiers and custom errors

A modifier is declared like a function, and its body contains a special statement, `_;`, which means "run the guarded function here". OpenZeppelin's `onlyOwner` is essentially:

```solidity
// fragment: OpenZeppelin v5 Ownable, simplified
modifier onlyOwner() {
    _checkOwner();   // reverts OwnableUnauthorizedAccount(sender)
    _;               // the function body runs here
}
```

Code before `_;` runs before the body, code after it runs after the body, and a function can carry several modifiers, which run in the order they are listed: `withdraw() external onlyOwner nonReentrant` checks the owner first, then takes the reentrancy lock. Order matters for cost as well as logic. If the lock comes first, a stranger's call writes the lock (a storage write costing about 5,000 gas) before the owner check rejects it. Step through both orders:

::demo[solidity-advanced-modifiers]

**Custom errors** replace `require` strings. You declare them once and use them with `revert` (or, since Solidity 0.8.26, inside `require`):

```solidity
// fragment: declaring and raising custom errors
error WrongPrice(uint256 sent, uint256 price);
error SaleClosed();

if (msg.value != price) revert WrongPrice(msg.value, price);
require(block.timestamp < saleEnds, SaleClosed());
```

A custom error is ABI-encoded exactly like a function call: a 4-byte selector, the first four bytes of \(\text{keccak256}\) of `WrongPrice(uint256,uint256)` (`0x6871963e`), followed by its arguments. A string error is a call to `Error(string)` with the text as a dynamic argument. Their sizes:

$$
\begin{aligned}
|\,\text{Error(string)}\,| &= 4 + 32 + 32 + 32 \left\lceil \tfrac{\ell}{32} \right\rceil \\
|\,\text{custom error}\,| &= 4 + 32k
\end{aligned}
$$

where \(\ell\) is the length of the message in bytes, \(k\) the number of static arguments, the two 32s are the offset and length words of the dynamic string, and \(\lceil \cdot \rceil\) rounds up to whole 32-byte words.

> [!EXAMPLE] One failure, two encodings
> Mallory sends 0.001 ETH. v1 returns `Error("wrong price")`: \(\ell = 11\), so \(4 + 32 + 32 + 32 \times 1 = 100\) bytes, and the message says nothing about amounts. v2 returns `WrongPrice(1000000000000000, 10000000000000000)`: \(k = 2\), so \(4 + 64 = 68\) bytes, carrying both numbers. `SaleClosed()` has \(k = 0\): 4 bytes. The strings also live in the contract's code: replacing v1's five strings with five custom errors, same logic, shrinks the runtime code from 1,415 to 1,262 bytes (measured with solc 0.8.37), which saves \(153 \times 200 = 30{,}600\) gas of code storage at deployment.

::demo[solidity-advanced-errors]

### ② Inheritance and C3 linearization

`contract HarborPass is Ownable` makes HarborPass a child of `Ownable`: it gets Ownable's state variable (`_owner`), its functions (`owner()`, `transferOwnership`, `renounceOwnership`), its modifier and its errors, and the compiler lays out Ownable's storage first, so `_owner` sits in slot 0 ([[storage-layout]]). A few keywords control the relationship. A function a child may replace must be marked `virtual` in the parent, and the replacement must say `override`; if two parents both define it, the child lists them, as in `override(B, C)`. Inside an overriding function, `super.f()` calls the next implementation. An `abstract contract` may leave functions unimplemented and cannot be deployed on its own; an `interface` has only function signatures, no state and no code, and describes how to call a contract you do not control.

When a contract has several parents, the compiler must decide one order for all of them. Solidity uses the **C3 linearization** algorithm (the one Python uses for its method resolution order), with one twist: you list parents from "most base-like" to "most derived", the reverse of Python.

$$
L(C) = [\,C\,] + \text{merge}\big(L(P_n), \dots, L(P_1),\ [P_n, \dots, P_1]\big)
$$

where \(C\) is the contract, \(P_1, \dots, P_n\) its parents in the order written after `is`, \(L(\cdot)\) a linearization (a list, most derived first), and **merge** repeatedly takes the first head of a list that does not appear in the tail of any other list, appends it and removes it from all lists. If no such head exists, compilation stops with `Linearization of inheritance graph impossible`.

Here is the classic diamond. It compiles, and running `D.who()` in the course EVM returns `"D>C>B>A"`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract A {
    function who() public pure virtual returns (string memory) {
        return "A";
    }
}

contract B is A {
    function who()
        public pure virtual override returns (string memory)
    {
        return string.concat("B>", super.who());
    }
}

contract C is A {
    function who()
        public pure virtual override returns (string memory)
    {
        return string.concat("C>", super.who());
    }
}

contract D is B, C {
    function who()
        public pure override(B, C) returns (string memory)
    {
        return string.concat("D>", super.who());
    }
}
```

> [!EXAMPLE] Linearizing D by hand
> \(L(A) = [A]\), \(L(B) = [B, A]\), \(L(C) = [C, A]\). For `D is B, C`: \(L(D) = [D] + \text{merge}([C, A], [B, A], [C, B])\). Step 1: head C appears in no tail, take it: remaining \([A], [B, A], [B]\). Step 2: A is in the tail of \([B, A]\), skip; B is free, take it: remaining \([A], [A]\). Step 3: take A. Result \([D, C, B, A]\). Deployed alone, C returns `"C>A"`; inside D it returns through B.

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="The diamond inheritance graph and its linearized order D, C, B, A, with super calls following the order">
<defs><marker id="solidity-advanced-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker><marker id="solidity-advanced-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<text x="130" y="20" text-anchor="middle" class="fx-t-b">the family tree (is)</text>
<rect x="100" y="34" width="60" height="32" rx="8" class="fx-box"/><text x="130" y="55" text-anchor="middle" class="fx-t-b">A</text>
<rect x="30" y="104" width="60" height="32" rx="8" class="fx-box"/><text x="60" y="125" text-anchor="middle" class="fx-t-b">B</text>
<rect x="170" y="104" width="60" height="32" rx="8" class="fx-box"/><text x="200" y="125" text-anchor="middle" class="fx-t-b">C</text>
<rect x="100" y="174" width="60" height="32" rx="8" class="fx-hl"/><text x="130" y="195" text-anchor="middle" class="fx-t-b">D</text>
<line x1="60" y1="104" x2="112" y2="68" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="200" y1="104" x2="148" y2="68" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="118" y1="174" x2="72" y2="138" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="142" y1="174" x2="188" y2="138" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<text x="130" y="232" text-anchor="middle" class="fx-t-sm">contract D is B, C</text>
<line x1="280" y1="20" x2="280" y2="230" class="fx-line-muted fx-dash"/>
<text x="460" y="20" text-anchor="middle" class="fx-t-b">the linearized order L(D)</text>
<rect x="310" y="60" width="60" height="36" rx="8" class="fx-hl"/><text x="340" y="83" text-anchor="middle" class="fx-t-b">D</text>
<rect x="400" y="60" width="60" height="36" rx="8" class="fx-box"/><text x="430" y="83" text-anchor="middle" class="fx-t-b">C</text>
<rect x="490" y="60" width="60" height="36" rx="8" class="fx-box"/><text x="520" y="83" text-anchor="middle" class="fx-t-b">B</text>
<rect x="580" y="60" width="50" height="36" rx="8" class="fx-box"/><text x="605" y="83" text-anchor="middle" class="fx-t-b">A</text>
<path d="M340,96 C360,130 410,130 426,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<path d="M430,96 C450,130 500,130 516,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<path d="M520,96 C540,130 585,130 601,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<text x="385" y="140" text-anchor="middle" class="fx-t-hl">super</text><text x="475" y="140" text-anchor="middle" class="fx-t-hl">super</text><text x="562" y="140" text-anchor="middle" class="fx-t-hl">super</text>
<text x="460" y="180" text-anchor="middle" class="fx-t">D.who() returns "D&gt;C&gt;B&gt;A"</text>
<text x="460" y="204" text-anchor="middle" class="fx-t-sm">C's super is B, although C never inherits B</text>
</svg>
<figcaption>Figure 1 · Left, the inheritance tree; right, the one line the compiler makes of it. `super` walks the line, not the tree, so the same code in C calls A when C stands alone and B when C sits inside D.</figcaption>
</figure>

Declare parents, reverse their order, and watch the merge run step by step:

::demo[solidity-advanced]

Real projects meet this with OpenZeppelin tokens. A token that inherits `ERC20`, `ERC20Permit` and `ERC20Votes` must override `_update` with `override(ERC20, ERC20Votes)` and call `super._update(...)`, and the linearization fixes the chain: HarborToken, then ERC20Votes, then ERC20, so the balances change inside ERC20 before ERC20Votes moves the voting power. You will write exactly that in [[token-features]].

### ③ HarborPass v2, line by line

Here is v2. It keeps v1's rules, caps the sale at 1,000 passes, lets the owner change the price, and gets ownership from OpenZeppelin:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract HarborPass is Ownable {
    uint256 public constant MAX_PASSES = 1000;
    uint256 public immutable saleEnds;     // fixed in the constructor
    uint256 public price = 0.01 ether;
    address[] public holders;
    mapping(address => bool) public hasPass;
    event PassBought(address indexed buyer, uint256 number);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);
    error SaleClosed();
    error WrongPrice(uint256 sent, uint256 price);
    error AlreadyHolder(address buyer);
    error TransferFailed();
    constructor() Ownable(msg.sender) {
        saleEnds = block.timestamp + 30 days;
    }
    /// @notice Buy one pass by sending exactly `price` wei.
    function buy() external payable {
        if (block.timestamp >= saleEnds) revert SaleClosed();
        if (holders.length >= MAX_PASSES) revert SaleClosed();
        if (msg.value != price) revert WrongPrice(msg.value, price);
        if (hasPass[msg.sender]) revert AlreadyHolder(msg.sender);
        hasPass[msg.sender] = true;
        holders.push(msg.sender);
        emit PassBought(msg.sender, holders.length);
    }
    /// @notice The owner sets the price for future buyers.
    function setPrice(uint256 newPrice) external onlyOwner {
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }
    /// @notice The owner withdraws all collected ETH.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        require(ok, TransferFailed());
    }
}
```

**The import** uses a named import (`{Ownable}`), which keeps the file's namespace clean. The path `@openzeppelin/contracts/...` is resolved by your build tool to the installed library ([[dev-toolchain]]).

**`constructor() Ownable(msg.sender)`** calls the parent's constructor. In OpenZeppelin v5, Ownable has no default owner: you must pass one, and passing `address(0)` reverts with `OwnableInvalidOwner`. The owner lives in Ownable's private `_owner` variable; you read it with `owner()` and guard functions with `onlyOwner`.

**`constant` and `immutable`** are not stored in storage at all. A `constant` is fixed at compile time and pasted into the code wherever it is used; `MAX_PASSES` costs nothing to read. An `immutable` is set once in the constructor and then written into the runtime code itself, which is why deploying v2 involves patching the code before it is stored. Reading either is a single `PUSH32`:

$$
g_{\text{immutable}} = 3 \quad \text{vs} \quad g_{\text{SLOAD}} = 2{,}100 \ (\text{cold}) \ \text{ or } \ 100 \ (\text{warm})
$$

where "cold" means the first access to that slot in the transaction and "warm" any later one (EIP-2929). Measured in the course EVM, the first `buy()` dropped from 72,669 gas of execution in v1 to 70,692 in v2, even though v2 checks one more condition: the `saleEnds` read went from 2,100 gas to 3.

**`PriceChanged` is emitted before the price is overwritten**, so the log carries both the old and the new value. Configuration changes deserve events: players, indexers and monitoring bots learn about a price change the moment it happens instead of discovering it at the checkout.

> [!WARN] Two Ownable traps
> `transferOwnership(newOwner)` takes effect immediately: one typo in the address and the contract belongs to nobody who can use it. OpenZeppelin's `Ownable2Step` fixes this with a two-step handover (propose, then the new owner accepts). And `renounceOwnership()` sets the owner to `address(0)` for good. In HarborPass that would lock every wei still in the contract forever, since only the owner can `withdraw()`. Many teams override `renounceOwnership` to revert, or withdraw first.

v2's deployment costs about 413,000 gas against v1's 456,000, mostly because the constructor writes two storage slots instead of four (the name is gone, `saleEnds` moved into the code). [[dev-toolchain]] deploys it.

### ④ Calling other contracts safely

**Receiving ETH.** A contract can declare `receive() external payable` (runs when ETH arrives with empty calldata) and `fallback() external payable` (runs when no function selector matches). HarborPass v2 has neither, on purpose: plain ETH sent to it reverts, so payments arrive only through `buy()`. (ETH can still be forced in without calling any function, for example as a `SELFDESTRUCT` payout, so never assume `address(this).balance` equals what `buy()` collected; HarborPass simply withdraws whatever is there.)

**Low-level calls.** `withdraw()` sends ETH with `address.call{value: amount}("")`. A low-level call does not revert when the other side fails; it returns `(bool success, bytes memory returnData)`, and **you must check `success`**. Ignoring it is a classic bug: the transfer fails, the contract carries on as if it succeeded. Older code used `payable(to).transfer(amount)`, which forwards only 2,300 gas; the Ethereum Foundation warned in August 2026 that Glamsterdam's gas repricing may break contracts that rely on that stipend, so modern code uses `call` and protects itself against reentrancy instead.

**Typed calls, interfaces and `try/catch`.** To call another contract's function, declare its interface and call it like a method; the compiler encodes the calldata and decodes the answer. If the callee reverts, the revert bubbles up and your call reverts too, unless you catch it:

```solidity
// fragment: a Harbor game contract asking HarborPass, safely
interface IHarborPass {
    function hasPass(address who) external view returns (bool);
}
// …inside the game contract:
try pass.hasPass(player) returns (bool ok) {
    allowed = ok;
} catch {
    allowed = false;   // HarborPass reverted or is not a contract
}
```

**Checks-effects-interactions (CEI).** When a function both changes state and calls an outside address, do it in this order: first all **checks**, then all **effects** (your own state updates), and only then the **interactions** (external calls, ETH transfers). The outside address may be a contract whose `receive()` calls you back before your function finishes; if your state is already up to date, the re-entry finds nothing to exploit. That is the lesson of The DAO in 2016, taken apart in [[vulnerabilities]].

<figure>
<svg viewBox="0 0 660 230" role="img" aria-label="A refund written in the wrong order lets a reentrant caller be paid twice; checks-effects-interactions order prevents it">
<defs><marker id="solidity-advanced-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="12" width="300" height="206" rx="10" class="fx-area-bad"/>
<text x="164" y="34" text-anchor="middle" class="fx-t-bad">wrong order</text>
<rect x="30" y="48" width="268" height="32" rx="6" class="fx-box"/><text x="42" y="69" class="fx-t">1. check: caller has a pass</text>
<rect x="30" y="90" width="268" height="32" rx="6" class="fx-bad"/><text x="42" y="111" class="fx-t">2. send 0.01 ETH to caller</text>
<rect x="30" y="132" width="268" height="32" rx="6" class="fx-box"/><text x="42" y="153" class="fx-t">3. mark pass as refunded</text>
<path d="M298,106 C340,106 340,64 302,64" fill="none" class="fx-line-bad" marker-end="url(#solidity-advanced-ah3)"/>
<text x="164" y="190" text-anchor="middle" class="fx-t-sm">the caller's receive() re-enters at step 2:</text>
<text x="164" y="206" text-anchor="middle" class="fx-t-sm">step 1 still passes, it is paid again</text>
<rect x="346" y="12" width="300" height="206" rx="10" class="fx-area-ok"/>
<text x="496" y="34" text-anchor="middle" class="fx-t-ok">checks → effects → interactions</text>
<rect x="362" y="48" width="268" height="32" rx="6" class="fx-box"/><text x="374" y="69" class="fx-t">1. check: caller has a pass</text>
<rect x="362" y="90" width="268" height="32" rx="6" class="fx-ok"/><text x="374" y="111" class="fx-t">2. mark pass as refunded</text>
<rect x="362" y="132" width="268" height="32" rx="6" class="fx-box"/><text x="374" y="153" class="fx-t">3. send 0.01 ETH to caller</text>
<text x="496" y="190" text-anchor="middle" class="fx-t-sm">a re-entry at step 3 fails the check:</text>
<text x="496" y="206" text-anchor="middle" class="fx-t-sm">the pass is already marked</text>
</svg>
<figcaption>Figure 2 · The same refund in two orders. Updating your own state before calling out makes a callback harmless; a reentrancy guard adds a second lock on top.</figcaption>
</figure>

A **reentrancy guard** adds a belt to CEI's braces: `nonReentrant` sets a lock on entry, reverts if the lock is already set, and clears it on exit. Since OpenZeppelin 5.1 there is `ReentrancyGuardTransient`, which keeps the lock in **transient storage** (EIP-1153): a scratch area that costs 100 gas per read or write and is wiped at the end of every transaction. Since Solidity 0.8.28 you can declare such variables yourself:

```solidity
// fragment: a hand-made lock in transient storage (0.8.28+)
error Reentry();
bool transient locked;
modifier noReentry() {
    if (locked) revert Reentry();
    locked = true;
    _;
    locked = false;
}
```

### ⑤ Libraries, `using for` and the OpenZeppelin toolbox

A **library** is a bundle of functions with no state of its own. Its `internal` functions are copied into your contract at compile time; `external` ones live in a separately deployed library contract and are reached with `DELEGATECALL`. With `using L for T;` the library's functions become methods on type `T`:

```solidity
// fragment: a library attached to uint256 with `using for`
library Fees {
    function plusBps(uint256 p, uint256 bps)
        internal pure returns (uint256)
    {
        return p + (p * bps) / 10_000;   // bps = 1/100 of a percent
    }
}
// inside a contract:  using Fees for uint256;
//                     uint256 total = price.plusBps(250); // +2.5%
```

The OpenZeppelin catalog you will reach for most in this course:

| Building block | What it gives you | Where it appears |
|---|---|---|
| `Ownable` / `Ownable2Step` | one owner, `onlyOwner`, safe handover | HarborPass v2 |
| `AccessControl` | named roles (`bytes32` ids such as `keccak256("MINTER_ROLE")`) with `onlyRole` | [[token-features]] |
| `Pausable` | `whenNotPaused`, an emergency stop | [[opsec]] |
| `ReentrancyGuard(Transient)` | `nonReentrant` | [[vulnerabilities]] |
| `ERC20`, `ERC721`, `BitMaps`, `MerkleProof` | standard tokens and data structures | [[build-erc20]], [[build-nft]], [[gas-optimization]] |

**`unchecked`** belongs here too: once you have proven that an operation cannot overflow, for example `balance - amount` right after checking `balance >= amount`, wrapping it in `unchecked { … }` removes the compiler's check and saves a few dozen gas. OpenZeppelin's `ERC20` does exactly that. Use it only with the proof written next to it.

### ⑥ State of play (September 2026)

> [!FACT] The toolbox as of September 2026
> - **OpenZeppelin Contracts 5.x.** On npm, `latest` still pointed to **5.6.1** on September 27, 2026; **5.7.0** (July 29, 2026, adding `Create3`, `RateLimiter` and `BlockHeader`) is on GitHub and the npm `dev` tag. This course compiles against 5.6.1.
> - Version 5.0 (October 2023) switched OpenZeppelin to custom errors, required an explicit initial owner in `Ownable`, removed `SafeMath` and set Solidity 0.8.20 as the minimum. 5.1 (October 2024) added `ReentrancyGuardTransient`; 5.4 (July 2025) added smart-account building blocks ([[account-abstraction]]).
> - **Solidity**: `require(condition, CustomError())` since 0.8.26; `transient` state variables since 0.8.28; an `erc7201(...)` builtin for namespaced storage since 0.8.35; latest release 0.8.37.
> - **Glamsterdam** (Sepolia on October 6, 2026; mainnet targeted for Q4 2026 with no date set) reprices storage and access gas; the Ethereum Foundation asks developers to check contracts that hard-code gas amounts, such as the 2,300-gas stipend of `transfer` and `send`.

HarborPass v2 now exists on paper and in the compiler. The next step is to put it through a real workflow: build it, test it, deploy it to a local chain and a testnet, and verify it for everyone to read.

## @analogy
Think of an apartment building. The building's rules (HarborPass) do not reinvent the front door: they install a certified lock (`Ownable`) that thousands of buildings already use, and the master key can be handed to a new building manager (`transferOwnership`) or, carelessly, thrown into the river (`renounceOwnership`). Each sensitive room has a doorman (a modifier) who checks you before you step in; with two doormen in a row, it matters who checks first, because the second one may already have made you sign the visitor book. When the doorman refuses you, you get a form with a code number and the details filled in (a custom error), not a handwritten paragraph.

The building also has a family history. It was built on the plans of an older building, which was built on the plans of another, and when two ancestors both describe how the lift works, the city's rule book decides one order in which to consult them (the linearization). "Ask the previous plan" (`super`) means the next one in that official order, which may not be the building you think of as your parent.

Where the analogy breaks: real doormen use judgment, while modifiers do exactly what their code says and nothing more. A real master key can be copied back from the locksmith; a renounced owner is gone forever. And a real building's plans can be amended; a deployed contract's code cannot, so the order of the parents, the checks and the calls must be right before deployment.

## @misconceptions
- **“A modifier is a security feature by itself.”** — A modifier is just code pasted around the function body. It protects exactly what its code checks, in the order modifiers are listed, and nothing else.
- **“`super` calls the parent contract.”** — `super` calls the next contract in the linearized order of the contract actually being executed. In a diamond, that can be a sibling the current contract never inherits.
- **“Custom errors only save gas.”** — They also carry data. `WrongPrice(sent, price)` tells a wallet, an explorer or a test exactly what went wrong, in 68 bytes instead of a 100-byte sentence without the numbers.
- **“A low-level `call` reverts if the transfer fails.”** — It returns `false`. If you do not check the returned boolean, the failure is silent.
- **“`immutable` values live in storage like other variables.”** — They are written into the runtime code during deployment. Reading one costs 3 gas, against 2,100 for a cold storage read.
- **“`renounceOwnership` is a harmless way to prove decentralization.”** — It permanently disables every `onlyOwner` function. In HarborPass it would lock the collected ETH forever.

## @takeaways
- Modifiers wrap guard code around function bodies; they run in the order listed, so put cheap checks first.
- Custom errors are ABI-encoded like calls (4-byte selector + arguments): 4 to 68 bytes in HarborPass versus 100 for a string, and they shrink the deployed code.
- Multiple inheritance is flattened by C3 linearization; `super` follows that line, and a wrong parent order does not compile.
- HarborPass v2 = OpenZeppelin `Ownable` + a constant cap + an immutable deadline + custom errors + a price event; ownership can move to a multisig later.
- Call outside contracts last (checks-effects-interactions), check every low-level call's return value, and add a reentrancy guard where money leaves.

## @quiz
1. A function is declared `function withdraw() external nonReentrant onlyOwner`. Mallory, who is not the owner, calls it. What happens?
   - [ ] The owner check runs first, so the call reverts before touching storage
   - [x] The lock is written first, then the owner check reverts; everything is undone, but Mallory has paid for the lock write too
   - [ ] Both modifiers run in parallel and the cheaper one decides
   - [ ] The call succeeds because modifiers only apply to the owner
   > Modifiers run in the order they are listed. `nonReentrant` sets its lock (a storage write), then `onlyOwner` reverts. The revert undoes the lock, but the gas already spent is gone. Listing `onlyOwner` first makes failed calls cheaper.
2. Why is `revert WrongPrice(msg.value, price)` better than `require(msg.value == price, "wrong price")`?
   - [ ] Custom errors are the only way to stop execution in Solidity 0.8
   - [ ] Custom errors cannot be caught with `try/catch`
   - [ ] String errors do not undo state changes
   - [x] The custom error is shorter (68 vs 100 bytes), keeps the text out of the deployed code and carries the actual numbers
   > Both revert and undo everything. The difference is the payload: a 4-byte selector plus two 32-byte arguments versus the `Error(string)` encoding with an offset, a length and padded text. Removing v1's five strings shrank the runtime code by 153 bytes.
3. `contract D is B, C`, where B and C both inherit A and every contract overrides `who()` calling `super.who()`. Inside D, which contract does C's `super.who()` reach?
   - [x] B
   - [ ] A, because C inherits directly from A
   - [ ] D, because D is the most derived contract
   - [ ] None: the compiler rejects diamonds
   > The linearization of D is [D, C, B, A]. `super` means "next in that list", so from C it goes to B, then to A. That is why D.who() returns "D>C>B>A".
4. What is the main risk of calling `renounceOwnership()` on HarborPass v2?
   - [ ] Anyone can then call `withdraw()` and take the ETH
   - [ ] The contract self-destructs and its storage is erased
   - [x] Nobody can ever call `withdraw()` again, so any ETH left in the contract is stuck forever
   - [ ] The price resets to zero because `setPrice` loses its guard
   > `renounceOwnership` sets the owner to `address(0)`. `onlyOwner` functions then revert for every caller, forever. Withdraw first, or override `renounceOwnership` to revert.
5. A refund function checks that the caller holds a pass, sends them 0.01 ETH with `call`, and only then sets `hasPass[caller] = false`. What is wrong?
   - [ ] Nothing: the `call` returns a boolean, which makes it safe
   - [ ] `call` cannot send ETH to contracts, only to wallets
   - [x] A contract caller can re-enter from its `receive()` before the flag is cleared and be refunded again; the state update must come before the call
   - [ ] The function must be `view` because it reads `hasPass`
   > This breaks checks-effects-interactions. During the external call, control passes to the caller's code, which can call `refund()` again while `hasPass` is still true. Clear the flag first (effects before interactions) and add `nonReentrant` as a second line of defense.

## @further
- [OpenZeppelin Contracts 5.x documentation](https://docs.openzeppelin.com/contracts/5.x/) — Ownable, AccessControl, ReentrancyGuard and the rest of the toolbox.
- [OpenZeppelin Contracts changelog](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/CHANGELOG.md) — what changed in 5.0, 5.1, 5.4 and 5.7.
- [Solidity docs: inheritance](https://docs.soliditylang.org/en/latest/contracts.html#inheritance) — virtual, override, super and the linearization rule.
- [Solidity docs: errors and the revert statement](https://docs.soliditylang.org/en/latest/control-structures.html#revert) — custom errors, `require` and panic codes.
- [EIP-1153: transient storage opcodes](https://eips.ethereum.org/EIPS/eip-1153) — the storage behind transient locks.
- [Glamsterdam repricing: test your contracts](https://blog.ethereum.org/en/2026/08/24/glamsterdam-repricing-testing) — why hard-coded gas stipends are risky.

## @next
HarborPass v2 compiles. Now it has to be built, tested and deployed the way professionals do it: from a terminal, with a local chain, a testnet, a keystore instead of a pasted key, and a verified contract anyone can read. [[dev-toolchain]] sets that up with Foundry.
