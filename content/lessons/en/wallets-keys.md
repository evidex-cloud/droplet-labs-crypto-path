---
id: wallets-keys
prereqs: what-is-blockchain, why-crypto, landscape-2026
demo: wallets-keys
---

# Wallets & Keys: Seed Phrases, Private Keys & Addresses

## @hook
Remi's first act in crypto is to write twelve ordinary English words on a piece of paper. From those words alone, any wallet on Earth can rebuild the same secret number, the same public key and the same address, `0xF4Fc…0fd8`. A wallet holds keys, not coins. This lesson follows the twelve words all the way to the address.

## @bridge
[[landscape-2026]] drew the map, and [[why-crypto]] argued that crypto's core promise is bearer ownership controlled by keys. Now we make that promise concrete. This lesson builds Idea ③ — ownership: on a blockchain, whoever can produce a valid signature for an address controls what the shared state records for it. We will see exactly where that power comes from (128 random bits) and how twelve words back it up. How the signature itself works waits for [[signatures]]; here we build the key.

## @intuition
Picture the blockchain from [[what-is-blockchain]]: one ledger, copied by thousands of computers. Somewhere in it a line says “address `0xF4Fc…0fd8` holds 25 USDC”. There is no name on that line, no password and no bank. The network accepts a change to it only when the request carries a **signature** that only the holder of one particular secret number could have made.

That secret number is the **private key**. Everything else is computed from it, in one direction only:

1. **Private key** — a random 256-bit number. It never leaves your control.
2. **Public key** — computed from the private key by multiplication on an elliptic curve called secp256k1. Easy forwards, practically impossible backwards (why is the subject of [[signatures]]).
3. **Address** — the last 20 bytes of the Keccak-256 hash of the public key. This is what you share to get paid.

So what is a wallet? Not a purse. The coins never leave the ledger. A wallet is a **keyring plus a signing machine**: it stores (or re-derives) private keys, reads the ledger to show you balances, and signs requests when you approve them. Lose the app and nothing is lost, as long as you can rebuild the key. Lose the key and the coins stay on the ledger forever, recorded under an address nobody can sign for.

Why twelve words? A private key such as `0xb786…0566` is 64 hexadecimal characters, miserable to copy by hand and easy to get wrong. A 2013 standard called **BIP39**, which nearly every wallet follows, encodes a random number as words from a fixed list of 2,048. Twelve words carry 128 bits of randomness plus a 4-bit checksum. A second standard (**BIP32**) turns the words into a whole tree of keys, and a third (**BIP44**) fixes which branch of the tree Ethereum uses. One phrase backs up an unlimited number of accounts.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="From random bits to twelve words to a seed, a master key, a private key, a public key and an address">
<defs><marker id="wallets-keys-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="24" width="140" height="46" rx="8" class="fx-box2"/><text x="90" y="43" text-anchor="middle" class="fx-t-b">128 random bits</text><text x="90" y="60" text-anchor="middle" class="fx-t-sm fx-mono">0x7541…3e12</text>
<rect x="185" y="24" width="140" height="46" rx="8" class="fx-hl"/><text x="255" y="43" text-anchor="middle" class="fx-t-b">12 words</text><text x="255" y="60" text-anchor="middle" class="fx-t-sm">+ 4 checksum bits</text>
<rect x="350" y="24" width="140" height="46" rx="8" class="fx-box"/><text x="420" y="43" text-anchor="middle" class="fx-t-b">PBKDF2-SHA512</text><text x="420" y="60" text-anchor="middle" class="fx-t-sm">2,048 rounds</text>
<rect x="515" y="24" width="140" height="46" rx="8" class="fx-box"/><text x="585" y="43" text-anchor="middle" class="fx-t-b">seed</text><text x="585" y="60" text-anchor="middle" class="fx-t-sm">64 bytes</text>
<line x1="160" y1="47" x2="183" y2="47" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="325" y1="47" x2="348" y2="47" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="490" y1="47" x2="513" y2="47" class="fx-line" marker-end="url(#wallets-keys-ah)"/>
<text x="255" y="16" text-anchor="middle" class="fx-t-hl">what you write down</text>
<line x1="585" y1="70" x2="585" y2="122" class="fx-line" marker-end="url(#wallets-keys-ah)"/>
<rect x="515" y="124" width="140" height="46" rx="8" class="fx-box"/><text x="585" y="143" text-anchor="middle" class="fx-t-b">master key</text><text x="585" y="160" text-anchor="middle" class="fx-t-sm">HMAC-SHA512</text>
<rect x="350" y="124" width="140" height="46" rx="8" class="fx-box"/><text x="420" y="143" text-anchor="middle" class="fx-t-b">path</text><text x="420" y="160" text-anchor="middle" class="fx-t-sm fx-mono">m/44'/60'/0'/0/0</text>
<rect x="185" y="124" width="140" height="46" rx="8" class="fx-btc"/><text x="255" y="143" text-anchor="middle" class="fx-t-b">private key</text><text x="255" y="160" text-anchor="middle" class="fx-t-sm fx-mono">0xb786…0566</text>
<rect x="20" y="124" width="140" height="46" rx="8" class="fx-box"/><text x="90" y="143" text-anchor="middle" class="fx-t-b">× G on secp256k1</text><text x="90" y="160" text-anchor="middle" class="fx-t-sm">one-way</text>
<line x1="515" y1="147" x2="492" y2="147" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="350" y1="147" x2="327" y2="147" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="185" y1="147" x2="162" y2="147" class="fx-line" marker-end="url(#wallets-keys-ah)"/>
<text x="255" y="190" text-anchor="middle" class="fx-t-bad">never leaves your control</text>
<line x1="90" y1="170" x2="90" y2="222" class="fx-line" marker-end="url(#wallets-keys-ah)"/>
<rect x="20" y="224" width="140" height="46" rx="8" class="fx-box"/><text x="90" y="243" text-anchor="middle" class="fx-t-b">public key</text><text x="90" y="260" text-anchor="middle" class="fx-t-sm">64 bytes (x, y)</text>
<rect x="185" y="224" width="140" height="46" rx="8" class="fx-box"/><text x="255" y="243" text-anchor="middle" class="fx-t-b">Keccak-256</text><text x="255" y="260" text-anchor="middle" class="fx-t-sm">keep the last 20 bytes</text>
<rect x="350" y="224" width="140" height="46" rx="8" class="fx-ok"/><text x="420" y="243" text-anchor="middle" class="fx-t-b">address</text><text x="420" y="260" text-anchor="middle" class="fx-t-sm fx-mono">0xF4Fc…0fd8</text>
<rect x="515" y="224" width="140" height="46" rx="8" class="fx-box2"/><text x="585" y="243" text-anchor="middle" class="fx-t-b">EIP-55</text><text x="585" y="260" text-anchor="middle" class="fx-t-sm">mixed-case checksum</text>
<line x1="160" y1="247" x2="183" y2="247" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="325" y1="247" x2="348" y2="247" class="fx-line" marker-end="url(#wallets-keys-ah)"/><line x1="490" y1="247" x2="513" y2="247" class="fx-line" marker-end="url(#wallets-keys-ah)"/>
<text x="420" y="290" text-anchor="middle" class="fx-t-ok">what you share</text>
</svg>
<figcaption>Figure 1 · Remi's wallet, from randomness to address. Every arrow is a deterministic computation, so the same words always give the same address. Every arrow is also one-way: from the address you cannot get back to the key, and from the key you cannot get back to the words.</figcaption>
</figure>

Three consequences follow from that picture, and they explain most of what feels strange about crypto wallets:

- **Restoring is recomputing.** When you “restore” a wallet on a new phone, nothing is downloaded from a company. The app recomputes the same chain of arrows from your words and then asks the network what the resulting addresses hold.
- **Whoever has the words has the money.** There is no second factor on the chain itself, no account recovery and no customer support. The words are the ownership.
- **Guessing is hopeless, so attackers steal instead.** Nobody brute-forces a well-made phrase. Money is lost when the words are photographed, typed into a fake website or never written down at all.

> [!REMI] Twelve words on paper
> Remi installs a wallet app to accept payments for Harbor. The app shows twelve words and asks for them back in order. Remi writes them on paper twice, keeps one copy at home and one in a sealed envelope at a relative's, and takes no photo. Account #0 of the phrase, path `m/44'/60'/0'/0/0`, is `0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8`: the address Harbor prints on its “pay us” page. (The phrase used in this course, `inspire apology lift veteran say hotel october note happy play exhibit cause`, is a teaching mnemonic — public, never fund it.)

> [!THINK] A thief knows your phrase is 12 words from the 2,048-word list. How many phrases must the thief try to be sure of finding yours?
> Estimate before you open the answer.
> ---
> There are \(2{,}048^{12} = 2^{132}\) ways to pick 12 words, but only 1 in 16 has a valid checksum, which leaves \(2^{128} \approx 3.4 \times 10^{38}\) real candidates. At a trillion guesses per second that takes about \(1.1 \times 10^{19}\) years, close to a billion times the age of the universe. That is why thieves go after the paper, not the math.

We'll take it in five parts:

- ① From 128 random bits to 12 words (BIP39)
- ② From words to a seed: PBKDF2 and the passphrase
- ③ One seed, a tree of keys: BIP32 and the path `m/44'/60'/0'/0/i`
- ④ From private key to address: secp256k1, Keccak-256 and EIP-55
- ⑤ Keeping the key, and the state of play (2026)

## @mechanics

### ① From 128 random bits to 12 words (BIP39)

**Entropy first.** The wallet asks the operating system's cryptographic random-number generator for 128 bits (16 bytes). Remi's are `0x75414e05f99bfedc6644b568f4c93e12`. Everything downstream is only as unpredictable as this one draw.

**Then a checksum.** The wallet hashes the entropy with SHA-256 and keeps the first \(128/32 = 4\) bits. SHA-256 of Remi's entropy starts with `0x4b71…`; its first hex digit, 4, is `0100` in binary. Appending those 4 bits gives 132 bits.

**Then words.** The 132 bits are cut into twelve groups of 11 bits. Each group is a number from 0 to 2,047, and that number is a position in the BIP39 English word list:

$$
\underbrace{12}_{\text{words}} \times \underbrace{11}_{\text{bits per word}} = 132 = \underbrace{128}_{\text{entropy}} + \underbrace{4}_{\text{checksum}}
$$

where 11 bits per word comes from \(2{,}048 = 2^{11}\) words in the list, and the checksum length is always the entropy length divided by 32.

| # | Word | Index | 11 bits |
|---|---|---|---|
| 1 | inspire | 938 | `01110101010` |
| 2 | apology | 83 | `00001010011` |
| 3 | lift | 1,035 | `10000001011` |
| … | … | … | … |
| 11 | exhibit | 636 | `01001111100` |
| 12 | cause | 292 | `0010010` + `0100` |

The last word is special: its first 7 bits are the last 7 bits of the entropy, and its final 4 bits are the checksum. For Remi's first eleven words, exactly \(2^{7} = 128\) of the 2,048 words form a valid twelfth word; “cause” is one of them.

Longer phrases follow the same rule: 15 words carry 160 + 5 bits, 18 words 192 + 6, 21 words 224 + 7, and 24 words 256 + 8.

The checksum catches mistakes, not thieves. Change one word at random and the phrase still passes with probability about 1 in 16: for Remi's sixth word, 132 of the 2,048 possible replacements happen to pass. So 15 typos out of 16 are caught, and the sixteenth silently opens a **different, empty wallet**. Try it:

::demo[wallets-keys-checksum]

How strong is the phrase against guessing? Every valid phrase is equally likely, so

$$
\Pr[\text{guess}] = 2^{-128} \approx 2.9 \times 10^{-39}
$$

where \(2^{128}\) is the number of valid 12-word phrases.

> [!EXAMPLE] Brute force, in years
> An attacker who could test \(10^{12}\) phrases per second (far beyond any real rig, since each test needs a PBKDF2 run) would need \(2^{128} / 10^{12} \approx 3.4 \times 10^{26}\) seconds, about \(1.1 \times 10^{19}\) years. A 24-word phrase squares the work to \(2^{256}\). Both numbers mean the same thing in practice: never.

> [!WARN] The one step that must be truly random
> All of that security assumes the 128 bits were drawn from a good random source. Never choose words yourself or use a “brain wallet” sentence: people are predictable. And the step can fail inside hardware. In July 2026 a firmware build error in some Coldcard models (Mk2/Mk3, firmware 4.0.0–4.1.9) replaced the hardware random generator with a predictable software one, so seeds could be guessed; about 2,055 BTC (roughly $130M) was reportedly stolen, and affected users had to move to new seeds (per rekt.news). A weak draw cannot be fixed later.

### ② From words to a seed: PBKDF2 and the passphrase

The words are not used directly as a key. BIP39 stretches them into a 64-byte **seed** with PBKDF2, a function that repeats HMAC-SHA512 many times:

$$
\begin{aligned}
\text{seed} = \mathrm{PBKDF2}_{\text{HMAC-SHA512}}\big(&\text{words},\ \texttt{"mnemonic"} \,\|\, \text{passphrase}, \\
&2{,}048,\ 64\big)
\end{aligned}
$$

where “words” is the phrase as one normalized text string (NFKD Unicode form, single spaces), the salt is the text `mnemonic` followed by the optional passphrase, 2,048 is the number of rounds and 64 is the output length in bytes. Remi's seed, with no passphrase, is `0xb5bace82…0caffb82`.

Three details matter:

- **PBKDF2 hashes the sentence, not the entropy.** Any string at all produces some seed. That is why wallets check the checksum *before* deriving, and why a typo that passes the checksum opens a wallet without complaint.
- **The 2,048 rounds are a speed bump, not the wall.** In this course's JavaScript engine one derivation takes about 200 ms. That slows guessing a little; the \(2^{128}\) candidates are what make it impossible.
- **The passphrase is a 13th secret.** BIP39 lets you add any text as a passphrase (often called the “25th word”). A different passphrase gives a completely different seed, and there is **no such thing as a wrong passphrase**: every passphrase opens some wallet, usually an empty one.

> [!EXAMPLE] Same words, passphrase “harbor”
> Remi's twelve words with no passphrase give account #0 = `0xF4Fc…0fd8`. The same twelve words with the passphrase `harbor` give account #0 = `0x8Fe426E06655Ba662Cf5Bb66e1E44F03755e08a5`, a separate tree of keys. Someone who finds the paper but not the passphrase sees only the first wallet. The price: forget the passphrase and the second wallet is gone for good, with no error message to warn you.

### ③ One seed, a tree of keys: BIP32 and the path `m/44'/60'/0'/0/i`

**The master key.** BIP32 hashes the seed once more, with HMAC-SHA512 and the fixed key string `Bitcoin seed` (used for every coin, Ethereum included). The left 32 bytes become the master private key \(k_m\), the right 32 bytes the master **chain code** \(c_m\), extra randomness that makes children unpredictable. For Remi, \(k_m\) = `0x8798104a…33553e97` and \(c_m\) = `0xb7971940…90d40fe6`.

**Children.** From any node (a key plus its chain code) you can derive child number \(i\). A hardened child, written with an apostrophe (\(i \ge 2^{31}\)), is computed as

$$
\begin{aligned}
I &= \mathrm{HMAC\text{-}SHA512}\big(c_{\text{par}},\ \texttt{0x00} \,\|\, k_{\text{par}} \,\|\, i\big) \\
k_i &= (I_L + k_{\text{par}}) \bmod n, \qquad c_i = I_R
\end{aligned}
$$

where \(k_{\text{par}}\) and \(c_{\text{par}}\) are the parent's private key and chain code, \(i\) is the child index as 4 bytes, \(I_L\) and \(I_R\) are the left and right 32-byte halves of the result, and \(n\) is the order of the secp256k1 curve (a 256-bit prime, just below \(2^{256}\)). A **normal** child uses the parent's *public* key instead of \(\texttt{0x00} \,\|\, k_{\text{par}}\). That allows watch-only software to derive child public keys, but it has a catch: anyone holding a normal parent's public key and chain code plus *one* child private key can compute \(k_{\text{par}} = k_i - I_L\). That is why the upper levels of the path are hardened.

**The path.** BIP44 fixes what each level means. Ethereum wallets derive account \(i\) at `m/44'/60'/0'/0/i`:

| Level | Remi's key starts | Meaning |
|---|---|---|
| `m` | `0x8798…` | master |
| `m/44'` | `0xe132…` | purpose: BIP44 layout |
| `m/44'/60'` | `0x0b4a…` | coin type 60 = Ether (SLIP-44 registry) |
| `m/44'/60'/0'` | `0xf518…` | account 0 |
| `m/44'/60'/0'/0` | `0xc808…` | 0 = receiving chain (1 = change, a Bitcoin idea) |
| `m/44'/60'/0'/0/0` | `0xb786…` | address index 0 → `0xF4Fc…0fd8` |

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Derivation tree from the master key down the path m/44'/60'/0'/0 to Remi's accounts 0, 1 and 2, and a separate tree for the passphrase">
<rect x="20" y="58" width="76" height="44" rx="8" class="fx-hl"/><text x="58" y="77" text-anchor="middle" class="fx-t-b">m</text><text x="58" y="93" text-anchor="middle" class="fx-t-sm">master</text>
<rect x="116" y="58" width="76" height="44" rx="8" class="fx-box"/><text x="154" y="77" text-anchor="middle" class="fx-t-b">44'</text><text x="154" y="93" text-anchor="middle" class="fx-t-sm">purpose</text>
<rect x="212" y="58" width="76" height="44" rx="8" class="fx-box"/><text x="250" y="77" text-anchor="middle" class="fx-t-b">60'</text><text x="250" y="93" text-anchor="middle" class="fx-t-sm">coin: ETH</text>
<rect x="308" y="58" width="76" height="44" rx="8" class="fx-box"/><text x="346" y="77" text-anchor="middle" class="fx-t-b">0'</text><text x="346" y="93" text-anchor="middle" class="fx-t-sm">account</text>
<rect x="404" y="58" width="76" height="44" rx="8" class="fx-box"/><text x="442" y="77" text-anchor="middle" class="fx-t-b">0</text><text x="442" y="93" text-anchor="middle" class="fx-t-sm">receiving</text>
<line x1="96" y1="80" x2="116" y2="80" class="fx-line-thick"/><line x1="192" y1="80" x2="212" y2="80" class="fx-line-thick"/><line x1="288" y1="80" x2="308" y2="80" class="fx-line-thick"/><line x1="384" y1="80" x2="404" y2="80" class="fx-line-thick"/>
<text x="250" y="42" text-anchor="middle" class="fx-t-sm">hardened (') levels: a leaked child key cannot expose the parent</text>
<rect x="510" y="12" width="160" height="34" rx="8" class="fx-ok"/><text x="590" y="34" text-anchor="middle" class="fx-t fx-mono">/0 → 0xF4Fc…0fd8</text>
<rect x="510" y="63" width="160" height="34" rx="8" class="fx-box"/><text x="590" y="85" text-anchor="middle" class="fx-t fx-mono">/1 → 0xC489…d50c</text>
<rect x="510" y="114" width="160" height="34" rx="8" class="fx-box"/><text x="590" y="136" text-anchor="middle" class="fx-t fx-mono">/2 → 0xBb62…6C86</text>
<line x1="480" y1="80" x2="510" y2="29" class="fx-line"/><line x1="480" y1="80" x2="510" y2="80" class="fx-line"/><line x1="480" y1="80" x2="510" y2="131" class="fx-line"/>
<text x="590" y="166" text-anchor="middle" class="fx-t-sm">… unlimited accounts, one backup</text>
<rect x="20" y="192" width="200" height="40" rx="8" class="fx-box2 fx-dash"/><text x="120" y="216" text-anchor="middle" class="fx-t">same words + passphrase</text>
<rect x="250" y="192" width="170" height="40" rx="8" class="fx-box2 fx-dash"/><text x="335" y="216" text-anchor="middle" class="fx-t">a different master</text>
<rect x="450" y="192" width="220" height="40" rx="8" class="fx-box2 fx-dash"/><text x="560" y="216" text-anchor="middle" class="fx-t fx-mono">…/0/0 → 0x8Fe4…08a5</text>
<line x1="220" y1="212" x2="250" y2="212" class="fx-line fx-dash"/><line x1="420" y1="212" x2="450" y2="212" class="fx-line fx-dash"/>
</svg>
<figcaption>Figure 2 · One seed, a tree of keys. Remi's accounts #0, #1 and #2 differ only in the last index, so the twelve words back up all of them. Adding the passphrase “harbor” starts a separate tree that shares nothing visible with the first.</figcaption>
</figure>

> [!DEEP] Same words, different addresses in two apps?
> BIP44 fixes the meaning of the levels, not which level a wallet increments. Most Ethereum wallets count accounts in the last index (`m/44'/60'/0'/0/i`), but some count in the account level (`m/44'/60'/i'/0/0`), and a few older tools used other layouts again. Account #0 is identical in the first two schemes; account #1 is not. If a restored wallet shows an unexpected empty account, check the derivation path before you panic. Other chains use other branches and even other curves: Solana wallets use coin type 501 and the ed25519 curve ([[solana]]), so the same phrase yields unrelated Solana addresses.

### ④ From private key to address: secp256k1, Keccak-256 and EIP-55

A private key \(\mathsf{sk}\) is any integer with \(1 \le \mathsf{sk} < n\), where \(n \approx 1.16 \times 10^{77}\) is the curve order from ③. The public key is a point on the curve, and the address is a hash of it:

$$
\mathsf{pk} = \mathsf{sk} \cdot G, \qquad \text{address} = \underbrace{\text{keccak256}(\mathsf{pk})}_{32\ \text{bytes}}\big[\,12 : 32\,\big]
$$

where \(G\) is the fixed generator point of secp256k1, “\(\cdot\)” is elliptic-curve scalar multiplication (adding \(G\) to itself \(\mathsf{sk}\) times, done cleverly), \(\mathsf{pk}\) is written as its two 32-byte coordinates \(x \,\|\, y\) (64 bytes, without the `0x04` prefix byte), and \([12:32]\) keeps bytes 12 to 31, the last 20.

> [!EXAMPLE] Remi's key, all the way down
> - \(\mathsf{sk}\) = `0xb7864a13…6dc3c20566` (teaching key — public, never fund it)
> - \(\mathsf{pk}\): \(x\) = `0x2c17488c…4b497400`, \(y\) = `0x9212d3dc…d85d14fa`
> - \(\text{keccak256}(\mathsf{pk})\) = `0x000e577d999c0449ea6335e3` ‖ `f4fc10bfb8d46b47e50a392c1609a61611200fd8`
> - Drop the first 12 bytes and the address is `0xf4fc…0fd8`.

Keccak-256 here is Ethereum's original Keccak, not the later FIPS SHA-3 standard ([[hashes]] explains the difference). An address has \(2^{160}\) possible values, so two keys landing on the same address by accident is not a practical concern.

Two properties are worth remembering. **The same key gives the same address on every EVM chain.** Ethereum, Base, Arbitrum and the rest all use this recipe; the chain is named inside each *transaction*, not inside the address. That is why a payment sent on the wrong EVM network usually lands at an address you still control ([[first-transaction]]). And **the address hides the public key until you first sign**: a transaction's signature lets anyone recover \(\mathsf{pk}\), a detail that matters for the quantum discussion in [[open-problems]].

**EIP-55, the capital letters.** Hex is case-insensitive, so EIP-55 (2016) reuses the case of the letters a–f as a checksum. Hash the lowercase address text with Keccak-256; for each letter at position \(j\), write it in uppercase if the \(j\)-th hex digit of that hash is 8 or more. Remi's lowercase address starts `f4fc…` and its hash starts `bf96…`: position 0 is `f` against `b` (11, so uppercase), position 1 is the digit 4, position 2 is `f` against `9` (uppercase), position 3 is `c` against `6` (lowercase). Hence `0xF4Fc…`.

$$
\Pr[\text{typo passes}] = 2^{-L}, \qquad \E\big[2^{-L}\big] = \Big(\tfrac{10}{16} + \tfrac{6}{16}\cdot\tfrac{1}{2}\Big)^{40} = \Big(\tfrac{13}{16}\Big)^{40} \approx 0.025\%
$$

where \(L\) is the number of letters among the 40 hex characters (each character is a letter with probability 6/16, and each letter carries one check bit). Remi's address has 14 letters, so a random typo slips through with probability \(2^{-14} \approx 0.006\%\); averaged over all addresses the figure is about 0.025%, the number quoted in EIP-55 itself.

::demo[wallets-keys-eip55]

What EIP-55 does *not* do: an all-lowercase address carries no checksum at all and is still accepted by most tools, and a completely different address has its own perfectly valid checksum. A look-alike planted by an attacker passes EIP-55 every time ([[staying-safe]]).

### ⑤ Keeping the key, and the state of play (2026)

Where the key lives decides who can use it:

- **Hot wallet** (a phone app or browser extension). The key sits on an internet-connected device, encrypted with your app password. Convenient, and exposed to malware and to anything you approve on that device.
- **Hardware wallet.** A separate device generates the key inside a secure chip and signs there; the computer only ever sees signatures. Its own screen shows what you are signing, so it is exactly as good as that screen and your reading of it (blind signing is a theme of [[staying-safe]]).
- **The backup.** Paper or stamped steel, in at least two places, never in a photo, a cloud note or an email. Test a restore with a small amount before you rely on it. Some hardware wallets also offer a split backup under a separate standard, SLIP-39, where for example any 2 of 3 shares rebuild the secret. Its shares use their own word list, so they are not interchangeable with a BIP39 phrase; check what your device supports before you rely on it.
- **No phrase at all.** Smart wallets with passkeys and recovery guardians, multisigs and MPC wallets replace “one secret on paper” with rules; they are the subject of [[custody]] and [[account-abstraction]].

> [!FACT] State of play, as of September 2026
> - BIP39/32/44 remain the universal backup format for Ethereum wallets; nothing in Ethereum's protocol has changed how an EOA's address is derived.
> - Alternatives are growing fast: BundleBear counted about 67.8M ERC-4337 smart accounts and about 61.2M live EIP-7702 smart accounts across tracked chains (fetched Sept 27, 2026; many of the latter are sweepers set up on stolen keys, see [[staying-safe]]).
> - Passkeys can control smart accounts because secp256r1 (P-256) signature checks are available at precompile `0x100` on L2s (RIP-7212) and on Ethereum L1 since the Fusaka upgrade (Dec 3, 2025).
> - Hardware is not immune: the Coldcard entropy bug above (July 2026) is the reminder that the random draw in ① is the root of everything.

## @analogy
Think of a vault of numbered safe-deposit boxes standing in a public square, guarded by everyone in town. Each box opens with a combination, and each box's number is computed from its combination by a machine that works in one direction only: feed it a combination, get a box number; feed it a box number, get nothing. The private key is the combination. The address is the number painted on the box, which you can shout across the square so people can drop money in through the slot. The twelve words are the combination written in a memorable code, with a check digit that catches most slips of the pen. The passphrase is an extra digit you keep in your head. And the BIP32 tree is a master combination from which the combination of every box you will ever own is computed, so one note on paper opens all of them.

The analogy breaks in three instructive places. A real vault has a manager who can drill a box open when you forget the combination; this one has none, so a lost combination means a sealed box forever. A real burglar has to come to the square; here, anyone who reads your combination can empty the box from anywhere in the world within seconds, and no camera records a face. And a real combination lock can be picked with patience; this one has \(2^{128}\) combinations, so no one tries. The only practical attacks are copying the note and tricking you into opening the box for them.

## @misconceptions
- **“My coins are stored in my wallet app.”** — Coins are entries in the shared state; the app stores keys. Delete the app, type the twelve words into any compatible wallet, and the same addresses and balances reappear.
- **“If I lose the phrase, the wallet company can reset it.”** — There is no account to reset. The words are the key; whoever holds them holds the funds, and nobody can issue new ones for the same address.
- **“Twelve words are weak; only 24 words are safe.”** — Twelve words carry 128 bits of randomness, far beyond brute force. Twenty-four words add margin against future attacks, but real losses come from theft and lost paper, not from guessing.
- **“Each account needs its own backup.”** — Every account under `m/44'/60'/0'/0/i` comes from the same seed, so one phrase backs them all up. A passphrase wallet is a separate tree and also needs its passphrase.
- **“The capital letters in my address protect me from paying the wrong person.”** — EIP-55 catches typing mistakes only. Any other valid address, including a deliberate look-alike, carries its own correct checksum.
- **“A hardware wallet makes me safe whatever I click.”** — It keeps the key away from your computer. It cannot stop you from approving a malicious request you did not read, and a device with bad randomness (Coldcard, July 2026) produces guessable seeds.

## @takeaways
- A wallet holds keys, not coins: private key → public key (secp256k1) → address (the last 20 bytes of Keccak-256), each step one-way.
- Twelve BIP39 words encode 128 random bits plus 4 checksum bits, so guessing succeeds with probability \(2^{-128}\).
- PBKDF2 with 2,048 rounds turns the words (plus an optional passphrase) into a 64-byte seed; BIP32/BIP44 derive a tree, and Ethereum account \(i\) sits at `m/44'/60'/0'/0/i`.
- One phrase backs up every account; a passphrase opens a separate hidden tree and has no “wrong” value.
- EIP-55 capital letters are a typo check, not a check on who you are paying.
- Security lives in the quality of the random draw and in how the words are stored. Never type them into a website.

## @quiz
1. What does a wallet app actually store?
   - [ ] The coins themselves, in an encrypted file
   - [x] Private keys (or the words to rebuild them), which authorize changes to balances kept on the chain
   - [ ] A full copy of the blockchain
   - [ ] A login for an account held by the chain's operating company
   > Balances live in the shared state that every node keeps. The wallet keeps the keys that can sign for an address, which is why restoring the words anywhere brings the same balances back.
2. Remi's phrase has twelve words. How many of its bits are random?
   - [x] 128
   - [ ] 132
   - [ ] 144
   - [ ] 256
   > \(12 \times 11 = 132\) bits, of which the last 4 are a checksum computed from the first 128 (SHA-256 of the entropy). Only the 128 are random.
3. Remi mistakenly writes “hover” instead of “hotel” as word six. What most likely happens when restoring?
   - [ ] The same wallet opens; one wrong word is tolerated
   - [ ] The funds are destroyed on chain
   - [x] The wallet rejects the phrase because the checksum does not match
   - [ ] A different wallet opens, but only after a warning
   > With “hover” the stored checksum bits are `0100` but the recomputed ones are `1001`, so the wallet refuses. About 1 change in 16 would pass instead, and then a different, empty wallet opens with no warning at all.
4. Remi restores the same twelve words but types the passphrase “harbor”, which was never used before. What does the wallet show?
   - [ ] An error saying the passphrase is wrong
   - [ ] The usual account `0xF4Fc…0fd8` with its balance
   - [ ] Account #1 of the usual tree
   - [x] A different, empty account `0x8Fe4…08a5`, with no error
   > The passphrase is part of the PBKDF2 salt, so it produces a different seed and a separate tree. Every passphrase is “valid”; that is the feature (hidden wallets) and the danger (a forgotten passphrase gives no error, just an empty wallet).
5. Why are the first three levels of `m/44'/60'/0'/0/0` hardened?
   - [ ] Hardened derivation is faster to compute
   - [x] So that a leaked child private key, combined with a parent's public key and chain code, cannot reveal the parent private key
   - [ ] Ethereum rejects addresses derived without hardening
   - [ ] Hardening adds the EIP-55 checksum to the address
   > In normal derivation \(k_i = I_L + k_{\text{par}}\) and \(I_L\) can be computed from public data, so one child key exposes the parent. Hardened derivation feeds the parent private key into the HMAC, which breaks that link.
6. Someone sends you `0xf4fc10bfb8d46b47e50a392c1609a61611200fd8`, all in lowercase. What is true?
   - [ ] It is an invalid address, because Ethereum addresses must contain capitals
   - [ ] It is a different address from `0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8`
   - [x] It is Remi's address written without the EIP-55 checksum, so typos in it would go undetected
   - [ ] It is the address of a smart contract
   > Hex is case-insensitive: the 20 bytes are identical. The mixed case only adds a checksum; the all-lowercase form is accepted but offers no typo protection.

## @further
- [BIP39: mnemonic code for generating deterministic keys](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki) — the word list, the checksum rule and the PBKDF2 seed.
- [BIP32: hierarchical deterministic wallets](https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki) — master keys, chain codes, hardened and normal children.
- [BIP44: multi-account hierarchy](https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki) — what each level of `m/44'/60'/0'/0/i` means.
- [EIP-55: mixed-case checksum address encoding](https://eips.ethereum.org/EIPS/eip-55) — the capital-letter checksum and its 0.0247% figure.
- [SLIP-44: registered coin types](https://github.com/satoshilabs/slips/blob/master/slip-0044.md) — why Ether is 60 and Solana 501.
- [ethereum.org: Ethereum accounts](https://ethereum.org/developers/docs/accounts/) — keys, addresses and account types from the official docs.
- [Satoshi Path · keys and addresses in Bitcoin](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course, where BIP32 and BIP39 were born.

## @next
Remi now has a key and an address, and Sam's 25 USDC is about to arrive. What does using the key actually look like: which fields get signed, who carries the signed bytes to the chain, how long until the payment counts, and what does it cost? [[first-transaction]] follows Remi's thank-you of 0.005 ETH on Base from the button to the block explorer.
