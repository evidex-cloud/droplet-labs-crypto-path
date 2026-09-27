// build-erc20-storage — HBR's storage after each call, read straight out of the course EVM running the lesson's real bytecode.
// Every non-zero slot is labelled by recomputing mappingSlot / nestedMappingSlot for the known actors; every SSTORE of the last
// call is listed with its gas cost (cold/warm, zero→non-zero …) and refund. The constructor really runs (init code). No network.
import * as E from "./_eth.js";
import { runEVM, intrinsicGas, txGasUsed, REMI, SAM, MALLORY } from "./_evm.js";
import { stats, mathLine, esc } from "./_viz.js";

// Init code of the lesson's from-scratch HarborToken, solc 0.8.37, optimizer on (200 runs), evmVersion prague.
const BYTECODE = /*__BYTECODE__*/ {
  "init":"608060405234801561000f575f5ffd5b5060405161075538038061075583398101604081905261002e916100dc565b6001600160a01b0381166100645760405163ec442f0560e01b81526001600160a01b038216600482015260240160405180910390fd5b5f6100716012600a610202565b61007f906305f5e100610210565b60028190556001600160a01b0383165f8181526020818152604080832085905551848152939450919290917fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef910160405180910390a35050610227565b5f602082840312156100ec575f5ffd5b81516001600160a01b0381168114610102575f5ffd5b9392505050565b634e487b7160e01b5f52601160045260245ffd5b6001815b60018411156101585780850481111561013c5761013c610109565b600184161561014a57908102905b60019390931c928002610121565b935093915050565b5f8261016e575060016101fc565b8161017a57505f6101fc565b8160018114610190576002811461019a576101b6565b60019150506101fc565b60ff8411156101ab576101ab610109565b50506001821b6101fc565b5060208310610133831016604e8410600b84101617156101d9575081810a6101fc565b6101e55f19848461011d565b805f19048211156101f8576101f8610109565b0290505b92915050565b5f61010260ff841683610160565b80820281158282048414176101fc576101fc610109565b610521806102345f395ff3fe608060405234801561000f575f5ffd5b5060043610610090575f3560e01c8063313ce56711610063578063313ce5671461011c57806370a082311461013657806395d89b4114610155578063a9059cbb14610177578063dd62ed3e1461018a575f5ffd5b806306fdde0314610094578063095ea7b3146100cf57806318160ddd146100f257806323b872dd14610109575b5f5ffd5b6100b9604051806040016040528060068152602001652430b93137b960d11b81525081565b6040516100c691906103e8565b60405180910390f35b6100e26100dd366004610438565b6101b4565b60405190151581526020016100c6565b6100fb60025481565b6040519081526020016100c6565b6100e2610117366004610460565b61024f565b610124601281565b60405160ff90911681526020016100c6565b6100fb61014436600461049a565b5f6020819052908152604090205481565b6100b96040518060400160405280600381526020016224212960e91b81525081565b6100e2610185366004610438565b6102e9565b6100fb6101983660046104ba565b600160209081525f928352604080842090915290825290205481565b5f6001600160a01b0383166101ec57604051634a1406b160e11b81526001600160a01b03841660048201526024015b60405180910390fd5b335f8181526001602090815260408083206001600160a01b03881680855290835292819020869055518581529192917f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925910160405180910390a350600192915050565b6001600160a01b0383165f9081526001602090815260408083203384529091528120545f1981146102d357828110156102ab57604051637dc7a0d960e11b815233600482015260248101829052604481018490526064016101e3565b6001600160a01b0385165f908152600160209081526040808320338452909152902083820390555b6102de8585856102fe565b506001949350505050565b5f6102f53384846102fe565b50600192915050565b6001600160a01b0382166103305760405163ec442f0560e01b81526001600160a01b03831660048201526024016101e3565b6001600160a01b0383165f90815260208190526040902054818110156103825760405163391434e360e21b81526001600160a01b038516600482015260248101829052604481018390526064016101e3565b6001600160a01b038481165f81815260208181526040808320878703905593871680835291849020805487019055925185815290927fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef910160405180910390a350505050565b602081525f82518060208401528060208501604085015e5f604082850101526040601f19601f83011684010191505092915050565b80356001600160a01b0381168114610433575f5ffd5b919050565b5f5f60408385031215610449575f5ffd5b6104528361041d565b946020939093013593505050565b5f5f5f60608486031215610472575f5ffd5b61047b8461041d565b92506104896020850161041d565b929592945050506040919091013590565b5f602082840312156104aa575f5ffd5b6104b38261041d565b9392505050565b5f5f604083850312156104cb575f5ffd5b6104d48361041d565b91506104e26020840161041d565b9050925092905056fea2646970667358221220c0849f57585d7a5c781cc672821fa6cf17d925b1b97cdceb7669671f774ad96f64736f6c63430008250033"
}/*__END__*/;

const ONE = 10n ** 18n;
const SHOP = E.cast("harbor-shop").address;
const HBR = E.createAddress(REMI, 0);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const ACT = [["Remi", T("雷米", "Remi"), REMI], ["Sam", T("萨姆", "Sam"), SAM], ["Mallory", T("马洛里", "Mallory"), MALLORY], ["shop", T("商店", "shop"), SHOP]];
  const label = {};
  label[E.slotHex(2)] = ["totalSupply", "slot 2"];
  for (const [k, name, a] of ACT) {
    label[E.mappingSlot(a, 0)] = [`balanceOf[${name}]`, String.raw`\text{keccak256}(\text{pad}(\text{${k}}) \,\|\, \text{pad}(0))`];
    for (const [k2, name2, b] of ACT) if (a !== b) label[E.nestedMappingSlot(a, b, 1)] = [`allowance[${name}][${name2}]`, String.raw`\text{keccak256}(\text{pad}(\text{${k2}}) \,\|\, \text{keccak256}(\text{pad}(\text{${k}}) \,\|\, \text{pad}(1)))`];
  }
  let st = {}, runtime = null, last = null, focus = null;

  const STEPS = [
    ["deploy", T("① 部署：constructor(Remi)", "① Deploy: constructor(Remi)")],
    ["gift", T("② 雷米 → 萨姆 2,500 HBR", "② Remi → Sam 2,500 HBR")],
    ["gift2", T("③ 雷米 → 萨姆 再 2,500", "③ Remi → Sam another 2,500")],
    ["approve", T("④ 萨姆授权商店 1,250", "④ Sam approves shop 1,250")],
    ["pull", T("⑤ 商店拉走 1,250", "⑤ Shop pulls 1,250")],
    ["back", T("⑥ 萨姆把剩下的全还给雷米", "⑥ Sam sends the rest back to Remi")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HBR 的存储：每次调用后，插槽里真正写了什么", "HBR's storage: what each call really writes into slots")}</div>
    <div class="demo-btns">${STEPS.map(([k, l]) => `<button type="button" class="demo-btn" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="bes-stats"></div>
    <div class="bes-table"></div>
    <div class="bes-math"></div>
    <div class="demo-label">${T("上一笔调用执行的 SSTORE", "SSTOREs executed by the last call")}</div>
    <div class="bes-writes"></div>
    <p class="demo-tip">${T("按顺序点。注意 ② 和 ③ 是同样的转账，Gas 却差了 17,100：② 要把萨姆的空插槽从 0 写成非 0（20,000），③ 只是改一个非 0 值（2,900）。⑥ 把萨姆的插槽清零，拿回 4,800 的退款。", "Press them in order. ② and ③ are the same transfer, yet ③ is 17,100 gas cheaper: ② turns Sam's empty slot from zero to non-zero (20,000), ③ only changes a non-zero value (2,900). ⑥ clears Sam's slot and earns a 4,800 refund.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const fmt = (w) => { const v = BigInt(w); return v > 10n ** 12n ? E.fromUnits(v, 18).replace(/\B(?=(\d{3})+(?!\d))/g, ",").replace(/(\.\d{4})\d+$/, "$1…") + " HBR" : String(v); };
  const draw = () => {
    const slots = Object.keys(st);
    const rows = slots.map((s) => {
      const lab = label[s] ? label[s][0] : T("未知", "unknown");
      return `<tr${s === focus ? ' class="hl"' : ""}><td><code>${esc(E.short(s, 5))}</code></td><td>${esc(lab)}</td><td style="text-align:right"><code>${esc(fmt(st[s]))}</code></td></tr>`;
    }).join("");
    $(".bes-table").innerHTML = slots.length
      ? `<table><thead><tr><th>${T("插槽", "slot")}</th><th>${T("含义（由地址推算）", "meaning (derived from addresses)")}</th><th style="text-align:right">${T("值", "value")}</th></tr></thead><tbody>${rows}</tbody></table>`
      : `<p class="demo-meta">${T("合约还没部署：存储全空。", "Not deployed yet: storage is empty.")}</p>`;
    const f = focus && label[focus];
    $(".bes-math").innerHTML = f ? mathLine(String.raw`\text{slot}(\text{${f[0].replace(/\[/g, " ").replace(/\]/g, "").replace(/_/g, " ")}}) = ${f[1]}`) : "";
    if (last) {
      $(".bes-stats").innerHTML = stats([
        [T("执行 Gas", "Execution gas"), E.fmtNum(last.exec)],
        [T("整笔交易 Gas", "Whole-transaction gas"), E.fmtNum(last.total), "acc"],
        [T("退款", "Refund"), E.fmtNum(last.refund), last.refund ? "pos" : ""],
        [T("非零插槽数", "Non-zero slots"), String(slots.length)],
      ]);
      $(".bes-writes").innerHTML = last.writes.length ? `<table><thead><tr><th>${T("插槽", "slot")}</th><th>${T("之前 → 之后", "before → after")}</th><th style="text-align:right">Gas</th><th style="text-align:right">${T("退款", "refund")}</th></tr></thead><tbody>${last.writes.map((w) => `<tr><td>${esc(label[w.slot] ? label[w.slot][0] : E.short(w.slot, 4))}</td><td><code>${esc(fmt(w.before))} → ${esc(fmt(w.after))}</code></td><td style="text-align:right">${E.fmtNum(w.gasCost)}${w.cold ? " (" + T("冷", "cold") + ")" : ""}</td><td style="text-align:right">${E.fmtNum(w.refund)}</td></tr>`).join("")}</tbody></table>` : `<p class="demo-meta">${T("这笔调用没有写存储。", "This call wrote no storage.")}</p>`;
    }
  };

  const exec = (k) => {
    if (!BYTECODE) return;
    if (k === "deploy" || !runtime) {
      const data = "0x" + BYTECODE.init + E.hex(E.abiEncode(["address"], [REMI]));
      const d = runEVM({ code: data, caller: REMI, address: HBR }, { trace: false });
      runtime = d.returnData; st = d.storage;
      const ig = intrinsicGas({ to: null, data });
      const dep = 200 * ((runtime.length - 2) / 2);
      last = { exec: d.gasUsed + dep, total: ig.total + d.gasUsed + dep, refund: 0, writes: d.storageWrites };
      focus = E.mappingSlot(REMI, 0);
      if (k === "deploy") { draw(); return; }
    }
    const calls = {
      gift: [REMI, "transfer(address,uint256)", [SAM, 2500n * ONE], E.mappingSlot(SAM, 0)],
      gift2: [REMI, "transfer(address,uint256)", [SAM, 2500n * ONE], E.mappingSlot(SAM, 0)],
      approve: [SAM, "approve(address,uint256)", [SHOP, 1250n * ONE], E.nestedMappingSlot(SAM, SHOP, 1)],
      pull: [SHOP, "transferFrom(address,address,uint256)", [SAM, SHOP, 1250n * ONE], E.mappingSlot(SHOP, 0)],
      back: [SAM, "transfer(address,uint256)", [REMI, 0n], E.mappingSlot(SAM, 0)],
    };
    let [from, sig, args, f] = calls[k];
    if (k === "back") args = [REMI, BigInt(st[E.mappingSlot(SAM, 0)] || 0)];
    const data = E.encodeCall(sig, args);
    const r = runEVM({ code: runtime, calldata: data, caller: from, address: HBR, storage: st }, { trace: false });
    const ig = intrinsicGas({ to: HBR, data });
    const t = txGasUsed({ intrinsic: ig, executionGas: r.gasUsed, refund: r.refund });
    if (r.success) st = r.storage;
    last = { exec: r.gasUsed, total: t.gasUsed, refund: t.refundApplied, writes: r.success ? r.storageWrites : [] };
    focus = f;
    draw();
  };
  root.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => exec(b.dataset.k)));
  exec("deploy");
}
