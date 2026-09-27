---
id: near
prereqs: chainlink, intents, signatures, account-abstraction
demo: near
---

# NEAR: Sharding, Chain Signatures & Intents

## @hook
Sam should not approve a wallet pop-up every time a Harbor boat trims its sail. On NEAR, Sam can give the game a key that calls only the game, only two functions, and burns at most 0.25 NEAR of gas — while the same account, through a network of signers, controls a Bitcoin address. How do scoped keys, ten shards and a signing network fit into one chain?

## @bridge
In [[chainlink]] a committee of nodes signed reports for contracts; in [[intents]] users stated outcomes and solvers competed to fill them; in [[account-abstraction]] Ethereum bolted scoped keys onto accounts after the fact. NEAR built those ideas into its base layer: accounts with human-readable names and permissioned keys, a chain split into shards that validators check without storing everything, an MPC network that signs for other chains, and an intents venue. This lesson builds Idea ③ — ownership: who can move what, under which conditions — and Idea ② — verification: how a sharded chain and a signing committee stay checkable.

## @intuition
Start with the account. On Ethereum an account is a 20-byte hash like `0x427a…9081`. On NEAR it can be a name: `sam.near`, or `game.harbor.near` for a contract under Harbor's own account. Names are not decoration. The account is an object that holds a balance, optional contract code, storage, and a **list of keys**, each with its own permissions.

There are two kinds of key:

- A **full-access key** can do anything: transfer NEAR, deploy code, add or delete keys, delete the account. It is the house key.
- A **function-call key** can only call one named contract, optionally only a list of its methods, cannot send NEAR, and can carry a **gas allowance** it may burn. It is the valet key: it starts the car, but it cannot open the glovebox or leave the parking lot with your savings.

> [!REMI] A key for the game, not for the wallet
> Remi studies how Harbor would run on NEAR. When Sam signs in, the game asks Sam's wallet to add one function-call key to `sam.near`: receiver `game.harbor.near`, methods `trim_sail` and `move_boat`, allowance **0.25 NEAR**. The game keeps that key in the browser. If each move burns 5 Tgas at the floor price of 0.0001 NEAR per Tgas, a move costs \(5 \times 0.0001 = 0.0005\) NEAR and the allowance covers \(0.25 / 0.0005 = 500\) moves — with no pop-up at all. Buying a boat or moving money still needs Sam's full-access key, and a confirmation.

> [!THINK] Mallory steals that function-call key from Sam's browser. What is the worst Mallory can do with it?
> Predict before you open the answer.
> ---
> Call `trim_sail` and `move_boat` on `game.harbor.near` in Sam's name until the 0.25 NEAR of allowance is burned. Mallory cannot transfer Sam's NEAR, call any other contract, add keys or touch the account itself. The residual risk lives in the game's own methods: if `move_boat` could hand a boat to another player, the leaked key could too. **A scoped key bounds the damage to what the scope allows — so design the scope, and the methods behind it, with that in mind.**

Next, the chain itself. NEAR splits its state into **shards** — ten of them as of September 2026 — and processes them in parallel. Every block holds one **chunk** per shard, like a supermarket that runs ten checkout lanes and prints one receipt per lane every 0.6 seconds. The trick that keeps this checkable is **stateless validation**: most validators check a chunk using a compact bundle of the state it touched (a *state witness*) rather than storing the whole shard.

Finally, NEAR reaches outward. **Chain Signatures** let a NEAR account control addresses on Bitcoin, Ethereum, Solana and other chains: the key for those addresses exists only in pieces across a network of signing nodes, and a NEAR contract asks them to sign. **NEAR Intents** is a venue where a user or an agent states the swap it wants and solvers compete to fill it, with a contract on NEAR settling the result.

We'll take it in six parts:

- ① Accounts and access keys
- ② Nightshade: shards, chunks and stateless validation
- ③ Fees, the 30% rebate and storage staking
- ④ The NEAR token: inflation, staking and governance
- ⑤ Chain signatures: one account, many chains
- ⑥ Intents, AI and the state of play (September 2026)

## @mechanics

### ① Accounts and access keys

A NEAR transaction names a `signer_id` (who signs), a `public_key` (which of the signer's keys), a `nonce` for that key, a `receiver_id` (which account the actions act on), a recent `block_hash` (so it expires) and a list of **actions**: `CreateAccount`, `DeployContract`, `FunctionCall`, `Transfer`, `Stake`, `AddKey`, `DeleteKey`, `DeleteAccount`. Keys are usually ed25519, as on Solana (secp256k1 keys are also supported).

Adding the game key from the Remi callout is one `AddKey` action that Sam signs with the full-access key:

```json
{
  "signer_id": "sam.near",
  "receiver_id": "sam.near",
  "actions": [{
    "AddKey": {
      "public_key": "ed25519:…game session key…",
      "access_key": {
        "nonce": 0,
        "permission": { "FunctionCall": {
          "allowance": "250000000000000000000000",
          "receiver_id": "game.harbor.near",
          "method_names": ["trim_sail", "move_boat"]
        }}
      }
    }
  }]
}
```

Amounts are strings in **yoctoNEAR**, the smallest unit:

$$
1\ \text{NEAR} = 10^{24}\ \text{yoctoNEAR}, \qquad 0.25\ \text{NEAR} = 0.25 \times 10^{24} = 2.5 \times 10^{23}\ \text{yoctoNEAR}
$$

where the 24 decimals play the role of ETH's 18 (wei). The runtime checks every function-call key on every use: the receiver must equal `receiver_id`, the method must be in `method_names` (an empty list means any method of that contract), the gas cost must fit in the remaining allowance, and the transaction may not attach NEAR. Each key has its own nonce, so a game key and the wallet key never collide.

> [!DEEP] The one-yoctoNEAR trick
> Because a function-call key cannot attach a deposit, contracts use a deposit to demand full access. The fungible-token standard's `ft_transfer` requires exactly **1 yoctoNEAR** attached (\(10^{-24}\) NEAR, worthless). A leaked session key cannot attach it, so it cannot move tokens even if `ft_transfer` were in its method list; the user's wallet, signing with a full-access key, can. Harbor's `sell_boat` should use the same guard.

Compare this with Ethereum. There, an EOA has exactly one key with total power, and scoped "session keys" arrive through smart accounts ([[account-abstraction]]). On NEAR every account is already that smart account, at the protocol level — which is also why NEAR accounts can rotate keys without changing their name.

### ② Nightshade: shards, chunks and stateless validation

**Nightshade** is NEAR's sharding design. The chain has one sequence of blocks; each block contains a **chunk** for every shard, produced by that shard's **chunk producer**. The numbers, read from the live RPC on 2026-09-27: protocol version **86**, **10 shards**, epochs of **43,200 blocks**, **417 validators** and about **541.5M NEAR** staked. Protocol 86 (voting from 2026-07-20) stabilized **dynamic resharding**: shards now split automatically when their state grows too large (near.org still says 9 shards).

Speed: 100,000 blocks took 59,001 s, about **0.59 s per block**; near.org advertises **600 ms blocks and 1.2 s finality**. One epoch is therefore about \(43{,}200 \times 0.59 \approx 25{,}500\) s, roughly 7 hours.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="A NEAR block with one chunk per shard, stateless chunk validators and a cross-shard receipt">
<defs><marker id="near-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="18" text-anchor="middle" class="fx-t-b">Block N</text><text x="500" y="18" text-anchor="middle" class="fx-t-b">Block N+1 (≈ 0.6 s later)</text>
<rect x="20" y="28" width="280" height="150" rx="10" fill="none" class="fx-line-muted fx-dash"/><rect x="360" y="28" width="280" height="150" rx="10" fill="none" class="fx-line-muted fx-dash"/>
<rect x="36" y="40" width="248" height="26" rx="6" class="fx-box"/><text x="160" y="58" text-anchor="middle" class="fx-t">chunk · shard 0</text>
<rect x="36" y="72" width="248" height="26" rx="6" class="fx-hl"/><text x="160" y="90" text-anchor="middle" class="fx-t">chunk · shard 1 (sam.near)</text>
<rect x="36" y="104" width="248" height="26" rx="6" class="fx-box"/><text x="160" y="122" text-anchor="middle" class="fx-t">chunk · shard 2</text>
<text x="160" y="150" text-anchor="middle" class="fx-t-sm">… one chunk per shard, 10 in all</text>
<rect x="376" y="40" width="248" height="26" rx="6" class="fx-box"/><text x="500" y="58" text-anchor="middle" class="fx-t">chunk · shard 0</text>
<rect x="376" y="72" width="248" height="26" rx="6" class="fx-box"/><text x="500" y="90" text-anchor="middle" class="fx-t">chunk · shard 1</text>
<rect x="376" y="104" width="248" height="26" rx="6" class="fx-ok"/><text x="500" y="122" text-anchor="middle" class="fx-t">chunk · shard 2 (game.harbor.near)</text>
<text x="500" y="150" text-anchor="middle" class="fx-t-sm">… one chunk per shard, 10 in all</text>
<path d="M284,85 C330,85 330,117 374,117" fill="none" class="fx-line-hl" marker-end="url(#near-ah)"/><text x="330" y="140" text-anchor="middle" class="fx-t-hl">receipt</text>
<rect x="36" y="196" width="280" height="42" rx="8" class="fx-box2"/><text x="176" y="214" text-anchor="middle" class="fx-t-b">Chunk producers</text><text x="176" y="230" text-anchor="middle" class="fx-t-sm">keep their shard's full state</text>
<rect x="364" y="196" width="296" height="42" rx="8" class="fx-blue"/><text x="512" y="214" text-anchor="middle" class="fx-t-b">Chunk validators</text><text x="512" y="230" text-anchor="middle" class="fx-t-sm">check chunks from a state witness only</text>
<line x1="176" y1="194" x2="168" y2="160" class="fx-line fx-dash" marker-end="url(#near-ah)"/>
<line x1="512" y1="194" x2="504" y2="160" class="fx-line fx-dash" marker-end="url(#near-ah)"/>
</svg>
<figcaption>Figure 1 · Sam's transaction runs in shard 1 during block N; its call to <code>game.harbor.near</code>, which lives in shard 2, travels as a receipt and executes in block N+1. Chunk producers hold a shard's state; chunk validators check chunks from the state witness alone. Notice that the cross-shard call takes one more block and is not atomic with the first.</figcaption>
</figure>

Two design consequences matter to builders.

**Throughput adds up across shards.** As a first approximation,

$$
T_{\text{chain}} \approx k \times T_{\text{shard}} \times (1 - c_{\times})
$$

where \(k\) is the number of shards, \(T_{\text{shard}}\) the transactions one shard processes per second and \(c_{\times}\) the fraction of capacity lost to cross-shard work (a receipt costs its sender and its receiver chunk). With \(k = 10\), an illustrative \(T_{\text{shard}} = 1{,}000\) and \(c_{\times} = 0.2\), \(T_{\text{chain}} \approx 8{,}000\) transactions per second — and dynamic resharding raises \(k\) when a shard grows hot.

**Cross-shard calls are asynchronous.** A call from an account on one shard to a contract on another becomes a **receipt** that executes in a later block. If the second step fails, the first is *not* rolled back automatically; the contract must handle the callback. That is the price of parallelism, and the same trade TON makes with its asynchronous messages ([[other-networks]]). Ethereum's single-threaded execution, by contrast, makes a whole multi-contract transaction revert together.

**Stateless validation** is how NEAR keeps many validators checking without each storing every shard. The top validators produce blocks and chunks and keep state; **chunk validators** (validators outside the top 100) receive a chunk plus a *state witness* — the pieces of state and Merkle proofs it touched — and re-execute it. The seat-price floor for a validator is **25,500 NEAR**. In 2026 NEAR also describes a "Nightshade 3.0" direction that separates consensus from execution and adds a **private shard** run by **7 permissioned validators** with a TEE bridge, the base for "Confidential Intents" — a permissioned exception, worth naming as such.

### ③ Fees, the 30% rebate and storage staking

Gas on NEAR is measured in **Tgas** (\(10^{12}\) gas), and 1 Tgas is roughly 1 ms of compute. The price floor is **0.0001 NEAR per Tgas**, and the price moves by up to ±1% per block with demand. Two unusual rules follow.

**Contracts earn 30% of the gas they burn.** When your contract's code runs, 30% of the gas it burns is credited to the contract account; the rest, and every other fee, is burned. It is a built-in revenue share for developers, paid by the protocol rather than by a token grant.

**Storage is paid by locking, not by fees.** Every account must hold a balance proportional to the bytes it stores:

$$
\text{locked NEAR} = \text{bytes} \times 10^{19}\ \text{yocto} = \frac{\text{bytes}}{100{,}000}\ \text{NEAR}
$$

where the constant \(10^{19}\) yoctoNEAR per byte (confirmed on the live chain) means **1 NEAR per 100 KB**. The NEAR is not spent: delete the data and it is free again. Contracts usually make users attach a storage deposit when they register (the storage-management standard NEP-145), so that one heavy user cannot make the contract pay for everyone.

> [!EXAMPLE] What Harbor would lock and earn on NEAR
> Suppose the game contract's code is 300 KB and each of 5,000 players has a 200-byte record. Code: \(300{,}000 / 100{,}000 = 3\) NEAR. Players: \(5{,}000 \times 200 = 1{,}000{,}000\) bytes, so 10 NEAR, or 0.002 NEAR per player. Total locked: 13 NEAR, returned if the data is deleted. If players make 20,000 moves a day at 5 Tgas each, the contract burns \(20{,}000 \times 5 \times 0.0001 = 10\) NEAR of gas a day at the floor price and is credited \(0.3 \times 10 = 3\) NEAR of it.

Try your own numbers:

::demo[near-storage]

### ④ The NEAR token: inflation, staking and governance

NEAR started with 1B tokens at genesis; supply was about **1.307B** on 2026-09-27 (CoinGecko). New tokens come from inflation paid to validators; fees are burned except the 30% contract share.

In October 2025 nearcore **2.9.0** (protocol 81; voting from 2025-10-28, needing more than 80% of stake to adopt) cut maximum inflation **from 5% to 2.5%**. The change was pushed by a community vote led by HOT's DAO ("91% pro"). The live config shows `max_inflation_rate` = 1/40 and `protocol_reward_rate` = 0: no slice for a treasury. As an upper bound, the yield to stakers is

$$
y \approx \frac{i}{s} = \frac{2.5\%}{541.5 / 1{,}307} = \frac{2.5\%}{0.414} \approx 6.0\%
$$

where \(i\) is the annual inflation rate and \(s\) the staked share of supply. That is gross, before validator commission and before the effect of validators missing their duties; the release notes quoted about 4.75% expected yield if half of supply is staked (\(2.5\% / 0.5 = 5\%\) before such losses). In a year at most \(0.025 \times 1.307\text{B} \approx 32.7\text{M}\) NEAR are minted. Economic parameters are moving to "House of Stake" governance. A **Bitwise NEAR ETF (NRR)** filed Form 8-A on 2026-09-24, and Grayscale filed an S-1 for its Near Trust on 2026-01-20.

### ⑤ Chain signatures: one account, many chains

A Bitcoin address is controlled by whoever can produce a valid signature for its key. Chain Signatures give that power to a NEAR account without anyone holding the key. The flow:

1. `remi.near` calls the MPC signer contract with a payload (say, the hash of a Bitcoin transaction) and a **path** string such as `"bitcoin-1"`.
2. The contract derives which key is meant from the **calling account** and the path. The address on Bitcoin was derived the same way, so nobody else's account can ask for signatures on Remi's addresses.
3. The **MPC network**'s nodes each hold a share of the root key. At least \(t\) of the \(n\) nodes cooperate in a threshold-signing protocol and return a signature — no node ever sees the whole key.
4. Anyone takes the signed transaction and broadcasts it to Bitcoin. Bitcoin sees an ordinary signature for an ordinary address.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Chain signatures: a NEAR account asks an MPC network to sign a Bitcoin transaction">
<defs><marker id="near-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="70" width="120" height="50" rx="8" class="fx-hl"/><text x="74" y="92" text-anchor="middle" class="fx-t-b">remi.near</text><text x="74" y="109" text-anchor="middle" class="fx-t-sm">sign(tx hash, path)</text>
<rect x="170" y="70" width="140" height="50" rx="8" class="fx-box"/><text x="240" y="92" text-anchor="middle" class="fx-t-b">Signer contract</text><text x="240" y="109" text-anchor="middle" class="fx-t-sm">key = f(account, path)</text>
<rect x="346" y="20" width="170" height="150" rx="12" fill="none" class="fx-line-blue fx-dash"/><text x="431" y="190" text-anchor="middle" class="fx-t-blue">MPC network: any t of n</text>
<circle cx="386" cy="56" r="17" class="fx-blue"/><text x="386" y="61" text-anchor="middle" class="fx-t-sm">#1</text>
<circle cx="446" cy="50" r="17" class="fx-blue"/><text x="446" y="55" text-anchor="middle" class="fx-t-sm">#2</text>
<circle cx="480" cy="100" r="17" class="fx-blue"/><text x="480" y="105" text-anchor="middle" class="fx-t-sm">#3</text>
<circle cx="430" cy="138" r="17" class="fx-box2"/><text x="430" y="143" text-anchor="middle" class="fx-t-sm">#4</text>
<circle cx="378" cy="112" r="17" class="fx-box2"/><text x="378" y="117" text-anchor="middle" class="fx-t-sm">#5</text>
<rect x="552" y="70" width="116" height="50" rx="8" class="fx-btc"/><text x="610" y="92" text-anchor="middle" class="fx-t-b">Bitcoin</text><text x="610" y="109" text-anchor="middle" class="fx-t-sm">normal signature</text>
<line x1="134" y1="95" x2="168" y2="95" class="fx-line" marker-end="url(#near-ah2)"/>
<line x1="310" y1="95" x2="356" y2="95" class="fx-line" marker-end="url(#near-ah2)"/>
<line x1="506" y1="95" x2="550" y2="95" class="fx-line-btc" marker-end="url(#near-ah2)"/><text x="528" y="86" text-anchor="middle" class="fx-t-sm">σ</text>
</svg>
<figcaption>Figure 2 · Chain signatures. The signer contract ties each derived key to the calling NEAR account; three of five nodes (blue) are enough to produce a signature in this toy picture, and the whole key never exists in one place. Bitcoin cannot tell the difference — which is the point, and also the risk: whoever controls \(t\) nodes controls every derived address.</figcaption>
</figure>

The threshold idea is Shamir's: hide a secret \(s\) as the constant term of a random polynomial of degree \(t - 1\) and give node \(j\) the point \(f(j)\):

$$
f(x) = s + a_1 x + \dots + a_{t-1} x^{t-1}, \qquad s = f(0) = \sum_{j \in S} f(j) \prod_{m \in S,\, m \ne j} \frac{m}{m - j}
$$

where the \(a_i\) are random field elements, \(S\) is any set of \(t\) node indices, and the right-hand side is Lagrange interpolation at \(x = 0\). Any \(t\) shares determine \(s\); any \(t - 1\) shares say nothing about it. A real threshold-signing protocol goes one step further: nodes combine *partial signatures* so that \(s\) is never reassembled anywhere. The toy below does reassemble it, so you can see the arithmetic.

The per-account keys use **additive derivation** (simplified from the docs): the network's root public key is shifted by a hash of the account and the path,

$$
\mathsf{pk}_{\text{acct}} = \mathsf{pk}_{\text{root}} + \epsilon\, G, \qquad \epsilon = H(\text{account} \,\|\, \text{path})
$$

where \(G\) is the curve generator and \(\epsilon\) is public. Anyone can compute `remi.near`'s Bitcoin address from public data, but only the MPC network, asked by `remi.near`, can sign for it.

::demo[near-mpc]

Chain Signatures went live on mainnet in 2024 with secp256k1 (Bitcoin, EVM chains); EdDSA support came later for Solana, TON, Stellar, Aptos and Sui.

> [!WARN] One network, every derived address
> Chain signatures replace a bridge's wrapped token with native assets at real addresses — but the trust does not vanish, it moves. If \(t\) MPC nodes collude or are hacked, every address derived from the root key is exposed at once. And MPC code is subtle: in August 2023 the **BitForge** research found flaws in 15+ wallet providers' threshold-ECDSA implementations that allowed full key extraction, and **TSSHOCK** extracted keys after one or two signatures in several libraries. Treat the MPC network's size, operators and code audits as part of your threat model, exactly like a bridge committee ([[bridges]]).

> [!REMI] A Bitcoin address for the harbourmaster
> Remi sketches a future where Harbor's in-game agent pays suppliers who only accept BTC. With chain signatures, `harbourmaster.harbor.near` could own a Bitcoin address with no custodian and no wrapped BTC. The price: Harbor's security now includes "fewer than \(t\) MPC nodes are compromised". Remi writes that line into the threat model before writing any code ([[agent-payments]]).

### ⑥ Intents, AI and the state of play (September 2026)

**NEAR Intents** (beta since November 2024) implements the pattern from [[intents]]: a user or AI agent signs the outcome it wants ("swap 1,000 USDC on Base for SOL on Solana"), **solvers** compete to fill it from their own inventory, and a **Verifier contract on NEAR** settles who owes what. Chain signatures and bridges move the assets at the edges.

> [!FACT] NEAR in numbers, as of September 2026
> - **Chain**: protocol 86, 10 shards with dynamic resharding, ~0.59 s blocks (live), 1.2 s finality (advertised), 417 validators, ~541.5M NEAR staked, max inflation 2.5%.
> - **NEAR Intents volume** (DefiLlama, 2026-09-27): about **$31.2B all-time** since 2024-12-10; about $8.8B in 2025, about $22.4B in 2026 to date, about $4.49B in the last 30 days; all-time fees about $50.4M. Intents TVL was only about **$0.27B** — volume is a flow of swaps, not money parked.
> - **Zcash link**: Zashi (now Zodl) Swaps and CrossPay use NEAR Intents since October 2025, letting users swap BTC, SOL or USDC into ZEC and shield it ([[zcash]]).
> - **NEAR AI**: private inference and chat inside TEEs (Intel TDX with NVIDIA Confidential Computing) with live attestation; NEAR AI Cloud launched 2025-12-03; IronClaw is its agent-security tooling. Co-founder Illia Polosukhin co-authored "Attention Is All You Need".
> - **Aurora** is the EVM running on NEAR; **HOT** (wallet and DAO) led the 2025 inflation cut.

The debate, both sides at full strength. **Critics** say the "AI and chain abstraction" branding runs ahead of native DeFi: $0.27B of Intents TVL, and a private shard with 7 permissioned validators, are thin foundations for the story. **Defenders** point to sub-second sharded blocks running in production, protocol-level scoped keys that Ethereum is still retrofitting, and swap flow that grew from about $8.8B in 2025 to about $22.4B in the first nine months of 2026. Both can be true at once.

## @analogy
Think of NEAR as a large hotel. Every guest has a named room — `sam.near` — instead of a number. The front desk will issue two kinds of key card for it. The master card opens everything and can check you out. The other card is the kind you hand a gym: it opens one door, maybe only two machines, and carries a small prepaid allowance; it cannot pay your bill or open your safe. If a gym attendant loses it, you lose at most the allowance.

The hotel is too big for one reception desk, so it runs ten, each with its own ledger, and every 0.6 seconds each desk hands the manager one page. Inspectors check the pages without keeping a copy of every ledger: the desk sends, with each page, just the lines and stamps that page touched. When a guest at desk 1 orders a service from desk 2, the request travels as a slip and is handled on the next page — if desk 2 refuses, desk 1 has to deal with it; nothing unwinds by magic.

And the hotel keeps a panel of notaries abroad. Each holds a fragment of a seal. When a guest asks, any three of five press their fragments together and a foreign bank accepts the imprint as the guest's own signature.

Where it breaks: a lost hotel key card can be canceled at the desk at once, while a leaked function-call key works until Sam deletes it with the full-access key or the allowance runs out. And the notaries are not in a vault: if three of them conspire, they can sign for *every* guest at once, which no single corrupt notary in a real hotel could do.

## @misconceptions
- **“A function-call key is just an API key with full power.”** — It can call one contract (optionally only listed methods), cannot send NEAR or attach deposits, and burns at most its allowance. The damage from a leak is bounded by that scope.
- **“NEAR has 4 shards and 5% inflation.”** — As of September 2026 it runs 10 shards with dynamic resharding (protocol 86) and a 2.5% maximum inflation rate since nearcore 2.9.0 (October 2025).
- **“Cross-contract calls on NEAR are atomic, like one Ethereum transaction.”** — Calls between contracts, especially across shards, run as receipts in later blocks. A failing second step does not revert the first; contracts must handle callbacks.
- **“Chain signatures remove trust, unlike bridges.”** — They remove wrapped tokens and custodians, but you now trust that fewer than \(t\) MPC nodes are compromised and that the MPC code is correct — for every derived address at once.
- **“$31B of Intents volume means $31B sits in NEAR DeFi.”** — Volume is a cumulative flow of swaps. Intents TVL was about $0.27B on 2026-09-27.

## @takeaways
- NEAR accounts are named objects with many keys: full-access keys control everything, function-call keys can call one contract, cannot move NEAR, and burn at most an allowance — protocol-level session keys.
- Nightshade shards state (10 shards in 2026, split dynamically); each block carries one chunk per shard; chunk validators check chunks statelessly; cross-shard calls are asynchronous receipts.
- Contracts earn 30% of the gas they burn; storage is paid by locking 1 NEAR per 100 KB; maximum inflation is 2.5% with no treasury cut.
- Chain signatures let a NEAR account control addresses on other chains through threshold signing by an MPC network: native assets, but a new \(t\)-of-\(n\) trust assumption covering every derived address.
- NEAR Intents settled about $31.2B of swaps by September 2026 while holding only about $0.27B of TVL; judge flows and stocks separately.

## @quiz
1. Sam's game key has receiver `game.harbor.near`, methods `trim_sail` and `move_boat`, and a 0.25 NEAR allowance. Mallory steals it. What can Mallory do?
   - [ ] Transfer Sam's NEAR to `mallory.near`, since the key is attached to Sam's account
   - [x] Call those two methods on `game.harbor.near` as Sam until the allowance is burned
   - [ ] Add a new full-access key to Sam's account
   - [ ] Call `ft_transfer` on any token contract Sam holds
   > A function-call key is bound to one receiver and, here, two methods; it cannot transfer NEAR, add keys or attach the 1-yoctoNEAR deposit that token transfers require. The damage is bounded by the allowance and by what those two game methods can do.
2. A contract stores 2 MB (2,000,000 bytes) of state. How much NEAR must its account lock for storage?
   - [ ] 2 NEAR
   - [ ] 0.2 NEAR
   - [x] 20 NEAR
   - [ ] 200 NEAR
   > \(10^{19}\) yoctoNEAR per byte means 1 NEAR per 100,000 bytes: \(2{,}000{,}000 / 100{,}000 = 20\) NEAR. It is locked, not spent, and becomes free when the data is deleted.
3. Why doesn't a failing call on shard 2 automatically undo what the same user's transaction did on shard 1?
   - [x] Because the cross-shard call runs later as a receipt, so the two steps are not one atomic execution
   - [ ] Because NEAR has no concept of failed transactions
   - [ ] Because chunk validators refuse to re-execute failed receipts
   - [ ] Because each shard uses a different virtual machine
   > Cross-shard (and cross-contract) calls are asynchronous: the first step commits in its block, the receipt executes in a later one. Contracts must handle failure in a callback — the cost of running shards in parallel.
4. With chain signatures, `remi.near` controls a Bitcoin address with no wrapped BTC. What does Remi trust instead?
   - [ ] Nothing: Bitcoin verifies the NEAR account directly
   - [ ] A single custodian that holds the Bitcoin key
   - [x] That fewer than \(t\) of the MPC nodes are compromised or collude, and that the signer contract and MPC code are correct
   - [ ] That the Bitcoin miners check NEAR's state root
   > Bitcoin sees an ordinary signature and knows nothing about NEAR. The key exists only as shares; security rests on the threshold assumption and the implementation — for every derived address at once.
5. On 2026-09-27 NEAR Intents showed about $31.2B of all-time volume but about $0.27B of TVL. What is the right reading?
   - [ ] The volume figure must be wrong, because it cannot exceed TVL
   - [ ] $31B is locked in NEAR DeFi contracts
   - [ ] Solvers borrowed $31B from the Intents contracts
   - [x] Volume is a cumulative flow of settled swaps; TVL is the value sitting in contracts at one moment
   > A venue can settle far more value than it ever holds, the way a currency exchange desk turns over much more than its cash drawer. Compare flows with flows and stocks with stocks.
6. Which statement about NEAR's token economics is true as of September 2026?
   - [ ] Inflation is 5% per year, and 10% of it funds a protocol treasury
   - [x] Maximum inflation is 2.5% since nearcore 2.9.0, with no treasury share, and fees are burned except the 30% paid to contracts
   - [ ] NEAR has a fixed supply of 1B and no inflation
   - [ ] All transaction fees go to validators
   > The October 2025 upgrade (protocol 81) cut maximum inflation from 5% to 2.5%; the live config shows a protocol reward rate of 0. Supply was about 1.307B on 2026-09-27.

## @further
- [NEAR docs: access keys](https://docs.near.org/protocol/accounts-contracts/access-keys) — full-access and function-call keys, allowances and method lists.
- [NEAR docs: chain signatures](https://docs.near.org/chain-abstraction/chain-signatures) — the signer contract, derivation paths and supported chains.
- [NEAR docs: storage staking](https://docs.near.org/protocol/storage/storage-staking) — why contracts lock NEAR for every byte they store.
- [NEAR docs: gas](https://docs.near.org/protocol/transactions/gas) — Tgas, the price floor and the 30% contract rebate.
- [NEAR Intents overview](https://docs.near.org/chain-abstraction/intents/overview) — intents, solvers and the Verifier contract.
- [nearcore releases](https://github.com/near/nearcore/releases) — protocol versions, including the 2.5% inflation change and dynamic resharding.

## @next
NEAR is one answer to "how do we scale and reach other chains?". BNB Chain, TON, Avalanche, Cardano, Stellar and the new stablecoin chains each give another. [[other-networks]] fills the same evaluation card for all of them, so you can compare any chain in ten minutes.
