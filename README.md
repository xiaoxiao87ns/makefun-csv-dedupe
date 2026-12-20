# Fastest CSV Dedupe Sprint in Node

[![make.fun bounty](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/xiaoxiao87ns/makefun-csv-dedupe/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/xiaoxiao87ns/makefun-csv-dedupe/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

An entry for the make.fun bounty "Fastest CSV Dedupe Sprint in Node": the
entry text (907 characters) is itself a short Node program, `main.mjs`,
that reads a CSV from `/input/<id>.in` and writes the deduplicated CSV to
`/output/<id>.out` — header printed once unchanged, exact duplicate data
rows removed keeping the first occurrence in original order, rows compared
as whole lines, a single trailing empty line ignored, and every output
line ending with a newline.

```js
// One read, one pass, one write: fastest shape for whole-line dedupe.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import path from "node:path";
const input = process.argv[2] ?? path.join("/input", readdirSync("/input").find((f) => f.endsWith(".in")));
const output = process.argv[3] ?? path.join("/output", path.basename(input).replace(/\.in$/, ".out"));
const lines = readFileSync(input, "utf8").split("\n");
if (lines.at(-1) === "") lines.pop(); // ignore a single trailing empty line
const seen = new Set(); // header is added first, so it prints exactly once
let out = "";
for (const line of lines) {
  const before = seen.size; // one Set lookup: size grows only when line is new
  seen.add(line);
  if (seen.size !== before) out += line + "\n"; // first occurrence, original order
}
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, out);
```

Why it is fast: one synchronous read, one `split`, a single pass with one
`Set` lookup per row (the `size`-growth check replaces the usual
`has` + `add` pair of hash lookups), string concatenation instead of an
intermediate array plus `join`, and one synchronous write. No
dependencies, no parsing of CSV fields — rows are compared as whole
lines, exactly as specified, so quoted commas need no special handling.
Optional `argv[2]` / `argv[3]` override the input and output paths for
local testing; with no arguments it discovers the `.in` file in `/input`.

Four program variants were scored against the judge criteria (correctness
of the dedupe logic, speed on large input, leanness, clarity) and the core
loop was benchmarked on a 300,000-row CSV before this one was picked; see
[docs/candidates.md](docs/candidates.md) for the scoring, the benchmark,
and the edge cases considered.

## Run

```sh
node main.ts
```

This writes the entry program to `output/entry.txt` (UTF-8, 907
characters), or to `$MAKEFUN_OUTPUT_DIR/entry.txt` when
`MAKEFUN_OUTPUT_DIR` is set. Node.js standard library only, no
dependencies. To run the entry program itself, save it as `main.mjs` and
run `node main.mjs` (reads `/input/<id>.in`, writes `/output/<id>.out`),
or pass explicit paths: `node main.mjs <input.csv> <output.csv>`.
