---
id: verifiable-ai
prereqs: agent-payments, zkvms, confidential-compute
demo: verifiable-ai
---

# Verifiable AI & Decentralized Compute

## @hook
Chartroom's payment was provable. But when the harbourmaster says “take the eastern channel”, can anyone check that the answer came from the model Remi advertised, run honestly on the question asked? A signature checks in microseconds; proving one model run can cost a thousand times the run. This lesson climbs the ladder of ways to verify AI and weighs the networks that sell compute.

## @bridge
[[agent-payments]] made the *payment* trustless. [[zkvms]] showed that any program can be proven, at a price, and [[confidential-compute]] showed hardware enclaves that attest to the code they run. This lesson points both tools at machine learning: can a model's output be verified, and can open networks supply the compute, the training and the checking? It builds Idea ② — verification: don't trust, verify, and make verifying cheap — with Idea ④, incentives, running through the compute markets and Bittensor.

## @intuition
Verification in crypto is usually cheap and exact. A signature checks in microseconds; 13 hashes prove that Sam is one of Harbor's 5,000 airdrop recipients ([[merkle-trees]]). A model's answer is different in three ways.

1. **There is no shortcut to check it.** “The eastern channel is fastest” carries no certificate. To know it came from model \(M\) on input \(x\), you must run \(M\) on \(x\) again — as costly as producing it — or use heavy cryptography.
2. **Running it again may not give the same bytes.** GPU inference is not reproducible by default: when Thinking Machines Lab (September 2025) sampled the same prompt 1,000 times at temperature 0 on Qwen3-235B, it got **80 different completions**, because the server's batch size changes the arithmetic. With “batch-invariant” kernels all 1,000 matched.
3. **The models are huge.** Billions of parameters mean billions of multiplications per token, and a cryptographic proof grows with the computation.

So there is no single answer. There is a **ladder**, and each rung trades cost and delay for how little you must trust:

- **Reputation.** Trust the operator; if it cheats you find out later, maybe. Costs nothing.
- **TEE attestation.** Run the model inside a hardware enclave that signs a report of exactly which code it runs, and have the enclave sign every answer. Near-native speed; you trust the chip vendor and whoever physically hosts the machine.
- **Re-execution (optimistic).** Post the answer with a bond; independent watchers re-run some answers; a proven mismatch costs the operator the bond. Costs occasional re-runs and a waiting period; you trust that at least one honest watcher is looking.
- **Zero-knowledge proof (ZKML).** Prove in a SNARK that \(y = M(x)\) for a committed model. You trust only mathematics, but proving costs a thousand times the run or more, so it works only for small models today.

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="The verification ladder: reputation, TEE attestation, re-execution and zero-knowledge proofs, each step trusting less and costing more">
<defs><marker id="verifiable-ai-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="14" y="30" class="fx-t-sm">less to trust ↑</text>
<rect x="10" y="206" width="155" height="62" rx="8" class="fx-box"/>
<text x="87" y="226" text-anchor="middle" class="fx-t-b">Reputation</text>
<text x="18" y="244" class="fx-t-sm">trust: the operator</text>
<text x="18" y="260" class="fx-t-sm">cost: about zero</text>
<rect x="175" y="148" width="155" height="62" rx="8" class="fx-hl"/>
<text x="252" y="168" text-anchor="middle" class="fx-t-b">TEE attestation</text>
<text x="183" y="186" class="fx-t-sm">trust: chip vendor, host</text>
<text x="183" y="202" class="fx-t-sm">cost: +1% to +30%</text>
<rect x="340" y="90" width="160" height="62" rx="8" class="fx-blue"/>
<text x="420" y="110" text-anchor="middle" class="fx-t-b">Re-execution</text>
<text x="348" y="128" class="fx-t-sm">trust: 1 honest watcher</text>
<text x="348" y="144" class="fx-t-sm">cost: re-runs + a delay</text>
<rect x="510" y="32" width="160" height="62" rx="8" class="fx-ok"/>
<text x="590" y="52" text-anchor="middle" class="fx-t-b">ZKML proof</text>
<text x="518" y="70" class="fx-t-sm">trust: mathematics</text>
<text x="518" y="86" class="fx-t-sm">cost: 1,000× or more</text>
<line x1="165" y1="210" x2="175" y2="200" class="fx-line-muted"/>
<line x1="330" y1="152" x2="340" y2="142" class="fx-line-muted"/>
<line x1="500" y1="94" x2="510" y2="84" class="fx-line-muted"/>
<line x1="10" y1="284" x2="666" y2="284" class="fx-line" marker-end="url(#verifiable-ai-ah)"/>
<text x="340" y="298" text-anchor="middle" class="fx-t-sm">cost and delay of verifying →</text>
</svg>
<figcaption>Figure 1 · The verification ladder. Each rung removes a trusted party and adds cost: reputation trusts the operator, a TEE trusts the hardware and its host, re-execution trusts that someone honest is watching, and a ZK proof trusts only mathematics — at a price that rules it out for large models in 2026.</figcaption>
</figure>

> [!REMI] Two models, two rungs
> Harbor now runs two models. The harbourmaster plans routes with a large language model; the Harbor Cup uses a small classifier to flag bot-driven boats. Remi puts them on different rungs. Route answers come from an enclave and carry a signed receipt, so any player or the DAO can check which model produced them and that the answer was not edited afterwards. The bot classifier is small enough to prove with ZKML, so a disqualified team can verify that the published model, and nothing else, judged its race. Nothing on the ladder can prove the large route model's answers in real time, and Remi's page says so plainly.

> [!THINK] Chartroom starts selling “AI-optimized tide predictions” priced for a large model, but secretly runs a cheaper small one, saving $0.008 per call. Three independent watchers each re-run 5% of answers, and a detected cheat forfeits a $50 bond. Is cheating worth it?
> Predict before you open the answer.
> ---
> No. The chance a given answer is checked by at least one watcher is \(1 - 0.95^3 \approx 14.3\%\). Cheating gains \(\$0.008 \times 0.857 \approx \$0.0069\) when unnoticed and loses \(\$50 \times 0.143 \approx \$7.13\) when caught: an expected loss of about $7.12 per cheat. But it works only if re-running gives the *same bytes* — which is why deterministic inference matters so much.

We'll take it in six parts:

- ① What “verified AI” can and cannot mean
- ② ZKML: proving that the model ran
- ③ Re-execution and optimistic ML: check only when challenged
- ④ TEE inference: the practical path in 2026
- ⑤ Decentralized compute and training: what the networks sell
- ⑥ Bittensor, incentive gaming and the state of play

## @mechanics

### ① What “verified AI” can and cannot mean

Be precise about the claim. Three different properties get called “verifiable AI”:

- **Integrity of execution:** the output \(y\) really is \(M(x)\) for a model whose weights are committed by a hash \(h_M\), and the input really was \(x\). This is what the ladder addresses.
- **Confidentiality:** nobody saw the input, or the weights. TEEs, and ZK with private inputs, can add this.
- **Quality:** the answer is *good*. No proof system checks that. It is judged by evaluations, reputation and markets.

A useful way to compare the rungs is the verification overhead as a multiple of the run itself:

$$
C_{\text{verify}} = \rho \times C_{\text{run}}
$$

where \(C_{\text{run}}\) is the cost of producing one answer, \(C_{\text{verify}}\) the extra cost of making it verifiable, and \(\rho\) the method's overhead factor: roughly 0 for reputation, 0.01–0.3 for a GPU enclave, \(q \times m\) for re-execution when each of \(m\) watchers re-runs a fraction \(q\) of answers, and around \(10^{3}\) or more for a ZK proof of a small language model.

> [!EXAMPLE] What verification would add to one chart
> Suppose one AI-generated chart costs Chartroom about $0.002 of GPU time (an illustrative figure). A tuned enclave at +5%: \(0.05 \times 0.002 = \$0.0001\). Re-execution with \(q = 0.05\), \(m = 3\): \(0.15 \times 0.002 = \$0.0003\). A ZK proof at \(\rho \approx 1{,}000\): \(1{,}000 \times 0.002 = \$2\) — two hundred times the one-cent price. The ladder is not a ranking of virtue; it is a menu priced by what the answer is worth.

Re-execution has a hidden requirement: **determinism**. If honest re-runs can differ, a mismatch proves nothing. The fix found in 2025 is batch-invariant versions of three GPU kernels (RMSNorm, matrix multiply and attention); in Thinking Machines' test that made 1,000 runs identical, at a cost of 42 s instead of 26 s for the benchmark workload in vLLM, about 1.6× slower. Bit-exact results also require the same GPU architecture, kernels, software versions and sampling seed.

### ② ZKML: proving that the model ran

ZKML turns a neural network into a circuit ([[circuits]]) and proves its execution like any other program ([[zkvms]]). The pipeline:

1. **Quantise** the model: floating-point weights become integers in a finite field \(\mathbb{F}_p\), because circuits only add and multiply field elements.
2. **Arithmetise**: matrix multiplications become constraints; non-linear functions (ReLU, softmax) become lookup tables.
3. **Commit** to the weights (\(h_M\)) and the input, **prove** that the output follows, and **verify** — off chain in seconds, or on chain through a small SNARK wrapper (about 270,000 gas for a Groth16 wrapper in SP1's documentation).

The cost is summarized by an overhead factor:

$$
\kappa = \frac{T_{\text{prove}}}{T_{\text{native}}}
$$

where \(T_{\text{prove}}\) is the time to generate the proof and \(T_{\text{native}}\) the time to simply run the model on the same hardware budget.

> [!EXAMPLE] Proving a GPT-2-class model
> Lagrange's DeepProve (ePrint 2026/1112) proves GPT-2 (124M parameters) at about 174 tokens per minute on a single setup. Natively, a model that small generates a few thousand tokens per second on one GPU; taking 3,000 per second as an illustrative figure, \(\kappa \approx \frac{3{,}000 \times 60}{174} \approx 1{,}034\) — three orders of magnitude. A 300-token answer takes \(300 / 174 \approx 1.7\) minutes to prove versus a tenth of a second to generate. Verification is fast: 1–3.7 s.

The record as of September 2026: Modulus Labs measured roughly 1,000× overhead for a small network in 2023 and later about 180× with its own prover; zkLLM (ACM CCS 2024) proved a full 13B-parameter inference in under 15 minutes with proofs under 200 kB; DeepProve reached about 86 tokens per minute on Gemma-3 and 1,855 tokens per minute distributed; EZKL compiles ONNX models to Halo2 circuits and suits small models such as classifiers. **Nothing proves 70B-plus chat models at interactive speed.**

> [!DEEP] The proven model is the quantised model
> A circuit computes with fixed-point integers, so the model it proves is a quantised copy of the float model you trained. The two can disagree on edge cases, and the rounding choices become part of the specification. A ZKML proof therefore says “this quantised model, with this hash, produced this output” — which is exactly what you want for a Harbor Cup verdict, as long as the quantised model is the one you published and tested.

### ③ Re-execution and optimistic ML: check only when challenged

The optimistic idea from [[optimistic-rollups]] works for models too. **opML** (arXiv 2401.17555, January 2024) runs inference natively, posts the result with a bond, and opens a challenge window. A challenger who disagrees starts a bisection game that narrows the dispute to a single instruction of a fraud-proof virtual machine, which the chain can check. Security needs at least one honest verifier inside the window, and the price is latency: the answer is final only when the window closes.

**EigenAI** (mainnet alpha September 30, 2025; paper arXiv 2602.00182, January 2026) goes the other way on determinism: it serves bit-exact inference on a fixed GPU architecture, so checking is a byte comparison. Watchers can request re-computation; a TEE with a threshold-released key and EigenLayer slashing (live since April 17, 2025) back it up.

Most schemes do not re-run everything; they **spot-check**. If each of \(m\) independent watchers re-runs a given answer with probability \(q\), a cheat is detected with probability

$$
P = 1 - (1 - q)^{m}
$$

and a rational operator cheats only if it pays on average:

$$
\begin{aligned}
\E[\text{cheat}] &= g\,(1 - P) - S\,P \\
\text{cheating loses} &\iff S > g\,\frac{1 - P}{P}
\end{aligned}
$$

where \(g\) is what the operator saves or gains per cheated answer and \(S\) the bond it loses when caught (\(\E\) is the expectation).

With the THINK numbers — \(q = 0.05\), \(m = 3\), \(g = \$0.008\) — \(P = 0.1426\) and the break-even bond is \(0.008 \times 0.857 / 0.143 \approx \$0.048\) per answer; any larger bond makes cheating a loss. With a single watcher checking 1%, the break-even bond rises to \(0.008 \times 0.99 / 0.01 = \$0.79\). Two conditions hide in this formula: the bond must actually be slashable when the cheat is proven (the cost-of-corruption logic of [[restaking]]), and audits must be indistinguishable from normal requests, or the operator simply behaves when watched.

::demo[verifiable-ai-spot]

### ④ TEE inference: the practical path in 2026

For large models, the enclave is the rung that works today. A confidential GPU (NVIDIA H100, H200 or Blackwell parts) cannot attest alone; it is paired with a CPU confidential VM (Intel TDX or AMD SEV-SNP). At boot the hardware measures firmware, kernel and application; the application generates a signing key inside the enclave and binds its hash into the attestation report; a verifier checks the vendor's certificate chain, the measurements against a reproducible build, and a fresh nonce ([[confidential-compute]]). From then on every answer can carry a **receipt**:

$$
\sigma = \operatorname{Sign}_{\mathsf{sk}_E}\big(H(h_M \,\|\, H(x) \,\|\, H(y))\big)
$$

where \(\mathsf{sk}_E\) is the enclave's key (its public half is in the attestation), \(h_M\) the model's hash, \(x\) the prompt, \(y\) the output and \(H\) a hash function (Keccak-256 here). For the harbourmaster's route answer the demo below computes the digest `0x155e…b8fa` and a signature that recovers to the enclave address `0x4dCA…f4a5` (teaching key); change one word of the answer and the same signature recovers to `0x0466…92A2`.

::demo[verifiable-ai-receipt]

Overhead is small when the stack is tuned. Vendors report “~0.5%–5%” (Phala) and “approximately 5–10% latency” (NEAR AI). Independent measurements found 4–8% throughput loss on H100s, but another study measured 22–28% slower time-to-first-token for H100s under TDX, and one found 1–3% on Blackwell when configured correctly versus 30–40% with standard settings. In production: NEAR AI Cloud (December 3, 2025; nodes with 8× H200 and TDX; signed responses), Phala's dstack (TDX plus H100/H200/B200; about 10,000 cloud users at the end of 2025, 398 of them paying), EigenCompute (alpha), Oasis ROFL (July 2025). Checking a raw Intel attestation quote on chain costs about 4–5 million gas; wrapping the check in a SNARK brings it to roughly 0.5 million (Automata, via SP1 or RISC Zero) — a real TEE-plus-ZK hybrid.

> [!WARN] “TEE-verified” means “trust Intel, AMD, NVIDIA and the data center”
> Enclaves resist a malicious operating system, not a person with the machine in hand. In 2025–26, memory-bus interposers broke them: Battering RAM (~$50, October 2025), TEE.fail (under $1,000, October 28, 2025: forged TDX quotes that passed Intel's own verification, and secrets extracted from BuilderNet), DDRop (~$159, September 2026). Intel calls physical attacks out of scope. And an attestation covers only the code inside: if the enclave forwards the prompt to an external model API, that inference is not attested at all.

### ⑤ Decentralized compute and training: what the networks sell

**Compute marketplaces** match people who need GPUs with people who own them, settle payment on chain, and often top up providers' income with newly issued tokens. The largest in 2026: Akash (a burn-and-mint token model since March 23, 2026), Render (on Solana since November 2023, with an AI compute network added in 2025), io.net (an 800M token cap and revenue-funded buy-and-burn; its token about 97% below its peak), Aethir. Their **measured fees over the year to September 27, 2026** (DefiLlama) were modest: Aethir about $72.9M (on-chain deposits; how much is outside demand is unclear), Chutes about $3.7M, Akash about $2.0M, Render about $1.9M. Two former “decentralized compute” projects, Hyperbolic and Spheron, now market themselves as ordinary GPU clouds.

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="A compute marketplace: buyers pay through a marketplace contract to GPU providers, verifiers check the work, and token emissions subsidize supply">
<defs><marker id="verifiable-ai-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="90" width="150" height="60" rx="8" class="fx-hl"/>
<text x="85" y="114" text-anchor="middle" class="fx-t-b">Buyers</text>
<text x="85" y="134" text-anchor="middle" class="fx-t-sm">agents, apps, labs</text>
<rect x="240" y="84" width="200" height="72" rx="8" class="fx-box2"/>
<text x="340" y="106" text-anchor="middle" class="fx-t-b">Marketplace contract</text>
<text x="340" y="124" text-anchor="middle" class="fx-t-sm">matching, escrow,</text>
<text x="340" y="140" text-anchor="middle" class="fx-t-sm">payment settlement</text>
<rect x="520" y="90" width="150" height="60" rx="8" class="fx-box"/>
<text x="595" y="114" text-anchor="middle" class="fx-t-b">GPU providers</text>
<text x="595" y="134" text-anchor="middle" class="fx-t-sm">data centers, homes</text>
<line x1="160" y1="112" x2="236" y2="112" class="fx-line-ok" marker-end="url(#verifiable-ai-ah2)"/>
<text x="198" y="104" text-anchor="middle" class="fx-t-ok">fees</text>
<line x1="440" y1="112" x2="516" y2="112" class="fx-line-ok" marker-end="url(#verifiable-ai-ah2)"/>
<text x="478" y="104" text-anchor="middle" class="fx-t-ok">jobs + pay</text>
<rect x="250" y="8" width="180" height="44" rx="8" class="fx-btc"/>
<text x="340" y="28" text-anchor="middle" class="fx-t-b">Token emissions</text>
<text x="340" y="44" text-anchor="middle" class="fx-t-sm">new tokens every day</text>
<path d="M430,30 H595 V86" fill="none" class="fx-line-btc fx-dash" marker-end="url(#verifiable-ai-ah2)"/>
<text x="512" y="22" text-anchor="middle" class="fx-t-btc">subsidy to supply</text>
<path d="M595,150 V170 H85 V154" fill="none" class="fx-line fx-dash" marker-end="url(#verifiable-ai-ah2)"/>
<text x="470" y="165" text-anchor="middle" class="fx-t-sm">results</text>
<rect x="270" y="200" width="140" height="48" rx="8" class="fx-ok"/>
<text x="340" y="220" text-anchor="middle" class="fx-t-b">Verifiers</text>
<text x="340" y="238" text-anchor="middle" class="fx-t-sm">attestation, spot checks</text>
<line x1="340" y1="200" x2="340" y2="160" class="fx-line-hl" marker-end="url(#verifiable-ai-ah2)"/>
<text x="348" y="192" class="fx-t-hl">slash cheats</text>
</svg>
<figcaption>Figure 2 · A compute marketplace. Providers are paid from two sources: customers' fees (green) and newly issued tokens (orange, dashed). How much of the orange is replaced by green over time is the question every token-funded network must answer — the subject of [[depin]].</figcaption>
</figure>

**Decentralized training** is a harder problem: training needs constant communication between machines, and home internet is slow. The algorithmic basis is DiLoCo (Google DeepMind, November 2023), which cut communication about 500-fold. Epoch AI (December 29, 2025) estimated that the largest decentralized training runs use about **1,000× less compute than frontier models**, but that this compute is growing about 20× a year versus about 5× for the frontier. If both trends held,

$$
t = \frac{\ln G}{\ln\!\left(g_d / g_f\right)} = \frac{\ln 1{,}000}{\ln 4} \approx 5 \text{ years}
$$

where \(t\) is the time to close the gap, \(G = 1{,}000\) the current compute gap, and \(g_d = 20\), \(g_f = 5\) the yearly growth factors of decentralized and frontier training compute. That is an extrapolation, not a forecast: growth rates this steep rarely hold for five years.

The projects show both the progress and the gap. Prime Intellect's INTELLECT-2 (32B parameters, May 2025) used decentralized reinforcement learning, but INTELLECT-3 (106B, November 2025) was trained on 512 H200s in **one centralized cluster**. Nous Research's Psyche coordinates training on Solana. Templar's Covenant-72B (March 2026) reportedly had more than 70 participants, each running eight B200s — hardly home machines. Pluralis-8B trained across 330 mostly consumer GPUs at about 63% of a centralized H100 baseline's efficiency. Gensyn's RL Swarm is no longer actively maintained.

### ⑥ Bittensor, incentive gaming and the state of play

**Bittensor** is the largest attempt to pay for machine intelligence with a token. It is divided into **subnets** (the code caps them at 128; about 129 were active including the root in September 2026). In each subnet, **miners** produce work — model outputs, inference, predictions — and **validators** score them; *Yuma Consensus* takes a stake-weighted median of the validators' scores and clips outliers, so a single validator cannot inflate its friends. Since **dTAO** (February 13, 2025) each subnet has its own “alpha” token, and the market for those tokens steers how emissions are split between subnets. The first halving in mid-December 2025 cut issuance from 1 to 0.5 TAO per 12-second block:

$$
E_{\text{day}} = \frac{86{,}400}{12} \times 0.5 = 3{,}600 \text{ TAO}
$$

where \(86{,}400\) is the number of seconds in a day and 12 seconds the block time. Each subnet's share is split 18% to its owner, 41% to miners and 41% to validators and their stakers.

Who pays the miners? One index (SubConnect, August 2026) counted about 24 subnets earning roughly $28–35M a year of external revenue, against about $300M a year of emissions: \(28/300 \approx 9\%\) to \(35/300 \approx 12\%\). Other estimates range widely. Either way, **most of what miners earn is newly issued tokens, not customers' money.**

Paying by *score* invites optimizing the score. Known failure modes: miners tuned to what validators measure rather than to usefulness, validators copying each other's weights, and self-reported usage — one subnet (Chutes) claimed about 160B tokens a day in April 2026 while the traffic visible on OpenRouter was about 6.8B. Governance is contested too: Covenant AI, which ran several subnets, left around April 10, 2026, alleging centralized control. A Grayscale filing for a Bittensor trust product (December 30, 2025) had not produced a US ETF by September 2026.

> [!FACT] Verifiable AI and decentralized compute, as of September 2026
> - **In production:** TEE inference with attestation and signed responses (NEAR AI Cloud, Phala; EigenCompute in alpha).
> - **Early:** deterministic re-execution with slashing (EigenAI, mainnet alpha); opML as research and small deployments.
> - **Small models only:** ZKML — GPT-2- and Gemma-3-class models at tens to hundreds of tokens per minute; none for 70B-plus chat at interactive speed.
> - **Far behind the frontier:** decentralized training, about 1,000× less compute (Epoch AI).
> - **Live but subsidized:** compute marketplaces and Bittensor, whose customer revenue is small next to token emissions.

The honest summary: **the verification that works today is the one that trusts hardware**, the verification that trusts only mathematics works only for small models, and most “decentralized AI” networks still pay suppliers mainly in newly printed tokens. For Harbor that means signed enclave receipts for route answers, a ZK-proven bot classifier for the Harbor Cup, and no token of its own for compute. Sister course [Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) goes deeper into attestation and validation for agents.

## @analogy
Imagine you hire a navigator to plot your course across a dangerous strait, and you are not a navigator yourself. How can you know the course is really theirs, and really computed, rather than copied off a napkin?

You have four options. You can hire a navigator with a good name and hope (reputation). You can have the navigator work in a sealed chart room built by a famous instrument maker, whose brass seal stamps every chart that leaves it — trustworthy unless someone got into the room with a crowbar (the TEE). You can post the chart on the harbour wall with a deposit attached, and let any other navigator who redoes it and finds a mistake claim the deposit (re-execution). Or you can demand that the navigator hand over a mathematical certificate that anyone can check in a minute, which takes the navigator a week to write (a ZK proof). The sealed room is quick and cheap; the certificate is ironclad and slow; the deposit works only if other navigators are really watching and would plot the exact same line.

Where the analogy breaks: two honest navigators often draw slightly different lines, while two honest GPUs can be made to agree bit for bit — and must, or the deposit scheme falls apart. And none of the four tells you whether the course is *wise*: a certificate proves the navigator followed their method, not that the method was good.

## @misconceptions
- **“Verifiable AI proves the answer is correct.”** — It proves, at best, that a specific model produced a specific output from a specific input. Whether that output is good is a question for evaluations and reputation.
- **“ZK proofs can verify ChatGPT-class answers.”** — As of September 2026 the best systems prove GPT-2- and Gemma-3-class models at tens to hundreds of tokens per minute; nothing proves 70B-plus chat models at interactive speed.
- **“If it runs in a TEE, not even the host can cheat.”** — Physical interposer attacks (Battering RAM, TEE.fail, DDRop) broke enclave guarantees for attackers with hands on the hardware, and vendors treat physical attacks as out of scope.
- **“Just re-run the model and compare.”** — Standard GPU inference is not bit-reproducible; 1,000 runs at temperature 0 gave 80 different outputs in one test. Re-execution needs deterministic kernels and a fixed hardware and software stack.
- **“Decentralized networks already train frontier models.”** — The largest decentralized runs use about 1,000× less compute than the frontier, and the best-known large recent model from a decentralization-focused lab was trained in one centralized cluster.
- **“Bittensor miners are paid by customers.”** — By one August 2026 index, external revenue covered only about 9–12% of emissions; most miner income is newly issued TAO.

## @takeaways
- Checking a model's output needs either a re-run or a proof; there is no signature-style shortcut, and default GPU inference is not even reproducible.
- The verification ladder trades cost for trust: reputation (≈ free), TEE (+1–30%, trust the hardware and host), re-execution (\(q \times m\) re-runs plus a delay, trust one honest watcher), ZKML (≈ 1,000×+, trust only maths).
- Spot checks work when \(S > g(1 - P)/P\) with \(P = 1 - (1 - q)^m\), the bond is really slashable, and audits look like normal traffic.
- In 2026 TEE inference is the production path, ZKML fits small models, and a signed receipt binds model hash, prompt and output to an attested key.
- Decentralized training is about 1,000× behind the frontier; compute networks and Bittensor still pay suppliers mostly in emissions, not customer revenue.

## @quiz
1. Why can't the harbourmaster's answer be verified the way a signature is?
   - [ ] Because language-model outputs are encrypted
   - [x] Because nothing about the answer is cheap to check: confirming it came from model \(M\) on input \(x\) means re-running \(M\) or producing a costly proof
   - [ ] Because blockchains cannot store text
   - [ ] Because signatures only work for payments
   > A signature carries a certificate that verifies in microseconds. A model output carries none; the verifier must redo the work, trust hardware that attests to it, or check a proof that is expensive to make.
2. Three watchers each independently re-run 5% of answers. What is the probability that a given cheated answer is checked by at least one of them?
   - [ ] 5%
   - [ ] 15%
   - [x] About 14.3%
   - [ ] About 85.7%
   > \(P = 1 - (1 - 0.05)^3 = 1 - 0.857 = 0.143\). It is a little less than \(3 \times 5\% = 15\%\) because the watchers sometimes check the same answer; 85.7% is the chance it goes unchecked.
3. A route answer carries a signature from a key that an attested enclave generated. What does that establish?
   - [x] That code measured in the attestation signed this exact model hash, prompt and output — assuming the chip vendor and the host are honest
   - [ ] That the route is the fastest one
   - [ ] That nobody, including someone with physical access, could have tampered with the enclave
   - [ ] That the model was proven correct with a zero-knowledge proof
   > The receipt binds \(h_M\), the prompt and the output to the enclave's key. It says nothing about quality, and physical attacks such as TEE.fail show that the hardware trust assumption is real.
4. Which statement about ZKML is accurate as of September 2026?
   - [ ] Frontier chat models are routinely proven in real time
   - [ ] ZK proofs of models are impossible to verify on chain
   - [ ] Proving costs about the same as running the model
   - [x] Small models (classifiers, GPT-2- and Gemma-3-class LLMs) can be proven, at tens to hundreds of tokens per minute
   > DeepProve proves GPT-2 at about 174 tokens per minute and Gemma-3 at about 86 on one setup — roughly three orders of magnitude slower than native. That is fine for a Harbor Cup classifier, not for a large chat model.
5. What does the evidence say about decentralized training?
   - [ ] It already matches the compute of frontier labs
   - [x] The largest runs use about 1,000× less compute than the frontier, though that compute is growing faster
   - [ ] It has stopped growing since 2024
   - [ ] It needs no communication between machines
   > Epoch AI (December 2025): about 1,000× less compute, growing about 20× a year versus about 5× at the frontier. Extrapolating gives about five years to parity — an extrapolation, not a forecast.
6. After Bittensor's December 2025 halving, blocks every 12 seconds issue 0.5 TAO. What is the daily emission, and roughly how much of it did external revenue cover by one August 2026 estimate?
   - [ ] 7,200 TAO, fully covered by revenue
   - [ ] 1,800 TAO, about half covered
   - [x] 3,600 TAO, with external revenue about 9–12% of emissions
   - [ ] 3,600 TAO, with revenue about three times emissions
   > \(86{,}400 / 12 \times 0.5 = 3{,}600\) TAO a day. One index put external revenue at about $28–35M a year against about $300M of emissions. 7,200 TAO a day was the pre-halving rate.

## @further
- [DeepProve: proving LLM inference (ePrint 2026/1112)](https://eprint.iacr.org/2026/1112) — the state of the art in ZKML, with GPT-2 and Gemma-3 numbers.
- [opML: optimistic machine learning on blockchain (arXiv 2401.17555)](https://arxiv.org/abs/2401.17555) — fraud proofs and bisection applied to model inference.
- [EigenAI: deterministic, verifiable inference (arXiv 2602.00182)](https://arxiv.org/abs/2602.00182) — bit-exact re-execution backed by a TEE and slashing.
- [Thinking Machines: Defeating nondeterminism in LLM inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) — why re-running a model gives different bytes, and the fix.
- [TEE.fail](https://tee.fail/) — the 2025 memory-bus attack on Intel TDX, AMD SEV-SNP and GPU attestation flows.
- [Epoch AI: how far can decentralized training scale?](https://epoch.ai/gradient-updates/how-far-can-decentralized-training-over-the-internet-scale) — the 1,000× gap and its growth rates.
- [Bittensor emissions documentation](https://www.bittensor.com/docs/concepts/emissions) — subnets, halving and how emissions are split.

## @next
Compute networks pay GPU owners in new tokens before customers arrive, hoping demand will follow. The same bet builds wireless hotspots, street-mapping cameras and weather stations. When does a token-subsidized physical network turn into a real business? [[depin]] follows the money: burn-and-mint, subsidy ratios and revenue versus emissions.
