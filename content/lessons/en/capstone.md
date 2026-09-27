---
id: capstone
prereqs: threat-model, design-method, choosing-a-chain, build-erc20, airdrops, amm, daos
demo: capstone
---

# Capstone: Launch Harbor From Scratch

## @hook
Twelve words on a sheet of paper: that is where Harbor started. This lesson runs the whole road from there to a launched, secured and governed Harbor in ten steps, and each step ends in an artifact — an address, a root, a price, a signature — that a stranger can recompute. If every artifact checks, Harbor launches. If one does not, you will know exactly which lesson to reread.

## @bridge
[[threat-model]] attacked the design that [[design-method]] drew and [[choosing-a-chain]] placed on Base. What is left is to do it, in order, with the course's own numbers: the token from [[build-erc20]], the list from [[airdrops]], the pool from [[amm]], the DAO from [[daos]]. This lesson builds all four ideas at once and makes each visible one last time: ① state (balances, reserves, the treasury), ② verification (roots, signatures and addresses anyone can recompute), ③ ownership (keys, the Safe, the timelock, the DAO) and ④ incentives (vesting, the pool, MEV, votes and the treasury's loan).

## @intuition
A launch feels like a day. It is really a sequence of about a dozen transactions, and most of them fix something forever. Once HBR's constructor has run, 100,000,000 HBR exist and no vote can change that. Once the airdrop contract holds its root, the list of 5,000 players is final. Once the pool is seeded, $0.02 is the price the world starts from. Once the deployer renounces its roles, nobody at the studio can take them back. The craft of launching is putting those irreversible steps in the right order and checking each one before taking the next.

The standard to aim for fits in one sentence: **a launch is ready when every artifact can be recomputed by a stranger.** Sam should not have to trust Remi's website to believe the airdrop is fair: Sam can rebuild the root from the published list. A journalist should not have to trust the studio's word that the team's tokens are locked: the vesting contracts are on chain. That is Idea ② applied to the whole launch.

> [!REMI] From twelve words to a DAO
> Remi wrote down twelve words and got account #0, `0xF4Fc…0fd8` ([[wallets-keys]]). Sam paid 25 USDC for an early-access pass; Remi sent 0.005 ETH back, transaction `0x9116…e632`, Remi's nonce 0 on Base ([[transactions]]). Remi learned Solidity, wrote HBR and tested it until the supply invariant held ([[testing]]), deployed it on Base Sepolia at `0x4D68…Fc53` ([[deploy-token]]), built 5,000 Harbor Boats ([[build-nft]]), survived Mallory's phishing, sandwiches and a fake reward page, designed the tokenomics, the airdrop, the pool and the DAO, and moved every key that matters into a multisig with a delay ([[opsec]]). Launch week is where it all has to work together.

Here is the whole launch on one line. Each box is a step of this lesson, and each ends in something anyone can check:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Harbor's launch timeline from the testnet to the first DAO vote">
<defs><marker id="capstone-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="40" x2="660" y2="40" class="fx-line-thick" marker-end="url(#capstone-ah)"/>
<text x="68" y="28" text-anchor="middle" class="fx-t-sm">T − 60 d</text><text x="178" y="28" text-anchor="middle" class="fx-t-sm">T − 7 d</text><text x="288" y="28" text-anchor="middle" class="fx-t-sm">T − 3 d</text><text x="398" y="28" text-anchor="middle" class="fx-t-sm">T − 1 d</text><text x="508" y="28" text-anchor="middle" class="fx-t-b">T = TGE</text><text x="614" y="28" text-anchor="middle" class="fx-t-sm">T + 10 d</text>
<circle cx="68" cy="40" r="5" class="fx-fill-muted"/><circle cx="178" cy="40" r="5" class="fx-fill-orange"/><circle cx="288" cy="40" r="5" class="fx-fill-orange"/><circle cx="398" cy="40" r="5" class="fx-fill-orange"/><circle cx="508" cy="40" r="7" class="fx-fill-green"/><circle cx="614" cy="40" r="5" class="fx-fill-muted"/>
<rect x="18" y="58" width="100" height="112" rx="8" class="fx-box2"/><text x="68" y="78" text-anchor="middle" class="fx-t-b">Testnet</text><text x="68" y="98" text-anchor="middle" class="fx-t-sm">HBR at</text><text x="68" y="114" text-anchor="middle" class="fx-t-sm">0x4D68…Fc53</text><text x="68" y="134" text-anchor="middle" class="fx-t-sm">tests, audit,</text><text x="68" y="150" text-anchor="middle" class="fx-t-sm">playtest</text>
<rect x="128" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="178" y="78" text-anchor="middle" class="fx-t-b">Deploy</text><text x="178" y="98" text-anchor="middle" class="fx-t-sm">HBR, nonce 1</text><text x="178" y="114" text-anchor="middle" class="fx-t-sm">0x81e2…DB18</text><text x="178" y="134" text-anchor="middle" class="fx-t-sm">Boats, nonce 2</text><text x="178" y="150" text-anchor="middle" class="fx-t-sm">0x8a10…1E6C</text>
<rect x="238" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="288" y="78" text-anchor="middle" class="fx-t-b">Wire</text><text x="288" y="98" text-anchor="middle" class="fx-t-sm">vesting wallets</text><text x="288" y="114" text-anchor="middle" class="fx-t-sm">airdrop root</text><text x="288" y="134" text-anchor="middle" class="fx-t-sm">Governor and</text><text x="288" y="150" text-anchor="middle" class="fx-t-sm">timelock</text>
<rect x="348" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="398" y="78" text-anchor="middle" class="fx-t-b">Hand over</text><text x="398" y="98" text-anchor="middle" class="fx-t-sm">Safe drops</text><text x="398" y="114" text-anchor="middle" class="fx-t-sm">HBR's admin</text><text x="398" y="134" text-anchor="middle" class="fx-t-sm">deployer drops</text><text x="398" y="150" text-anchor="middle" class="fx-t-sm">timelock admin</text>
<rect x="458" y="58" width="100" height="112" rx="8" class="fx-ok"/><text x="508" y="78" text-anchor="middle" class="fx-t-b">Launch</text><text x="508" y="98" text-anchor="middle" class="fx-t-sm">seed the pool:</text><text x="508" y="114" text-anchor="middle" class="fx-t-sm">$0.02 per HBR</text><text x="508" y="134" text-anchor="middle" class="fx-t-sm">then open</text><text x="508" y="150" text-anchor="middle" class="fx-t-sm">the claims</text>
<rect x="568" y="58" width="100" height="112" rx="8" class="fx-box2"/><text x="618" y="78" text-anchor="middle" class="fx-t-b">Run</text><text x="618" y="98" text-anchor="middle" class="fx-t-sm">check() = true</text><text x="618" y="114" text-anchor="middle" class="fx-t-sm">monitors on</text><text x="618" y="134" text-anchor="middle" class="fx-t-sm">HIP-1: the</text><text x="618" y="150" text-anchor="middle" class="fx-t-sm">first vote</text>
<rect x="128" y="186" width="320" height="34" rx="8" class="fx-area-hl"/><text x="288" y="208" text-anchor="middle" class="fx-t-hl">irreversible: addresses, supply, roots, roles</text>
<rect x="458" y="186" width="100" height="34" rx="8" class="fx-area-ok"/><text x="508" y="208" text-anchor="middle" class="fx-t-ok">first price</text>
</svg>
<figcaption>Figure 1 · Harbor's launch timeline. HBR's admin is the 3-of-5 Safe from its constructor; the handover rehearsal happened on the testnet. Everything in the blue band is permanent once broadcast: a wrong address, supply, root or role assignment cannot be edited, only replaced by a new contract that everyone must be told about. The pool comes before the claims, and the checks come after everything.</figcaption>
</figure>

> [!THINK] Remi's first plan opened the airdrop claims on Monday and seeded the HBR/USDC pool on Tuesday. Why did the design review swap the order?
> Predict before you open the answer.
> ---
> Whoever creates the pool sets its first price. On Monday evening, any player who had claimed 2,500 HBR could create the HBR/USDC pair with, say, 2,500 HBR and 10 USDC, a price of $0.004. Bots and wallets would route to that pool, and Remi's 5,000,000 HBR and 100,000 USDC would have to be added at the attacker's ratio or first spent arbitraging it back. Seeding first means the first price is the one the reserves were designed for, \(100{,}000 / 5{,}000{,}000 = \$0.02\) ([[launch-mechanisms]]). **Order is part of the design.**

The launch simulator at the end of this lesson walks through all ten steps with a live artifact each, and lets you make the mistakes on purpose. We'll take it in seven parts:

- ① Keys and code (steps 1–2)
- ② Deployment and the handover (step 3)
- ③ Assets: boats, tokenomics and the airdrop (steps 4–6)
- ④ Markets and governance: the pool and the DAO (steps 7–8)
- ⑤ Treasury, chain, agent and privacy (step 9)
- ⑥ Security, compliance and launch day (step 10)
- ⑦ The recap card, and your own launch

## @mechanics

### ① Keys and code (steps 1–2)

**Step 1: keys.** Everything begins with 128 random bits written as twelve words. The seed is \(\text{PBKDF2}\) of the words over 2,048 rounds; account #0 sits at path `m/44'/60'/0'/0/0` and is `0xF4Fc…0fd8` (a teaching key: public, never fund it). The artifact of step 1 is that address, recomputed from the words, plus Remi's first signed transaction, whose hash `0x9116…e632` anyone can recompute byte for byte ([[transactions]]). Its fee: at most \(21{,}000 \times 0.012 = 252\) gwei, actually \(21{,}000 \times 0.006 = 126\) gwei ([[gas-eip1559]]). The launch-level decision is where the words live: on paper or metal, offline, never in a photo or a cloud note.

**Step 2: code and tests.** HBR is `HarborToken` v2 from [[token-features]]: OpenZeppelin's `ERC20` with `ERC20Permit`, `ERC20Votes`, a cap and `AccessControl`, all of it minted once in the constructor. Its one artifact is the supply:

$$
S = 10^{8} \times 10^{18} = 10^{26} \text{ base units}, \qquad \sum_{a} \mathrm{bal}(a) = S
$$

where \(10^{8}\) is the number of HBR, \(10^{18}\) the base units per HBR (18 decimals), \(\mathrm{bal}(a)\) the balance of account \(a\), and the sum runs over every account. The right-hand equation is the supply invariant that the fuzzer in [[testing]] checked after thousands of random transfers, and that caught the 1-wei self-transfer bug before any code shipped. HBR v2 also has a `burn` and a capped `mint`: the `MINTER_ROLE` exists but is granted to nobody, and once the admin role is renounced at launch (step 3) nobody can ever grant it, so burned HBR can never be re-minted and \(S\) can only shrink ([[token-features]]). Because HBR inherits OpenZeppelin's layout, Sam's balance lives at storage slot \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\) = `0x1442…061e`, readable by any node without the contract's help ([[storage-layout]]).

### ② Deployment and the handover (step 3)

HBR is deployed with plain `CREATE`, whose address depends only on the deployer and its nonce:

$$
\text{addr}(n) = \text{keccak256}\big(\text{rlp}([\text{Remi},\ n])\big)[12{:}32]
$$

where \(n\) is the number of transactions Remi's account has already sent on that chain and \([12{:}32]\) keeps the last 20 bytes. On Base Sepolia Remi's account was fresh, so \(n = 0\) gave `0x4D68…Fc53`. On Base mainnet nonce 0 was the thank-you to Sam, so HBR landed at \(n = 1\): **`0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`**, and Harbor Boats at \(n = 2\): `0x8a10…1E6C`. The address `0x4D68…Fc53` on mainnet will never hold code; a config file that points there sends players' tokens into a void ([[deploy-token]], [[deploy-upgrade]]).

> [!EXAMPLE] What the mainnet deployment costs
> HBR v2's deployment uses 2,135,642 gas, 81% of it for storing 8,632 bytes of code. On Base at about 0.006 gwei (September 2026): \(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei \(\approx 0.0000128\) ETH, about 3.5 cents at an illustrative $2,700. The same bytes on a quiet Ethereum L1 at 0.074 gwei cost about 43 cents, and at a 2021-style 50 gwei about $288.

The launch script runs twice: once without `--broadcast` to print the predicted addresses and gas, once with it. Then the source is verified, so anyone can compare it with the bytecode:

```bash
forge script script/Launch.s.sol --rpc-url base --account remi
forge script script/Launch.s.sol --rpc-url base --account remi \
  --broadcast
forge verify-contract $HBR src/HarborToken.sol:HarborToken \
  --chain base --verifier sourcify
cast call $HBR "totalSupply()(uint256)" --rpc-url base
```

Then comes the **handover**, the step that turns "Remi's token" into Harbor's. Remi rehearsed it on Base Sepolia exactly as [[deploy-token]] teaches: grant the admin role to the Safe, confirm with `hasRole`, and only then renounce, because renouncing first would leave the token without an admin by accident. On mainnet the rehearsal pays off in the simplest way: HBR v2 is deployed with Harbor's 3-of-5 Safe, `0xa4A2…740a`, as the constructor's `admin`, so the role never touches Remi's laptop and there is no handover transaction at all. The last word belongs to the Safe itself. The day before launch its signers renounce HBR's `DEFAULT_ADMIN_ROLE` in one Safe transaction: from then on nobody can grant `MINTER_ROLE`, and the fixed supply is a property of the code, not a promise of three signers. The treasury's `TimelockController` gets the same treatment: the Governor becomes its only proposer, a guardian Safe may only cancel, anyone may execute after the delay, and the deployer renounces `DEFAULT_ADMIN_ROLE` ([[daos]]). Figure 2 shows the result.

<figure>
<svg viewBox="0 0 680 350" role="img" aria-label="Harbor's full system after launch: users, contracts on Base, external services and Ethereum">
<defs><marker id="capstone-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="25" text-anchor="middle" class="fx-t-b">Players</text><text x="120" y="41" text-anchor="middle" class="fx-t-sm">passkey accounts, EOAs</text>
<rect x="240" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="340" y="25" text-anchor="middle" class="fx-t-b">Front end</text><text x="340" y="41" text-anchor="middle" class="fx-t-sm">IPFS + ENS, signed builds</text>
<rect x="460" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="560" y="25" text-anchor="middle" class="fx-t-b">Game servers</text><text x="560" y="41" text-anchor="middle" class="fx-t-sm">and the harbourmaster</text>
<rect x="12" y="60" width="656" height="236" rx="12" fill="none" class="fx-line-muted fx-dash"/>
<text x="24" y="78" class="fx-t-sm">Base (chain id 8453)</text>
<rect x="20" y="86" width="120" height="46" rx="8" class="fx-ok"/><text x="80" y="105" text-anchor="middle" class="fx-t-b">HBR</text><text x="80" y="122" text-anchor="middle" class="fx-t-sm">0x81e2…DB18</text>
<rect x="148" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="208" y="105" text-anchor="middle" class="fx-t-b">Harbor Boats</text><text x="208" y="122" text-anchor="middle" class="fx-t-sm">0x8a10…1E6C</text>
<rect x="276" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="336" y="105" text-anchor="middle" class="fx-t-b">Airdrop</text><text x="336" y="122" text-anchor="middle" class="fx-t-sm">root 0x242d…a5f8</text>
<rect x="404" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="464" y="105" text-anchor="middle" class="fx-t-b">HBR/USDC pool</text><text x="464" y="122" text-anchor="middle" class="fx-t-sm">LP locked to m48</text>
<rect x="532" y="86" width="126" height="46" rx="8" class="fx-box"/><text x="595" y="105" text-anchor="middle" class="fx-t-b">Shop</text><text x="595" y="122" text-anchor="middle" class="fx-t-sm">UUPS proxy</text>
<rect x="20" y="150" width="150" height="46" rx="8" class="fx-box2"/><text x="95" y="169" text-anchor="middle" class="fx-t-b">Vesting wallets</text><text x="95" y="186" text-anchor="middle" class="fx-t-sm">12-month cliffs</text>
<rect x="190" y="150" width="130" height="46" rx="8" class="fx-blue"/><text x="255" y="169" text-anchor="middle" class="fx-t-b">Governor</text><text x="255" y="186" text-anchor="middle" class="fx-t-sm">quorum 4M HBR</text>
<rect x="340" y="150" width="150" height="46" rx="8" class="fx-gold"/><text x="415" y="169" text-anchor="middle" class="fx-t-b">Treasury</text><text x="415" y="186" text-anchor="middle" class="fx-t-sm">timelock, 2 days</text>
<rect x="510" y="150" width="148" height="46" rx="8" class="fx-gold"/><text x="584" y="169" text-anchor="middle" class="fx-t-b">Admin Safe 3/5</text><text x="584" y="186" text-anchor="middle" class="fx-t-sm">48 h timelock</text>
<line x1="320" y1="173" x2="338" y2="173" class="fx-line" marker-end="url(#capstone-ah2)"/>
<line x1="595" y1="150" x2="595" y2="134" class="fx-line" marker-end="url(#capstone-ah2)"/>
<rect x="20" y="214" width="150" height="46" rx="8" class="fx-btc"/><text x="95" y="233" text-anchor="middle" class="fx-t-b">USDC</text><text x="95" y="250" text-anchor="middle" class="fx-t-sm">issuer can freeze</text>
<rect x="190" y="214" width="130" height="46" rx="8" class="fx-box2"/><text x="255" y="233" text-anchor="middle" class="fx-t-b">Lending market</text><text x="255" y="250" text-anchor="middle" class="fx-t-sm">10 ETH, HF 1.485</text>
<rect x="340" y="214" width="150" height="46" rx="8" class="fx-box2"/><text x="415" y="233" text-anchor="middle" class="fx-t-b">T-bill fund</text><text x="415" y="250" text-anchor="middle" class="fx-t-sm">idle USDC</text>
<rect x="510" y="214" width="148" height="46" rx="8" class="fx-box2"/><text x="584" y="233" text-anchor="middle" class="fx-t-b">Chartroom</text><text x="584" y="250" text-anchor="middle" class="fx-t-sm">x402, $0.01 a call</text>
<line x1="380" y1="196" x2="280" y2="212" class="fx-line fx-dash" marker-end="url(#capstone-ah2)"/>
<line x1="430" y1="196" x2="430" y2="212" class="fx-line fx-dash" marker-end="url(#capstone-ah2)"/>
<path d="M660,48 H672 V237 H660" fill="none" class="fx-line-btc" marker-end="url(#capstone-ah2)"/>
<text x="340" y="282" text-anchor="middle" class="fx-t-sm">dashed: the DAO's own positions · orange: the agent's per-call payments</text>
<rect x="12" y="308" width="656" height="34" rx="8" class="fx-fill-ink"/><text x="340" y="330" text-anchor="middle" class="fx-t-inv">Ethereum L1: data, proofs and final settlement for everything above</text>
</svg>
<figcaption>Figure 2 · Harbor after launch. Green: HBR, whose supply nobody can change. Gold: the only two places where people still hold power, each behind a public delay: the DAO's treasury (a vote, then 2 days) and the admin Safe (3 of 5 signers, then 48 hours) that can upgrade the shop. Every box in the bottom row is someone else's contract that Harbor chose to trust, and says so.</figcaption>
</figure>

### ③ Assets: boats, tokenomics and the airdrop (steps 4–6)

**Step 4: Harbor Boats.** `HarborBoats` at `0x8a10…1E6C` holds 5,000 boats. Its artifacts are fixed in the constructor: the allowlist root `0x5902…584f` over the first 1,000 players (a proof is \(\lceil \log_2 1{,}000 \rceil = 10\) hashes), the provenance hash `0x8ded…8647` of all 5,000 metadata files, and a 5% royalty (500 basis points) to the treasury. If all 1,000 early players claim, the public buys the other 4,000 at 0.002 ETH: \(4{,}000 \times 0.002 = 8\) ETH ([[build-nft]]). One ordering rule matters here more than anywhere: mark the claim, then call `_safeMint`, because `_safeMint` calls back into the receiver ([[vulnerabilities]]).

**Step 5: tokenomics.** The allocation table from [[supply-emissions]] becomes contracts: team and backers in `HarborTeamVesting` wallets with 12-month cliffs, the DAO's remaining 15,000,000 HBR in a vesting wallet whose beneficiary is the treasury, community rewards paid by the game's reward contract. The headline numbers follow from two definitions:

$$
\mathrm{FDV} = P \cdot S_{\max}, \qquad \mathrm{MC} = P \cdot S_{\text{circ}}
$$

where \(P\) is the price (illustrative: $0.02, set by the pool), \(S_{\max} = 100{,}000{,}000\) and \(S_{\text{circ}}\) the HBR that can actually trade. At TGE \(S_{\text{circ}} = 20{,}000{,}000\) (airdrop 10M, liquidity 5M, the treasury's first 5M), so FDV is $2,000,000 and MC $400,000; at month 12, after the cliffs, 41,000,000 HBR circulate, an MC of $820,000 at the same illustrative price. How HBR reaches people is a legal choice too: by airdrop to players and a pool that sets the price, never by a public sale that promises gains ([[securities-law]]).

**Step 6: the airdrop.** `HarborAirdrop` stores one 32-byte root over 5,000 rows: players 0–999 get 2,500 HBR, players 1,000–4,999 get 1,875, together \(1{,}000 \times 2{,}500 + 4{,}000 \times 1{,}875 = 10{,}000{,}000\) HBR. Each leaf is \(\text{keccak256}(\allowbreak \text{keccak256}(\allowbreak \text{abi.encode}(\text{account}, \allowbreak \text{amount})))\), the root is `0x242d…a5f8`, and a proof has at most

$$
\ell = \lceil \log_2 5{,}000 \rceil = 13 \text{ hashes}
$$

where \(\ell\) is the proof length: Sam's is 13 hashes (416 bytes), and the whole `claim(address,uint256,bytes32[])` calldata is 548 bytes ([[airdrops]], [[merkle-trees]]). Claims are recorded per account in `mapping(address => bool)`, because the leaf has no index; after the deadline, `sweep()` sends what is left to the treasury. The airdrop is the best example of the launch standard: publish the list, and anyone can rebuild the root and compare it with `merkleRoot()` on chain.

### ④ Markets and governance: the pool and the DAO (steps 7–8)

**Step 7: the pool.** At TGE the 5% liquidity allocation and 100,000 USDC go into a constant-product pool with a 0.30% fee. Its price is the ratio of reserves, \(P = y/x = 100{,}000 / 5{,}000{,}000 = \$0.02\), with \(x\) the HBR reserve and \(y\) the USDC reserve, and a swap pays out

$$
\Delta_{\text{out}} = \frac{R_{\text{out}}\,\Delta_{\text{in}}\,(1 - f)}{R_{\text{in}} + \Delta_{\text{in}}\,(1 - f)}
$$

where \(R_{\text{in}}\) and \(R_{\text{out}}\) are the reserves of the token paid in and the token paid out, \(\Delta_{\text{in}}\) the amount paid in, \(f = 0.003\) the fee and \(\Delta_{\text{out}}\) the amount received. Sam's 1,000 USDC (\(R_{\text{in}} = 100{,}000\) USDC, \(R_{\text{out}} = 5{,}000{,}000\) HBR) buys \(5{,}000{,}000 \times 997 / (100{,}000 + 997) = 49{,}357.90\) HBR, an average of $0.02026 ([[amm]]). The shop's default slippage of 0.5% sets Sam's minimum at 49,111.11 HBR and caps what a sandwich could take from a 10,000 USDC buy at $50 ([[mev]]). The LP tokens go to a lock contract that releases them to the DAO at month 48.

> [!WARN] The loop the design review found
> Remi's first plan handed the LP tokens straight to the treasury. But buying the 4,000,000 HBR quorum from the pool costs $401,203.61, and that USDC flows *into* the pool. If a winning proposal could hand over the LP tokens, the attacker would withdraw its own dollars plus the pool's original 100,000 USDC: the attack would pay for itself. The lock breaks the loop; no vote can move the LP tokens before month 48 ([[design-method]]).

**Step 8: the DAO.** `HarborGovernor` has a proposal threshold of 100,000 HBR, a quorum of 4% of supply, a 1-day voting delay and a 7-day vote, measured in 2-second Base blocks (43,200 and 302,400) because HBR's `ERC20Votes` counts blocks. A proposal passes only if

$$
\text{For} + \text{Abstain} \ge 0.04 \times S = 4{,}000{,}000 \text{ HBR} \quad\text{and}\quad \text{For} > \text{Against}
$$

where For, Against and Abstain are the vote totals, each vote weighted by the voter's HBR at the snapshot, one voting delay after proposing. HIP-1, the first proposal (50,000 HBR for the Harbor Cup prizes and 700 USDC for the market's subsidy), has proposalId `0x5ca3…f2b9`; with 5.2M For, 1.1M Against and 0.3M Abstain it passes, \(5.5\text{M} \ge 4\text{M}\), and executes no sooner than \(1 + 7 + 2 = 10\) days after it was proposed ([[daos]]). The thinnest market-priced margin in Harbor's trust register is exactly here (the admin Safe sits at 1.2, but only on assumed key prices — [[design-method]]): \(\$401{,}203.61 / \$227{,}000 \approx 1.77\), which is why the timelock and the cancel-only guardian exist.

### ⑤ Treasury, chain, agent and privacy (step 9)

**The treasury** holds the DAO's HBR, an illustrative 100,000 USDC earmarked for a tokenized T-bill fund (at an illustrative 3.6% net, about $3,600 a year, [[rwa]]) and 10 ETH deposited in a lending market against a 15,000 USDC loan:

$$
\mathrm{HF} = \frac{C \cdot \mathrm{LT}}{D} = \frac{27{,}000 \times 0.825}{15{,}000} = 1.485
$$

where \(C\) is the collateral's value (10 ETH at an illustrative $2,700), \(\mathrm{LT}\) the liquidation threshold and \(D\) the debt. The position is liquidated if ETH falls to \(15{,}000 / (10 \times 0.825) = \$1{,}818.18\), 32.7% below today ([[lending]]). Borrowing 20,000 instead would drop HF to 1.114 and the cushion to 10.2%. The forum's staking plan goes no further than liquid staking (about 2.2% a year): no restaking and no looping ([[restaking]]).

**The chain.** ADR-001 from [[choosing-a-chain]] keeps Base as home: it scored 4.29, ahead of Arbitrum (4.14), Ethereum (3.96), Solana (3.61) and HyperEVM (2.89), with an app-chain ruled out at the gates. A player-month costs about $0.0486 in sponsored gas, $243 a month for 5,000 players. The tripwires that would reopen the decision are written down: Base below Stage 1, player-hitting censorship, median fees above $0.01 for 30 days, an outage longer than 24 hours.

**The agent.** The harbourmaster pays Chartroom one cent per chart over x402 ([[agent-payments]]): about 800 calls on a busy night, $8. Its session key allows at most $0.05 a payment, $20 a day, only Chartroom's address, and expires after 7 days; the account is funded with 150 USDC a week. If the agent were hijacked, the worst case is \(\min(20 \times 7,\ 150) = \$140\), not the treasury.

**Privacy.** Two features ship at launch: Sam's stealth meta-address lets Remi pay Sam without linking the payment to Sam's public wallet ([[ethereum-privacy]]), and the Harbor Cup gate checks "owns a boat and is over 18" with a zero-knowledge proof and a per-season nullifier, storing no documents at all ([[zk-apps]]).

### ⑥ Security, compliance and launch day (step 10)

**The admin setup** is the one from [[opsec]]: a 3-of-5 Safe on five hardware wallets held by five people in different places, a 48-hour timelock on every upgrade and fund move, a 2-of-3 pause role that can do nothing else, and signers who compare the Safe transaction hash on the device. The arithmetic behind the threshold: if each key is compromised independently with probability \(c\), a thief needs at least \(m\) of \(n\) keys,

$$
P_{\text{theft}} = \sum_{i=m}^{n} \binom{n}{i}\, c^{i} (1 - c)^{n-i}
$$

where \(m\) is the threshold and \(n\) the number of signers. With \(c = 5\%\) (assumed), a 3-of-5 Safe falls with probability about 0.12%, a 2-of-5 about 2.26% — Drift's 2-of-5 with no timelock lost $285.26M in April 2026 ([[hack-casebook]]). The formula assumes independence; a shared laptop or interface breaks it.

**What users sign.** The shop asks Sam for an EIP-2612 permit for exactly the item's price, 1,250 HBR for a season pass (about $25 at $0.02), with a one-hour deadline, never an unlimited one. A permit's exposure is \(\min(\text{allowance}, \text{balance}) \times P\): the exact permit risks at most $25, while an unlimited, never-expiring one would put Sam's whole HBR balance at risk (at least the 2,500 airdropped HBR, $50 at $0.02) and everything Sam receives later ([[token-features]], [[staying-safe]]).

**Compliance.** The launch page says what HBR does, not what it will be worth; a white-paper-style disclosure lists supply, allocations, vesting, risks and who controls what; the backers' round was a private, exempt sale with a lock-up; and counsel in each of the six places on Remi's grid reviews the airdrop ([[securities-law]], [[regulation]]). The Harbor Cup forecast runs on non-transferable points until that review says otherwise. None of this is legal advice.

**Launch day** is a checklist, and a checklist is only useful if a single open critical item stops everything. Score Harbor's:

::demo[capstone-checklist]

After broadcasting, anyone can run one more artifact: a small contract that re-checks the launch's promises on chain. It compiles with solc 0.8.37 and OpenZeppelin 5.6.1:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IAccessControl as AC} from
    "@openzeppelin/contracts/access/IAccessControl.sol";
import {TimelockController as TL} from
    "@openzeppelin/contracts/governance/TimelockController.sol";
import {IGovernor} from
    "@openzeppelin/contracts/governance/IGovernor.sol";

/// @title HarborLaunchCheck: anyone can re-check the launch on chain
contract HarborLaunchCheck {
    IERC20 public immutable hbr;
    address public immutable deployer;
    address public immutable safe;
    TL public immutable treasury;
    IGovernor public immutable gov;

    constructor(IERC20 h, address d, address s, TL t, IGovernor g) {
        (hbr, deployer, safe, treasury, gov) = (h, d, s, t, g);
    }

    /// @notice One flag per launch promise; all must be true.
    function check() external view returns (bool[6] memory ok) {
        bytes32 admin = 0x00; // DEFAULT_ADMIN_ROLE
        ok[0] = hbr.totalSupply() == 100_000_000e18         // cap
            && !AC(address(hbr)).hasRole(admin, safe)       // renounced
            && !AC(address(hbr)).hasRole(admin, deployer);
        ok[1] = hbr.balanceOf(deployer) == 0;
        ok[2] = treasury.getMinDelay() == 2 days;
        ok[3] = treasury.hasRole(treasury.PROPOSER_ROLE(), address(gov))
            && !treasury.hasRole(admin, deployer);
        ok[4] = gov.votingDelay() == 43_200      // 1 day of Base blocks
            && gov.votingPeriod() == 302_400;     // 7 days
        ok[5] = gov.quorum(block.number - 1) == 4_000_000e18;
    }
}
```

Six flags, six promises: the supply is at its cap and neither the Safe nor the deployer holds HBR's admin role, so nobody can grant the mint role again; the deployer kept no HBR; the treasury waits two days; only the Governor can propose to the treasury and the deployer is not its admin; the Governor counts one day and seven days in Base blocks; and the quorum is the 4,000,000 HBR voters were told. (The first and last flags are launch-day checks: once holders burn HBR, the supply drops below the cap and the 4% quorum shrinks with it. The admin half of the first flag is what keeps the supply from climbing back.) It holds no funds and has no owner; `cast call $CHECK "check()(bool[6])"` answers from any node.

**After launch**, the monitors from [[threat-model]] watch every block: the supply invariant (and, once the phase-2 bridge to Solana is live, that HBR on Solana plus HBR in flight never exceeds what the Base lockbox holds, since HBR is never minted on Base, [[bridges]]), `CallScheduled` and `Upgraded` events, new proposals and sudden jumps in delegated votes, the pool's price against other venues and the treasury's health factor, the hash of the website bundle actually served, and Base's status. When one fires, the five-step runbook starts: detect and declare, contain (pause, cancel, roll the site back to the last signed release), communicate, eradicate and recover through the timelock, and publish a post-mortem.

> [!FACT] The platform Harbor launches on, as of September 2026
> Base is an L2BEAT Stage 1 rollup: its Security Council can upgrade instantly, forced inclusion takes up to 12 hours, and withdrawals to L1 take 5 days, about 1 day when both proof systems agree. The sequencer halted for 116 minutes on June 25, 2026, and for 20 more the next day. The median Base transaction cost about $0.001. These are the accepted rows of Harbor's trust register ([[l2-landscape]]); re-check them before you reuse them.

### ⑦ The recap card, and your own launch

Five formulas carried most of the launch. Move their inputs and watch the engine's answers:

::demo[capstone-recap]

> [!FORMULA] Harbor's recap card
> Supply and value: \(S = 10^{26}\) base units, \(\mathrm{FDV} = 0.02 \times 10^{8} = \$2{,}000{,}000\), \(\mathrm{MC}_0 = 0.02 \times 2 \times 10^{7} = \$400{,}000\). Pool: \(xy = k = 5 \times 10^{11}\), \(P = \$0.02\), 1,000 USDC \(\to\) 49,357.90 HBR. Treasury: \(\mathrm{HF} = 1.485\), liquidation at $1,818.18. DAO: quorum 4,000,000 HBR, \(T_{\min} = 10\) days, buy-the-quorum margin \(\approx 1.77\). Fees: \(21{,}000 \times 0.006 = 126\) gwei for Remi's transfer; \(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei for HBR's deployment. Proofs: \(\lceil \log_2 5{,}000 \rceil = 13\) hashes.

**Fork it for your own project.** The fastest way to own this lesson is to launch something small on a testnet, under your own name:

1. Write your requirements in numbers and fill the design canvas: actors, assets, the five powers, the trust register ([[design-method]]).
2. Rename the token, deploy it to Base Sepolia, and predict its address before you broadcast.
3. Generate your own airdrop list of 100 addresses, compute the root, and claim with a proof.
4. Seed a test pool, then try to sandwich your own swap at 5% slippage and at 0.5%.
5. Deploy a Governor and timelock with your own parameters, propose one transfer, and run it to execution.
6. Draw one attack tree, and deploy `HarborLaunchCheck` against your own contracts until all six flags read `true`.

> [!REMI] Launch week
> Seven days out, Remi runs the script at 09:00 UTC. The dry run predicts `0x81e2…DB18` and `0x8a10…1E6C`; the broadcast lands exactly there. In the days that follow the vesting wallets are funded, the airdrop holds 10,000,000 HBR against root `0x242d…a5f8` and the timelock answers only to the Governor. The day before launch Remi's key renounces its last role and the Safe's signers renounce HBR's admin role, so the supply can never grow again. On launch day, at 15:00, the pool opens at $0.02, and ten minutes later the claim page goes live. Sam is first again: 13 hashes, one transaction, 2,500 HBR. At 16:00 Remi calls `check()`: six times `true`. Then Remi turns the monitors on and, for the first time in months, closes the laptop.

## @analogy
Launching Harbor is like launching a ship. The hull is built and tested in dry dock (the testnet), inspected by surveyors who did not build it (the audit), and fitted out with instruments whose readings the crew can check (the verified source and the monitors). On launch day the order matters: the ship slides down the slipway before anyone loads cargo, the harbor pilot boards before it leaves the breakwater, and the owner hands the keys to a captain and a crew instead of steering it personally. The ship's papers — registry, tonnage, flag — are public, so any port can check them against the vessel in front of it. That is the launch standard: every artifact recomputable by a stranger.

The crew is the DAO, the logbook is the chain, the harbormaster's delay before leaving port is the timelock, and the insurer's inspection checklist is the pre-launch checklist.

Where the analogy breaks: a ship can return to dry dock and be refitted, but most of Harbor's launch is final the moment it is broadcast — the supply, the root, the addresses, the renounced roles. On the other hand, no shipyard can build an exact copy of the sea to rehearse in; a testnet and a forked mainnet let Remi rehearse the whole voyage, from the first transaction to the first vote, before a single real dollar sails.

## @misconceptions
- **"A launch is one day."** — It is a sequence of irreversible transactions spread over weeks, and the order is part of the design: deploy, wire, hand over, seed the pool, then open the claims.
- **"HBR has the same address on every chain because the code is the same."** — A `CREATE` address depends on the deployer's nonce. Remi's nonce 0 on Base was the thank-you, so HBR sits at `0x81e2…DB18` there and `0x4D68…Fc53` on Base Sepolia; one address everywhere needs a CREATE2 factory or a fresh deployer.
- **"Audited contracts make a safe launch."** — The largest recent losses came from keys, settings and signing interfaces. The handover, the Safe threshold, the timelock and the monitors matter as much as the audit.
- **"Once the DAO exists, nobody has power anymore."** — Power moved, it did not vanish: large holders and delegates vote, the admin Safe can still upgrade the shop behind a 48-hour delay, and the guardian can cancel. The design makes each power public and slow.
- **"The pool price is what HBR is worth."** — $0.02 is the ratio Remi chose for 5,000,000 HBR and 100,000 USDC; it moves with every trade, and a buy of 10,000 USDC already pays an average of about $0.0221, 10% above it. It is a starting point, not a valuation, and certainly not a forecast.

## @takeaways
- A launch is ready when every artifact can be recomputed by a stranger: the address from the nonce, the root from the list, the price from the reserves, the roles from the chain.
- The irreversible steps come in a designed order: deploy (HBR `0x81e2…DB18` at nonce 1 with the Safe as admin, Boats `0x8a10…1E6C` at nonce 2), wire, hand over (the Safe renounces HBR's admin, the deployer the timelock's), seed the pool at $0.02, then open the claims.
- Ownership ends up in two slow, public places: the DAO (quorum 4,000,000 HBR, 10 days minimum) and a 3-of-5 Safe behind a 48-hour timelock; the deployer keeps nothing, and nobody can mint HBR again.
- Incentives are checked with numbers: 12-month cliffs, LP tokens locked to month 48, a 0.5% default slippage, a health factor of 1.485, a quorum-buy margin of 1.77.
- After launch the job is monitoring and rehearsed response; the fastest way to learn all of this is to fork Harbor on a testnet and launch your own.

## @quiz
1. Why does the game config for Base mainnet use `0x81e2…DB18` rather than HBR's testnet address `0x4D68…Fc53`?
   - [ ] Because Base mainnet adds its chain id to every contract address
   - [ ] Because the mainnet deployment used a CREATE2 factory
   - [x] Because Remi's nonce 0 on Base mainnet was the 0.005 ETH thank-you, so the deployment used nonce 1
   - [ ] Because verification on Sourcify changes the address
   > A `CREATE` address is keccak256(rlp([sender, nonce]))[12:32]: no chain id, no code. On the testnet the deployment was Remi's first transaction; on mainnet it was the second. The mainnet address `0x4D68…Fc53` will never hold code.
2. Why does Harbor seed the HBR/USDC pool before the airdrop claims open?
   - [x] Because whoever creates the pool sets its first price, and an early claimer could otherwise set an absurd one
   - [ ] Because the airdrop contract reads the pool's price to decide how much to pay
   - [ ] Because claims cost less gas once a pool exists
   - [ ] Because the Governor needs the LP tokens to count votes
   > The first liquidity provider fixes the ratio of reserves. Seeding 5,000,000 HBR and 100,000 USDC first means the market starts at the designed \(\$0.02\) instead of a ratio chosen by the first player to claim.
3. Remi's first draft gave the pool's LP tokens straight to the DAO treasury. What did the design review object to?
   - [ ] LP tokens cannot legally be held by a DAO
   - [ ] The treasury would earn less in fees
   - [ ] Locked LP tokens raise the HBR price
   - [x] An attacker who buys the quorum pays USDC into that very pool, and a winning vote could hand over the LP tokens, so the attack would pay for itself
   > Buying 4,000,000 HBR costs $401,203.61 and pushes that money into the pool. If governance could withdraw the liquidity, the attacker would recover it plus the pool's original 100,000 USDC. Locking the LP tokens until month 48 breaks that loop.
4. The treasury deposits 10 ETH (illustrative $2,700) with a liquidation threshold of 82.5% and borrows 15,000 USDC. At what ETH price can it be liquidated?
   - [ ] $2,250.00
   - [x] $1,818.18
   - [ ] $1,500.00
   - [ ] $2,424.24
   > Liquidation happens when HF reaches 1: \(10 \times P \times 0.825 = 15{,}000\), so \(P = \$1{,}818.18\), 32.7% below $2,700. $2,424.24 is the liquidation price if the treasury borrowed 20,000 instead.
5. Sam wants to be sure the airdrop list is fair without trusting Harbor's website. What does Sam need to do?
   - [ ] Ask the studio for a signed statement
   - [ ] Wait until the Harbor Cup and compare balances
   - [x] Download the published list, rebuild the Merkle root and compare it with the contract's `merkleRoot()`
   - [ ] Check that the airdrop contract was audited
   > The contract stores one 32-byte root. If the rebuilt root from the published 5,000 rows equals `0x242d…a5f8` on chain, the list is exactly what the contract pays, and nobody can change it later: the root is immutable.
6. The shop wants Sam to approve spending with a permit. Which request is the safe one?
   - [ ] An unlimited amount that never expires, so Sam never has to sign again
   - [x] Exactly the item's price, with a deadline an hour away, for the shop's published address
   - [ ] An unlimited amount, but only on Base
   - [ ] Any amount, as long as the website shows a padlock
   > A permit's exposure is \(\min(\text{allowance}, \text{balance}) \times P\). An exact amount with a short deadline limits a stolen or phished signature to that one purchase; an unlimited, never-expiring one exposes everything Sam holds.

## @further
- [OpenZeppelin Contracts 5.x documentation](https://docs.openzeppelin.com/contracts/5.x/) — ERC20, ERC20Votes, VestingWallet, Governor and TimelockController, the parts Harbor is built from.
- [Safe documentation](https://docs.safe.global/) — thresholds, owners and transaction hashes for the admin Safe.
- [L2BEAT: Base](https://l2beat.com/scaling/projects/base) — the live trust profile of the chain Harbor launched on.
- [EIP-2612: Permit](https://eips.ethereum.org/EIPS/eip-2612) — the signed approvals the shop asks for.
- [Uniswap v2 core whitepaper](https://uniswap.org/whitepaper.pdf) — the constant-product pool behind the launch price.
- [Sourcify](https://sourcify.dev/) — source verification, the step that lets strangers read what was deployed.

## @next
You have launched Harbor end to end. Every formula, number and standard you used is worth keeping within reach — so the next page is exactly that: [[cheat-sheet]], each row linked back to the lesson that explains it.
