// zk-intuition — Schnorr identification on the real secp256k1 curve (_eth.js). Sam (teaching key — public, never fund it)
// proves knowledge of the private key x behind P = xG over k rounds; an impostor who does not know x must guess each challenge
// in advance (set R = sG − cP). Also: Fiat–Shamir (c = H(R ‖ P ‖ m) turns the proof into a signature) and special soundness
// (two answers to one commitment R reveal x). All curve arithmetic is real; the "conversation" itself is local, no network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine, lineChart, esc } from "./_viz.js";

const N = E.CURVE.n;
const rand = (label) => E.mod(E.bytesToBig(E.keccak256(E.utf8("crypto-path:zk-intuition:" + label))), N - 1n) + 1n; // 1..n−1
const sh = (v) => E.short("0x" + v.toString(16).padStart(64, "0"), 6);
const ptS = (pt) => E.short(E.pointHex(pt), 6);
const sub = (A, B) => (B === E.INF ? A : A === E.INF ? E.pointNeg(B) : E.pointAddFast(A, E.pointNeg(B)));
const mulP = (k, pt) => (E.mod(k, N) === 0n ? E.INF : E.pointMul(E.mod(k, N), pt));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam");
  const P = E.pointMul(sam.key);
  let who = "honest", space = "bit", vals = {}, run = 0;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Schnorr 协议：证明“我知道私钥”，却不交出私钥（真实 secp256k1）", "Schnorr: prove “I know the private key” without handing it over (real secp256k1)")}</div>
    <div class="kv"><span class="k">${T("萨姆的公钥 P = xG", "Sam's public key P = xG")}</span><span class="v"><code>${ptS(P)}</code></span></div>
    <p class="demo-meta">${T("教学密钥，公开可见，切勿存入资金。", "Teaching key — public, never fund it.")}</p>
    <div class="demo-row"><span class="demo-label">${T("谁在证明", "Who is proving")}</span>
      ${seg("zki-who", [["honest", T("萨姆（知道 x）", "Sam (knows x)")], ["cheat", T("马洛里（不知道 x）", "Mallory (does not know x)")]], who)}</div>
    <div class="demo-row"><span class="demo-label">${T("挑战空间", "Challenge space")}</span>
      ${seg("zki-space", [["bit", T("1 比特：c ∈ {0, 1}", "1 bit: c ∈ {0, 1}")], ["full", T("完整：c < n ≈ 2²⁵⁶", "full: c < n ≈ 2²⁵⁶")]], space)}</div>
    ${slider("zki-k", T("轮数 k", "Rounds k"), 1, 40, 1, 10)}
    <div class="demo-btns">
      <button type="button" class="demo-btn on zki-run">${T("运行 k 轮", "Run k rounds")}</button>
      <button type="button" class="demo-btn zki-fs">${T("Fiat–Shamir：变成签名", "Fiat–Shamir: make it a signature")}</button>
      <button type="button" class="demo-btn zki-ex">${T("同一个 R 回答两次", "Answer twice with one R")}</button>
    </div>
    <label class="demo-label" for="zki-msg">${T("Fiat–Shamir 要绑定的消息 m", "Message m bound by Fiat–Shamir")}</label>
    <input class="demo-inp zki-msg" id="zki-msg" value="${T("萨姆报名 Harbor 杯资格赛", "Sam enters the Harbor Cup qualifier")}">
    <div class="zki-stats"></div>
    <div class="zki-math"></div>
    <div class="demo-log zki-log"></div>
    <div class="zki-chart"></div>
    <p class="demo-tip">${T("试试：选“马洛里”和“1 比特”，跑 10 轮——大约每 1,024 次才能蒙混过关一次；换成“完整”挑战空间，一轮就够。再点“同一个 R 回答两次”：两个回答就能解出私钥——这正是“知道”的数学含义，也是随机数 r 绝不能重复的原因。", "Try it: pick Mallory with 1-bit challenges and run 10 rounds — about one attempt in 1,024 gets through; switch to the full challenge space and a single round is enough. Then press “Answer twice with one R”: two answers solve for the private key — the precise meaning of “knowing”, and the reason r must never repeat.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".zki-log");

  const drawChart = (k, q) => {
    const pts = Array.from({ length: 40 }, (_, i) => [i + 1, q ** (i + 1)]);
    $(".zki-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 2, label: T("冒充者闯过全部 k 轮的概率", "chance an impostor passes all k rounds") }],
      logY: true, xmin: 1, xmax: 40, ymin: 1e-13, ymax: 1,
      xlabel: T("轮数 k", "rounds k"), ylabel: T("概率（对数）", "probability (log)"),
      yfmt: (v) => { const e = Math.round(Math.log10(v)); return e % 3 ? "" : e === 0 ? "1" : "1e" + e; },
      points: [{ x: k, y: Math.max(q ** k, 1e-13), cls: 0, label: `k = ${k}` }], H: 220,
    });
  };

  const runRounds = () => {
    run++;
    log.innerHTML = "";
    const k = vals["zki-k"], bit = space === "bit";
    let passed = 0, failedAt = 0;
    for (let i = 1; i <= k; i++) {
      const lab = `${run}:${i}`;
      const c = bit ? rand("c:" + lab) & 1n : rand("c:" + lab);
      let R, s, ok, note;
      if (who === "honest") {
        const r = rand("r:" + lab);
        R = E.schnorrCommit(r);
        s = E.schnorrRespond(r, c, sam.key);
        ok = E.schnorrCheck(P, R, c, s);
        note = T("按公式作答", "answers with s = r + c·x");
      } else {
        const guess = bit ? rand("g:" + lab) & 1n : rand("g:" + lab);
        const s0 = rand("s:" + lab);
        R = sub(E.pointMul(s0), mulP(guess, P)); // prepared for the guessed challenge only
        if (guess === c) { s = s0; note = T("猜中了挑战", "guessed the challenge"); }
        else { s = rand("s2:" + lab); note = T("没猜中，只能乱答", "wrong guess, answers at random"); }
        ok = E.schnorrCheck(P, R, c, s);
      }
      if (i <= 6 || !ok) logLine(log, `#${i} · R = <code>${ptS(R)}</code> · c = <code>${bit ? c.toString() : sh(c)}</code> · s = <code>${sh(s)}</code> · ${esc(note)} → ${ok ? "sG = R + cP ✓" : T("sG ≠ R + cP ✗，验证方拒绝", "sG ≠ R + cP ✗, verifier rejects")}`, ok ? "ok" : "bad");
      else if (i === 7) logLine(log, "…");
      if (!ok) { failedAt = i; break; }
      passed++;
    }
    const q = bit ? 0.5 : 2 ** -256;
    const pk = q ** k;
    $(".zki-stats").innerHTML = stats([
      [T("通过轮数", "Rounds passed"), `${passed} / ${k}`, failedAt ? "neg" : "pos"],
      [T("结论", "Verdict"), failedAt ? T(`第 ${failedAt} 轮被拒`, `rejected at round ${failedAt}`) : T("接受", "accepted"), failedAt ? "neg" : "pos"],
      [T("冒充者全过的概率", "Impostor's chance"), bit ? `2<sup>−${k}</sup> ≈ ${pk.toExponential(2).replace("e-", " × 10<sup>−").replace(/$/, "</sup>")}` : "≈ 2<sup>−256</sup>", "acc"],
      [T("安全位数 λ", "Security λ"), bit ? `${k} bits` : "≈ 256 bits"],
    ]);
    $(".zki-math").innerHTML = mathLine(bit
      ? String.raw`\Pr[\text{${T("冒充者通过", "impostor passes")}}] = \left(\tfrac{1}{2}\right)^{${k}} = 2^{-${k}}`
      : String.raw`\Pr[\text{${T("冒充者通过", "impostor passes")}}] = \tfrac{1}{n} \approx 2^{-256} \text{ ${T("（一轮）", "(one round)")}}`);
    if (bit) drawChart(k, 0.5);
    else $(".zki-chart").innerHTML = `<p class="demo-meta">${T("完整挑战空间里，冒充者每轮只有约 2⁻²⁵⁶ 的机会：一轮就相当于 256 轮抛硬币，曲线画不出来。", "With the full challenge space an impostor has about a 2⁻²⁵⁶ chance per round: one round is worth 256 coin-flip rounds, too small to plot.")}</p>`;
  };

  const fiatShamir = () => {
    log.innerHTML = "";
    const msg = $(".zki-msg").value || "";
    run++;
    const r = rand("fs:r:" + run);
    const R = E.schnorrCommit(r);
    const c = E.fiatShamirChallenge(R, P, msg);
    const s = E.schnorrRespond(r, c, sam.key);
    const ok = E.schnorrCheck(P, R, c, E.mod(s, N));
    logLine(log, `${T("证明者自己算挑战", "The prover computes the challenge itself")}: c = SHA-256(R ‖ P ‖ m) mod n = <code>${sh(c)}</code>`);
    logLine(log, `${T("证明 π = (R, s)", "Proof π = (R, s)")}: R = <code>${ptS(R)}</code>, s = <code>${sh(s)}</code>`);
    logLine(log, `${T("任何人稍后重算 c 并检查", "Anyone later recomputes c and checks")} sG = R + cP → ${ok ? "✓" : "✗"}`, ok ? "ok" : "bad");
    const c2 = E.fiatShamirChallenge(R, P, msg + "!");
    const ok2 = E.schnorrCheck(P, R, c2, s);
    logLine(log, `${T("把 m 改一个字符（加“!”）→ c 变成", "Change m by one character (add “!”) → c becomes")} <code>${sh(c2)}</code> → ${ok2 ? "✓" : T("✗ 同一个 (R, s) 不再成立：证明绑定了消息，它就是一个 Schnorr 签名", "✗ the same (R, s) no longer verifies: the proof is bound to the message — it is a Schnorr signature")}`, ok2 ? "ok" : "bad");
    $(".zki-math").innerHTML = mathLine(String.raw`c = H(R \,\|\, P \,\|\, m), \qquad sG \overset{?}{=} R + cP`);
  };

  const extract = () => {
    log.innerHTML = "";
    run++;
    const r = rand("ex:r:" + run), R = E.schnorrCommit(r);
    const c1 = rand("ex:c1:" + run), c2 = rand("ex:c2:" + run);
    const s1 = E.schnorrRespond(r, c1, sam.key), s2 = E.schnorrRespond(r, c2, sam.key);
    const x = E.mod((s1 - s2) * E.modInv(E.mod(c1 - c2, N), N), N);
    logLine(log, `${T("同一个 R", "Same R")} = <code>${ptS(R)}</code>`);
    logLine(log, `c₁ = <code>${sh(c1)}</code> → s₁ = <code>${sh(s1)}</code> ✓`, "ok");
    logLine(log, `c₂ = <code>${sh(c2)}</code> → s₂ = <code>${sh(s2)}</code> ✓`, "ok");
    logLine(log, `x = (s₁ − s₂)/(c₁ − c₂) mod n = <code>${sh(x)}</code> → ${x === sam.key ? T("正是萨姆的私钥（教学密钥）：两个回答 = 知道 x", "exactly Sam's private key (teaching key): two answers = knowing x") : "✗"}`, x === sam.key ? "warn" : "bad");
    $(".zki-math").innerHTML = mathLine(String.raw`x = \frac{s_1 - s_2}{c_1 - c_2} \bmod n`);
  };

  bindSliders(root, { "zki-k": (v) => String(v) }, (v) => { vals = v; });
  onSeg(root, "zki-who", (v) => { who = v; runRounds(); });
  onSeg(root, "zki-space", (v) => { space = v; runRounds(); });
  $(".zki-run").addEventListener("click", runRounds);
  $(".zki-fs").addEventListener("click", fiatShamir);
  $(".zki-ex").addEventListener("click", extract);
  runRounds();
}
