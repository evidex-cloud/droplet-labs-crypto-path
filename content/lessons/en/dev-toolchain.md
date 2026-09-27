---
id: dev-toolchain
prereqs: solidity-advanced, deploy-upgrade, nodes-clients
demo: dev-toolchain
---

# The Toolchain: Foundry, Testnets & Explorers

## @hook
Remix ran HarborPass in a browser tab. Shipping it needs a workshop: a pinned compiler, tests that run in seconds, a local chain, a public testnet, a key that never sits in a text file, and proof that the published source is what runs on chain. In 2026 that workshop is usually Foundry. This lesson sets it up, command by command.

## @bridge
[[solidity-advanced]] finished HarborPass v2 on paper. [[deploy-upgrade]] explained what a deployment is at the protocol level (init code, `CREATE`, 200 gas per stored byte), and [[nodes-clients]] what an RPC endpoint is and why you might not trust it. This lesson turns that knowledge into a working setup: build, test, run locally, deploy to Base Sepolia, verify, and read the result back. It builds Idea ① — state: every command either reads the chain's state or asks for a state transition — and touches Idea ③, because deploying means signing with a key.

## @intuition
Writing a contract is one step in a loop that professionals run dozens of times a day: **edit → build → test → run locally → deploy to a testnet → verify → read it back.** Each step needs a tool, and the tools must agree on the compiler version, the libraries and the network. A good toolchain makes the loop fast and makes the dangerous step, signing a real transaction, deliberate.

**Foundry** is the toolchain this course uses. It is a set of command-line programs written in Rust:

- **forge** builds contracts, runs tests written in Solidity, runs deployment scripts and verifies source code on explorers;
- **cast** talks to any EVM chain from the terminal: read a value, send a transaction, encode calldata, convert units, manage keys;
- **anvil** runs a private Ethereum node on your laptop, with funded test accounts and a new block for every transaction;
- **chisel** is an interactive Solidity prompt for trying snippets.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The development pipeline: source, build, test, local chain, testnet, verify, read back">
<defs><marker id="dev-toolchain-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="100" height="56" rx="8" class="fx-box"/><text x="60" y="54" text-anchor="middle" class="fx-t-b">src/*.sol</text><text x="60" y="72" text-anchor="middle" class="fx-t-sm">you edit</text>
<line x1="110" y1="58" x2="134" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="138" y="30" width="100" height="56" rx="8" class="fx-hl"/><text x="188" y="54" text-anchor="middle" class="fx-t-b">forge build</text><text x="188" y="72" text-anchor="middle" class="fx-t-sm">ABI + bytecode</text>
<line x1="238" y1="58" x2="262" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="266" y="30" width="100" height="56" rx="8" class="fx-hl"/><text x="316" y="54" text-anchor="middle" class="fx-t-b">forge test</text><text x="316" y="72" text-anchor="middle" class="fx-t-sm">seconds, offline</text>
<line x1="366" y1="58" x2="390" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="394" y="30" width="120" height="56" rx="8" class="fx-ok"/><text x="454" y="54" text-anchor="middle" class="fx-t-b">anvil</text><text x="454" y="72" text-anchor="middle" class="fx-t-sm">local chain 31337</text>
<line x1="514" y1="58" x2="538" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="542" y="30" width="128" height="56" rx="8" class="fx-gold"/><text x="606" y="54" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="606" y="72" text-anchor="middle" class="fx-t-sm">testnet 84532</text>
<line x1="606" y1="86" x2="606" y2="126" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="520" y="130" width="150" height="56" rx="8" class="fx-blue"/><text x="595" y="154" text-anchor="middle" class="fx-t-b">verify</text><text x="595" y="172" text-anchor="middle" class="fx-t-sm">Sourcify / explorer</text>
<line x1="520" y1="158" x2="444" y2="158" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="300" y="130" width="140" height="56" rx="8" class="fx-box"/><text x="370" y="154" text-anchor="middle" class="fx-t-b">cast call / send</text><text x="370" y="172" text-anchor="middle" class="fx-t-sm">read it back</text>
<path d="M300,158 C150,158 200,110 190,90" fill="none" class="fx-line-muted fx-dash" marker-end="url(#dev-toolchain-ah)"/>
<text x="150" y="150" text-anchor="middle" class="fx-t-sm">found a problem?</text><text x="150" y="166" text-anchor="middle" class="fx-t-sm">back to the source</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">every step before the testnet is free and private; from the testnet on, others can see what you did</text>
</svg>
<figcaption>Figure 1 · The loop. Most of the time is spent in the first three boxes, which run in seconds and cost nothing. Only the testnet step needs a signed transaction, and only verification makes your source public.</figcaption>
</figure>

A contract can live in three kinds of places, and you move through them in order. A **local chain** such as anvil exists only on your machine: free, instant, private, and wiped when you stop it. A **testnet** is a public network whose ETH has no value: real nodes, real block times, real explorers, and anyone can see your transactions. **Mainnet** is where the money is real. Mistakes are cheap on the first, visible on the second and permanent on the third.

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="Local chain, testnet and mainnet compared: who runs it, what ETH is worth, who can see it, how long it lasts">
<rect x="10" y="10" width="200" height="230" rx="10" class="fx-area-ok"/>
<text x="110" y="34" text-anchor="middle" class="fx-t-b">local: anvil</text><text x="110" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 31337</text>
<text x="24" y="86" class="fx-t">runs on your laptop</text><text x="24" y="112" class="fx-t">ETH: fake, 10,000 each</text><text x="24" y="138" class="fx-t">blocks: instantly</text><text x="24" y="164" class="fx-t">seen by: only you</text><text x="24" y="190" class="fx-t">lives until you stop it</text><text x="110" y="222" text-anchor="middle" class="fx-t-ok">mistakes are free</text>
<rect x="230" y="10" width="200" height="230" rx="10" class="fx-area-hl"/>
<text x="330" y="34" text-anchor="middle" class="fx-t-b">testnet: Base Sepolia</text><text x="330" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 84532</text>
<text x="244" y="86" class="fx-t">real public nodes</text><text x="244" y="112" class="fx-t">ETH: free from faucets</text><text x="244" y="138" class="fx-t">blocks: as on Base</text><text x="244" y="164" class="fx-t">seen by: everyone</text><text x="244" y="190" class="fx-t">explorers, verification</text><text x="330" y="222" text-anchor="middle" class="fx-t-hl">mistakes are public</text>
<rect x="450" y="10" width="200" height="230" rx="10" class="fx-area-bad"/>
<text x="550" y="34" text-anchor="middle" class="fx-t-b">mainnet: Base</text><text x="550" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 8453</text>
<text x="464" y="86" class="fx-t">real public nodes</text><text x="464" y="112" class="fx-t">ETH: real money</text><text x="464" y="138" class="fx-t">blocks: every 2 s</text><text x="464" y="164" class="fx-t">seen by: everyone</text><text x="464" y="190" class="fx-t">attackers read it too</text><text x="550" y="222" text-anchor="middle" class="fx-t-bad">mistakes are permanent</text>
</svg>
<figcaption>Figure 2 · The three places a contract can live. Code moves left to right only after it has passed everything the previous stage can check.</figcaption>
</figure>

> [!REMI] Remi's two accounts
> Remi's main account has never sent a transaction on Base Sepolia, and its nonce 0 is reserved: [[deploy-token]] deploys HBR, Harbor's token, with it, so the testnet token lands at the address the rest of the course uses (`0x4D68…Fc53`). A `CREATE` address depends only on the deployer and its nonce ([[deploy-upgrade]]), so every practice deployment from the main account would shift it. For practice, Remi therefore uses a second account, **remi-dev** (`0x3cA2…2F00`, a teaching key — public, never fund it on mainnet), funded with test ETH on Base Sepolia.

> [!THINK] Before sending the deployment, can Remi know where HarborPass will live on Base Sepolia?
> Predict before you open the answer.
> ---
> Yes. A `CREATE` address is the last 20 bytes of \(\text{keccak256}(\text{rlp}(\text{deployer}, \text{nonce}))\). remi-dev has never sent a transaction, so its nonce is 0, and the address is `0xbE27…FC19`, whatever the contract contains. Send any other transaction first and the nonce, and with it the address, changes.

We'll take it in six parts:

- ① Install Foundry and lay out the project
- ② Build, run a local chain and poke the contract
- ③ Keys, accounts and deployment scripts
- ④ Networks, faucets and what a deployment costs
- ⑤ Explorers and verification
- ⑥ State of play (September 2026)

## @mechanics

### ① Install Foundry and lay out the project

Install Foundry with the one-line installer from getfoundry.sh; it gives you `foundryup`, which installs and later updates forge, cast, anvil and chisel. Then create a project and add OpenZeppelin, pinned to the version this course compiles against:

```bash
foundryup
forge init harbor
cd harbor
forge install OpenZeppelin/openzeppelin-contracts@v5.6.1
```

`forge init` creates a small, conventional layout:

```text
harbor/
├── foundry.toml        project settings
├── src/                contracts (HarborPass.sol)
├── test/               tests (HarborPass.t.sol), next lesson
├── script/             deployment scripts (DeployPass.s.sol)
└── lib/                dependencies: forge-std, openzeppelin-contracts
```

Dependencies are plain copies of their Git repositories inside `lib/`. The import `@openzeppelin/contracts/access/Ownable.sol` works because a **remapping** tells the compiler that the prefix `@openzeppelin/contracts/` means `lib/openzeppelin-contracts/contracts/`. The settings live in `foundry.toml`:

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.37"      # pin the compiler: same code, same bytes
evm_version = "osaka"        # must be supported by the target chain
optimizer = true             # off by default since Foundry 1.0
optimizer_runs = 200
remappings = [
  "@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/",
]

[rpc_endpoints]
base_sepolia = "${BASE_SEPOLIA_RPC_URL}"
sepolia = "${SEPOLIA_RPC_URL}"
```

Three settings deserve a word. **Pinning `solc_version`** means everyone who builds the project gets byte-identical output, which verification relies on. **The optimizer** trades a little compile time for cheaper execution; since Foundry 1.0 it is off unless you turn it on, so a project copied from an older tutorial may silently deploy unoptimized code. **`evm_version`** decides which opcodes the compiler may emit: code built for a newer target can use opcodes (such as `CLZ`, added in Osaka) that a chain which has not upgraded yet will reject. The `[rpc_endpoints]` names (`base_sepolia`) can be passed to `--rpc-url`; the URLs themselves come from environment variables, so no provider key ends up in the repository.

### ② Build, run a local chain and poke the contract

`forge build` compiles everything in `src/` and writes `out/HarborPass.sol/HarborPass.json`: the ABI, the init code and the runtime code. Front ends, scripts and verifiers all read this file. In a second terminal, `anvil` starts a local node on `127.0.0.1:8545` with chain id 31337 and ten accounts holding 10,000 test ETH each. The private keys it prints are the same for every anvil user in the world: fine for a laptop, fatal anywhere else.

```bash
forge build
anvil            # in a second terminal; leave it running
cast wallet import anvil0 --interactive
forge create src/HarborPass.sol:HarborPass \
  --rpc-url http://127.0.0.1:8545 --account anvil0 --broadcast
```

`cast wallet import anvil0 --interactive` asks you to paste the private key anvil printed for account (0), then a password, and stores the key encrypted (keystores are explained in ③). `forge create` sends one deployment transaction; without `--broadcast` it only simulates (a safety default in Foundry 1.x). Where does the contract land? The address of a `CREATE` deployment is fixed by who deploys and how many transactions they sent before:

$$
\text{addr} = \text{keccak256}\big(\text{rlp}(\text{deployer},\ \text{nonce})\big)_{[12:32]}
$$

where rlp is the list encoding of [[transactions]], \(\text{nonce}\) is the deployer's transaction count at that moment, and \({[12:32]}\) keeps the last 20 of the 32 hash bytes. Anvil's account #0 (`0xf39F…2266`) has nonce 0, so HarborPass lands at `0x5FbD…0aa3`, the same address every developer sees for the first contract on a fresh anvil. Now talk to it with **cast** (with no `--rpc-url`, cast assumes the local node). Reads use `cast call` and cost nothing: the node runs the function and returns the result without a transaction. Writes use `cast send`, which signs and broadcasts a real transaction (here as anvil's account #1, imported as `anvil1` the same way as #0):

```bash
PASS=0x5FbDB2315678afecb367f032d93F642f64180aa3
cast call $PASS "price()(uint256)"
cast send $PASS "buy()" --value 0.01ether --account anvil1
cast storage $PASS 1
cast sig "buy()"
```

The string `"price()(uint256)"` is the function signature followed by its return types, so cast can decode the answer: `10000000000000000 [1e16]`. `cast storage … 1` reads slot 1 directly (price; slot 0 is Ownable's `_owner`), which is how anyone can read a `private` variable. `cast sig` needs no network at all: it hashes the signature and prints the selector `0xa6f2ae3a`. Step through a whole session, with the outputs computed from HarborPass v2's real bytecode:

::demo[dev-toolchain]

### ③ Keys, accounts and deployment scripts

Every write needs a signature, and the signature needs a private key. The rule is simple: **the key never appears in plain text** — not in a command, not in `foundry.toml`, not in a `.env` file, not in shell history. `cast wallet import remi-dev --interactive` asks for the key once, encrypts it with a password and stores the result under `~/.foundry/keystores/`. From then on, commands name the account (`--account remi-dev`) and ask for the password when they need to sign. `cast wallet new` creates a fresh key directly into a keystore, and `--ledger` or `--trezor` makes a hardware wallet sign instead.

> [!WARN] How deployer keys leak
> A key pasted into a `.env` file ends up in a Git commit sooner or later, and public repositories are scanned by bots looking for exactly that. A key typed as `--private-key 0x…` lands in shell history and CI logs. If a CI system must sign, give it a dedicated low-value key from a secret store (`$PRIVATE_KEY` in the pipeline's environment), never your deployer or owner key. And keep the owner role off the deployer account altogether: move it to a multisig after deployment ([[opsec]]).

For anything you will do more than once, write a **deployment script** in Solidity. `forge script` runs it as a simulation first, and with `--broadcast` sends the transactions it recorded:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script} from "forge-std/Script.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract DeployPass is Script {
    function run() external returns (HarborPass pass) {
        vm.startBroadcast();      // sign with the --account key
        pass = new HarborPass();
        vm.stopBroadcast();
    }
}
```

```bash
forge script script/DeployPass.s.sol \
  --rpc-url base_sepolia --account remi-dev
forge script script/DeployPass.s.sol \
  --rpc-url base_sepolia --account remi-dev --broadcast
```

The first command simulates against Base Sepolia's current state and prints the gas it expects; the second actually sends. Forge saves every broadcast (transactions, hashes, receipts, deployed addresses) as JSON under `broadcast/`, which becomes the record of what was deployed where.

### ④ Networks, faucets and what a deployment costs

| Network | Chain id | Use it for |
|---|---|---|
| anvil (local) | 31337 | development and tests, private and instant |
| Sepolia | 11155111 | testing applications and tooling on Ethereum |
| Hoodi | 560048 | validators, staking and protocol-upgrade testing |
| Base Sepolia | 84532 | Harbor's testnet: Base's behavior, free ETH |
| Base | 8453 | Harbor's production chain |
| Ethereum | 1 | mainnet |

Holešky (17000) was retired in September 2025 and Goerli (5) in April 2024; tutorials that mention them are out of date. Testnet ETH comes from **faucets**, websites that hand out small amounts. Because free money attracts bots, many faucets require a login or a small mainnet balance. **RPC endpoints** are the nodes your tools talk to: a public endpoint is rate-limited and sees your IP address and every address you query, and any endpoint can in principle answer wrongly ([[nodes-clients]]). For production, use a provider you trust or your own node, and keep its URL in an environment variable.

What does deploying cost? A contract-creation transaction pays the usual 21,000, a `CREATE` surcharge, the init code as calldata, the constructor's execution, and 200 gas for every byte of runtime code stored:

$$
\begin{aligned}
g_{\text{deploy}} &= 21{,}000 + 32{,}000 + (4z + 16n) + 2\left\lceil \tfrac{z + n}{32} \right\rceil \\
&\quad + g_{\text{ctor}} + 200\,r
\end{aligned}
$$

where \(z\) and \(n\) are the numbers of zero and non-zero bytes of the init code, the \(2\lceil \cdot \rceil\) term charges 2 gas per 32-byte word of init code (EIP-3860), \(g_{\text{ctor}}\) is the gas the constructor burns, and \(r\) is the size of the runtime code in bytes.

> [!EXAMPLE] Deploying HarborPass v2
> From the compiler output (1,683 bytes of init code: 97 zero, 1,586 non-zero; 1,441 bytes of runtime code) and the constructor measured in the course EVM (46,309 gas):
> \(21{,}000 + 32{,}000 + (4 \times 97 + 16 \times 1{,}586) + 2 \times 53 + 46{,}309 + 200 \times 1{,}441 = 413{,}379\) gas.
> On Base at 0.006 gwei that is 2,480 gwei, about $0.0067, plus a small L1 data fee; on Ethereum L1 at 0.074 gwei about $0.083; at a 50-gwei peak like 2021 or 2024, 0.0207 ETH or about $56 (ETH at an illustrative $2,700). The code itself, \(200 \times 1{,}441 = 288{,}200\) gas, is 70% of the bill. Your exact number will differ by a few dozen gas: the metadata hash at the end of the bytecode depends on file paths and settings.

::demo[dev-toolchain-cost]

### ⑤ Explorers and verification

A block explorer shows every transaction, log and storage change at an address, but for a contract it can only show bytecode, unless someone **verifies** it. Verification means: take the published source files and the exact compiler settings, compile them, and check that the result matches the bytecode on chain. If it does, the explorer shows the source, the ABI and a "read/write contract" page, and users can check what they are about to sign against real code.

- **Sourcify** (now under the Argot Collective) is open and free. It stores the source together with the compiler's metadata file. Because the metadata hash is embedded at the end of the bytecode, a match that includes it is an *exact* match: same source files, same names, same settings.
- **Etherscan's API V2** uses one API key for 60+ chains, selected with a `chainid` parameter. As of September 2026, Base, OP Mainnet, BNB Chain, Avalanche and Gnosis require a paid plan on it; check whether that applies to the testnet you use.

```bash
PASS=0xbE27a0d3e929cbD1494e854D4db4afF733e0FC19
forge verify-contract $PASS src/HarborPass.sol:HarborPass \
  --chain base-sepolia --verifier sourcify
cast call $PASS "owner()(address)" --rpc-url base_sepolia
```

Verification proves that the code at the address *is* this source. It does not prove the source is safe, that the owner is honest, or that the contract cannot be upgraded behind a proxy ([[deploy-upgrade]]). Reading the verified code, and checking who holds the admin keys, is still your job.

### ⑥ State of play (September 2026)

> [!FACT] Tooling as of September 2026
> - **Foundry**: 1.0 shipped on February 10, 2025 (the optimizer became off by default and `testFail*` tests were removed); the latest stable release is **v1.8.3** (September 15, 2026), with expanded Glamsterdam support.
> - **Hardhat 3** (3.0.0 on August 13, 2025) is the main JavaScript-based alternative: it added tests written in Solidity, multichain support, a Rust-based runtime and the Ignition deployment system; npm `latest` is 3.18.0 (September 24, 2026), with Hardhat 2 kept on an `hh2` tag. Pick one; both build the same bytecode from the same settings.
> - **Front-end libraries**: viem 2.56.9 (v3 in pre-release), wagmi 3.7.7, ethers 6.17.0; web3.js has had no release since December 2024 ([[dapp-frontend]]).
> - **Testnets**: Glamsterdam activates on **Sepolia on October 6, 2026**, and its gas repricing reaches testnets before mainnet (targeted for Q4 2026, no date set); a public Glamsterdam test network, Platåberget, has run since August 2026. Holešky is retired; Hoodi (end of life planned for 2028-09-30) is for staking.
> - Solidity, Sourcify and several related tools now live under the independent **Argot Collective**; Remix remains the browser IDE.

With Foundry in place, the loop runs in seconds. The step that takes the most thought is the one this lesson only mentioned: `forge test`. The next lesson is about tests that find bugs you did not think of.

## @analogy
Think of staging a play. The rehearsal room is anvil: private, free, and you can restart a scene a hundred times; nobody outside sees your mistakes, and the room is emptied every night. The dress rehearsal is the testnet: a real stage, real lights and a small audience of friends who paid nothing; things behave as they will on opening night, and people can watch, but a flop costs you only pride. Opening night is mainnet: paying audience, reviews, no second takes. The script sealed and printed in the program is verification: anyone in the audience can check that what the actors say is exactly what was written.

The stage manager's toolkit is Foundry. forge runs rehearsals and checks the script, cast is the headset that lets you talk to any stage from the wings, and the keystore is the locked cupboard for the master keys, never left on the prop table. The CREATE address is the seat number on your ticket, printed before the show from the deployer and its count of previous shows.

Where the analogy breaks: a play can be rewritten between performances, while a contract deployed to mainnet cannot be edited, only replaced. A dress rehearsal audience notices nothing hidden backstage, whereas every byte on a testnet is public from the start. And there is no understudy for a lost private key: whoever holds it can take the stage.

## @misconceptions
- **“Putting the private key in `.env` is safe because `.env` is ignored by Git.”** — One mistaken commit, a copied folder or a CI log is enough to leak it. Use an encrypted keystore (`cast wallet import`) or a hardware wallet, and a separate low-value key for automation.
- **“A contract's address is random, so you only learn it after deploying.”** — A `CREATE` address is determined by the deployer's address and nonce; you can compute it in advance, and the same deployer with the same nonce gets the same address on every chain.
- **“A verified contract is a safe contract.”** — Verification only proves that the published source compiles to the deployed bytecode. The source can still contain bugs, admin backdoors or an upgradeable proxy.
- **“Testnet results tell you mainnet costs.”** — A testnet reproduces the gas *used*, not the price paid. Fees depend on each network's base fee and, on L2s, on L1 data costs; and testnets receive upgrades such as Glamsterdam's repricing before mainnet.
- **“Holešky is the testnet to use.”** — Holešky was retired in September 2025. Use Sepolia or an L2 testnet such as Base Sepolia for applications, and Hoodi for staking.

## @takeaways
- Foundry's forge builds, tests, scripts and verifies; cast reads, writes, encodes and manages keys; anvil runs a local chain.
- Pin the compiler, turn the optimizer on explicitly, and choose an `evm_version` the target chain supports.
- Keys go into encrypted keystores or hardware wallets, never into files or commands; keep the deployer, the owner and automation keys apart.
- Deployment gas = 21,000 + 32,000 + init code as calldata + constructor + 200 per runtime byte; for HarborPass v2 that is 413,379 gas, 70% of it the stored code.
- Verification (Sourcify, Etherscan V2) proves the source matches the bytecode; it says nothing about whether the code is safe.

## @quiz
1. You want the current `price` of a deployed HarborPass without paying anything. Which command?
   - [ ] `cast send <address> "price()"`
   - [x] `cast call <address> "price()(uint256)"`
   - [ ] `forge create --price`
   - [ ] `anvil --read price`
   > `cast call` asks a node to execute the function locally (`eth_call`) and returns the result: no signature, no transaction, no fee. `cast send` would create and sign a transaction even for a read-only function.
2. Why import a deployer key with `cast wallet import … --interactive` instead of writing `PRIVATE_KEY=0x…` in `.env`?
   - [ ] Keystores make transactions cheaper
   - [ ] Foundry refuses to read environment variables
   - [x] The key is stored encrypted and never appears in files, commands or shell history, so a leaked folder or log does not expose it
   - [ ] A keystore key cannot be used on testnets
   > The keystore holds the key encrypted with a password; commands only name the account. Plain-text keys in `.env` files and command lines are one of the most common ways deployer keys leak.
3. remi-dev has never sent a transaction. Remi deploys HarborPass with it on Base Sepolia. What decides the contract's address?
   - [ ] The contract's bytecode and the block number
   - [ ] A random number chosen by the sequencer
   - [ ] The chain id, so the address differs on every chain
   - [x] Only the deployer's address and its nonce (0 here), so Remi can compute it before deploying
   > `CREATE` addresses are the last 20 bytes of keccak256(rlp(deployer, nonce)). The code and the chain do not enter the formula, which is why a fresh account deploying first on two chains gets the same address on both.
4. In September 2026, which network should a team use to test a new dApp before deploying on Base?
   - [x] Base Sepolia (chain id 84532)
   - [ ] Holešky
   - [ ] Goerli
   - [ ] Hoodi
   > Holešky and Goerli are retired, and Hoodi is meant for validators and staking. Base Sepolia reproduces Base's behavior with free test ETH; Sepolia is the equivalent for Ethereum L1.
5. What does successful source verification on Sourcify or an explorer prove?
   - [ ] That an auditor has reviewed the contract
   - [ ] That the contract cannot be upgraded
   - [x] That compiling the published source with the stated settings gives exactly the bytecode at the address
   - [ ] That the owner key is held by a multisig
   > Verification is a reproducibility check, nothing more. Safety, upgradeability and who holds admin keys must be checked separately.
6. For HarborPass v2's 413,379-gas deployment, which part is largest?
   - [ ] The 21,000 base cost of the transaction
   - [ ] The constructor's storage writes
   - [x] Storing the 1,441-byte runtime code at 200 gas per byte
   - [ ] The init code sent as calldata
   > \(200 \times 1{,}441 = 288{,}200\) gas, about 70% of the total. The constructor costs 46,309 and the init-code calldata about 25,800. Smaller runtime code (custom errors, fewer functions) directly lowers deployment cost.

## @further
- [Foundry documentation](https://getfoundry.sh/) — installation, forge, cast, anvil, scripts and configuration.
- [Foundry v1.8.3 release notes](https://github.com/foundry-rs/foundry/releases/tag/v1.8.3) — the current stable release.
- [Hardhat](https://hardhat.org/) — the JavaScript-based alternative, now at version 3.
- [ethereum.org: networks](https://ethereum.org/developers/docs/networks/) — mainnet, Sepolia, Hoodi and faucets.
- [Etherscan API documentation](https://docs.etherscan.io/) — the V2 API, one key for many chains, and which chains need a paid plan.
- [Sourcify](https://sourcify.dev/) — open, metadata-based source verification.

## @next
The contract builds and deploys. But does it do what it should for every input, every caller and every order of calls? [[testing]] writes unit tests, lets a fuzzer throw thousands of random inputs at the code, and checks invariants that must hold no matter what.
