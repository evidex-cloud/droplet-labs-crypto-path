// zk-apps — selective disclosure of a credential. A fictional issuer (teaching key) signs the Merkle root of Sam's five
// salted fields (real keccak256 Merkle tree + real ECDSA signature, _eth.js). Mode 1 "Merkle disclosure": Sam reveals chosen
// fields with Merkle proofs — the root and signature travel along, so every verifier sees the same linkable handle, and proving
// "18 or over" means revealing the birth date. Mode 2 "ZK proof": the same checks (signature, inclusion, date comparison) are what
// the circuit would prove; here JavaScript runs them in the clear and the proof itself is SIMULATED — the verifier learns only the
// predicate results and an app-scoped nullifier nf = H(sk ‖ appId).
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const TODAY = "2026-09-27";
const APP = "harbor-cup-2026";
const salt = (k) => E.hex0x(E.keccak256(E.utf8("crypto-path:cred-salt:" + k))); // random in real life
const leafOf = (k, v) => E.keccak256(E.abiEncode(["string", "string", "bytes32"], [k, v, salt(k)]));
const minus18 = (d) => `${+d.slice(0, 4) - 18}${d.slice(4)}`; // born on or before this date → 18 or over today

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const FIELDS = [["givenName", "Sam"], ["birthDate", "2001-03-14"], ["nationality", "PT"], ["documentNumber", "X7K2941Q"], ["expiryDate", "2031-05-30"]];
  const LABEL = { givenName: T("名", "given name"), birthDate: T("出生日期", "birth date"), nationality: T("国籍", "nationality"), documentNumber: T("证件号", "document number"), expiryDate: T("有效期至", "expiry date") };
  const issuer = E.cast("id-issuer");
  const tree = E.merkleBuild(FIELDS.map(([k, v]) => leafOf(k, v)));
  const digest = E.keccak256(E.concat(E.utf8("crypto-path credential v1"), tree.root));
  const signature = E.ethSign(digest, issuer.key);
  const sk = E.demoKey("crypto-path:sam-identity");
  const nf = E.hex0x(E.keccak256(E.concat(E.bigToBytes(sk), E.utf8(APP))));
  let mode = "merkle", who = "sam";
  const reveal = new Set(["givenName"]);
  const preds = new Set(["age"]);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("选择性披露：只证明“年满 18 岁”", "Selective disclosure: prove only “18 or over”")}</div>
    <p class="demo-meta">${T("虚构的教学凭证。签发方用教学密钥签名（公开可见，切勿存入资金）：", "A fictional teaching credential, signed by an issuer's teaching key (public, never fund it): ")}<code>${E.short(issuer.address, 4)}</code></p>
    <div class="demo-row"><span class="demo-label">${T("出示方式", "How Sam presents it")}</span>
      ${seg("za-mode", [["merkle", T("Merkle 披露（无 ZK）", "Merkle disclosure (no ZK)")], ["zk", T("零知识证明（模拟）", "ZK proof (simulated)")]], mode)}</div>
    <div class="demo-row"><span class="demo-label">${T("凭证内容", "Credential")}</span>
      ${seg("za-who", [["sam", T("萨姆的原件", "Sam's original")], ["edit", T("马洛里把出生日期改成 1999", "Mallory edits the birth date to 1999")]], who)}</div>
    <div class="demo-label">${T("要公开的字段", "Fields to reveal")}</div>
    <div class="demo-btns za-fields">${FIELDS.map(([k]) => `<label class="demo-check"><input type="checkbox" data-k="${k}" ${reveal.has(k) ? "checked" : ""}> ${LABEL[k]}</label>`).join("")}</div>
    <div class="demo-label">${T("要证明的条件", "Conditions to prove")}</div>
    <div class="demo-btns za-preds">
      <label class="demo-check"><input type="checkbox" data-p="age" checked> ${T(`年满 18 岁（截至 ${TODAY}）`, `18 or over (as of ${TODAY})`)}</label>
      <label class="demo-check"><input type="checkbox" data-p="valid"> ${T("证件未过期", "document not expired")}</label>
    </div>
    <div class="za-out"></div>
    <div class="za-math"></div>
    <p class="demo-tip">${T("试试：在 Merkle 模式下勾选“年满 18 岁”——为了证明它，出生日期被迫公开，而且每个验证方看到的是同一个根和签名，可以互相比对、把萨姆的出场串起来。切到零知识模式：验证方只剩一个比特（是否成年）和一个只属于 Harbor 杯的废止符。再让马洛里改出生日期：叶子变了，根对不上签发方的签名，两种模式都会拒绝。", "Try it: in Merkle mode tick “18 or over” — to prove it, the birth date is forced into the open, and every verifier sees the same root and signature, so they can compare notes and link Sam's appearances. Switch to ZK mode: the verifier is left with one bit (adult or not) and a nullifier that belongs to the Harbor Cup only. Then let Mallory edit the birth date: the leaf changes, the root no longer matches the issuer's signature, and both modes reject it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const values = FIELDS.map(([k, v]) => [k, who === "edit" && k === "birthDate" ? "1999-03-14" : v]);
    const leaves = values.map(([k, v]) => leafOf(k, v));
    const holderTree = E.merkleBuild(leaves);
    const sigOk = E.verifyEth(E.keccak256(E.concat(E.utf8("crypto-path credential v1"), holderTree.root)), signature.sig, issuer.address);
    const incl = values.map(([k], i) => E.merkleVerify(leaves[i], E.merkleProofFor(holderTree, i), tree.root));
    const bd = values[1][1], exp = values[4][1];
    const isAdult = bd <= minus18(TODAY), notExpired = exp >= TODAY;
    const rows = [];
    const learns = [], hidden = [];
    let accepted = sigOk && incl.every(Boolean);
    if (mode === "merkle") {
      const need = new Set(reveal);
      if (preds.has("age")) need.add("birthDate");
      if (preds.has("valid")) need.add("expiryDate");
      values.forEach(([k, v], i) => {
        if (!need.has(k)) { hidden.push(LABEL[k]); return; }
        const forced = !reveal.has(k);
        rows.push(`<tr class="${incl[i] ? "" : "hl"}"><td>${LABEL[k]}${forced ? T("（为证明条件被迫公开）", " (forced open to prove a condition)") : ""}</td><td><code>${esc(v)}</code></td><td><code>${E.short(E.hex0x(leaves[i]), 4)}</code></td><td>${E.merkleProofFor(holderTree, i).length} ${T("个哈希", "hashes")}</td><td>${incl[i] ? "✓" : "✗"}</td></tr>`);
        learns.push(`${LABEL[k]} = ${esc(v)}`);
      });
      learns.push(T(`凭证根 ${E.short(E.hex0x(holderTree.root), 4)} 和签发方签名——每次出示都一样，可被关联`, `credential root ${E.short(E.hex0x(holderTree.root), 4)} and the issuer's signature — identical at every presentation, so linkable`));
      if (preds.has("age")) learns.push(T(`由出生日期推出的精确年龄`, `the exact age, derived from the birth date`));
    } else {
      values.forEach(([k, v], i) => {
        if (reveal.has(k)) { learns.push(`${LABEL[k]} = ${esc(v)}`); rows.push(`<tr><td>${LABEL[k]}</td><td><code>${esc(v)}</code></td><td colspan="2">${T("在证明里核对包含关系", "inclusion checked inside the proof")}</td><td>${incl[i] ? "✓" : "✗"}</td></tr>`); }
        else hidden.push(LABEL[k]);
      });
      if (preds.has("age")) { learns.push(T(`年满 18 岁：${isAdult ? "是" : "否"}`, `18 or over: ${isAdult ? "yes" : "no"}`)); accepted = accepted && isAdult; }
      if (preds.has("valid")) { learns.push(T(`证件未过期：${notExpired ? "是" : "否"}`, `not expired: ${notExpired ? "yes" : "no"}`)); accepted = accepted && notExpired; }
      learns.push(T(`Harbor 杯专用的废止符 ${E.short(nf, 4)}`, `a Harbor Cup–only nullifier ${E.short(nf, 4)}`));
      hidden.push(T("凭证根", "the credential root"), T("签发方签名", "the issuer's signature"), T("所有盐值与 Merkle 路径", "all salts and Merkle paths"));
    }
    if (mode === "merkle" && preds.has("age")) accepted = accepted && isAdult;
    if (mode === "merkle" && preds.has("valid")) accepted = accepted && notExpired;
    $(".za-out").innerHTML = `${rows.length ? `<table><thead><tr><th>${T("字段", "field")}</th><th>${T("值", "value")}</th><th>${T("叶子", "leaf")}</th><th>${T("证明", "proof")}</th><th></th></tr></thead><tbody>${rows.join("")}</tbody></table>` : ""}
      ${stats([
        [T("签发方签名（真实 ECDSA）", "Issuer signature (real ECDSA)"), sigOk ? T("与根相符 ✓", "matches the root ✓") : T("根被改过 ✗", "root altered ✗"), sigOk ? "pos" : "neg"],
        [T("验证方结论", "Verifier's verdict"), accepted ? T("接受", "accept") : T("拒绝", "reject"), accepted ? "pos" : "neg"],
        [T("证明 π", "Proof π"), mode === "zk" ? T("模拟（本页不生成真实证明）", "simulated (no real proof generated here)") : T("无：字段明文 + Merkle 路径", "none: plaintext fields + Merkle paths"), mode === "zk" ? "acc" : ""],
      ])}
      <div class="demo-grid"><div class="demo-block"><div class="demo-label">${T("验证方得知", "The verifier learns")}</div><ul>${learns.map((x) => `<li>${x}</li>`).join("")}</ul></div>
      <div class="demo-block"><div class="demo-label">${T("对验证方保密", "Hidden from the verifier")}</div><ul>${hidden.length ? hidden.map((x) => `<li>${x}</li>`).join("") : `<li>${T("没有", "nothing")}</li>`}</ul></div></div>`;
    $(".za-math").innerHTML = mode === "zk"
      ? mathLine(String.raw`\begin{aligned} &\text{${T("公开", "public")}: } \mathsf{pk}_{\text{${T("签发方", "issuer")}}},\ \text{${T("日期", "date")}},\ \text{appId},\ \text{nf} \\ &\text{${T("证明", "proves")}: } \mathrm{Sig}(\text{root}) \text{ ${T("有效", "is valid")}} \\ &\qquad \wedge\ \text{leaf}_{\text{birth}} \in \text{root} \ \wedge\ \text{birth} \le \text{${minus18(TODAY)}} \\ &\qquad \wedge\ \text{nf} = H(\mathsf{sk} \,\|\, \text{appId}) \end{aligned}`)
      : mathLine(String.raw`\text{leaf} = H(\text{key} \,\|\, \text{value} \,\|\, \text{salt}), \quad \text{root} = \text{Merkle}(\text{leaf}_1, \dots, \text{leaf}_5)`);
  };

  onSeg(root, "za-mode", (v) => { mode = v; draw(); });
  onSeg(root, "za-who", (v) => { who = v; draw(); });
  root.querySelectorAll(".za-fields input").forEach((cb) => cb.addEventListener("change", () => { if (cb.checked) reveal.add(cb.dataset.k); else reveal.delete(cb.dataset.k); draw(); }));
  root.querySelectorAll(".za-preds input").forEach((cb) => cb.addEventListener("change", () => { if (cb.checked) preds.add(cb.dataset.p); else preds.delete(cb.dataset.p); draw(); }));
  draw();
}
