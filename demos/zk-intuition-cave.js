// zk-intuition-cave — the ring-shaped cave (Quisquater's story): the prover enters a random branch, the verifier calls a side,
// and only someone who can open the magic door always comes out of the called side. Coin flips use the deterministic rng of
// _eth.js (a simulation of the story; no cryptography). Also: why an edited video of the proof convinces nobody.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let who = "sam", vals = {}, seed = 7;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("环形山洞：一轮一轮地变得可信（模拟）", "The ring-shaped cave: convinced one round at a time (simulated)")}</div>
    <div class="demo-row"><span class="demo-label">${T("洞里的人", "Inside the cave")}</span>
      ${seg("zkc-who", [["sam", T("萨姆（知道咒语）", "Sam (knows the word)")], ["mallory", T("马洛里（不知道）", "Mallory (does not)")]], who)}</div>
    ${slider("zkc-k", T("轮数 k", "Rounds k"), 1, 30, 1, 10)}
    <div class="demo-btns">
      <button type="button" class="demo-btn on zkc-one">${T("完整走一遍证明", "Play one proof")}</button>
      <button type="button" class="demo-btn zkc-many">${T("连玩 1,000 次", "Play 1,000 proofs")}</button>
      <button type="button" class="demo-btn zkc-fake">${T("剪一段“假视频”", "Film and edit a fake video")}</button>
    </div>
    <div class="zkc-svg"></div>
    <div class="zkc-stats"></div>
    <div class="zkc-math"></div>
    <div class="demo-log zkc-log"></div>
    <p class="demo-tip">${T("试试：让马洛里走 1 轮，再走 10 轮、20 轮——每多一轮，蒙对的机会就减半。然后点“剪一段假视频”：剪掉失败的镜头后，视频和萨姆的真证明一模一样——这说明录像说服不了旁人，而这恰恰就是“零知识”的含义。", "Try it: let Mallory play 1 round, then 10, then 20 — each extra round halves the chance of guessing right. Then press “Film and edit a fake video”: with the failed takes cut, the video looks exactly like Sam's real proof. A recording convinces nobody else — and that is precisely what “zero knowledge” means.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".zkc-log");

  const cave = (went, called, out, forceMallory = false) => {
    const hl = (side) => (side === went ? "fx-line-hl" : "fx-line");
    const who2 = who === "sam" && !forceMallory ? T("萨姆", "Sam") : T("马洛里", "Mallory");
    const pos = out ? (out === "A" ? [70, 100] : [250, 100]) : went === "A" ? [95, 70] : [225, 70];
    return `<div style="margin:6px auto;max-width:440px"><svg viewBox="0 0 320 210" style="width:100%;height:auto;display:block" role="img" aria-label="${T("山洞示意", "The cave")}">
      <path d="M160,195 L160,150" class="fx-line-thick"/>
      <path d="M160,150 C60,150 60,30 150,30" fill="none" class="${hl("A")}" stroke-width="6"/>
      <path d="M160,150 C260,150 260,30 170,30" fill="none" class="${hl("B")}" stroke-width="6"/>
      <rect x="148" y="18" width="24" height="24" rx="3" class="fx-gold"/>
      <text x="160" y="12" text-anchor="middle" class="fx-t-sm">${T("魔法门", "magic door")}</text>
      <text x="48" y="100" class="fx-t-b">A</text><text x="266" y="100" class="fx-t-b">B</text>
      <text x="160" y="206" text-anchor="middle" class="fx-t-sm">${T("入口", "entrance")}</text>
      <rect x="120" y="156" width="80" height="22" rx="6" class="fx-box2"/>
      <text x="160" y="171" text-anchor="middle" class="fx-t-sm">${T("雷米喊：", "Remi calls: ")}${called || "—"}</text>
      <circle cx="${pos[0]}" cy="${pos[1]}" r="9" class="${out && out !== called ? "fx-fill-red" : "fx-fill-orange"}"/>
      <text x="${pos[0]}" y="${pos[1] + 24}" text-anchor="middle" class="fx-t-sm">${who2}</text>
    </svg></div>`;
  };

  // one round: returns {went, called, out, ok}
  const round = (r) => {
    const went = r() < 0.5 ? "A" : "B", called = r() < 0.5 ? "A" : "B";
    const knows = who === "sam";
    const out = knows ? called : went; // without the word you can only come back the way you went
    return { went, called, out, ok: out === called };
  };

  const playOne = () => {
    log.innerHTML = "";
    const r = E.rng(seed++), k = vals["zkc-k"];
    let last = null, passed = 0;
    for (let i = 1; i <= k; i++) {
      const x = round(r); last = x;
      const how = x.went === x.called ? T("不用开门，原路走出", "no door needed, walks back out") : who === "sam" ? T("念咒开门，从另一边走出", "says the word, opens the door, crosses over") : T("打不开门，只能原路返回", "cannot open the door, has to walk back");
      logLine(log, `${T("第", "Round ")}${i}${T(" 轮", "")} · ${T("进了", "went")} ${x.went} · ${T("雷米喊", "Remi calls")} ${x.called} · ${how} → ${x.ok ? "✓" : T("✗ 从错的一边出来，证明失败", "✗ comes out the wrong side, proof fails")}`, x.ok ? "ok" : "bad");
      if (!x.ok) break;
      passed++;
    }
    $(".zkc-svg").innerHTML = cave(last.went, last.called, last.out);
    $(".zkc-stats").innerHTML = stats([
      [T("通过轮数", "Rounds passed"), `${passed} / ${k}`, passed === k ? "pos" : "neg"],
      [T("雷米的结论", "Remi's verdict"), passed === k ? T("相信", "convinced") : T("不相信", "not convinced"), passed === k ? "pos" : "neg"],
      [T("冒充者蒙过 k 轮的机会", "Impostor's chance for k rounds"), (0.5 ** k).toExponential(2).replace("e-", " × 10<sup>−") + "</sup>", "acc"],
    ]);
    $(".zkc-math").innerHTML = mathLine(String.raw`\Pr[\text{${T("不知道咒语却通过", "passes without the word")}}] = \left(\tfrac12\right)^{${k}} \approx ${(0.5 ** k).toExponential(2).replace("e", String.raw`\times 10^{`) + "}"}`);
  };

  const playMany = () => {
    log.innerHTML = "";
    const r = E.rng(seed++), k = vals["zkc-k"], games = 1000;
    let accepted = 0;
    for (let g = 0; g < games; g++) { let ok = true; for (let i = 0; i < k && ok; i++) ok = round(r).ok; if (ok) accepted++; }
    const expected = games * 0.5 ** k;
    $(".zkc-svg").innerHTML = cave(null, null, null);
    $(".zkc-stats").innerHTML = stats([
      [T("1,000 次里被接受", "Accepted out of 1,000"), String(accepted), who === "sam" ? "pos" : accepted ? "neg" : "pos"],
      [T("理论期望", "Expected"), who === "sam" ? "1,000" : expected.toFixed(expected < 1 ? 3 : 1), "acc"],
    ]);
    logLine(log, who === "sam"
      ? T("萨姆每一轮都能照做：完备性——诚实的证明者总能通过。", "Sam complies every round: completeness — an honest prover always passes.")
      : T(`马洛里每轮只有一半机会：1,000 次里约有 ${expected.toFixed(1)} 次侥幸过关。这就是可靠性误差 (1/2)^k。`, `Mallory has a half chance each round: about ${expected.toFixed(1)} of 1,000 attempts slip through. That is the soundness error (1/2)^k.`), who === "sam" ? "ok" : "warn");
    $(".zkc-math").innerHTML = mathLine(String.raw`1{,}000 \times 2^{-${k}} = ${expected < 0.01 ? expected.toExponential(1).replace("e", String.raw`\times 10^{`) + "}" : expected.toFixed(2)}`);
  };

  const fake = () => {
    log.innerHTML = "";
    const r = E.rng(seed++), k = vals["zkc-k"];
    let takes = 0;
    for (let i = 1; i <= k; i++) {
      let x;
      do { x = { went: r() < 0.5 ? "A" : "B", called: r() < 0.5 ? "A" : "B" }; takes++; } while (x.went !== x.called); // re-film until the call matches
      if (i <= 5) logLine(log, `${T("镜头", "Kept take")} ${i}: ${T("进了", "went")} ${x.went}, ${T("喊", "called")} ${x.called}, ${T("走出", "out")} ${x.called} ✓`, "ok");
      else if (i === 6) logLine(log, "…");
    }
    logLine(log, T(`马洛里（不知道咒语）和同伙一共拍了 ${takes} 个镜头，剪掉失败的，只留下 ${k} 个“完美”回合。剪出来的视频和萨姆的真证明看不出任何区别。`, `Mallory (who does not know the word) and an accomplice filmed ${takes} takes, cut the failures and kept ${k} “perfect” rounds. The edited video is indistinguishable from Sam's real proof.`), "warn");
    logLine(log, T("所以：交互式证明只说服当场随机出题的那个人。视频能在不知道秘密的情况下造出来——“验证方看到的一切，它自己也造得出来”，这就是零知识。", "So an interactive proof convinces only the person choosing the challenges live. The video can be produced without the secret — “whatever the verifier sees, it could have produced alone” — and that is zero knowledge."));
    $(".zkc-svg").innerHTML = cave("A", "A", "A", true);
    $(".zkc-stats").innerHTML = stats([[T("拍摄镜头", "Takes filmed"), String(takes), "acc"], [T("保留镜头", "Takes kept"), String(k), "pos"], [T("期望镜头数", "Expected takes"), String(2 * k)]]);
    $(".zkc-math").innerHTML = mathLine(String.raw`\E[\text{${T("镜头数", "takes")}}] = 2k = ${2 * k}`);
  };

  bindSliders(root, { "zkc-k": (v) => String(v) }, (v) => { vals = v; });
  onSeg(root, "zkc-who", (v) => { who = v; playOne(); });
  $(".zkc-one").addEventListener("click", playOne);
  $(".zkc-many").addEventListener("click", playMany);
  $(".zkc-fake").addEventListener("click", fake);
  playOne();
}
