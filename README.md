# Bulk IBAN Checksum Validator — make.fun speed entry

[![competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/harvey500/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/harvey500/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

`main.ts` (plain JavaScript, run by Node 22 as `node main.ts`, standard
library only) validates one candidate IBAN per line. Spaces are deleted
and letters upper-cased; a line is valid when it is 15–34 characters,
matches `LLDD` followed by alphanumerics, and satisfies the ISO 13616
mod-97 checksum (first four characters moved to the end, letters worth
10–35, remainder 1). Every input line gets one answer line:
`<CC> VALID`, `<CC> INVALID`, or `XX INVALID` when the first two
non-space characters are not both ASCII letters.

## Running it

Graded mode: with `/input/<id>.in` present, answers land in
`/output/<id>.out`. Local mode: pipe lines through stdin and read the
answers on stdout, e.g. `node main.ts < sample.txt`.

Design and verification notes live in NOTES.md. MIT licensed; see LICENSE.
