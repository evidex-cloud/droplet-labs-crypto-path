// tx-lifecycle-censor — how long can a censoring minority delay a valid transaction?
// Without inclusion lists: each slot's block comes from a censoring builder/relay with probability c, so
// Pr[still excluded after k slots] = c^k. With FOCIL (EIP-7805, a draft scheduled for the Hegotá fork): a block that omits
// a listed transaction fails unless all 16 inclusion-list members also censor — a simplified model: p = c · v^16.
import { lineChart, slider, bindSliders, seg, onSeg, stats, mathLine, fmt, texNum } from "./_viz.js";

const SLOT = 12;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let focil = "off", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("审查能拖多久？排除概率 = c 的 k 次方", "How long can censors delay you? Exclusion probability = c to the power k")}</div>
    <div class="demo-grid">
      ${slider("tc-c", T("会过滤这笔交易的区块份额 c", "Share of blocks that filter this tx, c"), 0, 0.99, 0.01, 0.24)}
      ${slider("tc-k", T("等待的插槽数 k", "Slots waited, k"), 1, 30, 1, 5)}
      ${slider("tc-v", T("会审查的验证者份额 v（仅 FOCIL）", "Share of validators that censor, v (FOCIL only)"), 0, 0.9, 0.01, 0.3)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("包含列表", "Inclusion lists")}</span>${seg("tc-f", [["off", T("没有（今天的主网）", "none (mainnet today)")], ["on", T("FOCIL（草案，计划进 Hegotá）", "FOCIL (draft, planned for Hegotá)")]], focil)}</div>
    <div class="tc-stats"></div>
    <div class="tc-math"></div>
    <div class="tc-chart"></div>
    <p class="demo-meta">${T("简化模型：每个插槽独立，出块方是否审查只看份额；FOCIL 部分假设 16 名包含列表委员都审查时才会漏掉这笔交易。FOCIL 仍是草案，尚未上线。", "Simplified model: slots are independent and censorship depends only on the share; the FOCIL part assumes a tx slips through only when all 16 inclusion-list members also censor. FOCIL is still a draft and not live.")}</p>
    <p class="demo-tip">${T("试试：c = 0.24（大约是会过滤受制裁地址的那个中继在 MEV-Boost 区块里所占的份额）时，等 5 个插槽（1 分钟）后仍被排除的概率还不到 0.1%——审查者能拖延，却很难挡住。把 c 拉到 0.95，才会拖上几分钟；打开 FOCIL，概率几乎归零。", "Try it: at c = 0.24 (roughly the share of MEV-Boost blocks delivered by a relay that filters sanctioned addresses), the chance of still being excluded after 5 slots (1 minute) is under 0.1% — censors can delay, but hardly block. Push c to 0.95 to get delays of minutes; switch FOCIL on and the probability all but vanishes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = vals["tc-c"], k = vals["tc-k"], v = vals["tc-v"];
    const p = focil === "on" ? c * v ** 16 : c;
    const pk = p ** k, wait = 1 / (1 - p);
    $(".tc-stats").innerHTML = stats([
      [T("每插槽被排除的概率", "Per-slot exclusion"), fmt(p, 3), "acc"],
      [T(`${k} 个插槽后仍被排除`, `Still excluded after ${k} slots`), pk < 1e-6 ? "< 0.0001%" : (pk * 100).toPrecision(3) + "%", pk > 0.05 ? "neg" : "pos"],
      [T("平均等待", "Expected wait"), `${fmt(wait, 3)} ${T("个插槽", "slot(s)")} ≈ ${fmt(wait * SLOT, 3)} s`],
    ]);
    $(".tc-math").innerHTML = mathLine(focil === "on"
      ? String.raw`\Pr[\text{${T("仍被排除", "excluded")}}] = (c\,v^{16})^{k} = (${texNum(c)} \times ${texNum(v)}^{16})^{${k}} = ${texNum(pk)}`
      : String.raw`\Pr[\text{${T("仍被排除", "excluded")}}] = c^{k} = ${texNum(c)}^{${k}} = ${texNum(pk)}, \qquad \E[\text{${T("等待", "wait")}}] = \frac{1}{1-c} = ${texNum(wait)}\ \text{${T("插槽", "slots")}}`);
    $(".tc-chart").innerHTML = lineChart({
      series: [
        { points: Array.from({ length: 30 }, (_, i) => [i + 1, Math.max(c ** (i + 1), 1e-9)]), cls: 2, label: T("没有包含列表", "no inclusion lists") },
        { points: Array.from({ length: 30 }, (_, i) => [i + 1, Math.max((c * v ** 16) ** (i + 1), 1e-9)]), cls: 3, label: "FOCIL", dashed: true },
      ],
      logY: true, xmin: 1, xmax: 30, ymin: 1e-9, ymax: 1,
      points: [{ x: k, y: Math.max(pk, 1e-9), cls: focil === "on" ? 3 : 2 }],
      xlabel: T("等待的插槽数 k（每个 12 秒）", "slots waited k (12 s each)"), ylabel: T("仍被排除的概率", "Pr still excluded"),
      yfmt: (y) => (y >= 0.01 ? fmt(y * 100, 2) + "%" : "1e" + Math.round(Math.log10(y))),
    });
  };
  bindSliders(root, { "tc-c": (v) => (+v).toFixed(2), "tc-k": (v) => `${v} (${v * SLOT} s)`, "tc-v": (v) => (+v).toFixed(2) }, (v) => { vals = v; draw(); });
  onSeg(root, "tc-f", (v) => { focil = v; draw(); });
}
