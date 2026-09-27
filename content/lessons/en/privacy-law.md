---
id: privacy-law
prereqs: zk-apps, zcash, ethereum-privacy, confidential-compute
demo: privacy-law
---

# Privacy & the Law: Tornado Cash & Selective Disclosure

## @hook
In August 2022 the US Treasury sanctioned a piece of software. Two years later a court ruled it could not do that, and in 2025 the sanctions were lifted — yet one of the software's developers was convicted on one count and still faces a retrial on the others. What does the law actually say about privacy tools, where is it heading, and can "selective disclosure" give both sides what they need? (This lesson explains; it is not legal advice.)

## @bridge
[[ethereum-privacy]] showed how Tornado Cash, Privacy Pools and Railgun work; [[zcash]] introduced viewing keys; [[confidential-compute]] showed that someone always holds a key or a machine that could see more. Now the question moves from cryptography to courts and regulators. This lesson builds Idea ③ — ownership and control: who controls the code and who controls the funds turns out to matter legally — and Idea ④ — incentives: the same tool serves people protecting their salaries and thieves laundering a hack.

## @intuition
Start with the strongest case on each side, stated the way its supporters would.

**For financial privacy.** Nobody expects their bank to publish their statement on the town hall wall. On a public blockchain, privacy tools are the only way to get what ordinary banking gives by default: salaries, donations, medical bills and savings that strangers cannot read. Immutable code with no operator is closer to a tool — or to speech — than to a business, and punishing its authors for what strangers do with it chills all open-source software.

**For anti-money-laundering (AML) rules.** Mixers are where stolen crypto goes. North Korean hackers took at least $2.02B in 2025 alone, including $1.5B from the Bybit exchange, and they launder through whatever hides the trail. Treasury said in 2022 that Tornado Cash had laundered "over $7 billion". A service that moves money for anyone, with no checks, looks to prosecutors like an unlicensed money transmitter whatever its architecture.

Three different legal questions sit underneath, and mixing them up causes most of the confusion:

1. **Can the government sanction the software itself?** (A question about sanctions law and property.)
2. **Is a developer of a non-custodial tool a money transmitter, or a launderer?** (A criminal question about a person's conduct and knowledge.)
3. **What must intermediaries — exchanges and other regulated services — do about privacy tools?** (A regulatory question about KYC, the travel rule and AML duties.)

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="Timeline of the Tornado Cash sanctions, the developer cases and the EU rules">
<line x1="112" y1="18" x2="112" y2="262" class="fx-line-muted"/>
<text x="100" y="30" text-anchor="end" class="fx-t-b">Dec 2019</text><circle cx="112" cy="26" r="5" class="fx-fill-muted"/><text x="126" y="30" class="fx-t">Tornado Cash released: immutable pools on Ethereum</text>
<text x="100" y="54" text-anchor="end" class="fx-t-b">Aug 8, 2022</text><circle cx="112" cy="50" r="5" class="fx-fill-red"/><text x="126" y="54" class="fx-t-bad">OFAC sanctions Tornado Cash ("over $7 billion" laundered)</text>
<text x="100" y="78" text-anchor="end" class="fx-t-b">May 14, 2024</text><circle cx="112" cy="74" r="5" class="fx-fill-blue"/><text x="126" y="78" class="fx-t">Netherlands: Alexey Pertsev convicted of laundering (64 months)</text>
<text x="100" y="102" text-anchor="end" class="fx-t-b">Nov 26, 2024</text><circle cx="112" cy="98" r="5" class="fx-fill-green"/><text x="126" y="102" class="fx-t-ok">Van Loon (5th Cir.): immutable contracts are not "property"</text>
<text x="100" y="126" text-anchor="end" class="fx-t-b">Mar 21, 2025</text><circle cx="112" cy="122" r="5" class="fx-fill-green"/><text x="126" y="126" class="fx-t-ok">Treasury delists Tornado Cash</text>
<text x="100" y="150" text-anchor="end" class="fx-t-b">Apr 7, 2025</text><circle cx="112" cy="146" r="5" class="fx-fill-orange"/><text x="126" y="150" class="fx-t">DOJ memo narrows unlicensed-transmitter charges</text>
<text x="100" y="174" text-anchor="end" class="fx-t-b">Jul 30, 2025</text><circle cx="112" cy="170" r="5" class="fx-fill-blue"/><text x="126" y="174" class="fx-t">Samourai Wallet founders plead guilty (unlicensed transmitting)</text>
<text x="100" y="198" text-anchor="end" class="fx-t-b">Aug 6, 2025</text><circle cx="112" cy="194" r="5" class="fx-fill-blue"/><text x="126" y="198" class="fx-t">Roman Storm: guilty on 1 count; jury hung on the other 2</text>
<text x="100" y="222" text-anchor="end" class="fx-t-b">Sept 2026</text><circle cx="112" cy="218" r="5" class="fx-fill-blue"/><text x="126" y="222" class="fx-t">Storm: retrial scheduled, not yet held; not sentenced</text>
<text x="100" y="246" text-anchor="end" class="fx-t-b">Jul 10, 2027</text><circle cx="112" cy="242" r="5" class="fx-fill-orange"/><text x="126" y="246" class="fx-t">EU AML Regulation applies (reported: no anonymous accounts at CASPs)</text>
</svg>
<figcaption>Figure 1 · Seven years of privacy law in one column. Red: sanctions; green: the sanctions undone; violet: criminal cases against developers; blue: policy for prosecutors and intermediaries. The sanctions question was settled in 2024–25; the criminal questions were not.</figcaption>
</figure>

> [!REMI] Harbor's private prize payouts
> Harbor DAO's Harbor Cup prize pool holds 50,000 HBR. Remi would like winners to withdraw prizes privately — boats and HBR delivered to stealth addresses, HBR withdrawn through a Privacy Pools-style contract with an association set — while the studio's accountant receives viewing keys for Harbor's own flows. Before shipping, Remi lists what could make Harbor a target: does Harbor hold anyone's funds? Can an admin key freeze or redirect them? Does Harbor take a fee on each withdrawal? Who is screened, and where? The main demo below turns that list into a design lab.

> [!THINK] The Fifth Circuit ruled that Tornado Cash's immutable contracts could not be sanctioned, and Treasury delisted them. Why did Roman Storm's criminal trial go ahead anyway?
> Predict before you open the answer.
> ---
> Because it answered a different question. *Van Loon* was about whether OFAC could treat immutable software as "property" to block — a question about the code. Storm's case is about a person's conduct: prosecutors argued that operating a service that moved money for others, with knowledge of what it was used for, was an unlicensed money-transmitting business and a laundering and sanctions conspiracy. Different law, a different agency (the Justice Department, not Treasury's OFAC), and a different defendant.

We'll take it in five parts:

- ① Sanctions and software: from designation to *Van Loon* to delisting
- ② Developers in court: Storm, Pertsev, Samourai and the DOJ memo
- ③ Rules for intermediaries: the travel rule, the EU AML Regulation and exchanges
- ④ Selective disclosure: viewing keys, association sets, proofs of innocence
- ⑤ Both sides, and what to watch (state of play, September 2026)

## @mechanics

### ① Sanctions and software: from designation to *Van Loon* to delisting

On **August 8, 2022** the US Treasury's Office of Foreign Assets Control (OFAC) added Tornado Cash — including the addresses of its pool contracts — to its sanctions list, saying the mixer had laundered "over $7 billion" since 2019. For US persons, interacting with a sanctioned "property" becomes illegal, so front ends and many users backed away overnight; researchers measured a drop of more than 80% in daily deposits.

Tornado Cash users sued. In ***Van Loon v. Department of the Treasury*** the Fifth Circuit held on **November 26, 2024** that the **immutable** smart contracts were not "property" under the sanctions statute: nobody could own, control or exclude others from them, so OFAC had no power to block them. On **March 21, 2025** Treasury delisted Tornado Cash.

What the ruling did *not* change: sanctions on **persons** remain, and dealing with a sanctioned person — through a mixer or any other tool — is still prohibited. The reasoning also turned on immutability: a contract that an operator can upgrade, pause or redirect is much more like property someone controls.

### ② Developers in court: Storm, Pertsev, Samourai and the DOJ memo

**Roman Storm** (a Tornado Cash co-founder) was tried in New York (SDNY, Judge Katherine Polk Failla) from July 14, 2025. On **August 6, 2025** the jury convicted him on one count — **conspiracy to operate an unlicensed money-transmitting business** — and **hung** on the other two: conspiracy to commit money laundering and conspiracy to violate sanctions. His motion for acquittal (filed September 30, 2025) was still pending in August 2026; on September 10, 2026 the court denied his motion to dismiss the hung counts under the Speedy Trial Act. **A retrial on the remaining counts is scheduled, not yet held as of September 2026**, and he has not been sentenced.

**Alexey Pertsev**, a Tornado Cash developer, was convicted of money laundering by a Dutch court on May 14, 2024 and sentenced to 64 months; he was reportedly released under conditions in February 2025 pending appeal.

**Samourai Wallet**, a Bitcoin privacy wallet with a coin-mixing feature, ended differently: its founders Keonne Rodriguez and William Hill **pleaded guilty** on July 30, 2025 to conspiracy to operate an unlicensed money-transmitting business (the laundering count was dismissed), and Rodriguez was sentenced to 60 months on November 6, 2025.

In between, on **April 7, 2025**, a Justice Department memo titled "Ending Regulation By Prosecution" said the DOJ "will no longer target virtual currency exchanges, mixing and tumbling services, and offline wallets for the acts of their end users or unwitting violations of regulations", and that unlicensed-transmitting charges under 18 U.S.C. §1960(b)(1)(A)–(B) need evidence that the defendant knew of the licensing requirement and violated it **willfully**. Knowingly transmitting criminal proceeds, §1960(b)(1)(C), stays outside that policy — and the Storm prosecution continued.

| The question | Prosecution's view | Defense and amici (DeFi Education Fund, Coin Center, EFF) |
|---|---|---|
| Is a mixer developer a money transmitter? | Operating a service that moved funds for others was an unlicensed money-transmitting business, custody or not | Writing and publishing non-custodial, immutable code is not transmitting money; FinCEN's 2019 guidance supports that |
| Who is responsible for misuse? | Developers who knew of criminal use and kept the service running share responsibility | Holding authors liable for strangers' use of open-source tools chills all software |

### ③ Rules for intermediaries: the travel rule, the EU AML Regulation and exchanges

Most rules do not target tools or developers but **regulated intermediaries** — exchanges, custodians, brokers, called VASPs by the FATF and CASPs in EU law.

- **The travel rule.** FATF Recommendation 16, applied to virtual-asset providers through Recommendation 15, requires a VASP sending a transfer to pass the originator's and beneficiary's information to the receiving VASP, as banks do for wires. FATF's July 2026 update found that 83% of surveyed jurisdictions had passed travel-rule laws (73% a year earlier), but only 34% were largely compliant with its standard for virtual assets. The EU's version has applied since December 30, 2024, reportedly with no minimum amount.
- **The EU AML Regulation** (Regulation (EU) 2024/1624) applies from **July 10, 2027**, supervised by a new EU authority, AMLA. Its Article 79 is widely reported to bar credit institutions, financial institutions and CASPs from keeping anonymous accounts or accounts that allow the holder to be anonymized, "including anonymity-enhancing coins". It does **not** ban individuals from holding privacy coins or from self-custody.
- **Exchange policy** runs ahead of law: Japan's exchanges delisted privacy coins in 2018, and Binance's possible delisting of Zcash in April 2025 drew industry objections ([[zcash]]).
- **Tax reporting** adds another channel: under the EU's DAC8 directive, service providers report EU users' transactions to tax authorities from January 1, 2026.

The numbers both sides cite come from the same analytics firms. Chainalysis estimated **$154B** received by illicit addresses in 2025 — under 1% of the volume it could attribute, with stablecoins making up 84% of illicit volume — while North Korean hacks alone took at least $2.02B. Privacy advocates read the first figure as proof that crime is a small share and that transparency already catches it; supervisors read the second as proof of what laundering tools enable.

### ④ Selective disclosure: viewing keys, association sets, proofs of innocence

The engineering answer to the policy fight is **selective disclosure**: stay private from the public, but be able to prove specific facts to specific people.

- **Viewing keys** ([[zcash]]): a user hands an auditor, tax office or bank a key that reveals their own incoming (or all) transactions — after the fact, one user at a time, at the user's choice.
- **Association sets** ([[ethereum-privacy]]): a withdrawal proves that its deposit belongs to an approved subset \(A\) of the pool, chosen by an Association Set Provider, without revealing which member.
- **Proofs of innocence**: Railgun checks at deposit time that funds do not come from listed addresses; in February 2025 this kept the zkLend exploiter out.
- **Zero-knowledge credentials** ([[zk-apps]]): prove "KYC'd by a licensed provider", "over 18" or "not on a sanctions list" without revealing the identity behind it.

What does an association set cost in privacy? If the pool holds \(n\) deposits and the provider approves \(m\) of them, an observer who sees a valid withdrawal learns only that its deposit is one of the approved:

$$
\Pr[\text{deposit } i \mid \text{proof}] = \begin{cases} 1/m & i \in A \\ 0 & i \notin A \end{cases}
$$

where \(A\) is the approved set and \(m = |A|\). The anonymity becomes

$$
H = \log_2 m \ \text{bits}, \qquad \text{privacy cost} = \log_2 n - \log_2 m = \log_2 \frac{n}{m}
$$

where \(n\) is all deposits and the cost is what honest users give up by joining the approved crowd instead of the whole one.

> [!EXAMPLE] Excluding a hack costs almost nothing; an allow-list costs a lot
> The pool holds \(n = 1{,}024\) deposits; 12 are traced to a hack. Excluding them leaves \(m = 1{,}012\): \(H = \log_2 1{,}012 = 9.98\) bits against \(\log_2 1{,}024 = 10.00\), a cost of \(\log_2(1{,}024/1{,}012) = 0.017\) bits. The 12 flagged depositors can only ragequit in public. A strict allow-list of 50 KYC'd deposits instead gives \(\log_2 50 = 5.64\) bits — Sam's crowd shrinks twentyfold.

::demo[privacy-law-assoc]

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="The disclosure spectrum from a transparent ledger to a plain mixer">
<defs><marker id="privacy-law-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="24" x2="640" y2="24" class="fx-line-thick" marker-start="url(#privacy-law-ah)" marker-end="url(#privacy-law-ah)"/>
<text x="40" y="16" class="fx-t-sm">more disclosure</text><text x="640" y="16" text-anchor="end" class="fx-t-sm">more privacy</text>
<rect x="12" y="44" width="156" height="108" rx="10" class="fx-box2"/><text x="90" y="66" text-anchor="middle" class="fx-t-b">Transparent</text><text x="90" y="88" text-anchor="middle" class="fx-t-sm">public sees everything</text><text x="90" y="106" text-anchor="middle" class="fx-t-sm">Ethereum by default</text><text x="90" y="124" text-anchor="middle" class="fx-t-sm">audit: trivial</text>
<rect x="180" y="44" width="156" height="108" rx="10" class="fx-ok"/><text x="258" y="66" text-anchor="middle" class="fx-t-b">Viewing keys</text><text x="258" y="88" text-anchor="middle" class="fx-t-sm">public: nothing</text><text x="258" y="106" text-anchor="middle" class="fx-t-sm">auditor: what you share</text><text x="258" y="124" text-anchor="middle" class="fx-t-sm">one user at a time</text>
<rect x="348" y="44" width="156" height="108" rx="10" class="fx-hl"/><text x="426" y="66" text-anchor="middle" class="fx-t-b">Association sets</text><text x="426" y="88" text-anchor="middle" class="fx-t-sm">public: 1 of m approved</text><text x="426" y="106" text-anchor="middle" class="fx-t-sm">flagged: public exit</text><text x="426" y="124" text-anchor="middle" class="fx-t-sm">ASP chooses the set</text>
<rect x="516" y="44" width="156" height="108" rx="10" class="fx-bad"/><text x="594" y="66" text-anchor="middle" class="fx-t-b">Plain mixer</text><text x="594" y="88" text-anchor="middle" class="fx-t-sm">public: 1 of n deposits</text><text x="594" y="106" text-anchor="middle" class="fx-t-sm">thieves hide here too</text><text x="594" y="124" text-anchor="middle" class="fx-t-sm">regulators' main worry</text>
<text x="340" y="182" text-anchor="middle" class="fx-t">Selective disclosure lives in the middle two boxes:</text><text x="340" y="200" text-anchor="middle" class="fx-t-sm">private from the public, provable to someone who needs to know</text>
</svg>
<figcaption>Figure 2 · The disclosure spectrum. Viewing keys and association sets keep a user hidden from the public while letting them prove specific facts — to an auditor after the fact, or to everyone as "one of the approved deposits". Whether regulators will accept these middle designs is the open question of the next few years.</figcaption>
</figure>

### ⑤ Both sides, and what to watch (state of play, September 2026)

| | Privacy advocates' strongest point | Supervisors' strongest point |
|---|---|---|
| Principle | Financial privacy is normal offline; a public ledger removes it by default | Anonymous value transfer at scale serves sanctioned states and thieves |
| Law | *Van Loon*: immutable code is not property; the DOJ's 2025 memo narrows charges | Transacting with sanctioned persons stays illegal; §1960(b)(1)(C) and laundering statutes remain |
| Evidence | Illicit flows are under 1% of attributed volume (Chainalysis, 2025) | At least $2.02B stolen by North Korea in 2025, much of it laundered |
| Design | Selective disclosure gives auditors what they need without mass surveillance | Voluntary disclosure only helps with users who choose to cooperate |

> [!FACT] Open questions to watch (as of September 2026)
> - **Storm**: the acquittal motion and the retrial on the two hung counts — scheduled, not yet held.
> - **Pertsev**: the Dutch appeal.
> - **EU AMLR**: how "anonymity-enhancing coins" and accounts that allow anonymization are interpreted when it applies on July 10, 2027, and whether exchanges delist privacy coins across the EU.
> - **Travel-rule enforcement**: most jurisdictions now have the law; only about a third comply well (FATF, July 2026).
> - **Selective disclosure**: whether regulators accept association sets, proofs of innocence and viewing keys as meaningful AML controls. The broader regulatory map — stablecoin, securities and market-structure law — comes in [[regulation]].

What should a builder like Remi think about? Not legal advice, but the recurring themes are clear: **custody** (holding other people's funds invites money-transmitter and custodian rules), **control** (admin keys, upgrades, the power to freeze — the opposite of the immutability that *Van Loon* relied on), **fees** tied to transfers, **screening** at the points you control, **jurisdiction**, and **documentation** of what the system can and cannot do. Try the combinations in the main demo below.

## @analogy
Think of a polling station. The **voting booth** has a curtain: nobody, not even the officials, may see how you vote. That is privacy, and democracies protect it on purpose. But at the **door**, an official checks that you are registered and have not voted already. Your ballot is secret; your eligibility is not.

Selective disclosure tries to build the same door for money. An association set is the registration check: "this withdrawal comes from one of the approved deposits" — without saying which. A proof of innocence is the check that your name is not on a list of banned voters. A viewing key is a receipt you may choose to show an auditor later. The mixer without any door is a booth anyone can walk into — including people who should not be voting at all — and that is what regulators object to.

Where the analogy breaks: elections have one trusted registrar set by law, while association sets can be published by anyone, and users choose which to trust — a strength for decentralization and a weakness for regulators who want a single rulebook. And a polling station has guards at the door who can stop a person; a smart contract has no guard, which is exactly why the law keeps reaching for the people who write, run or profit from the code.

## @misconceptions
- **"Tornado Cash is still sanctioned."** — Treasury delisted it on March 21, 2025, after the Fifth Circuit's *Van Loon* ruling that its immutable contracts were not sanctionable property.
- **"Roman Storm was convicted of money laundering."** — He was convicted only of conspiracy to operate an unlicensed money-transmitting business; the jury hung on laundering and sanctions. A retrial on those counts is scheduled, not yet held as of September 2026, and he has not been sentenced.
- **"After *Van Loon*, developers of privacy tools can't be prosecuted."** — *Van Loon* concerned sanctions on immutable code. Criminal charges against people for their own conduct are a separate matter, as the Storm and Samourai cases show.
- **"Using a privacy tool is illegal."** — In the US the tool itself is no longer sanctioned; what stays illegal is dealing with sanctioned persons or laundering. Rules differ by country, and the EU's 2027 rules target service providers, not individuals.
- **"Selective disclosure is a backdoor."** — A backdoor lets someone else see without your consent. Viewing keys are handed over by the user; association-set proofs reveal only membership in a set the user chose; nobody can decrypt a user's history without the user's key.
- **"The EU is banning privacy coins for everyone in 2027."** — The AML Regulation, as widely reported, stops CASPs from offering anonymous accounts and handling anonymity-enhancing coins; individuals may still hold them and use self-custody.

## @takeaways
- Three separate questions: can code be sanctioned (no, for immutable contracts, per *Van Loon*; delisted March 2025), can developers be prosecuted (yes, for their own conduct — Storm, Pertsev, Samourai), and what must intermediaries do (travel rule, EU AMLR from July 2027).
- Roman Storm: guilty on one count (unlicensed money transmitting conspiracy), jury hung on laundering and sanctions, a retrial scheduled but not yet held as of September 2026, not sentenced.
- The DOJ's April 2025 memo narrowed unlicensed-transmitter charges to willful cases but left knowingly moving criminal proceeds prosecutable.
- Selective disclosure — viewing keys, association sets, proofs of innocence, ZK credentials — keeps users private from the public while proving specific facts; excluding a few flagged deposits costs only \(\log_2(n/m)\) bits.
- For builders: custody, control, fees, screening and jurisdiction decide legal exposure far more than the cryptography does. Not legal advice.

## @quiz
1. What did the Fifth Circuit decide in *Van Loon v. Treasury* (November 2024)?
   - [ ] That mixers are legal everywhere in the United States
   - [x] That Tornado Cash's immutable smart contracts were not "property" OFAC could sanction
   - [ ] That Roman Storm was not guilty
   - [ ] That OFAC may sanction any open-source software
   > The ruling was about sanctions law and immutable code: nobody owns or controls such contracts, so they cannot be blocked as property. It did not decide anything about developers' criminal liability.
2. Which statement about Roman Storm is accurate as of September 2026?
   - [ ] He was convicted of money laundering and sentenced to 64 months
   - [ ] All charges were dropped after the DOJ memo of April 2025
   - [x] He was convicted of conspiracy to operate an unlicensed money-transmitting business; the jury hung on the other two counts; a retrial is scheduled, not yet held; he has not been sentenced
   - [ ] He pleaded guilty together with the Samourai Wallet founders
   > 64 months is Pertsev's Dutch sentence; the guilty pleas were Samourai's. Storm's case continued after the DOJ memo, which left knowingly transmitting criminal proceeds outside its policy.
3. What is the EU AML Regulation widely reported to require from July 10, 2027?
   - [ ] That individuals in the EU sell any privacy coins they hold
   - [ ] That all self-custodial wallets be registered
   - [ ] That privacy-coin blockchains be blocked by internet providers
   - [x] That crypto service providers (CASPs) do not keep anonymous accounts or handle anonymity-enhancing coins
   > The rule targets regulated intermediaries. Holding privacy coins and self-custody are not banned for individuals.
4. A privacy pool holds 1,024 deposits; an Association Set Provider excludes the 12 traced to a hack. About how much anonymity does an honest withdrawer give up?
   - [x] About 0.02 bits: \(\log_2 1{,}024 - \log_2 1{,}012\)
   - [ ] About 3.6 bits, since 12 is about \(2^{3.6}\)
   - [ ] Half of it, since the set is now split in two
   - [ ] All of it, since the ASP learns which deposit was withdrawn
   > The cost is \(\log_2(n/m) = \log_2(1{,}024/1{,}012) \approx 0.017\) bits. The ASP publishes a set; the proof never tells it which member withdrew.
5. Which of these is the *supervisors'* strongest argument in the privacy debate?
   - [ ] Illicit flows are under 1% of attributed on-chain volume
   - [ ] Immutable code cannot be owned or controlled
   - [x] Sanctioned states and hackers — North Korea took at least $2.02B in 2025 — launder through anonymity tools that serve anyone
   - [ ] Viewing keys already let auditors see everything they need
   > The other three are arguments privacy advocates make. A fair analysis states both sides' strongest points — and notes that both often rely on the same analytics data.
6. Remi designs Harbor's private prize withdrawals. Which choice most increases Harbor's legal exposure?
   - [ ] Using fixed denominations
   - [ ] Letting users share viewing keys with auditors
   - [ ] Publishing an association set that excludes hacked deposits
   - [x] Holding users' funds in a pool that Harbor's admin key can freeze or redirect
   > Custody and control are what turn "publishing code" into "running a service that moves other people's money". Fixed denominations, viewing keys and association sets affect privacy and compliance, not who controls the funds.

## @further
- [US Treasury: Tornado Cash delisting (March 2025)](https://home.treasury.gov/news/press-releases/sb0057) — the official statement ending the sanctions.
- [Van Loon v. Department of the Treasury (5th Cir., 2024)](https://www.ca5.uscourts.gov/opinions/pub/23/23-50669-CV0.pdf) — the opinion holding that immutable contracts are not sanctionable property.
- [United States v. Storm — court docket](https://www.courtlistener.com/docket/67720380/united-states-v-storm/) — filings, verdict and scheduling in the Storm case.
- [DOJ: Ending Regulation By Prosecution (April 2025)](https://www.justice.gov/dag/media/1395781/dl?inline) — the memo that narrowed charges against mixing services.
- [FATF: targeted update on virtual assets (2026)](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/targeted-updated-virtualassets-vasps-2026.html) — how far the travel rule has spread, and how well it is enforced.
- [Buterin et al., Blockchain Privacy and Regulatory Compliance: Towards a Practical Equilibrium (SSRN)](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4563364) — the Privacy Pools paper behind association sets.
- [Regulation (EU) 2024/1624 (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2024/1624/oj/eng) — the EU AML Regulation; read Article 79 for the exact wording.

## @next
The privacy stage ends here, and with it the question of what people may hide. The next stage meets a new kind of user that holds keys, signs payments and leaves a public trail of its own: software agents. Why would an AI agent need a blockchain at all? [[ai-x-crypto]] starts the story of Harbor's harbourmaster.
