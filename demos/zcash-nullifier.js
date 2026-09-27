// zcash-nullifier — a note, its commitment and its nullifier, computed live (_zk.noteCommit / _zk.nullifier, sha256 toy).
// cm = H(v ‖ pk ‖ ρ ‖ r) goes into the tree when the note is created; nf = H(nsk ‖ ρ) is published when it is spent.
// Only the holder of nsk can compute nf, the same note always gives the same nf, and nothing links nf to cm.
import * as Z from "./_zk.js";
import { seg, onSeg, slider, bindSliders, hexFields, mathLine, stats } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAME = { sam: T("萨姆", "Sam"), remi: T("雷米", "Remi"), mallory: T("马洛里", "Mallory") };
  let owner = "sam", who = "owner", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一张票据的承诺和废止符", "One note: its commitment and its nullifier")}</div>
    <div class="demo-row"><span class="demo-label">${T("票据的主人", "Note owner")}</span>
      ${seg("zn-o", [["sam", NAME.sam], ["remi", NAME.remi], ["mallory", NAME.mallory]], owner)}</div>
    <div class="demo-grid">
      ${slider("zn-v", T("金额 v（ZEC）", "Value v (ZEC)"), 0.1, 5, 0.1, 1)}
      ${slider("zn-t", T("票据编号（决定 ρ 和 r）", "Note number (sets ρ and r)"), 1, 20, 1, 1)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("谁来算废止符？", "Who computes the nullifier?")}</span>
      ${seg("zn-w", [["owner", T("主人（有 nsk）", "the owner (has nsk)")], ["mallory", T("马洛里用自己的 nsk", "Mallory with Mallory's nsk")], ["viewer", T("只有地址 pk 的旁观者", "an observer with only pk")]], who)}</div>
    <div class="zn-out"></div>
    <div class="zn-stats"></div>
    <div class="zn-math"></div>
    <p class="demo-tip">${T("看什么：把票据编号从 1 拨到 2，承诺和废止符都会变成毫不相干的值——两者之间看不出任何联系。换成“马洛里”，算出的废止符和真的对不上，证明就会失败。同一张票据无论算几次，废止符都一样，所以第二次花费必然被发现。", "What to notice: move the note number from 1 to 2 and both the commitment and the nullifier change into unrelated values — nothing connects one to the other. Switch to Mallory and the nullifier Mallory computes does not match the real one, so Mallory's proof would fail. The same note always gives the same nullifier, however often you compute it, so a second spend is always caught.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const key = Z.shieldedKey(owner);
    const note = Z.makeNote({ value: BigInt(Math.round(vals["zn-v"] * 1e8)), ownerPk: key.pk, tag: `${owner}-note-${vals["zn-t"]}` });
    const cm = Z.noteCommit(note), nfTrue = Z.nullifier({ nsk: key.nsk, rho: note.rho });
    const nfTry = who === "owner" ? nfTrue : who === "mallory" ? Z.nullifier({ nsk: Z.shieldedKey("mallory").nsk, rho: note.rho }) : null;
    $(".zn-out").innerHTML = hexFields([
      { hex: key.pk, label: T("地址 pk = H(nsk)（公开给付款人）", "address pk = H(nsk) (given to payers)"), cls: 5 },
      { hex: note.rho, label: T("ρ：票据的唯一编号", "ρ: the note's unique seed"), cls: 1 },
      { hex: note.r, label: T("r：承诺的随机盲化", "r: commitment randomness"), cls: 3 },
    ], { wrap: 40 }) + hexFields([
      { hex: cm, label: T("cm：创建时写进树里", "cm: written into the tree at creation"), cls: 0 },
      { hex: nfTrue, label: T("nf：花费时公开（真值）", "nf: published at spend time (true value)"), cls: 2 },
    ], { wrap: 40 });
    const match = nfTry === nfTrue;
    $(".zn-stats").innerHTML = stats([
      [T("算出的废止符", "Nullifier computed"), nfTry ? nfTry.slice(0, 10) + "…" : T("算不出（没有 nsk）", "impossible (no nsk)"), nfTry && match ? "pos" : "neg"],
      [T("与真值一致？", "Matches the true nf?"), nfTry ? (match ? "✓" : T("✗ 证明会失败", "✗ the proof would fail")) : "—"],
      [T("cm 和 nf 共享的字节", "Bytes cm and nf share"), T("无规律（相互独立的哈希）", "no pattern (independent hashes)")],
    ]);
    $(".zn-math").innerHTML = mathLine(String.raw`\text{cm} = H(${vals["zn-v"].toFixed(1)}\ \text{ZEC} \,\|\, \mathsf{pk}_{\text{${NAME[owner]}}} \,\|\, \rho \,\|\, r)`) + mathLine(String.raw`\text{nf} = H(\mathsf{nsk} \,\|\, \rho)`);
  };
  bindSliders(root, { "zn-v": (v) => (+v).toFixed(1) + " ZEC", "zn-t": (v) => "#" + v }, (v) => { vals = v; draw(); });
  onSeg(root, "zn-o", (v) => { owner = v; draw(); });
  onSeg(root, "zn-w", (v) => { who = v; draw(); });
}
