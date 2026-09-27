// tron-votes — delegated proof of stake on TRON (simulated vote distribution, NOT the live SR list).
// 1 staked TRX = 1 vote (TRON Power). The 27 candidates with the most votes are Super Representatives (SRs) and take
// turns producing 3-second blocks; ranks are recomputed every 6 hours. A block is "solidified" once 19 distinct SRs
// (more than 2/3 of 27) have built on it, so 9 SRs going silent stall solidification. Rewards (live parameters,
// Sept 2026): 8 TRX per block to the producer, 128 TRX per block shared by the top 127 candidates in proportion to
// votes; each SR keeps its brokerage (default 20%) and passes the rest to its voters.
import * as E from "./_eth.js";
import { slider, bindSliders, stats, mathLine, meters } from "./_viz.js";

const N_CAND = 40, SR = 27, SOLID = 19, BLOCKS_DAY = 86400 / 3;
const ENTITY = ["A", "B", "C", "D", "E"]; // a few operators run several candidates (simulated)

export function makeCandidates(seed = 16) {
  const r = E.rng(seed), out = [];
  for (let i = 0; i < N_CAND; i++) {
    const votes = 3.2e9 * Math.exp(-i / 9) * (0.85 + 0.3 * r()); // skewed, simulated
    const ent = i < 20 && r() < 0.45 ? ENTITY[Math.floor(r() * ENTITY.length)] : null;
    out.push({ name: `SR-${String(i + 1).padStart(2, "0")}`, votes, entity: ent });
  }
  return out;
}

export function electSRs(cands, extra) {
  const all = [...cands, ...(extra ? [extra] : [])].sort((a, b) => b.votes - a.votes);
  const top = all.slice(0, SR), cutoff = all[SR - 1].votes, next = all[SR]?.votes ?? 0;
  // operators: an entity with several SRs counts once; independent SRs count as themselves
  const byOp = {};
  top.forEach((c) => { const k = c.entity ? "entity " + c.entity : c.name; byOp[k] = (byOp[k] || 0) + 1; });
  const counts = Object.values(byOp).sort((a, b) => b - a);
  let acc = 0, haltOps = 0;
  for (const c of counts) { acc += c; haltOps++; if (acc >= SR - SOLID + 1) break; }
  return { all, top, cutoff, next, byOp, haltOps, topOp: counts[0] };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const cands = makeCandidates();
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("DPoS：票数怎样变成 27 个超级代表", "DPoS: how votes become 27 Super Representatives")}</div>
    <p class="demo-meta">${T("模拟的 40 个候选人和票数分布，不是链上的真实名单。标了 (A)–(E) 的候选人分属五个运营方，同一字母＝同一运营方（橙色条）；蓝色为独立 SR，灰色为落选者，红色为马洛里。", "A simulated set of 40 candidates and votes — not the live list. Candidates tagged (A)–(E) belong to five operators, same letter = same operator (orange bars); blue = independent SRs, gray = not elected, red = Mallory.")}</p>
    <div class="demo-grid">
      ${slider("tv-m", T("马洛里质押并投给自己候选人的 TRX（十亿）", "TRX Mallory stakes and votes for a candidate Mallory runs (billions)"), 0, 3, 0.05, 0.1)}
      ${slider("tv-t", T("萨姆投出的票（TRX）", "Sam's votes (TRX)"), 0, 100000, 1000, 10000)}
    </div>
    <div class="tv-stats"></div>
    <div class="tv-math"></div>
    <div class="tv-bars"></div>
    <p class="demo-tip">${T("试试：把马洛里的票拉到刚好超过第 27 名，看它挤掉谁；再看“停摆需要的运营方”——同一运营方跑多个 SR 时，让出块停摆需要的独立方比 9 个少得多。每 6 小时重新排名一次，所以选民可以换票，但只有持币多的人说了算。", "Try it: raise Mallory's votes just past the 27th candidate and see who drops out. Then watch “operators needed to halt”: when one operator runs several SRs, fewer than 9 independent parties can stall solidification. Ranks reset every 6 hours, so voters can switch — but only large holders move the needle.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const mv = vals["tv-m"] * 1e9;
    const extra = mv > 0 ? { name: T("马洛里", "Mallory"), votes: mv, entity: null, mallory: true } : null;
    const r = electSRs(cands, extra);
    const rank = extra ? r.all.indexOf(extra) + 1 : null;
    const inSet = rank && rank <= SR;
    const voterPool = 128 * BLOCKS_DAY; // TRX per day to voters, shared by the top 127 (here: all candidates)
    const totalVotes = r.all.reduce((a, c) => a + c.votes, 0);
    const samDaily = 0.8 * voterPool * (vals["tv-t"] / totalVotes);
    $(".tv-stats").innerHTML = stats([
      [T("进入前 27 的门槛（第 27 名票数）", "Bar to enter the top 27 (27th place)"), `${(r.cutoff / 1e9).toFixed(2)}B`],
      [T("马洛里的排名", "Mallory's rank"), extra ? `#${rank} ${inSet ? T("（成为 SR）", "(becomes an SR)") : T("（落选）", "(not elected)")}` : "—", inSet ? "neg" : ""],
      [T("最大运营方控制的 SR 数", "SRs run by the largest operator"), `${r.topOp} / 27`],
      [T("让固化停摆需要的运营方", "Operators needed to halt solidification"), `${r.haltOps}`, r.haltOps < 9 ? "neg" : "pos"],
      [T("萨姆每天的投票奖励（约）", "Sam's daily voting reward (approx.)"), `${samDaily.toFixed(2)} TRX`],
    ]);
    const kS = T("固化", "solid"), kH = T("停摆", "halt");
    $(".tv-math").innerHTML = mathLine(String.raw`\begin{aligned} k_{\text{${kS}}} &= \left\lfloor \tfrac{2 \times 27}{3} \right\rfloor + 1 = 19 \\ k_{\text{${kH}}} &= 27 - 19 + 1 = 9 \end{aligned}`)
      + mathLine(String.raw`\begin{aligned} r_{\text{${T("萨姆", "Sam")}}} &\approx 0.8 \times \underbrace{128 \times 28{,}800}_{\text{${T("每天给选民的 TRX", "TRX/day to voters")}}} \times \frac{${Math.round(vals["tv-t"]).toLocaleString("en-US").replace(/,/g, "{,}")}}{${(totalVotes / 1e9).toFixed(2)} \times 10^{9}} \\[6pt] &= ${samDaily.toFixed(2)}\ \text{${T("TRX/天", "TRX/day")}} \end{aligned}`);
    const shown = r.all.slice(0, 32);
    const max = shown[0].votes;
    // operator tag in the label (short), vote count as the value, so nothing wraps on a phone
    $(".tv-bars").innerHTML = meters(shown.map((c, i) => {
      const tag = c.mallory ? "" : c.entity ? ` (${c.entity})` : "";
      const cls = c.mallory ? 2 : i < SR ? (c.entity ? 4 : 0) : 5;
      return [`#${i + 1} ${c.name}${tag}`, c.votes, max, cls, `${(c.votes / 1e9).toFixed(2)}B`];
    }));
  };
  bindSliders(root, { "tv-m": (v) => (+v).toFixed(2) + "B", "tv-t": (v) => (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
}
