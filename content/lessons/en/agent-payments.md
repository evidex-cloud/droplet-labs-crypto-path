---
id: agent-payments
prereqs: ai-x-crypto, account-abstraction, stablecoins, token-features
demo: agent-payments
---

# Agent Payments: x402, Stablecoins & On-chain Identity

## @hook
The harbourmaster asks Chartroom for a tide chart. Chartroom answers “402 — pay me one cent”, the harbourmaster signs a 32-byte digest, asks again, and the chart arrives with a receipt. No account, no card, no invoice — and nobody along the way can change the amount or the payee. This lesson opens that signature, the rails around it, and the registries that say who an agent is.

## @bridge
[[ai-x-crypto]] showed why the harbourmaster pays on chain and why its limits must live outside the model. Earlier, [[token-features]] introduced signed permits and [[account-abstraction]] gave accounts session keys. This lesson assembles those parts into the payment protocol agents actually use: x402. It builds Idea ③ — ownership: in x402 the signature *is* the payment, and it fixes exactly who gets what — and Idea ④ — incentives: facilitators, sellers, card networks and attackers each have a stake in how the money moves.

## @intuition
Every web request ends with a three-digit status code. You know **200 OK** and **404 Not Found**. Since HTTP/1.1 (1997) the standard has also listed **402 Payment Required**, marked “reserved for future use”, and for almost thirty years browsers never gave it a meaning. **x402** is that future use: an open standard, published by Coinbase in May 2025 and now governed by the x402 Foundation, that turns a 402 answer into a machine-readable price tag.

It fits in four beats:

1. **Ask.** The harbourmaster requests a chart the ordinary way: `GET /v1/tides?area=seal-rock`.
2. **Quote.** Chartroom replies **402** with a price tag: 0.01 USDC, on Base, paid to this address, within 60 seconds.
3. **Pay by signing.** The harbourmaster's wallet checks its policy, then signs an authorization that moves exactly 10,000 base units of USDC from the agent's account to Chartroom's, valid for one minute, marked with a random one-time number. It sends the same request again with the signature attached.
4. **Deliver.** Chartroom has the signature checked and the transfer settled on Base, then answers **200 OK** with the chart and a receipt.

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="The x402 exchange between the harbourmaster, Chartroom, a facilitator and USDC on Base">
<defs><marker id="agent-payments-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="85" y="34" text-anchor="middle" class="fx-t-b">Harbourmaster</text>
<rect x="235" y="10" width="130" height="38" rx="8" class="fx-box"/><text x="300" y="34" text-anchor="middle" class="fx-t-b">Chartroom</text>
<rect x="405" y="10" width="130" height="38" rx="8" class="fx-box2"/><text x="470" y="34" text-anchor="middle" class="fx-t-b">Facilitator</text>
<rect x="550" y="10" width="120" height="38" rx="8" class="fx-btc"/><text x="610" y="34" text-anchor="middle" class="fx-t-b">Base · USDC</text>
<line x1="85" y1="48" x2="85" y2="320" class="fx-line-muted fx-dash"/><line x1="300" y1="48" x2="300" y2="320" class="fx-line-muted fx-dash"/><line x1="470" y1="48" x2="470" y2="320" class="fx-line-muted fx-dash"/><line x1="610" y1="48" x2="610" y2="320" class="fx-line-muted fx-dash"/>
<line x1="85" y1="74" x2="297" y2="74" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="192" y="67" text-anchor="middle" class="fx-t-sm">① GET /v1/tides</text>
<line x1="300" y1="104" x2="88" y2="104" class="fx-line-bad" marker-end="url(#agent-payments-ah)"/><text x="192" y="97" text-anchor="middle" class="fx-t-bad">② 402 + PAYMENT-REQUIRED</text>
<path d="M85,122 h40 v18 h-37" fill="none" class="fx-line-hl" marker-end="url(#agent-payments-ah)"/><text x="132" y="135" class="fx-t-hl">③ policy ✓ · sign</text>
<line x1="85" y1="166" x2="297" y2="166" class="fx-line-hl" marker-end="url(#agent-payments-ah)"/><text x="192" y="159" text-anchor="middle" class="fx-t-hl">④ GET + PAYMENT-SIGNATURE</text>
<line x1="300" y1="196" x2="467" y2="196" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="385" y="189" text-anchor="middle" class="fx-t-sm">⑤ /verify → valid</text>
<line x1="300" y1="226" x2="467" y2="226" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="385" y="219" text-anchor="middle" class="fx-t-sm">⑥ /settle</text>
<line x1="470" y1="256" x2="607" y2="256" class="fx-line-btc" marker-end="url(#agent-payments-ah)"/><text x="540" y="249" text-anchor="middle" class="fx-t-btc">⑦ transfer tx</text>
<line x1="300" y1="290" x2="88" y2="290" class="fx-line-ok" marker-end="url(#agent-payments-ah)"/><text x="192" y="283" text-anchor="middle" class="fx-t-ok">⑧ 200 OK + chart + receipt</text>
</svg>
<figcaption>Figure 1 · One x402 purchase. The buyer talks only to the seller; the seller hires a facilitator to check and settle. Money moves at step ⑦, but it was fixed at step ③ — the facilitator can only submit what the harbourmaster signed.</figcaption>
</figure>

Notice what is missing. The harbourmaster never opened an account at Chartroom and never handed over a card number or an API key that could leak. Chartroom never has to trust the harbourmaster either: it sees a signature the USDC contract will honor, from an address that holds the money. **The signature is the payment**, and because the amount and the payee are inside it, whoever carries it can deliver it or drop it, but cannot change it.

> [!REMI] The harbourmaster's first paid chart
> Chartroom quotes 10,000 base units (one cent) to `0xC723…8D23`. Before signing, the harbourmaster's wallet checks the policy from [[ai-x-crypto]]: payee on the allow-list, price below the $0.05 cap, tonight's spend below $20. Then it signs. With the harbourmaster's teaching key, the digest is `0x85ef…f928` and the signature recovers to `0xFda7…B1D8`, the agent's own address. A busy evening repeats this about 800 times, each with a fresh nonce, for \(800 \times \$0.01 = \$8\).

> [!THINK] A dishonest facilitator edits the signed authorization, changing the value from 10,000 to 20,000 units before submitting it. What does the USDC contract do?
> Predict before you open the answer.
> ---
> It rejects it. The contract recomputes the digest from the fields it receives and recovers the signer. With 20,000 in the value field the digest changes, and the same signature now “belongs” to a different address, `0xd76e…7FCe` (computed below), which is not the `from` account. The transfer reverts and nothing moves. The worst a facilitator can do is refuse or delay.

We'll take it in six parts:

- ① The quote: HTTP 402 and `PAYMENT-REQUIRED`
- ② The payment: an EIP-3009 authorization and its signature
- ③ Facilitators, settlement and the economics of one cent
- ④ The agent's wallet: stablecoins, session keys and policy layers
- ⑤ Who is this agent? ERC-8004 identity, reputation and validation
- ⑥ The other rails, and the state of play (September 2026)

## @mechanics

### ① The quote: HTTP 402 and `PAYMENT-REQUIRED`

In x402 version 2 (the specification dated December 9, 2025) every piece of protocol data travels in an **HTTP header** holding **Base64-encoded JSON**. The server's quote goes in `PAYMENT-REQUIRED`. Decoded, Chartroom's quote looks like this:

```json
{
  "x402Version": 2,
  "resource": {
    "url": "https://api.chartroom.example/v1/tides?area=seal-rock",
    "description": "Tide and wind chart, one call",
    "mimeType": "application/json"
  },
  "accepts": [{
    "scheme": "exact",
    "network": "eip155:8453",
    "amount": "10000",
    "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "payTo": "0xC723F63Fd53Ff99f5459f66470A786FeBcC08D23",
    "maxTimeoutSeconds": 60,
    "extra": { "name": "USD Coin", "version": "2" }
  }]
}
```

Read it field by field:

- `accepts` is a **list**: a server can offer several ways to pay (USDC on Base, USDC on Solana, another token) and the client picks one.
- `scheme: "exact"` means “pay exactly this amount now”. Other schemes appear in ③.
- `network` uses **CAIP-2** chain identifiers: `eip155:8453` is Base mainnet (8453 is its chain id), `eip155:84532` Base Sepolia, and Solana has its own `solana:…` ids.
- `amount` is a **string in base units**, never a decimal. USDC has 6 decimals, so

$$
u = a \times 10^{6}, \qquad \$0.01 \;\to\; 0.01 \times 10^{6} = 10{,}000
$$

where \(a\) is the amount in dollars and \(u\) the integer the token contract actually moves. A quote of `"250000"` is therefore \(250{,}000 / 10^{6} = \$0.25\). Strings avoid floating-point rounding and survive very large values.

- `asset` is the token contract (USDC on Base) and `payTo` the address that receives the money.
- `extra.name` and `extra.version` are not decoration: they are the token's **EIP-712 domain** ([[token-features]]), which the client needs to rebuild the exact message it signs. On Base mainnet USDC's domain name is `"USD Coin"`; on Base Sepolia it is `"USDC"`. Sign with the wrong name and the signature recovers to a stranger's address — the payment builder at the end of this lesson shows exactly which one.

The status codes are fixed too: **402** when payment is required or has failed, **400** for a malformed payment, **200** on success. Older code still uses version 1, with an `X-PAYMENT` header and the quote in the response body.

### ② The payment: an EIP-3009 authorization and its signature

How can a client pay without sending a transaction itself? USDC implements **EIP-3009**, “transfer with authorization” (created in 2020 and still a Draft ERC, but implemented by USDC): the token holder signs a message, and *anyone* may submit it to the token contract, which then moves the tokens. The signed message has six fields:

| Field | The harbourmaster's value | Why it is there |
|---|---|---|
| `from` | `0xFda7…B1D8` | whose tokens move |
| `to` | `0xC723…8D23` (Chartroom's `payTo`) | who receives them |
| `value` | `10000` | how much, in base units |
| `validAfter` | `0` | not usable before this Unix time |
| `validBefore` | `1790510460` | not usable after 12:01:00 UTC, Sept 27, 2026 (60 s window) |
| `nonce` | `0x027d…7216` (32 bytes; random in a real client, derived from a label here so the example is reproducible) | makes every authorization unique |

The message is hashed the EIP-712 way:

$$
\begin{aligned}
\text{digest} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \\
&\|\, \underbrace{\text{domainSeparator}}_{\text{USDC on Base}} \,\|\, \underbrace{\text{hashStruct}(\text{auth})}_{\text{the six fields}}\big)
\end{aligned}
$$

where \(\|\) means “concatenate bytes”, `0x19 0x01` is the EIP-712 prefix, the **domain separator** hashes the token's name, version, chain id and contract address, and **hashStruct** hashes the type string `TransferWithAuthorization(address from,address to,uint256 value,uint256 validAfter,uint256 validBefore,bytes32 nonce)` (its hash is `0x7c7c…2267`) together with the six values.

> [!EXAMPLE] The harbourmaster's authorization, computed for real
> With the values in the table: domain separator `0x02fa…834f`, struct hash `0x02b1…56b6`, digest `0x85ef…f928`. Signed with the harbourmaster's teaching key the signature is `0x2d27…451b` (65 bytes, \(v = 27\)), and recovering from the digest gives `0xFda7…B1D8` — the `from` address, so the payment is valid. Change `value` to 20,000 and the same signature recovers to `0xd76e…7FCe`; change `to` to Mallory and it recovers to `0x8d0D…d2f5`; and if a buggy client signs with the testnet name `"USDC"` while the contract checks `"USD Coin"`, the signature recovers to `0x88a8…7E4A`. Every edit produces a signer who owns nothing, so the contract refuses. Worst case for the harbourmaster if Chartroom is malicious: it collects the one cent it was promised.

The client sends it back in the `PAYMENT-SIGNATURE` header:

```json
{
  "x402Version": 2,
  "accepted": { "scheme": "exact", "amount": "10000", "…": "…" },
  "payload": {
    "signature": "0x2d270000406e…d9f773451b",
    "authorization": {
      "from": "0xFda7CDe893C271e19cE72ED5D057068E0c66B1D8",
      "to": "0xC723F63Fd53Ff99f5459f66470A786FeBcC08D23",
      "value": "10000", "validAfter": "0",
      "validBefore": "1790510460",
      "nonce": "0x027d0f55fb3c…a6cc7216"
    }
  }
}
```

(Trimmed: `accepted` echoes the full quote the client chose.) Three properties make this safe for an agent:

1. **Nobody can change it.** Amount and recipient sit inside the signed digest, as the example showed.
2. **It works once.** The token contract records every used nonce (`authorizationState(authorizer, nonce)`), so a second submission fails. **The client picks the nonce** — the 402 quote contains none.
3. **It expires.** After `validBefore` the authorization is dead, so a signature that leaks later is worthless.

On chain, the facilitator calls `transferWithAuthorization(from, to, value, validAfter, validBefore, nonce, v, r, s)`, selector `0xe3ee160e`. A live Base call in September 2026 used about 86,500 gas, against roughly 45,000–62,000 for a plain `transfer`: the extra is the signature check and the nonce bookkeeping.

> [!DEEP] Not only EIP-3009
> Anyone who sees a signed authorization can submit it first; the money still goes to the intended `to`, so nothing is stolen, but a contract expecting to submit it itself would fail. EIP-3009's `receiveWithAuthorization` adds the rule that only the payee may submit. Tokens without EIP-3009 can still be used: x402's `exact` scheme on EVM also accepts **Permit2** (any ERC-20, after a one-time approval of the Permit2 contract) and **ERC-7710** delegations from a smart account. The `upto` scheme — authorize a maximum, charge the actual amount later, say per generated token — uses Permit2 only, because EIP-3009 fixes the amount at signing time.

### ③ Facilitators, settlement and the economics of one cent

Chartroom could check signatures and send transactions itself, but most sellers do not want to run blockchain infrastructure. They call a **facilitator**, a service with a small REST API:

- `POST /verify` — recover the signer, check that it equals `from`, that `to` and `value` match the quote, that the time window is open, the nonce unused and the balance sufficient. Returns `{isValid, invalidReason?, payer}`. **Read-only**: it must not write on chain.
- `POST /settle` — submit `transferWithAuthorization`, pay the gas, return `{success, transaction, network, payer}`.
- `GET /supported` — the versions, schemes and networks it handles.

The seller chooses the order. In the default **authorization** flow it verifies, runs the handler, settles, then responds — so the 200 carries a real transaction hash. The **upfront** flow settles before doing any work; **escrow** settles into escrow, works, and settles out. What must the seller trust the facilitator with? Not the money: it can only submit what the buyer signed. It *can* refuse, delay, or lie in `/verify`, which is why sellers pick reputable facilitators, can run their own, and can look up the receipt's transaction hash. Coinbase's facilitator (September 2026) was free for 1,000 transactions a month and $0.001 each after that, and screened addresses against sanctions lists — a reminder that a facilitator is also a policy point.

Now the economics. The gas for one `transferWithAuthorization` on Base was about $0.0013 in late September 2026: 13% of a one-cent payment. The standard answer is to **settle many payments at once**. x402 defines four schemes: `exact`, `upto`, `batch-settlement` (sign commitments now, move the money later in bulk — vouchers, payment channels or credit) and `auth-capture` (authorize, capture, void, refund, with a buyer's reclaim after a deadline). With batching, the per-call overhead is

$$
c(n) = \frac{F}{n} + v, \qquad X = n \times p
$$

where \(c(n)\) is the payment overhead per call when \(n\) calls share one settlement, \(F\) the on-chain cost of settling one batch, \(v\) the per-call cost of checking a signed voucher off chain (effectively zero), \(X\) the credit the seller extends before the batch settles, and \(p\) the price per call.

> [!EXAMPLE] One settlement per evening
> Suppose settling a batch takes three transactions (deposit into escrow, claim, refund of the rest) at about $0.0013 each, so \(F \approx \$0.004\). With \(n = 800\) calls: \(c = 0.004 / 800 = \$0.000005\) per call — 0.05% of a one-cent chart, down from 13%. The price: Chartroom is owed up to \(X = 800 \times \$0.01 = \$8\) before the money moves. Bigger batches mean cheaper payments and more credit risk; the escrow deposit is what makes that credit safe.

Drag the batch size and watch fees fall while the unsettled exposure grows:

::demo[agent-payments-batch]

Other designs land in the same place: Circle's Gateway Nanopayments describe payments as small as $0.000001 USDC, with buyers signing off-chain authorizations that Gateway nets and settles in bulk; Tempo's Machine Payments Protocol has a `session` intent built on a payment channel. **Each amortises one on-chain settlement over many tiny payments.**

### ④ The agent's wallet: stablecoins, session keys and policy layers

**The money.** Agents pay in stablecoins because a price must mean the same thing tomorrow. USDC has 6 decimals and native contracts on many chains; on Base it lives at `0x8335…2913`. It is also an issuer's liability, with an issuer's powers: US law (the GENIUS Act, July 2025) requires stablecoin issuers to be able to block and freeze, and in May–June 2026 a US court order made Circle freeze Zama's confidential cUSDC wrapper for four days — even a privacy wrapper inherits the issuer's freeze button. New chains are being built around this kind of money: Tempo (mainnet March 18, 2026) lets fees be paid in stablecoins, and Circle's Arc (mainnet September 16, 2026) uses USDC itself as gas, with a permissioned set of founding validators ([[stablecoins]]).

**The authority.** In [[ai-x-crypto]] the harbourmaster's limits were a rule in the account. Concretely, a **session key** is a key the smart account accepts only for a narrow set of actions: this token, these payees, this much per payment and per day, until this time. x402's `exact` scheme can pay from such an account through ERC-7710 delegations, and MetaMask's Smart Accounts Kit exposes ERC-7715 permissions for granting them. Products that package the whole thing for agents include Coinbase's Agentic Wallets (February 2026), whose spend limits the agent cannot change and whose keys live in AWS Nitro Enclaves, and Turnkey, which signs inside Nitro with a reproducible operating system.

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="Policy layers around an agent's payment, from the untrusted model down to the protocol's own guarantees">
<defs><marker id="agent-payments-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="28" y="14" text-anchor="middle" class="fx-t-sm">request</text>
<line x1="28" y1="22" x2="28" y2="262" class="fx-line-thick" marker-end="url(#agent-payments-ah2)"/>
<text x="28" y="280" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="28" y="294" text-anchor="middle" class="fx-t-sm">moves</text>
<rect x="60" y="20" width="610" height="40" rx="8" class="fx-bad"/>
<text x="76" y="45" class="fx-t-b">Model — untrusted text in, a plan out</text>
<text x="656" y="45" text-anchor="end" class="fx-t-sm">stops nothing: can be fooled</text>
<rect x="60" y="68" width="610" height="40" rx="8" class="fx-box"/>
<text x="76" y="93" class="fx-t-b">Wallet policy — off-chain, before signing</text>
<text x="656" y="93" text-anchor="end" class="fx-t-sm">stops: injected payees, price jumps</text>
<rect x="60" y="116" width="610" height="40" rx="8" class="fx-ok"/>
<text x="76" y="141" class="fx-t-b">Session-key rules — on-chain, in the account</text>
<text x="656" y="141" text-anchor="end" class="fx-t-sm">stops: a stolen agent key</text>
<rect x="60" y="164" width="610" height="40" rx="8" class="fx-box2"/>
<text x="76" y="189" class="fx-t-b">Funding cap — what the account holds</text>
<text x="656" y="189" text-anchor="end" class="fx-t-sm">bounds the worst case</text>
<rect x="60" y="212" width="610" height="40" rx="8" class="fx-hl"/>
<text x="76" y="237" class="fx-t-b">Protocol — signature, one-time nonce, expiry</text>
<text x="656" y="237" text-anchor="end" class="fx-t-sm">stops: edits, replays, late use</text>
<text x="365" y="285" text-anchor="middle" class="fx-t-sm">after the fact: receipts on chain, reputation (ERC-8004), escrow or auth-capture refunds</text>
</svg>
<figcaption>Figure 2 · The layers around one agent payment. Only the top layer can be talked into anything; each layer below is enforced by code the model cannot rewrite. Notice what no layer checks: whether the chart was any good — that is left to reputation and escrow.</figcaption>
</figure>

Pick an attack and switch the layers on and off to see which one catches it, and what it costs when none does:

::demo[agent-payments-policy]

> [!WARN] Where the agent's key lives
> A session key sitting in the agent server's memory is readable by anyone who compromises that server, and prompt injection is not the only way in. Production agent wallets therefore sign inside hardware enclaves or split keys (for example 2-of-2 shares with a TEE), so the machine running the model never holds a complete key. That moves trust to the enclave's vendor and host, with the physical attacks covered in [[confidential-compute]] — and it is why the on-chain session-key limits still matter even when the key is well kept.

### ⑤ Who is this agent? ERC-8004 identity, reputation and validation

x402 moves money; it deliberately says nothing about *who* is on the other end. **ERC-8004, “Trustless Agents”** (created August 13, 2025, still a **Draft** in September 2026, deployed on mainnet on January 29, 2026 as `0x8004…` singleton contracts on more than 30 chains) proposes three registries:

- **Identity Registry** — an ERC-721 contract: each agent is an NFT whose `agentURI` points to a **registration file** listing its endpoints (an A2A agent card, an MCP server, an ENS name, a wallet) and the trust models it supports.
- **Reputation Registry** — clients post feedback with `giveFeedback(agentId, value, valueDecimals, tag1, tag2, endpoint, feedbackURI, feedbackHash)`; the value is a signed 128-bit integer with its own decimals, and the agent's owner or operator may not rate itself.
- **Validation Registry** — `validationRequest` / `validationResponse` with a score from 0 to 100, for independent checkers (re-execution, TEE attestation, ZK). As of September 2026 it is **not deployed on mainnet** and is being revised.

ERC-8004 does **not** use the Ethereum Attestation Service; it defines its own contracts. And a registry entry is cheap: the 8004scan explorer counted about 539,000 registered agents on September 26, 2026 — minted identity NFTs, not working agents — and the specification itself warns that Sybil attacks are possible.

That warning has teeth. An obvious defense is to count only feedback from clients who provably paid the agent, since x402 receipts are on chain. But if Mallory owns both the agent and the “clients”, every payment just moves from one of Mallory's wallets to another, and the only real cost is the fee:

$$
C_{\text{fake}} = k\,(g + \phi)
$$

where \(C_{\text{fake}}\) is the cost of faking \(k\) paid reviews by wash payments, \(g\) the gas per payment and \(\phi\) any facilitator fee — the price itself returns to the attacker. With \(k = 1{,}000\), \(g = \$0.0013\) and \(\phi = 0\): \(C_{\text{fake}} = 1{,}000 \times 0.0013 = \$1.30\) for a thousand “paid” five-star reviews. This is the same mechanism behind the x402 traffic that Artemis judged artificial. **Spend-weighting helps only when combined with *who* paid**: independent identities, a stake that can be slashed, or proof that a distinct human stands behind each client ([[proof-of-personhood]]).

For jobs bigger than a chart, **ERC-8183 “Agentic Commerce”** (Draft, February 25, 2026) adds escrowed jobs with a Client, a Provider and an Evaluator who releases or refunds the money; Virtuals' agent commerce protocol uses it.

### ⑥ The other rails, and the state of play (September 2026)

x402 is not the only design, and several of the others come from card networks and big platforms:

| Rail | Who | How the agent proves it may pay | What moves the money |
|---|---|---|---|
| x402 | x402 Foundation (from Coinbase) | EIP-712 signature per payment | signed stablecoin transfer, on-chain in seconds |
| Machine Payments Protocol | Tempo and Stripe (March 2026) | `WWW-Authenticate: Payment` challenge and credential | `charge`, `session` (payment channel) or `subscription` |
| AP2 | Google (Sept 2025; v0.2 April 2026) | signed **mandates**: Checkout and Payment, as SD-JWT credentials | the merchant's normal processor; an A2A x402 extension for crypto |
| Agentic Commerce Protocol | OpenAI and Stripe (Sept 29, 2025) | a Shared Payment Token scoped to one merchant and amount | the card network |
| Card programs | Visa Intelligent Commerce, Mastercard Agent Pay (April 2025) | tokenized card credentials; Visa's Trusted Agent Protocol adds signed HTTP requests (RFC 9421) | the card network, with chargebacks |

AP2's distinction between **open** mandates (the user signs constraints: payees, budget, recurrence) and **closed** mandates (the agent's key signs the specifics) is the same idea as the harbourmaster's session key, expressed as credentials instead of contract code; its core specification moved to the FIDO Alliance in April 2026. Google also launched a Universal Commerce Protocol with retailers in January 2026, and OpenAI said in March 2026 that ChatGPT's Instant Checkout was “moving to Apps”.

> [!FACT] x402, as of September 2026
> - **Governance.** Coinbase and Cloudflare announced an x402 Foundation on September 23, 2025; the Linux Foundation announced it on April 2, 2026, and it became operational on July 14, 2026 with 40 members, including AWS, American Express, Circle, Cloudflare, Coinbase, Google, Mastercard, Stripe and Visa. The canonical repository is `x402-foundation/x402`.
> - **Usage depends on who counts.** x402.org self-reported 75.41M transactions, $24.24M of volume, about 94K buyers and 22K sellers in the 30 days to September 26, 2026. A tracker that includes tests counted about 188M transactions cumulatively (to September 23). An Artemis analysis (March 2026) found roughly half of observed transactions artificial, and CoinDesk put typical daily activity near 131K transactions and $28K, with an average payment around $0.20. Chainalysis found payments of $1 or more grew from 49% of Base x402 volume in early 2025 to 95% in early 2026.
> - **Infrastructure.** Cloudflare announced a Monetization Gateway (July 1, 2026, early access) that charges for pages, APIs and MCP tools through x402; AWS reportedly made x402 payments available in CloudFront in mid-2026.

What x402 deliberately leaves to other layers is the useful lesson: **who** the seller is (identity and reputation), **how much** an agent may spend overall (wallet policy, session keys, mandates), and **whether the goods were any good** (escrow, `auth-capture`, and verification). The sister course [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) spends a whole stage on each of them.

## @analogy
Think of paying at a market stall with a signed check that can only ever be cashed once. The stallholder calls out a price: “one cent, payable to Chartroom's stall, cash it within a minute.” You write a check for exactly that amount to exactly that payee, give it a serial number you made up, date it to expire in sixty seconds, and sign it. A courier — the facilitator — runs it to the bank while the stallholder hands you the goods.

The pieces map cleanly. The price call is the 402 quote. The check is the EIP-3009 authorization: amount and payee are written in ink, so neither the stallholder nor the courier can change them; the serial number is the nonce, so the bank refuses a second cashing; the expiry is `validBefore`. The courier can lose the check or refuse to run, and the stallholder picks couriers they trust, but no courier can rewrite it. Your purse rules — which stalls, how much per check, how much per day — are the session key, and a stall that bundles a day's checks into one bank run is batch settlement.

Where it breaks: a paper check can bounce days later and banks can claw money back, while an on-chain transfer either lands within seconds or fails, and once it lands it is final. The bank here checks a mathematical signature, which is far harder to forge than handwriting and costs almost nothing to verify. And nothing in a check tells you whether the fish was fresh: the payment is honest, but the goods need reputation, escrow or verification.

## @misconceptions
- **“x402 is a new blockchain or a new token.”** — It is a message format carried in HTTP headers (and in MCP and A2A messages). The money is an existing stablecoin, usually USDC, on an existing chain such as Base or Solana.
- **“The facilitator holds the agent's money in between.”** — In the `exact` scheme the facilitator never has custody. It submits the buyer's signed authorization, and the token contract moves funds straight from payer to payee; it cannot change the amount or recipient.
- **“The server sends a nonce for the client to sign.”** — The 402 quote contains no nonce. The client generates 32 random bytes inside the EIP-3009 authorization, and the token contract refuses to reuse them.
- **“x402 payments are free.”** — The protocol charges nothing, but someone pays gas (about $0.0013 for a `transferWithAuthorization` on Base in September 2026) and a facilitator may charge a fee; batching is what makes one-cent payments cheap.
- **“ERC-8004 gives agents trustworthy reputations.”** — It is a draft that provides registries in which reputation can be recorded. Registrations and even paid reviews are cheap to fake; weighting feedback by independent, costly identity is still an open problem.
- **“AP2 and x402 are rivals, so one will win.”** — They solve different parts: AP2 proves what a user authorized the agent to buy; x402 moves the money over HTTP. Google's AP2 launched with an A2A x402 extension so they can work together.

## @takeaways
- x402 revives HTTP 402: the quote travels in `PAYMENT-REQUIRED`, the signed payment in `PAYMENT-SIGNATURE`, the receipt in `PAYMENT-RESPONSE`, all as Base64 JSON.
- The default payment is an EIP-3009 authorization hashed with EIP-712: amount, payee, a one-minute window and a client-chosen nonce are fixed by the signature, so edits and replays fail.
- A facilitator verifies (read-only) and settles (submits and pays gas); it can delay or refuse but cannot redirect funds.
- At one cent, gas of about $0.0013 is 13% of the payment; batching gives \(c(n) = F/n + v\) at the price of \(X = n \times p\) of unsettled credit.
- An agent's safety comes from layers outside the model — wallet policy, on-chain session keys, a funding cap — plus the protocol's own guarantees.
- ERC-8004 is a draft set of identity, reputation and validation registries; wash-paid reviews cost only gas, \(C_{\text{fake}} = k(g + \phi)\), so reputation needs costly, independent identities.

## @quiz
1. A quote says `"amount": "250000"` for USDC. How much is that?
   - [ ] $250,000
   - [ ] $2.50
   - [x] $0.25
   - [ ] $0.0025
   > USDC has 6 decimals: \(250{,}000 / 10^{6} = 0.25\). Amounts are integer strings in base units precisely to avoid decimal and rounding mistakes.
2. Which party chooses the nonce in an `exact` EVM x402 payment?
   - [x] The client, as 32 random bytes inside the EIP-3009 authorization
   - [ ] The server, inside the 402 quote
   - [ ] The facilitator, when it calls `/verify`
   - [ ] The USDC contract, when the transfer is mined
   > The quote has no nonce. The client picks a random one; the token contract records used nonces, which makes each authorization single-use.
3. A malicious facilitator receives the harbourmaster's signed authorization for 10,000 units to Chartroom. What is the worst it can do?
   - [ ] Raise the amount to 1,000,000 units before submitting
   - [ ] Redirect the payment to its own address
   - [ ] Reuse the authorization to charge the harbourmaster again tomorrow
   - [x] Refuse or delay submitting it, so Chartroom is not paid on time
   > Amount and recipient are inside the signed digest (edits recover to a different signer), the nonce is single-use, and `validBefore` kills the authorization after a minute. What remains is censorship or delay.
4. A developer tests on Base mainnet but builds the EIP-712 domain with the name `"USDC"` (the Base Sepolia name). What happens?
   - [ ] Nothing: the domain name is only a label for wallets
   - [x] The digest differs from the one the contract computes, so the signature recovers to a different address and verification fails
   - [ ] The payment is sent to Base Sepolia instead
   - [ ] The USDC contract accepts it but charges a penalty fee
   > The name is part of the domain separator, which is part of the digest. Signed over `"USDC"` but checked against `"USD Coin"`, the harbourmaster's signature recovers to `0x88a8…7E4A`, not to `0xFda7…B1D8`, so the contract rejects it.
5. Chartroom settles the harbourmaster's 800 calls in one batch that costs \(F = \$0.004\) on chain. What are the payment overhead per call and the credit Chartroom extends before settlement?
   - [ ] $0.0013 per call and no credit
   - [ ] $0.004 per call and $0.01 of credit
   - [x] $0.000005 per call and up to $8 of credit
   - [ ] $0.00005 per call and up to $800 of credit
   > \(c = F/n = 0.004 / 800 = \$0.000005\); the exposure is \(X = n \times p = 800 \times \$0.01 = \$8\). Batching trades fees for credit risk.
6. Which statement about ERC-8004 is accurate as of September 2026?
   - [ ] It is a Final standard built on the Ethereum Attestation Service
   - [x] It is a Draft whose identity and reputation registries are deployed, while its validation registry is not on mainnet
   - [ ] It computes one official reputation score per agent on chain
   - [ ] It requires every registered agent to pass identity checks
   > ERC-8004 was deployed on January 29, 2026 but remains a Draft; it defines its own contracts (no EAS); the Validation Registry is being revised. Registrations are cheap, and the spec warns about Sybil attacks.

## @further
- [x402 specification V2 (x402 Foundation)](https://github.com/x402-foundation/x402/blob/main/specs/x402-specification-v2.md) — the exact objects, headers, flows and error codes used in this lesson.
- [EIP-3009: Transfer With Authorization](https://eips.ethereum.org/EIPS/eip-3009) — the signed-transfer standard behind `exact` EVM payments.
- [EIP-8004: Trustless Agents](https://eips.ethereum.org/EIPS/eip-8004) — the draft identity, reputation and validation registries.
- [Coinbase CDP facilitator documentation](https://docs.cdp.coinbase.com/x402/seller/facilitator) — a production facilitator's networks, fees and screening.
- [AP2 repository (Google)](https://github.com/google-agentic-commerce/AP2) — mandates, roles and the v0.2 specification.
- [Machine Payments Protocol](https://mpp.dev/protocol) — Tempo and Stripe's HTTP 402 payment scheme, for comparison.
- [Agent Path · sister course](https://evidex-cloud.github.io/droplet-labs-agent-path/) — x402, facilitators, session keys and ERC-8004 in depth.

## @next
Chartroom was paid for its chart, and the payment could not be faked. But could anyone tell whether the harbourmaster's route really came from the model Remi advertised, or whether a paid inference service actually ran the model it charged for? [[verifiable-ai]] climbs the verification ladder: reputation, TEEs, re-execution and zero-knowledge proofs.
