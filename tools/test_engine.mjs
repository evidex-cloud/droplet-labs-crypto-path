// Run every engine self-test: node tools/test_engine.mjs   (must stay green)
import { spawnSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
let bad = 0;
for (const t of ["test_eth.mjs", "test_evm.mjs", "test_defi.mjs", "test_zk.mjs"]) {
  const f = path.join(dir, t);
  if (!fs.existsSync(f)) { console.log(`· ${t} not found (skipped)`); continue; }
  const r = spawnSync(process.execPath, [f], { encoding: "utf8" });
  const last = (r.stdout || "").trim().split("\n").pop();
  console.log(`${r.status === 0 ? "✓" : "✗"} ${last}`);
  if (r.status !== 0) { bad++; console.log((r.stdout || "") + (r.stderr || "")); }
}
process.exit(bad ? 1 : 0);
