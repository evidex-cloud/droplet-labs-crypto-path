// Engine self-test for demos/_evm.js: gas numbers are worked out by hand in the comments (Yellow Paper / execution-specs
// Cancun–Osaka rules, 2026-09-27). Run: node tools/test_evm.mjs (or node tools/test_engine.mjs for every engine). Must stay green.
import * as E from "../demos/_evm.js";
import * as A from "../demos/_eth.js";

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const g = typeof got === "bigint" ? got.toString() : String(got), w = typeof want === "bigint" ? want.toString() : String(want);
  if (g.toLowerCase() === w.toLowerCase()) pass++; else { fail++; console.log(`FAIL ${name}\n   got  ${g}\n   want ${w}`); }
};
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}`); } };
const near = (name, got, want, tol = 1e-9) => ok(`${name} (${got} ≈ ${want})`, Math.abs(got - want) <= tol);
const throwsAs = (name, fn, errName, msgPart = "") => {
  try { fn(); fail++; console.log(`FAIL ${name}: did not throw`); }
  catch (e) { ok(`${name} → ${e.name}: ${e.message}`, e.name === errName && e.message.includes(msgPart)); }
};
const run = (asm, o = {}, opts) => E.runEVM({ code: E.assemble(asm), ...o }, opts);
const top = (r) => r.trace.filter((t) => t.depth === 1).at(-1).stack.at(-1);
const W = (n) => E.toWord(n);
const NEG = (n) => (1n << 256n) - BigInt(n); // −n as a 256-bit word
const remi = A.cast("remi").address, sam = A.cast("sam").address, mallory = A.cast("mallory").address;

// --- cast + defaults ---
eq("REMI = cast('remi')", E.REMI, remi);
eq("SAM = cast('sam')", E.SAM, sam);
eq("MALLORY = cast('mallory')", E.MALLORY, mallory);
eq("default contract = CREATE(remi, nonce 0)", E.DEFAULTS.contract, A.createAddress(remi, 0));

// --- opcode table ---
eq("ADD is 0x01", E.OPCODES[0x01].name, "ADD");
eq("KECCAK256 base gas", E.OPCODES[0x20].gas, 30);
eq("SHA3 alias", E.OPCODE_BY_NAME.SHA3, 0x20);
eq("PUSH32 = 0x7f", E.OPCODE_BY_NAME.PUSH32, 0x7f);
eq("SWAP16 pops 17", E.OPCODES[0x9f].pops, 17);
eq("LOG4 static gas 375·5", E.OPCODES[0xa4].gas, 1875);
eq("CLZ (EIP-7939, Fusaka) = 0x1e, 5 gas", E.OPCODES[0x1e].name + E.OPCODES[0x1e].gas, "CLZ5");
eq("opcode count (Osaka)", Object.keys(E.OPCODES).length, 150);
ok("every opcode has en + zh text", Object.values(E.OPCODES).every((o) => o.en && o.zh && /[一-鿿]/.test(o.zh)));

// --- assembler / disassembler ---
eq("assemble basic", E.assemble("PUSH1 0x2a PUSH1 0 SSTORE"), "0x602a600055");
eq("PUSH picks the shortest (PUSH0 for 0)", E.assemble("PUSH 0 PUSH 255 PUSH 256 PUSH 0x0102030405"), "0x5f60ff610100640102030405");
eq("comments and labels", E.assemble("start: JUMPDEST ; loop head\n PUSH2 @start // back\n JUMP"), "0x5b61000056");
eq("forward label", E.assemble("PUSH @end JUMP end: JUMPDEST"), "0x610004565b");
throwsAs("unknown label", () => E.assemble("PUSH2 @nowhere"), "Error", "unknown label");
throwsAs("forgot PUSH", () => E.assemble("0x2a ADD"), "Error", "forget PUSH");
throwsAs("value too big for PUSH1", () => E.assemble("PUSH1 0x1234"), "Error", "does not fit");
const dis = E.disassemble("0x6001600201fe0c61ff");
eq("disassemble names", dis.map((d) => d.name).join(" "), "PUSH1 PUSH1 ADD INVALID UNDEFINED(0x0c) PUSH2");
ok("disassemble truncated PUSH data", dis[5].truncated === true && dis[5].arg === "0xff");
eq("round trip", E.assemble(E.disassemble(E.PROGRAMS.counter.code).map((d) => d.name + (d.arg ? " " + d.arg : "")).join(" ")), E.PROGRAMS.counter.code);

// --- basic execution and gas ---
let r = run("PUSH1 1 PUSH1 2 ADD");
eq("PUSH1 1 PUSH1 2 ADD gas = 3+3+3", r.gasUsed, 9);
eq("… leaves 3 on the stack", top(r), "0x3");
eq("trace length", r.trace.length, 3);
r = run("PUSH1 3 PUSH1 10 SUB");
eq("SUB = a − b with a on top (10 − 3)", top(r), "0x7");
eq("stackIn in pop order", r.trace[2].stackIn.join(","), "0xa,0x3");
eq("stackOut", r.trace[2].stackOut.join(","), "0x7");
eq("wrap-around 0 − 1", top(run("PUSH1 1 PUSH0 SUB")), "0x" + "f".repeat(64));
eq("DIV by 0 = 0", top(run("PUSH0 PUSH1 7 DIV")), "0x0");
eq("SDIV −1 / 1 = −1", top(run(`PUSH1 1 PUSH32 ${W(NEG(1))} SDIV`)), "0x" + NEG(1).toString(16));
eq("SDIV −2^255 / −1 = −2^255 (overflow wraps)", top(run(`PUSH32 ${W(NEG(1))} PUSH32 ${W(1n << 255n)} SDIV`)), "0x8" + "0".repeat(63));
eq("SMOD −7 mod 3 = −1 (sign of a)", top(run(`PUSH1 3 PUSH32 ${W(NEG(7))} SMOD`)), "0x" + NEG(1).toString(16));
eq("MULMOD 2^255·2 mod 7 = 2 (no overflow)", top(run(`PUSH1 7 PUSH1 2 PUSH32 ${W(1n << 255n)} MULMOD`)), "0x2");
eq("ADDMOD (2^256−1)+2 mod 10 = 7", top(run(`PUSH1 10 PUSH1 2 PUSH32 ${W(NEG(1))} ADDMOD`)), "0x7");
eq("SIGNEXTEND 0xff from 1 byte = −1", top(run("PUSH1 0xff PUSH0 SIGNEXTEND")), "0x" + "f".repeat(64));
eq("SIGNEXTEND 0x7f stays 0x7f", top(run("PUSH1 0x7f PUSH0 SIGNEXTEND")), "0x7f");
eq("SIGNEXTEND 0x8000 from 2 bytes", top(run("PUSH2 0x8000 PUSH1 1 SIGNEXTEND")), "0x" + "f".repeat(60) + "8000");
eq("SAR −16 >> 2 = −4", top(run(`PUSH32 ${W(NEG(16))} PUSH1 2 SAR`)), "0x" + NEG(4).toString(16));
eq("SAR −1 >> 300 = −1", top(run(`PUSH32 ${W(NEG(1))} PUSH2 300 SAR`)), "0x" + NEG(1).toString(16));
eq("SHR by 256 = 0", top(run(`PUSH32 ${W(NEG(1))} PUSH2 256 SHR`)), "0x0");
eq("SHL 1 << 255", top(run("PUSH1 1 PUSH1 255 SHL")), "0x8" + "0".repeat(63));
eq("BYTE 31 of 0x1234 = 0x34", top(run("PUSH2 0x1234 PUSH1 31 BYTE")), "0x34");
eq("BYTE 32 = 0", top(run("PUSH2 0x1234 PUSH1 32 BYTE")), "0x0");
eq("SLT −1 < 1", top(run(`PUSH1 1 PUSH32 ${W(NEG(1))} SLT`)), "0x1");
eq("LT unsigned: 2^256−1 < 1 is false", top(run(`PUSH1 1 PUSH32 ${W(NEG(1))} LT`)), "0x0");
eq("CLZ(1) = 255", top(run("PUSH1 1 CLZ")), "0xff");
eq("CLZ(0) = 256", top(run("PUSH0 CLZ")), "0x100");
eq("CALLDATALOAD pads with zeros", top(run("PUSH1 1 CALLDATALOAD", { calldata: "0xaabb" })), "0xbb" + "0".repeat(62));

// --- EXP gas: 10 + 50 per exponent byte ---
r = run("PUSH1 10 PUSH1 2 EXP");
eq("2^10", top(r), "0x400");
eq("EXP gas, 1-byte exponent = 60", r.trace[2].gasCost, 60);
r = run("PUSH2 0x0100 PUSH1 2 EXP");
eq("2^256 wraps to 0", top(r), "0x0");
eq("EXP gas, 2-byte exponent = 110", r.trace[2].gasCost, 110);
eq("EXP gas, exponent 0 = 10", run("PUSH0 PUSH1 2 EXP").trace[2].gasCost, 10);

// --- memory expansion: 3·words + words²/512, charged on growth only ---
r = run("PUSH1 1 PUSH0 MSTORE PUSH1 2 PUSH0 MSTORE");
eq("first MSTORE at 0: 3 + 3", r.trace[2].gasCost, 6);
eq("second MSTORE same word: 3", r.trace[5].gasCost, 3);
eq("memory hex after MSTORE", r.trace[5].memory, "0x" + "0".repeat(63) + "2");
r = run("PUSH1 1 PUSH2 992 MSTORE");
eq("MSTORE ending at 1024 bytes (32 words): 3 + 3·32 + 32²/512 = 101", r.trace[2].gasCost, 101);
eq("…memGas", r.trace[2].memGas, 98);
eq("MSIZE after MSTORE8 at 40 = 64", top(run("PUSH1 1 PUSH1 40 MSTORE8 MSIZE")), "0x40");

// --- KECCAK256 ---
r = run("PUSH1 42 PUSH0 MSTORE PUSH1 32 PUSH0 KECCAK256");
eq("KECCAK256 of 32 bytes = keccak256 in _eth.js", top(r), "0x" + A.hex(A.keccak256(A.bigToBytes(42n))).replace(/^0+/, ""));
eq("KECCAK256 gas 30 + 6·1", r.trace[5].gasCost, 36);
eq("KECCAK256 of nothing", top(run("PUSH0 PUSH0 KECCAK256")), A.keccakHex(""));

// --- storage: EIP-2929 + EIP-2200 + EIP-3529 ---
r = run("PUSH1 1 PUSH0 SSTORE");
eq("SSTORE fresh non-zero into cold empty slot = 2100 + 20000", r.storageWrites[0].gasCost, 22100);
eq("… total with the pushes", r.gasUsed, 22105);
eq("… final storage", r.storage[W(0)], W(1));
r = run("PUSH1 1 PUSH0 SSTORE PUSH1 1 PUSH0 SSTORE");
eq("re-writing the same value (warm) = 100", r.storageWrites[1].gasCost, 100);
r = run("PUSH0 PUSH0 SSTORE", { storage: { 0: 5 } });
eq("clearing a non-zero slot (cold): 2100 + 2900", r.storageWrites[0].gasCost, 5000);
eq("… refund 4800", r.refund, 4800);
eq("… refund applied is capped at gasUsed/5", r.gasRefunded, Math.floor(5004 / 5));
ok("… slot removed from storage", !(W(0) in r.storage));
r = run("PUSH1 1 PUSH0 SSTORE PUSH0 PUSH0 SSTORE");
eq("0 → 1 → 0 in one tx: second write is 100", r.storageWrites[1].gasCost, 100);
eq("… restoring the original 0 refunds 19900", r.refund, 19900);
r = run("PUSH1 6 PUSH0 SSTORE PUSH1 5 PUSH0 SSTORE", { storage: { 0: 5 } });
eq("5 → 6 costs 2100 + 2900", r.storageWrites[0].gasCost, 5000);
eq("5 → 6 → 5 refunds 2800", r.refund, 2800);
r = run("PUSH0 PUSH0 SSTORE PUSH1 7 PUSH0 SSTORE", { storage: { 0: 5 } });
eq("clear then un-clear: refund 4800 − 4800", r.refund, 0);
r = run("PUSH0 SLOAD PUSH0 SLOAD");
eq("SLOAD cold 2100", r.trace[1].gasCost, 2100);
eq("SLOAD warm 100", r.trace[3].gasCost, 100);
eq("warmSlots option makes the first SLOAD 100", run("PUSH0 SLOAD", { warmSlots: [0] }).trace[1].gasCost, 100);
ok("trace note says cold", /cold/.test(run("PUSH0 SLOAD").trace[1].note) && /冷/.test(run("PUSH0 SLOAD").trace[1].noteZh));
r = run("PUSH1 1 PUSH0 SSTORE", { gas: 2305 });
eq("SSTORE sentry: gasleft 2300 ≤ 2300 → out of gas", r.error, "out of gas");
eq("… all gas consumed", r.gasUsed, 2305);
r = run("PUSH1 9 PUSH0 TSTORE PUSH0 TLOAD");
eq("TSTORE/TLOAD (EIP-1153)", top(r), "0x9");
eq("TLOAD costs 100", r.trace[4].gasCost, 100);
ok("transient is not persistent storage", Object.keys(r.storage).length === 0 && r.transient[W(0)] === W(9));

// --- MCOPY, jumps and failures ---
r = run("PUSH1 0xab PUSH0 MSTORE8 PUSH1 1 PUSH0 PUSH1 32 MCOPY PUSH1 32 MLOAD");
eq("MCOPY copies a byte", top(r), "0xab" + "0".repeat(62));
eq("MCOPY gas 3 + 3·1 + memory 3", r.trace[6].gasCost, 9);
r = E.runEVM({ code: "0x600456605b00" }); // PUSH1 4, JUMP, PUSH1 0x5b, STOP — pc 4 is the 0x5b INSIDE the push data
eq("jump into PUSH data is invalid", r.error, "invalid jump");
eq("… burns all gas", r.gasLeft, 0);
ok("… the failing step is marked", r.trace.at(-1).error === "invalid jump" && r.trace.at(-1).name === "JUMP");
r = run("PUSH @end JUMP INVALID end: JUMPDEST PUSH1 1");
ok("jump to a real JUMPDEST works", r.success && top(r) === "0x1");
r = run("PUSH0 PUSH @x JUMPI PUSH1 7 STOP x: JUMPDEST PUSH1 8");
eq("JUMPI with condition 0 falls through", top(r), "0x7");
ok("… note says so", /condition is 0/.test(r.trace[2].note));
eq("stack underflow", run("ADD").error, "stack underflow");
eq("stack overflow at 1025 items", run("PUSH0 ".repeat(1025)).error, "stack overflow");
eq("1024 items is fine", run("PUSH0 ".repeat(1024)).success, true);
r = run("PUSH1 1", { gas: 2 });
eq("out of gas", r.error, "out of gas");
eq("… gasUsed = the whole limit", r.gasUsed, 2);
eq("INVALID (0xfe)", E.runEVM({ code: "0xfe" }).error, "invalid opcode");
eq("undefined byte 0x0c", E.runEVM({ code: "0x0c" }).error, "invalid opcode");
eq("maxSteps guard", run("x: JUMPDEST PUSH @x JUMP", {}, { maxSteps: 50 }).error, "step limit reached (maxSteps = 50)");
eq("GAS pushes what is left after paying 2", top(run("GAS", { gas: 100 })), "0x62");
eq("SELFBALANCE includes callvalue", top(run("SELFBALANCE", { callvalue: 5n })), "0x5");
eq("CALLER / ORIGIN default to Remi", top(run("CALLER")), remi.toLowerCase().replace(/^0x0*/, "0x"));

// --- logs ---
r = run(`PUSH1 7 PUSH0 MSTORE PUSH32 ${A.TRANSFER_TOPIC} PUSH1 32 PUSH0 LOG1`);
eq("LOG1 gas 375 + 375 + 8·32 (memory already paid)", r.trace.at(-1).gasCost, 1006);
eq("log topic", r.logs[0].topics[0], A.TRANSFER_TOPIC);
eq("log data", r.logs[0].data, W(7));
eq("log address = the contract", r.logs[0].address, E.DEFAULTS.contract);

// --- the teaching PROGRAMS (gas numbers quoted in lessons) ---
const P = E.PROGRAMS, go = (p, o = {}, opts) => E.runEVM({ code: p.code, calldata: p.calldata, storage: p.storage, caller: p.caller, ...o }, opts);
r = go(P.add);
eq("add returns 5", r.returnWord, 5n);
eq("add gas: 3+3+3 + 2 + (3+3) + 3+2 + 0", r.gasUsed, 22);
r = go(P.store42);
eq("store42 returns 42", r.returnWord, 42n);
eq("store42 gas: 3+2 + 22100 + 2 + 100 + 2+6+3+2", r.gasUsed, 22220);
eq("store42 slot 0", r.storage[W(0)], W(42));
r = go(P.loopSum);
eq("loopSum(10) = 55", r.returnWord, 55n);
eq("loopSum gas = 43 + 52·n", r.gasUsed, 43 + 52 * 10);
eq("loopSum(0) = 0", go(P.loopSum, { calldata: W(0) }).returnWord, 0n);
eq("loopSum(100) = 5050", go(P.loopSum, { calldata: W(100) }).returnWord, 5050n);
eq("counter selectors", A.selector("increment()") + A.selector("count()"), "d09de08a06661abd");
r = go(P.counter);
eq("counter increment() from 0: dispatch 33 + 1+2+2100+3+3+2+20000", r.gasUsed, 22144);
eq("… slot 0 = 1", r.storage[W(0)], W(1));
r = go(P.counter, { storage: { 0: 5 } });
eq("counter increment() from 5 (2900 instead of 20000)", r.gasUsed, 5044);
r = go(P.counter, { calldata: "0x" + A.selector("count()"), storage: { 0: 5 } });
eq("counter count() returns 5", r.returnWord, 5n);
eq("count() gas: 55 + 1+2+2100+6+3+2", r.gasUsed, 2171);
r = go(P.counter, { calldata: "0x12345678" });
ok("counter reverts on an unknown selector", r.reverted && !r.success && r.revertReason === null && r.revert.kind === "empty");
eq("… gas 59", r.gasUsed, 59);
const remiSlot = A.mappingSlot(remi, 0), samSlot = A.mappingSlot(sam, 0);
r = go(P.miniToken);
ok("miniToken transfer(sam, 250) succeeds and returns true", r.success && r.returnWord === 1n);
eq("miniToken remi balance 750 at keccak(pad(remi) ‖ pad(0))", r.storage[remiSlot], W(750));
eq("miniToken sam balance 250", r.storage[samSlot], W(250));
eq("miniToken transfer gas (worked out step by step)", r.gasUsed, 29127);
eq("Transfer event topic0", r.logs[0].topics[0], A.TRANSFER_TOPIC);
const tl = A.decodeTransferLog(r.logs[0]);
ok("Transfer event decodes (from, to, value)", tl.from === remi && tl.to === sam && tl.value === 250n);
r = go(P.miniToken, { calldata: A.encodeCall("balanceOf(address)", [remi]) });
eq("miniToken balanceOf(remi) = 1000", r.returnWord, 1000n);
eq("balanceOf gas", r.gasUsed, 2216);
r = go(P.miniToken, { calldata: A.encodeCall("transfer(address,uint256)", [sam, 5000n]) });
eq("miniToken insufficient balance → Error(string)", r.revertReason, "insufficient balance");
eq("… gas (memory already 2 words when the revert builds its message)", r.gasUsed, 2308);
ok("… storage unchanged, no logs", r.storage[remiSlot] === W(1000) && r.logs.length === 0);
r = go(P.revertDemo);
ok("revertDemo: owner may set slot 1", r.success && r.storage[W(1)] === W(7));
eq("revertDemo owner gas", r.gasUsed, 24229);
r = go(P.revertDemo, { caller: mallory });
eq("revertDemo: others get Error('not owner')", r.revertReason, "not owner");
eq("revertDemo non-owner gas: 2120 + 58", r.gasUsed, 2178);
ok("… slot 1 untouched", !(W(1) in r.storage));

// --- revert reasons ---
eq("Error(string)", E.revertReasonOf(A.encodeCall("Error(string)", ["boom"])).message, "boom");
let rv = E.revertReasonOf(A.encodeCall("Panic(uint256)", [0x11n]));
ok("Panic(0x11) = overflow", rv.kind === "Panic" && rv.code === 0x11n && /overflow/.test(rv.meaning) && rv.message.startsWith("Panic(0x11)"));
eq("Panic(0x12)", E.revertReasonOf(A.encodeCall("Panic(uint256)", [0x12n])).meaning, "division or modulo by zero");
eq("Panic(0x32)", E.revertReasonOf(A.encodeCall("Panic(uint256)", [0x32n])).meaning, "array index out of bounds");
rv = E.revertReasonOf(A.encodeCall("InsufficientBalance(uint256,uint256)", [3n, 9n]), ["Other(address)", "InsufficientBalance(uint256,uint256)"]);
ok("custom error decoded", rv.kind === "Custom" && rv.name === "InsufficientBalance" && rv.args[1] === 9n && rv.message === "InsufficientBalance(3, 9)");
eq("unknown selector", E.revertReasonOf("0xdeadbeef").kind, "unknown");
eq("empty revert", E.revertReasonOf("0x").kind, "empty");

// --- calls between contracts ---
const B = "0x00000000000000000000000000000000000000bb", C = "0x00000000000000000000000000000000000000cc";
const accB = (asm) => ({ [B]: { code: E.assemble(asm) } });
r = run(`PUSH1 32 PUSH0 PUSH0 PUSH0 PUSH0 PUSH20 ${B} PUSH2 0xffff CALL PUSH1 32 PUSH0 RETURN`, { accounts: accB("PUSH1 42 PUSH0 MSTORE PUSH1 32 PUSH0 RETURN") });
eq("CALL returns the callee's 42", r.returnWord, 42n);
eq("CALL step = 100 + 2500 cold + 3 memory + 16 used by the callee", r.trace.find((t) => t.name === "CALL").gasCost, 2619);
eq("whole run 17 + 2619 + 5", r.gasUsed, 2641);
ok("callee steps have depth 2", r.trace.filter((t) => t.depth === 2).length === 6);
eq("depth-1 gasCost adds up to gasUsed", r.trace.filter((t) => t.depth === 1).reduce((s, t) => s + t.gasCost, 0), r.gasUsed);
r = run(`PUSH0 PUSH0 PUSH0 PUSH0 PUSH20 ${B} GAS DELEGATECALL STOP`, { accounts: accB("CALLER PUSH0 SSTORE") });
ok("DELEGATECALL writes the CALLER's storage, keeps msg.sender", r.storage[W(0)] === "0x" + remi.slice(2).toLowerCase().padStart(64, "0") && Object.keys(r.accounts[A.toChecksumAddress(B)].storage).length === 0);
r = run(`PUSH0 PUSH0 PUSH0 PUSH0 PUSH20 ${B} PUSH2 0xffff STATICCALL PUSH0 MSTORE PUSH1 32 PUSH0 RETURN`, { accounts: accB("PUSH1 1 PUSH0 SSTORE") });
ok("STATICCALL: a callee SSTORE fails, caller gets 0", r.success && r.returnWord === 0n && r.trace.some((t) => t.error === "write in static context"));
r = run(`PUSH0 PUSH0 PUSH0 PUSH0 PUSH0 PUSH20 ${B} PUSH2 0xffff CALL PUSH0 MSTORE PUSH1 32 PUSH0 RETURN`, { accounts: accB("PUSH1 1 PUSH0 SSTORE PUSH0 PUSH0 REVERT") });
ok("callee REVERT undoes its storage write; caller continues with 0", r.success && r.returnWord === 0n && Object.keys(r.accounts[A.toChecksumAddress(B)].storage).length === 0);
r = run(`PUSH0 PUSH0 PUSH0 PUSH0 PUSH8 0x0de0b6b3a7640000 PUSH20 ${C} PUSH2 0xffff CALL`, { balances: { [E.DEFAULTS.contract]: 2n * 10n ** 18n } });
eq("CALL with 1 ETH to a new account: 100+2500+9000+25000 − 2300 unused stipend", r.trace.find((t) => t.name === "CALL").gasCost, 34300);
eq("… recipient got 1 ETH", r.accounts[A.toChecksumAddress(C)].balance, 10n ** 18n);
eq("… sender kept 1 ETH", r.accounts[E.DEFAULTS.contract].balance, 10n ** 18n);
const runtime = E.assemble("PUSH1 42 PUSH0 MSTORE PUSH1 32 PUSH0 RETURN");
const initcode = E.assemble(`PUSH8 ${runtime} PUSH0 MSTORE PUSH1 8 PUSH1 24 RETURN`); // returns the 8 runtime bytes
eq("initcode is 16 bytes", (initcode.length - 2) / 2, 16);
r = run(`PUSH16 ${initcode} PUSH0 MSTORE PUSH1 16 PUSH1 16 PUSH0 CREATE PUSH1 32 PUSH0 PUSH0 PUSH0 DUP5 GAS STATICCALL POP PUSH1 32 PUSH0 RETURN`);
const made = A.createAddress(E.DEFAULTS.contract, 1);
ok("CREATE deploys at createAddress(contract, nonce 1)", r.created[0] === made && r.accounts[made].code === runtime);
eq("… and the new contract answers 42", r.returnWord, 42n);
ok("… deposit note (200 × 8 bytes)", /deposit 1600 gas/.test(r.trace.find((t) => t.name === "CREATE").note));
r = run(`PUSH16 ${initcode} PUSH0 MSTORE PUSH1 0x77 PUSH1 16 PUSH1 16 PUSH0 CREATE2`);
eq("CREATE2 address = keccak(0xff ‖ deployer ‖ salt ‖ keccak(initcode))", r.created[0], A.create2Address(E.DEFAULTS.contract, W(0x77), initcode));
r = run(`PUSH20 ${sam} SELFDESTRUCT`, { balances: { [E.DEFAULTS.contract]: 5n } });
eq("SELFDESTRUCT: 5000 + 2600 cold + 25000 new account (+3 push)", r.gasUsed, 32603);
ok("… moves the ETH but keeps the code (EIP-6780)", r.accounts[sam].balance === 5n && r.accounts[E.DEFAULTS.contract].code.length > 2);
const sdInit = E.assemble(`PUSH20 ${sam} SELFDESTRUCT`); // 22-byte initcode that self-destructs while being created
r = run(`PUSH22 ${sdInit} PUSH0 MSTORE PUSH1 22 PUSH1 10 PUSH1 3 CREATE`, { balances: { [E.DEFAULTS.contract]: 10n } });
const sdAddr = A.createAddress(E.DEFAULTS.contract, 1);
ok("SELFDESTRUCT in the creating tx deletes the account (EIP-6780)", r.success && r.created[0] === sdAddr && !(sdAddr in r.accounts) && r.accounts[sam].balance === 3n);

// --- precompiles ---
const digest = A.keccak256(A.utf8("crypto-path")), sig = A.ethSign(digest, A.cast("sam").key);
const ecInput = "0x" + A.hex(digest) + W(sig.v).slice(2) + W(sig.r).slice(2) + W(sig.s).slice(2);
const callPre = (addr) => `CALLDATASIZE PUSH0 PUSH0 CALLDATACOPY PUSH1 32 PUSH0 CALLDATASIZE PUSH0 PUSH1 ${addr} GAS STATICCALL POP PUSH1 32 PUSH0 RETURN`;
eq("ecrecover precompile (0x01) recovers Sam", run(callPre(1), { calldata: ecInput }).returnWord, BigInt(sam));
eq("sha256 precompile (0x02)", run(callPre(2), { calldata: "0x616263" }).returnData, "0x" + A.hex(A.sha256("abc")));
eq("identity precompile (0x04)", run(callPre(4), { calldata: W(99) }).returnWord, 99n);

// --- performance: a 500-step trace must take < 20 ms ---
let t0 = performance.now();
r = go(P.loopSum, { calldata: W(35) });
const first = performance.now() - t0;
ok(`500-step trace (${r.steps} steps) first run ${first.toFixed(1)} ms < 20 ms`, r.steps >= 500 && first < 20);
const times = [];
for (let i = 0; i < 5; i++) { t0 = performance.now(); go(P.loopSum, { calldata: W(35) }); times.push(performance.now() - t0); }
ok(`500-step trace median ${times.sort((a, b) => a - b)[2].toFixed(2)} ms < 20 ms`, times[2] < 20);
const nt = go(P.loopSum, { calldata: W(35) }, { trace: false });
ok("trace:false gives the same result without a trace", nt.gasUsed === r.gasUsed && nt.trace.length === 0);

// --- intrinsic gas ---
eq("plain ETH transfer = 21000", E.intrinsicGas({ to: sam }).total, 21000);
// USDC transfer(sam, 25 USDC) = 68 bytes: selector a9059cbb (4 non-zero) + address word (12 zero + 20 non-zero, Sam's address has
// no 00 byte) + amount 25,000,000 = 0x017d7840 (28 zero + 4 non-zero) → 28 non-zero, 40 zero → 28·16 + 40·4 = 608 → 21,608.
const usdc = A.encodeCall("transfer(address,uint256)", [sam, 25000000n]);
const ig = E.intrinsicGas({ to: A.USDC.ethereum, data: usdc });
ok("USDC calldata: 28 non-zero, 40 zero bytes", ig.nonzeroBytes === 28 && ig.zeroBytes === 40);
eq("USDC transfer intrinsic gas", ig.total, 21608);
eq("… tokens = 40 + 4·28", ig.tokens, 152);
eq("… EIP-7623 floor = 21000 + 10·152", ig.floor, 22520);
const big1000 = E.intrinsicGas({ to: sam, data: "0x" + "ff".repeat(1000) });
eq("1000 non-zero bytes: standard 21000 + 16000", big1000.total, 37000);
eq("… floor 21000 + 10·4000", big1000.floor, 61000);
eq("EIP-7623: a data-only tx pays the floor", E.txGasUsed({ intrinsic: big1000, executionGas: 0 }).gasUsed, 61000);
eq("… but a tx that computes pays standard", E.txGasUsed({ intrinsic: ig, executionGas: 30000 }).gasUsed, 51608);
eq("refund capped at 1/5 (EIP-3529)", E.txGasUsed({ intrinsic: 21000, executionGas: 30000, refund: 20000 }).gasUsed, 40800);
eq("contract creation with 64-byte initcode: 21000 + 32000 + 64·16 + 2·2", E.intrinsicGas({ to: null, data: "0x" + "11".repeat(64) }).total, 54028);
eq("access list 1 address + 2 keys = 2400 + 2·1900", E.intrinsicGas({ to: sam, accessList: [{ address: sam, storageKeys: [W(0), W(1)] }] }).accessList, 6200);
eq("EIP-7702: 2 authorizations = 50000", E.intrinsicGas({ to: sam, authorizationList: [{}, {}] }).authorizations, 50000);
eq("EIP-7825 cap", E.GAS.TX_GAS_LIMIT_CAP, 2 ** 24);

// --- EIP-1559 ---
eq("full block: +12.5% exactly", E.nextBaseFee(1000000000n, 30000000n, 15000000n), 1125000000n);
eq("empty block: −12.5%", E.nextBaseFee(1000000000n, 0n, 15000000n), 875000000n);
eq("at target: unchanged", E.nextBaseFee(1000000000n, 15000000n, 15000000n), 1000000000n);
eq("tiny excess still +1 wei", E.nextBaseFee(7n, 15000001n, 15000000n), 8n);
eq("integer division floors: 3/4 full", E.nextBaseFee(1000000007n, 22500000n, 15000000n), 1000000007n + (1000000007n * 7500000n) / 15000000n / 8n);
eq("baseFeeSeries two full blocks", E.baseFeeSeries(1000000000n, [1, 1], 30000000n).join(","), "1000000000,1125000000,1265625000");
let fp = E.effectiveGasPrice({ baseFee: 10n * 10n ** 9n, maxFeePerGas: 30n * 10n ** 9n, maxPriorityFeePerGas: 2n * 10n ** 9n });
ok("effective price = base + tip", fp.price === 12n * 10n ** 9n && fp.tip === 2n * 10n ** 9n && fp.valid);
fp = E.effectiveGasPrice({ baseFee: 10n * 10n ** 9n, maxFeePerGas: 11n * 10n ** 9n, maxPriorityFeePerGas: 2n * 10n ** 9n });
eq("tip squeezed by maxFee", fp.tip, 10n ** 9n);
ok("maxFee below base fee is invalid", !E.effectiveGasPrice({ baseFee: 10n, maxFeePerGas: 9n, maxPriorityFeePerGas: 1n }).valid);
const cost = E.txCostWei(21000, { baseFee: 10n * 10n ** 9n, maxFeePerGas: 30n * 10n ** 9n, maxPriorityFeePerGas: 2n * 10n ** 9n });
ok("txCostWei: 21000 × 12 gwei, 10 gwei of it burned", cost.total === 252000n * 10n ** 9n && cost.burned === 210000n * 10n ** 9n && cost.tipTotal === 42000n * 10n ** 9n);
eq("blob fee adds 131072 × blobBaseFee per blob", E.txCostWei(21000, { baseFee: 1n, maxFeePerGas: 1n, blobs: 2, blobBaseFee: 3n }).blobFee, 786432n);

// --- EIP-4844 blobs ---
eq("GAS_PER_BLOB", E.GAS_PER_BLOB, 131072n);
eq("fakeExponential(1, 0, x) = 1", E.fakeExponential(1n, 0n, 3338477n), 1n);
eq("fakeExponential(1, d, d) = ⌊e⌋ = 2", E.fakeExponential(1n, 3338477n, 3338477n), 2n);
eq("fakeExponential(1000, d, d) ≈ 1000·e", E.fakeExponential(1000n, 5007716n, 5007716n), 2718n);
eq("blob base fee at excess 0 = 1 wei", E.blobBaseFee(0n), 1n);
const fees = [0, 1, 2, 5, 10, 20, 40].map((k) => E.blobBaseFee(BigInt(k) * 10n ** 6n, 3338477n));
ok("blob base fee never decreases as excess grows", fees.every((f, i) => i === 0 || f >= fees[i - 1]) && fees.at(-1) > fees[0]);
const exBig = 300n * 393216n;
near("Cancun: a full block (6 of target 3) raises the fee ≈ 12.5%", Number(E.blobBaseFee(exBig + 393216n, 3338477n)) / Number(E.blobBaseFee(exBig, 3338477n)), Math.exp(393216 / 3338477), 1e-6);
eq("nextExcessBlobGas: 6 blobs vs target 3", E.nextExcessBlobGas(0n, 6, 3), 393216n);
eq("nextExcessBlobGas never below 0", E.nextExcessBlobGas(131072n, 0, 3), 0n);
ok("BLOB_PARAMS Prague 6/9, BPO2 14/21", E.BLOB_PARAMS.prague.target === 6 && E.BLOB_PARAMS.prague.max === 9 && E.BLOB_PARAMS.bpo2.target === 14 && E.BLOB_PARAMS.bpo2.max === 21);
eq("EIP-7918: cheap blobs + 10 gwei base fee → excess still rises (14 blobs at target)", E.nextExcessBlobGasOsaka({ parentExcess: 0n, blobsUsed: 14, parentBaseFee: 10n ** 10n }), (14n * 131072n * 7n) / 21n);
eq("EIP-7918: with a 0 base fee the old rule applies", E.nextExcessBlobGasOsaka({ parentExcess: 0n, blobsUsed: 14, parentBaseFee: 0n }), 0n);
const bs = E.blobFeeSeries([21, 21, 21, 21]);
ok("blobFeeSeries: full BPO2 blocks raise excess by 7 blobs each", bs.length === 5 && bs[4].excess === 4n * 7n * 131072n && bs[4].fee >= bs[0].fee);

// --- Solidity storage layout ---
const layout = E.storageLayout([
  { name: "a", type: "uint128" }, { name: "b", type: "uint128" },           // share slot 0
  { name: "c", type: "uint256" },                                            // slot 1
  { name: "d", type: "uint8" }, { name: "e", type: "address" }, { name: "f", type: "bool" }, // slot 2: 1 + 20 + 1 bytes
  { name: "g", type: "uint256" },                                            // slot 3
  { name: "s", type: "struct", members: [{ name: "x", type: "uint128" }, { name: "y", type: "uint128" }, { name: "z", type: "uint256" }] }, // slots 4–5
  { name: "h", type: "uint8" },                                              // slot 6 (a struct is never shared)
  { name: "m", type: "mapping(address => uint256)" },                        // slot 7
  { name: "i", type: "uint8" },                                              // slot 8
  { name: "arr", type: "uint16[5]" },                                        // slot 9 (16 per slot)
  { name: "addrs", type: "address[3]" },                                     // slots 10–12 (one per slot)
  { name: "name", type: "string" },                                          // slot 13
  { name: "list", type: "uint256[]" },                                       // slot 14
  { name: "j", type: "bool" }, { name: "k", type: "bytes31" },               // slot 15: 1 + 31 = 32 bytes
  { name: "l", type: "bytes1" },                                             // slot 16
]);
const at = (n) => layout.find((x) => x.name === n);
ok("uint128 a, b share slot 0 (offsets 0, 16)", at("a").slot === 0 && at("a").offset === 0 && at("b").slot === 0 && at("b").offset === 16);
ok("uint256 c takes slot 1", at("c").slot === 1 && at("c").size === 32);
ok("uint8 d, address e, bool f pack into slot 2 at 0, 1, 21", at("d").slot === 2 && at("e").slot === 2 && at("e").offset === 1 && at("f").offset === 21);
ok("struct starts a new slot and spans 2", at("s").slot === 4 && at("s").slots === 2 && at("s").members[1].offset === 16 && at("s").members[2].slot === 5);
ok("the variable after a struct starts a new slot", at("h").slot === 6 && at("h").offset === 0);
ok("mapping gets its own slot, next var a new one", at("m").slot === 7 && at("i").slot === 8);
ok("uint16[5] fits one slot", at("arr").slot === 9 && at("arr").slots === 1 && at("arr").perSlot === 16);
ok("address[3] takes 3 slots", at("addrs").slot === 10 && at("addrs").slots === 3);
ok("string and T[] one slot each", at("name").slot === 13 && at("list").slot === 14);
ok("bool + bytes31 fill slot 15 exactly; bytes1 goes to 16", at("j").slot === 15 && at("k").offset === 1 && at("l").slot === 16);
eq("slots used", E.storageSlotsUsed([{ name: "a", type: "uint8" }, { name: "b", type: "uint8" }]), 1);
const packedWord = E.writePacked(E.writePacked(W(0), 0, 1, 0xab), 1, 20, BigInt(sam));
eq("readPacked address at offset 1", E.readPacked(packedWord, 1, 20), BigInt(sam));
eq("readPacked uint8 at offset 0", E.readPacked(packedWord, 0, 1), 0xabn);

// --- TokenSim (OpenZeppelin v5 ERC-20 semantics) ---
const t = new E.TokenSim({ name: "Harbor", symbol: "HBR", owner: remi, initialSupply: 1000n });
ok("initial supply minted to the owner", t.balanceOf(remi) === 1000n && t.totalSupply === 1000n);
eq("constructor events", t.events.map((x) => x.name).join(","), "OwnershipTransferred,Transfer");
ok("transfer", t.transfer(remi, sam, 100n) === true && t.balanceOf(remi) === 900n && t.balanceOf(sam) === 100n);
ok("Transfer event args", t.events.at(-1).name === "Transfer" && t.events.at(-1).args.value === 100n);
let nEv = t.events.length;
throwsAs("transfer more than balance", () => t.transfer(sam, mallory, 500n), "ERC20InsufficientBalance", `ERC20InsufficientBalance(${sam}, 100, 500)`);
ok("… state and events unchanged", t.balanceOf(sam) === 100n && t.balanceOf(mallory) === 0n && t.events.length === nEv);
throwsAs("transfer to address(0)", () => t.transfer(remi, E.ZERO_ADDRESS, 1n), "ERC20InvalidReceiver", E.ZERO_ADDRESS);
t.approve(remi, sam, 50n);
ok("approve + Approval event", t.allowance(remi, sam) === 50n && t.events.at(-1).name === "Approval");
nEv = t.events.length;
t.transferFrom(sam, remi, mallory, 30n);
ok("transferFrom spends allowance, emits only Transfer", t.allowance(remi, sam) === 20n && t.balanceOf(mallory) === 30n && t.events.length === nEv + 1);
throwsAs("transferFrom above allowance", () => t.transferFrom(sam, remi, mallory, 25n), "ERC20InsufficientAllowance", `ERC20InsufficientAllowance(${sam}, 20, 25)`);
t.approve(mallory, sam, 1000n);
throwsAs("transferFrom above balance", () => t.transferFrom(sam, mallory, remi, 31n), "ERC20InsufficientBalance", "30, 31");
eq("… allowance not spent when the transfer fails", t.allowance(mallory, sam), 1000n);
t.approve(remi, sam, (1n << 256n) - 1n);
t.transferFrom(sam, remi, sam, 10n);
eq("max-uint allowance is never decreased", t.allowance(remi, sam), (1n << 256n) - 1n);
throwsAs("mint by non-owner", () => t.mint(mallory, 1n, mallory), "OwnableUnauthorizedAccount", `OwnableUnauthorizedAccount(${mallory})`);
throwsAs("mint to address(0)", () => t.mint(E.ZERO_ADDRESS, 1n, remi), "ERC20InvalidReceiver");
t.mint(sam, 500n, remi);
eq("mint raises supply", t.totalSupply, 1500n);
t.burn(sam, 200n);
ok("burn lowers supply, Transfer to 0", t.totalSupply === 1300n && t.events.at(-1).args.to === E.ZERO_ADDRESS);
throwsAs("burn above balance", () => t.burn(mallory, 999n), "ERC20InsufficientBalance");
throwsAs("approve address(0) spender", () => t.approve(remi, E.ZERO_ADDRESS, 1n), "ERC20InvalidSpender");
throwsAs("owner address(0) rejected", () => new E.TokenSim({ owner: E.ZERO_ADDRESS }), "OwnableInvalidOwner");
const snap = t.snapshot(), before = [t.balanceOf(remi), t.totalSupply, t.events.length].join();
t.transfer(remi, mallory, 5n); t.mint(remi, 7n, remi);
t.restore(snap);
eq("snapshot / restore", [t.balanceOf(remi), t.totalSupply, t.events.length].join(), before);
try { t.transfer(sam, mallory, 10n ** 30n); } catch (e) {
  eq("OZ selector ERC20InsufficientBalance", e.selector, "0xe450d38c");
  const d = E.revertReasonOf(e.data, E.OZ_ERRORS);
  ok("error.data decodes with revertReasonOf", d.kind === "Custom" && d.name === "ERC20InsufficientBalance" && d.args[2] === 10n ** 30n);
}
const sels = ["ERC20InsufficientAllowance(address,uint256,uint256)", "OwnableUnauthorizedAccount(address)", "ERC20InvalidReceiver(address)", "ERC721NonexistentToken(uint256)", "ERC721InsufficientApproval(address,uint256)", "ERC721IncorrectOwner(address,uint256,address)"].map(A.selector).join(",");
eq("OZ v5 error selectors", sels, "fb8f41b2,118cdaa7,ec442f05,7e273289,177e802f,64283d7b");

// --- NFTSim (OpenZeppelin v5 ERC-721 semantics) ---
const nft = new E.NFTSim({ name: "Tide", symbol: "TIDE", baseURI: "ipfs://tide/" });
nft.mint(remi, 1); nft.mint(remi, 2); nft.mint(mallory, 3);
ok("mint + ownerOf + balanceOf", nft.ownerOf(1) === remi && nft.balanceOf(remi) === 2n && nft.totalSupply === 3n);
eq("tokenURI = baseURI + id", nft.tokenURI(2), "ipfs://tide/2");
throwsAs("mint an existing id", () => nft.mint(sam, 1), "ERC721InvalidSender", E.ZERO_ADDRESS);
throwsAs("mint to address(0)", () => nft.mint(E.ZERO_ADDRESS, 9), "ERC721InvalidReceiver");
throwsAs("ownerOf a missing token", () => nft.ownerOf(99), "ERC721NonexistentToken", "(99)");
throwsAs("tokenURI of a missing token", () => nft.tokenURI(99), "ERC721NonexistentToken");
throwsAs("balanceOf(0)", () => nft.balanceOf(E.ZERO_ADDRESS), "ERC721InvalidOwner");
nEv = nft.events.length;
throwsAs("stranger cannot transfer", () => nft.transferFrom(sam, remi, sam, 1), "ERC721InsufficientApproval", `ERC721InsufficientApproval(${sam}, 1)`);
throwsAs("wrong `from`", () => nft.transferFrom(remi, sam, mallory, 1), "ERC721IncorrectOwner", `ERC721IncorrectOwner(${sam}, 1, ${remi})`);
ok("… failed calls change nothing", nft.ownerOf(1) === remi && nft.events.length === nEv);
throwsAs("transfer a missing token", () => nft.transferFrom(remi, remi, sam, 42), "ERC721NonexistentToken");
throwsAs("transfer to address(0)", () => nft.transferFrom(remi, remi, E.ZERO_ADDRESS, 1), "ERC721InvalidReceiver");
throwsAs("approve by a non-owner", () => nft.approve(sam, sam, 1), "ERC721InvalidApprover");
nft.approve(remi, sam, 1);
eq("getApproved", nft.getApproved(1), sam);
nft.transferFrom(sam, remi, mallory, 1);
ok("approved spender transfers; approval cleared", nft.ownerOf(1) === mallory && nft.getApproved(1) === E.ZERO_ADDRESS && nft.balanceOf(remi) === 1n);
nft.setApprovalForAll(mallory, sam, true);
nft.transferFrom(sam, mallory, sam, 3);
ok("operator (setApprovalForAll) can move any token", nft.ownerOf(3) === sam && nft.isApprovedForAll(mallory, sam));
throwsAs("operator address(0)", () => nft.setApprovalForAll(remi, E.ZERO_ADDRESS, true), "ERC721InvalidOperator");
nft.burn(remi, 2);
ok("burn", nft.balanceOf(remi) === 0n && nft.totalSupply === 2n);
eq("NFT event log", nft.events.map((x) => x.name).join(","), "Transfer,Transfer,Transfer,Approval,Transfer,ApprovalForAll,Transfer,Transfer");

console.log(`_evm.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
