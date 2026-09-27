// verifiable-ai-receipt — a signed inference receipt from an enclave: σ = Sign_skE( keccak256( h_M ‖ H(prompt) ‖ H(output) ) ).
// The enclave key is the teaching key cast("harbourmaster-enclave"); hashes, the signature and the recovery are real
// (secp256k1, Keccak-256). The attestation report that binds that key to measured code is SIMULATED (no hardware, no network).
// Edit the answer or swap the model and the same signature recovers to a stranger — that is all a receipt can prove.
import * as E from "./_eth.js";
import { hexFields, stats, esc, seg, onSeg } from "./_viz.js";

const MODEL = "harbourmaster-route-v3";
const PROMPT = "fastest safe route from the North Pier to Seal Rock tonight";
const OUTPUT = "Take the eastern channel; leave by 21:40 to ride the ebb.";
const SMALL = "harbourmaster-route-v3-small";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const enc = E.cast("harbourmaster-enclave");
  const measurement = E.hex0x(E.keccak256(E.utf8("dstack-image:" + MODEL))); // simulated measurement of the enclave image
  const reportData = E.hex0x(E.keccak256(E.utf8(enc.address.toLowerCase()))); // simulated: binds the enclave key to the report
  let receipt = null, model = MODEL;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("隔离环境签发的推理回执：它能证明什么？", "A signed inference receipt from an enclave: what does it prove?")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("证明报告（模拟）", "Attestation report (simulated)")}</div>
      <div class="kv"><span class="k">${T("镜像度量", "image measurement")}</span><span class="v"><code>${E.short(measurement, 8)}</code></span></div>
      <div class="kv"><span class="k">${T("报告数据 = H(隔离环境公钥地址)", "report data = H(enclave key address)")}</span><span class="v"><code>${E.short(reportData, 8)}</code></span></div>
      <div class="kv"><span class="k">${T("隔离环境签名地址", "enclave signing address")}</span><span class="v hl"><code>${enc.address}</code></span></div>
    </div>
    <div class="demo-row"><span class="demo-label">${T("模型", "Model")}</span>${seg("vr-m", [[MODEL, MODEL], [SMALL, SMALL]], MODEL)}</div>
    <div class="demo-field"><label class="demo-label">${T("提示 x", "Prompt x")}</label><textarea class="demo-ta vr-x" rows="2">${esc(PROMPT)}</textarea></div>
    <div class="demo-field"><label class="demo-label">${T("输出 y", "Output y")}</label><textarea class="demo-ta vr-y" rows="2">${esc(OUTPUT)}</textarea></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on vr-sign">${T("隔离环境签发回执", "Enclave signs a receipt")}</button>
      <button type="button" class="demo-btn vr-edit">${T("事后把答案改成西边水道", "Edit the answer afterwards (western channel)")}</button>
      <button type="button" class="demo-btn vr-swap">${T("换成便宜的小模型", "Swap in the cheap small model")}</button>
      <button type="button" class="demo-btn vr-reset">${T("恢复原样", "Restore")}</button>
    </div>
    <div class="vr-hash"></div>
    <div class="vr-out"></div>
    <p class="demo-meta">${T("哈希、签名和恢复都是真实计算的（教学密钥，公开可见，切勿存入资金）；证明报告是模拟的，没有真实硬件。", "Hashes, the signature and the recovery are computed for real (teaching key — public, never fund it); the attestation report is simulated, no real hardware.")}</p>
    <p class="demo-tip">${T("试试：先按“事后改答案”，再按“换模型”，看同一个签名恢复出一个陌生地址。然后想一想回执证明不了的事：路线好不好，以及托管机器的人有没有动过硬件。", "Try it: press “edit the answer”, then “swap the model”, and watch the same signature recover to a stranger. Then think about what a receipt cannot prove: whether the route is good, and whether whoever hosts the machine tampered with the hardware.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const digestOf = () => {
    const hM = E.keccak256(E.utf8(model));
    const hx = E.keccak256(E.utf8($(".vr-x").value));
    const hy = E.keccak256(E.utf8($(".vr-y").value));
    return { hM, hx, hy, d: E.keccak256(E.concat(hM, hx, hy)) };
  };
  const verify = () => {
    const { hM, hx, hy, d } = digestOf();
    $(".vr-hash").innerHTML = `${hexFields([
      { hex: E.hex0x(hM), label: T("h_M 模型哈希", "h_M model hash"), cls: 4 },
      { hex: E.hex0x(hx), label: T("H(x) 提示哈希", "H(x) prompt hash"), cls: 0 },
      { hex: E.hex0x(hy), label: T("H(y) 输出哈希", "H(y) output hash"), cls: 3 },
    ], { wrap: 70 })}<div class="kv"><span class="k">${T("摘要 keccak256(h_M ‖ H(x) ‖ H(y))", "digest keccak256(h_M ‖ H(x) ‖ H(y))")}</span><span class="v hl"><code>${E.short(E.hex0x(d), 8)}</code></span></div>`;
    if (!receipt) { $(".vr-out").innerHTML = `<p class="demo-meta">${T("还没有回执。", "No receipt yet.")}</p>`; return; }
    const rec = E.recoverAddress(d, receipt.sig);
    const ok = rec === enc.address;
    $(".vr-out").innerHTML = `${stats([
      [T("回执签名", "Receipt signature"), E.short(receipt.sig, 6)],
      [T("从当前内容恢复出", "Recovered from current content"), E.short(rec, 4), ok ? "pos" : "neg"],
      [T("结论", "Result"), ok ? T("✓ 与证明报告里的密钥一致", "✓ matches the attested key") : T("✗ 不是隔离环境签的", "✗ not what the enclave signed"), ok ? "pos" : "neg"],
    ])}<p>${ok
      ? T("能证明：证明报告里度量过的代码，用它的密钥签下了这个模型哈希、这个提示和这个输出。不能证明：答案是好的；芯片厂商和托管方是诚实的。", "Proves: code measured in the attestation, holding that key, signed this model hash, this prompt and this output. Does not prove: that the answer is good, or that the chip vendor and the host are honest.")
      : T("内容和签名对不上：要么答案被改过，要么换了模型或提示。同一个签名如今“属于”一个一无所有的陌生地址。", "Content and signature disagree: the answer, the model or the prompt changed. The same signature now “belongs” to a stranger's address.")}</p>`;
  };
  const sign = () => { const { d } = digestOf(); receipt = E.ethSign(d, enc.key); verify(); };

  $(".vr-sign").addEventListener("click", sign);
  $(".vr-edit").addEventListener("click", () => { $(".vr-y").value = OUTPUT.replace("eastern", "western"); verify(); });
  const setModel = (m) => { model = m; root.querySelectorAll('[data-seg="vr-m"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === m)); };
  $(".vr-swap").addEventListener("click", () => { setModel(SMALL); verify(); });
  $(".vr-reset").addEventListener("click", () => { setModel(MODEL); $(".vr-x").value = PROMPT; $(".vr-y").value = OUTPUT; verify(); });
  for (const s of [".vr-x", ".vr-y"]) $(s).addEventListener("input", verify);
  onSeg(root, "vr-m", (m) => { model = m; verify(); });
  sign(); // start with a receipt for the default answer
}
