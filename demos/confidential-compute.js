// confidential-compute — splitting a secret among several parties. Mode 1: Shamir t-of-n backup of Harbor's 120-bit recovery
// secret (real shamirSplit / shamirCombine over the prime 2^127 − 1): any t shares rebuild it, t − 1 give a random-looking value.
// Mode 2: three council members sign one message with additive key shares (real secp256k1 Schnorr): the signature verifies
// against the group key, and the full private key is never assembled. Teaching keys — public, never fund them.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, esc } from "./_viz.js";

const SECRET = E.bytesToBig(E.keccak256("crypto-path:harbor-recovery").slice(0, 15)); // 120 bits (fits the field 2^127 − 1)
const hex = (b) => "0x" + b.toString(16).padStart(30, "0");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAMES = [T("雷米", "Remi"), T("萨姆", "Sam"), T("理事 3", "Council 3"), T("理事 4", "Council 4"), T("理事 5", "Council 5"), T("理事 6", "Council 6"), T("理事 7", "Council 7")];
  let mode = "backup", vals = {}, split = null, draws = 0;
  const held = [true, false, true, false, true, false, false];
  const signOn = [true, true, true];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("把秘密拆给好几个人：门限备份与门限签名", "Splitting a secret among several people: threshold backup and threshold signing")}</div>
    <div class="demo-row">${seg("cc-m", [["backup", T("沙米尔备份（t-of-n）", "Shamir backup (t-of-n)")], ["sign", T("三人联合签名（密钥从不拼合）", "3-party signing (key never assembled)")]], mode)}</div>
    <div class="cc-backup">
      <div class="demo-grid">
        ${slider("cc-t", T("门限 t", "Threshold t"), 2, 5, 1, 3)}
        ${slider("cc-n", T("份数 n", "Shares n"), 2, 7, 1, 5)}
      </div>
      <div class="demo-block"><span class="demo-label">${T("谁把自己的份额拿了出来？", "Who brings their share?")}</span>
        ${NAMES.map((nm, i) => `<label class="demo-check cc-hl" data-i="${i}"><input type="checkbox" class="cc-h" data-i="${i}"${held[i] ? " checked" : ""}> ${nm}</label>`).join(" ")}</div>
      <div class="demo-btns"><button type="button" class="demo-btn cc-re">${T("重新拆分（新的随机多项式）", "Split again (new random polynomial)")}</button></div>
      <div class="cc-stats"></div>
      <div class="demo-out-sm cc-shares"></div>
      <div class="cc-math"></div>
      <div class="cc-chart"></div>
      <p class="demo-meta">${T("图是在普通实数上画的示意（秘密取 5）；真实方案在素数域 2^127 − 1 上计算，份额看起来是毫无规律的大数。真实的助记词备份（如 SLIP-39）会逐字节拆分完整的主秘密。", "The chart is a picture over ordinary numbers (secret = 5); the real scheme works modulo the prime 2^127 − 1, where shares look like random big numbers. Real seed backups (such as SLIP-39) split the full master secret byte by byte.")}</p>
    </div>
    <div class="cc-sign" hidden>
      <div class="demo-block"><span class="demo-label">${T("谁参与这次签名？", "Who takes part in this signature?")}</span>
        ${[0, 1, 2].map((i) => `<label class="demo-check"><input type="checkbox" class="cc-s" data-i="${i}" checked> ${NAMES[i]}</label>`).join(" ")}</div>
      <div class="cc-sig"></div>
      <p class="demo-meta">${T("这是最简单的 3-of-3 加法共享 Schnorr 签名（每人一份密钥 xᵢ，群公钥 P = Σ xᵢG）。FROST 等方案把它和沙米尔份额、拉格朗日系数结合，做成 t-of-n；MPC-ECDSA 更难，因为 ECDSA 不是线性的。教学密钥——公开的，切勿存入资金。", "This is the simplest 3-of-3 additive Schnorr signature (each member holds xᵢ; group key P = Σ xᵢG). Schemes such as FROST combine it with Shamir shares and Lagrange coefficients to get t-of-n; MPC-ECDSA is harder because ECDSA is not linear. Teaching keys — public, never fund them.")}</p>
    </div>
    <p class="demo-tip">${T("试试：在备份模式里只勾两个人（t = 3），重建出来的是个乱数，图上还有无数条曲线同样穿过这两个点；再勾第三个人，秘密立刻准确还原。切到签名模式：三份签名合起来能通过验证，可谁也没见过完整私钥；取消任何一个人，签名就做不出来。", "Try it: in backup mode tick only two people (t = 3): the rebuilt value is garbage, and endless curves pass through those two points; tick a third and the secret comes back exactly. Switch to signing: three partial signatures combine into one that verifies, yet nobody ever saw the full private key; untick anyone and no signature can be made.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const lagrange = (pts) => (x) => pts.reduce((acc, [xj, yj], j) => acc + yj * pts.reduce((p, [xm], m) => (m === j ? p : p * (x - xm) / (xj - xm)), 1), 0);

  const drawBackup = () => {
    const n = vals["cc-n"], t = Math.min(vals["cc-t"], n);
    if (!split || split.n !== n || split.t !== t || split.d !== draws) split = { n, t, d: draws, ...E.shamirSplit(SECRET, n, t, E.rng(18 + draws)) };
    root.querySelectorAll(".cc-hl").forEach((el) => { el.hidden = +el.dataset.i >= n; });
    const sel = split.shares.filter((_, i) => held[i] && i < n);
    const rec = sel.length ? E.shamirCombine(sel) : null;
    const ok = rec === SECRET;
    $(".cc-stats").innerHTML = stats([
      [T("门限", "Threshold"), `${t}-of-${n}`, "acc"],
      [T("拿出的份额", "Shares brought"), String(sel.length), sel.length >= t ? "pos" : "neg"],
      [T("重建结果", "Rebuilt value"), rec == null ? "—" : E.short(hex(rec), 8), ok ? "pos" : "neg"],
      [T("等于秘密？", "Equals the secret?"), rec == null ? "—" : ok ? "✓" : T("✗ 乱数，不含任何信息", "✗ garbage, no information"), ok ? "pos" : "neg"],
    ]);
    $(".cc-shares").innerHTML = `<div>${T("秘密", "secret")} f(0) = <code>${hex(SECRET)}</code></div>` + split.shares.map((s, i) => `<div${held[i] ? "" : ' style="opacity:.45"'}>${esc(NAMES[i])}: (x = ${s.x}, y = <code>${E.short(hex(s.y), 8)}</code>)</div>`).join("");
    $(".cc-math").innerHTML = mathLine(String.raw`f(0) = \sum_{j} y_j \prod_{m \ne j} \frac{x_m}{x_m - x_j}\quad(${sel.length}\ \text{${T("个点", "points")}},\ t = ${t})`);
    // picture over the reals: a degree t−1 polynomial with f(0) = 5
    const r = E.rng(90 + draws + 7 * t), coef = [5, ...Array.from({ length: t - 1 }, () => Math.round((r() - 0.5) * 6 * 10) / 10)];
    const f = (x) => coef.reduce((a, c, k) => a + c * x ** k, 0);
    const pts = Array.from({ length: n }, (_, i) => [i + 1, f(i + 1)]);
    const chosen = pts.filter((_, i) => held[i]);
    const series = [{ f, cls: 0, label: T("真正的多项式", "the real polynomial") }];
    if (chosen.length < t) [-7, 9].forEach((c, k) => {
      const extra = Array.from({ length: t - 1 - chosen.length }, (_, j) => [n + 1.5 + j, f(n + 1.5 + j) + (k ? 3 : -3)]);
      series.push({ f: lagrange([[0, 5 + c], ...chosen, ...extra]), cls: 5, dashed: true, label: k ? "" : T("同样穿过这些点、截距不同的曲线", "other curves through the same points, other intercepts") });
    });
    const ys = pts.map((p) => p[1]).concat([5]);
    $(".cc-chart").innerHTML = lineChart({ series, xmin: 0, xmax: n + 0.5, ymin: Math.min(...ys, 0) - 10, ymax: Math.max(...ys, 10) + 10,
      points: [{ x: 0, y: 5, label: T("秘密 f(0)", "secret f(0)"), cls: 3 }, ...pts.map(([x, y], i) => ({ x, y, cls: held[i] ? 0 : 5 }))],
      xlabel: T("份额编号 x", "share index x"), ylabel: "f(x)", H: 240 });
  };

  const drawSign = () => {
    const xs = [0, 1, 2].map((i) => E.demoKey("crypto-path:council-" + (i + 1)));
    const Ps = xs.map((x) => E.pointMul(x));
    const P = Ps.reduce((a, b) => E.pointAddFast(a, b));                      // group key from PUBLIC shares only
    const msg = T("金库向 Harbor 的美术师支付 1,000 USDC", "Treasury pays Harbor's artist 1,000 USDC");
    const rs = [0, 1, 2].map((i) => E.demoKey("crypto-path:council-nonce-" + (i + 1)));
    const Rs = rs.map((r) => E.pointMul(r));
    const present = [0, 1, 2].filter((i) => signOn[i]);
    let html = `<div class="kv"><span class="k">${T("群公钥 P = P₁ + P₂ + P₃", "group key P = P₁ + P₂ + P₃")}</span><span class="v"><code>${E.short(E.pointHex(P), 8)}</code></span></div>
      <div class="kv"><span class="k">${T("要签的消息", "message")}</span><span class="v">${esc(msg)}</span></div>`;
    if (present.length < 3) {
      html += `<div class="demo-warn">${T(`只有 ${present.length} 人在场。这是 3-of-3：缺一个人的份额 sᵢ，就凑不出能通过验证的 s。私钥从没被拼在一起过，所以也没有“备用钥匙”可用。`, `Only ${present.length} member(s) present. This is 3-of-3: without every partial sᵢ there is no s that verifies. The private key was never assembled, so there is no spare copy to fall back on.`)}</div>`;
    } else {
      const R = Rs.reduce((a, b) => E.pointAddFast(a, b));
      const c = E.fiatShamirChallenge(R, P, msg);
      const ss = rs.map((r, i) => E.schnorrRespond(r, c, xs[i]));
      const s = E.mod(ss.reduce((a, b) => a + b, 0n), E.CURVE.n);
      const ok = E.schnorrCheck(P, R, c, s);
      html += `${stats([[T("第 1 轮：各自公布 Rᵢ = rᵢG", "Round 1: each publishes Rᵢ = rᵢG"), Rs.map((p) => E.short(E.pointHex(p), 3)).join(" · ")], [T("挑战 c = H(R‖P‖m)", "challenge c = H(R‖P‖m)"), E.short("0x" + c.toString(16), 5)], [T("第 2 轮：sᵢ = rᵢ + c·xᵢ", "Round 2: sᵢ = rᵢ + c·xᵢ"), ss.map((v) => E.short("0x" + v.toString(16), 3)).join(" · ")], [T("sG = R + cP ？", "sG = R + cP ?"), ok ? T("✓ 通过", "✓ valid") : "✗", ok ? "pos" : "neg"]])}`;
      html += mathLine(String.raw`s = s_1 + s_2 + s_3 = (r_1 + r_2 + r_3) + c\,(x_1 + x_2 + x_3), \qquad sG = R + cP`);
    }
    $(".cc-sig").innerHTML = html;
  };

  const draw = () => {
    $(".cc-backup").hidden = mode !== "backup"; $(".cc-sign").hidden = mode !== "sign";
    if (mode === "backup") drawBackup(); else drawSign();
  };
  onSeg(root, "cc-m", (v) => { mode = v; draw(); });
  root.querySelectorAll(".cc-h").forEach((el) => el.addEventListener("change", () => { held[+el.dataset.i] = el.checked; draw(); }));
  root.querySelectorAll(".cc-s").forEach((el) => el.addEventListener("change", () => { signOn[+el.dataset.i] = el.checked; draw(); }));
  $(".cc-re").addEventListener("click", () => { draws++; draw(); });
  bindSliders(root, { "cc-t": (v) => String(v), "cc-n": (v) => String(v) }, (v) => { vals = v; if (mode === "backup") drawBackup(); });
}
