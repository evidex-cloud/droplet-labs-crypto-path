// dapp-frontend — Sign-In with Ethereum (EIP-4361) end to end. The message text is built field by field, hashed the EIP-191 way
// (keccak256("\x19Ethereum Signed Message:\n" + length + message)) and signed with a public teaching key; the "server" recovers the
// address and runs the checks a real backend must run (domain, nonce, chain, expiry). Hash and signature are real (_eth.js,
// cross-checked against ethers v6); the wallet, the page origins and the server are simulated. No network.
import * as E from "./_eth.js";
import { seg, onSeg, stats, hexFields, mathLine, logLine, esc } from "./_viz.js";

const ISSUED = "2026-09-21T14:13:20Z", ISSUED_S = 1790000000; // fixed example clock
const SHOP_DOMAIN = "harbor.example";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const KEYS = { sam: { ...E.cast("sam"), label: T("萨姆", "Sam") }, remi: { ...E.cast("remi"), label: T("雷米", "Remi") } };
  let who = "sam", origin = "shop", chain = 84532, expiry = true, nonce = "k7Rj2m9QpX", clock = ISSUED_S;
  let signed = null; const used = new Set(); const issued = new Set([nonce]);
  const rnd = E.rng(4361);
  const newNonce = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < 10; i++) s += A[Math.floor(rnd() * A.length)]; return s; };
  const iso = (s) => new Date(s * 1000).toISOString().replace(".000", "");

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("用以太坊登录（SIWE）：一条消息、一个签名、服务器的五项检查", "Sign-In with Ethereum: one message, one signature, five server checks")}</div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("登录的账户（教学密钥）", "Account signing in (teaching key)")}</div>${seg("df-who", [["sam", KEYS.sam.label], ["remi", KEYS.remi.label]], who)}</div>
      <div><div class="demo-label">${T("请求签名的网页", "Page asking for the signature")}</div>${seg("df-origin", [["shop", "harbor.example"], ["mallory", "harbor-cup-rewards.example"]], origin)}</div>
      <div><div class="demo-label">Chain ID</div>${seg("df-chain", [["84532", "84532 · Base Sepolia"], ["8453", "8453 · Base"]], String(chain))}</div>
      <div><div class="demo-label">${T("过期时间", "Expiration")}</div>${seg("df-exp", [["on", T("10 分钟", "10 minutes")], ["off", T("不设", "none")]], "on")}</div>
    </div>
    <div class="demo-field"><label class="demo-label" for="df-stmt">${T("声明（statement）", "Statement")}</label><input class="demo-inp" id="df-stmt" value="Sign in to the Harbor shop." autocomplete="off"></div>
    <div class="demo-label">${T("钱包里显示的原文（EIP-4361）", "The exact text the wallet shows (EIP-4361)")}</div>
    <pre class="code" data-lang="text"><code class="df-msg"></code></pre>
    <div class="df-wallet"></div>
    <div class="df-hash"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-a="nonce">${T("服务器发一个新 nonce", "Server issues a new nonce")}</button>
      <button type="button" class="demo-btn on" data-a="sign">${T("① 在钱包里签名", "① Sign in the wallet")}</button>
      <button type="button" class="demo-btn" data-a="verify">${T("② 服务器验证", "② Server verifies")}</button>
      <button type="button" class="demo-btn" data-a="replay">${T("重放同一签名", "Replay the same signature")}</button>
      <button type="button" class="demo-btn" data-a="tamper">${T("签完后加一个字符", "Add one character after signing")}</button>
      <button type="button" class="demo-btn" data-a="wait">${T("等 15 分钟", "Wait 15 minutes")}</button>
    </div>
    <div class="df-stats"></div>
    <div class="demo-log df-log"></div>
    <p class="demo-tip">${T("试试：先 ① 再 ②，登录成功；再点“重放”——nonce 已用过，被拒。把网页换成马洛里的站点：消息里写的是 harbor.example，但请求来自别的域名，钱包应当警告；如果萨姆照签，马洛里就能拿着这个签名冒充萨姆登录真正的商店。注意 SIWE 签名本身动不了任何代币。", "Try it: ① then ② logs in; then replay — the nonce is spent, rejected. Switch the page to Mallory's site: the message says harbor.example but the request comes from another origin, so the wallet should warn; if Sam signs anyway, Mallory can use the signature to log in to the real shop as Sam. Note that a SIWE signature itself can move no tokens.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".df-log");

  const build = (stmt = $("#df-stmt").value) => {
    const lines = [`${SHOP_DOMAIN} wants you to sign in with your Ethereum account:`, KEYS[who].address, "", stmt, "", `URI: https://${SHOP_DOMAIN}/login`, "Version: 1", `Chain ID: ${chain}`, `Nonce: ${nonce}`, `Issued At: ${ISSUED}`];
    if (expiry) lines.push(`Expiration Time: ${iso(ISSUED_S + 600)}`);
    return lines.join("\n");
  };
  const draw = () => {
    const msg = build();
    $(".df-msg").textContent = msg;
    const pageHost = origin === "shop" ? SHOP_DOMAIN : "harbor-cup-rewards.example";
    $(".df-wallet").innerHTML = pageHost === SHOP_DOMAIN
      ? `<div class="demo-log ok">${T("钱包：请求来自 harbor.example，与消息中的域一致。", "Wallet: the request comes from harbor.example, matching the domain in the message.")}</div>`
      : `<div class="demo-warn">⚠ ${T("钱包警告：这个页面（harbor-cup-rewards.example）在请你登录另一个网站（harbor.example）。这是典型的钓鱼。", "Wallet warning: this page (harbor-cup-rewards.example) is asking you to sign in to a different site (harbor.example). This is classic phishing.")}</div>`;
    const bytes = E.utf8(msg);
    const h =E.hex0x(E.hashMessage(msg));
    $(".df-hash").innerHTML = hexFields([
      { hex: E.hex(E.utf8("\x19Ethereum Signed Message:\n")), label: T("EIP-191 前缀（0x19 + 文本 + 换行）", "EIP-191 prefix (0x19 + text + newline)"), cls: 5 },
      { hex: E.hex(E.utf8(String(bytes.length))), label: T(`长度 “${bytes.length}”（十进制数字的 ASCII）`, `length “${bytes.length}” (ASCII digits)`), cls: 4 },
      { hex: E.hex(bytes), label: T(`消息本身（${bytes.length} 字节）`, `the message (${bytes.length} bytes)`), cls: 0 },
    ], { wrap: 64 }) + mathLine(String.raw`\text{keccak256}(\text{prefix} \,\|\, ${bytes.length} \,\|\, m) = \texttt{${h.slice(0, 12)}}\ldots\texttt{${h.slice(-6)}}`);
    $(".df-stats").innerHTML = stats([
      [T("服务器时钟", "Server clock"), iso(clock).slice(11, 19) + " UTC"],
      [T("已发出的 nonce", "Nonces issued"), String(issued.size)],
      [T("已用掉的 nonce", "Nonces used"), String(used.size)],
      [T("签名", "Signature"), signed ? E.short(signed.sig.sig, 5) : "—", signed ? "pos" : ""],
    ]);
  };

  // what a backend must check before creating a session
  const verify = (msg, sig, label) => {
    const fields = Object.fromEntries(msg.split("\n").filter((l) => l.includes(": ")).map((l) => [l.slice(0, l.indexOf(": ")), l.slice(l.indexOf(": ") + 2)]));
    const claimed = msg.split("\n")[1];
    const rec = E.recoverAddress(E.hashMessage(msg), sig.sig);
    const checks = [
      [T("签名恢复出的地址 = 消息里的地址", "recovered address = address in the message"), rec.toLowerCase() === claimed.toLowerCase(), E.short(rec, 4)],
      [T("域 = harbor.example", "domain = harbor.example"), msg.startsWith(SHOP_DOMAIN + " "), SHOP_DOMAIN],
      [T("链 ID 可接受（84532 或 8453）", "chain id accepted (84532 or 8453)"), ["84532", "8453"].includes(fields["Chain ID"]), fields["Chain ID"]],
      [T("nonce 是本服务器发的且未用过", "nonce issued by this server and unused"), issued.has(fields.Nonce) && !used.has(fields.Nonce), fields.Nonce],
      [T("未过期", "not expired"), !fields["Expiration Time"] || Date.parse(fields["Expiration Time"]) / 1000 > clock, fields["Expiration Time"] || T("无", "none")],
    ];
    const ok = checks.every((c) => c[1]);
    logLine(log, `<b>${esc(label)}</b>`);
    for (const [name, pass, detail] of checks) logLine(log, `${pass ? "✓" : "✗"} ${esc(name)} · <code>${esc(detail)}</code>`, pass ? "ok" : "bad");
    if (ok) { used.add(fields.Nonce); logLine(log, `→ ${T("会话已建立：", "session created for")} ${E.short(claimed, 4)} · ${T("nonce 作废", "nonce retired")}`, "ok"); }
    else logLine(log, `→ ${T("拒绝登录", "login refused")}`, "bad");
    draw();
  };

  const act = {
    nonce: () => { nonce = newNonce(); issued.add(nonce); signed = null; logLine(log, `${T("服务器", "Server")}: GET /api/nonce → <code>${nonce}</code>`); draw(); },
    sign: () => {
      const msg = build();
      const sig = E.signMessage(msg, KEYS[who].key);
      signed = { msg, sig, origin };
      logLine(log, `${T("钱包", "Wallet")}: personal_sign · r = ${E.short("0x" + sig.r.toString(16).padStart(64, "0"), 4)}, s = ${E.short("0x" + sig.s.toString(16).padStart(64, "0"), 4)}, v = ${sig.v} · ${T("不是交易，没有 Gas，动不了代币", "not a transaction: no gas, cannot move tokens")} · ${T("教学密钥，公开，切勿存入资金", "teaching key — public, never fund it")}`, origin === "shop" ? "" : "warn");
      if (origin !== "shop") logLine(log, T("马洛里的页面拿到了一个对 harbor.example 有效的登录签名。", "Mallory's page now holds a login signature that is valid for harbor.example."), "bad");
      draw();
    },
    verify: () => { if (!signed) return logLine(log, T("先签名（①）。", "Sign first (①)."), "warn"); verify(signed.msg, signed.sig, signed.origin === "shop" ? T("萨姆的浏览器提交", "submitted by Sam's browser") : T("马洛里提交", "submitted by Mallory")); },
    replay: () => { if (!signed) return logLine(log, T("先签名（①）。", "Sign first (①)."), "warn"); verify(signed.msg, signed.sig, T("重放同一条消息和签名", "replaying the same message and signature")); },
    tamper: () => { if (!signed) return logLine(log, T("先签名（①）。", "Sign first (①)."), "warn"); const L = signed.msg.split("\n"); L[3] = L[3] + "!"; verify(L.join("\n"), signed.sig, T("签名之后，声明末尾被加了一个“!”", "a “!” appended to the statement after signing")); },
    wait: () => { clock += 900; logLine(log, `${T("服务器时钟前进到", "Server clock now")} ${iso(clock).slice(11, 19)} UTC`); draw(); },
  };
  root.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => act[b.dataset.a]()));
  const re = () => { signed = null; draw(); };
  onSeg(root, "df-who", (v) => { who = v; re(); });
  onSeg(root, "df-origin", (v) => { origin = v; re(); });
  onSeg(root, "df-chain", (v) => { chain = +v; re(); });
  onSeg(root, "df-exp", (v) => { expiry = v === "on"; re(); });
  $("#df-stmt").addEventListener("input", re);
  draw();
}
