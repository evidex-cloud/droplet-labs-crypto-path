---
id: l1-design-space
prereqs: consensus-problem, pow-pos, gas-eip1559, scaling-problem
demo: l1-design-space
---

# The L1 Design Space: Execution, Consensus & Trade-offs

## @hook
Remi keeps hearing “Solana is fast”, “Sui is parallel”, “Bitcoin is slow”. Speed is not a feature you bolt onto a chain. It falls out of about seven design choices, and each one is paid for somewhere else. This lesson hands you the dials, so you can read any L1 like a spec sheet.

## @bridge
Harbor's token, boats, pool and DAO all live on Base, an Ethereum L2, and [[market-design]] closed the economy tier with the Harbor Cup market. The Multichain tier leaves Ethereum's neighborhood. [[consensus-problem]] showed how machines agree, and [[scaling-problem]] showed why no chain gets throughput, decentralization and cheap verification all at once. Now we lay out the other ways an L1 can be built. This lesson builds Idea ② — verification: who can check the chain, and how fast an answer becomes final — and Idea ① — state: how the shared state is shaped and executed.

## @intuition
Start with what every blockchain shares. An L1 is one state machine the whole world keeps a copy of: a state (who owns what, which code lives where), transactions that change it, and a way for thousands of strangers to agree on the order of those transactions ([[what-is-blockchain]]). That part is common. Everything else is a choice.

Picture a design sheet with seven rows. Whoever designs an L1 fills in each row:

1. **State model** — what the shared state is made of: coins (UTXOs), accounts, or objects.
2. **Execution** — does the chain run a block's transactions one after another, or many at once on different processor cores?
3. **Consensus** — how validators agree on the order: the longest chain wins, rounds of voting, or a web of blocks that point at each other.
4. **Finality** — how long until a transaction can never be reversed: an hour, minutes, seconds, or a fraction of a second.
5. **Fee market** — is there one price for all block space, or a separate price for each busy spot?
6. **Architecture** — does one chain do every job (monolithic), or does it hand jobs to other layers (modular)?
7. **Machines and people** — which virtual machine runs the code, how powerful a validator's computer must be, and how many validators there are.

<figure>
<svg viewBox="0 0 700 322" role="img" aria-label="The L1 design menu: six dials and which chains chose which option">
<defs><marker id="l1-design-space-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="126" y1="16" x2="688" y2="16" class="fx-line-muted" marker-start="url(#l1-design-space-ah)" marker-end="url(#l1-design-space-ah)"/>
<text x="134" y="30" class="fx-t-ok">cheaper to verify, simpler</text><text x="684" y="30" text-anchor="end" class="fx-t-hl">faster, more parallel, bigger machines</text>
<text x="10" y="68" class="fx-t-b">State</text>
<rect x="118.0" y="44" width="139.0" height="38" rx="7" class="fx-ok"/><text x="187.5" y="60" text-anchor="middle" class="fx-t-b">UTXO</text><text x="187.5" y="75" text-anchor="middle" class="fx-t-sm">Bitcoin, Cardano</text>
<rect x="263.0" y="44" width="139.0" height="38" rx="7" class="fx-box"/><text x="332.5" y="60" text-anchor="middle" class="fx-t-b">Accounts</text><text x="332.5" y="75" text-anchor="middle" class="fx-t-sm">Ethereum, BNB, Monad</text>
<rect x="408.0" y="44" width="139.0" height="38" rx="7" class="fx-box"/><text x="477.5" y="60" text-anchor="middle" class="fx-t-b">Code ≠ data</text><text x="477.5" y="75" text-anchor="middle" class="fx-t-sm">Solana</text>
<rect x="553.0" y="44" width="139.0" height="38" rx="7" class="fx-hl"/><text x="622.5" y="60" text-anchor="middle" class="fx-t-b">Objects</text><text x="622.5" y="75" text-anchor="middle" class="fx-t-sm">Sui</text>
<text x="10" y="114" class="fx-t-b">Execution</text>
<rect x="118.0" y="90" width="187.3" height="38" rx="7" class="fx-ok"/><text x="211.7" y="106" text-anchor="middle" class="fx-t-b">Sequential</text><text x="211.7" y="121" text-anchor="middle" class="fx-t-sm">Bitcoin, Ethereum</text>
<rect x="311.3" y="90" width="187.3" height="38" rx="7" class="fx-box"/><text x="405.0" y="106" text-anchor="middle" class="fx-t-b">Declared parallel</text><text x="405.0" y="121" text-anchor="middle" class="fx-t-sm">Solana, Sui</text>
<rect x="504.7" y="90" width="187.3" height="38" rx="7" class="fx-hl"/><text x="598.3" y="106" text-anchor="middle" class="fx-t-b">Optimistic parallel</text><text x="598.3" y="121" text-anchor="middle" class="fx-t-sm">Aptos, Monad</text>
<text x="10" y="160" class="fx-t-b">Consensus</text>
<rect x="118.0" y="136" width="110.0" height="38" rx="7" class="fx-ok"/><text x="173.0" y="152" text-anchor="middle" class="fx-t-b">Longest chain</text><text x="173.0" y="167" text-anchor="middle" class="fx-t-sm">Bitcoin</text>
<rect x="234.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="289.0" y="152" text-anchor="middle" class="fx-t-b">Epoch votes</text><text x="289.0" y="167" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<rect x="350.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="405.0" y="152" text-anchor="middle" class="fx-t-b">Vote lockouts</text><text x="405.0" y="167" text-anchor="middle" class="fx-t-sm">Solana today</text>
<rect x="466.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="521.0" y="152" text-anchor="middle" class="fx-t-b">BFT rounds</text><text x="521.0" y="167" text-anchor="middle" class="fx-t-sm">Cosmos, Aptos</text>
<rect x="582.0" y="136" width="110.0" height="38" rx="7" class="fx-hl"/><text x="637.0" y="152" text-anchor="middle" class="fx-t-b">DAG</text><text x="637.0" y="167" text-anchor="middle" class="fx-t-sm">Sui</text>
<text x="10" y="206" class="fx-t-b">Finality</text>
<rect x="118.0" y="182" width="110.0" height="38" rx="7" class="fx-ok"/><text x="173.0" y="198" text-anchor="middle" class="fx-t-b">~1 hour</text><text x="173.0" y="213" text-anchor="middle" class="fx-t-sm">Bitcoin</text>
<rect x="234.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="289.0" y="198" text-anchor="middle" class="fx-t-b">~13 min</text><text x="289.0" y="213" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<rect x="350.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="405.0" y="198" text-anchor="middle" class="fx-t-b">~8 s</text><text x="405.0" y="213" text-anchor="middle" class="fx-t-sm">Solana today</text>
<rect x="466.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="521.0" y="198" text-anchor="middle" class="fx-t-b">&lt; 1 s</text><text x="521.0" y="213" text-anchor="middle" class="fx-t-sm">Sui, Monad</text>
<rect x="582.0" y="182" width="110.0" height="38" rx="7" class="fx-hl"/><text x="637.0" y="198" text-anchor="middle" class="fx-t-b">~0.15 s</text><text x="637.0" y="213" text-anchor="middle" class="fx-t-sm">Alpenglow target</text>
<text x="10" y="252" class="fx-t-b">Fee market</text>
<rect x="118.0" y="228" width="284.0" height="38" rx="7" class="fx-ok"/><text x="260.0" y="244" text-anchor="middle" class="fx-t-b">One global price</text><text x="260.0" y="259" text-anchor="middle" class="fx-t-sm">Bitcoin, Ethereum</text>
<rect x="408.0" y="228" width="284.0" height="38" rx="7" class="fx-hl"/><text x="550.0" y="244" text-anchor="middle" class="fx-t-b">A price per hot account</text><text x="550.0" y="259" text-anchor="middle" class="fx-t-sm">Solana</text>
<text x="10" y="298" class="fx-t-b">Architecture</text>
<rect x="118.0" y="274" width="187.3" height="38" rx="7" class="fx-ok"/><text x="211.7" y="290" text-anchor="middle" class="fx-t-b">Modular</text><text x="211.7" y="305" text-anchor="middle" class="fx-t-sm">Ethereum + rollups</text>
<rect x="311.3" y="274" width="187.3" height="38" rx="7" class="fx-box"/><text x="405.0" y="290" text-anchor="middle" class="fx-t-b">App-chains</text><text x="405.0" y="305" text-anchor="middle" class="fx-t-sm">Cosmos, Polkadot</text>
<rect x="504.7" y="274" width="187.3" height="38" rx="7" class="fx-hl"/><text x="598.3" y="290" text-anchor="middle" class="fx-t-b">Monolithic</text><text x="598.3" y="305" text-anchor="middle" class="fx-t-sm">Solana, Sui, Aptos, BNB</text>
</svg>
<figcaption>Figure 1 · The design menu, one row per dial. Left-hand options keep verification cheap and simple; right-hand options buy speed with parallelism, bigger machines or fewer voters. Bitcoin sits at the far left of almost every row, Solana towards the right of most. Finality times as of September 2026; Solana's ~8 s is derived (32 slots × 250 ms).</figcaption>
</figure>

Change one row and the others move. The most important coupling fits in one number. Suppose a block holds 1,000 transactions and each takes 1 ms to execute. Run them one by one and the block needs a full second. Run them on 8 cores and, if no two transactions touch the same account, the block needs 125 ms — 8× faster. Now suppose 200 of the 1,000 all trade in the same pool. They update the same two balances, and their order decides the price each trader gets, so they must still run one after another: 200 ms in a row on one core. The other 800 ms of work spreads over the remaining 7 cores in about 114 ms, at the same time. The block takes about 200 ms: 5× faster, not 8×. Give the machine 100 more cores and it still takes 200 ms. **A hot spot, not the number of cores, sets the ceiling on parallel execution.**

> [!REMI] Harbor's hot spots
> On launch day Harbor will have two hot spots: the Harbor Boats mint (every buyer writes to the same collection counter) and the HBR/USDC pool (every trader writes to the same reserves). Sam's 25 USDC payment for an early-access pass touches neither. Remi's question for this whole tier — should Harbor launch on Solana too? — starts right here: on which chains does Sam's payment get slower and dearer when the Boats mint goes wild, and on which does it not?

The fee-market row decides exactly that. On Ethereum one base fee prices the whole block, so a stampede on one contract raises the price for everyone ([[gas-eip1559]]). Solana prices each busy account separately and caps how much of a block one account may use, so the stampede bids up only its own queue. Run both markets through the same launch day:

::demo[l1-design-space-fees]

> [!THINK] A chain doubles the number of cores in every validator. What gets faster: the Boats mint, or Sam's payment?
> Predict before you open the answer.
> ---
> Mostly Sam's payment and everything else that touches independent accounts. The mint writes to one counter, so its transactions still run in order; more cores cannot split one sequence. Only faster single cores help the mint. That is why parallel chains also cap how much of a block one account may use: a hot spot cannot be sped up, only fenced in.

We'll take it in six parts:

- ① State: coins, accounts or objects
- ② Execution: sequential, declared-parallel, optimistic-parallel
- ③ Consensus families and finality
- ④ Fee markets: global or local
- ⑤ Architecture, virtual machines, hardware and validators
- ⑥ Bitcoin as the reference design, and the map in September 2026

## @mechanics

### ① State: coins, accounts or objects

**UTXO (coins).** Bitcoin's state is a set of unspent transaction outputs — well over a hundred million of them. A transaction destroys some outputs and creates new ones, and each output can be spent once. Two transactions that spend different outputs cannot conflict, so nodes can validate them in parallel, and a transaction's effect is known exactly before it is sent. The price: logic that needs shared, changing state, such as an AMM pool or a lending market, is awkward, because there is no single “pool balance” that everyone updates. Cardano's **eUTXO** extends the idea: outputs carry data (a *datum*), spenders supply a *redeemer*, and scripts check the whole transaction. Fees are predictable and disjoint transactions validate in parallel, but many users competing for one pool output have to be batched. The UTXO mechanics are taught in depth in [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/).

**Accounts.** Ethereum's state is a map from address to account — nonce, balance, code, storage ([[accounts-state]]). A token is a mapping inside one contract; a pool is two numbers in one contract's storage. Composability is easy, because any contract can call any other inside one transaction. But nothing in a transaction says in advance which storage slots it will touch, so the EVM runs transactions strictly one after another.

**Accounts with code and data separated.** Solana keeps accounts but splits them: programs are stateless code, and every piece of data lives in separate data accounts that are handed to the program. Every transaction lists every account it will read or write before it runs ([[solana]]).

**Objects.** Sui's state is a set of objects, each with a unique ID, a version and an owner. An object owned by one address can only be used by that address, so transactions that touch only owned objects can skip global ordering; shared objects go through consensus ([[move-chains]]).

| Model | Example chains | Makes easy | Makes hard |
|---|---|---|---|
| UTXO / eUTXO | Bitcoin, Cardano | parallel validation, exact fees | shared mutable state |
| Accounts | Ethereum, BNB Chain, Monad | composability, familiar code | knowing conflicts in advance |
| Accounts, code ≠ data | Solana | declared access, so parallel runs | passing every account explicitly |
| Objects | Sui (Aptos mixes accounts and objects) | explicit ownership, a fast path | contention on shared objects |

### ② Execution: sequential, declared-parallel, optimistic-parallel

There are three strategies:

- **Sequential.** One transaction after another, in block order. Simple and deterministic, and the EVM's default. Throughput is bounded by one core.
- **Declared access (pessimistic).** Each transaction lists the accounts it reads and writes. A scheduler runs transactions whose write sets don't overlap at the same time and queues the rest. Solana's Sealevel and Sui work this way. The cost: developers and wallets must list accounts up front, and a transaction that declares more than it needs blocks others for nothing.
- **Optimistic (speculative).** Run everything in parallel as if nothing conflicts, then check. A transaction that read a value an earlier transaction changed is thrown away and re-executed, and the final result must equal running the block in order. Aptos's Block-STM and Monad work this way. The cost: wasted work when conflicts are common. [[move-chains]] and [[parallel-evms]] open these engines up.

<figure>
<svg viewBox="0 0 680 340" role="img" aria-label="Ten transactions, three of them on one hot pool, scheduled sequentially, with declared access and optimistically">
<text x="10" y="40" class="fx-t-b">Sequential</text><text x="10" y="54" class="fx-t-sm">1 core</text>
<rect x="152" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="172" y="45" text-anchor="middle" class="fx-t-sm">A</text><rect x="196" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="216" y="45" text-anchor="middle" class="fx-t-sm">H1</text><rect x="240" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="260" y="45" text-anchor="middle" class="fx-t-sm">B</text><rect x="284" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="304" y="45" text-anchor="middle" class="fx-t-sm">C</text><rect x="328" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="348" y="45" text-anchor="middle" class="fx-t-sm">H2</text><rect x="372" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="392" y="45" text-anchor="middle" class="fx-t-sm">D</text><rect x="416" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="436" y="45" text-anchor="middle" class="fx-t-sm">E</text><rect x="460" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="480" y="45" text-anchor="middle" class="fx-t-sm">H3</text><rect x="504" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="524" y="45" text-anchor="middle" class="fx-t-sm">F</text><rect x="548" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="568" y="45" text-anchor="middle" class="fx-t-sm">G</text>
<text x="598" y="45" class="fx-t">10 units</text>
<text x="10" y="112" class="fx-t-b">Declared access</text><text x="10" y="126" class="fx-t-sm">4 cores</text>
<rect x="152" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="90" text-anchor="middle" class="fx-t-sm">A</text><rect x="152" y="100" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="114" text-anchor="middle" class="fx-t-sm">B</text><rect x="152" y="124" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="138" text-anchor="middle" class="fx-t-sm">C</text><rect x="152" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="172" y="162" text-anchor="middle" class="fx-t-sm">H1</text><rect x="196" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="90" text-anchor="middle" class="fx-t-sm">D</text><rect x="196" y="100" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="114" text-anchor="middle" class="fx-t-sm">E</text><rect x="196" y="124" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="138" text-anchor="middle" class="fx-t-sm">F</text><rect x="196" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="216" y="162" text-anchor="middle" class="fx-t-sm">H2</text><rect x="240" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="90" text-anchor="middle" class="fx-t-sm">G</text><rect x="240" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="260" y="162" text-anchor="middle" class="fx-t-sm">H3</text>
<text x="296" y="116" class="fx-t">3 units · 3.3× faster</text>
<text x="10" y="220" class="fx-t-b">Optimistic</text><text x="10" y="234" class="fx-t-sm">4 cores</text>
<rect x="152" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="198" text-anchor="middle" class="fx-t-sm">A</text><rect x="152" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="222" text-anchor="middle" class="fx-t-sm">B</text><rect x="152" y="232" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="246" text-anchor="middle" class="fx-t-sm">C</text><rect x="152" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="172" y="270" text-anchor="middle" class="fx-t-sm">H1</text><rect x="196" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="198" text-anchor="middle" class="fx-t-sm">D</text><rect x="196" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="222" text-anchor="middle" class="fx-t-sm">E</text><rect x="196" y="232" width="40" height="20" rx="4" class="fx-box2 fx-dash"/><text x="216" y="246" text-anchor="middle" class="fx-t-sm">H3×</text><rect x="196" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="216" y="270" text-anchor="middle" class="fx-t-sm">H2</text><rect x="240" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="198" text-anchor="middle" class="fx-t-sm">F</text><rect x="240" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="222" text-anchor="middle" class="fx-t-sm">G</text><rect x="240" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="260" y="270" text-anchor="middle" class="fx-t-sm">H3</text>
<text x="296" y="214" class="fx-t">3 units · 1 run thrown away</text>
<text x="296" y="232" class="fx-t-sm">H3 started before H2 finished → re-run</text>
<line x1="150" y1="292" x2="594" y2="292" class="fx-axis"/><text x="152" y="306" text-anchor="middle" class="fx-t-sm">0</text><text x="196" y="306" text-anchor="middle" class="fx-t-sm">1</text><text x="240" y="306" text-anchor="middle" class="fx-t-sm">2</text><text x="284" y="306" text-anchor="middle" class="fx-t-sm">3</text><text x="328" y="306" text-anchor="middle" class="fx-t-sm">4</text><text x="372" y="306" text-anchor="middle" class="fx-t-sm">5</text><text x="416" y="306" text-anchor="middle" class="fx-t-sm">6</text><text x="460" y="306" text-anchor="middle" class="fx-t-sm">7</text><text x="504" y="306" text-anchor="middle" class="fx-t-sm">8</text><text x="548" y="306" text-anchor="middle" class="fx-t-sm">9</text><text x="592" y="306" text-anchor="middle" class="fx-t-sm">10</text><text x="608" y="306" class="fx-t-sm">time</text>
<rect x="150" y="318" width="16" height="12" rx="3" class="fx-hl"/><text x="172" y="328" class="fx-t-sm">independent transaction</text><rect x="330" y="318" width="16" height="12" rx="3" class="fx-bad"/><text x="352" y="328" class="fx-t-sm">touches the HBR/USDC pool</text><rect x="510" y="318" width="16" height="12" rx="3" class="fx-box2 fx-dash"/><text x="532" y="328" class="fx-t-sm">wasted run</text>
</svg>
<figcaption>Figure 2 · Ten transactions of one unit each; H1–H3 trade in the same pool and must finish in block order. With 4 cores both parallel strategies finish in 3 units instead of 10. The declared scheduler never starts H2 before H1 is done; the optimistic one starts H3 early, notices it read stale reserves, and runs it again.</figcaption>
</figure>

A simple model predicts what each strategy can reach. Let \(T_1\) be the time to run the block on one core, and let a share \(c\) of that work touch one hot account, so that part must run in order. On \(k\) cores:

$$
S = \frac{T_1}{T_k} \;\le\; \min\!\Big(k,\ \frac{1}{c}\Big), \qquad S_{\text{opt}} \approx \min\!\Big(\frac{k}{1+c},\ \frac{1}{c}\Big)
$$

where \(S\) is the speedup over sequential execution, \(T_k\) the time on \(k\) cores and \(c\) the conflicting share of the work, between 0 and 1. The first bound has two halves: \(k\) cores can at best divide the work by \(k\), and the hot chain of length \(c\,T_1\) must run one step after another however many cores wait beside it. The optimistic formula adds the wasted first attempt of each conflicting transaction — it ran speculatively, was thrown away and ran again — which adds about \(c\,T_1\) of extra work to spread over the cores. (This is the work–span form of Amdahl's law. Amdahl's original assumes the serial part blocks everything else while it runs, which gives the gloomier \(1/(c + (1-c)/k)\).)

> [!EXAMPLE] Harbor's launch block on 8 cores
> - No hot spot (\(c = 0\)): \(S = \min(8, \infty) = 8\).
> - 5% of the work on the HBR/USDC pool: declared \(S = \min(8,\ 20) = 8\); optimistic \(S \approx \min(8/1.05,\ 20) \approx 7.6\).
> - 20% on the pool: declared \(S = \min(8,\ 5) = 5\); optimistic \(S \approx \min(6.7,\ 5) = 5\).
> - The pool becomes the bottleneck once \(1/c < k\), that is once \(c > 1/8 = 12.5\%\). Beyond that point, extra cores buy nothing.

Two lessons hide in those numbers. When conflicts are rare, the two parallel strategies are nearly equal, and the optimistic one wins on convenience because nobody has to declare anything. When conflicts are common, both hit the same wall at \(1/c\) — which is why real chains add **per-account limits**, so one hot spot cannot swallow a block. The main demo below schedules simulated blocks all three ways and draws every core's timeline.

### ③ Consensus families and finality

Consensus answers “in which order?” ([[consensus-problem]]). Four families dominate:

- **Nakamoto (longest chain).** Anyone may propose the next block by winning a lottery — proof of work, in Bitcoin — and the heaviest chain wins. No list of validators is needed and nodes may come and go freely, but finality is only probabilistic: each extra block makes a reversal exponentially less likely. Bitcoin's convention is six blocks, about an hour.
- **Classic BFT (PBFT, Tendermint/CometBFT).** A known set of \(n\) validators votes in rounds. Once more than two-thirds of stake signs a block, it is final at once, and it stays safe while faulty stake is below one-third. Cosmos chains run CometBFT. The cost is communication: in the classic form every validator sends its vote to every other.
- **Leader-based linear BFT (the HotStuff family).** A leader collects votes and broadcasts one aggregated certificate, so each phase costs about \(n\) messages instead of \(n^2\). Diem's LibraBFT descended from HotStuff, and Aptos runs a Jolteon-based protocol. Solana's coming Alpenglow also aggregates votes into BLS certificates.
- **DAG-based.** Validators keep proposing blocks that reference one another, forming a directed acyclic graph, and the order is read off the graph. Narwhal/Bullshark did this on Sui until Mysticeti replaced them in July 2024.

Ethereum is a hybrid (Gasper: LMD-GHOST picks the head, Casper FFG finalizes checkpoints), and Solana today runs Tower BFT, a vote-lockout scheme timed by Proof of History ([[solana]]).

Why does the family matter? Count the messages in one voting round:

$$
M_{\text{all-to-all}} \approx n^2, \qquad M_{\text{leader}} \approx 2n
$$

where \(n\) is the number of voting validators and \(M\) the number of messages per round. In the leader design everyone sends one vote to the leader and the leader sends one certificate back to everyone, hence \(2n\). With Solana's 687 validators, all-to-all means \(687^2 \approx 472{,}000\) messages per round, while leader-based needs about \(1{,}374\). With Ethereum's roughly 890,000 validators, \(n^2 \approx 7.9 \times 10^{11}\) is out of the question — so Ethereum splits validators into committees, aggregates their signatures with BLS, asks each validator to vote only once per 32-slot epoch, and pays for that scale with finality in about 12.8 minutes ([[ethereum-consensus]]).

> [!DEEP] What no protocol can have at once
> On a fully asynchronous network, where messages can be delayed without limit, no deterministic protocol can guarantee both safety and termination if even one node may crash (the FLP result, stated informally). BFT chains choose safety: during a bad partition they stop finalizing rather than finalize two histories. Nakamoto chains choose liveness: they keep producing blocks and may reorganize later. When you read “the chain halted” or “the chain reorganized”, you are reading that choice.

Finality spans four orders of magnitude (September 2026):

| Chain | How finality works | Typical time to finality |
|---|---|---|
| Bitcoin | probabilistic, longest chain | ~60 min for 6 blocks (a convention) |
| Ethereum L1 | Casper FFG, 2 epochs | ~12.8 min |
| Solana (mainnet today) | Tower BFT, 32-slot lockout | ~8 s at 250 ms slots (derived) |
| Solana with Alpenglow | Votor certificates | ~150 ms median target (testnet) |
| Sui | Mysticeti DAG | 400–700 ms end to end |
| Monad | MonadBFT, 2 slots | ~600 ms |
| CometBFT chains | classic BFT | immediate once a block commits |

### ④ Fee markets: global or local

A fee market prices scarce block space. A **global** market charges one price for the whole block. Ethereum's EIP-1559 base fee rises by an eighth after every full block ([[gas-eip1559]]):

$$
b_{n+k} = b_n \times 1.125^{k}
$$

where \(b_n\) is the base fee now and \(k\) the number of consecutive full blocks. Ten full blocks multiply it by \(1.125^{10} \approx 3.25\). If a hot mint fills ten blocks in a row, **everyone** — Sam paying for a pass included — pays 3.25 times the base fee.

A **local** market prices contention where it happens. Because a Solana transaction declares its writable accounts, a leader can see that most pending demand wants one account. Solana caps the compute units any single writable account may consume per block — 12M units of a 100M-unit block at the July 2026 baseline, so 12% — and priority fees bid for places in that account's queue, while transactions on other accounts keep their normal price. The weakness of a local market is that it relies on schedulers honoring priority fees; a leader still orders transactions as it likes inside its own slot, which is where MEV lives ([[mev]]).

A third option is **multidimensional** pricing: separate prices for separate resources. Ethereum already prices blob space apart from execution gas ([[data-availability]]); Solana charges separately for signatures, for compute (priority fees) and for storage (a refundable deposit, [[solana-programs]]).

### ⑤ Architecture, virtual machines, hardware and validators

**Monolithic or modular.** A monolithic L1 does execution, ordering, data availability and settlement on one chain: Solana, Sui, Aptos, BNB Chain. One global state gives atomic composability — a swap, a loan and a liquidation can happen in one transaction — at the cost of every validator doing all the work. A modular stack splits the jobs: Ethereum settles and stores data while rollups execute ([[rollups]]); Celestia offers data availability alone; Cosmos and Polkadot let each application run its own chain ([[appchains]]). Modularity lets each layer specialize, but it fragments liquidity and needs bridges between the parts.

**Virtual machines.** The VM decides what programs look like:

- **EVM** — a 256-bit stack machine with the largest tooling and developer base ([[evm]]): Ethereum and its L2s, BNB Chain, Avalanche's C-Chain, Monad, Sei.
- **SVM** — Solana's sBPF register machine; programs are written in Rust (or C), and every account is passed in explicitly.
- **MoveVM** — assets as resources that the language will not let you copy or drop by accident; Sui and Aptos, in dialects that keep diverging.
- **WASM and RISC-V** — CosmWasm, NEAR, and Polkadot's PolkaVM (RISC-V).

**Hardware and validator count.** The faster a chain runs one global state, the more each validator must compute, store and send, and the fewer people can afford to check it. Counting validators is a start; asking how concentrated their stake is tells you more:

$$
N_c = \min\Big\{k : \sum_{i=1}^{k} s_{(i)} > \tfrac{1}{3}\Big\}
$$

where \(s_{(1)} \ge s_{(2)} \ge \dots\) are the stake shares sorted from largest, and \(N_c\), the Nakamoto coefficient, is the smallest number of holders who together exceed one-third of stake — enough to stop a BFT chain from finalizing. As of September 27, 2026, the top 18 Solana vote accounts held more than a third of stake, so \(N_c = 18\) at the vote-account level; counts by operating entity differ. Raw counts mislead in both directions: Ethereum's ~890,000 validator records belong to far fewer operators, and one operator can run many Solana vote accounts.

### ⑥ Bitcoin as the reference design, and the map in September 2026

Bitcoin is the design every other L1 argues with. It chose UTXOs, blocks about every ten minutes, proof of work with probabilistic finality, one global fee market (satoshis per virtual byte), a deliberately small scripting language, and blocks small enough that tens of thousands of reachable nodes can check everything on ordinary hardware — the whole history, from 2009 on, still fits on a one-terabyte disk. **It maximizes cheap verification and gives up throughput and expressiveness.** Every design in this stage turns some of those dials the other way. The question to ask each time is what it paid.

> [!FACT] The L1 map, as of September 2026
> - **Solana**: 250 ms slots since Sept 16, 2026; 100M-compute-unit blocks; 687 vote accounts; Alpenglow reached testnet (Sept 23–24) and devnet (Sept 25) and is expected on mainnet in October 2026, but it is not live.
> - **Sui**: Mysticeti v2 consensus; 400–700 ms end-to-end finality; network stalls in January and May 2026.
> - **Aptos**: Block-STM execution; Aptos Labs reports blocks “under 50 ms”; DeFi TVL about $55M.
> - **Monad**: mainnet since Nov 24, 2025; 300 ms blocks, ~600 ms finality, about 200 validators.
> - **BNB Chain**: 0.45 s blocks since Jan 14, 2026; 45 active validators, 21 of them producing blocks in each epoch.
> - **Ethereum L1**: 60M-gas blocks every 12 s, ~890,000 validator records, and rollups for most execution.

Where does that leave Harbor? The dials turn Remi's question into three sharper ones. Harbor needs cheap, fast in-game payments and trades (execution, fees, latency); strong settlement for its token and treasury (finality, validator set); and to be where its players' stablecoins already are. The next lessons test Solana against those needs, and [[choosing-a-chain]] makes the decision.

## @analogy
A supermarket designing its checkout area faces the same menu as an L1 designer. The *state model* is how goods are labeled: loose items each carrying a price sticker (UTXOs), one running tab per shopper (accounts), or sealed boxes that belong to one shopper until they are put on a shared shelf (objects). *Execution* is the number of tills: one till for everyone (sequential); many tills, where each shopper must say in advance which counters they will visit (declared access); or many tills, where anyone may start and a supervisor re-rings any sale that clashed with an earlier one (optimistic). The *hot spot* is the single deli counter everyone queues at: opening twenty more tills does not make the deli faster, so the store limits how many deli tickets each till may hand out.

*Consensus and finality* are how the store agrees that the day's receipts are settled: count them once at closing time, an hour after the last sale (Bitcoin), or have a supervisor stamp every receipt at the till (BFT). The *fee market* is whether a crush at the deli raises the price of everything in the store (global) or only the price of jumping the deli queue (local). *Hardware and validators* are how many independent auditors re-check the books, and how expensive their equipment has to be.

Where the analogy breaks: supermarket auditors trust the owner's scanners, while blockchain validators trust no one and redo every sale themselves. That is exactly why “just open more tills” is harder than it sounds — every auditor must be able to keep up with every till. And a store can close for the night; a chain that stops is an outage.

## @misconceptions
- **“Solana is fast because it skips consensus.”** — It runs full stake-weighted voting (Tower BFT today, Alpenglow next). Its speed comes from short slots, a leader schedule known in advance, pipelining, parallel execution of declared accounts, and powerful validators.
- **“More cores mean proportionally more throughput.”** — Only for independent transactions. Work on one hot account runs in order, capping the speedup at \(1/c\): with 20% of the work on one pool, no number of cores beats 5×.
- **“Instant finality is always better.”** — BFT finality needs a known validator set and stops during a bad partition; probabilistic finality keeps going with any number of anonymous miners. Each is a trade, not an upgrade.
- **“The chain with the most validators is the most decentralized.”** — Validator records are not operators. Look at stake concentration (the Nakamoto coefficient), client diversity, and who can afford the hardware to verify.
- **“Parallel execution means no ordering games, so no MEV.”** — Leaders still choose the order inside each block and inside each account's queue. MEV moves; it does not disappear.

## @takeaways
- An L1 is a set of choices — state model, execution, consensus, finality, fee market, architecture, VM, hardware and validator set — and every gain on one dial is paid for on another.
- Parallel execution only helps independent work: with a conflicting share \(c\), the speedup is at most \(\min(k, 1/c)\) however many cores you add.
- Consensus families trade communication for speed: all-to-all BFT costs about \(n^2\) messages per round, leader-based designs about \(2n\); huge validator sets need committees and aggregation and finalize more slowly.
- A global fee market makes everyone pay for a hot spot; a local fee market fences the hot spot in with per-account limits.
- Bitcoin is the reference point: it maximizes cheap verification and gives up throughput. Judge every other design by what it moved and what it paid.

## @quiz
1. A block's work is 25% trades on one pool; the rest is independent. With declared-access scheduling on 16 cores, what is the best speedup over sequential execution?
   - [ ] 16×
   - [ ] 8×
   - [x] 4×
   - [ ] 1.3×
   > \(S \le \min(k, 1/c) = \min(16,\ 4) = 4\). The pool trades must run one after another and take a quarter of the original time, so the block can never finish in less than that, whatever the core count.
2. Why can Solana and Sui run transactions in parallel without speculating first?
   - [x] Each transaction declares in advance which accounts or objects it touches, so the scheduler knows which ones cannot conflict
   - [ ] Their virtual machines have no storage, so nothing can conflict
   - [ ] Validators run every transaction twice and compare the results
   - [ ] Each block holds at most one transaction per core
   > Declared access lets a scheduler run non-overlapping write sets side by side. Optimistic engines such as Block-STM and Monad take the other route: run first, then re-execute whatever conflicted.
3. A popular mint fills ten blocks in a row on a chain with an EIP-1559 global base fee. What happens to Sam's unrelated payment?
   - [ ] Nothing — only the mint's transactions pay more
   - [x] It pays about 3.25 times the earlier base fee, because one base fee prices the whole block
   - [ ] It is rejected until the mint ends
   - [ ] It pays 12.5% more, once
   > \(1.125^{10} \approx 3.25\). A local fee market would instead cap the mint's account at a share of each block and let only that account's priority fees climb.
4. Ethereum has about 890,000 validators and finalizes in about 12.8 minutes; Monad has about 200 and finalizes in about 0.6 s. What mainly explains the gap?
   - [ ] Ethereum still uses proof of work
   - [ ] Ethereum's blocks are much larger
   - [ ] Ethereum's validators run slower computers
   - [x] Voting costs grow with the number of voters, so Ethereum uses committees, aggregation and epoch-long voting, which take minutes
   > All-to-all voting needs about \(n^2\) messages per round and even leader-based voting about \(2n\). Ethereum chose a huge, cheap-to-join validator set and pays for it with slower finality.
5. A chain's Nakamoto coefficient is 18. What does that mean?
   - [ ] 18 validators must sign each block
   - [ ] The chain has 18 validators
   - [x] The 18 largest stake holders together control more than one-third of stake, enough to stop BFT finality
   - [ ] An attacker needs 18% of the stake
   > It is the smallest number of holders whose combined share exceeds one-third. The answer depends on how vote accounts are grouped into operators, so always ask how it was counted.

## @further
- [Satoshi Path · Bitcoin in depth](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — UTXOs, proof of work, and why Bitcoin keeps verification cheap.
- [Block-STM (arXiv 2203.06871)](https://arxiv.org/abs/2203.06871) — optimistic parallel execution with re-execution, the engine behind Aptos.
- [Sealevel: parallel processing thousands of smart contracts (Solana Labs, 2019)](https://medium.com/solana-labs/sealevel-parallel-processing-thousands-of-smart-contracts-d814b378192) — declared-access execution explained by its designers.
- [Mysticeti (Sui documentation paper)](https://docs.sui.io/paper/mysticeti.pdf) — a DAG-based consensus running in production.
- [SIMD-0326: Alpenglow](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md) — voting with aggregated certificates and separate 80% and 60% paths.
- [CometBFT](https://github.com/cometbft/cometbft) — the classic BFT engine with immediate finality behind Cosmos chains.

## @next
Solana turns nearly every dial towards “fast”: short slots, declared-access parallelism, local fees, one global state and big machines. How does a transaction actually travel through it, what does it cost, and what did Solana give up to get there? [[solana]] follows a payment from the wallet to finality.
