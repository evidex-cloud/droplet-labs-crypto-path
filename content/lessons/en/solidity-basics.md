---
id: solidity-basics
prereqs: smart-contracts, evm, storage-layout, abi-calldata
demo: solidity-basics
---

# Solidity Basics: Types, Functions & Visibility

## @hook
Remi wants Harbor's early-access list to live where nobody, Remi included, can quietly edit it. That takes forty lines of Solidity: a few state variables, three functions and an event. This lesson writes HarborPass, Remi's first contract, and explains every line of it.

## @bridge
[[smart-contracts]] showed what a contract is: code and storage at an address. [[evm]] showed the machine that runs it, [[storage-layout]] where its variables live and [[abi-calldata]] how a call is encoded; [[ethereum-roadmap]] closed the protocol tour. Now the Build tier begins, and you write the code yourself. This lesson builds Idea ① — state: a contract is a small state machine, and Solidity is how you declare its state and the only transitions allowed.

## @intuition
In [[smart-contracts]], Sam's 25 USDC waited in `HarborPassEscrow`, a contract written for one buyer, one seller and one sale. Harbor's real launch needs more: an open sale where anyone can buy, one pass per address, and a public list of who holds one. Without a contract, that list lives in Remi's spreadsheet. That works while everyone trusts Remi. But players cannot see the spreadsheet, Remi could lose it or edit it, and nothing stops the studio from selling more passes than it promised.

A smart contract fixes the list. The rules ("pay exactly this much, one pass per address, the sale closes after 30 days") become code that everyone can read, and the list becomes state that everyone can check. Once the contract is deployed, nobody can change those rules. The code has no admin panel.

> [!REMI] Remi's first contract
> Remi's plan: a contract called **HarborPass** sells early-access passes for **0.01 ETH** each (about $27 at an illustrative $2,700 per ETH, close to Sam's original 25 USDC), one per address, for **30 days**. Anyone can see who holds a pass; only Remi can collect the ETH. Later, the holder list becomes the allowlist of early players for the Harbor Boats NFT collection ([[build-nft]]).

**Solidity** is a programming language made for the EVM. If you have seen a class in JavaScript, Python or Java, a Solidity contract will look familiar: it bundles some data with the functions allowed to touch that data. The **compiler** (`solc`) turns the contract into EVM bytecode, the opcodes you stepped through in [[evm]], plus a JSON description of its interface called the **ABI** ([[abi-calldata]]).

Picture the early-access desk at a game fair. There is a noticeboard with the price and the closing date. There is a guest book listing everyone who bought a pass. There is a cash box. And the rules are painted on the wall: pay the exact price, sign the book once, the desk closes on day 30, only the owner opens the cash box. HarborPass is that desk. The noticeboard and the guest book are **state variables**, stored on chain. The painted rules are **functions**, the only doors through which state can change. The shout of "Sam just bought pass number 1!" is an **event**, a note written into the transaction's receipt for apps to follow.

<figure>
<svg viewBox="0 0 660 330" role="img" aria-label="The parts of the HarborPass contract file and what each becomes after compilation">
<defs><marker id="solidity-basics-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="12" width="300" height="306" rx="10" class="fx-box2"/>
<text x="170" y="32" text-anchor="middle" class="fx-t-b">HarborPass.sol</text>
<rect x="36" y="44" width="268" height="34" rx="6" class="fx-box"/><text x="46" y="65" class="fx-mono fx-t-sm">SPDX license · pragma ^0.8.28</text>
<rect x="36" y="86" width="268" height="62" rx="6" class="fx-hl"/><text x="46" y="106" class="fx-t-b">state variables</text><text x="46" y="124" class="fx-mono fx-t-sm">name, owner, price, saleEnds,</text><text x="46" y="140" class="fx-mono fx-t-sm">holders[], hasPass[address]</text>
<rect x="36" y="156" width="268" height="34" rx="6" class="fx-blue"/><text x="46" y="177" class="fx-t">event PassBought</text>
<rect x="36" y="198" width="268" height="34" rx="6" class="fx-gold"/><text x="46" y="219" class="fx-t">constructor()</text>
<rect x="36" y="240" width="268" height="62" rx="6" class="fx-ok"/><text x="46" y="260" class="fx-t-b">functions</text><text x="46" y="278" class="fx-mono fx-t-sm">buy() payable · sold() view</text><text x="46" y="294" class="fx-mono fx-t-sm">withdraw() · auto getters</text>
<line x1="306" y1="61" x2="386" y2="61" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="57" class="fx-t">tells tools the license and</text><text x="394" y="72" class="fx-t-sm">which compilers may build it</text>
<line x1="306" y1="117" x2="386" y2="117" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="113" class="fx-t">storage slots 0–5</text><text x="394" y="128" class="fx-t-sm">persist between calls; writing costs gas</text>
<line x1="306" y1="173" x2="386" y2="173" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="169" class="fx-t">a log in the receipt</text><text x="394" y="184" class="fx-t-sm">topic0 = keccak256 of its signature</text>
<line x1="306" y1="215" x2="386" y2="215" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="211" class="fx-t">runs once, at deployment</text><text x="394" y="226" class="fx-t-sm">then thrown away (not in runtime code)</text>
<line x1="306" y1="271" x2="386" y2="271" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="267" class="fx-t">entry points in the ABI</text><text x="394" y="282" class="fx-t-sm">each reached by a 4-byte selector</text>
</svg>
<figcaption>Figure 1 · Anatomy of a contract file. Left: what you write. Right: what each part becomes on chain. Only the functions can change the state variables, and only by the rules written inside them.</figcaption>
</figure>

Read HarborPass in plain words before reading it in code. The contract remembers six things: its name, its owner, the price, the moment the sale ends, the list of holders, and, for every address, whether it holds a pass. When Remi deploys it, it records Remi as owner and sets the end 30 days later. Anyone may call `buy()` with ETH attached; it refuses if the sale is over, if the payment is not exactly the price, or if the caller already has a pass, and otherwise records the buyer and announces the purchase. Anyone may ask `sold()` how many passes exist, for free. Only the owner may call `withdraw()`, which sends all the collected ETH to the owner.

> [!THINK] Sam sends 0.02 ETH to `buy()` by mistake. Does Sam get a pass and lose the extra 0.01 ETH?
> Predict before you open the answer.
> ---
> Neither. The price check fails, so the whole call **reverts**: every change is undone, no pass is recorded and the 0.02 ETH never leaves Sam's wallet. Sam does pay for the work done before the check failed, 25,628 gas in total, which at Base's 0.006 gwei is about 154 gwei, a small fraction of a cent. A failed transaction is cheap on an L2, but it is never free.

The main demo below runs this exact contract. It is not a JavaScript imitation: it is the bytecode the Solidity compiler produced, deployed and called inside an EVM running in your browser, with real calldata, real storage slots and exact gas.

We'll take it in six parts:

- ① The file, line by line
- ② Types: what a variable can hold
- ③ Functions: who may call what
- ④ Errors and checked arithmetic
- ⑤ From source to bytecode, and a first run in Remix
- ⑥ State of play (September 2026)

## @mechanics

### ① The file, line by line

Here is the whole contract. Type it yourself if you can; every line is explained below.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title HarborPass: early-access passes for the game Harbor
contract HarborPass {
    string public name = "Harbor Early Access";
    address public owner;                 // who deployed the contract
    uint256 public price = 0.01 ether;    // = 10^16 wei
    uint256 public saleEnds;              // unix time, in seconds
    address[] public holders;             // buyers, in order
    mapping(address => bool) public hasPass;

    event PassBought(address indexed buyer, uint256 number);
    constructor() {
        owner = msg.sender;
        saleEnds = block.timestamp + 30 days;
    }

    /// @notice Buy one pass by sending exactly `price` wei.
    function buy() external payable {
        require(block.timestamp < saleEnds, "sale over");
        require(msg.value == price, "wrong price");
        require(!hasPass[msg.sender], "already has a pass");
        hasPass[msg.sender] = true;
        holders.push(msg.sender);
        emit PassBought(msg.sender, holders.length);
    }

    /// @notice How many passes have been sold so far.
    function sold() external view returns (uint256) {
        return holders.length;
    }

    /// @notice The owner collects the ETH paid for passes.
    function withdraw() external {
        require(msg.sender == owner, "not owner");
        (bool ok, ) = owner.call{value: address(this).balance}("");
        require(ok, "send failed");
    }
}
```

**The header.** `// SPDX-License-Identifier: MIT` is a machine-readable license tag; the compiler warns when it is missing, and explorers show it next to verified code. `pragma solidity ^0.8.28;` says which compilers may build the file: the caret means "0.8.28 or newer, but below 0.9.0". This course uses 0.8.28 as its floor because that version added transient storage variables ([[solidity-advanced]]); the newest release is 0.8.37. Build tools usually pin one exact compiler in their configuration so that everyone gets the same bytecode ([[dev-toolchain]]).

**`contract HarborPass { … }`** opens the contract, much like `class` in other languages. One file may hold several contracts. The `///` lines are **NatSpec** comments: documentation tools and explorers read `@title` and `@notice` and can show them to users.

**State variables** are declared at the top level of the contract and live in **storage**, the contract's permanent key-value store. The compiler hands out 32-byte storage slots in declaration order, exactly as in [[storage-layout]]: `name` is slot 0, `owner` 1, `price` 2, `saleEnds` 3, the length of `holders` 4 (its elements start at \(\text{keccak256}(4)\)), and `hasPass` 5 (an entry for address \(a\) sits at \(\text{keccak256}(\text{pad}(a) \,\|\, \text{pad}(5))\); Sam's entry is slot `0x30e8…87d0`). Writing a fresh slot costs 22,100 gas, which is why state is the expensive part of every contract ([[gas-optimization]]).

**`public`** on a state variable tells the compiler to write a free read-only getter with the same name. `price()` returns the price, `holders(0)` the first buyer, `hasPass(addr)` a yes or no. You never wrote those functions, but they are in the ABI.

**The event** `PassBought(address indexed buyer, uint256 number)` is a log format. `indexed` puts the buyer into a searchable topic; the number goes into the log's data field ([[events-logs]]). Front ends listen for these logs to update the page the moment a pass is sold.

**The constructor** runs exactly once, inside the deployment transaction, and is then thrown away: its code is not part of what stays on chain. Here it records `msg.sender`, the account that sent the deployment transaction, as owner, and sets `saleEnds` to the block's timestamp plus 30 days.

> [!EXAMPLE] What the deployment writes
> Deployed by Remi at block time 1,790,000,000 (2026-09-21 14:13:20 UTC), the constructor fills four fresh slots: slot 0 holds the 19 bytes of "Harbor Early Access" plus the length marker \(2 \times 19 = 38\) in the last byte (a short-string layout), slot 1 Remi's address `0xF4Fc…0fd8` (teaching key — public, never fund it), slot 2 the number \(10^{16}\), and slot 3 \(1{,}790{,}000{,}000 + 30 \times 86{,}400 = 1{,}792{,}592{,}000\) (2026-10-21). Four new slots at 22,100 gas each are \(88{,}400\) of the constructor's measured 89,273 gas.

### ② Types: what a variable can hold

Solidity is statically typed: every variable has a type fixed when you write the code, and the compiler refuses to mix them carelessly. The value types you will use daily:

| Type | Holds | Size | Example | Starts as |
|---|---|---|---|---|
| `uint256` | unsigned integer | 32 bytes | `10**16` | `0` |
| `int256` | signed integer | 32 bytes | `-5` | `0` |
| `uint8` … `uint128` | smaller unsigned integers, in steps of 8 bits | 1–16 bytes | `uint8(255)` | `0` |
| `address` | a 20-byte account | 20 bytes | `0xF4Fc…0fd8` | `address(0)` |
| `bool` | true or false | 1 byte | `true` | `false` |
| `bytes32` | exactly 32 raw bytes, such as a hash | 32 bytes | `keccak256("x")` | 32 zero bytes |

An N-bit integer type has a fixed range:

$$
0 \le x \le 2^{N} - 1 \quad (\text{uint}N), \qquad -2^{N-1} \le x \le 2^{N-1} - 1 \quad (\text{int}N)
$$

where \(N\) is the number of bits in the type name (8, 16, …, 256), and signed integers use two's complement, so one bit of range goes to the sign. For `uint8` that is 0 to 255; for `int8`, −128 to 127. For `uint256` the ceiling is \(2^{256} - 1 \approx 1.16 \times 10^{77}\), a 78-digit number, far above HBR's entire supply of \(10^{26}\) base units ([[erc20]]). That headroom is why `uint256` is the default: the EVM works in 256-bit words anyway, so smaller types only save gas when several of them share one storage slot.

**Every variable starts at zero.** There is no "undefined" or "null". `hasPass[x]` is `false` for every address that never bought, and a mapping behaves as if every possible key already exists with a zero value. The flip side: a mapping cannot tell you which keys were set or how many there are. That is the reason HarborPass keeps a separate `holders` array: the mapping answers "does Sam have a pass?" in one read, and the array can be counted and listed.

**There are no decimals.** Ether amounts are whole numbers of **wei**, the smallest unit. Solidity offers unit suffixes that the compiler turns into integers: `1 ether` is \(10^{18}\) wei and `1 gwei` is \(10^{9}\) wei. So \(0.01 \text{ ether} = 0.01 \times 10^{18} = 10^{16}\) wei, which is exactly what slot 2 holds (`0x2386f26fc10000`). The compiler accepts `0.01 ether` because the result is a whole number of wei; `0.5 wei` is a compile error. Time suffixes work the same way: `1 days` is 86,400 seconds, so `30 days` is 2,592,000. Tokens follow the same idea with their own `decimals` ([[erc20]]).

**Reference types** hold more than one word. `string` and `bytes` are dynamic byte sequences. Arrays come fixed-size (`uint256[3]`) or dynamic (`address[]`, with `.push()` and `.length`). A **mapping** (`mapping(K => V)`) is a lookup table with no iteration. A **struct** groups named fields, and an **enum** names a small set of options. If HarborPass had tiers, it might look like this:

```solidity
// fragment: tiers as an enum, a pass as a struct
enum Tier { None, Founder, Early }        // stored as uint8: 0, 1, 2
struct Pass {
    Tier tier;          // 1 byte
    uint64 boughtAt;    // 8 bytes: packs into the same slot
}
mapping(address => Pass) public passes;
```

**Data locations.** Reference types must say where they live: `storage` (the contract's permanent slots), `memory` (a scratch area wiped at the end of the call) or `calldata` (the read-only input of the call). The difference bites beginners. `Pass storage p = passes[a];` is a pointer into storage, so `p.tier = Tier.Founder;` changes the chain. `Pass memory p = passes[a];` is a copy, so the same assignment changes nothing that anyone will ever see.

### ③ Functions: who may call what

Every function declares its **visibility**:

| Visibility | Who can call it | HarborPass example |
|---|---|---|
| `external` | only from outside: a transaction or another contract | `buy()`, `withdraw()` |
| `public` | from outside and from inside the contract | the auto getters, e.g. `price()` |
| `internal` | this contract and contracts that inherit from it | a helper such as `_tierFor(n)` |
| `private` | this contract only | a helper you want no child to use |

> [!WARN] private is not secret
> `private` only stops *other contracts* from calling or reading a variable through Solidity. Every storage slot of every contract is public data: anyone can read it with `eth_getStorageAt` or `cast storage` ([[storage-layout]]). Never put a password, an answer or an unrevealed secret in a contract "because it is private".

It also declares its **state mutability**. A `view` function may read state but not change it; a `pure` function may do neither and only computes from its inputs; a `payable` function may receive ETH. A function without `payable` rejects ETH: the compiler inserts a check at its entrance, and sending 0.01 ETH to `sold()` reverts with empty revert data before any of your code runs.

```solidity
// fragment: the four visibilities and three mutabilities
function buy() external payable { /* … */ }         // takes ETH
function sold() public view returns (uint256) { /* … */ }
function _tierFor(uint256 n) internal pure returns (uint8) {
    return n <= 100 ? 1 : 2;     // first 100 buyers: Founder
}
uint256 private _secret;         // still readable by anyone!
```

Reading costs nothing when you do it from outside. A wallet or a website asks a node to execute `sold()` with `eth_call`; nothing is signed, no transaction is created, and no fee is paid. The gas of a `view` function only matters when another contract calls it *inside* a transaction.

Three **global variables** carry the context of every call. `msg.sender` is the immediate caller: the account that signed the transaction or, if a contract called HarborPass, that contract. `msg.value` is the wei attached to the call. `block.timestamp` is the current block's time in seconds, chosen by the block producer within protocol limits: fine for a 30-day window, useless for randomness or second-level precision. Others you will meet: `block.number`, `block.chainid` and `tx.origin`, the account at the start of a call chain, which must never be used for authorization ([[vulnerabilities]]).

<figure>
<svg viewBox="0 0 690 290" role="img" aria-label="The path of Sam's buy() call through the contract: dispatcher, checks, effects, event, success or revert">
<defs><marker id="solidity-basics-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="86" rx="8" class="fx-hl"/><text x="85" y="42" text-anchor="middle" class="fx-t-b">Sam's transaction</text><text x="20" y="62" class="fx-mono fx-t-sm">to: HarborPass</text><text x="20" y="78" class="fx-mono fx-t-sm">value: 0.01 ETH</text><text x="20" y="94" class="fx-mono fx-t-sm">data: 0xa6f2ae3a</text>
<line x1="160" y1="63" x2="186" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="190" y="20" width="164" height="86" rx="8" class="fx-box2"/><text x="272" y="42" text-anchor="middle" class="fx-t-b">dispatcher</text><text x="198" y="62" class="fx-t-sm">compare the first 4 bytes</text><text x="198" y="78" class="fx-t-sm">with 9 known selectors</text><text x="198" y="94" class="fx-mono fx-t-sm">0xa6f2ae3a = buy()</text>
<line x1="354" y1="63" x2="384" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="388" y="20" width="130" height="86" rx="8" class="fx-gold"/><text x="453" y="42" text-anchor="middle" class="fx-t-b">checks</text><text x="398" y="62" class="fx-mono fx-t-sm">sale open?</text><text x="398" y="78" class="fx-mono fx-t-sm">value == price?</text><text x="398" y="94" class="fx-mono fx-t-sm">no pass yet?</text>
<line x1="518" y1="63" x2="544" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="548" y="20" width="130" height="86" rx="8" class="fx-ok"/><text x="613" y="42" text-anchor="middle" class="fx-t-b">effects</text><text x="558" y="62" class="fx-mono fx-t-sm">hasPass = true</text><text x="558" y="78" class="fx-mono fx-t-sm">holders.push</text><text x="558" y="94" class="fx-mono fx-t-sm">emit event</text>
<line x1="613" y1="106" x2="613" y2="146" class="fx-line-ok" marker-end="url(#solidity-basics-ah2)"/>
<rect x="530" y="150" width="148" height="56" rx="8" class="fx-ok"/><text x="604" y="172" text-anchor="middle" class="fx-t-b">STOP: success</text><text x="604" y="192" text-anchor="middle" class="fx-t-sm">93,733 gas in total</text>
<line x1="453" y1="106" x2="453" y2="222" class="fx-line-bad fx-dash" marker-end="url(#solidity-basics-ah2)"/>
<text x="445" y="168" text-anchor="end" class="fx-t-bad">any check fails</text>
<rect x="300" y="226" width="220" height="52" rx="8" class="fx-bad"/><text x="410" y="248" text-anchor="middle" class="fx-t-b">REVERT: all changes undone</text><text x="410" y="266" text-anchor="middle" class="fx-t-sm">gas used so far is still paid</text>
<line x1="272" y1="106" x2="272" y2="222" class="fx-line-muted fx-dash" marker-end="url(#solidity-basics-ah2)"/>
<text x="264" y="150" text-anchor="end" class="fx-t-sm">unknown selector → revert</text>
<rect x="150" y="226" width="130" height="52" rx="8" class="fx-box"/><text x="215" y="248" text-anchor="middle" class="fx-t-sm">no matching</text><text x="215" y="264" text-anchor="middle" class="fx-t-sm">function: revert</text>
</svg>
<figcaption>Figure 2 · The path of one call. The compiled code first picks the function by its selector, then runs the checks, then the state changes and the event. If any check fails, the EVM undoes everything the call did; the caller still pays for the work done up to that point.</figcaption>
</figure>

The **dispatcher** in Figure 2 is code the compiler writes for you. It reads the first four bytes of the calldata, compares them with the selectors of the nine callable functions (`buy()` is `0xa6f2ae3a`, `sold()` `0x02c7e7af`, `withdraw()` `0x3ccfd60b` and six getters) and jumps to the match. No match, and no `fallback` function to catch it, means revert.

### ④ Errors and checked arithmetic

`require(condition, "message")` is the basic guard. If the condition is false, execution stops and the call **reverts**: every storage write, every ETH movement and every log of this call is rolled back, as if it never happened. The caller gets back the unused part of the gas limit but pays for the gas already burned. The message travels back as **revert data** in the `Error(string)` format of [[abi-calldata]]: the selector `0x08c379a0`, an offset, a length and the text padded to 32 bytes, so "wrong price" becomes 100 bytes. `revert("…")` inside an `if` does the same thing. `assert(condition)` is for things that can never be false if your code is correct; a failing `assert` produces `Panic(0x01)`.

When Mallory sends 0.001 ETH, the second `require` fails: 4,564 gas of execution, 25,628 for the whole transaction, and nothing changes. When Mallory calls `withdraw()`, the owner check fails with "not owner". In [[solidity-advanced]] these strings become **custom errors**, which are cheaper and can carry numbers.

**Checked arithmetic.** Since version 0.8 (2020), every `+`, `-` and `*` on integers is checked: a result outside the type's range reverts with `Panic(0x11)` instead of wrapping around. Before 0.8, arithmetic silently wrapped, and careful contracts wrapped every operation in the SafeMath library; OpenZeppelin removed SafeMath in its version 5 because the compiler now does the job. You can still ask for the old behavior with an `unchecked { … }` block, which computes modulo \(2^N\):

$$
a \oplus b = (a + b) \bmod 2^{N}, \qquad a \ominus b = (a - b) \bmod 2^{N}
$$

where \(\oplus\) and \(\ominus\) are the wrapping addition and subtraction of an N-bit unsigned type and \(\bmod\) keeps the remainder after dividing by \(2^N\).

> [!EXAMPLE] 200 + 100 in a uint8
> The true sum is 300, above the `uint8` ceiling of 255. Checked: the call reverts with `Panic(0x11)`. Unchecked: \(300 \bmod 256 = 44\), returned without complaint. Subtraction wraps the other way: \(0 - 1\) gives \((-1) \bmod 256 = 255\).

The demo below runs this contract, compiled, in the EVM. Try to make it overflow:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Overflow: the same sums, checked and unchecked
contract Overflow {
    /// @notice uint8 addition; reverts with Panic(0x11) above 255.
    function add(uint8 a, uint8 b) external pure returns (uint8) {
        return a + b;
    }

    /// @notice uint8 addition that wraps around modulo 256.
    function addUnchecked(uint8 a, uint8 b)
        external pure returns (uint8)
    {
        unchecked { return a + b; }
    }

    /// @notice uint8 subtraction; reverts below zero.
    function sub(uint8 a, uint8 b) external pure returns (uint8) {
        return a - b;
    }

    /// @notice uint8 subtraction that wraps: 0 - 1 = 255.
    function subUnchecked(uint8 a, uint8 b)
        external pure returns (uint8)
    {
        unchecked { return a - b; }
    }
}
```

::demo[solidity-basics-overflow]

One more check hides in the compiled code: the ABI decoder. The inputs arrive as 32-byte words, and if someone crafts calldata with 300 in a `uint8` argument, the function reverts with empty revert data before your first line runs. Types are enforced at the door as well as in the arithmetic.

### ⑤ From source to bytecode, and a first run in Remix

Compiling HarborPass produces three things. The **ABI** is a JSON list of every function, event and error with its types; wallets and libraries use it to encode calls and decode results. The **init code** (1,940 bytes here) is what a deployment transaction carries: it runs the constructor, then returns the **runtime code** (1,415 bytes), which is what the chain stores at the new address and runs on every call. The runtime code ends with a few dozen bytes of metadata (the compiler version and a hash of the source and settings), which is why two builds of the same code with different file names produce slightly different bytes. Deploying costs gas for the transaction, the init code as data, the constructor's storage writes and 200 gas per byte of stored code, about 455,800 gas for this version; [[dev-toolchain]] takes that formula apart.

> [!EXAMPLE] What Sam's purchase costs
> Measured in the course EVM: the first `buy()` uses 72,669 gas of execution, of which 60,000 are three writes to fresh slots (`hasPass[Sam]`, `holders.length`, `holders[0]`) and 10,700 are storage reads. Add 21,000 for the transaction and 64 for the 4 bytes of calldata: 93,733 gas. On Base at 0.006 gwei that is \(93{,}733 \times 0.006 = 562\) gwei, about $0.0015; on Ethereum L1 at 0.074 gwei, about $0.019 (late September 2026, ETH at an illustrative $2,700). The second buyer pays 76,633 because `holders.length` is already non-zero.

The fastest way to try all this is **Remix**, a Solidity IDE that runs in the browser at remix.ethereum.org. Create `HarborPass.sol`, paste the contract, and compile it with 0.8.37. In the "Deploy & run" panel choose the in-browser "Remix VM": a private chain with test accounts and fake ETH. Deploy, set VALUE to 0.01 ether, press `buy`, then `sold`. Switch the account, send the wrong amount and read the error. Remix is ideal for a first hour; for real projects, with tests and repeatable deployments, you will move to a terminal toolchain in [[dev-toolchain]].

### ⑥ State of play (September 2026)

> [!FACT] Solidity in September 2026
> - **Solidity 0.8.37** (September 10, 2026) is the latest release, a bugfix release. Its default EVM target is **osaka** (the Fusaka upgrade), and `amsterdam` is available as an experimental target for Glamsterdam, which is not on mainnet yet. The via-IR pipeline is still off by default.
> - Bug bounties found several miscompilation bugs in July–September 2026, fixed in 0.8.36 and 0.8.37: use the newest patch release.
> - EOF, a planned new bytecode format, was rejected for the Fusaka upgrade, and 0.8.36 deleted its experimental EOF backend. Since 0.8.31 the compiler prints deprecation warnings for features that version 0.9 will remove.
> - The compiler, Sourcify and several related tools now live under the **Argot Collective**, an independent non-profit (`github.com/argotorg/solidity`).
> - **Vyper**, a Python-like alternative, is at 0.4.3 (a 0.5.0 beta appeared on September 1, 2026). This course uses Solidity, the language of nearly every contract you will read.

HarborPass v1 works, and the demo proves it byte for byte. It also has visible weaknesses. The owner can never hand over the keys. Every error ships a sentence of text inside the code and returns 100 bytes. And each new feature would mean copying code that someone has already written and audited. The next lesson fixes all three.

## @analogy
HarborPass is a ticket desk staffed by a clockwork clerk. The clerk has a laminated rulebook that can never be rewritten: the price is 0.01 ETH, one ticket per person, the desk closes on day 30, and only the owner may empty the cash box. Next to the clerk lies a guest book that anyone may read at any time. When a customer puts coins on the counter, the clerk checks the rules one by one. If all pass, the clerk writes the name in the book and rings a bell (the event). If any fails, the clerk pushes every coin back, tears out whatever was half-written and rings nothing, but keeps a small fee for the time spent checking.

The pieces map cleanly. The rulebook is the compiled code, fixed at deployment. The guest book and the cash box are storage and the contract's balance. The bell is the log that apps listen for. The fee for a refused customer is the gas used up to the revert. The owner's key is the `require(msg.sender == owner)` line.

Where the analogy breaks: a real clerk recognizes faces, while the contract only recognizes addresses, so whoever holds Remi's key *is* Remi as far as the desk is concerned. A real clerk can fix an obvious mistake; the contract cannot, so a bug stays until a new contract replaces it. A real desk only serves customers in the room, while this one serves the whole world at once. And a real clerk can look outside the window; the contract sees nothing beyond the chain, which is why prices and outside facts need oracles ([[oracles]]).

## @misconceptions
- **“A `private` variable is hidden from the public.”** — `private` only restricts other contracts' Solidity code. All storage is public data that anyone can read slot by slot.
- **“A failed transaction costs nothing.”** — A revert undoes the state changes, not the work. The caller pays for all gas used up to the failure; only the unused remainder of the gas limit is returned.
- **“Calling a `view` function costs gas.”** — Reading from outside with `eth_call` is free: no transaction, no signature. A view function's gas only counts when a contract calls it during a transaction.
- **“Solidity stores 0.01 ETH as a decimal number.”** — There are no floating-point or decimal types. `0.01 ether` is the integer \(10^{16}\), counted in wei.
- **“Integers overflow silently, so you need SafeMath.”** — Since 0.8 overflow reverts with `Panic(0x11)`; wrapping happens only inside an explicit `unchecked` block.
- **“You can send ETH to any contract.”** — Only `payable` functions (or a `receive`/`fallback` function) accept ETH; anything else reverts and the ETH stays with the sender.

## @takeaways
- A Solidity contract bundles state variables (stored in slots), functions (the only doors to change them) and events (logs for apps); the constructor runs once at deployment.
- Types are fixed and bounded: `uint256` runs from 0 to \(2^{256} - 1\), there are no decimals, and every variable starts at zero.
- Visibility (`external`, `public`, `internal`, `private`) controls who may call; mutability (`view`, `pure`, `payable`) controls what a function may do. `private` is not secret.
- `require` reverts the whole call and returns an error; since 0.8 arithmetic is checked and overflows revert with `Panic(0x11)`.
- The compiler turns the file into an ABI, init code and runtime code; Sam's first `buy()` costs 93,733 gas, mostly three new storage slots.

## @quiz
1. In Solidity 0.8.37, outside any `unchecked` block, a function runs `uint8 x = 250; x += 10;`. What happens?
   - [ ] `x` becomes 4, because the value wraps around modulo 256
   - [ ] `x` becomes 260, because the compiler widens it automatically
   - [x] The call reverts with `Panic(0x11)` and nothing it did is kept
   - [ ] The contract fails to compile
   > Since 0.8, integer arithmetic is checked: 260 is outside the `uint8` range 0–255, so the call reverts with the overflow panic code 0x11. Wrapping to 4 only happens inside `unchecked { … }`, and the compiler cannot know the runtime value in advance, so it compiles fine.
2. Why does HarborPass keep both a `holders` array and a `hasPass` mapping?
   - [ ] Reading a mapping costs far more gas than reading an array
   - [x] A mapping cannot list or count its keys; the array can, while the mapping answers “does this address have a pass?” in one read
   - [ ] Arrays cannot store addresses, so the mapping stores them instead
   - [ ] The compiler requires every mapping to have a matching array
   > A mapping acts as if every key exists with value zero, so it has no length and no key list. The array gives an ordered, countable list of buyers; the mapping gives a constant-cost membership check. Using both is a common pattern (and a cost trade-off you will revisit in [[gas-optimization]]).
3. Mallory calls `withdraw()` on HarborPass v1. What is the outcome?
   - [ ] The ETH goes to Mallory, because `withdraw()` is `external`
   - [ ] The ETH goes to Remi, because the contract always pays the owner
   - [x] The call reverts with “not owner”; no ETH moves, and Mallory pays for the gas used
   - [ ] The transaction is rejected before it reaches the chain, so it costs nothing
   > `external` only says the function can be called from outside; the `require(msg.sender == owner, "not owner")` line decides who may use it. The revert undoes everything, but Mallory's transaction was still executed and its gas (23,516 in the demo) is paid.
4. Sam calls `sold()` and, by mistake, attaches 0.01 ETH. What happens?
   - [ ] `sold()` returns the count and the 0.01 ETH stays in the contract
   - [x] The call reverts before `sold()` runs, because a non-payable function rejects ETH; Sam keeps the 0.01 ETH
   - [ ] The 0.01 ETH is refunded automatically after `sold()` returns
   - [ ] The ETH is burned, since view functions cannot hold value
   > Functions without `payable` get a compiler-inserted check that `msg.value` is zero. It fails, the call reverts with empty revert data, and the ETH never moves. Only the gas for that check is spent.
5. Sam buys through a wallet that sends the transaction directly to HarborPass. Inside `buy()`, what is `msg.sender`?
   - [x] Sam's address, the account that signed the transaction
   - [ ] HarborPass's own address
   - [ ] The address of the block producer
   - [ ] Remi's address, because Remi deployed the contract
   > `msg.sender` is the immediate caller. When an account signs a transaction straight to the contract, that account is the caller. If Sam went through another contract instead, `msg.sender` would be that contract, which is why authorization uses `msg.sender`, never `tx.origin`.

## @further
- [Solidity documentation](https://docs.soliditylang.org/) — the language reference, including types, units and the storage layout rules used here.
- [Solidity 0.8.37 release announcement](https://soliditylang.org/blog/2026/09/10/solidity-0.8.37-release-announcement/) — what changed in the current compiler.
- [Solidity docs: types](https://docs.soliditylang.org/en/latest/types.html) — every value and reference type, with their ranges and conversions.
- [Remix IDE](https://remix.ethereum.org/) — compile and deploy HarborPass in the browser with no installation.
- [evm.codes](https://www.evm.codes/) — the opcodes your contract compiles to, with gas costs.

## @next
HarborPass v1 cannot change its owner, spends 100 bytes on every error message, and copies logic that audited libraries already provide. [[solidity-advanced]] rebuilds it with modifiers, custom errors, inheritance and OpenZeppelin's Ownable, and shows exactly what `super` calls.
