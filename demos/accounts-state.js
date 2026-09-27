// accounts-state — a tiny world state you can push transactions through.
// Real: signatures (Remi's and Sam's teaching keys), tx hashes, CREATE addresses, code hashes, EVM execution of the
// mini-token and counter programs (_evm.runEVM), storage slots (mappingSlot). Simplified: the "state root" is a flat
// keccak256 over the RLP-encoded account list, not a Merkle-Patricia trie. No network.
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { seg, onSeg, stats, mathLine, logLine, esc } from "./_viz.js";

const GWEI = 1000000000n;
const BASE_FEE = 5000000n;      // 0.005 gwei (illustrative Base level, Sept 2026)
const TIP = 1000000n;           // 0.001 gwei (Remi's standard tip)
const MAX_FEE = 12000000n;      // 0.012 gwei
const EMPTY_CODE = E.keccakHex(new Uint8Array(0));
const EMPTY_TRIE = E.keccakHex(Uint8Array.of(0x80));
const USDC_UNITS = 1000000n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam");
  const usdcAddr = E.USDC.base;
  const runtime = V.PROGRAMS.counter.code;
  const rtLen = (runtime.length - 2) / 2;
  const initcode = V.assemble(`PUSH1 ${rtLen} PUSH1 10 PUSH0 CODECOPY PUSH1 ${rtLen} PUSH0 RETURN`) + runtime.slice(2);

  let S, burned, sink, applied, lastRaw, changed;
  const fresh = () => {
    const st = {}; st[E.mappingSlot(sam.address, 0)] = E.slotHex(100n * USDC_UNITS);
    S = {
      [remi.address]: { label: T("雷米", "Remi"), nonce: 0n, balance: 20000000000000000n, code: "0x", storage: {} },
      [sam.address]: { label: T("萨姆", "Sam"), nonce: 0n, balance: 10000000000000000n, code: "0x", storage: {} },
      [usdcAddr]: { label: T("USDC（教学模型）", "USDC (teaching model)"), nonce: 1n, balance: 0n, code: V.PROGRAMS.miniToken.code, storage: st },
    };
    burned = 0n; sink = 0n; applied = 0; lastRaw = null; changed = new Set();
  };
  let feeMode = "l1";

  const storageRoot = (acc) => {
    const ks = Object.keys(acc.storage).filter((k) => BigInt(acc.storage[k]) !== 0n).sort();
    if (!ks.length) return EMPTY_TRIE;
    return E.keccakHex(E.rlpEncode(ks.map((k) => [E.unhex(k), BigInt(acc.storage[k])])));
  };
  const codeHash = (acc) => (acc.code === "0x" ? EMPTY_CODE : E.keccakHex(E.unhex(acc.code)));
  const accountRlp = (acc) => E.rlpEncode([acc.nonce, acc.balance, E.unhex(storageRoot(acc)), E.unhex(codeHash(acc))]);
  const stateRoot = () => E.keccakHex(E.rlpEncode(Object.keys(S).sort().map((a) => [E.unhex(a), accountRlp(S[a])])));
  const totalEth = () => Object.values(S).reduce((a, x) => a + x.balance, 0n) + burned + sink;
  const eth = (w) => E.formatEther(w);

  // the four Harbor transactions (in order); each builds a tx object from the current state
  const steps = [
    { id: "t1", zh: "① 萨姆 → USDC.transfer(雷米, 25 USDC)", en: "① Sam → USDC.transfer(Remi, 25 USDC)", who: sam,
      build: () => ({ to: usdcAddr, value: 0n, data: E.encodeCall("transfer(address,uint256)", [remi.address, 25n * USDC_UNITS]), gasLimit: 60000 }) },
    { id: "t2", zh: "② 雷米 → 萨姆：0.005 ETH（答谢）", en: "② Remi → Sam: 0.005 ETH (thank-you)", who: remi,
      build: () => ({ to: sam.address, value: 5000000000000000n, data: "0x", gasLimit: 21000 }) },
    // ③/④ come from Sam: in the course story Remi's nonce 1 on Base is reserved for HBR's mainnet deployment
    // (createAddress(Remi, 1) = 0x81e2…DB18), so no practice contract may take it.
    { id: "t3", zh: "③ 萨姆部署一个练习用的计数器合约", en: "③ Sam deploys a practice counter contract", who: sam,
      build: () => ({ to: null, value: 0n, data: initcode, gasLimit: 80000 }) },
    { id: "t4", zh: "④ 萨姆调用 counter.increment()", en: "④ Sam calls counter.increment()", who: sam,
      // step ③ used Sam's nonce 1 (nonce 0 was the USDC payment), so the counter lives at createAddress(Sam, 1)
      build: () => ({ to: E.createAddress(sam.address, 1), value: 0n, data: "0xd09de08a", gasLimit: 50000 }) },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("世界状态浏览器：把 Harbor 的交易一笔笔推进去", "World-state explorer: push Harbor's transactions through, one by one")}</div>
    <div class="demo-row"><span class="demo-label">${T("基础费去向", "Where the base fee goes")}</span>
      ${seg("as-fee", [["l1", T("以太坊 L1：燃烧", "Ethereum L1: burned")], ["base", T("Base：归运营方", "Base: to the operator")]], feeMode)}</div>
    <div class="demo-btns as-btns">${steps.map((s, i) => `<button type="button" class="demo-btn" data-step="${i}">${T(s.zh, s.en)}</button>`).join("")}
      <button type="button" class="demo-btn as-replay">${T("重放上一笔（原样字节）", "Replay the last one (same bytes)")}</button>
      <button type="button" class="demo-btn as-reset">${T("重置", "Reset")}</button></div>
    <div class="as-stats"></div>
    <div class="as-table"></div>
    <div class="as-math"></div>
    <div class="demo-log as-log"></div>
    <p class="demo-meta">${T("签名、交易哈希、合约地址、代码哈希、存储插槽和 EVM 执行都是真实计算；“状态根”是简化版（对账户列表做一次 keccak256，不是真正的默克尔-帕特里夏树）。USDC 用课程的迷你代币程序代替，余额映射在插槽 0。基础费 0.005 gwei、小费 0.001 gwei 为示意值。教学密钥，公开可见，切勿存入资金。模拟，无网络。",
      "Signatures, tx hashes, contract addresses, code hashes, storage slots and EVM execution are computed for real; the “state root” is simplified (one keccak256 over the account list, not a real Merkle-Patricia trie). USDC is played by the course's mini-token program, balances mapping at slot 0. Base fee 0.005 gwei and tip 0.001 gwei are illustrative. Teaching keys — public, never fund them. Simulated, no network.")}</p>
    <p class="demo-tip">${T("试试：按顺序点 ①→④，看每一笔只改动了哪几个字段（高亮）；再点“重放”，节点因为 nonce 对不上而拒绝。切换基础费去向，看总量守恒式里“燃烧”一项怎样变成运营方的收入。", "Try it: click ① → ④ in order and watch which fields each transaction touches (highlighted). Then press “Replay” — the node rejects it because the nonce no longer matches. Switch where the base fee goes and watch the “burned” term in the conservation line turn into operator income.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".as-log");

  const draw = () => {
    const rows = Object.keys(S).map((a) => {
      const acc = S[a], isC = acc.code !== "0x";
      const cls = (f) => (changed.has(a + ":" + f) ? ' style="background:var(--orange-soft)"' : "");
      const slots = Object.keys(acc.storage).filter((k) => BigInt(acc.storage[k]) !== 0n);
      const slotHtml = slots.length ? slots.map((k) => `<div${cls("slot:" + k)}><code>${E.short(k, 4)}</code> → ${BigInt(acc.storage[k]).toString()}</div>`).join("") : `<small>${T("空", "empty")}</small>`;
      return `<tr><td><b>${esc(acc.label)}</b><br><code>${E.short(a, 4)}</code><br><span class="tag${isC ? " hl" : ""}">${isC ? T("合约账户", "contract") : "EOA"}</span></td>
        <td${cls("nonce")}>${acc.nonce}</td><td${cls("balance")}>${eth(acc.balance)}</td>
        <td><code>${E.short(codeHash(acc), 4)}</code></td><td${cls("storage")}><code>${E.short(storageRoot(acc), 4)}</code>${isC ? `<div class="demo-meta">${slotHtml}</div>` : ""}</td></tr>`;
    }).join("");
    $(".as-table").innerHTML = `<div style="overflow-x:auto"><table><thead><tr><th>${T("账户", "Account")}</th><th>nonce</th><th>balance (ETH)</th><th>codeHash</th><th>storageRoot</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    $(".as-stats").innerHTML = stats([
      [T("已执行交易", "Transactions applied"), `${applied} / ${steps.length}`, "acc"],
      [T("状态根（简化）", "State root (simplified)"), `<code>${E.short(stateRoot(), 5)}</code>`],
      [feeMode === "l1" ? T("已燃烧", "Burned") : T("运营方收入（基础费）", "Operator income (base fee)"), `${eth(burned)} ETH`, feeMode === "l1" ? "neg" : ""],
      [T("小费（出块方）", "Tips (block producer)"), `${eth(sink)} ETH`],
    ]);
    const sumAcc = Object.values(S).reduce((a, x) => a + x.balance, 0n);
    $(".as-math").innerHTML = mathLine(String.raw`\underbrace{${eth(sumAcc)}}_{\sum \text{${T("账户余额", "balances")}}} + \underbrace{${eth(burned)}}_{\text{${feeMode === "l1" ? T("已燃烧", "burned") : T("运营方", "operator")}}} + \underbrace{${eth(sink)}}_{\text{${T("小费", "tips")}}} = ${eth(totalEth())}\ \text{ETH}`);
    root.querySelectorAll("[data-step]").forEach((b) => { const i = +b.dataset.step; b.disabled = i !== applied; b.classList.toggle("on", i === applied); });
    $(".as-replay").disabled = !lastRaw;
  };

  // the node's checks + the state transition (EIP-1559 fee logic from _evm)
  const submit = (raw, label) => {
    let d;
    try { d = E.decodeRawTx(raw); } catch (e) { logLine(log, `${label}: ${T("无法解码", "cannot decode")} (${esc(e.message)})`, "bad"); return false; }
    const acc = S[d.from] || { nonce: 0n, balance: 0n, code: "0x", storage: {} };
    const upfront = BigInt(d.gasLimit) * d.maxFeePerGas + d.value;
    if (d.chainId !== 8453n) { logLine(log, `${label} ✗ ${T("链 ID 不是 8453", "chain id is not 8453")}`, "bad"); return false; }
    if (d.nonce !== acc.nonce) { logLine(log, `${label} ✗ ${T("nonce 太低：交易写的是", "nonce too low: the tx says")} ${d.nonce}${T("，账户当前是", ", the account is at")} ${acc.nonce} — ${T("拒绝，状态不变", "rejected, state unchanged")}`, "bad"); return false; }
    if (acc.balance < upfront) { logLine(log, `${label} ✗ ${T("余额不足以预付 gasLimit × maxFee + value", "balance cannot cover gasLimit × maxFee + value")}`, "bad"); return false; }
    // apply: nonce first, then execute
    changed = new Set();
    const mark = (a, f) => changed.add(a + ":" + f);
    acc.nonce += 1n; mark(d.from, "nonce");
    let execGas = 0, ok = true, note = "";
    const intr = V.intrinsicGas({ to: d.to, data: d.data });
    if (d.to === null) {
      const r = V.runEVM({ code: d.data, caller: d.from, gas: 1000000n });
      const addr = E.createAddress(d.from, d.nonce);
      execGas = r.gasUsed + 200 * ((r.returnData.length - 2) / 2);
      S[addr] = { label: T("计数器合约", "Counter contract"), nonce: 1n, balance: 0n, code: r.returnData, storage: {} };
      ["nonce", "balance", "storage"].forEach((f) => mark(addr, f));
      note = `CREATE → <code>${E.short(addr, 4)}</code> = keccak256(rlp([${E.short(d.from, 3)}, ${d.nonce}]))[12:]`;
    } else if (S[d.to] && S[d.to].code !== "0x") {
      const c = S[d.to];
      const r = V.runEVM({ code: c.code, calldata: d.data, caller: d.from, address: d.to, storage: { ...c.storage } });
      execGas = r.gasUsed; ok = r.success;
      if (ok) {
        for (const k of Object.keys(r.storage)) if (c.storage[k] !== r.storage[k]) mark(d.to, "slot:" + k);
        for (const k of Object.keys(c.storage)) if (!(k in r.storage)) mark(d.to, "slot:" + k);
        c.storage = { ...r.storage }; mark(d.to, "storage");
        note = r.logs.length ? T(`执行成功，${r.logs.length} 条日志`, `executed, ${r.logs.length} log(s)`) : T("执行成功", "executed");
      } else note = T("执行回滚：", "reverted: ") + esc(r.revertReason || r.error || "");
    }
    const gasUsed = V.txGasUsed({ intrinsic: intr, executionGas: execGas }).gasUsed;
    const cost = V.txCostWei(gasUsed, { baseFee: BASE_FEE, maxFeePerGas: d.maxFeePerGas, maxPriorityFeePerGas: d.maxPriorityFeePerGas });
    acc.balance -= cost.total + (ok ? d.value : 0n); mark(d.from, "balance");
    if (ok && d.value > 0n && d.to) { S[d.to].balance += d.value; mark(d.to, "balance"); }
    burned += cost.burned; sink += cost.tipTotal;
    logLine(log, `${label} ✓ <code>${E.short(d.hash, 6)}</code> · gas ${gasUsed.toLocaleString("en-US")} × ${E.formatGwei(cost.price)} gwei = ${eth(cost.total)} ETH${note ? " · " + note : ""}`, ok ? "ok" : "warn");
    return true;
  };

  const apply = (i) => {
    const st = steps[i], who = st.who, acc = S[who.address];
    const tx = { type: 2, chainId: 8453, nonce: acc.nonce, maxPriorityFeePerGas: TIP, maxFeePerGas: MAX_FEE, ...st.build() };
    if (tx.to === null) delete tx.to;
    const signed = E.signTx(tx, who.key);
    if (submit(signed.raw, T(st.zh, st.en))) { applied++; lastRaw = { raw: signed.raw, label: T(st.zh, st.en) }; }
    draw();
  };

  fresh(); draw();
  logLine(log, T("初始状态：雷米 0.02 ETH、萨姆 0.01 ETH 和 100 USDC（示意余额）。", "Initial state: Remi 0.02 ETH, Sam 0.01 ETH and 100 USDC (illustrative balances)."));
  root.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => apply(+b.dataset.step)));
  $(".as-replay").addEventListener("click", () => { if (lastRaw) { submit(lastRaw.raw, T("重放：", "Replay: ") + lastRaw.label); changed = new Set(); draw(); } });
  $(".as-reset").addEventListener("click", () => { fresh(); log.innerHTML = ""; logLine(log, T("已重置。", "Reset.")); draw(); });
  onSeg(root, "as-fee", (v) => { feeMode = v; draw(); });
}
