import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

// Fastest CSV Dedupe Sprint in Node
// The entry text is a short Node program (main.mjs) that deduplicates a CSV.
// See docs/candidates.md for the variant comparison and scoring.
const entry = String.raw`// One read, one pass, one write: fastest shape for whole-line dedupe.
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
`;

function validate(text: string): void {
  if (text.length < 1 || text.length > 1000) {
    throw new Error(`entry must be 1-1000 characters, got ${text.length}`);
  }
  if (text.trim() === "") {
    throw new Error("entry must not be only whitespace");
  }
}

validate(entry);

const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR || path.join(process.cwd(), "output");
mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, "entry.txt");
writeFileSync(outputPath, entry, "utf8");

console.log(entry);
console.log(`Wrote ${outputPath} (${entry.length} characters)`);
