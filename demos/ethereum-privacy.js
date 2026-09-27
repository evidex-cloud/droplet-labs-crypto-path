// ethereum-privacy — stealth addresses (ERC-5564 scheme 1, secp256k1, view tags) computed for real with _eth.js:
// Sam publishes a meta-address (ERC-6538 registry), Remi derives a one-time address for a 0.005 ETH thank-you and announces it,
// Sam scans the announcements with the viewing key and derives the spending key. Keys are teaching keys (public, never fund
// them); the chain, the registry and the announcer contract are simulated (no network).
import * as E from "./_eth.js";
import { seqDiagram, hexFields, stats, stepper, bindStepper, esc } from "./_viz.js";

const hx = (b) => E.hex(b);
const TOPIC0 = E.eventTopic("Announcement(uint256,address,address,bytes,bytes)");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const kS = E.demoKey("crypto-path:sam-spend"), kV = E.demoKey("crypto-path:sam-view");
  const meta = E.stealthMetaAddress(kS, kV);
  const remi = E.cast("remi"), sam = E.cast("sam");
  let payN = 1, pay = null, scan = null, step = 0;

  const newPayment = () => {
    const r = E.demoKey("crypto-path:remi-ephemeral-" + payN);
    const s = E.stealthSend(meta.spendPub, meta.viewPub, r);
    const S = E.pointMul(r, meta.viewPub);
    pay = { r, ...s, shared: E.pointHex(S) };
    scan = null;
  };
  const runScan = () => { // 40 announcements from other people + Remi's, scanned with Sam's viewing key
    const rnd = E.rng(5564 + payN), list = [];
    for (let i = 0; i < 40; i++) list.push({ R: E.pointMul(E.demoKey(`crypto-path:decoy-${payN}-${i}`)), tag: Math.floor(rnd() * 256), addr: "0x" + E.keccakHex("decoy-addr-" + i).slice(-40), mine: false });
    list.splice(Math.floor(rnd() * 41), 0, { R: pay.ephemeralPub, tag: pay.viewTag, addr: pay.stealthAddress, mine: true });
    let ecdh = 0, derived = 0, found = null;
    for (const a of list) {
      ecdh++;
      // view-tag check first (255 of 256 strangers stop here); on a tag match the engine derives the address and compares
      // it with the announced one, so a view-tag false positive comes back as match: false
      const res = E.stealthScan(kS, kV, a.R, a.tag, a.addr);
      if (res.reason === "view tag differs") continue;
      derived++;
      if (res.match) found = { ...res, index: list.indexOf(a) };
    }
    const keyOk = found && E.addressOf(found.stealthKey) === pay.stealthAddress;
    scan = { n: list.length, ecdh, derived, found, keyOk };
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("隐身地址：雷米付钱给一个只有萨姆认得出的地址", "Stealth addresses: Remi pays an address only Sam can recognize")}</div>
    <div class="ep-seq"></div>
    ${stepper("ep-st", 7, lang)}
    <div class="demo-block ep-panel"></div>
    <div class="demo-btns"><button type="button" class="demo-btn ep-new">${T("再付一次（新的临时密钥 → 新地址）", "Pay again (new ephemeral key → new address)")}</button></div>
    <p class="demo-meta">${T("secp256k1 运算是真实的（ERC-5564 方案 1 的构造）。教学密钥——公开的，切勿存入资金。注册表、公告合约和转账为模拟（无网络）。", "The secp256k1 arithmetic is real (the ERC-5564 scheme-1 construction). Teaching keys — public, never fund them. Registry, announcer and transfer are simulated (no network).")}</p>
    <p class="demo-tip">${T("看什么：每按一次“再付一次”，雷米都算出一个全新的地址，旁观者无法把它们和萨姆或彼此连起来。最后一步里，查看标签让萨姆对 41 条公告大约只做一次完整推导，其余在比对一个字节后就被丢掉。再看第 6 步的公告：调用者一栏写着雷米——发送方是看得见的。", "What to notice: every “pay again” gives a brand-new address that no observer can tie to Sam or to the others. In the last step the view tag lets Sam fully derive only about one of 41 announcements; the rest are dropped after comparing a single byte. And look at the announcement in step 6: its caller field names Remi — the sender stays visible.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const actors = [
    { id: "s", label: T("萨姆", "Sam"), sub: T("收款人", "recipient"), cls: "hl" },
    { id: "g", label: "ERC-6538", sub: T("元地址注册表", "registry") },
    { id: "r", label: T("雷米", "Remi"), sub: T("付款人", "sender"), cls: "box2" },
    { id: "a", label: "ERC-5564", sub: T("公告合约", "announcer") },
    { id: "x", label: T("隐身地址", "Stealth addr."), sub: T("一次性", "one-time"), cls: "ok" },
  ];
  const msgs = [
    { from: "s", to: "g", label: "registerKeys(1, meta)" },
    { from: "r", to: "g", label: "stealthMetaAddressOf(Sam, 1)" },
    { from: "r", to: "r", label: T("r, R = rG, S = r·K_view", "r, R = rG, S = r·K_view"), self: true, cls: "hl" },
    { from: "r", to: "r", label: "P = K_spend + H(S)·G", self: true, cls: "hl" },
    { from: "r", to: "x", label: "0.005 ETH", cls: "btc" },
    { from: "r", to: "a", label: "announce(1, addr, R, tag)" },
    { from: "s", to: "s", label: T("扫描：k_view·R → 标签 → 密钥", "scan: k_view·R → tag → key"), self: true, cls: "ok" },
  ];

  const panel = (i) => {
    const sh = pay.hashedSecret.slice(2);
    switch (i) {
      case 0: return `<p>${T("萨姆有两把私钥：花费密钥 k_spend 和查看密钥 k_view。萨姆把两把公钥拼成一个“元地址”（66 字节），在 ERC-6538 注册表里登记一次。付款人只需要这一个元地址。", "Sam holds two private keys: a spending key k_spend and a viewing key k_view. Sam concatenates the two public keys into a 66-byte stealth meta-address and registers it once in the ERC-6538 registry. Payers only ever need this one string.")}</p>
        ${hexFields([{ hex: hx(E.pubkeyBytes(meta.spendPub)), label: "K_spend", cls: 0 }, { hex: hx(E.pubkeyBytes(meta.viewPub)), label: "K_view", cls: 1 }], { wrap: 44 })}
        <div class="kv"><span class="k">${T("元地址", "meta-address")}</span><span class="v"><code>${esc(E.short(meta.meta, 14))}</code></span></div>
        <div class="kv"><span class="k">${T("注册调用", "registry call")}</span><span class="v"><code>0x${E.selector("registerKeys(uint256,bytes)")} registerKeys(1, meta)</code></span></div>`;
      case 1: return `<p>${T("雷米想给萨姆发 0.005 ETH 的答谢，但不想让任何人把这笔钱和 ", "Remi wants to send Sam a 0.005 ETH thank-you without anyone linking it to ")}<code>${E.short(sam.address, 4)}</code>${T(" 联系起来。雷米从注册表读出萨姆的元地址。", ". Remi reads Sam's meta-address from the registry.")}</p>
        <div class="kv"><span class="k">${T("读取", "read")}</span><span class="v"><code>0x${E.selector("stealthMetaAddressOf(address,uint256)")} stealthMetaAddressOf(${E.short(sam.address, 4)}, 1)</code></span></div>`;
      case 2: return `<p>${T("雷米为这一笔付款随机选一个临时私钥 r，算出 R = r·G（要公开），以及共享秘密 S = r·K_view（只有雷米和萨姆能算出）。对 S 做 keccak256 得到 s_h，它的第一个字节就是查看标签。", "Remi picks a fresh ephemeral key r for this payment, computes R = r·G (to be published) and the shared secret S = r·K_view (which only Remi and Sam can compute). Hashing S with keccak256 gives s_h; its first byte is the view tag.")}</p>
        ${hexFields([{ hex: hx(E.pubkeyBytes(pay.ephemeralPub)), label: T("R = r·G（公开）", "R = r·G (public)"), cls: 4 }, { hex: pay.shared.slice(2), label: T("S = r·K_view（秘密）", "S = r·K_view (secret)"), cls: 2 }], { wrap: 44 })}
        ${hexFields([{ hex: sh.slice(0, 2), label: T("查看标签", "view tag"), cls: 3 }, { hex: sh.slice(2), label: T("s_h 其余部分", "rest of s_h"), cls: 5 }], { wrap: 64 })}`;
      case 3: return `<p>${T("隐身公钥 P = K_spend + s_h·G。它对应的地址，是 keccak256(P) 的后 20 字节——一个从没在链上出现过的地址。", "The stealth public key is P = K_spend + s_h·G. Its address is the last 20 bytes of keccak256(P) — an address that has never appeared on chain.")}</p>
        <div class="kv"><span class="k">${T("隐身地址", "stealth address")}</span><span class="v hl"><code style="word-break:break-all">${pay.stealthAddress}</code></span></div>
        <div class="kv"><span class="k">${T("查看标签", "view tag")}</span><span class="v"><code>0x${pay.viewTag.toString(16).padStart(2, "0")}</code></span></div>`;
      case 4: return `<p>${T("雷米把 0.005 ETH 转到隐身地址。链上看，这是雷米付给一个陌生新地址的普通转账。", "Remi sends 0.005 ETH to the stealth address. On chain it is an ordinary transfer from Remi to an unknown new address.")}</p>
        <div class="kv"><span class="k">from</span><span class="v"><code>${E.short(remi.address, 4)}</code> (${T("雷米，公开", "Remi, public")})</span></div>
        <div class="kv"><span class="k">to</span><span class="v"><code>${E.short(pay.stealthAddress, 4)}</code></span></div>
        <div class="kv"><span class="k">value</span><span class="v">5,000,000,000,000,000 wei = 0.005 ETH</span></div>`;
      case 5: return `<p>${T("雷米再调用公告合约的 announce，发出一个 Announcement 事件，好让萨姆找得到。事件里有 R 和以查看标签开头的 metadata——但没有萨姆。", "Remi calls announce on the announcer contract, which emits an Announcement event so that Sam can find the payment. It carries R and metadata that begins with the view tag — but nothing about Sam.")}</p>
        ${hexFields([{ hex: TOPIC0.slice(2), label: "topic0 = keccak256(Announcement(…))", cls: 0 }, { hex: "0".repeat(63) + "1", label: "topic1: schemeId = 1", cls: 5 }, { hex: "0".repeat(24) + pay.stealthAddress.slice(2).toLowerCase(), label: T("topic2：隐身地址", "topic2: stealth address"), cls: 3 }, { hex: "0".repeat(24) + remi.address.slice(2).toLowerCase(), label: T("topic3：调用者（雷米！）", "topic3: caller (Remi!)"), cls: 2 }], { wrap: 64 })}
        <div class="kv"><span class="k">data</span><span class="v"><code>R = ${E.short(E.pointHex(pay.ephemeralPub), 6)} · metadata = 0x${pay.viewTag.toString(16).padStart(2, "0")}…</code></span></div>`;
      case 6: {
        if (!scan) return `<p>${T("萨姆（或萨姆信任的扫描服务，只拿着 k_view 和 K_spend）逐条检查公告：对每个 R 算 k_view·R 的哈希，比对查看标签。", "Sam — or a scanning service Sam trusts with k_view and K_spend only — checks every announcement: hash k_view·R and compare the view tag.")}</p>
          <div class="demo-btns"><button type="button" class="demo-btn on ep-scan">${T("扫描 41 条公告（真 ECDH）", "Scan 41 announcements (real ECDH)")}</button></div>`;
        if (!scan.found) return `<p>✗</p>`;
        return `<p>${T("扫描完成。", "Scan complete.")}</p>
          ${stats([[T("公告数", "Announcements"), String(scan.n)], [T("ECDH 次数", "ECDH operations"), String(scan.ecdh)], [T("标签吻合、做了完整推导", "Tag matched, fully derived"), String(scan.derived), "acc"], [T("属于萨姆的", "Belonging to Sam"), scan.found ? `#${scan.found.index + 1}` : "—", "pos"]])}
          <div class="kv"><span class="k">${T("萨姆的隐身私钥", "Sam's stealth key")}</span><span class="v"><code>k_spend + s_h mod n = ${E.short("0x" + scan.found.stealthKey.toString(16).padStart(64, "0"), 6)}</code></span></div>
          <div class="kv"><span class="k">addressOf(key) = ${T("隐身地址？", "stealth address?")}</span><span class="v ${scan.keyOk ? "hl" : ""}">${scan.keyOk ? "✓" : "✗"}</span></div>
          <p class="demo-meta">${T("没有查看标签，每条标签吻合与否都得做一次完整推导（再一次标量乘法加一次哈希）。标签只有 1/256 的误报率。", "Without view tags every announcement would need the full derivation (another scalar multiplication and a hash). A one-byte tag lets through only 1 in 256 strangers.")}</p>`;
      }
      default: return "";
    }
  };
  const draw = () => {
    $(".ep-seq").innerHTML = seqDiagram({ actors, msgs, active: step, gap: 38 });
    $(".ep-panel").innerHTML = panel(step) + (step === 6 && scan ? `<div class="demo-out" style="margin-top:8px">${T("谁知道什么：马洛里看到雷米付了 0.005 ETH 给一个新地址，却看不出收款人是萨姆；扫描服务能认出这笔钱，但没有 k_spend 花不了；萨姆若从 0x427a…9081 给这个地址补 Gas，关联就又回来了——要用代付方（paymaster）或中继。", "Who knows what: Mallory sees Remi pay 0.005 ETH to a new address but cannot tell it is Sam's; the scanning service can recognize it but cannot spend without k_spend; if Sam tops up gas from 0x427a…9081, the link is back — use a paymaster or a relayer.")}</div>` : "");
    const b = root.querySelector(".ep-scan");
    if (b) b.addEventListener("click", () => { runScan(); draw(); });
  };
  newPayment();
  bindStepper(root, "ep-st", 7, (i) => { step = i; draw(); });
  $(".ep-new").addEventListener("click", () => { payN++; newPayment(); draw(); });
}
