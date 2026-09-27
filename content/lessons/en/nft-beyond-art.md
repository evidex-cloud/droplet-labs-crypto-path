---
id: nft-beyond-art
prereqs: nft-markets, nft-standards, commitments, deploy-upgrade
demo: nft-beyond-art
---

# Beyond Art: Games, Tickets, Names & Social

## @hook
A boat that owns its own sails. A Harbor Cup winner's badge nobody can buy. A name, `remi.harbor.eth`, that turns into Remi's address in any wallet. All three are the same few lines of ERC-721 used for something other than pictures. Which of these uses held up by 2026 — and which shut down when the company behind them lost interest?

## @bridge
[[nft-markets]] followed NFTs as tradable collectibles through the boom and the bust. This lesson looks at them as infrastructure: an ownership record that other software reads and acts on. It builds Idea ③ — ownership: what a token can guarantee on its own, and what always depends on someone else's code or servers — with Idea ① — state — underneath, because every use here is a mapping in a contract that anyone can read.

## @intuition
Strip an NFT down and three things are left: a number, exactly one owner, and rules about moving it. Anything that needs “exactly one owner, provable to anyone, transferable (or deliberately not)” can be built on that:

- a **game item** — a boat, a sword, a plot of land;
- a **ticket** — a seat at the Harbor Cup final between Gull and Tern;
- a **membership** — a season pass that opens the private harbour;
- a **name** — `harbor.eth`, which resolves to an address;
- a **badge** — “won the Harbor Cup 2026”, bound to one wallet;
- an **account** — a wallet owned by the boat itself, holding its sails.

What the chain guarantees is the same every time: who owns the number, and that only they (or someone they authorize) can move it. What the thing *does* — let you sail, open a gate, show a name in a wallet — is always done by some other program that reads the chain and chooses to honor it. That split is the whole lesson.

> [!REMI] harbor.eth
> Remi registers `harbor.eth` and creates subnames for the team and players: `remi.harbor.eth` points to Remi's address `0xF4Fc…0fd8`, `sam.harbor.eth` to Sam's `0x427a…9081`, and `boats.harbor.eth` will point to the Harbor Boats contract. Tickets for the Harbor Cup final go out as NFTs, and the winning crew gets a badge that cannot be sold. Each of these is a small contract decision with a trust question behind it.

> [!THINK] Harbor shuts down its game servers for good. What does Sam still have?
> Predict before you open the answer.
> ---
> Sam still owns boat #1: `ownerOf(1)` lives on Base and no server is involved. Sam can sell or give it away, and the metadata survives as long as someone pins the files. What is gone is everything the boat *did* — its speed, its races, its place in a world — because that lived in Harbor's code. An NFT guarantees the record, not the function.

The demo below plays out six such scenarios:

::demo[nft-beyond-art-games]

We'll take it in six parts:

- ① Game items: what a token can and cannot carry
- ② Tickets and memberships
- ③ Names: ENS and the namehash
- ④ Tokens that can't move, tokens that own things, tokens that change
- ⑤ Other chains: compressed NFTs on Solana, Ordinals on Bitcoin
- ⑥ Social, identity and the state of play (2026)

## @mechanics

### ① Game items: what a token can and cannot carry

When a boat is an ERC-721, three properties move from Harbor's database to the chain: **who owns it** (anyone can check `ownerOf`), **transfer** (players can trade without Harbor's permission, and trades settle atomically with payment, [[nft-markets]]) and **persistence** (the record outlives Harbor's servers). Everything else stays with the game: stats, physics, rendering, matchmaking, bans. The game server reads `ownerOf` and decides what to do with it.

“Interoperability” — taking your boat into another game — is the most repeated promise and the least delivered. Another studio *can* read that Sam owns boat #1 and fetch its metadata. It cannot make a Harbor boat sail in its engine without writing the code, drawing the models and balancing the stats, and it has no business reason to do that for a competitor's items. Where it happens, it is a partnership between studios, not a property of the token.

The record of the last years is sobering. Pudgy Party, a mobile game built around the Pudgy Penguins collection that passed a million downloads after its August 2025 launch, was wound down in June 2026 (reported); Proof of Play, a studio building on-chain games, shut down in August 2026; NFL All Day stopped issuing new NFTs in May 2026. In each case the tokens stayed in their holders' wallets. What disappeared was the software that made them useful.

**Designing for that honestly** means telling players which layer holds what: the boat is theirs on chain; the files are pinned by Harbor and anyone can re-pin them because the CID verifies ([[nft-standards]]); the game function depends on Harbor. Remi's promise to players is the first two, in writing.

### ② Tickets and memberships

A ticket is an NFT whose use is a check at a door. The gate app shows a fresh challenge — the ticket id, a random nonce and the time — the holder's wallet signs it, and the gate verifies:

$$
\text{recover}\big(\sigma,\ H(\text{ticketId} \,\|\, \text{nonce} \,\|\, t)\big) = \text{ownerOf}(\text{ticketId})
$$

where \(\sigma\) is the holder's signature, \(H\) the hash of the challenge, \(t\) the current time and `recover` the address-recovery step of [[signatures]]. The nonce and time stop a screenshot of yesterday's signature from working today. The gate then marks the ticket as used — in its own database, or on chain if re-entry must be provable.

> [!EXAMPLE] The Harbor Cup final
> Harbor issues 2,000 seats for the Gull vs Tern final as ERC-721 tokens with ids 1–2,000. Sam's seat #417 is checked in about a second: the gate recovers Sam's address from the signature and compares it with `ownerOf(417)`. If Sam sold the seat yesterday, the recovered address no longer matches, and the new holder's phone passes instead. A photocopied QR code carries no key and cannot sign.

Anti-scalping is harder than it sounds. A contract can cap prices only on sales it can see: it can restrict transfers to an official resale market that enforces a cap (the ERC721-C idea from [[nft-markets]]), but a scalper can still take cash off-chain and send the ticket as a plain transfer — unless plain transfers are blocked, at which point the ticket is less owned. Memberships face the same trade-off with an added risk: the perk (a lounge, a discount, early access) is a promise by a company. Starbucks announced the shutdown of its Odyssey loyalty program on Polygon on March 15, 2024, and Nike sold RTFKT, its digital-collectibles studio, on December 16, 2025.

### ③ Names: ENS and the namehash

The Ethereum Name Service maps human names to addresses and other records. Contracts never store the text `remi.harbor.eth`; they store a 32-byte **node** derived from it by the **namehash** algorithm:

$$
\begin{aligned}
\text{namehash}(\varepsilon) &= \texttt{0x00}^{32} \\
\text{namehash}(\ell.\,p) &= \text{keccak256}\big(\text{namehash}(p) \,\|\, \text{keccak256}(\ell)\big)
\end{aligned}
$$

where \(\varepsilon\) is the empty name (the root), \(\ell\) is the leftmost label, \(p\) the parent name after the first dot, and \(\texttt{0x00}^{32}\) means 32 zero bytes. Hashing label by label means a parent never needs to know its children's names, and anyone can compute a node without asking a server.

> [!EXAMPLE] From `eth` to `remi.harbor.eth`
> - \(\text{keccak256}(\texttt{eth})\) = `0x4f5b8127…69d3d7f0`; with the 32 zero bytes of the root: namehash(`eth`) = `0x93cdeb70…a93fc4ae`
> - \(\text{keccak256}(\texttt{harbor})\) = `0x26086c5c…2fd7de83` → namehash(`harbor.eth`) = `0xe363d7c5…ed0cdde1`
> - \(\text{keccak256}(\texttt{remi})\) = `0x4b390c69…dc85540a` → namehash(`remi.harbor.eth`) = `0x6e8d1216…1c03ede7`
>
> Computed with the course engine's Keccak-256 and identical to `ethers.namehash`. The demo below redoes it for any name you type.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="How a wallet resolves remi.harbor.eth through the ENS registry and a resolver">
<defs><marker id="nft-beyond-art-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="160" height="60" rx="8" class="fx-hl"/><text x="100" y="44" text-anchor="middle" class="fx-t-b">wallet</text><text x="100" y="64" text-anchor="middle" class="fx-t-sm">“send to remi.harbor.eth”</text>
<rect x="260" y="20" width="160" height="60" rx="8" class="fx-box2"/><text x="340" y="44" text-anchor="middle" class="fx-t-b">ENS registry</text><text x="340" y="64" text-anchor="middle" class="fx-t-sm">node → owner, resolver</text>
<rect x="500" y="20" width="160" height="60" rx="8" class="fx-box"/><text x="580" y="44" text-anchor="middle" class="fx-t-b">resolver</text><text x="580" y="64" text-anchor="middle" class="fx-t-sm">addr, text, contenthash</text>
<line x1="180" y1="40" x2="256" y2="40" class="fx-line" marker-end="url(#nft-beyond-art-ah)"/><text x="218" y="13" text-anchor="middle" class="fx-t-sm">① resolver(node)</text>
<path d="M150,80 V100 H560 V84" fill="none" class="fx-line" marker-end="url(#nft-beyond-art-ah)"/><text x="355" y="95" text-anchor="middle" class="fx-t-sm">② addr(node)</text>
<path d="M620,80 V122 H70 V84" fill="none" class="fx-line-ok" marker-end="url(#nft-beyond-art-ah)"/><text x="355" y="140" text-anchor="middle" class="fx-t-ok">③ 0xF4Fc…0fd8 (Remi)</text>
<rect x="20" y="152" width="640" height="34" rx="8" class="fx-area-hl"/><text x="340" y="174" text-anchor="middle" class="fx-t-sm fx-mono">node = namehash("remi.harbor.eth") = 0x6e8d1216…1c03ede7</text>
<rect x="20" y="196" width="310" height="42" rx="8" class="fx-btc"/><text x="175" y="214" text-anchor="middle" class="fx-t-sm">harbor.eth itself: an ERC-721 in the</text><text x="175" y="230" text-anchor="middle" class="fx-t-sm">.eth registrar, id = uint256(labelhash)</text>
<rect x="350" y="196" width="310" height="42" rx="8" class="fx-blue"/><text x="505" y="214" text-anchor="middle" class="fx-t-sm">reverse record: 0xF4Fc…0fd8 →</text><text x="505" y="230" text-anchor="middle" class="fx-t-sm">“remi.harbor.eth” (primary name)</text>
</svg>
<figcaption>Figure 1 · Resolving a name. The wallet hashes the name into a node, asks the registry which resolver is responsible, then asks the resolver for the address. The name `harbor.eth` itself is an NFT that Remi owns and can sell; the reverse record lets a wallet show “remi.harbor.eth” instead of `0xF4Fc…0fd8`.</figcaption>
</figure>

The **registry** is one contract that maps each node to an owner, a resolver and a cache time. **Resolvers** hold the records (`addr`, text records such as a website or avatar, a `contenthash` for an IPFS site); **reverse records** map an address back to its primary name. A second-level `.eth` name is itself an **ERC-721 token** in the `.eth` registrar, whose token id is the label's hash: `harbor.eth` is token \(\text{uint256}(\texttt{0x2608…de83})\), a 77-digit number. Once “wrapped”, a name becomes an ERC-1155 token whose id is the whole namehash. Registrations use commit–reveal, so bots can't snipe a name they see in the mempool ([[commitments]]).

> [!WARN] A look-alike is a different hash
> `harb0r.eth` (digit zero) differs from `harbor.eth` by one character and has a completely unrelated namehash — and nothing stops Mallory from registering it and pointing it at Mallory's address. Wallets compare hashes, not appearances. Before hashing, ENS normalizes names with the ENSIP-15 rules (lower-casing, rejecting confusable scripts), which blocks many tricks, but a plain `0` for `o` is a valid name. Check the resolved address, not the name, before sending anything valuable.

::demo[nft-beyond-art]

### ④ Tokens that can't move, tokens that own things, tokens that change

**Soulbound tokens.** Vitalik Buterin's January 2022 essay proposed non-transferable tokens as credentials: attendance, membership, reputation. **ERC-5192** (Final since July 2022) is the minimal standard: `locked(tokenId)` returns `true` for a token that cannot be transferred, `Locked`/`Unlocked` events announce changes, and the interface id is `0xb45a3c0e` — the selector of `locked(uint256)`, computed with the course engine. Harbor's Cup winner badge is locked: it proves who won and cannot be bought. Its limits are the limits of keys. It is bound to a *wallet*, not a person: lose the key and the badge is gone; sell the whole wallet and it goes with it. Proving that a key belongs to one unique human is a different problem ([[proof-of-personhood]]).

**Token-bound accounts.** **ERC-6551** (created February 2023; still in peer review as of September 2026) gives every NFT its own smart-contract account. A shared registry deploys the account with `CREATE2`, so its address is fixed before it exists ([[deploy-upgrade]]):

$$
\begin{aligned}
\text{account} = \text{last 20 bytes of } \text{keccak256}\big(&\texttt{0xff} \,\|\, \text{registry} \\
&\|\, \text{salt} \,\|\, \text{keccak256}(\text{init})\big)
\end{aligned}
$$

where the **init** code is a tiny proxy that embeds the account implementation, the chain id, the token contract and the token id. The account's owner is, by definition, whoever currently owns that token.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="An ERC-6551 account owned by Harbor boat number 1 holds sails and HBR">
<defs><marker id="nft-beyond-art-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="70" width="120" height="50" rx="8" class="fx-hl"/><text x="80" y="92" text-anchor="middle" class="fx-t-b">Sam</text><text x="80" y="110" text-anchor="middle" class="fx-t-sm">owns boat #1</text>
<rect x="200" y="60" width="150" height="70" rx="8" class="fx-box"/><text x="275" y="86" text-anchor="middle" class="fx-t-b">Harbor boat #1</text><text x="275" y="106" text-anchor="middle" class="fx-t-sm">ERC-721</text><text x="275" y="122" text-anchor="middle" class="fx-t-sm">ownerOf(1) = Sam</text>
<rect x="410" y="40" width="250" height="110" rx="8" class="fx-btc"/><text x="535" y="64" text-anchor="middle" class="fx-t-b">the boat's own account</text><text x="535" y="84" text-anchor="middle" class="fx-t-sm">address fixed by CREATE2</text><text x="535" y="104" text-anchor="middle" class="fx-t-sm">holds: 3 sails (ERC-1155)</text><text x="535" y="122" text-anchor="middle" class="fx-t-sm">and 500 HBR (illustrative)</text><text x="535" y="140" text-anchor="middle" class="fx-t-sm">owner() = ownerOf(boat #1)</text>
<line x1="140" y1="95" x2="196" y2="95" class="fx-line" marker-end="url(#nft-beyond-art-ah2)"/><line x1="350" y1="95" x2="406" y2="95" class="fx-line" marker-end="url(#nft-beyond-art-ah2)"/><text x="378" y="88" text-anchor="middle" class="fx-t-sm">controls</text>
<rect x="20" y="170" width="640" height="38" rx="8" class="fx-bad fx-dash"/><text x="340" y="193" text-anchor="middle" class="fx-t-sm">Sell the boat and the sails go with it — unless Sam empties the account just before the sale fills.</text>
</svg>
<figcaption>Figure 2 · A token-bound account. Control follows `ownerOf`, so selling boat #1 hands over everything the boat holds. Markets must bind the account's contents into the order, or a seller can drain it between listing and fill.</figcaption>
</figure>

For Harbor that means a boat can carry its own gear, and a buyer gets the rigged boat in one transfer. The risk is the flip side: the account's contents are not part of the NFT's transfer, so a seller can list a fully rigged boat, move the sails out a block before the sale, and deliver an empty hull. Marketplaces that support token-bound accounts must check the account's state at fill time.

**Dynamic NFTs.** A token's `tokenURI` can be computed from on-chain state — a boat's level, races won, damage — so the picture changes as the boat is played. Whoever may write that state is a trust point: if Harbor's server updates “races won”, the NFT is as honest as that server. ERC-4906 events tell marketplaces to refresh ([[nft-standards]]).

**Not a standard: “ERC-404”.** Marketed as “semi-fungible” tokens that are ERC-20 and ERC-721 at once, it is not an EIP; its own repository calls it an experimental, unaudited implementation not intended for production.

### ⑤ Other chains: compressed NFTs on Solana, Ordinals on Bitcoin

On Solana, a normal NFT needs its own accounts, each paying rent. **Compressed NFTs** (Metaplex Bubblegum; Metaplex recommends version 2 for new projects) keep only a **Merkle root** on chain, in one concurrent Merkle tree account; the leaf data lives in transaction logs and RPC providers serve it through the DAS API. A transfer proves the leaf against the root — the same idea as Harbor's allowlist, at a million leaves. The tree for \(n\) items has depth \(d = \lceil \log_2 n \rceil\): 20 for a million, 30 for a billion ([[merkle-trees]]).

> [!EXAMPLE] A million boats, three ways
> - **ERC-721 on Base**, one `publicMint(1)` each at the measured 76,203 gas and 0.006 gwei: \(10^{6} \times 76{,}203 \times 0.006\) gwei \(\approx 0.457\) ETH, about $1,234 (ETH at an illustrative $2,700). Batching ten per transaction brings it to about 30,800 gas per boat.
> - **The same on Ethereum L1** at 0.074 gwei: about 5.64 ETH, about $15,200.
> - **Solana cNFTs**, counting only base fees for one mint per transaction: \(10^{6} \times 5{,}000\) lamports \(= 5\) SOL, about $625 at an illustrative $125 per SOL, plus a one-time rent for the tree account; several mints per transaction cut it further. For comparison, Metaplex's documentation (as of September 2026) prices minting a million cNFTs at about $5.31 and a billion at about $5,007, because one tree account serves them all and many mints share a transaction.
>
> What you give up with compression: the leaves are not in any account's state, so you depend on indexers to serve them — a data-availability question, not a cryptographic one.

On Bitcoin, **Ordinals** number individual satoshis and let users “inscribe” data — images, text — into a transaction's witness, tied to one satoshi. There is no contract: ownership is whoever holds that satoshi. Inscriptions grew from about 88 million (May 2025) to about 105 million (September 2025), and **Runes**, a fungible-token protocol, launched at the halving block 840,000 in April 2024 (reported). The mechanics belong to Bitcoin's UTXO model, covered in the sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/).

### ⑥ Social, identity and the state of play (2026)

**Social graphs as NFTs** were the boldest bet. **Lens** launched in May 2022 on Polygon with each profile an NFT a user could take to any app; in April 2025 it moved 650,000 accounts to its own Lens Chain, and Mask Network became its steward in January 2026. **Farcaster** keeps identities in registries on OP Mainnet (not NFTs) and messages on its own Snapchain network; Neynar acquired it on January 21, 2026. The gap between accounts and users is wide: about 3.35 million Farcaster IDs had been registered by September 2026 against roughly 250,000 monthly actives in December 2025. Tokenized “social” speculation fared worse: friend.tech's token sits more than 99.9% below its peak, and the contract's ownership has been renounced.

**Identity and records** are where NFTs quietly work. ENS names, Uniswap v3 and v4 liquidity positions ([[concentrated-liquidity]]), Polkadot coretime sold as NFTs ([[appchains]]), and the identity registry of ERC-8004 for AI agents — an ERC-721 deployed on mainnet in January 2026 while the standard is still a draft ([[agent-payments]]) — all use tokens as records that other programs read.

> [!FACT] What held and what didn't, as of September 2026
> - **ENS** homepage counts over 35 million names, including subnames and L2 names such as the more than 750,000 Basenames (August 2025) — not 35 million `.eth` registrations. ENS canceled its planned “Namechain” rollup on February 6, 2026: ENSv2 will deploy on Ethereum L1 only, citing registration gas that fell about 99% (from about $5 to under 5 cents) as L1's gas limit doubled. ENSv2 has been in public beta on Sepolia since August 12, 2026 and is not on mainnet. ENSIP-19 (Final) gives primary names on Arbitrum, Base, Linea, OP Mainnet and Scroll; CCIP-Read (EIP-3668) fetches off-chain and L2 records.
> - **Standards:** ERC-5192 Final; ERC-6551 in peer review; ERC-404 not an EIP; ERC-8004 a Draft.
> - **Shut or sold:** Starbucks Odyssey (shutdown announced March 2024), RTFKT (sold by Nike, December 2025), NFL All Day (no new NFTs from May 2026), Pudgy Party (wound down June 2026), Proof of Play (August 2026).

The pattern: **NFTs last where the token is a key or a record that many independent programs read — names, positions, identities. They fade where all the value came from one company's continued interest.** Harbor Boats sits in between, which is why Remi writes down which layer players own.

## @analogy
Think of an NFT as a numbered brass tag with an owner's name stamped on it, recorded in a public register. The same tag does very different jobs depending on where it is used: a coat-check tag (a ticket), a name plate on a door that tells the postman where to deliver (an ENS name), a medal soldered to a jacket so it can't be passed on (a soulbound badge), a locker tag where the locker itself holds other things (a token-bound account), or the identity plate of a boat in a harbour (a game item).

The register guarantees who holds each tag and that tags only change hands by the rules. It does not guarantee that the coat is still in the cloakroom, that the postman will read the plate, or that the harbour still exists. Those are promises by whoever runs the cloakroom, the post office or the harbour — and they can close.

The analogy breaks in two directions. A real brass tag can be copied by a locksmith; an NFT can't be duplicated, and anyone anywhere can check the register in seconds. But a real medal soldered to your jacket stays with *you*, while a soulbound token stays with a *key* — and whoever holds the key, or buys the wallet, holds the medal.

## @misconceptions
- **“Game NFTs let you take your items into any game.”** — Another game can read your token, but it must choose to support it and write the code. Interoperability is a partnership, not a property of ERC-721.
- **“A soulbound token proves you are a unique person.”** — It is bound to a wallet. Keys can be lost, shared or sold with the wallet; personhood needs separate proof.
- **“ENS stores the text of my name on chain.”** — Contracts store the namehash, a 32-byte node. Labels appear in events, and anyone can recompute the node from the name.
- **“ERC-6551 and ERC-404 are established standards.”** — ERC-6551 is still in peer review; ERC-404 is not an EIP at all but an experimental, unaudited contract.
- **“Compressed NFTs are just as self-contained as normal ones.”** — Only the Merkle root is on chain; the leaves must be served by indexers, so availability depends on them.
- **“If the company shuts down, my NFT keeps working.”** — The ownership record survives. The function — the lounge, the game, the perk — was the company's.

## @takeaways
- Every NFT use splits into a record the chain guarantees (owner, transfer) and a function some other software provides (a game, a gate, a wallet).
- Tickets are checked by recovering a signature over a fresh challenge and comparing it with `ownerOf`; price caps work only on sales a contract can see.
- ENS turns names into nodes with \(\text{namehash}(\ell.p) = \allowbreak \text{keccak256}(\text{namehash}(p) \| \allowbreak \text{keccak256}(\ell))\); `.eth` names are themselves NFTs, and look-alike names hash to unrelated nodes.
- ERC-5192 locks badges to wallets (not people); ERC-6551 gives each NFT a CREATE2 account whose owner follows the token — convenient, and drainable before a sale.
- Solana's compressed NFTs keep a Merkle root on chain and leaves with indexers; Bitcoin's Ordinals inscribe data on satoshis without contracts.
- By 2026, names, positions and identity records held up; many brand, game and social projects that depended on one company shut down.

## @quiz
1. Harbor closes its game servers. Which statement is true for Sam's boat #1?
   - [ ] The token is burned when the servers stop
   - [ ] Sam can no longer transfer it, because transfers need Harbor's approval
   - [x] Sam still owns and can transfer it, but whatever the boat did in the game is gone
   - [ ] Another game automatically takes over its functions
   > `ownerOf(1)` and the transfer rules live on Base. The boat's speed, races and world lived in Harbor's code. No other game supports it unless its developers choose to.
2. A stadium gate checks Harbor Cup tickets. Why does the holder sign a fresh challenge containing a nonce and the time?
   - [ ] To pay the gas for entering
   - [x] So that an old signature or a screenshot cannot be replayed; the gate recovers the signer and compares it with `ownerOf` now
   - [ ] To transfer the ticket to the stadium
   - [ ] Because ERC-721 requires a signature for every read
   > The gate needs proof that the current owner is present. A fresh nonce and timestamp make each signature single-use; a copied QR code has no key to sign with.
3. How is namehash(`remi.harbor.eth`) computed?
   - [ ] keccak256 of the full string `remi.harbor.eth`
   - [ ] keccak256(`remi`) XOR keccak256(`harbor`) XOR keccak256(`eth`)
   - [ ] keccak256(namehash(`remi`) ‖ keccak256(`harbor.eth`))
   - [x] keccak256(namehash(`harbor.eth`) ‖ keccak256(`remi`)), recursively down to the 32 zero bytes of the root
   > Namehash works right to left: start from 32 zero bytes, and for each label hash the parent node together with the label's hash. That is why a parent never needs to know its children's names.
4. What does ERC-5192 add to a token, and what is its main limit?
   - [x] A `locked(tokenId)` flag that makes the token non-transferable; it binds the token to a wallet, not to a person
   - [ ] Automatic royalties on every transfer; marketplaces can ignore them
   - [ ] A way for the token to own other tokens; it is still in review
   - [ ] Proof of personhood; it requires biometrics
   > A soulbound token can't be transferred, but the key that holds it can be lost, shared or sold with the wallet. Token ownership of assets is ERC-6551; personhood is a separate problem.
5. Boat #1 has an ERC-6551 account holding three sails. Sam lists the boat and it sells an hour later. What is the risk for the buyer?
   - [ ] The sails are burned when the boat changes hands
   - [ ] The account address changes, so the sails are lost
   - [x] Sam could move the sails out of the account before the sale fills, delivering an empty boat
   - [ ] The buyer must pay separate royalties on each sail
   > Control of the account follows `ownerOf`, but its contents are not part of the NFT's transfer. Unless the market binds the account's state into the order, the seller can drain it first.
6. What do Solana's compressed NFTs keep on chain?
   - [ ] Every NFT's full metadata, compressed with zip
   - [x] A Merkle root in one tree account; the leaves are in transaction logs, served by indexers
   - [ ] Nothing: they exist only in Metaplex's database
   - [ ] One account per NFT, but smaller
   > Compression replaces per-NFT accounts with one root, like an airdrop's Merkle root. The cost is a dependency on indexers (the DAS API) to serve the leaves.

## @further
- [ENS documentation](https://docs.ens.domains/) — the registry, resolvers, reverse records and normalization.
- [EIP-137: Ethereum Domain Name Service](https://eips.ethereum.org/EIPS/eip-137) — the original specification of namehash and the registry.
- [ENS: staying on Ethereum (February 2026)](https://ens.domains/blog/post/ens-staying-on-ethereum) — why ENSv2 dropped its own rollup.
- [ERC-5192: Minimal Soulbound NFTs](https://eips.ethereum.org/EIPS/eip-5192) — the `locked` flag and its interface.
- [ERC-6551: Non-fungible Token Bound Accounts](https://eips.ethereum.org/EIPS/eip-6551) — the registry, account addresses and the security notes about draining.
- [Metaplex Bubblegum documentation](https://metaplex.com/docs/bubblegum) — compressed NFTs, concurrent Merkle trees and the DAS API.
- [Vitalik Buterin: Soulbound (January 2022)](https://vitalik.eth.limo/general/2022/01/26/soulbound.html) — the essay behind non-transferable tokens.

## @next
Every contract in this stage holds something of value: HBR, 5,000 boats, 8 ETH of mint revenue, and approvals that let markets move players' items. What are the classic ways such contracts get drained — reentrancy through a receiver hook, a missing access check, a signature replayed on another chain — and would HarborBoats survive them? [[vulnerabilities]].
