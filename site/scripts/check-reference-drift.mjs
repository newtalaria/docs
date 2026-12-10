#!/usr/bin/env node
/**
 * Compare the pinned public OpenAPI snapshot to docs.lock.yaml.
 * Intended for an Infra/box nightly job. Does not write files.
 *
 *   node site/scripts/check-reference-drift.mjs
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const lockPath = path.join(repo, "docs.lock.yaml");
const snapPath = path.join(repo, "_data/reference/openapi.json");

const lock = fs.readFileSync(lockPath, "utf8");
const pinned = (lock.match(/public_openapi:[\s\S]*?sha256:\s*([0-9a-f]+)/) || [])[1];
if (!pinned) {
  console.error("check-reference-drift: docs.lock.yaml is missing public_openapi.sha256");
  process.exit(2);
}
const snapBody = fs.readFileSync(snapPath);
const hash = crypto.createHash("sha256").update(snapBody).digest("hex");
const normalized = snapBody.toString().trimEnd();
const hashNormalized = crypto.createHash("sha256").update(normalized).digest("hex");
if (hashNormalized !== pinned && hash !== pinned) {
  console.error(`check-reference-drift: OpenAPI drifted (snapshot=${hash} pinned=${pinned})`);
  console.error(
    "Refresh _data/reference/openapi.json from api/openapi/v1.yaml, update docs.lock.yaml sha256, run npm run generate, and commit.",
  );
  process.exit(1);
}
console.log("check-reference-drift: OpenAPI snapshot matches docs.lock.yaml");
