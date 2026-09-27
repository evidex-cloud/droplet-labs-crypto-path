---
id: merkle-trees
prereqs: hashes, signatures
demo: merkle-trees
---

# Merkle Trees: One Hash That Commits to Everything

## @hook
Remi wants to give 10,000,000 HBR to 5,000 players. Writing 5,000 balances into a contract would cost more gas than a whole Ethereum block can hold. Writing one 32-byte **Merkle root** costs a single storage slot — and each player later proves their share with just 13 hashes.

## @bridge
[[hashes]] gave us a fingerprint for one piece of data, and [[signatures]] a way to prove who approved it. This lesson fingerprints a whole *list* so that any single entry can be proven with a handful of hashes instead of the whole list. The same trick sits under Merkle airdrops ([[airdrops]]), Ethereum's state root ([[accounts-state]]), light clients and rollups. It builds Idea ② — verification: check one fact cheaply, without downloading everything and without trusting whoever hands it to you.

## @intuition
Remi's airdrop list has 5,000 lines: an address and an amount per player. 1,000 early-access holders (Sam among them) get 2,500 HBR each; 4,000 other players get 1,875 HBR each; together exactly 10,000,000 HBR. How can the contract know who may claim what?

- **Store the whole list in the contract.** A new storage slot costs at least 20,000 gas, so 5,000 entries need \(5{,}000 \times 20{,}000 = 10^{8}\) gas — about 1.7 times the 60M gas limit of an entire Ethereum block.
- **Store one hash of the whole list.** Cheap, but to check one line a player would have to hand the contract all 5,000 lines to re-hash.
- **Store the root of a Merkle tree.** Cheap *and* each line can be checked alone.

A **Merkle tree** (named after Ralph Merkle, who described it in a 1979 patent filing) is built like a knockout tournament bracket. Hash each line of the list into a **leaf**. Pair up the leaves and hash each pair into a parent. Pair up the parents, hash again, and keep going until one hash is left: the **root**. Here are the first 8 players of Harbor's list, Sam first:

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="An eight-leaf Merkle tree with Sam's path and proof highlighted">
<rect x="18" y="12" width="12" height="12" rx="2" class="fx-hl"/><text x="36" y="23" class="fx-t-sm">path Sam's claim computes</text>
<rect x="18" y="32" width="12" height="12" rx="2" class="fx-btc"/><text x="36" y="43" class="fx-t-sm">proof: 3 sibling hashes Sam sends</text>
<text x="420" y="36" class="fx-t-b">root, stored on chain</text>
<line x1="45" y1="230" x2="87" y2="196" class="fx-line-hl"/><line x1="129" y1="230" x2="87" y2="196" class="fx-line-muted"/><line x1="213" y1="230" x2="255" y2="196" class="fx-line-muted"/><line x1="297" y1="230" x2="255" y2="196" class="fx-line-muted"/><line x1="381" y1="230" x2="423" y2="196" class="fx-line-muted"/><line x1="465" y1="230" x2="423" y2="196" class="fx-line-muted"/><line x1="549" y1="230" x2="591" y2="196" class="fx-line-muted"/><line x1="633" y1="230" x2="591" y2="196" class="fx-line-muted"/>
<line x1="87" y1="160" x2="171" y2="126" class="fx-line-hl"/><line x1="255" y1="160" x2="171" y2="126" class="fx-line-muted"/><line x1="423" y1="160" x2="507" y2="126" class="fx-line-muted"/><line x1="591" y1="160" x2="507" y2="126" class="fx-line-muted"/>
<line x1="171" y1="90" x2="339" y2="56" class="fx-line-hl"/><line x1="507" y1="90" x2="339" y2="56" class="fx-line-muted"/>
<rect x="274" y="20" width="130" height="36" rx="8" class="fx-fill-ink"/><text x="339" y="42" text-anchor="middle" class="fx-t-inv fx-mono">0x5d23…2899</text>
<rect x="116" y="90" width="110" height="36" rx="8" class="fx-hl"/><text x="171" y="112" text-anchor="middle" class="fx-t-sm fx-mono">0xe18c…afdb</text>
<rect x="452" y="90" width="110" height="36" rx="8" class="fx-btc"/><text x="507" y="112" text-anchor="middle" class="fx-t-sm fx-mono">0xdc56…b19a</text>
<rect x="32" y="160" width="110" height="36" rx="8" class="fx-hl"/><text x="87" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x1b0a…fed7</text>
<rect x="200" y="160" width="110" height="36" rx="8" class="fx-btc"/><text x="255" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x2030…897f</text>
<rect x="368" y="160" width="110" height="36" rx="8" class="fx-box"/><text x="423" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0xe87c…d0c6</text>
<rect x="536" y="160" width="110" height="36" rx="8" class="fx-box"/><text x="591" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x5384…79f2</text>
<rect x="6" y="230" width="78" height="36" rx="7" class="fx-hl"/><text x="45" y="252" text-anchor="middle" class="fx-t-sm fx-mono">a3c6…a282</text>
<rect x="90" y="230" width="78" height="36" rx="7" class="fx-btc"/><text x="129" y="252" text-anchor="middle" class="fx-t-sm fx-mono">ff6f…da42</text>
<rect x="174" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="213" y="252" text-anchor="middle" class="fx-t-sm fx-mono">b325…c026</text>
<rect x="258" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="297" y="252" text-anchor="middle" class="fx-t-sm fx-mono">c6eb…88c1</text>
<rect x="342" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="381" y="252" text-anchor="middle" class="fx-t-sm fx-mono">99a5…2c3d</text>
<rect x="426" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="465" y="252" text-anchor="middle" class="fx-t-sm fx-mono">20a6…1614</text>
<rect x="510" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="549" y="252" text-anchor="middle" class="fx-t-sm fx-mono">f3d0…17b5</text>
<rect x="594" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="633" y="252" text-anchor="middle" class="fx-t-sm fx-mono">f07f…babe</text>
<text x="45" y="284" text-anchor="middle" class="fx-t-b">Sam</text><text x="129" y="284" text-anchor="middle" class="fx-t-sm">#1</text><text x="213" y="284" text-anchor="middle" class="fx-t-sm">#2</text><text x="297" y="284" text-anchor="middle" class="fx-t-sm">#3</text><text x="381" y="284" text-anchor="middle" class="fx-t-sm">#4</text><text x="465" y="284" text-anchor="middle" class="fx-t-sm">#5</text><text x="549" y="284" text-anchor="middle" class="fx-t-sm">#6</text><text x="633" y="284" text-anchor="middle" class="fx-t-sm">#7</text>
</svg>
<figcaption>Figure 1 · The first 8 of Harbor's 5,000 airdrop leaves (real Keccak-256 values, shortened). To prove Sam's line, Sam sends only the three orange sibling hashes; the verifier recomputes the blue path and compares the result with the root. The other four leaves never need to be seen.</figcaption>
</figure>

To prove a line is in the list, you do not need the whole list. You need the line itself plus the **sibling** hash at each level on the way up — the opponents in the bracket. The verifier hashes the leaf with the first sibling, the result with the second, and so on. If the final hash equals the root, the line is in the list. Change even one digit of Sam's amount and the leaf changes, every hash on the path changes, and the top no longer matches.

The number of siblings is the number of levels, which grows with the *logarithm* of the list size: 3 for 8 players, 13 for 5,000, 20 for a million.

> [!REMI] One slot for 5,000 players
> Remi's airdrop contract stores a single 32-byte root, `0x242d91e4…5776a5f8`, computed over all 5,000 leaves (the demo below rebuilds it in your browser in a fraction of a second). When Sam claims 2,500 HBR, Sam's wallet sends the address, the amount and a proof of 13 hashes — 416 bytes. The contract recomputes 13 hashes, gets the root, and pays. The other 4,999 players' lines never touch the chain until they claim.

> [!THINK] Harbor grows to 1,000,000 players for the next season. How many hashes does each proof need now? And for 1 billion?
> Predict before you open the answer.
> ---
> 20 and 30. Each doubling of the list adds one level: \(\lceil \log_2 10^{6} \rceil = 20\) and \(\lceil \log_2 10^{9} \rceil = 30\). The list grows 200,000-fold from Harbor's 5,000; the proof grows from 13 to 30 hashes.

We'll take it in five parts:

- ① Building a tree and verifying a proof, precisely
- ② OpenZeppelin's conventions: sorted pairs, double-hashed leaves and the attack they stop
- ③ What it costs: storage, calldata and hashing gas
- ④ Merkle–Patricia tries: how Ethereum commits to its whole state
- ⑤ Variants and state of play (2026): sparse and sum trees, the move to binary trees

## @mechanics

### ① Building a tree and verifying a proof

Start with \(n\) data items \(D_1, \dots, D_n\). Each leaf is a hash of an item, \(\ell_i = H(D_i)\), and each inner node is a hash of its two children. For a leaf \(\ell\) with proof \(\pi = (p_1, \dots, p_m)\) — the sibling hashes from the bottom up — verification is a loop:

$$
\begin{aligned}
h_0 &= \ell, \qquad h_j = H\big(\min(h_{j-1}, p_j) \,\|\, \max(h_{j-1}, p_j)\big) \\
&\text{accept if } h_m = \text{root}
\end{aligned}
$$

where \(h_j\) is the hash computed after \(j\) steps, \(p_j\) the \(j\)-th sibling in the proof, \(\min\) and \(\max\) order the two 32-byte values as numbers (the “sorted pair” rule of ②) and \(\|\) concatenates them. The number of steps is at most

$$
m = \lceil \log_2 n \rceil
$$

where \(n\) is the number of leaves and \(\lceil \cdot \rceil\) rounds up. For Harbor, \(\lceil \log_2 5{,}000 \rceil = \lceil 12.29 \rceil = 13\).

> [!EXAMPLE] Sam's proof in the 8-leaf tree, hash by hash
> Leaf \(h_0\) = `0xa3c6…a282`.
> - Step 1: sibling `0xff6f…da42` → \(h_1\) = `0x1b0a…fed7`
> - Step 2: sibling `0x2030…897f` → \(h_2\) = `0xe18c…afdb`
> - Step 3: sibling `0xdc56…b19a` → \(h_3\) = `0x5d23…2899` = root ✓
>
> In the full 5,000-leaf tree Sam's first three siblings are exactly these three hashes; ten more take the path to the root `0x242d…a5f8`.

**Odd numbers of nodes.** 5,000 halves to 2,500, 1,250 and 625 — then there is a node without a partner. Designs differ here. The course engine carries the lone node up unchanged (so the levels run 5,000 → 2,500 → 1,250 → 625 → 313 → 157 → 79 → 40 → 20 → 10 → 5 → 3 → 2 → 1, and in our tree 4,096 players have 13-hash proofs, 896 have 11 and 8 have 7). Bitcoin instead duplicates the last hash, a choice that once let two different transaction lists produce the same root (CVE-2012-2459). OpenZeppelin's JavaScript `StandardMerkleTree` uses a complete binary tree stored as an array. The roots differ between layouts; each layout's proofs verify with the same on-chain check.

### ② OpenZeppelin's conventions, and the attack they stop

Most Ethereum contracts verify proofs with OpenZeppelin's `MerkleProof` library, which fixes two conventions.

**Sorted pairs.** Before hashing two children, the library puts the numerically smaller one first. The proof therefore needs no “left or right?” bits. The price: a sorted-pair proof shows that a leaf is *somewhere* in the tree, not *at which position*. For an airdrop that is fine; for a list where position matters (say, “the 17th winner”), put the index inside the leaf.

**Double-hashed leaves.** The recommended leaf for an \((\text{account}, \text{amount})\) airdrop is

$$
\ell = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(\text{account}, \text{amount}))\big)
$$

where `abi.encode` pads each value to 32 bytes. For Sam it is 64 bytes: `0x000…0427a8667…6ba9081` (Sam's address, left-padded) followed by `0x000…0878678326eac900000` (2,500 HBR = \(2{,}500 \times 10^{18}\) base units). Why hash twice? Because an inner node is also the hash of exactly 64 bytes — two child hashes side by side. If leaves were hashed only once, an attacker could present an inner node's two children as if they were a 64-byte “record”, together with the proof from that inner node upwards, and the proof would verify for a line that was never in the list. Hashing leaves twice makes a leaf and an inner node different kinds of object, so the confusion is impossible.

> [!WARN] A second-preimage attack you can run
> The main demo's “Mallory's trick” button builds a tree over 64-byte records hashed once, lets Mallory submit an inner node's preimage as a record, and watches `verify` return `true`; with double hashing it returns `false`. For this exact airdrop format a fake record would also need 12 zero bytes where the address is padded (about \(2^{96}\) tries), but for records made of two 32-byte values it is free. Double hashing closes the whole class at once.

Here is the core of a claim, written the way [[airdrops]] will build it in full (a fragment, not a complete contract):

```solidity
// fragment: the core of a Merkle airdrop claim (OpenZeppelin v5)
bytes32 public immutable root;   // one slot for 5,000 players
mapping(address => bool) public claimed;   // a bitmap is cheaper

function claim(
    address account,
    uint256 amount,
    bytes32[] calldata proof
) external {
    if (claimed[account]) revert AlreadyClaimed();
    bytes32 leaf = keccak256(
        bytes.concat(keccak256(abi.encode(account, amount)))
    );
    if (!MerkleProof.verify(proof, root, leaf)) revert InvalidProof();
    claimed[account] = true;
    token.transfer(account, amount);
}
```

Two details matter. The leaf binds *both* the account and the amount, so Sam cannot claim someone else's line or a bigger number. And the `claimed` record is essential: a Merkle proof is valid forever, so without it Sam could claim the same line again and again.

### ③ What it costs

The contract stores 32 bytes. Each claim pays for its proof: the proof travels as calldata and the contract hashes once per level.

$$
g_{\text{proof}} \approx \lceil \log_2 n \rceil \times \big(\underbrace{32 \times 16}_{\text{calldata}} + \underbrace{30 + 6 \times 2}_{\text{KECCAK256 of 64 bytes}}\big)
$$

where \(n\) is the number of leaves, 16 gas is the price of a non-zero calldata byte (a random hash is almost never zero), and the KECCAK256 opcode costs 30 gas plus 6 per 32-byte word hashed. Loop overhead adds a little more.

> [!EXAMPLE] Harbor's numbers
> - Storing every line: \(5{,}000 \times 20{,}000 = 10^{8}\) gas \(\approx 1.7\) full blocks at the 60M gas limit.
> - Storing the root: one new slot, 20,000 gas, once.
> - Sam's proof: \(13 \times 32 = 416\) bytes \(\approx 13 \times 512 = 6{,}656\) gas of calldata, plus \(13 \times 42 = 546\) gas of hashing — about 7,200 gas on top of the claim's other work.
>
> The data, not the hashing, dominates. On an L2 such as Base the same claim costs a fraction of a cent, because L2 gas is cheap and calldata reaches L1 in compressed batches ([[rollups]]).

Slide \(n\) from Harbor's 5,000 to a billion and watch the proof grow by one hash per doubling while the “store everything” cost explodes:

::demo[merkle-trees-size]

### ④ Merkle–Patricia tries: how Ethereum commits to its state

Every Ethereum block header carries three Merkle commitments: **`stateRoot`** (every account), **`transactionsRoot`** (the block's transactions) and **`receiptsRoot`** (their results and logs). The state is a map from address to account — nonce, balance, `storageRoot` (the root of the account's own storage trie) and `codeHash` — and it is stored in a **Merkle–Patricia trie**:

- The key is \(\text{keccak256}(\text{address})\), read as 64 hexadecimal digits. Remi's key starts `4`, `9`, `0`, `f`, …; Sam's starts `f`, `c`, `a`, `d`, ….
- A **branch node** has 16 child slots, one per hex digit, so the trie is *hexary*, not binary. **Extension** and **leaf nodes** compress long stretches of path that only one key uses.
- Each node is referenced by its Keccak-256 hash, so the root hash commits to every account, exactly like a Merkle root.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="A simplified Merkle–Patricia trie: branch nodes with 16 slots lead to Remi's account leaf">
<text x="20" y="26" class="fx-t-b">stateRoot = H(root node)</text>
<rect x="100" y="40" width="480" height="28" rx="4" class="fx-box2"/>
<rect x="220" y="40" width="30" height="28" class="fx-hl"/><rect x="550" y="40" width="30" height="28" class="fx-blue"/>
<text x="115" y="59" text-anchor="middle" class="fx-t-sm">0</text><text x="145" y="59" text-anchor="middle" class="fx-t-sm">1</text><text x="175" y="59" text-anchor="middle" class="fx-t-sm">2</text><text x="205" y="59" text-anchor="middle" class="fx-t-sm">3</text><text x="235" y="59" text-anchor="middle" class="fx-t-b">4</text><text x="265" y="59" text-anchor="middle" class="fx-t-sm">5</text><text x="295" y="59" text-anchor="middle" class="fx-t-sm">6</text><text x="325" y="59" text-anchor="middle" class="fx-t-sm">7</text><text x="355" y="59" text-anchor="middle" class="fx-t-sm">8</text><text x="385" y="59" text-anchor="middle" class="fx-t-sm">9</text><text x="415" y="59" text-anchor="middle" class="fx-t-sm">a</text><text x="445" y="59" text-anchor="middle" class="fx-t-sm">b</text><text x="475" y="59" text-anchor="middle" class="fx-t-sm">c</text><text x="505" y="59" text-anchor="middle" class="fx-t-sm">d</text><text x="535" y="59" text-anchor="middle" class="fx-t-sm">e</text><text x="565" y="59" text-anchor="middle" class="fx-t-b">f</text>
<text x="590" y="59" class="fx-t-sm">branch</text>
<line x1="235" y1="68" x2="235" y2="120" class="fx-line-hl"/><line x1="565" y1="68" x2="600" y2="120" class="fx-line-blue"/>
<rect x="60" y="120" width="480" height="28" rx="4" class="fx-box2"/>
<rect x="330" y="120" width="30" height="28" class="fx-hl"/>
<text x="75" y="139" text-anchor="middle" class="fx-t-sm">0</text><text x="105" y="139" text-anchor="middle" class="fx-t-sm">1</text><text x="135" y="139" text-anchor="middle" class="fx-t-sm">2</text><text x="165" y="139" text-anchor="middle" class="fx-t-sm">3</text><text x="195" y="139" text-anchor="middle" class="fx-t-sm">4</text><text x="225" y="139" text-anchor="middle" class="fx-t-sm">5</text><text x="255" y="139" text-anchor="middle" class="fx-t-sm">6</text><text x="285" y="139" text-anchor="middle" class="fx-t-sm">7</text><text x="315" y="139" text-anchor="middle" class="fx-t-sm">8</text><text x="345" y="139" text-anchor="middle" class="fx-t-b">9</text><text x="375" y="139" text-anchor="middle" class="fx-t-sm">a</text><text x="405" y="139" text-anchor="middle" class="fx-t-sm">b</text><text x="435" y="139" text-anchor="middle" class="fx-t-sm">c</text><text x="465" y="139" text-anchor="middle" class="fx-t-sm">d</text><text x="495" y="139" text-anchor="middle" class="fx-t-sm">e</text><text x="525" y="139" text-anchor="middle" class="fx-t-sm">f</text>
<rect x="556" y="120" width="116" height="44" rx="8" class="fx-blue"/><text x="614" y="138" text-anchor="middle" class="fx-t-sm">Sam's branch</text><text x="614" y="155" text-anchor="middle" class="fx-t-sm">(path f c a d…)</text>
<line x1="345" y1="148" x2="345" y2="200" class="fx-line-hl"/>
<rect x="120" y="200" width="450" height="52" rx="8" class="fx-hl"/>
<text x="345" y="222" text-anchor="middle" class="fx-t-b">leaf: rest of path 0ff8b3…6d2fff</text>
<text x="345" y="241" text-anchor="middle" class="fx-t-sm">value = RLP(nonce, balance, storageRoot, codeHash) of 0xF4Fc…0fd8</text>
<text x="340" y="278" text-anchor="middle" class="fx-t-sm">Remi's proof = the three nodes on this path. Simplified: real mainnet paths pass more branch levels.</text>
</svg>
<figcaption>Figure 2 · A simplified Merkle–Patricia trie. Remi's key \(\text{keccak256}(\text{address})\) begins 4, 9, …, so the path takes slot 4, then slot 9, then ends in a leaf holding Remi's account. A proof is the list of nodes on the path; each node's hash appears inside its parent, up to the state root in the block header.</figcaption>
</figure>

A proof for one account is simply the nodes along its path. The JSON-RPC method `eth_getProof` returns them, and anyone holding a trusted block header can check an RPC provider's answer about a balance or a storage slot without trusting the provider ([[nodes-clients]] runs this check against a toy trie). Because branch nodes hold up to 16 child hashes, a single proof node can be over 500 bytes, and a full account proof runs to a few kilobytes — one reason Ethereum researchers want a binary tree instead (⑤).

Elsewhere: Bitcoin puts a Merkle root of the block's transactions in its 80-byte header, which lets light wallets check that a payment is in a block (the sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) covers this “SPV”). Rollups post their state roots to L1, and withdrawals are proven against them with Merkle proofs ([[rollups]]).

### ⑤ Variants and state of play (2026)

- **Sparse Merkle trees.** Give every possible key its own leaf position — \(2^{256}\) leaves, almost all empty. The empty subtrees all have known, precomputable hashes, so the tree is cheap to store, and it can prove **non-membership**: “the leaf at this key is empty”. Many ZK systems and rollups use them.
- **Merkle sum trees.** Each node also carries the sum of the balances below it, so an exchange can publish one root for all customer balances and each customer can check their balance is included and counted — the proof-of-reserves toy in [[custody]]. It proves liabilities are included, not that assets exist.
- **Airdrops at scale.** Uniswap's UNI distribution in September 2020 gave 400 UNI to about 251,534 addresses through a Merkle distributor contract; each claim carried a proof of \(\lceil \log_2 251{,}534 \rceil = 18\) hashes.
- **Ethereum's next state tree.** Verkle trees (built on polynomial commitments) are no longer the plan. As of 2026 the proposal is a unified **binary tree** (EIP-7864, a Draft), aimed at small proofs for stateless clients; an EF team found about 80% of state untouched for more than a year (Dec 2025), which is part of the case for reorganising it. The EF expects the migration to begin in the fork after Hegotá (provisionally called `I*`) and to continue beyond it.
- **Inside ZK proofs.** Proving Merkle membership *inside* a zero-knowledge circuit — “I am one of these 5,000 players, but I won't say which” — is the heart of anonymous credentials and mixers; circuits usually swap Keccak for a hash that is cheap in arithmetic ([[zk-apps]]).

## @analogy
Picture a large library that wants to prove to any visitor that a particular book is on its shelves — without letting the visitor inspect every shelf.

The librarian writes a fingerprint of every book. Each shelf gets a fingerprint of its two books' fingerprints; each bookcase a fingerprint of its two shelves; each aisle a fingerprint of its two bookcases; and so on, until a single fingerprint for the whole library is carved over the front door. To prove that *Harbor, Volume 1* is inside, the librarian hands the visitor the book plus one fingerprint per level: the neighboring book's, the neighboring shelf's, the neighboring bookcase's… With 5,000 books that is 13 fingerprints. The visitor recombines them and compares the result with the carving over the door.

The analogy captures why the proof is short and why it is trustworthy: the visitor never trusts the librarian, only the carving. It breaks in three places. A real library could quietly remove a book without re-carving the door; in a Merkle tree, any change to any book changes the root, so the carving is always exact. The carving also cannot tell you what is *not* in the library unless the books are sorted into fixed places (a sparse tree). And the carving holds no books: if the librarian burns the catalog, the root remains, but nobody can produce proofs any more — the data itself must be kept available somewhere, the problem [[data-availability]] tackles.

## @misconceptions
- **“The Merkle root lets you rebuild the list.”** — The root is a 32-byte commitment, not a compressed copy. The list must be published or kept elsewhere; without it, nobody can build proofs.
- **“A proof needs the whole list.”** — It needs one sibling hash per level: \(\lceil \log_2 n \rceil\) hashes, 13 for 5,000 players.
- **“A Merkle proof shows where an item sits and that other items are absent.”** — A sorted-pair proof shows membership only. Position needs the index inside the leaf; absence needs a sorted or sparse tree.
- **“Hashing each leaf once is enough.”** — If leaves and inner nodes are both hashes of 64 bytes, an inner node can pose as a leaf. Hash leaves twice (or prefix them) to keep the two apart.
- **“A valid proof means the claim should be paid.”** — Proofs stay valid forever. The contract must also record who has claimed, or the same proof pays out again and again.
- **“Ethereum's state is a binary Merkle tree today.”** — It is a hexary Merkle–Patricia trie. The binary tree (EIP-7864) is a draft; Verkle trees were dropped.

## @takeaways
- A Merkle tree hashes a list pairwise up to one root; the root commits to every entry.
- An inclusion proof is the sibling hash at each level: \(\lceil \log_2 n \rceil\) hashes (13 for 5,000 players, 20 for a million).
- OpenZeppelin's `MerkleProof` hashes sorted pairs (membership, not position) and expects double-hashed leaves to block second-preimage tricks.
- Storing 5,000 entries would cost about \(10^{8}\) gas; the root costs one slot and each claim about 7,200 gas of proof, mostly calldata.
- Ethereum commits to its state, transactions and receipts with hexary Merkle–Patricia tries; `eth_getProof` lets anyone check an RPC answer against a trusted state root.
- A root does not store data: the list must stay available, and claims must be recorded to stop double payouts.

## @quiz
1. Remi's airdrop proof for 5,000 players has 13 hashes. For 1,000,000 players, the proof would have about:
   - [ ] 200 hashes
   - [x] 20 hashes
   - [ ] 13 hashes, because proof length is fixed
   - [ ] 1,000 hashes
   > Proof length is \(\lceil \log_2 n \rceil\): \(\lceil \log_2 10^{6} \rceil = 20\). Doubling the list adds one hash; it does not multiply the proof.
2. Sam submits the correct 13-hash proof but changes the amount in the claim from 2,500 to 25,000 HBR. What happens?
   - [ ] The claim succeeds, because the proof itself is genuine
   - [ ] The claim succeeds for 2,500 HBR, the amount in the tree
   - [ ] The contract asks Remi to confirm the new amount
   - [x] The leaf changes, so the recomputed root does not match and the claim reverts
   > The leaf hashes the account and the amount together. A different amount gives a different leaf, every hash on the path changes, and the final value misses the stored root.
3. Why does OpenZeppelin recommend hashing airdrop leaves twice?
   - [x] So that an inner node's 64-byte preimage cannot be passed off as a leaf
   - [ ] Because a single Keccak-256 is not collision-resistant
   - [ ] To make the proofs shorter
   - [ ] So that the leaf also encodes its position in the tree
   > Inner nodes are hashes of two 32-byte children. If a leaf were a single hash of a 64-byte record, an attacker could present an inner node's children as a “record”. Double hashing makes leaves and inner nodes different kinds of value.
4. For its airdrop, what does Remi's contract need to store on chain?
   - [ ] All 5,000 addresses and amounts
   - [ ] One signature per player
   - [x] The 32-byte Merkle root, plus a record of who has already claimed
   - [ ] Nothing: the proofs carry everything
   > The root lets the contract check any line; the claimed record stops the same valid proof from paying twice. The full list is published off chain so players can build their proofs.
5. A light client holds a trusted block header. How can it check the balance an RPC provider reports for Sam without trusting the provider?
   - [ ] It cannot; balances are only available by trusting an RPC provider
   - [x] Ask for a Merkle–Patricia proof (`eth_getProof`) and check it against the header's `stateRoot`
   - [ ] Ask two different providers and take the average
   - [ ] Verify Sam's signature on the balance
   > The state root commits to every account. A proof of the nodes on the path to Sam's account either hashes up to that root or it does not; a lying provider cannot produce a valid proof for a false balance.
6. What can a sorted-pair Merkle proof *not* show?
   - [ ] That the leaf is included in the tree
   - [ ] That the root was computed with Keccak-256
   - [x] The position (index) of the leaf in the list
   - [ ] That the proof is short
   > Sorting each pair before hashing removes the left/right information, so the proof shows membership only. If position matters, put the index inside the leaf.

## @further
- [OpenZeppelin MerkleProof.sol](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/contracts/utils/cryptography/MerkleProof.sol) — the on-chain verifier most contracts use, with its sorted-pair rule.
- [OpenZeppelin merkle-tree library](https://github.com/OpenZeppelin/merkle-tree) — the `StandardMerkleTree` JavaScript library and the reasoning behind double-hashed leaves.
- [Merkle Patricia Trie (ethereum.org)](https://ethereum.org/developers/docs/data-structures-and-encoding/patricia-merkle-trie/) — branch, extension and leaf nodes as Ethereum uses them.
- [EIP-7864: Ethereum state using a unified binary tree](https://eips.ethereum.org/EIPS/eip-7864) — the draft that replaced the Verkle plan.
- [Bitcoin: A Peer-to-Peer Electronic Cash System](https://bitcoin.org/bitcoin.pdf) — sections 7–8 introduce the transaction Merkle tree and simplified payment verification.
- [Merkle tree (Wikipedia)](https://en.wikipedia.org/wiki/Merkle_tree) — history and the second-preimage issue in one place.

## @next
A Merkle root locks in a whole list before anyone sees its details. What if you want to lock in one secret — the seed of a loot box, a sealed bid, a vote — and reveal it only later, provably unchanged? And how do you get fair randomness on a computer where everything is public? [[commitments]] answers both.
