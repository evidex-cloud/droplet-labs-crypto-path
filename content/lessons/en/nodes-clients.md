---
id: nodes-clients
prereqs: ethereum-consensus, merkle-trees, staking-economics
demo: nodes-clients
---

# Nodes & Clients: Full Nodes, Light Clients & Client Diversity

## @hook
Your wallet says Sam's payment arrived. Who told it? Almost always a company's server you never chose. This lesson is about the machines that check the chain for themselves, the software they run, how a light client can verify an answer with a few kilobytes — and why one bug shared by two-thirds of validators could make Ethereum finalize a lie.

## @bridge
[[ethereum-consensus]] described validators voting on checkpoints, and [[merkle-trees]] showed how a single root commits to a mountain of data. [[staking-economics]] priced the validators' work. Now we look at the software underneath: what a node is, what it verifies, what you trust when you don't run one, and why the network is only as safe as the diversity of its code. It builds Idea ② — verification: **“don't trust, verify” only means something if you know who is doing the verifying.**

## @intuition
Sam wants to know whether a payment arrived. There are three ways to find out, and they differ in whom Sam has to trust.

1. **Ask someone.** The wallet sends a question to a remote server — an **RPC provider** — and shows whatever comes back. Fast and free, but the server could be wrong, compromised or simply lying.
2. **Check a receipt against a stamped ledger page.** A **light client** keeps only block headers, each countersigned by a committee of validators, and asks for a short cryptographic proof that ties the answer to the header's state root. Sam now trusts the committee's signatures and a little math, not the server.
3. **Keep your own copy of the books.** A **full node** downloads every block and re-executes every transaction itself, so it knows every balance first-hand. Sam trusts only the rules — and the hardware under the desk.

<figure>
<svg viewBox="0 0 680 212" role="img" aria-label="The trust spectrum from a public RPC to a light client to your own full node">
<defs><marker id="nodes-clients-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="30" x2="636" y2="30" class="fx-line-thick" marker-end="url(#nodes-clients-ah)"/>
<text x="40" y="20" class="fx-t-sm">trust others more</text><text x="636" y="20" text-anchor="end" class="fx-t-sm">verify more yourself</text>
<rect x="30" y="50" width="190" height="44" rx="8" class="fx-bad"/><text x="125" y="77" text-anchor="middle" class="fx-t-b">public RPC</text>
<rect x="245" y="50" width="190" height="44" rx="8" class="fx-gold"/><text x="340" y="77" text-anchor="middle" class="fx-t-b">light client (Helios)</text>
<rect x="460" y="50" width="190" height="44" rx="8" class="fx-ok"/><text x="555" y="77" text-anchor="middle" class="fx-t-b">your own full node</text>
<text x="125" y="116" text-anchor="middle" class="fx-t-sm">trust: the provider</text><text x="125" y="132" text-anchor="middle" class="fx-t-sm">it can lie, censor,</text><text x="125" y="148" text-anchor="middle" class="fx-t-sm">and see your IP</text>
<text x="340" y="116" text-anchor="middle" class="fx-t-sm">trust: a recent checkpoint</text><text x="340" y="132" text-anchor="middle" class="fx-t-sm">+ 2/3 of a 512-member</text><text x="340" y="148" text-anchor="middle" class="fx-t-sm">sync committee</text>
<text x="555" y="116" text-anchor="middle" class="fx-t-sm">trust: a recent checkpoint</text><text x="555" y="132" text-anchor="middle" class="fx-t-sm">+ your own hardware;</text><text x="555" y="148" text-anchor="middle" class="fx-t-sm">re-executes every block</text>
<text x="125" y="180" text-anchor="middle" class="fx-t-hl">cost: nothing</text><text x="340" y="180" text-anchor="middle" class="fx-t-hl">cost: a laptop or phone</text><text x="555" y="180" text-anchor="middle" class="fx-t-hl">cost: 2 TB SSD, always on</text>
<text x="340" y="204" text-anchor="middle" class="fx-t-sm">a light client can use a public RPC as its data source and still catch its lies</text>
</svg>
<figcaption>Figure 1 · The trust spectrum. Moving right costs more hardware and attention but removes a party you would otherwise have to believe. The middle option is the interesting one: it keeps the convenience of a remote server while checking every answer.</figcaption>
</figure>

> [!REMI] Harbor's shop trusts a server it never chose
> Harbor's web shop activates a player's early-access pass when it sees the payment. Today it asks a public RPC endpoint whether Sam's 25 USDC arrived. If Mallory compromised that endpoint — or hijacked the DNS name the shop uses to reach it — the shop could hand out passes for payments that never happened. Remi has two fixes: run a node for the shop's backend, or keep the convenient endpoint but verify every answer with a Merkle proof against a header the shop checked itself. Section ③ shows the second fix byte by byte.

A **node** is not one program but two, since the Merge: an **execution client** that runs the EVM and keeps the state, and a **consensus client** that follows the beacon chain and decides which blocks are canonical. Validators add a third piece, the **validator client**, which holds the signing keys. There are several independent implementations of each client, written by different teams in different languages, and that is not an accident.

> [!THINK] Suppose 70% of validators run the same consensus client, and a bug makes it accept a block that every other client rejects as invalid. The other 30% of validators are honest and online. What happens?
> Predict before you open the answer.
> ---
> The 70% form a two-thirds majority on their own, so within about two epochs they **finalize** the invalid block. Every node running another client rejects that block and stays on the valid chain, where only 30% of the stake is voting — so that chain cannot finalize, and the inactivity leak starts draining the missing 70%. Those validators cannot simply switch back after the bug is fixed: their earlier votes would make the switch a slashable surround vote. It is one of the worst outcomes Ethereum can suffer, and it is why no client should run more than two-thirds of the stake — ideally not more than one-third. Section ⑤ has the thresholds; the main demo plays it through.

We'll take it in six parts:

- ① Two clients, one node: the Engine API
- ② Full, archive and light nodes
- ③ What an RPC can do to you, and how to check it with `eth_getProof`
- ④ Light clients: following the chain with a few kilobytes
- ⑤ Client diversity: the one-third and two-thirds lines
- ⑥ State of play (September 2026) and what comes next

## @mechanics

### ① Two clients, one node: the Engine API

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="Execution client and consensus client joined by the Engine API, with a validator client and a wallet">
<defs><marker id="nodes-clients-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-sm">beacon-chain peers (libp2p gossip)</text><text x="510" y="22" text-anchor="middle" class="fx-t-sm">execution peers (devp2p)</text>
<line x1="170" y1="28" x2="170" y2="44" class="fx-line-muted fx-dash"/><line x1="510" y1="28" x2="510" y2="44" class="fx-line-muted fx-dash"/>
<rect x="40" y="46" width="260" height="92" rx="10" class="fx-hl"/><text x="170" y="70" text-anchor="middle" class="fx-t-b">consensus client</text><text x="170" y="92" text-anchor="middle" class="fx-t-sm">fork choice · attestations · finality</text><text x="170" y="110" text-anchor="middle" class="fx-t-sm">Lighthouse, Prysm, Teku, Nimbus,</text><text x="170" y="126" text-anchor="middle" class="fx-t-sm">Lodestar, Grandine</text>
<rect x="380" y="46" width="260" height="92" rx="10" class="fx-box"/><text x="510" y="70" text-anchor="middle" class="fx-t-b">execution client</text><text x="510" y="92" text-anchor="middle" class="fx-t-sm">EVM · state · mempool · JSON-RPC</text><text x="510" y="110" text-anchor="middle" class="fx-t-sm">Geth, Nethermind, Besu, Erigon,</text><text x="510" y="126" text-anchor="middle" class="fx-t-sm">Reth, Nimbus-EL, ethrex</text>
<line x1="300" y1="74" x2="377" y2="74" class="fx-line-hl" marker-end="url(#nodes-clients-ah2)"/><line x1="380" y1="110" x2="303" y2="110" class="fx-line" marker-end="url(#nodes-clients-ah2)"/>
<text x="340" y="66" text-anchor="middle" class="fx-t-hl">payload</text><text x="340" y="126" text-anchor="middle" class="fx-t-sm">VALID?</text>
<text x="340" y="154" text-anchor="middle" class="fx-t-b">Engine API · JWT · port 8551</text>
<rect x="40" y="186" width="260" height="56" rx="10" class="fx-ok"/><text x="170" y="208" text-anchor="middle" class="fx-t-b">validator client</text><text x="170" y="228" text-anchor="middle" class="fx-t-sm">keys · signs duties · slashing protection</text>
<rect x="380" y="186" width="260" height="56" rx="10" class="fx-box2"/><text x="510" y="208" text-anchor="middle" class="fx-t-b">your wallet or app</text><text x="510" y="228" text-anchor="middle" class="fx-t-sm">eth_getBalance · eth_call · eth_getProof</text>
<line x1="170" y1="186" x2="170" y2="141" class="fx-line" marker-end="url(#nodes-clients-ah2)"/><line x1="510" y1="186" x2="510" y2="141" class="fx-line" marker-end="url(#nodes-clients-ah2)"/>
</svg>
<figcaption>Figure 2 · One node, two clients. The consensus client decides which block is the head; the execution client decides whether each block's transactions are valid. Neither can do the other's job, and a validator's keys live in a third process that refuses to sign anything slashable.</figcaption>
</figure>

The two clients speak a small private protocol, the **Engine API**: JSON-RPC over a local connection authenticated with a shared JWT secret, conventionally on port 8551. Three calls do nearly all the work (each has versions per fork, such as `V3` or `V4`):

| Call | From → to | Meaning |
|---|---|---|
| `engine_newPayload` | consensus → execution | “Here is the execution payload of a new block. Execute it: is it valid, and does it produce the state root the header claims?” |
| `engine_forkchoiceUpdated` | consensus → execution | “This block is now the head, this one is safe, this one is finalized.” Optionally: “start building a block for my next proposal.” |
| `engine_getPayload` | consensus → execution | “Give me the block you built, so I can sign and publish it.” |

The division of labor is strict. The consensus client never executes transactions; it asks. The execution client never decides which fork is canonical; it is told. When a block arrives, the consensus client checks the proposer's signature and the votes, calls `engine_newPayload`, and only if the answer is `VALID` does it count the block in fork choice. The same messages carry the head, safe and finalized block hashes that become the `latest`, `safe` and `finalized` tags your wallet can query ([[ethereum-consensus]]).

The **validator client** is separate on purpose. It keeps the keys and a **slashing-protection database**: a record of every block and attestation it has signed, so that it refuses to sign a double vote or a surround vote even if the consensus client asks it to — for instance after a restart, a bug, or a botched migration to a new machine.

### ② Full, archive and light nodes

- A **full node** verifies everything from a trusted starting point. The consensus client normally starts with **checkpoint sync** from a recent finalized state (the weak-subjectivity checkpoint of [[pow-pos]]), and the execution client downloads the state and re-executes new blocks from then on. It keeps the current state and recent history. Since July 8, 2025 all execution clients can drop pre-Merge block bodies and receipts (**partial history expiry**, part of EIP-4444), saving 300–500 GB, so a node “fits comfortably on a 2 TB disk”. ethereum.org's run-a-node guide recommends roughly a 4-core CPU, 16 GB of RAM or more, a fast 2 TB SSD and a 25 Mbit/s connection.
- An **archive node** also keeps every historical state, so it can answer “what was this balance at block 15,000,000?” instantly. Block explorers and analysts need that; verifying the chain does not. Archive storage runs to several terabytes and varies widely between clients.
- A **light client** keeps only headers and the current sync committee, and fetches everything else on demand with proofs (④). It verifies far less than a full node — it does not re-execute transactions — but it no longer takes a server's word for anything.

Two changes on the roadmap push these categories closer together. **Rolling history expiry** (the full EIP-4444, still in development) will let nodes drop old history continuously, not just pre-Merge data. And **statelessness** would let a node verify a block without storing the state, using a witness of the parts the block touches; the current plan is a binary state tree (EIP-7864, a draft), after the EF found that about 80% of state had not been touched for over a year ([[ethereum-roadmap]], [[scaling-problem]]).

### ③ What an RPC can do to you, and how to check it with `eth_getProof`

Most wallets and apps never run a node: they send JSON-RPC calls to a provider's server. What can that server do? It **cannot** move your funds, because it never holds your keys and cannot forge your signature ([[signatures]]). It **can** lie about what the chain says (a wrong balance, a fake receipt), **censor** you by dropping the transactions you send, and **watch** you, linking your IP address to every address you query. Verification fixes the first; only your own node, or privacy tools, fix the other two.

Verification works because the state is committed by a root. Every block header contains a `stateRoot`: the root of a Merkle-Patricia trie over all accounts ([[merkle-trees]]; [[accounts-state]] opens up what an account holds). EIP-1186 adds a JSON-RPC method that returns an account together with the trie nodes on the path from that root down to it:

```json
{"jsonrpc":"2.0","id":1,"method":"eth_getProof",
 "params":["0xF4Fc…0fd8", [], "finalized"]}
```

The answer contains `balance`, `nonce`, `codeHash` and `storageHash`, plus `accountProof`: a list of RLP-encoded trie nodes, starting at the root. To verify, you hash each node, check that it matches the reference in its parent, walk down the path given by the Keccak-256 hash of the address, and confirm the leaf holds exactly the claimed account. If every hash matches and the top node hashes to a `stateRoot` you trust, the server could not have lied — changing one bit of the balance changes every hash on the path. The size of that evidence is

$$
|\pi| \approx d \times s, \qquad d \approx \lceil \log_{k} A \rceil
$$

where \(|\pi|\) is the proof size, \(d\) the depth of the tree, \(s\) the bytes each level contributes, \(A\) the number of accounts and \(k\) the branching factor. In Ethereum's hexary trie (\(k = 16\)) each level must include a whole branch node, up to 16 hashes of 32 bytes plus encoding, about 532 bytes. In a binary tree (\(k = 2\)) each level needs only one 32-byte sibling hash.

> [!EXAMPLE] A few kilobytes against a few hundred gigabytes
> Assume, for illustration, a state with \(A = 2.5 \times 10^{8}\) accounts. Hexary trie: \(\log_{16}(2.5 \times 10^{8}) \approx 7.0\), so about 7 full branch levels, \(7 \times 532 \approx 3.7\) KB, plus a small leaf. Binary tree: \(\log_{2}(2.5 \times 10^{8}) \approx 27.9\), so 28 levels of 32 bytes, about 0.9 KB. Either way, a few kilobytes prove one balance against a 32-byte root, while a full node stores the whole state. This size gap is one reason Ethereum's research plans a binary tree for stateless clients.

Try it with a toy: eight Harbor accounts in a binary Merkle tree (not Ethereum's real trie), an RPC that may lie, and a root you trust:

::demo[nodes-clients-proof]

The key word is *trust*: a proof is only as good as the root you compare it with. If the same untrusted server also hands you the header, it can build a fake state with a matching fake root. The root has to come from your own consensus client or from a light client (④).

### ④ Light clients: following the chain with a few kilobytes

A light client needs a stream of headers it can believe. Ethereum provides one through the **sync committee** of [[ethereum-consensus]]: 512 validators, replaced every 256 epochs (about 27.3 hours), who sign every block header.

1. **Bootstrap.** Start from a trusted recent block root — the weak-subjectivity checkpoint — and fetch the current sync committee's public keys with a Merkle proof against that block's state.
2. **Follow.** For each new header, check one aggregate BLS signature from the committee, typically requiring at least two-thirds of the members to have signed: \(\lceil \tfrac{2}{3} \times 512 \rceil = 342\).
3. **Hand over.** Near the end of each period, accept the *next* committee's keys, proven with a Merkle branch against a header the current committee signed.

That costs a few kilobytes per day instead of a full chain. **Helios**, a light client written in Rust by a16z, runs this protocol locally, exposes an ordinary JSON-RPC endpoint on your own machine, and verifies every answer it fetches from an untrusted provider with proofs like the one in ③. The same verification can be proven in zero knowledge: SP1 Helios lets a smart contract on another chain check Ethereum's headers, which is how some light-client bridges work ([[bridges]]).

The trust model is weaker than a full node's. A light client relies on the initial checkpoint and on an honest two-thirds of a 512-member sync committee — a random sample of validators, not the whole stake — and sync-committee signatures are not currently slashable. It is still an enormous step up from trusting a single server.

### ⑤ Client diversity: the one-third and two-thirds lines

Ethereum has several independent client implementations for the same reason airplanes have independent systems: a bug in one should not take down everything. The danger depends on how much of the stake runs the buggy software. With \(s\) the share of stake behind one client:

$$
s \ge \tfrac{1}{3} \;\Rightarrow\; \text{a bug can halt finality}, \qquad s \ge \tfrac{2}{3} \;\Rightarrow\; \text{a bug can be finalized}
$$

where the one-third and two-thirds lines are the quorum arithmetic of [[consensus-problem]] applied to software instead of attackers. In more detail:

- **A crash bug** (the client stops): below one-third, finality continues and only the affected validators lose rewards. Above one-third, finality halts until the bug is fixed; the chain keeps producing blocks, and after four epochs the inactivity leak starts.
- **An invalid-block bug** (the client accepts something the rules forbid): below one-third, the buggy nodes wander off onto a dead branch and the rest of the network finalizes the correct chain. Between one-third and two-thirds, neither branch can finalize; both leak, and if the bug is not fixed before the leaks complete, two branches may each end up finalized — a permanent split that humans must resolve. Above two-thirds, the invalid branch is finalized within minutes; the stuck validators cannot vote their way back without being slashed, and on the correct chain they are drained by the leak.

<figure>
<svg viewBox="0 0 680 196" role="img" aria-label="Consensus and execution client shares with the one-third, one-half and two-thirds lines">
<text x="40" y="22" class="fx-t-b">consensus clients (Miga Labs)</text>
<rect x="40" y="30" width="310.8" height="34" class="fx-bad"/><rect x="350.8" y="30" width="115.8" height="34" class="fx-hl"/><rect x="466.6" y="30" width="68.4" height="34" class="fx-ok"/><rect x="535" y="30" width="43.2" height="34" class="fx-blue"/><rect x="578.2" y="30" width="61.8" height="34" class="fx-box2"/>
<text x="140" y="52" text-anchor="middle" class="fx-t-b">Lighthouse 51.8%</text><text x="395" y="52" text-anchor="middle" class="fx-t-sm">Prysm 19.3%</text><text x="501" y="52" text-anchor="middle" class="fx-t-sm">Nimbus</text>
<text x="40" y="82" class="fx-t-sm">then Nimbus 11.4% · Teku 7.2% · Lodestar 2.8% · Erigon-Caplin 2.7% · Grandine 1.7% · unknown 3.1%</text>
<text x="40" y="112" class="fx-t-b">execution clients (Ethernodes crawl)</text>
<rect x="40" y="120" width="300.6" height="34" class="fx-bad"/><rect x="340.6" y="120" width="153" height="34" class="fx-hl"/><rect x="493.6" y="120" width="57" height="34" class="fx-ok"/><rect x="550.6" y="120" width="46.2" height="34" class="fx-blue"/><rect x="596.8" y="120" width="43.2" height="34" class="fx-box2"/>
<text x="140" y="142" text-anchor="middle" class="fx-t-b">Geth 50.1%</text><text x="390" y="134" text-anchor="middle" class="fx-t-sm">Nethermind</text><text x="390" y="149" text-anchor="middle" class="fx-t-sm">25.5%</text>
<text x="40" y="172" class="fx-t-sm">then Besu 9.5% · Reth 7.7% · Erigon 6.5% (a self-reported survey instead shows Geth 43%, Nethermind 43%)</text>
<line x1="240" y1="26" x2="240" y2="68" class="fx-line-thick fx-dash"/><line x1="340" y1="26" x2="340" y2="68" class="fx-line-muted fx-dash"/><line x1="440" y1="26" x2="440" y2="68" class="fx-line-thick fx-dash"/><line x1="240" y1="116" x2="240" y2="158" class="fx-line-thick fx-dash"/><line x1="340" y1="116" x2="340" y2="158" class="fx-line-muted fx-dash"/><line x1="440" y1="116" x2="440" y2="158" class="fx-line-thick fx-dash"/>
<text x="240" y="192" text-anchor="middle" class="fx-t-bad">1/3: can halt finality</text><text x="440" y="192" text-anchor="middle" class="fx-t-bad">2/3: can finalize a bug</text>
</svg>
<figcaption>Figure 3 · Client shares as of September 27, 2026 (clientdiversity.org's sources; data quality is poor and sources disagree). Lighthouse alone is past the one-third line; Lighthouse and Prysm together, or Geth and Nethermind together, are past two-thirds.</figcaption>
</figure>

Two summary numbers from the course engine make the picture concrete. The **Nakamoto coefficient** counts the fewest entities that together pass a threshold; the **Herfindahl–Hirschman index** (HHI) measures concentration:

$$
\mathrm{HHI} = \sum_{i} (100\, s_i)^2, \qquad n_{\text{eff}} = \frac{1}{\sum_i s_i^2}
$$

where \(s_i\) is client \(i\)'s share as a fraction, the HHI runs from near 0 (many tiny clients) to 10,000 (one client), and \(n_{\text{eff}}\) is the “effective number” of equally sized clients that would give the same concentration.

> [!EXAMPLE] How concentrated is Ethereum's software?
> Consensus clients with the Miga Labs shares above (counting “unknown” as its own group): Nakamoto coefficient **1** at the one-third line (Lighthouse alone) and **2** at the two-thirds line (\(51.8\% + 19.3\% = 71.1\%\)); \(\mathrm{HHI} \approx 3{,}265\), so \(n_{\text{eff}} \approx 3.1\) — the diversity of about three equal clients, although seven exist. Execution clients by the self-reported survey (43/43/8/3/3): Nakamoto coefficient 1 at one-third and 2 at two-thirds, \(\mathrm{HHI} = 3{,}780\), \(n_{\text{eff}} \approx 2.6\). (Computed with `nakamotoCoefficient` and `hhi`.)

The worry has moved. For years it was Geth's execution-layer supermajority; by September 2026 estimates put Geth at about 43–50%, and the single-client concern is Lighthouse at about 52% of the consensus layer. Two real incidents show the stakes: the Prysm bug of December 4, 2025 took participation down to about 75% for two hours and finality held ([[ethereum-consensus]]); a misconfiguration across several clients on the Holešky testnet in February 2025 caused a long loss of finality. What should an operator do? Run a minority client pair, and keep the slashing-protection database whenever switching.

### ⑥ State of play (September 2026) and what comes next

> [!FACT] Nodes and clients, as of September 2026
> - **Clients in service:** execution — Besu, Geth, Erigon, Nethermind, Reth, Nimbus-EL, ethrex; consensus — Lighthouse, Lodestar, Nimbus, Prysm, Teku, Grandine (the client set on the Platåberget testnet, August 2026). Latest Geth: v1.17.6 (September 23).
> - **Shares:** consensus — Lighthouse 51.8%, Prysm 19.3%, Nimbus 11.4%, Teku 7.2% (Miga Labs); execution — Geth 43–50% and Nethermind 25–43% depending on the source. clientdiversity.org flags its data as poor and partly stale.
> - **Storage:** pre-Merge history can be dropped since July 8, 2025; a full node fits on 2 TB. Rolling history expiry is still in development.
> - **Operators:** the Ethereum Foundation began solo-staking about 70,000 ETH in February 2026 on minority clients, using the Dirk and Vouch validator tools, with local block building.

The direction of travel is toward cheaper verification. Glamsterdam's **block-level access lists** (EIP-7928, not yet live) record which accounts and storage slots each block touches, so clients can load and validate in parallel. The EF's plan for L1 zero-knowledge proofs starts with *optional* proofs that a client can check instead of re-executing a block (EIP-8025, rated highly in the EF's September 2026 list; not scheduled); in July 2026 one prover (Brevis's Pico Prism) proved 99.9% of 7,200 mainnet blocks in under 10 seconds each on 16 GPUs. If that matures, a full-strength verifier could run on a phone. Until then, the practical advice is unchanged: verify what matters to you, and don't let one server — or one client — be the only thing between you and the truth.

## @analogy
Think of three ways to check that a check cleared. You can phone the bank's call center and believe whoever answers (a public RPC). You can ask for a receipt with a code that you check against the page of the ledger stamped by a panel of auditors that morning (a light client with a Merkle proof). Or you can keep your own copy of every page of the ledger and re-add every column yourself (a full node). The first is easiest and the last is safest.

Client diversity is the question of who did the adding. Suppose every auditing firm in town used the same spreadsheet, and the spreadsheet had a formula bug. All the firms would sign off on the same wrong total, and the stamp would be worthless. If three firms use three different spreadsheets, a bug in one produces a disagreement instead of a false consensus — noisy, but safe. Ethereum's clients are those different spreadsheets, and the one-third and two-thirds lines say how many firms must share a bug before a disagreement becomes a stalled ledger, or a wrong total becomes official.

Where the analogy breaks: a bank's ledger has an owner who can correct it; Ethereum's finalized history has none, so a finalized bug can only be undone by a coordinated, messy social decision. And the auditors' stamp is backed by reputation, while Ethereum's sync committee signs with keys — and, for now, without deposits at stake for that particular job.

## @misconceptions
- **“My wallet is a node.”** — Most wallets are key managers plus an RPC client. They ask someone else's node what the chain says, unless you point them at your own node or a light client.
- **“Running a node means staking 32 ETH.”** — Anyone can run a full node and verify everything without staking. Validators are nodes that also stake and vote.
- **“A light client trusts nobody.”** — It trusts a recent checkpoint and an honest two-thirds of a 512-member sync committee. That is far better than trusting one server, but weaker than a full node.
- **“If a client with two-thirds of the stake has a bug, the other clients will outvote it.”** — They cannot: two-thirds is the finality threshold. The buggy chain can finalize, and the minority can only refuse to follow it.
- **“You need an archive node to verify the chain.”** — A full node verifies everything; an archive node additionally keeps every historical state for fast lookups.
- **“A malicious RPC can steal my funds.”** — It cannot sign for you. It can lie about balances, drop your transactions and record who you are.

## @takeaways
- An Ethereum node is a consensus client plus an execution client talking over the Engine API; a validator client with a slashing-protection database holds the keys.
- Full nodes re-execute every block from a trusted checkpoint (about 2 TB since partial history expiry); archive nodes add every historical state; light clients keep headers and verify with proofs.
- A public RPC can lie, censor and watch you; `eth_getProof` lets you check its answers against a state root you trust, with a proof of a few kilobytes (\(|\pi| \approx d \times s\)).
- Light clients follow 512-member sync committees, checking one aggregate signature per header; Helios brings this to any wallet.
- A client above one-third can halt finality with a bug; above two-thirds it can finalize one. In September 2026 Lighthouse runs about 52% of the consensus layer.

## @quiz
1. Which program executes the transactions in a block and computes the new state root?
   - [ ] The consensus client
   - [x] The execution client
   - [ ] The validator client
   - [ ] The RPC provider
   > The consensus client passes each payload to the execution client with `engine_newPayload`; the execution client runs the EVM and answers whether the payload is valid and its state root matches.
2. A consensus client used by 40% of the stake crashes on every node that runs it. What happens?
   - [ ] Nothing noticeable: the other 60% are a majority
   - [ ] The chain stops producing blocks entirely
   - [x] Blocks keep coming but finality halts; if the outage lasts more than four epochs, the inactivity leak starts
   - [ ] The crashed validators are slashed
   > 60% is below the two-thirds finality threshold. Proposers from the healthy 60% keep producing blocks, but no checkpoint can be justified. Crashing is not slashable; the leak restores finality if the outage lasts.
3. A client used by 70% of the stake accepts an invalid block. What is the worst outcome?
   - [x] The invalid branch is finalized; honest clients reject it, and the buggy validators cannot return without slashable votes, so they are drained by the leak on the correct chain
   - [ ] The other 30% outvote the buggy client and nothing is finalized
   - [ ] Every client automatically switches to the buggy chain
   - [ ] The block is finalized but reversed automatically once the bug is patched
   > Above two-thirds, the buggy majority reaches the finality threshold alone. Finality cannot be reversed by the protocol, and switching back would require surround votes. This is why no client should exceed two-thirds.
4. An RPC answers `eth_getProof` for Sam's account with a balance and a proof. What else do you need to know that the answer is true?
   - [ ] A second RPC that returns the same balance
   - [ ] The RPC's TLS certificate
   - [ ] Sam's private key
   - [x] A state root from a block header you trust — from your own consensus client or a light client — to check the proof against
   > The proof shows that the account is included under some root. If the same server also supplied the root, it could have invented both. A root you verified independently closes the gap.
5. What does a light client like Helios trust?
   - [ ] Nothing at all
   - [x] A recent checkpoint and an honest two-thirds of the current 512-member sync committee
   - [ ] The RPC provider it downloads data from
   - [ ] Two-thirds of all staked ETH, exactly like a full node
   > The light client checks one aggregate signature per header from the sync committee and verifies all other data with Merkle proofs. It never trusts its data source, but it does rely on the sync committee's honesty, which is a smaller group than the whole stake.
6. Which of these can a malicious public RPC provider do to you?
   - [ ] Move your ETH to its own address
   - [ ] Sign transactions in your name
   - [ ] Change the rules that full nodes enforce
   - [x] Show you a false balance, drop the transactions you send, and log your IP address
   > It never has your keys, so it cannot sign or steal. It controls what you see and what you send, which verification (proofs, a light client) and your own node address.

## @further
- [ethereum.org: Nodes and clients](https://ethereum.org/en/developers/docs/nodes-and-clients/) — node types, sync modes, hardware and the client list.
- [clientdiversity.org](https://clientdiversity.org/) — current client shares, sources and why they matter.
- [EIP-1186: RPC method to get Merkle proofs](https://eips.ethereum.org/EIPS/eip-1186) — the `eth_getProof` specification.
- [Engine API specification](https://github.com/ethereum/execution-apis/tree/main/src/engine) — the calls between consensus and execution clients, fork by fork.
- [Helios](https://github.com/a16z/helios) — a Rust light client that verifies an untrusted RPC.
- [EIP-4444: Bound historical data in execution clients](https://eips.ethereum.org/EIPS/eip-4444) — the history-expiry plan behind the 2025 pre-Merge cleanup.

## @next
We keep saying “the state”: balances, nonces, code, storage, all committed by one root. What exactly is in it, and how does one transaction change it? [[accounts-state]] opens Ethereum's world state, starting with Remi's and Sam's accounts.
