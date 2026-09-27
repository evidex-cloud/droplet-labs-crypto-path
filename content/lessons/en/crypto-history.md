---
id: crypto-history
prereqs: why-crypto
demo: crypto-history
---

# From Bitcoin to Today: A Short History of Crypto

## @hook
Crypto's history runs in a loop: someone invents a new way to own or move value, money rushes in, something breaks, and the survivors build the next layer. Walk the loop from 1980s digital cash to September 2026 and three questions keep deciding who lost money: who held the keys, how much was borrowed, and whether the price was propping itself up.

## @bridge
[[why-crypto]] weighed what blockchains give against what they cost. None of those trade-offs was designed on paper; each was discovered through an invention or a disaster. This lesson tells that story era by era. It builds Idea ② — verification, since every era is a new answer to “how do you know?” — together with Idea ③ — ownership, who held the keys when things broke — and Idea ④ — incentives, the booms, the leverage and the collapses.

## @intuition

> [!REMI] Reading history before launching
> Before designing anything, Remi reads fifty years of failures and writes three questions on the studio whiteboard. **Who holds the keys?** Harbor should never hold players' money for them. **What is borrowed?** Nothing in Harbor should depend on leverage. **Does anything prop up its own price?** Harbor will never promise that its token pays for itself. Every era below explains one of those lines.

The story starts long before Bitcoin, with a simple problem. Digital money is just data, and data can be copied. If a coin is a file, what stops you from paying with the same file twice? For a quarter of a century the only answer was a trusted bank that keeps the one true ledger. Then, in 2008, a way appeared to keep that ledger without the bank.

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="Timeline of crypto from 1982 to 2026 with inventions and failures">
<line x1="40" y1="120" x2="690" y2="120" class="fx-axis"/>
<line x1="60" y1="120" x2="60" y2="56" class="fx-line-muted"/><circle cx="60" cy="120" r="5" class="fx-fill-orange"/><text x="60" y="36" text-anchor="middle" class="fx-t-b">1982</text><text x="60" y="50" text-anchor="middle" class="fx-t-sm">blind signatures</text>
<line x1="105" y1="120" x2="105" y2="140" class="fx-line-muted"/><circle cx="105" cy="120" r="5" class="fx-fill-orange"/><text x="105" y="150" text-anchor="middle" class="fx-t-b">1997</text><text x="105" y="164" text-anchor="middle" class="fx-t-sm">Hashcash</text>
<line x1="150" y1="120" x2="150" y2="96" class="fx-line-muted"/><circle cx="150" cy="120" r="5" class="fx-fill-orange"/><text x="150" y="76" text-anchor="middle" class="fx-t-b">1998</text><text x="150" y="90" text-anchor="middle" class="fx-t-sm">b-money, bit gold</text>
<line x1="195" y1="120" x2="195" y2="180" class="fx-line-muted"/><circle cx="195" cy="120" r="5" class="fx-fill-orange"/><text x="195" y="190" text-anchor="middle" class="fx-t-b">2008</text><text x="195" y="204" text-anchor="middle" class="fx-t-sm">Bitcoin paper</text>
<line x1="240" y1="120" x2="240" y2="56" class="fx-line-muted"/><circle cx="240" cy="120" r="5" class="fx-fill-orange"/><text x="240" y="36" text-anchor="middle" class="fx-t-b">2009</text><text x="240" y="50" text-anchor="middle" class="fx-t-sm">genesis block</text>
<line x1="285" y1="120" x2="285" y2="140" class="fx-line-muted"/><circle cx="285" cy="120" r="5" class="fx-fill-red"/><text x="285" y="150" text-anchor="middle" class="fx-t-b">2014</text><text x="285" y="164" text-anchor="middle" class="fx-t-bad">Mt. Gox fails</text>
<line x1="330" y1="120" x2="330" y2="96" class="fx-line-muted"/><circle cx="330" cy="120" r="5" class="fx-fill-orange"/><text x="330" y="76" text-anchor="middle" class="fx-t-b">2015</text><text x="330" y="90" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<line x1="375" y1="120" x2="375" y2="180" class="fx-line-muted"/><circle cx="375" cy="120" r="5" class="fx-fill-red"/><text x="375" y="190" text-anchor="middle" class="fx-t-b">2016</text><text x="375" y="204" text-anchor="middle" class="fx-t-bad">The DAO fork</text>
<line x1="420" y1="120" x2="420" y2="56" class="fx-line-muted"/><circle cx="420" cy="120" r="5" class="fx-fill-orange"/><text x="420" y="36" text-anchor="middle" class="fx-t-b">2017</text><text x="420" y="50" text-anchor="middle" class="fx-t-sm">ICO boom</text>
<line x1="460" y1="120" x2="460" y2="140" class="fx-line-muted"/><circle cx="460" cy="120" r="5" class="fx-fill-orange"/><text x="460" y="150" text-anchor="middle" class="fx-t-b">2020</text><text x="460" y="164" text-anchor="middle" class="fx-t-sm">DeFi summer</text>
<line x1="500" y1="120" x2="500" y2="96" class="fx-line-muted"/><circle cx="500" cy="120" r="5" class="fx-fill-orange"/><text x="500" y="76" text-anchor="middle" class="fx-t-b">2021</text><text x="500" y="90" text-anchor="middle" class="fx-t-sm">NFT peak</text>
<line x1="540" y1="120" x2="540" y2="180" class="fx-line-muted"/><circle cx="540" cy="120" r="5" class="fx-fill-red"/><text x="540" y="190" text-anchor="middle" class="fx-t-b">2022</text><text x="540" y="204" text-anchor="middle" class="fx-t-bad">Terra, FTX</text>
<line x1="575" y1="120" x2="575" y2="56" class="fx-line-muted"/><circle cx="575" cy="120" r="5" class="fx-fill-green"/><text x="575" y="36" text-anchor="middle" class="fx-t-b">2022</text><text x="575" y="50" text-anchor="middle" class="fx-t-ok">the Merge</text>
<line x1="615" y1="120" x2="615" y2="140" class="fx-line-muted"/><circle cx="615" cy="120" r="5" class="fx-fill-orange"/><text x="615" y="150" text-anchor="middle" class="fx-t-b">2024</text><text x="615" y="164" text-anchor="middle" class="fx-t-sm">spot ETFs</text>
<line x1="650" y1="120" x2="650" y2="96" class="fx-line-muted"/><circle cx="650" cy="120" r="5" class="fx-fill-orange"/><text x="650" y="76" text-anchor="middle" class="fx-t-b">2025</text><text x="650" y="90" text-anchor="middle" class="fx-t-sm">GENIUS, Bybit</text>
<line x1="680" y1="120" x2="680" y2="180" class="fx-line-muted"/><circle cx="680" cy="120" r="5" class="fx-fill-orange"/><text x="690" y="190" text-anchor="end" class="fx-t-b">2026</text><text x="690" y="204" text-anchor="end" class="fx-t-sm">MiCA, CLARITY</text>
<rect x="40" y="222" width="175" height="20" rx="4" class="fx-area-blue"/><text x="127" y="236" text-anchor="middle" class="fx-t-sm">digital cash</text>
<rect x="217" y="222" width="88" height="20" rx="4" class="fx-area-hl"/><text x="261" y="236" text-anchor="middle" class="fx-t-sm">Bitcoin</text>
<rect x="307" y="222" width="88" height="20" rx="4" class="fx-area-hl"/><text x="351" y="236" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<rect x="397" y="222" width="121" height="20" rx="4" class="fx-area-ok"/><text x="457" y="236" text-anchor="middle" class="fx-t-sm">booms</text>
<rect x="520" y="222" width="40" height="20" rx="4" class="fx-area-bad"/><text x="540" y="236" text-anchor="middle" class="fx-t-sm">crash</text>
<rect x="562" y="222" width="130" height="20" rx="4" class="fx-area-blue"/><text x="627" y="236" text-anchor="middle" class="fx-t-sm">institutions, law</text>
</svg>
<figcaption>Figure 1 · Forty-four years in one line (not to scale). Blue dots are inventions, red dots failures, the green dot the Merge. Notice the rhythm: every burst of invention is followed within a few years by a failure that teaches the next generation what not to do.</figcaption>
</figure>

Six eras carry the story:

1. **Digital cash that needed a bank (1982–2008).** Cryptographers invented private electronic cash, but every design relied on a central issuer. When the companies failed, the money failed with them.
2. **Money without a bank (2008–2014).** Bitcoin combined signatures, hashes and proof of work so that strangers could agree on one ledger. The protocol held, but Mt. Gox, once the largest bitcoin exchange, lost its customers' coins.
3. **A world computer (2013–2016).** Ethereum made the shared state programmable. Within a year, a bug in a popular contract, The DAO, forced the community to choose between “code is law” and returning stolen funds.
4. **Booms (2017–2021).** Anyone could now launch a token, a trading pool or a collectible in an afternoon. Three waves of speculation followed: token sales, “DeFi summer”, and NFTs. Each left real tools behind and many losses.
5. **The collapses of 2022.** Terra's stablecoin spiraled to zero, the lender Celsius and the exchange FTX failed, and in the middle of it all Ethereum quietly switched to proof of stake.
6. **Institutions and law (2023–2026).** Exchange-traded funds, stablecoin laws, huge hacks through compromised keys, and chains built specifically for dollars.

The loop behind these eras is worth a picture of its own. It explains why every crash has been followed by more building rather than an ending, and why so many individual projects never come back.

::demo[crypto-history-keys]

> [!THINK] FTX customers and Terra holders both lost fortunes in 2022. Would keeping their coins in their own wallets (self-custody) have saved each group?
> Predict before you open the answer.
> ---
> It would have saved FTX's customers but not Terra's holders. FTX failed as a **custodian**: customer deposits were not where customers thought they were, and coins withdrawn to a self-custody wallet would have been safe. Terra failed as a **design**: the coin itself lost its value, so it made no difference whose wallet it sat in. Knowing *which* kind of failure you are exposed to is half of staying safe.

We'll take it in six parts:

- ① Before Bitcoin: digital cash that needed a bank
- ② Money without a bank, then a world computer
- ③ Boom, bust, build: tokens, DeFi and NFTs
- ④ 2022: the year of broken promises, and the Merge
- ⑤ Institutions and laws arrive (2023–2025)
- ⑥ State of play: 2026 so far

## @mechanics

### ① Before Bitcoin: digital cash that needed a bank

The core difficulty of digital money is the **double spend**. A banknote can be in only one pocket at a time, but a file can be copied endlessly. Every early design solved this by appointing someone to keep the master ledger and reject a coin the second time it appeared. That someone was the weak point.

| Year | Proposal | What it contributed | What was missing |
|---|---|---|---|
| 1982 | David Chaum's **blind signatures** | a bank can sign a coin without seeing it, so payments can be private | the bank still issues every coin and catches double spends |
| 1990s | **DigiCash**, Chaum's company | working private e-cash with real banks as pilots | a single company; it went bankrupt in 1998 and the system with it |
| 1997 | Adam Back's **Hashcash** | a proof-of-work stamp, costly to make and cheap to check, meant to fight spam (the idea goes back to Dwork and Naor, 1992) | not money: stamps were not transferable |
| 1998 | Wei Dai's **b-money**, Nick Szabo's **bit gold** | money created by computational work and recorded by a group of servers | no reliable way for strangers to agree on the order of transactions |

Proof of work deserves one number, because it returns in Bitcoin. A Hashcash-style stamp asks you to find an input whose hash starts with \(k\) zero bits. Each try succeeds with probability \(2^{-k}\), so you need about

$$
\E[\text{tries}] = 2^{k}
$$

tries on average, where \(k\) is the number of required leading zero bits and \(\E\) means “expected value”. For \(k = 20\) that is \(2^{20} = 1{,}048{,}576\) hashes, a second or so on an ordinary computer, while checking the stamp takes a single hash. That asymmetry, costly to produce and cheap to verify, is the seed of every proof-of-work chain ([[pow-pos]]).

### ② Money without a bank, then a world computer

**Bitcoin (2008–2009).** On October 31, 2008, a paper signed “Satoshi Nakamoto” was posted to a cryptography mailing list: *Bitcoin: A Peer-to-Peer Electronic Cash System*. The first block, the genesis block, followed on January 3, 2009. Bitcoin's new idea was to let **proof of work decide who writes the next block**, and to treat the chain with the most accumulated work as the true history. Rewriting history would mean redoing that work faster than everyone else combined. For the first time, strangers could agree on one ledger without an issuer, and the double spend was solved. The sister course [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) covers Bitcoin itself in depth.

**Mt. Gox (2014).** Bitcoin's protocol worked; its surrounding businesses often didn't. Mt. Gox, once the world's largest bitcoin exchange, halted withdrawals in February 2014 and collapsed. About 850,000 BTC were reported missing, of which around 200,000 were later found. That was roughly 4% of all the bitcoin that will ever exist, since \(850{,}000 / 21{,}000{,}000 \approx 4\%\). The lesson became a slogan: *not your keys, not your coins* ([[custody]]).

**Ethereum (2013–2015).** Vitalik Buterin's 2013 whitepaper asked: why build a new chain for every application? Ethereum, launched on July 30, 2015, made the shared state **programmable**. Anyone can deploy a program, a **smart contract**, that lives at an address, holds money and follows its code, executed identically by every node. This is where the course's \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\) comes from.

> [!HISTORY] The DAO and the fork (2016)
> The DAO was an investment fund written as a smart contract. Its token sale raised more than $150M worth of ETH from over 11,000 investors. On June 17, 2016, an attacker used a **reentrancy** bug, calling back into the contract before it updated its balances, to drain 3.6 million ETH, about a third of the 11.5 million ETH it held. The community faced a choice: accept “the code is the law”, or change the rules. On July 20, 2016, at block 1,920,000, Ethereum **hard-forked** to move the funds to a refund contract. Those who refused kept running the old chain, which continues today as **Ethereum Classic**. A year later, on July 25, 2017, the US SEC concluded in its *DAO Report* that DAO tokens had been securities. Both lessons echo through the course: in [[vulnerabilities]] and in [[securities-law]].

### ③ Boom, bust, build: tokens, DeFi and NFTs

**Token sales (2017).** A standard token interface, ERC-20, made launching a token nearly free, and projects began selling tokens directly to the public in “initial coin offerings” (ICOs). Block.one's EOS sale ran from June 2017 to June 2018 and raised about $4B; in 2019 the SEC settled with the company for a $24M penalty. China banned ICOs on September 4, 2017. Telegram agreed in 2020 to return $1.224B to investors after the SEC sued over its token sale. 2017 also showed how permanent code bugs are: a flaw in the Parity multisig wallet let an attacker take 153,037 ETH in July 2017, and in November a user took ownership of the shared library contract and destroyed it, freezing more than 500,000 ETH in wallets that depended on it.

**DeFi summer (2020).** Trading pools that price assets with a formula (automated market makers), lending markets and rewards for supplying liquidity turned Ethereum into a set of financial building blocks that call each other. When Uniswap launched its UNI token on September 16, 2020, every address that had used it before September 1 could claim 400 UNI, about 251,534 addresses in all. Composability cut both ways: the first well-known **flash-loan** attacks, on bZx in February 2020, borrowed millions for the length of one transaction to manipulate prices, and Harvest Finance lost $33.8M the same way in October 2020.

**NFTs and bridges (2021–2022).** Unique tokens for art and collectibles exploded: at least $44.2B was sent to NFT contracts in 2021 (Chainalysis, wash trading included). Money also moved between chains through **bridges**, which became the biggest targets in the field: Poly Network (about $611M, August 2021, mostly returned), Wormhole ($326M, February 2022) and Ronin (about $624M, March 2022).

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="The crypto hype cycle: build, speculate, crash, learn, and build again">
<defs><marker id="crypto-history-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="230" y="14" width="180" height="58" rx="10" class="fx-ok"/><text x="320" y="36" text-anchor="middle" class="fx-t-b">1 · Build</text><text x="320" y="56" text-anchor="middle" class="fx-t-sm">Bitcoin, Ethereum, DeFi</text>
<rect x="440" y="120" width="186" height="58" rx="10" class="fx-hl"/><text x="533" y="142" text-anchor="middle" class="fx-t-b">2 · Speculate</text><text x="533" y="162" text-anchor="middle" class="fx-t-sm">ICOs, NFTs, memecoins</text>
<rect x="230" y="228" width="180" height="58" rx="10" class="fx-bad"/><text x="320" y="250" text-anchor="middle" class="fx-t-b">3 · Crash</text><text x="320" y="270" text-anchor="middle" class="fx-t-sm">Mt. Gox, Terra, FTX</text>
<rect x="14" y="120" width="186" height="58" rx="10" class="fx-gold"/><text x="107" y="142" text-anchor="middle" class="fx-t-b">4 · Learn</text><text x="107" y="162" text-anchor="middle" class="fx-t-sm">self-custody, audits, laws</text>
<path d="M410,43 Q520,50 533,118" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M533,178 Q520,250 412,257" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M230,257 Q120,250 107,180" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M107,120 Q120,50 228,43" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<text x="320" y="138" text-anchor="middle" class="fx-t">each loop leaves tools</text>
<text x="320" y="156" text-anchor="middle" class="fx-t">and rules behind</text>
</svg>
<figcaption>Figure 2 · The loop. Real inventions attract money; money outruns use; a failure resets prices; the survivors turn the failure into a rule or a tool (self-custody after Mt. Gox and FTX, audits after The DAO, over-collateralization after Terra). The field has kept growing across loops, but a single project on the way down usually does not come back.</figcaption>
</figure>

Why don't most projects recover after a crash? Because losses and gains are not symmetric. If a price falls by a fraction \(d\) from its peak, the rise needed to get back is

$$
g = \frac{1}{1-d} - 1
$$

where \(d\) is the drawdown (0.5 means “down 50%”) and \(g\) is the required gain (1.0 means “up 100%”).

> [!EXAMPLE] How deep a hole is
> - **NFT market capitalization:** from about $17B in early 2022 to about $2.05B on September 27, 2026 (CoinGecko), so \(d = 1 - 2.05/17 \approx 0.88\) and \(g = 1/0.12 - 1 \approx 7.3\). The market would need to grow about 8.3-fold, a gain of about 730%, just to return to its peak.
> - **TRUMP memecoin:** about 97% below its all-time high in September 2026, so \(g = 1/0.03 - 1 \approx 32\). A holder since the peak needs a 33-fold rise to break even.
> - **A 50% fall** needs a 100% rise, a detail that surprises almost everyone the first time.

### ④ 2022: the year of broken promises, and the Merge

**Terra (May 2022).** UST was an “algorithmic” stablecoin. It was not backed by dollars in a bank; instead, anyone could always swap 1 UST for $1 worth of the sister token LUNA, which was newly minted for the purpose. That works while people trust LUNA. When large holders rushed out of UST, the swaps minted enormous amounts of LUNA, LUNA's price collapsed, each UST was redeemed for LUNA worth less and less, and more holders ran. This is **reflexivity**: a mechanism that props up its own price with its own token. UST's supply had peaked at $18.77B on May 7, 2022; UST and LUNA together reportedly lost almost $45B of value within a week ([[stablecoin-designs]]).

**Celsius and FTX (June to November 2022).** Celsius, a crypto lender that paid depositors high yields, froze withdrawals in June 2022 and filed for bankruptcy the following month. FTX, then one of the world's largest exchanges, collapsed within days in November 2022, when it emerged that customer deposits had been used by an affiliated trading firm. FTX filed for bankruptcy that month, and its founder was convicted of fraud in November 2023. Both were **custody** failures made worse by **leverage**: money that users thought was sitting safely had been lent out or gambled.

**The Merge (September 15, 2022).** While the headlines were about collapses, Ethereum switched its consensus from proof of work to **proof of stake**, replacing miners with validators who lock up ETH as collateral ([[pow-pos]]). Energy use fell by about 99.95%, and the issuance of new ETH fell roughly fourfold:

$$
\frac{I_{\text{PoW}}}{I_{\text{PoS}}} \approx \frac{2 \times 6{,}500 \times 365}{166.3\sqrt{43{,}400{,}000}} \approx \frac{4.7\text{M}}{1.1\text{M}} \approx 4.3
$$

where \(I_{\text{PoW}}\) is the ETH created per year by mining before the Merge (2 ETH per block, about 6,500 blocks a day, ignoring smaller “uncle” rewards) and \(I_{\text{PoS}}\) is today's ideal issuance to stakers, about \(166.3\sqrt{N}\) ETH a year with \(N\) the total staked ETH, here 43.4 million (September 2026). The number 166.3 comes from Ethereum's consensus specification, as [[staking-economics]] shows.

> [!EXAMPLE] Is ETH deflationary now?
> No. Some fees are burned, but on September 27, 2026 the supply stood at 122,078,724 ETH (ultrasound.money), up from 120,521,141 at the Merge: \(+1{,}557{,}583\) ETH in about four years, and \(+0.82\%\) in the last twelve months alone. At today's low fees the burn is only about 15,000 ETH a year against about 1.1 million issued. Supply did shrink for a while after the Merge, bottoming at 120.06M ETH on April 5, 2024, and has grown since: the “ultrasound money” slogan described 2022–2024, not 2026.

> [!KEY] Three failure modes that keep returning
> **Custody**: someone else held the keys (Mt. Gox 2014, Celsius and FTX 2022, Bybit 2025). **Leverage**: borrowed money turns a fall into a cascade (2022; October 10–11, 2025, when more than $19B of positions were liquidated). **Reflexivity**: a price that props itself up can prop itself down (Terra 2022, many “yield” tokens since). Before trusting any crypto product, ask which of the three it is exposed to.

### ⑤ Institutions and laws arrive (2023–2025)

- **March 2023: a stablecoin meets a bank run.** When Silicon Valley Bank failed with $3.3B of USDC's reserves inside, USDC briefly traded at $0.8767 before recovering within days. A stablecoin is only as safe as the place its reserves sit ([[stablecoins]]).
- **March 13, 2024: Dencun.** Ethereum added cheap data slots called **blobs** for layer-2 networks, which cut their fees sharply. Base's tenth-of-a-cent transfers depend on it ([[rollups]]).
- **2024: exchange-traded funds.** US spot bitcoin ETFs began trading on January 11, 2024, and spot ether ETFs on July 23, 2024. By September 25, 2026, US bitcoin ETFs had taken in about $57.5B of net inflows (Farside).
- **February 21, 2025: the largest theft on record.** Attackers compromised a developer machine at Safe{Wallet} and served a malicious interface to the exchange Bybit, whose signers approved what looked like a routine transfer. About $1.5B in ETH was stolen, and the FBI attributed the theft to North Korea. The code of the smart contracts was fine; the people and the software around them were not ([[hack-casebook]]).
- **May 7, 2025: Pectra.** Ordinary Ethereum accounts gained the ability to act like smart accounts (EIP-7702), and validators could hold far more stake each.
- **July 18, 2025: the GENIUS Act.** The first US federal law for payment stablecoins: full reserves, monthly disclosures, no interest paid to holders.
- **October 10–11, 2025: the largest liquidation cascade.** More than $19B of leveraged positions were force-closed in a day, a reminder that leverage, not technology, drives most crashes.
- **December 3, 2025: Fusaka.** Ethereum's data capacity for layer-2 networks rose again with a technique called PeerDAS.

### ⑥ State of play: 2026 so far

> [!FACT] Crypto in 2026, as of late September 2026
> - **Stablecoins** passed about $311.6B (DefiLlama, September 27, 2026). Chains built specifically for them went live: Tempo, incubated by Stripe and Paradigm (March 18), and Circle's Arc (September 16).
> - **DeFi** kept maturing: Aave v4 launched on Ethereum on March 30, 2026.
> - **Hacks** kept coming from keys and infrastructure rather than contract code: Drift (about $285M, April 1), KelpDAO's rsETH through a single-verifier bridge setup (about $290M, April 18), and the Liquid Network sidechain (about $320M on September 6, most of it returned).
> - **Law:** the EU's MiCA transition for existing firms ended on July 1, 2026. In the US, the market-structure bill CLARITY failed a Senate cloture vote 49–50 on September 15, 2026. The SEC stated in March 2026 that most crypto assets are not themselves securities, and on September 17, 2026 issued a limited exemption for trading tokenized stocks. Hong Kong licensed its first two stablecoin issuers on April 10, 2026.
> - **Prediction markets** boomed: Kalshi and Polymarket reported about $45B of combined volume in August 2026, and Polymarket was valued at about $21B at the end of August.
> - **Ethereum's next upgrade**, Glamsterdam, is scheduled to reach the Sepolia testnet on October 6, 2026, with mainnet targeted for the fourth quarter; it is not live.

History does not repeat exactly, but its three failure modes do. The next lesson takes stock of the present: what exists in September 2026, how big each piece is, and how to read the numbers without being fooled.

## @analogy
Think of the history of aviation. First came inventors with fragile machines that barely flew. Then came barnstormers selling rides, money pouring into airlines, and crashes. Each crash left something behind: a black box, a checklist, a rule about how many hours a pilot may fly, a regulator. Flying today is safe not because the early planes were safe, but because every failure was turned into a procedure.

Crypto has been through the same loop at many times the speed. Mt. Gox and FTX produced the habit of self-custody and demands for proof of reserves. The DAO produced audits and reentrancy guards. Terra produced a deep suspicion of anything that props up its own price. The bridge hacks produced multisigs, timelocks and a sharper sense of who must be trusted. The field grew across every loop, just as air travel did.

Where the analogy breaks: planes crash because of physics and mistakes, while most crypto failures come from people, whether stolen keys, borrowed money or incentive loops. There is no crash-investigation board with authority over every chain, so each lesson has to be learned voluntarily and across borders. And an airline ticket does not trade on an exchange; in crypto, the passengers are often also speculating on the airline.

## @misconceptions
- **“Bitcoin was the first attempt at digital money.”** — Digital cash goes back to Chaum's blind signatures in 1982 and DigiCash in the 1990s. Bitcoin was the first design that worked without a trusted issuer.
- **“Bitcoin and Ethereum were hacked in 2022.”** — The protocols kept running. What failed were exchanges, lenders, bridges and applications built around them, and their custody of other people's money.
- **“The DAO fork proves developers can rewrite the chain whenever they like.”** — It took broad agreement across the community, and those who disagreed kept the original chain as Ethereum Classic. Rewrites are possible, costly and visible.
- **“After a crash, crypto goes away.”** — The field has grown across every loop, but individual projects rarely recover: an 88% drawdown needs a 7.3-fold gain to recover and a 97% drawdown a 32-fold gain.
- **“ETH became deflationary after the Merge.”** — Supply grew by 0.82% in the year to September 27, 2026. It shrank only for a while after the Merge, when fees were higher, and has been growing since April 2024.
- **“The biggest hacks are in the past.”** — The largest theft ever, Bybit's roughly $1.5B, happened in February 2025, and 2026 has already added several losses of around $300M.

## @takeaways
- For a quarter of a century digital cash needed a trusted issuer to stop double spending; Bitcoin (2008–2009) removed the issuer by letting proof of work pick who writes the ledger.
- Ethereum (2015) made the shared state programmable, and The DAO fork (2016) showed that code runs inside a social consensus.
- The booms of 2017, 2020 and 2021 left real tools and deep drawdowns: falling by a fraction \(d\) needs a gain of \(1/(1-d) - 1\) to recover.
- The same three failure modes keep returning: custody (Mt. Gox, FTX, Bybit), leverage (2022, October 2025) and reflexivity (Terra).
- Since 2023 institutions and laws have arrived (ETFs, GENIUS, MiCA), while theft has shifted to compromised keys and infrastructure.

## @quiz
1. What had every digital-cash design before 2008 failed to do without a trusted party?
   - [x] Agree on the order of payments, so that the same coin cannot be spent twice
   - [ ] Make signatures impossible to forge
   - [ ] Hash data quickly enough
   - [ ] Send messages over the internet
   > Signatures and hashes already worked in the 1980s and 1990s. The missing piece was agreement among strangers on one ledger; every design appointed an issuer to catch double spends. Bitcoin's proof of work replaced the issuer.
2. FTX customers lost their deposits when the exchange collapsed in November 2022. Which earlier lesson does that repeat?
   - [ ] Algorithmic stablecoins are reflexive, as Terra showed
   - [x] Custody: money held by an intermediary is only as safe as its honesty and solvency, as Mt. Gox showed in 2014
   - [ ] Reentrancy bugs drain contracts, as The DAO showed
   - [ ] Proof of work uses too much energy
   > Mt. Gox and FTX both held customers' coins and both failed as custodians. Coins in the customers' own wallets would not have been affected. Terra is the other kind of failure: the asset itself broke.
3. Terra's UST could always be swapped for $1 worth of newly minted LUNA. Why did that mechanism spiral in May 2022?
   - [ ] A hacker stole UST's dollar reserves
   - [ ] Regulators froze the Terra contracts
   - [x] Mass redemptions minted huge amounts of LUNA, crashing its price, which made UST less credible and triggered more redemptions
   - [ ] Ethereum's Merge broke Terra's consensus
   > UST had no bank reserves; its peg rested on the value of LUNA, which the peg itself had to create. A mechanism that props up its own price can also drive it down: reflexivity.
4. A token has fallen 97% from its peak. How much must it rise from here to get back?
   - [ ] 97%
   - [ ] About 3-fold
   - [ ] About 10-fold
   - [x] About 33-fold
   > \(g = 1/(1-0.97) - 1 = 1/0.03 - 1 \approx 32\), a gain of about 3,200%, meaning the price must multiply by about 33. Losses and gains are not symmetric: even a 50% fall needs a 100% rise.
5. Why did new ETH issuance fall roughly fourfold at the Merge?
   - [ ] Because the fee burn became larger than issuance
   - [x] Because paying stakers about \(166.3\sqrt{N}\) ETH a year costs far less than paying miners 2 ETH per block
   - [ ] Because blocks became slower
   - [ ] Because ETH's supply was capped at 120 million
   > Mining paid about \(2 \times 6{,}500 \times 365 \approx 4.7\) million ETH a year; staking pays about 1.1 million at 43.4 million ETH staked. Supply still grows, by 0.82% in the year to September 2026, so ETH is not capped and not deflationary.
6. The DAO hack of 2016 ended with a hard fork that returned the funds. What did that show?
   - [ ] That developers can edit any blockchain at any time
   - [x] That code runs inside a social consensus: a large majority can adopt new rules, and those who disagree can keep the old chain
   - [ ] That smart contracts cannot contain bugs
   - [ ] That forks are impossible on proof-of-work chains
   > The fork needed broad agreement and was visible to everyone. The minority kept the original rules as Ethereum Classic. Changing history is possible, but only through consensus and at a real cost.

## @further
- [Bitcoin: A Peer-to-Peer Electronic Cash System (2008)](https://bitcoin.org/bitcoin.pdf) — the paper that ended the search for money without an issuer.
- [ethereum.org: the history of Ethereum](https://ethereum.org/en/history/) — every upgrade from Frontier (2015) through the Merge, with dates and blocks.
- [DigiCash (Wikipedia)](https://en.wikipedia.org/wiki/DigiCash) — the rise and fall of the first private e-cash company.
- [SEC Report of Investigation on The DAO (2017)](https://www.sec.gov/litigation/investreport/34-81207.pdf) — why regulators called DAO tokens securities.
- [Chainalysis: crypto theft in 2025](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) — the Bybit theft and North Korea's share of 2025's losses.
- [Satoshi Path · sister course](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — Bitcoin's own history and design in depth.
- [New Finance Path · sister course](https://evidex-cloud.github.io/droplet-labs-finance-path/) — ETFs, treasury companies and how traditional finance absorbed crypto.

## @next
History has delivered a crowded present: dozens of chains, hundreds of billions of stablecoins, tokenized funds, prediction markets and AI agents. How big is each piece really, and how do you read those numbers without being fooled? [[landscape-2026]] draws the map.
