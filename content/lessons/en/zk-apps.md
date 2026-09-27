---
id: zk-apps
prereqs: zkvms, merkle-trees
demo: zk-apps
---

# ZK in Practice: Identity, Coprocessors & zkTLS

## @hook
Sam enters the Harbor Cup with a proof of a few hundred bytes that says three things: over 18, owns a Harbor Boat, has not entered before. Remi learns exactly that, and not Sam's birthday, name or wallet. The same pattern, a signed credential plus a private proof plus a nullifier, powers passport apps, Google Wallet's age checks, zkEmail, zkTLS and on-chain coprocessors.

## @bridge
The last four lessons built the machine: interactive proofs in [[zk-intuition]], circuits in [[circuits]], polynomial commitments in [[snarks-starks]] and whole-program proofs in [[zkvms]]. [[merkle-trees]] gave us membership proofs and [[commitments]] the salted hash. This lesson asks what people actually build with them. It builds Idea ② — verification of facts that live off-chain or in the past — and Idea ③ — ownership, here of your own data: you decide which facts about yourself leave your device.

## @intuition
Almost every ZK application has three roles.

- An **issuer** vouches for facts by signing them. A country signs the data in a passport's chip; a bank signs a statement; an email provider signs every email it sends (DKIM); a website "signs" its answers through the TLS connection; a smart contract "vouches" for who owns which boat.
- A **holder** keeps the signed **credential** on their own device.
- A **verifier**, a website or a contract, wants to know one fact: "is this person 18 or over?", "does this person own a Harbor Boat?", "did this person receive a payment email from their bank?"

Without ZK, the holder shows the whole credential, and the verifier sees everything on it. With a Merkle-committed credential ([[merkle-trees]]) the holder can reveal single fields, which is better but not enough: to prove "18 or over" you still reveal the birth date, and the credential's root and signature travel along, the same bytes at every website, so any two verifiers can compare notes and link your visits. With ZK the holder proves a **predicate** over hidden fields: *"I hold a credential signed by this issuer, and the birth date inside is on or before 2008-09-27."* The verifier learns one bit.

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Issuer signs a credential, the holder proves a predicate on their device, the verifier contract checks the proof and records a nullifier">
<defs><marker id="zk-apps-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="170" height="80" rx="10" class="fx-box2"/>
<text x="105" y="56" text-anchor="middle" class="fx-t-b">Issuer</text>
<text x="105" y="76" text-anchor="middle" class="fx-t-sm">passport authority, bank,</text>
<text x="105" y="94" text-anchor="middle" class="fx-t-sm">mail server, NFT contract</text>
<rect x="255" y="30" width="170" height="80" rx="10" class="fx-hl"/>
<text x="340" y="56" text-anchor="middle" class="fx-t-b">Holder's device</text>
<text x="340" y="76" text-anchor="middle" class="fx-t-sm">keeps the credential,</text>
<text x="340" y="94" text-anchor="middle" class="fx-t-sm">builds the proof locally</text>
<rect x="490" y="30" width="170" height="80" rx="10" class="fx-ok"/>
<text x="575" y="56" text-anchor="middle" class="fx-t-b">Verifier contract</text>
<text x="575" y="76" text-anchor="middle" class="fx-t-sm">checks π, records nf,</text>
<text x="575" y="94" text-anchor="middle" class="fx-t-sm">learns only the predicate</text>
<line x1="190" y1="70" x2="251" y2="70" class="fx-line" marker-end="url(#zk-apps-ah)"/>
<text x="222" y="62" text-anchor="middle" class="fx-t-sm">signs</text>
<line x1="425" y1="70" x2="486" y2="70" class="fx-line-hl" marker-end="url(#zk-apps-ah)"/>
<text x="456" y="62" text-anchor="middle" class="fx-t-hl">π, nf</text>
<rect x="20" y="140" width="640" height="96" rx="10" class="fx-box"/>
<text x="40" y="164" class="fx-t-b">Private (inside the proof)</text>
<text x="40" y="184" class="fx-t-sm">all credential fields, the issuer's signature, salts,</text>
<text x="40" y="202" class="fx-t-sm">Merkle paths, the holder's secret key</text>
<text x="360" y="164" class="fx-t-b">Public (the statement)</text>
<text x="360" y="184" class="fx-t-sm">issuer's public key, today's cutoff date, app id,</text>
<text x="360" y="202" class="fx-t-sm">set root, nullifier nf, the predicate's result</text>
<line x1="340" y1="150" x2="340" y2="226" class="fx-line-muted fx-dash"/>
</svg>
<figcaption>Figure 1 · The pattern behind most ZK applications. Trust in the *facts* still comes from the issuer's signature; ZK only controls what the verifier learns about them. The nullifier \(\text{nf}\) lets the verifier refuse a second entry without learning who entered.</figcaption>
</figure>

The last ingredient answers a question selective disclosure raises: if the verifier learns nothing about who you are, what stops you from entering twice? A **nullifier**: a value derived from your secret and the application's name, the same every time you use *this* application and unrelated to what you publish anywhere else. The verifier keeps a list of used nullifiers; a repeat is refused. You met the same idea in spending notes privately, and [[zcash]] builds a whole currency on it.

Try both ways of presenting a credential, and watch what the verifier learns in each:

::demo[zk-apps]

> [!THINK] Remi's first idea: players sign a message with the wallet that holds their boat, and the gate checks the signature and the boat's owner. What goes wrong?
> Predict before you open the answer.
> ---
> Two things. The signature reveals the wallet, and with it every transaction, balance and other NFT that wallet ever touched, exactly what Sam wanted to avoid. And ownership is per wallet, not per person: a player with boats in three wallets could enter three times, while the gate cannot tell. A ZK gate fixes both. Sam proves membership in the set of boat owners without saying which member, and publishes a nullifier tied to Sam's secret, not to any wallet.

> [!REMI] Designing the Harbor Cup gate
> Remi's final design has three parts. First, **boat owners register** an identity commitment \(H(\mathsf{sk})\) from the wallet that holds their boat; the commitments form a Merkle tree whose root sits in the gate contract on Base. Second, **age** comes from an ID credential signed by a recognized issuer, proven "on or before 2008-09-27" with a passport-style ZK app. Third, each entry publishes \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\), recorded by the contract. The registration links a wallet to a commitment once, publicly; no later entry can be traced back to either.

We'll take it in six parts:

- ① Anatomy of a credential proof: statement, circuit, verifier contract
- ② Nullifiers: one person, one action, unlinkable across apps
- ③ Identity: passports, age checks, EU wallets and World ID
- ④ Facts from the web: zkEmail and zkTLS
- ⑤ Proofs about chains: coprocessors, light clients, reserves and votes
- ⑥ Limits, costs and the state of play (2026)

## @mechanics

### ① Anatomy of a credential proof: statement, circuit, verifier contract

Every application starts by writing down the statement precisely: what is public, what is private, and what relation must hold. For Harbor's gate:

$$
\begin{aligned}
\exists\, (\mathsf{sk},\ \text{cred},\ \sigma,\ \text{path}):\quad
& \mathrm{Verify}(\mathsf{pk}_{\text{issuer}},\ \text{cred},\ \sigma) \\
\wedge\ & \text{cred.birth} \le \text{cutoff} \\
\wedge\ & H(\mathsf{sk}) \in \text{Tree}(\text{root}_{\text{owners}}) \\
\wedge\ & \text{nf} = H(\mathsf{sk} \,\|\, \text{appId})
\end{aligned}
$$

where the private witness is the holder's secret \(\mathsf{sk}\), the credential \(\text{cred}\), the issuer's signature \(\sigma\) and the Merkle path; the public inputs are the issuer's key \(\mathsf{pk}_{\text{issuer}}\), the cutoff date (today minus 18 years, 2008-09-27 on September 27, 2026), the owners' tree root, the application id and the nullifier \(\text{nf}\). In practice the age credential and the boat membership may come from two proofs or one; the logic is the same.

Here is the membership-and-age core in Noir, the language ZKPassport uses (illustrative and simplified: it omits the issuer's signature check; not compiled here):

```rust
// Noir, illustrative: age + boat-owner membership + nullifier
use std::hash::pedersen_hash;

fn merkle_root(
    leaf: Field, bits: [bool; 3], path: [Field; 3]
) -> Field {
    let mut node = leaf;
    for i in 0..3 {
        node = if bits[i] { pedersen_hash([path[i], node]) }
               else { pedersen_hash([node, path[i]]) };
    }
    node
}

fn main(
    birth: u32,              // private, e.g. 20010314
    secret: Field,           // private identity secret
    bits: [bool; 3],         // private Merkle path directions
    path: [Field; 3],        // private Merkle siblings
    cutoff: pub u32,         // public: 20080927
    owners_root: pub Field,  // public: boat owners' tree
    app_id: pub Field,       // public: the Harbor Cup
    nullifier: pub Field,    // public: one entry per person
    _caller: pub Field,      // public: binds the proof to msg.sender
) {
    assert(birth <= cutoff); // u32 types get range checks
    let leaf = pedersen_hash([secret]);
    assert(merkle_root(leaf, bits, path) == owners_root);
    assert(pedersen_hash([secret, app_id]) == nullifier);
}
```

Two details echo earlier lessons. Noir's `u32` type makes the compiler insert the range checks that Harbor's first Circom draft forgot ([[circuits]]). And the unused `_caller` input matters: it makes the proof valid only when submitted by one address, so a bot that copies Sam's proof out of the mempool cannot use it first.

On chain, a verifier contract generated from the circuit checks the proof, and a small gate contract adds the application logic:

```solidity
// fragment: Harbor's Cup gate on Base
interface IVerifier {
    function verify(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external view returns (bool);
}

contract HarborCupGate {
    IVerifier public immutable verifier;
    bytes32 public immutable ownersRoot;
    uint256 public constant CUTOFF = 20080927;
    bytes32 public constant APP_ID = keccak256("harbor-cup-2026");
    mapping(bytes32 => bool) public nullifierUsed;
    event Entered(address indexed player, bytes32 nullifier);
    error AlreadyEntered();
    error BadProof();

    constructor(IVerifier v, bytes32 root) {
        verifier = v;
        ownersRoot = root;
    }

    function enter(bytes calldata proof, bytes32 nf) external {
        if (nullifierUsed[nf]) revert AlreadyEntered();
        bytes32[] memory pub = new bytes32[](5);
        pub[0] = bytes32(CUTOFF);
        pub[1] = ownersRoot;
        pub[2] = APP_ID;
        pub[3] = nf;
        pub[4] = bytes32(uint256(uint160(msg.sender)));
        if (!verifier.verify(proof, pub)) revert BadProof();
        nullifierUsed[nf] = true;
        emit Entered(msg.sender, nf);
    }
}
```

The order of checks follows the checks-effects pattern: read the nullifier registry, verify, then record. The contract never sees a birth date, a name or the boat-holding wallet.

### ② Nullifiers: one person, one action, unlinkable across apps

An **application-scoped nullifier** is

$$
\text{nf} = H(\mathsf{sk} \,\|\, \text{appId})
$$

where \(\mathsf{sk}\) is the holder's secret (never revealed), \(\text{appId}\) is a public name for the application or the action, \(H\) is a hash function and \(\|\) is concatenation. Three properties follow from the hash:

- **Deterministic**: the same person using the same application always produces the same \(\text{nf}\), so a second entry is caught by a simple lookup.
- **Unlinkable**: for a different \(\text{appId}\) the output is unrelated, so two applications comparing their lists learn nothing.
- **Hiding**: \(\text{nf}\) does not reveal \(\mathsf{sk}\), and the proof shows it was computed from the same \(\mathsf{sk}\) whose commitment sits in the tree.

> [!EXAMPLE] Sam's nullifiers (keccak256, teaching secret)
> Sam's identity secret is the teaching value `keccak256("crypto-path:sam-identity")`, public and never to be used for anything real. Its commitment \(H(\mathsf{sk})\) = `0x86906e6c…05ee4740` is one of 8 leaves in the demo's owners' tree, root `0xd90451a5…b70d5426`, with a 3-hash path.
> - \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\) = `0x5fe7ef1f…b99e4edd`
> - \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-airdrop-s2"})\) = `0xc646e299…fd1d00e9`
>
> Entering the Cup a second time, even from a different wallet, reproduces `0x5fe7…4edd` and is refused. The airdrop app sees `0xc646…00e9` and cannot tell it belongs to the same person.

How private is an entry? The proof hides *which* member of the tree Sam is, so the **anonymity set** is the set of registered owners. With at most 5,000 Harbor Boats, that is at most 5,000 members, or \(\log_2 5{,}000 \approx 12.3\) bits of anonymity, and less if few owners register. [[privacy-problem]] quantifies this properly.

What nullifiers cannot do is make a person *unique*. If Sam registers two commitments, Sam gets two nullifiers per app. Uniqueness has to come from the issuer: one commitment per boat, one per passport, one per iris scan. That is exactly the question of [[proof-of-personhood]]. World ID uses this nullifier pattern at scale; version 4.0 (April 2026) moved to one-time-use nullifiers with key rotation and recovery.

::demo[zk-apps-nullifier]

### ③ Identity: passports, age checks, EU wallets and World ID

The biggest real-world use of ZK outside blockchains is proving facts from government documents.

- **Passports.** Modern passports carry an NFC chip (the ICAO 9303 standard) whose data, name, birth date and nationality, is hashed and signed by the issuing country. A phone reads the chip, and a ZK circuit verifies the country's signature and proves a predicate such as "over 18" or "not a citizen of country X". **ZKPassport** does this with Noir circuits and the UltraHonk prover; its app went live around June 2025, and Aztec Labs acquired it on May 27, 2026. **Self** (Self Labs, formerly OpenPassport) launched on February 25, 2025, partnered with Google Cloud in July 2025 and added India's Aadhaar in September 2025; its "7M"/"8M+" user counts are marketing figures that likely include earlier Celo-era users.
- **Google Wallet** added zero-knowledge age proofs on May 2, 2025 and open-sourced the library, **longfellow-zk**, on July 3, 2025. It proves facts about ECDSA-signed identity documents and uses no blockchain at all.
- **The EU.** Under eIDAS 2.0 (in force since May 20, 2024), every member state must offer an EU Digital Identity Wallet by the end of 2026. The EU's age-verification blueprint (v1 July 2025, v2 October 2025) includes a ZK option based on the same Longfellow approach, but marks it optional and experimental, with plain signed documents as the fallback.
- **World ID** proves "a unique human" from an iris scan by World's Orb: over 18 million Orb-verified people, 39 million network members and 475 million World ID proofs as of July 2026 (reported). Regulators in Kenya, Spain, Portugal, Indonesia and the Philippines have suspended or restricted it at various times; [[proof-of-personhood]] weighs the trade-offs.

In every case the proof is only as trustworthy as the issuer's signature. A passport proof shows that *some* country's key signed this data; it cannot show that the person holding the phone is the person in the passport, which is why some apps add a face match, and why stolen documents remain a problem.

### ④ Facts from the web: zkEmail and zkTLS

Most facts about you live on ordinary websites: your bank balance, your ride-hailing rating, your follower count. Two techniques turn them into provable credentials.

**zkEmail** exploits the fact that email providers already sign outgoing mail with **DKIM**, an RSA signature over the headers and body, with the public key published in the provider's DNS records. A circuit verifies that signature and proves a fact about the email ("this address received a receipt from this exchange") while hiding the rest. Trust sits with the mail server and the DNS-published key.

**zkTLS** is harder, and the reason is instructive. A TLS connection is encrypted with keys that *both* the browser and the server know, so a transcript you recorded proves nothing: you could have forged it with your own key. Something must stop the user from forging the server's side. Three families exist:

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Three zkTLS families: MPC notary, proxy attestor, and TEE">
<defs><marker id="zk-apps-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="120" height="44" rx="8" class="fx-hl"/><text x="80" y="47" text-anchor="middle" class="fx-t-b">User</text>
<rect x="540" y="20" width="120" height="44" rx="8" class="fx-box2"/><text x="600" y="47" text-anchor="middle" class="fx-t-b">Website</text>
<line x1="140" y1="54" x2="536" y2="54" class="fx-line fx-dash" marker-end="url(#zk-apps-ah2)"/>
<text x="340" y="30" text-anchor="middle" class="fx-t-sm">TLS session: both ends hold the same keys,</text>
<text x="340" y="45" text-anchor="middle" class="fx-t-sm">so a recorded transcript alone proves nothing</text>
<rect x="20" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="120" y="114" text-anchor="middle" class="fx-t-b">MPC (TLSNotary)</text>
<text x="120" y="136" text-anchor="middle" class="fx-t-sm">a notary co-holds the</text>
<text x="120" y="154" text-anchor="middle" class="fx-t-sm">session key via MPC;</text>
<text x="120" y="172" text-anchor="middle" class="fx-t-sm">no trusted hardware</text>
<text x="120" y="194" text-anchor="middle" class="fx-t-bad">alpha; TLS 1.2 only</text>
<rect x="240" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">Proxy (Reclaim)</text>
<text x="340" y="136" text-anchor="middle" class="fx-t-sm">an attestor relays the</text>
<text x="340" y="154" text-anchor="middle" class="fx-t-sm">encrypted traffic and</text>
<text x="340" y="172" text-anchor="middle" class="fx-t-sm">signs the user's claim</text>
<text x="340" y="194" text-anchor="middle" class="fx-t-bad">trust: attestor ≠ colluder</text>
<rect x="460" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="560" y="114" text-anchor="middle" class="fx-t-b">TEE</text>
<text x="560" y="136" text-anchor="middle" class="fx-t-sm">the session runs inside</text>
<text x="560" y="154" text-anchor="middle" class="fx-t-sm">attested hardware that</text>
<text x="560" y="172" text-anchor="middle" class="fx-t-sm">reports what it saw</text>
<text x="560" y="194" text-anchor="middle" class="fx-t-bad">trust: the chip maker</text>
</svg>
<figcaption>Figure 2 · The zkTLS families differ only in *who* stops the user from forging the server's half of the conversation. In each, a ZK proof then reveals one fact from the response (a balance above a threshold, an account's age) and hides the rest.</figcaption>
</figure>

- **MPC-based** (TLSNotary from the EF's privacy team, DECO): a notary jointly holds the session key with the user through multi-party computation, so neither can forge alone. TLSNotary needs no trusted hardware; its cheaper proxy mode assumes the network path is not hijacked. It supports TLS 1.2 only and is still alpha (v0.1.0-alpha.15, May 2026).
- **Proxy-based** (Reclaim, zkPass): an **attestor** relays the encrypted traffic, sees which server answered, and signs the user's claim. It assumes the attestor is honest and does not collude with the server.
- **TEE-based**: the session runs inside trusted hardware that attests to what it observed, trading cryptography for trust in the chip vendor ([[confidential-compute]]).

### ⑤ Proofs about chains: coprocessors, light clients, reserves and votes

Smart contracts can read only the current state, and only cheaply in small amounts. A **ZK coprocessor** reads chain history off-chain, computes over it ("Sam held at least 1,000 HBR for the last 30 days", "this address made 10 trades on the HBR/USDC pool"), and returns the answer with a proof the contract can verify. Axiom pioneered this and in December 2024 pivoted to building the OpenVM zkVM; Brevis combines a coprocessor with its Pico zkVM; Lagrange runs a prover network and a zkML product. In each case the proof is a zkVM or circuit proof of "this is what the chain's committed data says" ([[zkvms]]).

**Light clients and bridges.** Helios (a16z) lets a wallet verify an untrusted RPC's answers against Ethereum's sync committee; SP1 Helios proves those sync-committee updates in a zkVM so a *contract* on another chain can follow Ethereum's consensus. That is the "light client / ZK" row of [[bridges]]. The trust moves from a committee to code, and code can fail: the Hyperbridge exploit of April 2026 came from a bug in proof *verification*, minting about 1 billion DOT on the Ethereum side (about $2.5M).

**Proof of reserves.** An exchange can publish a Merkle-sum tree of customer balances ([[custody]]) and prove in ZK that the total liabilities are below its on-chain assets and that every balance is non-negative, while each customer checks their own inclusion, without publishing anyone's balance.

**Private voting.** In designs such as MACI (from the EF's privacy team), voters encrypt their ballots to a coordinator, who tallies them off-chain and posts a ZK proof that the published result is the correct tally of the valid ballots. The coordinator can see the votes but cannot fake the count, and voters cannot prove to a briber how they voted, because a later encrypted message can change their vote.

### ⑥ Limits, costs and the state of play (2026)

Verification on chain is cheap now. A PLONK-style proof at about 300,000 gas costs

$$
c_{\text{verify}} = g_{\text{verify}} \times p
$$

where \(g_{\text{verify}}\) is the verifier's gas and \(p\) the gas price: on Base at 0.012 gwei, \(300{,}000 \times 0.012 = 3{,}600\) gwei \(\approx \$0.0097\) at an illustrative $2,700 per ETH; on L1 at a quiet 0.074 gwei, \(22{,}200\) gwei \(\approx \$0.060\). The hard parts are elsewhere.

> [!WARN] What a ZK credential does not fix
> - **The issuer is trusted.** A proof shows a key signed the data, not that the data is true or that the phone's holder is the document's owner. Stolen or duplicated documents pass.
> - **Circuits have bugs.** zkSecurity's zkbugs catalog lists 139 reproducible circuit bugs; Aztec disclosed a critical proving-system flaw in August 2026. A gate is only as sound as its circuit and verifier.
> - **Metadata leaks.** The transaction that submits the proof has a sender, a gas payer, a timestamp and an IP address. If Sam funds a fresh address from the boat-holding wallet, the link is back. Relayers and paymasters ([[account-abstraction]]) help; careful habits help more.
> - **Revocation and UX.** Expired or revoked credentials need revocation lists the circuit can check, and proving on a phone must be fast and understandable enough for ordinary users.

> [!FACT] ZK applications, as of September 2026
> - Passport- and ID-based proofs are live (ZKPassport, now part of Aztec; Self; Google Wallet's age proofs); the EU's ZK age-verification option is still experimental, and EU identity wallets are due by the end of 2026.
> - World ID reports over 18 million Orb-verified people (July 2026); zkTLS is live in proxy form (Reclaim) and alpha in MPC form (TLSNotary).
> - Coprocessors and ZK light clients run on zkVMs; the bugs that hurt in 2026 were in proof verification and proving systems, not in the underlying math.

> [!REMI] Sam enters the Cup
> Sam registers a commitment from the boat-holding wallet, proves "born on or before 2008-09-27" from an ID credential on the phone, and submits the proof from a fresh address through Harbor's paymaster, so no ETH has to be sent to it from a known wallet. The gate on Base checks the proof for about 300,000 gas, less than a cent, records the nullifier `0x5fe7…4edd`, and emits `Entered`. Remi knows a qualified player entered, once. Mallory, without a boat or with a 15-year-old's credential, cannot produce a proof at all.

## @analogy
Think of an **ID check at a club door**, rebuilt. Today the bouncer takes your driving license and reads everything on it: name, address, exact birthday, license number, while the camera above the door records your face. All the bouncer needed was one bit, "over 18".

Now imagine a sealed machine by the door, built and inspected by an independent lab. You insert your license; the machine checks the government's hologram (the issuer's signature), reads the birth date internally, and lights up green or red. It also stamps your hand with an invisible ink that only this club's lamp can read, and the pattern is unique to you *and this club*. If you leave and try to re-enter as a second person for a second free drink, the lamp shows the pattern it has seen before. At the club across the street, your hand shows nothing their lamp recognizes, so the two clubs cannot compare lists of who came. The green light is the ZK proof, and the club-specific stamp is the nullifier.

The analogy also shows the limits. The machine is only as honest as its design and the lab that inspected it: a circuit bug is a machine that lights green for the wrong license. The hologram proves the license is genuine, not that it is yours. And the camera above the door is still running: a ZK proof hides the contents of the credential, not the IP address, wallet or timing of the transaction that carries it.

## @misconceptions
- **"A ZK identity proof proves I am who I say I am."** — It proves that some issuer signed some data satisfying a rule. Whether the person holding the phone is the person in the document is a separate problem (face matching, liveness checks).
- **"Nullifiers make each person unique."** — They make each *secret* single-use per app. One person with two registered secrets gets two nullifiers; uniqueness has to come from the issuer or a proof-of-personhood scheme.
- **"ZK identity needs a blockchain."** — Google Wallet's age proofs and the EU's experimental ZK option use no chain. Blockchains are one kind of verifier, a public and automatic one.
- **"zkTLS proves any website said anything, with no trust."** — Because TLS keys are shared by both ends, every zkTLS design adds a party who prevents forgery: an MPC notary, a proxy attestor, or trusted hardware. You trust that party.
- **"Once my data is in a ZK proof, I am anonymous."** — The proof hides the credential's contents; the transaction carrying it still reveals a sender, a gas payer, timing and often an IP address. The anonymity set is also only as large as the group you prove membership in.

## @takeaways
- Most ZK applications follow one pattern: an issuer signs facts, the holder proves a predicate about them on their own device, and a verifier checks the proof and learns one bit.
- Merkle-based selective disclosure reveals chosen fields but leaks a linkable root and cannot prove predicates without revealing values; ZK proves predicates over hidden fields.
- An app-scoped nullifier \(\text{nf} = H(\mathsf{sk} \,\|\, \text{appId})\) blocks double use within an app and cannot be linked across apps; uniqueness itself must come from the issuer.
- Live uses in 2026: passport and age proofs (ZKPassport, Self, Google Wallet), World ID, zkEmail, zkTLS (proxy live, MPC alpha), coprocessors and ZK light clients.
- Verification costs under a cent on Base; the real limits are trust in issuers, circuit and verifier bugs, metadata leaks and usability.

## @quiz
1. Sam proves "18 or over" by revealing only the birth-date field of a Merkle-committed credential, with its Merkle proof. What problem remains that a ZK proof would solve?
   - [ ] The Merkle proof cannot show that the field belongs to the signed credential
   - [x] The exact birth date is revealed, and the credential's root and signature are the same at every verifier, so visits can be linked
   - [ ] The issuer's signature cannot be checked without the other fields
   - [ ] Merkle proofs are too large to post on Base
   > Merkle disclosure proves inclusion perfectly well, but it shows the value itself and carries a constant, correlatable handle. A ZK proof checks the same inclusion and signature privately and reveals only the predicate's result.
2. Why does Harbor's gate record \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\) rather than the entrant's wallet address?
   - [ ] Because wallet addresses cannot be stored in a mapping
   - [ ] Because the nullifier is shorter than an address
   - [x] Because the nullifier repeats for the same secret in this app (blocking double entry from any wallet) while revealing nothing that links to the wallet or other apps
   - [ ] Because the nullifier encrypts the entrant's age
   > Wallets are cheap to create, so recording them would not stop repeats, and they would expose the player. The nullifier is tied to the secret whose commitment is in the owners' tree, and it changes completely for a different app id.
3. Sam uses the same secret in the Harbor Cup and in a Harbor airdrop app. What can the two apps learn by comparing their nullifier lists?
   - [ ] That Sam used both, because the nullifiers share a prefix
   - [ ] Sam's secret, by subtracting the two nullifiers
   - [ ] Sam's boat-holding wallet
   - [x] Nothing: the hashes for different app ids look unrelated
   > \(H(\mathsf{sk} \,\|\, \text{appId})\) with a secret \(\mathsf{sk}\) behaves like a random value for each app id; without \(\mathsf{sk}\) nobody can connect `0x5fe7…4edd` and `0xc646…00e9`.
4. Why does zkTLS need a notary, a proxy attestor or trusted hardware, when zkEmail does not?
   - [x] Because both ends of a TLS session share the encryption keys, so a user could forge a transcript; DKIM, by contrast, is a signature only the mail server can produce
   - [ ] Because websites refuse connections from ZK provers
   - [ ] Because TLS uses hash functions that circuits cannot handle
   - [ ] Because email is always unencrypted
   > A DKIM signature is publicly verifiable proof of origin. TLS gives no such signature: its symmetric keys are known to the user, so a third party must stop the user from inventing the server's half of the conversation.
5. The gate includes `msg.sender` as a public input of the proof. What attack does that prevent?
   - [ ] Mallory reusing Sam's commitment in a different tree
   - [ ] Mallory computing Sam's nullifier
   - [ ] Mallory proving a false age
   - [x] A bot copying Sam's valid proof from the mempool and submitting it first from its own address
   > Without the binding, a proof is a bearer token: whoever lands it on chain first uses Sam's nullifier. With `msg.sender` inside the statement, the proof verifies only when sent by the address Sam chose.
6. A ZK passport app proves "18 or over" from a genuine passport chip. What does the proof *not* establish?
   - [ ] That the issuing country's key signed the data
   - [ ] That the birth date inside satisfies the rule
   - [x] That the person holding the phone is the person the passport belongs to
   - [ ] That the data was not altered after signing
   > The circuit checks the country's signature and the predicate. Possession is a separate problem: a borrowed or stolen passport produces a valid proof, which is why some apps add face matching and why issuer trust remains the foundation.

## @further
- [ZKPassport documentation](https://docs.zkpassport.id/faq) — how passport chips, Noir circuits and on-device proving fit together.
- [Google: opening up zero-knowledge proof technology for age assurance](https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/) — the longfellow-zk release and its design goals.
- [google/longfellow-zk](https://github.com/google/longfellow-zk) — the open-source library behind Google Wallet's ZK age proofs.
- [TLSNotary FAQ](https://tlsnotary.org/docs/faq/) — why TLS needs a notary, MPC versus proxy mode, and current limits.
- [zkEmail: DKIM verification](https://docs.zk.email/architecture/dkim-verification) — how an email provider's signature becomes a ZK credential.
- [EU age-verification blueprint: the ZKP annex](https://ageverification.dev/av-doc-technical-specification/docs/annexes/annex-B/annex-B-zkp/) — how the EU's optional ZK mode is specified.

## @next
Sam's entry revealed nothing, but Sam's everyday payments on Base still reveal everything: every transfer, balance and counterparty, forever, to anyone. How much can a stranger learn from a public ledger, and why does it matter? [[privacy-problem]] opens the privacy stage by playing chain analyst.
