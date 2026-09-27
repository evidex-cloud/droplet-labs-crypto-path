---
id: circuits
prereqs: zk-intuition
demo: circuits
---

# From Program to Circuit: Arithmetization & R1CS

## @hook
A proof system cannot read Python, Solidity or Rust. It checks exactly one kind of thing: equations over a finite field. So every program must first be flattened into equations: \(x^3 + x + 5 = 35\) becomes four tiny constraints, and a correct run becomes one polynomial that divides another. Forget a single equation and the proof will certify a lie.

## @bridge
[[zk-intuition]] proved one hand-picked fact: knowledge of a discrete logarithm, with a protocol designed just for it. Harbor needs "over 18 and owns a boat", and a rollup needs "this EVM batch was executed correctly" ([[zk-rollups]]). Nobody can design a new protocol for every statement. The universal trick is **arithmetization**: turn any computation into a system of equations, then build one proof system for systems of equations. This lesson builds Idea ② — verification — by showing what, exactly, a ZK proof checks.

## @intuition
Think about how a teacher checks a long calculation. The teacher does not redo the whole thing from scratch. The student writes every intermediate line down, and the teacher checks that each line follows from the ones before: "line 3 is line 1 times line 2", "line 4 is line 3 plus 5". If every line is right and the last line says 35, the answer is right.

A **circuit** is exactly that checklist, written as equations. Take the statement Vitalik Buterin used to explain SNARKs in 2016: *"I know an \(x\) such that \(x^3 + x + 5 = 35\)."* (The answer is \(x = 3\), but pretend it were a secret.) First **flatten** the expression into steps with at most one multiplication each:

1. \(\text{sym}_1 = x \cdot x\)
2. \(y = \text{sym}_1 \cdot x\)
3. \(\text{sym}_2 = y + x\)
4. \(\text{out} = \text{sym}_2 + 5\)

Each step is a **gate**, and each gate becomes one **constraint**, an equation that must hold. The prover's filled-in worksheet is the **witness**: every wire's value, \(x = 3\), \(\text{sym}_1 = 9\), \(y = 27\), \(\text{sym}_2 = 30\), \(\text{out} = 35\). The verifier checks the equations and that \(\text{out}\) equals the public claim, 35. Nothing else: no loops, no memory, no instruction pointer. Just "do these numbers satisfy these equations?"

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="x cubed plus x plus five flattened into four gates with the witness values on the wires">
<defs><marker id="circuits-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="80" height="44" rx="8" class="fx-btc"/>
<text x="60" y="112" text-anchor="middle" class="fx-t-b">x = 3</text>
<text x="60" y="128" text-anchor="middle" class="fx-t-sm">private</text>
<circle cx="170" cy="60" r="24" class="fx-box"/><text x="170" y="66" text-anchor="middle" class="fx-t-b">×</text>
<circle cx="290" cy="60" r="24" class="fx-box"/><text x="290" y="66" text-anchor="middle" class="fx-t-b">×</text>
<circle cx="410" cy="114" r="24" class="fx-box"/><text x="410" y="120" text-anchor="middle" class="fx-t-b">+</text>
<circle cx="530" cy="114" r="24" class="fx-box"/><text x="530" y="120" text-anchor="middle" class="fx-t-b">+5</text>
<rect x="590" y="92" width="80" height="44" rx="8" class="fx-hl"/>
<text x="630" y="112" text-anchor="middle" class="fx-t-b">35</text>
<text x="630" y="128" text-anchor="middle" class="fx-t-sm">public</text>
<path d="M100,104 L146,68" class="fx-line" marker-end="url(#circuits-ah)"/>
<path d="M100,110 C130,100 140,80 150,76" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="194" y1="60" x2="262" y2="60" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="228" y="50" text-anchor="middle" class="fx-t-hl">sym₁ = 9</text>
<path d="M100,122 C180,150 240,120 272,78" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="312" y1="70" x2="388" y2="104" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="360" y="72" class="fx-t-hl">y = 27</text>
<path d="M100,130 C200,190 330,170 388,126" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="434" y1="114" x2="502" y2="114" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="468" y="104" text-anchor="middle" class="fx-t-hl">sym₂ = 30</text>
<line x1="554" y1="114" x2="586" y2="114" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="170" y="24" text-anchor="middle" class="fx-t-sm">gate 1</text>
<text x="290" y="24" text-anchor="middle" class="fx-t-sm">gate 2</text>
<text x="410" y="160" text-anchor="middle" class="fx-t-sm">gate 3</text>
<text x="530" y="160" text-anchor="middle" class="fx-t-sm">gate 4</text>
<text x="340" y="214" text-anchor="middle" class="fx-t-sm">witness w = [1, x, out, sym₁, y, sym₂] = [1, 3, 35, 9, 27, 30]</text>
</svg>
<figcaption>Figure 1 · Flattening. The program becomes four gates, and a run becomes the numbers on the wires. The verifier never re-runs anything: it checks that each gate's equation holds for these numbers and that the output wire carries the public value 35.</figcaption>
</figure>

Two more ideas complete the picture.

**Everything lives in a finite field.** The numbers are not ordinary integers but elements of \(\mathbb{F}_p\), the integers modulo a prime \(p\) that you met with elliptic curves in [[signatures]]. Fields give you division (every nonzero number has an inverse) and fixed-size numbers, which proof systems need. The price is that arithmetic wraps around: in \(\mathbb{F}_{97}\), \(15 - 18 = 94\). Ethereum's SNARK precompiles use the BN254 scalar field, a prime of 254 bits, so the wrap happens far away but it still happens, and it causes real bugs.

**Programs lose their control flow.** A circuit has no "if" and no loop. A branch becomes arithmetic: "if \(b\) then \(u\) else \(v\)" is written \(b \cdot u + (1 - b) \cdot v\), together with the constraint \(b(b-1) = 0\) that forces \(b\) to be 0 or 1. A loop is unrolled up to a fixed maximum. Costs turn upside down: a multiplication is one constraint, while a comparison like "age ≥ 18" needs the number split into bits, one constraint per bit.

> [!THINK] In a circuit, which is cheaper: multiplying two 254-bit numbers, or checking that a number is at most 255?
> Predict before you open the answer.
> ---
> The multiplication: it is one constraint, since the field does it natively. "At most 255" means proving the number is a sum of 8 bits: 8 constraints saying each bit is 0 or 1, plus one saying they add up. Hash functions designed for normal CPUs, full of bit operations, cost thousands to tens of thousands of constraints; the whole Tornado Cash withdrawal circuit is about 28,000. That is why ZK systems prefer "SNARK-friendly" hashes that are pure field arithmetic, and why [[zkvms]] add special tables for common operations.

> [!REMI] Harbor's first circuit
> Remi hires a contractor to write the eligibility check for the Harbor Cup gate. The first draft is a few lines: take the player's age as a private input, compute \(d = \text{age} - 18\), and prove that \(d\) fits in 8 bits, so it is between 0 and 255 and therefore not negative. It compiles, the tests pass, and in part ⑥ Mallory, who is 15, walks straight through it.

We'll take it in six parts:

- ① Arithmetic circuits over a finite field
- ② R1CS: every constraint as one row of three matrices
- ③ From R1CS to a QAP: four checks become one polynomial identity
- ④ PLONKish circuits: gates with selectors, wires and lookups
- ⑤ Circuit languages: Circom, Noir, Halo2
- ⑥ Under-constrained circuits and wrap-around: the classic bugs

## @mechanics

### ① Arithmetic circuits over a finite field

An **arithmetic circuit** over \(\mathbb{F}_p\) is a directed graph of addition and multiplication gates, with constants and input wires. A **statement** fixes some wires as public (the output 35) and leaves others private (the input \(x\)). The prover claims: *there exists an assignment of all wires that satisfies every gate.* That assignment is the witness.

Why a prime field and not integers? Proof systems encode wire values into polynomials and curve points, which requires exact division and a bounded size. The field size also sets how much a random check can miss (the Schwartz–Zippel bound in [[snarks-starks]]), so real systems use large or specially structured primes:

| Field | Size | Used by |
|---|---|---|
| \(\mathbb{F}_{97}\) | 7 bits | this course's examples (small enough to print) |
| BN254 scalar field | 254 bits | Groth16 and PLONK verifiers on Ethereum (precompiles `0x06`–`0x08`) |
| BLS12-381 scalar field | 255 bits | Zcash, Ethereum's KZG blob commitments |
| Goldilocks, BabyBear, Mersenne-31 | 64, 31, 31 bits | STARK-based zkVMs, which trade field size for speed |

> [!EXAMPLE] Wrap-around in two fields
> "Age minus 18" for a 15-year-old: in \(\mathbb{F}_{97}\), \(15 - 18 \equiv 94\). In the BN254 field, \(15 - 18 \equiv r - 3\), a 77-digit number. Neither is negative, because fields have no "negative". A circuit that tests "is \(d\) small?" must say precisely what *small* means, which is the whole story of ⑥.

### ② R1CS: every constraint as one row of three matrices

The first widely used format for circuits is the **rank-1 constraint system** (R1CS), used by Groth16 and by Circom. Put every wire into one witness vector \(\mathbf{w}\), starting with the constant 1. Each constraint says *(a linear combination of wires) × (a linear combination of wires) = (a linear combination of wires)*. Stack the coefficients into three matrices and the whole circuit is

$$
(A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}
$$

where \(\mathbf{w}\) is the witness vector, \(A\), \(B\) and \(C\) are \(m \times n\) matrices (\(m\) constraints, \(n\) wires), each row picks out the three linear combinations of one constraint, and \(\circ\) multiplies entry by entry. "Rank 1" refers to each row being a single product.

For our circuit, \(\mathbf{w} = [1, x, \text{out}, \text{sym}_1, y, \text{sym}_2] = [1, 3, 35, 9, 27, 30]\) and the rows are:

| Row | Gate | \(A_i\) | \(B_i\) | \(C_i\) | Check with \(x = 3\) |
|---|---|---|---|---|---|
| 1 | \(\text{sym}_1 = x \cdot x\) | [0,1,0,0,0,0] | [0,1,0,0,0,0] | [0,0,0,1,0,0] | \(3 \times 3 = 9\) ✓ |
| 2 | \(y = \text{sym}_1 \cdot x\) | [0,0,0,1,0,0] | [0,1,0,0,0,0] | [0,0,0,0,1,0] | \(9 \times 3 = 27\) ✓ |
| 3 | \(\text{sym}_2 = y + x\) | [0,1,0,0,1,0] | [1,0,0,0,0,0] | [0,0,0,0,0,1] | \(30 \times 1 = 30\) ✓ |
| 4 | \(\text{out} = \text{sym}_2 + 5\) | [5,0,0,0,0,1] | [1,0,0,0,0,0] | [0,0,1,0,0,0] | \(35 \times 1 = 35\) ✓ |

Rows 3 and 4 show a useful fact: an addition is "multiply by 1". Additions are almost free in R1CS, because a whole linear combination fits inside one row; real compilers fold them into neighboring rows or remove them. What costs is the number of multiplications. The inline compiler below flattens any expression one gate per operation, so you can see the structure; notice that \((x + 1)^8\) takes 7 multiplications this way, where repeated squaring would need only 3.

::demo[circuits-compile]

### ③ From R1CS to a QAP: four checks become one polynomial identity

Checking \(m\) rows one by one is fine for four constraints and hopeless for the millions in an Ethereum block. The **quadratic arithmetic program** (QAP) packs all rows into polynomials. Assign row \(i\) to the point \(x = i\). For each wire \(j\), interpolate the column of \(A\) into the polynomial \(A_j(x)\) that takes value \(A_{ij}\) at \(x = i\) (Lagrange interpolation, the tool behind Reed–Solomon codes in [[data-availability]]); do the same for \(B\) and \(C\). Weight by the witness:

$$
A(x) = \sum_{j} w_j A_j(x), \quad B(x) = \sum_{j} w_j B_j(x), \quad C(x) = \sum_{j} w_j C_j(x)
$$

where \(w_j\) is the value of wire \(j\). At \(x = i\), \(A(i)B(i) - C(i)\) is exactly row \(i\)'s check. So *all rows hold* if and only if \(A(x)B(x) - C(x)\) is zero at \(x = 1, 2, 3, 4\), which means it is divisible by the **vanishing polynomial** \(Z(x) = (x-1)(x-2)(x-3)(x-4)\):

$$
A(x)\,B(x) - C(x) = H(x)\,Z(x)
$$

where \(H(x)\) is the **quotient** the prover computes and hands over (in committed form). One divisibility statement now carries all \(m\) constraints.

> [!EXAMPLE] The numbers over \(\mathbb{F}_{97}\)
> With \(\mathbf{w} = [1, 3, 35, 9, 27, 30]\), computed with the course engine:
> $$
> \begin{aligned}
> A(x) &= 11x^3 + 87x^2 + 56x + 43 \\
> B(x) &= 33x^3 + 92x^2 + 75x + 94 \\
> C(x) &= 19x^3 + 24x^2 + 7x + 56 \\
> Z(x) &= x^4 + 87x^3 + 35x^2 + 47x + 24 \\
> H(x) &= 72x^2 + 44x + 61 \quad (\text{remainder } 0)
> \end{aligned}
> $$
> These are Vitalik's 2016 rational polynomials reduced mod 97. His quotient was \(H = -3.444x^2 + 17.055x - 3.666\), that is \(-\tfrac{31}{9}x^2 + \tfrac{307}{18}x - \tfrac{11}{3}\), and each fraction reduces to one coefficient above: \(-\tfrac{31}{9} \equiv 72\), \(\tfrac{307}{18} \equiv 44\), \(-\tfrac{11}{3} \equiv 61 \pmod{97}\). Spot check at \(x = 5\): \(A(5)B(5) - C(5) = 90 \times 7 - 59 = 571 \equiv 86\), and \(H(5)Z(5) = 44 \times 24 = 1{,}056 \equiv 86\). Equal.
>
> Now a cheater with \(x = 4\) who still claims 35: rows 1–3 hold (16, 64, 68), row 4 says \(68 + 5 = 73 \ne 35\). Division by \(Z(x)\) leaves the remainder \(71x^3 + 59x^2 + 5x + 59 \ne 0\), and at \(x = 5\) the two sides are 50 and 92.

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Sketch: the honest T(x) crosses zero at x = 1, 2, 3, 4; the cheater's misses x = 4">
<defs><marker id="circuits-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="120" x2="640" y2="120" class="fx-axis" marker-end="url(#circuits-ah2)"/>
<text x="630" y="140" text-anchor="end" class="fx-t-sm">x</text>
<line x1="140" y1="114" x2="140" y2="126" class="fx-line"/><text x="140" y="142" text-anchor="middle" class="fx-t-sm">1</text>
<line x1="260" y1="114" x2="260" y2="126" class="fx-line"/><text x="260" y="142" text-anchor="middle" class="fx-t-sm">2</text>
<line x1="380" y1="114" x2="380" y2="126" class="fx-line"/><text x="380" y="142" text-anchor="middle" class="fx-t-sm">3</text>
<line x1="500" y1="114" x2="500" y2="126" class="fx-line"/><text x="500" y="142" text-anchor="middle" class="fx-t-sm">4</text>
<path d="M80,30 C110,90 125,120 140,120 C170,120 200,40 260,120 C300,190 340,180 380,120 C420,60 460,70 500,120 C520,150 560,200 600,210" fill="none" class="fx-line-ok"/>
<path d="M380,120 C420,40 470,30 500,58 C520,80 560,120 600,150" fill="none" class="fx-line-bad fx-dash"/>
<circle cx="140" cy="120" r="5" class="fx-fill-green"/><circle cx="260" cy="120" r="5" class="fx-fill-green"/><circle cx="380" cy="120" r="5" class="fx-fill-green"/><circle cx="500" cy="120" r="5" class="fx-fill-green"/>
<circle cx="500" cy="58" r="5" class="fx-fill-red"/>
<text x="512" y="52" class="fx-t-bad">cheater: T(4) ≠ 0</text>
<text x="60" y="20" class="fx-t-ok">honest T(x) = A·B − C: zero at every constraint point</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">zero at 1, 2, 3, 4 ⇔ divisible by Z(x) = (x−1)(x−2)(x−3)(x−4)</text>
</svg>
<figcaption>Figure 2 · A sketch over the real numbers (the actual arithmetic is mod \(p\)). Each constraint point is a place where \(T(x) = A(x)B(x) - C(x)\) must vanish. An honest witness makes \(T\) a multiple of \(Z\); a cheater's \(T\) misses at least one root, so no polynomial \(H\) exists with \(T = H \cdot Z\).</figcaption>
</figure>

Why is this progress? Because a polynomial identity can be tested at a **single random point**. Two different polynomials of degree \(d\) agree on at most \(d\) points, so if the verifier evaluates both sides at a random \(\tau\) in a huge field and they match, the identity almost certainly holds. That one-point check, done blindly inside elliptic-curve points so the prover cannot aim at \(\tau\), is the core of Groth16. The workbench shows it with \(\tau\) in plain sight:

::demo[circuits]

### ④ PLONKish circuits: gates with selectors, wires and lookups

R1CS fixes one shape per row. **PLONK** (2019) and its descendants, called **PLONKish** arithmetization, use one universal gate equation per row, switched by constant **selectors**:

$$
q_L\,a + q_R\,b + q_O\,c + q_M\,a\,b + q_C = 0
$$

where \(a\), \(b\), \(c\) are the row's left input, right input and output wires, and the selectors \(q_L, q_R, q_O, q_M, q_C\) are fixed numbers chosen when the circuit is built: \((q_M, q_O) = (1, -1)\) makes a multiplication gate, \((q_L, q_R, q_O) = (1, 1, -1)\) an addition gate, \(q_C\) adds a constant. Our statement becomes five rows:

| Row | Gate | \(a, b, c\) | Selectors | Value |
|---|---|---|---|---|
| 1 | multiply | 3, 3, 9 | \(q_M = 1,\ q_O = -1\) | \(9 - 9 = 0\) ✓ |
| 2 | multiply | 9, 3, 27 | \(q_M = 1,\ q_O = -1\) | 0 ✓ |
| 3 | add | 27, 3, 30 | \(q_L = q_R = 1,\ q_O = -1\) | 0 ✓ |
| 4 | add constant 5 | 30, 0, 35 | \(q_L = 1,\ q_O = -1,\ q_C = 5\) | \(30 - 35 + 5 = 0\) ✓ |
| 5 | public output | 35, 0, 0 | \(q_L = 1,\ q_C = -35\) | 0 ✓ |

The gates alone are not enough: nothing yet says that the 9 coming out of row 1 is the same 9 going into row 2. **Copy constraints** (the wiring) add exactly that, seven equalities here, such as \(a_1 = b_1 = b_2 = b_3\) (every use of \(x\)) and \(c_1 = a_2\). PLONK proves them all at once with a permutation argument.

Two extensions made PLONKish systems dominant. **Custom gates** add terms (for example \(a^5\) for hash rounds) so one row does more work. **Lookup arguments** (plookup 2020, LogUp 2022, Lasso 2023) prove "this value appears in a fixed table": a range check "\(d\) is between 0 and 255" becomes one lookup into the table \(\{0, \dots, 255\}\) instead of nine constraints, and zkVMs use lookups to implement whole CPU instructions ([[zkvms]]).

### ⑤ Circuit languages: Circom, Noir, Halo2

Nobody writes matrices by hand. Three families of tools dominate:

- **Circom** (iden3): a language of *signals* and *templates*, compiled to R1CS and usually proven with Groth16 or PLONK via snarkjs. Tornado Cash's circuits were written in it.
- **Noir** (Aztec): a Rust-like language compiled to an intermediate form (ACIR) and proven by a pluggable backend such as Aztec's UltraHonk. ZKPassport writes its passport circuits in Noir.
- **Halo2** (Zcash): a Rust library for PLONKish circuits with custom gates and lookups, used for Zcash's Orchard pool.

Here is the cubic statement in Circom (illustrative, not compiled here):

```circom
pragma circom 2.1.0;

// Prove knowledge of x with x^3 + x + 5 = out (out is public)
template Cubic() {
    signal input x;       // private input: the witness
    signal output out;    // public: the verifier plugs in 35
    signal x2;
    signal x3;
    x2 <== x * x;         // constraint: x2 = x * x
    x3 <== x2 * x;        // constraint: x3 = x2 * x
    out <== x3 + x + 5;   // linear: no multiplication needed
}

component main = Cubic();
```

The operator `<==` does two things at once: it computes the value for the witness *and* adds the equation as a constraint. Circom also has `<--`, which only computes a value and adds no constraint. That operator exists for good reasons (some values, such as bit decompositions or inverses, are easy to check but awkward to compute with field operations), and it is behind the classic bug in ⑥.

> [!DEEP] Circuits versus zkVMs
> Hand-written circuits are the fastest way to prove one fixed statement: a passport check or a privacy-pool withdrawal might be tens of thousands of constraints. For large, changing programs such as an Ethereum client, the industry moved to **zkVMs**: a circuit that implements a CPU once (usually RISC-V), so ordinary Rust programs can be proven without writing any constraints ([[zkvms]]). The trade-off is overhead: a zkVM pays for the whole CPU on every instruction.

### ⑥ Under-constrained circuits and wrap-around: the classic bugs

A proof shows only that *the constraints* hold. If the constraints allow a witness the programmer never intended, the proof will certify it. That is an **under-constrained circuit**, and it is the classic ZK bug. Here is Harbor's first draft of the age gate:

```circom
// fragment: Harbor's age gate, first draft (BUGGY)
signal input age;               // private
signal d;
signal bits[8];
d <== age - 18;
for (var i = 0; i < 8; i++) {
    bits[i] <-- (d >> i) & 1;   // computed, NOT constrained
}
var sum = 0;
for (var i = 0; i < 8; i++) {
    sum += bits[i] * (1 << i);
}
d === sum;                      // the sum is constrained ...
// ... but nothing forces each bit to be 0 or 1. Missing:
// bits[i] * (bits[i] - 1) === 0;
```

The honest prover fills the bits correctly and everything looks fine. But the verifier only checks the equations, and Mallory, age 15, is free to choose any witness. Mallory sets \(d = 15 - 18 = r - 3\) (a huge field element), \(\text{bits}_0 = d\) and all other bits to 0. The sum equals \(d\), the only constraint on the bits holds, and the gate opens. (In the finished gate the age is not a free input: it comes from a credential signed by an issuer, and the circuit checks that signature too, as [[zk-apps]] shows. Here we isolate the range check, because that is where the bug lives.)

The fix is the missing booleanity constraint for every bit,

$$
b_i\,(b_i - 1) = 0 \quad \text{for } i = 0, \dots, n-1, \qquad d = \sum_{i=0}^{n-1} 2^i\, b_i
$$

where \(b_i\) are the bits and \(n\) the number of bits (8 here). The first equation has only two solutions in a field, 0 and 1. In practice you use an audited component such as circomlib's `Num2Bits`, which includes both lines.

A second trap sits in the choice of \(n\). A range check proves \(0 \le d < 2^n\) *as field elements*. That means "not negative" only if \(2^n\) is far smaller than \(p\). Over BN254, 8 bits are safe. Over \(\mathbb{F}_{97}\), 7 bits are not: \(2^7 = 128 > 97\), so \(15 - 18 \equiv 94 = 1011110_2\) fits in 7 perfectly honest bits and the 15-year-old passes. Try both bugs:

::demo[circuits-underconstrained]

> [!WARN] Soundness bugs are real and frequent
> zkSecurity's public zkbugs catalog lists 139 reproducible circuit bugs, and under-constrained signals are a recurring pattern among them. Bugs also reach production proving systems: in 2026 an SP1 instruction bug was found by compliance tests, and Aztec disclosed a critical soundness flaw in its Alpha V5 network in August 2026. Defenses, in order of cost: use audited components, review every `<--`, test with deliberately wrong witnesses, and formally verify the circuits that guard the most value.

> [!FACT] Circuits in 2026
> - R1CS with Groth16 remains common for small, fixed statements because its proofs are the smallest and cheapest to verify on Ethereum ([[snarks-starks]]).
> - PLONKish systems with lookups (Halo2, UltraHonk and others) dominate newer application circuits; STARK-based zkVMs use their own table format (AIR) and dominate large programs.
> - The EF-backed Verified-zkEVM effort and similar projects use proof assistants such as Lean to prove circuits correct; formal verification is moving from research to practice.

## @analogy
A circuit is a **tax form**. The blank form is the circuit: numbered lines with rules printed next to them, "line 3 = line 1 × line 2", "line 4 = line 3 + 5". Your filled-in copy is the witness. The auditor never looks at your receipts or redoes your finances. The auditor only checks that every line obeys its printed rule and that the bottom line matches what you declared.

The mapping is close. Lines are wires, printed rules are constraints, the declared total is the public output, and your receipts are the private inputs the auditor never sees. A form with a missing rule is an under-constrained circuit: if line 7 has no rule, you may write any number there, and the audit will pass. Clever forms put several rules into one line, which is what PLONK's selectors do, and some rules say "this line must match a value from the official table", a lookup.

The analogy breaks in two places, and both matter. First, the form's arithmetic is modulo a prime, so a "negative" number is really a huge positive one, and a rule like "this line is small" must be spelled out bit by bit. Second, a real auditor checks lines one by one. A SNARK auditor checks all of them at once, by testing a single polynomial identity at one random point, which is why the form can have millions of lines and the audit still takes milliseconds.

## @misconceptions
- **"A circuit is a piece of hardware."** — In ZK, a circuit is a system of equations over a finite field. Nothing is wired or clocked; "gates" and "wires" are just names for multiplications and variables.
- **"Every operation costs about the same in a circuit."** — Multiplications and additions are cheap (additions nearly free); comparisons, bit operations and CPU-style hashes are expensive, since they must be broken into bits. SNARK-friendly hashes and lookups exist for this reason.
- **"If the proof verifies, the program ran correctly."** — The proof shows that the *constraints* hold. An under-constrained circuit accepts witnesses the programmer never intended, and the proof will faithfully certify them.
- **"Subtraction below zero gives a negative number."** — There are no negatives in \(\mathbb{F}_p\): \(15 - 18\) wraps around to \(p - 3\). Range checks must use far fewer bits than the field has.
- **"R1CS is the only way to write circuits."** — R1CS is one format. PLONKish gates with lookups, AIR tables for STARKs and newer forms coexist, and zkVMs hide the format behind a normal programming language.

## @takeaways
- Arithmetization turns a computation into equations over \(\mathbb{F}_p\); the prover's witness is the value of every wire, and the verifier checks equations, not code.
- R1CS writes each constraint as one row: \((A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}\); multiplications cost, additions are nearly free.
- A QAP interpolates the rows into polynomials, so all constraints hold exactly when \(A(x)B(x) - C(x) = H(x)Z(x)\), which can be tested at one random point.
- PLONKish circuits use one selector-switched gate equation, copy constraints for wiring, and lookups for cheap range checks and tables.
- The classic bug is under-constraining: every value computed with a hint (Circom's `<--`) needs a matching constraint, and range checks must respect the field's wrap-around.

## @quiz
1. In Vitalik's example, the witness is \([1, 3, 35, 9, 27, 30]\). What role does the leading 1 play?
   - [ ] It marks the vector as a valid witness
   - [ ] It is the number of constraints divided by four
   - [x] It lets linear combinations include constants, such as the \(+5\) in row 4
   - [ ] It is the private input \(x\)
   > Each row multiplies linear combinations of \(\mathbf{w}\). With a constant 1 in the vector, the combination \(5 \cdot 1 + \text{sym}_2\) can express "add 5". The private input is the second entry, 3.
2. Why can additions be nearly free in R1CS while multiplications cost one constraint each?
   - [x] Because one row can contain a whole linear combination (any sum of wires), but only one product of two combinations
   - [ ] Because the verifier skips addition gates
   - [ ] Because additions are computed outside the field
   - [ ] Because additions never overflow
   > "Rank 1" means one product per row. Sums fit inside the linear combinations \(A\mathbf{w}\), \(B\mathbf{w}\), \(C\mathbf{w}\), so compilers fold additions into neighboring rows.
3. A prover claims \(x = 4\) satisfies \(x^3 + x + 5 = 35\) and computes the QAP. What happens when dividing \(A(x)B(x) - C(x)\) by \(Z(x)\)?
   - [ ] The division is exact, but \(H(x)\) has a higher degree
   - [ ] The division fails because \(Z(4) = 0\)
   - [x] A nonzero remainder is left, because the polynomial does not vanish at \(x = 4\), the point of the failing constraint
   - [ ] Nothing changes: the QAP only encodes the gates, not the witness
   > Row 4 gives \(73 \ne 35\), so \(T(4) \ne 0\) and \(Z(x)\) cannot divide \(T(x)\). Over \(\mathbb{F}_{97}\) the remainder is \(71x^3 + 59x^2 + 5x + 59\).
4. In PLONK, what do copy constraints add that the gate equations alone do not?
   - [ ] They copy the proof to several verifiers
   - [x] They force the same wire value to be used consistently across rows, e.g. the output of row 1 is the input of row 2
   - [ ] They duplicate each gate for redundancy
   - [ ] They copy public inputs into the trusted setup
   > Each row is checked on its own; without wiring, a prover could use a different "9" in row 2 than the one row 1 produced. The permutation argument ties the rows together.
5. Harbor's draft computes each bit with Circom's `<--` and constrains only \(d = \sum 2^i b_i\). What can Mallory, age 15, do?
   - [ ] Nothing: the sum constraint already forces the bits to be binary
   - [ ] Only pass if Mallory knows the verifier's secret
   - [ ] Crash the prover so no proof exists
   - [x] Choose \(b_0 = d\) and the other bits 0, satisfying every constraint even though \(d\) is "negative"
   > Nothing restricts the bits to \(\{0, 1\}\), so any field element can sit in \(b_0\). The missing constraint is \(b_i(b_i - 1) = 0\) for each bit, as in circomlib's `Num2Bits`.
6. Over \(\mathbb{F}_{97}\), why does a correct 7-bit range check still let a 15-year-old pass "age − 18 ≥ 0"?
   - [ ] Because 7 bits cannot represent 18
   - [x] Because \(2^7 = 128 > 97\), so \(15 - 18 \equiv 94\) fits in 7 honest bits
   - [ ] Because booleanity constraints do not work in small fields
   - [ ] Because 97 is not prime
   > A range check proves \(0 \le d < 2^n\) as a field element; it means "non-negative" only when \(2^n\) is much smaller than \(p\). With 6 bits (\(< 64\)) the wrap-around value 94 is rejected.

## @further
- [Vitalik Buterin: Quadratic Arithmetic Programs: from Zero to Hero (2016)](https://vitalik.eth.limo/general/2016/12/10/qap.html) — the \(x^3 + x + 5 = 35\) walk-through this lesson reproduces over \(\mathbb{F}_{97}\).
- [PLONK paper (Gabizon, Williamson, Ciobotaru, eprint 2019/953)](https://eprint.iacr.org/2019/953) — the selector gate equation and the permutation argument for copy constraints.
- [plookup (eprint 2020/315)](https://eprint.iacr.org/2020/315) — the first practical lookup argument, the idea behind cheap range checks.
- [Circom documentation](https://docs.circom.io/) — signals, templates, and the difference between `<==` and `<--`.
- [Noir documentation](https://noir-lang.org/docs) — the Rust-like circuit language used by ZKPassport and Aztec.
- [zkbugs: reproducible ZK circuit vulnerabilities (zkSecurity)](https://github.com/zksecurity/zkbugs) — real under-constrained bugs, with the fixes.

## @next
We now have one polynomial identity, \(A(x)B(x) - C(x) = H(x)Z(x)\), with degree in the millions for real programs. The verifier cannot read such polynomials, and the prover must not be able to change them after seeing a challenge. How do you check a giant polynomial from a few bytes? [[snarks-starks]] answers with polynomial commitments: KZG with a trusted setup, and FRI with nothing but hashes.
