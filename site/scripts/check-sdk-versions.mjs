#!/usr/bin/env node
// Flags Talaria SDK versions in site/content (and lib/home.md) that do not match the
// current published dev builds. Update CURRENT when a new dev build is published.
//   npm  @newtalaria/*      0.7.0-dev.0 (dev channel; `latest` stays 0.6.1)
//   pub  talaria 0.4.2, talaria_flutter 0.3.2, talaria_serverpod 0.3.4
//   Packagist talaria/*     dev-main
// Allowed exceptions: a line that talks about npm `latest` may name 0.6.1; Laravel's
// injected browser script default (0.6.0) and example pins like 0.7.0-dev.3 are fine.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CURRENT = {
  js: "0.7.0-dev.0",
  jsLatest: "0.6.1",
  talaria: "0.4.2",
  talaria_flutter: "0.3.2",
  talaria_serverpod: "0.3.4",
  phpStable: "3.1.1",
};

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, acc);
    else if (e.name.endsWith(".md")) acc.push(full);
  }
  return acc;
}
const files = [...walk(path.join(site, "content")), path.join(site, "lib/home.md")].filter((f) => fs.existsSync(f));
const findings = [];
const V = "\\^?(\\d+\\.\\d+\\.\\d+(?:-dev\\.\\d+)?)";

for (const file of files) {
  const rel = path.relative(site, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const at = (msg) => findings.push(`${rel}:${i + 1}  ${msg}`);
    // npm packages: `@newtalaria/x` ... version, or `@newtalaria/x@version`
    if (/@newtalaria\//.test(line)) {
      for (const m of line.matchAll(new RegExp("@newtalaria/[a-z-]+(?:/[a-z]+)?[@ `*]*" + V, "g"))) {
        const v = m[1];
        if (v === CURRENT.js) continue;
        if (/^0\.7\.0-dev\.\d+$/.test(v) && /pin|for example/i.test(line)) continue;
        if (v === CURRENT.jsLatest && /latest/i.test(line)) continue;
        if (v === "0.6.0" && /TALARIA_BROWSER_SDK_VERSION|default/i.test(line)) continue;
        at(`@newtalaria version ${v} is not the current dev build ${CURRENT.js}`);
      }
      // "Current release **0.6.1**" on the JS hub
      const cur = line.match(new RegExp("Current release \\*\\*" + V));
      if (cur && cur[1] !== CURRENT.js && !/dev-main|stable/.test(line)) at(`"Current release ${cur[1]}" is not ${CURRENT.js}`);
    }
    // pub packages
    for (const [pkg, want] of [["talaria_flutter", CURRENT.talaria_flutter], ["talaria_serverpod", CURRENT.talaria_serverpod]] ) {
      for (const m of line.matchAll(new RegExp("`?\\b" + pkg + "`?(?::|\\s|`)*\\*{0,2}" + V, "g"))) {
        if (m[1] !== want) at(`${pkg} ${m[1]} is not the current pub.dev version ${want}`);
      }
    }
    for (const m of line.matchAll(new RegExp("(?<![/_\\w])`?talaria`?(?::|\\s|`)+\\*{0,2}" + V, "g"))) {
      if (m[1] !== CURRENT.talaria) at(`talaria ${m[1]} is not the current pub.dev version ${CURRENT.talaria}`);
    }
    // packagist
    if (/talaria\/(talaria|laravel|silverstripe)/.test(line)) {
      for (const m of line.matchAll(new RegExp("talaria/(?:talaria|laravel|silverstripe)`?(?:\\s|`)*\\*{0,2}(\\d+\\.\\d+\\.\\d+)\\*{0,2}", "g"))) {
        if (m[1] !== CURRENT.phpStable || !/stable/i.test(line)) at(`talaria/* ${m[1]}: PHP packages install from dev-main until GA`);
      }
    }
  });
}
if (findings.length) {
  console.error(findings.join("\n"));
  console.error(`check-sdk-versions: ${findings.length} finding(s)`);
  process.exit(1);
}
console.log("check-sdk-versions: ok");
