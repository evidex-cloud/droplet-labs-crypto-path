// deploy-upgrade — the address predictor. CREATE: keccak256(rlp([sender, nonce]))[12:] (real RLP + Keccak; the chain id is not
// an input). CREATE2: keccak256(0xff ‖ deployer ‖ salt ‖ keccak256(initCode))[12:], then deployed for real by a minimal
// CREATE2 factory running in the teaching EVM (_evm.runEVM), and called afterwards to prove the constructor ran.
import * as E from "./_eth.js";
import { runEVM, assemble, PROGRAMS, intrinsicGas } from "./_evm.js";
import { hexFields, stats, mathLine, seg, onSeg, slider, bindSliders, esc } from "./_viz.js";

// The widely used deterministic-deployment proxy lives at this address on most EVM chains. Its calldata format is
// salt (32 bytes) ‖ init code, and it returns the new address. The bytecode below is a minimal re-implementation
// of that behaviour for the teaching EVM (not the original bytecode).
const FACTORY = "0x4e59b44847b379578588920cA78FbF26c0B4956C";
const FACTORY_CODE = assemble(`PUSH1 32 CALLDATASIZE SUB
DUP1 PUSH1 32 PUSH0 CALLDATACOPY
PUSH0 CALLDATALOAD SWAP1 PUSH0 PUSH0 CREATE2
PUSH0 MSTORE PUSH1 20 PUSH1 12 RETURN`);
const RUNTIME = PROGRAMS.counter.code; // increment() / count(), 48 bytes
const RT_LEN = RUNTIME.length / 2 - 1;
// init code = "constructor": store the starting count v in slot 0, then copy the runtime out of the init code and return it
function initCode(v) {
  const pre = (off) => assemble(`PUSH1 ${v} PUSH0 SSTORE PUSH1 ${RT_LEN} PUSH1 ${off} PUSH0 CODECOPY PUSH1 ${RT_LEN} PUSH0 RETURN`);
  const off = pre(0).length / 2 - 1;
  return pre(off) + RUNTIME.slice(2);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi").address, sam = E.cast("sam").address, fresh = E.cast("harbor-deployer").address;
  const SENDERS = { remi: [remi, T("雷米", "Remi")], deployer: [fresh, T("全新的部署专用账户", "a fresh deployer account")], sam: [sam, T("萨姆", "Sam")] };
  const CHAINS = { baseSepolia: ["Base Sepolia", 84532], base: ["Base", 8453], ethereum: ["Ethereum", 1] };
  let sender = "remi", chain = "baseSepolia", saltText = "harbor-v1", vals = {}, deployed = null;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("地址预测器：CREATE 与 CREATE2", "Address predictor: CREATE and CREATE2")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("A · CREATE：地址 = keccak256(rlp([发送方, nonce])) 的后 20 字节", "A · CREATE: address = last 20 bytes of keccak256(rlp([sender, nonce]))")}</div>
      <div class="demo-row">${seg("du-s", Object.entries(SENDERS).map(([k, v]) => [k, v[1]]), sender)}</div>
      <div class="demo-row">${seg("du-c", Object.entries(CHAINS).map(([k, v]) => [k, `${v[0]} (${v[1]})`]), chain)}</div>
      ${slider("du-n", T("部署交易的 nonce", "Nonce of the deploying transaction"), 0, 10, 1, 0)}
      <div class="du-a"></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("B · CREATE2：地址 = keccak256(0xff ‖ 工厂 ‖ salt ‖ keccak256(初始化代码)) 的后 20 字节", "B · CREATE2: address = last 20 bytes of keccak256(0xff ‖ factory ‖ salt ‖ keccak256(init code))")}</div>
      <div class="demo-grid">
        <div class="demo-field"><label class="demo-label">salt ${T("（文本，取 keccak256）", "(text, hashed with keccak256)")}</label><input class="demo-inp du-salt" value="${saltText}"></div>
        ${slider("du-v", T("构造参数：计数器初值 v", "Constructor argument: starting count v"), 0, 9, 1, 0)}
      </div>
      <div class="du-b"></div>
      <div class="demo-btns"><button type="button" class="demo-btn on du-go">${T("在教学 EVM 里用 CREATE2 部署", "Deploy with CREATE2 in the teaching EVM")}</button><button type="button" class="demo-btn du-again">${T("同样的 salt 再部署一次", "Deploy again with the same salt")}</button></div>
      <div class="du-run"></div>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("C · 部署要多少 Gas", "C · What a deployment costs in gas")}</div>
      ${slider("du-sz", T("运行时代码大小（字节）", "Runtime code size (bytes)"), 48, 65536, 1, 2235)}
      <div class="du-c"></div>
    </div>
    <p class="demo-tip">${T("试试：在 A 里切换链——地址不变，因为链 ID 根本不在公式里；再选“雷米 + Base + nonce 0”，看看为什么雷米已经没法在 Base 主网得到这个地址，然后把 nonce 调到 1，找到主网 HBR。在 B 里只改构造参数 v，CREATE2 地址就完全变了：构造参数是初始化代码的一部分。", "Try it: in A, switch chains — the address does not change, because the chain id is not in the formula; then pick Remi + Base + nonce 0 and see why Remi can no longer get that address on Base mainnet, and move the nonce to 1 to find mainnet HBR. In B, change only the constructor argument v and the CREATE2 address changes completely: constructor arguments are part of the init code.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawA = () => {
    const [addr, name] = SENDERS[sender], [cname, cid] = CHAINS[chain], n = vals["du-n"];
    const rlp = E.rlpEncode([E.unhex(addr), n]), h = E.keccak256(rlp), out = E.createAddress(addr, n);
    const rh = E.hex(rlp);
    const warn = sender === "remi" && chain === "base" && n === 0
      ? `<div class="demo-warn">${T("雷米在 Base 主网上的 nonce 0 已经用掉了：第一笔交易（给萨姆 0.005 ETH，哈希 0x9116…e632）。nonce 只增不减，所以从雷米的账户用 CREATE 永远到不了这个地址；下一次部署会落在 nonce 1 的地址上。", "Remi's nonce 0 on Base mainnet is already spent: the first transaction (0.005 ETH to Sam, hash 0x9116…e632). Nonces only go up, so a CREATE from Remi's account can never reach this address on Base; the next deployment lands at the nonce-1 address.")}</div>`
      : sender === "remi" && chain === "base" && n === 1 ? `<p class="demo-meta">${T("这就是主网 HBR 的地址：雷米在 Base 上的部署是雷米在这条链上的第二笔交易（nonce 1），所以 Base 主网上的 HBR 住在这里，而不在 Base Sepolia 那个地址。", "This is mainnet HBR: Remi's deployment on Base is Remi's second transaction on that chain (nonce 1), so HBR on Base mainnet lives here, not at the Base Sepolia address.")}</p>`
      : sender === "remi" && n === 0 && chain === "baseSepolia" ? `<p class="demo-meta">${T("这就是 HBR 在 Base Sepolia 上的地址：雷米在那条链上的第一笔交易就是部署。", "This is HBR's address on Base Sepolia: Remi's first transaction on that chain is the deployment.")}</p>`
      : sender === "remi" && n === 0 ? `<p class="demo-meta">${T("和 HBR 在 Base Sepolia 上的地址一模一样——链 ID 不参与计算。雷米从没在这条链上部署过，所以这里暂时什么也没有。", "The same address as HBR on Base Sepolia — the chain id is not an input. Remi has never deployed on this chain, so nothing lives here yet.")}</p>` : "";
    $(".du-a").innerHTML = `${hexFields([
      { hex: rh.slice(0, 2), label: T("列表前缀 0xd6（22 字节）", "list prefix 0xd6 (22 bytes)"), cls: 5 },
      { hex: rh.slice(2, 4), label: T("字符串前缀 0x94（20 字节）", "string prefix 0x94 (20 bytes)"), cls: 5 },
      { hex: rh.slice(4, 44), label: T("发送方地址", "sender address"), cls: 0 },
      { hex: rh.slice(44), label: n === 0 ? T("nonce 0 = 空字符串 0x80", "nonce 0 = empty string 0x80") : "nonce", cls: 3 },
    ], { wrap: 72 })}
      ${hexFields([{ hex: E.hex(h).slice(0, 24), label: T("keccak256 的前 12 字节（丢弃）", "first 12 bytes of keccak256 (dropped)"), cls: 5 }, { hex: E.hex(h).slice(24), label: T("后 20 字节 = 合约地址", "last 20 bytes = contract address"), cls: 1 }], { wrap: 72 })}
      <div class="kv"><span class="k">${T("发送方", "sender")}</span><span class="v">${esc(name)} <code>${E.short(addr, 4)}</code></span>
      <span class="k">${T("链", "chain")}</span><span class="v">${cname} · chain id ${cid} · <b>${T("不参与计算", "not an input")}</b></span>
      <span class="k">${T("新合约地址", "new contract address")}</span><span class="v hl"><code>${out}</code></span></div>${warn}`;
  };

  const salt = () => E.hex0x(E.keccak256(E.utf8(saltText)));
  const drawB = () => {
    const init = initCode(vals["du-v"]), s = salt(), ih = E.keccakHex(E.unhex(init));
    const addr = E.create2Address(FACTORY, s, init);
    $(".du-b").innerHTML = `${hexFields([
      { hex: "ff", label: "0xff", cls: 5 },
      { hex: FACTORY, label: T("工厂地址（部署方）", "factory (the deployer)"), cls: 0 },
      { hex: s, label: "salt = keccak256(\"" + saltText.slice(0, 16) + "\")", cls: 3 },
      { hex: ih, label: T(`keccak256(初始化代码，${init.length / 2 - 1} 字节)`, `keccak256(init code, ${init.length / 2 - 1} bytes)`), cls: 4 },
    ], { wrap: 72 })}
      <div class="kv"><span class="k">${T("预测地址", "predicted address")}</span><span class="v hl"><code>${addr}</code></span>
      <span class="k">${T("初始化代码", "init code")}</span><span class="v"><code>${E.short(init, 14)}</code></span></div>`;
    if (deployed && (deployed.init !== init || deployed.salt !== s)) { deployed = null; $(".du-run").innerHTML = ""; }
  };

  const deploy = (again) => {
    const init = initCode(vals["du-v"]), s = salt(), predicted = E.create2Address(FACTORY, s, init);
    const accounts = again && deployed ? { [deployed.addr]: { code: RUNTIME, nonce: 1, storage: deployed.storage } } : {};
    const r = runEVM({ code: FACTORY_CODE, address: FACTORY, calldata: s + init.slice(2), accounts });
    const got = r.returnData && r.returnData.length > 2 ? E.toChecksumAddress(r.returnData.slice(-40)) : null;
    const zero = !got || /^0x0+$/.test(got);
    const step = r.trace.find((t) => t.name === "CREATE2");
    let html = "";
    if (!zero) {
      const acc = r.accounts[got];
      deployed = { init, salt: s, addr: got, storage: acc.storage };
      const call = runEVM({ code: acc.code, address: got, storage: acc.storage, calldata: "0x" + E.selector("count()") });
      html = `${stats([
        [T("EVM 实际部署到", "EVM deployed to"), E.short(got, 5), got === predicted ? "pos" : "neg"],
        [T("与预测一致？", "matches prediction?"), got === predicted ? "✓" : "✗", got === predicted ? "pos" : "neg"],
        [T("CREATE2 步骤 Gas", "CREATE2 step gas"), step.gasCost.toLocaleString("en-US")],
        [T("调用 count()", "call count()"), String(call.returnWord), "acc"],
      ])}<p class="demo-meta">${esc(en ? step.note : step.noteZh)}</p>`;
    } else {
      html = `<div class="demo-warn">${T("地址冲突：这个地址上已经有代码了，CREATE2 返回 0，什么也没部署。同一个工厂 + 同一个 salt + 同一份初始化代码，全世界只能部署一次。", "Address collision: code already lives at this address, so CREATE2 returns 0 and nothing is deployed. One factory + one salt + one init code can be deployed exactly once.")}</div><p class="demo-meta">${esc(en ? step.note : step.noteZh)}</p>`;
    }
    $(".du-run").innerHTML = html;
  };

  const drawC = () => {
    const init = initCode(vals["du-v"]), ig = intrinsicGas({ to: null, data: init });
    const run = runEVM({ code: init }), deposit = 200 * RT_LEN;
    const total = ig.total + run.gasUsed + deposit;
    const sz = vals["du-sz"], dep = 200 * sz;
    const now = sz <= 24576, later = sz <= 65536;
    $(".du-c").innerHTML = `${mathLine(String.raw`g_{\text{deploy}} = \underbrace{${ig.base.toLocaleString("en-US").replace(/,/g, "{,}")} + ${ig.create.toLocaleString("en-US").replace(/,/g, "{,}")}}_{\text{tx + CREATE}} + \underbrace{${ig.calldata}}_{\text{calldata}} + \underbrace{${ig.initcode}}_{\text{init words}} + \underbrace{${run.gasUsed.toLocaleString("en-US").replace(/,/g, "{,}")}}_{\text{init run}} + \underbrace{200 \times ${RT_LEN}}_{\text{deposit}} = ${total.toLocaleString("en-US").replace(/,/g, "{,}")}`)}
      <p class="demo-meta">${T("上式是 B 里这个 48 字节计数器的真实部署（作为一笔创建交易）。下面的滑块只看存放费：", "The line above is the real deployment of B's 48-byte counter as a creation transaction. The slider below isolates the code-deposit charge:")}</p>
      ${stats([
        [T("存放费 200 × 字节", "deposit 200 × bytes"), dep.toLocaleString("en-US") + " gas", "acc"],
        [T("今天（上限 24,576）", "today (limit 24,576)"), now ? T("允许", "allowed") : T("超限，部署失败", "too big, deployment fails"), now ? "pos" : "neg"],
        [T("Glamsterdam 之后（64 KiB，未上线）", "after Glamsterdam (64 KiB, not live)"), later ? T("允许", "allowed") : T("超限", "too big"), later ? "pos" : "neg"],
        [T("按 Base 0.006 gwei 计", "at Base's 0.006 gwei"), (dep * 0.006e-9).toFixed(8) + " ETH"],
      ])}`;
  };

  onSeg(root, "du-s", (v) => { sender = v; drawA(); });
  onSeg(root, "du-c", (v) => { chain = v; drawA(); });
  $(".du-salt").addEventListener("input", (e) => { saltText = e.target.value; drawB(); });
  $(".du-go").addEventListener("click", () => deploy(false));
  $(".du-again").addEventListener("click", () => deploy(true));
  bindSliders(root, { "du-n": (v) => String(v), "du-v": (v) => String(v), "du-sz": (v) => (+v).toLocaleString("en-US") + " B" }, (v) => { vals = v; drawA(); drawB(); drawC(); });
}
