#!/usr/bin/env node
/**
 * Stale-term and setup-template validator for site/content.
 * Fails (exit 1) with file:line for each finding. Rules are listed in CONTRIBUTING.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.resolve(site, "..");
const content = path.join(site, "content");
const mcp = JSON.parse(fs.readFileSync(path.join(repo, "_data/reference/mcp-tools.json"), "utf8"));
const protocolVersions = new Set(mcp.protocolVersions ?? []);
const toolNames = new Set((mcp.tools ?? []).map((t) => t.name));

const QUICKSTART_HEADINGS = [
  "Prerequisites and versions",
  "Install",
  "Initialise",
  "Check it worked",
  "What you can turn on",
  "Keys",
  "Troubleshooting",
  "Next steps",
];

const BANNED = [
  [/\bsearch_(events|traces|logs|metrics)\b/, "removed MCP tool (use query)"],
  [/\bget_project_stats\b/, "removed MCP tool"],
  [/\blist_docs\b/, "v1 docs tool name (use search_docs / get_doc)"],
  [/\bmcp:write\b/, "removed scope (mcp:read, mcp:setup, mcp:operate)"],
  [/gRPC[^.\n]{0,60}\b(not supported|unsupported|isn't supported|is not supported)/i, "gRPC is supported (B-otlp-01)"],
  [/\b(OTLP\/)?HTTP only\b/i, "gRPC is supported (B-otlp-01)"],
];
const PINNED_INSTALL = [
  [/\b(npm (install|i)|pnpm add|yarn add|bun add)\b[^\n]*@newtalaria\/[a-z-]+@\^?\d/, "npm install pins a version; use @dev until GA"],
  [/\bcomposer require\b[^\n]*talaria\/[a-z-]+:\s*["']?\^?\d/, "composer require pins a version; use dev-main until GA"],
];
const URL_UNSET = /\b(leave|keep)\s+`?(url|TALARIA_URL)`?(\s*(and|or|\/)\s*`?TALARIA_URL`?)?\s+unset\b|`(url|TALARIA_URL)`\s+(stays|is left)\s+unset\b/i;

const findings = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name.endsWith(".md")) check(full);
  }
};

function lineOf(text, index) {
  return text.slice(0, index).split("\n").length;
}

function check(file) {
  const rel = path.relative(content, file);
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const at = rel + ":" + (i + 1);
    for (const [re, why] of BANNED) {
      if (re.test(line)) findings.push(at + "  " + why + ": " + line.trim().slice(0, 120));
    }
    for (const [re, why] of PINNED_INSTALL) if (re.test(line)) findings.push(at + "  " + why);
    if (/2026-07-28/.test(line) && /\b(default|advertised|initialize)\b/i.test(line) && !/stateless|server\/discover/i.test(line)) {
      findings.push(at + "  2026-07-28 is stateless (no initialize); say so, and that initialize answers a legacy version (C-02)");
    }
    if (/protocol/i.test(line)) {
      for (const v of line.match(/\b20\d\d-\d\d-\d\d\b/g) ?? []) {
        if (!protocolVersions.has(v)) findings.push(at + "  MCP protocol version " + v + " is not advertised by the server (" + [...protocolVersions].join(", ") + ") (C-02)");
      }
    }
  });
  // url-unset guidance needs a local-stack note in the same paragraph (B-local-01).
  let offset = 0;
  for (const para of text.split(/\n\s*\n/)) {
    const index = text.indexOf(para, offset);
    offset = index + para.length;
    if (URL_UNSET.test(para) && !/\blocal\b/i.test(para)) {
      findings.push(rel + ":" + lineOf(text, index) + "  'leave url unset' needs the local-stack exception (set url or TALARIA_URL to the local ingest) (B-local-01)");
    }
  }
  // Backticked tool-like names on agent pages must exist in the server's MCP export.
  if (rel.startsWith("agents" + path.sep)) {
    for (const m of text.matchAll(/`([a-z]+_[a-z_]+)`/g)) {
      const name = m[1];
      if (/^(get|list|search|create|update|delete|resolve|setup|verify|query|describe|ack|acknowledge|assign|close|mark)_/.test(name) && !toolNames.has(name) && !["search_docs", "get_doc"].includes(name)) {
        findings.push(rel + ":" + lineOf(text, m.index) + "  " + name + " is not an MCP tool in the server export");
      }
    }
  }
  // SDK quickstarts follow the setup-docs template.
  if (/^sdk\/.+\/index\.md$/.test(rel.split(path.sep).join("/"))) {
    const h2 = lines.filter((l) => l.startsWith("## ")).map((l) => l.slice(3).trim());
    const missing = QUICKSTART_HEADINGS.filter((h) => !h2.includes(h));
    const actual = h2.filter((h) => QUICKSTART_HEADINGS.includes(h));
    if (missing.length) findings.push(rel + "  quickstart is missing: " + missing.join(", "));
    else if (actual.join("|") !== QUICKSTART_HEADINGS.join("|")) findings.push(rel + "  quickstart headings are out of template order");
  }
}

walk(content);
if (findings.length) {
  console.error(findings.join("\n"));
  console.error("validate-terms: " + findings.length + " finding(s)");
  process.exit(1);
}
console.log("validate-terms: ok");
