---
id: intents
prereqs: mev, amm, token-features
demo: intents
---

# Intents & Solvers: State the Goal, Let Others Compete

## @hook
In [[mev]], Sam's 10,000 USDC buy was a list of instructions — this router, this pool, this path — and Mallory read it in the mempool and cut in line. An intent flips the script: Sam signs only the outcome (“at least 448,772 HBR for my 10,000 USDC, within ten minutes”) and professional solvers compete to beat it. This time Sam receives 471,438 HBR.

## @bridge
[[mev]] showed what happens to a transaction that waits in public: searchers, builders and Mallory's sandwich all get paid before Sam. [[amm]] gave us the price curve, and [[token-features]] showed that a signature (a permit) can move tokens without the owner sending a transaction. This lesson snaps those pieces together: a signed order that fixes the result, and an auction that decides who executes it. It builds Idea ④ — incentives: whoever fills your order is paid to do it, so make them compete for it — and leans on Idea ③ — ownership: your signature authorizes one outcome and nothing else.

## @intuition
There are two ways for Sam to buy HBR.

**The transaction way.** Sam's wallet builds a call to a router: swap 10,000 USDC for HBR through the HBR/USDC pool, accept no less than 448,772 HBR (1% slippage), send the result to Sam. Sam signs it and broadcasts it. The call is public: anyone can read the path, simulate it and see how much room the 1% leaves. In [[mev]] Mallory did exactly that — bought first, let Sam buy at a worse price, sold right after — and Sam received 448,772.39 HBR, the very floor Sam had allowed. Mallory kept about $106.

**The intent way.** Sam signs a *message*, not a transaction: “I sell 10,000 USDC. I want at least 448,772 HBR. Send them to me. Valid for ten minutes.” Sam names no pool, no router, no path, and pays no gas. The message goes to an auction. **Solvers** — bots run by trading firms that specialize in execution — each look for the best way to fill it: routing across pools, using their own inventory, or matching Sam against someone who wants the opposite trade. The solver that delivers the most wins the right to execute. On chain, a **settlement contract** checks Sam's signature, the deadline and the floor. If Sam would receive less than 448,772 HBR, the whole settlement reverts.

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="A transaction exposes its path; an intent exposes only the outcome and lets solvers compete">
<defs><marker id="intents-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">Transaction: you choose the path</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">Intent: you sign the outcome</text>
<line x1="340" y1="8" x2="340" y2="262" class="fx-line-muted fx-dash"/>
<rect x="95" y="36" width="150" height="32" rx="8" class="fx-hl"/><text x="170" y="57" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<line x1="170" y1="68" x2="170" y2="88" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="60" y="90" width="220" height="42" rx="8" class="fx-box"/><text x="170" y="107" text-anchor="middle" class="fx-t-sm">router.swap(10,000 USDC,</text><text x="170" y="123" text-anchor="middle" class="fx-t-sm">path USDC → HBR, min 448,772)</text>
<line x1="130" y1="132" x2="115" y2="152" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="30" y="154" width="150" height="32" rx="8" class="fx-box2"/><text x="105" y="175" text-anchor="middle" class="fx-t">public mempool</text>
<rect x="196" y="154" width="124" height="32" rx="8" class="fx-bad"/><text x="258" y="175" text-anchor="middle" class="fx-t-b">Mallory reads it</text>
<line x1="105" y1="186" x2="150" y2="210" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="60" y="212" width="220" height="34" rx="8" class="fx-box"/><text x="170" y="234" text-anchor="middle" class="fx-t-bad">pool → 448,772.39 HBR</text>
<rect x="435" y="36" width="150" height="32" rx="8" class="fx-hl"/><text x="510" y="57" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<line x1="510" y1="68" x2="510" y2="88" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="385" y="90" width="250" height="42" rx="8" class="fx-ok"/><text x="510" y="107" text-anchor="middle" class="fx-t-sm">signed order: sell 10,000 USDC,</text><text x="510" y="123" text-anchor="middle" class="fx-t-sm">receive ≥ 448,772 HBR, 10 minutes</text>
<line x1="510" y1="132" x2="510" y2="152" class="fx-line" marker-end="url(#intents-ah)"/><text x="520" y="147" class="fx-t-sm">solvers compete</text>
<rect x="360" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="406" y="175" text-anchor="middle" class="fx-t">solver A</text>
<rect x="464" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="510" y="175" text-anchor="middle" class="fx-t">solver B</text>
<rect x="568" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="614" y="175" text-anchor="middle" class="fx-t">solver C</text>
<line x1="510" y1="186" x2="510" y2="210" class="fx-line-ok" marker-end="url(#intents-ah)"/>
<rect x="370" y="212" width="280" height="34" rx="8" class="fx-ok"/><text x="510" y="234" text-anchor="middle" class="fx-t-ok">settlement checks → 471,437.66 HBR</text>
</svg>
<figcaption>Figure 1 · Left: a transaction reveals its route, so anyone who reads the mempool can trade around it. Right: an intent reveals only what Sam gives and the least Sam accepts; solvers bid to beat that floor, and the settlement contract refuses any result below it.</figcaption>
</figure>

Why does this help Sam? Three reasons. **Competition**: the value that searchers used to take now goes to whichever solver offers Sam the most, and solvers bid it back to Sam. **Delegated risk**: the solver pays the gas and eats the cost if its plan fails. **Matching**: two users who want opposite trades can meet directly without paying the pool's price impact at all.

> [!REMI] One batch, two happy traders
> In the same few seconds, Harbor's treasury Safe sells 200,000 HBR to raise USDC for server bills (limit: at least 3,800 USDC). A solver sees both orders and matches them: part of Sam's USDC pays the treasury directly, and only the leftover touches the pool. Everyone in the batch trades at one price, \(p = \$0.0212117\) per HBR. Sam receives **471,437.66 HBR** (453,305.45 alone on the pool, 448,772.39 when sandwiched). The treasury receives **4,242.34 USDC** (3,835.06 alone on the pool). Only 5,757.66 USDC flows through the pool.

Sign Sam's order yourself. The hashes and the signature below are computed live with Sam's teaching key (public — never fund it):

::demo[intents-order]

> [!THINK] Mallory sends the same two trades as in the sandwich — buy HBR with 528.54 USDC, sell 26,209.40 HBR — into Sam's batch. How much does Mallory earn?
> Predict before you open the answer.
> ---
> Nothing. A sandwich needs a *before* and an *after*, and a batch has neither: every trade of the pair clears at one uniform price \(p\). Mallory pays 528.54 USDC and receives \(528.54/p\) HBR; sells 26,209.40 HBR and receives \(26{,}209.40\,p\) USDC. Valued at \(p\), the gain is \((26{,}209.40\,p - 528.54) + p\,(528.54/p - 26{,}209.40) = 0\) exactly, before fees. With fees it is a loss. (Sam even does slightly better: Mallory's extra HBR adds to the matched liquidity.)

We'll take it in six parts:

- ① Anatomy of an intent: what Sam signs and what the contract checks
- ② Batch auctions: coincidence of wants and one uniform price
- ③ Dutch auctions: a price that falls until someone fills
- ④ Cross-chain intents: fillers front the money and settle later
- ⑤ What you still trust: solvers, auctioneers and your own signature
- ⑥ State of play (September 2026)

## @mechanics

### ① Anatomy of an intent: what Sam signs and what the contract checks

An **intent** is a signed statement of constraints on the final state — what you give up, the least you accept, who receives it, until when — that leaves the path to someone else. The most widely used format on Ethereum is CoW Protocol's order, an EIP-712 struct with twelve fields (shown here with line breaks and spaces after the commas; the real type string has neither):

```text
Order(
  address sellToken, address buyToken, address receiver,
  uint256 sellAmount, uint256 buyAmount, uint32 validTo,
  bytes32 appData, uint256 feeAmount, string kind,
  bool partiallyFillable,
  string sellTokenBalance, string buyTokenBalance)
```

Hashing that string with Keccak-256 gives the type hash `0xd5a25ba2…fc17e489`, the same constant CoW's settlement contracts hard-code. Sam's values:

| Field | Sam's value | Meaning |
|---|---|---|
| `sellToken` | USDC on Base `0x8335…2913` | what Sam gives |
| `buyToken` | HBR on Base `0x81e2…DB18` = `createAddress(Remi, 1)` | what Sam wants |
| `receiver` | Sam `0x427a…9081` | who gets the HBR |
| `sellAmount` | `10000000000` | 10,000 USDC in 6-decimal units |
| `buyAmount` | \(448{,}772 \times 10^{18}\) | the floor: 448,772 HBR (18 decimals) |
| `validTo` | `1790000600` | a Unix time ten minutes ahead |
| `kind` | `"sell"` | sell exactly 10,000, receive at least the floor |
| `partiallyFillable` | `false` | all or nothing |

The wallet hashes the order exactly the way it hashed a permit in [[token-features]]:

$$
\begin{aligned}
\text{digest} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{order})\big)
\end{aligned}
$$

where \(\|\) is byte concatenation, the **domain separator** hashes the protocol's name (`"Gnosis Protocol"`), version (`"v2"`), chain id and settlement contract, and **hashStruct** hashes the type hash together with the twelve values. For Sam's order the engine gives domain separator `0xd72f…7b4b`, struct hash `0xa681…49e9` and digest `0x0e69…e70a`; Sam's signature over that digest recovers to `0x427a…9081`. Change one byte of the order — the receiver, the floor, the deadline — and the recovered signer is somebody else, so the contract rejects it.

At settlement the contract checks, for every order \(i\) in the batch, that the signature is valid, that \(t \le \text{validTo}_i\), that the order was not already filled, and the limit:

$$
\frac{\text{received}_i}{\text{paid}_i} \;\ge\; \frac{\text{buyAmount}_i}{\text{sellAmount}_i}
$$

where the right side is the worst exchange rate the user signed and the left side is what the solver actually delivers. For Sam, \(448{,}772 / 10{,}000 = 44.8772\) HBR per USDC, which is a price of at most \(10{,}000 / 448{,}772 = \$0.022283\) per HBR. The value a solver delivers above that floor is the user's **surplus**:

$$
\text{surplus}_i = \text{received}_i - \text{buyAmount}_i
$$

Solvers compete on surplus; the user's floor is the worst case, never the expected case.

> [!WARN] An order is a spending permission
> The settlement contract can only move Sam's USDC because Sam gave it a one-time approval (UniswapX uses Permit2 for the same purpose). From then on, **any valid signed order is money**. A phishing page can ask Sam to “sign a login message” that is really an order selling all of Sam's USDC for 1 wei of something, with `receiver` set to Mallory. A solver will happily execute it — it satisfies the signature. Read the receiver and the floor before signing, exactly as in [[staying-safe]].

### ② Batch auctions: coincidence of wants and one uniform price

CoW Protocol collects orders for a short window into a **batch auction**. Solvers compute complete settlements for the batch; the protocol picks the one that gives users the most surplus; the winner submits it on chain and pays the gas. Two rules shape every solution:

1. **Limit prices hold.** No order may be filled below its signed floor.
2. **Uniform clearing prices.** All orders trading the same pair in one batch get the same price.

The name comes from the **coincidence of wants** (CoW): when one user sells what another buys, they can trade with each other, and only the imbalance needs outside liquidity. Suppose buyers bring \(U\) USDC in total, sellers bring \(H\) HBR, everyone clears at price \(p\) (USDC per HBR), and the solver sends the leftover USDC \(R\) through the pool, which returns \(A(R)\) HBR. The settlement must balance in both tokens:

$$
\begin{aligned}
U &= p\,H + R && \text{(USDC in = USDC out)} \\
U / p &= H + A(R) && \text{(HBR out = HBR in)}
\end{aligned}
$$

where \(A(\cdot)\) is the constant-product output from [[amm]]. Divide the first line by the second: whenever the solver uses the pool at all (\(R > 0\)),

$$
p = \frac{R}{A(R)}
$$

— **the uniform price equals the pool's average price on the leftover only**. The matched part pays no price impact and no pool fee.

> [!EXAMPLE] Sam and the treasury in one batch
> \(U = 10{,}000\), \(H = 200{,}000\), pool 5,000,000 HBR / 100,000 USDC, fee 0.30%. Solving the two equations gives \(p = 0.0212117\), \(R = 5{,}757.66\) USDC and \(A(R) = 271{,}437.66\) HBR.
> - Sam receives \(10{,}000 / p = 471{,}437.66\) HBR, surplus \(471{,}437.66 - 448{,}772 = 22{,}665.66\) HBR \(\approx \$480.78\) at \(p\). Alone on the pool Sam would get 453,305.45 — the batch pays exactly 4.0% more.
> - The treasury receives \(200{,}000 \times p = 4{,}242.34\) USDC, surplus \(\$442.34\) over its 3,800 floor. Alone on the pool it would get 3,835.06.
> - Matched volume: \(4{,}242.34\) of Sam's 10,000 USDC (42%). LP fees paid: \(\$17.27\) instead of \(\$30.00 + \$12.73 = \$42.73\) if both had traded alone.

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="A coincidence of wants: Sam and the treasury trade with each other through the settlement contract; only the leftover goes to the pool">
<defs><marker id="intents-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="52" width="150" height="62" rx="10" class="fx-hl"/><text x="95" y="78" text-anchor="middle" class="fx-t-b">Sam</text><text x="95" y="98" text-anchor="middle" class="fx-t-sm">buys HBR</text>
<rect x="255" y="52" width="170" height="62" rx="10" class="fx-box"/><text x="340" y="76" text-anchor="middle" class="fx-t-b">settlement</text><text x="340" y="96" text-anchor="middle" class="fx-t-hl">p = $0.0212117</text>
<rect x="510" y="52" width="150" height="62" rx="10" class="fx-gold"/><text x="585" y="78" text-anchor="middle" class="fx-t-b">Harbor treasury</text><text x="585" y="98" text-anchor="middle" class="fx-t-sm">sells HBR</text>
<line x1="170" y1="68" x2="252" y2="68" class="fx-line" marker-end="url(#intents-ah2)"/><text x="211" y="60" text-anchor="middle" class="fx-t-sm">10,000 USDC</text>
<line x1="255" y1="100" x2="173" y2="100" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="211" y="128" text-anchor="middle" class="fx-t-ok">471,437.66 HBR</text>
<line x1="510" y1="68" x2="428" y2="68" class="fx-line" marker-end="url(#intents-ah2)"/><text x="469" y="60" text-anchor="middle" class="fx-t-sm">200,000 HBR</text>
<line x1="425" y1="100" x2="507" y2="100" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="469" y="128" text-anchor="middle" class="fx-t-ok">4,242.34 USDC</text>
<rect x="255" y="176" width="170" height="50" rx="10" class="fx-box2"/><text x="340" y="198" text-anchor="middle" class="fx-t-b">HBR/USDC pool</text><text x="340" y="215" text-anchor="middle" class="fx-t-sm">only the leftover</text>
<line x1="310" y1="114" x2="310" y2="173" class="fx-line" marker-end="url(#intents-ah2)"/><text x="302" y="150" text-anchor="end" class="fx-t-sm">5,757.66 USDC</text>
<line x1="370" y1="176" x2="370" y2="117" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="378" y="150" class="fx-t-sm">271,437.66 HBR</text>
<text x="20" y="24" class="fx-t-sm">matched directly: 4,242.34 USDC ↔ 200,000 HBR (no pool fee, no price impact)</text>
</svg>
<figcaption>Figure 2 · A coincidence of wants. The settlement contract passes the treasury's HBR to Sam and part of Sam's USDC to the treasury; only the 5,757.66 USDC imbalance trades against the pool. Everyone clears at the same price \(p\), which equals the pool's average price on that leftover.</figcaption>
</figure>

Uniform prices are also what make a batch hostile to sandwiches. A sandwich profits from the *difference* between the price before and after the victim. Inside a batch there is only one price, so any buy-then-sell pair nets zero at that price — as the THINK box above showed with Mallory's two trades. The competition moves one level up: solvers compete for the whole batch, and the protocol scores them by the surplus they return to users.

> [!DEEP] Why the balance equations have two answers
> If the solver skips the pool entirely (\(R = 0\)), the USDC equation gives \(p = U/H = \$0.05\): everyone trades only with each other. That clears the batch too — but at \(\$0.05\) Sam's floor (\(\$0.022283\) per HBR) is violated, so the solution is invalid. Limit prices are what rule it out. When both floors allow a pure match, solvers compare surplus to choose; the demo below uses the simple rule “match first, send the imbalance to the pool”.

### ③ Dutch auctions: a price that falls until someone fills

UniswapX (launched July 17, 2023) and 1inch Fusion use a different auction. The swapper signs an order whose output **decays** over time, from a generous start amount to the floor. Third-party **fillers** watch the order; the first one to fill it at the current amount wins. The filler pays the gas; the swapper's only on-chain step is a one-time Permit2 approval; and because the filler pays out of its own inventory or routing, there is no public swap to sandwich. The decay is linear:

$$
\text{out}(t) = \text{out}_{\text{start}} - \big(\text{out}_{\text{start}} - \text{out}_{\text{end}}\big)\,\frac{t - t_s}{t_e - t_s}, \qquad t_s \le t \le t_e
$$

where \(\text{out}(t)\) is the amount the filler must deliver at time \(t\), \(t_s\) and \(t_e\) are the start and end of the decay, \(\text{out}_{\text{start}}\) is the opening offer and \(\text{out}_{\text{end}}\) the floor. Before \(t_s\) the order asks for the start amount; after \(t_e\) it asks for the floor until it expires.

> [!EXAMPLE] Sam's order as a Dutch auction
> Start 472,000 HBR, end 448,772 HBR, decay over 120 s = 60 Base blocks, so the ask falls by \((472{,}000 - 448{,}772)/60 = 387.13\) HBR per block (about $8.21). Two fillers: a router that can deliver 453,300 HBR through the pool, and a trading firm holding HBR inventory that can profitably deliver up to 466,000.
> - If the firm fills as soon as it is profitable: block \(\lceil (472{,}000 - 466{,}000)/387.13 \rceil = 16\), where the ask is 465,805.87 HBR. Sam's surplus is 17,033.87 HBR; the firm's margin is one step or less.
> - If the firm knows the router is its only rival, it can wait until block 48 (ask 453,417.60), one block before the router could fill at block 49. Sam gets barely more than the pool price.
> - With no rival at all, the firm could wait for the floor, 448,772.

That is the whole economics of a Dutch auction: it finds the best filler, but **what Sam receives depends on how hard the second-best filler pushes**. Play with it:

::demo[intents-dutch]

| | Batch auction (CoW) | Dutch auction (UniswapX, Fusion) | Plain swap |
|---|---|---|---|
| Who finds the route | solvers, per batch | fillers, per order | your wallet |
| Price discovery | solvers bid surplus for the batch | ask falls until the best filler takes it | the pool's curve |
| Sandwich exposure | none inside the batch | none (filler pays from inventory) | yes, if public |
| Gas | solver pays | filler pays | you pay |
| Extra trick | coincidence of wants, one price | fast, simple, cross-chain friendly | none |

### ④ Cross-chain intents: fillers front the money and settle later

Moving 10,000 USDC from one chain to another the canonical way can take days: as of September 2026 a withdrawal from OP Mainnet takes about 7 days and from Base 5 days with one proof (about a day when its TEE and ZK proofs agree). A **cross-chain intent** says instead: “I lock 10,000 USDC on Base; pay me at least 9,990 USDC on Arbitrum within a minute.” A filler (Across calls it a **relayer**) pays Sam on the destination from its own inventory in seconds, then claims Sam's deposit on the origin chain once the fill is proven. Sam gets speed; the filler gets a fee for lending capital and carrying risk:

$$
c \approx V \cdot r \cdot \tau + g + \rho
$$

where \(c\) is the filler's cost, \(V\) the amount fronted, \(r\) its annual cost of capital, \(\tau\) the time until it is repaid (in years), \(g\) the destination gas and \(\rho\) a premium for the risk that repayment fails. With \(V = 10{,}000\), \(r = 8\%\) and \(\tau = 2\) hours: \(10{,}000 \times 0.08 \times 2/8{,}760 = \$0.18\). Waiting out a 7-day withdrawal instead costs \(10{,}000 \times 0.08 \times 7/365 = \$15.34\) of time value. **The filler turns a days-long wait into a small fee because it can wait more cheaply than the user.**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="A cross-chain intent: Sam deposits on the origin chain, a relayer pays on the destination, and the settlement layer repays the relayer after verification">
<defs><marker id="intents-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="34" rx="8" class="fx-hl"/><text x="80" y="32" text-anchor="middle" class="fx-t-b">Sam</text>
<rect x="160" y="10" width="120" height="34" rx="8" class="fx-box"/><text x="220" y="32" text-anchor="middle" class="fx-t-b">Base escrow</text>
<rect x="300" y="10" width="120" height="34" rx="8" class="fx-gold"/><text x="360" y="32" text-anchor="middle" class="fx-t-b">relayer</text>
<rect x="440" y="10" width="100" height="34" rx="8" class="fx-box"/><text x="490" y="32" text-anchor="middle" class="fx-t-b">Arbitrum</text>
<rect x="556" y="10" width="112" height="34" rx="8" class="fx-box2"/><text x="612" y="32" text-anchor="middle" class="fx-t-b">settlement</text>
<line x1="80" y1="44" x2="80" y2="240" class="fx-line-muted fx-dash"/><line x1="220" y1="44" x2="220" y2="240" class="fx-line-muted fx-dash"/><line x1="360" y1="44" x2="360" y2="240" class="fx-line-muted fx-dash"/><line x1="490" y1="44" x2="490" y2="240" class="fx-line-muted fx-dash"/><line x1="612" y1="44" x2="612" y2="240" class="fx-line-muted fx-dash"/>
<rect x="552" y="120" width="120" height="96" rx="8" class="fx-area-bad fx-dash"/>
<line x1="80" y1="70" x2="217" y2="70" class="fx-line" marker-end="url(#intents-ah3)"/><text x="150" y="63" text-anchor="middle" class="fx-t-sm">① lock 10,000 USDC</text>
<line x1="220" y1="96" x2="357" y2="96" class="fx-line-muted fx-dash" marker-end="url(#intents-ah3)"/><text x="290" y="89" text-anchor="middle" class="fx-t-sm">② relayer sees the deposit</text>
<line x1="360" y1="124" x2="487" y2="124" class="fx-line-ok" marker-end="url(#intents-ah3)"/><text x="424" y="117" text-anchor="middle" class="fx-t-ok">③ pays Sam, seconds</text>
<line x1="360" y1="160" x2="609" y2="160" class="fx-line" marker-end="url(#intents-ah3)"/><text x="480" y="153" text-anchor="middle" class="fx-t-sm">④ claims repayment (bundle)</text>
<rect x="558" y="172" width="108" height="20" rx="4" class="fx-box"/><text x="612" y="186" text-anchor="middle" class="fx-t-bad">challenge window</text>
<line x1="609" y1="214" x2="363" y2="214" class="fx-line" marker-end="url(#intents-ah3)"/><text x="480" y="207" text-anchor="middle" class="fx-t-sm">⑤ repaid from escrow + fee</text>
</svg>
<figcaption>Figure 3 · A cross-chain intent in the Across style. Sam is paid at step ③; the relayer waits until step ⑤. The dashed red box is the part everyone must trust: the settlement layer that verifies fills (in Across, an optimistic oracle with a challenge window).</figcaption>
</figure>

The designs differ in how step ④ is verified:

- **Across**: relayers answer requests for quotes, front capital and choose the chain they want to be repaid on; a “Dataworker” bundles fills and proposes them to a hub contract on Ethereum, secured by UMA's optimistic oracle (anyone can dispute a wrong bundle during a window). Its docs cite more than $40B bridged across 26+ chains.
- **1inch Fusion+**: hash-locked escrows on both chains (the HTLC idea): announcement, deposit, withdrawal with the secret, or recovery after a timeout; most swaps finish in under five minutes.
- **NEAR Intents**: solvers fill cross-chain requests and a Verifier contract on NEAR settles them ([[near]] covers the chain side).
- **ERC-7683** (still a Draft, created April 11, 2024) standardizes the order structs and the settler interface so any filler network can fill any app's cross-chain orders; the Open Intents Framework is an open-source stack built around it. [[bridges]] puts all of this on the full trust spectrum.

### ⑤ What you still trust: solvers, auctioneers and your own signature

Intents do not remove trust; they move it. Here is where it sits.

- **The floor is enforced, the upside is not.** The settlement contract guarantees your limit. How far above it you land depends on competition. A lazy or colluding set of solvers can hand you close to the floor and keep the rest, which is why **a tight limit is still your first protection**.
- **Liveness.** If no solver finds your order profitable, it simply expires. You lose time, not money.
- **The auction operator.** In CoW Protocol an off-chain auction service collects orders, runs the competition and names the winner; solvers are vetted and must stand behind a bond. UniswapX lets any filler compete but adds quoting and exclusivity features. The contract enforces your limits; the fairness of the competition depends on the operator and its rules.
- **Concentration.** A handful of professional firms fill most intent flow; verifiable market-share figures are not published. Fewer competitors means the Dutch-auction problem from ③: fills drift toward the floor.
- **Information.** Solvers see your order before it executes. They cannot change its terms, but they can trade around the leftover it sends to the pool. Order-flow auctions such as MEV Blocker (users receive 90% of back-run profits) exist precisely to return that value to users.
- **Cross-chain settlement.** The user is paid by the relayer, but the escrow and verification contracts are code, and code fails: DefiLlama lists a roughly $4.5M Across incident on July 17, 2026 described as a “spoofed event log” (details not confirmed with Across).

The one-sentence model: a transaction says *how*; an intent says *what*. The contract enforces the *what*; a competition decides how well the *how* is done — so **your outcome is only as good as the competition behind it**.

### ⑥ State of play (September 2026)

> [!FACT] Intents in numbers, as of September 27, 2026 (DefiLlama unless stated)
> - **CoW Swap**: $3.38B of volume in the last 30 days, $62.86B in the last year, $183.4B all-time. All DEX aggregators together did $72.4B in 30 days (Jupiter $14.8B, 0x $10.3B, KyberSwap $8.4B), so batch auctions are one route among several.
> - **NEAR Intents**: $4.49B in 30 days, $29.8B over the year, about $31.2B all-time (in beta since November 2024) — while holding only about $0.27B of TVL, because intents move value rather than park it.
> - **Across**: more than $40B bridged over 26+ chains (its own docs).
> - **Standards**: ERC-7683 is still a Draft (its site claims 70 supporting protocols); the Ethereum Foundation told L2s in March 2026 to look into the Open Intents Framework; its November 2025 “Ethereum Interop Layer” proposal aims for cross-L2 actions signed once from the user's own account, “not through relayers or solvers” — a proposal, not a shipped standard.
> - UniswapX volume and solver market shares are not given here: no verifiable figures were available.

What is real: intents already route tens of billions of dollars a year, sandwich-free batch execution works, and cross-chain fills take seconds instead of days. What is hype: “chain abstraction” slogans that suggest trust disappears. It doesn't — it moves to solvers, auction operators and settlement contracts. The same architecture is a natural fit for software agents: an agent states the goal and a competitive market finds the path ([[agent-payments]]).

## @analogy
Think of a public tender. The old way, you drive to the wholesale market yourself, walk a route you announced in advance, and a tout who overheard your plan buys up the stall you were heading to and resells it to you at a markup. That is a public transaction and a sandwich.

With a tender, you publish a sealed request instead: “I pay 10,000 dollars. Deliver at least 448,772 units to my door by 12:10.” Suppliers compete. One might truck goods from a warehouse, another might know a neighbor who is selling exactly what you want and simply connect the two of you. A notary at your door checks the delivery against the request and releases your payment only if the terms are met. The weekly market day where everyone clears at one posted price is the batch auction; the fish-market auctioneer who calls out a falling price until someone shouts “mine” is the Dutch auction; the courier who pays you in another city and collects your deposit later is the cross-chain filler.

Where the analogy breaks: suppliers see your request before delivering, and if only two suppliers exist they may not try hard. The notary here is code — tireless and incorruptible, but it can contain bugs. And on chain the delivery and the payment happen in the same transaction: either both happen or neither does, so you never pay for goods that didn't arrive.

## @misconceptions
- **“Intents remove MEV.”** — They move the competition for your order into an auction whose winner must pay you surplus. Value is still extracted around your order; you simply keep more of it, and inside a batch the sandwich is gone.
- **“Signing an intent is harmless because it isn't a transaction.”** — Once the settlement contract has your approval, a valid signed order is spendable. A malicious order with someone else's `receiver` and a floor of almost zero drains you just as well.
- **“The solver can take more than I agreed.”** — The settlement contract enforces the signed floor, the receiver and the deadline. The worst case is exactly your limit, which is why the limit still matters.
- **“A uniform clearing price means everyone pays the pool price.”** — The matched part never touches the pool. Only the leftover pays price impact and fees, and the uniform price equals the pool's average price on that leftover.
- **“Dutch auctions always get the best price.”** — They find the best filler; the price you get depends on how close the runner-up is. With one filler, expect the floor.
- **“Cross-chain intents are risk-free instant bridges.”** — You are paid quickly because a filler lends its own capital and waits. The escrow and verification layer can still fail, and it is what everyone trusts.

## @takeaways
- An intent is a signed set of constraints on the outcome — what you give, the least you accept, the receiver and a deadline; solvers or fillers choose the path and pay the gas.
- In a batch auction every order of a pair clears at one uniform price; matched orders skip the pool, and a sandwich inside a batch earns exactly zero.
- A Dutch auction lowers the offer until the best filler takes it; what you receive depends on competition, not on the mechanism alone.
- Cross-chain intents are fast because fillers front capital and bear the settlement delay for a fee of roughly \(V r \tau\) plus gas and risk.
- The contract enforces your floor; competition decides your upside; your signature is a spending permission — read it.

## @quiz
1. What does Sam's signed CoW order fix, and what does it leave open?
   - [ ] It fixes the pool and the route; the amount of HBR is left to the solver
   - [x] It fixes what Sam gives, the least Sam accepts, the receiver and the deadline; the route is left to the solver
   - [ ] It fixes the exact number of HBR Sam receives; nothing is left open
   - [ ] It fixes the gas price; the solver chooses the amounts
   > An intent constrains the outcome (sellAmount, buyAmount as a floor, receiver, validTo) and leaves the path open. The solver picks routes, matches and inventory; the settlement contract only checks that the outcome meets the signed constraints.
2. Sam sells 10,000 USDC for HBR and the treasury sells 200,000 HBR for USDC in the same batch. Why does only 5,757.66 USDC go through the pool?
   - [ ] Because the pool only accepts trades below 6,000 USDC
   - [ ] Because the solver keeps the other 4,242.34 USDC as its fee
   - [x] Because 4,242.34 USDC of Sam's order is paid straight to the treasury for its HBR at the uniform price; only the imbalance needs the pool
   - [ ] Because the treasury's order is filled first and moves the price
   > That is the coincidence of wants: opposite orders are matched inside the settlement. The balance equations force the uniform price to equal the pool's average price on the leftover, \(p = R/A(R)\).
3. Mallory places a buy of 528.54 USDC and a sell of 26,209.40 HBR in Sam's batch, copying the sandwich from the MEV lesson. What is Mallory's profit before fees?
   - [ ] About $106, as in the public mempool
   - [ ] About $53, half of the sandwich profit
   - [ ] It depends on whether Mallory's buy is listed before Sam's order
   - [x] Zero, because both legs clear at the same uniform price
   > A sandwich needs a price before and a price after the victim. In a batch there is one price \(p\), and \((26{,}209.40\,p - 528.54) + p\,(528.54/p - 26{,}209.40) = 0\). With fees Mallory loses money.
4. A Dutch order's ask decays from 472,000 to 448,772 HBR. Only one filler is active; it could profitably deliver 466,000 HBR. Where is the fill most likely to land?
   - [ ] At 472,000, because the first block always wins
   - [ ] At 466,000, the filler's own limit
   - [ ] At 453,300, the pool price
   - [x] Near 448,772, the floor, because nobody forces the filler to fill earlier
   > The decay only reveals the best filler's willingness when a rival threatens to fill first. Alone, the filler can wait until the ask reaches the floor and keep the difference.
5. Why can a cross-chain intent pay Sam on Arbitrum in seconds, when a canonical withdrawal from an optimistic rollup takes days?
   - [x] A relayer pays Sam from its own inventory at once and is repaid later from Sam's deposit after the fill is verified, charging for capital and risk
   - [ ] The intent skips verification entirely
   - [ ] Arbitrum and Base share one state, so no bridge is needed
   - [ ] Sam's signature is valid on every chain, so tokens move by themselves
   > The filler absorbs the waiting time. Its cost is roughly \(V r \tau\) plus gas and a risk premium — about $0.18 of capital cost for 10,000 USDC fronted for two hours at 8%.
6. A website asks you to sign an “order” whose receiver is not your address and whose buyAmount is 1. What is the right reading?
   - [ ] Harmless: signing a message costs no gas and moves nothing
   - [ ] Harmless: solvers never execute orders with tiny floors
   - [x] Dangerous: once the settlement contract has your approval, a solver can execute it and send your tokens' proceeds to someone else for almost nothing
   - [ ] Dangerous only if you also send a transaction afterwards
   > The signature is the spending permission. The settlement contract checks the signature, deadline and floor — all satisfied — and executes. Read the receiver and the floor every time.

## @further
- [CoW Protocol documentation: solvers and batch auctions](https://docs.cow.fi/cow-protocol/concepts/introduction/solvers) — uniform clearing prices, the solver competition and the order format.
- [UniswapX protocol announcement (Uniswap Labs, 2023)](https://blog.uniswap.org/uniswapx-protocol) — Dutch-auction orders, fillers and Permit2.
- [ERC-7683: Cross Chain Intents](https://eips.ethereum.org/EIPS/eip-7683) — the draft standard for cross-chain orders and settlers.
- [Across: intents architecture](https://docs.across.to/concepts/intents-architecture-in-across) — relayers, the Dataworker and optimistic verification.
- [1inch Fusion and Fusion+](https://help.1inch.com/en/articles/9842591-what-is-1inch-fusion-and-how-does-it-work) — resolvers, Dutch auctions and hash-locked cross-chain escrows.
- [NEAR Intents documentation](https://docs.near-intents.org/) — solvers, the Verifier contract and the 1Click API.
- [Open Intents Framework (GitHub)](https://github.com/openintentsframework) — the open-source intents stack the Ethereum Foundation points L2s to.

## @next
Intents stop Mallory from cutting in front of Sam. But what if Mallory does not need to cut in line at all — because one transaction with borrowed millions can bend a price that a lending protocol trusts, and walk away before anyone can react? [[defi-attacks]] takes that transaction apart.
