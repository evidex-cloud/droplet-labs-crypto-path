---
id: hashes
prereqs: what-is-blockchain, wallets-keys, staying-safe
demo: hashes
---

# Hash Functions: Fingerprints for Data

## @hook
A hash function turns any data — one word or a 2 GB game installer — into a 32-byte fingerprint. Change a single character and about half of the fingerprint's 256 bits flip; nobody on Earth can find two inputs with the same fingerprint. Almost every “this wasn't changed” in crypto rests on this one tool.

## @bridge
In [[staying-safe]] Mallory's tricks were look-alike addresses and a fake permit. The next trick is quieter: a download site that serves a doctored copy of Harbor. To catch it, players need a way to know that data arrived exactly as it left. You have already met the tool without being introduced: [[what-is-blockchain]] chained blocks together with hashes, and in [[wallets-keys]] Remi's address was the last 20 bytes of a Keccak-256 hash. This lesson opens that tool up. It builds Idea ② — verification: checking must be cheap and must not require trusting anyone.

## @intuition
Think of a hash function as a machine with a slot on top and a display on the front. You drop in any sequence of bytes — a sentence, a photo, a whole block of transactions — and the display shows a number of fixed size. Ethereum's machine is **Keccak-256**; its number is 256 bits long, written as 64 hexadecimal characters:

- `keccak256("Sam pays Remi 25 USDC")` = `0x3455e8cc…f468064e`
- `keccak256("Sam pays Remi 26 USDC")` = `0x0d0ed690…1cf8a48a`

One digit changed, and the two outputs look unrelated: 134 of the 256 bits differ. That behavior is called the **avalanche effect**, and it is the first of five promises a good hash function makes:

1. **Deterministic.** The same input always gives the same output, on every computer, forever.
2. **Fixed size.** Ten bytes or ten gigabytes in, 32 bytes out.
3. **One-way.** From the output you cannot work back to the input, except by guessing inputs and hashing each guess.
4. **Collision-resistant.** Nobody can find two different inputs with the same output.
5. **Avalanche.** A tiny change in the input changes about half of the output bits, in a pattern that looks random.

The fifth promise is what separates a real hash from a homemade checksum. Add up the byte values of our sentence and you also get a short “fingerprint”: 1,665. But swap two digits — “52 USDC” instead of “25 USDC” — and the byte sum is still 1,665. A checksum like that catches typos; it cannot stop anyone who wants to cheat on purpose.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="A byte-sum checksum collides when two digits swap; Keccak-256 does not">
<defs><marker id="hashes-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-b">Input</text><text x="300" y="24" class="fx-t-b">Byte sum</text><text x="448" y="24" class="fx-t-b">Keccak-256</text>
<rect x="20" y="40" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="65" text-anchor="middle" class="fx-t fx-mono">Sam pays Remi 25 USDC</text>
<rect x="20" y="120" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="145" text-anchor="middle" class="fx-t fx-mono">Sam pays Remi 52 USDC</text>
<line x1="220" y1="60" x2="290" y2="60" class="fx-line" marker-end="url(#hashes-ah)"/><line x1="220" y1="140" x2="290" y2="140" class="fx-line" marker-end="url(#hashes-ah)"/>
<rect x="294" y="40" width="120" height="40" rx="8" class="fx-bad"/><text x="354" y="65" text-anchor="middle" class="fx-t-b">1,665</text>
<rect x="294" y="120" width="120" height="40" rx="8" class="fx-bad"/><text x="354" y="145" text-anchor="middle" class="fx-t-b">1,665</text>
<line x1="414" y1="60" x2="440" y2="60" class="fx-line-muted fx-dash"/><line x1="414" y1="140" x2="440" y2="140" class="fx-line-muted fx-dash"/>
<rect x="444" y="40" width="220" height="40" rx="8" class="fx-ok"/><text x="554" y="65" text-anchor="middle" class="fx-t fx-mono">0x3455e8cc…f468064e</text>
<rect x="444" y="120" width="220" height="40" rx="8" class="fx-ok"/><text x="554" y="145" text-anchor="middle" class="fx-t fx-mono">0xaa8fe0fc…dcc7837c</text>
<text x="354" y="186" text-anchor="middle" class="fx-t-bad">same output: a collision</text>
<text x="554" y="186" text-anchor="middle" class="fx-t-ok">125 of 256 bits differ</text>
<rect x="20" y="210" width="640" height="36" rx="8" class="fx-box2"/>
<text x="340" y="233" text-anchor="middle" class="fx-t-sm">A checksum catches accidents. A cryptographic hash also defeats someone who is trying to cheat.</text>
</svg>
<figcaption>Figure 1 · Swapping two digits leaves a simple byte sum unchanged (1,665 both times), so a forger could exploit it. Keccak-256 turns the same swap into an unrelated output: 125 of its 256 bits flip. Both hashes were computed with the course engine.</figcaption>
</figure>

> [!THINK] A hash has only \(2^{256}\) possible outputs, but there are infinitely many possible inputs. So two inputs with the same hash must exist. Why is that not a problem?
> Predict before you open the answer.
> ---
> Existing is not the same as being findable. Collisions certainly exist (put more pigeons than holes and two share a hole), but the best known way to find one is to hash about \(2^{128}\) random inputs. At a billion billion hashes per second that takes about 10 trillion years. “Collision-resistant” means “no one can find one”, not “there are none”.

> [!REMI] Checking a download
> Mallory's fake airdrop page in [[staying-safe]] was a warning: a copy of a real site costs almost nothing to make. From now on the studio publishes the SHA-256 fingerprint of every build next to the download link. For the demo we hash a short stand-in text instead of the real 2 GB installer: `SHA-256("Harbor early-access build 0.9.0")` = `0x45c1f297…2ef9f3d3`. A player's computer hashes the downloaded file and compares. If Mallory changed even one byte, the result looks nothing like the published one: the 0.9.1 text already differs in 138 of 256 bits. One caveat remains, and it leads to the next lesson: the player must get the fingerprint itself from a source Mallory cannot edit.

Hashes do the quiet work everywhere in Ethereum: addresses, transaction ids, the links between blocks, function selectors, storage locations, and the trees that summarize the whole state. Once you know the five promises, all of these become the same idea used in different places.

We'll take it in six parts:

- ① What a hash function promises, precisely, and what each attack costs
- ② SHA-256 and Keccak-256: two designs, and the “SHA-3” trap
- ③ The birthday bound: why 256 bits
- ④ Brute force in numbers: preimages, vanity addresses, proof of work
- ⑤ Where hashes live in Ethereum
- ⑥ State of play (2026): broken hashes, quantum computers, what is safe

## @mechanics

### ① What a hash function promises, precisely

Formally, a hash function maps a byte string of any length to a string of exactly \(n\) bits:

$$
H : \{0,1\}^{*} \longrightarrow \{0,1\}^{n}, \qquad n = 256 \text{ for SHA-256 and Keccak-256}
$$

where \(\{0,1\}^{*}\) means “bit strings of any length” and \(\{0,1\}^{n}\) means “strings of exactly \(n\) bits”. “Hard to invert” is made precise as three attack games. Each one asks the attacker to find something; the security level is how many hash evaluations the best known attack needs:

| Attack | Given | Find | Generic work |
|---|---|---|---|
| Preimage | an output \(y\) | any \(x\) with \(H(x) = y\) | \(2^{n}\) |
| Second preimage | an input \(x\) | a different \(x'\) with \(H(x') = H(x)\) | \(2^{n}\) |
| Collision | nothing | any pair \(x \ne x'\) with \(H(x) = H(x')\) | \(2^{n/2}\) |

For \(n = 256\) that is \(2^{256}\), \(2^{256}\) and \(2^{128}\). Mallory's fake installer is a **second-preimage** problem: Mallory must produce a *different* file with the *same* SHA-256 as Remi's build. The collision game looks similar but is much easier for the attacker, who may choose both inputs; ③ explains why the difference is a square root.

Two further properties matter in practice. **Pseudo-randomness:** the output looks like a fair coin flip for each bit, so cryptographers often model a hash as a “random oracle”, an idealised function that answers every new question with fresh random bits. **Pre-image hiding only works for unguessable inputs:** if the input is one of a few candidates (“yes” or “no”, a four-digit PIN, an amount below 10,000), an attacker simply hashes every candidate and compares. That is why [[commitments]] add a random salt.

### ② SHA-256 and Keccak-256: two designs, and the “SHA-3” trap

**SHA-256** (designed by the NSA and standardized by NIST in 2002; current standard FIPS 180-4) is a **Merkle–Damgård** hash. It pads the message to a multiple of 64 bytes, then feeds the blocks one by one into a compression function that updates a 256-bit state over 64 rounds. The final state *is* the output. Bitcoin uses it twice in a row for block and transaction ids; Ethereum's consensus layer uses it for its data structures, and the execution layer offers it as the precompiled contract at address `0x02`.

That design has a known quirk, the **length-extension property**: because the output equals the internal state, anyone who knows \(H(\text{secret} \,\|\, m)\) and the length of the secret can compute \(H(\text{secret} \,\|\, m \,\|\, \text{padding} \,\|\, m')\) without knowing the secret. It breaks naive “hash a secret plus a message” authentication, which is why HMAC exists.

**Keccak-256** is a **sponge**. Its state is 1,600 bits: a “rate” part of 1,088 bits (136 bytes) and a hidden “capacity” part of 512 bits. The message is absorbed 136 bytes at a time by XOR-ing it into the rate part and scrambling the whole state with 24 rounds of the Keccak-f permutation; then the first 256 bits are squeezed out. Because the capacity bits are never output, a sponge has no length-extension problem.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Merkle–Damgård chain versus sponge construction">
<defs><marker id="hashes-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="22" class="fx-t-b">SHA-256 (Merkle–Damgård)</text>
<rect x="20" y="40" width="70" height="36" rx="6" class="fx-box2"/><text x="55" y="63" text-anchor="middle" class="fx-t-sm">IV</text>
<rect x="140" y="40" width="70" height="36" rx="6" class="fx-hl"/><text x="175" y="63" text-anchor="middle" class="fx-t-b">f</text>
<rect x="260" y="40" width="70" height="36" rx="6" class="fx-hl"/><text x="295" y="63" text-anchor="middle" class="fx-t-b">f</text>
<rect x="380" y="40" width="120" height="36" rx="6" class="fx-ok"/><text x="440" y="63" text-anchor="middle" class="fx-t-sm">state = output</text>
<line x1="90" y1="58" x2="136" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="210" y1="58" x2="256" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="330" y1="58" x2="376" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/>
<text x="175" y="98" text-anchor="middle" class="fx-t-sm">block 1 (64 B)</text><text x="295" y="98" text-anchor="middle" class="fx-t-sm">block 2 (64 B)</text>
<text x="520" y="63" class="fx-t-bad">length extension</text>
<text x="20" y="136" class="fx-t-b">Keccak-256 (sponge)</text>
<rect x="20" y="150" width="140" height="28" rx="6" class="fx-hl"/><text x="90" y="169" text-anchor="middle" class="fx-t-sm">rate 1,088 bits</text>
<rect x="20" y="180" width="140" height="28" rx="6" class="fx-box2"/><text x="90" y="199" text-anchor="middle" class="fx-t-sm">capacity 512 bits</text>
<rect x="200" y="150" width="90" height="58" rx="6" class="fx-blue"/><text x="245" y="184" text-anchor="middle" class="fx-t-b">Keccak-f</text>
<rect x="330" y="150" width="140" height="28" rx="6" class="fx-hl"/><text x="400" y="169" text-anchor="middle" class="fx-t-sm">absorb next block</text>
<rect x="330" y="180" width="140" height="28" rx="6" class="fx-box2"/><text x="400" y="199" text-anchor="middle" class="fx-t-sm">hidden, never output</text>
<rect x="510" y="150" width="150" height="28" rx="6" class="fx-ok"/><text x="585" y="169" text-anchor="middle" class="fx-t-sm">squeeze 256 bits</text>
<line x1="160" y1="179" x2="196" y2="179" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="290" y1="179" x2="326" y2="179" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="470" y1="164" x2="506" y2="164" class="fx-line" marker-end="url(#hashes-ah2)"/>
</svg>
<figcaption>Figure 2 · SHA-256 chains a compression function over 64-byte blocks, and its final state is the output. Keccak-256 absorbs 136-byte blocks into a 1,600-bit state and keeps 512 bits of it hidden, which is why it has no length-extension weakness.</figcaption>
</figure>

**The SHA-3 trap.** Keccak won NIST's SHA-3 competition in 2012. When NIST published the SHA-3 standard (FIPS 202, 2015) it changed the padding: one domain-separation byte, `0x06` instead of Keccak's original `0x01`. Ethereum had already adopted the original Keccak, so **Ethereum's “SHA3” is not FIPS SHA-3**. Solidity's old `sha3()` function was renamed `keccak256()` (the alias disappeared in version 0.5.0), and the opcode `0x20` is now usually called `KECCAK256` rather than `SHA3`. The empty string shows the difference:

| Function | Hash of the empty string |
|---|---|
| Keccak-256 (Ethereum) | `0xc5d24601…5d85a470` |
| SHA3-256 (FIPS 202) | `0xa7ffc6f8…80f8434a` |
| SHA-256 | `0xe3b0c442…7852b855` |

```python
import hashlib
hashlib.sha3_256(b"").hexdigest()   # FIPS 202 SHA3-256, NOT Ethereum's
# 'a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a'
```

> [!WARN] Use the right library
> Python's `hashlib.sha3_256` and many “SHA3” functions in other languages implement FIPS 202. Feed Ethereum data to them and every selector, address and signature digest comes out wrong. Use a library that says “Keccak-256” explicitly (for example `keccak256` in viem or ethers, `cast keccak` in Foundry).

### ③ The birthday bound: why 256 bits

Why does a collision need only \(2^{n/2}\) work when a preimage needs \(2^{n}\)? It is the birthday paradox. In a room of 23 people, the chance that *some* two share a birthday is already about 50%, because 23 people form \(23 \times 22 / 2 = 253\) pairs, and each pair is a fresh chance. With \(k\) random hashes of \(n\) bits:

$$
\Pr[\text{collision among } k \text{ hashes}] \approx 1 - e^{-k^{2}/2^{\,n+1}}
$$

where \(k\) is the number of inputs hashed, \(n\) the output length in bits (so \(2^{n}\) possible outputs) and \(e \approx 2.718\). Setting the probability to one half and solving for \(k\):

$$
k_{50\%} \approx \sqrt{2 \ln 2}\,\cdot 2^{n/2} \approx 1.18 \times 2^{n/2}
$$

> [!EXAMPLE] Three sizes of birthday
> - **Birthdays** (\(2^{n}\) replaced by 365 days, \(k = 23\)): \(1 - e^{-529/730} = 1 - e^{-0.725} \approx 0.52\). The exact answer is 0.507, so the approximation is close.
> - **Function selectors** (\(n = 32\), the first 4 bytes of a hash): \(k_{50\%} \approx 1.18 \times 2^{16} \approx 77{,}000\) random function names. Clashes between selectors are therefore real and have been engineered on purpose ([[abi-calldata]]).
> - **Full Keccak-256** (\(n = 256\)): \(k_{50\%} \approx 1.18 \times 2^{128} \approx 4 \times 10^{38}\) hashes. Nobody will ever compute that many.

Run the attack yourself on a truncated hash. Each extra 4 bits multiplies the work by only 4, not 16:

::demo[hashes-birthday]

This is also why cryptographers talk about **security bits**: a 256-bit hash gives 128-bit collision security, and 128 bits is the modern target for anything meant to last. A 160-bit hash (SHA-1, RIPEMD-160) gives only 80-bit collision security, and ④ shows what that means.

### ④ Brute force in numbers

When no shortcut exists, an attacker can only try inputs one by one. The time needed is simply the work divided by the speed:

$$
t = \frac{2^{b}}{R}
$$

where \(2^{b}\) is the number of hash evaluations the attack needs (\(b\) is its security in bits) and \(R\) the attacker's rate in hashes per second. Take a deliberately absurd \(R = 10^{18}\) per second, far beyond any single organization today:

> [!EXAMPLE] How long is \(2^{128}\)?
> \(2^{128} \approx 3.4 \times 10^{38}\) hashes at \(10^{18}\) per second is \(3.4 \times 10^{20}\) seconds \(\approx 1.08 \times 10^{13}\) years — about 781 times the age of the universe. At 80 bits the same machine needs \(2^{80}/10^{18} \approx 1.2 \times 10^{6}\) seconds, **about two weeks**. That gap is the whole difference between “broken” and “safe”.

**Partial preimages are cheap on purpose, or by accident.** Sometimes an attacker needs only part of the output to match. Mallory's address-poisoning trick in [[staying-safe]] used vanity addresses that match the first 4 and last 4 hex characters of a real one: each hex character is 4 bits, so that is \(16^{8} = 2^{32} \approx 4.3 \times 10^{9}\) tries — seconds to minutes on consumer hardware (at an assumed \(10^{9}\) tries per second, about 4 seconds). Matching all 40 characters would take \(16^{40} = 2^{160} \approx 1.5 \times 10^{48}\) tries, or about \(4.6 \times 10^{22}\) years at \(10^{18}\) per second. **Always compare the whole address, not the ends.**

Proof of work uses the same arithmetic deliberately. A Bitcoin miner searches for a block header whose double SHA-256 falls below a target; if the target leaves \(b\) leading zero bits, each try succeeds with probability \(2^{-b}\) and the network needs about \(2^{b}\) tries per block. Difficulty is just a dial on a partial-preimage search (details in the sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/); proof of stake replaced it on Ethereum, see [[pow-pos]]).

### ⑤ Where hashes live in Ethereum

Once you look, Keccak-256 is everywhere in the execution layer:

<figure>
<svg viewBox="0 0 680 336" role="img" aria-label="Where Keccak-256 is used in Ethereum">
<rect x="250" y="130" width="180" height="50" rx="10" class="fx-fill-orange"/><text x="340" y="160" text-anchor="middle" class="fx-t-inv">keccak256(·)</text>
<rect x="10" y="10" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="29" class="fx-t-b">Address</text><text x="20" y="47" class="fx-t-sm">last 20 B of H(public key)</text>
<rect x="10" y="80" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="99" class="fx-t-b">Transaction hash</text><text x="20" y="117" class="fx-t-sm">H(raw tx) = 0x9116…e632</text>
<rect x="10" y="150" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="169" class="fx-t-b">Block hash</text><text x="20" y="187" class="fx-t-sm">H(header) → next parentHash</text>
<rect x="10" y="220" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="239" class="fx-t-b">Trie roots</text><text x="20" y="257" class="fx-t-sm">state, transactions, receipts</text>
<rect x="460" y="10" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="29" class="fx-t-b">Function selector</text><text x="470" y="47" class="fx-t-sm">first 4 B of H(signature)</text>
<rect x="460" y="80" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="99" class="fx-t-b">Event topic0</text><text x="470" y="117" class="fx-t-sm">H(event signature)</text>
<rect x="460" y="150" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="169" class="fx-t-b">Storage slot</text><text x="470" y="187" class="fx-t-sm">H(key ‖ slot) for a mapping</text>
<rect x="460" y="220" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="239" class="fx-t-b">Contract address</text><text x="470" y="257" class="fx-t-sm">H(RLP(sender, nonce)), last 20 B</text>
<rect x="130" y="284" width="200" height="46" rx="8" class="fx-box2"/><text x="140" y="303" class="fx-t-b">What you sign</text><text x="140" y="321" class="fx-t-sm">H(prefix ‖ message)</text>
<rect x="350" y="284" width="200" height="46" rx="8" class="fx-box2"/><text x="360" y="303" class="fx-t-b">Commitments</text><text x="360" y="321" class="fx-t-sm">H(value ‖ salt)</text>
<line x1="220" y1="33" x2="262" y2="130" class="fx-line-muted"/><line x1="220" y1="103" x2="250" y2="142" class="fx-line-muted"/><line x1="220" y1="173" x2="250" y2="165" class="fx-line-muted"/><line x1="220" y1="243" x2="262" y2="180" class="fx-line-muted"/>
<line x1="460" y1="33" x2="418" y2="130" class="fx-line-muted"/><line x1="460" y1="103" x2="430" y2="142" class="fx-line-muted"/><line x1="460" y1="173" x2="430" y2="165" class="fx-line-muted"/><line x1="460" y1="243" x2="418" y2="180" class="fx-line-muted"/>
<line x1="260" y1="284" x2="310" y2="180" class="fx-line-muted"/><line x1="420" y1="284" x2="370" y2="180" class="fx-line-muted"/>
</svg>
<figcaption>Figure 3 · One function, ten jobs. Each box is the same Keccak-256 applied to different bytes; the arrows point back to the lessons where each job is taken apart (addresses in [[wallets-keys]], trie roots in [[merkle-trees]], signing in [[signatures]], commitments in [[commitments]]).</figcaption>
</figure>

A few of these with real numbers:

- **Remi's address.** Keccak-256 of Remi's 64-byte public key is `0x000e577d999c0449ea6335e3` followed by `f4fc10bfb8d46b47e50a392c1609a61611200fd8`. Drop the first 12 bytes, and the last 20 bytes are exactly Remi's address `0xF4Fc…0fd8`.
- **Remi's first transaction.** Its id is the Keccak-256 of the signed raw bytes: `0x9116b689…ba07e632` ([[transactions]] decodes those bytes).
- **Function selectors.** A contract call starts with 4 bytes that name the function:

$$
\begin{aligned}
s &= \texttt{"transfer(address,uint256)"} \\
\text{selector} &= \text{first 4 bytes of } \text{keccak256}(s) = \texttt{0xa9059cbb}
\end{aligned}
$$

where \(s\) is the function's **canonical signature**: its name and parameter types, no spaces, no parameter names, `uint256` rather than `uint`. That is the prefix of Sam's 25 USDC payment in [[first-transaction]]. Type your own signature and watch why the canonical form matters:

::demo[hashes-selector]

```bash
cast keccak "transfer(address,uint256)"
# 0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b
cast sig "transfer(address,uint256)"
# 0xa9059cbb
```

Events work the same way with the full 32 bytes (`Transfer(address,address,uint256)` gives topic0 `0xddf252ad…f523b3ef`, see [[events-logs]]), and so do storage locations: a balance in a token's `mapping` lives at the slot `keccak256(key ‖ slot)`, which is how a block explorer finds Sam's HBR balance ([[storage-layout]]).

### ⑥ State of play (2026)

> [!HISTORY] Hashes that fell
> MD5 collisions were published by Xiaoyun Wang's team in 2004 and became practical soon after; in 2012 the Flame espionage malware used an MD5 collision to forge a code-signing certificate. SHA-1 lasted longer: in February 2017 Google and CWI Amsterdam published two different PDF files with the same SHA-1 (the “SHAttered” attack, about \(2^{63}\) SHA-1 computations — far below the \(2^{80}\) generic bound). Browsers had already stopped trusting SHA-1 certificates earlier that year, and Git has since added a SHA-256 mode.

As of 2026, no collision or practical second preimage is known for SHA-256 or Keccak-256, after more than two decades of attacks on SHA-2 and more than a decade on Keccak. Three developments are worth knowing:

- **Quantum computers.** Grover's algorithm speeds up brute-force search quadratically, so a 256-bit preimage drops to about \(2^{128}\) quantum steps — still out of reach. Hashes are the part of cryptography that survives quantum computers best; hash-based signatures (SLH-DSA, standardized by NIST as FIPS 205 in August 2024) are one of the post-quantum replacements for today's signatures ([[open-problems]]).
- **ZK-friendly hashes.** Inside zero-knowledge circuits, Keccak is expensive because it is built from bit operations. Circuits therefore often use hashes designed for arithmetic over a prime field, such as Poseidon ([[circuits]]).
- **Truncation is a choice.** Every time a protocol keeps only part of a hash (4-byte selectors, 20-byte addresses, 1-byte view tags) it trades security for space. The birthday bound tells you exactly how much: 20-byte addresses give about \(2^{80}\) collision resistance. No one can target *your* address (that is a \(2^{160}\) second-preimage search), but researchers have warned that a very well-funded attacker could find two freshly generated addresses — say, two contract deployments — that collide.

## @analogy
A hash is a **fingerprint scanner for data**. The same finger always leaves the same print (deterministic). The print is a small card, whether the person is a child or a giant (fixed size). You cannot rebuild a person from their print (one-way). And no two people alive have matching prints — not because it is impossible, but because nobody can find such a pair (collision resistance).

Remi's published build hash is a print on file. When a player downloads Harbor, the computer takes a fresh print of the download and holds it next to the one on file. A match means “this is the same file”; a mismatch means “someone swapped it”, even if the swap was a single byte hidden in 2 GB.

Where the analogy breaks is instructive. A real fingerprint belongs to a body and barely changes; a data fingerprint changes completely if one byte changes — the avalanche effect has no counterpart in skin. Real fingerprints can be similar (examiners argue about partial matches); hash outputs are all-or-nothing, and “similar-looking” outputs mean nothing. And a fingerprint on file tells you *who* left it only if you trust the file. A hash tells you *nothing* about who produced the data: Mallory can hash a fake installer just as easily and post that print instead. Proving who published a fingerprint takes a signature, the next lesson.

## @misconceptions
- **“Hashing is a kind of encryption.”** — Encryption uses a key and can be reversed by whoever holds it. A hash has no key and no reverse; it is a fingerprint, not a locked box.
- **“Ethereum uses SHA-3.”** — It uses the original Keccak-256, which pads differently from FIPS 202 SHA3-256. The outputs differ for every input, so mixing libraries breaks selectors, addresses and signatures.
- **“A hash proves who created the data.”** — Anyone can hash anything. A hash proves integrity (nothing changed); authorship needs a signature over the hash.
- **“Hashing hides a value.”** — Only if the value is unguessable. Hashing “yes”, a PIN or a small amount can be undone by hashing every candidate; commitments add a random salt for this reason.
- **“Collisions are impossible.”** — They must exist, since infinitely many inputs share \(2^{256}\) outputs. The claim is that no one can *find* one: about \(2^{128}\) work for a 256-bit hash.
- **“Quantum computers will break hashes the way they break signatures.”** — Grover's algorithm only halves the security exponent (256-bit preimages → 128-bit), which is still out of reach. Signatures based on elliptic curves are the part that quantum computers threaten.

## @takeaways
- A cryptographic hash maps any data to a fixed-size fingerprint that is deterministic, one-way, collision-resistant and avalanche-y.
- Generic attack costs: preimage and second preimage \(2^{n}\), collision only \(2^{n/2}\) (the birthday bound), so a 256-bit hash gives 128-bit collision security.
- Ethereum's hash is original Keccak-256, not FIPS 202 SHA3-256; the difference is one padding byte and every output.
- Truncating a hash cuts its security: 4-byte selectors collide after about 77,000 random names, and matching an address's first and last 4 characters takes only about 4.3 billion tries.
- Addresses, transaction ids, block links, selectors, event topics, storage slots and trie roots are all Keccak-256 of different bytes.
- A hash proves the data did not change; it does not prove who published it.

## @quiz
1. Remi publishes the SHA-256 of build 0.9.0. What must Mallory find to pass off a modified installer as genuine?
   - [ ] A collision: any two files with the same hash
   - [x] A second preimage: a different file with the same hash as Remi's build
   - [ ] A preimage of some random hash value
   - [ ] Remi's private key
   > Remi's file is fixed; Mallory needs a different file matching that exact hash. That is a second preimage, about \(2^{256}\) work. A collision would be easier (\(2^{128}\)) but only helps if Mallory can choose both files, for example by getting Remi to publish a file Mallory prepared.
2. About how many random function signatures must you hash before two share the same 4-byte selector with 50% probability?
   - [x] About 77,000
   - [ ] About 4.3 billion
   - [ ] About 2.1 billion
   - [ ] Exactly 256
   > The birthday bound: \(k_{50\%} \approx 1.18 \times 2^{32/2} \approx 77{,}000\). 4.3 billion (\(2^{32}\)) is the work to match one *given* selector.
3. A developer computes a selector with Python's `hashlib.sha3_256` and gets a different value from Solidity. Why?
   - [ ] Solidity adds the contract address before hashing
   - [ ] Python hashes the text as UTF-16
   - [x] Ethereum uses the original Keccak-256, whose padding differs from FIPS 202 SHA3-256
   - [ ] Selectors use SHA-256, not a SHA-3 function
   > Keccak won the SHA-3 competition, but the final FIPS 202 standard changed one padding byte. Ethereum froze the original Keccak, so every output differs from `sha3_256`.
4. A DAO vote asks members to publish `keccak256("yes")` or `keccak256("no")` now and reveal later. What is wrong?
   - [ ] Keccak-256 is too slow for voting
   - [x] Anyone can hash “yes” and “no” and read every vote immediately
   - [ ] Two members voting the same way would cause a collision error
   - [ ] The hash is too long to store on chain
   > One-wayness only protects unguessable inputs. With two candidates, an observer hashes both and compares. A random salt fixes it — see [[commitments]].
5. You change one character of a message. Roughly how many of the 256 output bits of Keccak-256 change?
   - [ ] One
   - [ ] About 8
   - [x] About 128
   - [ ] All 256
   > The avalanche effect: each output bit flips with probability about one half, so about 128 bits change (in our examples 125 to 138), and which ones is unpredictable.
6. Why do blockchains use 256-bit hashes rather than 128-bit ones?
   - [ ] 128-bit hashes cannot be computed on 64-bit processors
   - [ ] 256-bit hashes are faster to compute
   - [ ] 128-bit hashes are not deterministic
   - [x] Collision security is half the output length, so a 128-bit hash would give only 64-bit collision security
   > The birthday bound halves the exponent. \(2^{64}\) hash evaluations are within reach of large computing budgets; \(2^{128}\) take about 10 trillion years even at \(10^{18}\) hashes per second.

## @further
- [FIPS 180-4: Secure Hash Standard (NIST)](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) — the official definition of SHA-256 and its relatives.
- [FIPS 202: SHA-3 Standard (NIST)](https://csrc.nist.gov/pubs/fips/202/final) — the standard whose padding differs from the Keccak Ethereum uses.
- [The Keccak team: Keccak specifications](https://keccak.team/keccak.html) — the sponge construction explained by its designers.
- [SHAttered: the first SHA-1 collision](https://shattered.io/) — how a “secure” hash fell in practice, with the two colliding PDFs.
- [Birthday attack (Wikipedia)](https://en.wikipedia.org/wiki/Birthday_attack) — the probability derivation behind the \(2^{n/2}\) bound.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course, for SHA-256 in Bitcoin's proof of work.

## @next
A hash shows that data did not change, but not who stands behind it: Mallory can publish a fingerprint of a fake build just as easily. How can Remi stamp a fingerprint so that anyone can check the stamp and nobody else can make it? [[signatures]] builds that stamp from an elliptic curve.
