// account-abstraction-flow — step through one ERC-4337 user operation (a new player buys a pass, sponsored by Harbor's
// paymaster) and build its gas bill from the protocol's gas table (_evm.GAS) and a real ABI encoding of the packed
// operation (_eth.abiEncode → calldata gas). The network flow is simulated; the totals are estimates, labelled as such.
import * as E from "./_eth.js";
import { GAS, intrinsicGas } from "./_evm.js";
import { seqDiagram, stepper, bindStepper, jsonView, stats, meters, mathLine, seg, onSeg, slider, bindSliders } from "./_viz.js";

const ENTRYPOINT = "0x433709009B8330FDa32311DF1C2AFA402eD8D009"; // EntryPoint v0.9 (Nov 2025)
const OP_T = "(address,uint256,bytes,bytes,bytes32,uint256,bytes32,bytes,bytes)";
const u128pair = (a, b) => "0x" + BigInt(a).toString(16).padStart(32, "0") + BigInt(b).toString(16).padStart(32, "0");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const dep = E.cast("harbor-deployer").address;
  const FACTORY = E.createAddress(dep, 5), PAYMASTER = E.createAddress(dep, 6), SHOP = E.createAddress(dep, 4);
  const SENDER = E.cast("sam-smart-account").address, BUNDLER = E.cast("bundler").address;
  let first = "yes", sig = "p256l2", pm = "yes", vals = {}, step = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一个 ERC-4337 用户操作，逐步看它的流程和 Gas 账单（流程为模拟，无网络）", "One ERC-4337 user operation, step by step — and its gas bill (flow simulated, no network)")}</div>
    <div class="demo-grid">
      <div><span class="demo-label">${T("第一次使用（要部署账户）？", "First use (account must be deployed)?")}</span>${seg("af-f", [["yes", T("是", "yes")], ["no", T("否", "no")]], first)}</div>
      <div><span class="demo-label">${T("签名方式", "Signature")}</span>${seg("af-s", [["p256l2", T("通行密钥 P-256（L2，3,450）", "passkey P-256 (L2, 3,450)")], ["p256l1", T("通行密钥 P-256（L1，6,900）", "passkey P-256 (L1, 6,900)")], ["ecdsa", "ECDSA (3,000)"]], sig)}</div>
      <div><span class="demo-label">${T("谁付 Gas", "Who pays gas")}</span>${seg("af-p", [["yes", T("Harbor 的代付方", "Harbor's paymaster")], ["no", T("账户自己", "the account itself")]], pm)}</div>
      ${slider("af-n", T("一个打包交易里的操作数 N", "Operations per bundle N"), 1, 20, 1, 1)}
    </div>
    ${slider("af-x", T("游戏动作本身的执行 Gas", "Execution gas of the game action itself"), 20000, 200000, 5000, 50000)}
    <div class="af-seq"></div>
    ${stepper("af-st", 8, lang)}
    <div class="demo-block af-panel"></div>
    <div class="af-bill"></div>
    <p class="demo-tip">${T("看什么：打包交易的 21,000 基础费和给打包者的付款由 N 个操作分摊——把 N 从 1 拉到 10，额外开销会降到一半以下；而第一次使用要额外部署账户，是最贵的一步。各项数字取自协议的 Gas 表，EntryPoint 自身的代码还会多花一些，所以总数是估算。", "What to notice: the bundle's 21,000 base cost and the bundler's payout are shared by N operations — drag N from 1 to 10 and the overhead falls by more than half; the first use, which deploys the account, is the expensive step. Each piece comes from the protocol's gas table; the EntryPoint's own code adds a little more, so treat totals as estimates.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const actors = [
    { id: "p", label: T("玩家", "Player"), sub: T("通行密钥", "passkey"), cls: "hl" },
    { id: "b", label: T("打包者", "Bundler"), sub: "EOA" },
    { id: "e", label: "EntryPoint", sub: "v0.9", cls: "box2" },
    { id: "a", label: T("智能账户", "Smart account"), sub: T("萨姆的", "Sam's"), cls: "ok" },
    { id: "m", label: T("代付方", "Paymaster"), sub: T("Harbor", "Harbor"), cls: "btc" },
  ];
  const msgs = () => [
    { from: "p", to: "p", self: true, label: T("组装 UserOperation，签 userOpHash", "build UserOperation, sign userOpHash"), cls: "hl" },
    { from: "p", to: "b", label: "eth_sendUserOperation" },
    { from: "b", to: "e", label: `handleOps([${vals["af-n"]} ops], beneficiary)` },
    { from: "e", to: "a", label: first === "yes" ? T("initCode → 工厂 CREATE2 部署账户", "initCode → factory CREATE2 deploys") : T("账户已存在，跳过部署", "account exists, no deploy"), dashed: first !== "yes" },
    { from: "e", to: "a", label: "validateUserOp → 0 (ok)", cls: "ok" },
    { from: "e", to: "m", label: pm === "yes" ? "validatePaymasterUserOp" : T("无代付方：从账户存款扣", "no paymaster: account deposit"), dashed: pm !== "yes" },
    { from: "e", to: "a", label: "execute → HarborShop.buyPass()" },
    { from: "e", to: "b", label: T("付给打包者 + UserOperationEvent", "pay bundler + UserOperationEvent"), cls: "ok" },
  ];

  const build = () => {
    const firstUse = first === "yes", sponsored = pm === "yes";
    const qx = E.keccakHex(E.utf8("crypto-path:sam-passkey:x")), qy = E.keccakHex(E.utf8("crypto-path:sam-passkey:y"));
    const initCode = firstUse ? FACTORY + E.encodeCall("createAccount(bytes32,bytes32,uint256)", [qx, qy, 0n]).slice(2) : "0x";
    const callData = E.encodeCall("execute(address,uint256,bytes)", [SHOP, 0n, "0x" + E.selector("buyPass()")]);
    const pmData = sponsored ? PAYMASTER + BigInt(60000).toString(16).padStart(32, "0") + BigInt(40000).toString(16).padStart(32, "0") + "00".repeat(12) + "11".repeat(65) : "0x";
    const signature = "0x" + "22".repeat(sig === "ecdsa" ? 65 : 64);
    const op = [SENDER, firstUse ? 0n : 5n, initCode, callData, u128pair(150000, 100000), 50000n, u128pair(1000000, 12000000), pmData, signature];
    const data = "0x" + E.selector(`handleOps(${OP_T}[],address)`) + E.hex(E.abiEncode([OP_T + "[]", "address"], [[op], BUNDLER]));
    const ig = intrinsicGas({ to: ENTRYPOINT, data });
    const N = vals["af-n"], exec = vals["af-x"];
    const sigGas = sig === "ecdsa" ? 3000 : sig === "p256l1" ? 6900 : 3450;
    const pieces = [
      [T("基础费 21,000 ÷ N", "base 21,000 ÷ N"), Math.round(GAS.TX / N), 5],
      [T("该操作的 calldata", "this op's calldata"), ig.calldata, 4],
      [T("部署账户（CREATE2 + 45 字节克隆 + 存通行密钥）", "deploy account (CREATE2 + 45-byte clone + store passkey)"), firstUse ? GAS.CREATE + 45 * GAS.CODE_DEPOSIT + 2 * (GAS.SSTORE_SET + GAS.COLD_SLOAD) : 0, 2],
      [T("验证：读公钥 + 验签", "verify: read the key + check signature"), (sig === "ecdsa" ? 1 : 2) * GAS.COLD_SLOAD + sigGas, 0],
      [T("EntryPoint：访问账户 + nonce + 事件", "EntryPoint: touch account + nonce + event"), GAS.COLD_ACCOUNT + (firstUse ? GAS.SSTORE_SET + GAS.COLD_SLOAD : GAS.SSTORE_RESET + GAS.COLD_SLOAD) + (GAS.LOG + 4 * GAS.LOG_TOPIC + 8 * 128), 1],
      [sponsored ? T("代付方：访问 + 扣存款 + 验签", "paymaster: touch + debit deposit + check signature") : T("账户自付：向 EntryPoint 转预付款", "self-paid: account sends a prefund to the EntryPoint"), sponsored ? GAS.COLD_ACCOUNT + GAS.SSTORE_RESET + GAS.COLD_SLOAD + 3000 : GAS.CALL_VALUE, 3],
      [T("执行游戏动作", "execute the game action"), exec, 0],
      [T("付给打包者 ÷ N", "pay the bundler ÷ N"), Math.round(GAS.CALL_VALUE / N), 5],
    ];
    const eoaData = intrinsicGas({ to: SHOP, data: "0x" + E.selector("buyPass()") });
    const eoa = eoaData.total + exec;
    return { op, data, ig, pieces, eoa, eoaData, N, exec, sponsored, firstUse };
  };

  const STEP_PIECES = [[1], [], [0, 7], [2], [3, 4], [5], [6], [7]];
  const panel = (i, b) => {
    const texts = [
      T("玩家的钱包（手机上的通行密钥）组装一个 PackedUserOperation，并对 userOpHash 签名——自 EntryPoint v0.8 起，这是一个 EIP-712 哈希。玩家没有 ETH，也不需要。", "The player's wallet (a passkey on the phone) builds a PackedUserOperation and signs userOpHash — since EntryPoint v0.8 an EIP-712 hash. The player holds no ETH and needs none."),
      T("操作不进普通内存池，而是发给打包者（bundler）的专用内存池。打包者先模拟：验证阶段只能碰 ERC-7562 允许的状态，否则拒收——它要自己垫付 Gas，必须确信不会亏。", "The op does not go to the normal mempool but to a bundler's alternative mempool. The bundler simulates it first: validation may only touch the state ERC-7562 allows, or the op is refused — the bundler fronts the gas and must be sure it will be repaid."),
      T("打包者把 N 个操作装进一笔普通交易，调用 EntryPoint 的 handleOps。21,000 的基础费和给打包者的付款由 N 个操作分摊。", "The bundler packs N operations into one ordinary transaction calling the EntryPoint's handleOps. The 21,000 base cost and the payout to the bundler are shared by N operations."),
      T("第一次使用：initCode 里写着工厂地址和参数，EntryPoint 调用工厂，用 CREATE2 把账户部署到早已公开的反事实地址。之后的操作跳过这一步。", "First use: initCode names the factory and its arguments; the EntryPoint calls the factory, which deploys the account with CREATE2 at its long-known counterfactual address. Later operations skip this step."),
      T("验证循环：EntryPoint 调用 validateUserOp。账户读出通行密钥公钥，用 P-256 预编译（地址 0x100）验签，返回 0 表示有效；同时 EntryPoint 更新账户的 nonce。", "Validation loop: the EntryPoint calls validateUserOp. The account reads its passkey public key and checks the signature with the P-256 precompile at 0x100; returning 0 means valid. The EntryPoint also updates the account's nonce."),
      T("代付方（paymaster）确认愿意付钱——比如核对 Harbor 服务器的签名和每位玩家的额度——EntryPoint 从它的存款里预留 Gas。", "The paymaster confirms it will pay — for example by checking a signature from Harbor's server and the player's quota — and the EntryPoint reserves gas from its deposit."),
      T("执行循环：EntryPoint 调用账户的 execute，账户再调用 HarborShop.buyPass()。这一步和一笔普通交易执行的代码完全一样。", "Execution loop: the EntryPoint calls the account's execute, which calls HarborShop.buyPass(). This is exactly the code a plain transaction would run."),
      T("结算：EntryPoint 按实际用量从代付方存款里扣费、付给打包者指定的 beneficiary，并发出 UserOperationEvent，浏览器靠它显示“到底是谁在操作”。", "Settlement: the EntryPoint charges the paymaster's deposit for the gas actually used, pays the bundler's beneficiary, and emits a UserOperationEvent — how explorers show who really acted."),
    ];
    let extra = "";
    if (i === 0) {
      const [sender, nonce, initCode, callData, agl, pvg, fees, pmd, sg] = b.op;
      extra = jsonView({ sender, nonce: Number(nonce), initCode: initCode === "0x" ? "0x" : E.short(initCode, 12), callData: E.short(callData, 12), accountGasLimits: agl, preVerificationGas: Number(pvg), gasFees: fees, paymasterAndData: pmd === "0x" ? "0x" : E.short(pmd, 12), signature: E.short(sg, 8) }, { highlight: ["initCode", "paymasterAndData", "signature"] });
    }
    if (i === 2) extra = stats([[T("handleOps calldata", "handleOps calldata"), `${b.data.length / 2 - 1} B`], [T("零 / 非零字节", "zero / non-zero bytes"), `${b.ig.zeroBytes} / ${b.ig.nonzeroBytes}`], [T("calldata Gas", "calldata gas"), b.ig.calldata.toLocaleString("en-US"), "acc"]]);
    return `<p>${texts[i]}</p>${extra}`;
  };

  const draw = () => {
    const b = build();
    $(".af-seq").innerHTML = seqDiagram({ actors, msgs: msgs(), active: step, gap: 36 });
    $(".af-panel").innerHTML = panel(step, b);
    const shown = new Set(STEP_PIECES.slice(0, step + 1).flat());
    const max = Math.max(...b.pieces.map((p) => p[1]), 1);
    const upTo = b.pieces.filter((_, k) => shown.has(k)).reduce((s, p) => s + p[1], 0);
    const total = b.pieces.reduce((s, p) => s + p[1], 0);
    $(".af-bill").innerHTML = `${meters(b.pieces.map(([l, v, c], k) => [l, shown.has(k) ? v : 0, max, c, shown.has(k) ? v.toLocaleString("en-US") : "·"]))}
      ${stats([[T("到这一步累计", "so far"), upTo.toLocaleString("en-US")], [T("这个操作合计（估算）", "this op in total (estimate)"), total.toLocaleString("en-US"), "acc"], [T("同样动作的普通交易", "same action as a plain tx"), b.eoa.toLocaleString("en-US")], [T("额外开销 Δ", "overhead Δ"), (total - b.eoa > 0 ? "+" : "") + (total - b.eoa).toLocaleString("en-US"), total > b.eoa ? "neg" : "pos"]])}
      ${mathLine(String.raw`g_{\text{op}} \approx \frac{21{,}000}{${b.N}} + g_{\text{data}} + g_{\text{verify}} + g_{\text{EP}} + g_{\text{pm}} + g_{\text{exec}} \approx ${total.toLocaleString("en-US").replace(/,/g, "{,}")} \quad\text{vs}\quad g_{\text{EOA}} = ${b.eoa.toLocaleString("en-US").replace(/,/g, "{,}")}`)}`;
  };
  const go = bindStepper(root, "af-st", 8, (i) => { step = i; if (vals["af-n"]) draw(); });
  onSeg(root, "af-f", (v) => { first = v; draw(); });
  onSeg(root, "af-s", (v) => { sig = v; draw(); });
  onSeg(root, "af-p", (v) => { pm = v; draw(); });
  bindSliders(root, { "af-n": (v) => String(v), "af-x": (v) => (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
  go(0);
}
