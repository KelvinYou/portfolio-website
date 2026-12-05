// Copies the public job-market aggregates from the personal-os repo into
// src/data/job-market/. Only aggregates (skill counts) cross over — never the
// raw postings. Run from the portfolio root after personal-os refreshes them:
//   node scripts/sync-job-market.mjs [path-to-personal-os]
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const source = path.resolve(process.argv[2] ?? "../..", "market/jobs");
const target = path.resolve("src/data/job-market");
mkdirSync(target, { recursive: true });
for (const [from, to] of [
  ["trends.json", "trends.json"],
  ["trends_by_role.json", "trends-by-role.json"],
]) {
  copyFileSync(path.join(source, from), path.join(target, to));
  console.log(`synced ${from} -> src/data/job-market/${to}`);
}
