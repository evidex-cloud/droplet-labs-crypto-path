---
id: deploy-token
prereqs: token-features, dev-toolchain, deploy-upgrade
demo: deploy-token
---

# Deploy & Verify: From Testnet to Mainnet

## @hook
HBR's testnet address is known before the transaction is even signed: `0x4D68…Fc53`. On Base mainnet the same code from the same deployer lands at `0x81e2…DB18`. This lesson ships HBR v2 — script, dry run, broadcast, verification, handover of the admin key — and ends with the checklist that stands between a testnet token and real money.

## @bridge
[[token-features]] finished HarborToken v2; [[dev-toolchain]] set up Foundry, keystores and Base Sepolia; [[deploy-upgrade]] explained CREATE and CREATE2 and warned that Remi's Base nonce 0 is already spent. Now it all happens for real. The lesson builds Idea ③ — ownership: the deployer key and the admin role are the most powerful keys Harbor will ever hold, and most of this lesson is about moving them to safety — and Idea ① — state: a deployment is one state transition that creates an account holding code. Next, [[dapp-frontend]] connects a web page to the deployed token.

## @intuition
Deploying a contract is less mysterious than it sounds. It is an ordinary signed transaction with two differences: the `to` field is empty, and the `data` field carries the **init code** — the compiled constructor followed by the runtime code it will leave behind, with the constructor's arguments appended at the end. The network runs the constructor once, stores the runtime code at a new address and records that address in the receipt. From then on, anyone can call it.

What makes this a *process* rather than one command is that mistakes are permanent. A wrong constructor argument, a forgotten role or a leaked key cannot be patched later — HBR v2 is deliberately not upgradeable. So Remi moves through gates, and each gate has a question that must be answered "yes" before the next step:

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="The deployment pipeline: build and test, rehearse locally, Base Sepolia, verify, hand over admin, Base mainnet">
<defs><marker id="deploy-token-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="180" height="56" rx="10" class="fx-box"/><text x="110" y="54" text-anchor="middle" class="fx-t-b">① build &amp; test</text><text x="110" y="72" text-anchor="middle" class="fx-t-sm">forge build · forge test</text>
<rect x="250" y="30" width="180" height="56" rx="10" class="fx-box"/><text x="340" y="54" text-anchor="middle" class="fx-t-b">② rehearse locally</text><text x="340" y="72" text-anchor="middle" class="fx-t-sm">anvil · same script</text>
<rect x="480" y="30" width="180" height="56" rx="10" class="fx-hl"/><text x="570" y="54" text-anchor="middle" class="fx-t-b">③ Base Sepolia</text><text x="570" y="72" text-anchor="middle" class="fx-t-sm">dry run → broadcast</text>
<rect x="480" y="150" width="180" height="56" rx="10" class="fx-box"/><text x="570" y="174" text-anchor="middle" class="fx-t-b">④ verify</text><text x="570" y="192" text-anchor="middle" class="fx-t-sm">source ↔ bytecode</text>
<rect x="250" y="150" width="180" height="56" rx="10" class="fx-box"/><text x="340" y="174" text-anchor="middle" class="fx-t-b">⑤ hand over admin</text><text x="340" y="192" text-anchor="middle" class="fx-t-sm">grant Safe · renounce</text>
<rect x="20" y="150" width="180" height="56" rx="10" class="fx-btc"/><text x="110" y="174" text-anchor="middle" class="fx-t-b">⑥ Base mainnet</text><text x="110" y="192" text-anchor="middle" class="fx-t-sm">admin = Safe at deploy</text>
<line x1="200" y1="58" x2="248" y2="58" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="224" y="104" text-anchor="middle" class="fx-t-sm">all green?</text>
<line x1="430" y1="58" x2="478" y2="58" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="454" y="104" text-anchor="middle" class="fx-t-sm">same address?</text>
<line x1="570" y1="86" x2="570" y2="148" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="580" y="122" class="fx-t-sm">receipt ok?</text>
<line x1="480" y1="178" x2="432" y2="178" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="456" y="226" text-anchor="middle" class="fx-t-sm">full match?</text>
<line x1="250" y1="178" x2="202" y2="178" class="fx-line-btc" marker-end="url(#deploy-token-ah)"/><text x="226" y="226" text-anchor="middle" class="fx-t-sm">Remi has no role?</text>
</svg>
<figcaption>Figure 1 · Six steps, five gates. Everything up to ⑤ happens on a testnet with free test ETH; the mainnet run in ⑥ is the same script against a different RPC, after a checklist, with one change: the Safe is the constructor's admin argument, so the handover rehearsed in ⑤ is never needed on mainnet. The gate questions are the ones that, answered "no", should stop the launch.</figcaption>
</figure>

Three ideas carry most of the lesson.

**The address is decided before deployment.** A contract created by an account's transaction lives at the last 20 bytes of \(\text{keccak256}(\text{rlp}([\text{sender}, \text{nonce}]))\), where the nonce counts the sender's earlier transactions on that chain ([[deploy-upgrade]]). Remi's account has never sent anything on Base Sepolia, so HBR lands at `createAddress(Remi, 0)` = `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`. On Base mainnet Remi's nonce 0 went to the 0.005 ETH thank-you in Stage 1, so mainnet HBR — Remi's second Base transaction — lands at `createAddress(Remi, 1)` = `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`.

**Verification is a public proof, not a badge.** An explorer stores only bytecode. "Verified" means someone uploaded source code and compiler settings, the explorer (or Sourcify) recompiled them and got exactly the bytes at the address. After that, anyone can read what HBR does — including the absence of any hidden `mint`.

**The deployer walks away with power.** HBR v2's constructor gives `DEFAULT_ADMIN_ROLE` to the address passed as `admin`, which on testnet is Remi's everyday key. Until that role moves to a multisig, one phished laptop could grant itself `MINTER_ROLE`. So the last testnet step is a handover — grant the multisig, check, renounce — rehearsed while nothing is at stake. On mainnet Remi skips the handover entirely: the Safe is passed as `admin` in the constructor, so the role is never on the laptop, not even for one block.

> [!REMI] Deployment day on Base Sepolia
> Remi imports the key into an encrypted Foundry keystore named `remi`, gets a little test ETH from a Base Sepolia faucet, and runs the deploy script twice: once without `--broadcast` (a dry run that prints the predicted address `0x4D68…Fc53` and about 2.1M gas) and once with it. The receipt's `contractAddress` matches the prediction. At Base's price of about 0.006 gwei the deployment would cost about \(0.0000128\) ETH — some 3.5 cents at an illustrative $2,700 — and on the testnet it costs nothing real at all.

> [!THINK] Sam finds HBR on an explorer and sees "Contract source code not verified". Should Sam stay away?
> Predict before you open the answer.
> ---
> Unverified is not proof of malice — verification may simply not have been submitted yet. But it means nobody can read what the token does; a hidden mint or a honeypot rule ([[token-features]]) would be invisible. For a token you are asked to buy, approve or sign a permit for, "unverified" should be treated as a red flag until the team publishes the source and the match succeeds.

We'll take it in six parts:

- ① The project, the script and the broadcast
- ② The address: one deployer, two chains, three routes
- ③ Constructor arguments and what a deployment costs
- ④ Verification: proving which source sits at the address
- ⑤ After the broadcast: read it, list it, hand over the keys
- ⑥ From testnet to mainnet: checklist and state of play (2026)

## @mechanics

### ① The project, the script and the broadcast

Foundry reads its settings from `foundry.toml`. Two lines matter more than they look: since Foundry 1.0 the optimizer is **off by default**, and verification later needs exactly the settings used here, so Remi pins them. RPC URLs and the explorer key come from environment variables, never from the file:

```toml
[profile.default]
src = "src"
libs = ["lib"]
optimizer = true
optimizer_runs = 200
remappings = [
  "@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/",
]

[rpc_endpoints]
base_sepolia = "${BASE_SEPOLIA_RPC_URL}"
base = "${BASE_RPC_URL}"
```

The deployment itself is a Solidity script in `script/DeployHarbor.s.sol`. It predicts the address, deploys, and refuses to report success if the two disagree:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script, console} from "forge-std/Script.sol";
import {HarborToken} from "../src/HarborToken.sol";

/// Deploys HBR v2: Remi holds the supply; ADMIN is Remi on
/// testnet (handover rehearsal) and the Safe on mainnet.
contract DeployHarbor is Script {
    function run() external returns (HarborToken hbr) {
        address remi = vm.envAddress("REMI");
        address admin = vm.envAddress("ADMIN");
        address predicted =
            vm.computeCreateAddress(remi, vm.getNonce(remi));
        vm.startBroadcast(remi);
        hbr = new HarborToken(admin, remi);
        vm.stopBroadcast();
        require(address(hbr) == predicted, "unexpected address");
        console.log("HBR deployed at", address(hbr));
    }
}
```

Then, from the project folder:

```bash
cast wallet import remi --interactive
export REMI=0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8
export ADMIN=$REMI
cast nonce $REMI --rpc-url base_sepolia
forge script script/DeployHarbor.s.sol --rpc-url base_sepolia \
  --account remi --sender $REMI
forge script script/DeployHarbor.s.sol --rpc-url base_sepolia \
  --account remi --sender $REMI --broadcast
```

`cast wallet import` stores the key encrypted under a password; the key never appears in a file, a shell history or an environment variable (Remi's address is public, so exporting it is fine — the key is what stays locked). The first `forge script` is a **dry run**: Foundry forks the chain's current state, runs the script locally, prints the logs and the estimated gas, and sends nothing. The second adds `--broadcast`: Foundry signs the transaction with the keystore, sends it (with a gas limit 30% above the simulated amount by default), waits for the receipt and saves everything to `broadcast/DeployHarbor.s.sol/84532/run-latest.json`. That file is the deployment's record: transaction hash, contract address, gas used — commit it.

### ② The address: one deployer, two chains, three routes

$$
\text{addr} = \text{keccak256}\big(\text{rlp}([\text{sender}, \text{nonce}])\big)[12{:}32]
$$

where sender is the deploying account, nonce the number of transactions it has sent on *that* chain before this one, rlp the byte encoding from [[transactions]] and \([12{:}32]\) "keep the last 20 bytes". The formula contains no chain id and no code, which is why the result depends only on the deployer's history:

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Remi's transaction history on Base Sepolia and Base mainnet, and the CREATE2 route that gives one address on both">
<text x="20" y="26" class="fx-t-b">Base Sepolia (84532)</text>
<rect x="20" y="36" width="190" height="44" rx="8" class="fx-hl"/><text x="115" y="55" text-anchor="middle" class="fx-t-b">nonce 0: deploy HBR</text><text x="115" y="71" text-anchor="middle" class="fx-t-sm">→ 0x4D68…Fc53</text>
<rect x="222" y="36" width="190" height="44" rx="8" class="fx-box2"/><text x="317" y="55" text-anchor="middle" class="fx-t">nonce 1: grantRole(Safe)</text><text x="317" y="71" text-anchor="middle" class="fx-t-sm">admin → multisig</text>
<rect x="424" y="36" width="190" height="44" rx="8" class="fx-box2"/><text x="519" y="55" text-anchor="middle" class="fx-t">nonce 2: renounceRole</text><text x="519" y="71" text-anchor="middle" class="fx-t-sm">Remi drops admin</text>
<text x="20" y="112" class="fx-t-b">Base mainnet (8453)</text>
<rect x="20" y="122" width="190" height="44" rx="8" class="fx-box2"/><text x="115" y="141" text-anchor="middle" class="fx-t">nonce 0: 0.005 ETH to Sam</text><text x="115" y="157" text-anchor="middle" class="fx-t-sm">tx 0x9116…e632 · no contract</text>
<rect x="222" y="122" width="190" height="44" rx="8" class="fx-btc"/><text x="317" y="141" text-anchor="middle" class="fx-t-b">nonce 1: deploy HBR</text><text x="317" y="157" text-anchor="middle" class="fx-t-sm">→ 0x81e2…DB18</text>
<rect x="424" y="122" width="190" height="44" rx="8" class="fx-box2"/><text x="519" y="141" text-anchor="middle" class="fx-t">admin = Safe in constructor</text><text x="519" y="157" text-anchor="middle" class="fx-t-sm">no handover tx · nonce 2 free</text>
<rect x="20" y="190" width="594" height="46" rx="8" class="fx-area-ok"/><text x="317" y="209" text-anchor="middle" class="fx-t">CREATE2 route: factory 0x4e59…956C, salt "harbor-v1", args (Safe, Remi) on both</text><text x="317" y="226" text-anchor="middle" class="fx-t-ok">→ 0x7dEc…D725 on both chains (and on any chain that has the factory)</text>
</svg>
<figcaption>Figure 2 · One deployer, two histories. On the testnet Remi's first transaction is the deployment; on mainnet the thank-you transfer came first, so the same script produces a different address. The address createAddress(Remi, 0) on Base mainnet will never hold code. On mainnet the Safe is the constructor's admin, so no handover transaction is needed and nonce 2 stays free for HarborBoats. A CREATE2 factory ignores the deployer's history and gives one address everywhere — if the constructor arguments are the same on both chains.</figcaption>
</figure>

| Route | Base Sepolia | Base mainnet | Needs |
|---|---|---|---|
| Remi's account (CREATE) | `0x4D68…Fc53` (nonce 0) | `0x81e2…DB18` (nonce 1) | nothing; addresses differ |
| Fresh deployer key (CREATE) | `0xE83d…b6A3` (nonce 0) | `0xE83d…b6A3` (nonce 0) | a key used for nothing but deployments, in the same order on every chain |
| CREATE2 factory | `0x7dEc…D725` | `0x7dEc…D725` | the factory on both chains and byte-identical init code — including the same args, here (Safe, Remi) |

Harbor keeps Remi's CREATE route for this launch: two addresses, both documented, `0x4D68…Fc53` for tests and `0x81e2…DB18` for real value. Every later lesson that talks about HBR on Base mainnet — the pool, the DAO, the airdrop — uses `0x81e2…DB18`. Teams that want one address everywhere pick one of the other routes *before* the first deployment; they cannot switch afterwards. With CREATE2, remember what "byte-identical init code" includes: the source text, every compiler setting, the metadata hash and the constructor arguments. Changing a comment changes the address. Check any address from the terminal before relying on it:

```bash
cast compute-address $REMI --nonce 1
cast code 0x81e2C92a587A37f44643a76CbBC472c7fE97DB18 --rpc-url base
```

The main demo below lets you move between chains, routes and nonces and see the address change.

> [!WARN] Same address, different chain, different contract
> An address proves nothing across chains. On Base Sepolia, `0x81e2…DB18` is whatever Remi's *second* testnet transaction created (nothing, if it was a role grant). Mallory can also deploy look-alike tokens anywhere. Wallets, pools and bridges must key tokens by (chain id, address), and users should check the code and the verified source on the chain they are actually using.

### ③ Constructor arguments and what a deployment costs

The arguments `(admin, holder)` are ABI-encoded — two 32-byte words, each an address left-padded with 12 zero bytes — and appended to the compiled init code. For the testnet's `(Remi, Remi)` that is `000…00f4fc10bf…11200fd8` twice, 64 bytes; for mainnet's `(Safe, Remi)` the first word becomes `000…00a4a290f8…c748740a`. The CREATE address does not care (`0x81e2…DB18` either way), but the init-code hash does: with `(Remi, Remi)` the CREATE2 route above would give `0xF276…7cAC`, with `(Safe, Remi)` it gives `0x7dEc…D725`. The arguments are part of the transaction data, part of what a verifier must reproduce and part of the init-code hash that a CREATE2 address depends on:

::demo[deploy-token-args]

The total gas uses the formula from [[deploy-upgrade]], now with HBR v2's measured numbers (solc 0.8.37, optimizer 200 runs, constructor run in the course EVM):

$$
\begin{aligned}
g &= 21{,}000 + 32{,}000 + \underbrace{185{,}516}_{\text{init code as data}} + \underbrace{744}_{\text{EIP-3860}} \\
&\quad + \underbrace{169{,}982}_{\text{constructor}} + \underbrace{200 \times 8{,}632}_{\text{code deposit}} = 2{,}135{,}642
\end{aligned}
$$

where 21,000 is the base cost of any transaction, 32,000 the creation surcharge, 185,516 the calldata price of the 11,888-byte init code (11,497 non-zero bytes at 16 gas, 391 zero bytes at 4), 744 the EIP-3860 charge of 2 gas per 32-byte word of init code, 169,982 what the constructor burns while it runs (role grant, 100M mint, vote checkpoint, name and symbol), and 1,726,400 the deposit for storing 8,632 bytes of runtime code. **Storing the code is 80.8% of the bill**, and the code uses 35% of the 24,576-byte limit. The mainnet init code, with the Safe as `admin`, has the same length and the same number of zero bytes, and measures exactly the same 2,135,642 gas. What that gas costs depends only on the price:

$$
\text{cost} = g \times p
$$

where \(g\) is the gas used and \(p\) the effective gas price per unit.

> [!EXAMPLE] One deployment, three price regimes
> On Base at about 0.006 gwei (Sept 27, 2026): \(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei \(\approx 0.0000128\) ETH \(\approx \$0.035\) at an illustrative $2,700, plus a small L1 data fee for the init code, which at September 2026 blob prices adds a fraction of a cent. On a quiet Ethereum L1 at 0.074 gwei (median base fee plus a small tip): \(\approx 158{,}000\) gwei \(\approx 0.000158\) ETH \(\approx \$0.43\). At the 50 gwei of the 2021 peaks: \(\approx 0.107\) ETH \(\approx \$288\). The bytecode is identical in all three; only the price of block space differs.

### ④ Verification: proving which source sits at the address

Verification works because compilation is deterministic. Give the compiler the same sources, the same version and the same settings, and it produces the same bytes. What an explorer compares is the runtime code at the address (and the creation data, including your constructor arguments) against what it compiles itself.

Solidity helps with a fingerprint. The last 53 bytes of HBR v2's runtime code are a CBOR-encoded pointer: `a2 64 "ipfs" 58 22` followed by the 34-byte IPFS hash of the **metadata JSON** (which records every source file's hash, the compiler version and all settings), then `64 "solc" 43 00 08 25` — the compiler version 0.8.37 — and the length `00 33`. If the metadata hash matches too, the explorer has a **full (exact) match**: the very same source files, down to comments. If only the executable part matches, it is a **partial match**: equivalent code, different metadata.

There are two main routes:

- **Sourcify** — an open, free verification service (now under the Argot Collective, like Solidity itself) that stores verified sources and metadata on IPFS and serves them to any explorer or wallet.
- **Etherscan's API V2** — one API key for 60+ chains, selected with a `chainid` parameter. As of September 2026 Etherscan's docs list Base (with BNB Chain, OP Mainnet, Avalanche and Gnosis) among the chains whose API access needs a paid plan; check the docs for the testnet before relying on the free tier.

```bash
forge verify-contract 0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53 \
  src/HarborToken.sol:HarborToken --chain base-sepolia \
  --verifier sourcify \
  --constructor-args $(cast abi-encode \
    "constructor(address,address)" $REMI $REMI)
```

Foundry assembles the **standard JSON input** — all 33 source files (HBR's plus 32 OpenZeppelin files it imports), the optimizer settings, the EVM version and the remappings — and submits it with the constructor arguments. The same can be done at deployment time by adding `--verify` (and `--verifier sourcify`) to `forge script … --broadcast`. The main demo shows an abridged version of the JSON and the CBOR tail.

> [!DEEP] Why verification fails, most of the time
> Almost every failed verification is a settings mismatch: optimizer on locally but off in the submission (Foundry 1.x defaults to off, so `foundry.toml` must say what you used), a different `optimizer_runs`, a different EVM version, a missing remapping, or wrong constructor arguments. Changing a comment after deploying only breaks the *full* match; changing code breaks both.

### ⑤ After the broadcast: read it, list it, hand over the keys

First, read the deployed contract from the terminal. `cast call` runs a function on a node without sending a transaction ([[dev-toolchain]]):

```bash
export HBR=0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53
cast call $HBR "totalSupply()(uint256)" --rpc-url base_sepolia
cast call $HBR "balanceOf(address)(uint256)" $REMI \
  --rpc-url base_sepolia
cast call $HBR "CLOCK_MODE()(string)" --rpc-url base_sepolia
```

The answers should be `100000000000000000000000000` (\(10^{26}\)), the same number for Remi, and `mode=blocknumber&from=default` — the clock [[daos]] depends on.

Second, make HBR visible in wallets. A token contract cannot announce itself; a web page asks the wallet to track it with EIP-747's `wallet_watchAsset` ([[dapp-frontend]] wires it to a button):

```json
{
  "method": "wallet_watchAsset",
  "params": {
    "type": "ERC20",
    "options": {
      "address": "0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53",
      "symbol": "HBR",
      "decimals": 18
    }
  }
}
```

Third — the step that matters most — get the admin role off Remi's laptop. On Base Sepolia it is there, because the testnet deployment passed `admin = Remi`, and that is on purpose: the testnet is where Remi **rehearses the handover**. The order is essential: grant first, check, then renounce. Renouncing first would leave HBR with no admin at all, forever.

```bash
export SAFE=0xa4A290f8CB9586062Ed5fCF65E658b81c748740a
ROLE=$(cast call $HBR "DEFAULT_ADMIN_ROLE()(bytes32)" \
  --rpc-url base_sepolia)
cast send $HBR "grantRole(bytes32,address)" $ROLE $SAFE \
  --account remi --rpc-url base_sepolia
cast call $HBR "hasRole(bytes32,address)(bool)" $ROLE $SAFE \
  --rpc-url base_sepolia
cast send $HBR "renounceRole(bytes32,address)" $ROLE $REMI \
  --account remi --rpc-url base_sepolia
```

(`$SAFE` is Harbor's multisig — a teaching address here; its signers and threshold are designed in [[opsec]].) These are Remi's Base Sepolia nonces 1 and 2. The grant costs about 51,500 gas and emits `RoleGranted`; `renounceRole` in OpenZeppelin v5 takes a second argument that must equal the caller, a guard against renouncing the wrong account by typo. Afterwards `hasRole(ROLE, REMI)` returns `false`, and anyone can check on the explorer that no single key controls HBR.

The rehearsal proves the order of the steps and the Safe's address — `hasRole` sees it. To prove the Safe can really *act* as admin, its owners also sign one harmless admin transaction from it on Base Sepolia (grant a test role to an address, then revoke it); those are the Safe's transactions, not Remi's, so Remi's nonces are untouched. **On mainnet Remi then removes the risky window altogether**: the deploy runs with `ADMIN` set to the Safe, so the constructor grants `DEFAULT_ADMIN_ROLE` straight to the multisig. There is no moment, not even one block, in which Remi's laptop holds the role, and no handover transactions: the mainnet deployment is Remi's single transaction at nonce 1, and Remi's nonce 2 stays free for the HarborBoats deployment in [[build-nft]]. For later admin changes, OpenZeppelin's `AccessControlDefaultAdminRules` would turn every transfer into a two-step process with a delay.

### ⑥ From testnet to mainnet: checklist and state of play (2026)

The mainnet run is the same script with `--rpc-url base`, the Safe as `ADMIN` and a different signer:

```bash
export ADMIN=$SAFE
cast nonce $REMI --rpc-url base   # must print 1
forge script script/DeployHarbor.s.sol --rpc-url base \
  --ledger --sender $REMI --broadcast \
  --verify --verifier sourcify
```

This one transaction gives Remi's account all 100,000,000 HBR (the `holder` argument), so on mainnet it is signed on a hardware wallet (`--ledger`), not from the laptop keystore used for the rehearsal, and the terminal checks the nonce first. What changes most is everything around the command. Before Remi broadcasts with real ETH:

| Area | Question | Harbor's answer |
|---|---|---|
| Code | Reviewed or audited? Tests, fuzzing and invariants green? | external review of HBR v2 ([[audits]]); CI runs the suites from [[build-erc20]] |
| Rehearsal | Same script, same settings, verified on testnet? | yes: `0x4D68…Fc53`, full match on Sourcify |
| Keys | Who deploys, from which device, at which nonce? | Remi's account signed on a hardware wallet (`--ledger`), Base nonce 1 → `0x81e2…DB18`; nonce 2 reserved for HarborBoats |
| Admin | Where does `DEFAULT_ADMIN_ROLE` start and end? | handover rehearsed on testnet; on mainnet the Safe is the constructor's `admin` from block one, later behind a timelock ([[opsec]]) |
| Money | How will HBR reach holders and markets? | airdrop claim ([[airdrops]]), launch pool ([[launch-mechanisms]]) |
| Law | Is the launch legally sound where players live? | counsel on [[securities-law]] before any sale |
| Watch | Who is alerted on `RoleGranted`, large transfers, odd approvals? | an indexer with alerts ([[events-logs]]) |

> [!FACT] Deployment tooling, as of September 2026
> - Foundry's latest stable is v1.8.3 (Sept 15, 2026); since v1.0 the optimizer is off by default. Hardhat 3 (npm latest 3.18.0) is the main alternative. Solidity 0.8.37 (Sept 10, 2026) is current, with `osaka` as the default EVM version.
> - OpenZeppelin Contracts: 5.6.1 is npm `latest`; 5.7.0 is on GitHub.
> - Etherscan runs one API (V2) for 60+ chains; Base, OP Mainnet, BNB Chain, Avalanche and Gnosis are paid-tier. Sourcify and Solidity now live under the Argot Collective.
> - Not live yet: Glamsterdam (Sepolia fork on Oct 6, 2026; mainnet targeted Q4 2026) would raise the contract size limit to 64 KiB (EIP-7954), reprice state creation so that a new storage slot costs far more (EIP-8037), and add a deterministic CREATE2 factory as a built-in (EIP-7997). Deployment gas numbers in this lesson will change when it ships.

## @analogy
Deploying HBR is like opening a new shop in a planned city. The city assigns shop numbers in order: your first building permit gets number 0 on that street, your second number 1. Remi already used permit number 0 on Main Street (Base mainnet) for a small kiosk — the thank-you transfer — so the shop goes up at number 1, while on the rehearsal street (Base Sepolia) it gets number 0. A CREATE2 factory is a developer who owns a numbered plot on every street and builds from a filed blueprint, so the address depends on the blueprint, not on your history.

Verification is posting the notarized blueprint on the shop door. The building inspector (the explorer) compares the blueprint with the building, beam by beam, and stamps "matches". Customers can then read exactly what is inside — or notice that the owner refuses to post one. Handing the admin role to a multisig is giving the master key to a board of five, any three of whom must agree before any door is changed, and then throwing away your own copy — in front of witnesses. On Main Street Remi goes one better: the key is cut for the board directly, and Remi never holds one.

Where it breaks: a real building can be renovated, inspected again and even demolished. HBR's code, once standing, can never change, and there is no inspector who can seize the master key if you lose it or give it to the wrong person. That is why every step is rehearsed on a street where nothing is worth stealing.

## @misconceptions
- **“The same contract deployed by the same person always gets the same address.”** — Only if the deployer's nonce is the same on both chains. Remi's thank-you transfer shifted mainnet HBR to `0x81e2…DB18`.
- **“A verified contract is a safe contract.”** — Verification proves which source produced the bytes. The source can still contain a honeypot rule or an uncapped mint; verification is what lets you *see* it.
- **“A testnet deployment costs real money.”** — Test ETH comes from faucets and has no value. The same bytecode on Base mainnet costs a few cents, on Ethereum L1 somewhere between cents and hundreds of dollars depending on congestion.
- **“After deployment I can fix a wrong constructor argument.”** — Constructor code runs once. A wrong holder or admin is permanent unless the contract has a function to change it; for HBR that means redeploying at a new address.
- **“Renouncing the admin role first is the safest order.”** — Renounce before granting and the contract has no admin forever. Grant, verify with `hasRole`, then renounce.

## @takeaways
- A deployment is a transaction with no `to` and the init code (plus ABI-encoded constructor arguments) as data; its address follows from sender and nonce.
- HBR lives at `0x4D68…Fc53` on Base Sepolia (Remi's nonce 0) and `0x81e2…DB18` on Base mainnet (nonce 1); one address everywhere needs a fresh deployer or a CREATE2 factory chosen in advance.
- HBR v2 costs 2,135,642 gas to deploy, 81% of it for storing 8,632 bytes of code: about 3.5 cents on Base, 43 cents on a quiet L1.
- Verification recompiles the exact sources and settings to match the bytes; the CBOR metadata hash makes a full match possible. Sourcify is free; Etherscan's API for Base is paid-tier.
- Rehearse the admin handover on testnet (grant, check, renounce); on mainnet pass the Safe as the constructor's `admin`, so the role is never on a laptop and no handover transaction is needed. Then run the checklist.

## @quiz
1. Why does HBR land at `0x81e2…DB18` on Base mainnet but at `0x4D68…Fc53` on Base Sepolia, although Remi deploys the same bytecode?
   - [ ] Because the chain id is part of the CREATE address
   - [ ] Because Base mainnet charges a different gas price
   - [x] Because Remi's nonce 0 on Base mainnet was used by the thank-you transfer, so the deployment there is nonce 1
   - [ ] Because the constructor arguments differ between the chains
   > CREATE uses only the sender and its nonce on that chain. On Base Sepolia the deployment is Remi's first transaction (nonce 0); on Base mainnet it is the second (nonce 1).
2. Which change would move a CREATE2 deployment of HBR to a different address, but leave Remi's CREATE address unchanged?
   - [x] Passing the Safe instead of Remi as the constructor's `holder`
   - [ ] Sending one more transaction from Remi's account first
   - [ ] Deploying on another chain that has the same factory
   - [ ] Paying a higher gas price
   > The constructor arguments are part of the init code, so they change its hash and the CREATE2 address. CREATE ignores the code entirely; an extra transaction would change the CREATE address, not the CREATE2 one.
3. About 81% of HBR v2's 2,135,642 deployment gas goes to one item. Which?
   - [ ] The 21,000-gas base cost of the transaction
   - [ ] Running the constructor, which mints 100M HBR
   - [x] Storing the 8,632 bytes of runtime code at 200 gas per byte
   - [ ] The calldata cost of the constructor arguments
   > \(200 \times 8{,}632 = 1{,}726{,}400\), about 80.8% of the total. The 64 bytes of arguments cost almost nothing; the whole init code as calldata costs 185,516.
4. Remi's verification on the explorer fails although the source is exactly what was deployed. What is the most likely cause?
   - [ ] The contract is too large to verify
   - [ ] The explorer cannot verify contracts that import OpenZeppelin
   - [ ] Verification only works if the deployer signs the request
   - [x] The submission used different compiler settings (for example optimizer off, since Foundry 1.x defaults to off)
   > Deterministic compilation means the same inputs give the same bytes. Most failures are settings mismatches — optimizer, runs, EVM version, remappings — or wrong constructor arguments.
5. In the Base Sepolia rehearsal the constructor gave the admin role to Remi. In which order should Remi move it to the Safe?
   - [ ] Renounce Remi's role, then grant the Safe
   - [x] Grant the Safe, check `hasRole` for the Safe, then renounce Remi's role
   - [ ] Transfer HBR's whole supply to the Safe, which moves the role with it
   - [ ] Call `renounceRole` with the Safe's address, which hands Remi's role to it
   > Only an admin can grant roles. Renouncing first would leave nobody able to grant anything, permanently; `renounceRole` only removes, never hands over. Checking in between catches a typo in the Safe's address. On mainnet the question disappears: the Safe is the constructor's `admin`, so there is nothing to hand over.
6. What does a "full match" on Sourcify prove that a partial match does not?
   - [ ] That the contract has been audited
   - [ ] That the contract cannot be upgraded
   - [x] That the exact source files, including comments, and settings behind the metadata hash were published
   - [ ] That the deployer's identity is known
   > A partial match means the executable bytes match; a full match also matches the metadata hash in the CBOR tail, which commits to every source file's hash and every setting. Neither says anything about safety or identity.

## @further
- [Foundry Book](https://getfoundry.sh/) — `forge script`, `forge verify-contract`, keystores and `cast`, for the Foundry version in this lesson.
- [Etherscan API V2: supported chains](https://docs.etherscan.io/supported-chains.md) — which chains one key covers and which are paid-tier.
- [Solidity docs: contract metadata](https://docs.soliditylang.org/) — the CBOR tail, the metadata JSON and how full matches work.
- [EIP-747: wallet_watchAsset](https://eips.ethereum.org/EIPS/eip-747) — how a page asks a wallet to track a token.
- [EIP-7954: Increase maximum contract size](https://eips.ethereum.org/EIPS/eip-7954) — the planned 64 KiB limit (Glamsterdam, not live as of Sept 2026).

## @next
HBR is live and verified, and no single key controls it. But players don't use terminals — they use browsers. [[dapp-frontend]] builds the web page: connect a wallet, make sure it is on Base Sepolia, show Sam's balance, and sell a season pass for HBR with one permit signature.
