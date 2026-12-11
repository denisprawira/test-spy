// Runs Strapi's own pnpm inside apps/cms: `pnpm cms <anything>`, e.g.
//   pnpm cms install            pnpm cms add <package>
//   pnpm cms develop            pnpm cms strapi <command>
// Strapi pins pnpm 12 ("packageManager" in apps/cms/package.json) for its lockfile and its
// minimum-release-age rule. The root uses pnpm 9, which can't switch to pnpm 12 by itself, and older
// corepack can't start pnpm 12, so this runs the pinned version through npx.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const cms = path.join(import.meta.dirname, "..", "apps", "cms");
const { packageManager } = JSON.parse(readFileSync(path.join(cms, "package.json"), "utf8"));

const { status, error } = spawnSync("npx", ["--yes", packageManager, ...process.argv.slice(2)], {
  cwd: cms,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (error) console.error(error.message);
process.exit(status ?? 1);
