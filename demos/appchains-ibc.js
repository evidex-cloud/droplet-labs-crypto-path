// appchains-ibc — the life of one IBC (ICS-20) packet, step by step: send → commit → relay → verify → acknowledge.
// Real crypto: the packet commitment (ibc-go's sha256 layout), the voucher denom hash, ed25519 validator
// signatures on the header, and a Merkle inclusion proof. Simplified: a plain sha256 Merkle tree stands in for the
// IAVL store / ICS-23 proof, and the "header" is just chain id + height + app hash. The chains and channel ids are
// hypothetical; the network is simulated.
import { sha256, utf8, hex, concat, bigToBytes, merkleBuild, merkleProofFor, merkleVerify, ed25519PublicKey, ed25519Sign, ed25519Verify, short } from "./_eth.js";
import { seqDiagram, jsonView, hexFields, stepper, bindStepper, seg, onSeg, stats } from "./_viz.js";

const TS = 1790000600000000000n; // timeout: fixed example clock + 600 s, in nanoseconds
const HEIGHT = 1042;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let tamper = "honest", signers = "all", path = "deliver";

  // validators of harbor-1 (teaching keys — public, never use them for anything real)
  const VALS = [["val-a", 40], ["val-b", 30], ["val-c", 20], ["val-d", 10]].map(([name, power]) => {
    const seed = sha256(utf8("crypto-path:harbor-validator:" + name));
    return { name, power, seed, pub: ed25519PublicKey(seed) };
  });

  const packetData = (amount) => ({ amount, denom: "ahbr", memo: "", receiver: "cosmos1sam…", sender: "harbor1remi…" }); // keys sorted, as ICS-20 does
  const commit = (dataBytes) => sha256(concat(bigToBytes(TS, 8), bigToBytes(0n, 8), bigToBytes(0n, 8), sha256(dataBytes)));
  const honestData = utf8(JSON.stringify(packetData("2500000000000000000000")));
  const cmt = commit(honestData);
  const cpath = "commitments/ports/transfer/channels/channel-0/sequences/1";
  const store = [[cpath, hex(cmt)], ["bank/balances/harbor1remi…/ahbr", "97500…"], ["clients/07-tendermint-0/clientState", "…"], ["staking/validators/val-a", "…"]];
  const leaves = store.map(([k, v]) => sha256(utf8(k + "=" + v)));
  const tree = merkleBuild(leaves, sha256), appHash = tree.root, proof = merkleProofFor(tree, 0);
  const header = sha256(concat(utf8(`harbor-1/${HEIGHT}/`), appHash));
  const sigs = VALS.map((v) => ({ ...v, sig: ed25519Sign(header, v.seed) }));
  const voucher = "ibc/" + hex(sha256(utf8("transfer/channel-1100/ahbr"))).toUpperCase();
  const ack = utf8('{"result":"AQ=="}');

  const actors = [
    { id: "a", label: "harbor-1", sub: T("假想的 Harbor 链", "hypothetical Harbor chain"), cls: "hl" },
    { id: "r", label: T("中继者", "Relayer"), sub: T("任何人，不被信任", "anyone, untrusted"), cls: "box2" },
    { id: "lc", label: T("B 上的轻客户端", "Light client on B"), sub: "07-tendermint" },
    { id: "b", label: "cosmoshub-4", sub: "transfer app", cls: "btc" },
  ];
  const msgs = () => path === "deliver" ? [
    { from: "a", to: "a", label: T("① sendPacket：存承诺", "① sendPacket: store commitment"), self: true, cls: "hl" },
    { from: "a", to: "r", label: T("② 区块头 + 验证者签名", "② header + validator signatures") },
    { from: "r", to: "lc", label: T("③ MsgUpdateClient + MsgRecvPacket", "③ MsgUpdateClient + MsgRecvPacket"), cls: "hl" },
    { from: "lc", to: "b", label: T("④ 签名 > 2/3 且证明有效 → 铸造凭证", "④ > 2/3 signed, proof valid → mint voucher"), cls: "ok" },
    { from: "b", to: "a", label: T("⑤ 确认（ack）经中继者送回，删除承诺", "⑤ ack relayed back, commitment deleted"), cls: "ok", dashed: true },
  ] : [
    { from: "a", to: "a", label: T("① sendPacket：存承诺", "① sendPacket: store commitment"), self: true, cls: "hl" },
    { from: "a", to: "r", label: T("② 区块头 + 验证者签名", "② header + validator signatures") },
    { from: "r", to: "lc", label: T("③ 没人中继……超时时间已过", "③ nobody relays … timeout passes"), cls: "bad", dashed: true },
    { from: "b", to: "a", label: T("④ 证明 B 没收到这个序号", "④ proof B never received this sequence"), cls: "blue" },
    { from: "a", to: "a", label: T("⑤ timeoutPacket：退款给雷米", "⑤ timeoutPacket: refund Remi"), self: true, cls: "ok" },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一个 IBC 数据包的一生（真实哈希与签名，网络为模拟）", "The life of one IBC packet (real hashes and signatures, simulated network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("结局", "Outcome")}</span>${seg("aib-path", [["deliver", T("送达", "delivered")], ["timeout", T("超时退款", "timed out")]], path)}</div>
    <div class="demo-row"><span class="demo-label">${T("中继者", "Relayer")}</span>${seg("aib-t", [["honest", T("诚实", "honest")], ["tamper", T("马洛里改了金额", "Mallory edits the amount")]], tamper)}</div>
    <div class="demo-row"><span class="demo-label">${T("签了区块头的验证者", "Validators who signed the header")}</span>${seg("aib-s", [["all", T("全部（100%）", "all (100%)")], ["ab", "a + b (70%)"], ["ac", "a + c (60%)"]], signers)}</div>
    <div class="aib-seq"></div>
    <div class="aib-stepper"></div>
    <div class="demo-block aib-panel"></div>
    <p class="demo-tip">${T("试试：让马洛里改金额，或者只让 60% 的投票权签名。中继者可以拖延，但伪造不了：B 链自己核对签名和默克尔证明，再从收到的数据包重新算一遍承诺。", "Try it: let Mallory edit the amount, or let only 60% of the voting power sign. A relayer can delay, but it cannot forge: chain B checks the signatures and the Merkle proof itself and recomputes the commitment from the packet it received.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let go = null, cur = 0;

  const panel = (i) => {
    const data = tamper === "tamper" ? utf8(JSON.stringify(packetData("25000000000000000000000"))) : honestData;
    const got = commit(data), match = hex(got) === hex(cmt);
    const signed = sigs.filter((s) => signers === "all" || (signers === "ab" ? ["val-a", "val-b"] : ["val-a", "val-c"]).includes(s.name));
    const okSigs = signed.filter((s) => ed25519Verify(header, s.sig, s.pub));
    const power = okSigs.reduce((a, s) => a + s.power, 0), enough = power * 3 > 100 * 2;
    const inTree = merkleVerify(leaves[0], proof, appHash, sha256);
    if (path === "timeout" && i >= 2) {
      if (i === 2) return `<p>${T("没有中继者把数据包送到 B（中继者可以拖延，也可以干脆不来）。数据包带着超时时间：", "No relayer carries the packet to B (a relayer can delay, or never show up). The packet carries a timeout:")}</p>${jsonView({ timeout_timestamp: String(TS), note: T("≈ 发送后 600 秒", "≈ 600 s after sending") })}`;
      if (i === 3) return `<p>${T("超时之后，任何人都可以向 A 提交一个证明：B 在这个通道上没有序号 1 的收据（非存在证明）。A 的 B 链轻客户端核对它。", "After the timeout, anyone can show A a proof that B has no receipt for sequence 1 on this channel (a non-membership proof). A's light client of B checks it.")}</p><div class="kv"><span class="k">${T("B 上查询的路径", "path queried on B")}</span><span class="v"><code>receipts/ports/transfer/channels/channel-1100/sequences/1</code></span></div>`;
      return `<p>${T("A 执行 timeoutPacket：删除承诺，把托管的 2,500 HBR 退回雷米。钱要么在 B 上变成凭证，要么回到 A——不会两边都有，也不会两边都没有。", "A runs timeoutPacket: it deletes the commitment and refunds the 2,500 escrowed HBR to Remi. The money either becomes a voucher on B or returns on A — never both, never neither.")}</p>${stats([[T("A 上的承诺", "Commitment on A"), T("已删除", "deleted"), "pos"], [T("退款", "Refund"), "2,500 HBR", "pos"]])}`;
    }
    switch (i) {
      case 0: return `<p>${T("雷米在假想的 harbor-1 链上把 2,500 HBR 发往 Cosmos Hub 上萨姆的地址。转账模块把代币托管起来，构造一个 ICS-20 数据包，并把它的<b>承诺</b>写进状态：", "On the hypothetical harbor-1 chain, Remi sends 2,500 HBR to Sam's address on the Cosmos Hub. The transfer module escrows the tokens, builds an ICS-20 packet and writes its <b>commitment</b> into state:")}</p>
        ${jsonView({ sequence: 1, source_port: "transfer", source_channel: "channel-0", destination_port: "transfer", destination_channel: "channel-1100", data: packetData("2500000000000000000000"), timeout_height: { revision_number: 0, revision_height: 0 }, timeout_timestamp: String(TS) }, { highlight: ["data", "timeout_timestamp"] })}
        ${hexFields([{ hex: hex(bigToBytes(TS, 8)), label: "timeout_timestamp (8 B)", cls: 4 }, { hex: hex(bigToBytes(0n, 16)), label: "timeout height (8 + 8 B)", cls: 5 }, { hex: hex(sha256(honestData)), label: "sha256(data)", cls: 0 }], { wrap: 70 })}
        <div class="kv"><span class="k">${T("承诺 = sha256(以上)", "commitment = sha256(above)")}</span><span class="v hl"><code>${short("0x" + hex(cmt), 10)}</code></span></div>
        <div class="kv"><span class="k">${T("存储路径", "store path")}</span><span class="v"><code>${cpath}</code></span></div>`;
      case 1: return `<p>${T("这个承诺是 harbor-1 状态树里的一片叶子。区块头承诺了整棵树的根（app hash），harbor-1 的验证者用 ed25519 为区块头签名（教学密钥——公开，切勿存入资金）：", "The commitment is one leaf of harbor-1's state tree. The block header commits to the tree's root (the app hash), and harbor-1's validators sign the header with ed25519 (teaching keys — public, never fund them):")}</p>
        <div class="kv"><span class="k">app hash</span><span class="v"><code>${short("0x" + hex(appHash), 10)}</code></span></div>
        <div class="kv"><span class="k">${T("区块头哈希（高度 ", "header hash (height ")}${HEIGHT})</span><span class="v"><code>${short("0x" + hex(header), 10)}</code></span></div>
        <table><tr><th>${T("验证者", "validator")}</th><th>${T("投票权", "power")}</th><th>${T("签名", "signature")}</th></tr>${sigs.map((s) => `<tr${signed.includes(s) ? ' class="hl"' : ""}><td>${s.name}</td><td>${s.power}</td><td><code>${signed.includes(s) ? short("0x" + hex(s.sig), 8) : T("（没签）", "(did not sign)")}</code></td></tr>`).join("")}</table>`;
      case 2: return `<p>${T("中继者是一个普通的链下程序，谁都能运行。它把三样东西打包提交给 B：新的区块头和签名、数据包本身、以及“承诺在 app hash 下面”的默克尔证明。", "A relayer is an ordinary off-chain program anyone can run. It submits three things to B: the new header with its signatures, the packet itself, and a Merkle proof that the commitment sits under the app hash.")}${tamper === "tamper" ? T(" <b>这次马洛里当中继者，把金额改成了 25,000 HBR。</b>", " <b>This time Mallory is the relayer and changed the amount to 25,000 HBR.</b>") : ""}</p>
        ${jsonView({ "@type": "MsgRecvPacket", packet: { sequence: 1, data: JSON.parse(new TextDecoder().decode(data)) }, proof_commitment: proof.map((p) => short("0x" + hex(p), 6)), proof_height: HEIGHT }, { highlight: tamper === "tamper" ? ["amount"] : ["proof_commitment"] })}`;
      case 3: {
        const pass = enough && inTree && match;
        return `<p>${T("B 上的轻客户端自己核对，不信任中继者：", "The light client on B checks everything itself and trusts the relayer for nothing:")}</p>
        ${stats([
          [T("有效签名的投票权", "Voting power with valid signatures"), `${power} / 100 ${enough ? "> 2/3" : "≤ 2/3"}`, enough ? "pos" : "neg"],
          [T("默克尔证明", "Merkle proof"), inTree ? T("承诺在 app hash 下", "commitment under app hash") : T("无效", "invalid"), inTree ? "pos" : "neg"],
          [T("重算的承诺", "Recomputed commitment"), match ? T("与证明的一致", "matches the proven one") : T("不一致！", "does not match!"), match ? "pos" : "neg"],
          [T("结果", "Result"), pass ? T("接收，铸造凭证", "accept, mint voucher") : T("拒绝", "reject"), pass ? "pos" : "neg"],
        ])}
        <div class="kv"><span class="k">${T("重算的承诺", "recomputed commitment")}</span><span class="v"><code>${short("0x" + hex(got), 10)}</code></span></div>
        ${pass ? `<div class="kv"><span class="k">${T("萨姆在 B 上收到的代币", "what Sam receives on B")}</span><span class="v hl"><code>2500000000000000000000 ${short(voucher, 12)}</code></span></div><p class="demo-meta">${T("凭证名 = ibc/ + sha256(\"transfer/channel-1100/ahbr\")：它记录了代币从哪条通道来。", "Voucher denom = ibc/ + sha256(\"transfer/channel-1100/ahbr\"): it records which channel the token came through.")}</p>` : `<p class="demo-warn">${!enough ? T("签名的投票权没有超过 2/3：这个区块头不能被信任。", "Signed voting power is not above 2/3: the header cannot be trusted.") : T("收到的数据包和 A 链上承诺的不是同一个：改动被发现，交易失败。", "The packet received is not the one A committed to: the edit is caught and the transaction fails.")}</p>`}`;
      }
      default: return `<p>${T("B 写下确认（ack），中继者把它连同证明送回 A；A 核对后删除承诺，这笔跨链转账就结束了。", "B writes an acknowledgement; a relayer carries it back to A with a proof; A checks it and deletes the commitment. The transfer is complete.")}</p>
        ${hexFields([{ hex: hex(ack), label: T("ack 内容 {\"result\":\"AQ==\"}", "ack bytes {\"result\":\"AQ==\"}"), cls: 3 }, { hex: hex(sha256(ack)), label: T("ack 承诺 sha256(ack)", "ack commitment sha256(ack)"), cls: 0 }], { wrap: 70 })}
        ${stats([[T("A 上的承诺", "Commitment on A"), T("已删除", "deleted"), "pos"], [T("托管在 A 的 HBR", "HBR escrowed on A"), "2,500", "acc"], [T("B 上流通的凭证", "Voucher on B"), "2,500", "acc"]])}`;
    }
  };
  const render = () => {
    const m = msgs();
    $(".aib-stepper").innerHTML = stepper("aib-st", m.length, lang);
    go = bindStepper(root, "aib-st", m.length, (i) => { cur = i; $(".aib-seq").innerHTML = seqDiagram({ actors, msgs: m, active: i, gap: 40 }); $(".aib-panel").innerHTML = panel(i); });
  };
  onSeg(root, "aib-path", (v) => { path = v; render(); });
  onSeg(root, "aib-t", (v) => { tamper = v; if (go) go(cur); });
  onSeg(root, "aib-s", (v) => { signers = v; if (go) go(cur); });
  render();
}
