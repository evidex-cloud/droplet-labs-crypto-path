// solidity-advanced — C3 linearization visualiser. Solidity lists base contracts "most base-like first" and linearizes
// L(C) = [C] + merge(L(Pn), …, L(P1), [Pn, …, P1]) (Python's C3 with the parent list reversed). Shows the merge step by step,
// the final order, and where each `super` call goes. Pure JS (the algorithm is the same one solc applies).
import { seg, onSeg, flowDiagram, esc } from "./_viz.js";

// Each preset: contracts in declaration order: [name, parents (most base-like first), functions it defines, fn → calls super?]
const PRESETS = {
  diamond: {
    fn: "who",
    list: [["A", [], { who: false }], ["B", ["A"], { who: true }], ["C", ["A"], { who: true }], ["D", ["B", "C"], { who: true }]],
  },
  pass: {
    fn: "_msgSender",
    list: [["Context", [], { _msgSender: false }], ["Ownable", ["Context"], { owner: false, _checkOwner: false }], ["HarborPass", ["Ownable"], { buy: false, withdraw: false }]],
  },
  token: {
    fn: "_update",
    list: [["Context", [], { _msgSender: false }], ["ERC20", ["Context"], { _update: false, transfer: false }], ["EIP712", [], { _domainSeparatorV4: false }],
      ["Nonces", [], { nonces: false }], ["ERC20Permit", ["ERC20", "EIP712", "Nonces"], { permit: false, nonces: true }],
      ["Votes", ["Context", "EIP712", "Nonces"], { delegate: false }], ["ERC20Votes", ["ERC20", "Votes"], { _update: true }],
      ["HarborToken", ["ERC20", "ERC20Permit", "ERC20Votes"], { _update: true, nonces: true }]],
  },
  broken: {
    fn: "who",
    list: [["Base", [], { who: false }], ["Child", ["Base"], { who: true }], ["Bad", ["Child", "Base"], { who: true }]],
  },
};

// C3 for Solidity. Returns {order, steps} or throws with the merge state where it got stuck.
function linearize(graph, name, memo = {}) {
  if (memo[name]) return memo[name];
  const parents = graph[name] || [];
  const seqs = [...parents].reverse().map((p) => [...linearize(graph, p, memo).order]);
  seqs.push([...parents].reverse());
  const order = [name], steps = [];
  for (;;) {
    const live = seqs.filter((s) => s.length);
    if (!live.length) break;
    let pick = null;
    for (const s of live) { const h = s[0]; if (!live.some((t) => t.indexOf(h) > 0)) { pick = h; break; } }
    steps.push({ seqs: live.map((s) => [...s]), pick });
    if (!pick) { const e = new Error("impossible"); e.steps = steps; throw e; }
    order.push(pick);
    for (const s of live) if (s[0] === pick) s.shift();
  }
  return (memo[name] = { order, steps });
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let key = "diamond", swapped = false;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("C3 线性化：super 到底调用谁？", "C3 linearization: where does super go?")}</div>
    <div class="demo-row"><span class="demo-label">${T("继承图", "Inheritance graph")}</span>
      ${seg("sa-p", [["diamond", T("菱形 A-B-C-D", "diamond A-B-C-D")], ["pass", "HarborPass v2"], ["token", T("OZ 代币（简化）", "OZ token (simplified)")], ["broken", T("顺序写反", "wrong order")]], key)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn" data-swap="1">${T("把最后一个合约的父合约顺序倒过来", "Reverse the last contract's parent order")}</button></div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("声明", "Declarations")}</div><pre class="code" data-lang="solidity"><code class="sa-code"></code></pre></div>
      <div><div class="demo-label">${T("继承关系（箭头指向父合约）", "Inheritance (arrows point to parents)")}</div><div class="sa-graph"></div></div>
    </div>
    <div class="demo-block sa-out"></div>
    <div class="demo-block"><div class="demo-label">${T("merge 的每一步（每行：还剩的序列 → 选中的头）", "Each merge step (remaining sequences → the head picked)")}</div><div class="sa-steps"></div></div>
    <p class="demo-tip">${T("看什么：在菱形里，C 只继承了 A，可一旦放进 D，C 里的 super.who() 调用的是 B——super 指向的是“线性化顺序里的下一个”，不是“我的父合约”。再点“顺序写反”：父合约必须从“最基础”写到“最派生”，否则编译器报 Linearization of inheritance graph impossible。", "What to notice: in the diamond, C only inherits A, yet inside D the call super.who() in C runs B — super means “the next contract in the linearized order”, not “my parent”. Then try “wrong order”: parents must be listed from most base-like to most derived, or the compiler stops with Linearization of inheritance graph impossible.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function draw() {
    const P = PRESETS[key];
    const list = P.list.map(([n, ps, fns], i) => [n, i === P.list.length - 1 && swapped ? [...ps].reverse() : ps, fns]);
    const graph = Object.fromEntries(list.map(([n, ps]) => [n, ps]));
    const fnsOf = Object.fromEntries(list.map(([n, , f]) => [n, f]));
    const last = list[list.length - 1][0];
    // code
    const kw = (s) => `<span class="tk-k">${s}</span>`;
    $(".sa-code").innerHTML = list.map(([n, ps, fns]) => {
      const body = Object.entries(fns).map(([f, sup]) => `    ${kw("function")} <span class="tk-f">${f}</span>() …${sup ? ` <span class="tk-c">// super.${f}()</span>` : ""}`).join("\n");
      return `${kw("contract")} <span class="tk-t">${n}</span>${ps.length ? ` ${kw("is")} ${ps.join(", ")}` : ""} {\n${body}\n}`;
    }).join("\n");
    // graph layout: level = longest distance to a root
    const lvl = {};
    const L = (n) => (lvl[n] ??= graph[n].length ? 1 + Math.max(...graph[n].map(L)) : 0);
    list.forEach(([n]) => L(n));
    const maxL = Math.max(...Object.values(lvl)), byL = {};
    list.forEach(([n]) => (byL[lvl[n]] ||= []).push(n));
    const maxN = Math.max(...Object.values(byL).map((a) => a.length));
    const W = Math.max(320, maxN * 110), H = 70 + maxL * 70, nodes = [];
    for (const [l, names] of Object.entries(byL)) names.forEach((n, i) => nodes.push({ id: n, label: n, x: (W / (names.length + 1)) * (i + 1), y: H - 30 - (+l) * 70, w: Math.min(110, W / (names.length + 1) - 12), h: 30, cls: n === last ? "hl" : "" }));
    const edges = list.flatMap(([n, ps]) => ps.map((p) => ({ from: n, to: p })));
    // plain .chart (not .chart.flow): the small graph scales to its column instead of forcing a 480-px scroll area
    $(".sa-graph").innerHTML = flowDiagram({ nodes, edges, W, H }).replace('class="chart flow"', 'class="chart"');
    // linearize
    let res = null, err = null;
    try { res = linearize(graph, last); } catch (e) { err = e; }
    const stepsOf = res ? res.steps : err.steps;
    $(".sa-steps").innerHTML = `<table><thead><tr><th>#</th><th>${T("剩余序列", "remaining sequences")}</th><th>${T("选中", "picked")}</th></tr></thead><tbody>${stepsOf.map((s, i) => `<tr${s.pick ? "" : ' class="hl"'}><td>${i + 1}</td><td><code>${s.seqs.map((q) => "[" + q.join(", ") + "]").join(" ")}</code></td><td>${s.pick ? `<b>${s.pick}</b>` : `<span class="tag bad">${T("无合法的头", "no valid head")}</span>`}</td></tr>`).join("")}</tbody></table>
      <p class="demo-meta">${T("规则：取第一个“不出现在任何序列尾部”的头；把它从所有序列头部移走；重复。", "Rule: take the first head that appears in no sequence's tail; remove it from the front of every sequence; repeat.")}</p>`;
    if (err) {
      $(".sa-out").innerHTML = `<div class="demo-warn"><b>TypeError: Linearization of inheritance graph impossible</b><br>${T(`${last} 把 ${graph[last].join("、")} 写成这个顺序，要求 ${graph[last][graph[last].length - 1]} 比 ${graph[last][0]} 更“派生”，但事实相反。把父合约的顺序倒过来试试。`, `${last} lists ${graph[last].join(", ")} in this order, which claims ${graph[last][graph[last].length - 1]} is more derived than ${graph[last][0]} — the opposite is true. Reverse the parent order.`)}</div>`;
      return;
    }
    const order = res.order;
    const f = P.fn;
    const defs = order.filter((c) => fnsOf[c] && f in fnsOf[c]);
    // follow super calls from the most derived definition
    const chain = [];
    if (defs.length) { let i = order.indexOf(defs[0]); for (;;) { const c = order[i]; chain.push(c); if (!fnsOf[c][f]) break; const nextIdx = order.findIndex((x, j) => j > i && fnsOf[x] && f in fnsOf[x]); if (nextIdx < 0) break; i = nextIdx; } }
    $(".sa-out").innerHTML = `<div class="demo-label">${T("线性化结果", "Linearized order")} L(${last})</div>
      <div class="demo-row">${order.map((c, i) => `<span class="pill${i === 0 ? " ok" : ""}">${i + 1}. ${esc(c)}</span>`).join(" → ")}</div>
      <div class="demo-label" style="margin-top:10px">${T(`调用 ${last}.${f}() 时真正执行的顺序（沿着 super）`, `What runs for ${last}.${f}() (following super)`)}</div>
      <div class="demo-row">${chain.map((c) => `<code>${esc(c)}.${f}()</code>`).join(" → ")}</div>
      ${chain.slice(0, -1).filter((c, i) => !graph[c].includes(chain[i + 1])).map((c) => { const nx = chain[chain.indexOf(c) + 1]; return `<p class="demo-meta">${T(`${c} 的 super 是 ${nx}——而 ${c} 根本没有继承 ${nx}。同一段 ${c} 的代码，放进不同的派生合约，super 可能指向不同的合约。`, `${c}'s super is ${nx} — a contract ${c} does not even inherit. The same code in ${c} can reach a different contract through super, depending on who inherits it.`)}</p>`; }).join("")}
      ${key === "token" ? `<p class="demo-meta">${T("ERC20 和 ERC20Votes 都定义了 _update，所以 HarborToken 必须写 override(ERC20, ERC20Votes) 并调用 super._update；nonces 同理（ERC20Permit 与 Nonces）。接口被省略了。", "Both ERC20 and ERC20Votes define _update, so HarborToken must declare override(ERC20, ERC20Votes) and call super._update; the same holds for nonces (ERC20Permit and Nonces). Interfaces are omitted.")}</p>` : ""}
      ${key === "pass" ? `<p class="demo-meta">${T("最简单的情形：一条链。HarborPass → Ownable → Context。", "The simplest case: a single chain. HarborPass → Ownable → Context.")}</p>` : ""}`;
  }
  draw();
  onSeg(root, "sa-p", (v) => { key = v; swapped = false; draw(); });
  root.querySelector("[data-swap]").addEventListener("click", () => { swapped = !swapped; draw(); });
}
