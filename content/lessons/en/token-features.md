---
id: token-features
prereqs: build-erc20, staying-safe, solidity-advanced
demo: token-features
---

# Token Features: Permit, Mint Roles & Fee-on-Transfer Traps

## @hook
Sam can pay the Harbor shop without sending a single transaction: one signature does it, and the shop pays the gas. The same kind of signature was behind more than half of the large wallet drains in 2024. HBR v2 adds permits, votes and a capped mint role — and this lesson is about telling the features that serve holders from the ones that trap them.

## @bridge
[[build-erc20]] produced a bare HBR: fixed supply, five standard functions, nothing else. [[staying-safe]] showed Mallory's permit phishing from the victim's chair; here we sit in the contract's chair and see exactly what a permit authorizes. The code leans on the inheritance rules from [[solidity-advanced]]. The lesson builds Idea ③ — ownership: every feature is a power someone holds over holders' balances — and Idea ④ — incentives: fees, taxes and votes are where money and attackers go. What comes out is the HBR that [[deploy-token]] ships and [[daos]] later governs with.

## @intuition
Recall how the shop got paid in [[erc20]]: Sam first sent an `approve` transaction, then a second transaction to buy. Two transactions, both paid in ETH. For a new player who just received HBR from an airdrop and owns no ETH at all, that is a wall.

A **permit** (EIP-2612) removes the first transaction. Instead of *sending* `approve`, Sam *signs* a short, structured message: "the shop may move 1,250 HBR from my balance; this is my permit number 0; it expires at 15:13 UTC". Signing is free and happens entirely in the wallet. Anyone can then hand that signature to HBR's `permit` function, which checks it and writes the allowance, exactly as if Sam had called `approve`. The shop's server does it, in the same transaction that takes the payment, and pays the gas.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Permit flow: Sam signs off-chain, the shop's relayer submits one transaction that calls permit and transferFrom">
<defs><marker id="token-features-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="120" height="38" rx="8" class="fx-hl"/><text x="70" y="34" text-anchor="middle" class="fx-t-b">Sam's wallet</text>
<rect x="170" y="10" width="120" height="38" rx="8" class="fx-box2"/><text x="230" y="34" text-anchor="middle" class="fx-t-b">shop server</text>
<rect x="340" y="10" width="120" height="38" rx="8" class="fx-box"/><text x="400" y="34" text-anchor="middle" class="fx-t-b">HarborShop</text>
<rect x="530" y="10" width="120" height="38" rx="8" class="fx-btc"/><text x="590" y="34" text-anchor="middle" class="fx-t-b">HBR contract</text>
<line x1="70" y1="48" x2="70" y2="244" class="fx-line-muted fx-dash"/><line x1="230" y1="48" x2="230" y2="292" class="fx-line-muted fx-dash"/><line x1="400" y1="48" x2="400" y2="292" class="fx-line-muted fx-dash"/><line x1="590" y1="48" x2="590" y2="292" class="fx-line-muted fx-dash"/>
<path d="M70,70 h34 v18 h-31" fill="none" class="fx-line-hl" marker-end="url(#token-features-ah)"/><text x="112" y="76" class="fx-t-hl">① sign Permit</text><text x="112" y="92" class="fx-t-sm">off-chain, free</text>
<line x1="70" y1="126" x2="227" y2="126" class="fx-line fx-dash" marker-end="url(#token-features-ah)"/><text x="150" y="118" text-anchor="middle" class="fx-t-sm">② 65-byte signature</text>
<line x1="230" y1="166" x2="397" y2="166" class="fx-line-btc" marker-end="url(#token-features-ah)"/><text x="315" y="158" text-anchor="middle" class="fx-t-btc">③ tx: buyWithPermit</text><text x="315" y="182" text-anchor="middle" class="fx-t-sm">server pays the gas</text>
<line x1="400" y1="212" x2="587" y2="212" class="fx-line" marker-end="url(#token-features-ah)"/><text x="495" y="204" text-anchor="middle" class="fx-t">④ permit(Sam, shop, 1,250 …)</text><text x="495" y="228" text-anchor="middle" class="fx-t-sm">signer = Sam ✓ · nonce 0 → 1</text>
<line x1="400" y1="262" x2="587" y2="262" class="fx-line-ok" marker-end="url(#token-features-ah)"/><text x="495" y="254" text-anchor="middle" class="fx-t-ok">⑤ transferFrom(Sam, …, 1,250)</text>
<text x="70" y="262" text-anchor="middle" class="fx-t-sm">Sam: 0 tx</text><text x="70" y="278" text-anchor="middle" class="fx-t-sm">0 gas</text>
</svg>
<figcaption>Figure 1 · One permit purchase. The only thing Sam does is step ①, inside the wallet. The money moves in step ⑤, inside a transaction someone else sent — which is safe only because the signature fixes the spender (the shop), the amount and the expiry.</figcaption>
</figure>

Read that caption again, because it is the whole lesson in one sentence: **a signature is a transaction you have not sent yet.** Whoever holds it can send it. If the message says "spender: the shop, 1,250 HBR", that is harmless. If it says "spender: Mallory, unlimited, never expires", it is a signed blank check.

> [!REMI] Mallory's "Harbor Cup reward"
> A fake page announces rewards for Harbor Cup players and asks Sam to "verify ownership" with a signature. Sam's wallet shows a Permit request for **Harbor (HBR)** on Base (chain 8453, mainnet HBR `0x81e2…DB18`), spender `0x1C95…35af`, amount **unlimited**, deadline **never** — a digest that begins `0xc0a4f125…`. Sam does not recognize the spender and rejects it. Had Sam signed, Mallory would call `permit` and then `transferFrom` and take all 2,500 of Sam's HBR, and Sam would never have sent a transaction to lose them.

Permits are one of four features HBR v2 adds. The others are **roles and a cap** (who may create new tokens, and how many at most), **burning** (holders can destroy their own tokens) and **votes** (the token remembers who could vote at every block, for the DAO in [[daos]]). Other tokens add features HBR refuses: transfer taxes, balances that change by themselves, blocklists, upgradeable code. Each is a power that someone holds over everyone else's balance, and the question to ask of any token is the same: **who can do what to my balance, and what stops them?**

> [!THINK] Sam signs a permit for the shop (1,250 HBR, expiring in one hour) but closes the tab before paying. Is anything at risk?
> Predict before you open the answer.
> ---
> A little, and only toward the shop. Until the deadline passes, or until Sam uses nonce 0 for something else, anyone who has the signature can submit it — but it can only ever set the *shop's* allowance to 1,250 HBR, and only the shop can then pull. Mallory gains nothing by submitting it. The danger in permits is never the mechanism; it is signing one whose spender you do not trust.

We'll take it in six parts:

- ① Permit (EIP-2612), byte by byte
- ② Permit2 and the phishing economy
- ③ Roles, cap, burn and votes: HarborToken v2
- ④ Fee-on-transfer, rebasing, blocklists — and honeypots
- ⑤ Upgradeable tokens and admin keys
- ⑥ State of play (September 2026)

## @mechanics

### ① Permit (EIP-2612), byte by byte

A permit-enabled token adds three functions to ERC-20: `permit(owner, spender, value, deadline, v, r, s)` (selector `0xd505accf`), `nonces(owner)` and `DOMAIN_SEPARATOR()`. OpenZeppelin's implementation is short enough to read whole:

```solidity
// fragment: OpenZeppelin v5 ERC20Permit.permit, lightly trimmed
function permit(address owner, address spender, uint256 value,
    uint256 deadline, uint8 v, bytes32 r, bytes32 s) public virtual
{
    if (block.timestamp > deadline)
        revert ERC2612ExpiredSignature(deadline);
    bytes32 structHash = keccak256(abi.encode(PERMIT_TYPEHASH,
        owner, spender, value, _useNonce(owner), deadline));
    bytes32 hash = _hashTypedDataV4(structHash);
    address signer = ECDSA.recover(hash, v, r, s);
    if (signer != owner) revert ERC2612InvalidSigner(signer, owner);
    _approve(owner, spender, value);
}
```

The message Sam signs is EIP-712 typed data, hashed in two layers:

$$
\begin{aligned}
\text{hashStruct} = \text{keccak256}\big(&\text{typeHash} \,\|\, \text{owner} \,\|\, \text{spender} \\
&\|\, \text{value} \,\|\, \text{nonce} \,\|\, \text{deadline}\big)
\end{aligned}
$$

where each field is ABI-encoded to 32 bytes, \(\|\) joins them, and typeHash is the Keccak-256 of the type string `Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)`, which is `0x6e71edae…5d6126c9`. The digest that is actually signed binds that struct to one token on one chain:

$$
\text{digest} = \text{keccak256}\big(\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \,\|\, \text{hashStruct}\big)
$$

where `0x19 0x01` is the EIP-712 prefix (chosen so the signed bytes can never be mistaken for an RLP-encoded transaction) and the domain separator hashes the token's name, version, chain id and address.

> [!EXAMPLE] Sam's permit for the shop, computed
> Domain: name "Harbor", version "1", chain id 84532 (Base Sepolia), verifying contract `0x4D68…Fc53` → domain separator `0x398a2644…28fe8b40`. Message: owner Sam `0x427a…9081`, spender the shop `0x5778…87A5`, value \(1{,}250 \times 10^{18}\), nonce 0, deadline 1,790,003,600 (Sept 21, 2026, 15:13:20 UTC, one hour after the example clock) → struct hash `0x25b98ec9…f05c4827` → digest `0x793816a6…914756a3`. Signed with Sam's teaching key (public, never fund it): \(r\) = `0xd1abbc0e…8f6b7216`, \(s\) = `0x79cf5f91…96e14d6b`, \(v = 27\). Submitted to HarborToken v2 running in the course EVM, the permit recovers Sam, moves the nonce from 0 to 1, sets the allowance and costs 74,826 gas — paid by whoever submits it.

Four fields make the signature single-purpose. The **nonce** makes it single-use: after the first submission `nonces(Sam)` is 1, so a second submission hashes a different digest, ECDSA recovery yields some unrelated address (`0x3060…3773` in the example) and the call reverts with `ERC2612InvalidSigner(0x3060…3773, Sam)`. The **deadline** makes it expire (`ERC2612ExpiredSignature`). The **chain id** and **verifying contract** in the domain stop it from being replayed on HBR's mainnet copy at `0x81e2…DB18` (chain 8453), whose domain separator is `0x9cea4ec6…94a6d590` — a completely different digest. And every field is inside the hash, so changing the value from 1,250 to 2,500 HBR also recovers a stranger (`0xA0f4…BaE1` against the unused nonce 0). The demo below lets you try each attack.

One practical wrinkle: permits can be front-run. If Mallory copies Sam's signature from a pending transaction and submits `permit` first, the shop's own `permit` call reverts (the nonce is used) and would take the whole purchase down with it. The allowance is set either way, so contracts wrap the call:

```solidity
// fragment: HarborShop takes payment with one permit signature
function buyWithPermit(address buyer, uint256 deadline,
    uint8 v, bytes32 r, bytes32 s) external
{
    // Someone may have submitted this permit already: that is fine,
    // the allowance exists either way.
    try hbr.permit(buyer, address(this), PRICE, deadline, v, r, s)
    {} catch {}
    hbr.transferFrom(buyer, treasury, PRICE);   // needs the allowance
    hasPass[buyer] = true;
    emit PassBought(buyer);
}
```

### ② Permit2 and the phishing economy

EIP-2612 only works for tokens that implement it. USDC does; USDT on Ethereum and many older tokens do not. Uniswap's **Permit2** (2022) generalizes the idea: you approve the Permit2 contract once per token (usually for an unlimited amount), and from then on any app that integrates Permit2 can move that token with your signature. It has two modes: *SignatureTransfer*, a one-time transfer signed for a specific amount with a nonce that can be used once, and *AllowanceTransfer*, a signed allowance with its own amount and expiry. It is convenient — and it means one signature can now move tokens that never had permits at all, including several tokens in one signed batch.

That convenience is why signatures became the favorite tool of wallet drainers. Scam Sniffer's 2024 report counted $494M drained from 332,000 addresses, and among the large cases **Permit signatures accounted for 56.7%**; its 2025 report counted $83.85M (−83%), with the largest single loss, $6.5M, again through a Permit. The drop came mostly from better wallets and awareness, not from any change in the mechanism.

> [!WARN] A signature is a transaction you haven't sent
> Before signing any Permit or Permit2 message, read four fields: the **token and chain** (domain), the **spender**, the **amount** and the **deadline**. An unknown spender, an unlimited amount and a deadline years away together mean "you are handing over your balance". There is no "cancel" button for a signed permit: to kill one before it is used, consume its nonce first (for example, submit a permit of 0 to yourself) or move the funds.

The exposure of a signed permit is the same as that of an approval ([[erc20]]): \(\min(A, \mathrm{bal}) \times P\). Mallory's unlimited permit exposes all of Sam's 2,500 HBR; a permit to the shop for 1,250 HBR can never cost more than 1,250 HBR, and only to the shop.

### ③ Roles, cap, burn and votes: HarborToken v2

Here is the whole v2 contract. It compiles with solc 0.8.37 and OpenZeppelin 5.6.1:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {ERC20Capped, ERC20} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Capped.sol";
import {ERC20Permit, Nonces} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {ERC20Votes} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import {AccessControl} from
  "@openzeppelin/contracts/access/AccessControl.sol";

/// @title HarborToken v2: permit, votes and a capped mint role
contract HarborToken is
    ERC20, ERC20Capped, ERC20Permit, ERC20Votes, AccessControl
{
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    constructor(address admin, address holder)
        ERC20("Harbor", "HBR")
        ERC20Capped(100_000_000e18)
        ERC20Permit("Harbor")
    {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _mint(holder, 100_000_000e18);
    }
    /// @notice Mint new HBR; reverts above the 100M cap.
    function mint(address to, uint256 v)
        external onlyRole(MINTER_ROLE) { _mint(to, v); }

    /// @notice Burn your own HBR (frees room under the cap).
    function burn(uint256 v) external { _burn(msg.sender, v); }

    function _update(address from, address to, uint256 v) internal
        override(ERC20, ERC20Capped, ERC20Votes)
    { super._update(from, to, v); }

    function nonces(address o) public view
        override(ERC20Permit, Nonces) returns (uint256)
    { return super.nonces(o); }
}
```

**Roles.** `AccessControl` replaces a single owner with named roles. A role is a `bytes32`; `MINTER_ROLE` is \(\text{keccak256}(\text{"MINTER\_ROLE"})\) = `0x9f2df0fe…1c8956a6`. The special `DEFAULT_ADMIN_ROLE` (32 zero bytes) may grant and revoke every role. A call from an address without the role reverts with `AccessControlUnauthorizedAccount(account, role)`, selector `0xe2517d3f`. The constructor gives the admin role to `admin` and nothing else to anyone.

**Cap.** `ERC20Capped` checks every mint after it happens:

$$
\text{mint}(v) \text{ succeeds only if } S + v \le S_{\max} = 10^{26}
$$

where \(S\) is `totalSupply()` before the mint and \(v\) the amount. Because the constructor mints all \(10^{26}\) at once, `mint` is dormant: in the course EVM, granting the role to Remi and minting a single base unit reverts with `ERC20ExceededCap(100000000000000000000000001, 100000000000000000000000000)`. Only after holders **burn** tokens is there room: burn 1,000 HBR (47,245 gas) and a minter can mint 1,000 again (50,350 gas), never more. Harbor grants `MINTER_ROLE` to nobody. Whoever holds the admin role could grant it later — say, to a burn-and-mint bridge ([[bridges]]) — and the cap would still guarantee "100,000,000 HBR at most" on this chain; Harbor's final launch plan goes further and has the Safe renounce the admin role at launch, fixing the supply for good ([[capstone]]).

**Votes.** `ERC20Votes` keeps checkpoints: a history of voting power per account, written whenever balances or delegations change. Power counts only after an account **delegates** — to itself or to someone else:

$$
\text{votes}_d(t) = \sum_{a \,:\, \text{delegate}(a) = d} \mathrm{bal}_a(t)
$$

where \(d\) is a delegate, \(a\) ranges over accounts that chose \(d\), and \(t\) is a point in time on the token's clock. HBR keeps OpenZeppelin's default ERC-6372 clock, **block numbers**, which is why Harbor's Governor measures its 1-day voting delay as 43,200 Base blocks ([[daos]]). After Remi sends Sam 2,500 HBR and Sam calls `delegate(Sam)` (95,688 gas), `getVotes(Sam)` is 2,500 HBR — while Remi, holding 99,997,500 HBR but never having delegated, has zero votes. Because the Governor reads power at a *past* block, borrowed tokens cannot vote in the block they were borrowed ([[governance]]).

**The price.** Each transfer now updates vote bookkeeping too: a first transfer to a new holder costs 56,420 gas instead of 51,625 for plain OpenZeppelin (+4,795), and the runtime code grows to 8,632 bytes.

**The two overrides.** Three parents implement `_update`, so Solidity forces you to name them and C3 linearization decides the order `super` walks ([[solidity-advanced]]): the cap check and the vote bookkeeping both run around OpenZeppelin's core balance update. `nonces` exists in both `ERC20Permit` and `Nonces`; the override confirms they are one counter. That has a consequence worth knowing: `delegateBySig` (signed delegation) and `permit` consume the **same** nonce sequence.

Harbor's settings, stated plainly:

| Power | In HBR v2? | Held by | What it could do to holders |
|---|---|---|---|
| Grant/revoke roles | yes | Base Sepolia: Remi, who rehearses handing it to the Safe; mainnet: Harbor's 3-of-5 Safe from the constructor on ([[deploy-token]]) | grant `MINTER_ROLE` — bounded by the cap |
| Mint | yes, capped | nobody | re-mint burned HBR, never above \(10^{26}\) |
| Burn | yes | each holder, own tokens only | nothing to others |
| Pause, blocklist, fee | no | — | — |
| Upgrade code | no (not a proxy) | — | — |

### ④ Fee-on-transfer, rebasing, blocklists — and honeypots

A **fee-on-transfer** token keeps a fraction \(t\) of every transfer. The receiver gets

$$
r = a\,(1 - t), \qquad \text{gap} = a - r = a\,t
$$

where \(a\) is the `value` in the call and \(r\) what actually arrives. Any contract that credits \(a\) instead of measuring \(r\) is short by \(a\,t\) per deposit. With \(t = 5\%\), a vault that takes 100 deposits of 1,000 tokens credits 100,000 but holds \(100 \times 950 = 95{,}000\): the last five withdrawers find nothing left. Uniswap v2 survives these tokens only because its pair contract reads balances rather than trusting amounts, and its router needs special "supporting fee-on-transfer" swap functions; many other protocols simply refuse such tokens. Move the sliders:

::demo[token-features-fot]

**Rebasing** tokens change balances without transfers. Lido's stETH updates every holder's balance with each oracle report; since that breaks bridges and many DeFi contracts, Lido offers wstETH, a non-rebasing wrapper whose balance is a share of the pool ([[restaking]]).

**Blocklists** let an issuer freeze addresses. USDC and USDT can; the TRON–Tether–TRM "T3 Financial Crime Unit" reported more than $450M frozen by May 2026. The case for: stolen funds and sanctioned actors can be stopped, and regulated issuers must be able to comply. The case against: every holder carries the issuer's discretion, and a freeze is a censorship tool too ([[stablecoins]]). For a stablecoin it is part of the product; in a game token it would be an unexplained power.

Scam tokens use the same hooks to trap buyers. The pattern is always a number or a list that the owner can change at any time, wired into the transfer path:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Honeypot anatomy: buys from the pool succeed, sells to the pool revert unless the seller is the owner">
<defs><marker id="token-features-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="70" width="150" height="80" rx="10" class="fx-box2"/><text x="95" y="104" text-anchor="middle" class="fx-t-b">pool (pair)</text><text x="95" y="122" text-anchor="middle" class="fx-t-sm">token / USDC</text>
<rect x="510" y="70" width="150" height="80" rx="10" class="fx-hl"/><text x="585" y="104" text-anchor="middle" class="fx-t-b">buyer</text><text x="585" y="122" text-anchor="middle" class="fx-t-sm">e.g. Sam</text>
<line x1="170" y1="84" x2="508" y2="84" class="fx-line-ok" marker-end="url(#token-features-ah2)"/><text x="340" y="76" text-anchor="middle" class="fx-t-ok">buy: transfer from = pair ✓</text>
<line x1="510" y1="136" x2="172" y2="136" class="fx-line-bad fx-dash" marker-end="url(#token-features-ah2)"/><text x="340" y="154" text-anchor="middle" class="fx-t-bad">sell: transfer to = pair ✗ reverts</text>
<rect x="190" y="172" width="300" height="46" rx="8" class="fx-area-bad"/><text x="340" y="191" text-anchor="middle" class="fx-mono">if (to == pair &amp;&amp; from != owner())</text><text x="340" y="208" text-anchor="middle" class="fx-mono">    revert();</text>
<rect x="190" y="14" width="300" height="40" rx="8" class="fx-box"/><text x="340" y="31" text-anchor="middle" class="fx-t-sm">the owner is exempt: sells into the pool</text><text x="340" y="46" text-anchor="middle" class="fx-t-sm">and takes the buyers' USDC</text>
</svg>
<figcaption>Figure 2 · A honeypot in one line. The chart only ever goes up, because nobody except the owner can sell; the owner eventually sells into the pool and leaves with the buyers' money. The same shape hides behind "anti-bot" lists, adjustable taxes and max-transaction switches.</figcaption>
</figure>

The red flags, in the order they usually appear: a mint function without a cap; taxes the owner can raise without a hard upper bound (up to 100% on sells); a blocklist or "bot list" the owner fills at will; a maximum transaction size the owner can set to 0; a trading switch that only the owner can turn on; a transfer rule that treats the pool differently; and an upgradeable proxy, which can add any of these later. "Ownership renounced" proves little if another role, a proxy admin or a hard-coded address keeps the same powers. Try to spot them:

::demo[token-features-honeypot]

### ⑤ Upgradeable tokens and admin keys

A token behind a proxy ([[deploy-upgrade]]) can gain any of the features above tomorrow: whoever controls the upgrade can replace `transfer` itself. USDC is such a proxy, run by a regulated issuer that discloses it; many scam tokens are too, without saying so. For every token, the real list of powers is the union of its roles, its owner functions and its upgrade path — and each power is exactly as safe as the key that holds it.

That is why HBR v2 is not upgradeable and why its one strong power, `DEFAULT_ADMIN_ROLE`, must not stay on Remi's laptop. The plan has two parts ([[deploy-token]]). On Base Sepolia Remi deploys with Remi as admin and rehearses the handover: grant the role to the multisig, check it, renounce it from Remi's key. On mainnet there is nothing to hand over: the constructor's `admin` argument is Harbor's Safe, so the role never touches the laptop, and the Safe's actions pass through a timelock so holders get warning before any grant ([[opsec]]). OpenZeppelin also offers `AccessControlDefaultAdminRules`, which makes admin transfers a two-step process with a built-in delay — useful when a single mistaken transfer would be fatal.

### ⑥ State of play (September 2026)

> [!FACT] Token features, as of September 2026
> - Signature phishing: Scam Sniffer reported $494M drained in 2024 (332,000 addresses; Permit signatures 56.7% of large cases) and $83.85M in 2025 (106,106 victims, −83%), largest loss $6.5M via Permit. After Pectra, malicious EIP-7702 "batch" signatures appeared as a new vector ([[account-abstraction]]).
> - USDC implements EIP-2612 (on Base mainnet its domain is "USD Coin", version "2"); USDT on Ethereum does not, hence Permit2's role.
> - OpenZeppelin Contracts 5.x (5.6.1 on npm, 5.7.0 on GitHub) ships `ERC20Permit`, `ERC20Votes`, `ERC20Capped`, `ERC20Burnable`, `ERC20Pausable` and, since 5.4, a draft `ERC20Bridgeable` implementing ERC-7802 for burn-and-mint bridges.
> - Freezes are active policy: the T3 Financial Crime Unit reported more than $450M frozen by May 2026.

The direction of travel is clear. Wallets increasingly decode typed data and simulate its effect before you sign; smart accounts can batch "approve exactly this much, then pay" into one step, which weakens the case for unlimited approvals ([[account-abstraction]]). None of it changes the core rule: a token feature is a power, and a signature is a transaction you have not sent yet.

## @analogy
Think of HBR as a company's share register kept by a meticulous clerk. A **permit** is a signed share-transfer form that authorizes one named buyer to collect a fixed number of shares before a date. You can mail the form; anyone can bring it to the clerk; the clerk checks the signature, stamps the form's serial number as used and records the authorization. Mallory's version is the same form with the buyer's line reading "Mallory", the number reading "all" and the date left blank.

**Roles and the cap** are the company's charter. The charter authorizes a maximum share capital (the cap); the board can issue new shares only up to that maximum, and only after old ones are canceled (burned). The **votes** work like a record date: what counts is who held shares — and had registered their proxy — at the moment the meeting was called, not who borrowed shares that morning. **Fee-on-transfer, blocklists and honeypots** are the dodgy clauses buried in some other companies' charters: a fee on every sale, a list of shareholders who may not sell, a rule that only the founder may sell to the market.

The analogy breaks where it matters. A real registrar can refuse an obviously forged or fraudulent form, and a court can reverse a transfer; HBR's clerk is code that executes any correctly signed form instantly and permanently. And a real charter change needs a shareholder vote and a filing; an upgradeable token's rules can change with one key.

## @misconceptions
- **“Signing a permit is harmless because it isn't a transaction.”** — A permit authorizes a spender just like `approve`. Anyone holding the signature can submit it until it expires or its nonce is used.
- **“With permit, nobody pays gas.”** — Someone always pays: the relayer or contract that submits it (about 74,826 gas for HBR's permit). The signer just doesn't.
- **“A capped token can never mint.”** — The cap limits `totalSupply`. When tokens are burned, a minter can mint again up to the cap; HBR's cap guarantees "at most 100,000,000", not "never minted again".
- **“Holding HBR means I can vote.”** — With `ERC20Votes`, power counts only after you delegate, to yourself or someone else. Undelegated balances have zero votes.
- **“Ownership renounced means the token is safe.”** — Other roles, a proxy admin or hard-coded addresses can keep the same powers. Check every privileged path, not just `owner()`.
- **“A transfer tax only affects the person paying it.”** — Contracts that credit the `value` argument end up insolvent by \(a\,t\) per deposit; the last users to withdraw pay for it.

## @takeaways
- EIP-2612 permit turns `approve` into a signature over (owner, spender, value, nonce, deadline) bound to one token on one chain; anyone can submit it, only once, before the deadline.
- A signature is a transaction you haven't sent: read the spender, amount and deadline; Permit signatures dominated large drains in 2024.
- HBR v2 = ERC20 + ERC20Capped + ERC20Permit + ERC20Votes + AccessControl: minting is bounded by \(S + v \le 10^{26}\), votes need delegation, and the clock is block numbers.
- Fee-on-transfer tokens deliver \(a(1-t)\); code must measure balances, not trust amounts. Rebasing and blocklists break assumptions too.
- Every feature is a power: list who holds each one (roles, owner functions, upgrade keys) before trusting a token.

## @quiz
1. Mallory holds Sam's valid permit signature: spender Mallory, value unlimited, deadline far in the future. What can still stop Mallory?
   - [ ] Nothing at all; the signature can be used forever and by anyone
   - [ ] The HBR contract, which rejects unlimited permits
   - [x] Sam consuming that nonce first (for example with a permit of 0 to Sam) or moving the HBR away before Mallory submits
   - [ ] Sam calling `approve(Mallory, 0)`, which cancels the signed message
   > The permit is valid only for Sam's current nonce. Using that nonce for any other permit makes Mallory's digest recover a stranger. `approve(Mallory, 0)` doesn't touch the nonce: Mallory can still submit the permit afterwards and set the allowance back to unlimited.
2. The shop's relayer submits Sam's permit successfully, then submits the same signature again. What happens the second time?
   - [ ] It succeeds and sets the same allowance again
   - [x] It reverts with `ERC2612InvalidSigner`, because the nonce is now 1 and the digest recovers a different address
   - [ ] It reverts with `ERC2612ExpiredSignature`
   - [ ] It doubles the allowance to 2,500 HBR
   > `permit` hashes the *current* nonce into the digest. After the first use the nonce is 1, so the same \((r, s, v)\) recovers an unrelated address (`0x3060…3773`) and the check `signer == owner` fails.
3. HBR v2's total supply equals its cap. Suppose the admin grants `MINTER_ROLE` to a bridge, which then calls `mint(x, 1)`. What happens?
   - [ ] The mint succeeds, because the bridge holds the role
   - [ ] The mint succeeds and the cap rises to fit
   - [ ] It reverts with `AccessControlUnauthorizedAccount`
   - [x] It reverts with `ERC20ExceededCap`, unless holders have burned tokens first
   > The role check passes, but `ERC20Capped` rejects any mint that would push `totalSupply` above \(10^{26}\). Only burned tokens create headroom.
4. Sam holds 2,500 HBR and has never called `delegate`. The Governor takes its snapshot. How many votes does Sam have?
   - [ ] 2,500 HBR
   - [x] 0
   - [ ] 2,500 HBR if Sam's balance didn't change for a day
   - [ ] Whatever Sam holds when casting the vote
   > `ERC20Votes` counts only delegated balances, read at the proposal's snapshot block. Sam must delegate — to Sam or to someone else — before the snapshot.
5. A lending vault credits deposits using the `value` argument. A token keeps 5% of every transfer. After 100 deposits of 1,000 tokens, what is the vault's position?
   - [ ] Fine: the fee is paid by the depositors
   - [ ] 5% richer, because it keeps the fee
   - [x] Short by 5,000 tokens: it credited 100,000 but holds 95,000
   - [ ] Short by 50 tokens
   > Each deposit delivers \(r = 1{,}000 \times 0.95 = 950\) but is credited 1,000. The gap is \(n\,a\,t = 100 \times 1{,}000 \times 0.05 = 5{,}000\). Measuring the balance before and after each transfer avoids it.
6. Which line in a token's `_update` is the classic honeypot?
   - [ ] `super._update(from, to, v);`
   - [ ] `if (from == address(0)) totalMinted += v;`
   - [ ] `emit Transfer(from, to, v);`
   - [x] `if (to == pair && from != owner()) revert();`
   > Buys come *from* the pool and pass; sells go *to* the pool and revert for everyone except the owner, who can eventually sell into the pool and take the buyers' money.

## @further
- [EIP-2612: Permit extension for EIP-20 signed approvals](https://eips.ethereum.org/EIPS/eip-2612) — the permit function, the typed-data format and its security notes.
- [EIP-712: Typed structured data hashing and signing](https://eips.ethereum.org/EIPS/eip-712) — domain separators and `hashStruct`, used by permits, Permit2 and SIWE-style logins.
- [OpenZeppelin Contracts 5.x: ERC-20 extensions and access control](https://docs.openzeppelin.com/contracts/5.x/erc20) — `ERC20Permit`, `ERC20Votes`, `ERC20Capped` and `AccessControl` as used in HBR v2.
- [Scam Sniffer 2025 phishing report](https://drops.scamsniffer.io/scam-sniffer-2025-crypto-phishing-losses-fall-83-to-84-million/) — losses by signature type, including Permit and EIP-7702 batches.
- [ERC-7802: Crosschain token interface](https://eips.ethereum.org/EIPS/eip-7802) — the burn-and-mint bridge standard behind OpenZeppelin's draft `ERC20Bridgeable`.

## @next
HBR v2 compiles, passes its tests and has a clear list of powers. Now it has to exist somewhere other than a laptop. [[deploy-token]] ships it to Base Sepolia at an address known in advance, proves on an explorer which source code sits there, and rehearses handing the admin key to a multisig — before a single real dollar is involved.
