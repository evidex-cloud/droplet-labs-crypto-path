---
id: build-erc20
prereqs: erc20, testing, gas-optimization
demo: build-erc20
---

# Hands-on: Write an ERC-20 From Scratch

## @hook
An empty file becomes 100,000,000 HBR in about eighty lines. Remi writes `HarborToken` by hand, tests it until a fuzzer cannot break it, then swaps most of it for OpenZeppelin's ten-line version — and can say exactly what those ten lines do, which bugs they prevent and what they cost in gas.

## @bridge
[[erc20]] gave the interface and the rules a token must keep; [[testing]] gave Foundry's unit tests, fuzz tests and invariants; [[gas-optimization]] showed where gas goes. Now Remi writes the contract itself. The lesson builds Idea ① — state: the whole token is three variables and the rules that change them — and Idea ③ — ownership: every function starts by asking who is calling and what that caller may move. Next, [[token-features]] adds permits and roles, and [[deploy-token]] ships the result.

## @intuition
A token contract sounds big. It is not. HBR needs **three pieces of state** — a balance per address, an allowance per (owner, spender) pair, and one total — plus **two events** to announce changes, **four errors** to explain refusals and **five functions** that read or change the state. Everything else (name, symbol, decimals) is a constant baked into the code.

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="Which HarborToken function reads or writes which storage slot and which event it emits">
<text x="20" y="30" class="fx-t-b">function</text>
<text x="250" y="24" text-anchor="middle" class="fx-t-b">slot 0</text><text x="250" y="38" text-anchor="middle" class="fx-t-sm">balanceOf</text>
<text x="360" y="24" text-anchor="middle" class="fx-t-b">slot 1</text><text x="360" y="38" text-anchor="middle" class="fx-t-sm">allowance</text>
<text x="470" y="24" text-anchor="middle" class="fx-t-b">slot 2</text><text x="470" y="38" text-anchor="middle" class="fx-t-sm">totalSupply</text>
<text x="600" y="30" text-anchor="middle" class="fx-t-b">event</text>
<text x="20" y="72" class="fx-mono">constructor</text>
<rect x="200" y="54" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="72" text-anchor="middle" class="fx-t">W (holder)</text>
<text x="360" y="72" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="420" y="54" width="100" height="28" rx="4" class="fx-area-hl"/><text x="470" y="72" text-anchor="middle" class="fx-t">W</text>
<text x="600" y="72" text-anchor="middle" class="fx-t-sm">Transfer from 0x0</text>
<text x="20" y="108" class="fx-mono">transfer</text>
<rect x="200" y="90" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="108" text-anchor="middle" class="fx-t">R+W ×2</text>
<text x="360" y="108" text-anchor="middle" class="fx-t-sm">—</text><text x="470" y="108" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="108" text-anchor="middle" class="fx-t-sm">Transfer</text>
<text x="20" y="144" class="fx-mono">approve</text>
<text x="250" y="144" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="310" y="126" width="100" height="28" rx="4" class="fx-area-hl"/><text x="360" y="144" text-anchor="middle" class="fx-t">W</text>
<text x="470" y="144" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="144" text-anchor="middle" class="fx-t-sm">Approval</text>
<text x="20" y="180" class="fx-mono">transferFrom</text>
<rect x="200" y="162" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="180" text-anchor="middle" class="fx-t">R+W ×2</text>
<rect x="310" y="162" width="100" height="28" rx="4" class="fx-area-hl"/><text x="360" y="180" text-anchor="middle" class="fx-t">R+W</text>
<text x="470" y="180" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="180" text-anchor="middle" class="fx-t-sm">Transfer</text>
<text x="20" y="216" class="fx-mono">3 getters (view)</text>
<rect x="200" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="250" y="216" text-anchor="middle" class="fx-t">R</text>
<rect x="310" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="360" y="216" text-anchor="middle" class="fx-t">R</text>
<rect x="420" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="470" y="216" text-anchor="middle" class="fx-t">R</text>
<text x="600" y="216" text-anchor="middle" class="fx-t-sm">—</text>
<text x="20" y="252" class="fx-t-sm">name, symbol, decimals are constants in the bytecode: no slot, no storage read</text>
</svg>
<figcaption>Figure 1 · HarborToken's code map. Blue cells write storage, gray cells only read. Only one function ever touches slot 2 (the constructor), which is why the supply can never change after deployment — the fixed supply is visible in this table before you read a single line of code.</figcaption>
</figure>

Every state-changing function follows the same three beats, in the same order:

1. **Check.** Who is calling (`msg.sender`)? Is the receiver a real address? Is there enough balance, enough allowance? If not, stop with a custom error that says why.
2. **Update.** Subtract from one row, add to another (or write an allowance).
3. **Announce.** Emit `Transfer` or `Approval`, so wallets and indexers learn what happened.

Remi's plan has three steps. First, write the contract from an empty file, so that nothing in it is magic. Second, test it with Foundry — unit tests for each behavior, a fuzz test for random amounts, an invariant for the rule that rows always add up to the supply. Third, compare it with OpenZeppelin's `ERC20` and decide which one ships.

> [!REMI] HBR is born (on a laptop)
> On a local `anvil` chain, Remi deploys the finished contract with `constructor(Remi)`. The constructor runs exactly once: it writes two storage slots — slot 2 (`totalSupply`) and Remi's balance slot `0xc6626a79…bf809428` — each to \(10^{26}\), and emits `Transfer(0x0 → Remi, 100,000,000 HBR)`. Running that init code costs 47,068 gas; storing the 1,313 bytes of runtime code costs \(1{,}313 \times 200 = 262{,}600\) more. The whole deployment transaction: 392,840 gas.

> [!THINK] The constructor computes `100_000_000 * 10 ** 18`. Could that overflow a `uint256`?
> Predict before you open the answer.
> ---
> Not even close. \(\log_2 10^{26} \approx 86.4\), so HBR's whole supply needs 87 bits out of 256. You could multiply the supply by \(2^{169}\) (about \(10^{51}\)) before a `uint256` ran out. And if it ever did overflow, Solidity 0.8's checked arithmetic would revert the deployment with `Panic(0x11)` rather than wrap around ([[solidity-basics]]).

We'll take it in six parts:

- ① State, events, errors and the constructor
- ② `transfer`: check, update, announce
- ③ `approve` and `transferFrom`
- ④ The same token in ten lines with OpenZeppelin
- ⑤ Testing it with Foundry
- ⑥ Design notes: what Remi keeps, what Remi drops

## @mechanics

### ① State, events, errors and the constructor

The file `src/HarborToken.sol` starts with the two lines every contract in this course starts with, `// SPDX-License-Identifier: MIT` and `pragma solidity ^0.8.28;`. The contract follows in three parts; put together, they compile with solc 0.8.37.

```solidity
// fragment 1 of 3 — src/HarborToken.sol, after SPDX + pragma
/// @title HarborToken (HBR), written from scratch
/// @notice A complete ERC-20 with a fixed supply of 100,000,000 HBR.
contract HarborToken {
    string public constant name = "Harbor";
    string public constant symbol = "HBR";
    uint8 public constant decimals = 18;

    mapping(address => uint256) public balanceOf;        // slot 0
    mapping(address => mapping(address => uint256))
        public allowance;                                // slot 1
    uint256 public totalSupply;                          // slot 2

    event Transfer(address indexed from, address indexed to,
        uint256 value);
    event Approval(address indexed owner, address indexed spender,
        uint256 value);

    // ERC-6093 errors: the same selectors OpenZeppelin uses
    error ERC20InsufficientBalance(address sender, uint256 balance,
        uint256 needed);
    error ERC20InsufficientAllowance(address spender,
        uint256 allowance, uint256 needed);
    error ERC20InvalidReceiver(address receiver);
    error ERC20InvalidSpender(address spender);

    constructor(address holder) {
        if (holder == address(0)) revert ERC20InvalidReceiver(holder);
        uint256 supply = 100_000_000 * 10 ** decimals;   // 10^26
        totalSupply = supply;
        balanceOf[holder] = supply;
        emit Transfer(address(0), holder, supply);
    }
```

Read it top to bottom. The three `constant`s are copied into the bytecode wherever they are used, so they occupy no storage and cost a few gas to read instead of 2,100 for a cold storage slot. Marking the mappings `public` makes the compiler generate `balanceOf(address)` and `allowance(address,address)` getters with exactly the ERC-20 selectors, so the interface is satisfied without writing those functions. The storage order is deliberate: `balanceOf` in slot 0, `allowance` in slot 1, `totalSupply` in slot 2 — the same order OpenZeppelin uses, so tools and lessons such as [[storage-layout]] find Sam's balance at the same slot, `0x144221af…5fcb061e`, in either version.

The errors reuse the ERC-6093 names on purpose. A custom error's selector is the Keccak-256 of its signature, so `ERC20InsufficientBalance(address,uint256,uint256)` is `0xe450d38c` here and in every OpenZeppelin token; wallets and explorers that know the standard can explain HBR's reverts in words.

The constructor mints the whole supply once:

$$
S = 10^{8} \times 10^{18} = 10^{26}
$$

where \(10^{8}\) is 100,000,000 whole HBR, \(10^{18}\) converts HBR to base units (18 decimals, [[erc20]]) and \(S\) is what `totalSupply` stores: the 32-byte word `0x…52b7d2dcc80cd2e4000000`. It then writes the same number into the holder's row and emits a `Transfer` from the zero address, which is how explorers recognize a mint. Watch those writes — and every later one — happen in the course EVM, running this exact contract:

::demo[build-erc20-storage]

### ② `transfer`: check, update, announce

```solidity
// fragment 2 of 3 — moving tokens
    /// @notice Move `value` base units from the caller to `to`.
    function transfer(address to, uint256 value)
        external returns (bool)
    {
        _move(msg.sender, to, value);
        return true;
    }

    function _move(address from, address to, uint256 value) internal {
        if (to == address(0)) revert ERC20InvalidReceiver(to);
        uint256 bal = balanceOf[from];
        if (bal < value)
            revert ERC20InsufficientBalance(from, bal, value);
        unchecked {
            balanceOf[from] = bal - value;   // safe: bal >= value
            balanceOf[to] += value;          // safe: sum <= supply
        }
        emit Transfer(from, to, value);
    }
```

`transfer` passes `msg.sender` as the `from` row, which is the entire access-control story of ERC-20: you can only spend from your own row. The internal `_move` is shared with `transferFrom` so the checks live in one place.

The `unchecked` block is the one place where Remi switches off Solidity 0.8's overflow checks, and each line carries its proof. The subtraction cannot underflow because the line above reverted when `bal < value`. The addition cannot overflow because the recipient's balance plus `value` is at most the sum of all balances, which equals \(S = 10^{26}\), far below \(2^{256}\). Skipping the two checks saves 213 gas per transfer (29,754 instead of 29,967 execution gas, measured by running both versions in the course EVM) and 110 bytes of code. **`unchecked` is safe only where you can write the proof in a comment.**

A transfer to yourself works (subtract, then add back). A transfer of 0 works and emits an event, as EIP-20 requires. A transfer to the zero address reverts, because tokens sent there would be lost while `totalSupply` still counted them.

> [!EXAMPLE] What Remi's first transfer to Sam costs
> Remi sends Sam 2,500 HBR. The calldata is 68 bytes: 31 non-zero and 37 zero, so \(31 \times 16 + 37 \times 4 = 644\) gas on top of the 21,000 base. Execution, measured step by step in the course EVM, is 29,754 gas. Where it goes:
> $$
> \begin{aligned}
> g &= 21{,}000 + 644 + \underbrace{2 \times 2{,}100}_{\text{cold reads}} + \underbrace{2{,}900}_{\text{Remi's row}} \\
> &\quad + \underbrace{20{,}000}_{\text{Sam's new row}} + \underbrace{1{,}756}_{\text{LOG3}} + \underbrace{126}_{\text{hashes}} + \underbrace{772}_{\text{the rest}} = 51{,}398
> \end{aligned}
> $$
> Here the cold reads are the first `SLOAD` of each balance slot, 2,900 rewrites a non-zero slot, 20,000 fills an empty one, LOG3 is \(375 + 3 \times 375 + 8 \times 32\) ([[events-logs]]) and "the rest" is stack, memory and jumps. A second 2,500 HBR transfer to Sam finds the slot already non-zero: \(51{,}398 - 20{,}000 + 2{,}900 = 34{,}298\) gas. **The first token a player ever receives costs the most to deliver.**

### ③ `approve` and `transferFrom`

```solidity
// fragment 3 of 3 — allowances
    /// @notice Let `spender` move up to `value` of your HBR.
    function approve(address spender, uint256 value)
        external returns (bool)
    {
        if (spender == address(0)) revert ERC20InvalidSpender(spender);
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    /// @notice Move `value` from `from` to `to`, using your allowance.
    function transferFrom(address from, address to, uint256 value)
        external returns (bool)
    {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {          // max = unlimited
            if (allowed < value) revert ERC20InsufficientAllowance(
                msg.sender, allowed, value);
            unchecked { allowance[from][msg.sender] = allowed - value; }
        }
        _move(from, to, value);
        return true;
    }
}
```

Note the order of the keys: `allowance[owner][spender]`. In `approve` the owner is the caller; in `transferFrom` the *spender* is the caller and the owner is the `from` argument. Swap them and the contract still compiles, still looks plausible — and gives every approval to the wrong party. It is one of the mutants in the demo below.

The allowance update is simple arithmetic with one special case:

$$
A' = A - v \quad \text{unless } A = 2^{256} - 1
$$

where \(A\) is `allowance[from][msg.sender]` before the call, \(v\) the amount moved and \(A'\) the allowance after. The maximum value means "unlimited" and is never written back, which saves a storage write on every pull (OpenZeppelin does the same).

> [!EXAMPLE] Sam, the shop and three calls
> Remi sends Sam 2,500 HBR. Sam calls `approve(shop, 1,250 HBR)`: one empty slot filled, 46,181 gas in total. When Sam buys a season pass, the shop calls `transferFrom(Sam, shop, 1,000 HBR)`: \(A' = 1{,}250 - 1{,}000 = 250\) HBR, 57,257 gas (the shop's balance slot is new, so it pays the 20,000 again). A second pull of 300 HBR reverts with `ERC20InsufficientAllowance(shop, 250e18, 300e18)` after using only 2,913 execution gas.

### ④ The same token in ten lines with OpenZeppelin

Everything above is what OpenZeppelin's `ERC20` already contains, written and audited once and used by thousands of tokens. The production version of HBR's first release is this — a complete file that compiles:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title HarborToken (HBR) on OpenZeppelin's audited ERC20
/// @notice Fixed supply: 100,000,000 HBR minted once, to `holder`.
contract HarborToken is ERC20 {
    constructor(address holder) ERC20("Harbor", "HBR") {
        _mint(holder, 100_000_000 * 10 ** decimals());
    }
}
```

`ERC20` is not a library called at runtime: inheritance copies its code into `HarborToken` at compile time, so the deployed contract depends on nothing else on-chain. In a Foundry project the import resolves to `lib/openzeppelin-contracts/contracts/…` after `forge install OpenZeppelin/openzeppelin-contracts@v5.6.1` and a one-line remapping ([[dev-toolchain]]).

How the two versions compare, all measured on the compiled bytecode (solc 0.8.37, optimizer 200 runs) in the course EVM:

| | From scratch | OpenZeppelin v5 |
|---|---|---|
| Runtime code | 1,313 bytes | 1,764 bytes |
| Deployment gas | 392,840 | 546,958 |
| First transfer to a new holder | 51,398 | 51,625 |
| `approve` | 46,181 | 46,378 |
| `name` / `symbol` | constants in code | strings in slots 3 and 4 |
| Extra checks | receiver, spender | also sender and approver not zero |
| Hooks for extensions | none | one internal `_update` for mint, burn and transfer |

The OpenZeppelin version costs about 227 gas more per transfer and about 154,000 more to deploy (the last few dozen gas of any deployment figure depend on the metadata hash at the end of the bytecode, which changes with file names and comments), mostly for storing the name and symbol and for the extra zero-address checks. In return it brings the `_update` hook that every extension in [[token-features]] plugs into, years of audits and a shared understanding: an auditor who sees `is ERC20` knows exactly what the base does and reads only your additions. **Write it once by hand to understand it; ship the audited version.**

HBR's supply is fixed because there is no `_mint` outside the constructor. The alternative Remi rejects looks like this:

```solidity
// fragment: the mintable variant Remi does not ship
contract MintableHBR is ERC20, Ownable {
    constructor() ERC20("Harbor", "HBR") Ownable(msg.sender) {}

    function mint(address to, uint256 v) external onlyOwner {
        _mint(to, v);   // no cap: the supply is whatever the owner says
    }
}
```

With that `mint`, "100,000,000 HBR" is a promise backed only by whoever holds the owner key. [[supply-emissions]] builds HBR's whole schedule on the supply being fixed, and [[token-features]] shows how to add a mint role that a hard cap still bounds.

### ⑤ Testing it with Foundry

The test file lives in `test/HarborToken.t.sol` ([[testing]] explains `setUp`, `vm.prank` and `vm.expectRevert`):

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {HarborToken} from "../src/HarborToken.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Errors} from
    "@openzeppelin/contracts/interfaces/draft-IERC6093.sol";

contract HarborTokenTest is Test {
    HarborToken hbr;
    address remi = makeAddr("remi");
    address sam = makeAddr("sam");
    address shop = makeAddr("shop");
    uint256 constant SUPPLY = 100_000_000e18;

    function setUp() public { hbr = new HarborToken(remi); }

    function test_InitialSupply() public view {
        assertEq(hbr.totalSupply(), SUPPLY);
        assertEq(hbr.balanceOf(remi), SUPPLY);
    }

    function test_Transfer() public {
        vm.expectEmit(true, true, false, true);
        emit IERC20.Transfer(remi, sam, 2_500e18);
        vm.prank(remi);
        hbr.transfer(sam, 2_500e18);
        assertEq(hbr.balanceOf(sam), 2_500e18);
        assertEq(hbr.balanceOf(remi), SUPPLY - 2_500e18);
    }

    function test_RevertWhen_BalanceTooLow() public {
        vm.prank(sam);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InsufficientBalance.selector, sam, 0, 1));
        hbr.transfer(remi, 1);
    }
    // … the tests below go here, then the closing brace
}
```

```solidity
// fragment: allowances, the zero address and a fuzz test
    function test_ApproveAndTransferFrom() public {
        vm.prank(remi);
        hbr.transfer(sam, 2_500e18);
        vm.prank(sam);
        hbr.approve(shop, 1_250e18);
        vm.prank(shop);
        hbr.transferFrom(sam, shop, 1_000e18);
        assertEq(hbr.allowance(sam, shop), 250e18);
        assertEq(hbr.balanceOf(shop), 1_000e18);
    }

    function test_RevertWhen_AllowanceTooLow() public {
        vm.prank(sam);
        hbr.approve(shop, 1_250e18);
        vm.prank(shop);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InsufficientAllowance.selector,
            shop, 1_250e18, 1_251e18));
        hbr.transferFrom(sam, shop, 1_251e18);
    }

    function test_RevertWhen_ToZeroAddress() public {
        vm.prank(remi);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InvalidReceiver.selector, address(0)));
        hbr.transfer(address(0), 1);
    }

    function testFuzz_Transfer(uint256 amount) public {
        amount = bound(amount, 0, SUPPLY);
        vm.prank(remi);
        hbr.transfer(sam, amount);
        assertEq(hbr.balanceOf(sam), amount);
        assertEq(hbr.balanceOf(remi) + hbr.balanceOf(sam), SUPPLY);
    }
```

The tests name events and errors through OpenZeppelin's interfaces (`IERC20`, `IERC20Errors`) rather than through `HarborToken`, because Solidity does not let `HarborToken.Transfer` reach an event the OpenZeppelin version only inherits. The selectors and topics are identical, so the same file tests the hand-written version and the one Remi ships.

Unit tests pin down behaviors one at a time; the fuzz test replaces "2,500 HBR" with 256 random amounts, and `bound` folds each random `uint256` into the range \([0, S]\) while mapping the extreme inputs to the edges of the range. The last layer is an invariant: a property that must hold after *any* sequence of calls. Foundry calls random functions on a *handler* contract and checks the property after every call:

```solidity
// fragment: test/HarborInvariants.t.sol — the supply invariant
contract Handler is Test {
    HarborToken public hbr;
    address[3] public actors;

    constructor() {
        actors = [address(this), makeAddr("sam"), makeAddr("shop")];
        hbr = new HarborToken(address(this));
    }

    /// Random but valid transfers between the three actors
    function transfer(uint256 i, uint256 j, uint256 amt) external {
        address from = actors[i % 3];
        amt = bound(amt, 0, hbr.balanceOf(from));
        vm.prank(from);
        hbr.transfer(actors[j % 3], amt);
    }

    function sumOfBalances() external view returns (uint256 s) {
        for (uint256 k; k < 3; k++) s += hbr.balanceOf(actors[k]);
    }
}

contract HarborInvariants is Test {
    Handler handler;

    function setUp() public {
        handler = new Handler();
        targetContract(address(handler));
    }

    function invariant_BalancesSumToSupply() public view {
        assertEq(handler.sumOfBalances(), handler.hbr().totalSupply());
    }
}
```

The property it checks is the conservation law from [[erc20]], restricted to the handler's three actors (nobody else can ever hold HBR in this test):

$$
\sum_{a \in \{\text{holder},\, \text{Sam},\, \text{shop}\}} \mathrm{bal}(a) = S = 10^{26}
$$

where \(\mathrm{bal}(a)\) is read with `balanceOf` after every call and \(S\) with `totalSupply`. Run everything from the project folder:

```bash
forge build
forge test
forge test --match-test testFuzz -vvv
forge test --gas-report
```

By default Foundry runs each fuzz test 256 times and each invariant 256 runs of 500 calls. A green run prints one `[PASS]` line per test and ends `Suite result: ok`. Green is not the same as correct, though: tests only check what you thought to ask. The honest way to judge a test suite is to break the code on purpose and see which tests notice. The demo under this lesson does exactly that with five one-line mutants of the real contract:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Which kind of test catches which one-line bug">
<text x="20" y="28" class="fx-t-b">one-line bug (mutant)</text>
<text x="335" y="28" text-anchor="middle" class="fx-t-b">unit tests</text>
<text x="465" y="28" text-anchor="middle" class="fx-t-b">fuzz test</text>
<text x="595" y="28" text-anchor="middle" class="fx-t-b">invariant</text>
<text x="20" y="64" class="fx-t">forgot the debit</text>
<rect x="275" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="64" text-anchor="middle" class="fx-t-ok">caught</text>
<rect x="405" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="465" y="64" text-anchor="middle" class="fx-t-ok">caught</text>
<rect x="535" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="595" y="64" text-anchor="middle" class="fx-t-ok">caught</text>
<text x="20" y="102" class="fx-t">allowance never shrinks</text>
<rect x="275" y="84" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="102" text-anchor="middle" class="fx-t-ok">caught</text>
<rect x="405" y="84" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="102" text-anchor="middle" class="fx-t-bad">passes</text>
<rect x="535" y="84" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="102" text-anchor="middle" class="fx-t-bad">passes</text>
<text x="20" y="140" class="fx-t">off by one: bal &lt;= value</text>
<rect x="275" y="122" width="120" height="28" rx="4" class="fx-area-bad"/><text x="335" y="140" text-anchor="middle" class="fx-t-bad">passes</text>
<rect x="405" y="122" width="120" height="28" rx="4" class="fx-area-ok"/><text x="465" y="140" text-anchor="middle" class="fx-t-ok">caught at S</text>
<rect x="535" y="122" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="140" text-anchor="middle" class="fx-t-bad">passes</text>
<text x="20" y="178" class="fx-t">no zero-address check</text>
<rect x="275" y="160" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="178" text-anchor="middle" class="fx-t-ok">caught</text>
<rect x="405" y="160" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="178" text-anchor="middle" class="fx-t-bad">passes</text>
<rect x="535" y="160" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="178" text-anchor="middle" class="fx-t-bad">passes</text>
<text x="20" y="216" class="fx-t">approve keys swapped</text>
<rect x="275" y="198" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="216" text-anchor="middle" class="fx-t-ok">caught</text>
<rect x="405" y="198" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="216" text-anchor="middle" class="fx-t-bad">passes</text>
<rect x="535" y="198" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="216" text-anchor="middle" class="fx-t-bad">passes</text>
<text x="20" y="244" class="fx-t-sm">measured by running each mutant's compiled bytecode through the lesson's tests in the course EVM</text>
</svg>
<figcaption>Figure 2 · No single layer catches everything. The off-by-one bug slips past every unit test and fails only when the fuzzer tries to send the entire balance (amount \(= S\)); in the invariant run it merely makes some calls revert, which Foundry ignores by default. Only "forgot the debit" — money from nowhere — trips all three.</figcaption>
</figure>

> [!WARN] Reverts are not failures — unless you say so
> In the off-by-one mutant, 142 of the demo's 512 invariant calls revert (every attempt to send a whole balance), yet the invariant passes, because a reverted call changes nothing and Foundry's `fail_on_revert` is off by default. A handler that bounds its inputs to *valid* calls, as this one does, can turn it on: then any revert means the token refused something it should have allowed.

### ⑥ Design notes: what Remi keeps, what Remi drops

Remi ships the OpenZeppelin version and keeps the from-scratch file in the repository as documentation. The decisions, and why:

- **Fixed supply, no owner.** No `mint`, no `Ownable`, no proxy. Nobody — including Remi — can change the rules or the supply after deployment ([[deploy-upgrade]] made the same call for HBR's code).
- **Standard errors.** ERC-6093 names, so every wallet decodes HBR's failures.
- **No fees, hooks or rebasing.** Every pool, lending market and wallet assumes the plain behavior; anything else breaks them ([[erc20]]).
- **18 decimals.** Like ETH and most tokens, so price math has no surprises.
- **Tests that fail on purpose.** Mutants, fuzzing and the supply invariant go into continuous integration, not just a one-off run.

What is missing is deliberate too: no permit for gasless approvals, no voting checkpoints for the future DAO, no way to burn. Those are real features with real risks, and they get their own lesson before anything is deployed. The real deployment cost of the final contract, on Base and on Ethereum, comes in [[deploy-token]].

## @analogy
Writing HBR by hand before using OpenZeppelin is like making pasta from flour and eggs once before buying it fresh from a good shop. The homemade batch teaches you what the dough really is: three ingredients (the state variables), a technique that always goes in the same order (check, update, announce), and a few classic failures — too wet, too thin, torn sheets (the mutants). After that, the shop's pasta is no longer a mystery. You can read its label, see that it adds an egg yolk and a pinch of salt (the extra zero-address checks, the stored name), and judge whether that is worth the price (227 gas per transfer).

Testing is the tasting. Unit tests taste one plate at a time: is this dish right? Fuzzing serves 256 random portion sizes and notices that the machine jams only on the biggest one. The invariant weighs the whole kitchen after every order and checks that flour in equals pasta out.

The analogy breaks in two places. A bad pasta dinner is forgotten by morning; a deployed token cannot be recooked — its code is permanent, and a bug holds real money hostage. And the shop's pasta here is free, audited and used by thousands of kitchens: in software, the "bought" version is usually the *safer* one, not a compromise.

## @misconceptions
- **“OpenZeppelin's ERC20 is a contract my token calls at runtime.”** — Inheritance copies the code into your contract at compile time. The deployed HBR is self-contained and calls nothing else.
- **“`unchecked` makes code unsafe.”** — It removes checks the compiler would add. It is safe exactly where a preceding check or an invariant proves the bound, as with `bal - value` after `bal < value` reverted.
- **“If `forge test` is green, the token is correct.”** — Tests only check what you asked. The off-by-one mutant passes all six unit tests; only the fuzzer's edge value exposes it.
- **“The constructor can be called again to mint more.”** — Constructor code lives only in the init code, runs once during deployment and is not part of the runtime code at all.
- **“A fixed supply needs a special keyword.”** — It is simply the absence of any code path that writes `totalSupply` after deployment — visible at a glance in the code map.

## @takeaways
- An ERC-20 is three state variables (balances, allowances, total), two events, a few errors and five functions that follow check → update → announce.
- The constructor mints \(S = 10^{26}\) once; with no other write to `totalSupply`, the supply is fixed.
- A first transfer to a new holder costs 51,398 gas and a repeat one 34,298: filling an empty slot (20,000) dominates.
- OpenZeppelin's version costs a little more gas but brings audits, the `_update` hook and a shared vocabulary; write it by hand once, ship the audited one.
- Unit tests, fuzzing and invariants catch different bugs; break the code on purpose to learn what your suite really checks.

## @quiz
1. Why is `balanceOf[from] = bal - value;` safe inside `unchecked`?
   - [ ] Because Solidity never checks subtraction on mappings
   - [ ] Because `value` is always smaller than `2^255`
   - [x] Because the line before it reverted whenever `bal < value`
   - [ ] Because `unchecked` makes a failed subtraction revert instead of wrap
   > The proof is the check just above: past it, `bal >= value` holds, so the subtraction cannot underflow. `unchecked` itself makes arithmetic wrap silently — it is only safe where such a proof exists.
2. The constructor runs with `holder = Remi`. Which storage slots does it write?
   - [x] Slot 2 and \(\text{keccak256}(\text{pad}(\text{Remi}) \,\|\, \text{pad}(0))\)
   - [ ] Slot 0 and slot 2
   - [ ] Slots 0, 1 and 2, plus one slot each for name, symbol and decimals
   - [ ] Only slot 2; balances are computed from events
   > `totalSupply` sits at slot 2; a mapping's slot 0 itself stays empty and each key gets a hashed slot. The name, symbol and decimals are constants in the bytecode, so they use no storage in the from-scratch version.
3. A mutant forgets to decrease the allowance in `transferFrom`. Which of the lesson's tests fails?
   - [ ] The supply invariant
   - [ ] The fuzz test on `transfer`
   - [ ] `test_RevertWhen_AllowanceTooLow`
   - [x] `test_ApproveAndTransferFrom`, which asserts that 250 HBR of allowance remain
   > Balances stay conserved, so the invariant and the fuzz test pass. Only a test that checks the allowance after a pull notices that it is still 1,250 HBR.
4. A mutant writes `if (bal <= value) revert …`. What does the fuzz test report?
   - [x] A failure when the bounded amount equals Remi's whole balance, \(S\)
   - [ ] A failure on the very first random amount
   - [ ] Nothing: fuzzing only finds overflows
   - [ ] A failure only when the amount is 0
   > Remi holds \(S\), so every amount below \(S\) still works. `bound` maps the extreme random inputs to the edges of \([0, S]\), and at amount \(= S\) the mutant wrongly reverts. Unit tests with 2,500 HBR never touch that edge.
5. Remi's first 2,500 HBR transfer to Sam costs 51,398 gas; the second identical one costs 34,298. Why?
   - [ ] The second transfer skips the signature check
   - [ ] Base discounts repeated calldata
   - [x] The first fills Sam's empty balance slot (20,000 gas); the second only rewrites a non-zero slot (2,900)
   - [ ] The LOG3 event is only charged once per recipient
   > Storage pricing (EIP-2200/2929) charges 20,000 to turn a zero slot non-zero and 2,900 to change a non-zero one: \(51{,}398 - 20{,}000 + 2{,}900 = 34{,}298\).
6. Which statement about the OpenZeppelin version compared with the from-scratch one is true?
   - [ ] It is cheaper to deploy because the code is shared on-chain
   - [x] It stores name and symbol in slots 3 and 4 and costs about 154,000 more gas to deploy, in exchange for audited code and the `_update` hook
   - [ ] It uses different error selectors, so wallets cannot decode HBR's reverts
   - [ ] It adds a `mint` function that the owner can call later
   > OpenZeppelin's code is copied into HBR, not shared, so the bigger bytecode and stored strings cost more at deployment (546,958 vs 392,840 gas). The selectors are identical because both use ERC-6093 names, and plain `ERC20` has no public `mint`.

## @further
- [OpenZeppelin Contracts 5.x: ERC-20](https://docs.openzeppelin.com/contracts/5.x/erc20) — the base contract HBR ships on, and how to extend it.
- [OpenZeppelin ERC20.sol source (GitHub)](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/contracts/token/ERC20/ERC20.sol) — read the real `_update`, `_spendAllowance` and errors next to Remi's version.
- [Foundry Book: writing tests](https://getfoundry.sh/) — `setUp`, cheatcodes, fuzzing, invariants and gas reports.
- [EIP-20: Token Standard](https://eips.ethereum.org/EIPS/eip-20) — the rules the from-scratch version implements line by line.
- [Solidity docs: checked and unchecked arithmetic](https://docs.soliditylang.org/) — when the compiler inserts overflow checks and when `unchecked` is appropriate.

## @next
HBR works, but it is bare: approving still costs Sam a transaction and ETH for gas, the future DAO has no vote counts to read, and nobody can burn a token. [[token-features]] adds permit, votes and a capped mint role — and shows which "features" in other tokens are really traps.
