// l2-landscape-revenue — sequencer economics: what users pay an L2 vs what the L2 pays Ethereum.
// Preset = Base on 26 Sep 2026 (growthepie): 7.10M transactions, ~$66.6k user fees, ~1.04 GB of blobs for ~$14,
// ~$357 total L1 costs. Arithmetic only; blob count assumes perfectly packed 128 KiB blobs.
import { slider, bindSliders, stats, mathLine, barChart, fmt, texNum } from "./_viz.js";

const BLOB_BYTES = 131072;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("排序器的账本：用户付了多少，L1 收了多少", "The sequencer's books: what users pay vs what Ethereum is paid")}</div>
    <div class="demo-grid">
      ${slider("l2r-tx", T("每日交易数（百万）", "Transactions per day (millions)"), 0.5, 20, 0.1, 7.1)}
      ${slider("l2r-fee", T("平均每笔手续费（美元，对数）", "Average fee per tx (USD, log)"), -4, -1, 0.001, Math.log10(0.00938))}
      ${slider("l2r-b", T("每笔占用的 blob 字节", "Blob bytes per transaction"), 20, 1000, 1, 146)}
      ${slider("l2r-p", T("blob 价格（相对 2026-09 的倍数，对数）", "Blob price (× the Sept 2026 level, log)"), 0, 4, 0.01, 0)}
      ${slider("l2r-o", T("其他 L1 成本（美元/天：提交状态根、证明）", "Other L1 costs (USD/day: state roots, proofs)"), 0, 5000, 1, 343)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on l2r-base">${T("Base，2026-09-26", "Base, 2026-09-26")}</button>
      <button type="button" class="demo-btn l2r-spike">${T("blob 贵 1,000 倍会怎样", "What if blobs cost 1,000× more")}</button>
    </div>
    <div class="l2r-stats"></div>
    <div class="l2r-math"></div>
    <div class="l2r-chart"></div>
    <p class="demo-meta">${T("预设数据来自 growthepie（2026-09-26）；每笔字节数 = 1.04 GB ÷ 710 万笔（推算）；不含服务器、人员成本，也不含 MEV 收入。", "Preset from growthepie (2026-09-26); bytes per tx = 1.04 GB ÷ 7.10M transactions (derived). Excludes servers and staff, and excludes MEV income.")}</p>
    <p class="demo-tip">${T("看什么：2026 年 blob 便宜到几乎可以忽略，用户付的钱绝大部分是排序器的毛利。把 blob 价格拉高 1,000 倍，看数据成本什么时候开始吃掉利润。", "What to notice: in 2026 blobs are so cheap that almost everything users pay is the sequencer's gross margin. Raise the blob price 1,000× and watch when data starts eating the margin.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const el = (id) => root.querySelector("#" + id);
  const blob0 = 14 / (1.04e9 / BLOB_BYTES); // ≈ $0.00176 per blob, Base's measured average that day

  const draw = () => {
    const tx = vals["l2r-tx"] * 1e6, fee = 10 ** vals["l2r-fee"], bytes = vals["l2r-b"], mult = 10 ** vals["l2r-p"], other = vals["l2r-o"];
    const blobs = (tx * bytes) / BLOB_BYTES, pBlob = blob0 * mult;
    const data = blobs * pBlob, l1 = data + other, rev = tx * fee, margin = rev - l1;
    $(".l2r-stats").innerHTML = stats([
      [T("用户付的手续费", "User fees"), "$" + fmt(rev, 3), "acc"],
      [T("blob 数据费", "Blob data fees"), `$${fmt(data, 3)} (${fmt(blobs, 3)} blobs)`],
      [T("L1 总成本", "Total L1 cost"), "$" + fmt(l1, 3)],
      [T("毛利", "Gross margin"), `$${fmt(margin, 3)} · ${((margin / rev) * 100).toFixed(1)}%`, margin >= 0 ? "pos" : "neg"],
      [T("每笔：付 / 成本", "Per tx: paid / cost"), `$${fee.toFixed(4)} / $${String(+(l1 / tx).toPrecision(2))}`],
      [T("占以太坊 blob 目标容量", "Share of Ethereum's blob target"), `${((blobs / (14 * 7200)) * 100).toFixed(1)}%`],
    ]);
    $(".l2r-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{${T("毛利", "margin")}} &= \underbrace{${texNum(tx, 3)} \times \$${fee.toFixed(4)}}_{\text{${T("手续费", "fees")}}} - \Big(\underbrace{\tfrac{${texNum(tx, 3)} \times ${bytes}}{131{,}072} \times \$${pBlob.toPrecision(3)}}_{\text{blob}} + \$${Math.round(other).toLocaleString("en-US").replace(/,/g, "{,}")}\Big) \\ &\approx \$${Math.round(margin).toLocaleString("en-US").replace(/,/g, "{,}")}\ (${((margin / rev) * 100).toFixed(1)}\%) \end{aligned}`);
    $(".l2r-chart").innerHTML = barChart({
      bars: [
        { label: T("用户手续费", "user fees"), value: rev, cls: 0 },
        { label: T("blob 费", "blob fees"), value: data, cls: 4 },
        { label: T("其他 L1 成本", "other L1"), value: other, cls: 5 },
        { label: T("毛利", "margin"), value: margin, cls: margin >= 0 ? 3 : 2 },
      ],
      yfmt: (v) => "$" + fmt(v, 2),
    });
  };
  let rerun = () => {};
  const set = (o) => { for (const [k, v] of Object.entries(o)) el(k).value = String(v); rerun(); };
  rerun = bindSliders(root, {
    "l2r-tx": (v) => `${(+v).toFixed(1)}M`, "l2r-fee": (v) => "$" + (10 ** v).toFixed(4), "l2r-b": (v) => `${v} B`,
    "l2r-p": (v) => "×" + fmt(10 ** v, 3), "l2r-o": (v) => "$" + v,
  }, (v) => { vals = v; draw(); });
  $(".l2r-base").addEventListener("click", () => set({ "l2r-tx": 7.1, "l2r-fee": Math.log10(0.00938), "l2r-b": 146, "l2r-p": 0, "l2r-o": 343 }));
  $(".l2r-spike").addEventListener("click", () => set({ "l2r-tx": 7.1, "l2r-fee": Math.log10(0.00938), "l2r-b": 146, "l2r-p": 3, "l2r-o": 343 }));
}
