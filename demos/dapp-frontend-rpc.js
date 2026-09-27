// dapp-frontend-rpc — what actually crosses the wire between a web page, the wallet (EIP-1193 provider) and an RPC node.
// Requests and responses follow the JSON-RPC 2.0 shapes wallets and nodes use; calldata, return data, the permit signature and
// revert data are computed for real with _eth.js (teaching keys); transaction hashes and block numbers are simulated.
import * as E from "./_eth.js";
import { seg, onSeg, jsonView, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam"), remi = E.cast("remi").address, shop = E.cast("harbor-shop").address;
  const HBR = E.createAddress(remi, 0), ONE = 10n ** 18n;
  const pad = (a) => "0x" + "0".repeat(24) + a.slice(2).toLowerCase();
  const word = (n) => "0x" + BigInt(n).toString(16).padStart(64, "0");
  const fakeHash = (s) => E.keccakHex(E.utf8("simulated:" + s));
  const td = E.permitTypedData({ name: "Harbor", version: "1", chainId: 84532, verifyingContract: HBR, owner: sam.address, spender: shop, value: 1250n * ONE, nonce: 0, deadline: 1790003600 });
  const tdJson = JSON.stringify({ domain: td.domain, types: td.types, primaryType: "Permit", message: { owner: sam.address, spender: shop, value: String(1250n * ONE), nonce: "0", deadline: "1790003600" } });
  const permitSig = E.signTypedData(td, sam.key).sig;
  const revertData = E.encodeCall("ERC20InsufficientBalance(address,uint256,uint256)", [sam.address, 2500n * ONE, 5000n * ONE]);

  const S = {
    connect: {
      who: T("网页 → 钱包", "page → wallet"), viem: "wallet.requestAddresses()",
      steps: [[{ jsonrpc: "2.0", id: 1, method: "eth_requestAccounts", params: [] }, { jsonrpc: "2.0", id: 1, result: [sam.address] }]],
      note: T("钱包弹窗问萨姆：是否把这个地址告诉 harbor.example？这一步不签任何东西，只是分享地址。", "The wallet asks Sam whether to reveal this address to harbor.example. Nothing is signed; only the address is shared."),
    },
    chain: {
      who: T("网页 → 钱包", "page → wallet"), viem: "wallet.switchChain({ id: 84532 }) / addChain(...)",
      steps: [
        [{ jsonrpc: "2.0", id: 2, method: "eth_chainId", params: [] }, { jsonrpc: "2.0", id: 2, result: "0x2105" }],
        [{ jsonrpc: "2.0", id: 3, method: "wallet_switchEthereumChain", params: [{ chainId: "0x14a34" }] }, { jsonrpc: "2.0", id: 3, error: { code: 4902, message: "Unrecognized chain ID \"0x14a34\"." } }],
        [{ jsonrpc: "2.0", id: 4, method: "wallet_addEthereumChain", params: [{ chainId: "0x14a34", chainName: "Base Sepolia", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: ["https://<your Base Sepolia RPC>"] }] }, { jsonrpc: "2.0", id: 4, result: null }],
      ],
      note: T("钱包在 Base 主网（0x2105 = 8453）；商店需要 Base Sepolia（0x14a34 = 84532）。钱包不认识这条链时返回 4902，网页再请求添加它。", "The wallet is on Base mainnet (0x2105 = 8453); the shop needs Base Sepolia (0x14a34 = 84532). An unknown chain returns 4902, and the page then asks to add it."),
    },
    read: {
      who: T("网页 → RPC 节点", "page → RPC node"), viem: "pub.readContract({ functionName: \"balanceOf\", … })",
      steps: [[{ jsonrpc: "2.0", id: 5, method: "eth_call", params: [{ to: HBR, data: E.encodeCall("balanceOf(address)", [sam.address]) }, "latest"] }, { jsonrpc: "2.0", id: 5, result: word(2500n * ONE) }]],
      note: T("读取直接问节点，不经过钱包、不要签名、不花钱。返回的 32 字节是 2.5 × 10^21，即 2,500 HBR。", "Reads go straight to a node: no wallet, no signature, no cost. The 32-byte result is 2.5 × 10^21, i.e. 2,500 HBR."),
    },
    write: {
      who: T("网页 → 钱包 → 网络", "page → wallet → network"), viem: "wallet.writeContract(request)",
      steps: [
        [{ jsonrpc: "2.0", id: 6, method: "eth_sendTransaction", params: [{ from: sam.address, to: HBR, data: E.encodeCall("transfer(address,uint256)", [remi, 100n * ONE]) }] }, { jsonrpc: "2.0", id: 6, result: fakeHash("tx") }],
        [{ jsonrpc: "2.0", id: 7, method: "eth_getTransactionReceipt", params: [fakeHash("tx")] }, { jsonrpc: "2.0", id: 7, result: { status: "0x1", blockNumber: "0x1c9c380", gasUsed: "0x8603", logs: [{ address: HBR, topics: [E.TRANSFER_TOPIC, pad(sam.address), pad(remi)], data: word(100n * ONE) }] } }],
      ],
      note: T("写入交给钱包：钱包显示解码后的调用、估算费用，萨姆确认后由钱包签名并广播。回执里的日志就是 Transfer 事件。（交易哈希、区块号和 gasUsed 为模拟值。）", "Writes go to the wallet: it shows the decoded call and the estimated fee, and signs and broadcasts once Sam confirms. The receipt's log is the Transfer event. (Hash, block number and gasUsed are simulated.)"),
    },
    permit: {
      who: T("网页 → 钱包（只签名）", "page → wallet (signature only)"), viem: "wallet.signTypedData({ domain, types, message, … })",
      steps: [[{ jsonrpc: "2.0", id: 8, method: "eth_signTypedData_v4", params: [sam.address, tdJson] }, { jsonrpc: "2.0", id: 8, result: permitSig }]],
      note: T("没有交易：钱包返回 65 字节签名 (r ‖ s ‖ v)，由萨姆的教学密钥真实算出。网页把它交给商店服务器去提交 permit。", "No transaction: the wallet returns a 65-byte signature (r ‖ s ‖ v), computed for real with Sam's teaching key. The page hands it to the shop's server, which submits the permit."),
    },
    errors: {
      who: T("失败的样子", "What failure looks like"), viem: "err.walk(...) → UserRejectedRequestError / ContractFunctionRevertedError",
      steps: [
        [{ jsonrpc: "2.0", id: 9, method: "eth_sendTransaction", params: [{ from: sam.address, to: HBR, data: "0xa9059cbb…" }] }, { jsonrpc: "2.0", id: 9, error: { code: 4001, message: "User rejected the request." } }],
        [{ jsonrpc: "2.0", id: 10, method: "eth_call", params: [{ from: sam.address, to: HBR, data: E.encodeCall("transfer(address,uint256)", [remi, 5000n * ONE]) }, "latest"] }, { jsonrpc: "2.0", id: 10, error: { code: 3, message: "execution reverted", data: revertData } }],
      ],
      note: T("4001：萨姆点了拒绝，什么都没发生。第二个：模拟时就回滚了，data 是 ERC20InsufficientBalance(萨姆, 2,500 HBR, 5,000 HBR) 的 ABI 编码——前端据此写出人话，而不是弹出一串十六进制。", "4001: Sam pressed reject; nothing happened. The second one reverts during simulation; its data is the ABI encoding of ERC20InsufficientBalance(Sam, 2,500 HBR, 5,000 HBR) — enough for the page to say it in words instead of showing hex."),
    },
  };
  let cur = "connect";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("网页、钱包和节点之间真正传的是什么（JSON-RPC）", "What actually travels between page, wallet and node (JSON-RPC)")}</div>
    <div class="demo-row">${seg("dfr-s", [["connect", T("连接", "connect")], ["chain", T("切换链", "switch chain")], ["read", T("读余额", "read balance")], ["write", T("发交易", "send tx")], ["permit", T("签 permit", "sign permit")], ["errors", T("出错", "errors")]], cur)}</div>
    <div class="dfr-out"></div>
    <p class="demo-tip">${T("逐个点一遍，注意分工：读取直接找节点；连接、交易和签名必须经过钱包，由萨姆确认。网页自己永远拿不到私钥。", "Click through them and notice the split: reads go straight to a node; connecting, transactions and signatures must go through the wallet and Sam's confirmation. The page itself never touches a key.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const s = S[cur];
    $(".dfr-out").innerHTML = `<div class="kv"><span class="k">${T("方向", "Direction")}</span><span class="v">${esc(s.who)}</span></div><div class="kv"><span class="k">viem</span><span class="v"><code>${esc(s.viem)}</code></span></div>`
      + s.steps.map(([req, res], i) => `<div class="demo-label">${T("请求", "Request")} ${i + 1}</div>${jsonView(req, { highlight: ["method"] })}<div class="demo-label">${T("响应", "Response")} ${i + 1}</div>${jsonView(res, { highlight: ["result", "error"] })}`).join("")
      + `<p class="demo-meta">${esc(s.note)}</p>`;
  };
  onSeg(root, "dfr-s", (v) => { cur = v; draw(); });
  draw();
}
