#!/usr/bin/env node
/**
 * Pull each SDK repo's sdk-options.json (the SDK's own export, CFG-7) at the
 * commit pinned in docs.lock.yaml into _data/reference/sdk-options.json.
 * The SDK configuration tables are generated from that snapshot, so option
 * names, defaults and env vars are written once, in the SDK repo.
 *
 *   node scripts/sync-sdk-facts.mjs                       # from GitHub at the pinned SHAs
 *   node scripts/sync-sdk-facts.mjs --local js=../js,php=../php,dart=../dart
 *   node scripts/sync-sdk-facts.mjs --check               # fail if the snapshot differs from GitHub
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lock = fs.readFileSync(path.join(repo, "docs.lock.yaml"), "utf8");
const target = path.join(repo, "_data/reference/sdk-options.json");
const SOURCES = ["sdk_js", "sdk_php", "sdk_dart"];

function pin(id) {
  const m = new RegExp("\\n  " + id + ":\\n    repo: (\\S+)\\n    path: (\\S+)\\n    sha: (\\S+)").exec(lock);
  if (!m) throw new Error("docs.lock.yaml has no " + id + " entry (repo, path, sha)");
  return { repo: m[1], path: m[2], sha: m[3] };
}

const localIndex = process.argv.indexOf("--local");
const local = Object.fromEntries(
  (localIndex >= 0 ? process.argv[localIndex + 1] ?? "" : "")
    .split(",")
    .filter(Boolean)
    .map((pair) => pair.split("=")),
);

async function load(id) {
  const p = pin(id);
  const short = id.replace("sdk_", "");
  if (local[short]) {
    return { ...p, data: JSON.parse(fs.readFileSync(path.join(local[short], p.path), "utf8")) };
  }
  const url = "https://raw.githubusercontent.com/" + p.repo + "/" + p.sha + "/" + p.path;
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ": HTTP " + res.status);
  return { ...p, data: await res.json() };
}

const out = { schemaVersion: 1, generatedBy: "site/scripts/sync-sdk-facts.mjs", sources: {} };
for (const id of SOURCES) {
  const s = await load(id);
  out.sources[id] = { repo: s.repo, sha: s.sha, ...s.data };
}
const text = JSON.stringify(out, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const prev = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  if (prev !== text) {
    console.error("sync-sdk-facts: _data/reference/sdk-options.json differs from the pinned SDK exports; run npm run sync:sdk");
    process.exit(1);
  }
  console.log("sync-sdk-facts: snapshot matches the pinned SDK exports");
} else {
  fs.writeFileSync(target, text);
  console.log("sync-sdk-facts: wrote " + Object.keys(out.sources).join(", "));
}
