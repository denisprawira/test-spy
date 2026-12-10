// Copies the root .env into each app's own env file: run `pnpm env:sync` (`pnpm dev` runs it too).
//   lines under "# [cms]" -> apps/cms/.env        (Strapi)
//   lines under "# [web]" -> apps/web/.env.local  (Next.js)
// Variables above the first section go to both. The copies are overwritten: edit the root .env.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const targets = { cms: "apps/cms/.env", web: "apps/web/.env.local" };

const source = path.join(root, ".env");
if (!existsSync(source)) {
  console.error("No .env in the project root. Create it from the example first:  cp .env.example .env");
  process.exit(1);
}

const lines = Object.fromEntries(Object.keys(targets).map((app) => [app, []]));
let section = null;
for (const line of readFileSync(source, "utf8").split(/\r?\n/)) {
  const header = line.match(/^#\s*\[(\w+)\]\s*$/);
  if (header) {
    section = header[1];
    if (!(section in targets)) {
      console.error(`.env: unknown section [${section}]. Use ${Object.keys(targets).map((s) => `[${s}]`).join(" or ")}.`);
      process.exit(1);
    }
  } else if (/^\s*[A-Za-z_]\w*\s*=/.test(line)) {
    for (const app of section ? [section] : Object.keys(targets)) lines[app].push(line);
  }
}

for (const [app, file] of Object.entries(targets)) {
  const content = `# Copied from the root .env by \`pnpm env:sync\`. Edit that file: this one is overwritten.\n${lines[app].join("\n")}\n`;
  const target = path.join(root, file);
  if (existsSync(target) && readFileSync(target, "utf8") === content) continue;
  // Write then rename, so an app starting at the same moment never reads a half-written file.
  writeFileSync(`${target}.tmp`, content, { mode: 0o600 });
  renameSync(`${target}.tmp`, target);
  console.log(`env: wrote ${file} (${lines[app].length} variables)`);
}
