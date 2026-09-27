// other-networks-nakamoto — Nakamoto coefficient and HHI for a stake / block-production distribution
// (D.nakamotoCoefficient, D.hhi). Presets: equal producers (BSC-style 21 per epoch, 45 elected), an illustrative skewed set,
// and a "one large holder" set shaped like a 27-validator chain whose foundation holds ~48% of stake. Or type your own.
import * as D from "./_defi.js";
import { seg, onSeg, stats, mathLine, barChart } from "./_viz.js";

const PRESETS = {
  eq21: Array(21).fill(1),
  eq45: Array(45).fill(1),
  skew: [20, 15, 12, 10, 8, 7, 6, 5, 5, 4, 3, 3, 2],
  big: [48, ...Array(26).fill(2)],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let preset = "eq21", theta = "1/3";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("中本聪系数：最少几家就能卡住（或掌控）一条链？", "Nakamoto coefficient: how few parties can halt (or control) a chain?")}</div>
    <div class="demo-row"><span class="demo-label">${T("分布", "Distribution")}</span>
      ${seg("nc-pre", [["eq21", T("21 个均等出块者", "21 equal producers")], ["eq45", T("45 个均等", "45 equal")], ["skew", T("偏斜（示意）", "skewed (illustrative)")], ["big", T("一家独大 48% + 26 家", "one holder at 48% + 26 others")], ["custom", T("自己输入", "your own")]], preset)}</div>
    <div class="demo-field"><label class="demo-label" for="nc-ta">${T("份额（逗号分隔，会自动归一化）", "Shares (comma-separated, normalized automatically)")}</label><textarea class="demo-ta" id="nc-ta" rows="2">${PRESETS.eq21.join(", ")}</textarea></div>
    <div class="demo-row"><span class="demo-label">${T("门槛 θ", "Threshold θ")}</span>
      ${seg("nc-th", [["1/3", T("1/3：让 BFT 链停摆", "1/3: halt a BFT chain")], ["1/2", T("1/2：简单多数", "1/2: simple majority")], ["2/3", T("2/3：随意最终确定", "2/3: finalize anything")]], theta)}</div>
    <div class="nc-stats"></div>
    <div class="nc-math"></div>
    <div class="nc-chart"></div>
    <p class="demo-tip">${T("看什么：21 个均等出块者时，7 家恰好是 1/3，还不够“超过”，所以答案是 8。一家独大的分布里，1/3 门槛只要 1 家——验证者数量多，并不等于去中心化。", "What to notice: with 21 equal producers, 7 hold exactly 1/3 — not more — so the answer is 8. In the one-large-holder set a single entity clears 1/3: many validators do not by themselves mean decentralization.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const ta = $("#nc-ta");
  const draw = () => {
    const raw = ta.value.split(/[,\s]+/).map(Number).filter((x) => isFinite(x) && x > 0);
    if (!raw.length) { $(".nc-stats").innerHTML = stats([[T("输入", "Input"), T("请输入正数", "enter positive numbers"), "neg"]]); $(".nc-math").innerHTML = ""; $(".nc-chart").innerHTML = ""; return; }
    const th = theta === "1/3" ? 1 / 3 : theta === "1/2" ? 1 / 2 : 2 / 3;
    const nc = D.nakamotoCoefficient(raw, th), h = D.hhi(raw);
    const tot = raw.reduce((a, b) => a + b, 0), sorted = raw.map((v) => v / tot).sort((a, b) => b - a);
    const cum = sorted.slice(0, nc).reduce((a, b) => a + b, 0);
    $(".nc-stats").innerHTML = stats([
      [T("实体数", "Entities"), String(raw.length)],
      [T("中本聪系数", "Nakamoto coefficient"), String(nc), nc <= 3 ? "neg" : "acc"],
      ["HHI", Math.round(h.hhi).toLocaleString("en-US"), h.hhi > 2500 ? "neg" : ""],
      [T("等效实体数", "Effective number"), h.effectiveN.toFixed(1)],
    ]);
    $(".nc-math").innerHTML = mathLine(String.raw`\sum_{j=1}^{${nc}} s_{(j)} = ${(cum * 100).toFixed(1)}\% > \theta = ${theta === "1/3" ? String.raw`\tfrac{1}{3}` : theta === "1/2" ? String.raw`\tfrac{1}{2}` : String.raw`\tfrac{2}{3}`} \;\Rightarrow\; \mathrm{NC} = ${nc}`) + mathLine(String.raw`\text{HHI} = \sum_i (100\,s_i)^2 = ${Math.round(h.hhi).toLocaleString("en-US").replace(/,/g, "{,}")}`);
    $(".nc-chart").innerHTML = barChart({
      bars: sorted.slice(0, 45).map((s, i) => ({ label: String(i + 1), value: s * 100, cls: i < nc ? 2 : 1 })),
      yfmt: (v) => v.toFixed(v < 10 ? 1 : 0) + "%", xlabel: T("按份额从大到小排序（红色 = 凑够门槛的最少实体）", "sorted by share (red = the fewest entities that clear the threshold)"),
    });
  };
  onSeg(root, "nc-pre", (v) => { preset = v; if (v !== "custom") ta.value = PRESETS[v].join(", "); draw(); });
  onSeg(root, "nc-th", (v) => { theta = v; draw(); });
  ta.addEventListener("input", draw);
  draw();
}
