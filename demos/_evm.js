// _evm.js — Crypto Path shared engine, part 2: an EVM you can watch step by step, plus gas & fee math, Solidity storage
// layout and token models. Pure JS, synchronous, deterministic; its only import is ./_eth.js (keccak, ABI, addresses).
// Self-test: node tools/test_evm.mjs (must stay green).
//
//  A. OPCODES (Cancun/Prague + Osaka's CLZ), assemble(asm), disassemble(code), formatAsm(code)
//  B. runEVM(): a traced interpreter with exact gas for memory, EXP, KECCAK256, copies, logs, EIP-2929 warm/cold access,
//     EIP-2200/3529 SSTORE pricing and refunds, EIP-1153 transient storage, CALL/CALLCODE/DELEGATECALL/STATICCALL/CREATE/CREATE2
//     (63/64 rule, stipend, value transfer, reverts), precompiles 0x01–0x04; revertReasonOf() for Error/Panic/custom errors
//  C. transaction gas & fees: intrinsicGas (EIP-2028/2930/3860/7623/7702), txGasUsed, EIP-1559 base fee, EIP-4844 blob fee
//     with the EIP-7691/7892 parameter schedule and the EIP-7918 reserve price
//  D. storageLayout(): Solidity's slot packing     E. PROGRAMS: hand-written teaching contracts     F. TokenSim / NFTSim (OZ v5)
//
// Conventions: 256-bit words are BigInt. Gas amounts are plain Numbers (they never exceed 2^53). Wei amounts, fee rates and
// blob-gas accounting are BigInt. Trace stacks are minimal hex ("0x2a"). Storage slots/values are 32-byte hex ("0x00…2a"),
// the same form as mappingSlot()/slotHex() in _eth.js. Rules are Ethereum mainnet as of Sept 2026 (Fusaka + BPO2).
// Glamsterdam (EIP-7773, not yet on mainnet) will reprice several numbers here (EIP-2780, 7976, 7981, 8037, 8038).
import { keccak256, sha256, ripemd160, hex, unhex, utf8, concat, bytesToBig, bigToBytes, toBytes, selector, encodeCall, abiDecode,
  signatureTypes, createAddress, create2Address, recoverAddress, toChecksumAddress } from "./_eth.js";

/* ============================== 256-bit words ============================== */
const U256 = 1n << 256n, MASK = U256 - 1n, SIGN_BIT = 1n << 255n, ADDR_MASK = (1n << 160n) - 1n;
const signed = (x) => (x & SIGN_BIT ? x - U256 : x);                        // two's complement word → negative BigInt
const HEX2 = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
const EMPTY = new Uint8Array(0);
const h = (x) => "0x" + x.toString(16);                                      // minimal hex (stack display)
export const toWord = (x) => "0x" + (BigInt(x) & MASK).toString(16).padStart(64, "0"); // any integer → 32-byte hex word
export const fromWord = (w) => (w == null || w === "0x" ? 0n : BigInt(w));             // hex word → BigInt
const addrOf = (x) => "0x" + (x & ADDR_MASK).toString(16).padStart(40, "0"); // stack word → lowercase address
const lc = (a) => String(a).toLowerCase();
const big = (x, d = 0n) => (x === undefined || x === null || x === "" ? d : BigInt(x));
const bytesOf = (x) => (x == null ? EMPTY : x instanceof Uint8Array ? x : unhex(String(x)));
function readWord(src, off) { let s = ""; for (let i = 0; i < 32; i++) s += HEX2[off + i < src.length ? src[off + i] : 0]; return BigInt("0x" + s); }
function putWord(dst, off, x) { const s = x.toString(16).padStart(64, "0"); for (let i = 0; i < 32; i++) dst[off + i] = parseInt(s.substr(2 * i, 2), 16); }
function powMod256(b, e) { let r = 1n; while (e > 0n) { if (e & 1n) r = (r * b) & MASK; b = (b * b) & MASK; e >>= 1n; } return r; }

/* ============================== A. Opcodes ============================== */
// [byte, name, static gas, pops, pushes, English, 中文, dynamic part of the gas (if any)]. "a" is the top item, "b" the next.
const OP_LIST = [
  [0x00, "STOP", 0, 0, 0, "stop execution successfully", "成功停止执行"],
  [0x01, "ADD", 3, 2, 1, "add the top two stack items", "把栈顶两个数相加"],
  [0x02, "MUL", 5, 2, 1, "multiply the top two items", "栈顶两个数相乘"],
  [0x03, "SUB", 3, 2, 1, "a − b (a is the top item)", "a − b（a 是栈顶）"],
  [0x04, "DIV", 5, 2, 1, "unsigned division a ÷ b (÷ 0 gives 0)", "无符号整数除法 a ÷ b（除以 0 得 0）"],
  [0x05, "SDIV", 5, 2, 1, "signed division (two's complement)", "有符号除法（补码）"],
  [0x06, "MOD", 5, 2, 1, "remainder a mod b (mod 0 gives 0)", "取余 a mod b（模 0 得 0）"],
  [0x07, "SMOD", 5, 2, 1, "signed remainder (takes the sign of a)", "有符号取余（符号随 a）"],
  [0x08, "ADDMOD", 8, 3, 1, "(a + b) mod N with no overflow", "(a + b) mod N，中间不溢出"],
  [0x09, "MULMOD", 8, 3, 1, "(a × b) mod N with no overflow", "(a × b) mod N，中间不溢出"],
  [0x0a, "EXP", 10, 2, 1, "a to the power b (mod 2^256)", "a 的 b 次方（模 2^256）", "+50 per byte of the exponent"],
  [0x0b, "SIGNEXTEND", 5, 2, 1, "stretch a signed (a+1)-byte number to 32 bytes", "把 a+1 字节的有符号数扩展到 32 字节"],
  [0x10, "LT", 3, 2, 1, "1 if a < b (unsigned), else 0", "a < b（无符号）为 1，否则为 0"],
  [0x11, "GT", 3, 2, 1, "1 if a > b (unsigned), else 0", "a > b（无符号）为 1，否则为 0"],
  [0x12, "SLT", 3, 2, 1, "1 if a < b (signed), else 0", "a < b（有符号）为 1，否则为 0"],
  [0x13, "SGT", 3, 2, 1, "1 if a > b (signed), else 0", "a > b（有符号）为 1，否则为 0"],
  [0x14, "EQ", 3, 2, 1, "1 if a = b, else 0", "a = b 为 1，否则为 0"],
  [0x15, "ISZERO", 3, 1, 1, "1 if a is 0, else 0 (logical NOT)", "a 为 0 则为 1（逻辑非）"],
  [0x16, "AND", 3, 2, 1, "bitwise AND", "按位与"],
  [0x17, "OR", 3, 2, 1, "bitwise OR", "按位或"],
  [0x18, "XOR", 3, 2, 1, "bitwise XOR", "按位异或"],
  [0x19, "NOT", 3, 1, 1, "flip every bit", "按位取反"],
  [0x1a, "BYTE", 3, 2, 1, "byte number a of b (0 = most significant)", "取 b 的第 a 个字节（0 为最高位）"],
  [0x1b, "SHL", 3, 2, 1, "shift b left by a bits", "把 b 左移 a 位"],
  [0x1c, "SHR", 3, 2, 1, "shift b right by a bits (fill with 0)", "把 b 逻辑右移 a 位（补 0）"],
  [0x1d, "SAR", 3, 2, 1, "shift b right by a bits, keeping the sign", "把 b 算术右移 a 位（保留符号）"],
  [0x1e, "CLZ", 5, 1, 1, "count leading zero bits (256 for 0)", "数前导零比特（0 返回 256）"], // EIP-7939, Osaka/Fusaka (Dec 2025)
  [0x20, "KECCAK256", 30, 2, 1, "keccak256 hash of a memory range", "对一段内存求 keccak256 哈希", "+6 per word + memory"],
  [0x30, "ADDRESS", 2, 0, 1, "address of the running contract", "当前合约的地址"],
  [0x31, "BALANCE", 100, 1, 1, "ETH balance (wei) of an address", "某地址的 ETH 余额（wei）", "cold address +2500"],
  [0x32, "ORIGIN", 2, 0, 1, "the account that signed the transaction", "签署这笔交易的账户"],
  [0x33, "CALLER", 2, 0, 1, "the address that called this contract", "调用本合约的地址"],
  [0x34, "CALLVALUE", 2, 0, 1, "wei sent with this call", "本次调用附带的 wei"],
  [0x35, "CALLDATALOAD", 3, 1, 1, "read 32 bytes of input at offset a", "从输入数据偏移 a 处读 32 字节"],
  [0x36, "CALLDATASIZE", 2, 0, 1, "length of the input data in bytes", "输入数据的字节长度"],
  [0x37, "CALLDATACOPY", 3, 3, 0, "copy input data into memory", "把输入数据复制到内存", "+3 per word + memory"],
  [0x38, "CODESIZE", 2, 0, 1, "size of the running code in bytes", "当前代码的字节数"],
  [0x39, "CODECOPY", 3, 3, 0, "copy the running code into memory", "把当前代码复制到内存", "+3 per word + memory"],
  [0x3a, "GASPRICE", 2, 0, 1, "gas price the transaction pays (wei)", "交易实际支付的 gas 价格（wei）"],
  [0x3b, "EXTCODESIZE", 100, 1, 1, "code size of another account", "另一个账户的代码大小", "cold address +2500"],
  [0x3c, "EXTCODECOPY", 100, 4, 0, "copy another account's code into memory", "把另一个账户的代码复制到内存", "cold +2500, +3 per word + memory"],
  [0x3d, "RETURNDATASIZE", 2, 0, 1, "size of the last call's return data", "上一次调用返回数据的大小"],
  [0x3e, "RETURNDATACOPY", 3, 3, 0, "copy the last call's return data into memory", "把上一次调用的返回数据复制到内存", "+3 per word + memory"],
  [0x3f, "EXTCODEHASH", 100, 1, 1, "keccak256 of another account's code", "另一个账户代码的 keccak256", "cold address +2500"],
  [0x40, "BLOCKHASH", 20, 1, 1, "hash of one of the last 256 blocks", "最近 256 个区块之一的哈希"],
  [0x41, "COINBASE", 2, 0, 1, "fee recipient of this block", "本区块的手续费接收地址"],
  [0x42, "TIMESTAMP", 2, 0, 1, "block timestamp in seconds", "区块时间戳（秒）"],
  [0x43, "NUMBER", 2, 0, 1, "block number", "区块高度"],
  [0x44, "PREVRANDAO", 2, 0, 1, "beacon-chain randomness (was DIFFICULTY)", "信标链随机数（原 DIFFICULTY）"],
  [0x45, "GASLIMIT", 2, 0, 1, "gas limit of this block", "本区块的 gas 上限"],
  [0x46, "CHAINID", 2, 0, 1, "chain id (1 = Ethereum mainnet)", "链 ID（1 = 以太坊主网）"],
  [0x47, "SELFBALANCE", 5, 0, 1, "this contract's own balance (cheap)", "本合约自己的余额（便宜）"],
  [0x48, "BASEFEE", 2, 0, 1, "base fee per gas of this block", "本区块每单位 gas 的基础费"],
  [0x49, "BLOBHASH", 3, 1, 1, "versioned hash of the tx's blob number a", "交易第 a 个 blob 的版本化哈希"],
  [0x4a, "BLOBBASEFEE", 2, 0, 1, "blob base fee of this block", "本区块的 blob 基础费"],
  [0x50, "POP", 2, 1, 0, "throw away the top item", "丢弃栈顶"],
  [0x51, "MLOAD", 3, 1, 1, "read 32 bytes of memory at offset a", "从内存偏移 a 处读 32 字节", "+ memory"],
  [0x52, "MSTORE", 3, 2, 0, "write the 32-byte word b to memory at a", "把 32 字节 b 写入内存偏移 a", "+ memory"],
  [0x53, "MSTORE8", 3, 2, 0, "write one byte (b's lowest) to memory at a", "把 b 的最低字节写入内存偏移 a", "+ memory"],
  [0x54, "SLOAD", 100, 1, 1, "read storage slot a", "读取存储槽 a", "cold slot +2000"],
  [0x55, "SSTORE", 100, 2, 0, "write b into storage slot a", "把 b 写入存储槽 a", "EIP-2200/2929/3529 table: 100 to 22100"],
  [0x56, "JUMP", 8, 1, 0, "jump to position a (must be a JUMPDEST)", "跳到位置 a（必须是 JUMPDEST）"],
  [0x57, "JUMPI", 10, 2, 0, "jump to a if b is not 0", "若 b 不为 0 则跳到 a"],
  [0x58, "PC", 2, 0, 1, "position of this instruction", "本条指令的位置"],
  [0x59, "MSIZE", 2, 0, 1, "memory size in bytes", "已用内存大小（字节）"],
  [0x5a, "GAS", 2, 0, 1, "gas left (after paying for GAS itself)", "剩余 gas（已扣除本指令）"],
  [0x5b, "JUMPDEST", 1, 0, 0, "marks a place jumps may land", "标记合法的跳转落点"],
  [0x5c, "TLOAD", 100, 1, 1, "read transient slot a (wiped after the tx)", "读取瞬时存储槽 a（交易结束即清空）"],
  [0x5d, "TSTORE", 100, 2, 0, "write b into transient slot a", "把 b 写入瞬时存储槽 a"],
  [0x5e, "MCOPY", 3, 3, 0, "copy a memory range to another place", "把一段内存复制到别处", "+3 per word + memory"],
  [0x5f, "PUSH0", 2, 0, 1, "push the number 0", "压入数字 0"],
  [0xf0, "CREATE", 32000, 3, 1, "deploy a contract (address from sender + nonce)", "部署新合约（地址由发送者和 nonce 决定）", "+2 per initcode word + memory + 200 per code byte"],
  [0xf1, "CALL", 100, 7, 1, "call another account, maybe sending ETH", "调用另一个账户（可附带 ETH）", "cold +2500, value +9000, new account +25000, + memory + gas given"],
  [0xf2, "CALLCODE", 100, 7, 1, "legacy: run another's code on own storage", "旧指令：用自己的存储运行别人的代码", "like CALL"],
  [0xf3, "RETURN", 0, 2, 0, "stop and return a memory range", "停止并返回一段内存", "+ memory"],
  [0xf4, "DELEGATECALL", 100, 6, 1, "run another contract's code in this contract's context", "在本合约的上下文里运行别人的代码", "cold +2500, + memory + gas given"],
  [0xf5, "CREATE2", 32000, 4, 1, "deploy at an address fixed by salt + code hash", "用盐和代码哈希确定地址来部署", "+8 per initcode word + memory + 200 per code byte"],
  [0xfa, "STATICCALL", 100, 6, 1, "call without allowing any state change", "只读调用，禁止修改状态", "cold +2500, + memory + gas given"],
  [0xfd, "REVERT", 0, 2, 0, "stop, undo changes, return error data", "停止、撤销改动并返回错误数据", "+ memory"],
  [0xfe, "INVALID", 0, 0, 0, "designated invalid instruction (burns all gas)", "指定的无效指令（烧掉全部 gas）"],
  [0xff, "SELFDESTRUCT", 5000, 1, 0, "send all ETH away (deletes only if created in this tx)", "转走全部 ETH（仅本交易内创建的合约会被删除）", "cold +2600, new account +25000"],
];
// OPCODES[byte] → {op, name, gas (static/minimum), pops, pushes, en, zh, dyn?, bytes? (PUSH immediate size)}
export const OPCODES = {};
for (const [op, name, gas, pops, pushes, en, zh, dyn] of OP_LIST) OPCODES[op] = { op, name, gas, pops, pushes, en, zh, ...(dyn ? { dyn } : {}) };
for (let n = 1; n <= 32; n++) OPCODES[0x5f + n] = { op: 0x5f + n, name: "PUSH" + n, gas: 3, pops: 0, pushes: 1, bytes: n, en: `push the next ${n} byte${n > 1 ? "s" : ""} as a number`, zh: `把后面 ${n} 个字节作为数字压栈` };
for (let n = 1; n <= 16; n++) {
  OPCODES[0x7f + n] = { op: 0x7f + n, name: "DUP" + n, gas: 3, pops: n, pushes: n + 1, en: `copy stack item ${n} (1 = top) onto the top`, zh: `把第 ${n} 个栈项（1 为栈顶）复制到栈顶` };
  OPCODES[0x8f + n] = { op: 0x8f + n, name: "SWAP" + n, gas: 3, pops: n + 1, pushes: n + 1, en: `swap the top item with item ${n + 1}`, zh: `交换栈顶与第 ${n + 1} 项` };
}
for (let n = 0; n <= 4; n++) OPCODES[0xa0 + n] = { op: 0xa0 + n, name: "LOG" + n, gas: 375 * (n + 1), pops: n + 2, pushes: 0, en: `emit an event log with ${n} topic${n === 1 ? "" : "s"}`, zh: `发出带 ${n} 个主题的事件日志`, dyn: "+8 per data byte + memory" };
// mnemonic → byte (also accepts the old names SHA3 and DIFFICULTY)
export const OPCODE_BY_NAME = Object.fromEntries(Object.values(OPCODES).map((o) => [o.name, o.op]));
OPCODE_BY_NAME.SHA3 = 0x20; OPCODE_BY_NAME.DIFFICULTY = 0x44;

/* ---------- assembler / disassembler ---------- */
function parseImm(t) {
  if (/^0x[0-9a-f]+$/i.test(t) || /^\d+$/.test(t)) return BigInt(t);
  throw new Error(`bad PUSH value "${t}" (use 0x… hex, a decimal number or @label)`);
}
const minBytes = (v) => (v === 0n ? 0 : Math.ceil(v.toString(16).length / 2));
// "PUSH1 0x2a PUSH1 0 SSTORE" → "0x602a600055". Comments after ; or //, labels "loop:", references "PUSH2 @loop", "PUSH x" = shortest PUSH.
export function assemble(asm) {
  const toks = String(asm).split("\n").map((l) => l.replace(/(;|\/\/).*$/, "")).join(" ").split(/\s+/).filter(Boolean);
  const items = [], labels = {};
  let pc = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i], up = t.toUpperCase();
    if (/^[A-Za-z_][\w.]*:$/.test(t)) { const name = t.slice(0, -1); if (name in labels) throw new Error(`label ${name} defined twice`); labels[name] = pc; continue; }
    if (up === "PUSH" || /^PUSH([1-9]|[12]\d|3[0-2])$/.test(up)) {
      const arg = toks[++i];
      if (arg === undefined) throw new Error(`${t} needs a value`);
      let n = up === "PUSH" ? null : +up.slice(4), value = null;
      if (arg.startsWith("@")) n = n ?? 2;
      else { value = parseImm(arg); n = n ?? minBytes(value); if (minBytes(value) > n) throw new Error(`${arg} does not fit in ${t}`); }
      items.push({ n, arg, value }); pc += 1 + n; continue;
    }
    if (/^(0x[0-9a-f]*|\d+)$/i.test(t)) throw new Error(`unexpected value ${t} — did you forget PUSH?`);
    const op = OPCODE_BY_NAME[up];
    if (op === undefined) throw new Error(`unknown instruction ${t}`);
    items.push({ op }); pc += 1;
  }
  let out = "";
  for (const it of items) {
    if (it.op !== undefined) { out += HEX2[it.op]; continue; }
    if (it.n === 0) { out += "5f"; continue; }
    let v = it.value;
    if (v === null) {
      const L = labels[it.arg.slice(1)];
      if (L === undefined) throw new Error(`unknown label ${it.arg}`);
      v = BigInt(L);
      if (minBytes(v) > it.n) throw new Error(`label ${it.arg} = ${L} does not fit in PUSH${it.n}`);
    }
    out += HEX2[0x5f + it.n] + v.toString(16).padStart(2 * it.n, "0");
  }
  return "0x" + out;
}
// bytecode → [{pc, op, name, arg ("0x…" for PUSHn, else null), truncated? (PUSH data cut off by the end of the code)}]
export function disassemble(code) {
  const b = bytesOf(code), out = [];
  for (let pc = 0; pc < b.length;) {
    const op = b[pc], info = OPCODES[op], n = op >= 0x60 && op <= 0x7f ? op - 0x5f : 0;
    const row = { pc, op, name: info ? info.name : `UNDEFINED(0x${HEX2[op]})`, arg: null };
    if (n) { const d = b.slice(pc + 1, pc + 1 + n); row.arg = "0x" + hex(d); if (d.length < n) row.truncated = true; }
    out.push(row); pc += 1 + n;
  }
  return out;
}
// bytecode → readable listing, one instruction per line: "000c  JUMPDEST" (pc in hex)
export const formatAsm = (code) => disassemble(code).map((r) => `${r.pc.toString(16).padStart(4, "0")}  ${r.name}${r.arg ? " " + r.arg : ""}`).join("\n");
// positions that are real JUMPDESTs (a 0x5b byte inside PUSH data is NOT one) — computed once per code
export function jumpdests(code) {
  const b = bytesOf(code), ok = new Uint8Array(b.length);
  for (let pc = 0; pc < b.length; pc++) { const op = b[pc]; if (op === 0x5b) ok[pc] = 1; else if (op >= 0x60 && op <= 0x7f) pc += op - 0x5f; }
  return ok;
}

/* ============================== B. The interpreter ============================== */
// The teaching cast (addresses of cast("remi"/"sam"/"mallory") in _eth.js; the test checks they match) and runEVM defaults.
export const REMI = "0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8", SAM = "0x427a866721a296fC49F98F137FD6a46B36Ba9081", MALLORY = "0x1C95d163942138E96354d1aB33cd19451B8335af";
export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000"; // address(0): mint source / burn sink
// block and message context runEVM uses when an option is left out
export const DEFAULTS = {
  caller: REMI, contract: createAddress(REMI, 0), // the contract Remi's first deployment would create
  timestamp: 1790000000n, number: 25000000n, chainId: 1n, basefee: 1000000000n, gasLimit: 60000000n, coinbase: ZERO_ADDRESS,
  prevrandao: bytesToBig(keccak256(utf8("crypto-path:prevrandao"))), blobBaseFee: 1n, gas: 1000000n,
};
class Halt extends Error {} // exceptional halt: the frame's gas is all consumed and its state changes are undone
const memCost = (words) => 3 * words + Math.floor((words * words) / 512); // Yellow Paper C_mem(a) = 3a + ⌊a²/512⌋
// EIP-2929: precompiles start warm (0x01–0x11 after Prague, 0x100 = P256VERIFY from EIP-7951 in Osaka)
const PRECOMPILES = new Set([...Array.from({ length: 0x11 }, (_, i) => i + 1), 0x100].map((i) => "0x" + i.toString(16).padStart(40, "0")));

/* ---------- world state with an undo journal (reverts roll back to a snapshot) ---------- */
function acct(W, a) { let x = W.acc.get(a); if (!x) W.acc.set(a, (x = { balance: 0n, nonce: 0, code: EMPTY, storage: new Map() })); return x; }
const alive = (W, a) => { const x = W.acc.get(a); return !!x && (x.balance > 0n || x.nonce > 0 || x.code.length > 0); }; // EIP-161 "not empty"
function setField(W, x, f, v) { const old = x[f]; W.journal.push(() => (x[f] = old)); x[f] = v; }
function moveEther(W, from, to, v) { const A = acct(W, from); setField(W, A, "balance", A.balance - v); const B = acct(W, to); setField(W, B, "balance", B.balance + v); }
function mapSet(W, m, k, v) { const old = m.get(k); W.journal.push(() => (old === undefined ? m.delete(k) : m.set(k, old))); if (v) m.set(k, v); else m.delete(k); }
function warm(W, set, key) { if (set.has(key)) return false; set.add(key); W.journal.push(() => set.delete(key)); return true; } // true = it was cold
const snapshot = (W) => ({ j: W.journal.length, logs: W.logs.length, refund: W.refund });
function revertTo(W, s) { while (W.journal.length > s.j) W.journal.pop()(); W.logs.length = s.logs; W.refund = s.refund; }
function toStorageMap(s) {
  const m = new Map();
  for (const [k, v] of s instanceof Map ? s : Object.entries(s || {})) { const x = BigInt(v); if (x) m.set(BigInt(k), x & MASK); }
  return m;
}
const storageObj = (m) => Object.fromEntries([...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, v]) => [toWord(k), toWord(v)]));
const transientOf = (W, a) => { let t = W.trans.get(a); if (!t) W.trans.set(a, (t = new Map())); return t; };

/* ---------- message calls: value transfer, precompiles, code, revert on failure ---------- */
function callFrame(W, m) {
  const snap = snapshot(W);
  if (m.transfer && m.value) moveEther(W, m.caller, m.address, m.value);
  const r = PRECOMPILES.has(m.codeAddress) ? precompile(m) : m.code.length ? execFrame(W, m) : { ok: true, out: EMPTY, gasLeft: m.gas };
  if (!r.ok) revertTo(W, snap);
  return r;
}
function createFrame(W, m) { // runs initcode; what it RETURNs becomes the new contract's code (EIP-3541, EIP-170, 200 gas/byte)
  const snap = snapshot(W);
  W.created.add(m.address); W.journal.push(() => W.created.delete(m.address));
  setField(W, acct(W, m.address), "nonce", 1); // EIP-161: a new contract starts with nonce 1
  if (m.value) moveEther(W, m.caller, m.address, m.value);
  let r = execFrame(W, m);
  if (r.ok) {
    const c = r.out, dep = 200 * c.length;
    const err = c.length && c[0] === 0xef ? "code starting with 0xEF is rejected (EIP-3541)" : dep > r.gasLeft ? "out of gas (code deposit)" : c.length > 24576 ? "code larger than 24,576 bytes (EIP-170)" : null;
    if (err) r = { ok: false, reverted: false, error: err, out: EMPTY, gasLeft: 0 };
    else { r.gasLeft -= dep; r.deposit = dep; setField(W, acct(W, m.address), "code", c); }
  }
  if (!r.ok) revertTo(W, snap);
  return r;
}
// Precompiles 0x01 ecrecover, 0x02 sha256, 0x03 ripemd160, 0x04 identity. The others (modexp, BN254, BLAKE2F, KZG, BLS12-381,
// P256VERIFY) are SIMPLIFIED to a failed call with a clear error.
function precompile(m) {
  const id = parseInt(m.codeAddress, 16), d = m.data, w = Math.ceil(d.length / 32);
  const P = { 1: [3000, () => ecrecover(d)], 2: [60 + 12 * w, () => sha256(d)], 3: [600 + 120 * w, () => concat(new Uint8Array(12), ripemd160(d))], 4: [15 + 3 * w, () => d.slice()] }[id];
  if (!P) return { ok: false, error: `precompile 0x${id.toString(16)} not supported in this teaching EVM`, out: EMPTY, gasLeft: 0 };
  if (P[0] > m.gas) return { ok: false, error: "out of gas", out: EMPTY, gasLeft: 0 };
  return { ok: true, out: P[1](), gasLeft: m.gas - P[0], precompileGas: P[0] };
}
function ecrecover(d) {
  const b = new Uint8Array(128); b.set(d.subarray(0, 128));
  const v = bytesToBig(b.slice(32, 64)), r = bytesToBig(b.slice(64, 96)), s = bytesToBig(b.slice(96, 128));
  if (v !== 27n && v !== 28n) return EMPTY;
  try { return bigToBytes(BigInt(recoverAddress(b.slice(0, 32), { r, s, yParity: Number(v - 27n) })), 32); } catch { return EMPTY; }
}

/* ---------- one execution frame (one contract's code running) ---------- */
function execFrame(W, m) {
  const code = m.code, dests = jumpdests(code), stack = [], tracing = W.tracing, depth = m.depth + 1;
  const mem = { buf: new Uint8Array(256), size: 0, ver: 0, hexVer: -1, hex: "0x" };
  let pc = 0, gas = m.gas, ret = EMPTY, out = EMPTY, e = null, lastStack = [], stop = false, reverted = false;
  const use = (n) => { if (n > gas) { gas = 0; throw new Halt("out of gas"); } gas -= n; };
  const note = (en, zh) => { e.note = e.note ? e.note + " · " + en : en; e.noteZh = e.noteZh ? e.noteZh + " · " + zh : zh; };
  const pop = () => stack.pop(), push = (x) => stack.push(x);
  function expand(off, len) { // grow memory to cover [off, off+len) and charge the expansion; returns off as a Number
    if (len === 0n) return 0;
    if (off + len > 0xffffffffn) { gas = 0; throw new Halt("out of gas"); } // would cost far more than any block's gas
    const end = Number(off + len), words = Math.ceil(end / 32), cur = mem.size / 32;
    if (words > cur) {
      const c = memCost(words) - memCost(cur);
      use(c); e.memGas = (e.memGas || 0) + c; note(`memory grows to ${words * 32} bytes: +${c}`, `内存扩展到 ${words * 32} 字节：+${c}`);
      if (words * 32 > mem.buf.length) { const nb = new Uint8Array(Math.max(words * 32, mem.buf.length * 2)); nb.set(mem.buf); mem.buf = nb; }
      mem.size = words * 32; mem.ver++;
    }
    return Number(off);
  }
  function copyToMem(src, dst, from, len, strict = false) { // CALLDATACOPY / CODECOPY / EXTCODECOPY / RETURNDATACOPY
    const o = expand(dst, len), n = Number(len);
    use(3 * Math.ceil(n / 32));
    if (strict && from + len > BigInt(src.length)) throw new Halt("return data out of bounds");
    const f = from > 0xffffffffn ? Infinity : Number(from);
    for (let i = 0; i < n; i++) mem.buf[o + i] = f + i < src.length ? src[f + i] : 0;
    if (n) mem.ver++;
  }
  function access(a) { if (warm(W, W.warmA, a)) { use(2500); note("cold address +2500", "冷地址 +2500"); } }
  const sget = (k) => acct(W, m.address).storage.get(k) ?? 0n;
  try {
    for (;;) {
      if (pc >= code.length) break; // running off the end of the code = STOP
      if (++W.steps > W.maxSteps) throw new Halt(`step limit reached (maxSteps = ${W.maxSteps})`);
      const op = code[pc], info = OPCODES[op];
      e = { step: W.steps, pc, op, name: info ? info.name : `UNDEFINED(0x${HEX2[op]})`, gasBefore: gas, gasCost: 0, depth };
      if (tracing) W.trace.push(e);
      if (!info || op === 0xfe) throw new Halt("invalid opcode");
      const L = stack.length;
      if (L < info.pops) throw new Halt("stack underflow");
      if (L - info.pops + info.pushes > 1024) throw new Halt("stack overflow");
      if (tracing) { const si = new Array(info.pops); for (let i = 0; i < info.pops; i++) si[i] = h(stack[L - 1 - i]); e.stackIn = si; }
      if (op !== 0x55) use(info.gas); // SSTORE is priced entirely below (its 2300 sentry is checked first)
      let next = pc + 1;
      switch (op) {
        case 0x00: stop = true; break;
        case 0x01: push((pop() + pop()) & MASK); break;
        case 0x02: push((pop() * pop()) & MASK); break;
        case 0x03: { const a = pop(), b = pop(); push((a - b) & MASK); break; }
        case 0x04: { const a = pop(), b = pop(); push(b === 0n ? 0n : a / b); break; }
        case 0x05: { const a = signed(pop()), b = signed(pop()); push(b === 0n ? 0n : (a / b) & MASK); break; } // −2^255 ÷ −1 wraps to −2^255
        case 0x06: { const a = pop(), b = pop(); push(b === 0n ? 0n : a % b); break; }
        case 0x07: { const a = signed(pop()), b = signed(pop()); push(b === 0n ? 0n : (a % b) & MASK); break; } // BigInt % keeps a's sign
        case 0x08: { const a = pop(), b = pop(), n = pop(); push(n === 0n ? 0n : (a + b) % n); break; }
        case 0x09: { const a = pop(), b = pop(), n = pop(); push(n === 0n ? 0n : (a * b) % n); break; }
        case 0x0a: { // EIP-160: 10 + 50 per byte of the exponent
          const a = pop(), b = pop(), nb = minBytes(b);
          use(50 * nb); note(`exponent is ${nb} byte${nb === 1 ? "" : "s"}: +${50 * nb}`, `指数占 ${nb} 字节：+${50 * nb}`);
          push(powMod256(a, b)); break;
        }
        case 0x0b: { const b = pop(), x = pop(); if (b < 31n) { const bit = 8n * b + 7n, low = (1n << (bit + 1n)) - 1n; push(x & (1n << bit) ? x | (MASK ^ low) : x & low); } else push(x); break; }
        case 0x10: { const a = pop(), b = pop(); push(a < b ? 1n : 0n); break; }
        case 0x11: { const a = pop(), b = pop(); push(a > b ? 1n : 0n); break; }
        case 0x12: { const a = signed(pop()), b = signed(pop()); push(a < b ? 1n : 0n); break; }
        case 0x13: { const a = signed(pop()), b = signed(pop()); push(a > b ? 1n : 0n); break; }
        case 0x14: push(pop() === pop() ? 1n : 0n); break;
        case 0x15: push(pop() === 0n ? 1n : 0n); break;
        case 0x16: push(pop() & pop()); break;
        case 0x17: push(pop() | pop()); break;
        case 0x18: push(pop() ^ pop()); break;
        case 0x19: push(MASK ^ pop()); break;
        case 0x1a: { const i = pop(), x = pop(); push(i < 32n ? (x >> (248n - 8n * i)) & 0xffn : 0n); break; }
        case 0x1b: { const s = pop(), v = pop(); push(s < 256n ? (v << s) & MASK : 0n); break; }
        case 0x1c: { const s = pop(), v = pop(); push(s < 256n ? v >> s : 0n); break; }
        case 0x1d: { const s = pop(), v = signed(pop()); push((s < 256n ? v >> s : v < 0n ? -1n : 0n) & MASK); break; }
        case 0x1e: { const x = pop(); push(BigInt(x === 0n ? 256 : 256 - x.toString(2).length)); break; }
        case 0x20: {
          const off = pop(), len = pop(), o = expand(off, len), n = Number(len), w = Math.ceil(n / 32);
          use(6 * w); note(`hash ${n} bytes: 30 + 6×${w}`, `哈希 ${n} 字节：30 + 6×${w}`);
          push(bytesToBig(keccak256(mem.buf.slice(o, o + n)))); break;
        }
        case 0x30: push(BigInt(m.address)); break;
        case 0x31: { const a = addrOf(pop()); access(a); push(acct(W, a).balance); break; }
        case 0x32: push(BigInt(W.origin)); break;
        case 0x33: push(BigInt(m.caller)); break;
        case 0x34: push(m.value); break;
        case 0x35: { const i = pop(); push(i < BigInt(m.data.length) ? readWord(m.data, Number(i)) : 0n); break; }
        case 0x36: push(BigInt(m.data.length)); break;
        case 0x37: { const d = pop(), f = pop(), n = pop(); copyToMem(m.data, d, f, n); break; }
        case 0x38: push(BigInt(code.length)); break;
        case 0x39: { const d = pop(), f = pop(), n = pop(); copyToMem(code, d, f, n); break; }
        case 0x3a: push(W.gasprice); break;
        case 0x3b: { const a = addrOf(pop()); access(a); push(BigInt(acct(W, a).code.length)); break; }
        case 0x3c: { const a = addrOf(pop()), d = pop(), f = pop(), n = pop(); access(a); copyToMem(acct(W, a).code, d, f, n); break; }
        case 0x3d: push(BigInt(ret.length)); break;
        case 0x3e: { const d = pop(), f = pop(), n = pop(); copyToMem(ret, d, f, n, true); break; }
        case 0x3f: { const a = addrOf(pop()); access(a); push(alive(W, a) ? bytesToBig(keccak256(acct(W, a).code)) : 0n); break; }
        case 0x40: { // real clients return real hashes; here a deterministic stand-in keccak256("crypto-path:block:" + n)
          const n = pop(), okRange = n < W.number && n + 256n >= W.number;
          push(okRange ? (W.blockHashes[n] != null ? BigInt(W.blockHashes[n]) : bytesToBig(keccak256(utf8("crypto-path:block:" + n)))) : 0n);
          if (!okRange) note("only the last 256 blocks are visible → 0", "只能查最近 256 个区块 → 0");
          break;
        }
        case 0x41: push(BigInt(W.coinbase)); break;
        case 0x42: push(W.timestamp); break;
        case 0x43: push(W.number); break;
        case 0x44: push(W.prevrandao); break;
        case 0x45: push(W.gasLimit); break;
        case 0x46: push(W.chainId); break;
        case 0x47: push(acct(W, m.address).balance); break;
        case 0x48: push(W.basefee); break;
        case 0x49: { const i = pop(); push(i < BigInt(W.blobHashes.length) ? BigInt(W.blobHashes[Number(i)]) : 0n); break; }
        case 0x4a: push(W.blobBaseFee); break;
        case 0x50: pop(); break;
        case 0x51: { const o = expand(pop(), 32n); push(readWord(mem.buf, o)); break; }
        case 0x52: { const off = pop(), v = pop(), o = expand(off, 32n); putWord(mem.buf, o, v); mem.ver++; break; }
        case 0x53: { const off = pop(), v = pop(), o = expand(off, 1n); mem.buf[o] = Number(v & 0xffn); mem.ver++; break; }
        case 0x54: { // EIP-2929: first touch of a slot in the tx costs 2100, later ones 100
          const k = pop();
          if (warm(W, W.warmS, m.address + ":" + k)) { use(2000); note("cold slot: 2100 (first touch in this tx)", "冷槽：2100（本交易首次访问）"); }
          else note("warm slot: 100", "热槽：100");
          push(sget(k)); break;
        }
        case 0x55: { // EIP-2200 + EIP-2929 + EIP-3529, exactly as execution-specs (Cancun/Prague) prices it
          const k = pop(), v = pop();
          if (gas <= 2300) throw new Halt("out of gas"); // sentry: SSTORE needs more than the 2,300-gas call stipend left
          const orig = W.orig.get(m.address)?.get(k) ?? 0n, cur = sget(k), cold = warm(W, W.warmS, m.address + ":" + k);
          let cost = cold ? 2100 : 0, refund = 0, en, zh;
          if (orig === cur && cur !== v) { cost += orig === 0n ? 20000 : 2900; [en, zh] = orig === 0n ? ["create: 0 → non-zero 20000", "新建：0 → 非 0，20000"] : ["update 2900", "修改：2900"]; }
          else { cost += 100; [en, zh] = cur === v ? ["value unchanged: 100", "值未变：100"] : ["slot already changed in this tx: 100", "本交易已改过此槽：100"]; }
          if (cur !== v) {
            if (orig !== 0n && cur !== 0n && v === 0n) refund += 4800;       // cleared for the first time
            if (orig !== 0n && cur === 0n) refund -= 4800;                   // un-clearing takes that refund back
            if (orig === v) refund += orig === 0n ? 19900 : 2800;            // restored to the original value
          }
          use(cost);
          if (m.isStatic) throw new Halt("write in static context");
          W.refund += refund; mapSet(W, acct(W, m.address).storage, k, v);
          note((cold ? "cold slot +2100 · " : "") + en + (refund ? ` · refund ${refund > 0 ? "+" : "−"}${Math.abs(refund)}` : ""), (cold ? "冷槽 +2100 · " : "") + zh + (refund ? ` · 退款 ${refund > 0 ? "+" : "−"}${Math.abs(refund)}` : ""));
          W.writes.push({ address: toChecksumAddress(m.address), slot: toWord(k), before: toWord(cur), after: toWord(v), original: toWord(orig), gasCost: cost, refund, cold, step: e.step, depth });
          break;
        }
        case 0x56: case 0x57: {
          const d = pop(), c = op === 0x57 ? pop() : 1n;
          if (c === 0n) { note(`condition is 0 → continue at ${next}`, `条件为 0 → 继续执行 ${next}`); break; }
          if (d >= BigInt(code.length) || !dests[Number(d)]) throw new Halt("invalid jump");
          next = Number(d); note(`jump to ${next}`, `跳到 ${next}`); break;
        }
        case 0x58: push(BigInt(pc)); break;
        case 0x59: push(BigInt(mem.size)); break;
        case 0x5a: push(BigInt(gas)); break;
        case 0x5b: break;
        case 0x5c: push(transientOf(W, m.address).get(pop()) ?? 0n); break;
        case 0x5d: { if (m.isStatic) throw new Halt("write in static context"); const k = pop(), v = pop(); mapSet(W, transientOf(W, m.address), k, v); break; }
        case 0x5e: { // MCOPY (EIP-5656): memory must cover both ranges; copyWithin handles overlap like memmove
          const d = pop(), s = pop(), n = pop();
          if (n > 0n) { expand(s, n); expand(d, n); use(3 * Math.ceil(Number(n) / 32)); mem.buf.copyWithin(Number(d), Number(s), Number(s + n)); mem.ver++; }
          break;
        }
        case 0x5f: push(0n); break;
        case 0xf3: case 0xfd: { const off = pop(), len = pop(), o = expand(off, len); out = mem.buf.slice(o, o + Number(len)); stop = true; reverted = op === 0xfd; break; }
        case 0xf1: case 0xf2: case 0xf4: case 0xfa: { // CALL, CALLCODE, DELEGATECALL, STATICCALL
          const g = pop(), to = addrOf(pop()), value = op === 0xf1 || op === 0xf2 ? pop() : 0n;
          const ao = pop(), al = pop(), ro = pop(), rl = pop();
          const aOff = expand(ao, al), rOff = expand(ro, rl);
          let extra = warm(W, W.warmA, to) ? 2500 : 0;
          if (op === 0xf1 && value && !alive(W, to)) extra += 25000;          // creating a new account
          if ((op === 0xf1 || op === 0xf2) && value) extra += 9000;           // sending value
          use(extra);
          if (m.isStatic && op === 0xf1 && value) throw new Halt("write in static context");
          const sub = Math.min(Number(g > 0xffffffffffffn ? 0xffffffffffffn : g), gas - Math.floor(gas / 64)); // EIP-150: all but 1/64
          gas -= sub;
          const given = sub + (value && (op === 0xf1 || op === 0xf2) ? 2300 : 0);  // the callee gets a free 2,300 stipend with value
          ret = EMPTY;
          if (m.depth + 1 > 1024 || ((op === 0xf1 || op === 0xf2) && acct(W, m.address).balance < value)) {
            gas += given; push(0n); note("call not made (depth limit or not enough ETH) → 0", "未发起调用（深度上限或 ETH 不足）→ 0"); break;
          }
          const r = callFrame(W, {
            caller: op === 0xf4 ? m.caller : m.address, address: op === 0xf1 || op === 0xfa ? to : m.address, codeAddress: to,
            value: op === 0xf4 ? m.value : value, transfer: op === 0xf1 || op === 0xf2, data: mem.buf.slice(aOff, aOff + Number(al)),
            gas: given, isStatic: m.isStatic || op === 0xfa, depth: m.depth + 1, code: acct(W, to).code,
          });
          gas += r.gasLeft; ret = r.out;
          const n = Math.min(Number(rl), ret.length);
          for (let i = 0; i < n; i++) mem.buf[rOff + i] = ret[i];
          if (n) mem.ver++;
          push(r.ok ? 1n : 0n);
          const who = PRECOMPILES.has(to) ? `precompile 0x${parseInt(to, 16).toString(16)}` : to.slice(0, 8) + "…";
          note(`${info.name} ${who}: ${r.ok ? "success" : r.reverted ? "reverted" : "failed: " + r.error} (callee used ${given - r.gasLeft} of ${given} gas)`,
            `${info.name} ${who}：${r.ok ? "成功" : r.reverted ? "被回滚" : "失败"}（被调方用了 ${given} 中的 ${given - r.gasLeft} gas）`);
          break;
        }
        case 0xf0: case 0xf5: { // CREATE, CREATE2
          const value = pop(), off = pop(), len = pop(), salt = op === 0xf5 ? pop() : 0n;
          if (len > 49152n) throw new Halt("out of gas"); // EIP-3860: initcode over 49,152 bytes is an exceptional halt
          const o = expand(off, len), n = Number(len), w = Math.ceil(n / 32);
          use(2 * w + (op === 0xf5 ? 6 * w : 0)); // EIP-3860 initcode words, + hashing the initcode for CREATE2
          if (m.isStatic) throw new Halt("write in static context");
          ret = EMPTY;
          const init = mem.buf.slice(o, o + n), me = acct(W, m.address);
          if (me.balance < value || m.depth + 1 > 1024) { push(0n); note("create not attempted (ETH or depth) → 0", "未创建（ETH 不足或深度上限）→ 0"); break; }
          const given = gas - Math.floor(gas / 64);
          gas -= given;
          const addr = lc(op === 0xf0 ? createAddress(m.address, me.nonce) : create2Address(m.address, toWord(salt), init));
          warm(W, W.warmA, addr); setField(W, me, "nonce", me.nonce + 1);
          const t = W.acc.get(addr);
          if (t && (t.code.length || t.nonce || t.storage.size)) { push(0n); note("address collision → 0", "地址冲突 → 0"); break; }
          const r = createFrame(W, { caller: m.address, address: addr, codeAddress: addr, value, data: EMPTY, code: init, gas: given, isStatic: false, depth: m.depth + 1 });
          gas += r.gasLeft; if (!r.ok) ret = r.out;
          push(r.ok ? BigInt(addr) : 0n);
          note(r.ok ? `deployed ${toChecksumAddress(addr)} (${r.out.length}-byte code, deposit ${r.deposit} gas)` : `create failed: ${r.error}`,
            r.ok ? `部署到 ${toChecksumAddress(addr)}（代码 ${r.out.length} 字节，存放费 ${r.deposit} gas）` : `创建失败：${r.error}`);
          break;
        }
        case 0xff: { // EIP-6780 (Cancun): only moves the ETH, unless the contract was created in this same transaction
          const to = addrOf(pop()), b = acct(W, m.address).balance;
          use((warm(W, W.warmA, to) ? 2600 : 0) + (b && !alive(W, to) ? 25000 : 0));
          if (m.isStatic) throw new Halt("write in static context");
          if (to !== m.address) moveEther(W, m.address, to, b);
          if (W.created.has(m.address)) { // created in this tx: really deleted at the end (ETH sent to itself is burned)
            setField(W, acct(W, m.address), "balance", 0n);
            W.destroyed.add(m.address); W.journal.push(() => W.destroyed.delete(m.address));
          }
          stop = true; break;
        }
        default:
          if (op >= 0x60 && op <= 0x7f) { // PUSH1…PUSH32 (bytes past the end of the code read as 0)
            const n = op - 0x5f; let s = "";
            for (let i = 1; i <= n; i++) s += HEX2[pc + i < code.length ? code[pc + i] : 0];
            push(BigInt("0x" + s)); e.arg = "0x" + s; next = pc + 1 + n;
          } else if (op >= 0x80 && op <= 0x8f) push(stack[stack.length - (op - 0x7f)]);
          else if (op >= 0x90 && op <= 0x9f) { const t = stack.length - 1, u = t - (op - 0x8f), x = stack[t]; stack[t] = stack[u]; stack[u] = x; }
          else if (op >= 0xa0 && op <= 0xa4) {
            const off = pop(), len = pop(), topics = [];
            for (let i = 0; i < op - 0xa0; i++) topics.push(toWord(pop()));
            const o = expand(off, len); use(8 * Number(len));
            if (m.isStatic) throw new Halt("write in static context");
            W.logs.push({ address: m.address, topics, data: "0x" + hex(mem.buf.subarray(o, o + Number(len))) });
            note(`event log: ${topics.length} topic(s), ${len} data bytes`, `事件日志：${topics.length} 个主题，${len} 字节数据`);
          }
      }
      if (tracing) {
        e.gasCost = e.gasBefore - gas;
        const S = new Array(stack.length);
        for (let i = 0; i < S.length; i++) S[i] = h(stack[i]);
        e.stack = lastStack = S;
        if (mem.ver !== mem.hexVer) { mem.hex = "0x" + hex(mem.buf.subarray(0, mem.size)); mem.hexVer = mem.ver; }
        e.memory = mem.hex;
        const so = [];
        for (let i = 0; i < info.pushes; i++) so.push(S[S.length - 1 - i]);
        e.stackOut = so;
      }
      e = null; pc = next;
      if (stop) break;
    }
  } catch (err) {
    if (!(err instanceof Halt)) throw err;
    if (e) { e.error = err.message; e.gasCost = e.gasBefore; e.stack = lastStack; e.memory = "0x" + hex(mem.buf.subarray(0, mem.size)); }
    return { ok: false, reverted: false, error: err.message, out: EMPTY, gasLeft: 0 };
  }
  return reverted ? { ok: false, reverted: true, error: "execution reverted", out, gasLeft: gas } : { ok: true, out, gasLeft: gas };
}

// Run `code` as a message call from `caller` to `address` and trace every step. See _research/api-evm.md for all fields.
// accounts: {addr: {code, storage, balance, nonce}} adds other contracts that CALL/DELEGATECALL can reach. A caller that is not
// listed in `balances` is given exactly `callvalue` (so value-sending demos just work). gasUsed counts execution only: add the
// intrinsic gas (intrinsicGas) and use txGasUsed() for the whole transaction. SIMPLIFIED: no intrinsic gas, nonce or fee
// payment here; BLOCKHASH is a stand-in; transient storage is shown at the end instead of being wiped.
export function runEVM(o = {}, { maxSteps = 10000, trace = true } = {}) {
  const address = lc(o.address ?? DEFAULTS.contract), caller = lc(o.caller ?? DEFAULTS.caller), basefee = big(o.basefee, DEFAULTS.basefee);
  const W = {
    acc: new Map(), orig: new Map(), trans: new Map(), warmA: new Set(), warmS: new Set(), journal: [], logs: [], refund: 0,
    created: new Set(), destroyed: new Set(), writes: [], trace: [], steps: 0, maxSteps, tracing: trace,
    origin: lc(o.origin ?? caller), gasprice: big(o.gasprice, basefee), basefee, coinbase: lc(o.coinbase ?? DEFAULTS.coinbase),
    timestamp: big(o.timestamp, DEFAULTS.timestamp), number: big(o.number, DEFAULTS.number), chainId: big(o.chainId, DEFAULTS.chainId),
    gasLimit: big(o.gasLimit, DEFAULTS.gasLimit), prevrandao: big(o.prevrandao, DEFAULTS.prevrandao), blobBaseFee: big(o.blobBaseFee, DEFAULTS.blobBaseFee),
    blobHashes: o.blobHashes || [], blockHashes: o.blockHashes || {},
  };
  for (const [a, x] of Object.entries(o.accounts || {})) W.acc.set(lc(a), { balance: big(x.balance), nonce: Number(x.nonce ?? (x.code ? 1 : 0)), code: bytesOf(x.code), storage: toStorageMap(x.storage) });
  const me = acct(W, address);
  me.code = bytesOf(o.code); me.nonce = me.nonce || 1;
  for (const [k, v] of toStorageMap(o.storage)) me.storage.set(k, v);
  const bal = Object.fromEntries(Object.entries(o.balances || {}).map(([a, v]) => [lc(a), big(v)]));
  for (const [a, v] of Object.entries(bal)) acct(W, a).balance = v;
  const value = big(o.callvalue);
  if (value && !(caller in bal)) acct(W, caller).balance += value;
  for (const [a, x] of W.acc) W.orig.set(a, new Map(x.storage)); // "original" values for SSTORE pricing = state at tx start
  W.trans.set(address, toStorageMap(o.transient));
  // warm from the start: sender, recipient, precompiles (EIP-2929), coinbase (EIP-3651), plus any access list
  for (const a of [caller, W.origin, address, W.coinbase, ...PRECOMPILES, ...(o.warmAddresses || []).map(lc)]) W.warmA.add(a);
  for (const s of o.warmSlots || []) W.warmS.add(address + ":" + BigInt(s));
  for (const { address: a, storageKeys = [] } of o.accessList || []) { W.warmA.add(lc(a)); for (const s of storageKeys) W.warmS.add(lc(a) + ":" + BigInt(s)); }
  const gas = Number(big(o.gas, DEFAULTS.gas));
  let r;
  if (acct(W, caller).balance < value) r = { ok: false, reverted: false, error: "insufficient balance for callvalue", out: EMPTY, gasLeft: gas };
  else r = callFrame(W, { caller, address, codeAddress: address, value, transfer: true, data: bytesOf(o.calldata), gas, isStatic: false, depth: 0, code: me.code });
  if (r.ok) for (const a of W.destroyed) W.acc.delete(a);
  const gasUsed = gas - r.gasLeft, refund = r.ok ? W.refund : 0, out = "0x" + hex(r.out);
  const revert = r.reverted ? revertReasonOf(out, o.errors || []) : null;
  const accounts = {};
  for (const [a, x] of W.acc) if (x.balance || x.nonce || x.code.length || x.storage.size) accounts[toChecksumAddress(a)] = { balance: x.balance, nonce: x.nonce, code: "0x" + hex(x.code), storage: storageObj(x.storage) };
  return {
    success: r.ok, reverted: !!r.reverted, error: r.ok ? null : r.error, returnData: out, returnWord: r.out.length === 32 ? bytesToBig(r.out) : null,
    revertReason: revert && revert.kind !== "empty" ? revert.message : null, revert,
    gasUsed, gasLeft: r.gasLeft, refund, gasRefunded: Math.min(refund, Math.floor(gasUsed / 5)),
    logs: W.logs.map((l) => ({ ...l, address: toChecksumAddress(l.address) })),
    storage: storageObj(acct(W, address).storage), transient: storageObj(transientOf(W, address)), storageWrites: W.writes,
    accounts, created: [...W.created].map(toChecksumAddress), steps: W.steps, trace: W.trace,
  };
}

/* ---------- revert data ---------- */
// Solidity's Panic(uint256) codes → [English, 中文]
export const PANIC_CODES = {
  0x00: ["generic compiler panic", "编译器插入的通用 panic"], 0x01: ["assert(false) failed", "assert 断言失败"],
  0x11: ["arithmetic overflow or underflow", "算术上溢或下溢"], 0x12: ["division or modulo by zero", "除以零或对零取模"],
  0x21: ["invalid enum value", "枚举值越界"], 0x22: ["badly encoded storage byte array", "存储字节数组编码错误"],
  0x31: ["pop() on an empty array", "对空数组调用 pop()"], 0x32: ["array index out of bounds", "数组下标越界"],
  0x41: ["too much memory allocated", "分配内存过多"], 0x51: ["call to an uninitialized function pointer", "调用未初始化的函数指针"],
};
// decode revert data → {kind: "Error"|"Panic"|"Custom"|"empty"|"unknown", selector, message, args, code?, meaning?, meaningZh?, name?}
export function revertReasonOf(returnData, customErrors = []) {
  const b = toBytes(returnData || "0x");
  if (!b.length) return { kind: "empty", selector: null, message: "(no reason given)", args: [] };
  const sel = "0x" + hex(b.slice(0, 4)), body = b.slice(4);
  try {
    if (sel === "0x08c379a0") { const [msg] = abiDecode(["string"], body); return { kind: "Error", selector: sel, message: msg, args: [msg] }; }
    if (sel === "0x4e487b71") {
      const [code] = abiDecode(["uint256"], body), [en, zh] = PANIC_CODES[Number(code)] || ["unknown panic code", "未知 panic 代码"];
      return { kind: "Panic", selector: sel, code, meaning: en, meaningZh: zh, message: `Panic(0x${code.toString(16).padStart(2, "0")}): ${en}`, args: [code] };
    }
    for (const sig of customErrors) {
      if ("0x" + selector(sig) !== sel) continue;
      const args = abiDecode(signatureTypes(sig), body), name = sig.slice(0, sig.indexOf("("));
      return { kind: "Custom", selector: sel, name, signature: sig, args, message: `${name}(${args.map(String).join(", ")})` };
    }
  } catch { /* malformed payload: fall through */ }
  return { kind: "unknown", selector: sel, message: `unknown error ${sel}`, args: [] };
}

/* ============================== C. Transaction gas & fees ============================== */
// Gas constants (Numbers). Each rule's EIP is noted; values are mainnet as of Fusaka (Dec 2025) and still current in Sept 2026.
export const GAS = {
  TX: 21000, CREATE: 32000,                                // Yellow Paper G_transaction, G_txcreate
  TX_DATA_ZERO: 4, TX_DATA_NONZERO: 16,                    // EIP-2028
  INITCODE_WORD: 2, MAX_INITCODE_SIZE: 49152,              // EIP-3860
  ACCESS_LIST_ADDRESS: 2400, ACCESS_LIST_STORAGE_KEY: 1900, // EIP-2930
  PER_AUTH: 25000, PER_AUTH_BASE: 12500,                   // EIP-7702 (12,500 is refunded when the authority account already exists)
  STANDARD_TOKEN: 4, FLOOR_PER_TOKEN: 10,                  // EIP-7623 calldata floor
  WARM: 100, COLD_SLOAD: 2100, COLD_ACCOUNT: 2600,         // EIP-2929
  SSTORE_SET: 20000, SSTORE_RESET: 2900, SSTORE_CLEAR_REFUND: 4800, SSTORE_SENTRY: 2300, // EIP-2200 + EIP-2929 + EIP-3529
  MAX_REFUND_QUOTIENT: 5,                                  // EIP-3529: refund ≤ gasUsed / 5
  TLOAD: 100, TSTORE: 100,                                 // EIP-1153
  CALL_VALUE: 9000, CALL_STIPEND: 2300, NEW_ACCOUNT: 25000, // Yellow Paper; 63/64 rule from EIP-150
  LOG: 375, LOG_TOPIC: 375, LOG_BYTE: 8, KECCAK: 30, KECCAK_WORD: 6, COPY: 3, MEMORY: 3, MEMORY_QUAD_DIVISOR: 512,
  EXP: 10, EXP_BYTE: 50,                                   // EIP-160
  CODE_DEPOSIT: 200, MAX_CODE_SIZE: 24576,                 // per byte of deployed code; EIP-170
  SELFDESTRUCT: 5000, BLOCKHASH: 20, JUMPDEST: 1, STACK_LIMIT: 1024, CALL_DEPTH_LIMIT: 1024,
  TX_GAS_LIMIT_CAP: 16777216,                              // EIP-7825 (Fusaka): no single tx may use more than 2^24 gas
  BLOCK_GAS_LIMIT: 60000000,                               // EIP-7935 (Fusaka) default block gas limit
};
// Gas a transaction pays before any code runs → {base, calldata, create, initcode, accessList, authorizations, total,
// zeroBytes, nonzeroBytes, tokens, floor, minGasLimit}. to === null means contract creation.
export function intrinsicGas({ data = "0x", to, accessList = [], authorizationList = [] } = {}) {
  const b = bytesOf(data), creation = to === null || to === "";
  let zero = 0;
  for (const x of b) if (x === 0) zero++;
  const nonzero = b.length - zero, tokens = zero + 4 * nonzero;                   // EIP-7623 "tokens in calldata"
  const calldata = GAS.TX_DATA_ZERO * zero + GAS.TX_DATA_NONZERO * nonzero;       // EIP-2028
  const create = creation ? GAS.CREATE : 0, initcode = creation ? GAS.INITCODE_WORD * Math.ceil(b.length / 32) : 0; // EIP-3860
  const al = accessList.reduce((s, x) => s + GAS.ACCESS_LIST_ADDRESS + GAS.ACCESS_LIST_STORAGE_KEY * (x.storageKeys || []).length, 0); // EIP-2930
  const authorizations = GAS.PER_AUTH * authorizationList.length;                // EIP-7702
  const total = GAS.TX + calldata + create + initcode + al + authorizations;
  const floor = GAS.TX + GAS.FLOOR_PER_TOKEN * tokens;                           // EIP-7623
  return { base: GAS.TX, calldata, create, initcode, accessList: al, authorizations, total, zeroBytes: zero, nonzeroBytes: nonzero, tokens, floor, minGasLimit: Math.max(total, floor) };
}
// EIP-3529 + EIP-7623: gas actually charged = max(intrinsic + execution − min(refund, that/5), calldata floor)
export function txGasUsed({ intrinsic, executionGas = 0, refund = 0, floor } = {}) {
  const I = typeof intrinsic === "object" ? intrinsic : { total: Number(intrinsic || 0), floor: Number(floor || 0) };
  const standard = I.total + Number(executionGas), refundApplied = Math.min(Number(refund), Math.floor(standard / GAS.MAX_REFUND_QUOTIENT));
  const afterRefund = standard - refundApplied, fl = floor != null ? Number(floor) : I.floor || 0;
  return { standard, refundApplied, afterRefund, floor: fl, gasUsed: Math.max(afterRefund, fl), floorApplied: fl > afterRefund };
}
// EIP-1559 constants: the base fee moves at most 1/8 per block; the target is half the gas limit
export const EIP1559 = { BASE_FEE_MAX_CHANGE_DENOMINATOR: 8n, ELASTICITY_MULTIPLIER: 2n };
// EIP-1559 exact integer rule (wei, BigInt): +max(1, fee·Δ/target/8) above target, −fee·Δ/target/8 below
export function nextBaseFee(parentBaseFee, parentGasUsed, parentGasTarget) {
  const fee = BigInt(parentBaseFee), used = BigInt(parentGasUsed), target = BigInt(parentGasTarget), D = EIP1559.BASE_FEE_MAX_CHANGE_DENOMINATOR;
  if (used === target) return fee;
  if (used > target) { const d = (fee * (used - target)) / target / D; return fee + (d > 1n ? d : 1n); }
  return fee - (fee * (target - used)) / target / D;
}
// chart helper: base fee after each block with gasUsed = fraction × gasLimit → [start, b1, b2, …] (BigInt wei)
export function baseFeeSeries(start, usedFractions, gasLimit = BigInt(GAS.BLOCK_GAS_LIMIT)) {
  const L = BigInt(gasLimit), target = L / EIP1559.ELASTICITY_MULTIPLIER, out = [BigInt(start)];
  for (const f of usedFractions) out.push(nextBaseFee(out[out.length - 1], BigInt(Math.round(Number(f) * Number(L))), target));
  return out;
}
// EIP-1559 price per gas → {price, tip, burnedPerGas, valid}. Legacy txs: pass gasPrice instead of the max fees.
export function effectiveGasPrice({ baseFee, maxFeePerGas, maxPriorityFeePerGas = 0n, gasPrice } = {}) {
  const b = BigInt(baseFee), max = BigInt(gasPrice ?? maxFeePerGas), prio = gasPrice != null ? max : BigInt(maxPriorityFeePerGas);
  const valid = max >= b && (gasPrice != null || max >= prio);
  let tip = max - b < prio ? max - b : prio;
  if (tip < 0n) tip = 0n;
  return { price: b + tip, tip, burnedPerGas: b, valid };
}
// what a tx costs in wei → {price, tip, burned, tipTotal, executionFee, blobGas, blobFee, total}. Blob fees are burned too.
export function txCostWei(gasUsed, { baseFee, maxFeePerGas, maxPriorityFeePerGas, gasPrice, blobs = 0, blobBaseFee = 0n } = {}) {
  const p = effectiveGasPrice({ baseFee, maxFeePerGas, maxPriorityFeePerGas, gasPrice }), g = BigInt(gasUsed);
  const blobGas = BigInt(blobs) * GAS_PER_BLOB, blobFee = blobGas * BigInt(blobBaseFee);
  return { price: p.price, tip: p.tip, burned: g * p.burnedPerGas + blobFee, tipTotal: g * p.tip, executionFee: g * p.price, blobGas, blobFee, total: g * p.price + blobFee };
}

/* ---------- EIP-4844 blobs ---------- */
export const GAS_PER_BLOB = 131072n;           // 2^17 blob gas per blob (EIP-4844)
export const BLOB_BASE_COST = 8192n;           // 2^13, EIP-7918 (Fusaka) reserve price factor
// Blob parameter schedule on mainnet. Cancun: EIP-4844; Prague: EIP-7691; Osaka keeps Prague's values; BPO1/BPO2: EIP-7892
// blob-parameter-only forks (values from go-ethereum params/config.go and the Ethereum Foundation Fusaka announcement).
export const BLOB_PARAMS = {
  cancun: { target: 3, max: 6, updateFraction: 3338477n, since: "2024-03-13" },
  prague: { target: 6, max: 9, updateFraction: 5007716n, since: "2025-05-07" },
  osaka: { target: 6, max: 9, updateFraction: 5007716n, since: "2025-12-03" },
  bpo1: { target: 10, max: 15, updateFraction: 8346193n, since: "2025-12-09" },
  bpo2: { target: 14, max: 21, updateFraction: 11684671n, since: "2026-01-07" },
};
export const BLOB_PARAMS_CURRENT = "bpo2"; // key of the schedule entry live on mainnet in Sept 2026
// EIP-4844's integer approximation of factor · e^(numerator/denominator) — the exact spec loop
export function fakeExponential(factor, numerator, denominator) {
  const f = BigInt(factor), n = BigInt(numerator), d = BigInt(denominator);
  let i = 1n, output = 0n, acc = f * d;
  while (acc > 0n) { output += acc; acc = (acc * n) / (d * i); i++; }
  return output / d;
}
// blob base fee in wei per blob gas (minimum 1 wei)
export const blobBaseFee = (excessBlobGas, updateFraction = BLOB_PARAMS[BLOB_PARAMS_CURRENT].updateFraction) => fakeExponential(1n, BigInt(excessBlobGas), BigInt(updateFraction));
// Cancun/Prague rule: excess grows by what a block used above target, never below 0
export function nextExcessBlobGas(parentExcess, blobsUsed, targetBlobs) {
  const x = BigInt(parentExcess) + BigInt(blobsUsed) * GAS_PER_BLOB, t = BigInt(targetBlobs) * GAS_PER_BLOB;
  return x < t ? 0n : x - t;
}
// Osaka rule (EIP-7918): while blobs cost less than BLOB_BASE_COST × execution base fee, the excess only rises (by used·(max−target)/max)
export function nextExcessBlobGasOsaka({ parentExcess, blobsUsed, parentBaseFee, params = BLOB_PARAMS[BLOB_PARAMS_CURRENT] }) {
  const ex = BigInt(parentExcess), used = BigInt(blobsUsed) * GAS_PER_BLOB, T = BigInt(params.target), M = BigInt(params.max);
  if (ex + used < T * GAS_PER_BLOB) return 0n;
  if (BLOB_BASE_COST * BigInt(parentBaseFee) > GAS_PER_BLOB * blobBaseFee(ex, params.updateFraction)) return ex + (used * (M - T)) / M;
  return ex + used - T * GAS_PER_BLOB;
}
// chart helper: blobs per block → [{block, blobs, excess, fee}] (fee = blob base fee in wei); with baseFee, applies EIP-7918
export function blobFeeSeries(blobCounts, { params = BLOB_PARAMS[BLOB_PARAMS_CURRENT], startExcess = 0n, baseFee = null } = {}) {
  let ex = BigInt(startExcess);
  const out = [{ block: 0, blobs: 0, excess: ex, fee: blobBaseFee(ex, params.updateFraction) }];
  blobCounts.forEach((n, i) => {
    ex = baseFee == null ? nextExcessBlobGas(ex, n, params.target) : nextExcessBlobGasOsaka({ parentExcess: ex, blobsUsed: n, parentBaseFee: baseFee, params });
    out.push({ block: i + 1, blobs: n, excess: ex, fee: blobBaseFee(ex, params.updateFraction) });
  });
  return out;
}

/* ============================== D. Solidity storage layout ============================== */
const valueBytes = (t) => {
  if (t === "bool" || t === "enum") return 1;
  if (t === "address" || t === "address payable") return 20;
  let m = /^u?int(\d*)$/.exec(t);
  if (m) return (m[1] ? +m[1] : 256) / 8;
  m = /^bytes(\d+)$/.exec(t);
  return m ? +m[1] : 0;
};
function typeInfo(v) { // → {kind, bytes (value types) | slots}
  const t = String(v.type).trim();
  if (t === "struct") return { kind: "struct", slots: layoutVars(v.members || [], 0).slots };
  if (/^mapping\s*\(/.test(t)) return { kind: "mapping", slots: 1 };
  if (t === "string" || t === "bytes") return { kind: "bytes", slots: 1 };
  const m = /^(.*)\[(\d*)\]$/.exec(t);
  if (m) {
    if (m[2] === "") return { kind: "dynamicArray", slots: 1 };
    const k = +m[2], el = typeInfo({ type: m[1] });
    if (el.kind !== "value") return { kind: "staticArray", slots: k * el.slots };
    const per = Math.floor(32 / el.bytes);
    return { kind: "staticArray", slots: Math.ceil(k / per), perSlot: per, elementBytes: el.bytes };
  }
  const b = valueBytes(t);
  if (!b) throw new Error("storageLayout: unknown type " + t);
  return { kind: "value", bytes: b };
}
function layoutVars(vars, base) {
  let slot = 0, off = 0;
  const items = [];
  for (const v of vars) {
    const info = typeInfo(v);
    if (info.kind === "value") { // pack right-to-left; start a new slot if it does not fit
      if (off + info.bytes > 32) { slot++; off = 0; }
      items.push({ name: v.name, type: v.type, slot: base + slot, offset: off, size: info.bytes, kind: "value" });
      off += info.bytes;
    } else { // structs, arrays, mappings, strings: always a fresh slot, and the next variable starts a fresh slot too
      if (off > 0) { slot++; off = 0; }
      const it = { name: v.name, type: v.type, slot: base + slot, offset: 0, size: info.slots * 32, slots: info.slots, kind: info.kind };
      if (info.perSlot) Object.assign(it, { perSlot: info.perSlot, elementBytes: info.elementBytes });
      if (info.kind === "struct") it.members = layoutVars(v.members || [], base + slot).items;
      items.push(it);
      slot += info.slots;
    }
  }
  return { items, slots: slot + (off > 0 ? 1 : 0) };
}
// [{name, type}] in declaration order → [{name, type, slot, offset (bytes from the right), size (bytes), kind, slots?, members?}]
export const storageLayout = (vars) => layoutVars(vars, 0).items;
// number of slots a list of state variables occupies
export const storageSlotsUsed = (vars) => layoutVars(vars, 0).slots;
// read a packed value out of a 32-byte slot word (offset in bytes from the right, as in storageLayout) → BigInt
export const readPacked = (word, offset, size) => (fromWord(word) >> BigInt(8 * offset)) & ((1n << BigInt(8 * size)) - 1n);
// write a packed value into a slot word, leaving the other bytes alone → new 32-byte hex word
export function writePacked(word, offset, size, value) {
  const sh = BigInt(8 * offset), m = ((1n << BigInt(8 * size)) - 1n) << sh;
  return toWord((fromWord(word) & (MASK ^ m)) | ((BigInt(value) << sh) & m));
}

/* ============================== E. Teaching contracts, written by hand ============================== */
const sel4 = (sig) => "0x" + selector(sig);
const strWord = (s) => "0x" + hex(utf8(s)).padEnd(64, "0");
// revert with Error(msg) (msg ≤ 32 bytes): memory = 08c379a0 ‖ offset 0x20 ‖ length ‖ text → REVERT(0, 100)
const revertAsm = (msg) => `
  PUSH4 0x08c379a0 PUSH1 224 SHL PUSH0 MSTORE   ; Error(string) selector in bytes 0–3
  PUSH1 0x20 PUSH1 4 MSTORE                     ; where the string starts (after the selector)
  PUSH1 ${utf8(msg).length} PUSH1 36 MSTORE     ; its length
  PUSH32 ${strWord(msg)} PUSH1 68 MSTORE        ; the text itself
  PUSH1 100 PUSH0 REVERT`;
const ret32 = "PUSH0 MSTORE PUSH1 32 PUSH0 RETURN ; return the top of the stack as one 32-byte word";
// PROGRAMS[id] → {asm, code, en, zh, calldata?, storage?, caller?}. Each runs with runEVM({code, calldata, storage, caller}).
export const PROGRAMS = {
  add: {
    en: "2 + 3, returned as a 32-byte word", zh: "计算 2 + 3，并以 32 字节返回",
    asm: `PUSH1 2 PUSH1 3 ADD   ; stack: 5\n${ret32}`,
  },
  store42: {
    en: "store 42 in slot 0, then read it back", zh: "把 42 存进槽 0，再读出来",
    asm: `PUSH1 42 PUSH0 SSTORE   ; slot 0 = 42 (cold, empty slot: 22,100 gas)
PUSH0 SLOAD               ; read it back (now warm: 100 gas)
${ret32}`,
  },
  loopSum: {
    en: "sum 1 + 2 + … + n with a JUMPI loop (n = first calldata word)", zh: "用 JUMPI 循环计算 1 + 2 + … + n（n 取自 calldata 第一个字）",
    calldata: toWord(10),
    asm: `PUSH0 PUSH0 CALLDATALOAD      ; stack: sum=0, n
loop:
JUMPDEST
DUP1 ISZERO PUSH2 @done JUMPI  ; n == 0 → done
DUP1 SWAP2 ADD SWAP1           ; sum += n
PUSH1 1 SWAP1 SUB              ; n -= 1
PUSH2 @loop JUMP
done:
JUMPDEST POP                   ; drop n, keep sum
${ret32}`,
  },
  counter: {
    en: "a real function dispatcher: increment() and count(), state in slot 0, unknown selectors revert", zh: "真正的函数分发器：increment() 和 count()，状态在槽 0，未知选择器回滚",
    calldata: sel4("increment()"),
    asm: `PUSH0 CALLDATALOAD PUSH1 0xe0 SHR          ; selector = first 4 bytes of calldata
DUP1 PUSH4 ${sel4("increment()")} EQ PUSH2 @inc JUMPI  ; increment()
DUP1 PUSH4 ${sel4("count()")} EQ PUSH2 @get JUMPI      ; count()
PUSH0 PUSH0 REVERT                          ; unknown function
inc:
JUMPDEST PUSH0 SLOAD PUSH1 1 ADD PUSH0 SSTORE STOP
get:
JUMPDEST PUSH0 SLOAD
${ret32}`,
  },
  miniToken: {
    en: "a tiny ERC-20: balanceOf(address) and transfer(address,uint256), balances in mapping slot 0, a real Transfer event",
    zh: "迷你 ERC-20：balanceOf(address) 与 transfer(address,uint256)，余额在映射槽 0，发出真正的 Transfer 事件",
    asm: `PUSH0 CALLDATALOAD PUSH1 0xe0 SHR
DUP1 PUSH4 ${sel4("balanceOf(address)")} EQ PUSH2 @balanceOf JUMPI
DUP1 PUSH4 ${sel4("transfer(address,uint256)")} EQ PUSH2 @transfer JUMPI
PUSH0 PUSH0 REVERT
balanceOf:
JUMPDEST PUSH1 4 CALLDATALOAD PUSH0 MSTORE     ; memory[0..32] = account
PUSH0 PUSH1 32 MSTORE                          ; memory[32..64] = 0 (the mapping's slot)
PUSH1 64 PUSH0 KECCAK256 SLOAD                 ; balances[account]
${ret32}
transfer:
JUMPDEST CALLER PUSH0 MSTORE PUSH0 PUSH1 32 MSTORE
PUSH1 64 PUSH0 KECCAK256                       ; stack: fromSlot
DUP1 SLOAD PUSH1 36 CALLDATALOAD               ; fromSlot, fromBal, amount
DUP1 DUP3 LT PUSH2 @poor JUMPI                 ; fromBal < amount → revert
DUP1 DUP3 SUB DUP4 SSTORE                      ; balances[from] = fromBal − amount
PUSH1 4 CALLDATALOAD DUP1 PUSH0 MSTORE         ; …, amount, to   (memory[0] = to)
PUSH1 64 PUSH0 KECCAK256                       ; toSlot
DUP1 SLOAD DUP4 ADD SWAP1 SSTORE               ; balances[to] += amount
DUP2 PUSH0 MSTORE                              ; event data = amount
CALLER PUSH32 ${"0x" + hex(keccak256(utf8("Transfer(address,address,uint256)")))} PUSH1 32 PUSH0 LOG3
PUSH1 1 ${ret32}
poor:
JUMPDEST ${revertAsm("insufficient balance")}`,
  },
  revertDemo: {
    en: "only the owner (address in slot 0) may store a number in slot 1; anyone else gets Error(\"not owner\")",
    zh: "只有 owner（槽 0 里的地址）能把数字存进槽 1；其他人收到 Error(\"not owner\")",
    asm: `PUSH0 SLOAD CALLER EQ PUSH2 @ok JUMPI   ; caller == owner?
${revertAsm("not owner")}
ok:
JUMPDEST PUSH0 CALLDATALOAD PUSH1 1 SSTORE STOP`,
  },
};
for (const p of Object.values(PROGRAMS)) p.code = assemble(p.asm);
const balSlot = (a) => "0x" + hex(keccak256(concat(bigToBytes(BigInt(a)), bigToBytes(0n)))); // = mappingSlot(a, 0) in _eth.js
Object.assign(PROGRAMS.miniToken, { caller: REMI, calldata: encodeCall("transfer(address,uint256)", [SAM, 250n]), storage: { [balSlot(REMI)]: 1000n } });
Object.assign(PROGRAMS.revertDemo, { caller: REMI, calldata: toWord(7), storage: { 0: BigInt(REMI) } });

/* ============================== F. Token models (OpenZeppelin v5 semantics, plain JS) ============================== */
const MAX_UINT = MASK;
const isZero = (a) => /^0x0{40}$/i.test(String(a));
const u256 = (x) => { const v = BigInt(x); if (v < 0n || v > MASK) throw new RangeError(`${x} is not a uint256`); return v; };
// OpenZeppelin v5 custom errors used by TokenSim / NFTSim (pass to revertReasonOf to decode them)
export const OZ_ERRORS = [
  "ERC20InsufficientBalance(address,uint256,uint256)", "ERC20InvalidSender(address)", "ERC20InvalidReceiver(address)",
  "ERC20InsufficientAllowance(address,uint256,uint256)", "ERC20InvalidApprover(address)", "ERC20InvalidSpender(address)",
  "OwnableUnauthorizedAccount(address)", "OwnableInvalidOwner(address)", "ERC721InvalidOwner(address)", "ERC721NonexistentToken(uint256)",
  "ERC721IncorrectOwner(address,uint256,address)", "ERC721InvalidSender(address)", "ERC721InvalidReceiver(address)",
  "ERC721InsufficientApproval(address,uint256)", "ERC721InvalidApprover(address)", "ERC721InvalidOperator(address)",
];
const ERR_SIG = Object.fromEntries(OZ_ERRORS.map((s) => [s.slice(0, s.indexOf("(")), s]));
// throw an Error whose .name is the custom error, .message "Name(arg, …)", plus .args, .signature, .selector and .data (revert bytes)
function fail(name, ...args) {
  const e = new Error(`${name}(${args.map(String).join(", ")})`), sig = ERR_SIG[name];
  Object.assign(e, { name, args, signature: sig, selector: sel4(sig) });
  try { e.data = encodeCall(sig, args); } catch { e.data = null; }
  throw e;
}
class Sim { // shared: events, atomic calls (a failed call changes nothing), snapshots
  _emit(name, args) { this.events.push({ name, args }); }
  _atomic(fn) { const s = this._copy(), n = this.events.length; try { return fn(); } catch (err) { this._s = s; this.events.length = n; throw err; } }
  snapshot() { const s = { state: this._copy(), events: this.events.length, owner: this.owner }; this._snaps.push(s); return s; }
  restore(s = this._snaps.pop()) { if (!s) throw new Error("no snapshot to restore"); this._s = this._copyOf(s.state); this.events.length = s.events; this.owner = s.owner; return this; }
  _copy() { return this._copyOf(this._s); }
  _copyOf(s) { return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v instanceof Map ? new Map(v) : v instanceof Set ? new Set(v) : v])); }
}
// ERC-20 with Ownable minting. Every call takes the acting address explicitly (there is no msg.sender in plain JS).
export class TokenSim extends Sim {
  constructor({ name = "Token", symbol = "TKN", decimals = 18, owner, initialSupply = 0n } = {}) {
    super();
    if (!owner || isZero(owner)) fail("OwnableInvalidOwner", ZERO_ADDRESS);
    Object.assign(this, { name, symbol, decimals, owner, events: [], _snaps: [], _s: { bal: new Map(), allow: new Map(), supply: 0n } });
    this._emit("OwnershipTransferred", { previousOwner: ZERO_ADDRESS, newOwner: owner });
    if (u256(initialSupply) > 0n) this._update(ZERO_ADDRESS, owner, u256(initialSupply));
  }
  get totalSupply() { return this._s.supply; } // total tokens in existence (base units)
  balanceOf(a) { return this._s.bal.get(lc(a)) ?? 0n; }
  allowance(owner, spender) { return this._s.allow.get(lc(owner) + ">" + lc(spender)) ?? 0n; }
  transfer(from, to, amount) { return this._atomic(() => { this._transfer(from, to, u256(amount)); return true; }); }
  approve(owner, spender, amount) { return this._atomic(() => { this._approve(owner, spender, u256(amount), true); return true; }); }
  transferFrom(spender, from, to, amount) { return this._atomic(() => { const v = u256(amount); this._spendAllowance(from, spender, v); this._transfer(from, to, v); return true; }); }
  mint(to, amount, caller) {
    return this._atomic(() => {
      if (lc(caller) !== lc(this.owner)) fail("OwnableUnauthorizedAccount", caller);
      if (isZero(to)) fail("ERC20InvalidReceiver", ZERO_ADDRESS);
      this._update(ZERO_ADDRESS, to, u256(amount));
    });
  }
  burn(from, amount) { return this._atomic(() => { if (isZero(from)) fail("ERC20InvalidSender", ZERO_ADDRESS); this._update(from, ZERO_ADDRESS, u256(amount)); }); }
  _transfer(from, to, v) { if (isZero(from)) fail("ERC20InvalidSender", ZERO_ADDRESS); if (isZero(to)) fail("ERC20InvalidReceiver", ZERO_ADDRESS); this._update(from, to, v); }
  _update(from, to, v) { // OpenZeppelin v5's single path for mint (from = 0), burn (to = 0) and transfer
    if (isZero(from)) this._s.supply += v;
    else { const b = this.balanceOf(from); if (b < v) fail("ERC20InsufficientBalance", from, b, v); this._s.bal.set(lc(from), b - v); }
    if (isZero(to)) this._s.supply -= v;
    else this._s.bal.set(lc(to), this.balanceOf(to) + v);
    this._emit("Transfer", { from, to, value: v });
  }
  _approve(owner, spender, v, emit) {
    if (isZero(owner)) fail("ERC20InvalidApprover", ZERO_ADDRESS);
    if (isZero(spender)) fail("ERC20InvalidSpender", ZERO_ADDRESS);
    this._s.allow.set(lc(owner) + ">" + lc(spender), v);
    if (emit) this._emit("Approval", { owner, spender, value: v });
  }
  _spendAllowance(owner, spender, v) { // an allowance of type(uint256).max is "infinite" and never decreases
    const cur = this.allowance(owner, spender);
    if (cur === MAX_UINT) return;
    if (cur < v) fail("ERC20InsufficientAllowance", spender, cur, v);
    this._approve(owner, spender, cur - v, false);
  }
}
// ERC-721. tokenURI(id) = baseURI + id. Minting is open (no owner check) to keep demos short.
export class NFTSim extends Sim {
  constructor({ name = "NFT", symbol = "NFT", baseURI = "" } = {}) {
    super();
    Object.assign(this, { name, symbol, baseURI, events: [], _snaps: [], _s: { owners: new Map(), bal: new Map(), approved: new Map(), operators: new Set() } });
  }
  _owner(id) { return this._s.owners.get(BigInt(id).toString()) ?? ZERO_ADDRESS; }
  ownerOf(id) { const o = this._owner(id); if (isZero(o)) fail("ERC721NonexistentToken", BigInt(id)); return o; }
  balanceOf(owner) { if (isZero(owner)) fail("ERC721InvalidOwner", ZERO_ADDRESS); return this._s.bal.get(lc(owner)) ?? 0n; }
  getApproved(id) { this.ownerOf(id); return this._s.approved.get(BigInt(id).toString()) ?? ZERO_ADDRESS; }
  isApprovedForAll(owner, operator) { return this._s.operators.has(lc(owner) + ">" + lc(operator)); }
  get totalSupply() { return BigInt(this._s.owners.size); } // tokens currently in existence
  mint(to, id) { return this._atomic(() => { if (isZero(to)) fail("ERC721InvalidReceiver", ZERO_ADDRESS); if (!isZero(this._update(to, id, ZERO_ADDRESS))) fail("ERC721InvalidSender", ZERO_ADDRESS); }); }
  burn(caller, id) { return this._atomic(() => { if (isZero(this._update(ZERO_ADDRESS, id, caller))) fail("ERC721NonexistentToken", BigInt(id)); }); }
  approve(caller, to, id) {
    return this._atomic(() => {
      const owner = this.ownerOf(id);
      if (lc(caller) !== lc(owner) && !this.isApprovedForAll(owner, caller)) fail("ERC721InvalidApprover", caller);
      this._s.approved.set(BigInt(id).toString(), to);
      this._emit("Approval", { owner, approved: to, tokenId: BigInt(id) });
    });
  }
  setApprovalForAll(owner, operator, approved) {
    return this._atomic(() => {
      if (isZero(operator)) fail("ERC721InvalidOperator", operator);
      const k = lc(owner) + ">" + lc(operator);
      if (approved) this._s.operators.add(k); else this._s.operators.delete(k);
      this._emit("ApprovalForAll", { owner, operator, approved: !!approved });
    });
  }
  transferFrom(caller, from, to, id) {
    return this._atomic(() => {
      if (isZero(to)) fail("ERC721InvalidReceiver", ZERO_ADDRESS);
      const prev = this._update(to, id, caller);
      if (lc(prev) !== lc(from)) fail("ERC721IncorrectOwner", from, BigInt(id), prev);
    });
  }
  tokenURI(id) { this.ownerOf(id); return this.baseURI ? this.baseURI + BigInt(id).toString() : ""; }
  _authorized(owner, spender, id) {
    return !isZero(spender) && (lc(owner) === lc(spender) || this.isApprovedForAll(owner, spender) || lc(this._s.approved.get(BigInt(id).toString()) ?? ZERO_ADDRESS) === lc(spender));
  }
  _update(to, id, auth) { // OpenZeppelin v5 ERC721._update: check auth, clear the approval, move the token, emit Transfer
    const k = BigInt(id).toString(), from = this._owner(id);
    if (!isZero(auth) && !this._authorized(from, auth, id)) { if (isZero(from)) fail("ERC721NonexistentToken", BigInt(id)); fail("ERC721InsufficientApproval", auth, BigInt(id)); }
    if (!isZero(from)) { this._s.approved.delete(k); this._s.bal.set(lc(from), this.balanceOf(from) - 1n); }
    if (!isZero(to)) { this._s.bal.set(lc(to), (this._s.bal.get(lc(to)) ?? 0n) + 1n); this._s.owners.set(k, to); } else this._s.owners.delete(k);
    this._emit("Transfer", { from, to, tokenId: BigInt(id) });
    return from;
  }
}
