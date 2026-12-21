// Good Girl-inspired kitchen perfumery recipe, written as a tiny program
// so the entry text is produced exactly the same way on every run.
import { mkdirSync, writeFileSync, chmodSync, readFileSync } from "node:fs";
import { join } from "node:path";

const lines = [
  "GOOD GIRL-INSPIRED, 50g bottle, oils 10g (20%). Use skin-safe fragrance oils only, never kitchen extracts. Weigh whole grams, tare to 0g before each layer.",
  "OPEN 3g: almond 2g, coffee 1g.",
  "HEART 4g: tuberose 2g, jasmine sambac 1g, cacao 1g.",
  "BASE 3g: vanilla 2g, tonka bean 1g.",
  "Check: 3+4+3=10g oils + 40g perfumer's alcohol = 50g. No scale? 1g is about 30 drops, 2g about 60.",
  "Steps: 1) Add base, heart, then open oils to a clean glass bottle. 2) Add alcohol, cap, shake 30 seconds. 3) Macerate 14 days in a dark cupboard; shake daily in week 1, then leave alone. 4) Rest 2 days; if cloudy, chill overnight and coffee-filter once. Label name and date.",
  "Smell: almond-coffee first, bright tuberose-jasmine heart, cacao over warm vanilla-tonka. Too sweet next batch? Swap 1g vanilla for 1g jasmine sambac; total stays 50g.",
  "Safety: patch-test inner elbow, wait 24 hours, stop if it itches or reddens. Keep from eyes, broken skin, children and flames; store upright, away from heat.",
];

const entry = lines.join("\n");
if (entry.length < 1 || entry.length > 1000) {
  throw new Error(`entry length ${entry.length} outside the 1-1000 gate`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || ".";
try { mkdirSync(outDir, { recursive: true }); } catch { /* grader dir already exists */ }
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");
try { chmodSync(outPath, 0o644); } catch { /* best effort on read-only mounts */ }
// Read the file back and prove the bytes on disk are the recipe above:
// a silent truncation or a stray trailing newline would change the entry
// the judges read, so fail loudly instead of shipping a drifted text.
const onDisk = readFileSync(outPath, "utf8");
if (onDisk !== entry) {
  const at = [...entry].findIndex((ch, i) => onDisk[i] !== ch);
  throw new Error(`read-back mismatch at character ${at}`);
}
if (entry !== entry.trim() || entry.includes("  ") || entry.includes("\t")) {
  throw new Error("entry has leading, trailing or doubled whitespace");
}
for (const note of ["almond", "coffee", "tuberose", "jasmine sambac", "cacao", "vanilla", "tonka bean"]) {
  if (!entry.toLowerCase().includes(note)) throw new Error(`missing note: ${note}`);
}
const grams = [...entry.matchAll(/(\d+)g/g)].map((m) => Number(m[1]));
if (!grams.includes(50) || !grams.includes(10) || !grams.includes(40)) {
  throw new Error("batch totals 50g / 10g oils / 40g alcohol not all present");
}
console.log(`wrote and verified ${entry.length} characters, ${lines.length} lines, ${grams.length} gram figures`);
