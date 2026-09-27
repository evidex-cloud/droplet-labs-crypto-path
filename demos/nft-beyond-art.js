// nft-beyond-art — ENS namehash, computed live with real Keccak-256 (values cross-checked against ethers v6 namehash):
// namehash("") = 32 zero bytes; namehash(label.parent) = keccak256(namehash(parent) ‖ keccak256(label)).
// Shows each step, the ERC-721 token id of a .eth name in the registrar (uint256 of its labelhash), the ERC-1155 id of a
// wrapped name (uint256 of its namehash), and what a (simulated) registry would resolve — including Mallory's look-alike.
// Only lower-casing is done here; real ENS normalizes names with ENSIP-15 before hashing.
import * as E from "./_eth.js";
import { stats, mathLine, esc } from "./_viz.js";

const REMI = E.cast("remi").address, SAM = E.cast("sam").address, MAL = E.cast("mallory").address;
const tx = (s) => String(s).replace(/[^a-z0-9.-]/g, "?"); // safe inside \texttt{…}
const PRESETS = ["eth", "harbor.eth", "remi.harbor.eth", "sam.harbor.eth", "harb0r.eth", "Remi.Harbor.eth"];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const RECORDS = { // simulated registry: name → [owner, addr record, note]
    "harbor.eth": [REMI, REMI, T("雷米注册的主域名", "Remi's registered name")],
    "remi.harbor.eth": [REMI, REMI, T("子域名，由 harbor.eth 的所有者创建", "a subname created by harbor.eth's owner")],
    "sam.harbor.eth": [REMI, SAM, T("雷米为萨姆创建的子域名，指向萨姆的地址", "a subname Remi created for Sam, pointing to Sam's address")],
    "harb0r.eth": [MAL, MAL, T("马洛里注册的仿冒名：数字 0 冒充字母 o", "Mallory's look-alike: the digit 0 posing as the letter o")],
  };
  const WHO = { [REMI]: T("雷米", "Remi"), [SAM]: T("萨姆", "Sam"), [MAL]: T("马洛里", "Mallory") };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("ENS 名字的 namehash：一层一层算出来", "An ENS name's namehash, one label at a time")}</div>
    <div class="demo-row"><input class="demo-inp nb-in" type="text" value="remi.harbor.eth" spellcheck="false" aria-label="${T("ENS 名字", "ENS name")}"></div>
    <div class="demo-btns nb-pre">${PRESETS.map((p, i) => `<button type="button" class="demo-btn${i === 2 ? " on" : ""}" data-name="${p}">${p}</button>`).join("")}</div>
    <div class="nb-warn"></div>
    <div class="nb-steps"></div>
    <div class="nb-math"></div>
    <div class="nb-stats"></div>
    <p class="demo-meta">${T("哈希是真实的 Keccak-256；注册表里的记录是模拟的，无网络。这里只把大写转成小写，真正的 ENS 在哈希前按 ENSIP-15 规范化名字。", "Hashes are real Keccak-256; the registry records are simulated, no network. This demo only lower-cases; real ENS normalises names with ENSIP-15 before hashing.")}</p>
    <p class="demo-tip">${T("试试：从 eth 到 harbor.eth 再到 remi.harbor.eth，每加一层就把父节点和新标签的哈希拼起来再哈希一次。再点 harb0r.eth：只差一个字符，namehash 完全不同，而且属于马洛里——钱包只认哈希，不认“长得像”。", "Try it: from eth to harbor.eth to remi.harbor.eth, each level hashes the parent node together with the new label's hash. Then click harb0r.eth: one character apart, a completely different namehash, owned by Mallory — wallets compare hashes, not looks.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $(".nb-in");
  const draw = () => {
    const raw = inp.value.trim(), name = raw.toLowerCase();
    const labels = name ? name.split(".") : [];
    const warns = [];
    if (raw !== name) warns.push(T("已转成小写（ENS 名字不区分大小写）。", "Lower-cased (ENS names are case-insensitive)."));
    if (labels.some((l) => !l)) warns.push(T("有空标签（两个点连在一起或首尾有点）：这不是一个合法名字。", "An empty label (two dots together, or a dot at an end): not a valid name."));
    if (labels.some((l) => l && !/^[a-z0-9-]+$/.test(l))) warns.push(T("含有 a–z、0–9、连字符之外的字符：真正的 ENS 要先按 ENSIP-15 规范化，这里的哈希可能与链上的不同。", "Contains characters beyond a–z, 0–9 and hyphen: real ENS normalizes them with ENSIP-15 first, so this hash may differ from the on-chain one."));
    $(".nb-warn").innerHTML = warns.map((w) => `<div class="demo-warn">${esc(w)}</div>`).join("");
    let node = new Uint8Array(32);
    const rows = [`<tr><td>0</td><td><i>${T("（根）", "(root)")}</i></td><td>—</td><td><code>0x00…00</code></td></tr>`];
    let parentName = "", path = [];
    for (let i = labels.length - 1; i >= 0; i--) {
      const lh = E.keccak256(E.utf8(labels[i]));
      node = E.keccak256(E.concat(node, lh));
      parentName = labels.slice(i).join(".");
      path.push({ label: labels[i], lh, node, name: parentName });
      rows.push(`<tr${i === 0 ? ' class="hl"' : ""}><td>${labels.length - i}</td><td><b>${esc(labels[i])}</b> → ${esc(parentName)}</td><td><code>${E.short(E.hex0x(lh), 5)}</code></td><td><code>${E.short(E.hex0x(node), 5)}</code></td></tr>`);
    }
    $(".nb-steps").innerHTML = `<table><tr><th>${T("层", "Level")}</th><th>${T("标签 → 名字", "Label → name")}</th><th>labelhash = keccak256(label)</th><th>node = keccak256(parent ‖ labelhash)</th></tr>${rows.join("")}</table>
      <div style="margin-top:6px"><b>namehash(${esc(name || '""')})</b> = <code style="word-break:break-all">${E.hex0x(node)}</code></div>`;
    const last = path[path.length - 1];
    $(".nb-math").innerHTML = last && path.length >= 2
      ? mathLine(String.raw`\begin{aligned}&\text{namehash}(\texttt{${tx(last.name)}}) \\ &= \text{keccak256}\big(\text{namehash}(\texttt{${tx(path[path.length - 2].name)}}) \\ &\qquad \|\, \text{keccak256}(\texttt{${tx(last.label)}})\big)\end{aligned}`)
      : mathLine(String.raw`\begin{aligned}&\text{namehash}(\texttt{${tx(last ? last.name : "")}}) \\ &= \text{keccak256}\big(\underbrace{00\cdots00}_{32\ \text{${T("字节", "bytes")}}} \\ &\qquad \|\, \text{keccak256}(\texttt{${tx(last ? last.label : "")}})\big)\end{aligned}`);
    const rec = RECORDS[name];
    const items = [];
    if (labels.length === 2 && labels[1] === "eth" && labels[0]) {
      const id = E.bytesToBig(E.keccak256(E.utf8(labels[0]))).toString();
      items.push([T(".eth 注册器里的 ERC-721 编号", "ERC-721 id in the .eth registrar"), `${id.slice(0, 10)}…${id.slice(-6)} (${id.length} ${T("位", "digits")})`, "acc"]);
    }
    if (labels.length && labels.every(Boolean)) { const w = E.bytesToBig(node).toString(); items.push([T("包装后的 ERC-1155 编号", "ERC-1155 id once wrapped"), `${w.slice(0, 10)}…${w.slice(-6)}`]); }
    items.push([T("模拟注册表", "Simulated registry"), rec ? `${T("所有者", "owner")} ${esc(WHO[rec[0]])} · addr → ${esc(WHO[rec[1]])} ${E.short(rec[1], 4)}` : T("没有记录", "no record"), rec && rec[0] === MAL ? "neg" : rec ? "pos" : ""]);
    if (rec) items.push([T("说明", "Note"), esc(rec[2])]);
    // these values are phrases and long numbers, not headline figures: render them smaller so they fit a stat card
    $(".nb-stats").innerHTML = stats(items.map(([k, v, c]) => [k, `<span style="font-size:.62em;line-height:1.4;display:block;word-break:break-word">${v}</span>`, c]));
  };
  inp.addEventListener("input", draw);
  $(".nb-pre").addEventListener("click", (e) => { const b = e.target.closest("[data-name]"); if (!b) return; root.querySelectorAll(".nb-pre button").forEach((x) => x.classList.toggle("on", x === b)); inp.value = b.dataset.name; draw(); });
  draw();
}
