---
id: nft-standards
prereqs: erc20, events-logs, hashes, dapp-frontend
demo: nft-standards
---

# NFT Standards: ERC-721, ERC-1155 & Metadata

## @hook
When Sam “owns” a Harbor boat, the chain stores exactly one fact: `ownerOf(1) = 0x427a…9081`. The boat's name, its navy sail and the picture in Sam's wallet live in a file that the token only points to. This lesson follows that pointer from token to image and marks, at every hop, whom you are trusting.

## @bridge
In [[erc20]] a token was a balance mapping — address to amount — and every HBR unit was interchangeable with every other. [[dapp-frontend]] wired those balances into Harbor's web shop. Boats are different: boat #1 is not boat #2. This lesson builds Idea ③ — ownership: who owns *which* thing, who may move it, and what the record really covers. It leans on Idea ① — state — because an NFT is nothing more than a few mappings inside one contract, readable by everyone and changed only by its rules.

## @intuition
Think of a harbour registry. The harbourmaster keeps one big book. Each page has a number and one line on it: “berth 17 — belongs to Sam”. Sell the berth and the line is crossed out and rewritten; the page number never changes. A fungible token such as HBR is a different kind of book, a bank ledger: it says “Sam: 2,500” and does not care *which* coins those are.

A **non-fungible token** (NFT) is the registry version. The standard for it on Ethereum is **ERC-721**: a contract that maps each **token id** (a number) to exactly one owner address, lets the owner move it, and emits an event every time it moves. Nothing in the standard says what the token *is*. For Harbor, token id 1 is a boat; in [[concentrated-liquidity]] a token id is a liquidity position; in [[nft-beyond-art]] it is a domain name.

What does Sam's wallet show, then? It asks the contract one more question, `tokenURI(1)`, and gets back a link. The link points to a small JSON file — the **metadata** — with a name, a description, a list of traits and another link to the image. Each hop is a place where someone else could change, lose or censor what you see:

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="From token to image: the contract, the token URI, the metadata file, the image, and who controls each hop">
<defs><marker id="nft-standards-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="86" rx="8" class="fx-hl"/><text x="85" y="42" text-anchor="middle" class="fx-t-b">HarborBoats</text><text x="85" y="62" text-anchor="middle" class="fx-t-sm">ownerOf(1) = Sam</text><text x="85" y="80" text-anchor="middle" class="fx-t-sm">tokenURI(1) →</text><text x="85" y="97" text-anchor="middle" class="fx-t-sm">contract on Base</text>
<rect x="182" y="20" width="148" height="86" rx="8" class="fx-box2"/><text x="256" y="42" text-anchor="middle" class="fx-t-b">token URI</text><text x="256" y="62" text-anchor="middle" class="fx-t-sm fx-mono">ipfs://&lt;folder&gt;/</text><text x="256" y="80" text-anchor="middle" class="fx-t-sm fx-mono">3132.json</text>
<rect x="352" y="20" width="150" height="86" rx="8" class="fx-box"/><text x="427" y="42" text-anchor="middle" class="fx-t-b">metadata JSON</text><text x="427" y="62" text-anchor="middle" class="fx-t-sm">name: Quiet Plover</text><text x="427" y="80" text-anchor="middle" class="fx-t-sm">traits: Sloop, navy sail</text><text x="427" y="97" text-anchor="middle" class="fx-t-sm">image: ipfs://bafk…</text>
<rect x="524" y="20" width="146" height="86" rx="8" class="fx-box"/><text x="597" y="42" text-anchor="middle" class="fx-t-b">image</text><text x="597" y="62" text-anchor="middle" class="fx-t-sm">244-byte SVG</text><text x="597" y="80" text-anchor="middle" class="fx-t-sm">a navy-sailed sloop</text>
<line x1="160" y1="63" x2="178" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/><line x1="330" y1="63" x2="348" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/><line x1="502" y1="63" x2="520" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/>
<rect x="10" y="126" width="150" height="54" rx="8" class="fx-ok"/><text x="85" y="148" text-anchor="middle" class="fx-t-sm">checked by every node;</text><text x="85" y="166" text-anchor="middle" class="fx-t-sm">rules fixed in code</text>
<rect x="182" y="126" width="148" height="54" rx="8" class="fx-gold"/><text x="256" y="148" text-anchor="middle" class="fx-t-sm">whoever may change</text><text x="256" y="166" text-anchor="middle" class="fx-t-sm">the base URI</text>
<rect x="352" y="126" width="318" height="54" rx="8" class="fx-btc"/><text x="511" y="148" text-anchor="middle" class="fx-t-sm">whoever pins (keeps serving) the files;</text><text x="511" y="166" text-anchor="middle" class="fx-t-sm">the CID in the link proves the bytes are the right ones</text>
<rect x="10" y="198" width="660" height="50" rx="8" class="fx-bad fx-dash"/><text x="340" y="219" text-anchor="middle" class="fx-t-b">What the boat does in the game — speed, races, upgrades</text><text x="340" y="237" text-anchor="middle" class="fx-t-sm">decided by Harbor's game servers, not by the token</text>
</svg>
<figcaption>Figure 1 · Following Sam's boat from the token to the picture. Only the green box is enforced by the chain. The link can be changed by whoever controls the contract's base URI (Harbor Boats fixes it once, [[build-nft]]); the files must be kept online by someone; and what the boat *does* is up to the game.</figcaption>
</figure>

> [!REMI] Boats players can keep
> Remi's plan for **Harbor Boats**: 5,000 in-game boats, each an ERC-721 token on Base. Players trade them, sell them and keep them if they stop playing. The metadata files go on IPFS, and 5% of every resale is meant to reach the DAO treasury. Sam, as the first early player, will mint boat #1 in [[build-nft]]; after the reveal it turns out to be file 3132, a Sloop called *Quiet Plover*. This lesson is about what Sam will then own.

> [!THINK] Harbor's website goes offline for a week. Does Sam still own boat #1?
> Predict before you open the answer.
> ---
> Yes. `ownerOf(1)` is contract storage on Base and has nothing to do with Harbor's website; Sam can still sell or transfer the boat. What Sam may lose is the *picture*: if the metadata sat at `https://harbor.example/boats/1.json`, wallets would show a blank card. If it sits on IPFS and someone still pins it, any IPFS gateway can serve it and anyone can check it is the right file. And the game itself is down, so the boat cannot sail.

We'll take it in six parts:

- ① ERC-721: one owner per token id
- ② Approvals and safe transfers
- ③ Metadata: where the bytes actually live
- ④ ERC-1155: many kinds of item in one contract
- ⑤ Extensions and what they cost
- ⑥ What you own, what you don't, and the state of play (2026)

## @mechanics

### ① ERC-721: one owner per token id

ERC-721 (created January 24, 2018; Final) fixes nine functions and three events. Stripped of comments, the interface every wallet and marketplace relies on is:

```solidity
// fragment: the ERC-721 interface (EIP-721), trimmed
event Transfer(address indexed from, address indexed to,
    uint256 indexed tokenId);
event Approval(address indexed owner, address indexed approved,
    uint256 indexed tokenId);
event ApprovalForAll(address indexed owner,
    address indexed operator, bool approved);

function balanceOf(address owner) external view returns (uint256);
function ownerOf(uint256 tokenId) external view returns (address);
function transferFrom(address from, address to, uint256 tokenId)
    external payable;
function safeTransferFrom(address from, address to,
    uint256 tokenId) external payable;
function safeTransferFrom(address from, address to,
    uint256 tokenId, bytes calldata data) external payable;
function approve(address approved, uint256 tokenId)
    external payable;
function setApprovalForAll(address operator, bool approved)
    external;
function getApproved(uint256 tokenId)
    external view returns (address);
function isApprovedForAll(address owner, address operator)
    external view returns (bool);
```

(The EIP marks the transfer and `approve` functions `payable`; OpenZeppelin's implementation does not, which the standard allows.) Inside OpenZeppelin v5's `ERC721` the state is two mappings: `_owners` (token id → address) and `_balances` (address → count). Compare with ERC-20, where the one mapping runs the other way:

$$
\text{ownerOf}: \{\text{token ids}\} \to \{\text{addresses}\}, \qquad \text{balanceOf}(a) = \big|\{\, i : \text{ownerOf}(i) = a \,\}\big|
$$

where \(i\) is a token id, \(a\) an address and \(|\cdot|\) counts the elements of a set. `ownerOf` is a **function** in the mathematical sense: each existing id has exactly one owner, so the same boat can never belong to two people. `balanceOf` is derived from it, and summing it over every address gives the number of tokens in existence.

> [!EXAMPLE] Harbor's registry after the mint
> When all 5,000 boats exist, \(\sum_a \text{balanceOf}(a) = 5{,}000\). If Sam holds boats #1 and #2 and player #417 holds #3, then \(\text{balanceOf}(\text{Sam}) = |\{1, 2\}| = 2\). An ERC-20 would store Sam's 2 directly; an ERC-721 stores *which* two.

**Events are the history.** A mint is a `Transfer` from `address(0)`, a burn a `Transfer` to it. The event signature is the same string as ERC-20's, so topic 0 is the same `0xddf252ad…b3ef` you met in [[events-logs]]. What differs is the third argument: `tokenId` is `indexed`, so an ERC-721 `Transfer` log has **four topics and empty data**, while an ERC-20 `Transfer` has three topics and the amount in data. Indexers tell the two apart by counting topics. The mint of boat #1 to Sam is the log

- topic 0 `0xddf252ad…523b3ef` (the event signature)
- topic 1 `0x000…000` (from: nobody)
- topic 2 `0x000…427a8667…6ba9081` (to: Sam, left-padded)
- topic 3 `0x000…001` (token id 1)

and costs \(375 + 4 \times 375 + 8 \times 0 = 1{,}875\) gas of LOG4. Wallets build your “collection” page from exactly these logs plus a `balanceOf` check.

Token ids need not be 1, 2, 3. Any `uint256` works: ENS uses the Keccak-256 hash of a name's label as its id ([[nft-beyond-art]]), and many games hash item data into the id. OpenZeppelin v5 reports failures with custom errors — `ERC721NonexistentToken(uint256)` for `ownerOf(99)`, `ERC721IncorrectOwner`, `ERC721InsufficientApproval` — and the main demo below shows each with its selector.

### ② Approvals and safe transfers

There are two ways to let someone else move your NFTs:

- `approve(to, tokenId)` — one token, one spender. The approval is cleared automatically when the token moves.
- `setApprovalForAll(operator, true)` — **every** token you own in this collection, now and in the future, until you revoke it. Marketplaces ask for this once, so that each later listing needs only a signature ([[nft-markets]]).

> [!WARN] One signature, the whole collection
> `setApprovalForAll` is the most dangerous button in NFT land. A drainer site that gets you to approve its contract as an operator can later take every boat you hold, and any you mint afterwards, in one transaction. Mallory's fake “claim your free sail” page asks exactly for this. Read the operator address before you confirm, and revoke operators you no longer use — the staying-safe rules from [[staying-safe]] apply unchanged.

**Why “safe” transfers exist.** `transferFrom` moves the token and stops. If `to` is a contract that has no code for moving NFTs out, the token is stuck there forever. `safeTransferFrom` adds one check: when `to` has code, the token contract calls `to.onERC721Received(operator, from, tokenId, data)` and requires the return value to be the function's own selector, `0x150b7a02` (the first four bytes of `keccak256("onERC721Received(address,address,uint256,bytes)")`). A contract that does not return it — because it never heard of NFTs — makes the whole transfer revert with `ERC721InvalidReceiver`. That check costs an external call, and it is also a door: the receiver runs code in the middle of your transfer, which is why mint functions that use `_safeMint` must finish their own bookkeeping first ([[vulnerabilities]]).

**Discovery.** How does a marketplace know a contract is an ERC-721 at all? It calls `supportsInterface(bytes4)` from **EIP-165**. An interface id is the XOR of the selectors of the interface's functions:

$$
\text{id}_{721} = \bigoplus_{k=1}^{9} \text{sel}_k = \texttt{0x80ac58cd}
$$

where \(\text{sel}_k\) are the nine 4-byte selectors above (`balanceOf` is `0x70a08231`, `ownerOf` is `0x6352211e`, …) and \(\oplus\) is bitwise XOR. The metadata extension (`name`, `symbol`, `tokenURI`) gives `0x5b5e139f`, and EIP-165 itself `0x01ffc9a7`. Recomputing these with the course engine gives exactly the published values, and the compiled HarborBoats contract in [[build-nft]] answers `true` to all three.

### ③ Metadata: where the bytes actually live

`tokenURI(tokenId)` returns a string. The EIP defines a small JSON schema for what it points to — `name`, `description`, `image` — and marketplaces added `attributes` as a convention for traits. File 3132, which boat #1 reveals to, is 314 bytes:

```json
{"name":"Quiet Plover",
 "description":"A boat from the sailing game Harbor.",
 "image":"ipfs://bafkreiggbuvrvcje3zq…htbahbt3cf6gi",
 "attributes":[{"trait_type":"Class","value":"Sloop"},
  {"trait_type":"Hull","value":"Pine"},
  {"trait_type":"Sail","value":"navy"},
  {"trait_type":"Speed","value":4}]}
```

(Shown with line breaks and the image CID shortened for reading; the real file is one line.) Where those bytes are kept decides who can change or lose them:

| Where | Link looks like | Who can change it | Who must keep it alive |
|---|---|---|---|
| A web server | `https://harbor.example/1.json` | the server's owner, any time | the server's owner |
| IPFS | `ipfs://bafkrei…` | nobody: new bytes, new link | anyone who pins it |
| Arweave | `ar://…` | nobody | the network, prepaid |
| On chain | `data:application/json;base64,…` | only the contract's code | the chain itself |

**IPFS** addresses a file by its content. The link holds a **content identifier** (CID), which for a small file added with CIDv1 is:

$$
\text{CID} = \underbrace{\texttt{0x01}}_{\text{version}} \,\|\, \underbrace{\texttt{0x55}}_{\text{raw}} \,\|\, \underbrace{\texttt{0x12} \,\|\, \texttt{0x20} \,\|\, \text{SHA-256}(\text{file})}_{\text{multihash}}
$$

where `0x01` is the CID version, `0x55` says “raw bytes”, `0x12` names the hash function (SHA-256), `0x20` gives the digest length (32 bytes), and \(\|\) concatenates. The 36 bytes are written in base32 behind the letter `b`.

> [!EXAMPLE] File 3132's address
> SHA-256 of the 314 bytes is `0xf1ef616c…193b2d71`. Prefix `01 55 12 20`, base32-encode 36 bytes (\(36 \times 8 / 5 = 57.6\), so 58 characters) and add `b`: **`bafkreihr55qwya3x5rfzlshoaxzxsxtwycfvwgkt34qwiwsl2z6bsoznoe`**, 59 characters. Change `navy` to `Navy` and it becomes a completely different CID — a link to the old one can never return the new bytes.

Try it — edit the file and watch the CID and the storage bill:

::demo[nft-standards-cid]

A CID is a *commitment*, not a *storage contract*. IPFS stores nothing by itself: a file stays reachable only while at least one node **pins** it (keeps it and serves it), which usually means paying a pinning service or running a node. Filecoin adds paid, proven storage deals on top. **Arweave** charges once, sized to cover at least 200 years under its assumption that storage costs fall at least 0.5% a year. **Walrus** (on Sui) sells storage for up to about two years at a time, renewable — not permanent. And Ethereum blobs are pruned after about 18 days: they are for rollup data, never for NFT files ([[data-availability]]).

The alternative is to keep the bytes on chain. Contract storage costs 22,100 gas for each fresh 32-byte slot (cold access plus a new value), so

$$
g_{\text{store}} \approx \left\lceil \frac{b}{32} \right\rceil \times 22{,}100
$$

where \(b\) is the file size in bytes and \(\lceil \cdot \rceil\) rounds up to whole slots.

> [!EXAMPLE] Storing boat metadata on chain
> File 3132: \(\lceil 314/32 \rceil = 10\) slots, \(10 \times 22{,}100 = 221{,}000\) gas. At Base's 0.006 gwei that is 1,326 gwei, about $0.0036; on Ethereum L1 at 0.074 gwei about $0.044; at a 2021-style 50 gwei about $29.84 (ETH at an illustrative $2,700). For all 5,000 boats: about $18, $221 or $149,000. A 24 KB image needs 768 slots, \(768 \times 22{,}100 = 16{,}972{,}800\) gas — more than the 16,777,216 per-transaction cap since Fusaka, so it would have to be split across transactions.

That arithmetic explains the 2021 habit of putting only a link on chain — and why, at 2026 fees, small on-chain SVG collections are affordable again.

### ④ ERC-1155: many kinds of item in one contract

Harbor also wants sails, flags and repair kits. There will be thousands of identical repair kits: minting each as its own ERC-721 would be wasteful. **ERC-1155** (created June 17, 2018; Final) keeps many token *types* in one contract. The state is a balance per (id, account) pair, so each id can be fungible (a supply of 10,000 repair kits) or unique (a supply of one Harbor Cup trophy):

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="ERC-721 maps each token id to one owner; ERC-1155 keeps a balance for each id and account">
<text x="160" y="22" text-anchor="middle" class="fx-t-b">ERC-721 · HarborBoats</text><text x="510" y="22" text-anchor="middle" class="fx-t-b">ERC-1155 · a future HarborGear</text>
<rect x="30" y="36" width="260" height="30" rx="6" class="fx-box2"/><text x="160" y="56" text-anchor="middle" class="fx-t-sm">_owners: token id → owner</text>
<rect x="30" y="76" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="96" text-anchor="middle" class="fx-t">#1</text><rect x="130" y="76" width="160" height="30" rx="6" class="fx-hl"/><text x="210" y="96" text-anchor="middle" class="fx-t">Sam</text>
<rect x="30" y="112" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="132" text-anchor="middle" class="fx-t">#2</text><rect x="130" y="112" width="160" height="30" rx="6" class="fx-hl"/><text x="210" y="132" text-anchor="middle" class="fx-t">Sam</text>
<rect x="30" y="148" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="168" text-anchor="middle" class="fx-t">#3</text><rect x="130" y="148" width="160" height="30" rx="6" class="fx-blue"/><text x="210" y="168" text-anchor="middle" class="fx-t">player #417</text>
<text x="160" y="206" text-anchor="middle" class="fx-t-sm">each id: exactly one owner</text>
<rect x="360" y="36" width="300" height="30" rx="6" class="fx-box2"/><text x="510" y="56" text-anchor="middle" class="fx-t-sm">_balances: id → (account → amount)</text>
<rect x="360" y="76" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="96" text-anchor="middle" class="fx-t">7 · red sail</text><rect x="490" y="76" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="96" text-anchor="middle" class="fx-t">Sam: 3</text><rect x="580" y="76" width="80" height="30" rx="6" class="fx-blue"/><text x="620" y="96" text-anchor="middle" class="fx-t">#417: 1</text>
<rect x="360" y="112" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="132" text-anchor="middle" class="fx-t">8 · repair kit</text><rect x="490" y="112" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="132" text-anchor="middle" class="fx-t">Sam: 20</text>
<rect x="360" y="148" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="168" text-anchor="middle" class="fx-t">9 · Cup trophy</text><rect x="490" y="148" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="168" text-anchor="middle" class="fx-t">Sam: 1</text>
<text x="510" y="206" text-anchor="middle" class="fx-t-sm">each id: a balance per account (supply 1 = unique)</text>
</svg>
<figcaption>Figure 2 · The two standards' state. ERC-721 answers “who owns #3?” with one address. ERC-1155 answers “how many of item 7 does Sam hold?” with a number, so the same contract can hold 10,000 identical repair kits and one unique trophy.</figcaption>
</figure>

The interface follows from that shape: `balanceOf(account, id)`, `balanceOfBatch`, `safeTransferFrom(from, to, id, amount, data)` and `safeBatchTransferFrom(from, to, ids, amounts, data)`. There is no per-token `approve`, only `setApprovalForAll`. Every transfer is “safe”: a receiving contract must implement `onERC1155Received` (selector `0xf23a6e61`) or the batch variant. Events are `TransferSingle` and `TransferBatch`. Metadata uses one `uri(id)` template in which clients replace `{id}` with the id as 64 lowercase hex characters, so item 7 is served from `…/0000…0007.json`.

The payoff is batching. A transaction pays its 21,000-gas base once, however many items it moves:

$$
g_{\text{batch}} \approx 21{,}000 + k\, g_{\text{item}} \qquad \text{vs} \qquad k\,(21{,}000 + g_{\text{item}})
$$

where \(k\) is the number of item types sent and \(g_{\text{item}}\) the storage work for one item. Sending Sam 5 kinds of sail in one batch saves \(4 \times 21{,}000 = 84{,}000\) gas of base cost alone — the reason games favor ERC-1155 for consumables and keep ERC-721 for the unique, named things such as boats.

### ⑤ Extensions and what they cost

- **ERC-2981 royalties (Final, 2020).** One view function, `royaltyInfo(tokenId, salePrice)` → `(receiver, amount)`. For Harbor Boats the amount is \(\text{salePrice} \times 500 / 10{,}000\): a boat resold for 0.005 ETH reports 0.00025 ETH for the DAO. The EIP only standardizes the *information*; it says payment “must be voluntary”, because the NFT contract never sees the sale price. Whether marketplaces pay is the royalty war of [[nft-markets]].
- **ERC721Enumerable.** Adds `totalSupply`, `tokenByIndex` and `tokenOfOwnerByIndex`, so a contract can list a wallet's tokens on chain. The price: up to four extra storage slots written on every mint (two indexes per owner, two for the global list), about \(4 \times 22{,}100 = 88{,}400\) gas when the slots are fresh, and more writes on every transfer. Most collections skip it and let indexers read the `Transfer` logs instead.
- **Metadata updates.** When art changes — a reveal, a level-up — an ERC-4906 `MetadataUpdate` or `BatchMetadataUpdate` event tells marketplaces to fetch the file again. Harbor Boats emits the batch version once, at its reveal.
- **Cheaper batch mints.** Designs such as ERC721A write the owner once per batch rather than once per token and work out the rest when asked, trading cheaper mints for costlier first transfers. [[build-nft]] measures what a plain OpenZeppelin mint costs.
- **Non-transferable tokens.** ERC-5192 adds `locked(tokenId)` for “soulbound” badges — [[nft-beyond-art]].

The demo below runs an ERC-721 with OpenZeppelin v5's rules. Click the numbered steps in order: Mallory's refused transfer, one operator approval that moves everything, and a boat saved by `safeTransferFrom` — or lost by plain `transferFrom`.

### ⑥ What you own, what you don't, and the state of play (2026)

Owning an NFT gives you three things: the entry in `_owners`, the right to move it under the contract's rules, and a pointer. It does **not** give you:

- **Copyright or a license**, unless the creator grants one. Terms vary from “all rights reserved” to CC0 to commercial rights for holders, and they live in off-chain documents. CryptoPunks, which predate ERC-721 and use their own contract (Larva Labs, June 2017), show how separable the two are: Yuga Labs bought the brand in March 2022 and sold the IP to the non-profit NODE Foundation in May 2025, while the tokens stayed with their holders (reported).
- **The image**, unless its bytes are on chain or content-addressed and pinned.
- **The game function.** A boat's speed is a row in Harbor's database keyed by token id. Harbor can honor it, change it or stop running.
- **Protection from the contract's own rules.** If an admin can change the base URI, pause transfers or upgrade the code, your token is only as stable as that admin key ([[deploy-upgrade]], [[opsec]]).

> [!FACT] Standards and market, as of September 2026
> ERC-721 and ERC-1155 are Final (2018), as is ERC-2981 (2020); ERC-5192 (minimal soulbound) became Final in July 2022. ERC-6551 (token-bound accounts) is still in peer review, and “ERC-404” is not an EIP at all but an experimental, unaudited contract. OpenZeppelin Contracts 5.x implements 721, 1155 and 2981 (5.6.1 is the `latest` npm release). The total NFT market capitalization was about $2.05B on September 27, 2026 (CoinGecko), down from about $17B in early 2022; CryptoPunks alone were about $912M of it.

## @analogy
An NFT works like a harbour's berth registry. The registry book (the contract) has numbered pages (token ids), and each page names one owner. The harbourmaster (the EVM) will rewrite a page only when the current owner, or someone the owner has authorized in writing, asks — and every rewrite is read aloud in the square (the `Transfer` event). A signed note that says “the harbourmaster may move *any* of my berths for this agent” is `setApprovalForAll`: convenient for a broker, catastrophic if the agent is a crook.

Each page also carries a reference number for a drawing kept in the town archive: the token URI. If the archive files drawings by their exact fingerprint (a CID), nobody can quietly swap your drawing for another — but the archive still has to keep the drawer, or the page points at nothing. And the berth's usefulness — whether boats can moor there, how deep the water is — depends on the port authority (the game) that runs the harbour.

The analogy breaks in instructive ways. A town registry can be corrected by a court; an NFT contract changes only as its code allows. A real harbourmaster checks identity; the contract checks only a signature from a key, so whoever holds Sam's key *is* Sam. And a berth deed usually comes with legal rights to the land, whereas an NFT carries whatever license its creator wrote down somewhere else — often none.

## @misconceptions
- **“The NFT is the image.”** — The token is an id with an owner in a contract. The image is a separate file the metadata links to, stored wherever its creator chose.
- **“Once a file is on IPFS it is stored forever.”** — IPFS gives a file a permanent *address*, not permanent storage. Someone must keep pinning it; otherwise the link resolves to nothing.
- **“`setApprovalForAll` is just `approve` for convenience.”** — It covers every token of the collection you hold now or later, until revoked. It is the permission drainers ask for.
- **“ERC-721 enforces royalties.”** — ERC-2981 only *reports* a royalty; paying it is voluntary and depends on the marketplace.
- **“Buying an NFT gives me the copyright.”** — Only if the creator's license says so. Ownership of the token and rights to the artwork are separate.
- **“ERC-1155 is only for fungible items.”** — Each id has its own supply; an id with supply 1 is as unique as any ERC-721 token.

## @takeaways
- ERC-721 maps each token id to exactly one owner; `balanceOf` is derived from it, and every change is a `Transfer` log with four topics.
- `approve` covers one token and clears on transfer; `setApprovalForAll` covers the whole collection and is what drainers want.
- `safeTransferFrom` calls `onERC721Received` and reverts unless the receiver answers `0x150b7a02`, so tokens don't get stuck in contracts that can't move them.
- `tokenURI` points to JSON metadata; an IPFS CID is a hash-based address that proves the bytes but not that anyone keeps them.
- ERC-1155 keeps balances per (id, account), handles fungible and unique items in one contract and batches transfers.
- An NFT gives you a record and a pointer; license, image availability and in-game function depend on people and code outside the token.

## @quiz
1. Why can the same Harbor boat never belong to two addresses at once?
   - [ ] Because marketplaces check for duplicates before a sale
   - [x] Because the contract stores one owner per token id, so ownership is a function of the id
   - [ ] Because every boat has a different image
   - [ ] Because the metadata file lists the owner
   > `_owners` maps each id to a single address, and every transfer overwrites that entry. Images and metadata say nothing about ownership; a duplicate picture on another contract is a different token.
2. An ERC-721 `Transfer` log and an ERC-20 `Transfer` log have the same topic 0. How does an indexer tell them apart?
   - [ ] ERC-721 logs are emitted by a different opcode
   - [ ] The ERC-721 log puts the token id in the data field
   - [x] The ERC-721 log has four topics (token id indexed) and empty data; the ERC-20 log has three topics and the amount in data
   - [ ] They cannot be told apart
   > Both events hash the same signature string. ERC-721 indexes `tokenId`, adding a fourth topic; ERC-20 leaves `value` unindexed, so it sits in the data field.
3. Sam sends boat #2 with `safeTransferFrom` to a vault contract that has no `onERC721Received` function. What happens?
   - [ ] The boat arrives and is stuck forever
   - [x] The whole transfer reverts with `ERC721InvalidReceiver`, and Sam keeps the boat
   - [ ] The boat is burned
   - [ ] The transfer succeeds because the vault is a contract
   > The safe variant calls the hook and requires the magic value `0x150b7a02`. Without it the transfer reverts. Plain `transferFrom` would have succeeded — and stranded the boat.
4. The CID of a metadata file is `bafkreihr55…znoe`. Someone changes `"navy"` to `"Navy"` in the file. What happens to a link `ipfs://bafkreihr55…znoe`?
   - [ ] It now returns the edited file
   - [ ] It returns an error until the owner updates the contract
   - [ ] It keeps working for 18 days, then expires
   - [x] It still refers only to the original bytes; the edited file has a different CID
   > A CID contains the SHA-256 of the exact bytes. New bytes, new hash, new CID. The old link can only ever return the original file — if someone still pins it.
5. Storing file 3132 (314 bytes) in contract storage costs about how much gas?
   - [ ] 21,000
   - [ ] 22,100
   - [x] 221,000
   - [ ] 6,940,000
   > \(\lceil 314/32 \rceil = 10\) fresh slots, each about 22,100 gas: \(10 \times 22{,}100 = 221{,}000\). 22,100 is a single slot; 6,940,000 would be 314 slots.
6. Which statement about ERC-1155 is correct?
   - [ ] It can only represent fungible items
   - [ ] It has a per-token `approve` like ERC-721
   - [ ] Its transfers never call the receiver
   - [x] It keeps a balance per (id, account), so one contract can hold 10,000 identical repair kits and one unique trophy
   > Each id has its own supply: large for consumables, 1 for a unique item. ERC-1155 approvals are all-or-nothing (`setApprovalForAll`), and all its transfers are safe transfers.

## @further
- [EIP-721: Non-Fungible Token Standard](https://eips.ethereum.org/EIPS/eip-721) — the interface, the metadata JSON schema and the rationale behind safe transfers.
- [EIP-1155: Multi Token Standard](https://eips.ethereum.org/EIPS/eip-1155) — batch transfers, the `{id}` URI rule and the receiver hooks.
- [ERC-2981: NFT Royalty Standard](https://eips.ethereum.org/EIPS/eip-2981) — why the royalty is information only and payment is voluntary.
- [EIP-165: Standard Interface Detection](https://eips.ethereum.org/EIPS/eip-165) — how `supportsInterface` ids are computed.
- [OpenZeppelin Contracts 5.x: ERC-721](https://docs.openzeppelin.com/contracts/5.x/erc721) — the implementation Harbor Boats builds on.
- [IPFS docs: content addressing and CIDs](https://docs.ipfs.tech/concepts/content-addressing/) — CID versions, codecs and multihashes.

## @next
Remi now knows what a boat token is. Launching 5,000 of them raises harder questions: how do 1,000 early players mint free without a list of 1,000 addresses in the contract, how does everyone else pay, and how can Remi prove that nobody — not even Remi — steered the rare boats to friends? [[build-nft]] writes and runs the whole contract.
