// events-logs — encode an event exactly as the EVM writes it (topics + data, real Keccak and ABI encoding), then filter a
// simulated stream of Harbor logs the way eth_getLogs does: header bloom pre-check (real 2,048-bit blooms) → exact topic match.
// The block stream is simulated (no network); every hash, topic, bloom bit and decoded value is computed by the engines.
import * as E from "./_eth.js";
import { hexFields, jsonView, stats, mathLine, seg, onSeg, esc } from "./_viz.js";

// Ethereum's logsBloom: 3 bits per item (address, each topic), from the first three byte pairs of keccak256(item), mod 2048
export function bloomAdd(bloom, item) {
  const h = E.keccak256(item);
  for (let i = 0; i < 6; i += 2) { const b = ((h[i] << 8) | h[i + 1]) & 2047; bloom[255 - (b >> 3)] |= 1 << (b & 7); }
}
export function bloomHas(bloom, item) {
  const h = E.keccak256(item);
  for (let i = 0; i < 6; i += 2) { const b = ((h[i] << 8) | h[i + 1]) & 2047; if (!(bloom[255 - (b >> 3)] & (1 << (b & 7)))) return false; }
  return true;
}
const pad = (a) => "0x" + "0".repeat(24) + a.slice(2).toLowerCase();

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi").address, sam = E.cast("sam").address, mal = E.cast("mallory").address, dao = E.cast("harbor-dao").address;
  const USDC = E.USDC.base, HBR = E.createAddress(remi, 1), BOATS = E.cast("harbor-boats").address, FAKE = E.createAddress(mal, 0);
  const who = { [remi]: T("雷米", "Remi"), [sam]: T("萨姆", "Sam"), [mal]: T("马洛里", "Mallory"), [dao]: "Harbor DAO", [E.USDC.base]: "USDC", "0x0000000000000000000000000000000000000000": T("address(0)（铸造）", "address(0) (mint)") };
  const cname = { [USDC]: "USDC (Base)", [HBR]: T("HBR（Base 主网，雷米的 nonce 1；第 8 阶段才部署）", "HBR (Base mainnet, Remi's nonce 1; deployed in stage 8)"), [BOATS]: T("Harbor Boats（教学地址）", "Harbor Boats (teaching address)"), [FAKE]: T("马洛里的假“USDC”", "Mallory's fake “USDC”") };
  const TR = "Transfer(address,address,uint256)", AP = "Approval(address,address,uint256)";

  // ---------- part A: the encoder ----------
  const EVENTS = {
    usdc: { sig: TR, idx: [true, true, false], label: T("ERC-20 Transfer（萨姆付 25 USDC）", "ERC-20 Transfer (Sam pays 25 USDC)"), names: ["from", "to", "value"] },
    approval: { sig: AP, idx: [true, true, false], label: T("ERC-20 Approval（授权额度）", "ERC-20 Approval (allowance)"), names: ["owner", "spender", "value"] },
    nft: { sig: TR, idx: [true, true, true], label: T("ERC-721 Transfer（第 7 号船）", "ERC-721 Transfer (boat #7)"), names: ["from", "to", "tokenId"] },
    named: { sig: "BoatNamed(uint256,string)", idx: [true, false], label: T("自定义：BoatNamed(船号, 名字)", "Custom: BoatNamed(boatId, name)"), names: ["boatId", "name"] },
  };
  let evKey = "usdc", nameIndexed = false;

  // ---------- part B: a simulated stream of logs on Base, blocks 100–111 ----------
  const L = (block, address, sig, values, idx) => ({ block, address, sig, values, ...E.encodeEvent(sig, values, idx) });
  const STREAM = [
    L(100, USDC, TR, [sam, remi, 25000000n], [true, true, false]),
    L(101, USDC, AP, [sam, dao, 1000000000n], [true, true, false]),
    L(102, USDC, TR, [dao, sam, 50000000n], [true, true, false]),
    L(103, FAKE, TR, [dao, remi, 1000000000000n], [true, true, false]),
    L(104, HBR, TR, ["0x0000000000000000000000000000000000000000", remi, 10n ** 26n], [true, true, false]),
    L(105, HBR, TR, [remi, sam, 2500n * 10n ** 18n], [true, true, false]),
    L(106, BOATS, TR, ["0x0000000000000000000000000000000000000000", sam, 7n], [true, true, true]),
    L(107, USDC, TR, [mal, sam, 0n], [true, true, false]),
    L(108, BOATS, TR, [sam, remi, 7n], [true, true, true]),
    L(109, USDC, TR, [sam, remi, 10000000n], [true, true, false]),
    L(110, USDC, TR, [remi, dao, 5000000n], [true, true, false]),
    L(111, HBR, AP, [sam, dao, 100n * 10n ** 18n], [true, true, false]),
  ];
  const blocks = {};
  for (const l of STREAM) {
    const b = (blocks[l.block] ||= { n: l.block, logs: [], bloom: new Uint8Array(256) });
    b.logs.push(l); bloomAdd(b.bloom, E.unhex(l.address)); for (const t of l.topics) bloomAdd(b.bloom, E.unhex(t));
  }
  const f = { address: "any", t0: "Transfer", t1: "any", t2: "remi" };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("事件与日志：编码一条，再在日志流里把它找出来", "Events & logs: encode one, then find it in a stream")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("A · 选一个事件，看 EVM 怎样把它写成日志", "A · Pick an event and see how the EVM writes it")}</div>
      <div class="demo-row">${seg("ev-e", Object.entries(EVENTS).map(([k, v]) => [k, v.label]), evKey)}</div>
      <label class="demo-check ev-nm-row"><input type="checkbox" class="ev-nm"> ${T("把 name 设为 indexed（字符串会被哈希成主题）", "mark name as indexed (the string is hashed into a topic)")}</label>
      <div class="ev-a"></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("B · 像 eth_getLogs 一样过滤 Base 上第 100–111 号区块（模拟，无网络）", "B · Filter Base blocks 100–111 like eth_getLogs (simulated, no network)")}</div>
      <div class="demo-grid">
        <div><span class="demo-label">${T("合约地址", "Contract address")}</span>${seg("ev-fa", [["any", T("任意", "any")], ["usdc", "USDC"], ["hbr", "HBR"], ["boats", "Boats"]], f.address)}</div>
        <div><span class="demo-label">topic0 ${T("（事件）", "(event)")}</span>${seg("ev-f0", [["any", T("任意", "any")], ["Transfer", "Transfer"], ["Approval", "Approval"]], f.t0)}</div>
        <div><span class="demo-label">topic1 ${T("（from / owner）", "(from / owner)")}</span>${seg("ev-f1", [["any", T("任意", "any")], ["remi", T("雷米", "Remi")], ["sam", T("萨姆", "Sam")], ["mallory", T("马洛里", "Mallory")]], f.t1)}</div>
        <div><span class="demo-label">topic2 ${T("（to / spender）", "(to / spender)")}</span>${seg("ev-f2", [["any", T("任意", "any")], ["remi", T("雷米", "Remi")], ["sam", T("萨姆", "Sam")], ["dao", "DAO"]], f.t2)}</div>
      </div>
      <div class="ev-b"></div>
    </div>
    <p class="demo-tip">${T("试试：在 B 里把合约地址设为“任意”——马洛里的假合约在第 103 块发出的 Transfer 也会被匹配上，因为 topic0 人人都能写；只有 address 字段证明是谁发出的日志。再看第 105 块：布隆说“可能有”却没命中，因为布隆只记录“出现过雷米”，不记录雷米在哪个位置。", "Try it: in B, set the contract address to “any” — Mallory's fake contract's Transfer in block 103 matches too, because anyone can write that topic0; only the address field proves who emitted a log. Then look at block 105: the bloom says “maybe” but nothing matches, because a bloom records that Remi appeared, not in which topic position.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawA = () => {
    const ev = EVENTS[evKey];
    $(".ev-nm-row").style.display = evKey === "named" ? "" : "none";
    let values;
    if (evKey === "usdc") values = [sam, remi, 25000000n];
    else if (evKey === "approval") values = [sam, dao, 1000000000n];
    else if (evKey === "nft") values = ["0x0000000000000000000000000000000000000000", sam, 7n];
    else values = [7n, "Gull"];
    const idx = evKey === "named" ? [true, nameIndexed] : ev.idx;
    const enc = E.encodeEvent(ev.sig, values, idx);
    const dataBytes = (enc.data.length - 2) / 2, t = enc.topics.length;
    const gas = 375 + 375 * t + 8 * dataBytes;
    const types = E.signatureTypes(ev.sig);
    const topicRows = enc.topics.map((tp, i) => {
      const what = i === 0 ? `keccak256("${esc(ev.sig)}")` : (() => {
        const k = [...idx.keys()].filter((j) => idx[j])[i - 1], ty = types[k];
        return `${ev.names[k]} (${ty}${E.isDynamicType(ty) ? T("，只存哈希", ", hash only") : ""})`;
      })();
      return `<tr><td>topic${i}</td><td><code>${E.short(tp, 10)}</code></td><td>${what}</td></tr>`;
    }).join("");
    // decode back: static indexed topics and the data section
    const dTypes = types.filter((_, i) => !idx[i]);
    const decoded = dTypes.length ? E.abiDecode(dTypes, enc.data) : [];
    const dec = types.map((ty, i) => {
      if (idx[i]) {
        const k = [...idx.keys()].filter((j) => idx[j]).indexOf(i), tp = enc.topics[k + 1];
        if (E.isDynamicType(ty)) return `${ev.names[i]} = ${T("（不可逆：只有哈希）", "(one-way: hash only)")}`;
        if (ty === "address") { const a = E.toChecksumAddress(tp.slice(-40)); return `${ev.names[i]} = ${who[a] || E.short(a, 4)}`; }
        return `${ev.names[i]} = ${BigInt(tp).toString()}`;
      }
      const v = decoded[dTypes.indexOf(ty)];
      return `${ev.names[i]} = ${typeof v === "string" ? `"${esc(v)}"` : String(v)}`;
    }).join(" · ");
    $(".ev-a").innerHTML = `<table><thead><tr><th>${T("位置", "slot")}</th><th>${T("32 字节", "32 bytes")}</th><th>${T("含义", "meaning")}</th></tr></thead><tbody>${topicRows}</tbody></table>
      ${dataBytes ? hexFields(E.unhex(enc.data).length ? [{ hex: enc.data, label: T("data：非 indexed 参数的 ABI 编码", "data: ABI encoding of the non-indexed arguments"), cls: 3 }] : [], { wrap: 72 }) : `<p class="demo-meta">${T("data 为空：所有参数都进了主题。", "data is empty: every argument went into a topic.")}</p>`}
      ${stats([[T("主题数 t", "topics t"), String(t), "acc"], [T("数据字节 ℓ", "data bytes ℓ"), String(dataBytes)], ["LOG gas", gas.toLocaleString("en-US"), "acc"]])}
      ${mathLine(String.raw`g_{\text{LOG${t}}} = 375 + 375 \times ${t} + 8 \times ${dataBytes} = ${gas.toLocaleString("en-US").replace(/,/g, "{,}")}`)}
      <div class="demo-out-sm">${T("解码回来：", "Decoded back: ")}${dec}</div>`;
  };

  const ADDR = { usdc: USDC, hbr: HBR, boats: BOATS }, PERSON = { remi, sam, mallory: mal, dao };
  const drawB = () => {
    const want = {
      address: f.address === "any" ? null : ADDR[f.address],
      t0: f.t0 === "any" ? null : E.eventTopic(f.t0 === "Transfer" ? TR : AP),
      t1: f.t1 === "any" ? null : pad(PERSON[f.t1]),
      t2: f.t2 === "any" ? null : pad(PERSON[f.t2]),
    };
    const items = [want.address, want.t0, want.t1, want.t2].filter(Boolean);
    let maybe = 0, fetched = 0, hits = [], falsePos = 0;
    const rows = [];
    for (const b of Object.values(blocks)) {
      const pass = items.every((it) => bloomHas(b.bloom, E.unhex(it)));
      const m = pass ? b.logs.filter((l) => (!want.address || l.address.toLowerCase() === want.address.toLowerCase()) && (!want.t0 || l.topics[0] === want.t0) && (!want.t1 || l.topics[1] === want.t1) && (!want.t2 || l.topics[2] === want.t2)) : [];
      if (pass) { maybe++; fetched += b.logs.length; if (!m.length) falsePos++; }
      hits = hits.concat(m);
      const l = b.logs[0], desc = describe(l);
      rows.push(`<tr class="${m.length ? "hl" : ""}"><td>${b.n}</td><td>${pass ? `<span class="tag hl">${T("可能有", "maybe")}</span>` : `<span class="tag">${T("跳过", "skip")}</span>`}</td><td>${esc(cname[l.address] || E.short(l.address, 4))}</td><td>${desc}</td><td>${m.length ? `<span class="tag ok">✓</span>` : ""}</td></tr>`);
    }
    const req = { jsonrpc: "2.0", id: 1, method: "eth_getLogs", params: [{ fromBlock: "0x64", toBlock: "0x6f", ...(want.address ? { address: want.address } : {}), topics: [want.t0, want.t1, want.t2] }] };
    const toRemi = hits.filter((l) => l.address === USDC && l.sig === TR && l.values[1] === remi).reduce((s, l) => s + l.values[2], 0n);
    $(".ev-b").innerHTML = `${jsonView(req, { highlight: ["address", "topics"] })}
      ${stats([[T("扫描区块", "Blocks scanned"), "12"], [T("布隆说“可能有”", "Bloom says “maybe”"), String(maybe), "acc"], [T("其中假阳性", "of which false positives"), String(falsePos), falsePos ? "neg" : ""], [T("命中日志", "Matching logs"), String(hits.length), "pos"]])}
      <table><thead><tr><th>${T("区块", "block")}</th><th>${T("布隆", "bloom")}</th><th>${T("发出者", "emitter")}</th><th>${T("解码", "decoded")}</th><th>${T("命中", "match")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>
      <p class="demo-meta">${T("收到的真 USDC（按命中日志累加，只算 USDC 合约发出的 Transfer 给雷米）：", "Real USDC received by Remi (summed over matching logs from the USDC contract only): ")}<b>${E.fromUnits(toRemi, 6)} USDC</b></p>`;
  };
  function describe(l) {
    const n = (a) => who[a] || E.short(a, 4);
    if (l.sig === AP) return `Approval ${n(l.values[0])} → ${n(l.values[1])}: ${fmtAmt(l)}`;
    if (l.topics.length === 4) return `Transfer #${l.values[2]} ${l.values[0] === "0x0000000000000000000000000000000000000000" ? T("铸造", "mint") : n(l.values[0])} → ${n(l.values[1])}`;
    return `Transfer ${l.values[0] === "0x0000000000000000000000000000000000000000" ? T("铸造", "mint") : n(l.values[0])} → ${n(l.values[1])}: ${fmtAmt(l)}`;
  }
  function fmtAmt(l) {
    const dec = l.address === HBR ? 18 : 6, sym = l.address === HBR ? "HBR" : "USDC";
    return `${Number(E.fromUnits(l.values[2], dec)).toLocaleString("en-US")} ${sym}`;
  }

  onSeg(root, "ev-e", (v) => { evKey = v; drawA(); });
  $(".ev-nm").addEventListener("change", (e) => { nameIndexed = e.target.checked; drawA(); });
  onSeg(root, "ev-fa", (v) => { f.address = v; drawB(); });
  onSeg(root, "ev-f0", (v) => { f.t0 = v; drawB(); });
  onSeg(root, "ev-f1", (v) => { f.t1 = v; drawB(); });
  onSeg(root, "ev-f2", (v) => { f.t2 = v; drawB(); });
  drawA(); drawB();
}
