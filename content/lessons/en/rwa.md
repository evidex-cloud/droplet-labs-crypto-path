---
id: rwa
prereqs: stablecoins, erc20, oracles, lending
demo: rwa
---

# Real-World Assets: Tokenized Treasuries & Stocks

## @hook
Harbor's treasury holds 100,000 USDC it will not need for a year. As USDC it earns nothing — the issuer keeps the Treasury-bill interest. As shares of a tokenized Treasury fund it would earn about $3,600 a year. The catch: that token is only as good as the fund, the custodian and the register behind it, and all three live off chain.

## @bridge
[[stablecoins]] showed a token backed by Treasury bills that passes none of their interest to its holders; [[lending]] and [[oracles]] showed how DeFi values collateral with a price feed; [[defi-attacks]] showed what happens when that price can be bent. This lesson follows the same machinery to assets that live off chain — Treasury funds, stocks, private credit and gold wrapped as tokens. It builds Idea ④ — incentives: who earns the yield, and who can freeze, gate or redeem — and Idea ③ — ownership: a token is a claim, and a legal structure, a custodian and a register decide what it is worth.

## @intuition
Picture two tokens in Harbor's treasury Safe.

The first is **USDC**. Each one is worth $1 and can be redeemed at Circle, which holds reserves mostly in short-term Treasuries and overnight repo. Circle earns the interest on those reserves — it reported a 3.5% reserve return in the second quarter of 2026 — and the holder earns nothing: the US GENIUS Act (signed July 2025, in force by January 2027 at the latest) bars stablecoin issuers from paying interest or yield. On 100,000 USDC, roughly \(100{,}000 \times 3.5\% = \$3{,}500\) a year of interest goes to the issuer (before its distribution costs), not to Harbor.

The second is a share of a **tokenized money-market fund**. The fund holds the same kind of Treasury bills, but it passes their interest to whoever holds the token, minus a fee. So why doesn't everybody hold the second one? Because it is a **security**. To buy it Harbor must pass a know-your-customer check and meet a minimum (Circle's USYC asks $100,000); the token can only move between approved wallets; redemptions go through the issuer on business days; and its price — the **net asset value (NAV)** — is published by a fund administrator, typically once a day.

**Tokenizing** an asset means issuing a token that represents a legal claim on something held elsewhere. The chain records who holds the claims. Everything that makes the claim valuable sits off chain:

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="The tokenized-fund stack: off-chain assets, custodian, legal wrapper, register and administrator; on-chain token, wallets, NAV oracle and DeFi">
<defs><marker id="rwa-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="30" width="290" height="274" rx="10" class="fx-area-bad fx-dash"/><text x="24" y="22" class="fx-t-bad">off chain — you trust it</text>
<rect x="376" y="30" width="290" height="274" rx="10" class="fx-area-hl"/><text x="384" y="22" class="fx-t-hl">on chain — you can verify it</text>
<rect x="36" y="46" width="250" height="36" rx="8" class="fx-box"/><text x="161" y="69" text-anchor="middle" class="fx-t-b">assets: T-bills, repo, cash</text>
<rect x="36" y="100" width="250" height="36" rx="8" class="fx-box"/><text x="161" y="123" text-anchor="middle" class="fx-t-b">custodian holds them</text>
<rect x="36" y="154" width="250" height="36" rx="8" class="fx-gold"/><text x="161" y="177" text-anchor="middle" class="fx-t-b">fund / SPV: the legal claim</text>
<rect x="36" y="208" width="250" height="36" rx="8" class="fx-box"/><text x="161" y="231" text-anchor="middle" class="fx-t-b">transfer agent: the register</text>
<rect x="36" y="262" width="250" height="36" rx="8" class="fx-box2"/><text x="161" y="285" text-anchor="middle" class="fx-t-b">administrator: daily NAV</text>
<rect x="396" y="100" width="250" height="36" rx="8" class="fx-box"/><text x="521" y="123" text-anchor="middle" class="fx-t-b">DeFi: collateral, pools</text>
<rect x="396" y="154" width="250" height="36" rx="8" class="fx-hl"/><text x="521" y="177" text-anchor="middle" class="fx-t-b">token contract + allow-list</text>
<rect x="396" y="208" width="250" height="36" rx="8" class="fx-box"/><text x="521" y="231" text-anchor="middle" class="fx-t-b">eligible wallets (KYC)</text>
<rect x="396" y="262" width="250" height="36" rx="8" class="fx-box2"/><text x="521" y="285" text-anchor="middle" class="fx-t-b">NAV oracle</text>
<line x1="161" y1="82" x2="161" y2="98" class="fx-line" marker-end="url(#rwa-ah)"/><line x1="161" y1="136" x2="161" y2="152" class="fx-line" marker-end="url(#rwa-ah)"/>
<line x1="286" y1="172" x2="393" y2="172" class="fx-line-hl" marker-end="url(#rwa-ah)"/><text x="340" y="165" text-anchor="middle" class="fx-t-sm">mint / redeem</text>
<line x1="286" y1="226" x2="393" y2="226" class="fx-line fx-dash" marker-end="url(#rwa-ah)"/><text x="340" y="219" text-anchor="middle" class="fx-t-sm">who holds</text>
<line x1="286" y1="280" x2="393" y2="280" class="fx-line" marker-end="url(#rwa-ah)"/><text x="340" y="273" text-anchor="middle" class="fx-t-sm">publishes NAV</text>
<line x1="521" y1="154" x2="521" y2="138" class="fx-line" marker-end="url(#rwa-ah)"/><line x1="521" y1="190" x2="521" y2="206" class="fx-line" marker-end="url(#rwa-ah)"/>
</svg>
<figcaption>Figure 1 · The tokenized-fund stack. The blue area is code you can read and verify; the red dashed area — the assets, the custodian, the legal claim, the official register and the NAV — you have to trust. A token is only as good as the weakest box inside the red frame.</figcaption>
</figure>

> [!REMI] Parking the treasury's idle dollars
> Harbor's treasury Safe (the multisig from [[custody]]) has 100,000 USDC it will not touch for a year. At an illustrative net yield of 3.6% (3.8% gross minus a 0.20% fee; for scale, Circle reported a 3.5% return on its Treasury-heavy USDC reserves in the second quarter of 2026), a tokenized T-bill fund would earn \(100{,}000 \times 0.036 / 365 = \$9.86\) a day, about $3,600 a year ($3,665 if the daily accrual compounds). Before signing, Remi writes down four questions: Is the treasury an eligible investor — does it even have a legal identity to pass KYC with? What are the redemption terms? Which chains does the token live on? Who can freeze it, and when?

> [!THINK] USDC and a tokenized T-bill fund hold much the same assets. Why does one trade at exactly $1 and pay nothing, while the other pays about 3.6% and is harder to use?
> Predict before you open the answer.
> ---
> Law and structure, not the assets. A payment stablecoin is legally barred from paying interest, which keeps it simple, transferable to anyone and usable everywhere. The moment a token pays its holders the yield of a pool of assets, it is a share in an investment fund: a security, with eligibility checks, transfer restrictions and a regulated redemption process. **Same T-bills, different legal wrapper, different rights.**

We'll take it in six parts:

- ① The stack: legal wrapper, custodian, register, token, NAV
- ② Tokenized Treasuries and money-market funds
- ③ Permissioned tokens: why a security can't be a plain ERC-20
- ④ Tokenized stocks and the SEC's innovation exemption
- ⑤ Credit, gold, and why the trackers disagree
- ⑥ Risks and state of play (September 2026)

## @mechanics

### ① The stack: legal wrapper, custodian, register, token, NAV

A tokenized fund is a chain of specialists. BlackRock's BUIDL, the best-known example, shows the roles:

| Layer | Job | In BUIDL (as of September 2026) |
|---|---|---|
| Assets | what the claim is ultimately on | short-term US Treasuries, repo, cash |
| Fund (legal wrapper) | issues shares, owns the assets | a fund managed by BlackRock |
| Custodian | safekeeps the assets | BNY |
| Tokenization and transfer agent | onboards investors, mints and burns tokens, keeps the register | Securitize |
| Token | an ERC-20-compatible share with transfer restrictions | about $2.29B across 8 chains |
| Liquidity | a way out faster than a fund redemption | a USDC liquidity facility from Circle |

The legal question under all of it is: **which record wins?** If the token balances and the transfer agent's books disagree, the fund's documents decide which is the official register. Some funds treat the chain as the register itself — for Franklin Templeton's BENJI, one token is one share of a US-registered money-market fund — while others treat the chain as a mirror of an off-chain book. That single clause decides whether a hacked or lost token can be re-issued, and whether a court order can move it.

The token's value comes from the fund's **net asset value per share**:

$$
\text{NAV}_t = \frac{A_t - L_t}{S_t}
$$

where \(A_t\) is the value of the fund's assets, \(L_t\) its liabilities (accrued fees, redemptions payable) and \(S_t\) the number of shares — here, tokens — outstanding. A fund holding $250,000,000 of bills with $50,000 of accrued fees and 248,000,000 tokens outstanding has \(\text{NAV} = (250{,}000{,}000 - 50{,}000)/248{,}000{,}000 = \$1.0079\) per token. The chain does not compute this number; an administrator does, and an oracle carries it on chain.

### ② Tokenized Treasuries and money-market funds

Two share designs dominate. In the **money-market convention**, each token stays at $1.00 and the fund pays its income as additional tokens (for BENJI, one token is one share of a fund that seeks a stable $1 value). In the **accumulating** design, the token count stays fixed and the NAV rises. Either way, the holder earns the net yield:

$$
y_{\text{net}} = y_{\text{gross}} - e, \qquad \text{NAV}_{t+d} = \text{NAV}_t\left(1 + \frac{y_{\text{net}}}{365}\right)^{d}
$$

where \(y_{\text{gross}}\) is what the bills earn, \(e\) the fund's annual expense ratio, and \(d\) the number of days of accrual.

> [!EXAMPLE] Ninety days in an accumulating T-bill token
> Gross 3.8%, fee 0.20%, so \(y_{\text{net}} = 3.6\%\). A token bought at \(\text{NAV} = \$1.0000\) is worth \(\left(1 + 0.036/365\right)^{90} = 1.008916\) after 90 days. Harbor's 100,000 tokens gain \(\$891.58\). Held as USDC over the same days, they would gain nothing — while the issuer earns about \(100{,}000 \times 3.5\% \times 90/365 = \$863\) on the reserves behind them.

That gap is the whole business case. Stablecoin holders give up the yield in exchange for a token anyone can hold and move; fund-token holders keep the yield in exchange for eligibility rules. As of September 2026:

- **Tokenized US Treasury debt** totaled about $15.4B (The Block, September 26, 2026).
- **Circle's USYC** was about $2.4B (CoinGecko), at or above **BUIDL**'s about $2.29B. USYC started in January 2023, has a $100,000 minimum, is overseen by the Bermuda Monetary Authority, and is accepted as margin collateral on exchanges including Binance.
- **Franklin's BENJI** launched on Stellar in April 2021 as the first US-registered money-market fund on a public chain and has since added Polygon, Arbitrum, Avalanche, Ethereum, Aptos, Base, Solana and BNB Chain.
- **Ondo** reported $2.28B in USDY and $319.8M in OUSG.
- In Europe, BlackRock launched 12 tokenized share classes across six UCITS money-market funds (about $311B in assets) through JPMorgan's Kinexys in August 2026.

These tokens increasingly work as **collateral**: BUIDL backs most of Ethena's USDtb and Sui's USDi, and Aave Horizon (August 2025) is a permissioned market where tokenized Treasury and credit funds from Superstate and Centrifuge are collateral while anyone can supply USDC, RLUSD or GHO to lend.

### ③ Permissioned tokens: why a security can't be a plain ERC-20

A plain ERC-20 ([[erc20]]) lets anyone send to anyone. Securities law and fund rules need the opposite: the issuer must know every holder, check eligibility (accredited or qualified investors, allowed countries, holder caps, lock-ups), obey court orders and sanctions, and let an investor who lost a key recover the shares. **ERC-3643** (nicknamed T-REX) is the most widely used open standard for this. It keeps the ERC-20 interface — wallets can still show and send the token — but every transfer asks two outside contracts first:

- an **identity registry** mapping each address to an on-chain identity with verified claims (for example “KYC passed”, “accredited”, a country code), signed by **trusted issuers** the token accepts;
- a **compliance** contract holding rule modules (country lists, maximum holders, per-investor caps, time locks) that can be swapped when the rules change, without touching the token.

```solidity
// fragment — the checks an ERC-3643 transfer runs (simplified)
function transfer(address to, uint256 amount)
    public override returns (bool)
{
    if (paused()) revert TokenPaused();
    if (isFrozen(msg.sender) || isFrozen(to)) revert Frozen();
    if (!identityRegistry.isVerified(to)) revert NotVerified();
    if (!compliance.canTransfer(msg.sender, to, amount))
        revert ComplianceFailure();
    _transfer(msg.sender, to, amount);
    compliance.transferred(msg.sender, to, amount);
    return true;
}
```

The issuer's **agent** also gets powers a normal token never has: `forcedTransfer` (execute a court order), freezing an address or part of a balance, `pause`, and recovery of a lost wallet's balance to a new wallet of the same verified identity. These are features for a regulated register and risks for a holder: **someone else can move your tokens**. Try a few transfers:

::demo[rwa-transfer]

The cost is composability. A permissioned token cannot sit in an ordinary AMM pool, because the pool itself — and everyone who trades with it — would have to be an approved holder. That is why the DeFi versions of RWAs are *permissioned* versions of DeFi: Aave Horizon's gated market, and the “permissioned AMMs” the SEC's 2026 exemption allows. Not every RWA token is permissioned: tokenized gold such as PAXG and XAUT trades as an ordinary ERC-20 (the issuer can still freeze addresses), with identity checks applied when you redeem for metal. The sister course RWA Path covers ERC-3643's identity system in depth.

> [!WARN] “Tokenized” does not mean “decentralized”
> A permissioned T-bill token has an issuer who can freeze it, a transfer agent who can re-issue it, a custodian who holds what backs it, and a court whose order overrides the chain. That is exactly why institutions accept it — and exactly what you give up compared with ETH or an open stablecoin. Read the fund documents, not the token contract, to learn what you own.

### ④ Tokenized stocks and the SEC's innovation exemption

“Tokenized Apple” can mean three very different things:

| Structure | What the holder owns | Examples (September 2026) |
|---|---|---|
| Issuer-sponsored shares | the company's real shares, recorded on chain | Superstate's Opening Bell (Galaxy GLXY, Forward Industries FWDI); Figure's on-chain share class (February 2026), though 99.9% of trading is still in its listed shares |
| Custodial 1:1 tracker | a token backed one-to-one by shares a custodian holds; rights vary | xStocks by Backed — about 1,100 stocks and ETFs on 10 chains, not offered in the US, UK, Canada or Australia; Kraken agreed to buy Backed in December 2025. Coinbase's tokens promise 1:1 redemption and dividends, with voting “coming soon” |
| Derivative or debt note | a contract that tracks the price, not the share | Robinhood's EU stock tokens (June 30, 2025, on Arbitrum), issued as debt instruments of a subsidiary; OpenAI disavowed the “OpenAI” tokens, and in September 2026 Robinhood promised in-kind redemption and voting after criticism |

Measured size depends on who counts: CoinGecko's tokenized-stock category was $2.27B on September 27, 2026, while The Block's dashboard showed $40.9B for “stocks”, $39.2B of it attributed to xStocks — two figures that cannot both describe the same thing. Ondo reported $1.21B across 450+ tokenized stocks with about 229,300 holders.

US market structure moved in 2026. The SEC approved Nasdaq's tokenized-securities rule on March 19, 2026; DTC began limited live trades in a tokenization pilot on July 15, 2026. Then, on **September 17, 2026**, the SEC issued its **innovation exemption** (Release 2026-90):

- “Tokenized Securities Venues” may trade tokenized NMS stocks — including through **permissioned AMM pools** — without registering as exchanges, and liquidity providers get conditional relief from dealer registration;
- tokens must carry **the same rights as the underlying shares** (no synthetics), issuers can object, and the contracts must be public and auditable on public permissionless chains;
- trading halts when the primary market halts, symbols and volumes are capped, access is permissioned, and the relief **expires after five years**.

Commissioner Peirce called it “limited” and “time-limited”. It is a sandbox with walls, not an open door — and it is newer than the sister course RWA Path, whose lessons still describe the exemption as not adopted. The broader securities questions are for [[securities-law]].

### ⑤ Credit, gold, and why the trackers disagree

Beyond Treasuries and stocks: **private credit** (Maple reported $4.76B under management and $25.71B of loans originated since 2019), **home-equity loans** recorded on Figure's Provenance chain (about $23–25B, depending on the tracker), and **gold** (a $5.05B category, of which Tether's XAUT is $2.67B and Paxos's PAXG $1.86B — together about 90%).

Ask “how big is the tokenized-asset market?” and three reputable trackers give three answers in the same week:

| Tracker (late Sept 2026) | Headline | What it counts |
|---|---|---|
| RWA.xyz | about $38B | distributed assets only; stablecoins excluded; more than half tokenized money-market funds |
| CoinGecko “RWA” category | $52.8B | asset tokens (Figure's HELOC token $24.6B, USYC, BUIDL) mixed with RWA-themed governance tokens (LINK alone $10.7B) |
| The Block dashboard | about $119.4B | includes represented assets (Provenance $23.3B) and a $39.2B xStocks figure |

The key distinction comes from RWA.xyz's methodology. A **distributed** asset can be moved to wallets outside the issuing platform and transferred between them; a **represented** asset cannot leave the issuing platform — the chain is mainly the platform's record-keeping. Both use a blockchain; only one is a token you can take elsewhere.

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Distributed assets can leave the issuer's platform; represented assets stay inside it">
<defs><marker id="rwa-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="20" text-anchor="middle" class="fx-t-b">Distributed</text>
<text x="510" y="20" text-anchor="middle" class="fx-t-b">Represented</text>
<line x1="340" y1="8" x2="340" y2="212" class="fx-line-muted fx-dash"/>
<rect x="30" y="34" width="140" height="70" rx="10" class="fx-hl"/><text x="100" y="64" text-anchor="middle" class="fx-t-b">issuer</text><text x="100" y="82" text-anchor="middle" class="fx-t-sm">mints the token</text>
<rect x="200" y="34" width="120" height="30" rx="8" class="fx-box"/><text x="260" y="54" text-anchor="middle" class="fx-t">your wallet</text>
<rect x="200" y="84" width="120" height="30" rx="8" class="fx-box"/><text x="260" y="104" text-anchor="middle" class="fx-t">another wallet</text>
<rect x="200" y="134" width="120" height="30" rx="8" class="fx-box"/><text x="260" y="154" text-anchor="middle" class="fx-t">a DeFi market</text>
<line x1="170" y1="56" x2="197" y2="50" class="fx-line-ok" marker-end="url(#rwa-ah2)"/><line x1="170" y1="80" x2="197" y2="98" class="fx-line-ok" marker-end="url(#rwa-ah2)"/><line x1="150" y1="104" x2="210" y2="132" class="fx-line-ok" marker-end="url(#rwa-ah2)"/>
<text x="175" y="192" text-anchor="middle" class="fx-t-ok">the token can leave the platform</text>
<rect x="380" y="34" width="260" height="130" rx="10" class="fx-box2"/><text x="510" y="56" text-anchor="middle" class="fx-t-b">issuer's platform</text>
<rect x="400" y="68" width="220" height="24" rx="6" class="fx-box"/><text x="510" y="85" text-anchor="middle" class="fx-t-sm">holder A · 1,200 units · on-chain record</text>
<rect x="400" y="98" width="220" height="24" rx="6" class="fx-box"/><text x="510" y="115" text-anchor="middle" class="fx-t-sm">holder B · 800 units · on-chain record</text>
<rect x="400" y="128" width="220" height="24" rx="6" class="fx-box"/><text x="510" y="145" text-anchor="middle" class="fx-t-sm">transfers only inside the platform</text>
<text x="510" y="192" text-anchor="middle" class="fx-t-bad">nothing can be withdrawn to a wallet</text>
</svg>
<figcaption>Figure 2 · Distributed versus represented. Both use a chain; only the left one produces a token you can hold, move or post as collateral elsewhere. Headline figures that mix the two are why “the RWA market” ranges from $38B to $119B.</figcaption>
</figure>

Toggle what a tracker counts and watch the headline move:

::demo[rwa-trackers]

### ⑥ Risks and state of play (September 2026)

The risks of an RWA token sit mostly outside the contract:

- **Legal claim.** What exactly do you own: a fund share, a debt note of a subsidiary, a claim on a special-purpose vehicle? Is it protected if the issuer goes bankrupt? Under which country's law?
- **Redemption and liquidity.** Primary redemption is open only to eligible holders, on business days, before a cut-off. Secondary markets are thin: in March 2025 BUIDL, then $1.7B, had only 62 wallets.
- **The NAV oracle.** NAV is struck once per business day, but chains trade around the clock: over a weekend the on-chain price is two or three days stale. Any lending market using the token as collateral needs staleness checks — the lesson of [[defi-attacks]] applies to off-chain prices too, and [[chainlink]] covers NAV and proof-of-reserve feeds.
- **Issuer powers.** Freeze, forced transfer, pause and re-issue are there by design.
- **Chains and bridges.** A fund on eight chains depends on how its supply moves between them — the issuer's own mint and burn, or a bridge ([[bridges]]).

When redemptions stop — a gate, a frozen issuer, a legal dispute — the token's secondary price detaches from NAV. A buyer who must wait \(T\) days prices it as

$$
P = \text{NAV} \cdot \frac{\left(1 + y_{\text{net}}\,\tfrac{T}{365}\right)\big(1 - q\,(1 - R)\big)}{1 + r\,\tfrac{T}{365}}
$$

where \(y_{\text{net}}\) is what the fund keeps earning meanwhile, \(r\) the buyer's required annual return for tying up money in an uncertain claim, \(q\) the probability that something goes wrong, and \(R\) the fraction recovered if it does.

> [!EXAMPLE] A 30-day gate
> \(\text{NAV} = \$1.00\), \(y_{\text{net}} = 3.6\%\), \(T = 30\) days, \(r = 15\%\): \(P = 1.002959 / 1.012329 = \$0.9907\), a 0.93% discount. If buyers also see a 2% chance of losing half (\(q = 0.02\), \(R = 0.5\)), \(P = \$0.9808\), a 1.92% discount. A 90-day gate with \(q = 0\) gives \(\$0.9729\). **A gate turns a $1 token into a bond with credit risk**, priced by whoever still has cash.

> [!FACT] State of play, as of September 2026
> - Tokenized RWAs (stablecoins excluded) were about **$38B** per RWA.xyz, after growing more than 200% in the year to August 2026; tokenized Treasuries about $15.4B (The Block); tokenized stocks $2.27B (CoinGecko); tokenized gold $5.05B.
> - **Institutional rails**: DTCC chose Canton for tokenized Treasuries, and Canton's site refers to an October 2026 launch of DTCC's tokenization service; the first 24/7 on-chain repo (August 2025, on Canton) financed Treasuries against USDC on a Saturday; JPMorgan's Kinexys handles more than $7B a day; the ECB said on September 21, 2026 it will invest some of its own funds in euro tokenized securities.
> - **Rules**: the SEC's innovation exemption (September 17, 2026) and its proposed “Regulation Crypto Assets” (August 2026, a proposal only).
> - **What is still hype**: most volume moves between institutions' own books; retail access is limited; and headlines that include represented assets or governance tokens overstate the market.

For Harbor the decision is concrete: a tokenized T-bill fund can earn the treasury about $3,600 a year on 100,000 idle USDC, if the treasury can pass eligibility, accepts issuer controls, and keeps enough plain USDC for anything it must pay within a redemption cycle. The studio's company passes the fund's onboarding on the treasury's behalf, and the multisig signs: the idle USDC goes into the fund, and any payment due within a redemption cycle is kept back in plain USDC. Who should make such a choice for a community treasury — Remi, a multisig, or the players — is the next lesson's question.

## @analogy
Think of a **warehouse receipt**. A farmer delivers grain to a warehouse and receives a paper receipt: “bearer owns 100 bushels of wheat in bin 7.” Receipts can be sold and pledged, so the grain can change hands many times without anyone moving a sack. The receipt is worth exactly as much as three things: the grain actually being in bin 7 (the custodian), the warehouse honouring the receipt when presented (redemption), and the law making the warehouse pay the bearer (the legal wrapper). A tokenized Treasury fund is a digital warehouse receipt for bills in a custodian's account; the daily NAV is the posted price of wheat; the allow-list is the warehouse agreeing to deal only with registered merchants.

Where the analogy breaks: a paper receipt cannot be frozen from a distance, and a tokenized one can — the issuer holds keys to every balance. A paper receipt changes hands during business hours; a token moves on a Sunday, while the warehouse and its price board are closed. And the bills inside this warehouse pay interest, which is exactly what the stablecoin down the street is forbidden to pass on.

## @misconceptions
- **“Tokenizing makes an asset decentralized.”** — The chain records claims; the asset, the custodian, the legal claim and the register stay with trusted institutions. Tokenization makes transfer and settlement programmable, not trustless.
- **“A tokenized stock is the stock.”** — Only issuer-sponsored shares are. Custodial trackers and debt-note tokens give different rights: voting, dividends and redemption vary by product and by country.
- **“The RWA market is one number.”** — It was about $38B, $52.8B or $119.4B in the same week, depending on whether a tracker counts represented assets, governance tokens and a disputed stock figure. Always name the tracker and its scope.
- **“Tokenized Treasury funds are stablecoins that pay interest.”** — They are fund shares, a security with eligibility checks and transfer limits. Payment stablecoins are legally barred from paying interest; some data sites still list both together.
- **“The SEC now lets anyone trade tokenized stocks in any DeFi pool.”** — The September 2026 exemption covers tokenized NMS stocks on qualifying venues with permissioned AMMs, same-rights tokens, caps, halts and a five-year limit. No synthetics.
- **“The on-chain NAV is a live price.”** — It is published about once a business day; on weekends it is stale, and lending markets must treat it that way.

## @takeaways
- A tokenized asset is a legal claim recorded on chain; the custodian, the legal wrapper, the register and the NAV provider decide what it is worth.
- Tokenized T-bill funds pass the interest to holders (\(y_{\text{net}} = y_{\text{gross}} - e\)); stablecoins do not, which is why the former are securities with eligibility rules.
- Permissioned standards such as ERC-3643 check identity and compliance on every transfer and give issuers freeze and forced-transfer powers — at the cost of open composability.
- Tokenized stocks come in three structures with different rights; the SEC's September 2026 innovation exemption opened a limited, five-year path for same-rights tokens on permissioned venues.
- Market size depends on scope (distributed vs represented); under a redemption gate a token trades at a discount to NAV set by time, risk and the buyer's required return.

## @quiz
1. Harbor keeps 100,000 USDC for a year. Who earns the interest on the Treasury bills behind those dollars?
   - [ ] Harbor, as a monthly USDC payment
   - [x] The issuer, Circle; payment-stablecoin issuers may not pay interest to holders
   - [ ] Nobody — stablecoin reserves are held as cash only
   - [ ] The validators of the chain USDC lives on
   > Circle reported a 3.5% reserve return in Q2 2026 and keeps it (sharing some with distribution partners). The GENIUS Act bars issuers from paying interest or yield, which is why yield-bearing Treasury tokens are fund shares instead.
2. An accumulating T-bill token starts at $1.0000 with a 3.6% net yield. Roughly what is it worth after 90 days?
   - [ ] $1.0360
   - [ ] $1.0000, because the price never changes
   - [x] About $1.0089
   - [ ] About $1.0009
   > \((1 + 0.036/365)^{90} = 1.008916\). The 3.6% is a yearly rate; 90 days earn about a quarter of it. A $1-stable design would instead pay the same income as extra tokens.
3. Harbor's treasury tries to send ERC-3643 fund tokens to Sam's ordinary wallet, and the transfer reverts. What is the most likely reason?
   - [ ] Sam's wallet has no ETH for gas
   - [ ] ERC-3643 tokens cannot be transferred at all
   - [ ] The fund's NAV has not been updated today
   - [x] Sam's address has no verified identity with the required claims in the token's identity registry
   > Every ERC-3643 transfer asks `identityRegistry.isVerified(to)` and the compliance modules first. An unverified receiver fails, no matter how valid the sender's balance is.
4. Redemptions are gated for 30 days. The fund keeps earning 3.6%, and buyers want a 15% annual return for the uncertainty. Roughly where does the token trade?
   - [ ] At $1.00, because the NAV has not changed
   - [x] About $0.991, a discount of roughly 0.9%
   - [ ] About $0.85, a 15% discount
   - [ ] Above $1.00, because the fund is still earning
   > \(P = 1.002959 / 1.012329 = 0.9907\). The discount reflects time value at the buyer's required rate; adding a probability of loss widens it further.
5. Why did one tracker report about $38B of tokenized RWAs while another reported about $119B in the same week?
   - [ ] One of them counts in euros
   - [ ] One of them includes all stablecoins
   - [x] They use different scopes: one counts only distributed assets, the other adds represented assets and a much larger tokenized-stock figure
   - [ ] Prices of Treasury bills tripled that week
   > RWA.xyz counts distributed assets and excludes stablecoins; The Block includes represented assets such as Provenance ($23.3B) and a $39.2B xStocks figure. Neither includes the $311B stablecoin market.
6. What did the SEC's September 17, 2026 innovation exemption actually allow?
   - [ ] Any DeFi pool may list tokenized versions of any stock, including synthetic ones
   - [ ] Tokenized stocks are no longer securities
   - [ ] Unlimited trading of tokenized stocks for non-US persons only
   - [x] Qualifying venues may trade tokenized NMS stocks, including through permissioned AMMs, if the tokens carry the same rights as the shares, under caps and for up to five years
   > The relief is limited: same-rights tokens (no synthetics), permissioned access, trading halts with the primary market, symbol and volume caps, issuers can object, and it expires after five years.

## @further
- [RWA.xyz methodology: distributed vs represented assets](https://docs.rwa.xyz/frameworks/tokenization-type) — the definitions behind the most-cited market-size figure.
- [SEC press release 2026-90: innovation exemption for tokenized NMS stock](https://www.sec.gov/newsroom/press-releases/2026-90-sec-issues-innovation-exemption-facilitate-trading-tokenized-nms-stock-request-comment) — the conditions, caps and five-year limit.
- [ERC-3643: T-REX, token for regulated exchanges](https://eips.ethereum.org/EIPS/eip-3643) — the permissioned-token standard: identity registry, compliance, agent powers.
- [Franklin Templeton: BENJI](https://digitalassets.franklintempleton.com/benji/) — a US-registered money-market fund whose shares are tokens.
- [Circle: USYC](https://www.circle.com/usyc) — a tokenized money-market fund used as exchange collateral.
- [RWA Path (sister course): ERC-3643 in depth](https://evidex-cloud.github.io/droplet-labs-rwa-path/#lesson/erc3643) — identity, claims and compliance modules; note its lessons predate the September 2026 exemption.
- [RWA Path: redemption and the peg](https://evidex-cloud.github.io/droplet-labs-rwa-path/#lesson/redemption-peg) — primary windows, secondary discounts and what breaks them.

## @next
Harbor's treasury has now sold HBR in a batch, borrowed against ETH and parked its idle USDC in a T-bill fund — and every one of those choices was made by Remi and a multisig. Who should decide how a community's money is used, and how do thousands of token holders make a decision that code then executes? [[daos]] answers with Harbor DAO.
