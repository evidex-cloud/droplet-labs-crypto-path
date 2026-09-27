---
id: build-nft
prereqs: nft-standards, merkle-trees, commitments, testing
demo: build-nft
---

# Hands-on: Launch an NFT Collection

## @hook
5,000 boats. The first 1,000 go free to early players who prove, with 10 hashes, that they are on a list the contract never stores. Everyone else pays 0.002 ETH. Every resale reports 5% for the DAO. And nobody — not even Remi — can choose which buyer gets a rare boat. All of it fits in one 150-line contract that compiles, and you will run it below.

## @bridge
[[nft-standards]] gave us the interface: owners, approvals, `tokenURI`, royalties. [[merkle-trees]] gave us a way to check membership in a list of thousands from a 32-byte root, and [[commitments]] a way to lock something in now and open it later, provably unchanged. This lesson snaps the three together into `HarborBoats`. It builds Idea ③ — ownership: who may mint, who may change what, and what even the owner cannot touch — and Idea ④ — incentives: a launch is a race, and bots, insiders and Mallory all read the same rules.

## @intuition
Remi's launch plan has three acts.

**Act 1: the early players (day 0).** Harbor's first 1,000 players — the early-access buyers, Sam first — may each mint **one boat for free**. They are exactly players 0–999 of the standard airdrop list from [[merkle-trees]]. Writing 1,000 addresses into the contract would cost 1,000 fresh storage slots; instead the contract stores one Merkle root, and each player brings a proof. With 1,000 leaves, a proof is at most \(\lceil \log_2 1{,}000 \rceil = 10\) hashes.

**Act 2: the public sale (day 1 on).** Anyone can mint up to 10 boats per transaction at **0.002 ETH each**, until 5,000 exist. The 5,000th mint closes the sale by itself.

**Act 3: the reveal.** Until the sale closes, every boat shows the same “?” placeholder. The 5,000 metadata files were fixed and hashed *before* the first mint. After the sale, a block hash that nobody could know in advance picks a random shift, and boat #\(i\) gets file number \(i\) plus the shift. Only then does Remi publish the folder.

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="The two mint paths of HarborBoats and the checks each one passes">
<defs><marker id="build-nft-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="20" text-anchor="middle" class="fx-t-b">Day 0 · allowlist</text><text x="510" y="20" text-anchor="middle" class="fx-t-b">Day 1 on · public sale</text>
<rect x="20" y="32" width="300" height="36" rx="8" class="fx-hl"/><text x="170" y="55" text-anchor="middle" class="fx-t">early player: allowlistMint(proof)</text>
<rect x="360" y="32" width="300" height="36" rx="8" class="fx-hl"/><text x="510" y="55" text-anchor="middle" class="fx-t">anyone: publicMint(qty) + qty × 0.002 ETH</text>
<rect x="20" y="84" width="300" height="84" rx="8" class="fx-box"/><text x="36" y="106" class="fx-t-sm">✓ before publicStart</text><text x="36" y="126" class="fx-t-sm">✓ this address has not claimed yet</text><text x="36" y="146" class="fx-t-sm">✓ proof hashes leaf(msg.sender) up to</text><text x="36" y="162" class="fx-t-sm">   the 32-byte root in the contract</text>
<rect x="360" y="84" width="300" height="84" rx="8" class="fx-box"/><text x="376" y="106" class="fx-t-sm">✓ at or after publicStart</text><text x="376" y="126" class="fx-t-sm">✓ 1 ≤ qty ≤ 10</text><text x="376" y="146" class="fx-t-sm">✓ msg.value is exactly qty × 0.002 ETH</text>
<line x1="170" y1="68" x2="170" y2="80" class="fx-line" marker-end="url(#build-nft-ah)"/><line x1="510" y1="68" x2="510" y2="80" class="fx-line" marker-end="url(#build-nft-ah)"/>
<line x1="170" y1="168" x2="300" y2="196" class="fx-line" marker-end="url(#build-nft-ah)"/><line x1="510" y1="168" x2="380" y2="196" class="fx-line" marker-end="url(#build-nft-ah)"/>
<rect x="170" y="200" width="340" height="44" rx="8" class="fx-ok"/><text x="340" y="219" text-anchor="middle" class="fx-t-b">_mintNext: id = totalMinted + 1 ≤ 5,000</text><text x="340" y="236" text-anchor="middle" class="fx-t-sm">sale still open → _safeMint(buyer, id)</text>
<line x1="340" y1="244" x2="340" y2="258" class="fx-line-bad" marker-end="url(#build-nft-ah)"/>
<text x="340" y="276" text-anchor="middle" class="fx-t-bad">id = 5,000: the sale closes and the reveal block is fixed</text>
</svg>
<figcaption>Figure 1 · Two doors into one mint function. Each door checks its own rules; both end in `_mintNext`, which enforces the 5,000 cap. Any failed check reverts the whole transaction with a named error, and the buyer still pays gas for the attempt.</figcaption>
</figure>

> [!REMI] The numbers of the launch
> If all 1,000 early players claim, the public buys the other 4,000 boats: \(4{,}000 \times 0.002 = 8\) ETH of revenue, about $21,600 at an illustrative $2,700 per ETH, which Remi withdraws to the studio. Every boat reports a 5% royalty (500 basis points, ERC-2981) to the DAO treasury `0x31b8…fc6F`. The metadata lives on IPFS; the constructor stores a single hash of all 5,000 files so players can later check that Remi revealed exactly what was fixed before the mint.

> [!THINK] Why not publish the boats' art and traits on day 0, so buyers know what they are getting?
> Predict before you open the answer.
> ---
> Because token ids are handed out in order. If file 17 were a Clipper and everyone knew boat #17 gets file 17, bots would watch the counter and mint exactly when #17 comes up — and Remi, who knows the files first, could mint the rare ones for friends. Hiding the mapping until the sale is over, and letting a number nobody controls decide it, turns the mint into a fair lottery: every buyer's boat has the same chance of being rare.

The main demo at the end of this lesson runs the lesson's own compiled contract in the course EVM, with real proofs, real gas numbers and real reverts. We'll take it in six parts:

- ① The skeleton: state, constants and the constructor
- ② The allowlist mint: a Merkle proof per player
- ③ The public mint: payment, supply cap and gas
- ④ A fair reveal: commit to the files, shift them by a block hash
- ⑤ Royalties, withdrawal, owner powers — and the complete file
- ⑥ Tests, deployment and the metadata pipeline

## @mechanics

### ① The skeleton: state, constants and the constructor

`HarborBoats` inherits three OpenZeppelin v5 contracts: `ERC721` (owners, approvals, events), `ERC2981` (the royalty report) and `Ownable` (one admin address, Remi's for now). Its own state is small:

```solidity
// fragment: HarborBoats state and constructor
uint256 public constant MAX_SUPPLY = 5_000;
uint256 public constant PRICE = 0.002 ether;
uint256 public constant MAX_PER_TX = 10;
uint256 public constant REVEAL_DELAY = 5; // blocks

bytes32 public immutable allowlistRoot; // 1,000 early players
bytes32 public immutable provenance;   // hash of the 5,000 files
uint256 public immutable publicStart;  // unix time

uint256 public totalMinted;
mapping(address => bool) public claimed; // allowlist used
bool public mintClosed;
uint256 public revealBlock; // future block that picks the shift
uint256 public offset;      // random shift, 0 … 4,999
bool public offsetSet;
string private _hiddenURI;  // one placeholder for every boat
string private _base;       // "ipfs://<folder CID>/" after reveal

constructor(
    bytes32 root,
    bytes32 prov,
    uint256 start,
    address dao,
    string memory hidden
) ERC721("Harbor Boats", "BOAT") Ownable(msg.sender) {
    allowlistRoot = root;
    provenance = prov;
    publicStart = start;
    _hiddenURI = hidden;
    _setDefaultRoyalty(dao, 500); // 500 / 10,000 = 5% to the DAO
}
```

Constants and immutables are baked into the bytecode, so reading them costs a few gas instead of a 2,100-gas cold storage read — and, more importantly, **nobody can change them after deployment**. There is no function to swap the allowlist root, the provenance hash or the price. Remi deploys with these arguments, all computed with the course engine:

| Argument | Value | What it is |
|---|---|---|
| `root` | `0x5902ece5…cf68584f` | Merkle root over the leaves of players 0–999 |
| `prov` | `0x8dedc0e6…f1998647` | provenance hash of the 5,000 metadata files (④) |
| `start` | `1,790,086,400` | public sale opens 24 hours after deployment time 1,790,000,000 |
| `dao` | `0x31b8…fc6F` | the royalty receiver: the DAO treasury |
| `hidden` | `ipfs://bafkreibcgh…xq4e` | the placeholder file every boat shows before the reveal |

Token ids run from 1 to 5,000 and are handed out by a counter. After OpenZeppelin's nine storage slots (ERC721's six, ERC2981's two, Ownable's one), `totalMinted` sits in slot 9 — the demo's “skip ahead” button writes that slot directly.

### ② The allowlist mint: a Merkle proof per player

Each leaf is the OpenZeppelin StandardMerkleTree encoding of one address, hashed twice so that a leaf can never be confused with an inner node ([[merkle-trees]]):

$$
\ell(a) = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(a))\big)
$$

where \(a\) is the player's address, padded to 32 bytes by `abi.encode`. For Sam, \(\ell = \) `0xb35f1b0c…8e183697`. The 1,000 leaves halve level by level — 1,000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1 — so a proof has at most

$$
m = \lceil \log_2 1{,}000 \rceil = \lceil 9.97 \rceil = 10
$$

hashes, where \(m\) is the number of sibling hashes a player sends. In the course engine's tree 992 players need 10 hashes and 8 need only 8, because a lone node at the 125-node level is carried up unchanged.

```solidity
// fragment: the allowlist mint
/// @notice One free boat per early player, before the public sale.
function allowlistMint(bytes32[] calldata proof) external {
    if (block.timestamp >= publicStart) revert AllowlistClosed();
    if (claimed[msg.sender]) revert AlreadyClaimed();
    bytes32 leaf = keccak256(
        bytes.concat(keccak256(abi.encode(msg.sender)))
    );
    if (!MerkleProof.verifyCalldata(proof, allowlistRoot, leaf))
        revert NotOnAllowlist();
    claimed[msg.sender] = true; // effects before the mint call
    _mintNext(msg.sender);
}
```

Three details carry the security:

- **The leaf is computed from `msg.sender`, not from an argument.** A proof is public the moment Sam's transaction enters the mempool. If Mallory copies it and submits it from Mallory's own address, the contract hashes Mallory's address, climbs to a different root, and reverts with `NotOnAllowlist`. The proof proves *Sam's* membership, and only Sam can use it.
- **`claimed` stops repeats.** A Merkle proof stays valid forever; without the flag Sam could mint again and again. A `mapping(address => bool)` costs a fresh 22,100-gas slot per claim; a bitmap keyed by list index would be cheaper, but then the index must be inside the leaf, as [[airdrops]] explains.
- **The flag is set before `_mintNext`.** `_safeMint` calls the receiver's `onERC721Received` if the receiver is a contract, so the state must already say “claimed” when outside code runs — the checks-effects-interactions order of [[vulnerabilities]].

> [!EXAMPLE] Sam's claim, measured in the course EVM
> Calldata: 4 (selector) + 32 (offset) + 32 (length) + \(10 \times 32\) = **388 bytes**. Execution: 97,166 gas — the first mint of the collection, so the counter, Sam's balance and the owner entry are all fresh slots. The whole transaction: **123,630 gas**, about $0.0020 on Base at 0.006 gwei (ETH at an illustrative $2,700), $0.025 on Ethereum L1 at 0.074 gwei, or $16.69 at a 2021-style 50 gwei. Player #417, claiming second, pays 106,548 gas. Mallory's copied proof reverts after 5,503 gas of execution — and Mallory still pays for the 34,660-gas transaction.

One cost stays off chain: the full list and the tree must be **published** (a JSON file on IPFS, or served by Harbor's site), or players cannot build their proofs. Publishing the list also publishes 1,000 addresses as “Harbor's earliest players”. Hiding who is on a list while still proving membership is a job for zero-knowledge proofs ([[zk-apps]]).

### ③ The public mint: payment, supply cap and gas

```solidity
// fragment: the public mint and the shared mint path
/// @notice From `publicStart`: `qty` boats at 0.002 ETH each.
function publicMint(uint256 qty) external payable {
    if (block.timestamp < publicStart) revert PublicNotOpen();
    if (qty == 0 || qty > MAX_PER_TX) revert BadQuantity();
    uint256 cost = qty * PRICE;
    if (msg.value != cost) revert WrongPayment(cost, msg.value);
    for (uint256 i; i < qty; ++i) _mintNext(msg.sender);
}

function _mintNext(address to) private {
    uint256 id = totalMinted + 1; // ids run 1 … 5,000
    if (id > MAX_SUPPLY) revert SoldOut();
    if (mintClosed) revert MintIsClosed();
    totalMinted = id;
    if (id == MAX_SUPPLY) _closeMint(); // a sell-out starts it
    _safeMint(to, id);
}
```

The payment check is `!=`, not `<`: an overpayment would be stuck in the contract unless refund code were added, and refund code is one more place for bugs. `WrongPayment(expected, sent)` tells the wallet exactly what went wrong. `MAX_PER_TX` makes one transaction's gas predictable; it does **not** stop a bot with fifty wallets, any more than the airdrop's one-claim rule stops a Sybil farm ([[airdrops]]). Primary revenue is simple:

$$
R = n_{\text{pub}} \times p = 4{,}000 \times 0.002\ \text{ETH} = 8\ \text{ETH}
$$

where \(n_{\text{pub}}\) is the number of boats sold publicly (5,000 minus the free claims) and \(p\) the price. If only 700 early players claim, \(n_{\text{pub}} = 4{,}300\) and \(R = 8.6\) ETH.

What does a buyer pay in gas? The course EVM runs the compiled contract, so these are measured, not estimated:

| Transaction (new buyer) | Gas | Base, 0.006 gwei | L1, 0.074 gwei | 50 gwei |
|---|---|---|---|---|
| `publicMint(1)` | 76,203 | $0.0012 | $0.015 | $10.29 |
| `publicMint(3)` | 127,675 | $0.0021 | $0.026 | $17.24 |
| `publicMint(10)` | 307,827 | $0.0050 | $0.062 | $41.56 |

The numbers fit a straight line, \(g(q) \approx 50{,}467 + 25{,}736\,q\): a fixed part (the 21,000 base, calldata, checks, the buyer's balance slot) and about 25,700 gas per boat, most of it the fresh 22,100-gas owner slot. Designs such as ERC721A cut the per-boat part by writing the owner once per batch and deriving the others on demand; they pay it back on the first transfer of each boat. On Base, where a mint costs a fifth of a cent, Remi keeps plain OpenZeppelin code — simpler to audit is worth more than a tenth of a cent ([[gas-optimization]] covers when optimizing pays).

### ④ A fair reveal: commit to the files, shift them by a block hash

**Commit before the mint.** Remi generates the 5,000 metadata files in a fixed order, file 1 to file 5,000, each with an image whose own CID is inside it. Each file has a SHA-256 digest \(d_k\) — the same 32 bytes that sit inside its CID ([[nft-standards]]). The **provenance hash** chains them:

$$
P = \text{keccak256}(d_1 \,\|\, d_2 \,\|\, \cdots \,\|\, d_{5000})
$$

where \(d_k\) is the digest of file \(k\) and \(\|\) concatenates the 5,000 digests into 160,000 bytes. For Harbor's files, \(P = \) `0x8dedc0e6…f1998647`, passed to the constructor as an immutable. Swapping any two files, or editing one byte of one trait, changes \(P\).

**Shift after the mint.** When the sale closes, `_closeMint` records `revealBlock = block.number + 5`. Five blocks later anyone may call `setOffset`, which reads that block's hash:

$$
o = \text{blockhash}(B_{\text{reveal}}) \bmod 5{,}000, \qquad \text{file}(i) = \big((i - 1 + o) \bmod 5{,}000\big) + 1
$$

where \(B_{\text{reveal}}\) is the block number fixed at closing, \(o\) the offset and \(i\) a token id. Every boat moves by the same \(o\), so the mapping stays one-to-one: 5,000 boats, 5,000 files, no file used twice.

```solidity
// fragment: fixing the offset and serving the shifted file
/// @notice Anyone: derive the shift from a block fixed in advance.
function setOffset() external {
    if (revealBlock == 0 || offsetSet) revert RevealNotReady();
    if (block.number <= revealBlock) revert RevealNotReady();
    bytes32 h = blockhash(revealBlock);
    if (h == bytes32(0)) { // older than 256 blocks: pick a new one
        revealBlock = block.number + REVEAL_DELAY;
        emit RevealBlockSet(revealBlock);
        return;
    }
    offset = uint256(h) % MAX_SUPPLY;
    offsetSet = true;
    emit OffsetSet(offset);
}

/// @notice Placeholder before the reveal; the shifted file after.
function tokenURI(uint256 id)
    public view override returns (string memory)
{
    _requireOwned(id);
    if (bytes(_base).length == 0) return _hiddenURI;
    uint256 file = (id - 1 + offset) % MAX_SUPPLY + 1;
    return string.concat(_base, file.toString(), ".json");
}
```

> [!EXAMPLE] Sam's boat, revealed (simulated chain)
> The 5,000th boat is minted at block 25,000,000, so `revealBlock` = 25,000,005. In the course EVM that block's hash is the engine's stand-in `0xac1d8f42…e03971ab`; modulo 5,000 it gives \(o = 3{,}131\). Sam's boat #1 therefore shows file \(((1 - 1 + 3{,}131) \bmod 5{,}000) + 1 = 3{,}132\) — *Quiet Plover*, a Sloop with a pine hull and a navy sail, CID `bafkreihr55…znoe`. Boat #5,000 gets file 3,131. On a real chain the hash, and so every number here, would be different.

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="Reveal timeline: commit, mint, close, reveal block, setOffset, reveal">
<defs><marker id="build-nft-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="100" x2="662" y2="100" class="fx-line-thick" marker-end="url(#build-nft-ah2)"/>
<circle cx="50" cy="100" r="7" class="fx-fill-orange"/><text x="50" y="80" text-anchor="middle" class="fx-t-b">deploy</text><text x="50" y="126" text-anchor="middle" class="fx-t-sm">P committed</text>
<rect x="95" y="88" width="205" height="24" rx="6" class="fx-area-hl"/><text x="197" y="80" text-anchor="middle" class="fx-t-b">mint (ids 1 … 5,000)</text><text x="197" y="126" text-anchor="middle" class="fx-t-sm">every boat shows “?”</text>
<circle cx="330" cy="100" r="7" class="fx-fill-red"/><text x="330" y="80" text-anchor="middle" class="fx-t-b">close</text><text x="330" y="126" text-anchor="middle" class="fx-t-sm">block B</text>
<circle cx="420" cy="100" r="7" class="fx-fill-btc"/><text x="420" y="80" text-anchor="middle" class="fx-t-b">B + 5</text><text x="420" y="126" text-anchor="middle" class="fx-t-sm">its hash picks o</text>
<circle cx="510" cy="100" r="7" class="fx-fill-green"/><text x="510" y="80" text-anchor="middle" class="fx-t-b">setOffset</text><text x="510" y="126" text-anchor="middle" class="fx-t-sm">anyone</text>
<circle cx="610" cy="100" r="7" class="fx-fill-blue"/><text x="610" y="80" text-anchor="middle" class="fx-t-b">reveal</text><text x="610" y="126" text-anchor="middle" class="fx-t-sm">owner, once</text>
<rect x="330" y="146" width="180" height="50" rx="8" class="fx-bad fx-dash"/><text x="420" y="166" text-anchor="middle" class="fx-t-sm">window of 256 blocks;</text><text x="420" y="184" text-anchor="middle" class="fx-t-sm">missed → a new future block</text>
<text x="20" y="30" class="fx-t-sm">Nobody knows o while buying: the block that decides it does not exist yet.</text>
<text x="20" y="48" class="fx-t-sm">After the reveal anyone re-hashes the 5,000 files and compares with P.</text>
</svg>
<figcaption>Figure 2 · The reveal timeline. The files are fixed before the first mint; the block that will decide the shift is fixed when the sale closes, before its hash exists; setOffset may be called by anyone; the owner can only publish the folder that matches \(P\), once.</figcaption>
</figure>

**Who could still bias it?** Walk the last movers, as [[commitments]] taught:

- **Remi** fixed the files before knowing any hash, cannot choose the reveal block (it is `close + 5`), cannot re-roll (only an unclaimed window of 256 blocks triggers a new block, and any player can call `setOffset` first), and can only publish the files matching \(P\) — swapping two files is detected by anyone who re-hashes them.
- **The producer of block \(B_{\text{reveal}}\)** sees its hash first. On Ethereum L1 a proposer could withhold the block (one bit of influence, paid for with the block's rewards). On Base the sequencer produces every block and orders every transaction, so Harbor trusts it here as it does everywhere else on Base ([[l2-landscape]]). For a collection worth more than that trust, the offset should come from a VRF, which [[chainlink]] builds for exactly this reveal.
- **A buyer** cannot do better than anyone else: the shift is the same for every boat.

How much is fairness worth? Suppose an insider holds \(m\) boats and \(L\) of the \(N = 5{,}000\) files are rare Clippers (151 in Harbor's set). With a uniform offset, each boat lands on a Clipper with probability \(L/N\), so

$$
\E[\text{Clippers}] = m \cdot \frac{L}{N} = 20 \times \frac{151}{5{,}000} = 0.604
$$

where \(m = 20\) is the insider's number of boats. Counting all 5,000 possible offsets exactly: the insider gets no Clipper 52.8% of the time and at most 4. If the insider could instead retry and keep the best of \(k\) offsets — say, by choosing *when* to reveal while the block hash is visible — the expectation climbs to 1.74 for \(k = 8\) and 2.66 for \(k = 64\); with free choice of the offset, 4; with no commitment at all, all 20 boats could be Clippers. Explore it:

::demo[build-nft-reveal]

> [!WARN] The gap between the offset and the reveal
> After `setOffset` the mapping is fixed but the files are not yet public — and Remi has them. For those minutes Remi knows which boats are rare while buyers don't, and could buy them cheaply on a marketplace. Remi's rule: call `reveal` in the next block, or publish the folder at the same moment as the offset. A stricter contract would take the folder's CID at `setOffset` time and check it against a committed hash of the CID string, so the offset and the files become public together.

### ⑤ Royalties, withdrawal, owner powers — and the complete file

`_setDefaultRoyalty(dao, 500)` in the constructor makes `royaltyInfo(id, price)` return the DAO treasury and \(\text{price} \times 500 / 10{,}000\) for every boat. The compiled contract, asked about a resale at 0.005 ETH, answers `(0x31b8…fc6F, 0.00025 ETH)`. There is no setter: neither Remi nor an attacker holding Remi's key can redirect the royalty. Whether buyers actually pay it is decided by marketplaces, not by this contract ([[nft-markets]]). `withdraw` sends the whole ETH balance to the owner; `supportsInterface` merges ERC721's and ERC2981's answers, so the compiled contract answers `true` for `0x80ac58cd` (ERC-721), `0x5b5e139f` (metadata), `0x2a55205a` (ERC-2981) and `0x01ffc9a7` (ERC-165).

An honest listing of what the **owner** can do: close an unfinished sale early; publish the folder (once, only after the offset); withdraw the revenue; transfer or renounce ownership. What the owner **cannot** do: mint for free outside the allowlist, change the price, the root, the provenance, the supply cap or the royalty, change the metadata after the reveal, or pause transfers. Before launch, ownership moves from Remi's hot key to a multisig ([[opsec]]); an auditor would read exactly this list ([[audits]]).

The complete file — this is what goes into `src/HarborBoats.sol`, and what the demo below runs after compiling it with solc 0.8.37 and OpenZeppelin 5.6.1 (7,768 bytes of runtime code, well under the 24,576-byte limit):

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC721} from
    "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from
    "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {MerkleProof} from
    "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title HarborBoats: 5,000 boats of the game Harbor (ERC-721)
contract HarborBoats is ERC721, ERC2981, Ownable {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 5_000;
    uint256 public constant PRICE = 0.002 ether;
    uint256 public constant MAX_PER_TX = 10;
    uint256 public constant REVEAL_DELAY = 5; // blocks

    bytes32 public immutable allowlistRoot; // 1,000 early players
    bytes32 public immutable provenance;   // hash of the 5,000 files
    uint256 public immutable publicStart;  // unix time

    uint256 public totalMinted;
    mapping(address => bool) public claimed; // allowlist used
    bool public mintClosed;
    uint256 public revealBlock; // future block that picks the shift
    uint256 public offset;      // random shift, 0 … 4,999
    bool public offsetSet;
    string private _hiddenURI;  // one placeholder for every boat
    string private _base;       // "ipfs://<folder CID>/" after reveal

    event RevealBlockSet(uint256 blockNumber);
    event OffsetSet(uint256 offset);
    event BatchMetadataUpdate(uint256 fromTokenId, uint256 toTokenId);

    error AllowlistClosed();
    error PublicNotOpen();
    error AlreadyClaimed();
    error NotOnAllowlist();
    error BadQuantity();
    error WrongPayment(uint256 expected, uint256 sent);
    error SoldOut();
    error MintIsClosed();
    error RevealNotReady();
    error AlreadyRevealed();
    error WithdrawFailed();

    constructor(
        bytes32 root,
        bytes32 prov,
        uint256 start,
        address dao,
        string memory hidden
    ) ERC721("Harbor Boats", "BOAT") Ownable(msg.sender) {
        allowlistRoot = root;
        provenance = prov;
        publicStart = start;
        _hiddenURI = hidden;
        _setDefaultRoyalty(dao, 500); // 500 / 10,000 = 5% to the DAO
    }

    /// @notice One free boat per early player, before the public sale.
    function allowlistMint(bytes32[] calldata proof) external {
        if (block.timestamp >= publicStart) revert AllowlistClosed();
        if (claimed[msg.sender]) revert AlreadyClaimed();
        bytes32 leaf = keccak256(
            bytes.concat(keccak256(abi.encode(msg.sender)))
        );
        if (!MerkleProof.verifyCalldata(proof, allowlistRoot, leaf))
            revert NotOnAllowlist();
        claimed[msg.sender] = true; // effects before the mint call
        _mintNext(msg.sender);
    }

    /// @notice From `publicStart`: `qty` boats at 0.002 ETH each.
    function publicMint(uint256 qty) external payable {
        if (block.timestamp < publicStart) revert PublicNotOpen();
        if (qty == 0 || qty > MAX_PER_TX) revert BadQuantity();
        uint256 cost = qty * PRICE;
        if (msg.value != cost) revert WrongPayment(cost, msg.value);
        for (uint256 i; i < qty; ++i) _mintNext(msg.sender);
    }

    function _mintNext(address to) private {
        uint256 id = totalMinted + 1; // ids run 1 … 5,000
        if (id > MAX_SUPPLY) revert SoldOut();
        if (mintClosed) revert MintIsClosed();
        totalMinted = id;
        if (id == MAX_SUPPLY) _closeMint(); // a sell-out starts it
        _safeMint(to, id);
    }

    /// @notice Owner may end an unfinished sale; starts the reveal.
    function closeMint() external onlyOwner {
        if (mintClosed) revert MintIsClosed();
        _closeMint();
    }

    function _closeMint() private {
        mintClosed = true;
        revealBlock = block.number + REVEAL_DELAY;
        emit RevealBlockSet(revealBlock);
    }

    /// @notice Anyone: derive the shift from a block fixed in advance.
    function setOffset() external {
        if (revealBlock == 0 || offsetSet) revert RevealNotReady();
        if (block.number <= revealBlock) revert RevealNotReady();
        bytes32 h = blockhash(revealBlock);
        if (h == bytes32(0)) { // older than 256 blocks: pick a new one
            revealBlock = block.number + REVEAL_DELAY;
            emit RevealBlockSet(revealBlock);
            return;
        }
        offset = uint256(h) % MAX_SUPPLY;
        offsetSet = true;
        emit OffsetSet(offset);
    }

    /// @notice Owner publishes the committed metadata folder, once.
    function reveal(string calldata base) external onlyOwner {
        if (!offsetSet) revert RevealNotReady();
        if (bytes(_base).length != 0) revert AlreadyRevealed();
        _base = base;
        emit BatchMetadataUpdate(1, MAX_SUPPLY); // ERC-4906 refresh
    }

    /// @notice Placeholder before the reveal; the shifted file after.
    function tokenURI(uint256 id)
        public view override returns (string memory)
    {
        _requireOwned(id);
        if (bytes(_base).length == 0) return _hiddenURI;
        uint256 file = (id - 1 + offset) % MAX_SUPPLY + 1;
        return string.concat(_base, file.toString(), ".json");
    }

    /// @notice Owner collects the mint revenue.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        if (!ok) revert WithdrawFailed();
    }

    function supportsInterface(bytes4 id)
        public view override(ERC721, ERC2981) returns (bool)
    {
        return super.supportsInterface(id);
    }
}
```

### ⑥ Tests, deployment and the metadata pipeline

A test file pins every rule above before anything touches a network ([[testing]]). `forge-std` cannot be compiled on this page, so this is a sketch of the core cases:

```solidity
// fragment — test/HarborBoats.t.sol (forge-std, sketch)
function test_AllowlistMintOnce() public {
    vm.prank(sam);
    boats.allowlistMint(samProof);
    assertEq(boats.ownerOf(1), sam);
    vm.prank(sam);
    vm.expectRevert(HarborBoats.AlreadyClaimed.selector);
    boats.allowlistMint(samProof);
}

function test_RevertWhen_ProofIsCopied() public {
    vm.prank(mallory);
    vm.expectRevert(HarborBoats.NotOnAllowlist.selector);
    boats.allowlistMint(samProof);
}

function testFuzz_ExactPayment(uint256 q, uint256 v) public {
    uint256 qty = bound(q, 1, 10);
    v = bound(v, 0, 1 ether);
    vm.assume(v != qty * 0.002 ether);
    vm.warp(boats.publicStart());
    vm.deal(mallory, v);
    vm.prank(mallory);
    vm.expectRevert(abi.encodeWithSelector(
        HarborBoats.WrongPayment.selector, qty * 0.002 ether, v));
    boats.publicMint{value: v}(qty);
}

function test_RoyaltyIsFivePercent() public view {
    (address to, uint256 amt) = boats.royaltyInfo(1, 0.005 ether);
    assertEq(to, dao);
    assertEq(amt, 0.00025 ether);
}
```

Worth adding: a sell-out test (mint to 5,000, check `revealBlock`, `vm.roll` past it, `setOffset`, `reveal`, then `tokenURI(1)` ends in the expected file) and an invariant that `totalMinted` never exceeds 5,000. Then deployment, with the tools from [[dev-toolchain]]. The script reads the five constructor arguments from environment variables, so the same file serves the testnet rehearsal and the real launch:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script} from "forge-std/Script.sol";
import {HarborBoats} from "../src/HarborBoats.sol";

contract DeployBoats is Script {
    function run() external returns (HarborBoats boats) {
        vm.startBroadcast();      // sign with the --account key
        boats = new HarborBoats(
            vm.envBytes32("ALLOWLIST_ROOT"),  // 0x5902…584f
            vm.envBytes32("PROVENANCE"),      // 0x8ded…8647
            vm.envUint("PUBLIC_START"),       // unix time
            vm.envAddress("DAO"),             // royalty receiver
            vm.envString("HIDDEN_URI")        // placeholder file
        );
        vm.stopBroadcast();
    }
}
```

```bash
forge build
forge test
forge script script/DeployBoats.s.sol \
  --rpc-url base_sepolia --account remi-dev --broadcast
BOATS=0x…   # paste the address the script printed
forge verify-contract $BOATS src/HarborBoats.sol:HarborBoats \
  --chain base-sepolia --verifier sourcify
```

The rehearsal runs on Base Sepolia from the practice account remi-dev. The real collection is deployed on Base mainnet from Remi's main account as its third Base transaction (nonce 0 was the thank-you, nonce 1 mainnet HBR), so it lands at `createAddress(Remi, 2)` = `0x8a10…1E6C` — an illustrative address that the demos and [[nft-markets]] use.

What does the deployment cost? With the dev-toolchain formula and this contract's real numbers — 9,200 bytes of init code plus arguments (368 zero, 8,832 non-zero), a constructor that burns 182,691 gas (it stores the name, symbol, owner, royalty and the long placeholder string), and 7,768 bytes of runtime code:

$$
\begin{aligned}
g_{\text{deploy}} &= 21{,}000 + 32{,}000 + (4 \times 368 + 16 \times 8{,}832) + 2 \times 288 \\
&\quad + 182{,}691 + 200 \times 7{,}768 = 1{,}932{,}651
\end{aligned}
$$

where the terms are the base cost, the `CREATE` surcharge, calldata, the init-code word charge, the constructor's execution and the code deposit. That is about $0.031 on Base at 0.006 gwei (plus a small L1 data fee), $0.39 on L1 at 0.074 gwei, and 0.097 ETH (about $261) at 50 gwei. The code deposit alone, \(200 \times 7{,}768 = 1{,}553{,}600\) gas, is 80% of it.

**The metadata pipeline**, in order: generate the 5,000 images and upload them (each gets its own CID); write the 5,000 JSON files with those image CIDs; compute the digests and \(P\); deploy with \(P\); run the sale; after `setOffset`, upload the JSON folder, pin it with at least two independent providers, call `reveal("ipfs://<folder CID>/")`, and publish the files so anyone can re-hash them. Remi's contract emits `BatchMetadataUpdate(1, 5000)` at the reveal, so marketplaces fetch the new metadata at once.

## @analogy
Think of the launch as a card game at the harbour festival. Before the doors open, Remi shuffles 5,000 illustrated cards, stacks them face down and has a notary photograph the edge of the stack and pin the photo on the wall: that photo is the provenance hash. Seats at the table are sold in order — the first thousand to people holding festival wristbands (the allowlist), whose wristband numbers match a sealed master list at the door (the Merkle root). When the last seat is sold, everyone agrees that the deck will be cut at a number printed in tomorrow's newspaper (the future block hash). Seat 1 gets the card at the cut, seat 2 the next one, and so on. Afterwards anyone can compare the stack's edge with the photo on the wall.

Nobody can steer a rare card to a friend: the order was fixed before anyone sat down, and the cut comes from a number nobody at the table controls. The analogy breaks in three places. A newspaper can be bribed to print a particular number; on Base the “newspaper” is the sequencer, which is exactly the trust point a VRF removes. A notary's photo of a stack's edge is a weak fingerprint; a Keccak-256 hash over 5,000 SHA-256 digests changes if a single byte moves. And in a real card game the dealer can't keep the house's money in a box that only opens for one person — here the `withdraw` function does exactly that, and it is only as safe as Remi's key.

## @misconceptions
- **“A Merkle allowlist keeps the list private.”** — Players need the full list to build proofs, so it is published. The root hides nothing once the list is out; private membership needs zero-knowledge proofs.
- **“Revealing the art after the mint is fair by itself.”** — Without a commitment made before the mint, the creator can assign files after seeing who bought which id. The provenance hash plus an offset nobody controls is what makes the reveal fair.
- **“`blockhash` of the current block is a fine random source.”** — The caller picks the moment and can see the result before sending. The hash must come from a block fixed in advance, and even then its producer (on Base, the sequencer) can influence it.
- **“A per-transaction limit stops bots.”** — It only caps one transaction. A bot uses many wallets; Sybil resistance needs something costly to fake.
- **“The royalty in the contract guarantees the DAO an income.”** — ERC-2981 only reports it. Marketplaces decide whether to pay.
- **“Once deployed, an NFT's art can never change.”** — Only if the contract says so. HarborBoats sets its base URI once and commits to the file contents; many collections keep a `setBaseURI` the owner can call at any time.

## @takeaways
- A Merkle root lets 1,000 players mint from a list the contract never stores; each proof is at most \(\lceil \log_2 1{,}000 \rceil = 10\) hashes, and the leaf must be computed from `msg.sender`.
- Exact payment, a supply cap enforced in one shared mint path, and state updated before `_safeMint` are the three habits of a safe mint.
- Measured gas on the compiled contract: about 76,000 for one public boat, plus about 25,700 per extra boat; a fifth of a cent on Base.
- A fair reveal needs both halves: commit to all files before the mint (provenance hash) and shift them after the mint by a number fixed in advance that nobody controls.
- The owner's powers should be listed and minimal: here close, reveal once, withdraw; no way to change price, root, provenance, royalty or metadata.

## @quiz
1. Why is Sam's allowlist proof 10 hashes long?
   - [ ] Because the proof contains one hash per early player who minted before Sam
   - [ ] Because OpenZeppelin fixes proofs at 10 hashes
   - [x] Because a tree over 1,000 leaves has \(\lceil \log_2 1{,}000 \rceil = 10\) levels above the leaves
   - [ ] Because the contract stores 10 roots
   > Each level up the tree halves the number of nodes: 1,000 → 500 → … → 1 takes 10 steps, one sibling hash per step. The length depends on the list size, not on who minted earlier.
2. Mallory copies Sam's proof from the mempool and calls `allowlistMint` with it. What happens?
   - [ ] Mallory gets a free boat, because the proof is valid
   - [ ] Sam's claim is used up and Sam can't mint any more
   - [x] It reverts with `NotOnAllowlist`: the contract hashes Mallory's address, which leads to a different root
   - [ ] It reverts with `AlreadyClaimed`
   > The leaf is built from `msg.sender`. Sam's siblings combined with Mallory's leaf produce a root that doesn't match `allowlistRoot`. Mallory still pays the gas of the failed transaction.
3. On day 2 a buyer calls `publicMint(2)` and sends 0.005 ETH. What happens?
   - [ ] Two boats are minted and 0.001 ETH is refunded
   - [ ] Two boats are minted and the extra 0.001 ETH stays in the contract
   - [ ] One boat is minted
   - [x] The call reverts with `WrongPayment(0.004 ETH, 0.005 ETH)`
   > The contract requires `msg.value == qty × PRICE` exactly: \(2 \times 0.002 = 0.004\) ETH. Rejecting overpayments avoids refund code and ETH stranded in the contract.
4. Why does the contract fix `revealBlock = block.number + 5` at closing, instead of using `blockhash` when Remi calls `reveal`?
   - [ ] Because `blockhash` of the current block is always zero
   - [x] Because if Remi chose the moment, Remi could wait for a favorable hash; a block fixed before its hash exists removes that choice
   - [ ] Because five blocks are needed for the metadata to upload
   - [ ] Because ERC-721 requires a five-block delay
   > Whoever picks the moment picks among outcomes. Fixing a future block when the sale closes means nobody knows the offset while there is still anything to choose. (`blockhash` of the current block is indeed zero, which is one more reason to use a past block — but the fairness argument is the point.)
5. After the reveal, what does the provenance hash let a player check?
   - [ ] That the random offset was chosen fairly
   - [ ] That the images are pinned on IPFS
   - [x] That the 5,000 revealed files, in their order, are exactly the ones fixed before the first mint
   - [ ] That Remi withdrew the correct amount
   > \(P = \text{keccak256}(d_1 \| \cdots \| d_{5000})\) was stored at deployment. Re-hashing the published files must give the same \(P\); any swapped or edited file changes it. The offset's fairness is a separate argument.
6. An insider holds 20 boats; 151 of the 5,000 files are Clippers, and the offset comes from a block fixed in advance. How many Clippers does the insider expect?
   - [x] About 0.6
   - [ ] About 3
   - [ ] 20, because insiders know the files
   - [ ] Exactly 1
   > \(m \cdot L/N = 20 \times 151/5{,}000 = 0.604\) — the same rate as any buyer. Knowing the files doesn't help when the mapping depends on a hash nobody knew at mint time.

## @further
- [OpenZeppelin Contracts 5.x: ERC-721 guide](https://docs.openzeppelin.com/contracts/5.x/erc721) — the base contract, `_safeMint` and the extension points HarborBoats overrides.
- [OpenZeppelin merkle-tree library](https://github.com/OpenZeppelin/merkle-tree) — how to build the allowlist tree and proofs off chain with the same leaf encoding.
- [ERC-2981: NFT Royalty Standard](https://eips.ethereum.org/EIPS/eip-2981) — the royalty report and why paying it is voluntary.
- [EIP-4906: EIP-721 Metadata Update Extension](https://eips.ethereum.org/EIPS/eip-4906) — the events that tell marketplaces to refresh after a reveal.
- [Foundry documentation](https://getfoundry.sh/) — `forge test`, cheatcodes such as `vm.prank` and `vm.roll`, and `forge script`.
- [Chainlink VRF documentation](https://docs.chain.link/vrf) — replacing the block-hash offset with a verifiable random number.

## @next
The boats exist, the art is revealed, and Sam holds *Quiet Plover*. Now players want to trade. How can Sam list a boat without paying gas, who checks the price, and why do the DAO's 5% depend on the seller's signature rather than on this contract? [[nft-markets]] follows one sale from signature to settlement.
