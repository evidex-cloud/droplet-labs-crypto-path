---
id: move-chains
prereqs: erc20, vulnerabilities, solana-programs
demo: move-chains
---

# Move Chains: Sui, Aptos & the Resource Model

## @hook
In Solidity, Sam's 2,500 HBR is a number in a contract's table, and one wrong line can create tokens from nothing. Move, the language of Sui and Aptos, makes a coin a *thing* the compiler refuses to copy or quietly throw away. That rules out whole families of bugs — but not wrong arithmetic, as a $223M exploit on Sui showed in May 2025.

## @bridge
[[solana-programs]] gave Solana's answer to “where do tokens live?”: one mint account plus a token account per holder. [[vulnerabilities]] listed the bug classes that haunt Solidity. This lesson meets a third answer, Move, where assets are typed values with rules about who may copy, drop, store or own them. It builds Idea ① — state, organized as objects instead of one big mapping — and Idea ③ — ownership, enforced by the type checker rather than by hand-written checks.

## @intuition
Start with how HBR works on Base. The `HarborToken` contract keeps one table: address → balance. Sam “has” 2,500 HBR only in the sense that the row for Sam says 2,500. A transfer is two edits to that table: subtract from one row, add to another. If a developer forgets the subtraction, the compiler doesn't mind — it is just arithmetic on numbers ([[erc20]]).

Move, a language born in Meta's Diem project and now used by Sui and Aptos, starts from the other end. A coin is a **value of a type**, `Coin<HBR>`, and the type carries rules. The checker follows every such value through the code the way a cashier follows banknotes in a drawer: a note can be handed over, put in an envelope or stacked with other notes, but it can't be photocopied and it can't be dropped on the floor. **A Move program that duplicates or silently loses a coin does not compile.**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="An ERC-20 balance mapping compared with Move coin objects">
<defs><marker id="move-chains-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="22" text-anchor="middle" class="fx-t-b">Base: one contract, one table</text>
<rect x="30" y="36" width="260" height="190" rx="10" class="fx-box2"/>
<text x="160" y="60" text-anchor="middle" class="fx-t-b">HarborToken</text>
<text x="160" y="78" text-anchor="middle" class="fx-t-sm">mapping(address =&gt; uint256)</text>
<rect x="50" y="92" width="220" height="30" rx="4" class="fx-box"/><text x="62" y="112" class="fx-mono fx-t">Remi</text><text x="258" y="112" text-anchor="end" class="fx-mono fx-t">…</text>
<rect x="50" y="126" width="220" height="30" rx="4" class="fx-hl"/><text x="62" y="146" class="fx-mono fx-t">Sam</text><text x="258" y="146" text-anchor="end" class="fx-mono fx-t">2,500 HBR</text>
<rect x="50" y="160" width="220" height="30" rx="4" class="fx-box"/><text x="62" y="180" class="fx-mono fx-t">Mallory</text><text x="258" y="180" text-anchor="end" class="fx-mono fx-t">0</text>
<text x="160" y="212" text-anchor="middle" class="fx-t-sm">a transfer = edit two rows</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">Sui: objects the owner holds</text>
<rect x="370" y="36" width="280" height="190" rx="10" class="fx-box2"/>
<text x="510" y="60" text-anchor="middle" class="fx-t-b">Sam's address</text>
<rect x="390" y="76" width="115" height="72" rx="8" class="fx-hl"/><text x="447" y="98" text-anchor="middle" class="fx-t-b">Coin&lt;HBR&gt;</text><text x="447" y="116" text-anchor="middle" class="fx-t-sm">id: UID</text><text x="447" y="134" text-anchor="middle" class="fx-t-sm">2,500 HBR</text>
<rect x="517" y="76" width="115" height="72" rx="8" class="fx-blue"/><text x="574" y="98" text-anchor="middle" class="fx-t-b">Boat #17</text><text x="574" y="116" text-anchor="middle" class="fx-t-sm">id: UID</text><text x="574" y="134" text-anchor="middle" class="fx-t-sm">key, store</text>
<text x="510" y="172" text-anchor="middle" class="fx-t-sm">no copy · no drop</text>
<line x1="447" y1="150" x2="447" y2="196" class="fx-line-hl" marker-end="url(#move-chains-ah1)"/>
<text x="460" y="208" class="fx-t-hl">a transfer = move the object</text>
</svg>
<figcaption>Figure 1 · Two ways to keep the same 2,500 HBR. On Base the coins are a number in a row of one contract's table. On Sui they are an object with its own ID, held by Sam's address; paying Remi moves the object itself, and the type forbids copying or discarding it.</figcaption>
</figure>

The rules are four **abilities** a type may or may not have:

- `copy` — the value may be duplicated. Numbers have it; coins don't.
- `drop` — the value may be discarded when a function ends. Numbers have it; coins don't, so a coin must be sent, stored, merged or explicitly destroyed.
- `store` — the value may live inside another stored object, like a coin inside a vault.
- `key` — the value may be a top-level object in global storage, with its own identity.

Everything is denied by default. A type with no abilities at all is a **hot potato**: whoever receives it must hand it to one specific function before the transaction ends. Move lending protocols use exactly this to make flash loans safe — the loan comes with a receipt that can only be consumed by repaying.

> [!REMI] Harbor on a Move chain?
> Remi's team sketches what Harbor would look like on Sui. On Base, Sam's 2,500 HBR is one entry in `HarborToken`'s balance mapping and Sam's boat is one entry in `HarborBoats`' owner mapping. On Sui, the 2,500 HBR would be a `Coin<HBR>` object in Sam's address and each boat a `Boat` object with its own ID — a boat the player literally holds. New players could sign in with a Google account through zkLogin instead of writing down 12 words. Tempting — but HBR's airdrop, pool and DAO already live on Base, and moving them means bridging or re-issuing. Remi parks the idea until [[choosing-a-chain]].

Two chains run Move in production, and they organize state differently. **Sui** treats everything as an object with a unique ID and an owner: Sam's coin is an object in Sam's address; an HBR/SUI pool would be a *shared* object that many people touch. Because every Sui transaction lists the objects it uses, transactions on different objects can run side by side. **Aptos** keeps resources under account addresses, the way Ethereum keeps storage under contracts, and finds parallelism another way: it runs a block's transactions on many threads at once and re-runs any that collided.

> [!THINK] Cetus, the largest exchange on Sui, was written in Move. The type checker makes it impossible to copy a coin. How could Cetus lose $223M in one afternoon?
> Predict before you open the answer.
> ---
> Nobody copied a coin. The pool's own math computed how many tokens a depositor had to put in, and that math overflowed: the attacker deposited almost nothing and received a huge liquidity position, then withdrew real coins that the pool handed over voluntarily. Move guarantees that coins are conserved; it does not guarantee that a program's numbers are right. Part ④ has the exact bug.

We'll take it in six parts:

- ① Move in one page: modules, abilities and a coin
- ② Sui: objects, owners and two kinds of transactions
- ③ Aptos: resources under accounts, and Block-STM
- ④ What Move rules out — and the Cetus overflow it didn't
- ⑤ The validator freeze: who decides what the chain does
- ⑥ State of play (September 2026)

## @mechanics

### ① Move in one page: modules, abilities and a coin

A Move program is a set of **modules** published at an address. A module defines types (`struct`s) and the functions that work on them. Two rules do most of the work:

1. **Only the module that defines a type can create, unpack or destroy it.** Code outside `harbor::hbr` can hold a `Coin<HBR>`, pass it on, split it or join it through the framework, but it can never fabricate one.
2. **Abilities decide what anyone may do with a value.** The compiler checks them, and the on-chain bytecode verifier checks them again when a module is published, so hand-written bytecode can't skip the rules.

Here is HBR as a Sui Move coin. It is simplified: 2024 edition, the classic `sui::coin` API (newer framework versions add a coin registry, so check the current docs before copying).

```move
// Simplified Sui Move (2024 edition): HBR, fixed supply.
module harbor::hbr;

use sui::coin;

/// One-time witness: only `init` ever receives a value of it.
public struct HBR has drop {}

fun init(otw: HBR, ctx: &mut TxContext) {
    let (mut cap, meta) = coin::create_currency(
        otw, 9, b"HBR", b"Harbor", b"Harbor game token",
        option::none(), ctx,
    );
    // 100,000,000 HBR with 9 decimals = 10^17 base units
    let all = coin::mint(&mut cap, 100_000_000_000_000_000, ctx);
    transfer::public_transfer(all, ctx.sender());
    // freezing the TreasuryCap fixes the supply forever
    transfer::public_freeze_object(cap);
    transfer::public_freeze_object(meta);
}
```

Read it from the top. `HBR` is a **one-time witness**: a type the runtime passes to `init` exactly once, when the module is published, so only this module can ever create the currency. `create_currency` returns a `TreasuryCap<HBR>` — a **capability**, an object whose owner may mint — and the metadata. The framework declares `Coin<T>` as `has key, store`: it is an object that can be transferred and stored, but it has neither `copy` nor `drop`. Freezing the cap makes it immutable, so nobody can ever borrow it mutably to mint again: a fixed supply enforced by the type system, not by a `require`.

And here is what the compiler refuses:

```move
// fragment: two functions the Move compiler rejects
fun duplicate(c: Coin<HBR>): (Coin<HBR>, Coin<HBR>) {
    (copy c, c)   // error: Coin<HBR> does not have `copy`
}

fun forget(c: Coin<HBR>) {
    // error: `c` is still alive and Coin<HBR> has no `drop`
}
```

Why 9 decimals instead of HBR's 18 on Base? Sui stores a coin's balance as a `u64`, and the whole supply must fit:

$$
S_{\text{base}} = 10^{8} \times 10^{d} \le 2^{64} - 1 \approx 1.84 \times 10^{19} \;\Rightarrow\; d \le 11
$$

where \(S_{\text{base}}\) is the total supply counted in base units, \(10^{8}\) is HBR's 100,000,000 tokens, \(d\) the number of decimals and \(2^{64} - 1\) the largest value a `u64` can hold.

> [!EXAMPLE] The same token, two unit systems
> With Base's 18 decimals the supply is \(10^{26}\) base units, which would overflow a `u64` more than five million times over: \(10^{26} / 1.84 \times 10^{19} \approx 5.4 \times 10^{6}\). With \(d = 9\) — the same as SUI itself, where 1 SUI = \(10^{9}\) MIST — the supply is \(10^{17}\), about 0.5% of the `u64` range. Sam's 2,500 HBR becomes \(2{,}500 \times 10^{9} = 2.5 \times 10^{12}\) base units on Sui instead of \(2.5 \times 10^{21}\) on Base. Any bridge between the two must convert amounts — a classic source of bugs ([[bridges]]).

Try to break the rules yourself in the playground under this lesson: give `Coin<HBR>` the `copy` ability and watch a duplication compile.

### ② Sui: objects, owners and two kinds of transactions

Everything stored on Sui is an **object** with a globally unique `UID`, a version number and an owner. As of September 2026 the docs list five ownership types: **address-owned** (Sam's coin), **shared** (anyone can use it: a pool, a game leaderboard), **immutable** (frozen, like HBR's metadata above), **wrapped** (inside another object, like a coin in a vault) and **party**. A transaction must declare every object it touches as an input, so the network knows before execution which transactions can't possibly interfere.

The owner type decides the path through the network:

- **Address-owned object.** Only Sam can use Sam's coin, and Sam's transaction names the exact object version. In Sui's original design, descended from the FastPay research line, such transactions skipped consensus entirely: the client gathered signatures from validators holding more than 2/3 of the stake, bundled them into a certificate, and that was final. There is nothing to order, because nobody else can touch the object.
- **Shared object.** Anyone can write the HBR/SUI pool, so the network must agree which swap comes first. That is consensus's job. Sui's consensus is **Mysticeti**, an uncertified-DAG protocol that replaced Narwhal/Bullshark on mainnet around July 25, 2024; at launch Sui cited about 390 ms consensus latency and about 640 ms settlement on testnet.
- **Mysticeti v2** (announced November 6, 2025) moved validation into consensus. Sui's current transaction-lifecycle docs say “all transactions are sequenced by Sui's Mysticeti DAG consensus”, with end-to-end finality that “typically takes 400–700 ms”, while the object-ownership docs still describe a fast path for address-owned objects. What clearly remains is the difference in **contention**: an owned object has one writer; a shared object is a meeting point.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Owned-object transactions versus shared-object transactions on Sui">
<defs><marker id="move-chains-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-b">Owned object: Sam pays Remi with Sam's own Coin&lt;HBR&gt;</text>
<rect x="20" y="36" width="120" height="44" rx="8" class="fx-hl"/><text x="80" y="63" text-anchor="middle" class="fx-t-b">Sam signs</text>
<rect x="190" y="36" width="200" height="44" rx="8" class="fx-box"/><text x="290" y="56" text-anchor="middle" class="fx-t">validators check owner</text><text x="290" y="72" text-anchor="middle" class="fx-t-sm">and object version</text>
<rect x="440" y="36" width="210" height="44" rx="8" class="fx-ok"/><text x="545" y="63" text-anchor="middle" class="fx-t-b">execute, no waiting</text>
<line x1="140" y1="58" x2="186" y2="58" class="fx-line" marker-end="url(#move-chains-ah2)"/><line x1="390" y1="58" x2="436" y2="58" class="fx-line" marker-end="url(#move-chains-ah2)"/>
<text x="20" y="100" class="fx-t-sm">one writer: it can never conflict with anyone else's transaction</text>
<text x="20" y="138" class="fx-t-b">Shared object: Sam, Ana and Bo all swap in the HBR/SUI pool</text>
<rect x="20" y="150" width="120" height="58" rx="8" class="fx-hl"/><text x="80" y="174" text-anchor="middle" class="fx-t-b">3 swaps</text><text x="80" y="192" text-anchor="middle" class="fx-t-sm">same pool</text>
<rect x="190" y="150" width="200" height="58" rx="8" class="fx-btc"/><text x="290" y="174" text-anchor="middle" class="fx-t-b">Mysticeti</text><text x="290" y="192" text-anchor="middle" class="fx-t-sm">puts them in one order</text>
<rect x="440" y="150" width="210" height="58" rx="8" class="fx-box"/><text x="545" y="174" text-anchor="middle" class="fx-t-b">execute in that order</text><text x="545" y="192" text-anchor="middle" class="fx-t-sm">Sam, then Bo, then Ana</text>
<line x1="140" y1="179" x2="186" y2="179" class="fx-line" marker-end="url(#move-chains-ah2)"/><line x1="390" y1="179" x2="436" y2="179" class="fx-line" marker-end="url(#move-chains-ah2)"/>
</svg>
<figcaption>Figure 2 · Why Sui separates owned and shared objects. An owned object has a single writer, so its transactions need no ordering against anyone else's. A shared object is touched by many users, so consensus must decide an order before execution. Since Mysticeti v2 the docs say all transactions are sequenced by Mysticeti; the contention difference is what remains.</figcaption>
</figure>

How much latency does skipping consensus save? Count the one-way message delays on the critical path:

$$
t \approx m \cdot \delta + t_{\text{exec}}
$$

where \(m\) is the number of one-way message delays a transaction must wait for, \(\delta\) the one-way network delay (client to validators, or validator to validator) and \(t_{\text{exec}}\) the execution time.

Put in numbers, with an illustrative \(\delta = 50\) ms. The original owned-object path is: send for signatures, receive them, send the certificate, receive the effects — \(m = 4\), so \(4 \times 50 = 200\) ms plus execution. The consensus path is: submit (1), Mysticeti commit (3 message delays — the headline claim of the Mysticeti paper, which argues this matches the lower bound for Byzantine consensus), return the effects (1) — \(m = 5\), so 250 ms plus execution. Once consensus itself needs only three message delays, a separate lane saves little latency, which is one way to read why Sui could fold everything into Mysticeti. Contention is another matter: 5,000 Harbor players paying each other from their own coins never wait for one another, while 5,000 players swapping in one shared pool must be put in a single line.

> [!DEEP] The price of skipping consensus
> In the original fast path, an owner who signed two conflicting transactions using the same object version could split the validators' votes so that neither transaction gathered a certificate; the object then stayed locked until the end of the epoch. Skipping consensus meant the owner, not the network, had to be consistent. Sui's **zkLogin** tackles the other owner problem, keys: a user signs in with an OAuth account (Google, Apple, Twitch and others), and a Groth16 zero-knowledge proof over the provider's signed token shows the login is valid without publishing the identity (announced September 13, 2023; see [[zk-apps]]).

### ③ Aptos: resources under accounts, and Block-STM

Aptos Move is **account-centric**: resources live under account addresses in global storage and are reached with `move_to`, `borrow_global` and friends (Aptos later added object-style “Move Objects” in AIP-10). The two dialects differ on the points that matter for performance:

| | Sui Move | Aptos Move |
|---|---|---|
| Where assets live | objects with a `UID`, owned by an address or shared | resources stored under an account address |
| What a transaction declares | every object it will touch | nothing up front |
| How parallelism is found | from the declared inputs | optimistically, by Block-STM |
| Consensus | Mysticeti (DAG-based) | AptosBFT (Jolteon lineage) with Quorum Store |

Because Aptos transactions don't declare their reads and writes, Aptos can't know in advance which ones conflict. **Block-STM** (paper dated March 14, 2022) guesses and checks:

1. Fix the block order T1, T2, …, Tn. The final state must equal running them one by one in that order — **serial equivalence**.
2. Execute many transactions at once on \(k\) threads against a **multi-version memory**: a read of key K returns the latest write by a lower-numbered transaction, or the pre-block value.
3. Validate in order. If a transaction read a value that a lower transaction has since written or rewritten, abort it and run it again. An aborted transaction's writes are marked ESTIMATE, so later transactions that would read them wait instead of computing on garbage.
4. Commit a prefix once every transaction in it is validated.

The paper reported up to 170k TPS in benchmarks. What limits it in practice is the chain of dependencies:

$$
\text{steps} \ge \max\!\left(\left\lceil \frac{n}{k} \right\rceil,\; D\right), \qquad S = \frac{n}{\text{steps}}
$$

where \(n\) is the number of transactions, \(k\) the number of threads, \(D\) the length of the longest chain of transactions in which each depends on the one before, one step is the time to execute one transaction, and \(S\) is the speedup over running them one by one.

Take eight transactions on four threads. Eight unrelated payments: \(D = 1\), so steps \(\ge \lceil 8/4 \rceil = 2\) and \(S = 8/2 = 4\). Eight swaps in the same pool: each needs the pool state left by the previous one, so \(D = 8\), steps \(\ge 8\) and \(S = 1\) — no gain at all, and in the simulation below 9 of the 17 executions are thrown away. A mixed block with three swaps in one pool and one payment that depends on an earlier swap: \(D = 3\), three steps, \(S = 8/3 \approx 2.67\). Step through all three blocks yourself:

::demo[move-chains-blockstm]

The design lesson carries beyond Aptos: **parallel chains reward state layouts in which users don't all write the same place.** [[parallel-evms]] applies it to the EVM.

### ④ What Move rules out — and the Cetus overflow it didn't

Hold Move up against the Solidity bug catalog from [[vulnerabilities]]:

| Bug class | What Move does about it |
|---|---|
| Creating tokens from nothing, or a transfer that adds without subtracting | The asset can't be copied; only its module can mint, with a capability you can inspect, transfer or freeze. A module can still mint wrongly if its own logic is wrong. |
| Tokens silently lost | No `drop`: every coin must be sent, stored, merged or destroyed on purpose. |
| Classic reentrancy (The DAO) | Core Move has no dynamic dispatch and no fallback functions: calls go to modules fixed at publish time. Aptos's Move 2 added function values, so dynamic calls exist there — treat reentrancy as much harder, not impossible. |
| Using someone else's asset | On Sui an owned object can only be an input to a transaction its owner signed; on Aptos `move_to` needs the account's `signer`. |
| Overflow in \(+\), \(-\), \(\times\) | Aborts the transaction, as in Solidity 0.8 and later. |
| Wrong math, rounding, precision, oracle manipulation, bad business logic | **Not addressed.** The type system knows nothing about whether a number is right. |

The last row is where Cetus fell. On May 22, 2025, about **$223M** was drained from Cetus, the largest concentrated-liquidity exchange on Sui ([[concentrated-liquidity]]). The bug sat in a shared math library, `integer-mate`, in a helper called `checked_shlw` that shifts a 256-bit number left by 64 bits and is supposed to report overflow. In Move, `<<` does not abort when bits fall off the top — they are silently discarded — so a hand-written check is the only defense. According to post-incident analyses, the guard compared the input with \((2^{64} - 1) \cdot 2^{192}\) instead of \(2^{192}\):

$$
\text{shl}_{64}(v) = \left(v \cdot 2^{64}\right) \bmod 2^{256}, \qquad \text{overflow} \iff v \ge 2^{192}
$$

where \(v\) is the input (a 256-bit unsigned integer), \(\text{shl}_{64}\) is the shift the code performs, and \(\bmod\, 2^{256}\) is what a `u256` can keep.

> [!EXAMPLE] One input, two guards
> Take \(v = 2^{192} + 5\). The true result is \(2^{256} + 5 \cdot 2^{64}\), about \(1.16 \times 10^{77}\). The `u256` keeps only \(5 \cdot 2^{64} = 92{,}233{,}720{,}368{,}547{,}758{,}080 \approx 9.2 \times 10^{19}\) — smaller by a factor of about \(10^{57}\). The correct guard rejects \(v\) because \(v \ge 2^{192}\). The flawed guard only rejected \(v > (2^{64} - 1) \cdot 2^{192} = 2^{256} - 2^{192}\), so it let \(v\) through, along with almost every dangerous value.

<figure>
<svg viewBox="0 0 680 170" role="img" aria-label="Number line showing the correct and the flawed overflow bounds">
<line x1="30" y1="90" x2="650" y2="90" class="fx-axis"/>
<rect x="190" y="70" width="400" height="40" class="fx-area-bad"/>
<line x1="30" y1="76" x2="30" y2="104" class="fx-line"/><text x="30" y="128" text-anchor="middle" class="fx-t-sm">0</text>
<line x1="190" y1="60" x2="190" y2="112" class="fx-line-ok"/><text x="190" y="52" text-anchor="middle" class="fx-t-ok">correct bound 2^192</text>
<line x1="590" y1="60" x2="590" y2="112" class="fx-line-bad"/><text x="650" y="52" text-anchor="end" class="fx-t-bad">flawed bound = 2^256 − 2^192</text>
<line x1="650" y1="76" x2="650" y2="104" class="fx-line"/><text x="650" y="128" text-anchor="middle" class="fx-t-sm">2^256</text>
<text x="110" y="84" text-anchor="middle" class="fx-t-sm">safe to shift</text>
<text x="390" y="84" text-anchor="middle" class="fx-t-bad">passes the flawed check, overflows when shifted</text>
<text x="340" y="152" text-anchor="middle" class="fx-t-sm">(not to scale: the red band is almost the whole range above 2^192)</text>
</svg>
<figcaption>Figure 3 · The Cetus guard. Every input between \(2^{192}\) and the flawed bound passed the check, and shifting it left by 64 bits silently threw away its top bits.</figcaption>
</figure>

In Cetus, the shifted number was part of the formula for how many tokens a liquidity provider must deposit. The attacker picked a liquidity amount in a narrow price range where the true requirement overflowed; the wrapped result was tiny, so a deposit of a single unit minted an enormous position, and withdrawing it took real coins out of the pools. Move the slider across \(2^{192}\) to see the effect:

::demo[move-chains-shift]

> [!WARN] Types protect the coin, not the arithmetic
> Move did exactly what it promises: no coin was copied or created from thin air. The pool, following its own wrong math, handed real coins to the attacker. A Move audit still needs every item from the Solidity era — bounds on each shift and cast, rounding direction, invariant and fuzz tests on math libraries ([[testing]]) — and shared libraries deserve the most scrutiny, because one bug there reaches every protocol that imports it.

### ⑤ The validator freeze: who decides what the chain does

What happened next made Cetus a governance story as well as a security one ([[hack-casebook]]). About $60M was bridged to Ethereum. The remaining **~$162M stayed frozen on Sui because validators refused to process the attacker's transactions**. An on-chain vote then decided whether to return the frozen funds to the pools. It was stake-weighted, excluded the Sui Foundation's own stake, and **passed with 90.9% yes** (May 27–29, 2025). A protocol upgrade moved the frozen funds to a 4-of-6 multisig in which Cetus, the Sui Foundation and the auditor OtterSec held two keys each, and Cetus relaunched on June 8, 2025.

Both sides have a strong case.

- **For:** users who lost money through a bug got most of it back. The process was public and on-chain, the foundation's stake was excluded, and a large supermajority approved it. Most users of a financial system want someone able to stop a thief in the first hours.
- **Against:** the episode proved that a coordinated validator set can stop specific addresses within hours and move funds without the owner's key. A power that exists for thieves can be demanded by governments or turned on unpopular users, and credible neutrality — the promise that the chain treats every transaction the same — depends on that power never being used. Coordination was fast partly because the validator set was small enough to coordinate.

Sui is not alone. Ethereum's DAO fork (2016), Cronos's rollback of 10,961 blocks after an exploit (August 30, 2026), Arbitrum's Security Council freezing about 30,766 ETH of stolen funds (April 2026) and the Cosmos Hub's halt in September 2026 ([[appchains]]) are all points on the same map. The useful question is not “can a chain intervene?” — socially, almost any chain can — but **how many parties must agree, how fast, and under which written rules** ([[governance]]).

### ⑥ State of play (September 2026)

> [!FACT] Move chains, as of September 27, 2026
> - **One language, two dialects.** The original `move-language/move` repository was archived on May 4, 2024. Aptos “Move 2” added function values; Sui's “Move 2024” edition added enums, macros and method syntax. Code does not port between them unchanged.
> - **Sui reliability.** Outages on November 21, 2024 (about 2.5 hours, a crash in congestion control), January 14, 2026 (about a 6-hour stall from a consensus commit-logic edge case, no forks) and May 28–29, 2026 (three halts after release v1.72: two gas bugs in a new “address balances” feature and one in randomness-state persistence; no funds at risk).
> - **Sui size** (DefiLlama): DeFi TVL about $545M, down from a peak of about $2.64B on October 9, 2025; the largest protocols are NAVI and Suilend at about $175M each; stablecoins about $484M, of which USDC $312M. SUI supply is capped at 10B, with about 4.10B circulating. The first spot SUI ETFs, both with staking, started trading on February 18, 2026. Walrus (blob storage) and DeepBook v3 (an on-chain order book) run on top.
> - **Aptos.** Aptos Labs says mainnet block times are now “under 50 ms” (post of December 27, 2025); the Zaptos pipelining proposal is still a draft, and the “Archon” roadmap item is not confirmed live. AIP-140 (accepted February 18, 2026) proposes a 2.1B APT hard cap and cuts staking rewards from 5.19% to 2.6% (whether the cap is enforced on-chain is unverified); AIP-141 (April 3, 2026) raises gas and storage fees tenfold. DeFi TVL is only about $55M, down from about $1.31B in December 2024, while stablecoins on Aptos total about $963M — more a payment rail than a DeFi hub today.

The balanced verdict: Move's resource model is a genuine advance for asset safety, and Sui's object model is a clean way to expose parallelism. Neither removes the need for careful math, audits and operational discipline, and both ecosystems are small next to Ethereum's and Solana's in value and developers. Where Harbor should live is a question of users, liquidity and tooling as much as language design — the subject of [[choosing-a-chain]].

## @analogy
Compare a bank ledger with cash that obeys physics. On Ethereum, your tokens are a line in the bank's ledger: a clerk writes the numbers, and a clerk's slip can create money or make it vanish. In Move, tokens are banknotes with laws of nature attached: they can't be photocopied (no `copy`), they can't evaporate when you walk away (no `drop`), they fit into envelopes (`store`), and each one has a serial number (`key`). Only the mint can print or shred them.

Sui is a town where everyone carries their own cash. Paying someone from your own pocket needs no queue — nobody else can be reaching into your pocket at the same moment. But the market stall that everyone buys from (a shared pool) has one cash register, and customers must line up in some order. Aptos is a town where everyone's cash sits in personal lockers inside the bank: many tellers serve customers at once, and when two tellers turn out to have opened the same locker, one of them redoes the job.

Where the analogy breaks: physics protects the banknotes, not the prices. A shopkeeper with a broken calculator — Cetus's math library — can still hand out a fortune in change, and every note will be genuine. And unlike real physics, the rules of the chain can be suspended if enough validators agree, as the freeze after Cetus showed.

## @misconceptions
- **“Move makes smart contracts unhackable.”** — Move rules out duplicating and losing assets and makes classic reentrancy much harder. It does nothing about wrong math, bad logic or oracle manipulation; Cetus lost about $223M to an overflow check in a Move library.
- **“Sui and Aptos run the same Move.”** — They share an origin, but since the original repository was archived in 2024 they are separate dialects: Sui is object-centric with no global storage operations, Aptos is account-centric with `move_to` and `borrow_global`.
- **“On Sui, owned-object transactions skip consensus.”** — That was the original design. Since Mysticeti v2 (November 2025) Sui's docs say all transactions are sequenced by Mysticeti. The lasting difference is contention: an owned object has a single writer.
- **“With 16 threads, a parallel chain runs 16 times faster.”** — Only if transactions don't touch the same state. Eight swaps in one pool form a chain of dependencies, and Block-STM runs them no faster than one by one.
- **“The Cetus money was recovered by code.”** — It was recovered by validators refusing the attacker's transactions, a stake-weighted vote and a protocol upgrade: a social decision, which is exactly why it was controversial.
- **“A Move coin can use 18 decimals like an ERC-20.”** — Sui balances are `u64`. For a 100,000,000-token supply the limit is 11 decimals; SUI itself uses 9.

## @takeaways
- In Move a coin is a typed value, not a row in a table: without `copy` and `drop`, the compiler refuses to duplicate it or lose it.
- Sui organizes state as objects with owners; transactions declare their inputs, so owned objects never contend and shared objects are ordered by Mysticeti consensus.
- Aptos keeps resources under accounts and finds parallelism with Block-STM: execute optimistically, validate in order, re-run conflicts; the speedup is capped by the longest dependency chain.
- Move removes some Solidity bug classes but not arithmetic ones — shifts don't abort on overflow, and a wrong bound in `checked_shlw` cost Cetus about $223M.
- The Cetus freeze showed that validators can coordinate to stop and move funds; whether that is protection or a threat is a real debate about neutrality.

## @quiz
1. Which ability, if the framework gave it to `Coin<HBR>`, would let any holder create unlimited HBR?
   - [ ] `store`
   - [ ] `key`
   - [x] `copy`
   - [ ] `drop`
   > `copy` lets a value be duplicated: one coin in, two out. `drop` would let coins vanish, `store` lets them sit inside other objects, and `key` makes them top-level objects. Sui's `Coin<T>` has only `key` and `store`.
2. A Sui function receives `c: Coin<HBR>` and ends without using it. What happens?
   - [x] It doesn't compile: `Coin<HBR>` has no `drop`, so `c` must be transferred, stored, merged or destroyed first
   - [ ] It compiles, and the coin is burned automatically at the end of the transaction
   - [ ] It compiles, and the coin returns to the sender
   - [ ] It aborts at run time with an out-of-gas error
   > A value without `drop` can't simply go out of scope. The checker forces the programmer to decide what happens to every coin, which is how Move rules out tokens lost by accident.
3. Cetus was written in Move, yet about $223M was drained. What was the root cause?
   - [ ] The attacker found a way to copy `Coin<SUI>` objects
   - [ ] A reentrancy bug let the attacker call the pool from inside a swap
   - [ ] Validators accepted a transaction with a forged signature
   - [x] A hand-written overflow check for a 64-bit left shift compared against the wrong bound, so a huge value wrapped to a tiny deposit requirement
   > Move shifts silently drop high bits, so the library's own check was the only guard, and it used \((2^{64}-1) \cdot 2^{192}\) instead of \(2^{192}\). No coin was copied; the pool's wrong math handed over real coins.
4. An Aptos block holds 8 transactions that all update the same pool, and the node has 4 threads. What does Block-STM achieve?
   - [ ] About a 4× speedup, because 4 threads run at once
   - [x] Roughly sequential time, with some executions wasted on aborts, because each swap depends on the previous one
   - [ ] It rejects the block, because conflicting transactions aren't allowed
   - [ ] About a 2× speedup, because half the transactions conflict
   > The dependency chain has length 8, so at least 8 steps are needed however many threads exist. Optimistic execution still tries, fails validation and re-runs, which wastes work without saving time.
5. Why would HBR (100,000,000 tokens) use 9 decimals on Sui instead of 18 as on Base?
   - [ ] Sui's rules forbid more than 9 decimals for any coin
   - [ ] 9 decimals make transfers cheaper in gas
   - [x] Sui stores balances as `u64`; \(10^{8} \times 10^{18} = 10^{26}\) base units would not fit under \(2^{64} \approx 1.8 \times 10^{19}\)
   - [ ] Move has no integers larger than 32 bits
   > The whole supply must fit in a `u64`: \(10^{8+d} \le 1.84 \times 10^{19}\) means \(d \le 11\). SUI itself uses 9 decimals, so HBR would too — and a bridge must convert amounts between the two chains.
6. After the Cetus exploit, about $162M stayed frozen on Sui. Which statement is most accurate?
   - [x] Validators refused the attacker's transactions, and a stake-weighted vote (excluding the foundation's stake) approved moving the funds — which critics saw as proof that a coordinated validator set can censor
   - [ ] The Move type system automatically froze coins that came from an overflow
   - [ ] Cetus used an admin key in its own contract to freeze the attacker's wallet
   - [ ] The funds were frozen by Sui's bridge to Ethereum
   > The freeze happened at the validator level, and the recovery required an on-chain vote (90.9% yes) and a protocol upgrade. It returned users' money and raised a lasting question about neutrality.

## @further
- [The Move Book: abilities](https://move-book.com/move-basics/abilities-introduction) — `copy`, `drop`, `store` and `key` explained with examples, including hot potatoes.
- [Sui docs: object ownership](https://docs.sui.io/concepts/object-ownership) — the five ownership types and how they route transactions.
- [Sui docs: transaction lifecycle](https://docs.sui.io/concepts/sui-architecture/transaction-lifecycle) — how Mysticeti sequences transactions today, and typical finality.
- [Block-STM (arXiv 2203.06871)](https://arxiv.org/abs/2203.06871) — the paper behind Aptos's optimistic parallel execution.
- [Mysticeti paper](https://docs.sui.io/paper/mysticeti.pdf) — the uncertified-DAG consensus that Sui runs.
- [Cyfrin: inside the $223M Cetus exploit](https://www.cyfrin.io/blog/inside-the-223m-cetus-exploit-root-cause-and-impact-analysis) — the overflow check, step by step.
- [Sui: Cetus incident response and community vote](https://www.sui.io/blog/cetus-incident-response-onchain-community-vote) — the freeze, the vote and the recovery plan in the foundation's words.

## @next
Move rethought the language to make assets safe and parallelism visible. But HBR, like most contracts in the world, is EVM bytecode. Can the EVM itself run many transactions at once — without a new language, and without changing a line of Solidity? [[parallel-evms]] looks at Monad, MegaETH and Ethereum's own plan.
