---
id: erc20
prereqs: abi-calldata, events-logs, solidity-basics
demo: erc20
---

# ERC-20: What a Token Really Is

## @hook
Sam "holds" 75 USDC and will soon hold 2,500 HBR. Neither sits in Sam's wallet. Each is one number in one row of a table inside one contract — and ERC-20 is the short list of functions and events every such table agrees to speak, which is why any wallet, exchange or pool can handle a token it has never seen before.

## @bridge
[[abi-calldata]] took Sam's 25 USDC payment apart into 68 bytes of calldata, and [[events-logs]] showed the `Transfer` log it left in the receipt. This lesson opens the contract those bytes were sent to. It builds Idea ① — state: a token is nothing but state inside a contract — and Idea ③ — ownership: the contract's rules decide who may move which balance. It sets up [[build-erc20]], where Remi writes HBR line by line.

## @intuition
Start with the payment you already know. When Sam paid Remi 25 USDC on Base, Sam's wallet did not push any coins anywhere. It sent one transaction to one address, the USDC contract `0x8335…2913`, asking it to run `transfer(Remi, 25000000)`. Inside that contract lives a table with one row per address:

| Address | Before (base units) | After (base units) |
|---|---|---|
| Sam `0x427a…9081` | 100,000,000 | 75,000,000 |
| Remi `0xF4Fc…0fd8` | 0 | 25,000,000 |

The contract checked who was asking (`msg.sender`, which Sam's signature proved), checked that Sam's row held at least 25,000,000, subtracted it from Sam's row, added it to Remi's row and wrote one log line. That is the entire "payment". **A token is a table inside a contract, and a transfer is two edits to that table.**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Wallets hold keys; the USDC contract holds the balance table; HBR will be another contract with the same shape">
<defs><marker id="erc20-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="36" width="140" height="44" rx="8" class="fx-hl"/><text x="86" y="55" text-anchor="middle" class="fx-t-b">Sam</text><text x="86" y="71" text-anchor="middle" class="fx-t-sm">a key, no coins</text>
<rect x="16" y="110" width="140" height="44" rx="8" class="fx-hl"/><text x="86" y="129" text-anchor="middle" class="fx-t-b">Remi</text><text x="86" y="145" text-anchor="middle" class="fx-t-sm">a key, no coins</text>
<rect x="16" y="184" width="140" height="44" rx="8" class="fx-box2"/><text x="86" y="203" text-anchor="middle" class="fx-t-b">Mallory</text><text x="86" y="219" text-anchor="middle" class="fx-t-sm">a key, no coins</text>
<rect x="270" y="16" width="230" height="220" rx="10" class="fx-box"/><text x="385" y="38" text-anchor="middle" class="fx-t-b">USDC contract</text><text x="385" y="54" text-anchor="middle" class="fx-t-sm">0x8335…2913 on Base</text>
<text x="282" y="78" class="fx-t-sm">balanceOf: address → base units</text>
<rect x="282" y="88" width="206" height="30" rx="4" class="fx-area-bad"/><text x="292" y="107" class="fx-t">Sam</text><text x="478" y="107" text-anchor="end" class="fx-mono">75,000,000</text>
<rect x="282" y="124" width="206" height="30" rx="4" class="fx-area-ok"/><text x="292" y="143" class="fx-t">Remi</text><text x="478" y="143" text-anchor="end" class="fx-mono">25,000,000</text>
<rect x="282" y="160" width="206" height="30" rx="4" class="fx-box2"/><text x="292" y="179" class="fx-t">every other holder</text><text x="478" y="179" text-anchor="end" class="fx-mono">…</text>
<text x="385" y="218" text-anchor="middle" class="fx-t-sm">sum of all rows = totalSupply</text>
<line x1="156" y1="58" x2="268" y2="58" class="fx-line-hl" marker-end="url(#erc20-ah)"/><text x="212" y="50" text-anchor="middle" class="fx-t-hl">signed tx</text><text x="212" y="74" text-anchor="middle" class="fx-t-sm">transfer(Remi, …)</text>
<line x1="156" y1="132" x2="268" y2="132" class="fx-line fx-dash" marker-end="url(#erc20-ah)"/><text x="212" y="124" text-anchor="middle" class="fx-t-sm">read: balanceOf</text><text x="212" y="148" text-anchor="middle" class="fx-t-sm">(free, no tx)</text>
<rect x="508" y="16" width="164" height="220" rx="10" class="fx-box"/><text x="590" y="38" text-anchor="middle" class="fx-t-b">HBR contract</text><text x="590" y="54" text-anchor="middle" class="fx-t-sm">planned, same shape</text>
<rect x="516" y="88" width="148" height="30" rx="4" class="fx-area-hl"/><text x="522" y="107" class="fx-t">Remi</text><text x="658" y="107" text-anchor="end" class="fx-mono">100,000,000</text>
<rect x="516" y="124" width="148" height="30" rx="4" class="fx-box2"/><text x="522" y="143" class="fx-t">others</text><text x="658" y="143" text-anchor="end" class="fx-mono">0</text>
<text x="590" y="218" text-anchor="middle" class="fx-t-sm">sum = 100,000,000 HBR</text>
</svg>
<figcaption>Figure 1 · Where tokens live. Wallets hold only keys. Each token contract keeps its own table; Sam's payment edited two rows of the USDC table (red went down, green went up). A wallet "shows" a balance by asking the contract, which costs nothing. HBR will be one more contract with the same shape.</figcaption>
</figure>

Why is it called a *standard*? ERC-20 ("Ethereum Request for Comments 20", proposed in 2015) is not a piece of software. It is a list of function names, argument types and events that a token contract promises to have — the shape of a plug. Because thousands of tokens share that plug, one wallet screen can show all of them, one exchange contract can list any of them, and a Uniswap pool written years before HBR existed will trade HBR on day one without a single change.

The table does three jobs:

- **Balances.** `balanceOf(address)` reads a row; `totalSupply()` tells you how much exists in total.
- **Transfers.** `transfer(to, value)` moves value out of *the caller's own* row. Nobody can call it on your behalf, because the contract uses `msg.sender` as the "from" row.
- **Allowances.** `approve(spender, value)` writes a permission: "this address may move up to `value` out of my row". The spender later calls `transferFrom(from, to, value)`. This is how contracts get paid: Harbor's shop cannot notice that tokens arrived (a token contract never notifies the receiver), so Sam approves the shop once and the shop *pulls* the price when Sam buys.

One more field causes endless confusion: `decimals()`. The contract only stores whole numbers, the **base units**. `decimals` is a note to user interfaces saying where to put the decimal point. USDC uses 6, so 25 USDC is 25,000,000 base units; HBR will use 18, like ETH. Try a few amounts:

::demo[erc20-units]

> [!REMI] HBR, before a line of code
> Remi's plan: name "Harbor", symbol HBR, 18 decimals, a fixed supply of 100,000,000 HBR. In base units that is \(10^{8} \times 10^{18} = 10^{26}\). At birth the table has one non-empty row, Remi's, holding all \(10^{26}\); every later transfer only moves units between rows, so the sum of all rows stays \(10^{26}\) forever.

> [!THINK] Sam wants to return 100 HBR to Remi but pastes the HBR contract's own address as the recipient. What happens?
> Predict before you open the answer.
> ---
> The transfer succeeds: the contract's own row goes up by 100 HBR. But HarborToken has no function that moves tokens out of its own row, and nobody holds a key for a contract address, so those 100 HBR are stuck for good. The standard does not forbid this, and it is a steady source of real losses; some tokens add a check that rejects `to == address(this)`.

We'll take it in six parts:

- ① The interface, function by function
- ② Base units, decimals and where balances are stored
- ③ Allowances: approve, transferFrom and their risks
- ④ Events: how wallets and explorers see your tokens
- ⑤ Tokens that break the rules everyone assumes
- ⑥ State of play (September 2026)

## @mechanics

### ① The interface, function by function

EIP-20, proposed in November 2015 by Fabian Vogelsteller and Vitalik Buterin, defines six functions and two events, plus three optional metadata functions. Every call you will ever make to a token starts with one of these 4-byte selectors ([[abi-calldata]]):

| Function | Selector | What it does |
|---|---|---|
| `totalSupply()` | `0x18160ddd` | total units in existence |
| `balanceOf(address)` | `0x70a08231` | one row of the table |
| `transfer(address,uint256)` | `0xa9059cbb` | move the caller's own units |
| `approve(address,uint256)` | `0x095ea7b3` | set a spender's allowance |
| `allowance(address,address)` | `0xdd62ed3e` | read an allowance |
| `transferFrom(address,address,uint256)` | `0x23b872dd` | move someone else's units, within the allowance |
| `name()`, `symbol()`, `decimals()` | `0x06fdde03`, `0x95d89b41`, `0x313ce567` | optional labels |

In Solidity the whole promise fits on one screen:

```solidity
// fragment: the six functions and two events of EIP-20
interface IERC20 {
    event Transfer(address indexed from, address indexed to,
        uint256 value);
    event Approval(address indexed owner,
        address indexed spender, uint256 value);

    function totalSupply() external view returns (uint256);
    function balanceOf(address owner)
        external view returns (uint256);
    function transfer(address to, uint256 value)
        external returns (bool);
    function allowance(address owner, address spender)
        external view returns (uint256);
    function approve(address spender, uint256 value)
        external returns (bool);
    function transferFrom(address from, address to, uint256 value)
        external returns (bool);
}
```

The specification adds a few rules in prose. A transfer of 0 must be treated as a normal transfer and fire the event. A contract that creates tokens should emit `Transfer` with `from` set to the zero address. The three state-changing functions return `true` on success; most modern tokens revert on failure instead of returning `false`, but a careful caller handles both.

What the standard does *not* say is just as important. It does not say how balances are stored, who may create new tokens, or whether a transfer can take a fee. It does not even require the most basic promise of all, which the implementation has to keep on its own:

$$
\sum_{a} \mathrm{bal}(a) = S
$$

where \(a\) runs over every address, \(\mathrm{bal}(a)\) is the balance in that address's row and \(S\) is `totalSupply()`. A transfer subtracts \(v\) from one row and adds \(v\) to another, so the sum does not move; minting \(v\) adds it to a row *and* to \(S\); burning removes it from both.

> [!EXAMPLE] The invariant after one transfer
> Before: Remi \(10^{26}\), everyone else 0, so the sum is \(10^{26} = S\). Remi sends Sam 2,500 HBR, which is \(2{,}500 \times 10^{18} = 2.5 \times 10^{21}\) base units. After: \((10^{26} - 2.5 \times 10^{21}) + 2.5 \times 10^{21} = 10^{26}\). A buggy token that forgets the subtraction would show a sum of \(10^{26} + 2.5 \times 10^{21}\) — money from nowhere. [[build-erc20]] tests this invariant with a fuzzer.

### ② Base units, decimals and where balances are stored

Every amount inside the contract is an integer number of base units:

$$
u = a \times 10^{d}
$$

where \(a\) is the human amount (what a wallet displays), \(d\) is the token's `decimals()` and \(u\) is the integer the contract stores and moves. Sam's 25 USDC is \(25 \times 10^{6} = 25{,}000{,}000\) units; 2,500 HBR is \(2{,}500 \times 10^{18} = 2.5 \times 10^{21}\) units; the smallest possible HBR amount is one unit, \(10^{-18}\) HBR. Common choices are 18 (ETH and most tokens), 6 (USDC and USDT) and 8 (wrapped bitcoin, copying Bitcoin's satoshis).

`decimals` never enters the contract's arithmetic. It only matters to software that converts between \(a\) and \(u\) — which is exactly where bugs appear. If a price feed or a front end assumes 18 decimals for USDC, it is off by a factor of \(10^{18-6} = 10^{12}\): Sam's 75,000,000 units would display as 0.000000000075 USDC. The other classic slip is using JavaScript numbers, which are exact only up to \(2^{53} \approx 9 \times 10^{15}\); HBR's supply of \(10^{26}\) units is far past that, so front ends must use `BigInt` ([[dapp-frontend]]).

Where is Sam's row, physically? In the token contract's storage. A Solidity `mapping(address => uint256)` declared as the contract's first variable lives at slot 0, and one address's value sits at a slot derived by hashing ([[storage-layout]]):

$$
\text{slot}(\text{Sam}) = \text{keccak256}\big(\text{pad}_{32}(\text{Sam}) \,\|\, \text{pad}_{32}(0)\big)
$$

where \(\text{pad}_{32}\) left-pads a value to 32 bytes and \(\|\) joins byte strings. For HBR this is `0x144221af…5fcb061e`. The allowance table is a mapping of mappings at slot 1, so the allowance Sam gives Harbor's shop sits at \(\text{keccak256}(\text{pad}(\text{shop}) \,\|\, \allowbreak \text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \allowbreak \text{pad}(1)))\) = `0xfa280851…033bc262` (the shop's teaching address is `0x5778…87A5`). Anyone can read these slots directly; `balanceOf` is just a convenient getter.

### ③ Allowances: approve, transferFrom and their risks

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Sam approves the shop, then the shop pulls the price with transferFrom">
<defs><marker id="erc20-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="38" rx="8" class="fx-hl"/><text x="80" y="34" text-anchor="middle" class="fx-t-b">Sam</text>
<rect x="240" y="10" width="120" height="38" rx="8" class="fx-box"/><text x="300" y="34" text-anchor="middle" class="fx-t-b">HBR contract</text>
<rect x="540" y="10" width="120" height="38" rx="8" class="fx-box2"/><text x="600" y="34" text-anchor="middle" class="fx-t-b">Shop contract</text>
<line x1="80" y1="48" x2="80" y2="292" class="fx-line-muted fx-dash"/><line x1="300" y1="48" x2="300" y2="292" class="fx-line-muted fx-dash"/><line x1="600" y1="48" x2="600" y2="292" class="fx-line-muted fx-dash"/>
<line x1="80" y1="80" x2="297" y2="80" class="fx-line-hl" marker-end="url(#erc20-ah2)"/><text x="190" y="72" text-anchor="middle" class="fx-t-hl">① approve(shop, 1,250 HBR)</text>
<text x="310" y="108" class="fx-t-sm">allowance[Sam][shop] = 1,250 HBR</text><text x="310" y="124" class="fx-t-sm">Approval event; no tokens moved</text>
<line x1="80" y1="160" x2="597" y2="160" class="fx-line" marker-end="url(#erc20-ah2)"/><text x="450" y="152" text-anchor="middle" class="fx-t">② buyPass()</text>
<line x1="600" y1="200" x2="303" y2="200" class="fx-line-btc" marker-end="url(#erc20-ah2)"/><text x="450" y="192" text-anchor="middle" class="fx-t-btc">③ transferFrom(Sam, shop, 1,250 HBR)</text>
<text x="310" y="228" class="fx-t-sm">allowance 1,250 → 0</text><text x="310" y="244" class="fx-t-sm">Sam −1,250 · shop +1,250 · Transfer event</text>
<line x1="300" y1="276" x2="597" y2="276" class="fx-line-ok" marker-end="url(#erc20-ah2)"/><text x="450" y="268" text-anchor="middle" class="fx-t-ok">④ returns true → pass issued</text>
</svg>
<figcaption>Figure 2 · The approve-then-pull pattern. Step ① only writes a permission. The tokens move in step ③, inside a transaction that Sam started in step ② — the shop itself calls the HBR contract, and HBR checks the allowance, not Sam's signature.</figcaption>
</figure>

`transferFrom` checks and spends the allowance before moving anything. With \(A\) the allowance before the call and \(v\) the amount requested, OpenZeppelin's rule (used by most tokens today) is

$$
A' = \begin{cases} A - v & \text{if } v \le A < 2^{256}-1 \\ A & \text{if } A = 2^{256}-1 \\ \text{revert} & \text{if } v > A \end{cases}
$$

where \(A'\) is the allowance after the call, and \(2^{256}-1\), the largest `uint256`, is treated as "unlimited" and never decreases (saving the storage write on every pull).

> [!EXAMPLE] Sam and the shop
> Sam approves the shop for 1,250 HBR. The shop pulls 1,000 HBR: \(A' = 1{,}250 - 1{,}000 = 250\) HBR. It then asks for 300 HBR: \(300 > 250\), so the call reverts with `ERC20InsufficientAllowance(shop, 250e18, 300e18)` and nothing changes. Had Sam approved \(2^{256}-1\), both pulls would have succeeded as long as Sam's balance lasted.

Unlimited approvals are popular because they save one approve transaction per trade. The price is standing risk. What an approval exposes is bounded by the balance behind it:

$$
\text{exposure} = \min(A,\ \mathrm{bal}) \times P
$$

where \(A\) is the allowance, \(\mathrm{bal}\) the owner's balance and \(P\) the token's price. With an unlimited approval to a contract that later gets hacked, all of Sam's 2,500 HBR are exposed: \(2{,}500 \times \$0.02 = \$50\) at the illustrative launch price. With an exact approval of 1,250 HBR that the shop has already used, the exposure is zero. [[staying-safe]] turns this into a habit: approve exact amounts, and revoke by calling `approve(spender, 0)`.

The allowance model also has a classic race. Suppose Sam had approved a service for 1,000 HBR and now sends `approve(service, 500)` to lower it. A service watching a public mempool can front-run the new approval with `transferFrom` for the old 1,000, let the approval land, then pull 500 more: 1,500 HBR instead of 500. The safe patterns are to set the allowance to 0 and confirm before setting a new value, to approve only what is about to be spent, or to use signed, nonce-protected permits ([[token-features]]). OpenZeppelin v5 removed the old `increaseAllowance`/`decreaseAllowance` helpers, which only half-fixed the race.

> [!WARN] Approvals outlive the app
> An allowance stays in the token's table until it is spent or reset — for years if nobody touches it. Closing the website does not revoke it, and the tokens can move while you sleep, without any new signature from you. Most wallet drains start with an approval or a permit the victim no longer remembers.

### ④ Events: how wallets and explorers see your tokens

A token contract never tells your wallet that you received something. Wallets and explorers learn about tokens in three ways: they scan receipts for `Transfer` logs whose topics name your address, they keep curated token lists, and they call `balanceOf` for every token on your list. The `Transfer` log has topic0 `0xddf252ad…b3ef` (the Keccak-256 of `Transfer(address,address,uint256)`), the two addresses as topics 1 and 2, and the value in the data field ([[events-logs]]). A mint is a `Transfer` from the zero address, a burn a `Transfer` to it; an explorer's "holders" page is simply those logs added up.

Two consequences matter in practice. First, OpenZeppelin v5 does not emit `Approval` when `transferFrom` spends an allowance, so an indexer cannot rebuild current allowances from logs alone; read `allowance(owner, spender)` instead. Second, **a log is a claim by the contract that emitted it, not a proof that value moved.** Anyone can deploy a token called "USDC" and emit `Transfer` events naming your address, which is how spam "airdrops" appear in wallets. Worse, the standard rules let anyone call `transferFrom(Sam, x, 0)` on a real token — an allowance of 0 covers a request for 0 — so a zero-value transfer "from Sam" to a look-alike address appears in Sam's history. That is the core of address poisoning: a 2025 USENIX Security study counted about 270 million such attempts against 17 million victims on Ethereum and BSC over two years, with at least $83.8M lost.

### ⑤ Tokens that break the rules everyone assumes

"It's an ERC-20" guarantees the function names, not the behavior. Code that handles *any* token must survive these variants:

| Variant | Example | What breaks | Usual defense |
|---|---|---|---|
| No return value | USDT on Ethereum | callers that expect `bool` revert | OpenZeppelin `SafeERC20` |
| Approve must go to 0 first | USDT on Ethereum | a second approve reverts | `SafeERC20.forceApprove` |
| Fee on transfer | "tax" tokens | receiver gets less than `value` | measure balance before and after |
| Rebasing | stETH | balances change with no transfer | a wrapped share token (wstETH) |
| Unusual decimals | USDC 6, WBTC 8 | price math off by powers of 10 | read `decimals()`, normalize |
| Blocklist or pause | USDC, USDT | transfers to or from frozen addresses revert | treat as issuer risk |
| Upgradeable | USDC (a proxy) | the rules can change later | check who holds the admin key |
| Transfer hooks | ERC-777 | reentrancy through callbacks | OpenZeppelin v5 dropped ERC-777 |

The first two rows come from USDT's early code on Ethereum, which predates the "return true" convention; `SafeERC20` accepts a missing return value and reverts on an explicit `false`. Fee-on-transfer and rebasing tokens break any contract that credits the `value` argument instead of what actually arrived — [[token-features]] works through the numbers. Blocklists and upgradeability are not bugs but powers someone holds over every holder; for stablecoins they are part of the product. **Before a protocol accepts a token, somebody has to read that token's code.**

### ⑥ State of play (September 2026)

> [!FACT] ERC-20 in September 2026
> - Dollar stablecoins total about $311.6B (DefiLlama, Sept 26, 2026), about 59% USDT and 25% USDC. Most of that value lives in ERC-20 contracts on Ethereum and its L2s; USDT on TRON uses TRC-20, TRON's copy of the same interface ([[tron]]).
> - USDC implements EIP-2612 permits (its domain on Base mainnet is name "USD Coin", version "2"); USDT on Ethereum does not, which is one reason Uniswap's Permit2 exists ([[token-features]]).
> - OpenZeppelin Contracts 5.x (5.6.1 on npm, 5.7.0 on GitHub) reverts with the standardized ERC-6093 errors, e.g. `ERC20InsufficientBalance`, selector `0xe450d38c`, so wallets can explain failures in words.
> - Base's Beryl upgrade (June 25, 2026) added "B20", a native token standard implemented as a precompile, according to Base's announcement; ordinary ERC-20 contracts keep working unchanged.
> - Solana does not deploy a contract per token at all: one shared token program keeps a separate account per holder ([[solana-programs]]).

Remi's choices for HBR follow from this lesson: 18 decimals like ETH, the plain OpenZeppelin behavior (return `true`, revert with ERC-6093 errors), no transfer fee, no rebasing, and a supply that is fixed at birth, so that every wallet, explorer and pool can treat HBR as the boring, predictable table it is meant to be.

## @analogy
Picture a members' club whose chips never leave the building. At the front desk sits a clerk with one big ledger: a line per member and the number of chips on that line. You never carry chips. When you pay the bar, you show your membership card (your key) and say "move 25 from my line to the bar's line". The clerk checks the card, checks that your line has 25, crosses out, writes, and adds a sentence to the public diary at the door (the `Transfer` event). Your "balance" is whatever your line says; when you ask the clerk, reading costs nothing.

An allowance is a standing letter you leave with the clerk: "the bar may move up to 1,250 from my line". The bar doesn't need your card after that; it shows the letter, the clerk subtracts from the letter's amount and moves the chips. Leave a letter that says "unlimited" and forget it, and the bar — or whoever steals the bar's stamp — can empty your line years later. Decimals are the clerk's habit of writing everything in tiny sub-units; the members' handbook just says where to put the decimal point when reading them out.

The analogy breaks in useful places. This clerk has no discretion at all: rules are code, applied the same way to everyone, and there is no manager who reverses a mistaken entry. The ledger is readable by the whole world, not just by members. And every club has its own clerk with its own rulebook: most follow the standard handbook, but some quietly keep a cut of every transfer, refuse certain members, or can rewrite their own rules overnight. Knowing a token's name tells you nothing; reading its clerk's rulebook tells you everything.

## @misconceptions
- **“My tokens are stored in my wallet.”** — The wallet stores keys. The balance is a row in the token contract's storage; the wallet reads it with `balanceOf` and signs transactions that ask the contract to change it.
- **“Decimals change what a token is worth.”** — `decimals` is only a display hint. The contract counts integers; 25 USDC and 25,000,000 base units are the same amount written two ways.
- **“Approving a contract sends it my tokens.”** — `approve` moves nothing. It writes a permission, and the danger lies in what the spender may do with it later.
- **“Revoking an approval gets stolen tokens back.”** — Setting the allowance to 0 only blocks future `transferFrom` calls. Transfers that already happened are final.
- **“Every ERC-20 behaves the same.”** — The standard fixes names and types. Missing return values, transfer fees, rebasing balances, blocklists and upgradeable code all hide behind the same interface.
- **“If a `Transfer` log shows my address as the sender, I sent it.”** — Any contract can emit any log, and a zero-value `transferFrom` needs no allowance. Check the token contract and the amount before trusting your history.

## @takeaways
- A token is a mapping from addresses to integers inside one contract; a transfer edits two rows, and the rows always sum to `totalSupply`.
- Amounts are base units, \(u = a \times 10^{d}\); `decimals` only tells software where the decimal point goes.
- `approve` plus `transferFrom` lets contracts pull payment; allowances persist until spent or reset, so exposure is \(\min(A, \mathrm{bal}) \times P\).
- Wallets and explorers see tokens through `Transfer` logs and `balanceOf` calls; logs are claims by the emitting contract, not proof.
- "ERC-20" fixes the interface, not the behavior: check return values, fees, rebasing, decimals and admin powers before trusting a token.

## @quiz
1. Sam's wallet shows 2,500 HBR. Where is that number actually stored?
   - [ ] In Sam's wallet app, which updates it after each transaction
   - [x] In the HBR contract's storage, at a slot derived from Sam's address
   - [ ] Inside Sam's private key
   - [ ] In the `Transfer` log of the last transaction Sam received
   > The balance is one entry of the token's `balanceOf` mapping, at \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\) for HBR. The wallet reads it by calling `balanceOf`. Logs record history but are not where the balance lives.
2. USDC has 6 decimals. A call moves 1,500,000 base units. How much USDC is that?
   - [x] 1.5 USDC
   - [ ] 1,500,000 USDC
   - [ ] 0.0000000000015 USDC
   - [ ] 15 USDC
   > \(a = u / 10^{d} = 1{,}500{,}000 / 10^{6} = 1.5\). An app that wrongly used 18 decimals would show 0.0000000000015 USDC instead — the classic decimals slip.
3. Sam approves the shop for 1,250 HBR. The shop pulls 1,000 HBR, then asks for 300 HBR more. What happens to the second request?
   - [ ] It succeeds, because Sam still holds more than 300 HBR
   - [ ] It succeeds and sets the allowance to −50 HBR
   - [x] It reverts with `ERC20InsufficientAllowance`, and 250 HBR of allowance remain
   - [ ] It moves 250 HBR, the most the allowance permits
   > The allowance is a separate limit from the balance. After the first pull \(A = 250\) HBR; 300 exceeds it, so the whole call reverts and nothing changes. Tokens never partially fill a `transferFrom`.
4. Which call can put a `Transfer` log "from Sam" into Sam's history without Sam's signature or any allowance?
   - [ ] `transfer(Mallory, 0)` sent by Mallory
   - [ ] `approve(Sam, 0)` sent by Mallory
   - [ ] `balanceOf(Sam)` called by Mallory
   - [x] `transferFrom(Sam, lookalike, 0)` sent by Mallory
   > Under the standard rules an allowance of 0 covers a request for 0, so a zero-value `transferFrom` succeeds and logs a transfer from Sam. Address poisoning uses exactly this to plant look-alike addresses in a victim's history.
5. A lending vault credits each deposit with the `value` argument of `transferFrom`. Which token breaks its accounting?
   - [x] A token that keeps 5% of every transfer as a fee
   - [ ] A token with 6 decimals instead of 18
   - [ ] A token whose holders use unlimited approvals
   - [ ] A token that emits an `Approval` event on every `approve`
   > With a 5% fee the vault receives \(0.95\,v\) but credits \(v\), so every deposit creates a hole of \(0.05\,v\). Decimals and approvals don't change what arrives. Safe code measures its balance before and after.
6. Why do many protocols call OpenZeppelin's `SafeERC20.safeTransfer` instead of `token.transfer` directly?
   - [ ] It makes every transfer cheaper in gas
   - [x] Some tokens, such as USDT on Ethereum, return no `bool`; `SafeERC20` accepts that and still reverts on an explicit `false`
   - [ ] It converts amounts between 6 and 18 decimals
   - [ ] It stops fee-on-transfer tokens from taking a fee
   > A direct call through the `IERC20` interface expects 32 bytes of return data and reverts when a token returns nothing. `SafeERC20` handles both behaviors; it does nothing about fees or decimals.

## @further
- [EIP-20: Token Standard](https://eips.ethereum.org/EIPS/eip-20) — the original six functions, two events and the rules written in prose.
- [ERC-6093: Custom errors for commonly-used tokens](https://eips.ethereum.org/EIPS/eip-6093) — the error names (`ERC20InsufficientBalance` …) that OpenZeppelin v5 and HBR use.
- [OpenZeppelin Contracts 5.x: ERC-20](https://docs.openzeppelin.com/contracts/5.x/erc20) — the audited implementation Remi builds on, with notes on decimals and extensions.
- [ethereum.org: ERC-20 token standard](https://ethereum.org/developers/docs/standards/tokens/erc-20/) — a short tour with the interface and a Web3 example.
- [Blockchain Address Poisoning (USENIX Security 2025)](https://arxiv.org/abs/2501.16681) — how zero-value and look-alike transfers are used at scale, with the measured losses.

## @next
HBR is still only a plan: a name, a symbol and \(10^{26}\) base units on paper. [[build-erc20]] writes it — every line, from an empty file to a contract that survives a fuzzer.
