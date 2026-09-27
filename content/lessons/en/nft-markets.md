---
id: nft-markets
prereqs: build-nft, signatures, dapp-frontend
demo: nft-markets
---

# NFT Markets, Royalties & the Bubble

## @hook
Sam lists boat #1 for 0.005 ETH without paying any gas: one signature. A buyer pays, the chain checks the signature, and the ETH splits three ways. Whether the DAO's 5% is one of those ways is decided by that signature, not by the boat's contract. That is the royalty war in one sentence — and the markets it was fought over shrank from about $17B to about $2B.

## @bridge
[[build-nft]] minted 5,000 boats whose contract *reports* a 5% royalty through ERC-2981. [[signatures]] and [[dapp-frontend]] showed how a wallet signs typed data that a contract can check. This lesson puts the two together into the thing people actually use: a marketplace. It builds Idea ④ — incentives: fees, royalties, reward programmes and wash trading all follow from who gets paid for what — and leans on Idea ③ — ownership: a listing is a promise your key signs, and an approval is a door you leave open.

## @intuition
There are two ways to build a market for boats. The obvious one puts every listing on chain: Sam sends a transaction “boat #1 for 0.005 ETH”, pays gas, and pays gas again to change the price or cancel. Early NFT markets worked like this, and it was expensive and slow.

The way that won is an **off-chain order, settled on chain**. Sam signs a message that says, in effect: “Anyone who pays these amounts to these recipients before this date may take my boat #1.” The signature costs nothing. The marketplace's server stores the message and shows it to buyers. When player #417 clicks *Buy*, #417's transaction carries Sam's signed message and the payment to the marketplace contract, which checks the signature, moves the boat and pays everyone listed — all in one transaction, or not at all.

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="A signed listing is stored off chain and filled on chain in one transaction">
<defs><marker id="nft-markets-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="36" rx="8" class="fx-hl"/><text x="80" y="33" text-anchor="middle" class="fx-t-b">Sam</text>
<rect x="190" y="10" width="130" height="36" rx="8" class="fx-box2"/><text x="255" y="33" text-anchor="middle" class="fx-t-b">market server</text>
<rect x="370" y="10" width="120" height="36" rx="8" class="fx-blue"/><text x="430" y="33" text-anchor="middle" class="fx-t-b">player #417</text>
<rect x="540" y="10" width="130" height="36" rx="8" class="fx-btc"/><text x="605" y="33" text-anchor="middle" class="fx-t-b">market contract</text>
<line x1="80" y1="46" x2="80" y2="310" class="fx-line-muted fx-dash"/><line x1="255" y1="46" x2="255" y2="310" class="fx-line-muted fx-dash"/><line x1="430" y1="46" x2="430" y2="310" class="fx-line-muted fx-dash"/><line x1="605" y1="46" x2="605" y2="310" class="fx-line-muted fx-dash"/>
<line x1="80" y1="72" x2="602" y2="72" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="340" y="66" text-anchor="middle" class="fx-t-sm">① setApprovalForAll(market) — one transaction, once</text>
<path d="M80,92 h36 v16 h-33" fill="none" class="fx-line-hl" marker-end="url(#nft-markets-ah)"/><text x="124" y="104" class="fx-t-hl">② sign the order (EIP-712, no gas)</text>
<line x1="80" y1="130" x2="252" y2="130" class="fx-line-hl" marker-end="url(#nft-markets-ah)"/><text x="166" y="124" text-anchor="middle" class="fx-t-sm">order + signature</text>
<line x1="255" y1="160" x2="427" y2="160" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="340" y="154" text-anchor="middle" class="fx-t-sm">③ shown to buyers</text>
<line x1="430" y1="190" x2="602" y2="190" class="fx-line-blue" marker-end="url(#nft-markets-ah)"/><text x="516" y="184" text-anchor="middle" class="fx-t-blue">④ fill(order, sig) + 0.005 ETH</text>
<path d="M605,206 h36 v16 h-33" fill="none" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="596" y="216" text-anchor="end" class="fx-t-sm">⑤ signer = Sam? unfilled?</text><text x="596" y="231" text-anchor="end" class="fx-t-sm">counter? in time?</text>
<line x1="602" y1="256" x2="433" y2="256" class="fx-line-ok" marker-end="url(#nft-markets-ah)"/><text x="516" y="250" text-anchor="middle" class="fx-t-ok">⑥ boat #1 → #417</text>
<line x1="602" y1="290" x2="83" y2="290" class="fx-line-ok" marker-end="url(#nft-markets-ah)"/><text x="340" y="284" text-anchor="middle" class="fx-t-ok">⑦ 0.0047 → Sam · 0.00005 → market · 0.00025 → DAO</text>
</svg>
<figcaption>Figure 1 · One sale. Only ① and ④ are transactions; listing is free. The server can hide Sam's order but cannot change it: the price and every payee are inside the signed digest. Steps ⑤–⑦ happen in one transaction, so the boat never moves without the money.</figcaption>
</figure>

> [!REMI] Harbor's own market
> Remi runs an in-game market next to the big ones. It charges a 1% fee (illustrative) to the studio, and its listing screen pre-fills a 5% royalty line to the DAO treasury, the rate `royaltyInfo` reports. Sam lists boat #1, *Quiet Plover*, at 0.005 ETH; player #417 buys it. The demo at the end of this lesson signs that exact order with Sam's teaching key.

> [!THINK] Sam's listing is just a signed message on the market's server. What stops the server from selling Sam's boat for 0.0001 ETH to a friend?
> Predict before you open the answer.
> ---
> The signature. The price and every recipient are inside the digest Sam signed; change one and the signature recovers to some other address, so the contract rejects the fill. The server's real power is *censorship*: it can hide Sam's listing or show it late. It cannot rewrite it.

We'll take it in six parts:

- ① Signed orders, settled on chain
- ② Fees and royalties: who gets what
- ③ The royalty war
- ④ Liquidity: floor, bids and spread
- ⑤ Wash trading and reward programmes
- ⑥ Boom, bust and the state of play (September 2026)

## @mechanics

### ① Signed orders, settled on chain

OpenSea's **Seaport** protocol (announced May 20, 2022) defines the order most Ethereum NFT trading uses. Its fields read like a contract of sale: the **offerer**; the **offer** (what the offerer gives: here one ERC-721 token); the **consideration** (what must be paid, as a list of items each with its own **recipient**); a start and end time; a **salt** to make otherwise identical orders unique; a **counter** the offerer can bump to cancel every open order at once; plus a **zone** that may add checks and a **conduit** that holds the token approvals. Item types number the asset kinds: 0 is the chain's native coin, 2 an ERC-721, 3 an ERC-1155.

The demo uses a simplified order of the same shape (not Seaport's exact type string), signed with EIP-712 as in [[token-features]]:

```text
Order(address offerer,OfferItem[] offer,
  ConsiderationItem[] consideration,uint256 startTime,
  uint256 endTime,uint256 salt,uint256 counter)
ConsiderationItem(uint8 itemType,address token,
  uint256 identifier,uint256 amount,address recipient)
OfferItem(uint8 itemType,address token,uint256 identifier,
  uint256 amount)
```

The wallet hashes the order, the arrays of structs included, into one 32-byte digest:

$$
\text{digest} = \text{keccak256}\big(\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \,\|\, \text{hashStruct}(\text{order})\big)
$$

where the **domain separator** hashes the market's name, version, chain id (8453, Base) and contract address, so a signature for one market on one chain is useless on any other, and **hashStruct** hashes the type string above together with every field, each array hashed element by element.

> [!EXAMPLE] Sam's listing, byte for byte
> Offer: item type 2, the Harbor Boats contract on Base (in the demos, Remi's nonce-2 deployment `0x8a10…1E6C`, illustrative), id 1, amount 1. Consideration: 0.0047 ETH to Sam, 0.00005 ETH to the studio, 0.00025 ETH to the DAO. Valid 30 days from time 1,790,000,000; counter 0. The digest is `0xc3eca6c4…84341e2d`; Sam's signature starts `0x56eb70ed…` (r), then s, then v = 27 — 65 bytes, computed with Sam's teaching key (public, never fund it) and cross-checked against ethers v6. Change 0.0047 to anything else and the same 65 bytes recover to a different address.

On chain, a fill does five things in order: recover the signer from the digest and compare it with `offerer`; check that the order is not already filled or canceled and that its counter matches the offerer's current counter; check the time window; move the token; pay every consideration line. A simplified version:

```solidity
// fragment: the heart of a fill (simplified, Seaport-style)
function fill(Order calldata o, bytes calldata sig)
    external payable
{
    bytes32 digest = _hashTypedDataV4(_hashOrder(o));
    if (ECDSA.recover(digest, sig) != o.offerer)
        revert BadSignature();
    if (filled[digest]) revert AlreadyFilled();
    if (o.counter != counter[o.offerer]) revert Cancelled();
    if (block.timestamp < o.startTime || block.timestamp > o.endTime)
        revert Expired();
    if (msg.value != _total(o.consideration)) revert WrongPayment();
    filled[digest] = true; // effects before any external call
    IERC721(o.offer[0].token).transferFrom(
        o.offerer, msg.sender, o.offer[0].identifier);
    for (uint256 i; i < o.consideration.length; ++i) {
        (bool ok, ) = o.consideration[i].recipient.call{
            value: o.consideration[i].amount}("");
        if (!ok) revert PaymentFailed();
    }
}
```

The contract can call `transferFrom` on Sam's boat only because Sam once sent `setApprovalForAll(market, true)` ([[nft-standards]]). That single approval is the price of free listings: from then on, **any valid signature from Sam is enough to move any of Sam's boats through this market**.

> [!WARN] A “login” that lists your boat for nothing
> NFT drainers rarely hack contracts. They show a pop-up that looks like a harmless sign-in and is really an order: offer, all your boats; consideration, 0 ETH (or a line paying Mallory). Because you approved the market long ago, Mallory can fill it immediately. Before signing typed data, read the offer and the consideration list; a wallet that shows only a hex digest is asking you to sign blind ([[staying-safe]]).

Canceling costs gas: `cancel(order)` marks one order dead; bumping the counter kills every order signed with the old one. Moving the boat away also kills the listing in practice, because the transfer inside the fill would fail.

### ② Fees and royalties: who gets what

Every sale divides the price \(p\) among the seller, the market and — if the order includes it — the creator:

$$
s = p\,(1 - f_m - r\,\chi)
$$

where \(s\) is what the seller receives, \(f_m\) the market's fee rate, \(r\) the royalty rate (0.05 for Harbor Boats) and \(\chi\) is 1 if the royalty line is in the signed consideration and 0 if not.

> [!EXAMPLE] Boat #1 at 0.005 ETH
> With Harbor's illustrative 1% fee and the royalty included: \(s = 0.005 \times (1 - 0.01 - 0.05) = 0.0047\) ETH (about $12.69 at an illustrative $2,700 per ETH), 0.00005 ETH to the market, 0.00025 ETH to the DAO. Leave the royalty out and Sam receives 0.00495 ETH — 0.00025 ETH more, taken from the DAO.

For the DAO, royalties are a revenue stream only in aggregate:

$$
I = r \cdot c \cdot V
$$

where \(I\) is royalty income per period, \(V\) the secondary volume and \(c\) the share of that volume on which royalties are actually paid. If boats change hands 1,000 times a month at an average 0.005 ETH, \(V = 5\) ETH; with every sale paying, \(I = 0.05 \times 1 \times 5 = 0.25\) ETH a month, and with only 30% paying, 0.075 ETH. Remi's plan treats royalties as a bonus, never as the budget.

### ③ The royalty war

ERC-2981 standardizes the *question* (“what royalty does this token want?”) and says outright that paying “must be voluntary”: the token contract never sees the sale price, and a marketplace can fill any order the seller signs. Through 2021, the big marketplaces paid creator royalties by convention. As competition for traders grew in 2022–2023, several made royalties optional or minimal, and sellers, given the choice, mostly kept the money.

Creators answered with enforcement at the token level:

- **Operator filters.** The NFT contract refuses approvals and transfers through operators on a blocklist of markets that don't pay royalties. OpenSea promoted a shared registry for a time; the exact dates of its launch and retirement are not verified here.
- **ERC721-C** (Limit Break; a design, not an EIP). Every transfer asks a **transfer validator** contract whether the caller is allowed. Collections can whitelist only royalty-paying exchanges.

Both sides have strong arguments. **For enforcement:** creators fund the art and the game; a royalty is their business model; a convention that the richest players can ignore is not a rule. **Against:** an NFT whose transfers need a gatekeeper's permission is less owned — it breaks wallets, lending protocols and peer-to-peer transfers, and it hands a validator (and whoever controls it) power over every holder. A sale can also be disguised: Sam can take payment off-market and send the boat with a plain transfer, which no contract can tell apart from a gift.

Harbor's choice: a plain ERC-721 with ERC-2981, no transfer restrictions, a royalty-honouring in-game market, and the question handed to the DAO once it exists ([[daos]]). **Code decides what is possible; norms and markets decide what is paid.**

### ④ Liquidity: floor, bids and spread

A marketplace shows two sides. **Asks** are signed listings; the lowest is the **floor price**. **Bids** are signed offers to buy — often **collection offers** that accept *any* token of the collection, or any token whose id is in a set. Seaport expresses such sets as “criteria” items: a Merkle root over acceptable token ids, filled with a proof, the same tool as the allowlist in [[build-nft]]. Two numbers describe how easy it is to trade:

$$
\text{spread} = \frac{P_{\text{ask}} - P_{\text{bid}}}{P_{\text{ask}}}
$$

where \(P_{\text{ask}}\) is the floor and \(P_{\text{bid}}\) the best bid. In the demo's simulated book the floor is 0.0042 ETH and the best collection offer 0.0038 ETH: \((0.0042 - 0.0038)/0.0042 = 9.5\%\). Someone who must sell three boats *now* gets the top three bids, \(0.0038 + 0.0036 + 0.0035 = 0.0109\) ETH — not \(3 \times 0.0042 = 0.0126\).

Three cautions follow. The floor is set by the single cheapest listing, so one seller can move it, and valuing a whole collection at \(5{,}000 \times\) floor assumes buyers exist for all 5,000. NFTs are thin markets: a boat may take days to sell at any price. And “floor went up” can be manufactured by buying the few cheapest listings — which is where wash trading begins.

### ⑤ Wash trading and reward programmes

**Wash trading** is trading with yourself: two wallets you control pass the same boat back and forth. It creates volume and “recent sales” at prices you choose. Why pay fees to do that? Because something pays more than the fees: a marketplace token rewarding volume, an airdrop measured in activity, or a buyer fooled by a fake price history. Per unit of volume washed, the trader earns

$$
\pi = \rho - f_m - r\,\chi
$$

where \(\rho\) is the reward per unit of volume, \(f_m\) the fee and \(r\chi\) the royalty if enforced (gas on an L2 is negligible at this scale). With a reward worth 2% of volume, a 0.5% fee and optional royalties, \(\pi = +1.5\%\): every ETH washed earns 0.015 ETH, and the strategy scales until the program runs dry. Enforce a 5% royalty and \(\pi = 2\% - 0.5\% - 5\% = -3.5\%\). Marketplaces that paid token rewards for volume, and later for listing and bidding activity (Blur grew this way), invited exactly this arithmetic.

Detection is heuristic. Common signals: the same token returning to a wallet that sold it within days; buyer and seller funded from the same source; prices far from the floor; round sums at regular intervals. None is proof — friends do buy back, whales do pay up — so trackers disagree. Chainalysis counted at least $44.2B sent to NFT contracts in 2021 *including* wash trading; trackers that filter it report far less. Try the heuristics and the arithmetic:

::demo[nft-markets-wash]

### ⑥ Boom, bust and the state of play (September 2026)

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="NFT market capitalization from early 2022 to September 2026">
<line x1="60" y1="200" x2="620" y2="200" class="fx-axis"/><line x1="60" y1="20" x2="60" y2="200" class="fx-axis"/>
<text x="52" y="204" text-anchor="end" class="fx-t-sm">$0</text><text x="52" y="154" text-anchor="end" class="fx-t-sm">$5B</text><text x="52" y="104" text-anchor="end" class="fx-t-sm">$10B</text><text x="52" y="54" text-anchor="end" class="fx-t-sm">$15B</text>
<line x1="60" y1="150" x2="620" y2="150" class="fx-grid"/><line x1="60" y1="100" x2="620" y2="100" class="fx-grid"/><line x1="60" y1="50" x2="620" y2="50" class="fx-grid"/>
<rect x="95" y="30" width="80" height="170" class="fx-fill-orange"/><text x="135" y="24" text-anchor="middle" class="fx-t-b">~$17B</text><text x="135" y="220" text-anchor="middle" class="fx-t-sm">early 2022</text>
<rect x="235" y="140" width="80" height="60" class="fx-fill-muted"/><text x="275" y="134" text-anchor="middle" class="fx-t-b">$6B</text><text x="275" y="220" text-anchor="middle" class="fx-t-sm">July 2025</text>
<rect x="375" y="172" width="80" height="28" class="fx-fill-muted"/><text x="415" y="166" text-anchor="middle" class="fx-t-b">$2.8B</text><text x="415" y="220" text-anchor="middle" class="fx-t-sm">January 2026</text>
<rect x="515" y="179.5" width="80" height="20.5" class="fx-fill-red"/><text x="555" y="173" text-anchor="middle" class="fx-t-b">$2.05B</text><text x="555" y="220" text-anchor="middle" class="fx-t-sm">Sept 27, 2026</text>
<text x="340" y="242" text-anchor="middle" class="fx-t-sm">total NFT market capitalization (CoinGecko and press reports; dates are the data points, not a continuous series)</text>
</svg>
<figcaption>Figure 2 · The bust in four data points: about 88% below the early-2022 peak by September 2026. CryptoPunks alone were about $912M of the $2.05B.</figcaption>
</figure>

The 2021 boom rode new money, celebrity collections and royalties that looked like a creator's pension. Bored Ape Yacht Club launched on April 30, 2021; its holders were airdropped ApeCoin in March 2022, and its floor reportedly peaked near 128 ETH that May. Then prices, volumes and reward programmes unwound together, and the marketplaces with them.

> [!FACT] NFT markets, as of September 2026
> - **Size.** Total NFT market cap about **$2.05B** on September 27, 2026 (CoinGecko), with CryptoPunks about $912M (≈ 45%), BAYC $173M and Pudgy Penguins $79M. Weekly sales ran $37.5M–$95.5M in August–September 2026 (CryptoSlam, wash trades excluded); the week to September 26 was $55.5M, of which Ethereum $30.3M, Polygon $7.4M and Bitcoin $5.1M. In Q2 2025 volume fell 45% to $867M while the number of sales rose 78% — cheaper NFTs, more of them.
> - **Venues.** OpenSea handled about 78% of Ethereum marketplace volume month-to-date in September 2026 (about $39.7M against Blur's $11.0M), reversing Blur's ~76% share of December 2023. OpenSea's SEC investigation (Wells notice August 2024) was closed in February 2025; its SEA token, announced in February 2025, was delayed in March 2026 and had not launched as of September 2026; in October 2025 over 90% of its $2.6B volume was fungible-token trading, and it added Solana NFTs on August 31, 2026. Magic Eden dropped Bitcoin and Ethereum in late March 2026 to focus on Solana.
> - **Closures.** X2Y2 (April 30, 2025), Kraken's NFT market (February 2025), Christie's digital-art department (September 2025), DappRadar (November 17, 2025), Nifty Gateway (February 23, 2026); Binance ended exchange NFT support (withdrawals by July 3, 2026).
> - **Law.** The SEC's March 2026 interpretive release lists digital collectibles as one of five categories of crypto asset and says most crypto assets are not themselves securities; selling NFTs with promises of profit from the issuer's work can still create an investment contract ([[securities-law]]). Not legal advice.

The honest summary: trading NFTs as speculative collectibles was a bubble, and most of it is gone. What survived is smaller and steadier — a few blue-chip collections, cheap mass-market items, and NFTs used as records for things other software relies on, which is the next lesson.

## @analogy
A signed listing works like a notarised sale order pinned to a public noticeboard. Sam writes: “Boat #1 goes to whoever brings 0.0047 ETH for me, 0.00005 ETH for the harbour office and 0.00025 ETH for the boat-builders' guild, before the end of the month,” and signs it. Anyone may take the note and the money to the harbour registrar. The registrar checks the signature against Sam's, checks that the note has not been used or withdrawn, counts the coins into the three purses written on it, and rewrites the registry page — all at the same desk, in one go.

The guild's share is paid only because Sam wrote that line. The registrar pays whatever the note says; it has no rule about guilds. That is the royalty war: some guilds petitioned the registrar to refuse notes without their line (ERC721-C), and critics answered that a registrar who vets every handover is running a licensed trade, not a free market.

The analogy breaks in useful places. A notary checks identity; the contract checks only that the signature came from Sam's key, so a phishing page that gets Sam to sign a note for zero has Sam's full authority. A paper note can't be copied perfectly and reused; a signed order can be replayed anywhere it is valid, which is why orders carry a counter, a status entry and a domain naming one market on one chain. And a noticeboard can't show fake sales — a blockchain can: two wallets owned by one person can trade the same boat all week, and every trade is perfectly real.

## @misconceptions
- **“Listing an NFT costs gas.”** — Listing is a signature. The one-time approval of the market costs gas, and so do canceling and buying.
- **“The marketplace holds my NFT while it's listed.”** — It stays in your wallet. The market holds an approval, which is why a malicious signature can move it.
- **“ERC-2981 forces buyers to pay royalties.”** — It only reports a rate. Payment happens only if the signed order includes it; enforcement needs transfer restrictions such as ERC721-C, with their own costs.
- **“The floor price is what the collection is worth.”** — The floor is the single cheapest listing in a thin market. Selling many boats at once meets the bids, not the floor.
- **“High volume means real demand.”** — Volume can be manufactured by trading with yourself, especially when a reward program pays per unit of volume.
- **“NFTs died in 2022.”** — Market capitalization fell about 88%, but tens of millions of dollars still trade each week, and NFTs as records (names, positions, identities) kept growing.

## @takeaways
- Marketplaces use signed off-chain orders settled on chain: listing is free, a fill checks the signer, status, counter and time, then moves the token and pays every consideration line atomically.
- The seller receives \(p(1 - f_m - r\chi)\); the royalty is paid only if the signed order includes it.
- ERC-2981 reports royalties; enforcement (operator filters, ERC721-C) restricts transfers and trades ownership for creator income.
- Floor, best bid and spread describe liquidity; NFT markets are thin, and the floor is easy to move.
- Wash trading pays whenever rewards per unit of volume exceed fees and royalties: \(\pi = \rho - f_m - r\chi\).
- NFT market cap fell from about $17B (early 2022) to about $2.05B (September 2026); many venues closed, and what remains is smaller and more utility-driven.

## @quiz
1. Mallory intercepts Sam's signed listing for 0.005 ETH and submits it with the price changed to 0.0001 ETH. What happens?
   - [ ] The sale goes through at 0.0001 ETH, because the signature is Sam's
   - [x] The fill reverts: the edited order hashes to a different digest, and the signature recovers to some other address
   - [ ] The contract asks Sam to confirm the new price
   - [ ] The sale goes through at 0.005 ETH, the original price
   > The price is part of the signed digest. A different order gives a different digest; recovering Sam's signature against it yields an unrelated address, which fails the `offerer` check.
2. Sam signs a listing for boat #1 at 0.005 ETH with a 1% market fee and the 5% royalty line included. How much does Sam receive?
   - [ ] 0.005 ETH
   - [ ] 0.00495 ETH
   - [x] 0.0047 ETH
   - [ ] 0.00475 ETH
   > \(0.005 \times (1 - 0.01 - 0.05) = 0.0047\). Without the royalty line Sam would receive 0.00495; 0.00475 would be the royalty alone deducted.
3. Why are ERC-2981 royalties described as voluntary?
   - [x] The token contract only reports a rate; whether it is paid depends on the order the seller signs and the market that fills it
   - [ ] Because EIP-2981 was never finalized
   - [ ] Because royalties are paid in a separate token
   - [ ] Because only the first sale pays royalties
   > ERC-2981 is Final, but it standardizes information, not payment. The NFT contract never sees the price; the market contract pays whatever consideration the seller signed.
4. The best listing for Harbor Boats is 0.0042 ETH and the best collection offer 0.0038 ETH. What is the spread?
   - [ ] 0.4%
   - [x] About 9.5%
   - [ ] About 10.5%
   - [ ] 38%
   > \((0.0042 - 0.0038)/0.0042 = 0.0952\). Dividing by the bid instead gives 10.5%; the convention here divides by the ask.
5. A marketplace pays rewards worth 2% of trading volume, charges a 0.5% fee, and royalties are optional. What does a wash trader earn per ETH washed?
   - [ ] Nothing: fees always exceed rewards
   - [ ] 2% of volume
   - [x] About 1.5% of volume
   - [ ] −3.5% of volume
   > \(\pi = \rho - f_m - r\chi = 2\% - 0.5\% - 0 = 1.5\%\). With an enforced 5% royalty it would be −3.5%, which is why enforcement also deters wash trading.
6. Sam once approved a marketplace with `setApprovalForAll`. What is the main risk that follows?
   - [ ] The marketplace can list Sam's boats without Sam's signature
   - [x] Any valid order signature Sam can be tricked into producing lets that market move Sam's boats
   - [ ] Sam's boats can no longer be transferred elsewhere
   - [ ] The approval expires and must be renewed every month
   > The approval turns every signature into a possible transfer. Drainers exploit it with pop-ups that look like logins but are zero-price orders. The market still needs Sam's signature, and Sam can transfer elsewhere freely.

## @further
- [Seaport protocol (OpenSea, GitHub)](https://github.com/ProjectOpenSea/seaport) — the order structure, criteria items and conduits behind most Ethereum NFT trading.
- [EIP-712: Typed structured data hashing and signing](https://eips.ethereum.org/EIPS/eip-712) — how orders, domains and struct arrays are hashed and signed.
- [ERC-2981: NFT Royalty Standard](https://eips.ethereum.org/EIPS/eip-2981) — the royalty report and its “voluntary” clause.
- [CoinGecko NFT market data](https://www.coingecko.com/en/nft) — market caps by collection, the source of the 2026 figures.
- [SEC interpretive release on crypto assets (March 2026)](https://www.sec.gov/newsroom/press-releases/2026-30-sec-clarifies-application-federal-securities-laws-crypto-assets) — the five categories, including digital collectibles.
- [Wash trade (Wikipedia)](https://en.wikipedia.org/wiki/Wash_trade) — the practice in traditional markets and why regulators ban it there.

## @next
Art and speculation were the first use of NFTs, and the loudest. Underneath, the same standards quietly became records for things that *do* something: game items, tickets, names like `remi.harbor.eth`, badges nobody can sell, even accounts owned by a token. Which of those held up in 2026, and which shut down? [[nft-beyond-art]].
