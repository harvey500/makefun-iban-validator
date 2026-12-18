# Implementation notes

## Contract taken from the kit

The kit's RULES.txt overrides the brief on one point that matters: the
graded entry point is `main.ts` at the repository root, executed by
Node 22 as `node main.ts` (plain JavaScript is fine; type annotations
are stripped). Each graded run sees exactly one case file,
`/input/<id>.in`, and must write `/output/<id>.out`; stdin is closed
and stdout is ignored. The brief's `node main.mjs < sample.txt` check
is a local convenience only, so the program keeps a stdin/stdout
fallback for when no `/input` case exists, with file mode taking
precedence.

Per line: delete every space (U+0020 is the only whitespace in the
tests), upper-case the rest. If the first two characters are not both
ASCII letters the answer is `XX INVALID` — this covers empty lines,
space-only lines, digit- or punctuation-led lines, and lines starting
with a non-ASCII letter. Otherwise the answer carries those two
letters, and the line is `VALID` exactly when its length is 15..34,
its shape is two letters, two digits, then alphanumerics, and the
rearranged number (first four characters moved to the back, A–Z worth
10–35) is 1 modulo 97. No country table is consulted: `XX` can be a
valid prefix and check digits 00/01/99 can pass. Answers are compared
line by line; each line ends with LF.

## How the scan works

One pass over the input Buffer, byte by byte — no splitting into
strings, no regex, no BigInt.

- Two 256-entry tables precompute, for every possible byte, its
  checksum worth (digit face value, letter value 10–35 in either
  case, −1 for anything else) and the decimal shift that worth spans
  (×10 for a digit, ×100 for a letter).
- Body characters (position 4 onward) fold into a running remainder
  immediately: `rem = (rem * shift + worth) % 97`. The four head
  characters instead accumulate into `head`, the six decimal digits
  they expand to. Appending them at the end multiplies the body
  remainder by 10^6, and 10^6 mod 97 = 27, so the final test is
  `(rem * 27 + head) % 97 === 1`. A batched variant that reduced the
  modulo only every six characters was tried and measured no faster,
  so the per-step reduction stayed.
- Shape rules are enforced while scanning: letters at positions 0–1,
  digits at 2–3, alphanumerics after, and the 35th character dooms
  the line. The moment a line is doomed, the rest of it is skipped
  with `Buffer.indexOf` (a native scan) rather than byte by byte.
- Answers are written into a preallocated Buffer that doubles when
  full; a line's answer is at most 11 bytes, and the two verdict
  words are copied from ready-made byte strings.

Edge behaviour: spaces anywhere (leading, doubled, trailing) vanish;
lowercase country codes print in capitals; CRLF endings are tolerated
even though the tests use bare LF; a final LF starts no extra line,
while a blank line in the middle still earns its `XX INVALID`; tabs
and punctuation are invalid characters, since only spaces are
stripped; non-ASCII bytes fail the worth lookup and doom the line,
keeping the country letters only if two ASCII letters came first.

## Verification

- All three kit examples (brief sample, 32-line edge set, ~95k-line
  practice set) reproduce the reference outputs byte for byte, in
  both stdin mode and file mode (the latter via a path-rewritten copy
  in a scratch directory).
- 60,000 randomized lines — constructed valid IBANs across lengths
  15..34, single-character mutations, length-boundary truncations,
  junk with punctuation and non-ASCII letters, empty/space-only
  lines, lowercase and space-sprinkled variants — match a naive
  BigInt reference implementation of the brief with zero mismatches.
- Timing on this machine: the 95k-line practice input runs in roughly
  0.19 s per invocation including Node start-up and the `.ts`
  type-stripping overhead every entrant pays; the same code as
  `.mjs` is about 0.07 s quicker to start.
