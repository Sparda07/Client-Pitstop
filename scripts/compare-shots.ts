// Compares two screenshot folders pixel by pixel and writes diff images for anything that changed.
// Usage: npm run shots:compare -- <baselineDir> <newDir>
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [baseDir = ".baseline", newDir = ".shots/latest"] = process.argv.slice(2);
const diffDir = join(newDir, "diff");
mkdirSync(diffDir, { recursive: true });

let failed = 0;
for (const file of readdirSync(baseDir).filter((f) => f.endsWith(".png")).sort()) {
  const other = join(newDir, file);
  if (!existsSync(other)) {
    console.log(`MISSING  ${file}`);
    failed++;
    continue;
  }
  const a = PNG.sync.read(readFileSync(join(baseDir, file)));
  const b = PNG.sync.read(readFileSync(other));
  if (a.width !== b.width || a.height !== b.height) {
    console.log(`SIZE     ${file}  ${a.width}x${a.height} -> ${b.width}x${b.height}`);
    failed++;
    continue;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  const pct = (n / (a.width * a.height)) * 100;
  if (n > 0) writeFileSync(join(diffDir, file), PNG.sync.write(diff));
  const ok = pct < 0.05;
  if (!ok) failed++;
  console.log(`${ok ? "OK      " : "DIFF    "} ${file}  ${pct.toFixed(3)}%`);
}
console.log(failed ? `\n${failed} screenshot(s) differ` : "\nAll screenshots match");
process.exit(failed ? 1 : 0);
