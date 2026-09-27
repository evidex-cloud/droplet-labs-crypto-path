---
id: dapp-frontend
prereqs: deploy-token, account-abstraction, token-features
demo: dapp-frontend
---

# Wiring a Front End: Wallets, viem & Signature Requests

## @hook
Harbor's web shop never touches a private key. It can only ask: "which account?", "which chain?", "please sign this", "please send that". Everything a dApp does is a polite request to a wallet or a node — and knowing exactly what each request can and cannot do is what keeps Sam's HBR safe while buying a season pass with one signature.

## @bridge
[[deploy-token]] put HBR at `0x4D68…Fc53` on Base Sepolia (and `0x81e2…DB18` on mainnet); [[token-features]] built the permit that lets a signature replace an approval; [[account-abstraction]] showed smart accounts and paymasters that can pay gas for players. This lesson builds the page that ties them to a person in a browser. It builds Idea ③ — ownership: the wallet is the only component that can sign, so every design choice is about what the page asks it to sign — and Idea ② — verification: Sign-In with Ethereum proves control of an address without a transaction. Next, [[nft-standards]] turns Harbor's boats into tokens the same page will display.

## @intuition
A dApp front end is an ordinary web page with one unusual neighbor: the wallet. Three parties share the work, and it helps to keep them strictly apart:

- **The page** (HTML and JavaScript from `harbor.example`) draws buttons and numbers. It is untrusted code from the wallet's point of view: it could be buggy, compromised or fake.
- **The wallet** (a browser extension, a mobile app or a smart account) holds the keys. It shows each request to the user and signs only after an explicit "yes". It speaks a tiny standard interface called **EIP-1193**: one function, `request({ method, params })`.
- **The node** (an RPC endpoint) answers questions about the chain and forwards signed transactions. It cannot sign anything.

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="dApp architecture: page, wallet, shop server, RPC node and the chain, with the wallet as the only component holding keys">
<defs><marker id="dapp-frontend-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="24" width="180" height="62" rx="10" class="fx-box"/><text x="110" y="48" text-anchor="middle" class="fx-t-b">web page</text><text x="110" y="66" text-anchor="middle" class="fx-t-sm">harbor.example · no keys</text>
<rect x="8" y="168" width="204" height="94" rx="12" class="fx-line-bad fx-dash" fill="none"/><text x="110" y="256" text-anchor="middle" class="fx-t-bad">keys never leave this box</text>
<rect x="20" y="178" width="180" height="62" rx="10" class="fx-hl"/><text x="110" y="202" text-anchor="middle" class="fx-t-b">wallet (EIP-1193)</text><text x="110" y="220" text-anchor="middle" class="fx-t-sm">keys · shows · signs</text>
<rect x="300" y="18" width="160" height="54" rx="10" class="fx-box2"/><text x="380" y="40" text-anchor="middle" class="fx-t-b">shop server</text><text x="380" y="58" text-anchor="middle" class="fx-t-sm">nonces · sessions · relayer</text>
<rect x="300" y="128" width="160" height="54" rx="10" class="fx-box2"/><text x="380" y="150" text-anchor="middle" class="fx-t-b">RPC node</text><text x="380" y="168" text-anchor="middle" class="fx-t-sm">reads · broadcasts</text>
<rect x="520" y="128" width="145" height="54" rx="10" class="fx-btc"/><text x="592" y="150" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="592" y="168" text-anchor="middle" class="fx-t-sm">HBR · HarborShop</text>
<line x1="110" y1="86" x2="110" y2="176" class="fx-line-hl" marker-end="url(#dapp-frontend-ah)"/><text x="118" y="122" class="fx-t-hl">request():</text><text x="118" y="138" class="fx-t-sm">connect · sign · send</text>
<line x1="200" y1="44" x2="298" y2="44" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="249" y="36" text-anchor="middle" class="fx-t-sm">signatures</text>
<line x1="200" y1="76" x2="298" y2="140" class="fx-line fx-dash" marker-end="url(#dapp-frontend-ah)"/><text x="268" y="96" text-anchor="middle" class="fx-t-sm">reads</text>
<line x1="200" y1="210" x2="298" y2="170" class="fx-line-hl" marker-end="url(#dapp-frontend-ah)"/><text x="262" y="212" text-anchor="middle" class="fx-t-sm">signed tx</text>
<line x1="380" y1="72" x2="380" y2="126" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="388" y="104" class="fx-t-sm">relayed tx</text>
<line x1="460" y1="155" x2="518" y2="155" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="489" y="120" text-anchor="middle" class="fx-t-sm">JSON-RPC</text>
</svg>
<figcaption>Figure 1 · Who does what. Reads (dashed) go from the page straight to a node and need nobody's permission. Everything that commits Sam — revealing the address, signing, sending — must pass through the wallet, the only box that holds keys. The shop server only ever receives signatures, never keys.</figcaption>
</figure>

Every button on Harbor's shop page maps to one of four kinds of request, and they differ enormously in what they can cost Sam:

1. **Read** — "what is Sam's HBR balance?" Free, needs no wallet, changes nothing.
2. **Connect** — "may I know your address?" The wallet asks Sam; nothing is signed.
3. **Write** — "please send this transaction." The wallet shows the decoded call and the fee; after "yes" it signs and broadcasts. This moves value and costs gas.
4. **Sign** — "please sign this message." Free and invisible on-chain, yet it can be as powerful as a transaction (a permit) or completely harmless (a login message). Only the content decides.

> [!REMI] Sam buys a season pass
> Sam opens `harbor.example`, clicks "Connect" and approves sharing the address. The page asks the wallet to switch to Base Sepolia, reads Sam's balance — 2,500 HBR — and asks Sam to sign in with a short text message. Then "Buy season pass · 1,250 HBR": the wallet shows a Permit for Harbor (HBR), spender the Harbor shop, 1,250 HBR, valid for one hour. Sam signs; the shop's server submits `buyWithPermit` ([[token-features]]) and pays the gas. Sam ends with 1,250 HBR and a pass, and never needed ETH.

> [!THINK] The page shows a "Sign in with Ethereum" prompt. Can that signature be used to move Sam's HBR?
> Predict before you open the answer.
> ---
> No — if it really is a Sign-In message. It is plain text hashed with the EIP-191 prefix `0x19 "Ethereum Signed Message:\n"`, and HBR's `permit` only accepts a digest that starts with the EIP-712 prefix `0x19 0x01` and HBR's own domain. No text message can produce that digest. The danger is a page that *calls* something a login but actually requests `eth_signTypedData_v4` with a Permit inside: the wallet shows the difference, so read what it shows, not what the page says.

We'll take it in six parts:

- ① The provider: EIP-1193, EIP-6963 and JSON-RPC
- ② Reading with viem: clients, chains and base units
- ③ Writing: simulate, send, wait — and how long to wait
- ④ The permit checkout
- ⑤ Sign-In with Ethereum
- ⑥ Errors, wagmi and the state of play (2026)

## @mechanics

### ① The provider: EIP-1193, EIP-6963 and JSON-RPC

EIP-1193 defines the JavaScript object a wallet injects into the page: a `request({ method, params })` function that returns a promise, plus events such as `accountsChanged` and `chainChanged`. The methods are JSON-RPC names, some answered by the wallet (`eth_requestAccounts`, `wallet_switchEthereumChain`, `eth_signTypedData_v4`, `eth_sendTransaction`) and the rest forwarded to its node (`eth_call`, `eth_getTransactionReceipt`):

```ts
const [account] = await window.ethereum.request({
  method: "eth_requestAccounts",
});
window.ethereum.on("chainChanged", () => location.reload());
```

For years every wallet fought over the single `window.ethereum` slot. **EIP-6963** fixes that with events: the page announces that it is looking for wallets, and each installed wallet answers with its name, icon, reverse-DNS id and its own provider, so the page can show one button per wallet:

```ts
const wallets = new Map<string, any>();
window.addEventListener("eip6963:announceProvider", (e: any) => {
  const { info, provider } = e.detail;   // info: uuid, name, icon, rdns
  wallets.set(info.rdns, provider);      // one button per wallet
});
window.dispatchEvent(new Event("eip6963:requestProvider"));
```

Errors come back as JSON-RPC error objects with standard codes: **4001** the user rejected the request, **4100** the page is not authorized for that account or method, **4200** the wallet does not support the method, **4900/4901** disconnected; and by convention **4902** when `wallet_switchEthereumChain` names a chain the wallet does not know, which the page answers with `wallet_addEthereumChain`. Click through the real shapes, with calldata, return data and a permit signature computed for real:

::demo[dapp-frontend-rpc]

### ② Reading with viem: clients, chains and base units

Libraries wrap these raw requests. In 2026 the common choice is **viem** (with **wagmi** for React), and it makes the three-party split explicit: a *public client* talks to a node, a *wallet client* talks to the wallet.

```ts
import {
  createPublicClient, createWalletClient, custom, http,
  parseAbi, formatUnits,
} from "viem";
import { baseSepolia } from "viem/chains";

const HBR = "0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53";
const abi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function nonces(address) view returns (uint256)",
  "error ERC20InsufficientBalance(address, uint256, uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 v)",
]);

// Reads go to an RPC node; writes and signatures go to the wallet.
const pub = createPublicClient({
  chain: baseSepolia, transport: http(),
});
const wallet = createWalletClient({
  chain: baseSepolia, transport: custom(window.ethereum!),
});

const [sam] = await wallet.requestAddresses(); // eth_requestAccounts
if ((await wallet.getChainId()) !== baseSepolia.id) {
  try {
    await wallet.switchChain({ id: baseSepolia.id }); // 0x14a34
  } catch {
    await wallet.addChain({ chain: baseSepolia }); // e.g. code 4902
  }
}
const units = await pub.readContract({
  address: HBR, abi, functionName: "balanceOf", args: [sam],
});
console.log(formatUnits(units, 18)); // "2500"
```

Chain ids travel as hex strings: 84532 is `0x14a34`, Base mainnet's 8453 is `0x2105`. The balance comes back as a `bigint` of base units, and turning it into something a person reads is the formula from [[erc20]] run backwards:

$$
a = \frac{u}{10^{d}}
$$

where \(u\) is the integer the contract returns, \(d\) the token's decimals and \(a\) the amount to display. For Sam, \(u = 2.5 \times 10^{21}\) and \(d = 18\), so \(a = 2{,}500\) HBR.

> [!EXAMPLE] Why the page must never use `Number`
> JavaScript's `Number` is exact only up to \(2^{53} = 9{,}007{,}199{,}254{,}740{,}992\). One HBR is already \(10^{18}\) base units. If Sam held 2,500 HBR plus one base unit, \(u = 2{,}500{,}000{,}000{,}000{,}000{,}000{,}001\), then `Number(u)` gives `2.5e21` — the last unit silently vanishes, and arithmetic on such numbers drifts. viem returns `bigint`, `formatUnits` divides exactly, and `parseUnits("1250", 18)` goes the other way; money never passes through floating point.

### ③ Writing: simulate, send, wait — and how long to wait

A write should be **simulated** first. `simulateContract` runs the call on the node as Sam would send it; if it would revert, the error — decoded against the ABI — appears before any wallet prompt, and nobody pays for a failed transaction:

```ts
import { parseUnits } from "viem";

// Simulate first: a revert shows up here, before any wallet prompt.
const { request } = await pub.simulateContract({
  account: sam, address: HBR, abi,
  functionName: "transfer", args: [REMI, parseUnits("100", 18)],
});
const hash = await wallet.writeContract(request); // wallet prompt
const receipt = await pub.waitForTransactionReceipt({ hash });
if (receipt.status !== "success") throw new Error("reverted");
```

`waitForTransactionReceipt` returns as soon as the transaction is in a block. How much that means depends on the chain ([[tx-lifecycle]]). On Base, blocks come every 2 seconds and Base's Flashblocks give 200-millisecond preconfirmations; a receipt at that point is a **soft confirmation** — the sequencer's promise. It becomes as final as Ethereum itself only after the batch containing it is posted to L1 and that L1 block is finalized, about two epochs later:

$$
t_{\text{L1 final}} \approx 2 \times 32 \times 12\,\text{s} = 768\,\text{s} \approx 12.8\,\text{min}
$$

where 2 is the number of epochs Casper FFG needs to finalize a checkpoint, 32 the slots per epoch and 12 s the slot time ([[ethereum-consensus]]). For a 1,250 HBR season pass the soft confirmation is plenty: the page shows "Paid" at once. For a large withdrawal or anything a bridge acts on, the page should wait for the `finalized` block tag, which viem exposes as `getBlock({ blockTag: "finalized" })`. To update the page when anything happens, `pub.watchContractEvent({ address: HBR, abi, eventName: "Transfer", args: { to: sam }, onLogs })` subscribes to `Transfer` logs; logs can be removed again if a block is reorganized, so treat them as provisional until final ([[events-logs]]).

### ④ The permit checkout

The shop's "Buy" button asks for one EIP-712 signature instead of an approval transaction. The wallet receives the typed data and, if it is any good, shows each field decoded: token, chain, spender, amount, deadline.

```ts
import { parseSignature } from "viem";

const nonce = await pub.readContract({
  address: HBR, abi, functionName: "nonces", args: [sam],
});
const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
const signature = await wallet.signTypedData({
  account: sam,
  domain: { name: "Harbor", version: "1",
    chainId: baseSepolia.id, verifyingContract: HBR },
  types: { Permit: [
    { name: "owner", type: "address" },
    { name: "spender", type: "address" },
    { name: "value", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ] },
  primaryType: "Permit",
  message: { owner: sam, spender: SHOP,
    value: parseUnits("1250", 18), nonce, deadline },
});
const { r, s, v } = parseSignature(signature);
// POST { buyer: sam, deadline, v, r, s } to the shop's server,
// which calls HarborShop.buyWithPermit and pays the gas.
```

The domain must match the contract exactly — name "Harbor", version "1", chain id 84532, verifying contract `0x4D68…Fc53` — or the signature recovers a stranger and the shop's `permit` call fails ([[token-features]] walks through the digest `0x793816a6…914756a3` for exactly this message with nonce 0). Two design rules follow. **Ask for exactly what the purchase needs** — 1,250 HBR, one hour — never an unlimited amount "for convenience". And **read the nonce from the chain** just before signing: a stale nonce produces a signature that can never be used.

A smart account changes the plumbing, not the rule. With batching ([[account-abstraction]]) the page can ask for one approval of exactly 1,250 HBR plus the purchase in a single confirmation, and a paymaster can cover the gas; the wallet still shows what is being authorized.

### ⑤ Sign-In with Ethereum

Most pages also need to know *who* is visiting — to show Sam's purchases, not Mallory's. A password would be one more secret; a signature is better. **Sign-In with Ethereum** (EIP-4361) standardizes the message, so wallets can parse it and warn about mismatches:

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="Sign-In with Ethereum: nonce, signature, verification, session">
<defs><marker id="dapp-frontend-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="90" y="34" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<rect x="270" y="10" width="140" height="38" rx="8" class="fx-box"/><text x="340" y="34" text-anchor="middle" class="fx-t-b">harbor.example</text>
<rect x="520" y="10" width="140" height="38" rx="8" class="fx-box2"/><text x="590" y="34" text-anchor="middle" class="fx-t-b">shop server</text>
<line x1="90" y1="48" x2="90" y2="262" class="fx-line-muted fx-dash"/><line x1="340" y1="48" x2="340" y2="262" class="fx-line-muted fx-dash"/><line x1="590" y1="48" x2="590" y2="262" class="fx-line-muted fx-dash"/>
<line x1="340" y1="76" x2="587" y2="76" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="68" text-anchor="middle" class="fx-t-sm">① GET /api/nonce</text>
<line x1="590" y1="104" x2="343" y2="104" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="96" text-anchor="middle" class="fx-t-sm">nonce k7Rj2m9QpX (stored)</text>
<line x1="340" y1="138" x2="93" y2="138" class="fx-line-hl" marker-end="url(#dapp-frontend-ah2)"/><text x="215" y="130" text-anchor="middle" class="fx-t-hl">② personal_sign(message)</text>
<line x1="90" y1="172" x2="337" y2="172" class="fx-line-hl" marker-end="url(#dapp-frontend-ah2)"/><text x="215" y="164" text-anchor="middle" class="fx-t-sm">③ Sam reads, approves → 65 bytes</text>
<line x1="340" y1="206" x2="587" y2="206" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="198" text-anchor="middle" class="fx-t-sm">④ POST message + signature</text>
<line x1="590" y1="240" x2="343" y2="240" class="fx-line-ok" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="232" text-anchor="middle" class="fx-t-ok">⑤ checks pass → session cookie</text>
</svg>
<figcaption>Figure 2 · Sign-In with Ethereum. The server's nonce makes each signature single-use; the domain line lets the wallet catch a page that asks you to sign in somewhere else; the server recovers the address from the signature instead of trusting what the page claims.</figcaption>
</figure>

The message is plain text in a fixed format. Harbor's, for Sam:

```text
harbor.example wants you to sign in with your Ethereum account:
0x427a866721a296fC49F98F137FD6a46B36Ba9081

Sign in to the Harbor shop.

URI: https://harbor.example/login
Version: 1
Chain ID: 84532
Nonce: k7Rj2m9QpX
Issued At: 2026-09-21T14:13:20Z
Expiration Time: 2026-09-21T14:23:20Z
```

The wallet signs it with `personal_sign`, which hashes it the EIP-191 way:

$$
h = \text{keccak256}\big(\texttt{0x19} \,\|\, \text{"Ethereum Signed Message:"} \,\|\, \texttt{0x0a} \,\|\, \text{len}(m) \,\|\, m\big)
$$

where \(m\) is the message's bytes, \(\text{len}(m)\) its length written as decimal ASCII digits, and \(\texttt{0x0a}\) a newline. The leading `0x19` byte was chosen so that a signed message can never be mistaken for an RLP-encoded transaction.

> [!EXAMPLE] Sam's login, computed
> The message above is 285 bytes, so the prefix ends in `"285"`. The hash is `0x85dc495e…4309684c`. Sam's teaching key (public, never fund it) signs it: \(r\) = `0x28623273…c504b441`, \(s\) = `0x4cdbbb2f…e905b426`, \(v = 28\) — identical to what ethers v6 produces. The server recovers `0x427a…9081`, matching the address line. Append a single "!" to the statement after signing and recovery yields `0x52D8…b501` instead: the login fails.

A server must check five things before creating a session: the **recovered address** equals the one in the message; the **domain** is its own; the **chain id** is one it accepts; the **nonce** is one it issued and has not seen used; the **expiration** has not passed. In viem this is `createSiweMessage` and `generateSiweNonce` from `viem/siwe` on the way out, and `verifySiweMessage` on the server. Smart accounts cannot produce an ECDSA signature for their own address, so verification falls back to asking the account contract via ERC-1271 (or ERC-6492 for accounts not yet deployed); viem's verifier handles both. Try the full exchange, including a replay, a tampered message, an expiry and a phishing page, in the demo under this lesson.

### ⑥ Errors, wagmi and the state of play (2026)

Good error handling is mostly translation: turn a code or a revert into a sentence and a next step.

| What happened | How it arrives | What the page should say |
|---|---|---|
| Sam pressed "reject" | code 4001 / `UserRejectedRequestError` | "Canceled — nothing was sent." |
| Wallet on the wrong chain | chain id ≠ 84532; 4902 if unknown | offer "Switch to Base Sepolia" |
| Not enough ETH for gas | insufficient-funds error on send | explain gas; offer a paymaster flow |
| Contract would revert | `ContractFunctionRevertedError` in simulation | decode it: `ERC20InsufficientBalance` → "You have 2,500 HBR; this costs 5,000." |
| Permit expired or stale | revert `ERC2612ExpiredSignature` / `ERC2612InvalidSigner` | re-read the nonce, ask to sign again |

In React, **wagmi** wraps these calls in hooks that cache reads and track pending writes. A balance display is a few lines:

```ts
import { useReadContract } from "wagmi";

function HbrBalance({ owner }: { owner: `0x${string}` }) {
  const { data, isLoading } = useReadContract({
    address: HBR, abi, functionName: "balanceOf", args: [owner],
  });
  if (isLoading || data === undefined) return <span>…</span>;
  return <span>{formatUnits(data, 18)} HBR</span>;
}
```

> [!WARN] The page is the easiest thing to attack
> Harbor's contracts can be perfect and Sam can still lose money if the page lies. In February 2025, attackers who had compromised a Safe{Wallet} developer's machine planted malicious JavaScript in Safe's web app; Bybit's signers saw a routine transfer in the interface while their hardware wallets were asked to approve a contract upgrade, and about $1.44–1.5B was stolen. Pin dependencies, serve a strict Content-Security-Policy, build prompts from decoded data — and teach users that the wallet's screen, not the page, is the source of truth ([[opsec]]).

> [!FACT] Front-end tooling, as of September 2026
> - Libraries (npm): viem 2.56.9, with v3 in pre-release; wagmi 3.7.7; ethers 6.17.0. web3.js has had no release since December 2024. Scaffold-ETH 2 (`create-eth`) packages them into a starter.
> - Wallets: Coinbase's passkey smart wallet ships as Base Account (`@base-org/account`); MetaMask's Smart Accounts Kit offers EIP-7702-upgraded accounts. BundleBear counted about 61.2M live EIP-7702 smart accounts across chains.
> - Base: 2-second blocks with 200 ms Flashblocks preconfirmations; a simple transfer costs roughly $0.001.

## @analogy
Think of a hotel concierge desk. The concierge (the page) is friendly, knows the menu and can look anything up in the hotel's directory (the node) — room rates, opening hours, your bill so far — without bothering you. But the concierge cannot charge your card. For that, they slide a form across the desk to you, and you sign it with your own pen (the wallet). You read the form, not the concierge's summary of it.

Some forms move money: "charge 1,250 HBR to room 427 for a season pass, valid for one hour" (a permit), or "transfer 100 HBR to Remi" (a transaction). Others only prove who you are: "I am the guest in room 427, today at 14:13, at this hotel" (Sign-In with Ethereum). The hotel's night manager (the server) checks the signature against the guest register, the date and the form number before handing you a key card (the session). A form with yesterday's number, another hotel's name, or an altered line is refused.

Where it breaks: a real concierge desk is bolted to the floor of the real hotel. On the web, anyone can build a perfect copy of the desk down the street — same logo, same friendly words — and slide you a form that says "charge everything to Mallory". The only reliable defense is to read, every time, what your own pen is about to sign.

## @misconceptions
- **“Connecting a wallet gives the site access to my funds.”** — Connecting only shares the address. Funds move only through transactions or signatures that the wallet shows you and you approve.
- **“Signing a message is always harmless because it isn't a transaction.”** — A Sign-In text is harmless; an EIP-712 Permit is as strong as an approval. The wallet's display, not the page's label, tells you which one you are signing.
- **“A receipt means the payment is final.”** — On Base a receipt is a sequencer's soft confirmation; full finality comes after the batch is posted to Ethereum and finalized, roughly 12.8 minutes of L1 time later.
- **“Balances are fine as JavaScript numbers.”** — Base units exceed \(2^{53}\) at once; use `bigint` and `formatUnits`/`parseUnits`, never floating point.
- **“If the page is hacked, the wallet protects me automatically.”** — The wallet only signs what you approve. A compromised page can ask for a malicious signature with a convincing story; reading the wallet's prompt is the defense.

## @takeaways
- Three parties: the page draws and asks, the wallet (EIP-1193, discovered via EIP-6963) holds keys and signs, the node reads and broadcasts.
- Read with a public client, write with a wallet client; simulate before sending; handle 4001, wrong chain and decoded reverts in words.
- Display \(a = u / 10^{d}\) with `bigint`; treat receipts on Base as soft confirmations and wait for finality (about 12.8 minutes of L1 time) when it matters.
- The permit checkout asks for one exact, short-lived EIP-712 signature; the domain must match the token and the nonce must be current.
- Sign-In with Ethereum (EIP-4361) proves control of an address with an EIP-191 text signature; servers check address, domain, chain, nonce and expiry.

## @quiz
1. Which request can the shop page make without involving Sam's wallet at all?
   - [x] `eth_call` to read Sam's HBR balance from a node
   - [ ] `eth_requestAccounts` to learn Sam's address
   - [ ] `eth_signTypedData_v4` for the season-pass permit
   - [ ] `eth_sendTransaction` to transfer 100 HBR
   > Reads are public: any node answers `eth_call`. Learning the address needs Sam's consent, and every signature or transaction needs the wallet's key and Sam's approval.
2. `wallet_switchEthereumChain` with `0x14a34` returns error 4902. What should the page do?
   - [ ] Retry the same request until it succeeds
   - [ ] Continue on Base mainnet, since the addresses are similar
   - [x] Ask the wallet to add Base Sepolia with `wallet_addEthereumChain`, then switch
   - [ ] Ask Sam to type the private key into the page
   > 4902 means the wallet doesn't know chain 84532. The page supplies the chain's details and asks to add it. Staying on mainnet would talk to a different HBR (`0x81e2…DB18`) — and a page must never ask for a key.
3. A page computes Sam's balance with `Number(units) / 1e18`. What goes wrong?
   - [ ] Nothing, as long as the balance is below 100M HBR
   - [x] Base units exceed \(2^{53}\), so low digits are silently lost and arithmetic drifts
   - [ ] The result is off by a factor of \(10^{12}\)
   - [ ] `Number` cannot represent zero
   > One HBR is \(10^{18}\) units, far beyond the \(2^{53}\) limit of exact floating-point integers. Use `bigint` with `formatUnits`; the \(10^{12}\) error belongs to wrong decimals, not to `Number`.
4. Mallory's page `harbor-cup-rewards.example` asks Sam to sign a SIWE message whose domain line says `harbor.example`. What is the risk if Sam signs?
   - [ ] Mallory can transfer Sam's HBR with it
   - [ ] None, because the domain in the message is the real one
   - [ ] Sam's wallet key is revealed to Mallory
   - [x] Mallory can present the signature to the real shop and log in as Sam before the nonce is used or expires
   > A SIWE signature cannot move tokens, but it is a login credential for the domain it names. That is why wallets compare the message's domain with the requesting page and warn on a mismatch.
5. `waitForTransactionReceipt` returns for Sam's purchase on Base. What does that receipt guarantee?
   - [ ] The transaction is finalized on Ethereum L1
   - [x] The sequencer included it in a Base block — a soft confirmation; L1 finality comes later
   - [ ] Nothing; receipts are only estimates
   - [ ] The transaction can no longer be reorganized under any circumstances
   > On an L2 the receipt reflects the sequencer's block. It becomes final once the batch is on L1 and that L1 block is finalized (about \(2 \times 32 \times 12\) s after posting). For a season pass, soft confirmation is enough.
6. Why does the checkout read `nonces(sam)` from the chain just before asking for the permit signature?
   - [ ] To pay the gas for the permit
   - [ ] Because the wallet refuses to sign without it
   - [x] Because the permit digest includes the current nonce; a stale nonce makes the signature recover a stranger and `permit` revert
   - [ ] To prevent Sam from buying two passes
   > `permit` hashes the nonce stored on-chain. If Sam signed another permit since, a signature over the old nonce is useless. Reading it fresh keeps the signature valid.

## @further
- [EIP-1193: Ethereum Provider JavaScript API](https://eips.ethereum.org/EIPS/eip-1193) — `request`, events and error codes.
- [EIP-6963: Multi Injected Provider Discovery](https://eips.ethereum.org/EIPS/eip-6963) — how pages find every installed wallet.
- [EIP-4361: Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361) — the message format and the checks a server must make.
- [viem documentation](https://viem.sh/) — public and wallet clients, contract reads and writes, typed data and SIWE utilities.
- [EIP-712: Typed structured data hashing and signing](https://eips.ethereum.org/EIPS/eip-712) — what the wallet shows for the permit checkout.

## @next
The shop sells passes, but the things players really want to own in Harbor are boats — each one different, each with a name, a picture and a history. A balance table can't express "this boat, not that one". [[nft-standards]] introduces ERC-721, where every token has its own id and its own owner.
