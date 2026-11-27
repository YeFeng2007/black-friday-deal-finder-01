// Bargain Board — the hand-in program for black-friday-deal-finder-01.
//
// The site itself is plain static files in app/ (index.html, style.css and
// ES modules, no build step, nothing loaded over the network), and its
// screenshots sit in screenshots/. This program's only job is to place those
// files where the grader looks for them and write the dossier the judge
// reads, using the vendored make.fun library, which must stay untouched.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy one directory tree into another, file by file, so the output holds
// exactly the files the repository holds (no hidden files, no symlinks).
// Each entry records the source and the copy, so the caller can prove the
// copy is byte for byte the source.
function copyTree(sourceDir: string, targetDir: string): Array<{ from: string; to: string }> {
  mkdirSync(targetDir, { recursive: true });
  const copied: Array<{ from: string; to: string }> = [];
  for (const name of readdirSync(sourceDir)) {
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    const info = statSync(from);
    if (info.isDirectory()) {
      copied.push(...copyTree(from, to));
    } else if (info.isFile()) {
      writeFileSync(to, readFileSync(from));
      copied.push({ from, to });
    }
  }
  return copied;
}

function sha256Hex(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

mkdirSync(outputDir, { recursive: true });
const placed: Array<{ from: string; to: string }> = [];
placed.push(...copyTree(join(repoRoot, "app"), join(outputDir, "app")));
if (existsSync(join(repoRoot, "screenshots"))) {
  placed.push(...copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots")));
}

console.log(`copied ${placed.length} files to ${outputDir}`);

// Read every copy back and check its hash against the file it came from:
// a hand-in that silently dropped or mangled a file must fail loudly here,
// not in the grader.
const mismatched = placed.filter((pair) => sha256Hex(pair.from) !== sha256Hex(pair.to));
if (mismatched.length > 0) {
  throw new Error(`copy mismatch in ${mismatched.length} file(s): ${mismatched.map((pair) => pair.to).join(", ")}`);
}
console.log(`copy verified: ${placed.length} files match their sources`);

writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
console.log("dossier.json written");
