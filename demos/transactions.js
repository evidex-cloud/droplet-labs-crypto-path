// transactions — build a transaction, sign it with Remi's teaching key, see the raw bytes and the hash; or paste raw bytes
// and decode them (fields + recovered sender). Real: signTx, unsignedTxBytes, txSigningHash, decodeRawTx from _eth.js.
import * as E from "./_eth.js";
import { hexFields, jsonView, seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const STANDARD_HASH = "0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam"), mallory = E.cast("mallory");
  const samCall = E.encodeCall("transfer(address,uint256)", [remi.address, 25000000n]);
  const PRESET_RAW = {
    remi: E.signTx({ type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" }, remi.key).raw,
    sam: E.signTx({ type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 60000, to: E.USDC.base, value: 0n, data: samCall }, sam.key).raw,
    legacy: E.signTx({ type: 0, chainId: 8453, nonce: 0, gasPrice: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" }, remi.key).raw,
  };
  let mode = "build", type = "2";

  const field = (id, label, value, extra = "") => `<div class="demo-field"><label class="demo-label" for="${id}">${label}</label><input class="demo-inp mono" id="${id}" type="text" value="${esc(value)}" spellcheck="false"${extra}></div>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("交易构建器 / 解码器（用雷米的教学密钥真签名）", "Transaction builder / decoder (really signed with Remi's teaching key)")}</div>
    <div class="demo-row">${seg("tx-mode", [["build", T("构建并签名", "Build & sign")], ["decode", T("解码原始字节", "Decode raw bytes")]], mode)}</div>
    <div class="tx-build">
      <div class="demo-row"><span class="demo-label">${T("类型", "Type")}</span>${seg("tx-type", [["2", T("2 · EIP-1559", "2 · EIP-1559")], ["0", T("0 · 旧式（EIP-155）", "0 · legacy (EIP-155)")]], type)}</div>
      <div class="demo-grid">
        <div class="demo-field"><label class="demo-label" for="tx-chain">chainId</label><select class="demo-sel" id="tx-chain">
          <option value="8453" selected>8453 · Base</option><option value="84532">84532 · Base Sepolia</option><option value="1">1 · Ethereum</option></select></div>
        <div class="demo-field"><label class="demo-label" for="tx-to">to</label><select class="demo-sel" id="tx-to">
          <option value="sam" selected>${T("萨姆", "Sam")} ${E.short(sam.address, 4)}</option><option value="mallory">${T("马洛里", "Mallory")} ${E.short(mallory.address, 4)}</option>
          <option value="usdc">USDC · transfer(${T("雷米", "Remi")}, 25 USDC)</option><option value="create">${T("（空）部署合约", "(empty) deploy a contract")}</option></select></div>
        ${field("tx-nonce", "nonce", "0")}
        ${field("tx-value", T("value（ETH）", "value (ETH)"), "0.005")}
        ${field("tx-tip", T("maxPriorityFeePerGas（gwei）", "maxPriorityFeePerGas (gwei)"), "0.001")}
        ${field("tx-max", T("maxFeePerGas / gasPrice（gwei）", "maxFeePerGas / gasPrice (gwei)"), "0.012")}
        ${field("tx-gas", T("gasLimit", "gasLimit"), "21000")}
      </div>
      <div class="tx-out"></div>
    </div>
    <div class="tx-decode" hidden>
      <div class="demo-btns"><button type="button" class="demo-btn" data-raw="remi">${T("雷米的 0.005 ETH", "Remi's 0.005 ETH")}</button><button type="button" class="demo-btn" data-raw="sam">${T("萨姆的 25 USDC", "Sam's 25 USDC")}</button><button type="button" class="demo-btn" data-raw="legacy">${T("同一笔的旧式版本", "Same payment, legacy type")}</button></div>
      <div class="demo-field"><label class="demo-label" for="tx-raw">${T("原始交易（0x…）", "Raw transaction (0x…)")}</label><textarea class="demo-ta mono" id="tx-raw" rows="4" spellcheck="false">${PRESET_RAW.remi}</textarea></div>
      <div class="demo-btns"><button type="button" class="demo-btn on tx-dec">${T("解码并恢复发送方", "Decode & recover sender")}</button></div>
      <div class="tx-dout"></div>
    </div>
    <p class="demo-meta">${T("所有字节、哈希和签名都在浏览器里现算。教学密钥，公开可见，切勿存入资金。没有任何东西被广播。", "Every byte, hash and signature is computed in your browser. Teaching keys — public, never fund them. Nothing is broadcast.")}</p>
    <p class="demo-tip">${T("试试：默认值签出来就是课程的标准交易 0x9116…e632；把 chainId 换成 1，签名和哈希全变；nonce 加 1 也全变。切到“旧式”，看 v 怎样把链 ID 藏进签名。解码页里把任意一个十六进制字符改掉，恢复出的发送方就不再是雷米。", "Try it: the defaults sign to the course's standard transaction 0x9116…e632; switch chainId to 1 and the signature and hash change completely; so does nonce + 1. Switch to legacy and see how v hides the chain id inside the signature. In the decoder, change any hex character and the recovered sender is no longer Remi.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const gwei = (s) => E.parseGwei(String(s).trim());
  const build = () => {
    const out = $(".tx-out");
    let tx;
    try {
      const toSel = $("#tx-to").value;
      const to = toSel === "sam" ? sam.address : toSel === "mallory" ? mallory.address : toSel === "usdc" ? E.USDC.base : "0x";
      const data = toSel === "usdc" ? samCall : toSel === "create" ? "0x6030600a5f3960305ff3" + "5f3560e01c8063d09de08a1461001e57806306661abd14610027575f5ffd5b5f546001015f55005b5f545f5260205ff3" : "0x";
      const nonce = BigInt($("#tx-nonce").value.trim());
      const gasLimit = BigInt($("#tx-gas").value.trim());
      if (nonce < 0n || gasLimit <= 0n) throw new Error("nonce ≥ 0, gasLimit > 0");
      tx = { type: +type, chainId: +$("#tx-chain").value, nonce, gasLimit, to, value: E.parseEther($("#tx-value").value.trim()), data };
      if (type === "2") { tx.maxPriorityFeePerGas = gwei($("#tx-tip").value); tx.maxFeePerGas = gwei($("#tx-max").value); }
      else tx.gasPrice = gwei($("#tx-max").value);
    } catch (e) { out.innerHTML = `<div class="demo-warn">${T("输入有误：", "Invalid input: ")}${esc(e.message)}</div>`; return; }
    const s = E.signTx(tx, remi.key);
    const raw = E.unhex(s.raw);
    const body = type === "2" ? raw.slice(1) : raw;
    const items = E.rlpDecode(body), enc = items.map((it) => E.hex(E.rlpEncode(it)));
    const headLen = body.length * 2 - enc.join("").length;
    const names = type === "2" ? ["chainId", "nonce", "tip", "maxFee", "gasLimit", "to", "value", "data", "accessList", "yParity", "r", "s"] : ["nonce", "gasPrice", "gasLimit", "to", "value", "data", "v", "r", "s"];
    const sigStart = names.length - 3;
    const fields = [
      ...(type === "2" ? [{ hex: "02", label: "type", cls: 4 }] : []),
      { hex: E.hex(body).slice(0, headLen), label: T("列表头", "list header"), cls: 5 },
      ...enc.map((h, i) => ({ hex: h, label: names[i], cls: i >= sigStart ? 1 : i % 2 ? 3 : 0 })),
    ];
    const isStd = s.hash === STANDARD_HASH;
    const sigMath = type === "2"
      ? String.raw`\text{sighash} = \text{keccak256}(\texttt{0x02} \,\|\, \text{rlp}([\text{9 ${T("个字段", "fields")}}]))`
      : String.raw`v = 35 + 2 \times ${tx.chainId} + ${s.yParity} = ${s.v}`;
    out.innerHTML = `${hexFields(fields, { wrap: 72 })}
      ${stats([[T("大小", "Size"), `${raw.length} B`, "acc"], ["yParity / v", String(s.v)], [T("发送方（由签名推出）", "Sender (from the signature)"), `<code>${E.short(s.from, 4)}</code>`]])}
      ${mathLine(sigMath)}
      <div class="kv"><span class="k">${T("签名哈希", "signing hash")}</span><span class="v"><code style="word-break:break-all">${s.sighash}</code></span>
      <span class="k">${T("交易哈希", "tx hash")}</span><span class="v hl"><code style="word-break:break-all">${s.hash}</code></span></div>
      ${isStd ? `<p><span class="tag ok">${T("= 课程标准交易 0x9116…e632，逐字节一致", "= the course's standard transaction 0x9116…e632, byte for byte")}</span></p>` : ""}`;
  };
  const decode = () => {
    const out = $(".tx-dout");
    try {
      const d = E.decodeRawTx($("#tx-raw").value.trim());
      const view = { type: d.type, chainId: d.chainId != null ? String(d.chainId) : null, nonce: String(d.nonce) };
      if (d.type === 0) view.gasPrice = String(d.gasPrice) + " wei"; else { view.maxPriorityFeePerGas = String(d.maxPriorityFeePerGas) + " wei"; view.maxFeePerGas = String(d.maxFeePerGas) + " wei"; }
      Object.assign(view, { gasLimit: String(d.gasLimit), to: d.to, value: String(d.value) + " wei", data: d.data });
      if (d.type === 0) view.v = String(d.v); else view.yParity = d.yParity;
      Object.assign(view, { from: d.from, hash: d.hash });
      const who = d.from === remi.address ? T("雷米", "Remi") : d.from === sam.address ? T("萨姆", "Sam") : T("一个陌生地址——签名对不上原来的内容", "a stranger — the signature no longer matches the content");
      out.innerHTML = `${jsonView(view, { highlight: ["from", "hash", "chainId"] })}<p>${T("恢复出的发送方：", "Recovered sender: ")}<b>${esc(who)}</b></p>`;
    } catch (e) { out.innerHTML = `<div class="demo-warn">${T("不是有效的交易字节：", "Not a valid transaction: ")}${esc(e.message)}</div>`; }
  };
  onSeg(root, "tx-mode", (v) => { mode = v; $(".tx-build").hidden = v !== "build"; $(".tx-decode").hidden = v !== "decode"; if (v === "decode") decode(); });
  onSeg(root, "tx-type", (v) => { type = v; build(); });
  root.querySelectorAll(".tx-build input, .tx-build select").forEach((el) => el.addEventListener("change", build));
  $("#tx-to").addEventListener("change", () => {
    const v = $("#tx-to").value;
    $("#tx-value").value = v === "sam" || v === "mallory" ? "0.005" : "0";
    $("#tx-gas").value = v === "usdc" ? "60000" : v === "create" ? "80000" : "21000";
    build();
  });
  root.querySelectorAll("[data-raw]").forEach((b) => b.addEventListener("click", () => { $("#tx-raw").value = PRESET_RAW[b.dataset.raw]; decode(); }));
  $(".tx-dec").addEventListener("click", decode);
  build();
}
