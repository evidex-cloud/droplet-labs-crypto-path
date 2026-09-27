// threat-model — attack-tree calculator for three Harbor goals. OR nodes cost their cheapest child, AND nodes the sum;
// the root is the cheapest attack path. Defenses switch leaf costs (∞ = the path no longer exists). Rational-attacker
// test: attack pays iff (1 − q)·V > C. Engine numbers: _defi.cpGetAmountIn (buying the 4M-HBR quorum),
// _defi.cpGetAmountOut (dumping unbacked HBR into the launch pool). All other leaf costs are labelled assumptions the
// reader can edit. Illustrative values: HBR $0.02, ETH $2,700. No network.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, esc, fmt } from "./_viz.js";

const INF = Infinity;
const QUORUM = D.cpGetAmountIn(4_000_000, 100_000, 5_000_000);             // ≈ 401,203.61
const DUMP_ALL = D.cpGetAmountOut(100_000_000, 5_000_000, 100_000);        // ≈ 95,224
const DUMP_4H = D.cpGetAmountOut(1_000_000 + 250_000 * 4, 5_000_000, 100_000); // ≈ 28,510

const L = (zh, en) => ({ zh, en });
const leaf = (id, label, cost, mit = {}, engine = false) => ({ id, type: "leaf", label, cost, mit, engine });
const node = (id, type, label, children) => ({ id, type, label, children });

const TREES = {
  treasury: {
    name: L("掏空金库", "Drain the treasury"),
    value: () => 227_000,
    valueNote: L("金库约 22.7 万美元（示意）", "treasury ≈ $227,000 (illustrative)"),
    mits: [
      ["snap", L("按快照计票（ERC20Votes）", "snapshot voting (ERC20Votes)")],
      ["guard", L("守护者 + 公开的 2 天时间锁", "guardian + public 2-day timelock")],
      ["handover", L("金库交给 DAO（Safe 只能取消/暂停）", "treasury handed to the DAO (Safe can only cancel/pause)")],
      ["hw", L("硬件签名、独立设备", "hardware signers, separate devices")],
      ["tl48", L("Safe 的 48 小时时间锁 + 告警", "48 h timelock on the Safe + alerts")],
      ["audit", L("审计 + 不变式测试", "audit + invariant tests")],
    ],
    root: node("root", "or", L("掏空金库", "Drain the treasury"), [
      node("A", "and", L("A · 赢下一次恶意投票", "A · win a malicious vote"), [
        node("A1", "or", L("A1 · 拿到 ≥ 400 万票并过半", "A1 · ≥ 4M votes and a majority"), [
          leaf("a1", L("闪电贷借票", "flash-loan the votes"), 2_000, { snap: INF }),
          leaf("a2", L("快照前在资金池买 400 万 HBR", "buy 4M HBR on the pool before the snapshot"), QUORUM, {}, true),
          leaf("a3", L("租借或贿买委托票", "rent or bribe delegated votes"), 80_000),
        ]),
        leaf("a4", L("通过时间锁而不被取消", "get through the timelock without a cancel"), 0, { guard: 150_000 }),
      ]),
      node("B", "and", L("B · 在 Safe 还管金库时夺取它", "B · seize the Safe while it holds the treasury"), [
        leaf("b0", L("Safe 仍能动用金库", "the Safe can still move the treasury"), 0, { handover: INF }),
        leaf("b1", L("签名人 1", "signer 1"), 20_000),
        leaf("b2", L("签名人 2（无独立设备时随 1 一起失守）", "signer 2 (falls with 1 unless on a separate device)"), 0, { hw: 20_000 }),
        leaf("b3", L("签名人 3（无独立设备时随 1 一起失守）", "signer 3 (falls with 1 unless on a separate device)"), 0, { hw: 20_000 }),
        leaf("b4", L("熬过 48 小时队列无人察觉", "sit through a 48 h queue unnoticed"), 0, { tl48: 150_000 }),
      ]),
      leaf("C", L("C · 利用 Governor、Timelock 或策略里的漏洞", "C · exploit a bug in the Governor, Timelock or a strategy"), 50_000, { audit: 250_000 }),
      leaf("D", L("D · 腐化 Base 安全委员会（示意，难以定价）", "D · corrupt Base's Security Council (illustrative, hard to price)"), 5_000_000),
    ]),
  },
  supply: {
    name: L("在 Solana 上铸出无背书的 HBR", "Mint unbacked HBR on Solana"),
    value: (m) => (m.rate ? DUMP_4H : DUMP_ALL),
    valueNote: L("砸进资金池能换出的 USDC（限速时按 4 小时计）", "USDC the dump can pull from the pool (4 h under a rate limit)"),
    mits: [
      ["multi", L("2 个必需 + 3 选 2 可选验证者", "2 required + 2 of 3 optional verifiers")],
      ["rate", L("限速：100 万 + 每小时 25 万 HBR", "rate limit: 1M + 250k HBR per hour")],
      ["audit", L("验证代码审计", "audit of the verification code")],
      ["cfg", L("配置改动走 DAO 时间锁", "config changes through the DAO timelock")],
    ],
    root: node("root", "or", L("铸出无背书的 HBR", "Mint unbacked HBR"), [
      node("F", "or", L("F · 伪造一条跨链消息", "F · forge a cross-chain message"), [
        leaf("f1", L("骗过唯一的验证者（1-of-1 配置）", "fool the single verifier (1-of-1 setting)"), 20_000, { multi: INF }),
        node("F2", "and", L("攻破 2 个必需 + 2 个可选验证者", "compromise 2 required + 2 optional verifiers"), [
          leaf("f2", L("必需验证者 1", "required verifier 1"), 20_000),
          leaf("f3", L("必需验证者 2", "required verifier 2"), 20_000),
          leaf("f4", L("可选验证者 A", "optional verifier A"), 20_000),
          leaf("f5", L("可选验证者 B", "optional verifier B"), 20_000),
        ]),
      ]),
      leaf("G", L("G · 利用验证代码漏洞（Nomad、Liquid 式）", "G · exploit a verification bug (Nomad, Liquid style)"), 50_000, { audit: 250_000 }),
      leaf("H", L("H · 改掉验证者配置", "H · change the verifier setting"), 60_000, { cfg: 230_000 }),
    ]),
  },
  players: {
    name: L("通过 Harbor 自己的网站掏空玩家", "Drain players through Harbor's own site"),
    value: () => 50_000,
    valueNote: L("一天访客签下的授权（假设）", "approvals signed by one day of visitors (assumed)"),
    mits: [
      ["ipfs", L("IPFS 发布 + ENS + 注册商锁", "IPFS release + ENS + registrar lock")],
      ["deps", L("锁定并审查依赖 + 签名构建", "pinned, reviewed dependencies + signed builds")],
      ["2fa", L("硬件 2FA、独立部署角色", "hardware 2FA, separate deploy role")],
      ["wallet", L("精确授权、可读 EIP-712、钱包模拟、通行密钥限额", "exact approvals, readable EIP-712, simulation, passkey limits")],
    ],
    root: node("root", "and", L("通过网站掏空玩家", "Drain players through the site"), [
      node("P1", "or", L("P1 · 让网站提供恶意页面", "P1 · serve a malicious page"), [
        leaf("p1", L("劫持域名或 DNS", "hijack the domain or DNS"), 10_000, { ipfs: 100_000 }),
        leaf("p2", L("投毒一个 JavaScript 依赖", "poison a JavaScript dependency"), 20_000, { deps: 150_000 }),
        leaf("p3", L("接管托管或部署账户", "take over the hosting or deploy account"), 10_000, { "2fa": 100_000 }),
      ]),
      leaf("p4", L("让有害签名骗过钱包", "get a harmful signature past the wallet"), 0, { wallet: 40_000 }),
    ]),
  },
};
const DEFAULT_ON = { treasury: ["snap", "guard", "handover", "hw", "tl48", "audit"], supply: ["multi", "rate", "audit", "cfg"], players: ["ipfs", "deps", "2fa", "wallet"] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const N = (l) => (en ? l.en : l.zh);
  let tree = "treasury", sel = null;
  const on = {};
  for (const [k, list] of Object.entries(DEFAULT_ON)) on[k] = Object.fromEntries(TREES[k].mits.map(([m]) => [m, list.includes(m)]));
  const override = {}; // tree:leafId -> cost set by the reader
  const money = (v) => (v === INF ? "∞" : "$" + fmt(v, 4));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("攻击树计算器：最便宜的攻击路径", "Attack-tree calculator: the cheapest attack path")}</div>
    <div class="demo-row"><span class="demo-label">${T("目标", "Goal")}</span>
      ${seg("tm-tree", Object.entries(TREES).map(([k, t]) => [k, N(t.name)]), tree)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn tm-all-on">${T("全部防御打开（Harbor 的设计）", "all defenses on (Harbor's design)")}</button><button type="button" class="demo-btn tm-all-off">${T("全部关闭（雷米的初稿）", "all off (Remi's first draft)")}</button></div>
    <div class="tm-mits"></div>
    <div class="demo-grid">
      ${slider("tm-q", T("及时被抓住的概率 q", "Chance of being caught in time, q"), 0, 0.99, 0.01, 0.5)}
      ${slider("tm-leaf", T("所选叶子的成本（对数，你的假设）", "Selected leaf's cost (log, your assumption)"), 2, 7, 0.01, 4)}
    </div>
    <p class="demo-meta tm-selnote"></p>
    <div class="tm-stats"></div>
    <div class="tm-math"></div>
    <div class="tm-tree"></div>
    <p class="demo-tip">${T("试试：先点“全部关闭”，看最便宜的路径有多便宜；再一个个打开防御，看路径怎样换到别的分支。点任意叶子可以改它的成本——除标“引擎”的以外，都是 Harbor 的假设。", "Try it: press “all off” to see how cheap the cheapest path is, then switch defenses on one by one and watch the path jump to another branch. Click any leaf to change its cost — apart from the one marked “engine”, every cost is Harbor's assumption.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let q = 0.5;
  const leafCost = (l) => {
    const key = tree + ":" + l.id;
    if (key in override) return override[key];
    let c = l.cost;
    for (const [m, v] of Object.entries(l.mit)) if (on[tree][m]) c = v;
    return c;
  };
  const evalNode = (n) => {
    if (n.type === "leaf") return { cost: leafCost(n), n };
    const kids = n.children.map(evalNode);
    const cost = n.type === "or" ? Math.min(...kids.map((k) => k.cost)) : kids.reduce((s, k) => s + k.cost, 0);
    return { cost, n, kids };
  };
  const markPath = (r, onPath, set) => {
    if (onPath) set.add(r.n.id);
    if (!r.kids) return;
    if (r.n.type === "and") r.kids.forEach((k) => markPath(k, onPath, set));
    else { const best = r.kids.reduce((a, b) => (b.cost < a.cost ? b : a)); r.kids.forEach((k) => markPath(k, onPath && k === best, set)); }
  };
  const render = (r, set, depth) => {
    const n = r.n, isLeaf = n.type === "leaf", inPath = set.has(n.id);
    const tag = isLeaf ? "" : `<span class="tag">${n.type === "or" ? T("或 OR", "OR") : T("且 AND", "AND")}</span> `;
    const cost = `<span class="tag ${r.cost === INF ? "ok" : inPath ? "bad" : ""}">${money(r.cost)}</span>`;
    const label = isLeaf ? `<button type="button" class="demo-btn tm-leaf${sel === n.id ? " on" : ""}" data-leaf="${n.id}">${esc(N(n.label))}</button>${n.engine ? ` <span class="tag hl">${T("引擎", "engine")}</span>` : ""}` : `<b>${esc(N(n.label))}</b>`;
    const row = `<div class="tm-row" style="margin-left:${depth * 18}px;padding:3px 6px;border-left:3px solid ${inPath ? "var(--red)" : "var(--line)"}">${tag}${label} ${cost}</div>`;
    return row + (r.kids ? r.kids.map((k) => render(k, set, depth + 1)).join("") : "");
  };
  const findLeaf = (n, id) => (n.type === "leaf" ? (n.id === id ? n : null) : n.children.map((c) => findLeaf(c, id)).find(Boolean) || null);
  const draw = () => {
    const t = TREES[tree];
    $(".tm-mits").innerHTML = t.mits.map(([m, lab]) => `<button type="button" class="demo-btn tm-mit${on[tree][m] ? " on" : ""}" data-m="${m}">${on[tree][m] ? "✓ " : ""}${esc(N(lab))}</button>`).join("");
    const r = evalNode(t.root), set = new Set();
    markPath(r, true, set);
    const V = t.value(on[tree]), C = r.cost;
    const ev = C === INF ? -INF : (1 - q) * V - C;
    $(".tm-stats").innerHTML = stats([
      [T("最便宜的攻击路径 C", "Cheapest path C"), money(C), "acc"],
      [T("可拿走的价值 V", "Value at stake V"), money(V)],
      [T("攻击者期望收益", "Attacker's expected profit"), ev === -INF ? "−∞" : (ev < 0 ? "−$" : "$") + fmt(Math.abs(ev), 4), ev > 0 ? "neg" : "pos"],
      [T("结论", "Verdict"), ev > 0 ? T("攻击划算", "attack pays") : T("攻击不划算", "attack doesn't pay"), ev > 0 ? "neg" : "pos"],
    ]);
    const Ctex = C === INF ? String.raw`\infty` : String.raw`\$\text{${fmt(C, 4)}}`;
    $(".tm-math").innerHTML = mathLine(String.raw`\mathbb{E}[\Pi] = (1 - q)\,V - C = (1 - ${q.toFixed(2)}) \times \$\text{${fmt(V, 4)}} - ${Ctex} = ${ev === -INF ? String.raw`-\infty` : (ev < 0 ? "-" : "") + String.raw`\$\text{` + fmt(Math.abs(ev), 4) + "}"}`)
      + `<p class="demo-meta">${esc(N(t.valueNote))}</p>`;
    $(".tm-tree").innerHTML = render(r, set, 0);
    const lf = sel ? findLeaf(t.root, sel) : null;
    if (lf) {
      const c = leafCost(lf);
      $(".tm-selnote").textContent = T(`已选：${lf.label.zh} —— 当前成本 ${money(c)}。拖动上面的滑块来改它。`, `Selected: ${lf.label.en} — current cost ${money(c)}. Drag the slider above to change it.`);
    } else $(".tm-selnote").textContent = T("点树里的任意叶子，再用滑块改它的成本。", "Click any leaf in the tree, then use the slider to change its cost.");
  };
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-leaf]"), m = e.target.closest("[data-m]");
    if (b && root.contains(b)) {
      sel = b.dataset.leaf;
      const lf = findLeaf(TREES[tree].root, sel), c = leafCost(lf);
      const el = root.querySelector("#tm-leaf");
      el.value = c === INF ? 7 : Math.log10(Math.max(c, 100));
      const out = root.querySelector("#tm-leaf-v"); if (out) out.textContent = money(c);
      draw();
    } else if (m && root.contains(m)) {
      const k = m.dataset.m; on[tree][k] = !on[tree][k];
      for (const key of Object.keys(override)) if (key.startsWith(tree + ":")) delete override[key];
      draw();
    }
  });
  $(".tm-all-on").addEventListener("click", () => { for (const k of Object.keys(on[tree])) on[tree][k] = true; clearOv(); draw(); });
  $(".tm-all-off").addEventListener("click", () => { for (const k of Object.keys(on[tree])) on[tree][k] = false; clearOv(); draw(); });
  const clearOv = () => { for (const key of Object.keys(override)) if (key.startsWith(tree + ":")) delete override[key]; };
  bindSliders(root, { "tm-q": (v) => (+v).toFixed(2) }, (vals) => { q = vals["tm-q"]; draw(); });
  const leafSlider = root.querySelector("#tm-leaf"), leafOut = root.querySelector("#tm-leaf-v");
  leafOut.textContent = "—";
  leafSlider.addEventListener("input", () => {
    const c = Math.round(10 ** +leafSlider.value);
    leafOut.textContent = "$" + fmt(c, 3);
    if (sel) { override[tree + ":" + sel] = c; draw(); }
  });
  onSeg(root, "tm-tree", (v) => { tree = v; sel = null; draw(); });
}
