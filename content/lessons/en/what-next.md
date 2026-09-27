---
id: what-next
prereqs: open-problems, capstone, welcome
demo: what-next
short: true
---

# What Next: Builder, Researcher or Founder

## @hook
You started with twelve words and no idea what a hash was. You finish able to launch Harbor, and to say which parts of it the field has not yet solved. This last lesson turns the course into a next step: four paths, what to do in the first month on each, and how to stay right when the facts change every week.

## @bridge
[[open-problems]] ended the course's content with a map of what is still unsolved; [[capstone]] showed that you can build and launch a real system; [[welcome]] promised both at the start. This lesson builds all four ideas one last time, as habits you keep after the course: ① read the state yourself, ② verify before you trust, ③ guard the keys, ④ ask who is paid.

## @intuition
Look back at where the story began. Remi wrote down twelve words, `inspire apology lift veteran say hotel october note happy play exhibit cause` (a teaching phrase — public, never fund it), and did not know what they were for. Sam paid 25 USDC for a pass, and Remi sent 0.005 ETH back as a thank-you. Mallory sent a fake airdrop page.

> [!REMI] A last look at Harbor
> Today HBR lives at `0x81e2…DB18` on Base, with a fixed supply of 100,000,000. Five thousand players can claim 10,000,000 HBR against one 32-byte root, `0x242d…a5f8`. The launch pool of 5,000,000 HBR and 100,000 USDC opened at $0.02. Harbor Boats has 5,000 boats with a 5% royalty to the DAO. The treasury sits in a timelock at `0x31b8…fc6F`, and a 4,000,000 HBR quorum decides how it is spent, never faster than ten days. Remi's next step is the same as yours: pick one open problem Harbor touches (players' keys on Q-day, a Cup result nobody has to trust, a chain the players do not have to think about) and work on it.

You do not need to know everything to contribute. The field needs roughly four kinds of people, and each uses the course differently:

| Path | What you do | Your first month | The course you lean on |
|---|---|---|---|
| **Builder** | write, test, deploy and secure contracts and apps | fork Harbor on a testnet, with tests, an airdrop and a front end | Tiers 3–4, [[threat-model]] |
| **Researcher** | work on protocols, cryptography and mechanisms | pick one open problem, read its spec, reproduce one number | Tiers 2, 7, [[open-problems]] |
| **Founder / product** | decide what to build, for whom, under which law | requirements in numbers, a trust register, a compliance map | [[design-method]], [[regulation]] |
| **Analyst** | measure what is happening, with dates and definitions | a dated sheet of ten metrics, one unlock calendar, one trap found | [[landscape-2026]], [[supply-emissions]] |

Most people move between these paths over the years. What stays constant is the four ideas, turned into habits:

> [!KEY] Four habits that outlive the facts
> **① State:** when someone tells you a balance, a supply or a vote count, read it from the chain yourself. **② Verification:** recompute before you trust: a root, a signature, an address, a fee. **③ Ownership:** know who holds each key and what it can do, including your own. **④ Incentives:** for every actor, ask who pays them and what they would earn by cheating.

The demo below builds a plan for you: choose a path, the idea you feel least sure of and the hours you have each week.

> [!THINK] A dashboard says a new L2 holds "$5B TVL". Which of the four habits do you use first?
> Predict before you open the answer.
> ---
> ② Verification, closely followed by ④ Incentives. Ask for the source, the date and the definition: does the figure count the same tokens twice, is it bridged or native, is it measured by the chain's own team? Then ask who benefits from the number being big. L2BEAT's "value secured" and a project's own "TVL" can differ by a lot, and neither says who can upgrade the bridge ([[l2-landscape]]).

We'll take it in five parts:

- ① Builder: what to build next, in order
- ② Researcher: reading the frontier
- ③ Founder and product: validate, comply, ship
- ④ Analyst: numbers you can date
- ⑤ Staying current, and where to go next

## @mechanics

### ① Builder: what to build next, in order

The fastest way to consolidate the Build tier is to rebuild Harbor under your own name, on a testnet, with every step you skipped the first time. In order:

1. **Fork and deploy.** Rename the token, deploy it to Base Sepolia (chain id 84532) with `forge script`, verify it on Sourcify, and read it back with `cast` ([[deploy-token]], [[dev-toolchain]]). Predict the address with `createAddress(you, nonce)` first.
2. **Test the invariant.** Write the supply invariant and one fuzz test, and make them fail on a mutant before they pass on your code ([[testing]]).
3. **Run an airdrop.** Build a Merkle root over your own list and claim with a proof ([[airdrops]]).
4. **Ship a front end.** Connect a wallet, read a balance, sign a permit, and show the user a readable prompt ([[dapp-frontend]]).
5. **Attack it.** Run the vulnerability checklist on your own code, then work through public capture-the-flag exercises such as OpenZeppelin's Ethernaut ([[vulnerabilities]], [[audits]]).
6. **Threat-model it.** One attack tree, one rehearsed incident, and one line in the trust register for every key ([[threat-model]], [[opsec]]).

The tools the course used are current as of September 2026: Solidity 0.8.37, Foundry 1.8.3, OpenZeppelin Contracts 5.6.1 on npm (5.7.0 on GitHub), viem 2 and wagmi 3. Two rules from the course matter more than any tool: never put a real key in a file, and never deploy to mainnet what you have not deployed, tested and attacked on a testnet.

### ② Researcher: reading the frontier

Research in this field happens in the open, which makes it easy to start and easy to drown. Four sources carry most of it: **ethresear.ch** and **Ethereum Magicians** for proposals and arguments, **eips.ethereum.org** for the specifications themselves, the **All Core Devs** calls (notes on GitHub) for what client teams will actually ship, and **eprint.iacr.org** and **arXiv** for cryptography.

Read every proposal with three questions. What is its **status**: Draft, Review, Last Call or Final, and is it on a testnet? Who has **implemented** it, and in how many clients? What does it **assume**, and which of those assumptions would you attack? Then reproduce one number. The course's engines let you recompute the forgery against a reused Lamport signature, FOCIL's censorship probability or a Merkle proof in a few lines, and a researcher who has reproduced a result reads the next paper twice as fast. [[open-problems]] is a list of places to start: pick one that touches something you built.

### ③ Founder and product: validate, comply, ship

A founder's first job is to decide whether the product needs a chain at all, and if so, which trust it can afford. The method is the one from [[design-method]]: requirements in numbers, actors and assets, the five powers (censor, steal, freeze, upgrade, halt), the trust register, and a threat model that sends you back to the start. Run the "do you need a blockchain?" test from [[why-crypto]] honestly, and weigh the chains with explicit weights ([[choosing-a-chain]]).

Law comes before launch, not after. Draw the compliance map of activities against the countries where your users live ([[regulation]]), and read [[securities-law]] before you design a token sale or an airdrop. This course is education, not legal advice: the map tells you which questions to bring to a lawyer. Then ship small: a testnet pilot with twenty users, a mainnet launch with caps and a pause guardian, and five metrics you chose before you saw the data.

### ④ Analyst: numbers you can date

Every number in this course carries a date and a source, because crypto's numbers move weekly and are often measured by someone with an interest in them. The sources the course leaned on are a good starting kit: L2BEAT for rollups and their stages, DefiLlama for protocol value and fees, ultrasound.money for ETH supply and burn, relayscan for MEV-Boost relays and builders, Ethproofs for zk proving, Chainalysis's annual reports for thefts, and the issuers' own attestations for stablecoin reserves.

The traps are the ones from [[landscape-2026]] and [[defi-intro]]: value counted twice as it passes through several protocols, trading volume inflated by wash trades, trackers that disagree because they define "real-world asset" or "user" differently. A good analyst's note says what was measured, by whom, as of when, and never what a price will do. That last rule is not only caution: forecasts are not analysis, and this course gives no investment advice.

### ⑤ Staying current, and where to go next

The facts in this course are **as of September 2026**, and some will be wrong within months. The formulas will not be: \(xy = k\), the EIP-1559 update rule, the health factor, a Merkle proof's \(\lceil \log_2 n \rceil\) hashes and the four ideas stay true. Keep a five-step routine for every changeable fact: find the primary source, write the date, check the status (draft or final, testnet or mainnet, proposal or law), recompute it yourself, and ask for the definition.

Some dated events to watch after this course, as of September 2026: Glamsterdam forks the Sepolia testnet on October 6, 2026, with mainnet targeted for Q4 2026; Solana's Alpenglow is "expected October 2026" and not yet on mainnet; the US GENIUS Act takes effect by January 18, 2027 at the latest; the EF reassesses its post-quantum timeline in January 2027; Hegotá, with FOCIL and frame transactions, is listed for 2027; the EU's AML regulation applies from 2027 and the UK's crypto regime starts on October 25, 2027.

The sister courses go deeper where this one stopped: [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) for Bitcoin, [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) for agents and their payments, [New Finance Path](https://evidex-cloud.github.io/droplet-labs-finance-path/) for macro, ETFs and treasury companies, [Options Path](https://evidex-cloud.github.io/droplet-labs-options-path/) for derivatives, and [RWA Path](https://evidex-cloud.github.io/droplet-labs-rwa-path/) for tokenization and its law.

## @analogy
Finishing this course is like graduating from a sailing school in a busy harbor. You have your certificate: you can rig the boat, read the wind, plot a course and bring the boat home in a squall. What the school cannot give you is next season's sea. Sandbanks move, new buoys go in, a channel that was deep last year silts up. Every serious sailor reads the notices to mariners each week and corrects the charts by hand, and still checks the depth with their own sounder before trusting any chart.

The four ideas are your seamanship; the dated facts are the charts. Builders are the shipwrights, researchers the people who survey the channel and design better hulls, founders the ones who start a ferry service, and analysts the harbormaster's office that counts the ships and publishes the tide tables.

Where the analogy breaks: the sea does not care who reads the chart, but in crypto some chart makers are selling you a boat. So the habit that matters most is the sailor's oldest one: trust your own sounding line first.

## @misconceptions
- **"Finishing the course means I'm up to date."** — The ideas and formulas last; the facts are dated September 2026 and some will change within months. Keep the five-step routine for every number you reuse.
- **"I have to pick one path forever."** — Most people move between building, research, product and analysis. The four ideas carry across all of them.
- **"Reading more is the fastest way to learn."** — Rebuilding something small teaches more per hour. A forked Harbor on a testnet, with tests, will expose every gap the lessons hid.
- **"A popular protocol must be safe, and a rising price proves a design works."** — Popularity and price say nothing about who holds the keys or what the code does. The trust register and the threat model do.
- **"You need to go full-time to contribute."** — A reproduced number, a clear bug report or a well-dated analysis helps the field, and five hours a week is enough to produce one.

## @takeaways
- Four paths: builder, researcher, founder or product, analyst. Each uses the course differently, and people move between them.
- The four ideas become habits: read the state, verify before trusting, know who holds the keys, ask who is paid.
- The best next step is small and concrete: fork Harbor on a testnet, reproduce one number, write one trust register, or build one dated sheet.
- Facts are as of September 2026; formulas and ideas last. Check every changeable number against a primary source, with its date, status and definition.

## @quiz
1. A dashboard shows "$5B TVL" for a new chain. What should you ask first?
   - [ ] Whether the price of the chain's token is rising
   - [x] The source, the date and the definition, including whether any value is counted twice
   - [ ] Whether a well-known investor backs the chain
   - [ ] How many followers the project has
   > Verification comes first: who measured it, as of when, and how. TVL can double-count tokens that pass through several protocols, and bridged value says nothing about who can upgrade the bridge.
2. An EIP you want to build on shows the status "Draft". What does that tell you?
   - [ ] It is live on mainnet and will not change
   - [ ] It was rejected
   - [ ] It is final but not yet popular
   - [x] It can still change, so check which clients or testnets implement it before relying on it
   > Draft is the earliest status. FOCIL and frame transactions were both Drafts in September 2026 even though they were scheduled for a fork; a builder watches the status and the implementations.
3. Which first project teaches a new builder the most for the least risk?
   - [x] Forking Harbor on Base Sepolia with tests, an airdrop and a front end, then attacking it
   - [ ] Launching a token on mainnet with real money to learn from the market
   - [ ] Reading every lesson a second time before writing any code
   - [ ] Buying a token to understand how DeFi feels
   > A testnet fork exercises every skill in the Build tier with no money at risk, and attacking your own code shows which lessons you still need. Mainnet comes after a design has survived its threat model.
4. Which habit corresponds to Idea ② (verification)?
   - [ ] Asking who is paid by each actor
   - [ ] Keeping your seed phrase offline
   - [x] Recomputing a number, root or signature yourself before trusting it
   - [ ] Reading balances from a centralized exchange's app
   > "Don't trust, verify" is the second idea: rebuild the airdrop root, recover the signer, recompute the fee. Asking who is paid is Idea ④; guarding keys is Idea ③.

## @further
- [Ethereum Research (ethresear.ch)](https://ethresear.ch/) — where protocol proposals are argued before they become EIPs.
- [Ethereum Improvement Proposals](https://eips.ethereum.org/) — every standard and draft in this course, with its status.
- [L2BEAT](https://l2beat.com/) — rollup risk profiles and stages, the model of a dated, sourced trust register.
- [OpenZeppelin Contracts 5.x documentation](https://docs.openzeppelin.com/contracts/5.x/) — the building blocks of HBR, Harbor Boats and the DAO.
- [Ethernaut (OpenZeppelin)](https://ethernaut.openzeppelin.com/) — capture-the-flag levels for practicing the attacks from the security stage.
- [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) — the sister course for agents, wallets and machine payments.
- [Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/) — the sister course for Bitcoin.
