---
id: tron
prereqs: xrp-ledger, stablecoins, abi-calldata, storage-layout
demo: tron
---

# TRON: The Stablecoin Highway

## @hook
Half of all USDT — about $92.5 billion on 2026-09-27 — lives on one chain, and it is not Ethereum. TRON moves those dollars with 27 elected block producers and a fee model where you pay in "energy" instead of bidding for gas. How does that model price a transfer, and what are the people who rely on it trusting?

## @bridge
In [[xrp-ledger]] we met a payments ledger where nobody is paid to validate. TRON takes the opposite route: token holders elect block producers and pay them with newly issued TRX. It runs Ethereum's contract language, yet in practice it is dominated by one application: the dollar stablecoins of [[stablecoins]], above all Tether's USDT. This lesson builds Idea ④ — incentives: a fee model and a voting system decide who uses the chain and who runs it. It also touches Idea ③ — ownership: the dollars on this highway can be frozen by their issuer.

## @intuition
Picture a shop assistant somewhere with a weak local currency who is paid in USDT. When a friend sends money, the wallet shows a TRON address that starts with `T`, and the transfer lands in a few seconds. That everyday scene, repeated at enormous scale, is what TRON is for in 2026. Messari counted roughly **$2.1 trillion of USDT transfers on TRON in a single quarter** (Q2 2026), and USDT makes up 98.5% of the stablecoins on the chain.

Three ideas explain the machine.

1. **Elected block producers.** Holders stake TRX and vote. The 27 candidates with the most votes become **Super Representatives (SRs)** and take turns producing a block every 3 seconds. Votes are re-counted every 6 hours.
2. **Resources instead of a gas auction.** Every transaction consumes **bandwidth** (its size in bytes) and, if it runs a contract, **energy** (computation, like gas). You get these resources by staking TRX — they refill every 24 hours — or you burn TRX at a fixed price. There is no base fee that jumps with demand and no tip auction.
3. **One contract carries the traffic.** USDT on TRON is a TRC-20 contract, TRON's version of an ERC-20 ([[erc20]]). Most of what happens on the chain is people calling its `transfer` function.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="TRON's resource model: stake TRX for energy and bandwidth or burn TRX">
<defs><marker id="tron-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="90" width="110" height="44" rx="8" class="fx-btc"/><text x="65" y="109" text-anchor="middle" class="fx-t-b">Your TRX</text><text x="65" y="125" text-anchor="middle" class="fx-t-sm">1 TRX = 10⁶ sun</text>
<rect x="166" y="20" width="182" height="44" rx="8" class="fx-hl"/><text x="257" y="39" text-anchor="middle" class="fx-t-b">Stake (14-day unstake)</text><text x="257" y="55" text-anchor="middle" class="fx-t-sm">1 TRX = 1 vote (TRON Power)</text>
<rect x="390" y="10" width="130" height="36" rx="8" class="fx-box"/><text x="455" y="33" text-anchor="middle" class="fx-t">Energy</text>
<rect x="390" y="54" width="130" height="36" rx="8" class="fx-box"/><text x="455" y="77" text-anchor="middle" class="fx-t">or Bandwidth</text>
<rect x="160" y="160" width="200" height="44" rx="8" class="fx-bad"/><text x="260" y="179" text-anchor="middle" class="fx-t-b">Burn TRX</text><text x="260" y="195" text-anchor="middle" class="fx-t-sm">100 sun/energy · 1,000 sun/byte</text>
<rect x="560" y="90" width="110" height="44" rx="8" class="fx-ok"/><text x="615" y="109" text-anchor="middle" class="fx-t-b">Transaction</text><text x="615" y="125" text-anchor="middle" class="fx-t-sm">USDT transfer</text>
<line x1="120" y1="104" x2="163" y2="52" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="120" y1="120" x2="167" y2="176" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="348" y1="36" x2="387" y2="28" class="fx-line" marker-end="url(#tron-ah)"/><line x1="348" y1="48" x2="387" y2="70" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="520" y1="36" x2="572" y2="87" class="fx-line-hl" marker-end="url(#tron-ah)"/><line x1="520" y1="76" x2="557" y2="98" class="fx-line-hl" marker-end="url(#tron-ah)"/>
<line x1="360" y1="182" x2="570" y2="136" class="fx-line-bad" marker-end="url(#tron-ah)"/>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">pay per use</text>
<text x="566" y="60" class="fx-t-sm">refills every 24 h</text>
<text x="390" y="116" class="fx-t-sm">+ 600 free bandwidth</text><text x="390" y="131" class="fx-t-sm">per account per day</text>
</svg>
<figcaption>Figure 1 · Two ways to pay for a TRON transaction. Staked TRX gives you votes plus a daily allowance of energy or bandwidth that refills over 24 hours; whatever you lack is paid by burning TRX at a flat price. The price does not move with demand — there is no gas auction.</figcaption>
</figure>

> [!REMI] Players who hold dollars on TRON
> Some of Harbor's newer players keep their savings in USDT on TRON and ask whether they can pay for the 25 USDT early-access pass from there instead of bridging to Base. Remi wants to know what one such payment costs, whether the payer needs anything besides USDT, and whether accepting it means trusting anyone new.

> [!THINK] On a quiet day in September 2026, a USDT transfer on TRON burns about 6.5 TRX (about $1.76 at an illustrative $0.27 per TRX), while the same transfer on Ethereum L1 costs about a cent. So why does TRON hold more USDT than Ethereum?
> Predict before you open the answer.
> ---
> Because habits were formed when Ethereum was expensive. In the 2021 and 2024 fee peaks an L1 token transfer cost several dollars, and its price jumped with every rush; TRON's cost stayed flat and could be covered entirely by staked energy. Exchanges offered TRC-20 as the cheap way to withdraw USDT, recipients learned to give out `T…` addresses, and once both sides of a payment use a network, it sticks. Today big senders pay with staked or delegated energy, so their marginal cost is close to zero — the burn price matters mostly to occasional users. And after Circle stopped supporting USDC on TRON (announced February 2024), no rival dollar competed there.

We'll take it in six parts:

- ① Delegated proof of stake: 27 elected producers
- ② Bandwidth and energy: paying without a gas auction
- ③ The TVM and TRC-20: Ethereum's code in a different envelope
- ④ USDT on TRON: why the dollars came and stayed
- ⑤ Freezes, enforcement, and the companies around TRON
- ⑥ Criticisms, defenses, and what Harbor could use

## @mechanics

### ① Delegated proof of stake: 27 elected producers

**Voting.** Staking 1 TRX gives 1 **TRON Power**, which is 1 vote. Holders vote for candidates, and every **6 hours** (the live maintenance interval is 21,600,000 ms) the chain re-ranks them. The top **27** are Super Representatives and produce blocks in turn; the top **127** candidates share the voters' rewards. Unstaking takes **14 days**, so votes cannot be moved in and out instantly.

**Blocks and finality.** On 2026-09-27 the chain had produced 100,000 blocks in 300,084 seconds — **3.0 seconds per block** — up to block 86,609,035. A block becomes *solidified* (irreversible) once enough distinct SRs have built on it; live data showed the solidified block trailing the head by about **19 blocks**, a little under a minute. The number follows from the same two-thirds logic as [[consensus-problem]]:

$$
k_{\text{solid}} = \left\lfloor \frac{2 \times 27}{3} \right\rfloor + 1 = 19, \qquad k_{\text{halt}} = 27 - 19 + 1 = 9
$$

where \(k_{\text{solid}}\) is the number of distinct SRs that must confirm a block (more than two-thirds of 27) and \(k_{\text{halt}}\) is how many SRs going silent would stop any block from solidifying. With 3-second slots, \(19 \times 3 = 57\) seconds, which matches the one-minute lag seen live.

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="27 Super Representatives take turns; 19 confirmations solidify a block">
<text x="20" y="22" class="fx-t-sm">votes (1 staked TRX = 1 vote) → the top 27 candidates become SRs, re-ranked every 6 h</text>
<rect x="20" y="60" width="20" height="26" rx="3" class="fx-fill-orange"/><rect x="42" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="64" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="86" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="108" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="130" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="152" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="174" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="196" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="218" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="240" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="262" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="284" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="306" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="328" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="350" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="372" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="394" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="416" y="60" width="20" height="26" rx="3" class="fx-fill-green"/>
<rect x="438" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="460" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="482" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="504" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="526" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="548" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="570" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="592" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="614" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/>
<text x="30" y="52" text-anchor="middle" class="fx-t-sm">N</text>
<line x1="20" y1="100" x2="436" y2="100" class="fx-line-ok"/><line x1="20" y1="94" x2="20" y2="106" class="fx-line-ok"/><line x1="436" y1="94" x2="436" y2="106" class="fx-line-ok"/>
<text x="228" y="120" text-anchor="middle" class="fx-t-ok">block N + the next 18 blocks: 19 distinct SRs (&gt; 2/3 of 27)</text>
<text x="228" y="137" text-anchor="middle" class="fx-t-sm">→ block N is solidified after about 19 × 3 s = 57 s</text>
<line x1="438" y1="150" x2="634" y2="150" class="fx-line-bad"/><line x1="438" y1="144" x2="438" y2="156" class="fx-line-bad"/><line x1="634" y1="144" x2="634" y2="156" class="fx-line-bad"/>
<text x="536" y="172" text-anchor="middle" class="fx-t-bad">if these 9 go silent,</text><text x="536" y="186" text-anchor="middle" class="fx-t-bad">nothing solidifies</text>
</svg>
<figcaption>Figure 2 · One round of 27 producer slots, 3 seconds each. Block N (orange) is irreversible once 19 distinct SRs have built on it. Nine silent SRs are enough to stall that process — so the real question is how many independent operators stand behind the 27 names.</figcaption>
</figure>

**Rewards.** The live chain parameters (2026-09-27) pay **8 TRX per block** to the producer and **128 TRX per block** to voters. With \(86{,}400 / 3 = 28{,}800\) blocks a day:

$$
I_{\text{year}} = (8 + 128) \times 28{,}800 \times 365 \approx 1.43 \times 10^{9}\ \text{TRX}
$$

where \(I_{\text{year}}\) is gross new TRX per year, about **1.5%** of the ~94.97 billion supply *before* fee burns. Whether the total supply grows or shrinks in a given year depends on how much TRX users burn for energy and bandwidth. Each SR keeps a *brokerage* share of its voters' rewards (default 20%) and passes the rest on, so a voter holding \(t\) votes earns roughly

$$
r_{\text{voter}} \approx 0.8 \times 128 \times 28{,}800 \times \frac{t}{V_{127}}\ \text{TRX per day}
$$

where \(V_{127}\) is the total vote count of the top 127 candidates. If, hypothetically, those candidates held 40 billion votes in total, Sam's 10,000 staked TRX would earn \(0.8 \times 3{,}686{,}400 \times 10^{4} / (4 \times 10^{10}) \approx 0.74\) TRX a day, about 2.7% a year before any burns. Because the pool is shared in proportion to votes, the choice of SR barely changes a voter's reward, as long as it keeps the default brokerage and stays in the top 127. Move the votes yourself and watch who gets elected (the candidate list is simulated):

::demo[tron-votes]

### ② Bandwidth and energy: paying without a gas auction

**Bandwidth** pays for bytes: a transaction's size. Every account gets **600 free bandwidth points per day** (live `getFreeNetLimit`); beyond that, staked bandwidth or a burn of **1,000 sun per byte**. **Energy** pays for contract execution, the TVM's version of gas. Staked energy is shared out in proportion to stake:

$$
E_i = \frac{s_i}{S_E} \times 1.8 \times 10^{11}
$$

where \(E_i\) is the energy account \(i\) receives per rolling 24 hours, \(s_i\) the TRX it staked for energy, \(S_E\) the total TRX staked for energy by everyone, and \(1.8 \times 10^{11}\) (180 billion) the network's daily energy limit (live `getTotalEnergyLimit`). Whatever energy you lack is paid by burning TRX:

$$
\text{burn}_{\text{TRX}} = \frac{\Delta E \times 100 + \Delta b \times 1{,}000}{10^{6}}
$$

where \(\Delta E\) is the energy you are short, \(\Delta b\) the bytes of bandwidth you are short, and 100 and 1,000 the prices in **sun** (1 TRX = 1,000,000 sun). The energy price was cut from 210 to **100 sun** by proposal #104, effective **2025-08-29**.

> [!EXAMPLE] What one USDT transfer burns
> - To an address that already holds USDT: about 65,000 energy. \(65{,}000 \times 100 = 6{,}500{,}000\) sun \(= 6.5\) TRX. If the day's free bandwidth is used up, add roughly 0.3 KB at 1,000 sun per byte, about 0.3 TRX: **≈ 6.8 TRX** in total (it was ≈ 13.8 TRX before the price cut).
> - To an address that has never held USDT: about 130,000 energy, because the contract writes a brand-new balance entry — the same zero-to-nonzero storage write that costs 20,000 gas instead of 2,900 on Ethereum ([[storage-layout]]). \(130{,}000 \times 100 / 10^{6} = 13\) TRX, **≈ 13.4 TRX** with bandwidth (was ≈ 27.7).
> - With staked energy instead: one 65,000-energy transfer per day needs \(65{,}000 / (1.8 \times 10^{11}) \approx 1 / 2{,}770{,}000\) of all TRX staked for energy — nothing is burned.
> - "Gas-free" USDT: since about March 2025, JustLend's GasFree lets TronLink users pay the fee in USDT, about 1 USDT per transfer. A relayer burns the TRX for you; it is not free.

Notice what is *missing*: no base fee that rises when blocks are full ([[gas-eip1559]]) and no priority tip. The TVM's `GASPRICE` and `BASEFEE` opcodes both return the same flat energy price. The price is a governance parameter that SRs change by proposal (as #104 did), not something users bid up in a rush. A sender sets a **`fee_limit`**: the most TRX it is willing to burn. If execution needs more, the transaction fails and what was burned is not refunded, just like running out of gas on Ethereum.

> [!WARN] USDT with no TRX is stuck
> A beginner receives 100 USDT on a fresh TRON address and tries to send it on. The wallet refuses: the address has no staked energy and no TRX to burn, and a USDT transfer needs about 65,000 energy. The 600 free bandwidth points do not cover contract energy. The fix is to first receive a few TRX (or use a relayer such as GasFree and pay in USDT). Mallory knows this too: a message offering "free energy" in exchange for your seed phrase is a scam, whatever it promises ([[staying-safe]]).

### ③ The TVM and TRC-20: Ethereum's code in a different envelope

TRON's virtual machine, the **TVM**, runs Solidity, and the USDT contract is a TRC-20 token with the same functions as an ERC-20. Addresses are 20 bytes *inside* the VM. *Outside* it, TRON adds a `0x41` prefix and encodes the 21 bytes in base58check, which is why TRON addresses start with `T`. So the same secp256k1 key from [[wallets-keys]] yields the same 20 bytes on both chains (TRON wallets derive keys on their own path, so the same *seed phrase* normally gives a different key).

Suppose Sam had paid for the early-access pass with 25 USDT on TRON instead of 25 USDC on Base. USDT has 6 decimals on TRON too, so the amount is 25,000,000 base units, and the calldata is exactly the ABI encoding of [[abi-calldata]]:

```text
a9059cbb
000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8
00000000000000000000000000000000000000000000000000000000017d7840
```

The first line is the selector of `transfer(address,uint256)`, the second is Remi's 20 bytes padded to a 32-byte word, and the third is the amount, \(25{,}000{,}000 = \texttt{0x17d7840}\). These 68 bytes are **byte for byte identical** to the calldata of Sam's 25 USDC payment on Base, because Remi's 20 bytes are the same on both chains. What differs is the envelope around them:

- **No nonce.** A TRON transaction references a recent block (`ref_block_bytes`, `ref_block_hash`) and carries an `expiration`; this *TAPOS* reference, plus the expiry, prevents replay instead of an account nonce.
- **`fee_limit`**, the burn cap from section ②.
- **An 80 ms wall-clock cap** per transaction, on top of energy.
- **Extra opcodes** for TRC-10 tokens (TRON's older native token standard), staking, and voting. Live parameters show the Cancun, Prague, and Osaka opcode sets enabled (September 2026).

::demo[tron-calldata]

### ④ USDT on TRON: why the dollars came and stayed

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="USDT supply by chain on 2026-09-27">
<text x="20" y="20" class="fx-t-b">USDT by chain, 2026-09-27 (DefiLlama; total $183.75B)</text>
<text x="140" y="52" text-anchor="end" class="fx-t">TRON</text><rect x="150" y="38" width="380" height="20" rx="3" class="fx-fill-orange"/><text x="538" y="53" class="fx-t-b">$92.48B · 50.3%</text>
<text x="140" y="82" text-anchor="end" class="fx-t">Ethereum</text><rect x="150" y="68" width="301" height="20" rx="3" class="fx-fill-blue"/><text x="459" y="83" class="fx-t">$73.35B · 39.9%</text>
<text x="140" y="112" text-anchor="end" class="fx-t">BSC</text><rect x="150" y="98" width="38" height="20" rx="3" class="fx-fill-muted"/><text x="196" y="113" class="fx-t">$9.18B · 5.0%</text>
<text x="140" y="142" text-anchor="end" class="fx-t">Solana</text><rect x="150" y="128" width="11" height="20" rx="3" class="fx-fill-muted"/><text x="169" y="143" class="fx-t">$2.67B</text>
<text x="140" y="172" text-anchor="end" class="fx-t">all others</text><rect x="150" y="158" width="25" height="20" rx="3" class="fx-fill-muted"/><text x="183" y="173" class="fx-t">$6.07B</text>
</svg>
<figcaption>Figure 3 · Half of all USDT sits on TRON. Tether's own feed puts Ethereum higher (about $86.5B), probably because bridged USDT is counted differently, but in both sources TRON is first. Across all stablecoins TRON holds about $94.0B, 30.6% of the market, second to Ethereum.</figcaption>
</figure>

The share in Figure 3 is simple arithmetic, \(92.48 / 183.75 \approx 0.503\). A more telling number is how hard those dollars work. Divide a quarter's transfer volume by the supply:

$$
v = \frac{\text{transfer volume}}{\text{supply}} \approx \frac{2.1 \times 10^{12}}{9.25 \times 10^{10}} \approx 23 \text{ per quarter}
$$

where \(v\) is the number of times an average USDT on TRON changes hands per quarter (a rough figure: supply moves during the quarter, and exchanges' internal shuffling inflates volume). Twenty-three times in about 91 days means **once every four days or so**: this is money being spent and settled, not parked.

Why here? Four reasons reinforce each other: a flat, predictable fee that big senders cover with staked energy; exchanges that offered TRC-20 as the cheap USDT network; heavy use in countries where dollars are hard to get; and the network effect of recipients who only give out `T…` addresses. The competition also thinned: Circle stopped supporting USDC on TRON (announced February 2024), so TRON is effectively a one-dollar chain.

### ⑤ Freezes, enforcement, and the companies around TRON

**The issuer can freeze.** USDT is a contract controlled by Tether, and like the Ethereum version it can freeze the balance of any address. In September 2024 TRON, Tether, and TRM Labs set up the **T3 Financial Crime Unit**; its frozen total grew from $100 million (January 2025) to $300 million (October 2025) to **more than $450 million by May 2026**. Separately, Tether reportedly froze about $344 million linked to Iran's central bank in April 2026. For honest users this is a double-edged sword: stolen funds can be stopped, and any balance can be frozen by one company's decision ([[stablecoins]]).

**The SEC case is over.** The SEC sued Justin Sun, TRON's founder, in March 2023. On **2026-03-05** the parties settled: Rainberry pays **$10 million**, and the claims against Sun and the foundations were dismissed, with no admission of wrongdoing.

**Wall Street wrappers.** SRM Entertainment took a **$100 million TRX-funded investment** in June 2025, renamed itself **Tron Inc.** (Nasdaq ticker TRON from 2025-07-17), and made Justin Sun's father, Weike Sun, its chairman; it held 365,096,845 TRX on 2025-06-30. Canary's **Staked TRX ETF (TRXS)** filed its exchange registration on 2026-09-08 ([[institutions]]).

### ⑥ Criticisms, defenses, and what Harbor could use

**Illicit finance.** *The critique:* TRM Labs attributed **more than $26 billion of about $45 billion** in illicit crypto volume in 2024 to TRON, and a 2024 UNODC report called TRON a "preferred choice" for launderers in Asia. *The defense:* criminals use TRON for the same reason everyone else does — cheap USDT transfers; illicit activity was about 1.2% of all crypto volume in 2025 (TRM); USDT on TRON can be frozen, and T3 has frozen more than $450 million. Both can be true: a highway used by millions of honest people is also used by smugglers, and the tool that stops smugglers is issuer control.

**Centralization and founder influence.** *The critique:* only 27 block producers; exchanges are among the top vote-getters (the live list on 2026-09-27 included Poloniex, HTX, Binance, and OKX); Justin Sun's influence over the ecosystem is large; and the project faced accusations of copying code in its early years. When one operator runs several SRs, fewer than nine independent parties can stall solidification (the voting demo shows this). *The defense:* SRs are re-elected by stake every six hours, so voters can replace them quickly, and the design delivers what payments need — 3-second blocks, one-minute finality, and predictable fees.

> [!REMI] Should Harbor accept USDT on TRON?
> A 25 USDT pass paid on TRON burns about 6.5 TRX; at an illustrative $0.27 per TRX (the price implied by Tron Inc.'s June 2025 deal — set your own in the demo) that is about \(6.5 \times 0.27 \approx \$1.76\), or 7% of the pass, paid by Sam. On Base the same transfer costs about $0.0007. Remi's decision: don't deploy HBR or the boats on TRON — the game's contracts, DAO, and pool live on Base — but let a payment processor accept USDT on TRON and settle to Harbor in USDC. The trust added is the processor plus Tether's freeze power, which USDC on Base shares with Circle anyway.

> [!FACT] State of play, September 2026
> About $92.5 billion of USDT (50.3%) and $94.0 billion of stablecoins in total on TRON; ~3-second blocks, ~1-minute solidification; 27 SRs re-ranked every 6 hours; energy at 100 sun since 2025-08-29; 600 free bandwidth per account per day. SEC v. Sun settled (2026-03-05, $10 million). A staked-TRX ETF registered for listing (2026-09-08). USDC is not supported on TRON.

## @analogy
Think of TRON as a toll highway built for delivery vans. The road is run by 27 toll-booth companies, elected every six hours by the people who own shares in the road; each company takes a turn waving through the next batch of vans, and a batch counts as delivered once 19 different companies have waved it along. Instead of a price that surges at rush hour, the road sells two kinds of fuel at a fixed price: *bandwidth* for the size of your van and *energy* for the work your cargo needs. Shareholders who lock up their shares get a daily fuel allowance that refills overnight; everyone else buys fuel at the pump, and the money is burned rather than paid to anyone.

Almost every van carries the same cargo: sealed envelopes of dollars printed by one company, Tether, which keeps a key to every envelope and can lock any of them on the spot. Shops along the route accept those envelopes because everybody else does.

Where the analogy breaks: a real highway operator can close a lane or turn a van around, while TRON's producers cannot rewrite a solidified block. The "fuel allowance" is not a subsidy from the road; it is paid for by the value you lock up and cannot use for 14 days. And the envelope company's lock works on any road the envelopes travel — USDT on Ethereum can be frozen in exactly the same way.

## @misconceptions
- **“TRON transfers are free.”** — Only with enough staked or delegated energy. Without it, a USDT transfer burns about 6.5 TRX (≈ 13 TRX to a new holder), and “gas-free” services charge about 1 USDT.
- **“Most USDT lives on Ethereum.”** — On 2026-09-27 TRON held about $92.5 billion (50.3%) against Ethereum's $73.4 billion by DefiLlama's count.
- **“TRON is a completely different technology from Ethereum.”** — The TVM runs Solidity, TRC-20 mirrors ERC-20, keys use secp256k1, and a USDT transfer's calldata is byte-for-byte the ERC-20 call. The consensus, fee model, and envelope differ.
- **“The SEC is still suing Justin Sun.”** — The case was settled on 2026-03-05: $10 million paid by Rainberry, other claims dismissed, no admission.
- **“Burned TRX goes to the Super Representatives.”** — Burned TRX is destroyed. SRs are paid from new issuance: 8 TRX per block to the producer and 128 TRX per block shared with voters.
- **“USDT on TRON can't be frozen because it's a different chain.”** — Tether controls the TRON contract too; T3 alone had frozen more than $450 million by May 2026.

## @takeaways
- TRON is a delegated-proof-of-stake chain: staked TRX votes in 27 Super Representatives every 6 hours; blocks every ~3 s become irreversible after 19 distinct SRs (~1 minute), and 9 silent SRs can stall that.
- Instead of a gas auction, transactions consume bandwidth and energy, obtained by staking TRX or by burning it at fixed prices (100 sun per energy since 2025-08-29): about 6.5 TRX for a USDT transfer, about 13 TRX to a new holder.
- The TVM runs Solidity: a TRON address is Ethereum's 20 bytes with a `0x41` prefix in base58check, and USDT's `transfer` calldata is identical to the ERC-20 call.
- TRON carries about half of all USDT (~$92.5 billion, September 2026), moving roughly $2.1 trillion a quarter; habits from the high-fee years, exchange support, and staked energy keep it there.
- The trade-offs are real: issuer freezes (T3: more than $450 million), heavy illicit-finance use alongside everyday payments, and concentration in 27 producers and one founder's orbit.

## @quiz
1. A USDT transfer to an address that already holds USDT needs about 65,000 energy. The sender has no staked energy but still has free bandwidth. How much TRX is burned?
   - [x] 6.5 TRX
   - [ ] 65 TRX
   - [ ] 0.65 TRX
   - [ ] 13 TRX
   > \(65{,}000 \times 100 \text{ sun} = 6{,}500{,}000\) sun, and 1 TRX = 1,000,000 sun, so 6.5 TRX. 13 TRX is the cost of a transfer to a brand-new holder; bandwidth is covered by the free daily allowance.
2. Why does sending USDT to an address that has never held it cost about twice the energy?
   - [ ] TRON charges a new-account tax to fight spam
   - [ ] The recipient's half of the fee is charged to the sender
   - [x] The contract must write a brand-new balance entry, and a zero-to-nonzero storage write costs far more than updating one
   - [ ] Super Representatives double the price for unknown addresses
   > The TVM prices storage like the EVM: creating a balance slot is much dearer than changing it (20,000 vs 2,900 gas on Ethereum). The energy price itself is flat for everyone.
3. How many Super Representatives must go silent before no block can solidify?
   - [ ] 14
   - [x] 9
   - [ ] 19
   - [ ] 27
   > Solidifying needs 19 distinct SRs (more than two-thirds of 27). With 9 silent, only 18 remain: \(27 - 19 + 1 = 9\). Nineteen is the confirmation count, not the halting count.
4. Sam's TRON address (`TG2i…ahKf`) and Ethereum address (`0x427a…9081`) come from the same teaching key. How are they related?
   - [ ] They are unrelated because TRON uses a different elliptic curve
   - [ ] The TRON address is the Keccak hash of the Ethereum address
   - [ ] The TRON address is the Ethereum address written in base64
   - [x] They are the same 20 bytes; TRON adds a 0x41 prefix and encodes in base58check
   > Both chains use secp256k1 and take the last 20 bytes of Keccak-256 of the public key. TRON wraps them as \(\texttt{0x41} \,\|\, \text{20 bytes}\) plus a checksum, in base58.
5. Which statement about USDT on TRON in September 2026 is accurate?
   - [x] About $92.5 billion — roughly half of all USDT and more than on Ethereum
   - [ ] A small share; most USDT lives on Ethereum
   - [ ] USDC is the main stablecoin on TRON
   - [ ] It cannot be frozen, because TRON has no smart contracts
   > DefiLlama counted $92.48 billion of $183.75 billion USDT on TRON (50.3%) against $73.35 billion on Ethereum. Circle stopped supporting USDC on TRON in 2024, and USDT there is a freezable TRC-20 contract.
6. Critics point to illicit-finance flows on TRON. Which is the strongest defense, as the facts present it?
   - [ ] No illicit money has ever moved on TRON
   - [ ] TRON transactions are private, so tracing them is impossible
   - [x] Criminals use TRON because USDT transfers are cheap, and USDT there can be frozen — T3 has frozen more than $450 million
   - [ ] The SEC settlement certified TRON as compliant
   > The defense concedes the flows (more than $26 billion of about $45 billion in 2024, per TRM) and argues cause and remedy: cheap transfers attract everyone, and issuer freezes work. TRON is fully transparent, and the SEC settlement certified nothing.

## @further
- [TRON developer docs: Bandwidth and energy](https://developers.tron.network/docs/bandwidth-and-energy) — how resources are earned, spent, and burned.
- [TRON developer docs: TVM vs EVM](https://developers.tron.network/docs/tvm-vs-evm) — every difference between the two virtual machines.
- [TRON developer docs: Super Representatives](https://developers.tron.network/docs/super-representatives) — elections, rewards, and brokerage.
- [TronGrid: live chain parameters](https://api.trongrid.io/wallet/getchainparameters) — the energy price, rewards, and limits quoted in this lesson.
- [DefiLlama: stablecoins by chain](https://stablecoins.llama.fi/stablecoins) — where the USDT numbers come from; check today's values.
- [Tether: T3 Financial Crime Unit update](https://tether.io/news/450-million-frozen-and-counting-t3-financial-crime-unit-continues-global-crackdown-on-illicit-crypto-flows/) — the freezing side of the stablecoin highway.

## @next
TRON and the XRPL are payment rails. The next network turns a chain into something else entirely: a single exchange, with an on-chain order book for perpetual futures, its own validators, and a token bought back with trading fees. How can a matching engine live inside consensus? [[hyperliquid]] opens it up.
