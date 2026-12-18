// Bulk IBAN validation for the make.fun speed bounty: one pass over the
// raw input bytes, ISO 13616 mod-97 check per line, no dependencies.
// A line counts as valid when, after deleting spaces and upper-casing,
// it is 15..34 chars, shaped LLDD followed by alphanumerics, and the
// number formed by moving the first four chars to the back (letters
// worth 10..35) leaves remainder 1 modulo 97. Each line answers
// "<CC> VALID" or "<CC> INVALID"; lines whose first two non-space
// characters are not both ASCII letters answer "XX INVALID".
// Graded runs read /input/<id>.in and write /output/<id>.out; with no
// such file present the program falls back to stdin -> stdout so the
// brief's sample can be tried locally.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

// Per-byte lookup: VALUE[b] is the mod-97 worth of byte b (digits keep
// their face value, letters map to 10..35 in either case, everything
// else is -1); SHIFT[b] is how many decimal places that worth spans,
// i.e. the multiplier applied to the running remainder before adding.
const VALUE = new Int8Array(256).fill(-1);
const SHIFT = new Uint8Array(256);
for (let d = 0; d <= 9; d++) {
  VALUE[48 + d] = d;
  SHIFT[48 + d] = 10;
}
for (let k = 0; k < 26; k++) {
  VALUE[65 + k] = VALUE[97 + k] = k + 10;
  SHIFT[65 + k] = SHIFT[97 + k] = 100;
}

// The two verdict words as ready-made byte strings, copied verbatim.
const YES = Buffer.from("VALID\n");
const NO = Buffer.from("INVALID\n");

function judge(buf) {
  const total = buf.length;
  // Answers are at most 11 bytes a line; start roomy and double on need.
  let answer = Buffer.allocUnsafe(Math.max(128, total >> 1));
  let used = 0;
  let at = 0;
  while (at < total) {
    if (used + 11 > answer.length) {
      const roomier = Buffer.allocUnsafe(answer.length * 2);
      answer.copy(roomier);
      answer = roomier;
    }
    // Scan one line. The four head characters are not folded into the
    // remainder as they arrive; they collect into `head` as the six
    // decimal digits they expand to, and join at the end, where
    // appending six digits means rem * 10^6 + head. Modulo 97 the
    // factor 10^6 is 27, so the verdict is (rem * 27 + head) % 97 == 1.
    let seen = 0; // non-space characters so far on this line
    let rem = 0; // running remainder of the body (from position 4 on)
    let head = 0;
    let doomed = false;
    let first = 88; // 'X' until a leading letter proves otherwise
    let second = 88;
    while (at < total) {
      const byte = buf[at++];
      if (byte === 10) break; // LF ends the line
      if (byte === 32) continue; // spaces never count
      if (byte === 13 && (at >= total || buf[at] === 10)) continue;
      const worth = VALUE[byte];
      if (seen >= 4) {
        if (worth < 0) { doomed = true; break; }
        // A batched reduction (modulo every six characters) measured
        // no faster than reducing each step, so keep the simple form:
        // rem stays under 97 and the arithmetic stays tiny.
        rem = (rem * SHIFT[byte] + worth) % 97;
      } else if (seen < 2) {
        if (worth < 10) { doomed = true; break; } // country must be letters
        if (seen === 0) first = byte & 223; else second = byte & 223;
        head = head * 100 + worth;
      } else {
        if (worth < 0 || worth > 9) { doomed = true; break; } // check digits
        head = head * 10 + worth;
      }
      seen++;
      if (seen > 34) { doomed = true; break; } // past the length ceiling
    }
    if (doomed) {
      // Verdict already known: jump to the next line with a native scan
      // instead of walking the remaining bytes one by one.
      const eol = buf.indexOf(10, at);
      at = eol < 0 ? total : eol + 1;
    }
    const passes = !doomed && seen >= 15 && (rem * 27 + head) % 97 === 1;
    if (seen < 2) { first = 88; second = 88; }
    answer[used++] = first;
    answer[used++] = second;
    answer[used++] = 32;
    const word = passes ? YES : NO;
    answer.set(word, used);
    used += word.length;
  }
  return answer.subarray(0, used);
}

let cases = [];
try {
  cases = readdirSync("/input").filter((name) => name.endsWith(".in")).sort();
} catch {
  cases = [];
}
if (cases.length > 0) {
  mkdirSync("/output", { recursive: true });
  for (const name of cases) {
    const data = readFileSync(`/input/${name}`);
    writeFileSync(`/output/${name.slice(0, -3)}.out`, judge(data));
  }
} else {
  process.stdout.write(judge(readFileSync(0)));
}
