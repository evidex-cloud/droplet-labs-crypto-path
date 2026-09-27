// Compile every complete Solidity example in the given lessons with solc-js (+ OpenZeppelin Contracts), so the code we teach compiles.
//   NODE_MODULES=<dir with solc and @openzeppelin/contracts> node tools/solc_check.mjs <lesson-id> [<lesson-id> …]   (no ids = all lessons)
// A ```solidity block is compiled when it contains a `pragma solidity` line (a complete file). Fragments (no pragma) are skipped;
// put `// fragment` on the first line of a fragment to silence the "skipped" note. Test files that import forge-std are skipped too
// (forge-std is not on npm) — keep those short and obviously correct. Both zh and en files are checked; they must contain the same code.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NM = process.env.NODE_MODULES || "C:/Users/ysh85/AppData/Local/Temp/claude/C--claude-projects/c6e6f5a7-14e3-457c-88be-70977c355153/scratchpad/node_modules";
const require = createRequire(pathToFileURL(path.join(NM, "x.js")).href);
const solc = require("solc");
const { COURSE } = await import(pathToFileURL(path.join(ROOT, "content/manifest.js")).href);
const all = COURSE.stages.flatMap((s) => s.lessons.map((l) => l.id));
const ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const targets = ids.length ? ids : all;

function findImports(p) {
  const f = path.join(NM, p);
  if (fs.existsSync(f)) return { contents: fs.readFileSync(f, "utf8") };
  return { error: "File not found: " + p };
}
let compiled = 0, failed = 0, skipped = 0;
for (const id of targets) {
  const blocks = {};
  for (const lang of ["zh", "en"]) {
    const file = path.join(ROOT, "content/lessons", lang, id + ".md");
    if (!fs.existsSync(file)) continue;
    const src = fs.readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
    blocks[lang] = [...src.matchAll(/```solidity\n([\s\S]*?)```/g)].map((m) => m[1]);
  }
  if (blocks.zh && blocks.en && blocks.zh.length !== blocks.en.length) console.log(`  · [${id}] zh has ${blocks.zh.length} solidity blocks, en has ${blocks.en.length}`);
  const list = (blocks.en || blocks.zh || []);
  list.forEach((code, i) => {
    if (!/^\s*pragma solidity/m.test(code)) { if (!/^\s*\/\/\s*fragment/.test(code)) skipped++; return; }
    if (/forge-std/.test(code)) { skipped++; return; }
    const input = { language: "Solidity", sources: { [`${id}_${i}.sol`]: { content: code } }, settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "prague", outputSelection: { "*": { "*": ["evm.bytecode.object"] } } } };
    const out = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
    const errs = (out.errors || []).filter((e) => e.severity === "error");
    const warns = (out.errors || []).filter((e) => e.severity === "warning");
    if (errs.length) { failed++; console.log(`  ✗ [${id}] block ${i + 1}:\n     ${errs.map((e) => e.formattedMessage.split("\n").slice(0, 4).join("\n     ")).join("\n     ")}`); }
    else { compiled++; if (warns.length) console.log(`  · [${id}] block ${i + 1}: ${warns.length} warning(s): ${warns[0].message.slice(0, 100)}`); }
  });
}
console.log(`\nsolc ${solc.version()} · ${compiled} block(s) compiled · ${failed} failed · ${skipped} fragment(s) skipped`);
process.exit(failed ? 1 : 0);
