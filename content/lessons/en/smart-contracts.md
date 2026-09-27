---
id: smart-contracts
prereqs: accounts-state, transactions, gas-eip1559, tx-lifecycle
demo: smart-contracts
---

# Smart Contracts: Programs That Live On-chain

## @hook
Sam wants to pay 25 USDC for a game pass before the game exists. Why should Sam trust Remi? A smart contract offers a third option: put the money inside a program that thousands of computers run in exactly the same way, and that nobody — not even Remi — can bend.

## @bridge
In [[tx-lifecycle]] we followed a transaction from Remi's wallet into a block, and [[accounts-state]] showed that the world state is a map from addresses to accounts — some of which carry code. This lesson opens those accounts: a contract is code, storage and a balance living at an address, run identically by every node whenever a transaction calls it. It builds Idea ① — state: a contract is a small piece of the shared state plus the rules for changing it. It also touches Idea ③ — ownership: code decides who can move what.

## @intuition
Think about what Sam is really buying. Harbor, Remi's sailing game, is still being built. Sam is paying today for an early-access pass that will be delivered later. There are three ways to arrange that:

1. **Trust Remi.** Sam sends 25 USDC straight to Remi. If Remi disappears, Sam has lost the money.
2. **Trust a middleman.** A crowdfunding platform holds the money. It works, but the platform takes a fee, can freeze accounts, and Sam must trust it too.
3. **Trust a program everyone can read.** Sam sends the money to a **smart contract** — a program stored on the blockchain — whose rules say: the money stays locked until Remi delivers and Sam confirms; if nothing is delivered in seven days, Sam can take it back.

The third option is new. Nobody runs this program on a server they control. The program sits at an address in the shared state, like an account, and **every node** in the network runs it whenever a transaction calls it. The computer scientist Nick Szabo, who coined the term in the 1990s, compared a smart contract to a vending machine: the rules are built into the machine, so you don't need to trust the shopkeeper.

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="A contract account next to an ordinary account">
<defs><marker id="smart-contracts-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="54" width="176" height="120" rx="10" class="fx-box"/>
<rect x="16" y="54" width="176" height="34" rx="10" class="fx-hl"/><text x="104" y="76" text-anchor="middle" class="fx-t-b">Sam · EOA</text>
<text x="30" y="110" class="fx-t">nonce, ETH balance</text>
<text x="30" y="132" class="fx-t-sm">has a private key</text>
<text x="30" y="152" class="fx-t-sm">no code, no storage</text>
<line x1="192" y1="114" x2="290" y2="114" class="fx-line-hl" marker-end="url(#smart-contracts-ah)"/>
<text x="241" y="104" text-anchor="middle" class="fx-t-hl">transaction</text>
<text x="241" y="132" text-anchor="middle" class="fx-t-sm">data = fund()</text>
<rect x="296" y="14" width="348" height="236" rx="12" class="fx-box"/>
<rect x="296" y="14" width="348" height="36" rx="12" class="fx-btc"/><text x="470" y="37" text-anchor="middle" class="fx-t-b">HarborPassEscrow · contract account</text>
<text x="312" y="72" class="fx-t">nonce 1 · ETH balance 0 · no private key</text>
<rect x="312" y="84" width="316" height="68" rx="8" class="fx-box2"/>
<text x="324" y="104" class="fx-t-b">code — fixed at deployment</text>
<text x="324" y="124" class="fx-t fx-mono">fund · deliver · release · timeout</text>
<text x="324" y="142" class="fx-t-sm">1,725 bytes of EVM bytecode</text>
<rect x="312" y="162" width="316" height="72" rx="8" class="fx-area-hl"/>
<text x="324" y="182" class="fx-t-b">storage — the contract's own memory</text>
<text x="324" y="202" class="fx-t fx-mono">slot 0: state = Funded</text>
<text x="324" y="222" class="fx-t fx-mono">slot 1: deadline</text>
<text x="16" y="278" class="fx-t-sm">Same code + same state + same input → every node computes the same new state.</text>
</svg>
<figcaption>Figure 1 · An externally owned account (EOA) is a key with a balance. A contract account has no key: it has code that never changes and storage that only its code can change. It does nothing until a transaction — or another contract — calls it.</figcaption>
</figure>

A contract has three parts. Its **code** is fixed when it is deployed. Its **storage** is its own persistent memory: small numbered boxes called storage slots, where it writes things like "the escrow is funded". Its **balance** is the ETH it holds. The code is public, so Sam can read exactly what the escrow will do before paying — or ask someone who reads code to check.

> [!REMI] Harbor's pass escrow
> In [[first-transaction]] Sam simply paid Remi and trusted Remi to deliver. Here is how Remi could offer the pass without asking for that trust: a contract called `HarborPassEscrow` on Base. Its settings are fixed at deployment: the token is USDC, the studio is Remi, the player is Sam, and the price is 25 USDC — written in USDC's smallest units as \(25 \times 10^{6} = 25{,}000{,}000\). Sam pays into the contract, Remi delivers the pass, Sam confirms, and the contract pays Remi. If Remi never delivers, Sam gets the money back after seven days. Remi can't take the money early, and Mallory can't take it at all: **no line of code lets them**.

The hands-on demo at the end of this lesson lets you play Sam, Remi, the attacker Mallory, or an arbiter, and press the contract's functions in any order. Wrong moves are rejected, and the money can only leave by the paths the code allows.

> [!THINK] The escrow's code is public and anyone may send it a transaction. So what stops Mallory from calling `release()` and grabbing the 25 USDC?
> Predict before you open the answer.
> ---
> The code itself. `release()` first checks who is calling (`msg.sender`) and reverts unless it is Sam. Even if Sam calls it, the money goes to the `studio` address written at deployment, never to the caller. Mallory's transaction is included in a block, fails, changes nothing — and Mallory still pays the gas.

We'll take it in five parts:

- ① What a contract is: code, storage and balance at an address
- ② The escrow, line by line
- ③ Calling a contract: who pays, and how much
- ④ What contracts cannot do — and why
- ⑤ “Code is law” vs reality, and the state of play (2026)

## @mechanics

### ① What a contract is: code, storage and balance at an address

[[accounts-state]] listed the four fields every account has: `nonce`, `balance`, `codeHash` and `storageRoot`. For an EOA the code is empty. For a **contract account**, `codeHash` points to real bytecode and `storageRoot` commits to its storage. There is no private key behind a contract address, so a contract can never start anything by itself. It acts only when a transaction or another contract calls it.

A contract is born from a **deployment transaction**: a transaction with an empty `to` field whose data is *init code*. The EVM runs the init code once; whatever it returns becomes the contract's permanent code. The new address is not chosen by anyone. It is computed from the deployer's address and nonce, \(\text{address} = \text{keccak256}(\text{rlp}(\text{sender}, \text{nonce}))\), keeping the last 20 bytes. [[deploy-upgrade]] covers this formula and its `CREATE2` cousin.

After that, using the contract is just sending transactions to its address. The transaction's `data` field says which function to run and with which arguments. For Sam's USDC payment it is the famous 68 bytes that [[abi-calldata]] takes apart. Each node hands the code, the stored state and the input to the **Ethereum Virtual Machine** ([[evm]]), which executes it instruction by instruction. In the notation of [[accounts-state]]:

$$
\sigma_{t+1} = \Upsilon(\sigma_t, T)
$$

where \(\sigma_t\) is the world state before the transaction (every account, including every contract's storage), \(T\) is the transaction, \(\Upsilon\) is the state-transition function (the EVM plus the fee rules), and \(\sigma_{t+1}\) is the state after it. A contract call is a state transition like any other. The contract's code is simply part of \(\Upsilon\)'s input. **Because \(\Upsilon\) is deterministic, every honest node that applies the same \(T\) to the same \(\sigma_t\) gets the same \(\sigma_{t+1}\), down to the last bit.** That is why thousands of strangers can agree on what a contract did without trusting each other.

The demo below runs a real 48-byte contract with two functions, `increment()` and `count()`, on three simulated nodes, using the course's traced EVM:

::demo[smart-contracts-counter]

Two things stand out. First, **reading is free**: `count()` is answered by one node from its own copy of the state (the `eth_call` RPC method), with no transaction and no fee. Second, **writing costs a transaction**: `increment()` changes storage, so it must go into a block, every node must re-execute it, and the sender pays gas for all of that work.

### ② The escrow, line by line

Here is Remi's escrow in Solidity, the language [[solidity-basics]] teaches from scratch. You don't need to follow every keyword yet. Read it as a recipe: what is stored, who may call what, and where the money goes.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title HarborPassEscrow: Sam's USDC waits here for the pass
contract HarborPassEscrow {
    using SafeERC20 for IERC20;
    enum State { Created, Funded, Delivered, Released, Refunded }

    IERC20 public immutable usdc;
    address public immutable studio; // Remi: delivers, gets paid
    address public immutable player; // Sam: pays, may be refunded
    uint256 public immutable price;  // 25_000_000 = 25 USDC
    State public state;
    uint256 public deadline;         // 7 days after fund or deliver

    error NotAllowed(address caller);
    error WrongState(State current);
    error TooEarly(uint256 deadline);

    constructor(IERC20 t, address s, address p, uint256 amount) {
        (usdc, studio, player, price) = (t, s, p, amount);
    }

    /// @notice Sam pays (Sam first approves this contract for `price`).
    function fund() external {
        _move(player, State.Created, State.Funded);
        usdc.safeTransferFrom(player, address(this), price);
    }
    /// @notice Remi marks the pass as delivered.
    function deliver() external {
        _move(studio, State.Funded, State.Delivered);
    }
    /// @notice Sam confirms delivery; the USDC goes to Remi.
    function release() external {
        _move(player, State.Delivered, State.Released);
        usdc.safeTransfer(studio, price);
    }
    /// @notice After the deadline anyone may settle: nothing delivered
    /// → refund Sam; delivered but no answer → pay Remi.
    function timeout() external {
        if (block.timestamp < deadline) revert TooEarly(deadline);
        bool done = state == State.Delivered;
        _move(msg.sender, done ? State.Delivered : State.Funded,
            done ? State.Released : State.Refunded);
        usdc.safeTransfer(done ? studio : player, price);
    }

    function _move(address who, State from, State to) private {
        if (msg.sender != who) revert NotAllowed(msg.sender);
        if (state != from) revert WrongState(state);
        (state, deadline) = (to, block.timestamp + 7 days);
    }
}
```

Four ideas carry the whole contract:

- **A state machine.** `state` can only move along the arrows Created → Funded → Delivered → Released, or Funded → Refunded. The private helper `_move` enforces this. It checks the caller (`msg.sender` is the address that called this function), checks the current state, then writes the new state and a fresh deadline. `timeout()` passes `msg.sender` itself as the allowed caller, which is how "anyone may call it" is written.
- **Custom errors.** A failed check does `revert NotAllowed(msg.sender)`. A **revert** undoes every change the call made and returns a short error message, encoded as described in [[abi-calldata]].
- **Immutable settings.** `usdc`, `studio`, `player` and `price` are set once in the constructor and baked into the code, so not even Remi can change who gets paid. They don't even use storage: only `state` (slot 0) and `deadline` (slot 1) do. [[storage-layout]] explains why.
- **Money moves last.** Each function updates `state` *before* moving tokens. This order, "checks, then effects, then interactions", is the standard defense against re-entrancy attacks ([[vulnerabilities]]).

The money obeys a simple **conservation rule**, which the demo checks after every click:

$$
b_{\text{Sam}} + b_{\text{escrow}} + b_{\text{Remi}} = P,
\qquad
b_{\text{escrow}} =
\begin{cases}
P & \text{Funded or Delivered} \\
0 & \text{otherwise}
\end{cases}
$$

where \(b_{\text{Sam}}\), \(b_{\text{escrow}}\) and \(b_{\text{Remi}}\) are the USDC balances (in base units) of Sam, the escrow contract and Remi, counting only this pass's money, and \(P = 25{,}000{,}000\) is the price. The first equation says no path creates or destroys money. The second says the escrow holds the full price exactly while the deal is open.

> [!EXAMPLE] One honest run, balance by balance
> Start: \(25{,}000{,}000 + 0 + 0 = 25{,}000{,}000\). After `fund()`: \(0 + 25{,}000{,}000 + 0\), and the state is Funded. After `deliver()` nothing moves — only `state` changes. After `release()`: \(0 + 0 + 25{,}000{,}000\). If Remi had never delivered, `timeout()` after the deadline would give \(25{,}000{,}000 + 0 + 0\) again. In every state the three balances add up to \(P\).

One detail surprises almost everyone: **the escrow never "contains" the USDC.** USDC is itself a contract on Base (`0x8335…2913`) whose storage holds a table of balances. "The escrow holds 25 USDC" means that USDC's table has an entry `escrow address → 25,000,000`. So `fund()` does not receive money. It *calls* the USDC contract and asks it to move 25,000,000 units from Sam's entry to the escrow's entry. That is only allowed because Sam first approved the escrow to do so ([[erc20]] explains approvals).

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="One transaction calling two contracts">
<defs><marker id="smart-contracts-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="8" width="644" height="190" rx="12" class="fx-area-ok fx-dash"/>
<text x="20" y="28" class="fx-t-ok">one transaction: every step succeeds, or none of it happened</text>
<rect x="20" y="60" width="110" height="46" rx="8" class="fx-hl"/><text x="75" y="80" text-anchor="middle" class="fx-t-b">Sam</text><text x="75" y="97" text-anchor="middle" class="fx-t-sm">signs the tx</text>
<line x1="130" y1="83" x2="222" y2="83" class="fx-line-hl" marker-end="url(#smart-contracts-ah2)"/><text x="176" y="74" text-anchor="middle" class="fx-t-hl">fund()</text>
<rect x="226" y="52" width="180" height="62" rx="8" class="fx-btc"/><text x="316" y="76" text-anchor="middle" class="fx-t-b">HarborPassEscrow</text><text x="316" y="96" text-anchor="middle" class="fx-t-sm">state: Created → Funded</text>
<line x1="406" y1="83" x2="490" y2="83" class="fx-line" marker-end="url(#smart-contracts-ah2)"/><text x="448" y="74" text-anchor="middle" class="fx-t-sm">transferFrom</text>
<rect x="494" y="52" width="150" height="62" rx="8" class="fx-box2"/><text x="569" y="76" text-anchor="middle" class="fx-t-b">USDC contract</text><text x="569" y="96" text-anchor="middle" class="fx-t-sm">0x8335…2913</text>
<text x="474" y="140" class="fx-t-sm fx-mono">bal[Sam]    − 25,000,000</text>
<text x="474" y="160" class="fx-t-sm fx-mono">bal[escrow] + 25,000,000</text>
<text x="226" y="140" class="fx-t-sm">writes its own storage</text>
<text x="226" y="160" class="fx-t-sm">(slot 0 = Funded, slot 1 = deadline)</text>
<text x="20" y="222" class="fx-t-bad">If Sam never approved the escrow, transferFrom reverts —</text>
<text x="20" y="240" class="fx-t-bad">and the escrow's own state change is undone as well: the state stays Created.</text>
</svg>
<figcaption>Figure 2 · Composability. Sam's single transaction calls the escrow, and the escrow calls USDC. Each contract changes only its own storage, and the whole chain of calls is atomic. Programs that call each other freely like this are what DeFi builders call “money legos” ([[defi-intro]]).</figcaption>
</figure>

### ③ Calling a contract: who pays, and how much

Every transaction pays for the work it causes, and only EOAs sign transactions. So the **sender pays for the whole chain of calls**, including the escrow's call into USDC (unless a sponsor pays instead, a trick [[account-abstraction]] explains). The gas bill has three parts:

$$
g_{\text{tx}} = \max\!\big(21{,}000 + g_{\text{data}} + g_{\text{exec}} - r,\;\; g_{\text{floor}}\big)
$$

where \(21{,}000\) is the fixed cost of any transaction, \(g_{\text{data}}\) is the calldata charge (4 gas per zero byte, 16 per non-zero byte), \(g_{\text{exec}}\) is the gas the EVM burns running the code, \(r\) is any storage refund (at most a fifth of the total, see [[storage-layout]]), and \(g_{\text{floor}}\) is the minimum that EIP-7623 imposes on data-heavy transactions. The fee is then \(g_{\text{tx}}\) times the effective gas price from [[gas-eip1559]].

> [!EXAMPLE] The counter's gas, computed by the engine
> The first `increment()` writes a zero slot to 1: \(g_{\text{exec}} = 22{,}144\). Its 4 bytes of calldata are all non-zero: \(g_{\text{data}} = 4 \times 16 = 64\). Total \(21{,}000 + 64 + 22{,}144 = 43{,}208\) gas. At Remi's Base maximum fee of 0.012 gwei that is at most \(43{,}208 \times 0.012 = 518.5\) gwei \(\approx 0.00000052\) ETH, about $0.0014 at an illustrative $2,700 per ETH. The *second* `increment()` only updates a non-zero slot: \(21{,}064 + 5{,}044 = 26{,}108\) gas. **Creating new state is the expensive part** — the theme of [[storage-layout]].

Real contracts do more work. A real USDC `transfer` typically uses roughly 40,000–65,000 gas; at the illustrative Base price of 0.006 gwei per gas from [[gas-eip1559]] that is 240–390 gwei, about $0.0007–0.0011. On Ethereum mainnet, the same gas at the late-September 2026 median of roughly 0.074 gwei (base fee plus tip) costs about 12 times more: still about a cent. In the 2021 and 2024 fee peaks it was 100–1,000 times more. (Base also charges a small fee for posting data to L1; [[rollups]] explains it.)

Two rules follow from "the sender pays":

- **A failed call is still paid for.** If `release()` reverts, every state change is undone, but the gas already burned is not refunded. The nodes did the work. This is why Mallory's failed attempts are not free.
- **Reading is free, writing is not.** A wallet or a web page can call view functions such as `state()` or `price()` through `eth_call` as often as it likes. Only state changes need a transaction.

### ④ What contracts cannot do — and why

Every limit of smart contracts follows from one requirement: **thousands of nodes must re-run the same code and get bit-for-bit the same result**, today and years from now when a new node replays history.

<figure>
<svg viewBox="0 0 660 210" role="img" aria-label="Four things a contract cannot do and the workaround for each">
<rect x="10" y="10" width="315" height="90" rx="10" class="fx-box"/><text x="24" y="34" class="fx-t-b">No internet</text><text x="24" y="56" class="fx-t-sm">each node would get a different answer</text><text x="24" y="84" class="fx-t-ok">→ oracles post data in a transaction</text>
<rect x="335" y="10" width="315" height="90" rx="10" class="fx-box"/><text x="349" y="34" class="fx-t-b">No secrets</text><text x="349" y="56" class="fx-t-sm">all code and storage is public</text><text x="349" y="84" class="fx-t-ok">→ commitments, ZK proofs, off-chain keys</text>
<rect x="10" y="110" width="315" height="90" rx="10" class="fx-box"/><text x="24" y="134" class="fx-t-b">No fair dice by itself</text><text x="24" y="156" class="fx-t-sm">block data is known or steerable</text><text x="24" y="184" class="fx-t-ok">→ commit–reveal, RANDAO, VRF</text>
<rect x="335" y="110" width="315" height="90" rx="10" class="fx-box"/><text x="349" y="134" class="fx-t-b">No alarm clock</text><text x="349" y="156" class="fx-t-sm">code runs only when someone calls</text><text x="349" y="184" class="fx-t-ok">→ users or paid keepers call it</text>
</svg>
<figcaption>Figure 3 · The four walls of the sandbox. Each follows from determinism and openness; each has a standard way around it, and each workaround brings back a little trust.</figcaption>
</figure>

**No internet.** Suppose the escrow wanted to charge "25 dollars' worth of ETH at the current price" and could call a price API. Every node would call it at a slightly different moment and get a slightly different number, and a node syncing next year would get today's price instead. The nodes would compute different states and could never agree. Run it yourself:

::demo[smart-contracts-oracle]

The fix is an **oracle**: someone submits the price *in a transaction*, and from then on it is just data in the chain that every node reads identically. The contract can't check whether the price is true. Who you trust to post it is the whole subject of [[oracles]].

**No secrets.** Everything a contract stores is visible to anyone who runs a node. Marking a Solidity variable `private` only stops *other contracts* from reading it; `eth_getStorageAt` reads any slot directly ([[storage-layout]] shows how). A password check inside a contract protects nothing. Hidden values need commitments ([[commitments]]) or zero-knowledge proofs ([[zk-intuition]]).

**No fair dice by itself.** The obvious sources of randomness — block hashes, timestamps — are either known in advance or steerable by whoever builds the block. Games like Harbor's loot boxes need commit–reveal schemes or verifiable random functions (VRF).

**No alarm clock.** Nothing happens without a transaction. The escrow's seven-day deadline does not fire by itself: someone must call `timeout()`. That is why it lets *anyone* do so. Real protocols pay "keepers" to make such calls on time.

The protocol also imposes **hard size limits**. A contract's runtime code may be at most 24,576 bytes (EIP-170), and since the Fusaka upgrade (December 2025) one transaction may use at most \(2^{24} = 16{,}777{,}216\) gas (EIP-7825). The escrow's 1,725 bytes are far below the first limit.

> [!WARN] A bug is forever — unless someone kept a key
> Deployed code cannot be edited. If `timeout()` had a bug, every escrow ever deployed from it would carry it. The common fix is an **upgradeable proxy**: users call a small contract that forwards to replaceable logic ([[deploy-upgrade]]). But whoever can upgrade can also change the rules — including where the money goes. When you read a contract, always ask: can anyone change this code, and who holds that key?

### ⑤ “Code is law” vs reality, and the state of play (2026)

Early Ethereum culture had a slogan: **code is law**. Whatever the code allows is, by definition, allowed. History has tested it.

> [!HISTORY] The DAO, 2016
> The DAO was an investment fund run entirely by a contract. On June 17, 2016, an attacker used a re-entrancy bug (the contract sent ETH *before* updating its records, so it could be called again mid-payment) to drain **3.6 million ETH**, about a third of the fund. By "code is law" this was legal. Ethereum's community disagreed: a hard fork at block 1,920,000 on July 20, 2016 returned the funds to investors. The minority who refused kept the original chain running as **Ethereum Classic**. In November 2017 a user took ownership of the shared library contract behind the Parity multisig wallets and self-destructed it; every wallet that depended on it was bricked, freezing over 500,000 ETH. No fork rescued those funds.

The honest summary is that **code is the first law, not the only one**. In 2025–26:

- Many contracts keep **admin keys**: upgrade rights, pause switches and blocklists. USDC's issuer can freeze addresses, and the GENIUS Act requires US stablecoin issuers to be able to freeze and burn tokens under lawful orders.
- **Chains themselves intervened**: Sui validators froze about $162M after the Cetus exploit (May 2025), and Arbitrum's Security Council froze 30,766 ETH after the KelpDAO incident (2026).
- **Most money is lost around the code, not in it.** Chainalysis counted $2.2B stolen in 2024 and more than $3.4B in 2025. The largest single theft, Bybit (about $1.44–1.5B, February 2025), came from a compromised wallet interface that showed the signers a harmless-looking transaction, not from a contract bug.

> [!FACT] Tools and limits, as of September 2026
> - **Languages**: Solidity 0.8.37 (September 10, 2026) is current; its default target is the `osaka` EVM, and it is maintained by the Argot Collective. Vyper 0.4.3 is the stable alternative.
> - **Tooling**: Foundry v1.8.3 and Hardhat 3.18.0; OpenZeppelin Contracts 5.6.1 on npm (5.7.0 released on GitHub).
> - **EVM changes**: EOF, a long-planned overhaul of the bytecode format, was rejected for Fusaka and is in neither of the next two planned upgrades.
> - **Next upgrade**: Glamsterdam would raise the contract size limit to 64 KiB (EIP-7954) and reprice storage. It is scheduled for Sepolia on October 6, 2026; mainnet is targeted for Q4 2026 with no date set, so it is not live.

## @analogy
Picture a vending machine standing in a glass case in the town square. The rules are printed on the front: "Insert 25 coins. Press Remi's button when the goods arrive. If nothing arrives in seven days, press Sam's button to get the coins back." The glass is clear, so anyone can inspect the gears. And there isn't just one machine. Every town in the country has an identical copy. Whenever someone presses a button, every copy turns its gears in lockstep, and the towns compare results. If one machine claims the coins went somewhere else, the others simply ignore it.

The coins aren't really inside the machine, either. They sit in the town bank's ledger, the USDC contract, under a line that says "held by the machine". The machine can only ask the bank to move them.

That picture carries most of this lesson. The printed rules and the gears are the public code. The coins' new line in the bank's ledger is storage. The lockstep copies are the nodes re-executing every call. The glass case is transparency: no secrets inside. The buttons only move when someone presses them, and pressing costs a small fee even when the machine refuses.

Where the analogy breaks: a real vending machine has an owner with a key who can open the case and fix a jammed gear. A contract usually has no such key — which is both its strength (Remi can't cheat) and its weakness (nobody can fix a bug), unless the builders deliberately installed a key, in which case you must trust whoever holds it. A real machine also sees the world, like the coins you drop in. A contract sees only what arrives in transactions.

## @misconceptions
- **“A smart contract is a legally binding contract, written in code.”** — It is a program, not a legal agreement. Whether an on-chain arrangement is enforceable in court depends on the law of the place, and most contracts on Ethereum (tokens, pools, escrows) are just software with rules.
- **“A contract runs by itself, like a server.”** — It runs only inside transactions that call it. Deadlines, interest payments and liquidations all need someone to send a transaction.
- **“`private` variables are secret.”** — `private` only hides them from other contracts. Every byte of storage is public to anyone who runs a node or queries `eth_getStorageAt`.
- **“Once deployed, a contract can never change.”** — The bytecode at an address can't be edited, but many contracts are proxies whose logic can be swapped by an admin. Check who holds the upgrade key.
- **“A failed transaction costs nothing.”** — The state changes are rolled back, but the gas burned up to the failure is still paid to the network.

## @takeaways
- A smart contract is code, storage and a balance at an address; it has no private key and acts only when a transaction or another contract calls it.
- Every node re-executes every call, so the same state and input always give the same result — this determinism is what lets strangers agree.
- Contracts compose: one transaction can call many contracts, and the whole chain of calls succeeds or reverts as one.
- The sender pays gas for all the work, even when the call fails; reading through `eth_call` is free.
- Contracts can't reach the internet, keep secrets, roll fair dice or wake themselves up; oracles, commitments, randomness beacons and keepers fill those gaps with some trust.
- “Code is law” holds only until admin keys, forks, freezes or courts step in; read who can change a contract before trusting it.

## @quiz
1. The escrow is in the Delivered state. Mallory sends a transaction calling `release()`. What happens?
   - [ ] The 25 USDC goes to Mallory, because anyone can call a public function
   - [x] The call reverts with `NotAllowed`, nothing changes, and Mallory still pays the gas
   - [ ] The transaction is rejected before it reaches a block, so Mallory pays nothing
   - [ ] The 25 USDC goes to Remi, because `release()` always pays the studio
   > `_move` checks `msg.sender` first and reverts unless the caller is Sam. A revert undoes all state changes, but the transaction is still included and its gas is paid. Even a call from Sam would pay the studio address fixed at deployment, never the caller.
2. After Sam calls `fund()`, where are the 25 USDC recorded?
   - [ ] In the escrow contract's own storage slot 0
   - [ ] In the escrow account's ETH balance field
   - [x] In the USDC contract's balance table, under the escrow's address
   - [ ] In Sam's wallet, marked as locked
   > A token balance is an entry in the token contract's storage. `fund()` asks USDC to move 25,000,000 units from Sam's entry to the escrow's entry. The escrow's own storage holds only `state` and `deadline`.
3. Why can't a contract simply call a web API for the ETH price?
   - [x] Every node must re-run the call and get an identical result, and a web answer differs between nodes and over time
   - [ ] APIs are too slow for 12-second blocks
   - [ ] Contracts are not allowed to use floating-point numbers
   - [ ] It would cost too much gas to open an internet connection
   > Determinism is the reason. Nodes calling an API at different moments, or years later while replaying history, would compute different states and could not reach consensus. Oracles solve this by putting the value into a transaction first.
4. The counter's first `increment()` costs 43,208 gas and the second only 26,108. What explains the difference?
   - [ ] The first call also paid to deploy the contract
   - [ ] The base fee fell between the two blocks
   - [ ] The second call had less calldata
   - [x] The first call wrote a new value into an empty storage slot, which costs far more than updating a non-zero slot
   > Both calls have the same 21,064 of intrinsic gas. Execution differs: turning slot 0 from 0 to 1 costs 22,144, and turning 1 into 2 costs 5,044. New state must be stored by every node forever, so it is priced highest.
5. Which statement about “code is law” is most accurate as of 2026?
   - [ ] It is guaranteed: no deployed contract's outcome has ever been reversed or frozen
   - [x] Code sets the first rules, but admin keys, validator or council freezes, and forks such as the 2016 DAO fork show that people can override it
   - [ ] It is obsolete: all major contracts are now controlled by courts
   - [ ] It only fails on Ethereum Classic
   > The DAO hard fork (2016), Sui's freeze after Cetus (2025), Arbitrum's Security Council freeze (2026) and stablecoin issuers' freeze powers all show human layers above the code. Most contracts still run exactly as written; the point is to know who can intervene.

## @further
- [Introduction to smart contracts (ethereum.org)](https://ethereum.org/en/developers/docs/smart-contracts/) — the official overview of contract accounts, deployment and calls.
- [Ethereum whitepaper (ethereum.org)](https://ethereum.org/en/whitepaper/) — where "a blockchain with a built-in Turing-complete programming language" was first proposed, with escrow-style examples.
- [Solidity documentation](https://docs.soliditylang.org/) — the language used in this lesson's escrow and in the whole Build tier.
- [OpenZeppelin Contracts 5.x documentation](https://docs.openzeppelin.com/contracts/5.x/) — the audited library behind `IERC20` and `SafeERC20`.
- [Ethereum history (ethereum.org)](https://ethereum.org/en/history/) — the official record of The DAO fork at block 1,920,000.
- [EIP-170: contract code size limit](https://eips.ethereum.org/EIPS/eip-170) — why runtime code stops at 24,576 bytes.

## @next
When Sam calls `fund()`, what exactly happens inside each node? The next lesson, [[evm]], opens the machine: a 256-bit stack, memory, storage and a gas meter, running one opcode at a time.
