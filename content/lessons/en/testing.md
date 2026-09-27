---
id: testing
prereqs: dev-toolchain, solidity-advanced
demo: testing
---

# Testing Contracts: Unit Tests, Fuzzing & Invariants

## @hook
“It compiles, and it worked when I clicked buy” is not evidence. Tests are, and the strongest tests are the ones where a machine chooses the inputs. This lesson writes HarborPass's unit tests, then lets a fuzzer find, in milliseconds, a token bug that eight hand-written tests walk straight past.

## @bridge
[[dev-toolchain]] set up Foundry, and `forge test` ran four passing tests without explaining them. [[solidity-advanced]] gave us HarborPass v2 to test. This lesson opens that test file, then goes further: fuzz tests with random inputs, invariant tests with random sequences of calls, and the tools beyond them. It builds Idea ① — state: an **invariant** is a sentence about the state that every transition must keep true — and Idea ④ — incentives: attackers search your code for inputs you never tried, so you had better search first.

## @intuition
A test is three moves: **arrange** a situation, **act** on the contract, **assert** what must be true afterwards. “Given a fresh HarborPass, when Sam sends 0.01 ETH to `buy()`, then Sam holds a pass and the contract holds 0.01 ETH.” Foundry lets you write this in Solidity, so the test calls the contract exactly as the chain would.

The kind of test depends on who picks the situation.

- A **unit test** checks examples *you* chose: Sam buys, Mallory is refused, the sale closes after 30 days. Fast, precise, and blind to everything you did not think of.
- A **fuzz test** checks a property over inputs a *machine* chooses: “for any amount other than the price, `buy()` reverts”, tried with hundreds of amounts.
- An **invariant test** checks a rule after random *sequences* of calls: “the contract's ETH always equals what buyers paid minus what the owner withdrew”, whatever happened before.

<figure>
<svg viewBox="0 0 660 270" role="img" aria-label="The testing pyramid: many unit tests at the base, then fuzz, invariant and fork tests, and a few formal proofs at the top">
<polygon points="330,14 630,250 30,250" class="fx-box2"/>
<line x1="276" y1="56" x2="384" y2="56" class="fx-line-muted"/>
<line x1="222" y1="98" x2="438" y2="98" class="fx-line-muted"/>
<line x1="168" y1="140" x2="492" y2="140" class="fx-line-muted"/>
<line x1="114" y1="182" x2="546" y2="182" class="fx-line-muted"/>
<text x="330" y="46" text-anchor="middle" class="fx-t-sm">formal</text>
<text x="330" y="84" text-anchor="middle" class="fx-t-b">fork tests</text>
<text x="330" y="126" text-anchor="middle" class="fx-t-b">invariant tests</text>
<text x="330" y="168" text-anchor="middle" class="fx-t-b">fuzz tests</text>
<text x="330" y="222" text-anchor="middle" class="fx-t-b">unit tests</text>
<text x="330" y="240" text-anchor="middle" class="fx-t-sm">test_Buy · test_RevertWhen_SaleClosed · …</text>
<text x="20" y="30" class="fx-t-sm">few, slow,</text><text x="20" y="46" class="fx-t-sm">prove more</text>
<text x="560" y="214" class="fx-t-sm">many, fast,</text><text x="560" y="230" class="fx-t-sm">check examples</text>
</svg>
<figcaption>Figure 1 · The testing pyramid. The base is many quick unit tests; each layer up covers more behavior per test but costs more to write and run. Formal tools at the top try to prove a property for every input, not just the ones tried.</figcaption>
</figure>

Why is the machine better at picking inputs? Because bugs hide where people do not look: at the edges (zero, the maximum, exactly the balance), in unusual combinations (sending tokens to yourself), and in long sequences (the tenth call after a withdrawal). A fuzzer is a tireless, slightly mad tester that tries all of these, and when it finds a failure it **shrinks** it: it removes calls and lowers numbers until the failure is as small as it can be, so you get one clear line instead of a haystack.

> [!REMI] The bug Remi's tests missed
> Before writing HBR ([[build-erc20]]), Remi sketches the transfer logic and writes eight unit tests: Remi pays Sam, Sam pays Mallory, a transfer larger than the balance is refused. All pass. Then Remi adds one invariant, “the balances add up to the total supply”, and runs the fuzzer. It fails at once and shrinks the failure to a single call: Sam transfers **1 wei to Sam**, and the total supply grows by 1 wei. None of the eight tests ever had a sender equal to its receiver.

> [!THINK] A property fails only when the amount is exactly Sam's balance of 1,000 HBR (\(10^{21}\) wei). A fuzzer tries 256 amounts drawn uniformly between 0 and that balance. Will it find the bug?
> Predict before you open the answer.
> ---
> Almost certainly not: each try hits with probability \(1/(10^{21}+1)\), so 256 tries succeed with probability about \(2.6 \times 10^{-19}\). Real fuzzers find it anyway, because they do not sample uniformly: they favor edge values and numbers seen in the contract, and forge-std's `bound()` maps extreme inputs onto the edges of the range. Try both strategies in the demo in ④.

We'll take it in six parts:

- ① Unit tests with forge-std
- ② Fuzz tests: letting the machine choose inputs
- ③ Invariant tests: handlers and ghost variables
- ④ A bug only a fuzzer finds
- ⑤ Beyond fuzzing: forks, coverage, gas, symbolic and mutation testing
- ⑥ Design notes: a test plan for Harbor

## @mechanics

### ① Unit tests with forge-std

A Foundry test is a contract whose name ends in `Test` by convention, which inherits `Test` from **forge-std**, the standard library installed with `forge init`. `setUp()` runs before every test, and every function whose name starts with `test` is a test. Inside, **cheatcodes** on the `vm` object bend the test chain's rules: `vm.prank(sam)` makes the *next* call come from Sam, `vm.deal(sam, 1 ether)` sets Sam's balance, `vm.warp(t)` moves the block time, `vm.expectRevert(…)` says the next call must revert with that error, and `vm.expectEmit` says it must emit a given event. `makeAddr("sam")` turns a label into a deterministic address.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract HarborPassTest is Test {
    HarborPass pass;
    address remi = makeAddr("remi");
    address sam = makeAddr("sam");

    function setUp() public {
        vm.prank(remi);
        pass = new HarborPass();          // remi becomes the owner
        vm.deal(sam, 1 ether);
    }

    function test_Buy() public {
        vm.expectEmit(true, false, false, true);
        emit HarborPass.PassBought(sam, 1);
        vm.prank(sam);
        pass.buy{value: 0.01 ether}();
        assertTrue(pass.hasPass(sam));
        assertEq(address(pass).balance, 0.01 ether);
    }

    function test_RevertWhen_SaleClosed() public {
        vm.warp(block.timestamp + 30 days);
        vm.expectRevert(HarborPass.SaleClosed.selector);
        vm.prank(sam);
        pass.buy{value: 0.01 ether}();
    }

    function test_RevertWhen_NotOwner() public {
        vm.expectRevert(abi.encodeWithSelector(
            Ownable.OwnableUnauthorizedAccount.selector, sam));
        vm.prank(sam);
        pass.withdraw();
    }
}
```

Read `test_Buy` in the arrange-act-assert rhythm: `setUp` arranged a fresh contract owned by Remi and gave Sam 1 ETH; the test declares the event it expects (the first `true` checks the indexed buyer, the last `true` the data), acts as Sam, and asserts two facts about the new state. The revert tests use the custom errors from [[solidity-advanced]]: `SaleClosed.selector` is the 4-byte error id, and for an error with arguments the test encodes the full expected revert data, so a revert for the *wrong* reason fails the test. Since Foundry 1.0, the old `testFail…` naming style is gone; expected failures are always written with `vm.expectRevert`.

`forge test` runs everything; `-vvvv` prints a full call trace for failing tests, and `--match-test test_Buy` runs one.

### ② Fuzz tests: letting the machine choose inputs

Give a test function parameters and Foundry turns it into a **fuzz test**: it calls the function many times (256 by default, set by `runs` under `[fuzz]` in `foundry.toml`), each time with generated arguments.

```solidity
// fragment: inside HarborPassTest — any wrong amount must revert
function testFuzz_RejectsWrongPrice(uint256 amount) public {
    amount = bound(amount, 0, 1 ether);     // Sam only has 1 ETH
    vm.assume(amount != 0.01 ether);        // the one right answer
    vm.expectRevert(abi.encodeWithSelector(
        HarborPass.WrongPrice.selector, amount, 0.01 ether));
    vm.prank(sam);
    pass.buy{value: amount}();
}
```

`bound(x, min, max)` folds any `uint256` into a range, and `vm.assume(condition)` discards inputs that do not fit (discard too many and the test fails, so prefer `bound`). The fuzzer does not draw inputs uniformly. It mixes random values with a **dictionary** of values collected from your contract (constants in the bytecode, values seen in storage, addresses) and with **edge values** such as 0, 1 and the type's maximum. `bound` is designed for this: an input already inside the range passes through unchanged, and the extreme inputs 0–3 and \(2^{256}-4\) … \(2^{256}-1\) land on the first four and the last four values of the range, so extreme inputs test your boundaries. When a run fails, Foundry **shrinks** the input and saves the counterexample, replaying it first on the next run.

How much does the input strategy matter? For a bug that sits in a region of \(m\) values out of \(N\) possible inputs, \(t\) independent uniform tries find it with probability:

$$
\Pr[\text{hit}] = 1 - \left(1 - \frac{m}{N}\right)^{t} \approx \frac{t\,m}{N} \quad \text{when } t\,m \ll N
$$

where \(m/N\) is the chance that one random input lands in the bug region and \(t\) is the number of runs.

> [!EXAMPLE] Why edges beat randomness
> A bug that triggers only when the amount equals the balance has \(m = 1\). Over all of `uint256`, \(N = 2^{256} \approx 1.16 \times 10^{77}\): 256 runs give \(\Pr \approx 2.2 \times 10^{-75}\). Bounded to Sam's 1,000 HBR, \(N = 10^{21} + 1\): still only \(2.6 \times 10^{-19}\). Bounded to a toy range of 1,001 values: \(1 - (1000/1001)^{256} \approx 22.6\%\). Uniform sampling fails on realistic ranges; edge values find this bug within a few dozen runs, as the demo shows.

### ③ Invariant tests: handlers and ghost variables

A fuzz test explores one call with random arguments. An **invariant test** explores random *sequences* of calls: Foundry calls functions on target contracts in random order with random arguments, and after every call checks each function whose name starts with `invariant`. It repeats this for many sequences (both the number of runs and the calls per run are configurable under `[invariant]`).

Calling HarborPass directly with random arguments wastes most calls on reverts: random senders have no ETH, random amounts are almost never the price. The standard fix is a **handler**: a small contract that exposes only meaningful actions, bounds their inputs to sensible values, and keeps **ghost variables**, test-only counters that record what the handler did, so the invariants have something to compare against.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract PassHandler is Test {
    HarborPass public pass;
    address[3] public actors;
    uint256 public ghostPaid;       // ETH the handler paid in
    uint256 public ghostWithdrawn;  // ETH the owner took out

    constructor(HarborPass p, address[3] memory a) {
        pass = p;
        actors = a;
    }

    function buy(uint256 who) external {
        address a = actors[bound(who, 0, 2)];
        if (pass.hasPass(a)) return;        // only valid calls
        vm.deal(a, 0.01 ether);
        vm.prank(a);
        pass.buy{value: 0.01 ether}();
        ghostPaid += 0.01 ether;
    }

    function withdraw() external {
        uint256 amount = address(pass).balance;
        vm.prank(pass.owner());
        pass.withdraw();
        ghostWithdrawn += amount;
    }
}
```

```solidity
// fragment: the invariant test that drives PassHandler
contract HarborPassInvariants is Test {
    HarborPass pass;
    PassHandler handler;

    function setUp() public {
        vm.prank(makeAddr("remi"));
        pass = new HarborPass();
        handler = new PassHandler(pass, [makeAddr("sam"),
            makeAddr("mallory"), makeAddr("remi")]);
        targetContract(address(handler));   // fuzz only the handler
    }

    function invariant_EthMatchesSales() public view {
        assertEq(address(pass).balance,
            handler.ghostPaid() - handler.ghostWithdrawn());
    }
}
```

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Invariant testing: the fuzzer calls the handler in random order, the handler makes valid calls to the contract and updates ghost variables, and invariants are checked after every call">
<defs><marker id="testing-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="60" width="130" height="70" rx="10" class="fx-box2"/><text x="75" y="88" text-anchor="middle" class="fx-t-b">fuzzer</text><text x="75" y="108" text-anchor="middle" class="fx-t-sm">random order,</text><text x="75" y="122" text-anchor="middle" class="fx-t-sm">random arguments</text>
<line x1="140" y1="95" x2="186" y2="95" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="190" y="40" width="190" height="110" rx="10" class="fx-hl"/><text x="285" y="64" text-anchor="middle" class="fx-t-b">handler</text><text x="202" y="86" class="fx-t-sm">bounds inputs (3 actors)</text><text x="202" y="104" class="fx-t-sm">skips invalid actions</text><text x="202" y="122" class="fx-t-sm">ghostPaid, ghostWithdrawn</text><text x="202" y="140" class="fx-t-sm">vm.prank / vm.deal</text>
<line x1="380" y1="95" x2="426" y2="95" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="430" y="60" width="120" height="70" rx="10" class="fx-ok"/><text x="490" y="92" text-anchor="middle" class="fx-t-b">HarborPass</text><text x="490" y="112" text-anchor="middle" class="fx-t-sm">real contract</text>
<line x1="490" y1="130" x2="490" y2="170" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="330" y="174" width="340" height="46" rx="10" class="fx-gold"/><text x="500" y="194" text-anchor="middle" class="fx-t-b">after every call: invariant_…()</text><text x="500" y="212" text-anchor="middle" class="fx-t-sm">balance == ghostPaid − ghostWithdrawn ?</text>
<text x="100" y="196" text-anchor="middle" class="fx-t-sm">a failure is shrunk to</text><text x="100" y="212" text-anchor="middle" class="fx-t-sm">the shortest call sequence</text>
</svg>
<figcaption>Figure 2 · Invariant testing with a handler. The fuzzer only sees the handler; the handler turns random numbers into valid actions and records what it did; the invariants compare the contract's real state with that record after every single call.</figcaption>
</figure>

For a token, the most important invariant is **conservation of supply**:

$$
\sum_{a} \text{bal}(a) = S
$$

where the sum runs over every address \(a\) that has ever held tokens, \(\text{bal}(a)\) is its balance and \(S\) is `totalSupply`. Mints raise both sides, burns lower both sides, and a transfer moves value from one term of the sum to another without changing the total. A handler tracks the holders in a ghost list so the sum can be computed. Step through a handler's random calls and watch two invariants after each one:

::demo[testing-invariant]

### ④ A bug only a fuzzer finds

Here is the sketch of HBR's transfer from the story. Read it carefully: it looks correct.

```solidity
// fragment: a first sketch of HBR's transfer, with a bug
function transfer(address to, uint256 amount) external returns (bool) {
    uint256 fromBal = balanceOf[msg.sender];
    uint256 toBal = balanceOf[to];
    if (fromBal < amount) revert InsufficientBalance();
    balanceOf[msg.sender] = fromBal - amount;
    balanceOf[to] = toBal + amount;   // stale if to == msg.sender
    emit Transfer(msg.sender, to, amount);
    return true;
}
```

The function reads both balances first, then writes both. When the sender and the receiver are different, that is fine. When they are the **same** address, the second write uses a stale copy: Sam with balance \(b\) sending \(v\) to Sam ends with \(b + v\) instead of \(b\). Every self-transfer mints \(v\) tokens out of nothing, and the supply invariant breaks by exactly \(v\): \(\sum_a \text{bal}(a) = S + v\). Remi's unit tests always used two different people, because that is what a transfer "is" in a human's head. The fuzzer has no such prejudice. With three actors, a random sender equals a random receiver one time in three, and after shrinking, the whole counterexample is `transfer(Sam → Sam, 1 wei)`. Run the fuzzer yourself:

::demo[testing]

Two lessons hide in the demo. First, the choice of actors matters: if the fuzzer draws senders and receivers from all \(2^{160}\) addresses, they never coincide, and the same bug survives hundreds of thousands of calls. Handlers use a small, fixed set of actors for exactly this reason. Second, the input strategy matters: on the property tab, an off-by-one (`require(balance > amount)` instead of `>=`) only fails when the amount equals the balance, which uniform sampling never finds and edge-biased sampling finds in a few dozen runs.

> [!WARN] A green test suite is a claim, not a proof
> Tests only check what they assert, for the inputs they try. A test with no assertion always passes; a fuzz test whose `vm.assume` throws away most inputs checks almost nothing; an invariant test whose handler never calls `withdraw()` never tests it. Read your tests as critically as your contract, and check that each one can fail, for example by breaking the code on purpose and watching the test go red.

### ⑤ Beyond fuzzing: forks, coverage, gas, symbolic and mutation testing

**Fork tests** run your tests against a copy of a live chain's state, fetched on demand from an RPC endpoint: `forge test --fork-url $BASE_RPC_URL`, or `vm.createSelectFork("base")` inside a test (with a `base` entry under `[rpc_endpoints]` in `foundry.toml`). That is how you test code that talks to real contracts, such as paying with the real USDC on Base or swapping on a real pool, without deploying anything.

**Coverage** (`forge coverage`) reports which lines and branches your tests executed. It finds untested code; it does not prove the tested code is right, because a line can run without any assertion checking its effect.

**Gas snapshots** (`forge snapshot`) write the gas of every test to a `.gas-snapshot` file, and `forge test --gas-report` prints per-function gas. Commit the snapshot and every later change shows its gas impact in review; [[gas-optimization]] relies on exactly this.

**Symbolic execution** goes beyond sampling: a tool such as Halmos treats the inputs as unknowns and asks a solver whether *any* input can violate the assertion. For small functions it can prove a property for all \(2^{256}\) values; for loops and large state it runs out of time. **Mutation testing** checks the tests themselves: a tool makes small changes to your contract (flip `>` to `>=`, delete a line) and reruns the suite; a mutant that no test catches marks a hole in the tests. Formal verification with specialized provers, and what “verified” really means, belongs to [[audits]].

### ⑥ Design notes: a test plan for Harbor

A useful test plan lists properties, not functions:

| Property | Kind of test |
|---|---|
| a buyer with the exact price gets exactly one pass and an event | unit |
| any other amount reverts with `WrongPrice(amount, price)` | fuzz |
| after 30 days, or after 1,000 passes, `buy()` reverts `SaleClosed` | unit |
| only the owner can `setPrice` and `withdraw` | unit + fuzz over callers |
| contract ETH = paid − withdrawn, after any sequence | invariant |
| for HBR: \(\sum_a \text{bal}(a) = S\) and no balance exceeds \(S\) | invariant |
| HBR works with real Base contracts (pools, USDC) | fork |

> [!FACT] Testing tools as of September 2026
> - **Foundry** 1.x (v1.8.3, September 15, 2026) runs unit, fuzz and invariant tests written in Solidity; version 1.0 (February 2025) removed the `testFail*` style in favor of `vm.expectRevert`.
> - **Hardhat 3** (3.0.0 in August 2025) also runs tests written in Solidity, next to its JavaScript tests.
> - Glamsterdam's gas repricing (Sepolia on October 6, 2026) changes storage and access costs; the Ethereum Foundation asks teams to rerun their suites against the new rules, especially tests that assert exact gas numbers.

The supply invariant will be the first test Remi writes for the real HBR in [[build-erc20]], and the handler pattern returns in [[audits]]. First, though, a question the gas snapshots keep raising: why is `buy()` so expensive, and what can be done about it?

## @analogy
Think of a shop's cash drawer. A unit test is the manager counting the drawer after three specific sales they chose: a coffee, a cake, a refund. A fuzz test is hiring a crowd of strange customers who pay with odd amounts, zero, the exact amount in the drawer, or a number with twenty digits. An invariant test is the rule every cashier learns: at any moment, the cash in the drawer equals the opening float plus sales minus refunds. It is checked after every single customer, whatever they did. The handler is the shop door, which only lets in customers who could plausibly buy something, and the ghost variables are the till roll that records every sale for comparison.

The self-transfer bug is a customer who "pays themselves": hands over 10 dollars and takes 10 dollars of change from the same pile. A distracted cashier writes down "+10 in" from the old count and "+10 out" from the old count, and the books now show 10 dollars that do not exist. No manager ever tests that case on purpose; the rule about the drawer catches it the first time it happens, and shrinking tells you it took exactly one such customer.

Where the analogy breaks: a real crowd is limited by time and money, while a fuzzer runs hundreds of thousands of customers in seconds and never gets bored. A real drawer is checked by humans who can be tired; the invariant is checked by code, every time. And real shops rarely face customers who read the cashier's rulebook in advance, while every deployed contract does: attackers run the same tools against your code, which is why you run them first.

## @misconceptions
- **“100% coverage means the contract is fully tested.”** — Coverage says every line *ran*, not that anything checked its result. A line that sets the wrong value is covered as soon as it runs.
- **“A fuzzer tries random numbers, so it will find any bug eventually.”** — Uniform sampling almost never hits a bug that needs one exact value out of \(10^{21}\) or \(2^{256}\). Fuzzers work because of edge values, dictionaries, `bound`, and handlers that make rare combinations common.
- **“If all unit tests pass, the invariants must hold.”** — Unit tests check the examples you wrote. The self-transfer bug passes every test that uses two different addresses and breaks supply conservation on the first self-transfer.
- **“Invariant tests should call the contract directly with random inputs.”** — Most such calls revert and test nothing. A handler with bounded inputs, a few actors and ghost variables turns random numbers into meaningful sequences.
- **“Tests prove the code is correct.”** — Tests and fuzzers show the presence of bugs, not their absence. Symbolic execution and formal verification can prove specific properties, and only those.

## @takeaways
- A test arranges a state, acts, and asserts; forge-std cheatcodes (`vm.prank`, `vm.deal`, `vm.warp`, `vm.expectRevert`, `vm.expectEmit`) control who calls, with what, and when.
- Fuzz tests check a property over generated inputs; use `bound` rather than `vm.assume`, and rely on edge values and dictionaries, because uniform sampling misses exact-value bugs (\(\Pr \approx tm/N\)).
- Invariant tests check rules after random call sequences; handlers bound the inputs and keep ghost variables to compare against.
- For a token, the core invariant is \(\sum_a \text{bal}(a) = S\); it catches the self-transfer mint that unit tests miss, and shrinking reduces the failure to one call.
- Fork tests, coverage, gas snapshots, symbolic execution and mutation testing each answer a different question; none of them alone proves a contract safe.

## @quiz
1. In a Foundry test, what does `vm.prank(sam)` do?
   - [ ] It gives Sam 1 ETH for the rest of the test
   - [x] It makes the next call to a contract come from Sam, so `msg.sender` is Sam's address
   - [ ] It makes every later call in the test come from Sam
   - [ ] It checks that the next call reverts for Sam
   > `vm.prank` changes `msg.sender` for exactly one call. `vm.startPrank` covers several calls, `vm.deal` sets balances, and `vm.expectRevert` checks for a revert.
2. Why did Remi's eight unit tests miss the self-transfer bug?
   - [ ] Unit tests cannot call `transfer`
   - [ ] The bug only appears on mainnet
   - [x] None of them used the same address as sender and receiver; a fuzzer with a small set of actors tries that combination constantly
   - [ ] The bug needs amounts above \(2^{128}\)
   > The code is wrong only when `to == msg.sender`. Humans rarely write that test; with three actors a random pair coincides one time in three, and the supply invariant fails immediately.
3. The invariant \(\sum_a \text{bal}(a) = S\) fails after a random sequence of 14 calls. What does shrinking give you?
   - [ ] The 14 calls in reverse order
   - [ ] A list of every line the calls executed
   - [ ] A proof that the bug is exploitable on mainnet
   - [x] The shortest sequence with the smallest values that still breaks the invariant, here one self-transfer of 1 wei
   > Shrinking removes calls and lowers arguments while the failure persists, so you debug one clear case instead of a random haystack.
4. A property fails only when the amount equals a balance of \(10^{21}\) wei. The fuzzer samples 256 amounts uniformly from 0 to that balance. What happens?
   - [x] It almost surely misses the bug (probability about \(2.6 \times 10^{-19}\)); edge values or a dictionary are needed to find it
   - [ ] It finds the bug in about half the runs
   - [ ] It always finds it, because 256 runs cover the range
   - [ ] It cannot compile a test with such large numbers
   > \(\Pr \approx t\,m/N = 256/(10^{21}+1)\). This is why Foundry mixes in edge values and dictionary values, and why `bound` maps extreme inputs onto the edges of the range.
5. What is a fork test for?
   - [ ] Testing two versions of your contract against each other
   - [ ] Splitting a test suite across two machines
   - [x] Running tests against a copy of a live chain's state, for example to interact with the real USDC contract on Base
   - [ ] Checking what happens when the chain splits into two forks
   > With `--fork-url` or `vm.createSelectFork`, the test chain fetches real state on demand, so your contract can be tested against the contracts it will really use, without deploying anything.

## @further
- [Foundry documentation: testing](https://getfoundry.sh/) — cheatcodes, fuzz and invariant configuration, fork testing and gas reports.
- [forge-std](https://github.com/foundry-rs/forge-std) — the `Test` base contract, `bound`, `makeAddr` and the cheatcode interface.
- [Halmos](https://github.com/a16z/halmos) — symbolic testing for Foundry-style tests.
- [Echidna](https://github.com/crytic/echidna) — a property-based fuzzer for Solidity from Trail of Bits.
- [Building Secure Contracts](https://secure-contracts.com/) — Trail of Bits' guides to invariants, fuzzing and testing strategy.

## @next
Measured on HarborPass v2, Sam's first `buy()` costs 91,756 gas, and three quarters of it is storage. Is that the price of doing business, or can the same rules run for a fraction of it? [[gas-optimization]] measures where every unit of gas goes.
