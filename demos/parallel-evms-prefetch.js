// parallel-evms-prefetch — why knowing a block's accesses in advance (EIP-7928 block-level access lists) helps:
// state reads discovered one by one during execution wait for the disk serially; reads known up front can all be
// issued at once (queue depth q). Illustrative inputs; formulas are exact for this simple model.
import { slider, bindSliders, stats, mathLine, barChart, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("预取的好处：先知道要读什么，再一起去读", "The prefetch benefit: know what you will read, then read it all at once")}</div>
    <div class="demo-grid">
      ${slider("pvp-m", T("一个区块要读的状态条目 m", "State items a block reads, m"), 200, 20000, 200, 4000)}
      ${slider("pvp-c", T("内存缓存命中率", "In-memory cache hit rate"), 0, 99, 1, 80)}
      ${slider("pvp-t", T("一次随机读盘延迟（微秒）", "One random disk read (µs)"), 20, 400, 10, 100)}
      ${slider("pvp-q", T("并发读盘数 q（队列深度）", "Parallel disk reads q (queue depth)"), 1, 256, 1, 64)}
    </div>
    <div class="pvp-stats"></div>
    <div class="pvp-math"></div>
    <div class="pvp-chart"></div>
    <p class="demo-meta">${T("示意性参数，不是任何客户端的实测值。真实节点还要算状态根、跑 EVM、收发网络消息。", "Illustrative inputs, not measurements of any client. A real node also computes the state root, runs the EVM and talks to the network.")}</p>
    <p class="demo-tip">${T("试试：把缓存命中率调低（冷启动或状态很大时）。逐个发现的读盘时间线性变长；提前知道访问列表时，同样的读盘被 q 条并行队列摊薄。", "Try it: lower the cache hit rate (a cold start, or a very large state). Reads discovered one by one grow linearly; with the access list known up front, the same reads are spread over q parallel queues.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, {
    "pvp-m": (v) => fmt(v), "pvp-c": (v) => v + "%", "pvp-t": (v) => v + " µs", "pvp-q": (v) => String(v),
  }, (v) => {
    const m = v["pvp-m"], c = v["pvp-c"] / 100, t = v["pvp-t"], q = v["pvp-q"];
    const disk = Math.round(m * (1 - c));
    const serial = (disk * t) / 1000, pre = (Math.ceil(disk / q) * t) / 1000; // ms
    $(".pvp-stats").innerHTML = stats([
      [T("要读盘的条目", "Items read from disk"), fmt(disk), ""],
      [T("边执行边读（串行）", "Discover as you go (serial)"), fmt(serial) + " ms", serial > 300 ? "neg" : ""],
      [T("有访问列表（预取）", "With an access list (prefetch)"), fmt(pre) + " ms", "pos"],
      [T("读盘时间缩短", "I/O time cut by"), pre > 0 ? (serial / pre).toFixed(1) + "×" : "—", "acc"],
    ]);
    $(".pvp-math").innerHTML = mathLine(String.raw`t_{\text{serial}} = m(1-c)\,t_d = ${fmt(disk)} \times ${t}\,\mu\text{s} = ${fmt(serial)}\ \text{ms}`) + mathLine(String.raw`t_{\text{prefetch}} = \left\lceil \tfrac{m(1-c)}{q} \right\rceil t_d = ${fmt(pre)}\ \text{ms}`);
    $(".pvp-chart").innerHTML = barChart({
      bars: [
        { label: T(`串行读盘 ${fmt(serial)} ms`, `serial reads ${fmt(serial)} ms`), value: serial, cls: 2 },
        { label: T(`预取 ${fmt(pre)} ms`, `prefetch ${fmt(pre)} ms`), value: pre, cls: 3 },
        { label: T("Monad 区块 300 ms", "Monad block 300 ms"), value: 300, cls: 5 },
      ],
      yfmt: (x) => fmt(x) + " ms",
    });
  });
}
