// zk-apps-nullifier — one person, one entry, unlinkable across apps. Boat owners register identity commitments H(sk) in a
// Merkle tree (real keccak256 tree, _eth.js). To enter an app, a holder proves membership (the ZK proof is SIMULATED: the
// membership check runs here in the clear) and publishes nf = H(sk ‖ appId). The app stores used nullifiers: the same secret
// cannot enter twice, whichever wallet submits it, while nullifiers for different apps cannot be linked. Teaching secrets only.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, logLine } from "./_viz.js";

const APPS = ["harbor-cup-2026", "harbor-airdrop-s2"];
const idc = (sk) => E.keccak256(E.bigToBytes(sk));
const nfOf = (sk, app) => E.hex0x(E.keccak256(E.concat(E.bigToBytes(sk), E.utf8(app))));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PEOPLE = {
    sam: { name: T("萨姆（钱包 A）", "Sam (wallet A)"), sk: E.demoKey("crypto-path:sam-identity"), wallet: E.short(E.cast("sam").address, 4) },
    sam2: { name: T("萨姆（换了钱包 B）", "Sam (switches to wallet B)"), sk: E.demoKey("crypto-path:sam-identity"), wallet: E.short(E.cast("sam-wallet-b").address, 4) },
    mallory: { name: T("马洛里（没有船）", "Mallory (owns no boat)"), sk: E.demoKey("crypto-path:mallory-identity"), wallet: E.short(E.cast("mallory").address, 4) },
  };
  const members = [PEOPLE.sam.sk, ...Array.from({ length: 7 }, (_, i) => E.demoKey("crypto-path:boat-owner-" + (i + 1)))];
  const tree = E.merkleBuild(members.map(idc));
  const used = Object.fromEntries(APPS.map((a) => [a, new Set()]));
  let who = "sam", app = APPS[0];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("废止符：一人一次，跨应用无法关联", "Nullifiers: one entry per person, unlinkable across apps")}</div>
    <div class="kv"><span class="k">${T("船主身份承诺树的根（8 位成员）", "Root of the boat owners' commitment tree (8 members)")}</span><span class="v"><code>${E.short(E.hex0x(tree.root), 6)}</code></span></div>
    <div class="demo-row"><span class="demo-label">${T("谁来提交", "Who submits")}</span>
      ${seg("zn-who", Object.entries(PEOPLE).map(([k, p]) => [k, p.name]), who)}</div>
    <div class="demo-row"><span class="demo-label">${T("哪个应用", "Which app")}</span>
      ${seg("zn-app", APPS.map((a) => [a, a]), app)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on zn-go">${T("提交证明", "Submit proof")}</button><button type="button" class="demo-btn zn-reset">${T("清空登记", "Clear registries")}</button></div>
    <div class="zn-math"></div>
    <div class="zn-stats"></div>
    <div class="demo-log zn-log"></div>
    <p class="demo-tip">${T("试试：用萨姆（钱包 A）进 Harbor 杯，再用萨姆（钱包 B）进一次——换了钱包也没用，废止符相同，第二次被拒。然后让萨姆进空投应用：废止符完全不同，两个应用无法把这两次出场连起来。马洛里不在船主树里，根本造不出证明。", "Try it: enter the Harbor Cup as Sam (wallet A), then again as Sam (wallet B) — switching wallets does not help, the nullifier is the same and the second entry is rejected. Then enter the airdrop app as Sam: a completely different nullifier, so the two apps cannot link the appearances. Mallory is not in the boat-owner tree and cannot build a proof at all.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".zn-log");

  const preview = () => {
    const p = PEOPLE[who], nf = nfOf(p.sk, app);
    $(".zn-math").innerHTML = mathLine(String.raw`\text{nf} = H(\mathsf{sk} \,\|\, \text{"${app}"}) = \texttt{${E.short(nf, 6)}}`);
    $(".zn-stats").innerHTML = stats(APPS.map((a) => [a, T(`已登记 ${used[a].size} 个废止符`, `${used[a].size} nullifier(s) recorded`), "acc"]));
  };
  const submit = () => {
    const p = PEOPLE[who], nf = nfOf(p.sk, app);
    const i = members.findIndex((m) => m === p.sk);
    const member = i >= 0 && E.merkleVerify(idc(p.sk), E.merkleProofFor(tree, i), tree.root);
    if (!member) { logLine(log, `${p.name} → ${app}: ${T("身份承诺不在船主树里，造不出成员证明 ✗", "identity commitment is not in the boat-owner tree, no membership proof exists ✗")}`, "bad"); preview(); return; }
    if (used[app].has(nf)) { logLine(log, `${p.name} ${T("用", "from")} ${p.wallet} → ${app}: ${T("证明有效（模拟），但废止符", "proof valid (simulated), but nullifier")} ${E.short(nf, 4)} ${T("已用过 → 拒绝：同一个人不能进两次", "already used → rejected: the same person cannot enter twice")}`, "bad"); preview(); return; }
    used[app].add(nf);
    logLine(log, `${p.name} ${T("用", "from")} ${p.wallet} → ${app}: ${T(`成员证明（${E.merkleProofFor(tree, i).length} 个哈希，真实；零知识证明本身为模拟）✓，记录废止符`, `membership (${E.merkleProofFor(tree, i).length}-hash path, real; the ZK proof itself simulated) ✓, nullifier recorded`)} ${E.short(nf, 4)}`, "ok");
    preview();
  };

  onSeg(root, "zn-who", (v) => { who = v; preview(); });
  onSeg(root, "zn-app", (v) => { app = v; preview(); });
  $(".zn-go").addEventListener("click", submit);
  $(".zn-reset").addEventListener("click", () => { APPS.forEach((a) => used[a].clear()); log.innerHTML = ""; preview(); });
  preview();
}
