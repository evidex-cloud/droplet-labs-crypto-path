---
id: staying-safe
prereqs: why-crypto, wallets-keys, first-transaction, custody
demo: staying-safe
---

# Staying Safe: Phishing, Scams & Signing Traps

## @hook
Mallory cannot break Remi's key: guessing it takes \(2^{128}\) tries. So Mallory attacks the person instead. A fake “Base airdrop” page asks Remi to sign one harmless-looking message. Had Remi signed, Mallory could have taken every USDC Remi will ever hold, without Remi paying a cent of gas or seeing anything happen. This lesson is about reading what you sign.

## @bridge
[[custody]] decided where Harbor's keys live and how many must agree. Every setup still depends on people approving the right thing: Bybit showed that a threshold does not help when every signer is fooled. This lesson builds Idea ③ — ownership, because a signature is ownership in action — and Idea ④ — incentives: attackers follow the money and pick the cheapest attack that works. We catalog the threats with dated numbers and the defenses that actually work; the cryptography under them starts in [[hashes]].

## @intuition
Here is the one idea that organizes the whole lesson: **an attacker who cannot steal your key needs you to use it for them.** Almost every scam ends in one of three requests.

1. **“Give me the words.”** A fake support agent, a fake wallet app, a form that promises to “validate” or “sync” your wallet. No legitimate person or product ever asks for a seed phrase.
2. **“Send me the money.”** An investment platform that shows fantastic gains and then demands a “tax” to withdraw; a look-alike address pasted instead of the real one.
3. **“Sign this.”** The sneakiest: a signature that looks like a login or a claim, but grants someone else the power to move your tokens: an approval, a permit, an NFT operator, an EIP-7702 delegation.

The third kind works because of how tokens are built. An ERC-20 token lets you **approve** another address to spend your tokens up to an **allowance** ([[erc20]]). That is how exchanges and shops pull payment. It is also exactly what a thief wants. And since 2020 many tokens, USDC included, accept a **permit**: an approval made by an off-chain signature that anyone can submit later. Signing a permit costs nothing and nothing visible happens, which makes it the perfect trap.

> [!REMI] Mallory's “Base airdrop”
> A week after the first pass sales, Remi gets a message: “Base is airdropping to early builders, claim before Friday.” The link opens a page that looks like Base's own. It asks Remi to connect and “sign to verify eligibility”. The wallet shows a typed-data request titled **Permit**: token USD Coin on Base, `spender 0x1C95…35af`, `value 115792089237…639935` (that is \(2^{256}-1\), the largest possible number), `deadline 1924992000` (January 1, 2031). Remi reads it: an unknown spender, the largest possible amount, valid until 2031. Remi rejects, closes the tab, and tells Sam. (Mallory's address is a teaching address — public, never fund it.)

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="Sequence of a permit-phishing drain: the fake page, the off-chain signature, Mallory's permit and transferFrom calls, and the USDC contract">
<defs><marker id="staying-safe-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="120" height="40" rx="8" class="fx-hl"/><text x="70" y="35" text-anchor="middle" class="fx-t-b">Remi's wallet</text>
<rect x="190" y="10" width="130" height="40" rx="8" class="fx-bad"/><text x="255" y="35" text-anchor="middle" class="fx-t-b">fake airdrop page</text>
<rect x="335" y="10" width="100" height="40" rx="8" class="fx-bad"/><text x="385" y="35" text-anchor="middle" class="fx-t-b">Mallory</text>
<rect x="545" y="10" width="130" height="40" rx="8" class="fx-btc"/><text x="610" y="35" text-anchor="middle" class="fx-t-b">USDC contract</text>
<line x1="70" y1="50" x2="70" y2="238" class="fx-line-muted fx-dash"/><line x1="255" y1="50" x2="255" y2="238" class="fx-line-muted fx-dash"/><line x1="385" y1="50" x2="385" y2="238" class="fx-line-muted fx-dash"/><line x1="610" y1="50" x2="610" y2="238" class="fx-line-muted fx-dash"/>
<line x1="255" y1="78" x2="73" y2="78" class="fx-line-bad" marker-end="url(#staying-safe-ah)"/><text x="162" y="71" text-anchor="middle" class="fx-t-bad">① “sign to verify”</text>
<path d="M70,94 h36 v18 h-33" fill="none" class="fx-line-hl" marker-end="url(#staying-safe-ah)"/><text x="114" y="104" class="fx-t-hl">② signs a Permit</text><text x="114" y="119" class="fx-t-sm">(free, off-chain)</text>
<line x1="70" y1="146" x2="252" y2="146" class="fx-line" marker-end="url(#staying-safe-ah)"/><text x="162" y="139" text-anchor="middle" class="fx-t-sm">③ signature (65 bytes)</text>
<line x1="255" y1="170" x2="382" y2="170" class="fx-line" marker-end="url(#staying-safe-ah)"/><text x="320" y="163" text-anchor="middle" class="fx-t-sm">④ forwarded</text>
<line x1="385" y1="198" x2="607" y2="198" class="fx-line-bad" marker-end="url(#staying-safe-ah)"/><text x="497" y="191" text-anchor="middle" class="fx-t-bad">⑤ permit(Remi, Mallory, max…)</text>
<line x1="385" y1="226" x2="607" y2="226" class="fx-line-bad" marker-end="url(#staying-safe-ah)"/><text x="497" y="219" text-anchor="middle" class="fx-t-bad">⑥ transferFrom(Remi → Mallory)</text>
<text x="675" y="256" text-anchor="end" class="fx-t-sm">allowance set, balance moved</text>
<text x="70" y="256" text-anchor="middle" class="fx-t-sm">sees nothing</text><text x="70" y="272" text-anchor="middle" class="fx-t-sm">until the balance is 0</text>
</svg>
<figcaption>Figure 1 · A permit drain, had Remi signed. Only step ② involves Remi, and it costs no gas and creates no transaction. Mallory pays the gas for ⑤ and ⑥, whenever convenient, until the deadline. The defense is step ②: read the spender, the amount and the deadline, and reject.</figcaption>
</figure>

> [!THINK] Why does Mallory prefer a permit signature to simply asking Remi to send an `approve` transaction?
> Think about it from both sides before you open the answer.
> ---
> A signature costs the victim nothing and feels like logging in; an `approve` transaction costs gas and looks like a transaction. A signature leaves no trace on chain until Mallory uses it, so wallet alerts and revocation tools see nothing. And it can wait: Mallory can submit it days later, when the balance is larger. That is why permit-type signatures were the largest category of big drainer cases in 2024 (56.7% by value, per Scam Sniffer).

We'll take it in six parts:

- ① The threat catalog: what attackers ask for
- ② Approvals: `approve`, unlimited allowances and `setApprovalForAll`
- ③ Signatures that move money: EIP-712 permits and Permit2
- ④ Address poisoning and look-alikes
- ⑤ EIP-7702 delegation phishing and blind signing
- ⑥ Defenses that work, and the state of play (2026)

## @mechanics

### ① The threat catalog: what attackers ask for

| Attack | What you are asked to do | What it grants | Tell-tale sign |
|---|---|---|---|
| Fake support, fake app | type or “import” your words | everything, forever | anyone asking for the phrase |
| Investment (“pig-butchering”) scam | send funds to a platform | the funds you send | a new online friend, gains shown on a site, a “fee” to withdraw |
| Fake airdrop token | visit the site in the token's name | whatever you sign there | a token you never bought, with a URL in its name |
| Malicious approval | sign an `approve` / `setApprovalForAll` | tokens or NFTs, up to the allowance | an unknown spender or operator |
| Permit / Permit2 phishing | sign typed data | tokens, up to the permitted value | “Permit” in the request, a huge value |
| Address poisoning | copy an address from history | the payment you send | a zero-value transfer you did not make |
| EIP-7702 delegation phishing | sign an authorization | control of the whole account | an authorization request from a website |
| Honeypot / rug pull | buy a new token | your purchase | you can buy but not sell; liquidity vanishes |

Most of these are sold as kits. **Drainer kits** (“drainer-as-a-service”) are scripts that read what a connected wallet holds and then craft the single request that would take the most. The numbers track the fashion: Scam Sniffer counted **$494M** stolen by wallet drainers in 2024 from about 332,000 addresses, then **$83.85M** in 2025 from 106,106 victims, a drop of 83%. The attacks did not vanish; they moved to new vectors such as EIP-7702 batch signatures and address poisoning. Overall, Chainalysis put personal-wallet thefts at about $713M in 2025.

### ② Approvals: `approve`, unlimited allowances and `setApprovalForAll`

An ERC-20 approval is a function call, `approve(spender, amount)`, that sets how much `spender` may later pull with `transferFrom(owner, to, amount)`. Many apps ask for the maximum, \(2^{256}-1\), so you never have to approve again. That convenience is the risk: an unlimited allowance to a contract that is malicious, or that later gets hacked, covers every token of that kind you will ever hold. What is at stake is

$$
\text{exposure} = \min(\text{allowance},\ \text{balance}) \times P
$$

where the allowance is what you granted, the balance is what you hold at the moment of the attack (for an unlimited allowance it follows your balance up forever), and \(P\) is the token's price.

> [!EXAMPLE] One unlimited USDC approval, over time
> Suppose Remi had approved a shop contract for unlimited USDC while holding 25 USDC: exposure \(\min(2^{256}-1, 25) \times \$1 = \$25\). After 200 pass sales at 25 USDC, the balance is 5,000 USDC and the exposure is $5,000, from the same old approval. An exact approval of 25 USDC caps the exposure at $25 and drops it to $0 once the shop has pulled the payment. To revoke, call `approve(spender, 0)` (tools such as revoke.cash list your open approvals).

NFTs have the same trap in a bigger size. `setApprovalForAll(operator, true)` lets `operator` move **every** NFT you hold in that collection, now and later. Its calldata is short and innocent-looking, `0xa22cb465` + the operator + `true`, which is why fake “free mint” pages love it ([[nft-standards]]).

### ③ Signatures that move money: EIP-712 permits and Permit2

EIP-2612 adds `permit(owner, spender, value, deadline, v, r, s)` to a token: the owner signs the approval off-chain, and **anyone** can submit it. The signed message is EIP-712 typed data, so the wallet can show its fields. The 32 bytes actually signed are

$$
\begin{aligned}
\text{digest} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{Permit})\big)
\end{aligned}
$$

where the **domain separator** hashes the token's name, version, chain id and contract address (for USDC on Base: “USD Coin”, “2”, 8453, `0x8335…2913`), so a signature is valid only for that token on that chain; and **hashStruct** hashes the type string `Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)` together with the five values. The owner's permit nonce makes each signature single-use.

> [!EXAMPLE] Mallory's request, computed for real
> With owner = Remi, spender = Mallory, value \(= 2^{256}-1\), nonce 0 and deadline 1,924,992,000: domain separator `0x02fa7265…a2c7834f`, struct hash `0x7c9d1d2c…4b340a189a`, digest `0x663cddb6…ec6dfc8a`. Had Remi signed, the signature would recover to `0xF4Fc…0fd8`, so the USDC contract would accept `permit(…)` from anyone, after which Mallory's `transferFrom(Remi, Mallory, 25000000)` (calldata `0x23b872dd…017d7840`) would move Remi's 25 USDC. Remi never pays gas and never sees a transaction.

::demo[staying-safe-permit]

**Permit2** (Uniswap's contract) extends the idea to every ERC-20: you approve the Permit2 contract once, and from then on each app asks for a Permit2 signature naming the token, the amount, the spender and an expiry. Same rule: a Permit2 signature is money. Read the spender and the amount; a “Permit2” request on a page that has nothing to do with trading is a red flag.

Why do legitimate apps use permits at all? Because they save a transaction and let a service pay the gas; x402 payments and Harbor's own shop later rely on the same pattern ([[token-features]]). The mechanism is neutral. What matters is **who the spender is, how much, and until when**.

### ④ Address poisoning and look-alikes

Address poisoning attacks the habit of copying an address from your transaction history. Mallory's software watches Remi pay Sam, generates an address whose first and last few characters match Sam's, and then makes that address appear in Remi's history: a zero-value token transfer, or a transfer of a worthless fake token with a familiar name. Explorers and wallets that shorten addresses to `0x427a…9081` show both entries the same way. Next time Remi copies “Sam” from history, the money goes to Mallory.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="A wallet's history where a poisoned look-alike entry sits next to the real payment from Sam">
<rect x="20" y="14" width="640" height="200" rx="10" class="fx-box"/>
<text x="36" y="40" class="fx-t-b">Remi's wallet · recent activity (simulated)</text>
<rect x="36" y="54" width="608" height="44" rx="6" class="fx-box2"/>
<text x="50" y="74" class="fx-t">Received 25 USDC from</text><text x="226" y="74" class="fx-t-b fx-mono">0x427a…9081</text><text x="630" y="74" text-anchor="end" class="fx-t-ok">real: Sam</text>
<text x="50" y="90" class="fx-t-sm fx-mono">0x427a866721a296fC49F98F137FD6a46B36Ba9081</text>
<rect x="36" y="108" width="608" height="44" rx="6" class="fx-area-bad"/>
<text x="50" y="128" class="fx-t">Sent 0 USDC to</text><text x="170" y="128" class="fx-t-b fx-mono">0x427a…9081</text><text x="630" y="128" text-anchor="end" class="fx-t-bad">poisoned: Mallory</text>
<text x="50" y="144" class="fx-t-sm fx-mono">0x427a ·· 32 different hex characters ·· 9081</text>
<text x="50" y="178" class="fx-t-sm">Same first 4 and last 4 characters, completely different middle, and its own valid EIP-55 checksum.</text>
<text x="50" y="198" class="fx-t-sm">Remi never sent that “0 USDC”: someone else's contract call wrote the entry into Remi's history.</text>
</svg>
<figcaption>Figure 2 · A poisoned history. The two entries look identical once shortened. The only reliable checks are the full address against a saved contact, or not copying from history at all.</figcaption>
</figure>

How hard is it to make a look-alike? Each hexadecimal character has 16 values, so matching \(m\) chosen characters takes on average

$$
\E[\text{tries}] = 16^{m}, \qquad m = 8 \;\Rightarrow\; 16^{8} = 4{,}294{,}967{,}296 \approx 4.3 \times 10^{9}
$$

where each try is one random key turned into an address, and \(m = 8\) means the first 4 and last 4 characters. At an assumed \(10^{8}\) keys per second (an order of magnitude for GPU software, an assumption, not a measurement) that is about 43 seconds; at \(10^{4}\) per second, roughly what a browser tab running this course's engine can do, about five days. Either way it is cheap. Matching all 40 characters would take \(16^{40} = 2^{160}\) tries, which is impossible. So the fix is simple: **compare the whole address, or better, never take it from history.**

::demo[staying-safe-vanity]

The scale is not small. A 2025 USENIX Security study of Ethereum and BNB Smart Chain over two years found about **270M poisoning attempts** against **17M victims**, with 6,633 successful incidents and at least **$83.8M** lost. EIP-55 checksums do not help ([[wallets-keys]]): the look-alike is a real address with its own valid checksum. Fake `Transfer` logs are how it lands in your history ([[events-logs]]).

### ⑤ EIP-7702 delegation phishing and blind signing

**EIP-7702** (live since the Pectra upgrade, May 7, 2025) lets an ordinary account delegate its behavior to a contract, so wallets can offer smart-account features without moving to a new address. The owner signs an **authorization**, the hash

$$
\text{authHash} = \text{keccak256}\big(\texttt{0x05} \,\|\, \text{rlp}([\,\text{chainId},\ \text{address},\ \text{nonce}\,])\big)
$$

where `address` is the delegate contract and nonce the account's current nonce. A type-4 transaction then installs the code `0xef0100 ‖ address` in the account. From then on every call to the account runs the delegate's code, **until it is replaced**, and a `chainId` of 0 makes one authorization valid on every chain. A malicious delegate is a sweeper: it can move all assets now and forward every future deposit.

> [!WARN] A website should never ask you to sign a 7702 authorization
> The request Mallory would want: chain id 0, address = Mallory's contract (in this sketch Mallory's teaching address stands in for it), nonce 1 (Remi's next nonce on Base). Its hash is `0xcbe38534…ebaf9c3b`, and signing it would give Remi's account the code `0xef01001c95…19451b8335af` on every EVM chain at once. Legitimate wallets use 7702 only to upgrade to their own audited contracts, from inside the wallet. Reported numbers show who uses it most: in June 2025 Wintermute found more than 97% of delegations pointed to copy-paste sweeper contracts (mostly on keys that were already stolen), BundleBear lists a sweeper nicknamed “CrimeEnjoyor” among the top delegation targets (about 2.34M), and Scam Sniffer saw the first large 7702 batch-signature phishing cases in August 2025.

**Blind signing** is the general failure behind many of these: the device shows a hash or raw hex instead of meaning, and the person signs anyway. A request to sign “`0x7917512d…65fdeeef`” as a message looks harmless, but those 32 bytes are exactly the signing hash of Remi's first transaction from [[first-transaction]]; signing an arbitrary hash can mean signing a transaction you have never seen. The biggest example is institutional: at Bybit in February 2025 the signers approved, on their hardware wallets, a payload that was really a `delegatecall` upgrading their Safe, while the compromised web interface displayed a routine transfer (about $1.44–1.5B, attributed by the FBI to North Korea's TraderTraitor group). The defense is **clear signing** — hardware and wallets that decode what is signed — and checking the decoded fields on the device itself ([[opsec]]).

### ⑥ Defenses that work, and the state of play (2026)

The defenses are habits more than products:

1. **Separate wallets by role.** A vault (hardware wallet or Safe) that never connects to new sites; an everyday hot wallet with a small float; a burner for mints, airdrops and anything new.
2. **Bookmark, don't click.** Reach wallets, exchanges and apps through bookmarks, never through links in messages, ads or search results. Nobody legitimate ever needs your seed phrase.
3. **Read every request.** What kind is it (transaction, typed data, plain message, authorization)? Who is the spender, operator or delegate? How much, until when, on which chain? If the wallet cannot decode it, reject.
4. **Simulate.** Many wallets preview the balance changes a transaction would cause; “you send everything, receive nothing” is the loudest warning there is.
5. **Approve exact amounts and revoke** what you no longer use.
6. **Verify addresses in full**, keep contacts, send a small test first for large payments.
7. **If something was signed or leaked, move immediately**: transfer what is left to a fresh wallet with a new seed and revoke approvals. A compromised key cannot be cleaned.

> [!FACT] State of play, as of September 2026
> - Phishing: $494M stolen by drainers in 2024 → $83.85M in 2025 (Scam Sniffer, published Jan 3, 2026); the largest 2025 case, $6.5M, was a Permit signature.
> - Address poisoning: about 270M attempts and at least $83.8M lost over two years on Ethereum and BNB Smart Chain (USENIX Security 2025).
> - EIP-7702: about 61.2M live 7702 smart accounts across tracked chains (BundleBear, Sept 27, 2026), with sweepers prominent among delegation targets.
> - The biggest thefts are operational: Bybit (Feb 2025, about $1.44–1.5B) was blind signing through a compromised interface; 2026 so far added large key and infrastructure compromises such as Drift and KelpDAO ([[hack-casebook]]).

## @analogy
Think of your wallet as a signature stamp that the bank will honor on any document, instantly and without asking questions. Nobody can copy the stamp, so fraudsters do the next best thing: they slide documents in front of you. Some are blank checks disguised as a guest book (“sign here to join the airdrop”). Some are standing orders that let a stranger withdraw from your account whenever they like, forever (an unlimited approval, a permit, a 7702 delegation). Some are perfectly ordinary payment forms where the recipient's account number has been swapped for one that starts and ends with the same digits (address poisoning). And some are written in a language you cannot read, so you stamp them on trust (blind signing). The defense is not a better stamp; it is reading the document, every time, and refusing anything you cannot read.

The analogy breaks in the attacker's favor. A bank might call you about a strange standing order, and a court might reverse a fraudulent check; on chain nobody calls, and a valid signature is final. A paper standing order has your bank in the middle to cancel it; a permit or delegation needs *you* to notice and revoke it, and the thief can use it the minute you sign. And in the physical world the fraudster must meet you; here a page, a message or a token appearing in your wallet is enough.

## @misconceptions
- **“Signing a message is free, so it can't cost me anything.”** — Gas-free is not risk-free. A permit, Permit2 or 7702 authorization is a signature that lets someone else move your assets later.
- **“My hardware wallet protects me from phishing.”** — It protects the key from malware. If you approve a malicious request on its screen, or cannot read what it shows, it signs exactly what the attacker wanted.
- **“The address starts and ends right, and the checksum is valid, so it's the right one.”** — A look-alike matching 4 + 4 characters costs about \(4.3 \times 10^{9}\) tries to make and has its own valid checksum. Compare the full address, or use a saved contact.
- **“I revoked the approval, so an old permit signature is harmless.”** — An unused permit can still be submitted until its deadline or until you use up its nonce; if you signed one, move the funds or invalidate it.
- **“Drainer losses fell 83% in 2025, so phishing is solved.”** — The money moved to new vectors (7702 batch signatures, poisoning) and to fewer, larger cases; and operational failures like Bybit dwarf them.
- **“Only beginners get scammed.”** — Bybit's signers were professionals using hardware wallets and a multisig. The attacks target process, not intelligence.

## @takeaways
- An attacker who cannot steal your key wants you to use it: to reveal the phrase, send funds, or sign away control.
- Approvals, permits, Permit2, `setApprovalForAll` and 7702 authorizations all grant power over assets; exposure \(= \min(\text{allowance}, \text{balance}) \times P\), and unlimited allowances follow your balance forever.
- A permit is an EIP-712 signature (domain separator + struct hash) that anyone can submit; read spender, value and deadline before signing.
- Look-alike addresses matching 4 + 4 characters take about \(16^{8} \approx 4.3 \times 10^{9}\) tries, which is cheap; never copy addresses from history.
- Blind signing defeats even multisigs (Bybit, 2025); insist on decoded requests and verify them on the device.
- Separate wallets, bookmarks, simulation, exact approvals and quick revocation stop most attacks.

## @quiz
1. A “claim your airdrop” page asks you to sign a typed-data message titled Permit, with an unknown spender and value 115792…9935. What does signing do?
   - [ ] Nothing until you also send a transaction
   - [x] It authorizes that spender to take up to that amount of the token, and anyone can submit it on chain
   - [ ] It proves you own the address, like a login
   - [ ] It registers you for the airdrop and costs gas
   > An EIP-2612 permit sets an allowance by signature. The spender (or anyone) submits `permit(…)` and then calls `transferFrom`; you pay nothing and see nothing until your balance moves.
2. Remi once approved a shop contract for unlimited USDC while holding 25 USDC. Remi now holds 5,000 USDC. What is Remi's exposure if that contract is compromised?
   - [ ] $0, because the approval is old
   - [ ] $25, the balance at the time of approval
   - [ ] Unlimited, beyond Remi's balance
   - [x] $5,000: the unlimited allowance covers the whole current balance
   > Exposure \(= \min(\text{allowance}, \text{balance}) \times P = \min(2^{256}-1, 5{,}000) \times \$1\). Exact approvals, or revoking with `approve(spender, 0)`, remove this.
3. Why does EIP-55 not protect Remi from an address-poisoning attack?
   - [x] The look-alike is a different, real address with its own valid checksum
   - [ ] EIP-55 is not used on Base
   - [ ] The attacker can switch off Remi's checksum
   - [ ] EIP-55 only checks the first 4 characters
   > EIP-55 detects typos in an address. A deliberately generated address is not a typo; its capital letters are correct for it. Only comparing the full address, or not copying from history, helps.
4. Matching the first 4 and last 4 hex characters of Sam's address takes about how many random tries?
   - [ ] \(8 \times 16 = 128\)
   - [ ] \(2^{160}\)
   - [x] \(16^{8} \approx 4.3 \times 10^{9}\)
   - [ ] \(2^{128}\)
   > Eight characters, 16 values each: \(16^{8}\). Cheap for GPU software (well under a minute at an assumed \(10^{8}\) keys per second), which is why attackers can afford millions of attempts.
5. A site asks Remi to sign an EIP-7702 authorization with chain id 0 for an unfamiliar contract. What would it do?
   - [ ] Nothing lasting: 7702 delegations expire after one transaction
   - [x] Once included, make Remi's account run that contract's code on any EVM chain until replaced, so it could sweep all assets
   - [ ] Give the contract a one-time allowance for one token
   - [ ] Only work on Ethereum mainnet
   > A delegation persists until overwritten, and chain id 0 authorizes it everywhere. Wallets use 7702 only for their own vetted contracts; a website asking for it is a red flag.
6. At Bybit in February 2025, signers using hardware wallets approved a malicious Safe upgrade. What was the core failure?
   - [ ] A private key was brute-forced
   - [ ] The Safe threshold was set to one signer
   - [ ] The hardware wallets had a random-number bug
   - [x] Blind signing: the interface showed a routine transfer while the devices signed a different payload the signers did not decode
   > The keys were safe; the process was not. What the signers saw and what they signed differed. Clear signing and independent verification of the payload are the defenses.

## @further
- [Scam Sniffer 2025 phishing report](https://drops.scamsniffer.io/scam-sniffer-2025-crypto-phishing-losses-fall-83-to-84-million/) — drainer and phishing losses by year and by signature type.
- [Blockchain Address Poisoning (USENIX Security 2025)](https://arxiv.org/abs/2501.16681) — the 270M-attempt measurement study.
- [EIP-2612: permit extension for EIP-20 signed approvals](https://eips.ethereum.org/EIPS/eip-2612) — the permit function and its typed data.
- [EIP-712: typed structured data hashing and signing](https://eips.ethereum.org/EIPS/eip-712) — what your wallet shows when it decodes a signature request.
- [EIP-7702: set code for EOAs](https://eips.ethereum.org/EIPS/eip-7702) — authorizations, delegation designators and the chain-id-0 rule.
- [FBI announcement on the Bybit theft](https://www.ic3.gov/PSA/2025/PSA250226) — the official attribution of the largest theft on record.

## @next
Every attack in this lesson ended in a hash: a digest Remi was asked to sign, a transaction hash, the Keccak fingerprint behind an address. Why can nobody reverse such a fingerprint, or find a second input with the same one? [[hashes]] opens the tool behind every signature, address and block, and shows how Harbor uses it to prove its downloads are genuine.
