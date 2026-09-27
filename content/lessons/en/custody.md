---
id: custody
prereqs: why-crypto, crypto-history, wallets-keys, first-transaction
demo: custody
---

# Who Holds the Keys: Self-Custody, Exchanges & Smart Wallets

## @hook
Harbor now earns real money: every early-access pass is 25 USDC. Where should those keys live — on Remi's phone, at an exchange, in a hardware wallet in a drawer, split among three founders? Every answer trades three risks against each other: losing access, being robbed, and trusting someone who fails. This lesson puts numbers on that trade.

## @bridge
[[wallets-keys]] showed that a key *is* ownership, and [[first-transaction]] showed a key at work. The open question is who should hold it. This lesson builds Idea ③ — ownership: who can move what, and under which conditions. It is also where most real losses happen. The history in [[crypto-history]] is a list of custody failures far more than of broken cryptography, and the same questions return for Harbor's admin keys in [[opsec]].

## @intuition
Picture Harbor's first month of income: a few thousand USDC, arriving 25 at a time. Three different things can go wrong with it, and it pays to keep them apart.

- **Loss:** nobody can sign any more. The paper burned, the phone died with the only copy, the passphrase was forgotten, the one person who knew is gone. The money is still on the chain, frozen forever.
- **Theft:** someone else can sign. A photo of the words in a cloud album, malware on the laptop, a signing request that was not what it seemed, an insider.
- **Counterparty failure:** someone who holds the money *for* you fails. An exchange is hacked, lends your deposits out, freezes withdrawals or goes bankrupt.

Every way of holding crypto is a different mix of these three. Figure 1 lines them up. At one end, a **custodian** (an exchange, a broker, an ETF) holds the keys and you hold a promise. Loss is their problem (you can reset a password), theft of your phone is harmless, but counterparty risk is total: “not your keys, not your coins”. At the other end, **self-custody** makes you the only signer. There is no counterparty, but loss and theft are entirely yours. In between sit designs that **share control**: multisig wallets that need several keys, MPC wallets that split one key among devices or providers, and smart wallets whose rules allow recovery and limits.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="The custody spectrum from custodians through shared control to self-custody, with which risk dominates at each point">
<defs><marker id="custody-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="30" y1="120" x2="650" y2="120" class="fx-line-thick" marker-end="url(#custody-ah)"/><line x1="650" y1="120" x2="30" y2="120" class="fx-line-thick" marker-end="url(#custody-ah)"/>
<text x="30" y="104" class="fx-t-sm">someone else signs</text><text x="650" y="104" text-anchor="end" class="fx-t-sm">only you sign</text>
<rect x="20" y="136" width="140" height="58" rx="8" class="fx-box2"/><text x="90" y="157" text-anchor="middle" class="fx-t-b">custodian</text><text x="90" y="174" text-anchor="middle" class="fx-t-sm">exchange, broker,</text><text x="90" y="188" text-anchor="middle" class="fx-t-sm">ETF</text>
<rect x="180" y="136" width="150" height="58" rx="8" class="fx-hl"/><text x="255" y="157" text-anchor="middle" class="fx-t-b">shared control</text><text x="255" y="174" text-anchor="middle" class="fx-t-sm">multisig, MPC,</text><text x="255" y="188" text-anchor="middle" class="fx-t-sm">smart wallet + guardians</text>
<rect x="350" y="136" width="140" height="58" rx="8" class="fx-box"/><text x="420" y="157" text-anchor="middle" class="fx-t-b">hardware wallet</text><text x="420" y="174" text-anchor="middle" class="fx-t-sm">key in a secure chip</text><text x="420" y="188" text-anchor="middle" class="fx-t-sm">+ paper backup</text>
<rect x="510" y="136" width="150" height="58" rx="8" class="fx-box"/><text x="585" y="157" text-anchor="middle" class="fx-t-b">hot wallet</text><text x="585" y="174" text-anchor="middle" class="fx-t-sm">key on a phone</text><text x="585" y="188" text-anchor="middle" class="fx-t-sm">or laptop</text>
<text x="90" y="220" text-anchor="middle" class="fx-t-bad">counterparty risk</text>
<text x="255" y="220" text-anchor="middle" class="fx-t-ok">risks spread by rules</text>
<text x="420" y="220" text-anchor="middle" class="fx-t-bad">loss risk (the paper)</text>
<text x="585" y="220" text-anchor="middle" class="fx-t-bad">theft risk (malware)</text>
<rect x="20" y="20" width="640" height="56" rx="10" class="fx-area-hl"/>
<text x="340" y="44" text-anchor="middle" class="fx-t-b">No point is risk-free: each one chooses which failure you are most exposed to</text>
<text x="340" y="64" text-anchor="middle" class="fx-t-sm">Harbor uses several at once: a hot wallet for small change, a shared-control treasury for the rest</text>
</svg>
<figcaption>Figure 1 · The custody spectrum. Moving right removes the middleman and adds personal responsibility; the middle trades both for rules that several parties enforce. The red labels are the failure that dominates at each point.</figcaption>
</figure>

The central trick of shared control is to make **losing one key harmless and stealing one key useless**. A “2-of-3” setup, for example, has three keys held in three places, and any two can sign. Lose one: the other two still work, and they can move the funds to a fresh setup. Steal one: the thief still needs a second. The numbers below show how dramatic that effect is, and also where it quietly fails.

> [!REMI] Harbor's first custody plan
> Remi splits the money by purpose. A **hot wallet** (account #1 of Remi's phrase, `0xC489…d50c`) keeps a small float, about 500 USDC and 0.01 ETH, for refunds and gas; it is refilled weekly. Everything else lands in a **2-of-3 Safe** (a multisig smart contract): the “pay us” page now shows the Safe's address, so new pass payments go straight there. Its three owner keys sit on three hardware wallets, Remi's and one each for the studio's two co-founders, stored in three different places. As pass sales grow toward 50,000 USDC, no single stolen phone, laptop or piece of paper can move the treasury, and no single lost one can freeze it. This is the studio's early setup: once Harbor has a token and contracts to administer, the admin power moves to a larger 3-of-5 Safe with a timelock ([[opsec]]).

> [!THINK] Remi could simply write the seed phrase down twice instead of once. Which risk goes down, and which goes up?
> Predict before you open the answer.
> ---
> Loss goes down: both copies must be destroyed for access to be lost (\(p^2\) instead of \(p\)). Theft goes up: now either copy can be found (\(1 - (1-c)^2 \approx 2c\)). With a 5% yearly loss chance and a 2% theft chance per copy, loss falls from 5% to 0.25% while theft nearly doubles, from 2% to 3.96%. Copying is a 1-of-2 “multisig” — the cheapest trade, not a free lunch.

We'll take it in six parts:

- ① Three risks and how to count them
- ② Custodians: exchanges, proof of reserves and its limits
- ③ Self-custody: hot, hardware and paper
- ④ Sharing control: k-of-n multisig, with numbers
- ⑤ Smart wallets and MPC: recovery without a seed phrase
- ⑥ State of play (2026), and Harbor's policy

## @mechanics

### ① Three risks and how to count them

For a given setup and a given period (say a year), write \(\Pr[\text{loss}]\) for the chance you can no longer sign, \(\Pr[\text{theft}]\) for the chance an attacker can, and \(\Pr[\text{fail}]\) for the chance a party you depend on defaults. The chance that *something* goes wrong is at most their sum:

$$
\Pr[\text{bad outcome}] \le \Pr[\text{loss}] + \Pr[\text{theft}] + \Pr[\text{fail}]
$$

where the inequality (the union bound) is close to equality when all three are small. The numbers are rarely known precisely, but the structure is what matters: every design moves probability from one term to another, and a design that looks safe on one term can be terrible on another.

Two facts from the record keep this honest. Individuals are a real target: Chainalysis counted about 20% of all value stolen in 2025 ($713M) as coming from **personal wallets**, across about 158,000 incidents and at least 80,000 victims. And the largest losses of 2024–2025 came from compromised keys and infrastructure rather than broken code: private-key compromises were 43.8% of stolen value in 2024.

### ② Custodians: exchanges, proof of reserves and its limits

When you hold 100 USDC “on an exchange”, the exchange's own keys control pooled on-chain wallets, and your balance is a row in its database. That row is a promise to pay. It becomes on-chain property only when you withdraw.

The benefits are real: password resets, fiat on- and off-ramps, customer support, and the fact that a stolen phone does not mean stolen coins. The failure modes are just as real, and history repeats them. **Mt. Gox**, once the world's largest bitcoin exchange, halted withdrawals and filed for bankruptcy in February 2014, reporting about 850,000 BTC lost (around 200,000 were later found). **FTX**, then one of the largest exchanges, collapsed within days in November 2022, when it emerged that customer deposits had been used by an affiliated trading firm. Neither involved a flaw in any blockchain ([[crypto-history]] tells both stories). And a solvent exchange can still be hacked: Bybit lost about $1.44–1.5B in February 2025 when its Safe signers were shown a normal-looking transaction that actually upgraded their wallet to an attacker's contract (the attack chain is in [[opsec]]).

**Proof of reserves** is the industry's partial answer: the exchange publishes a commitment to all customer balances, and shows on-chain assets at least as large. A common construction is a **Merkle-sum tree** ([[merkle-trees]]): each leaf holds a hash of one customer's ID and balance, together with the balance; each parent combines its two children:

$$
h_{\text{parent}} = H\big(h_L \,\|\, s_L \,\|\, h_R \,\|\, s_R\big), \qquad s_{\text{parent}} = s_L + s_R
$$

where \(h_L, h_R\) are the children's hashes, \(s_L, s_R\) their balance sums, \(H\) a hash function (Keccak-256 in the demo), and \(\|\) concatenation. The root carries the total liabilities \(s_{\text{root}}\) and commits to every leaf.

> [!EXAMPLE] Sam checks the toy exchange
> Four customers: Remi 25, Sam 75, a third 400, a fourth 1,500 USDC. The root sum is \(25 + 75 + 400 + 1{,}500 = 2{,}000\). Sam receives a proof of two steps: Remi's leaf (hash and 25) and the node for the other half of the tree (hash and 1,900). Sam recomputes \(75 + 25 = 100\) and \(100 + 1{,}900 = 2{,}000\), and each hash along the way. If the result matches the published root and the exchange's on-chain wallets hold at least 2,000 USDC, Sam's 75 USDC is counted among liabilities that are covered, at that moment.

Its limits are the lesson. A proof shows that *included* balances are covered at *one moment*. It does not show that nobody was left out (each customer can only check their own leaf), that the assets were not borrowed for the snapshot, that there are no other debts, or that a “balance” is not negative (a fake account with −1,000 lowers the total unless each node's sum is proven non-negative, which is what zero-knowledge versions add). If the exchange omits \(m\) customers and each checks with probability \(q\), the omission is caught with probability

$$
\Pr[\text{caught}] = 1 - (1 - q)^{m}
$$

where \(q\) is the share of customers who actually verify. With \(q = 5\%\): omitting \(m = 10\) accounts is caught with probability \(1 - 0.95^{10} \approx 40\%\); omitting 100 with about 99.4%. Omissions scale badly for a cheater, which is why proofs are useful, but only if customers really check.

::demo[custody-reserves]

### ③ Self-custody: hot, hardware and paper

Self-custody removes the counterparty and hands you the other two risks.

- **Hot wallet.** The key lives encrypted on an internet-connected phone or computer. Everything you install and every site you approve can reach it. Good for small amounts you use daily.
- **Hardware wallet.** The key is generated and used inside a separate device; the computer sees only signatures, and the device's own screen shows what you approve. It turns most theft into social engineering, and it is only as good as your reading of that screen. It is not magic: in July 2026 a firmware entropy bug in some Coldcard models made seeds guessable, as [[wallets-keys]] described.
- **The seed phrase** is the single point of failure for both remaining risks: one copy is a loss risk, many copies are a theft risk, and a photo is both. Steel plates beat paper in fire and flood; two locations beat one.

Two human risks are easy to forget. **Inheritance**: if the only person who knows where the words are dies, the funds die too; a sealed letter with a lawyer or a trusted relative is custody planning. And **coercion** (“wrench attacks”): someone known to hold crypto can be threatened in person. Decoy wallets behind a passphrase and multisigs whose keys are not all in one place reduce what a single threatened person can hand over.

### ④ Sharing control: k-of-n multisig, with numbers

A **multisig** is a wallet that needs \(k\) of \(n\) keys to act. On Ethereum and Base the standard is **Safe**: a smart contract that holds the funds and executes a transaction only after \(k\) of its \(n\) owners have signed it. The owners are ordinary keys, ideally on hardware wallets in different places.

If each key is lost independently with probability \(p\) and compromised with probability \(c\) over a year, then

$$
\begin{aligned}
\Pr[\text{lose access}] &= \sum_{i > n-k} \binom{n}{i} p^{i} (1-p)^{n-i} \\
\Pr[\text{theft}] &= \sum_{i \ge k} \binom{n}{i} c^{i} (1-c)^{n-i}
\end{aligned}
$$

where \(\binom{n}{i}\) counts the ways to choose which \(i\) keys fail, access is lost once more than \(n-k\) keys are gone (fewer than \(k\) remain), and theft needs at least \(k\) compromised keys.

Five setups built from the same kind of key, with illustrative \(p = 5\%\) and \(c = 2\%\) per key per year:

| Setup | Lose access | Theft |
|---|---|---|
| 1-of-1 (one phrase) | 5% | 2% |
| 1-of-2 (two copies) | 0.25% | 3.96% |
| 2-of-2 | 9.75% | 0.04% |
| **2-of-3** | **0.725%** | **0.118%** |
| 3-of-5 | 0.116% | 0.0078% |

> [!EXAMPLE] Why 2-of-3 is the popular choice
> For 2-of-3: loss \(= 3p^2(1-p) + p^3 = 0.007125 + 0.000125 = 0.725\%\); theft \(= 3c^2(1-c) + c^3 = 0.001176 + 0.000008 = 0.118\%\). Compared with one phrase, both risks fall by roughly a factor of 7 and 17. Note that 2-of-2 is *worse* than 1-of-1 for loss.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Harbor's 2-of-3 Safe: three owner keys on hardware wallets, a threshold of two, and the Safe contract holding USDC">
<defs><marker id="custody-ms" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="170" height="50" rx="8" class="fx-hl"/><text x="105" y="41" text-anchor="middle" class="fx-t-b">Remi</text><text x="105" y="58" text-anchor="middle" class="fx-t-sm">hardware wallet · home</text>
<rect x="20" y="96" width="170" height="50" rx="8" class="fx-box"/><text x="105" y="117" text-anchor="middle" class="fx-t-b">co-founder A</text><text x="105" y="134" text-anchor="middle" class="fx-t-sm">hardware wallet · office</text>
<rect x="20" y="172" width="170" height="50" rx="8" class="fx-box2 fx-dash"/><text x="105" y="193" text-anchor="middle" class="fx-t-b">co-founder B</text><text x="105" y="210" text-anchor="middle" class="fx-t-sm">lost phone? still fine</text>
<line x1="190" y1="45" x2="298" y2="110" class="fx-line-ok" marker-end="url(#custody-ms)"/><line x1="190" y1="121" x2="298" y2="121" class="fx-line-ok" marker-end="url(#custody-ms)"/><line x1="190" y1="197" x2="298" y2="132" class="fx-line-muted fx-dash"/>
<text x="240" y="62" class="fx-t-ok">sig 1</text><text x="236" y="114" class="fx-t-ok">sig 2</text>
<rect x="300" y="86" width="170" height="70" rx="10" class="fx-ok"/><text x="385" y="112" text-anchor="middle" class="fx-t-b">Safe contract</text><text x="385" y="130" text-anchor="middle" class="fx-t">threshold 2 of 3</text><text x="385" y="146" text-anchor="middle" class="fx-t-sm">holds the treasury</text>
<line x1="470" y1="121" x2="528" y2="121" class="fx-line" marker-end="url(#custody-ms)"/>
<rect x="530" y="96" width="136" height="50" rx="8" class="fx-box"/><text x="598" y="117" text-anchor="middle" class="fx-t-b">executes</text><text x="598" y="134" text-anchor="middle" class="fx-t-sm">e.g. refill hot wallet</text>
<text x="385" y="190" text-anchor="middle" class="fx-t-sm">one stolen key: useless alone</text>
<text x="385" y="208" text-anchor="middle" class="fx-t-sm">one lost key: the other two rotate it out</text>
<text x="385" y="226" text-anchor="middle" class="fx-t-bad">all three fooled by one screen: no protection</text>
</svg>
<figcaption>Figure 2 · Harbor's treasury as a 2-of-3 Safe. The threshold turns single failures into non-events, but only if the keys fail independently. Three signers who all trust the same compromised web page are, in effect, one key.</figcaption>
</figure>

> [!WARN] The formula assumes independence
> Everything above assumes keys fail separately. Keep all three hardware wallets in the same house and one fire is a “3 keys lost” event. Let all signers approve from the same web interface and one compromised interface is a “3 keys used” event: at Bybit in February 2025 every required signer approved the same disguised transaction. Real multisig security comes from **diversity**: different places, different devices, different people, and verifying what is signed on each device's own screen.

Multisigs have running costs, too: each transaction needs several people to be available, execution costs more gas than a single-key transfer, and the signers themselves become the attack surface ([[opsec]] designs Harbor's admin setup with a timelock on top).

### ⑤ Smart wallets and MPC: recovery without a seed phrase

**Smart wallets** (smart accounts) are contract accounts whose rules you choose ([[account-abstraction]]):

- sign with a **passkey** from your phone's secure chip (P-256 verification at precompile `0x100`, on L2s and, since the Fusaka upgrade of Dec 3, 2025, on Ethereum L1);
- **social recovery**: named guardians (other devices, friends, a service) can replace a lost key after a waiting period, during which the owner can veto;
- **spending limits, allow-lists and session keys**: a stolen everyday key can move only a small amount to approved places;
- **batching and gas sponsorship**, which also removes the “no ETH for gas” trap of [[first-transaction]].

The trade-off: the rules live in contract code, so bugs and upgrade keys become part of the risk, and a smart wallet exists at its address only on the chains where it has been deployed.

**MPC wallets** take the opposite approach: an ordinary single key, but split. With threshold signing (MPC-TSS, used by providers such as Fireblocks and Circle) several parties each hold a share and jointly produce a normal signature, so the full key never exists in one place. Other designs split a key and reassemble it only inside a secure enclave (Privy's Shamir shares plus a secure enclave), or keep keys entirely in enclaves (Coinbase CDP, Turnkey). On chain an MPC wallet looks like any single-key account: the policy is off-chain, in the provider's software. That software can fail: in August 2023 the BitForge and TSSHOCK disclosures showed implementation flaws in threshold-signing libraries that let attackers extract full keys from more than 15 providers.

| Design | Loss protection | Theft protection | Counterparty | Policy visible on chain |
|---|---|---|---|---|
| Exchange | password reset | the exchange's security | total | no |
| Hot wallet | your backup | weak | none | no |
| Hardware + paper | your backup | strong vs malware | none | no |
| Safe k-of-n | strong (spare keys) | strong (threshold) | none | yes |
| Smart wallet | guardians | limits, passkeys | wallet code | yes |
| MPC | provider's shares | provider's software | provider | no |

### ⑥ State of play (2026), and Harbor's policy

> [!FACT] State of play, as of September 2026
> - **Safe** self-reports more than 57M Safes and more than $60B secured (Sept 26, 2026). BundleBear counts about 67.8M ERC-4337 smart accounts and about 61.2M live EIP-7702 smart accounts across tracked chains (Sept 27, 2026).
> - **Custody inside funds** keeps growing: US spot bitcoin ETFs trade since January 2024 and spot ether ETFs since July 2024; BlackRock's IBIT alone held $67.1B in net assets on Sept 25, 2026. An ETF gives price exposure with a custodian holding the keys; you cannot pay anyone on chain with an ETF share (see the New Finance Path sister course).
> - **Personal wallets** were about 20% of the value stolen in 2025 (Chainalysis); hardware is not immune (Coldcard, July 2026); MPC is not immune (BitForge, TSSHOCK, 2023); multisig is not immune to a shared signing screen (Bybit, 2025).

Harbor's written policy, the one Remi's co-founders sign off on:

1. **Hot wallet** holds at most about one week of refunds and gas. Refilled from the Safe, never the other way round.
2. **Treasury** in the 2-of-3 Safe; three hardware signers in three places; each signer's recovery phrase on steel in a fourth and fifth place; signers verify every transaction on the device screen.
3. **No exchange balances** except in transit when converting to or from bank money.
4. **A recovery plan on paper**: who can act if Remi is unavailable, and how.
5. **Know what custody cannot fix.** Keys protect the account, not the asset: USDC's issuer can freeze an address by law or sanctions order, whoever holds the keys ([[stablecoins]]).

## @analogy
Think about where people keep ordinary money. A bank account is a custodian: you can reset the card PIN and the bank absorbs a stolen card, but if the bank freezes the account or fails, your money is a claim in a queue. Cash in your pocket is a hot wallet: yours alone, spendable anywhere, gone if you drop it. A home safe is a hardware wallet with a paper backup: much better against pickpockets, useless if the only person who knows the combination forgets it. A safe-deposit box that opens only with two of three family keys is a multisig: one lost key is an inconvenience, one stolen key is harmless, and the family must agree to open it. A trust with a trustee, spending rules and named successors is a smart wallet with limits and guardians.

The analogy breaks in ways that make crypto custody harder. Physical theft requires physical presence; copying twelve words from a photo is theft from across the world, and nothing is missing afterwards to warn you. Banks come with deposit insurance and courts that can reverse fraud; on chain a valid signature is final, and in most places no insurer stands behind a hacked exchange. And a family safe cannot be fooled by a fake screen, whereas three honest signers who all look at the same compromised web page will open the multisig for the thief together.

## @misconceptions
- **“An exchange keeps my coins at my own address.”** — Usually your coins are pooled in the exchange's wallets and your balance is an entry in its database: a claim until you withdraw.
- **“Proof of reserves proves the exchange is solvent.”** — It can show that the balances it included are covered by assets at one moment. Omitted customers, borrowed assets, other debts and negative balances can hide outside the proof.
- **“A multisig is always safer than one key.”** — A 2-of-2 raises the chance of losing access (9.75% vs 5% in the example), and keys that fail together, or signers who share one compromised screen, defeat any threshold.
- **“More copies of my seed phrase make me safer.”** — They lower the loss risk and raise the theft risk; two copies nearly double the chance that someone finds one.
- **“MPC means there is no single point of failure.”** — Threshold-signing libraries have leaked full keys (BitForge, TSSHOCK, 2023), and you depend on the provider's software and availability.
- **“Self-custody means nobody can ever freeze my funds.”** — Nobody can take your key, but the asset may have an issuer: USDC and USDT can be frozen at an address whoever holds its keys.

## @takeaways
- Custody is a choice among three risks: losing access, theft, and a counterparty that fails; every design moves probability between them.
- On an exchange you hold a claim, not coins; proof of reserves shows included balances covered at one moment, not solvency.
- For k-of-n keys, loss needs more than \(n-k\) failures and theft needs \(k\) compromises: a 2-of-3 cut both risks several-fold in the example (0.725% and 0.118% vs 5% and 2%).
- Those numbers assume independence: shared locations, devices or signing screens (Bybit, 2025) collapse a multisig into one key.
- Smart wallets add recovery, limits and passkeys in code; MPC splits one key off-chain; both move trust into software.
- Harbor keeps a small hot float, a 2-of-3 Safe treasury with diverse hardware signers, and a written recovery plan.

## @quiz
1. Sam keeps 100 USDC on an exchange. What does Sam actually own?
   - [ ] 100 USDC at Sam's own on-chain address
   - [ ] A private key for the exchange's wallet
   - [x] A claim on the exchange, recorded in its database
   - [ ] A share of the exchange's company
   > The exchange's keys control pooled wallets; Sam's balance is a promise to pay. It becomes Sam's on-chain property only after a withdrawal to Sam's own address.
2. Each key is lost with probability 5% a year. Which setup has the *lowest* chance of losing access?
   - [ ] 1-of-1
   - [ ] 2-of-2
   - [ ] 2-of-3
   - [x] 1-of-2 (the phrase written down twice)
   > Loss needs both copies gone: \(0.05^2 = 0.25\%\), below 2-of-3 (0.725%). But the theft risk nearly doubles, which is why lowest-loss is not the same as best.
3. An exchange publishes a Merkle-sum proof of reserves. What can one customer verify alone?
   - [x] That their own balance is included in the committed total
   - [ ] That the exchange is solvent
   - [ ] That no other customer was left out
   - [ ] That the assets shown were not borrowed for the snapshot
   > The proof path lets a customer recompute the root from their leaf. Omissions, borrowed assets and off-chain debts are invisible to a single customer, which is why the probability of catching omissions depends on how many customers check.
4. In February 2025 Bybit lost about $1.5B from a multisig. Why did the signing threshold not stop it?
   - [ ] One owner's private key was guessed
   - [x] The required signers all approved the same malicious transaction, which a compromised interface showed as a normal one
   - [ ] The Safe contract had an arithmetic bug
   - [ ] The threshold was set to 1-of-n by mistake
   > The threshold protects against independent failures. When every signer trusts the same compromised screen, the signers fail together. Verifying the payload on each device's own screen is the defense.
5. What is a key difference between an MPC wallet and a Safe multisig?
   - [ ] MPC wallets cannot be used on Base
   - [ ] A Safe reveals every owner's private key on chain
   - [x] An MPC wallet's policy lives off-chain in the provider's software, and on chain it looks like a single-key account
   - [ ] MPC wallets need more gas per transaction than a Safe
   > A Safe enforces its threshold in a contract anyone can inspect. MPC produces one ordinary signature from shares, so the rules and their bugs live in off-chain software.
6. Why does Harbor keep only a small float in its hot wallet?
   - [x] To cap the damage if the most exposed key is stolen, while keeping daily refunds and gas easy
   - [ ] Because hot wallets cannot hold more than 500 USDC
   - [ ] Because USDC in a hot wallet cannot be frozen
   - [ ] To save gas on every refund
   > The hot key sits on an internet-connected device and is the likeliest to be stolen. Limiting its balance to about a week of needs makes that theft an annoyance, not a disaster.

## @further
- [Safe documentation](https://docs.safe.global/) — how Safe multisig accounts, owners and thresholds work.
- [ERC-4337: account abstraction via an entry point](https://github.com/ethereum/ERCs/blob/master/ERCS/erc-4337.md) — the standard behind most smart wallets.
- [Chainalysis: crypto hacking and stolen funds (Dec 2025)](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — who lost what in 2025, including personal wallets.
- [Fireblocks: the BitForge disclosure](https://www.fireblocks.com/blog/bitforge-fireblocks-researchers-uncover-vulnerabilities-in-over-15-major-wallet-providers/) — how MPC implementations leaked full keys.
- [FBI public service announcement on the Bybit theft](https://www.ic3.gov/PSA/2025/PSA250226) — the official attribution of the largest theft on record.
- [New Finance Path · ETFs and treasury companies](https://evidex-cloud.github.io/droplet-labs-finance-path/) — the sister course on custody inside funds and companies.

## @next
Harbor's keys now sit behind hardware wallets and a 2-of-3 Safe. So Mallory stops trying to steal keys and starts trying to get Remi to *use* one on the wrong thing. What do phishing pages, permit signatures, look-alike addresses and EIP-7702 delegations look like from the inside, and how do you catch them before you sign? [[staying-safe]] walks through Mallory's first attempt.
