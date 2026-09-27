---
id: welcome
prereqs:
demo: welcome
short: true
---

# Welcome: From One Wallet to Your Own Token

## @hook
This course takes you from “what is a blockchain?” to writing, testing and launching your own token, and then on to zero-knowledge proofs and AI agents that pay their own bills. One story carries you the whole way: Remi's game studio, Harbor. Four ideas explain everything you will meet.

## @bridge
This is the first lesson, so there is nothing behind you yet, only a map. It introduces all four ideas of the course at once (① state, ② verification, ③ ownership and ④ incentives) by looking at one small payment through each of them. The next lesson, [[what-is-blockchain]], starts the real work.

## @intuition
Start with a person, not a technology.

**Remi** runs a five-person indie studio that is building *Harbor*, an online sailing game. Players are signing up from dozens of countries. Remi has two wishes. First, anyone anywhere should be able to pay for the game without a bank account in Remi's country. Second, players should really own what they earn and buy: a boat, a pass, a place in the tournament. Remi knows nothing about crypto yet. Perhaps you don't either. That is exactly where we begin.

By the end of this course Remi will have launched a token (HBR), a collection of boats that players own, a trading pool, and a DAO in which the players govern the game's treasury. You will have followed every step, and you will be able to rebuild each piece yourself.

Three characters come back in every lesson:

| Who | Role in the story | Teaching address |
|---|---|---|
| **Remi** | runs the studio; a complete beginner today | `0xF4Fc…0fd8` |
| **Sam** | Remi's friend in another country, Harbor's first paying player | `0x427a…9081` |
| **Mallory** | the attacker, who will try every trick in the book | `0x1C95…35af` |

These addresses come from **teaching keys: they are public, so never fund them.** Anyone who reads this course knows the keys, which means anything sent there can be taken by anyone.

> [!REMI] The first sale
> Sam wants to be the first paying player and buys an early-access pass for **25 USDC on Base**. USDC is a dollar stablecoin (a token that tracks the US dollar), and Base is a network built on top of Ethereum. For Sam it takes a few seconds and costs about a tenth of a cent in fees. Remi's question is the one this whole course answers: why should anyone trust that this payment really happened, and that it can't be quietly undone?

Look at that one payment through four lenses. Each lens is a question, and each question is one of the four ideas of the course.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Sam's 25 USDC payment seen through the four ideas: state, verification, ownership, incentives">
<rect x="230" y="122" width="220" height="56" rx="10" class="fx-hl"/>
<text x="340" y="146" text-anchor="middle" class="fx-t-b">Sam → Remi · 25 USDC</text>
<text x="340" y="165" text-anchor="middle" class="fx-t-sm">on Base (chain id 8453)</text>
<line x1="230" y1="130" x2="220" y2="100" class="fx-line-muted fx-dash"/>
<line x1="450" y1="130" x2="460" y2="100" class="fx-line-muted fx-dash"/>
<line x1="230" y1="170" x2="220" y2="200" class="fx-line-muted fx-dash"/>
<line x1="450" y1="170" x2="460" y2="200" class="fx-line-muted fx-dash"/>
<rect x="20" y="20" width="200" height="80" rx="8" class="fx-box"/>
<text x="34" y="44" class="fx-t-b">① State</text>
<text x="34" y="66" class="fx-t-sm">Sam −25,000,000 units</text>
<text x="34" y="84" class="fx-t-sm">Remi +25,000,000 units</text>
<rect x="460" y="20" width="200" height="80" rx="8" class="fx-box"/>
<text x="474" y="44" class="fx-t-b">② Verification</text>
<text x="474" y="66" class="fx-t-sm">every node checks the</text>
<text x="474" y="84" class="fx-t-sm">signature and re-runs it</text>
<rect x="20" y="200" width="200" height="80" rx="8" class="fx-box"/>
<text x="34" y="224" class="fx-t-b">③ Ownership</text>
<text x="34" y="246" class="fx-t-sm">only Sam's key could</text>
<text x="34" y="264" class="fx-t-sm">have signed this</text>
<rect x="460" y="200" width="200" height="80" rx="8" class="fx-box"/>
<text x="474" y="224" class="fx-t-b">④ Incentives</text>
<text x="474" y="246" class="fx-t-sm">a ~$0.001 fee pays the</text>
<text x="474" y="264" class="fx-t-sm">network; Mallory watches</text>
</svg>
<figcaption>Figure 1 · One payment, four questions. What changed (state)? How do we know (verification)? Who was allowed to do it (ownership)? Who is paid to make it happen, and who might profit from breaking it (incentives)? Every lesson in the course deepens one or two of these boxes.</figcaption>
</figure>

1. **① State: what changed?** The USDC contract keeps a table of balances. Sam's entry goes down by 25,000,000 and Remi's goes up by 25,000,000, because USDC counts in millionths of a dollar.
2. **② Verification: why believe it?** Remi doesn't have to trust Sam, a bank or the studio's own server. Anyone can check Sam's signature and re-run the transfer, and thousands of computers do exactly that.
3. **③ Ownership: who could move the money?** Only whoever holds Sam's private key, the secret number behind Sam's address. Not Remi, not Mallory, not the network's operators.
4. **④ Incentives: why does anyone bother?** Sam attaches a small fee, and the machines that order and secure transactions are paid for their work. Mallory reads the same rules, looking for a way to get paid for cheating.

There is a single line of mathematics under all four lenses. Ethereum's formal specification writes the whole system as

$$
\sigma_{t+1} = \Upsilon(\sigma_t,\, T)
$$

where \(\sigma_t\) (sigma) is the **state** at step \(t\): every balance, every piece of code and every stored value on the chain; \(T\) is one **transaction**, a signed request to change something; \(\Upsilon\) (upsilon) is the **state-transition function**, the rulebook that every computer on the network runs; and \(\sigma_{t+1}\) is the new state that results.

> [!EXAMPLE] Sam's payment as a state transition
> Suppose Sam holds 100 USDC. USDC has 6 decimals, so the contract stores \(100 \times 10^{6} = 100{,}000{,}000\) units for Sam and 0 for Remi. The transaction \(T\) says “move \(25 \times 10^{6} = 25{,}000{,}000\) units to Remi”, signed with Sam's key. The rulebook \(\Upsilon\) checks two things: the signature is really Sam's, and \(25{,}000{,}000 \le 100{,}000{,}000\). Both pass, so \(\sigma_{t+1}\) holds 75,000,000 units for Sam and 25,000,000 for Remi. The total, 100,000,000, is unchanged: nothing was created, nothing was lost.

> [!KEY] The course in one sentence
> A blockchain is a shared state \(\sigma\), a public rulebook \(\Upsilon\), and a way for strangers to agree on the order of the transactions \(T\). Everything else (wallets, tokens, rollups, DeFi, zero-knowledge proofs) is a detail of one of those three parts.

Every check in that sentence rests on a tool called a **hash**: a function that turns any data into a short, fixed-size fingerprint. Type anything below and watch its Keccak-256 fingerprint, the hash Ethereum uses everywhere:

::demo[welcome-hash]

> [!THINK] Change “25 USDC” to “26 USDC”. The fingerprint has 256 bits. How many of them do you expect to flip?
> Predict before you open the answer.
> ---
> About half. In the demo, 134 of the 256 bits change for that one-character edit, and the new fingerprint looks completely unrelated to the old one. This “avalanche” is why a 32-byte hash can stand in for a whole payment, a whole block, or a whole history. You will take it apart in [[hashes]].

We'll take it in four parts:

- ① The four ideas: the spine of the course
- ② The journey: eight tiers, twenty-three stages, one launch
- ③ How a lesson works
- ④ What you need, and the ground rules

## @mechanics

### ① The four ideas: the spine of the course

Everything in this course hangs on four ideas. Each lesson's “Where we are” box tells you which one it builds, so you always know where you stand.

| Idea | The question it answers | Built mainly in stages | In Harbor's story |
|---|---|---|---|
| ① State | What is true right now, and what is allowed to change it? | 0, 4, 5, 7, 8 | HBR balances live in one contract's storage |
| ② Verification | How do you know the state is right without trusting anyone? | 2, 3, 6, 16, 17 | Sam checks that Base's history is final |
| ③ Ownership | Who can move what, and under which conditions? | 1, 8, 9, 10, 18 | Remi's seed phrase; players' boats; the admin multisig |
| ④ Incentives | Who is paid to do each job, and who profits from breaking it? | 3, 11, 12, 13, 14 | fees, the HBR/USDC pool, Mallory's sandwich attack |

The ideas are lenses, not boxes. A single topic usually needs two of them. Consensus ([[consensus-problem]]) is verification, but it only works because validators are paid and can be punished, which is incentives. A token ([[erc20]]) is state, but what makes it valuable is who owns it and under which rules, which is ownership. When a later lesson feels complicated, ask which of the four questions it is answering. The complication usually shrinks.

### ② The journey: eight tiers, twenty-three stages, one launch

The course has **116 lessons** in **23 stages**, grouped into **8 tiers**. The tiers climb from pictures to code to design, and Harbor grows with them.

<figure>
<svg viewBox="0 0 700 320" role="img" aria-label="The eight tiers of the course from Orientation to Mastery, with Harbor's milestones">
<defs><marker id="welcome-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="155" height="100" rx="8" class="fx-hl"/>
<text x="32" y="52" class="fx-t-b">1 Orientation</text>
<text x="32" y="70" class="fx-t-sm">stages 0–1</text>
<text x="32" y="92" class="fx-t-sm">wallet, first payment,</text>
<text x="32" y="108" class="fx-t-sm">staying safe</text>
<text x="32" y="22" class="fx-t-hl">you are here</text>
<rect x="190" y="30" width="155" height="100" rx="8" class="fx-box"/>
<text x="202" y="52" class="fx-t-b">2 Foundations</text>
<text x="202" y="70" class="fx-t-sm">stages 2–3</text>
<text x="202" y="92" class="fx-t-sm">hashes, signatures,</text>
<text x="202" y="108" class="fx-t-sm">consensus</text>
<rect x="360" y="30" width="155" height="100" rx="8" class="fx-box"/>
<text x="372" y="52" class="fx-t-b">3 Ethereum</text>
<text x="372" y="70" class="fx-t-sm">stages 4–6</text>
<text x="372" y="92" class="fx-t-sm">bytes, EVM, rollups:</text>
<text x="372" y="108" class="fx-t-sm">why Harbor is on Base</text>
<rect x="530" y="30" width="155" height="100" rx="8" class="fx-ok"/>
<text x="542" y="52" class="fx-t-b">4 Build</text>
<text x="542" y="70" class="fx-t-sm">stages 7–10</text>
<text x="542" y="92" class="fx-t-sm">HBR token, Boats NFTs,</text>
<text x="542" y="108" class="fx-t-sm">security</text>
<line x1="175" y1="80" x2="188" y2="80" class="fx-line" marker-end="url(#welcome-ah)"/>
<line x1="345" y1="80" x2="358" y2="80" class="fx-line" marker-end="url(#welcome-ah)"/>
<line x1="515" y1="80" x2="528" y2="80" class="fx-line" marker-end="url(#welcome-ah)"/>
<path d="M607,130 V158 H97 V184" fill="none" class="fx-line" marker-end="url(#welcome-ah)"/>
<rect x="20" y="186" width="155" height="100" rx="8" class="fx-box"/>
<text x="32" y="208" class="fx-t-b">5 Economy</text>
<text x="32" y="226" class="fx-t-sm">stages 11–14</text>
<text x="32" y="248" class="fx-t-sm">tokenomics, the pool,</text>
<text x="32" y="264" class="fx-t-sm">DAO, Harbor Cup</text>
<rect x="190" y="186" width="155" height="100" rx="8" class="fx-box"/>
<text x="202" y="208" class="fx-t-b">6 Multichain</text>
<text x="202" y="226" class="fx-t-sm">stages 15–16</text>
<text x="202" y="248" class="fx-t-sm">Solana too? bridging</text>
<text x="202" y="264" class="fx-t-sm">HBR between chains</text>
<rect x="360" y="186" width="155" height="100" rx="8" class="fx-box"/>
<text x="372" y="208" class="fx-t-b">7 Frontier</text>
<text x="372" y="226" class="fx-t-sm">stages 17–19</text>
<text x="372" y="248" class="fx-t-sm">ZK proofs, privacy,</text>
<text x="372" y="264" class="fx-t-sm">the AI harbourmaster</text>
<rect x="530" y="186" width="155" height="100" rx="8" class="fx-gold"/>
<text x="542" y="208" class="fx-t-b">8 Mastery</text>
<text x="542" y="226" class="fx-t-sm">stages 20–21, ∞</text>
<text x="542" y="248" class="fx-t-sm">law, design,</text>
<text x="542" y="264" class="fx-t-sm">capstone launch</text>
<line x1="175" y1="236" x2="188" y2="236" class="fx-line" marker-end="url(#welcome-ah)"/>
<line x1="345" y1="236" x2="358" y2="236" class="fx-line" marker-end="url(#welcome-ah)"/>
<line x1="515" y1="236" x2="528" y2="236" class="fx-line" marker-end="url(#welcome-ah)"/>
<text x="350" y="310" text-anchor="middle" class="fx-t-sm">116 lessons · no installs until stage 7 · testnets only, never real funds</text>
</svg>
<figcaption>Figure 2 · The journey map. Tiers 1–3 build the mental model with pictures, numbers and live demos. Tier 4 is where you write code: Remi's token HBR and the Harbor Boats collection. Tiers 5–8 turn the parts into an economy, take them to other chains and the frontier, and end with launching Harbor end to end in [[capstone]].</figcaption>
</figure>

A few milestones to look forward to:

- In [[wallets-keys]] you derive Remi's wallet from twelve words, live in your browser, and see exactly how a seed phrase becomes an address.
- In [[build-erc20]] you write the HBR token from scratch, then again with a standard library in about ten lines, and test both.
- In the Economy tier the token meets the market: a launch pool of 5,000,000 HBR and 100,000 USDC, a DAO with a real quorum, and a prediction market on the Harbor Cup final.
- In the Frontier tier a player proves they own a boat without revealing which wallet, and Harbor's in-game AI agent pays one cent per call for map data.

You do not have to walk the whole path in order. Each lesson lists its prerequisites, and the demo at the end of this lesson builds a shorter route for your goal.

### ③ How a lesson works

Every lesson has the same shape, so you always know what comes next:

1. **The hook** under the title: the question, and a hint of the answer.
2. **Where we are**: where we are in the story and which of the four ideas the lesson builds.
3. **Intuition**: the picture, with no undefined jargon. The switch “Intuition only” at the top of each page hides the heavy parts; use it on a first read or on a phone.
4. **How it really works**: the precise version, with formulas, byte layouts, code, attacks with numbers, and a dated “state of play”.
5. **Try it yourself**: the main hands-on demo.
6. **Analogy, common misconceptions, key takeaways, quick quiz, further reading**, then **Up next**: the question the following lesson answers.

Inside the text you will meet callouts. A **Think first** box hides its answer until you click it: make a real guess first, because predicting is how memory forms. **Worked example** boxes do the arithmetic with real numbers. **Watch out** boxes flag traps and attacks. **Remi's project** boxes advance the story. **State of play** boxes carry dated facts.

Formulas are rendered as mathematics, and every formula comes with a plain-words legend and a worked number, like \(25 \times 10^{6} = 25{,}000{,}000\) above. Demos compute for real: hashes, signatures, addresses, raw transactions and Merkle proofs come from tested code running in your browser, not from screenshots. Anything that would need a live network (a mempool, a consensus round, a bridge) is a simulation and is labeled “simulated, no network”.

### ④ What you need, and the ground rules

**Nothing to install until stage 7.** A browser is enough for the first three tiers. From [[solidity-basics]] onward you will use a code editor, the Foundry toolkit and a test wallet funded with free test ETH on Base Sepolia (chain id 84532), a practice network where coins have no value. Mainnet, where money is real, appears only as an explanation and a checklist.

**Four ground rules:**

- **Education, not advice.** This course explains how systems work. It never tells you what to buy. Prices such as ETH at $2,700 are labeled *illustrative* and exist only so that the arithmetic has numbers in it.
- **Dated facts.** Crypto changes weekly. Every number that can change says when it was true (“as of September 2026”) and comes from a researched fact sheet. When sources disagree, the lesson says so.
- **Your keys stay yours.** Never type a real seed phrase or private key into any website, this one included. The demos use public teaching keys, and the one demo that accepts a seed phrase is pre-filled with Remi's teaching mnemonic.
- **Honesty about failure.** You will read about scams, collapses and billion-dollar hacks next to the things that work. A field this young deserves both.

> [!WARN] Mallory reads the course too
> Everything you learn here, attackers know. Phishing sites copy real wallets, fake “support” agents ask for seed phrases, and look-alike addresses sit in your history waiting to be copied. The safety lessons ([[staying-safe]]) come early for a reason: read them before you hold anything of value.

## @analogy
Think of learning to sail on a real coast. First you need a chart: where the harbors are, where the rocks are, how far it is between them. That is the journey map. Next you need a compass that works everywhere on the chart: four directions that never change, whatever water you are in. That is the four ideas. Then you keep a logbook, one voyage told from the first day to the last, so that each new skill has a place in a story. That is Remi's Harbor.

You would not learn sailing from a list of knots, and you would not learn it by being thrown into a storm. You learn it by short trips that each go a little further, with an instructor who explains why the boat does what it does. Each lesson here is one such trip: a picture first, then the precise mechanics, then your own hands on the controls in a demo.

Where the analogy breaks: the sea does not read your chart, but in crypto the “rocks” move. Some of them are placed by people like Mallory who study the same chart you do. And the chart itself is redrawn every few months as new upgrades, laws and failures arrive, which is why every fact here carries a date.

## @misconceptions
- **“You need to be a programmer or good at math to start.”** — The first three tiers need no code, and every formula comes with words and a worked number. Code begins in stage 7 and starts from zero.
- **“Crypto is really about prices and getting rich.”** — This course is about how the systems work: who can change the state, how anyone can verify it, who owns what, and why anyone is paid. Prices appear only as illustrative inputs, never as forecasts.
- **“To learn properly, I should put real money in.”** — No. Teaching keys, testnets and simulations teach everything here without risk. Real money adds stress and attracts Mallory, not understanding.
- **“Blockchain, crypto and Bitcoin mean the same thing.”** — Bitcoin is one blockchain (the sister course Satoshi Path covers it). A blockchain is a design for shared, verifiable state, and “crypto” is the whole field built on such designs.
- **“What I read here stays true.”** — Facts in this field change monthly. That's why every changeable number carries a date, and why the course teaches mechanisms, which age slowly, before headlines, which age fast.

## @takeaways
- One story runs through the course: Remi's studio builds Harbor, from a first payment to a token, an NFT collection, a pool and a DAO.
- Four ideas organize everything: ① state, ② verification, ③ ownership, ④ incentives. Each lesson names the ones it builds.
- The whole system fits in one line: \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\). The course asks who writes \(T\), who runs \(\Upsilon\), and how anyone can check \(\sigma\).
- Demos compute real cryptography in your browser; network flows are simulations and say so.
- Education, not advice: prices are illustrative, facts are dated, and you never type a real seed phrase anywhere.

## @quiz
1. Sam pays Remi 25 USDC. Which of the four ideas answers “why should Remi believe the payment happened without trusting Sam or a bank?”
   - [ ] ① State
   - [x] ② Verification
   - [ ] ③ Ownership
   - [ ] ④ Incentives
   > Verification is the question “how do you know the state is right without trusting anyone?” Anyone can check Sam's signature and re-run the transfer. State describes *what* changed, ownership *who was allowed* to change it, and incentives *why* anyone processes it.
2. USDC has 6 decimals. How many units does the USDC contract actually move for Sam's 25 USDC?
   - [x] 25,000,000
   - [ ] 25
   - [ ] 2,500,000
   - [ ] \(25 \times 10^{18}\)
   > Contracts store whole numbers of the smallest unit: \(25 \times 10^{6} = 25{,}000{,}000\). \(10^{18}\) is the scale of ETH and most other tokens, not USDC; that mix-up is a classic bug.
3. In \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\), what is \(\Upsilon\)?
   - [ ] The list of all transactions ever sent
   - [ ] The fee paid for a transaction
   - [x] The rulebook every node runs to turn the old state and a transaction into the new state
   - [ ] The new state after the transaction
   > \(\Upsilon\) is the state-transition function: it checks the transaction (signature, balance, and more) and applies it. \(T\) is the transaction and \(\sigma_{t+1}\) the resulting state.
4. A demo shows you a transaction hash next to an animation of a mempool and a block being built. What is real?
   - [ ] Both are live data from the network
   - [ ] Neither: the course uses screenshots
   - [ ] The mempool animation is live; the hash is made up
   - [x] The hash is computed for real in your browser; the network flow is a labeled simulation
   > Demos run tested cryptography locally, so hashes, signatures, addresses and raw bytes are genuine. Anything that needs a live network is simulated and says “simulated, no network”.
5. Which is the right way to practise the Build tier?
   - [ ] Import your real wallet's seed phrase into a demo to see your own address
   - [ ] Send a little real ETH to Remi's teaching address to test it
   - [x] Use a fresh test wallet and free test ETH on a testnet such as Base Sepolia
   - [ ] Deploy straight to mainnet, since test networks are not realistic
   > Testnets behave like the real network with worthless coins. Teaching keys are public, so anything sent to them can be taken by anyone, and a real seed phrase should never be typed into any website.

## @further
- [Bitcoin: A Peer-to-Peer Electronic Cash System (2008)](https://bitcoin.org/bitcoin.pdf) — the nine-page paper that started the field; readable after the next few lessons.
- [Ethereum whitepaper (ethereum.org)](https://ethereum.org/en/whitepaper/) — Vitalik Buterin's 2013 case for a general-purpose blockchain.
- [Ethereum Yellow Paper](https://ethereum.github.io/yellowpaper/paper.pdf) — the formal specification where \(\sigma\) and \(\Upsilon\) come from; heavy, but worth a glance.
- [Satoshi Path · sister course](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — Bitcoin in depth: UTXOs, Script, mining, Lightning.
- [Agent Path · sister course](https://evidex-cloud.github.io/droplet-labs-agent-path/) — AI agents, agent wallets and x402 payments in depth.

## @next
Before any wallet or token: what exactly is this shared computer that nobody owns, and why can't Mallory quietly rewrite yesterday's payment in a private copy? [[what-is-blockchain]] builds it from one spreadsheet and one hash.
