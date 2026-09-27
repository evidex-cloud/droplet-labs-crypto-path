// optimistic-rollups — play the bisection game. Mallory posts a state root after N steps of a tiny VM; your node computes
// a different one. Each round Mallory reveals a commitment at the midpoint of the disputed range; you compare it with your
// own and choose a half. After ⌈log2 N⌉ rounds one step is left, and "L1" re-executes that single instruction.
// Real: every commitment is keccak256(abi.encode(step, register)). Simulated: the chain, bonds and clocks (no network).
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, fmt } from "./_viz.js";

const MUL = 2654435761; // Knuth's multiplicative constant, as a 32-bit multiplier
const step = (r, x, j) => (Math.imul((r ^ x) >>> 0, MUL) + j) >>> 0;
const commit = (j, r) => E.hex0x(E.keccak256(E.abiEncode(["uint256", "uint256"], [BigInt(j), BigInt(r)])));
const BOND = 3600; // ETH — Arbitrum BoLD's assertion bond (L2BEAT, Sept 2026), used here for illustration

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let N = 1024, seed = 7, G = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("二分博弈：找出第一步错在哪里", "The bisection game: find the first wrong step")}</div>
    <div class="demo-row"><span class="demo-label">${T("批次执行的步数 N", "Steps in the batch N")}</span>
      ${seg("or-n", [["16", "16"], ["1024", "1,024"], ["65536", "65,536"], ["1048576", "1,048,576"]], String(N))}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn or-new">${T("新的争议", "New dispute")}</button>
      <button type="button" class="demo-btn or-auto">${T("自动下完（诚实挑战者）", "Auto-play (honest challenger)")}</button>
    </div>
    <div class="or-stats"></div>
    <div class="or-bar"></div>
    <div class="or-round scn"></div>
    <div class="demo-log or-log"></div>
    <div class="or-rule"></div>
    <p class="demo-meta">${T("真实部分：每个承诺都是 keccak256(abi.encode(步号, 寄存器值))，在你的浏览器里现算。模拟部分：链、保证金与时钟。3,600 ETH 是 Arbitrum BoLD 的断言保证金（L2BEAT，2026 年 9 月），这里只作示意。", "Real: every commitment is keccak256(abi.encode(step, register)), computed live in your browser. Simulated: the chain, bonds and clocks. 3,600 ETH is Arbitrum BoLD's assertion bond (L2BEAT, Sept 2026), used for illustration.")}</p>
    <p class="demo-tip">${T("怎么玩：你是萨姆的节点。每一轮比较马洛里公布的哈希和你自己算出的哈希：相同，说明错误在后半段；不同，说明错误在这一步或之前。故意选错一次，看看单步证明怎样判你输——挑战者必须自己算对。再把 N 换成 1,048,576：只要 20 轮。", "How to play: you are Sam's node. Each round, compare Mallory's posted hash with the one your node computed: the same means the fault is later; different means it is at this step or earlier. Pick wrong on purpose once and watch the one-step proof rule against you — a challenger must compute correctly. Then set N to 1,048,576: it takes only 20 rounds.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".or-log");
  const say = (html, cls) => { const d = root.ownerDocument.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; };

  const build = () => {
    const r = E.rng(seed * 7919 + N);
    const x = new Uint8Array(N + 1), hon = new Uint32Array(N + 1), mal = new Uint32Array(N + 1);
    for (let j = 1; j <= N; j++) x[j] = Math.floor(r() * 256);
    hon[0] = 0x48415242; // "HARB": the agreed pre-state register
    for (let j = 1; j <= N; j++) hon[j] = step(hon[j - 1], x[j], j);
    const kStar = 1 + Math.floor(r() * N); // the step where Mallory cheats
    mal.set(hon.subarray(0, kStar));
    mal[kStar] = (step(hon[kStar - 1], x[kStar], kStar) + 1000) >>> 0; // "credit Mallory 1,000"
    for (let j = kStar + 1; j <= N; j++) mal[j] = step(mal[j - 1], x[j], j);
    G = { x, hon, mal, kStar, lo: 0, hi: N, round: 0, done: false, verdict: null, wrong: 0 };
    log.innerHTML = "";
    say(T(`马洛里发布了状态根：执行 ${N.toLocaleString("en-US")} 步之后，承诺为 <code>${E.short(commit(N, mal[N]), 6)}</code>，押上 ${BOND.toLocaleString("en-US")} ETH 保证金。你的节点算出的是 <code>${E.short(commit(N, hon[N]), 6)}</code>——不一样。你押上保证金，发起挑战。双方都同意第 0 步。`, `Mallory posts a state root: after ${N.toLocaleString("en-US")} steps the commitment is <code>${E.short(commit(N, mal[N]), 6)}</code>, with a ${BOND.toLocaleString("en-US")} ETH bond. Your node computed <code>${E.short(commit(N, hon[N]), 6)}</code> — different. You post a bond and challenge. Both sides agree on step 0.`), "warn");
    render();
  };

  const rounds = () => Math.ceil(Math.log2(N));
  const mid = () => Math.floor((G.lo + G.hi) / 2);

  const oneStep = () => {
    const { lo, hi, mal, x } = G;
    const pre = mal[lo]; // the agreed pre-state is whatever Mallory committed at lo (you accepted it)
    const l1 = step(pre, x[hi], hi);
    const claimed = mal[hi];
    const ok = l1 === claimed;
    G.done = true; G.verdict = ok ? "challenger" : "mallory";
    say(T(`单步证明：L1 合约只执行第 ${hi.toLocaleString("en-US")} 条指令。马洛里公开第 ${lo.toLocaleString("en-US")} 步的原像 r = ${pre}，keccak 与双方同意的承诺一致 ✓。L1 算出 r' = ${l1}；马洛里声称 ${claimed}。`, `One-step proof: the L1 contract executes only instruction ${hi.toLocaleString("en-US")}. Mallory opens the preimage at step ${lo.toLocaleString("en-US")}, r = ${pre}, whose keccak matches the agreed commitment ✓. L1 computes r' = ${l1}; Mallory claimed ${claimed}.`));
    if (!ok) say(T(`✗ 马洛里的第 ${hi.toLocaleString("en-US")} 步是假的。马洛里的状态根被删除，${BOND.toLocaleString("en-US")} ETH 保证金被罚没，其中一部分奖给你。一共用了 ${G.round} 轮（上限 ⌈log₂ N⌉ = ${rounds()}）。`, `✗ Mallory's step ${hi.toLocaleString("en-US")} is false. Mallory's state root is deleted and the ${BOND.toLocaleString("en-US")} ETH bond is slashed, part of it paid to you. It took ${G.round} rounds (bound ⌈log₂ N⌉ = ${rounds()}).`), "ok");
    else say(T(`✓ 这一步是对的——你在某一轮选错了半边，把争议引到了双方其实都同意的地方（或者都算错了的地方）。你的保证金被罚没，马洛里的根逃过了这次挑战。在真实系统里，其他诚实的挑战者还可以再挑战。`, `✓ This step is valid — somewhere you chose the wrong half and steered the dispute to a place where Mallory's claims are self-consistent. Your bond is slashed and Mallory's root survives this challenge. In a real system other honest challengers could still challenge it.`), "bad");
  };

  const answer = (same) => {
    if (!G || G.done) return;
    const m = mid();
    const truthSame = G.mal[m] === G.hon[m];
    G.round++;
    if (same !== truthSame) G.wrong++;
    say(T(`第 ${G.round} 轮：区间 [${G.lo.toLocaleString("en-US")}, ${G.hi.toLocaleString("en-US")}]，中点 ${m.toLocaleString("en-US")} → 你说“${same ? "相同" : "不同"}”${same !== truthSame ? "（选错了！）" : ""}`, `Round ${G.round}: range [${G.lo.toLocaleString("en-US")}, ${G.hi.toLocaleString("en-US")}], midpoint ${m.toLocaleString("en-US")} → you say “${same ? "same" : "different"}”${same !== truthSame ? " (wrong!)" : ""}`), same !== truthSame ? "bad" : "");
    if (same) G.lo = m; else G.hi = m;
    if (G.hi - G.lo === 1) oneStep();
    render();
  };

  const render = () => {
    const { lo, hi, round } = G;
    $(".or-stats").innerHTML = stats([
      [T("步数 N", "Steps N"), N.toLocaleString("en-US")],
      [T("轮数上限 ⌈log₂ N⌉", "Round bound ⌈log₂ N⌉"), String(rounds()), "acc"],
      [T("已用轮数", "Rounds played"), String(round)],
      [T("争议区间", "Disputed range"), `${(hi - lo).toLocaleString("en-US")} ${T("步", hi - lo === 1 ? "step" : "steps")}`, hi - lo === 1 ? "pos" : ""],
    ]);
    const W = 600, X = (v) => 10 + (v / N) * (W - 20);
    const mm = mid();
    $(".or-bar").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} 58" role="img">
      <rect x="10" y="14" width="${W - 20}" height="20" rx="4" class="fx-box2"/>
      <rect x="10" y="14" width="${Math.max(0, X(lo) - 10)}" height="20" rx="4" class="fx-ok"/>
      <rect x="${X(lo)}" y="14" width="${Math.max(2, X(hi) - X(lo))}" height="20" rx="2" class="fx-bad"/>
      ${!G.done ? `<line x1="${X(mm)}" y1="8" x2="${X(mm)}" y2="40" class="fx-line-thick"/>` : ""}
      <text x="10" y="52" class="fx-t-sm">0</text><text x="${W - 10}" y="52" text-anchor="end" class="fx-t-sm">${N.toLocaleString("en-US")}</text>
      <text x="${Math.min(W - 150, Math.max(60, X(lo)))}" y="52" class="fx-t-bad">[${lo.toLocaleString("en-US")}, ${hi.toLocaleString("en-US")}]</text>
    </svg></div>`;
    if (G.done) {
      const win = G.verdict === "mallory";
      $(".or-round").innerHTML = `<div class="scn-q"><b>${win ? T("你赢了：欺诈被证明。", "You win: fraud proven.") : T("你输了：这一步是对的。", "You lose: the step was valid.")}</b> ${T(`错误的那一步是第 ${G.kStar.toLocaleString("en-US")} 步。`, `The faulty step was ${G.kStar.toLocaleString("en-US")}.`)}</div><div class="scn-meta">${T("点“新的争议”再来一局。", "Press “New dispute” to play again.")}</div>`;
      return;
    }
    const m = mm;
    $(".or-round").innerHTML = `<div class="scn-q">${T(`第 ${round + 1} 轮 · 马洛里公布自己在第 <b>${m.toLocaleString("en-US")}</b> 步的承诺：`, `Round ${round + 1} · Mallory posts the commitment at step <b>${m.toLocaleString("en-US")}</b>:`)}</div>
      <div class="kv"><span class="k">${T("马洛里", "Mallory")}</span><span class="v"><code style="word-break:break-all">${commit(m, G.mal[m])}</code></span>
      <span class="k">${T("你的节点", "Your node")}</span><span class="v"><code style="word-break:break-all">${commit(m, G.hon[m])}</code></span></div>
      <div class="demo-btns"><button type="button" class="demo-btn or-same">${T("相同 → 错误在后面", "Same → the fault is later")}</button><button type="button" class="demo-btn or-diff">${T("不同 → 错误在这里或之前", "Different → the fault is here or earlier")}</button></div>`;
    $(".or-same").addEventListener("click", () => answer(true));
    $(".or-diff").addEventListener("click", () => answer(false));
  };

  $(".or-rule").innerHTML = mathLine(String.raw`r_j = \big((r_{j-1} \oplus x_j) \times 2654435761 + j\big) \bmod 2^{32}, \qquad h_j = \text{keccak256}(j,\, r_j)`);
  onSeg(root, "or-n", (v) => { N = +v; build(); });
  $(".or-new").addEventListener("click", () => { seed++; build(); });
  $(".or-auto").addEventListener("click", () => { let guard = 0; while (G && !G.done && guard++ < 64) answer(G.mal[mid()] === G.hon[mid()]); });
  build();
}
