---
id: deploy-upgrade
prereqs: accounts-state, transactions, storage-layout, events-logs
demo: deploy-upgrade
---

# Deployment & Upgrades: CREATE2, Proxies & Immutability

## @hook
HBR's address on Base Sepolia is fixed before a single byte of HBR exists: `0x4D68…Fc53`, the last 20 bytes of a hash of Remi's address and the number 0. Deployment is that predictable, and the code it leaves at the address can never be edited. Yet many contracts do change, through a proxy — and whoever holds the proxy's key holds the contract.

## @bridge
[[storage-layout]] showed where a contract keeps its data, and [[events-logs]] showed that every log carries the emitting contract's address. This lesson asks how code gets to an address in the first place: what a deployment transaction runs, how CREATE and CREATE2 compute the address, and how "immutable" code is swapped behind a proxy. It builds Idea ① — state: code is part of the world state, written once — and Idea ③ — ownership: whoever can upgrade a contract owns its rules.

## @intuition
A contract is deployed by an ordinary transaction with one odd feature: it has no recipient. Its data field carries **init code**, a small program the EVM runs exactly once. The init code does the setup a constructor describes — writes the first values into storage, fixes immutable values — and finishes by handing back a second program, the **runtime code**. The EVM stores that runtime code at a brand-new address, and from then on every call to the address runs it. Nothing can edit it later: there is no "replace code" instruction.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="A deployment: the creation transaction carries init code, the EVM runs it once, and the returned runtime code is stored at a new address">
<defs><marker id="deploy-upgrade-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="100" rx="8" class="fx-box"/>
<text x="85" y="52" text-anchor="middle" class="fx-t-b">Creation tx</text>
<text x="85" y="74" text-anchor="middle" class="fx-t-sm">to: (empty)</text>
<text x="85" y="92" text-anchor="middle" class="fx-t-sm">data: init code</text>
<text x="85" y="110" text-anchor="middle" class="fx-t-sm">+ constructor args</text>
<line x1="160" y1="80" x2="186" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="190" y="30" width="150" height="100" rx="8" class="fx-hl"/>
<text x="265" y="52" text-anchor="middle" class="fx-t-b">EVM runs it once</text>
<text x="265" y="74" text-anchor="middle" class="fx-t-sm">write first storage</text>
<text x="265" y="92" text-anchor="middle" class="fx-t-sm">bake in immutables</text>
<text x="265" y="110" text-anchor="middle" class="fx-t-sm">RETURN runtime bytes</text>
<line x1="340" y1="80" x2="366" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="370" y="30" width="150" height="100" rx="8" class="fx-box2"/>
<text x="445" y="52" text-anchor="middle" class="fx-t-b">Checks</text>
<text x="445" y="74" text-anchor="middle" class="fx-t-sm">≤ 24,576 bytes</text>
<text x="445" y="92" text-anchor="middle" class="fx-t-sm">no leading 0xEF</text>
<text x="445" y="110" text-anchor="middle" class="fx-t-sm">200 gas per byte</text>
<line x1="520" y1="80" x2="546" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="550" y="30" width="120" height="100" rx="8" class="fx-ok"/>
<text x="610" y="52" text-anchor="middle" class="fx-t-b">New account</text>
<text x="610" y="74" text-anchor="middle" class="fx-t-sm">code (fixed)</text>
<text x="610" y="92" text-anchor="middle" class="fx-t-sm">storage</text>
<text x="610" y="110" text-anchor="middle" class="fx-t-sm">balance, nonce 1</text>
<text x="175" y="160" text-anchor="middle" class="fx-t-sm">21,000 + 32,000 + calldata</text>
<text x="175" y="176" text-anchor="middle" class="fx-t-sm">+ 2 per 32-byte init word</text>
<text x="445" y="160" text-anchor="middle" class="fx-t-sm">code deposit: 200 × runtime size</text>
<text x="610" y="160" text-anchor="middle" class="fx-t-sm">address: CREATE</text>
<text x="610" y="176" text-anchor="middle" class="fx-t-sm">or CREATE2 (②)</text>
<text x="340" y="202" text-anchor="middle" class="fx-t-hl">the constructor lives only in the init code and never runs again</text>
</svg>
<figcaption>Figure 1 · A deployment. The init code runs once and returns the runtime code, which becomes the account's permanent code. Most of the cost is the deposit: 200 gas for every byte of runtime code stored.</figcaption>
</figure>

Where does the new address come from? There are two recipes, and both are pure arithmetic — no registry, no coordination:

- **CREATE** (every deployment transaction, and the `CREATE` instruction) hashes the deployer's address together with its **nonce**, the number of transactions it has sent. It works like house numbers handed out in order: the first building a developer puts up gets number 0.
- **CREATE2** (only the `CREATE2` instruction, so only through a factory contract) hashes the factory's address, a chosen 32-byte **salt**, and the hash of the init code. It works like reserving a plot by filing the blueprint in advance: the plot number follows from who files, the label, and the exact blueprint.

> [!REMI] HBR's address, before HBR exists
> When Remi deploys HBR on Base Sepolia ([[deploy-token]]), it is the account's first transaction on that chain, so the nonce is 0 and HBR will live at `createAddress(Remi, 0)` = `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`. Remi can write that address into the game's config, the airdrop script and the docs before deploying. The chain id appears nowhere in the formula, so on any chain where the same account deploys at nonce 0, the address is the same.

> [!THINK] Remi's thank-you transfer of 0.005 ETH to Sam used nonce 0 on Base mainnet. Can HBR still land at `0x4D68…Fc53` on Base mainnet?
> Predict before you open the answer.
> ---
> Not from Remi's account with CREATE. Nonces only go up, and on Base nonce 0 is already spent, so Remi's next deployment there — Remi's second Base transaction — lands at `createAddress(Remi, 1)` = `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`. That is exactly what happens: **mainnet HBR lives at `0x81e2…DB18`**, while the testnet copy stays at `0x4D68…Fc53`, and every later Harbor lesson on Base mainnet (the pool, the DAO, the airdrop) uses `0x81e2…DB18`. Teams that want one address everywhere avoid the trap in one of two ways: a **fresh, dedicated deployer key** that sends nothing but deployments, so its nonces match on every chain, or **CREATE2 through a factory** that sits at the same address on every chain. [[deploy-token]] walks through Harbor's mainnet deployment.

Code that can never change is a feature: HBR holders can read the token once and know its rules for good. It is also a risk: a bug is permanent too. The standard escape hatch is a **proxy**: a small contract that holds the storage and the balance, and forwards every call to a separate **implementation** (logic) contract with `DELEGATECALL` — "run that code, but on my storage". To upgrade, an admin points the proxy at a new implementation; the address, balances and data stay where they are. **An upgradeable contract is exactly as trustworthy as whoever controls the pointer.**

We'll take it in six parts:

- ① Init code, runtime code and what a deployment costs
- ② The two address formulas: CREATE and CREATE2
- ③ Proxies: `DELEGATECALL` and the EIP-1967 slots
- ④ The patterns: transparent, UUPS, beacon, diamond, clones
- ⑤ What goes wrong: collisions, initializers, SELFDESTRUCT, admin keys
- ⑥ State of play (2026) and the immutability trade-off

## @mechanics

### ① Init code, runtime code and what a deployment costs

A deployment transaction has an empty `to` field; its data is the init code, and constructor arguments are simply ABI-encoded bytes appended to it. The EVM creates the account with nonce 1 (EIP-161), runs the init code in that account's context, and takes whatever the code returns with `RETURN` as the runtime code. Three rules apply to that output: it may not start with the byte `0xEF`, because EIP-3541 reserves that prefix (EIP-7702's delegation marker `0xef0100` uses it today); it may not exceed **24,576 bytes** (EIP-170); and every byte costs gas to store. The init code itself may be up to 49,152 bytes (EIP-3860). The total gas is

$$
\begin{aligned}
g_{\text{deploy}} = {} & 21{,}000 + 32{,}000 + g_{\text{data}} + 2\left\lceil \tfrac{|\text{init}|}{32} \right\rceil \\
& + g_{\text{init}} + 200\,|\text{runtime}|
\end{aligned}
$$

where 21,000 is the base cost of every transaction, 32,000 the creation surcharge, \(g_{\text{data}}\) the calldata cost of the init code (16 gas per non-zero byte, 4 per zero byte), \(2\lceil |\text{init}|/32 \rceil\) the EIP-3860 charge per 32-byte word of init code, \(g_{\text{init}}\) the gas the init code burns while it runs, and \(200\,|\text{runtime}|\) the code deposit — 200 gas for every byte of runtime code stored.

> [!EXAMPLE] Deploying HarborShopV1 (the contract in ④)
> Compiled with solc 0.8.37 (optimizer on, 200 runs), its init code is 2,484 bytes, 2,349 of them non-zero, and its runtime code is 2,235 bytes. Running the init code in the teaching EVM burns 24,057 gas (mostly one fresh storage slot and one log). Total: \(21{,}000 + 32{,}000 + 38{,}124 + 156 + 24{,}057 + 200 \times 2{,}235 = 562{,}337\) gas, of which the deposit, 447,000, is 79%. At the illustrative Base price of 0.006 gwei used for Remi's transfer, that is \(562{,}337 \times 0.006 \text{ gwei} \approx 0.0000034\) ETH — under one cent at an illustrative $2,700. At a quiet L1 price of about 0.1 gwei it is about 0.000056 ETH, some 15 cents; at the 50 gwei of the 2021 peaks it would have been about 0.028 ETH. A maximum-size contract pays \(24{,}576 \times 200 = 4{,}915{,}200\) gas for the deposit alone.

Solidity's `constructor` exists only in the init code: it never appears in the runtime code and can never run again. Values declared `immutable` are computed during init and written straight into the runtime bytes, which is why reading one costs 3 gas instead of a storage read's 2,100.

### ② The two address formulas: CREATE and CREATE2

$$
\text{addr}_{\text{CREATE}} = \text{keccak256}\big(\text{rlp}([\text{sender}, \text{nonce}])\big)[12{:}32]
$$

where rlp is Ethereum's byte encoding from [[transactions]], sender is the deploying account (an EOA sending a creation transaction, or a contract executing `CREATE`), nonce is its nonce at that moment, and \([12{:}32]\) means "keep the last 20 of the 32 bytes".

$$
\begin{aligned}
\text{addr}_{\text{CREATE2}} = \text{keccak256}\big(& \texttt{0xff} \,\|\, \text{deployer} \,\|\, \text{salt} \\
& \|\, \text{keccak256}(\text{init})\big)[12{:}32]
\end{aligned}
$$

where \(\|\) is byte concatenation, deployer is the contract executing `CREATE2`, salt is any 32-byte value it chooses, and init is the complete init code, constructor arguments included. The leading `0xff` byte guarantees that this input can never equal an RLP-encoded `[sender, nonce]`, so the two recipes never hash the same bytes.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="CREATE hashes sender and nonce; CREATE2 hashes 0xff, factory, salt and the init-code hash">
<defs><marker id="deploy-upgrade-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="165" y="20" text-anchor="middle" class="fx-t-b">CREATE</text>
<text x="505" y="20" text-anchor="middle" class="fx-t-b">CREATE2</text>
<rect x="30" y="34" width="130" height="34" rx="6" class="fx-hl"/><text x="95" y="56" text-anchor="middle" class="fx-t-sm">sender 0xF4Fc…0fd8</text>
<rect x="170" y="34" width="130" height="34" rx="6" class="fx-ok"/><text x="235" y="56" text-anchor="middle" class="fx-t-sm">nonce 0</text>
<rect x="360" y="34" width="50" height="34" rx="6" class="fx-box2"/><text x="385" y="56" text-anchor="middle" class="fx-t-sm">0xff</text>
<rect x="416" y="34" width="84" height="34" rx="6" class="fx-hl"/><text x="458" y="56" text-anchor="middle" class="fx-t-sm">factory</text>
<rect x="506" y="34" width="70" height="34" rx="6" class="fx-ok"/><text x="541" y="56" text-anchor="middle" class="fx-t-sm">salt</text>
<rect x="582" y="34" width="90" height="34" rx="6" class="fx-gold"/><text x="627" y="56" text-anchor="middle" class="fx-t-sm">H(init code)</text>
<line x1="165" y1="68" x2="165" y2="96" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<line x1="515" y1="68" x2="515" y2="96" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<rect x="60" y="100" width="210" height="34" rx="6" class="fx-box"/><text x="165" y="122" text-anchor="middle" class="fx-t-sm">rlp → keccak256 → last 20 bytes</text>
<rect x="410" y="100" width="210" height="34" rx="6" class="fx-box"/><text x="515" y="122" text-anchor="middle" class="fx-t-sm">concatenate → keccak256 → last 20</text>
<line x1="165" y1="134" x2="165" y2="162" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<line x1="515" y1="134" x2="515" y2="162" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<rect x="60" y="166" width="210" height="34" rx="6" class="fx-box2"/><text x="165" y="188" text-anchor="middle" class="fx-t-b">0x4D68…Fc53 (HBR)</text>
<rect x="410" y="166" width="210" height="34" rx="6" class="fx-box2"/><text x="515" y="188" text-anchor="middle" class="fx-t-b">0x7c38…437a</text>
<text x="165" y="226" text-anchor="middle" class="fx-t-sm">depends on history: how many txs came first</text>
<text x="515" y="226" text-anchor="middle" class="fx-t-sm">depends on content: who, which salt, which code</text>
<line x1="340" y1="30" x2="340" y2="236" class="fx-line-muted fx-dash"/>
</svg>
<figcaption>Figure 2 · The two recipes. Neither contains a chain id. CREATE follows the deployer's history (its nonce); CREATE2 follows the content (factory, salt, init code), so it can be predicted and repeated across chains regardless of what else the deployer did.</figcaption>
</figure>

> [!EXAMPLE] Both formulas, byte by byte
> **CREATE.** `rlp([Remi, 0])` is 23 bytes: `0xd6` (a list of 22 bytes), `0x94` (a 20-byte string), Remi's 20 address bytes, and `0x80` (nonce 0 encodes as the empty string). Its keccak256 is `0x1e81c7cfa09c91c396cdf227` followed by `4d6865ed…e6fcfc53`; dropping the first 12 bytes gives HBR's Base Sepolia address, `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`. With nonce 1 the last RLP byte becomes `0x01` and the address becomes `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18` — HBR's Base mainnet address.
> **CREATE2.** Deployer `0x4e59…956C` (a widely used deterministic-deployment factory), salt = keccak256("harbor-v1") = `0xc287…9fb5`, init code = the demo's 62-byte counter, whose keccak256 is `0x859f…46c2`. Result: `0x7c3874D224dB96Be22d7371927c76B8f5784437a`, on every chain where that factory exists. Change the constructor argument inside the init code from 0 to 1 and the address becomes `0xFbD0…3eB5`.

What CREATE2 makes possible:

- **Counterfactual addresses.** The address is known before deployment, can receive funds, and needs to be deployed only when first used. ERC-4337 smart accounts rely on this: a new player's account address exists — it can be displayed, funded and airdropped to — before the account contract is deployed in the player's first transaction ([[account-abstraction]]).
- **The same address on many chains.** That needs the same factory address, salt and init code on each chain. The factory itself had to reach the same address everywhere. The deterministic-deployment factory that Foundry uses by default was created by a pre-signed legacy transaction that carries no chain id, sent from a one-time address whose private key nobody knows, so anyone can replay that exact transaction on a new chain. EIP-7997, scheduled for Glamsterdam, plans to make a deterministic factory a built-in predeploy instead.
- **Uniqueness by content.** A different constructor argument, compiler version or setting changes the init code and therefore the address. One factory, one salt and one init code can deploy only once: a second attempt finds code already there and `CREATE2` returns 0 (try it in the demo below).

**Same address, not the same contract.** An address on one chain tells you nothing about the same address on another: it may be empty, hold different code, or belong to whoever deployed there first. Before sending funds to "the same address on another chain", check the code that actually sits there.

### ③ Proxies: DELEGATECALL and the EIP-1967 slots

`DELEGATECALL` runs another contract's code inside the caller's context: the caller's storage, the caller's address, the original `msg.sender` and `msg.value`. A proxy is a contract whose fallback function does one thing — copy the calldata, `DELEGATECALL` the implementation, and pass back whatever it returns or reverts with. Because the logic runs on the proxy's storage, the proxy keeps every piece of state and every balance, and each event is emitted with the proxy's address ([[events-logs]]).

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="A proxy holds storage and forwards calls with DELEGATECALL to a logic contract; an admin can change the pointer">
<defs><marker id="deploy-upgrade-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="80" width="110" height="44" rx="8" class="fx-box"/>
<text x="65" y="100" text-anchor="middle" class="fx-t-b">Remi</text>
<text x="65" y="116" text-anchor="middle" class="fx-t-sm">setPrice(…)</text>
<line x1="120" y1="102" x2="176" y2="102" class="fx-line" marker-end="url(#deploy-upgrade-ah3)"/>
<rect x="180" y="30" width="220" height="170" rx="10" class="fx-hl"/>
<text x="290" y="52" text-anchor="middle" class="fx-t-b">Proxy (users' address)</text>
<rect x="194" y="64" width="192" height="26" rx="5" class="fx-box"/><text x="202" y="81" class="fx-t-sm">slot 0 · owner = Remi</text>
<rect x="194" y="94" width="192" height="26" rx="5" class="fx-box"/><text x="202" y="111" class="fx-t-sm">slot 1 · price = 25,000,000</text>
<rect x="194" y="124" width="192" height="26" rx="5" class="fx-box2"/><text x="202" y="141" class="fx-t-sm">slot 0x3608…2bbc · → V1</text>
<text x="290" y="172" text-anchor="middle" class="fx-t-sm">storage · balance · events</text>
<text x="290" y="188" text-anchor="middle" class="fx-t-sm">fallback: DELEGATECALL</text>
<line x1="400" y1="102" x2="486" y2="102" class="fx-line-hl" marker-end="url(#deploy-upgrade-ah3)"/>
<text x="443" y="94" text-anchor="middle" class="fx-t-sm">DELEGATECALL</text>
<rect x="490" y="72" width="180" height="60" rx="8" class="fx-box2"/>
<text x="580" y="96" text-anchor="middle" class="fx-t-b">HarborShopV1</text>
<text x="580" y="114" text-anchor="middle" class="fx-t-sm">code only (logic)</text>
<rect x="490" y="160" width="180" height="46" rx="8" class="fx-box"/>
<text x="580" y="180" text-anchor="middle" class="fx-t-b">HarborShopV2</text>
<text x="580" y="196" text-anchor="middle" class="fx-t-sm">new logic, same layout</text>
<line x1="386" y1="137" x2="486" y2="178" class="fx-line-bad fx-dash" marker-end="url(#deploy-upgrade-ah3)"/>
<rect x="10" y="212" width="370" height="40" rx="8" class="fx-area-bad"/>
<text x="195" y="236" text-anchor="middle" class="fx-t-bad">admin: multisig + timelock → new pointer = upgrade</text>
</svg>
<figcaption>Figure 3 · The code comes from the logic contract, but storage, balance, address and events belong to the proxy. Changing one word — the implementation pointer — changes the rules for everyone who uses the address.</figcaption>
</figure>

The proxy must remember where its implementation is, and that pointer must never collide with a variable the implementation declares — the implementation writes to the proxy's slots 0, 1, 2 … as if they were its own. EIP-1967 fixes standard, collision-proof slots:

$$
s = \text{keccak256}(\text{label}) - 1
$$

where label is a fixed string and the subtraction is done on the hash read as a 256-bit number. For `"eip1967.proxy.implementation"` the slot is `0x3608…2bbc` (the hash itself ends in `…2bbd`); for `"eip1967.proxy.admin"` it is `0xb531…6103`, and for `"eip1967.proxy.beacon"` it is `0xa3f0…3d50`. Subtracting 1 leaves a number with no known keccak256 preimage, so no Solidity mapping entry or dynamic-array element — whose slots are keccak256 outputs ([[storage-layout]]) — can ever land there. Block explorers read these slots to offer "Read as Proxy", and the standard `Upgraded(address indexed implementation)` event tells indexers when the pointer moves.

Implementations increasingly keep their own variables in namespaces as well. OpenZeppelin v5 uses ERC-7201 namespaced storage:

$$
s = \text{keccak256}\big(\text{keccak256}(\text{id}) - 1\big) \mathbin{\&} \lnot\,\texttt{0xff}
$$

where id is a namespace name, the inner result is ABI-encoded as a 256-bit number before the outer hash, and the mask clears the last byte so that a struct of up to 256 slots fits in the namespace. For OpenZeppelin's `Initializable` (id `openzeppelin.storage.Initializable`) the formula gives `0xf0c5…6a00`; Solidity 0.8.35 added an `erc7201(...)` builtin that computes it at compile time.

Now run a naive proxy against an EIP-1967 proxy in the teaching EVM. The delegate calls, storage writes and gas below are real executions:

::demo[deploy-upgrade-proxy]

### ④ The patterns: transparent, UUPS, beacon, diamond, clones

| Pattern | Where the upgrade function lives | Strength | Typical risk |
|---|---|---|---|
| Transparent (OZ `TransparentUpgradeableProxy`) | in the proxy; only the admin, a `ProxyAdmin` contract, may call it | admin and users can never trigger each other's functions | an extra admin check on every call |
| UUPS (ERC-1822, OZ `UUPSUpgradeable`) | in the implementation (`upgradeToAndCall`) | a lean proxy, cheaper calls | upgrading to logic without the upgrade function freezes the proxy for good |
| Beacon | proxies ask one beacon contract for the implementation | upgrade thousands of proxies in one step | one key controls every proxy |
| Diamond (ERC-2535) | a table maps each selector to a "facet" contract | modular, beyond one contract's size limit | hard to audit |
| Minimal clone (ERC-1167) | nowhere: a 45-byte proxy with a fixed implementation | very cheap copies | not upgradeable, by design |

Harbor's shop sells the early-access pass Sam bought for 25 USDC. Prices, items and payment options will change, so it is written as UUPS logic:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Initializable} from
    "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import {UUPSUpgradeable} from
    "@openzeppelin/contracts/proxy/utils/UUPSUpgradeable.sol";

/// @title HarborShopV1: sells early-access passes (UUPS logic)
contract HarborShopV1 is Initializable, UUPSUpgradeable {
    error NotOwner(address caller);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);

    address public owner; // slot 0
    uint256 public price; // slot 1, in USDC base units

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers(); // the logic copy can never be set up
    }

    /// @notice Runs once, through the proxy, instead of a constructor
    function initialize(address owner_, uint256 price_)
        external initializer
    {
        (owner, price) = (owner_, price_);
    }

    /// @notice The owner sets a new pass price
    function setPrice(uint256 newPrice) external {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }

    /// @dev UUPS: the upgrade check lives in the logic contract
    function _authorizeUpgrade(address) internal view override {
        if (msg.sender != owner) revert NotOwner(msg.sender);
    }
}
```

Deploying it takes two contracts, and the initializer runs inside the proxy's own deployment, so nobody can slip in and call `initialize` first:

```solidity
// fragment: deploy the logic, then the proxy, initialised atomically
HarborShopV1 logic = new HarborShopV1();
ERC1967Proxy proxy = new ERC1967Proxy(
    address(logic),
    abi.encodeCall(HarborShopV1.initialize, (remi, 25_000_000))
);
// from now on, talk to the proxy's address only
HarborShopV1 shop = HarborShopV1(address(proxy));
```

### ⑤ What goes wrong: collisions, initializers, SELFDESTRUCT, admin keys

**Storage collisions.** There are two kinds. The proxy's own variable can sit in an ordinary slot — the naive proxy in the demo keeps its pointer in slot 1, and the first `setPrice` overwrites it. Or an upgrade reorders the implementation's variables:

```solidity
// fragment: HarborShopV2 storage, wrong and right
// WRONG: a new variable inserted in the middle
address public owner;       // slot 0
uint256 public discountBps; // slot 1  <- reads V1's price
uint256 public price;       // slot 2  <- reads 0: passes are free
// RIGHT: append only
address public owner;       // slot 0
uint256 public price;       // slot 1  (unchanged)
bool public paused;         // slot 2  (new)
```

In the wrong V2, `discountBps` reads the old price — 25,000,000 basis points, a 250,000% discount — and `price` reads an empty slot, so every pass is free. OpenZeppelin's upgrade plugins compare storage layouts before an upgrade and refuse incompatible ones; namespaced storage (③) removes most of the risk.

**Initializers.** A proxy never runs the implementation's constructor, so upgradeable contracts use an `initialize` function guarded to run once. Forgetting the guard, or leaving the implementation contract itself uninitialised, has cost fortunes.

> [!HISTORY] Parity, 2017: an initializer left open, twice
> In July 2017 the Parity multisig wallet's `initWallet` could be called again through the wallet's `delegatecall` catch-all fallback; an attacker made itself owner and took 153,037 ETH (about $30M at the time). In November 2017 a user called the initializer on the **shared library contract** that every Parity wallet delegated to, became its owner, and self-destructed it. Every wallet that pointed at the library was bricked; OpenZeppelin counted over 500,000 ETH frozen. Today's defense is one line in the implementation's constructor: `_disableInitializers()`.

**SELFDESTRUCT after EIP-6780.** Since Dencun (March 13, 2024), `SELFDESTRUCT` deletes a contract's code and storage only when it runs in the same transaction that created the contract; otherwise it merely sends the contract's ETH away. Two consequences: a Parity-style "kill the library" no longer erases code, and **metamorphic contracts** — deploy with CREATE2, self-destruct, redeploy different code at the same address — no longer work across transactions. On today's Ethereum, the code behind an address changes only through a proxy pointer or an EIP-7702 delegation ([[account-abstraction]]).

**The admin key.** An upgrade can change anything, so the key that can upgrade *is* the contract:

- **Nomad (August 1–2, 2022).** A routine upgrade initialized the bridge's Replica contract with `0x00` as a trusted root, so every message counted as proven; about $190M was drained in roughly 2.5 hours by the attacker and a crowd of copycats.
- **Bybit (February 21, 2025).** Signers approved what their screens showed as a routine transfer; the payload was a `delegatecall` that swapped Bybit's Safe for a malicious implementation. About $1.44–1.5B, the largest theft on record.
- **Drift (April 1, 2026).** Admin rights sat with a 2-of-5 multisig and no timelock; after a months-long social-engineering campaign compromised contributor keys, about $285M was lost.

A **timelock** makes every upgrade wait in public before it takes effect, which gives users a window to leave:

$$
T_{\text{lock}} > t_{\text{detect}} + t_{\text{exit}}
$$

where \(T_{\text{lock}}\) is the delay between announcing an upgrade and executing it, \(t_{\text{detect}}\) the time users or watchers need to notice and understand it, and \(t_{\text{exit}}\) the time they need to withdraw. For Harbor's shop with a 48-hour timelock, if spotting a malicious upgrade takes 12 hours and withdrawing takes 1 hour, then \(48 > 12 + 1\) and users can get out. With a zero timelock, as at Drift, the inequality fails for every honest user. [[opsec]] designs Harbor's admin setup (multisig → timelock → contracts), and [[l2-landscape]] shows the same inequality inside L2BEAT's stages.

### ⑥ State of play (2026) and the immutability trade-off

> [!FACT] Deployment and upgrades, as of September 2026
> - **Size limit.** Mainnet still caps contract code at 24,576 bytes. Glamsterdam's EIP-7954 raises it to 64 KiB (65,536 bytes) and init code to 128 KiB. Glamsterdam is not live: it forks Sepolia on October 6, 2026, and mainnet is targeted for Q4 2026 with no date.
> - **Deterministic deployment.** Glamsterdam also schedules EIP-7997, a deterministic factory predeploy. OpenZeppelin Contracts 5.7.0 (GitHub release, July 29, 2026; npm `latest` was still 5.6.1 on September 27) adds a `Create3` library.
> - **Tooling.** Solidity 0.8.35 (April 29, 2026) added the `erc7201(...)` builtin; the latest compiler is 0.8.37 (September 10, 2026).
> - **SELFDESTRUCT** has behaved per EIP-6780 since Dencun (March 13, 2024).

> [!REMI] Two contracts, two policies
> Remi decides that HBR stays **immutable**: a fixed supply of 100,000,000 HBR is only credible if nobody can later upgrade a `mint` function into it, and holders should be able to read the token once and be done. The shop sits behind a **UUPS proxy**, because prices and items will change — but its upgrade right belongs to a multisig behind a 48-hour timelock, and Harbor's indexer raises an alarm on every `Upgraded` event.

The trade-off, stated plainly: immutability gives users certainty and removes the most dangerous key, but bugs become permanent and fixes mean migrating to a new address. Upgradeability lets a team patch and extend, at the price of a standing trust assumption that is only as good as its keys, delays and monitoring. A common path is to launch upgradeable, harden the admin setup, and then lengthen the timelock or give up the upgrade right once the code has proven itself. Whichever you choose, say it clearly in the docs — users deserve to know who can change the rules.

## @analogy
A contract is a ship built in a dry dock. The build plan (init code) is used exactly once; what floats out (runtime code) is the ship, and its hull can never be rebuilt at sea. The harbour registry number (the address) is assigned either by the shipyard's order book — the yard's fifth ship gets number 5 (CREATE, the nonce) — or reserved in advance by filing the exact blueprint under a chosen label (CREATE2), so anyone can compute the number before the keel is laid.

A proxy is a ship where the hull, cargo and registry number stay put while the captain can be replaced. Passengers keep boarding the same ship at the same berth; only the person at the wheel changes. That works as long as each new captain reads the cargo manifest in the old order — hire one who thinks crate 2 is crate 1 and the cargo is mislabelled (a storage collision). And whoever is allowed to appoint captains effectively owns the ship: if that appointment happens overnight and in secret, passengers wake up somewhere they never agreed to go. A timelock is the rule that a new captain's name must be posted on the pier two days before they take the wheel, so anyone who distrusts them can disembark.

Where the analogy breaks: a real captain can improvise, while a logic contract does exactly what its code says and nothing else. And real registry numbers are handed out by an office you must trust, whereas contract addresses are computed by anyone from public inputs — no office, no permission.

## @misconceptions
- **"Smart contracts are immutable, so this token can't change."** — Only if it isn't behind a proxy. Check the EIP-1967 implementation slot or the explorer's proxy label; an upgradeable token can change completely.
- **"The same address on two chains is the same contract."** — Only if it was deployed there with the same inputs. It may be empty, hold different code or belong to someone else; check before sending funds.
- **"A CREATE2 address depends on the deployer's nonce."** — It depends only on the factory's address, the salt and the hash of the init code. That independence is the point.
- **"The implementation's constructor sets up the proxy."** — Constructors run only in the implementation's own deployment. Proxies use an `initialize` function, ideally called in the same transaction that deploys the proxy.
- **"SELFDESTRUCT deletes a contract."** — Since EIP-6780 (March 2024) only if it runs in the same transaction that created the contract; otherwise it just moves the ETH.
- **"Upgradeable is always safer, because bugs can be fixed."** — The upgrade key is often the biggest attack surface of all: Bybit and Drift were lost through admin control, not through a bug in the logic.

## @takeaways
- A deployment runs init code once; the returned runtime code becomes the account's permanent code, at 200 gas per byte and at most 24,576 bytes today.
- CREATE addresses are keccak256(rlp([sender, nonce])) — they follow the deployer's history; CREATE2 addresses hash 0xff, factory, salt and the init-code hash — they follow content and can be predicted and repeated across chains.
- HBR on Base Sepolia sits at createAddress(Remi, 0) = 0x4D68…Fc53; on Base mainnet, where nonce 0 was the thank-you, it sits at createAddress(Remi, 1) = 0x81e2…DB18. The same address on every chain needs a fresh deployer key used at the same nonce, or a CREATE2 factory.
- Proxies keep storage and forward calls with DELEGATECALL; EIP-1967 slots (keccak256(label) − 1) and append-only layouts prevent collisions, and initializers must be locked.
- Upgradeability is a trust assumption: protect the pointer with a multisig and a timelock long enough that users can detect and exit.

## @quiz
1. Which inputs determine the address of a contract Remi deploys with an ordinary creation transaction?
   - [ ] Remi's address, the chain id and the hash of the init code
   - [x] Remi's address and Remi's nonce at that moment
   - [ ] The hash of the init code and a salt Remi chooses
   - [ ] The block number and the transaction index
   > CREATE hashes rlp([sender, nonce]) — nothing else. No chain id, no code, no block data. That is why the same account at the same nonce gets the same address on every chain, and why a spent nonce can never be recovered.
2. Harbor deploys the same shop logic through the same CREATE2 factory with the same salt on Base and on Arbitrum, but passes a different owner address to the constructor on Arbitrum. What happens?
   - [ ] Both deployments land at the same address, because the salt is the same
   - [ ] The Arbitrum deployment fails with an address collision
   - [x] The addresses differ, because constructor arguments are part of the init code that CREATE2 hashes
   - [ ] The addresses differ, because CREATE2 includes the chain id
   > CREATE2 hashes keccak256(init code), and constructor arguments are appended to the init code. Change one argument and the address changes; the chain id plays no part.
3. A naive proxy stores its implementation address in slot 1, and the implementation declares `owner` in slot 0 and `price` in slot 1. Remi calls `setPrice(25,000,000)` through the proxy. What happens next?
   - [ ] The price is stored safely; proxy and implementation have separate storage
   - [ ] The call reverts because the proxy protects slot 1
   - [ ] The implementation contract's own storage is updated
   - [x] The proxy's pointer becomes 0x…017d7840; later calls are forwarded to an address with no code and quietly do nothing
   > With DELEGATECALL the logic writes the proxy's storage, so its `price` lands on the proxy's pointer. Calling an address without code "succeeds" and returns nothing — the proxy is effectively bricked. EIP-1967's hashed slots exist to prevent this.
4. Why is the EIP-1967 implementation slot keccak256("eip1967.proxy.implementation") minus 1, rather than the hash itself?
   - [x] So that no known keccak256 preimage leads to it, and no mapping or dynamic-array slot can collide with it
   - [ ] So that it fits in 255 bits
   - [ ] Because slot numbers start from 1 in the EVM
   - [ ] To make the slot cheaper to read
   > Mapping and dynamic-array slots are keccak256 outputs of known inputs. A slot equal to "a hash minus 1" has no known preimage, so no Solidity-computed slot can land on it by accident.
5. A team upgrades its UUPS proxy to a new implementation that forgot to inherit `UUPSUpgradeable`. What is the consequence?
   - [ ] Nothing; the proxy keeps its own upgrade function
   - [x] The proxy can never be upgraded again, because the upgrade function lived in the implementation
   - [ ] All storage is wiped
   - [ ] The proxy automatically falls back to the previous implementation
   > In UUPS the upgrade function is part of the logic contract. Remove it and no code path can ever change the pointer again — which is why OpenZeppelin's `upgradeToAndCall` checks that the new implementation is itself UUPS-compatible.
6. Since EIP-6780, what does `SELFDESTRUCT` do in a contract deployed a year ago?
   - [ ] Deletes its code and storage, as before
   - [ ] Reverts the transaction
   - [x] Sends the contract's ETH to the target but leaves its code and storage in place
   - [ ] Deletes the code but keeps the storage
   > Since Dencun, deletion only happens when `SELFDESTRUCT` runs in the same transaction that created the contract. That ended "kill the library" bricking and metamorphic contracts that redeploy different code at one address.

## @further
- [EIP-1014: Skinny CREATE2](https://eips.ethereum.org/EIPS/eip-1014) — the CREATE2 formula and why the 0xff prefix is there.
- [EIP-1967: Proxy Storage Slots](https://eips.ethereum.org/EIPS/eip-1967) — the standard implementation, admin and beacon slots and their events.
- [ERC-7201: Namespaced Storage Layout](https://eips.ethereum.org/EIPS/eip-7201) — the namespace formula OpenZeppelin v5 uses.
- [EIP-6780: SELFDESTRUCT only in same transaction](https://eips.ethereum.org/EIPS/eip-6780) — the Dencun change that ended metamorphic contracts.
- [OpenZeppelin Contracts 5.x: Proxies](https://docs.openzeppelin.com/contracts/5.x/api/proxy) — Transparent, UUPS, beacon and ERC-1167 clones, with their caveats.
- [OpenZeppelin: The Parity Wallet Hack Reloaded](https://www.openzeppelin.com/news/parity-wallet-hack-reloaded) — how an uninitialised library froze the wallets.
- [EIP-7954 (contract size limit to 64 KiB)](https://eips.ethereum.org/EIPS/eip-7954) — the Glamsterdam proposal for larger contracts and init code.

## @next
A proxy lets one address keep its identity while its code changes. Now apply that idea to the most important address you own: your wallet. What if an account could decide for itself what counts as a valid signature, who pays its gas, and how to recover it? EIP-7702 literally writes a pointer — `0xef0100` plus an implementation address — into an ordinary account. [[account-abstraction]] opens up smart wallets.
