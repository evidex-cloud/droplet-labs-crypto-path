// deploy-token — a deployment dry run for HBR v2. Addresses are computed for real (CREATE = keccak256(rlp(sender, nonce));
// CREATE2 = keccak256(0xff ‖ factory ‖ salt ‖ keccak256(init code))). Gas numbers were measured by running HBR v2's compiled init
// code (solc 0.8.37, optimizer 200 runs, file src/HarborToken.sol, constructor args (Remi, Remi) on testnet, (Safe, Remi) on mainnet — both measure the same gas) in the course EVM. Prices are the
// dated levels from the fact sheets. No network: nothing is broadcast.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, jsonView, hexFields, esc } from "./_viz.js";

const FACTORY = "0x4e59b44847b379578588920cA78FbF26c0B4956C"; // the widely deployed deterministic-deployment factory
// keccak256(init code ‖ abi.encode(admin, holder)). CREATE2 needs identical args on every chain, so the route assumes the
// mainnet args (admin = Harbor Safe, holder = Remi) everywhere. With the testnet's (Remi, Remi) the hash would be 0xe87d8d14…ce2ec.
const INIT_HASH = "0xec381e7f1fe16277b07fcd9bf0fc4781551bfac94d2ab239255fa73910e54172";
const G = { base: 21000, create: 32000, calldata: 185516, initWords: 744, init: 169982, deposit: 1726400 }; // measured, see header
const INIT_BYTES = 11888, RUNTIME_BYTES = 8632;
const THANK_YOU = "0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632";
const ETH_USD = 2700; // illustrative

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi").address, fresh = E.cast("harbor-deployer").address, safe = E.cast("harbor-safe").address;
  let chain = "sepolia", route = "remi", nonce = 0, vals = {}, preset = 0.006; // exact preset price until the slider moves away
  const priceOf = (v) => (preset != null && Math.abs(Math.log10(preset) - v) < 0.006 ? preset : 10 ** v);
  const total = Object.values(G).reduce((a, b) => a + b, 0);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("部署演练：HBR v2 会落在哪个地址、花多少钱", "Deployment dry run: where HBR v2 lands and what it costs")}</div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("链", "Chain")}</div>${seg("dt-chain", [["sepolia", "Base Sepolia · 84532"], ["base", "Base · 8453"]], chain)}</div>
      <div><div class="demo-label">${T("部署方式", "Route")}</div>${seg("dt-route", [["remi", T("雷米的账户（CREATE）", "Remi's account (CREATE)")], ["fresh", T("全新部署者（CREATE）", "fresh deployer (CREATE)")], ["c2", T("CREATE2 工厂", "CREATE2 factory")]], route)}</div>
    </div>
    <div class="demo-grid">
      ${slider("dt-nonce", T("部署那一刻的 nonce", "Nonce at deployment"), 0, 5, 1, 0)}
      <div class="demo-field"><label class="demo-label" for="dt-salt">${T("CREATE2 盐（文本，取 keccak256）", "CREATE2 salt (text, keccak256)")}</label><input class="demo-inp" id="dt-salt" value="harbor-v1" autocomplete="off"></div>
    </div>
    <div class="dt-addr"></div>
    <div class="demo-label">${T("Gas 价格", "Gas price")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-p="0.006">Base · 0.006 gwei</button>
      <button type="button" class="demo-btn" data-p="0.074">${T("L1 平静期 · 0.074 gwei", "L1 quiet · 0.074 gwei")}</button>
      <button type="button" class="demo-btn" data-p="50">${T("L1 2021 高峰 · 50 gwei", "L1 2021 peak · 50 gwei")}</button>
    </div>
    ${slider("dt-p", T("Gas 价格（gwei，对数刻度）", "Gas price (gwei, log scale)"), -3, 2, 0.01, Math.log10(0.006))}
    <div class="dt-gas"></div>
    <div class="dt-math"></div>
    <div class="demo-label">${T("验证用的输入（标准 JSON，节选）", "Verification input (standard JSON, abridged)")}</div>
    <div class="dt-json"></div>
    <p class="demo-tip">${T("试试：在 Base 主网上选“雷米的账户”并把 nonce 拖回 0——那个 nonce 已经被感谢转账用掉，这个地址永远不会有代码。再换成“全新部署者”或“CREATE2 工厂”：两条链上的地址变得一样。然后点三个 Gas 价格：同一份字节码，成本差了几千倍。", "Try it: on Base mainnet pick Remi's account and drag the nonce back to 0 — that nonce was spent by the thank-you transfer, so that address can never hold code. Switch to the fresh deployer or the CREATE2 factory: the address becomes the same on both chains. Then press the three gas prices: the same bytecode, thousands of times apart in cost.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const create2 = (saltText) => {
    const salt = E.keccak256(saltText);
    const h = E.keccak256(E.concat(Uint8Array.of(0xff), E.unhex(FACTORY), salt, E.unhex(INIT_HASH)));
    return { addr: E.toChecksumAddress(E.hex(h.slice(12))), salt: E.hex0x(salt) };
  };

  const drawAddr = () => {
    const saltText = $("#dt-salt").value || "";
    let addr, how, note = "", cls = "ok";
    if (route === "c2") {
      const c = create2(saltText); addr = c.addr;
      how = String.raw`\text{keccak256}(\texttt{0xff} \,\|\, \text{factory} \,\|\, \text{salt} \,\|\, \text{keccak256}(\text{init}))[12{:}32]`;
      note = T(`盐 = keccak256("${esc(saltText)}") = ${E.short(c.salt, 4)}。假定两条链的构造参数都是（多签, 雷米）。两条链上一样——前提是工厂存在，并且初始化代码逐字节相同（同样的源码、编译器设置和构造参数）。`, `salt = keccak256("${esc(saltText)}") = ${E.short(c.salt, 4)}. Assumes constructor args (Safe, Remi) on both chains. Identical on both chains — provided the factory exists there and the init code is byte-for-byte the same (same source, compiler settings and constructor arguments).`);
    } else {
      const sender = route === "remi" ? remi : fresh;
      addr = E.createAddress(sender, nonce);
      how = String.raw`\text{keccak256}(\text{rlp}([\text{${route === "remi" ? "Remi" : "deployer"}}, ${nonce}]))[12{:}32]`;
      if (route === "remi" && chain === "base" && nonce === 0) { cls = "bad"; note = T(`雷米在 Base 主网上的 nonce 0 已经被 0.005 ETH 的感谢转账（${E.short(THANK_YOU, 4)}）用掉了。这个地址在 Base 上永远不会有代码。`, `Remi's nonce 0 on Base mainnet was spent by the 0.005 ETH thank-you (${E.short(THANK_YOU, 4)}). This address can never hold code on Base.`); }
      else if (route === "remi" && chain === "base" && nonce === 1) note = T("雷米在 Base 上的第二笔交易：这就是主网 HBR 的地址。构造参数 admin = Harbor 多签，所以不需要交接交易，nonce 2 留给 HarborBoats。", "Remi's second transaction on Base: this is mainnet HBR's address. The constructor's admin is Harbor's Safe, so no handover transaction follows and nonce 2 stays free for HarborBoats.");
      else if (route === "remi" && chain === "base" && nonce === 2) { cls = "warn"; note = T("nonce 2 在主网上留给 HarborBoats（下一阶段）。", "On mainnet nonce 2 is reserved for HarborBoats (next stage)."); }
      else if (route === "remi" && chain === "sepolia" && nonce === 0) note = T("雷米在 Base Sepolia 上的第一笔交易：这就是测试网 HBR 的地址。构造参数 admin = 雷米，之后在 nonce 1、2 演练交接。", "Remi's first transaction on Base Sepolia: this is testnet HBR's address. The constructor's admin is Remi, and nonces 1 and 2 rehearse the handover.");
      else if (route === "fresh") note = T("一个只用来部署的全新账户，在每条链上都从 nonce 0 开始，所以两条链上的地址一致。教学密钥，公开可见，切勿存入资金。", "A fresh key used only for deployments starts at nonce 0 on every chain, so the address matches across chains. Teaching key — public, never fund it.");
      else { cls = "warn"; note = T("这个 nonce 之前还有别的交易；只要少发或多发一笔，地址就会变。", "Other transactions come first at this nonce; one transaction more or less and the address changes."); }
    }
    $(".dt-addr").innerHTML = `<div class="kv"><span class="k">${T("预测地址", "Predicted address")}</span><span class="v hl"><code style="word-break:break-all">${addr}</code></span></div>`
      + mathLine(how) + `<div class="demo-log ${cls}">${note}</div>`;
    const admin = route === "c2" || chain === "base" ? safe : remi; // mainnet (and the CREATE2 route): admin = Safe
    const args = E.hex(E.abiEncode(["address", "address"], [admin, remi]));
    $(".dt-json").innerHTML = jsonView({
      compilerVersion: "v0.8.37+commit.f401782d",
      contractName: "src/HarborToken.sol:HarborToken",
      address: addr,
      chainId: chain === "sepolia" ? 84532 : 8453,
      constructorArguments: "0x" + args,
      standardJsonInput: {
        language: "Solidity",
        sources: { "src/HarborToken.sol": { content: "// SPDX-License-Identifier: MIT …" }, "@openzeppelin/contracts/token/ERC20/ERC20.sol": { content: "…" }, "…": T("另外 31 个 OpenZeppelin 文件，共 33 个", "31 more OpenZeppelin files, 33 in all") },
        settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "prague", remappings: ["@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/"] },
      },
    }, { highlight: ["compilerVersion", "constructorArguments", "optimizer", "evmVersion"] })
      + `<div class="demo-label">${T("运行时代码的最后 53 字节：元数据指针（CBOR）", "The last 53 bytes of the runtime code: the metadata pointer (CBOR)")}</div>`
      + hexFields([
        { hex: "a264697066735822", label: T("映射头 + “ipfs” + 34 字节", "map header + “ipfs” + 34 bytes"), cls: 5 },
        { hex: "12208fd6f56d3c755b89eb3154fc712062b8c4e5b8afab9529e20232751c53c476c9", label: T("元数据 JSON 的 IPFS 哈希", "IPFS hash of the metadata JSON"), cls: 0 },
        { hex: "64736f6c6343", label: "“solc” + 3 bytes", cls: 5 },
        { hex: "000825", label: "0.8.37", cls: 3 },
        { hex: "0033", label: T("长度 51", "length 51"), cls: 4 },
      ], { wrap: 72 });
  };

  const drawGas = () => {
    const p = priceOf(vals["dt-p"]); // gwei
    const gwei = total * p, eth = gwei * 1e-9;
    $(".dt-gas").innerHTML = stats([
      [T("总 Gas", "Total gas"), E.fmtNum(total), "acc"],
      [T("其中代码存储费", "of which code deposit"), `${E.fmtNum(G.deposit)} (${(G.deposit / total * 100).toFixed(1)}%)`],
      [T("成本（ETH）", "Cost (ETH)"), eth < 0.001 ? eth.toPrecision(3) : eth.toFixed(4)],
      [T("约合美元（示意 $2,700/ETH）", "≈ USD (illustrative $2,700/ETH)"), E.fmtUsd(eth * ETH_USD, eth * ETH_USD < 1 ? 3 : 2)],
    ]) + `<table><tbody>
      <tr><td>${T("交易基础费", "transaction base")}</td><td style="text-align:right">${E.fmtNum(G.base)}</td></tr>
      <tr><td>${T("创建附加费", "creation surcharge")}</td><td style="text-align:right">${E.fmtNum(G.create)}</td></tr>
      <tr><td>${T(`初始化代码作为 calldata（${E.fmtNum(INIT_BYTES)} 字节）`, `init code as calldata (${E.fmtNum(INIT_BYTES)} bytes)`)}</td><td style="text-align:right">${E.fmtNum(G.calldata)}</td></tr>
      <tr><td>${T("EIP-3860 按字计费", "EIP-3860 per-word charge")}</td><td style="text-align:right">${E.fmtNum(G.initWords)}</td></tr>
      <tr><td>${T("运行 constructor", "running the constructor")}</td><td style="text-align:right">${E.fmtNum(G.init)}</td></tr>
      <tr class="hl"><td>${T(`存下 ${E.fmtNum(RUNTIME_BYTES)} 字节运行时代码 × 200`, `storing ${E.fmtNum(RUNTIME_BYTES)} runtime bytes × 200`)}</td><td style="text-align:right">${E.fmtNum(G.deposit)}</td></tr>
    </tbody></table>`;
    $(".dt-math").innerHTML = mathLine(String.raw`\text{cost} = g \times p = ${E.fmtNum(total).replace(/,/g, "{,}")} \times ${+p.toPrecision(3)} \text{ gwei} = ${eth < 0.001 ? E.fmtNum(gwei, 1).replace(/,/g, "{,}") + String.raw`\text{ gwei}` : eth.toFixed(4) + String.raw`\text{ ETH}`}`);
  };

  const rerun = bindSliders(root, { "dt-nonce": (v) => String(v), "dt-p": (v) => (+priceOf(v).toPrecision(3)) + " gwei" }, (v) => { vals = v; nonce = v["dt-nonce"]; drawAddr(); drawGas(); });
  const resetNonce = () => { $("#dt-nonce").value = chain === "base" && route === "remi" ? 1 : 0; rerun(); };
  onSeg(root, "dt-chain", (v) => { chain = v; resetNonce(); });
  onSeg(root, "dt-route", (v) => { route = v; resetNonce(); });
  $("#dt-salt").addEventListener("input", drawAddr);
  root.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { preset = +b.dataset.p; $("#dt-p").value = Math.log10(preset); rerun(); }));
}
