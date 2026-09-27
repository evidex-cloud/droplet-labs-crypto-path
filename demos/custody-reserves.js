// custody-reserves — proof-of-reserves toy: a Merkle-sum tree over a toy exchange's customer balances (real Keccak-256,
// node = keccak256(hL ‖ sL ‖ hR ‖ sR), sums as int256 words). Pick a customer, verify the inclusion path, then let the
// exchange cheat: omit a customer, or add a fake negative balance, and see which check catches it.
import * as E from "./_eth.js";
import { seg, onSeg, flowDiagram, stats, esc } from "./_viz.js";

const USERS = [["Remi", 25], ["Sam", 75], ["u3", 400], ["u4", 1500], ["u5", 60], ["u6", 940], ["u7", 220], ["u8", 780]];

const word = (s) => E.encodeWord("int256", BigInt(s));
const leafHash = (name, bal) => E.keccak256(E.concat(E.utf8("toy-exchange:" + name), word(bal)));
const nodeHash = (a, b) => E.keccak256(E.concat(a.h, word(a.s), b.h, word(b.s)));

function build(list) {
  let layer = list.map(([name, bal]) => ({ h: leafHash(name, bal), s: bal, name }));
  while (layer.length & (layer.length - 1)) layer.push({ h: new Uint8Array(32), s: 0, name: "∅" });
  const layers = [layer];
  while (layer.length > 1) { const up = []; for (let i = 0; i < layer.length; i += 2) up.push({ h: nodeHash(layer[i], layer[i + 1]), s: layer[i].s + layer[i + 1].s }); layers.push(up); layer = up; }
  return layers;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let who = "Sam", cheat = "honest";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("储备证明玩具：默克尔求和树", "Proof-of-reserves toy: a Merkle-sum tree")}</div>
    <div class="demo-row"><span class="demo-label">${T("我是", "I am")}</span>${seg("cr-who", USERS.map(([n]) => [n, n]), who)}</div>
    <div class="demo-row"><span class="demo-label">${T("交易所", "The exchange")}</span>${seg("cr-cheat", [["honest", T("诚实", "honest")], ["omit", T("漏掉萨姆", "omits Sam")], ["negative", T("塞进一个 −1,000 的假账户", "adds a fake −1,000 account")]], cheat)}</div>
    <div class="cr-tree"></div>
    <div class="cr-stats"></div>
    <div class="demo-log cr-log"></div>
    <p class="demo-meta">${T("玩具交易所，余额单位为 USDC；链上资产为模拟值。哈希为真实的 Keccak-256。", "A toy exchange, balances in USDC; on-chain assets are simulated. Hashes are real Keccak-256.")}</p>
    <p class="demo-tip">${T("看什么：每位客户只能验证自己那条路径。漏掉萨姆时，只有萨姆自己能发现；塞进负余额时，总额变小、资产看似“足额”，只有路径上碰到那个负数的人、并检查“每个和都 ≥ 0”才能发现。", "What to notice: each customer can verify only their own path. When Sam is omitted, only Sam can notice; when a negative balance is slipped in, the total shrinks and the assets look “sufficient” — only customers whose path touches it, and who check that every sum is ≥ 0, can notice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    let list = USERS.map((u) => [...u]);
    if (cheat === "omit") list = list.filter(([n]) => n !== "Sam");
    if (cheat === "negative") list[7] = ["fake", -1000];
    const layers = build(list), rootN = layers[layers.length - 1][0];
    const trueTotal = USERS.reduce((a, [, b]) => a + b, 0);
    const assets = cheat === "honest" ? trueTotal : rootN.s + 100; // the exchange shows just enough
    // proof for "who"
    const leaves = layers[0];
    let idx = leaves.findIndex((l) => l.name === who);
    const path = new Set(), sib = new Set();
    const log = $(".cr-log"); log.innerHTML = "";
    const add = (h, c = "") => { const d = log.ownerDocument.createElement("div"); if (c) d.className = c; d.innerHTML = h; log.appendChild(d); };
    let okIncl = false, nonNeg = true;
    if (idx < 0) {
      add(`✗ ${T(`找不到 ${who} 的叶子：交易所漏掉了这位客户。`, `No leaf for ${who}: the exchange left this customer out.`)}`, "bad");
    } else {
      const bal = USERS.find(([n]) => n === who)[1];
      let cur = { h: leafHash(who, bal), s: bal }, i = idx;
      add(`${T("我的叶子", "my leaf")}: keccak256(${esc(who)} ‖ ${bal}) = <code>${E.short(E.hex0x(cur.h), 5)}</code>`);
      for (let d = 0; d < layers.length - 1; d++) {
        path.add(`${d}-${i}`); const j = i ^ 1; sib.add(`${d}-${j}`);
        const other = layers[d][j];
        if (other.s < 0) nonNeg = false;
        cur = i % 2 === 0 ? { h: nodeHash(cur, other), s: cur.s + other.s } : { h: nodeHash(other, cur), s: other.s + cur.s };
        add(`${T("层", "level")} ${d + 1}: ${T("兄弟节点和", "sibling sum")} ${other.s} → ${T("新和", "new sum")} ${cur.s} · <code>${E.short(E.hex0x(cur.h), 5)}</code>`, other.s < 0 ? "warn" : "");
        i >>= 1;
      }
      path.add(`${layers.length - 1}-0`);
      okIncl = E.equalBytes(cur.h, rootN.h) && cur.s === rootN.s;
      add(okIncl ? `✓ ${T("重算出的根与公布的根一致：我的余额被计入了总额。", "Recomputed root matches the published root: my balance is counted.")}` : `✗ ${T("根不一致", "root mismatch")}`, okIncl ? "ok" : "bad");
      add(nonNeg ? `✓ ${T("我的路径上所有的和都 ≥ 0", "every sum on my path is ≥ 0")}` : `✗ ${T("路径上出现负数和——总额被人为压低了", "a negative sum on my path — the total was pushed down")}`, nonNeg ? "ok" : "bad");
    }
    // tree picture
    const W = 660, H = 250, nodes = [], edges = [];
    layers.forEach((layer, d) => {
      const y = 215 - d * 62, w = W / layer.length;
      layer.forEach((nd, i) => {
        const id = `${d}-${i}`, isLeaf = d === 0;
        const cls = path.has(id) ? (isLeaf ? "ok" : "hl") : sib.has(id) ? "box2" : nd.s < 0 ? "bad" : "";
        nodes.push({ id, x: w * i + w / 2, y, w: Math.min(w - 8, 110), h: 38, label: isLeaf ? `${nd.name} ${nd.s}` : `Σ ${nd.s}`, sub: E.short(E.hex0x(nd.h), 3), cls: nd.s < 0 ? "bad" : cls });
        if (d > 0) { edges.push({ from: `${d - 1}-${2 * i}`, to: id, cls: "muted" }); edges.push({ from: `${d - 1}-${2 * i + 1}`, to: id, cls: "muted" }); }
      });
    });
    $(".cr-tree").innerHTML = flowDiagram({ nodes, edges, W, H });
    $(".cr-stats").innerHTML = stats([
      [T("公布的负债总额（根的和）", "published liabilities (root sum)"), `${rootN.s}`, "acc"],
      [T("真实的客户余额总额", "true customer balances"), `${trueTotal}`],
      [T("链上资产（模拟）", "on-chain assets (simulated)"), `${assets}`, assets >= trueTotal ? "pos" : "neg"],
      [T("资产 ≥ 公布的负债？", "assets ≥ published liabilities?"), assets >= rootN.s ? T("是", "yes") : T("否", "no")],
    ]);
  };
  onSeg(root, "cr-who", (v) => { who = v; draw(); });
  onSeg(root, "cr-cheat", (v) => { cheat = v; draw(); });
  draw();
}
