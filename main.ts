import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((entry) => entry.endsWith('.in'));
const buf = readFileSync(`${inDir}/${name}`);
const n = buf.length;

let out = Buffer.allocUnsafe(Math.max(65536, n));
let o = 0;

function emit(first, second, valid) {
  if (o + 16 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  out[o++] = first;
  out[o++] = second;
  out[o++] = 32;
  if (valid) {
    out[o++] = 86;
    out[o++] = 65;
    out[o++] = 76;
    out[o++] = 73;
    out[o++] = 68;
  } else {
    out[o++] = 73;
    out[o++] = 78;
    out[o++] = 86;
    out[o++] = 65;
    out[o++] = 76;
    out[o++] = 73;
    out[o++] = 68;
  }
  out[o++] = 10;
}

let pos = 0;
let c0 = 88;
let c1 = 88;
let d2 = 0;
let d3 = 0;
let rem = 0;

for (let i = 0; i < n; i++) {
  let b = buf[i];
  if (b === 10) {
    if (pos < 2) {
      emit(88, 88, false);
    } else if (pos < 15) {
      emit(c0, c1, false);
    } else {
      let r = rem % 97;
      r = r * 100 + c0 - 55;
      r = r * 100 + c1 - 55;
      r = r * 10 + d2;
      r = r * 10 + d3;
      emit(c0, c1, r % 97 === 1);
    }
    pos = 0;
    rem = 0;
  } else if (b !== 32) {
    if (b > 96) b -= 32;
    if (pos >= 4) {
      pos++;
      if (pos > 34) {
        emit(c0, c1, false);
        i = buf.indexOf(10, i);
        if (i < 0) break;
        pos = 0;
        rem = 0;
      } else if (((b - 48) >>> 0) < 10) {
        rem = rem * 10 + b - 48;
        if (rem >= 1000000) rem %= 97;
      } else if (((b - 65) >>> 0) < 26) {
        rem = rem * 100 + b - 55;
        if (rem >= 1000000) rem %= 97;
      } else {
        emit(c0, c1, false);
        i = buf.indexOf(10, i);
        if (i < 0) break;
        pos = 0;
        rem = 0;
      }
    } else if (pos < 2) {
      if (b < 65 || b > 90) {
        emit(88, 88, false);
        i = buf.indexOf(10, i);
        if (i < 0) break;
        pos = 0;
        rem = 0;
      } else {
        if (pos === 0) c0 = b;
        else c1 = b;
        pos++;
      }
    } else if (b >= 48 && b <= 57) {
      if (pos === 2) d2 = b - 48;
      else d3 = b - 48;
      pos++;
    } else {
      emit(c0, c1, false);
      i = buf.indexOf(10, i);
      if (i < 0) break;
      pos = 0;
      rem = 0;
    }
  }
}

try {
  writeFileSync(`${outDir}/${name.slice(0, -3)}.out`, out.subarray(0, o));
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/${name.slice(0, -3)}.out`, out.subarray(0, o));
}
