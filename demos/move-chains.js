// move-chains — resource-safety playground: a tiny linear-type checker in the spirit of Move's abilities
// (copy, drop, store, key). Pick a type, toggle its abilities, run an attempt, and watch the checker accept
// or reject it with the reason. The checker is real (it runs in your browser); the Move syntax is simplified.
import { seg, onSeg, stats, esc } from "./_viz.js";

const TYPES = {
  coin: { name: "Coin<HBR>", abil: ["key", "store"], destroy: "coin::burn(&mut cap, {v})", obj: true },
  boat: { name: "Boat", abil: ["key", "store"], destroy: "boats::scrap({v})", obj: true },
  u64: { name: "u64", abil: ["copy", "drop", "store"], destroy: null, obj: false },
  receipt: { name: "Receipt", abil: [], destroy: "shop::repay(pay, {v})", obj: false },
};
const ABIL = ["copy", "drop", "store", "key"];

// statements: {op, src, dst?, to?}
const PRESETS = {
  dup: { type: "coin", prog: [{ op: "copy", src: "a", dst: "b" }, { op: "transfer", src: "a", to: "@sam" }, { op: "transfer", src: "b", to: "@mallory" }, { op: "end" }] },
  forget: { type: "coin", prog: [{ op: "end" }] },
  twice: { type: "coin", prog: [{ op: "transfer", src: "a", to: "@sam" }, { op: "transfer", src: "a", to: "@mallory" }, { op: "end" }] },
  pay: { type: "coin", prog: [{ op: "transfer", src: "a", to: "@sam" }, { op: "end" }] },
  vault: { type: "boat", prog: [{ op: "store", src: "a" }, { op: "end" }] },
  potato: { type: "receipt", prog: [{ op: "end" }] },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let typeKey = "coin", abil = new Set(TYPES.coin.abil), prog = PRESETS.dup.prog.map((s) => ({ ...s })), preset = "dup";

  const presetLabels = [
    ["dup", T("复制一枚币", "Duplicate a coin")],
    ["forget", T("把币忘在函数里", "Forget a coin")],
    ["twice", T("同一枚币付两次", "Spend it twice")],
    ["pay", T("付给萨姆", "Pay Sam")],
    ["vault", T("船放进保险箱", "Boat into a vault")],
    ["potato", T("借了不还（烫手山芋）", "Borrow, never repay")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("资源安全试验场：Move 的四种能力", "Resource-safety playground: Move's four abilities")}</div>
    <div class="demo-row"><span class="demo-label">${T("试一次", "Attempt")}</span>${seg("mcp-pre", presetLabels, preset)}</div>
    <div class="demo-row"><span class="demo-label">${T("类型", "Type")}</span>${seg("mcp-type", [["coin", "Coin&lt;HBR&gt;"], ["boat", "Boat"], ["u64", "u64"], ["receipt", "Receipt"]], typeKey)}</div>
    <div class="demo-row mcp-abil"></div>
    <div class="demo-block"><pre class="code mcp-code"><code></code></pre></div>
    <div class="demo-row"><span class="demo-label">${T("加一行", "Add a line")}</span>
      <div class="demo-btns">
        <button type="button" class="demo-btn" data-add="copy">let b = copy a;</button>
        <button type="button" class="demo-btn" data-add="move">let b = a;</button>
        <button type="button" class="demo-btn" data-add="transfer">transfer(…, @sam);</button>
        <button type="button" class="demo-btn" data-add="store">vault.put(…);</button>
        <button type="button" class="demo-btn" data-add="destroy">${T("模块内销毁 a", "destroy a via its module")}</button>
        <button type="button" class="demo-btn" data-add="clear">${T("清空", "Clear")}</button>
      </div></div>
    <div class="mcp-stats"></div>
    <div class="demo-log mcp-log"></div>
    <div class="demo-meta mcp-sol"></div>
    <p class="demo-tip">${T("试试：选“复制一枚币”，再给 Coin&lt;HBR&gt; 勾上 copy——它就能编译了，币也就不再稀缺。检查器是真的在你浏览器里运行；Move 语法做了简化。", "Try it: pick “Duplicate a coin”, then tick copy for Coin&lt;HBR&gt; — now it compiles, and the coin is no longer scarce. The checker really runs in your browser; the Move syntax is simplified.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const lineText = (s) => {
    const ty = TYPES[typeKey];
    switch (s.op) {
      case "copy": return `let ${s.dst} = copy ${s.src};`;
      case "move": return `let ${s.dst} = ${s.src};`;
      case "transfer": return `transfer::public_transfer(${s.src}, ${s.to});`;
      case "store": return `vault.put(${s.src});`;
      case "destroy": return (ty.destroy || "/* no destructor */ {v}").replace("{v}", s.src) + ";";
      default: return `} // ${T("函数结束", "end of function")}`;
    }
  };

  // The checker: tracks which variables still hold a live value, and applies the ability rules.
  function check() {
    const ty = TYPES[typeKey], has = (a) => abil.has(a);
    const live = new Map([["a", true]]);
    const out = [];
    let ok = true, created = 0, destroyed = 0, lost = 0;
    const need = (v) => (live.get(v) ? null : live.has(v) ? T(`“${v}”的值已经被移走了（use after move）`, `the value in “${v}” was already moved (use after move)`) : T(`没有变量“${v}”`, `no variable “${v}”`));
    for (const s of prog) {
      let err = null, note = "";
      if (s.op === "end") {
        const left = [...live.entries()].filter(([, l]) => l).map(([v]) => v);
        const bad = left.filter(() => !has("drop"));
        if (bad.length) err = T(`${bad.join("、")} 仍持有 ${ty.name}，而它没有 drop 能力：函数结束前必须把它转走、存起来或显式销毁`, `${bad.join(", ")} still hold${bad.length > 1 ? "" : "s"} a ${ty.name}, which has no drop ability: it must be transferred, stored or explicitly destroyed before the function ends`);
        else if (left.length) { note = T(`${left.join("、")} 被静默丢弃（${ty.name} 有 drop）`, `${left.join(", ")} silently dropped (${ty.name} has drop)`); lost += left.length; }
        else note = T("没有遗留的值", "nothing left over");
      } else {
        err = need(s.src);
        if (!err) {
          if (s.op === "copy") {
            if (!has("copy")) { err = T(`${ty.name} 没有 copy 能力，不能复制`, `${ty.name} lacks the copy ability — it cannot be duplicated`); live.set(s.dst, true); }
            else { live.set(s.dst, true); created++; note = T("复制成功：现在有两份", "copied: there are now two"); }
          } else if (s.op === "move") { live.set(s.src, false); live.set(s.dst, true); note = T(`值从 ${s.src} 移到 ${s.dst}；${s.src} 不再可用`, `value moved from ${s.src} to ${s.dst}; ${s.src} is now unusable`); }
          else if (s.op === "transfer") {
            if (!ty.obj || !has("key")) err = T(`${ty.name} 没有 key 能力：它不是链上对象，不能单独转给一个地址`, `${ty.name} has no key ability: it is not an on-chain object and cannot be sent to an address on its own`);
            else if (!has("store")) err = T(`public_transfer 要求 key + store；${ty.name} 缺 store，只能由定义它的模块转移`, `public_transfer needs key + store; ${ty.name} lacks store, so only its own module may transfer it`);
            else { live.set(s.src, false); note = T(`${s.src} 移交给 ${s.to}，本函数里不再可用`, `${s.src} handed to ${s.to}; no longer usable here`); }
          } else if (s.op === "store") {
            if (!has("store")) err = T(`${ty.name} 没有 store 能力，不能放进别的对象里`, `${ty.name} lacks store — it cannot be put inside another object`);
            else { live.set(s.src, false); note = T(`${s.src} 放进了保险箱（仍然存在）`, `${s.src} now lives inside the vault (still exists)`); }
          } else if (s.op === "destroy") {
            if (!ty.destroy) err = T(`${ty.name} 是普通值，没有专门的销毁函数；它靠 drop 能力被丢弃`, `${ty.name} is a plain value with no destructor; it is discarded via drop`);
            else { live.set(s.src, false); destroyed++; note = T("只有定义这个类型的模块能拆开它：这是显式销毁（例如 burn 需要 TreasuryCap）", "only the module that defines the type can unpack it: this is explicit destruction (burn needs the TreasuryCap)"); }
          }
        }
      }
      if (err) ok = false;
      out.push({ text: lineText(s), err, note });
    }
    return { out, ok, created, destroyed, lost };
  }

  const draw = () => {
    const ty = TYPES[typeKey];
    $(".mcp-abil").innerHTML = `<span class="demo-label">${T("能力", "Abilities")}</span>` + ABIL.map((a) => `<label class="demo-check"><input type="checkbox" data-ab="${a}"${abil.has(a) ? " checked" : ""}> ${a}</label>`).join(" ");
    const shown = ["key", "store", "copy", "drop"].filter((a) => abil.has(a)).join(", ");
    const decl = typeKey === "u64"
      ? `// u64: ${T("内置类型", "built-in type")}${shown ? ", has " + shown : ""}`
      : `public struct ${ty.name.replace("<HBR>", "<phantom T>")}${shown ? " has " + shown : ""} { … }`;
    const r = check();
    const body = r.out.map((l, i) => `  ${esc(l.text)}${l.err ? `   <span class="tk-c">// ✗ ${T("第", "line ")}${i + 1}${T(" 行", "")}</span>` : ""}`).join("\n");
    $(".mcp-code code").innerHTML = `<span class="tk-c">// ${T("简化的 Move", "simplified Move")}</span>\n<span class="tk-k">${esc(decl)}</span>\n\n<span class="tk-k">fun</span> <span class="tk-f">attempt</span>(a: ${esc(ty.name)}, …) {\n${body}`;
    const log = $(".mcp-log");
    log.innerHTML = r.out.map((l, i) => `<div class="${l.err ? "bad" : "ok"}">${l.err ? "✗" : "✓"} ${T("第", "line ")}${i + 1}${T(" 行", "")}: ${esc(l.err || l.note)}</div>`).join("");
    const orig = TYPES[typeKey].abil, changed = ABIL.some((a) => orig.includes(a) !== abil.has(a));
    const sc = r.ok ? (r.created > 0 && ty.obj ? T("编译通过——但凭空多出了资产", "compiles — but an asset appeared from nothing") : r.lost > 0 && ty.obj ? T("编译通过——但资产悄悄消失了", "compiles — but an asset silently vanished") : T("编译通过", "compiles")) : T("被拒绝", "rejected");
    $(".mcp-stats").innerHTML = stats([
      [T("结果", "Result"), sc, r.ok && !(ty.obj && (r.created || r.lost)) ? "pos" : "neg"],
      [T("凭空复制", "Duplicated"), String(r.created), r.created ? "neg" : ""],
      [T("静默丢失", "Silently lost"), String(r.lost), r.lost ? "neg" : ""],
      [T("能力声明", "Declared abilities"), changed ? T("已被你改动", "changed by you") : T("与 Sui 框架一致", "as in the framework"), changed ? "acc" : ""],
    ]);
    const sol = {
      dup: T("Solidity 里的同类错误：写了 balances[b] += amt 却忘了 balances[a] -= amt——编译器一声不吭。", "The Solidity analogue: balances[b] += amt without balances[a] -= amt — the compiler says nothing."),
      forget: T("Solidity 里代币只是映射里的数字，“忘掉”它不会报错；Move 里一枚币是必须被处理的值。", "In Solidity a token is a number in a mapping, so “forgetting” it raises no error; in Move a coin is a value you must deal with."),
      twice: T("Solidity 里双花靠手写的余额检查拦住；Move 里第二次使用在编译时就不存在。", "In Solidity a double spend is stopped by hand-written balance checks; in Move the second use doesn't compile."),
      pay: T("转账就是把值交出去：付完之后，调用方手里就没有这枚币了。", "Paying is handing the value over: afterwards the caller no longer holds the coin."),
      vault: T("有 store 的对象可以放进别的对象里——船进了保险箱，依然存在。", "An object with store can live inside another object — the boat is in the vault, still intact."),
      potato: T("没有任何能力的“烫手山芋”必须在同一笔交易里交回：这就是 Move 版闪电贷的保险丝。", "A “hot potato” with no abilities must be handed back in the same transaction: Move's fuse for flash loans."),
    }[preset] || T("自己写的程序：每一行都由同一套规则检查。", "Your own program: every line is checked by the same rules.");
    $(".mcp-sol").textContent = sol;
    root.querySelectorAll("[data-ab]").forEach((cb) => cb.addEventListener("change", () => { cb.checked ? abil.add(cb.dataset.ab) : abil.delete(cb.dataset.ab); draw(); }));
  };

  const setType = (k) => {
    typeKey = k; abil = new Set(TYPES[k].abil);
    root.querySelectorAll('[data-seg="mcp-type"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === k));
  };
  onSeg(root, "mcp-pre", (v) => { preset = v; setType(PRESETS[v].type); prog = PRESETS[v].prog.map((s) => ({ ...s })); draw(); });
  onSeg(root, "mcp-type", (v) => { typeKey = v; abil = new Set(TYPES[v].abil); draw(); });
  root.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.add; preset = "own";
    if (k === "clear") prog = [{ op: "end" }];
    else {
      const body = prog.filter((s) => s.op !== "end");
      const src = k === "copy" || k === "move" ? "a" : prog.some((s) => (s.op === "copy" || s.op === "move") && s.dst === "b") && k !== "copy" ? "b" : "a";
      body.push(k === "copy" || k === "move" ? { op: k, src: "a", dst: "b" } : { op: k, src, to: "@sam" });
      prog = [...body.slice(-7), { op: "end" }];
    }
    draw();
  }));
  draw();
}
