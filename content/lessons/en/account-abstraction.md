---
id: account-abstraction
prereqs: custody, staying-safe, transactions, events-logs, deploy-upgrade
demo: account-abstraction
---

# Account Abstraction: ERC-4337, EIP-7702 & Smart Wallets

## @hook
A new Harbor player opens the game on a phone, touches the fingerprint sensor, and buys an early-access pass: no seed phrase, no ETH for gas. Behind that touch sit a smart account, a passkey signature checked by the precompile at `0x100`, and a paymaster Remi funds. This lesson shows how "the account" itself became programmable — and why one signature can now hand an entire account to Mallory.

## @bridge
In [[custody]] we met smart wallets as a promise — recovery, limits, passkeys — and in [[staying-safe]] we met their dark twin, EIP-7702 delegation phishing. [[deploy-upgrade]] then handed us the tools: CREATE2 counterfactual addresses and proxies that `DELEGATECALL` their logic. This lesson puts them together so that an account is code. It builds Idea ③ — ownership: who can move what, under which rules — on top of Idea ① — state: those rules now live in the world state as a contract.

## @intuition
An ordinary Ethereum account — an **EOA**, externally owned account — follows one rule: whatever its private key signs is valid. That rule is simple and brutal. Lose the key and the account is gone forever; leak it and everything goes with it. Gas must be paid in ETH, so a newcomer must buy ETH before doing anything at all. Every transaction does one thing. And the only signature the protocol understands is secp256k1 ECDSA ([[signatures]]), which the secure chip in a phone does not speak.

**Account abstraction** replaces that one fixed rule with a program. A **smart account** is a contract that decides for itself what counts as valid: a passkey signature, two of three family members, a session key limited to one game for one day. Someone else can pay its gas. It can batch "approve and buy" into one step and rotate its keys without changing its address.

There are two roads to this in September 2026, and they meet:

- **ERC-4337** (no protocol change): accounts are ordinary contracts. Users sign a **UserOperation** instead of a transaction; **bundlers** collect them from a separate mempool and submit them in batches to one audited contract, the **EntryPoint**, which checks each account's rules and lets a **paymaster** pay the gas.
- **EIP-7702** (live since Pectra, May 7, 2025): an existing EOA signs one **authorization**, and its empty code slot is set to a pointer, `0xef0100` followed by a contract address. From then on, calls to the EOA run that contract's code in the EOA's own context — the same trick as a proxy, applied to your wallet. The address, balance and history stay; the key keeps working.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="ERC-4337: the player signs a UserOperation, a bundler submits handleOps to the EntryPoint, which validates with the account and paymaster and then executes">
<defs><marker id="account-abstraction-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="130" height="64" rx="8" class="fx-hl"/>
<text x="75" y="64" text-anchor="middle" class="fx-t-b">Player's phone</text>
<text x="75" y="82" text-anchor="middle" class="fx-t-sm">passkey signs</text>
<text x="75" y="96" text-anchor="middle" class="fx-t-sm">a UserOperation</text>
<line x1="140" y1="72" x2="176" y2="72" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="158" y="64" text-anchor="middle" class="fx-t-sm">①</text>
<rect x="180" y="40" width="130" height="64" rx="8" class="fx-box"/>
<text x="245" y="64" text-anchor="middle" class="fx-t-b">Bundler</text>
<text x="245" y="82" text-anchor="middle" class="fx-t-sm">alt mempool,</text>
<text x="245" y="96" text-anchor="middle" class="fx-t-sm">simulates, pays gas</text>
<line x1="310" y1="72" x2="346" y2="72" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="328" y="64" text-anchor="middle" class="fx-t-sm">②</text>
<rect x="350" y="30" width="150" height="190" rx="10" class="fx-box2"/>
<text x="425" y="54" text-anchor="middle" class="fx-t-b">EntryPoint</text>
<text x="425" y="72" text-anchor="middle" class="fx-t-sm">handleOps(ops)</text>
<text x="425" y="100" text-anchor="middle" class="fx-t-sm">1. validation loop</text>
<text x="425" y="118" text-anchor="middle" class="fx-t-sm">2. execution loop</text>
<text x="425" y="136" text-anchor="middle" class="fx-t-sm">3. settle, refund,</text>
<text x="425" y="152" text-anchor="middle" class="fx-t-sm">UserOperationEvent</text>
<rect x="540" y="20" width="130" height="50" rx="8" class="fx-ok"/>
<text x="605" y="42" text-anchor="middle" class="fx-t-b">Smart account</text>
<text x="605" y="58" text-anchor="middle" class="fx-t-sm">validateUserOp</text>
<rect x="540" y="100" width="100" height="50" rx="8" class="fx-btc"/>
<text x="590" y="122" text-anchor="middle" class="fx-t-b">Paymaster</text>
<text x="590" y="138" text-anchor="middle" class="fx-t-sm">"Harbor pays"</text>
<rect x="540" y="180" width="130" height="50" rx="8" class="fx-box"/>
<text x="605" y="202" text-anchor="middle" class="fx-t-b">HarborShop</text>
<text x="605" y="218" text-anchor="middle" class="fx-t-sm">buyPass()</text>
<line x1="500" y1="52" x2="536" y2="45" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="518" y="40" text-anchor="middle" class="fx-t-sm">③</text>
<line x1="500" y1="118" x2="536" y2="124" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="518" y="112" text-anchor="middle" class="fx-t-sm">④</text>
<line x1="655" y1="70" x2="655" y2="176" class="fx-line-hl fx-dash" marker-end="url(#account-abstraction-ah)"/>
<text x="648" y="171" text-anchor="end" class="fx-t-hl">⑤ execute</text>
<path d="M425,220 C425,258 245,258 245,108" fill="none" class="fx-line-ok fx-dash" marker-end="url(#account-abstraction-ah)"/>
<text x="330" y="262" text-anchor="middle" class="fx-t-ok">⑥ bundler repaid from the paymaster's deposit</text>
</svg>
<figcaption>Figure 1 · ERC-4337 in one picture. The player never sends a transaction; the bundler does, and is repaid by the EntryPoint out of the paymaster's deposit. The account's own code — not the protocol — decides at step ③ whether the signature is good.</figcaption>
</figure>

> [!REMI] Onboarding without ETH
> Remi's plan for Harbor's 5,000 early players: each gets a smart account whose address is computed with CREATE2 before it exists, so the airdrop — 10,000,000 HBR shared among 5,000 players — can go straight to it. The account's key is a **passkey** created by the phone's secure chip — nothing to write down. Harbor runs a **paymaster** that pays the gas for game actions, up to a monthly quota per player. Sam, Harbor's first paying player, keeps the familiar EOA and can later point it at a vetted smart-account contract with EIP-7702.

> [!THINK] After Remi's EOA delegates to a smart-account contract with EIP-7702, is Remi's account safer than before?
> Predict before you open the answer.
> ---
> Not by itself. The original private key still has full power: it can sign transactions directly and can re-delegate to any other code. 7702 adds features (batching, sponsored gas, passkeys as extra signers) but removes no risk — and it adds one: a single malicious authorization can hand the whole account to someone else's code. Real key rotation needs an account whose rules are *only* code, such as an ERC-4337 account or, in future, native account abstraction.

We'll take it in six parts:

- ① ERC-4337: a UserOperation's journey and its gas bill
- ② Validation rules, factories and paymasters
- ③ What a smart account can do: passkeys, session keys, batching, recovery
- ④ EIP-7702: the type-4 transaction and the delegation pointer
- ⑤ Risks: delegation phishing, sweepers and the limits of 4337
- ⑥ State of play (September 2026) and native account abstraction

## @mechanics

### ① ERC-4337: a UserOperation's journey and its gas bill

Since EntryPoint v0.7 a user operation travels in packed form:

| Field | What it holds |
|---|---|
| `sender` | the smart account's address (it may not be deployed yet) |
| `nonce` | a 192-bit key plus a 64-bit sequence, so one account can run parallel nonce lanes |
| `initCode` | factory address + factory calldata, only on first use |
| `callData` | what the account should do, e.g. `execute(HarborShop, 0, buyPass())` |
| `accountGasLimits` | verification and call gas limits, 16 bytes each |
| `preVerificationGas` | gas the bundler charges for overhead the EntryPoint cannot meter, such as calldata |
| `gasFees` | max priority fee and max fee, 16 bytes each |
| `paymasterAndData` | paymaster address, its gas limits and its data (empty if the account pays) |
| `signature` | whatever the account's own validation expects |

The wallet signs `userOpHash` — an EIP-712 hash since EntryPoint v0.8 — and sends the operation with `eth_sendUserOperation` to a bundler. The bundler simulates it, packs \(N\) operations into one ordinary transaction calling `handleOps(ops, beneficiary)` on the EntryPoint, and pays that transaction's gas itself. The EntryPoint runs a **validation loop** (deploy the account if `initCode` is set, call `validateUserOp`, call the paymaster's `validatePaymasterUserOp`), then an **execution loop** (call the account with `callData`, then the paymaster's `postOp`), then charges the paymaster's or account's deposit for the gas used, pays the bundler's beneficiary, and emits a `UserOperationEvent` per operation ([[events-logs]]) — which is how explorers show who really acted inside a bundle.

All of this is extra work compared with a plain transaction, and it can be priced:

$$
\begin{aligned}
g_{\text{op}} &\approx \frac{21{,}000}{N} + g_{\text{data}} + g_{\text{verify}} + g_{\text{EP}} + g_{\text{pm}} + g_{\text{exec}} \\
g_{\text{EOA}} &= 21{,}000 + g'_{\text{data}} + g_{\text{exec}}
\end{aligned}
$$

where \(N\) is the number of operations sharing one bundle, \(g_{\text{data}}\) the calldata cost of this operation inside `handleOps` (and \(g'_{\text{data}}\) the calldata of a direct call), \(g_{\text{verify}}\) the account's key read and signature check, \(g_{\text{EP}}\) the EntryPoint's bookkeeping (touching the account, updating its nonce, the event), \(g_{\text{pm}}\) the paymaster's validation and deposit accounting plus a share of the payout to the bundler, and \(g_{\text{exec}}\) the game action itself — identical on both sides.

> [!EXAMPLE] One sponsored purchase, priced from the gas table
> Sam's account buys a pass (\(g_{\text{exec}} = 50{,}000\), assumed), paid by Harbor's paymaster, signed with a passkey on an L2, not the first use, \(N = 1\). The ABI-encoded `handleOps` call is 964 bytes (709 zero, 255 non-zero): \(g_{\text{data}} = 709 \times 4 + 255 \times 16 = 6{,}916\). Verification: two cold reads of the passkey \(2 \times 2{,}100\) plus the P-256 precompile 3,450 = 7,650. EntryPoint: cold account 2,600 + nonce update 5,000 + a 4-topic, 128-byte event \(375 + 4 \times 375 + 8 \times 128 = 2{,}899\), total 10,499. Paymaster: 2,600 + 5,000 + a 3,000-gas signature check = 10,600, plus 9,000 to pay the bundler. Sum: \(g_{\text{op}} \approx 115{,}665\) against \(g_{\text{EOA}} = 21{,}064 + 50{,}000 = 71{,}064\) — about 44,600 gas of overhead. With \(N = 10\) the shared parts shrink to 2,100 and 900 and the overhead falls to about 17,600. The first use, which deploys the account and stores its passkey, adds about 100,000 more. These are estimates from the protocol's gas table; real EntryPoint code adds a little.

Step through the flow and watch the bill build up:

::demo[account-abstraction-flow]

### ② Validation rules, factories and paymasters

A bundler pays gas up front and is repaid only if the operation's validation succeeds on chain. If validation could read anything — a price, a timestamp, another account's balance — an attacker could craft operations that pass simulation and fail on chain, and make the bundler pay for nothing. **ERC-7562** therefore restricts the validation phase: no environment opcodes such as `TIMESTAMP` or `BLOCKHASH`, storage access only to the account's own and "associated" slots, and more freedom only for entities (factories, paymasters) that lock a **stake** in the EntryPoint and build a reputation with bundlers. Operations that break the rules are simply not accepted by honest bundlers.

**Factories** make counterfactual accounts real. `initCode` names a factory and its arguments; on first use the EntryPoint calls it, and it deploys the account with CREATE2 at the address everyone already knew ([[deploy-upgrade]]). Accounts are often tiny ERC-1167 clones or ERC-1967 proxies in front of one audited implementation, so each deployment stores only a few dozen bytes plus the owner's key.

**Paymasters** decouple who acts from who pays. Common designs:

- **Sponsoring** — the app pays, as Harbor does for game actions; usually the paymaster also checks a signature from the app's server, so it pays only for operations the server approved (a "verifying paymaster").
- **ERC-20 paymaster** — the user pays in a token such as USDC; the paymaster fronts the ETH and collects the token in `postOp`.
- **Deposit and stake** — every paymaster keeps an ETH deposit in the EntryPoint, from which gas is paid, and a stake that bundlers watch.

A sponsor must budget:

$$
B = U \times n \times g \times p
$$

where \(U\) is the number of users sponsored, \(n\) the operations per user per period, \(g\) the gas per operation, and \(p\) the gas price.

> [!EXAMPLE] Harbor's monthly gas budget
> 5,000 players, 20 sponsored operations each per month, 150,000 gas per operation (the estimate above plus headroom), Base at the illustrative 0.006 gwei used throughout Stage 4: \(B = 5{,}000 \times 20 \times 150{,}000 \times 0.006 \text{ gwei} = 9 \times 10^{7} \text{ gwei} = 0.09\) ETH a month — about $243 at an illustrative $2,700, or under 5 cents per player. The same bill on L1 at the 2021 peak of about 50 gwei would be 750 ETH. Because a paymaster pays for anyone who passes its rules, Harbor also caps operations per account per day, so a bot farm cannot drain the deposit.

::demo[account-abstraction-paymaster]

### ③ What a smart account can do: passkeys, session keys, batching, recovery

- **Passkeys.** A passkey is a WebAuthn credential: a P-256 (secp256r1) key pair generated inside a phone's or laptop's secure hardware, released only after a fingerprint or face check, and synced by the platform. Ethereum's native curve is secp256k1, so verifying a passkey used to take a large pure-Solidity verifier. Now the precompile `P256VERIFY` at address `0x100` does it for **3,450 gas on L2s** (RIP-7212) and **6,900 gas on L1** since Fusaka (EIP-7951, December 3, 2025).
- **Session keys.** A temporary key allowed a narrow set of actions — say, calling `HarborShop.buyPass` for at most 10 USDC per day until Sunday. The game client holds it, so players are not prompted for every move; the same idea lets AI agents spend within limits ([[agent-payments]]).
- **Batching.** "Approve USDC and buy the pass" becomes one operation that either fully succeeds or fully fails; OpenZeppelin ships an ERC-7821 batch executor.
- **Recovery and multisig.** Guardians (a second device, a friend, a service) can rotate the signing key after a delay; a treasury can require 2 of 3 signers. The address never changes, so nothing has to be migrated.
- **Modules.** ERC-7579 standardizes plug-in validators, executors and hooks, so wallets and apps can share components.

Here is the core of a passkey account — simplified: a real passkey signs a WebAuthn envelope around the challenge rather than the raw hash, which dedicated WebAuthn verification libraries handle, and production accounts add batching, nonce lanes and upgrades:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IAccount, PackedUserOperation} from
    "@openzeppelin/contracts/interfaces/draft-IERC4337.sol";
import {P256} from
    "@openzeppelin/contracts/utils/cryptography/P256.sol";

/// @title HarborAccount: a minimal passkey smart account (teaching)
contract HarborAccount is IAccount {
    error NotEntryPoint(address caller);
    error CallFailed(bytes reason);
    address public immutable entryPoint; // e.g. EntryPoint v0.9
    bytes32 public immutable qx; // passkey public key (P-256), x
    bytes32 public immutable qy; // passkey public key (P-256), y
    constructor(address ep, bytes32 x, bytes32 y) {
        (entryPoint, qx, qy) = (ep, x, y);
    }

    /// @notice Called by the EntryPoint: 0 = valid, 1 = bad signature
    function validateUserOp(PackedUserOperation calldata op,
        bytes32 opHash, uint256 missingFunds) external returns (uint256)
    {
        if (msg.sender != entryPoint) revert NotEntryPoint(msg.sender);
        (bytes32 r, bytes32 s) =
            abi.decode(op.signature, (bytes32, bytes32));
        if (missingFunds > 0) { // prefund when there is no paymaster
            (bool paid, ) = msg.sender.call{value: missingFunds}("");
            if (!paid) revert CallFailed("");
        }
        return P256.verify(opHash, r, s, qx, qy) ? 0 : 1;
    }

    /// @notice Runs one call; only the EntryPoint may trigger it
    function execute(address to, uint256 v, bytes calldata d) external {
        if (msg.sender != entryPoint) revert NotEntryPoint(msg.sender);
        (bool ok, bytes memory ret) = to.call{value: v}(d);
        if (!ok) revert CallFailed(ret);
    }
}
```

Note what is *not* there: no `tx.origin`, no ECDSA, no protocol rule about keys. The account returns 0 or 1 and the EntryPoint obeys. `P256.verify` uses the precompile where it exists and falls back to Solidity elsewhere.

### ④ EIP-7702: the type-4 transaction and the delegation pointer

EIP-7702 added transaction type `0x04` ([[transactions]]): the fields of an EIP-1559 transaction plus an `authorization_list`. Each entry is `[chain_id, address, nonce, y_parity, r, s]`, signed by the account that wants code — the **authority** — over

$$
\text{digest} = \text{keccak256}\big(\texttt{0x05} \,\|\, \text{rlp}([\text{chain\_id}, \text{address}, \text{nonce}])\big)
$$

where `0x05` is a domain byte that keeps authorizations from ever being confused with a transaction signature, `chain_id` is the chain the authorization is valid on (0 = every chain), address is the delegate contract, and nonce is the authority's nonce at the moment the authorization is processed.

A node processes the list in order. For each entry it checks that `chain_id` is 0 or the current chain, recovers the authority from the signature, checks that the authority's code is empty or already a delegation, and checks the nonce. If all pass, it sets the authority's code to the 23-byte **delegation designator** `0xef0100 ‖ address` and increments the authority's nonce; if any check fails, that entry is **skipped** and the transaction runs anyway. The prefix `0xef` is safe to use because EIP-3541 forbids ordinary contracts from starting with it ([[deploy-upgrade]]). Delegating to address 0 clears the code again.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="EIP-7702: Remi's account keeps its key, nonce, balance and storage; its code is a pointer to a delegate contract">
<defs><marker id="account-abstraction-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="310" height="180" rx="10" class="fx-hl"/>
<text x="165" y="42" text-anchor="middle" class="fx-t-b">Remi's account 0xF4Fc…0fd8</text>
<rect x="24" y="54" width="282" height="28" rx="5" class="fx-box"/><text x="32" y="72" class="fx-t-sm">private key: still valid, still in charge</text>
<rect x="24" y="88" width="282" height="28" rx="5" class="fx-box"/><text x="32" y="106" class="fx-t-sm">nonce, balance, storage, history: unchanged</text>
<rect x="24" y="122" width="282" height="28" rx="5" class="fx-area-hl"/><text x="32" y="140" class="fx-t-sm">code: 0xef0100 ‖ 0xE83d…b6A3 (23 bytes)</text>
<text x="165" y="180" text-anchor="middle" class="fx-t-sm">set by one signed authorization; persists</text>
<text x="165" y="194" text-anchor="middle" class="fx-t-sm">until replaced or cleared</text>
<line x1="306" y1="136" x2="386" y2="80" class="fx-line-hl" marker-end="url(#account-abstraction-ah2)"/>
<rect x="390" y="40" width="280" height="64" rx="8" class="fx-box2"/>
<text x="530" y="64" text-anchor="middle" class="fx-t-b">Delegate contract (code only)</text>
<text x="530" y="82" text-anchor="middle" class="fx-t-sm">a call to Remi's address runs this code</text>
<text x="530" y="96" text-anchor="middle" class="fx-t-sm">in Remi's context: Remi's storage, ETH</text>
<line x1="306" y1="140" x2="386" y2="162" class="fx-line-bad fx-dash" marker-end="url(#account-abstraction-ah2)"/>
<rect x="390" y="136" width="280" height="56" rx="8" class="fx-bad"/>
<text x="530" y="158" text-anchor="middle" class="fx-t-b">Mallory's sweeper</text>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">one phishing signature points here instead</text>
</svg>
<figcaption>Figure 2 · EIP-7702 turns an EOA into a proxy of itself. Everything that made the account yours stays, including the key — which is why a delegation adds power but no protection, and why a malicious one takes everything.</figcaption>
</figure>

> [!EXAMPLE] Remi's authorization and type-4 transaction, signed for real
> On Base Remi's nonce is 1 (the 0.005 ETH thank-you used 0). If Remi sends the type-4 transaction personally, the transaction consumes nonce 1 *before* the list is processed, so the authorization must carry nonce **2** — the most common 7702 mistake is signing nonce 1 and seeing the authorization silently skipped. With `chain_id` 8453 and Harbor's delegate `0xE83d…b6A3` (a teaching address), the digest is `0x7971…0c04`, and the signature recovers to Remi's address. The signed transaction is 205 bytes starting `0x04f8ca…`, with hash `0x31e5…e136`. Intrinsic gas: \(21{,}000 + 25{,}000 \times 1 = 46{,}000\); because Remi's account already exists, 12,500 of the per-authorization charge is refunded, capped at a fifth of the gas used: \(46{,}000 - \min(12{,}500,\ 9{,}200) = 36{,}800\) if nothing else runs. Afterwards Remi's code is the 23-byte designator and the nonce is 3. If Harbor's relayer sends the transaction instead (and pays the gas), Remi signs only the authorization, with nonce 1. Either way the authorization uses up Remi's nonce 1, so Remi signs all of this only as a rehearsal and never broadcasts it: on Base, nonce 1 is kept for deploying HBR ([[deploy-token]]).

Four properties matter in practice. The delegation **persists** across transactions until replaced or cleared. The **key keeps full control**: it can still sign ordinary transactions and new authorizations. The delegate's code uses the **EOA's own storage**, so switching between delegates with different layouts can corrupt state — well-built delegates keep their variables in ERC-7201 namespaces ([[deploy-upgrade]]). And EntryPoint v0.8 added native 7702 support, so a delegated EOA can also be the `sender` of ERC-4337 operations, with bundlers and paymasters.

### ⑤ Risks: delegation phishing, sweepers and the limits of 4337

> [!WARN] One signature, the whole account
> An ERC-20 approval exposes one token up to one amount; a 7702 authorization hands the account's *code* to someone else. If Mallory gets Sam to sign an authorization for Mallory's "sweeper" contract, any later call to Sam's address runs Mallory's code, which can move every token and every wei — including funds that arrive later. An authorization with `chain_id` 0 is valid on every chain where the nonce matches. A careful wallet therefore never lets a website request a delegation and delegates only to a short list of audited contracts; users should never sign one from a web page.

The numbers show the pattern. In early June 2025, Wintermute reported that more than 97% of 7702 delegations pointed to copy-paste sweeper contracts, mostly on keys that were already compromised: attackers who hold a stolen key delegate it so that bots sweep whatever arrives, even the ETH a victim sends to rescue tokens. As of September 2026, BundleBear still lists a sweeper nicknamed "CrimeEnjoyor" among the most-used delegation targets, with about 2.34 million delegations counted. Scam Sniffer's 2025 report flags 7702 "batch" signatures as an emerging phishing vector, and one August 2025 loss was reportedly about $1.54M.

ERC-4337 has its own trade-offs:

- **Cost.** As computed in ①, roughly 40,000 extra gas per simple operation when bundles are small — and they are: BundleBear counts 1.298 billion user operations in 855 million bundle transactions, about 1.5 operations per bundle. On L2s, where gas is cheap and the data fee dominates, this matters less than on L1.
- **Centralization points.** A few bundlers carry most traffic, the alternative mempool is small, and each EntryPoint version is a single contract that everyone must trust — new versions mean migrations.
- **Account bugs.** The account is code; a bug in validation is a bug in the lock. Audited implementations and module standards reduce, but do not remove, that risk ([[audits]]).
- **The EOA root in 7702.** A 7702 account cannot rotate away a leaked key. That is the job of pure contract accounts today and of native account abstraction tomorrow.

### ⑥ State of play (September 2026) and native account abstraction

> [!FACT] Account abstraction, as of September 2026
> - **ERC-4337** is Final. EntryPoint releases: v0.6 (April 2023, `0x5FF1…2789`), v0.7 (February 2024, `0x0000000071727De22E5E9d8BAf0edAc6f37da032`, packed operations), v0.8 (March 2025, `0x4337084d9e255ff0702461cf8895ce9e3b5ff108`, native 7702 support), v0.9 (November 2025, `0x433709009B8330FDa32311DF1C2AFA402eD8D009`). BundleBear counts about 67.8M accounts that have sent at least one operation, 1.298B operations and $14.39M of gas paid by paymasters, with Base and Polygon dominating.
> - **EIP-7702** (Pectra, May 7, 2025): BundleBear counts about 61.2M live 7702 smart accounts across tracked chains; on Ethereum mainnet about 12.3M live accounts, 26.2M authorizations and 6.85M set-code transactions. Top targets include Simple7702Account, TokenPocket, Coinbase Wallet and MetaMask's delegator — and the CrimeEnjoyor sweeper.
> - **Passkeys**: P-256 verification at `0x100` on L2s (RIP-7212) and on L1 since Fusaka (EIP-7951, 6,900 gas).
> - **Products**: Safe reports 57M+ Safes and $60B+ secured (self-reported); Coinbase's passkey smart wallet ships as Base Account; MetaMask's Smart Accounts Kit offers hybrid, multisig and 7702-upgraded accounts with ERC-7715 permissions; OpenZeppelin Contracts 5.4+ includes `Account`, signers for ECDSA, P-256, RSA and 7702, and ERC-7579 and ERC-7821 support.
> - **Native AA**: EIP-7701 is withdrawn and RIP-7560 is still a rollup draft. The L1 path is **EIP-8141 "Frame Transactions"** (type `0x06`, draft), chosen as a headliner for the Hegotá upgrade together with FOCIL. Client teams can start implementing in late Q4 2026, and ethereum.org lists Hegotá for 2027.

Why frame transactions matter beyond convenience: the EF's protocol team aims for an L1 that is quantum-resistant across execution, consensus and data by December 2029, and native account abstraction is the planned migration path for execution — the way accounts can move off ECDSA to post-quantum signatures without changing their address ([[open-problems]]).

For Harbor the design settles like this. New players get counterfactual passkey accounts and a paymaster with per-player caps, so the first session needs neither a seed phrase nor ETH. Harbor's admin keys stay in a multisig behind a timelock ([[opsec]]). Remi's own EOA stays an EOA on a hardware wallet — or delegates only to a vetted contract, never at a website's request. [[dapp-frontend]] wires these accounts into Harbor's web shop.

## @analogy
An EOA is a front-door key. Whoever holds it walks in, and the door asks nothing else. Lose it and you sleep outside forever; copy it and a burglar walks in as you. You also have to carry cash for every delivery, because the door only accepts coins.

A smart account is a building with a concierge desk and a written rulebook. The rulebook says who may enter: your fingerprint, or two of your three family members, or the cleaner only on Tuesdays and only into the kitchen (a session key). The building manager — the paymaster — can agree to pay the couriers, so guests need no cash. The couriers — bundlers — gather many deliveries into one trip, and the central post office — the EntryPoint — checks each delivery against each building's rulebook before handing anything over.

EIP-7702 is keeping your old front-door key but installing a concierge at your own door. Now you can use the rulebook's comforts — but the old key still opens everything, and if a smooth-talking stranger convinces you to sign up *their* concierge, that concierge lets anyone carry your furniture out.

Where the analogy breaks: the rulebook is public code that anyone can read in advance, and it is enforced by mathematics rather than a person who might be bribed or tired. And the post office cannot be bargained with: an operation either satisfies the account's code exactly or does not happen at all.

## @misconceptions
- **"A smart wallet means someone else holds my crypto."** — The account is your own contract, and its signing key (for example a passkey) stays on your device. It becomes custodial only if the recovery design gives a company control.
- **"Gasless means free."** — Someone pays: a paymaster funded by the app, like Harbor's roughly 0.09 ETH a month, or a token-paymaster that charges you in USDC.
- **"EIP-7702 turns my EOA into a contract and retires the private key."** — The key keeps full control; the delegation persists until replaced; delegating to address 0 clears it.
- **"ERC-4337 required a hard fork."** — It runs entirely on contracts and an alternative mempool. The forks that helped were EIP-7702 (Pectra) and the P-256 precompile (Fusaka).
- **"Signing a 7702 authorization is like approving one token."** — It delegates the whole account's code: every asset, now and in the future, until revoked.
- **"Passkeys are just seed phrases on a phone."** — They are P-256 keys held in secure hardware and synced by the platform; the trust moves to the device and the platform's account recovery, which is a different set of risks.

## @takeaways
- Account abstraction replaces "whatever the key signs" with a contract's rules: any signature scheme, sponsored gas, batching, limits and recovery.
- ERC-4337 does it without a fork: UserOperations → bundlers → one EntryPoint → the account's `validateUserOp` and an optional paymaster; each simple operation costs roughly 40,000 extra gas when bundles are small.
- A paymaster budget is \(B = U \times n \times g \times p\) — for Harbor on Base about 0.09 ETH a month for 5,000 players.
- EIP-7702's type-4 transaction sets an EOA's code to `0xef0100 ‖ delegate` via an authorization over keccak256(0x05 ‖ rlp([chain_id, address, nonce])); the key still rules and the delegation persists.
- Most 7702 abuse is sweepers and delegation phishing; wallets should delegate only to vetted contracts, never to a website's request, and never with chain_id 0.
- Native AA on L1 is planned as EIP-8141 frame transactions in Hegotá, also the path off ECDSA toward post-quantum signatures.

## @quiz
1. Remi sends a type-4 transaction from nonce 1 that includes an authorization signed by Remi. Which nonce must the authorization carry?
   - [ ] 0, the nonce of Remi's first transaction
   - [ ] 1, the same as the transaction
   - [x] 2, because the transaction consumes nonce 1 before the authorization list is processed
   - [ ] Any nonce, because authorizations ignore nonces
   > The sender's nonce is incremented first; each authorization must then match the authority's current nonce. Signing 1 is the classic mistake: the authorization is skipped and the transaction runs without setting any code. If a relayer sends the transaction, Remi's authorization uses nonce 1.
2. In ERC-4337, who pays the network for the gas of a user operation at the moment it is included?
   - [ ] The user's EOA, which must hold ETH
   - [x] The bundler, which is then repaid by the EntryPoint from the account's or paymaster's deposit
   - [ ] The EntryPoint contract out of its own treasury
   - [ ] Nobody: user operations are gas-free
   > The bundler sends the `handleOps` transaction and pays for it; the EntryPoint reimburses its beneficiary from deposits. That is why bundlers simulate first and why ERC-7562 limits what validation may do.
3. Why does ERC-7562 forbid validation code from reading things like `TIMESTAMP` or another account's storage?
   - [ ] To make accounts cheaper to deploy
   - [ ] Because the EVM cannot execute those opcodes inside a contract account
   - [ ] To hide the user's identity from the bundler
   - [x] So an operation that passes the bundler's simulation cannot be made to fail on chain, leaving the bundler to pay for nothing
   > Validation that depends on changeable state can be invalidated between simulation and inclusion. Restricting it protects bundlers from griefing; staked factories and paymasters earn more freedom.
4. Why did passkey wallets become cheap on Ethereum L1 in December 2025?
   - [ ] Passkeys switched to the secp256k1 curve
   - [x] Fusaka added the P256VERIFY precompile at `0x100` (EIP-7951), verifying a P-256 signature for 6,900 gas
   - [ ] ERC-4337 moved signature checks off chain
   - [ ] Bundlers started verifying signatures for free
   > Passkeys use P-256 (secp256r1), not Ethereum's secp256k1. Before the precompile, accounts needed a large Solidity verifier; now it is one precompile call — 6,900 gas on L1, 3,450 on L2s under RIP-7212.
5. A website asks Sam to sign an EIP-7702 authorization with chain_id 0 for a "Harbor rewards booster" contract. What is the main danger?
   - [x] The authorization is valid on every chain where Sam's nonce matches, and the contract would run with full control of Sam's account there
   - [ ] It only lets the contract read Sam's balance
   - [ ] It expires after one block, so there is no danger
   - [ ] It can only spend HBR, the token named on the page
   > A delegation gives code control of the whole account, not one token, and chain_id 0 widens it to every chain. This is exactly how sweeper phishing works; wallets should never pass such a request from a website.
6. Harbor sponsors 5,000 players × 20 operations a month × 150,000 gas at 0.006 gwei on Base. What is the monthly budget?
   - [ ] 0.9 ETH
   - [ ] 0.009 ETH
   - [x] 0.09 ETH
   - [ ] 90 ETH
   > \(5{,}000 \times 20 \times 150{,}000 = 1.5 \times 10^{10}\) gas; \(\times\, 0.006\) gwei \(= 9 \times 10^{7}\) gwei \(= 0.09\) ETH, about $243 at an illustrative $2,700.

## @further
- [ERC-4337: Account Abstraction Using Alt Mempool](https://github.com/ethereum/ERCs/blob/master/ERCS/erc-4337.md) — the UserOperation, EntryPoint, bundler and paymaster specification.
- [EIP-7702: Set Code for EOAs](https://eips.ethereum.org/EIPS/eip-7702) — the type-4 transaction, the authorization digest and the processing rules.
- [EIP-7951: P-256 precompile](https://eips.ethereum.org/EIPS/eip-7951) — passkey verification on L1 since Fusaka.
- [EIP-8141: Frame Transactions](https://eips.ethereum.org/EIPS/eip-8141) — the draft for native account abstraction chosen for Hegotá.
- [eth-infinitism account-abstraction releases](https://github.com/eth-infinitism/account-abstraction/releases) — EntryPoint versions and changes.
- [BundleBear](https://www.bundlebear.com/) — live ERC-4337 and EIP-7702 adoption dashboards.
- [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) — the sister course on smart accounts, session keys and spending policies for AI agents.

## @next
Every user operation, every log and every deployment competes for the same 60 million gas in each Ethereum block — and paymasters only make sense because Harbor runs on a chain where gas costs a fraction of a cent. Why not simply make Ethereum's blocks bigger and skip the L2? [[scaling-problem]] opens the scaling trilemma.
