// storage-layout — where Solidity puts state: (1) a slot map of real 32-byte words for HBR (OpenZeppelin ERC20 v5 order,
// checked against solc's storageLayout) and a HarborPass sketch in careless vs packed order (storageLayout/writePacked from
// _evm.js); (2) the mapping-slot calculator for balances[Remi|Sam|Mallory] and allowances (mappingSlot, nestedMappingSlot from
// _eth.js); (3) special slots far away from everything: EIP-1967 and ERC-7201, computed live with keccak256.
import * as E from "./_eth.js";
import { storageLayout, storageSlotsUsed, writePacked, toWord, REMI, SAM, MALLORY } from "./_evm.js";
import { seg, onSeg, stats, hexFields, mathLine, esc } from "./_viz.js";

const HBR = 10n ** 18n;
const shortString = (s) => { const b = E.utf8(s); return "0x" + E.hex(b).padEnd(62, "0") + (b.length * 2).toString(16).padStart(2, "0"); };
const PRESETS = {
  hbr: {
    vars: [{ name: "_balances", type: "mapping(address => uint256)" }, { name: "_allowances", type: "mapping(address => mapping(address => uint256))" }, { name: "_totalSupply", type: "uint256" }, { name: "_name", type: "string" }, { name: "_symbol", type: "string" }],
    vals: { _totalSupply: 10n ** 8n * HBR, _name: "Harbor", _symbol: "HBR" },
  },
  careless: {
    vars: [{ name: "paused", type: "bool" }, { name: "sold", type: "uint256" }, { name: "owner", type: "address" }, { name: "price", type: "uint128" }, { name: "maxSupply", type: "uint128" }, { name: "holders", type: "address[]" }],
    vals: { paused: 0n, sold: 250n, owner: BigInt(REMI), price: 10n ** 16n, maxSupply: 1000n, holders: 250n },
  },
  packed: {
    vars: [{ name: "owner", type: "address" }, { name: "paused", type: "bool" }, { name: "price", type: "uint128" }, { name: "maxSupply", type: "uint128" }, { name: "sold", type: "uint256" }, { name: "holders", type: "address[]" }],
    vals: { paused: 0n, sold: 250n, owner: BigInt(REMI), price: 10n ** 16n, maxSupply: 1000n, holders: 250n },
  },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let tab = "layout", preset = "hbr", who = "sam", map = "bal";
  const people = {
    remi: [T("雷米", "Remi"), REMI, 10n ** 8n * HBR, T("刚部署完、还没转出任何代币时", "right after deployment, before any transfer")],
    sam: [T("萨姆", "Sam"), SAM, 2500n * HBR, T("领取空投之后", "after claiming the airdrop")],
    mallory: [T("马洛里", "Mallory"), MALLORY, 0n, T("从未持有", "never held any")],
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("存储布局浏览器：每个变量住在哪个插槽", "Storage layout explorer: which slot every variable lives in")}</div>
    ${seg("sl-tab", [["layout", T("插槽地图", "Slot map")], ["map", T("映射插槽计算器", "Mapping-slot calculator")], ["special", T("特殊插槽", "Special slots")]], tab)}
    <div class="sl-body" style="margin-top:14px"></div>
    <p class="demo-tip">${T("试试：在插槽地图里对比“随手排序”和“打包排序”——同样的变量少用一个插槽；再到映射计算器里切换雷米和萨姆：地址只改了几个字节，插槽却跳到 2^256 空间里毫不相干的位置。", "Try it: in the slot map compare “careless order” with “packed order” — the same variables use one slot fewer; then in the mapping calculator switch between Remi and Sam: the address changes a few bytes and the slot jumps to an unrelated place in the 2^256 space.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function layoutView() {
    const P = PRESETS[preset], L = storageLayout(P.vars), n = storageSlotsUsed(P.vars);
    const words = Array.from({ length: n }, () => toWord(0));
    L.forEach((v) => {
      const x = P.vals[v.name];
      if (x == null) return;
      if (v.kind === "value") words[v.slot] = writePacked(words[v.slot], v.offset, v.size, x);
      else if (v.kind === "bytes") words[v.slot] = typeof x === "string" ? shortString(x) : toWord(x);
      else if (v.kind === "dynamicArray") words[v.slot] = toWord(x); // the slot holds the length
    });
    const rows = words.map((w, s) => {
      const vs = L.filter((v) => v.slot === s || (v.slots > 1 && s >= v.slot && s < v.slot + v.slots));
      const h = w.slice(2), fields = [];
      let pos = 64; // walk from the right (offset 0) to the left
      vs.filter((v) => v.kind === "value").sort((a, b) => a.offset - b.offset).forEach((v) => {
        const lo = 64 - 2 * (v.offset + v.size), hi = 64 - 2 * v.offset;
        if (hi < pos) fields.unshift({ hex: h.slice(hi, pos), label: T("空闲", "free"), cls: 5 });
        fields.unshift({ hex: h.slice(lo, hi), label: v.name, cls: L.indexOf(v) % 5 });
        pos = lo;
      });
      if (!fields.length) { const v = vs[0]; fields.push({ hex: h, label: v ? v.name : "", cls: v ? L.indexOf(v) % 5 : 5 }); pos = 0; }
      if (pos > 0) fields.unshift({ hex: h.slice(0, pos), label: T("空闲", "free"), cls: 5 });
      return `<div class="demo-label" style="margin:10px 0 0">${T("插槽", "slot")} ${s}</div>${hexFields(fields, { wrap: 70 })}`;
    }).join("");
    const where = (v) => v.kind === "mapping" ? T("本插槽留空；键 k 的值在 keccak256(pad(k) ‖ pad(插槽号))", "slot left empty; the value for key k sits at keccak256(pad(k) ‖ pad(slot))")
      : v.kind === "dynamicArray" ? T("本插槽存长度；元素 i 在 keccak256(pad(插槽号)) + i", "slot holds the length; element i sits at keccak256(pad(slot)) + i")
      : v.kind === "bytes" ? T("≤ 31 字节：数据 + 长度×2 放在本插槽；更长：本插槽存 长度×2+1，数据在 keccak256(pad(插槽号))", "≤ 31 bytes: data + length×2 in this slot; longer: slot holds length×2+1, data at keccak256(pad(slot))")
      : T("值类型，从右向左打包", "value type, packed right to left");
    return `${seg("sl-pre", [["hbr", T("HBR（OpenZeppelin ERC20）", "HBR (OpenZeppelin ERC20)")], ["careless", T("通行证：随手排序", "Pass: careless order")], ["packed", T("通行证：打包排序", "Pass: packed order")]], preset)}
      ${stats([[T("固定插槽数", "Fixed slots used"), String(n), "acc"], [T("变量数", "Variables"), String(L.length)], [T("冷读全部固定插槽", "Cold-reading every fixed slot"), `${(2100 * n).toLocaleString("en-US")} gas`]])}
      ${rows}
      <table style="margin-top:12px"><tr><th>${T("变量", "Variable")}</th><th>${T("类型", "Type")}</th><th>${T("插槽", "Slot")}</th><th>${T("偏移", "Offset")}</th></tr>${L.map((v) => `<tr><td><code>${esc(v.name)}</code></td><td><code>${esc(v.type.replace("mapping(address => mapping(address => uint256))", "mapping(…=>mapping(…))"))}</code></td><td>${v.slot}</td><td>${v.kind === "value" ? v.offset : "—"}</td></tr>`).join("")}</table>
      <p class="demo-meta">${T("偏移按字节、从插槽的最右端数起。", "Offsets are in bytes, counted from the right end of the slot.")}</p>
      <ul class="demo-meta" style="margin:6px 0 0;padding-left:18px">${L.filter((v) => v.kind !== "value").map((v) => `<li><code>${esc(v.name)}</code>: ${where(v)}</li>`).join("")}</ul>
      <p class="demo-meta">${preset === "hbr" ? T("与 solc 0.8.37 对 OpenZeppelin 5 的 ERC20 输出的 storageLayout 一致：_balances 在插槽 0。数值为示意：总量 1 亿 HBR = 10^26 个最小单位；name “Harbor” 是短字符串，最后一个字节 0x0c = 6 × 2。", "Matches solc 0.8.37's storageLayout for OpenZeppelin 5's ERC20: _balances is slot 0. Values are illustrative: supply 100,000,000 HBR = 10^26 base units; the name “Harbor” is a short string whose last byte 0x0c = 6 × 2.") : T("通行证合约是示意草图（第 7 阶段会真正写它）：owner = 雷米的教学地址，price = 0.01 ETH（10^16 wei），已售 250 张。", "The pass contract is an illustrative sketch (stage 7 writes the real one): owner = Remi's teaching address, price = 0.01 ETH (10^16 wei), 250 sold.")}</p>`;
  }

  function mapView() {
    const [name, addr, val, when] = people[who];
    const pk = E.hex(E.abiEncode(["address"], [addr])), p0 = E.hex(E.bigToBytes(0n)), p1 = E.hex(E.bigToBytes(1n));
    let body;
    if (map === "bal") {
      const slot = E.mappingSlot(addr, 0);
      body = `<p class="demo-label">${T(`HBR 的 _balances 声明在插槽 0。${name}的余额在：`, `HBR's _balances is declared at slot 0. ${name}'s balance lives at:`)}</p>
        ${mathLine(String.raw`\text{slot} = \text{keccak256}\big(\text{pad}_{32}(k) \,\|\, \text{pad}_{32}(0)\big)`)}
        ${hexFields([{ hex: pk, label: T(`pad(k) = ${name}的地址`, `pad(k) = ${name}'s address`), cls: 0 }, { hex: p0, label: T("pad(0) = 插槽号", "pad(0) = the slot number"), cls: 1 }], { wrap: 70 })}
        <div class="kv" style="margin-top:10px"><span class="k">keccak256 → ${T("插槽", "slot")}</span><span class="v hl"><code style="word-break:break-all">${slot}</code></span>
        <span class="k">${T("示意余额", "Illustrative balance")}</span><span class="v">${(val / HBR).toLocaleString("en-US")} HBR (${when}) = <code style="word-break:break-all">${toWord(val)}</code></span></div>
        <pre class="code" data-lang="bash"><code>cast index address ${E.short(addr, 4)} 0\n# → ${E.short(slot, 8)}\ncast storage $HBR ${E.short(slot, 6)} --rpc-url $RPC</code></pre>`;
    } else {
      const spender = who === "sam" ? REMI : SAM, spName = who === "sam" ? T("雷米", "Remi") : T("萨姆", "Sam");
      const inner = E.mappingSlot(addr, 1), slot = E.nestedMappingSlot(addr, spender, 1);
      body = `<p class="demo-label">${T(`_allowances[${name}][${spName}]：先用所有者算出内层映射的位置，再用花费者算一次。`, `_allowances[${name}][${spName}]: hash once with the owner to find the inner mapping, then again with the spender.`)}</p>
        ${mathLine(String.raw`\text{slot} = \text{keccak256}\Big(\text{pad}(s) \,\|\, \text{keccak256}\big(\text{pad}(o) \,\|\, \text{pad}(1)\big)\Big)`)}
        ${hexFields([{ hex: pk, label: T(`pad(o)：所有者 ${name}`, `pad(o): owner ${name}`), cls: 0 }, { hex: p1, label: T("pad(1)：插槽号", "pad(1): slot number"), cls: 1 }], { wrap: 70 })}
        <div class="kv" style="margin-top:8px"><span class="k">${T("第一次哈希", "first hash")}</span><span class="v"><code style="word-break:break-all">${inner}</code></span></div>
        ${hexFields([{ hex: E.hex(E.abiEncode(["address"], [spender])), label: T(`pad(s)：花费者 ${spName}`, `pad(s): spender ${spName}`), cls: 3 }, { hex: inner.slice(2), label: T("第一次哈希的结果", "result of the first hash"), cls: 4 }], { wrap: 70 })}
        <div class="kv" style="margin-top:8px"><span class="k">${T("最终插槽", "final slot")}</span><span class="v hl"><code style="word-break:break-all">${slot}</code></span></div>`;
    }
    return `<div class="demo-row"><span class="demo-label">${T("账户", "Account")}</span>${seg("sl-who", Object.entries(people).map(([k, v]) => [k, v[0]]), who)}</div>
      <div class="demo-row"><span class="demo-label">${T("映射", "Mapping")}</span>${seg("sl-map", [["bal", "_balances[k]"], ["allow", "_allowances[o][s]"]], map)}</div>${body}
      <p class="demo-meta">${T("地址是教学地址（公开，切勿存入资金）；HBR 尚未部署（第 8 阶段），所以命令里用 $HBR 占位。", "Addresses are teaching addresses (public, never fund them); HBR is not deployed yet (stage 8), so the commands use $HBR as a placeholder.")}</p>`;
  }

  function specialView() {
    const impl = E.eip1967Slot("eip1967.proxy.implementation");
    const ns = "openzeppelin.storage.ERC20";
    const inner = E.bytesToBig(E.keccak256(E.utf8(ns))) - 1n;
    const ns7201 = E.slotHex(E.bytesToBig(E.keccak256(E.bigToBytes(inner))) & ~0xffn);
    return `<p class="demo-label">${T("代理合约需要把“实现合约地址”放在一个普通变量永远碰不到的插槽里：", "A proxy must keep “the implementation address” in a slot no ordinary variable can ever hit:")}</p>
      ${mathLine(String.raw`\text{EIP-1967:}\ \ \text{keccak256}(\texttt{"eip1967.proxy.implementation"}) - 1`)}
      <div class="kv"><span class="k">${T("结果", "result")}</span><span class="v hl"><code style="word-break:break-all">${impl}</code></span>
      <span class="k">${T("与标准值一致？", "matches the standard?")}</span><span class="v">${impl === E.EIP1967.implementation ? "✓" : "✗"}</span></div>
      <p class="demo-label" style="margin-top:14px">${T("OpenZeppelin 5 的可升级合约把每个模块的变量放进自己的“命名空间”（ERC-7201）：", "OpenZeppelin 5's upgradeable contracts put each module's variables in its own “namespace” (ERC-7201):")}</p>
      ${mathLine(String.raw`\text{keccak256}\big(\text{pad}(\text{keccak256}(\text{id}) - 1)\big) \;\&\; \sim\texttt{0xff}`)}
      <div class="kv"><span class="k">id</span><span class="v"><code>${ns}</code></span>
      <span class="k">${T("命名空间起点", "namespace root")}</span><span class="v hl"><code style="word-break:break-all">${ns7201}</code></span></div>
      <p class="demo-meta">${T("“减 1”让结果不再是某个已知字符串的 keccak 输出，没人能构造出一个映射键刚好落到这里；ERC-7201 再把最后一个字节清零，给结构体里的连续变量留出位置。", "The “− 1” means the slot is not a keccak output of any known input, so no mapping key can be crafted to land on it; ERC-7201 also clears the last byte so a struct's consecutive fields have room.")}</p>`;
  }

  function draw() {
    const b = $(".sl-body");
    b.innerHTML = tab === "layout" ? layoutView() : tab === "map" ? mapView() : specialView();
    if (tab === "layout") onSeg(b, "sl-pre", (v) => { preset = v; draw(); });
    if (tab === "map") { onSeg(b, "sl-who", (v) => { who = v; draw(); }); onSeg(b, "sl-map", (v) => { map = v; draw(); }); }
  }
  onSeg(root, "sl-tab", (v) => { tab = v; draw(); });
  draw();
}
