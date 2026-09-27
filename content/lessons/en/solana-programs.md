---
id: solana-programs
prereqs: solana, erc20, build-erc20
demo: solana-programs
---

# Building on Solana: Accounts, Programs & PDAs

## @hook
On Base, HBR is one contract holding one balance mapping. On Solana the same token would be a mint account plus a separate 165-byte account for every holder — and Remi's HBR account would sit at an address that nobody holds a key for. Why is it built that way, and how can a program sign for an address without a key?

## @bridge
[[solana]] showed the accounts model from the network's side: stateless programs, data in separate accounts, every transaction naming what it touches. Now we build on it. We open accounts byte by byte, pay their storage deposit, send a real instruction, derive addresses that only a program controls, write a small program, and design HBR for Solana — comparing each step with the ERC-20 from [[erc20]] and [[build-erc20]]. This lesson builds Idea ① — state: what an account holds and who may change it — and Idea ③ — ownership: keys, owner programs, and addresses that only a program can sign for.

## @intuition
Remi decides to try HBR on Solana's devnet and hits three surprises in the first hour.

**Surprise one: there is no token contract to deploy.** On Base, Remi wrote `HarborToken` and deployed it. On Solana, every token uses the same shared token program — the original SPL Token program or its successor, Token-2022. To create HBR, Remi creates a **mint account**: 82 bytes (plus any extensions) that record the total supply, the number of decimals, who may mint and who may freeze. The code that moves HBR is the same code that moves USDC.

**Surprise two: every holder needs their own account.** A balance is not a line in a mapping; it is a separate 165-byte **token account** that says “this account holds this many units of this mint, on behalf of this owner”. Sam cannot receive HBR until a token account for (Sam, HBR) exists, and whoever creates it must lock a storage deposit in it — 1,488,440 lamports at today's rate.

**Surprise three: that account lives at an address nobody has a key for.** Sam's HBR account is not at a random address; it is at an address computed from Sam's wallet, the token program and the HBR mint — the **associated token account**. Anyone can compute it, so Remi never has to ask Sam where to send HBR. And it is deliberately chosen *off* the ed25519 curve, so no private key for it can exist. Such an address is a **program-derived address (PDA)**: only the program it was derived for can “sign” for it.

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="An ERC-20 is one contract with a balance mapping; an SPL token is a mint account plus one token account per holder, all owned by one shared program">
<defs><marker id="solana-programs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="4" width="220" height="292" rx="10" class="fx-box2"/><rect x="232" y="4" width="464" height="292" rx="10" class="fx-box2"/>
<text x="14" y="24" class="fx-t-b">ERC-20 on Base</text><text x="244" y="24" class="fx-t-b">SPL / Token-2022 on Solana</text>
<rect x="14" y="36" width="200" height="176" rx="8" class="fx-hl"/><text x="114" y="56" text-anchor="middle" class="fx-t-b">HarborToken</text><text x="114" y="72" text-anchor="middle" class="fx-t-sm">one contract per token</text>
<text x="26" y="100" class="fx-t-sm fx-mono">totalSupply = 10^26</text><text x="26" y="122" class="fx-t-sm fx-mono">decimals = 18</text><text x="26" y="144" class="fx-t-sm fx-mono">balances[Remi] = …</text><text x="26" y="166" class="fx-t-sm fx-mono">balances[Sam] = 2,500 HBR</text><text x="26" y="188" class="fx-t-sm fx-mono">allowance[owner][spender]</text>
<text x="14" y="244" class="fx-t-sm">One contract, one mapping: a new</text><text x="14" y="260" class="fx-t-sm">holder is just one more storage slot.</text>
<rect x="244" y="36" width="232" height="62" rx="8" class="fx-gold"/><text x="360" y="55" text-anchor="middle" class="fx-t-b">HBR mint · 82 B + extensions</text><text x="360" y="72" text-anchor="middle" class="fx-t-sm">supply · decimals = 9</text><text x="360" y="88" text-anchor="middle" class="fx-t-sm">mint and freeze authority</text>
<rect x="488" y="36" width="198" height="62" rx="8" class="fx-blue"/><text x="587" y="55" text-anchor="middle" class="fx-t-b">Token-2022 program</text><text x="587" y="72" text-anchor="middle" class="fx-t-sm">one program for every token</text><text x="587" y="88" text-anchor="middle" class="fx-t-sm">owns mint + every HBR account</text>
<rect x="244" y="126" width="140" height="44" rx="8" class="fx-box"/><text x="314" y="145" text-anchor="middle" class="fx-t-b">Remi's wallet</text><text x="314" y="161" text-anchor="middle" class="fx-t-sm">owner: System program</text><rect x="440" y="118" width="246" height="60" rx="8" class="fx-ok"/><text x="563" y="136" text-anchor="middle" class="fx-t-b">Remi's HBR account · 165 B</text><text x="563" y="153" text-anchor="middle" class="fx-t-sm">fields: mint · owner · amount</text><text x="563" y="169" text-anchor="middle" class="fx-t-sm">address = ATA(Remi, Token-2022, mint)</text><line x1="440" y1="148" x2="387" y2="148" class="fx-line" marker-end="url(#solana-programs-ah)"/><text x="412" y="142" text-anchor="middle" class="fx-t-sm">owner</text>
<rect x="244" y="206" width="140" height="44" rx="8" class="fx-box"/><text x="314" y="225" text-anchor="middle" class="fx-t-b">Sam's wallet</text><text x="314" y="241" text-anchor="middle" class="fx-t-sm">owner: System program</text><rect x="440" y="198" width="246" height="60" rx="8" class="fx-ok"/><text x="563" y="216" text-anchor="middle" class="fx-t-b">Sam's HBR account · 165 B</text><text x="563" y="233" text-anchor="middle" class="fx-t-sm">fields: mint · owner · amount</text><text x="563" y="249" text-anchor="middle" class="fx-t-sm">address = ATA(Sam, Token-2022, mint)</text><line x1="440" y1="228" x2="387" y2="228" class="fx-line" marker-end="url(#solana-programs-ah)"/><text x="412" y="222" text-anchor="middle" class="fx-t-sm">owner</text>
<text x="244" y="284" class="fx-t-sm">Every holder needs one account: 165 B, a deposit of 1,488,440 lamports.</text>
</svg>
<figcaption>Figure 1 · The same token in two models. On Base, HBR is one contract with a mapping. On Solana, HBR is a mint account plus one token account per holder; the Token-2022 program owns all of them, and each token account's `owner` field names the wallet allowed to move it. Each holder's account sits at an address derived from (wallet, token program, mint).</figcaption>
</figure>

> [!REMI] The airdrop's hidden bill
> Harbor's airdrop sends 10,000,000 HBR to 5,000 players. On Base, each first transfer to a player writes one new storage slot, paid in gas. On Solana, Remi must first create 5,000 token accounts: \(5{,}000 \times 1{,}488{,}440 = 7{,}442{,}200{,}000\) lamports, about 7.44 SOL — roughly $930 at an illustrative $125 per SOL — locked as deposits. It is not lost: a closed account returns its deposit. But someone has to front it, and Harbor's budget has to say who.

> [!THINK] Why must a PDA be off the curve? What would go wrong if Sam's HBR account sat at an ordinary ed25519 public key?
> Predict before you open the answer.
> ---
> Whoever held the matching private key could sign as that address and bypass every rule the program enforces. A 32-byte string that is not a valid point on the curve cannot be anyone's public key, so no private key exists — not lost, not hidden, simply impossible. The only way to act for the address is the program that derived it, “signing” with the seeds.

We'll take it in seven parts:

- ① Accounts byte by byte, and rent
- ② Instructions and transactions
- ③ Program-derived addresses
- ④ Programs calling programs, and the checks you must write
- ⑤ A small Anchor program: Harbor Pass on Solana
- ⑥ Tokens: SPL Token, Token-2022 and associated token accounts
- ⑦ State of play (September 2026) and HBR on Solana

## @mechanics

### ① Accounts byte by byte, and rent

Every account has five fields: `lamports`, `data` (up to 10 MiB, growing by at most 10 KiB per instruction), `owner` (a program id), `executable` and `rent_epoch`. Two rules make the system safe. **Only the owner program may change an account's data or take lamports out of it**, while anyone may add lamports. And ownership is assigned when the account is created: the System program creates an account and hands it to a program, which from then on is the only code that can write it. A wallet is simply an account owned by the System program with no data.

**Rent** is really a storage deposit. Rent collection was switched off (SIMD-0084), so every account must hold at least the *rent-exempt minimum*, and closing an account returns it. The minimum is:

$$
m = (128 + d) \times \rho, \qquad \rho = 2 \times \rho_{\text{year}}
$$

where \(m\) is the minimum balance in lamports, \(d\) the number of data bytes, 128 a fixed allowance for the account's metadata, and \(\rho\) the price in lamports per byte. Historically \(\rho\) was explained as a per-byte-year rate \(\rho_{\text{year}} = 3{,}480\) lamports times two years, so \(\rho = 6{,}960\); SIMD-0194 renamed the constant to `lamports_per_byte` and dropped the “two years” story. SIMD-0437 cuts \(\rho\) by 90% in five steps: 6,960 → 6,333 (September 3, 2026) → **5,080 (September 11, 2026, live)** → 2,575 → 1,322 → 696. Steps three to five are delayed to Agave 4.4, planned for November 2026.

> [!EXAMPLE] One token account, before and after the cut
> A token account holds \(d = 165\) bytes. Today: \((128 + 165) \times 5{,}080 = 293 \times 5{,}080 = 1{,}488{,}440\) lamports = 0.00148844 SOL — exactly what `getMinimumBalanceForRentExemption(165)` returned on September 27, 2026. Before September 3: \(293 \times 6{,}960 = 2{,}039{,}280\) lamports, the famous 0.00203928 SOL, now 27% out of date. After all five steps: \(293 \times 696 = 203{,}928\) lamports. An 82-byte mint needs \(210 \times 5{,}080 = 1{,}066{,}800\) lamports today, and an empty account \(128 \times 5{,}080 = 650{,}240\). In the course engine this is `rentExemptLamports(165, 2540)`.

::demo[solana-programs-rent]

Compare Ethereum: a new storage slot costs 20,000 gas once and is never refunded unless it is cleared ([[storage-layout]]). Solana charges storage as a deposit you get back, which is why well-behaved programs close accounts they no longer need.

### ② Instructions and transactions

A program is called with an **instruction**: the program id, a list of accounts, and some bytes of data. In Rust the SDK type is essentially this (simplified):

```rust
// The instruction types from the Solana SDK (simplified)
pub struct Instruction {
    pub program_id: Pubkey,
    pub accounts: Vec<AccountMeta>,
    pub data: Vec<u8>,
}

pub struct AccountMeta {
    pub pubkey: Pubkey,
    pub is_signer: bool,
    pub is_writable: bool,
}
```

Here is Sam sending Remi 100 HBR on Solana, with HBR as a Token-2022 mint using 9 decimals. The instruction is `TransferChecked`, number 12 in the token instruction set. Its data is ten bytes: the tag, the amount as a little-endian 64-bit integer (\(100 \times 10^{9} = \texttt{0x174876E800}\)), and the decimals. Naming the mint and its decimals in the instruction lets the program refuse a transfer whose wallet got the decimals wrong, instead of sending a thousand times too much.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Anatomy of one Solana instruction: a program id, a list of accounts with signer and writable flags, and a few bytes of data">
<rect x="8" y="10" width="120" height="36" rx="8" class="fx-blue"/><text x="68" y="33" text-anchor="middle" class="fx-t-b">program id</text><rect x="136" y="10" width="556" height="36" rx="8" class="fx-box"/><text x="150" y="33" class="fx-t">Token-2022 (index #4 in the message)</text>
<rect x="8" y="56" width="120" height="98" rx="8" class="fx-ok"/><text x="68" y="110" text-anchor="middle" class="fx-t-b">accounts</text>
<rect x="136" y="56" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="72" class="fx-t-b">#1</text><text x="190" y="72" class="fx-t">Sam's HBR account</text><text x="680" y="72" text-anchor="end" class="fx-t-hl">writable</text><rect x="136" y="81" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="97" class="fx-t-b">#3</text><text x="190" y="97" class="fx-t">HBR mint</text><text x="680" y="97" text-anchor="end" class="fx-t-sm">read-only</text><rect x="136" y="106" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="122" class="fx-t-b">#2</text><text x="190" y="122" class="fx-t">Remi's HBR account</text><text x="680" y="122" text-anchor="end" class="fx-t-hl">writable</text><rect x="136" y="131" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="147" class="fx-t-b">#0</text><text x="190" y="147" class="fx-t">Sam's wallet</text><text x="680" y="147" text-anchor="end" class="fx-t-ok">signer</text>
<rect x="8" y="166" width="120" height="50" rx="8" class="fx-hl"/><text x="68" y="196" text-anchor="middle" class="fx-t-b">data (10 bytes)</text>
<rect x="136" y="166" width="150" height="50" rx="6" class="fx-bad"/><text x="211" y="186" text-anchor="middle" class="fx-mono fx-t-b">0c</text><text x="211" y="206" text-anchor="middle" class="fx-t-sm">tag 12 = TransferChecked</text>
<rect x="292" y="166" width="300" height="50" rx="6" class="fx-hl"/><text x="442" y="186" text-anchor="middle" class="fx-mono fx-t-b">00 e8 76 48 17 00 00 00</text><text x="442" y="206" text-anchor="middle" class="fx-t-sm">amount = 100 × 10^9 · u64, little-endian</text>
<rect x="598" y="166" width="94" height="50" rx="6" class="fx-ok"/><text x="645" y="186" text-anchor="middle" class="fx-mono fx-t-b">09</text><text x="645" y="206" text-anchor="middle" class="fx-t-sm">decimals</text>
<text x="8" y="240" class="fx-t-sm">The same payment as an ERC-20 call: selector + address + amount = 68 bytes; the accounts are implied.</text>
</svg>
<figcaption>Figure 2 · One instruction, three parts. The four accounts appear in the order `TransferChecked` expects — source, mint, destination, owner — as indices into the transaction's account table. Compare Sam's USDC transfer on Base ([[abi-calldata]]): 68 bytes of calldata, and the contract works out which storage it touches by itself.</figcaption>
</figure>

A **transaction** wraps instructions in a message: a three-byte header (how many signatures are required, how many signed accounts are read-only, how many unsigned accounts are read-only), the account table, a recent blockhash that expires after 150 slots, and the instructions compiled to indices. Signers and writable accounts come first in the table, so the header alone tells the runtime which locks to take. Sam's transfer is a 214-byte message plus one 64-byte signature — 279 bytes in all, well under the 1,232-byte limit of the legacy format — and the transaction's id is simply its first signature written in base58. All instructions succeed or fail together, and the fee is paid either way. Build and sign it for real:

::demo[solana-programs-tx]

### ③ Program-derived addresses

A PDA is found by hashing a list of seeds, one extra byte called the *bump*, the program id and a fixed marker string, and keeping the result only if it is **not** a valid ed25519 point:

$$
\text{PDA} = \mathrm{SHA256}\big(s_1 \,\|\, \cdots \,\|\, s_n \,\|\, b \,\|\, \text{programId} \,\|\, \texttt{"ProgramDerivedAddress"}\big) \notin \mathcal{E}
$$

where \(s_1 \dots s_n\) are the seeds (at most 16 including the bump, each at most 32 bytes), \(b\) is the bump byte, \(\|\) is concatenation and \(\mathcal{E}\) is the set of 32-byte strings that decode to points on the ed25519 curve. `find_program_address` tries \(b = 255, 254, \dots\) and returns the first off-curve result; that \(b\) is the **canonical bump**. Roughly half of all 32-byte strings decode to curve points, so each try is a coin flip:

$$
\Pr[\text{off curve}] \approx \tfrac12, \qquad \E[\text{tries}] = \sum_{k \ge 1} k \left(\tfrac12\right)^{k} = 2
$$

where \(k\) is the try on which the first off-curve hash appears; the chance that all 256 bumps fail is \(2^{-256}\).

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="Finding a PDA: hash the seeds, the bump, the program id and a fixed marker; keep the first result that is not a point on the ed25519 curve">
<defs><marker id="solana-programs-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="20" width="70" height="34" rx="6" class="fx-blue"/><text x="43" y="42" text-anchor="middle" class="fx-t-sm">seeds</text><text x="83" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="88" y="20" width="60" height="34" rx="6" class="fx-bad"/><text x="118" y="42" text-anchor="middle" class="fx-t-sm">bump</text><text x="153" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="158" y="20" width="86" height="34" rx="6" class="fx-btc"/><text x="201" y="42" text-anchor="middle" class="fx-t-sm">program id</text><text x="249" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="254" y="20" width="176" height="34" rx="6" class="fx-box"/><text x="342" y="42" text-anchor="middle" class="fx-t-sm">"ProgramDerivedAddress"</text>
<line x1="440" y1="37" x2="470" y2="37" class="fx-line" marker-end="url(#solana-programs-ah3)"/><rect x="474" y="20" width="96" height="34" rx="6" class="fx-hl"/><text x="522" y="42" text-anchor="middle" class="fx-t-b">SHA-256</text>
<line x1="522" y1="54" x2="522" y2="80" class="fx-line" marker-end="url(#solana-programs-ah3)"/><rect x="412" y="82" width="220" height="36" rx="18" class="fx-gold"/><text x="522" y="105" text-anchor="middle" class="fx-t-b">a valid ed25519 point?</text>
<path d="M412,100 H113 V58" fill="none" class="fx-line-bad fx-dash" marker-end="url(#solana-programs-ah3)"/><text x="402" y="136" text-anchor="end" class="fx-t-bad">yes: a private key could exist</text><text x="402" y="154" text-anchor="end" class="fx-t-bad">→ bump − 1, try again</text>
<line x1="522" y1="118" x2="522" y2="160" class="fx-line-ok" marker-end="url(#solana-programs-ah3)"/><rect x="372" y="162" width="300" height="30" rx="8" class="fx-ok"/><text x="522" y="182" text-anchor="middle" class="fx-t-ok">no: PDA ✓ — nobody has its key</text>
<text x="8" y="218" class="fx-t-sm">Harbor vault ["vault"]: bump 255 on curve · 254 on curve · 253 off curve → PDA 3M49…jVst</text>
</svg>
<figcaption>Figure 3 · The PDA loop. Each bump is one SHA-256 plus one curve check; landing on the curve means a private key could exist, so the loop moves on. The main demo below runs this exact loop with the real ed25519 check.</figcaption>
</figure>

> [!EXAMPLE] Three PDAs, computed live
> - The textbook example: seeds `["vault", Remi]` under the Token program id give `Dt4DrczbUoRwjX5R12iKPCo9fasrHXhXmsfFQ1kkGkrX` on the first try (bump 255). (A pure derivation example — the Token program itself never uses this address.)
> - Harbor Pass's vault: seed `["vault"]` under the teaching program id `AhC4…2rAj`. Bumps 255 and 254 land on the curve; 253 is off it: `3M49FMjCW7N8pC8cCqWkStRsC4bMxtvZV4oF4B3FjVst`, three tries.
> - Sam's pass: `["pass", Sam]` under the same program gives `DyeemPmEqTDJoqrRFHX393vAbhVdXnRv6LxRQXrDC4Y9` with bump 254.
> Over 2,000 random seeds the engine needed 1.99 tries on average, and 1,014 of them succeeded on the first try — the coin-flip model in action. All three addresses match @solana/web3.js.

Finding costs compute: `create_program_address` costs 1,500 compute units, and `find_program_address` adds 1,500 for every failed bump, so programs store the canonical bump and re-check it cheaply.

> [!WARN] Two classic PDA bugs
> **Non-canonical bumps.** Bumps below the canonical one can also produce valid off-curve addresses for the same seeds. A program that accepts any bump the user supplies lets one user create several “unique” accounts; always derive or verify the canonical bump. **Ambiguous seeds.** Seeds are concatenated with no length prefix, so `["ab", "c"]` and `["a", "bc"]` are the same bytes and give the same address (`6o11…FdNi` under the Harbor program). Two variable-length user inputs as seeds can collide; use fixed-length seeds such as 32-byte public keys, or add separators.

### ④ Programs calling programs, and the checks you must write

A program can call another program with a **cross-program invocation (CPI)**. Privileges flow through: an account that signed the outer transaction is still a signer inside the call, and a writable account stays writable. `invoke_signed` adds one more power: the calling program can pass the seeds and bump of a PDA derived from its *own* id, and the runtime treats that PDA as a signer. That is how a program-owned vault pays out without anyone holding a key. The documentation lists an instruction stack depth of 5 for nested calls (9 with SIMD-0268), and reentrancy is limited to a program calling itself directly.

The flip side of passing accounts in explicitly is that **the attacker chooses which accounts to pass**. On Ethereum a contract's storage is private and `msg.sender` is supplied by the protocol ([[vulnerabilities]]). On Solana a program must check, for every account it receives:

- **owner** — is this account really owned by the program I expect (my program, or the token program)?
- **signer** — did the authority actually sign?
- **type** — is this the kind of account I think it is, not another account with a compatible layout?
- **address** — is this PDA derived from the seeds and canonical bump I expect?
- **program id** — is the program I am about to call the real token program, not an impostor passed in by the user?
- **closing** — when an account is closed, is its data wiped and its lamports moved, so it cannot be revived in the same transaction?

Programs also have an admin key. Programs deployed with the upgradeable loader can be replaced by whoever holds the **upgrade authority**; revoking it makes the program immutable. That authority is as powerful as a proxy admin on Ethereum ([[deploy-upgrade]]) and deserves the same multisig and timelock. DefiLlama classifies the largest 2026 loss on a Solana protocol — Drift, about $295M on April 1, 2026 — as an access-control and upgrade hijack.

### ⑤ A small Anchor program: Harbor Pass on Solana

**Anchor** is the main framework for Solana programs: it generates the boilerplate and turns most of the checks above into declarations. Here is the Solana cousin of the `HarborPass` contract from [[solidity-basics]]: a player pays 0.1 SOL into a vault and receives a pass account at a PDA of their own. It is simplified, written in the long-standing Anchor style, and not compiled here — check the current Anchor documentation for exact v1 syntax. The program id and the admin key are teaching keys: public, never fund them.

```rust
// Simplified Anchor program (classic Anchor style; not compiled here)
use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

declare_id!("AhC4KEUx6mg552wNuAjt4qvL5cZgaDPEazNVLGZR2rAj");

const PRICE: u64 = 100_000_000; // 0.1 SOL in lamports
const ADMIN: Pubkey =
    pubkey!("FQL3x5pyKC1GA4f9PRpXuKoq1ntAippDrHz1su6cyG36");

#[program]
pub mod harbor_pass {
    use super::*;

    pub fn buy_pass(ctx: Context<BuyPass>) -> Result<()> {
        // player → vault PDA, through the System program
        let cpi = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            Transfer {
                from: ctx.accounts.player.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        transfer(cpi, PRICE)?;
        let pass = &mut ctx.accounts.pass;
        pass.owner = ctx.accounts.player.key();
        pass.bought_at = Clock::get()?.unix_timestamp;
        pass.bump = ctx.bumps.pass;
        Ok(())
    }
    // … withdraw (next block)
}
```

The vault is a PDA with no private key, so paying out needs `invoke_signed`, which Anchor spells `CpiContext::new_with_signer`:

```rust
// fragment: inside `pub mod harbor_pass`
pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
    let bump = [ctx.bumps.vault];
    let seeds: &[&[u8]] = &[b"vault".as_ref(), bump.as_ref()];
    let signer = &[seeds];
    let cpi = CpiContext::new_with_signer(
        ctx.accounts.system_program.to_account_info(),
        Transfer {
            from: ctx.accounts.vault.to_account_info(),
            to: ctx.accounts.admin.to_account_info(),
        },
        signer,
    );
    transfer(cpi, amount) // the vault signs with its seeds
}
```

The account declarations carry the security checks:

```rust
#[derive(Accounts)]
pub struct BuyPass<'info> {
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(
        init,
        payer = player,
        space = 8 + Pass::INIT_SPACE,
        seeds = [b"pass", player.key().as_ref()],
        bump
    )]
    pub pass: Account<'info, Pass>,
    #[account(mut, seeds = [b"vault"], bump)]
    pub vault: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut, address = ADMIN @ HarborError::NotAdmin)]
    pub admin: Signer<'info>,
    #[account(mut, seeds = [b"vault"], bump)]
    pub vault: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Pass {
    pub owner: Pubkey,  // 32 bytes
    pub bought_at: i64, // 8 bytes
    pub bump: u8,       // 1 byte
}

#[error_code]
pub enum HarborError {
    #[msg("only the Harbor admin may withdraw")]
    NotAdmin,
}
```

Read the declarations as a checklist. `Signer` verifies a signature. `init` creates the pass account through the System program, paid by the player, and fails if it already exists — so each wallet can hold at most one pass, with no extra bookkeeping. `seeds` and `bump` make Anchor re-derive the PDA and reject any other address. `Account<'info, Pass>` checks that the account is owned by this program and carries `Pass`'s type tag. The pass holds \(8 + 32 + 8 + 1 = 49\) bytes, so its deposit is \((128 + 49) \times 5{,}080 = 899{,}160\) lamports, paid by the player and refundable if the pass is ever closed. One runtime rule still bites: a withdrawal must leave the vault with either zero lamports or at least the empty-account minimum of 650,240 lamports, because accounts may not drop into a rent-paying state.

> [!DEEP] What Anchor writes into every account
> Anchor prefixes each account with an 8-byte *discriminator*: by default the first 8 bytes of \(\mathrm{SHA256}(\texttt{"account:Pass"})\), which is `28f78c71380e392c`. Instructions get one too: the first 8 bytes of \(\mathrm{SHA256}(\texttt{"global:buy\_pass"})\) = `3990dab6432aea7c` lead every `buy_pass` call's data, playing the role of Solidity's 4-byte selector ([[abi-calldata]]). The account discriminator is what stops “type cosplay”: passing some other 49-byte account that happens to look like a `Pass`.

### ⑥ Tokens: SPL Token, Token-2022 and associated token accounts

Two token programs exist side by side: the original **SPL Token** program (`TokenkegQ…VQ5DA`) and **Token-2022**, also called Token Extensions (`TokenzQd…uEb`). Associated token accounts come from the ATA program (`ATokenGP…8knL`), with seeds `[wallet, token program id, mint]`. The two account layouts are fixed:

| Account | Field | Bytes | Meaning |
|---|---|---|---|
| Mint (82 B) | mint authority | 36 | optional key (4-byte flag + 32) that may mint |
| | supply | 8 | total units in existence (u64) |
| | decimals | 1 | display scaling |
| | is_initialized | 1 | set once |
| | freeze authority | 36 | optional key that may freeze accounts |
| Token account (165 B) | mint · owner | 32 + 32 | which token, which wallet controls it |
| | amount | 8 | balance in base units (u64) |
| | delegate · state | 36 + 1 | one optional delegate; initialized or frozen |
| | is_native · delegated amount | 12 + 8 | wrapped SOL marker; the delegate's allowance |
| | close authority | 36 | optional key that may close the account |

Set against ERC-20 ([[erc20]]), the differences are sharp:

| Question | ERC-20 on Base | SPL / Token-2022 on Solana |
|---|---|---|
| Where is the code? | one contract per token | one shared program for all tokens |
| Where is Sam's balance? | a mapping entry in the token contract | Sam's own 165-byte token account |
| Cost of a new holder | a new storage slot (gas, not refunded) | a deposit of 1,488,440 lamports (refundable) |
| Letting someone spend | `approve` per spender, many at once | one delegate per token account, with an amount |
| Largest amount | `uint256` | `u64`: at most \(2^{64} - 1\) base units |

That last row decides HBR's decimals on Solana. Base units must fit in 64 bits:

$$
10^{8} \times 10^{d} \le 2^{64} - 1 \approx 1.8 \times 10^{19} \quad\Longrightarrow\quad d \le 11
$$

where \(10^{8}\) is HBR's maximum supply in whole tokens and \(d\) the number of decimals. With 18 decimals HBR would need \(10^{26}\) base units — more than five million times what a `u64` can hold (\(10^{26} / 1.8 \times 10^{19} \approx 5.4 \times 10^{6}\)). So a Solana HBR uses, say, 9 decimals (\(10^{17}\) base units), and any bridge between Base and Solana must convert between 18 and 9 decimals and handle the dust below \(10^{-9}\) HBR ([[bridges]]).

**Token-2022 extensions** add features to a mint or an account; most must be chosen when the mint is created. Mint extensions include transfer fees, transfer hooks (call a program on every transfer), metadata pointer and on-mint metadata, non-transferable tokens, a permanent delegate, interest-bearing and scaled display amounts, a default frozen state, and pausing. Several of these are exactly the red flags of [[token-features]]: a permanent delegate can move anyone's tokens, and a transfer fee breaks the accounting of pools and lending markets. **Confidential transfers** (encrypted amounts with zero-knowledge proofs) were disabled in June 2025 after a flaw was found in the ZK ElGamal proof program; whether they are usable again could not be confirmed as of September 2026, so do not plan on them.

### ⑦ State of play (September 2026) and HBR on Solana

> [!FACT] The Solana developer stack, as of September 2026
> - **Anchor** moved to `solana-foundation/anchor`; v1.0.0, “the first stable major release”, shipped April 2, 2026, and v1.2.0 on September 4, 2026. Pinocchio and plain Rust are the lower-level alternatives.
> - **p-token** (SIMD-0266), a backward-compatible rewrite of SPL Token, is listed as shipped in May 2026: a transfer costs 76 compute units instead of 4,645.
> - **Token-2022** v11.1.0 was released September 23, 2026. **v1 transactions** (4,096 bytes, up to 64 inline accounts) have been live since September 15, 2026.
> - **Rent**: step 2 of SIMD-0437 is live (5,080 lamports per byte); steps 3–5 are planned for Agave 4.4, November 2026 at the earliest.
> - **Supply-chain risk**: in December 2024, malicious versions 1.95.6 and 1.95.7 of `@solana/web3.js` stole keys from projects that installed them. Pin dependency versions.

Put together, a Solana HBR would look like this. A Token-2022 mint with the metadata pointer and on-mint metadata (name “Harbor”, symbol HBR, a URI), 9 decimals, and no transfer fee, transfer hook or permanent delegate — nothing that would scare an exchange, a pool or a careful holder. No freeze authority, so holders need not trust Harbor not to freeze them. The mint authority held by the bridge's minting program under a multisig, or revoked once supply is fixed, just as the Base contract's roles sit behind a multisig. Player accounts as ATAs, with the airdrop's 7.44 SOL of deposits budgeted. Game logic such as passes and boats in an Anchor program whose upgrade authority sits behind the same multisig and timelock as the Base contracts. Whether any of this is worth a second codebase is the question for [[choosing-a-chain]].

## @analogy
Think of a vast public locker hall. Every locker has a small brass plate listing four things: how many coins of deposit sit inside (`lamports`), what is in the drawer (`data`), which machine is allowed to open the drawer (`owner`), and whether the locker is itself a machine (`executable`). Machines hold nothing of their own; to do any work you wheel the lockers they need up to them, and the machine refuses to open any drawer whose plate names a different machine.

A token is one machine — the token machine — shared by everyone. HBR is a single “mint” locker saying how many HBR exist; each player's HBR sits in a separate locker whose plate says “token machine” and whose drawer says “belongs to Sam”. Renting a locker needs a deposit, returned when you hand the locker back. And some lockers have no keyhole at all: their numbers are chosen so that no key could ever fit, and they open only when the machine that numbered them presents the right paperwork (seeds). That is a PDA.

Where it breaks: in a real hall a thief could force a locker or forge paperwork; here the rules are checked by every validator, and “no keyhole” is a mathematical fact, not a design choice that could be undone. The weak point moves to the machines themselves: a machine that forgets to read the brass plate before opening a drawer is exactly the bug that section ④ warns about.

## @misconceptions
- **“Deploying a token on Solana means deploying a token contract.”** — Every SPL token uses the same shared program; you create a mint account (82 bytes plus extensions), not new code.
- **“Rent is an ongoing fee that slowly drains accounts.”** — Rent collection is disabled; every account must hold a refundable deposit, returned when it is closed. And it was cut in September 2026: a token account now needs 1,488,440 lamports, not 0.00203928 SOL.
- **“A PDA is an address whose private key the program keeps secret.”** — No private key exists at all: a PDA is chosen off the ed25519 curve. The program acts for it by presenting the seeds and bump through `invoke_signed`.
- **“You can send HBR to any Solana wallet address directly.”** — Tokens live in token accounts, not in the wallet account. The recipient's associated token account must exist; senders usually create it and pay the deposit.
- **“HBR can keep its 18 decimals on Solana.”** — Token amounts are `u64`; 100 million tokens allow at most 11 decimals, so a bridge must convert 18 ↔ fewer decimals.
- **“Anchor makes programs secure.”** — It turns common checks into declarations, but the program still has to declare the right owners, signers, seeds and CPI targets; upgrade authorities remain admin keys.

## @takeaways
- A Solana account has five fields; only its owner program may change its data or take its lamports, and programs are stateless code that act on accounts passed in explicitly.
- Storage is a refundable deposit: \(m = (128 + d) \times \rho\) with \(\rho = 5{,}080\) lamports per byte since September 11, 2026 — 1,488,440 lamports for a 165-byte token account.
- An instruction is a program id, account metas with signer and writable flags, and data; Sam's `TransferChecked` for 100 HBR is 10 bytes of data in a 279-byte transaction.
- A PDA is a SHA-256 of seeds, bump, program id and a marker that lands off the ed25519 curve; each try is a coin flip, about 2 tries on average, and only the program can sign for it with `invoke_signed`.
- An SPL token is a mint plus one token account per holder, found at a derived associated token address; amounts are `u64`, so HBR on Solana needs at most 11 decimals and a bridge that converts.
- Because callers choose the accounts, programs must check owners, signers, types, seeds and CPI targets; Anchor declares most of these, and upgrade authorities are admin keys.

## @quiz
1. Remi airdrops 2,500 HBR to Sam on Solana, and Sam has never held HBR. What must happen first?
   - [ ] Sam must sign a transaction approving Remi as a spender
   - [ ] Nothing — tokens can be sent to any wallet address
   - [x] Sam's associated token account for HBR must be created, and someone pays its refundable deposit
   - [ ] Remi must deploy a copy of the token program for HBR
   > Balances live in token accounts. The sender usually creates the recipient's ATA (its address is derivable from Sam's wallet, the token program and the mint) and pays the 1,488,440-lamport deposit.
2. Why must a PDA lie off the ed25519 curve?
   - [x] So that no private key for it can exist, leaving the deriving program as the only party that can sign for it
   - [ ] So that it is shorter than a normal address
   - [ ] So that it costs less rent
   - [ ] So that validators can find it faster
   > An off-curve 32-byte string is not anyone's public key, so no key exists. The program signs for it by presenting its seeds and bump in `invoke_signed`.
3. A program derives a player's vault from the seeds `[playerName, boatName]`, both free-form strings. What can go wrong?
   - [ ] The derivation fails for names longer than 8 characters
   - [ ] Nothing: seeds are hashed, so collisions are impossible
   - [ ] The vault ends up on the curve and gets a private key
   - [x] Different players can collide on the same vault, because seeds are concatenated without lengths: "ab" + "c" equals "a" + "bc"
   > The hash sees only the concatenated bytes. Use fixed-length seeds (public keys, fixed-width integers) or separators, and always verify the canonical bump.
4. A 165-byte token account holds 1,488,440 lamports on September 27, 2026. What happens to them when the account is closed?
   - [ ] They are burned as the final storage fee
   - [x] They are returned — the minimum balance is a deposit, not a fee
   - [ ] They go to the validator that processes the close
   - [ ] They stay locked until the next rent-cut step
   > Rent collection is disabled; the rent-exempt minimum is a refundable deposit. Closing an account moves its lamports to the destination the close authority chooses.
5. HBR has 18 decimals on Base and a maximum supply of 100,000,000. Why can't a Solana HBR mint use 18 decimals too?
   - [ ] Token-2022 forbids more than 9 decimals for any token
   - [ ] Base units on Solana are counted in lamports
   - [x] Amounts are u64: \(10^{26}\) base units exceed \(2^{64} - 1 \approx 1.8 \times 10^{19}\), so at most 11 decimals fit
   - [ ] Bridges cannot carry tokens with 18 decimals
   > \(10^{8} \times 10^{d} \le 1.8 \times 10^{19}\) gives \(d \le 11\). A bridge must then convert between 18 and the Solana decimals.
6. In Anchor, what does declaring an account as `Account<'info, Pass>` check that a raw `AccountInfo` does not?
   - [ ] That the account signed the transaction
   - [x] That the account is owned by this program and starts with `Pass`'s 8-byte discriminator
   - [ ] That the account holds at least 0.1 SOL
   - [ ] That the account's address is on the ed25519 curve
   > The owner and discriminator checks stop an attacker from passing some other account with a compatible layout (type cosplay). Signatures are checked by `Signer`, PDAs by `seeds` and `bump`.

## @further
- [Solana docs: accounts](https://solana.com/docs/core/accounts) — the five fields, ownership rules and size limits.
- [Solana docs: program derived addresses](https://solana.com/docs/core/pda) — seeds, bumps, canonical bumps and compute costs.
- [Solana docs: token extensions](https://solana.com/docs/tokens/extensions) — every Token-2022 extension and when it must be enabled.
- [SIMD-0437: incremental rent reduction](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0437-incremental-rent-reduction.md) — the five-step cut from 6,960 to 696 lamports per byte.
- [Anchor releases](https://github.com/solana-foundation/anchor/releases) — v1.0 (April 2026) onwards, with migration notes.
- [Token-2022 source](https://github.com/solana-program/token-2022) — the program, its extensions and its releases.

## @next
On Solana a program has to check by hand that each account belongs to it, that the right key signed and that no asset is counted twice; forget one check and it is a bug. What if the language itself refused to copy or lose an asset? [[move-chains]] looks at Sui and Aptos, where coins are resources the compiler will not let you duplicate or drop.
