---
id: zkvms
prereqs: snarks-starks, zk-rollups
demo: zkvms
---

# zkVMs & Real-Time Proving

## @hook
Writing a circuit by hand for the whole EVM is like designing a new chip for every program you want to run. A **zkVM** proves a chip instead: compile ordinary Rust to RISC-V, run it, and prove the run. In 2026 that proves an entire Ethereum block in under ten seconds on sixteen gaming GPUs, for about a cent, and Ethereum is planning to lean on it.

## @bridge
[[snarks-starks]] gave us the proof machinery: commit to polynomials, test them at random points, fold them with FRI. [[zk-rollups]] used zkVM proofs as a black box, from Base's SP1 proofs to Taiko's two-proof rule. This lesson opens that box: how a program becomes a table of CPU states, how the table becomes constraints, what it costs in GPUs, and how Ethereum plans to verify its own blocks this way. It builds Idea ② — verification: once proofs are cheap, a validator can check a block without re-executing it.

## @intuition
Think about what a CPU does, one tick at a time. It reads the instruction at the **program counter** (pc), reads a couple of registers, computes one small thing (an addition, a multiplication, a comparison), writes the result, and moves the pc on. Every tick obeys the same handful of rules.

So write the whole run down as a table, the **execution trace**: one row per clock cycle, one column per piece of CPU state (pc, registers, the current instruction, memory accesses). Proving "this program produced this output" then means proving three things about the table:

1. the first row is the correct starting state, with the program's input loaded;
2. every pair of consecutive rows obeys the CPU's rules for the instruction in the first of them;
3. the last row holds the claimed output.

Item 2 is the magic. The rules for "one step of the CPU" are the same for every program, so experts write that circuit **once**, audit it, and from then on any program compiled for that CPU can be proven without anyone writing a single constraint. The circuit from [[circuits]] was for one statement; a zkVM's circuit is for a machine.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="zkVM pipeline: program, RISC-V binary, execution trace, constraints, STARK proofs, recursion, wrapped proof, verifier">
<defs><marker id="zkvms-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="50" rx="8" class="fx-box2"/>
<text x="90" y="42" text-anchor="middle" class="fx-t-b">Rust program</text>
<text x="90" y="60" text-anchor="middle" class="fx-t-sm">e.g. an EVM client</text>
<rect x="190" y="20" width="140" height="50" rx="8" class="fx-box2"/>
<text x="260" y="42" text-anchor="middle" class="fx-t-b">RISC-V binary</text>
<text x="260" y="60" text-anchor="middle" class="fx-t-sm">standard compiler</text>
<rect x="360" y="20" width="140" height="50" rx="8" class="fx-hl"/>
<text x="430" y="42" text-anchor="middle" class="fx-t-b">execution trace</text>
<text x="430" y="60" text-anchor="middle" class="fx-t-sm">one row per cycle</text>
<rect x="530" y="20" width="130" height="50" rx="8" class="fx-hl"/>
<text x="595" y="42" text-anchor="middle" class="fx-t-b">constraints</text>
<text x="595" y="60" text-anchor="middle" class="fx-t-sm">row i → row i+1</text>
<line x1="160" y1="45" x2="186" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="330" y1="45" x2="356" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="500" y1="45" x2="526" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<rect x="20" y="120" width="190" height="56" rx="8" class="fx-blue"/>
<text x="115" y="143" text-anchor="middle" class="fx-t-b">segment proofs</text>
<text x="115" y="162" text-anchor="middle" class="fx-t-sm">STARKs, many GPUs in parallel</text>
<rect x="245" y="120" width="190" height="56" rx="8" class="fx-blue"/>
<text x="340" y="143" text-anchor="middle" class="fx-t-b">recursion</text>
<text x="340" y="162" text-anchor="middle" class="fx-t-sm">merge into one proof</text>
<rect x="470" y="120" width="190" height="56" rx="8" class="fx-ok"/>
<text x="565" y="143" text-anchor="middle" class="fx-t-b">wrap: Groth16/PLONK</text>
<text x="565" y="162" text-anchor="middle" class="fx-t-sm">~260 B, ~270k gas</text>
<path d="M595,70 L595,94 L115,94 L115,116" fill="none" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="210" y1="148" x2="241" y2="148" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="435" y1="148" x2="466" y2="148" class="fx-line" marker-end="url(#zkvms-ah)"/>
<rect x="470" y="200" width="190" height="40" rx="8" class="fx-box"/>
<text x="565" y="225" text-anchor="middle" class="fx-t">verifier: contract or client</text>
<line x1="565" y1="176" x2="565" y2="196" class="fx-line" marker-end="url(#zkvms-ah)"/>
<text x="20" y="222" class="fx-t-sm">The CPU circuit (rules for one step) is written once, audited once,</text>
<text x="20" y="238" class="fx-t-sm">and reused for every program compiled to RISC-V.</text>
</svg>
<figcaption>Figure 1 · The zkVM pipeline. The expensive, heavily parallel part is proving the trace segments; recursion merges them and a final SNARK "wrap" makes the result small enough for Ethereum ([[snarks-starks]]). The verifier sees only the program's identity, its public inputs and outputs, and the proof.</figcaption>
</figure>

Step through a tiny trace yourself. The program computes \(x^3 + x + 5\), the same statement as in [[circuits]], but now as four machine instructions:

::demo[zkvms-trace]

> [!THINK] Why do most zkVMs implement RISC-V rather than the EVM itself, even when the goal is to prove Ethereum blocks?
> Predict before you open the answer.
> ---
> Three reasons. RISC-V is small and fixed: SP1's team formally verified all 62 of its RISC-V opcodes, which would be far harder for the EVM's 256-bit words and gas rules. Ordinary compilers already target it, so any Rust, C or Go program runs unchanged. And proving an *existing* Ethereum client compiled to RISC-V gives exact Ethereum equivalence by construction, the "Type 1" of [[zk-rollups]], with no second implementation of the EVM to keep in sync. The price is overhead: each EVM step becomes many RISC-V cycles.

> [!REMI] What Harbor would prove with a zkVM
> Remi's contractor asks whether the Cup's age gate should be rewritten as a few lines of Rust in a zkVM. For that gate the answer is no: the hand-written circuit is tiny, and each player proves it on a phone, where a zkVM is too heavy. But Remi has a second problem the zkVM fits perfectly. Race results in the Harbor Cup come from the game server's physics code, and players grumble that the server could fudge them. With a zkVM, the server runs the published Rust physics engine over the recorded inputs and posts a proof that *this exact code* produced *these results*, checkable by anyone on Base for well under a cent.

We'll take it in six parts:

- ① From program to trace to proof
- ② Cycles, precompiles and continuations
- ③ The real-time proving budget
- ④ Real-time proving, 2025–26: the record
- ⑤ The L1 zkEVM plan: from optional to mandatory
- ⑥ Bugs, multiple proofs and formal verification

## @mechanics

### ① From program to trace to proof

A zkVM has two halves. The **executor** runs the program like any emulator and records the trace. The **prover** turns the trace into a proof. In between sits the constraint system, usually an **AIR** (algebraic intermediate representation): polynomial equations that relate row \(i\) to row \(i+1\). For a multiplication instruction, with a **selector** column \(s_{\text{mul}}\) that is 1 on rows executing a multiplication and 0 elsewhere:

$$
s_{\text{mul}}(i)\,\big(r_d(i{+}1) - r_a(i)\,r_b(i)\big) = 0
$$

where \(r_a(i)\) and \(r_b(i)\) are the source registers in row \(i\), \(r_d(i{+}1)\) the destination register in the next row, and the selector switches the equation off on rows that do something else. A real zkVM has one such family of equations per instruction type, plus constraints that the pc advances correctly, that registers not written stay unchanged, and that every memory read returns the last value written (checked with permutation or lookup arguments rather than row by row).

Then the STARK machinery from [[snarks-starks]] takes over. Each column is interpolated into a polynomial over a domain of \(N\) roots of unity \(\{1, \omega, \omega^2, \dots\}\), so "row \(i+1\)" becomes "evaluate at \(\omega x\)". A constraint that holds on every row means the constraint polynomial vanishes on the whole domain, whose vanishing polynomial is simply \(x^N - 1\):

$$
C\big(T(x),\, T(\omega x)\big) = Q(x)\,\big(x^{N} - 1\big)
$$

where \(T\) stands for the trace columns, \(C\) combines all the constraints, \(N\) is the number of rows and \(Q\) is the quotient the prover commits to. It is the QAP idea from [[circuits]] again, with a domain chosen so that \(Z(x)\) is trivial to evaluate. FRI then proves that the committed columns and \(Q\) have low degree.

A guest program looks like ordinary Rust. This sketch follows SP1's conventions (simplified, not compiled here): values read from the prover's input stay private, and values passed to `commit` become public outputs of the proof.

```rust
// guest program: runs inside the zkVM (simplified SP1 style)
#![no_main]
sp1_zkvm::entrypoint!(main);

pub fn main() {
    // private input: stays inside the proof
    let birth_year = sp1_zkvm::io::read::<u32>();
    // this value is also committed, so it becomes public
    let this_year = sp1_zkvm::io::read::<u32>();
    // plain 32-bit arithmetic: the zkVM's circuit already
    // constrains every RISC-V add and compare correctly
    assert!(this_year >= birth_year + 18, "not eligible");
    sp1_zkvm::io::commit(&this_year);
}
```

Compare the age gate from [[circuits]]: there the contractor had to write the range check and forgot a constraint. Here the comparison is a normal RISC-V instruction whose constraints the zkVM team wrote and audited once. The risk moves from every app developer to one widely reviewed circuit. (As in [[circuits]], a real gate would not trust a bare birth year: the program would also verify the issuer's signature on it, see [[zk-apps]].)

### ② Cycles, precompiles and continuations

A zkVM's cost is counted in **cycles**, the number of rows in the trace. Useful anchors, as published:

- ZKsync's Airbender runs at about **21.8 million cycles per second on one H100 GPU**, and proved an average Ethereum block in under 35 seconds on a single GPU (June 2025). Together these imply at most \(35 \times 21.8 \times 10^{6} \approx 7.6 \times 10^{8}\) cycles for an average block of that time: hundreds of millions of cycles per block.
- Jolt (a16z) runs its RISC-V prover at over 1.5 million cycles per second on 32 CPU cores, still labeled alpha.

Two techniques keep those numbers manageable.

**Precompiles.** Some operations are hopelessly expensive as plain RISC-V instructions: a Keccak-256 hash is a long run of 64-bit bit operations, and an ECDSA signature recovery or a BN254 pairing is thousands of field multiplications done in 32-bit pieces. An Ethereum block hashes constantly (every trie node, every storage key), so zkVMs add dedicated tables, often called chips, that prove one Keccak permutation or one curve operation as a single unit. The guest calls them like a system call, and lookups connect the chip's rows to the main CPU trace. Precompiles are where much of a zkVM's speed comes from, and also where a lot of its custom, bug-prone circuitry lives.

**Continuations and recursion.** A trace of hundreds of millions of rows is split into fixed-size **segments**. Each segment is proven separately, on as many GPUs as are available, with the machine state at each boundary committed so neighboring segments must agree. Recursion then merges the segment proofs level by level into one proof, which is wrapped in Groth16 or PLONK for Ethereum; [[zk-rollups]] worked through the aggregation tree. With enough GPUs, latency is roughly

$$
T_{\text{prove}} \approx \frac{C}{G\,r\,\eta} + t_{0}
$$

where \(C\) is the number of cycles, \(G\) the number of GPUs, \(r\) the cycles each GPU proves per second, \(\eta\) the parallel efficiency (below 1, since not everything splits perfectly), and \(t_0\) the fixed cost of aggregation and wrapping that more GPUs cannot remove.

### ③ The real-time proving budget

In July 2025 the Ethereum Foundation defined **real-time proving**: proving mainnet blocks within **10 seconds at the 99th percentile**, on at most **$100,000** of on-premises hardware drawing at most **10 kW**, fully open source, with at least **128-bit security** (100 bits accepted at first) and proofs of at most **300 KiB** with **no trusted setup**. The last conditions are why the final proof in this setting stays a hash-based STARK rather than a wrapped SNARK. The 10 kW limit is about who can prove: a well-funded home or small office, not only a data center.

Solving the latency formula for the number of GPUs gives a budget:

$$
G = \left\lceil \frac{g \cdot c}{r\,\eta\,(T - t_0)} \right\rceil
$$

where \(g\) is the gas in the block, \(c\) the RISC-V cycles per unit of gas (an assumption: it depends on the zkVM, the client and the block's contents), \(r\) and \(\eta\) as above, \(T\) the latency target and \(t_0\) the fixed overhead.

> [!EXAMPLE] Sizing a prover for an average block
> In September 2026 the L1 gas limit is 60M and blocks average about half of it, so take \(g = 30 \times 10^{6}\). Assume \(c = 25\) cycles per gas, which gives \(7.5 \times 10^{8}\) cycles, the same order as Airbender's implied figure. With \(r = 21.8 \times 10^{6}\), \(\eta = 0.8\), \(T = 10\) s and \(t_0 = 1.5\) s:
> $$
> G = \left\lceil \frac{7.5 \times 10^{8}}{21.8 \times 10^{6} \times 0.8 \times 8.5} \right\rceil = \lceil 5.06 \rceil = 6
> $$
> A full 60M-gas block needs 11 GPUs. On 16 GPUs the average block would take about \(43/16 + 1.5 \approx 4.2\) s, close to the 4.87 s mean that Brevis reported for 16 GPUs in July 2026. The work is about 43 GPU-seconds; assuming roughly $0.75 per GPU-hour (a rough figure backed out of Ethproofs' per-proof costs), that is \(43 \times 0.75 / 3{,}600 \approx \$0.009\) per block, or about $65 a day for all 7,200 blocks. Sixteen RTX 5090s cost about $100,000 including the machines around them (Brevis's figure), right at the EF's limit.

Now push the gas limit to the 200M "floor" discussed as a post-Glamsterdam target: 34 GPUs, about $210,000 of hardware, over budget. That is the real coupling between proving and scaling: **Ethereum can raise its gas limit safely only as fast as provers keep up.** Play with the assumptions:

::demo[zkvms]

### ④ Real-time proving, 2025–26: the record

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Timeline of real-time proving milestones from May 2025 to September 2026">
<line x1="40" y1="110" x2="650" y2="110" class="fx-line-thick"/>
<circle cx="70" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="220" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="300" cy="110" r="7" class="fx-fill-blue"/>
<circle cx="500" cy="110" r="7" class="fx-fill-green"/>
<circle cx="620" cy="110" r="7" class="fx-fill-green"/>
<text x="70" y="136" text-anchor="middle" class="fx-t-b">May 2025</text>
<text x="70" y="154" text-anchor="middle" class="fx-t-sm">SP1 Hypercube</text>
<text x="70" y="170" text-anchor="middle" class="fx-t-sm">93% of blocks &lt; 12 s</text>
<text x="70" y="186" text-anchor="middle" class="fx-t-sm">~160 RTX 4090</text>
<text x="220" y="66" text-anchor="middle" class="fx-t-b">Nov 2025</text>
<text x="220" y="82" text-anchor="middle" class="fx-t-sm">SP1: 99.7% &lt; 12 s</text>
<text x="220" y="98" text-anchor="middle" class="fx-t-sm">on 16 RTX 5090</text>
<text x="300" y="136" text-anchor="middle" class="fx-t-b">Dec 2025</text>
<text x="300" y="154" text-anchor="middle" class="fx-t-sm">EF: “16 minutes</text>
<text x="300" y="170" text-anchor="middle" class="fx-t-sm">to 16 seconds”</text>
<text x="500" y="50" text-anchor="middle" class="fx-t-b">July 2026</text>
<text x="500" y="66" text-anchor="middle" class="fx-t-sm">Pico Prism 2.1: 99.9% of 60M-gas</text>
<text x="500" y="82" text-anchor="middle" class="fx-t-sm">blocks &lt; 10 s on 16 GPUs;</text>
<text x="500" y="98" text-anchor="middle" class="fx-t-sm">OpenVM 2.1: p99 9.7 s on 4 GPUs</text>
<text x="620" y="136" text-anchor="middle" class="fx-t-b">Sept 2026</text>
<text x="620" y="154" text-anchor="middle" class="fx-t-sm">Ethproofs:</text>
<text x="620" y="170" text-anchor="middle" class="fx-t-sm">~$0.002–0.014</text>
<text x="620" y="186" text-anchor="middle" class="fx-t-sm">per block proof</text>
<text x="345" y="222" text-anchor="middle" class="fx-t-sm">speed solved; open problem: provable 128-bit security with proofs ≤ 300 KiB</text>
</svg>
<figcaption>Figure 2 · Sixteen months from the first public real-time claim to routine sub-10-second proofs on a handful of consumer GPUs. Always read a record with its hardware, its percentile and the gas limit of the blocks it proved.</figcaption>
</figure>

| Date | Who | Result (as reported) | Hardware |
|---|---|---|---|
| May 20, 2025 | Succinct SP1 Hypercube | 93% of mainnet blocks under 12 s, average 10.3 s | ~160 RTX 4090 (~$300–400k) |
| Nov 18, 2025 | Succinct SP1 Hypercube | 99.7% under 12 s, 95.4% under 10 s | 16 RTX 5090 |
| Dec 18, 2025 | Ethereum Foundation | "proving latency dropped from 16 minutes to 16 seconds, costs collapsed 45×" | — |
| July 28, 2026 | Brevis Pico Prism 2.1 | 99.9% of 7,200 blocks (60M gas limit) under 10 s; mean 4.87 s, P99 9.14 s | 16 GPUs |
| July 29, 2026 | Axiom OpenVM 2.1 Preview | P99 9.7 s | 4 RTX 5090 |
| Sept 27, 2026 | Ethproofs live board | Axiom 3.5 s avg (~$0.011/proof); ZisK 7.8 s (~$0.014); ZisK on 2 GPUs 8.3 s (~$0.0024) | 16 / 8 / 2 RTX 5090 |

Two cautions keep this honest. First, records are not the average: on Ethproofs' own dashboard the cohort-wide share of blocks proven within 10 seconds was 43.2% against a 70% target (September 2026). Second, speed is no longer the bottleneck. After the 2025 refutation of the proximity-gap conjectures ([[snarks-starks]]), the EF's security milestones became the hard part: 100-bit provable security with proofs of at most 600 KiB was due by the end of May 2026 and had slipped as of late September, and 128 bits with proofs of at most 300 KiB is the end-of-2026 goal. Ethproofs counted one zkVM at 128-bit provable security and two with proofs of 300 KiB or less. Per-proof costs on the board move daily and depend on how a cluster is priced: readings from the same day (September 27) run from about $0.0024 to $0.014 for individual clusters and about $0.006 for the two eligible real-time provers, so read them all as "about a cent or less".

The active roster on Ethproofs in September 2026: ZisK (spun out of Polygon in 2025), Axiom's OpenVM, Brevis's Pico, Succinct's SP1, Cysic's venus, Zilkworm/Airbender (ZKsync) and Ziren; RISC Zero's R0VM was listed as inactive.

### ⑤ The L1 zkEVM plan: from optional to mandatory

Today every Ethereum validator re-executes every block. That puts a ceiling on the gas limit: the slowest validators someone wants to keep must finish in time ([[scaling-problem]]). If validators could instead check a proof of each block, which takes milliseconds, the ceiling would move from "what a home computer can execute" to "what a prover cluster can prove", while verification stays cheap for everyone.

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="Today every validator re-executes the block; with execution proofs one prover proves it and every validator verifies">
<defs><marker id="zkvms-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="22" text-anchor="middle" class="fx-t-b">today: re-execute</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">plan: prove once, verify everywhere</text>
<rect x="100" y="36" width="120" height="34" rx="8" class="fx-box2"/><text x="160" y="58" text-anchor="middle" class="fx-t">block (60M gas)</text>
<rect x="30" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="70" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="70" y="156" text-anchor="middle" class="fx-t-sm">runs all</text>
<rect x="120" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="160" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="160" y="156" text-anchor="middle" class="fx-t-sm">runs all</text>
<rect x="210" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="250" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="250" y="156" text-anchor="middle" class="fx-t-sm">runs all</text>
<line x1="140" y1="70" x2="75" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<line x1="160" y1="70" x2="160" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<line x1="180" y1="70" x2="245" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<rect x="360" y="36" width="120" height="34" rx="8" class="fx-box2"/><text x="420" y="58" text-anchor="middle" class="fx-t">block</text>
<rect x="520" y="36" width="140" height="34" rx="8" class="fx-blue"/><text x="590" y="58" text-anchor="middle" class="fx-t">prover cluster</text>
<line x1="480" y1="53" x2="516" y2="53" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<rect x="380" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="420" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="420" y="156" text-anchor="middle" class="fx-t-sm">checks proof</text>
<rect x="470" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="510" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="510" y="156" text-anchor="middle" class="fx-t-sm">checks proof</text>
<rect x="560" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="600" y="140" text-anchor="middle" class="fx-t-sm">validator</text><text x="600" y="156" text-anchor="middle" class="fx-t-sm">checks proof</text>
<line x1="570" y1="70" x2="425" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<line x1="585" y1="70" x2="515" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<line x1="600" y1="70" x2="600" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<text x="160" y="190" text-anchor="middle" class="fx-t-sm">gas limit bound by the slowest validator</text>
<text x="510" y="190" text-anchor="middle" class="fx-t-sm">gas limit bound by provers; checking stays cheap</text>
</svg>
<figcaption>Figure 3 · Why Ethereum wants execution proofs. The work moves from thousands of re-executions to one proof, and the question "can a home validator keep up?" becomes "can someone prove it within the slot?"</figcaption>
</figure>

The plan, as the EF described it in 2025–26, moves in stages:

- **Optional proofs.** **EIP-8025, "Optional Execution Proofs"** (created September 17, 2025, status **Draft**) lets consensus clients verify execution proofs instead of re-executing. Proofs travel over the consensus network, not the EVM, with at most 4 proofs per payload and a `MAX_PROOF_SIZE` of 400 KiB. In September 2026 the EF put it in the A tier of its Hegotá wish list (second only to FOCIL), as opt-in "zkAttesters"; inclusion was not decided.
- **Expected, then mandatory.** Ethproofs lays out phases from performance (done) and security (in progress) through delayed proving and mandatory proving to "enshrined" proofs. The EF's September 2026 priorities pencil mandatory execution proofs into a placeholder fork called K\* or later, well after Hegotá (2027).
- **Several zkVMs at once.** Validators may check proofs from several independent zkVMs, so a bug in one cannot finalize a bad block alone. The inline model shows the trade-off between safety and liveness:

::demo[zkvms-multiproof]

The longer arc is **lean Ethereum** (July 2025): consensus, data and execution rebuilt on hash-based, post-quantum cryptography, with "lean execution" as a SNARK-friendly VM, "possibly RISC-V", and a target of about one gigagas per second on L1. None of it is live. As of September 2026 Ethereum still re-executes every block, and [[ethereum-roadmap]] tracks the forks.

### ⑥ Bugs, multiple proofs and formal verification

A zkVM concentrates risk: one circuit protects every program proven with it. So its bugs matter a great deal, and they happen.

> [!WARN] zkVM and prover bugs, 2025–26
> - **SP1**: a bug in the `JALR` instruction in version 6.0.2 was found by compliance tests and fixed in version 6.1.0 (May 20, 2026).
> - **Aztec**: a critical soundness flaw in its Alpha V5 proving system, disclosed August 7, 2026, would have let an attacker build a proof that passes verification for a transaction the network should reject; the team said it could not determine whether anyone exploited it.
> - **Taiko**: a $1.7M exploit of its SGX (TEE) proof path in June 2026 led it to require at least one SP1 or RISC Zero ZK proof for every proven range.
> - zkSecurity's zkbugs catalog lists 139 reproducible circuit bugs; after the 2025 proximity-gap refutations, advertised security levels themselves had to be re-derived.

The defenses stack up:

- **Formal verification.** SP1 Hypercube went live on mainnet in February 2026 with all 62 of its RISC-V opcodes formally verified against a specification. The EF-backed Verified-zkEVM effort (ArkLib, a Lean specification of RISC-V) and the EF's "better.codes" challenge (August 2026), in which AI agents submit Lean proofs, push the same way.
- **Multiple independent provers.** Base's Azul upgrade (May 2026) pairs a TEE proof with an SP1 ZK proof, and withdrawals finalize in about a day when both agree; Taiko requires two proofs of different kinds. On L1, the k-of-n rule above.
- **Diversity of what is proven.** If every zkVM proves the *same* Rust EVM client, a bug in that client is common-mode, as the \(q\) slider in the demo shows. Client diversity ([[nodes-clients]]) matters inside zkVMs too.

A last question is who runs the provers. Proof generation is a competitive service: Succinct reports about 6.3 million proofs generated with SP1 on its site, and prover networks such as Lagrange's sell proving capacity. The EF's 10 kW, $100,000 limits and its "home proving" goal exist so that, when proofs become mandatory, proving an Ethereum block does not depend on a handful of data centers.

The same machinery reaches beyond Ethereum blocks. Proving that a machine-learning model ran correctly is a zkVM-style problem at a far larger scale, still at tens to hundreds of tokens per *minute* for small models ([[verifiable-ai]]); and because the final STARK uses only hashes, zkVM proofs are one route to the post-quantum Ethereum discussed in [[open-problems]].

> [!FACT] zkVMs, as of September 2026
> - Real-time proving of Ethereum blocks is achieved on about 16 RTX 5090s (4 in a preview), at roughly a cent or less per block; the open problem is provable 128-bit security with small proofs.
> - Seven zkVMs are active on Ethproofs; Base, Taiko and Mantle already use zkVM proofs (SP1, RISC Zero) to secure L2 withdrawals.
> - L1 execution proofs are a plan: EIP-8025 is a draft, and mandatory proofs sit in a placeholder fork after Hegotá.

## @analogy
Think of a **cash register with a paper tape**. The store owner doesn't want an auditor to recount every sale, and the auditor doesn't want to trust the owner. So they agree on a certified register. Its rulebook, how each key press changes the display and the drawer, was inspected once by the regulator. Every transaction prints a line on the tape, and the tape is the trace. To audit a day, you don't redo the sales; you check that each line of the tape follows from the one before according to the rulebook, that the day started at zero, and that the total at the bottom matches the claim.

A zkVM compresses that audit into a stamp. The prover walks the tape and produces a proof, a few hundred bytes, that *every* line obeys the rulebook; anyone can check the stamp in milliseconds. New products need no new inspection, because the register never changes: that is the difference between a zkVM and a hand-written circuit, which is like certifying a new machine for every product.

The analogy breaks in instructive places. A real register's tape has thousands of lines; an Ethereum block's has hundreds of millions, which is why the audit is split across GPUs and stitched back together with recursion. The certified rulebook can itself contain a mistake, and then every audited day is wrong in the same way, which is why zkVMs are formally verified and why Ethereum wants several independent registers. And the stamp proves the tape was consistent, not that the program was the right one to run: a correctly proven buggy program is still buggy.

## @misconceptions
- **"A zkVM proves that my program is correct."** — It proves that *this* binary, run on *these* inputs, produced *this* output. If the program has a bug, the proof faithfully certifies the buggy result.
- **"Ethereum already verifies its blocks with ZK proofs."** — As of September 2026 every validator still re-executes. EIP-8025 (optional proofs) is a draft, and mandatory proofs sit in a placeholder fork after Hegotá.
- **"Real-time proving needs a data center."** — Records in 2026 used 16 consumer RTX 5090s, and one preview used 4; the EF's target caps hardware at $100,000 and 10 kW.
- **"Writing Rust instead of circuits removes circuit bugs."** — It moves them into the zkVM itself, where they affect everyone at once (SP1's `JALR` bug in 2026); that is why formal verification and multiple zkVMs matter.
- **"Speed is the remaining problem."** — Speed was largely solved in 2025–26. The open problems are provable 128-bit security with proofs of at most 300 KiB, and keeping proving decentralized.

## @takeaways
- A zkVM proves a CPU: the run becomes an execution trace (one row per cycle), and constraints check every pair of consecutive rows plus the first and last row.
- RISC-V lets ordinary compilers and existing software, including Ethereum clients, run unchanged; precompiles handle hashing and curve operations, and continuations with recursion split the work across GPUs.
- Cost scales with cycles: GPUs needed \(\approx \lceil gc / (r\eta(T - t_0)) \rceil\); an average 30M-gas block needs roughly 6–11 GPUs for 10 s and costs about a cent to prove.
- Real-time proving is achieved (99.9% of 60M-gas blocks under 10 s on 16 GPUs, July 2026); security milestones (100 then 128 provable bits) are the open work.
- Ethereum's plan moves execution proofs from optional (EIP-8025, draft) to mandatory (K\* or later), with several zkVMs and formal verification to contain bugs.

## @quiz
1. What does each row of a zkVM's execution trace represent?
   - [ ] One transaction in the block
   - [x] The machine's state at one clock cycle: pc, registers and the instruction being executed
   - [ ] One constraint of the circuit
   - [ ] One GPU in the proving cluster
   > Constraints then relate each row to the next according to the instruction's rules; the number of rows is the number of cycles, which is what proving costs scale with.
2. In the toy trace, Mallory changes the result of one cycle and computes everything after it honestly. What happens?
   - [ ] All later transition constraints fail
   - [ ] Nothing: later rows are consistent, so the proof verifies
   - [x] Exactly one transition constraint fails, and that one failure is enough to make a valid proof impossible
   - [ ] Only the boundary constraint on the first row fails
   > The altered row does not follow from the row before it, so that transition's equation is violated; later rows follow correctly from the altered one. The proof needs every constraint to hold, so one violation suffices.
3. Why do zkVMs add precompiles for Keccak-256 and elliptic-curve operations?
   - [x] Because such operations take very many RISC-V cycles, and a dedicated table proves each call as one unit far more cheaply
   - [ ] Because RISC-V cannot compute hashes at all
   - [ ] Because Ethereum's rules require precompiles to be proven separately
   - [ ] Because precompiles need no constraints
   > A Keccak permutation is a long sequence of 64-bit bit operations done in 32-bit pieces; a dedicated chip, linked to the CPU trace by lookups, is much cheaper. Precompiles are still circuits and can still have bugs.
4. A block uses \(6 \times 10^{7}\) gas; assume 25 cycles per gas, \(r = 21.8 \times 10^{6}\) cycles per GPU-second, \(\eta = 0.8\), a 10 s target and 1.5 s of fixed overhead. About how many GPUs are needed?
   - [ ] 2
   - [ ] 69
   - [ ] 160
   - [x] 11
   > \(G = \lceil (6 \times 10^7 \times 25) / (21.8 \times 10^6 \times 0.8 \times 8.5) \rceil = \lceil 10.1 \rceil = 11\). 160 was the RTX 4090 count of the first public real-time demonstration in May 2025.
5. Why would requiring 2-of-3 proofs from different zkVMs not fully protect against a bug in the Rust EVM client they all prove?
   - [ ] Because 2-of-3 is weaker than 1-of-1
   - [x] Because a bug in the shared client is common-mode: all three zkVMs faithfully prove the same wrong execution
   - [ ] Because only one zkVM can run at a time
   - [ ] Because EIP-8025 forbids more than one proof per block
   > k-of-n dilutes independent bugs in the zkVMs (2% each becomes about 0.12% for 2-of-3), not bugs in a component they share. Diversity must extend to what is proven.
6. What is the status of L1 execution proofs in September 2026?
   - [ ] Mandatory since the Fusaka upgrade
   - [ ] Live as an option in every consensus client
   - [x] EIP-8025 (optional proofs) is a draft proposed for Hegotá; mandatory proofs are pencilled into a later placeholder fork
   - [ ] Abandoned after the 2025 soundness shock
   > Speed targets are met, but the EF is still working through its security milestones. Every validator still re-executes blocks.

## @further
- [EF: Shipping an L1 zkEVM #1: Realtime Proving (July 2025)](https://blog.ethereum.org/2025/07/10/realtime-proving) — the definition of real-time proving and the path to proof-based validation.
- [EF: Shipping an L1 zkEVM #2: The Security Foundations (December 2025)](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) — the 100- and 128-bit milestones after the soundness shock.
- [EIP-8025: Optional Execution Proofs](https://eips.ethereum.org/EIPS/eip-8025) — the draft that lets consensus clients verify proofs instead of re-executing.
- [Ethproofs](https://ethproofs.org/) — live proving times, costs and security levels for each zkVM and cluster.
- [ZKsync Airbender](https://www.zksync.io/airbender) — a RISC-V zkVM's own figures for cycles per second and block proving on one GPU.
- [a16z Jolt](https://github.com/a16z/jolt) — a zkVM built on lookups and sum-check, with open code to read.

## @next
We can now prove a password, a circuit, a polynomial and a whole program. What do people actually build with that? [[zk-apps]] turns to identity, coprocessors and zkTLS, and finally lets Sam into the Harbor Cup with a proof of age and boat ownership that reveals neither.
