#!/usr/bin/env node
// Builds the docs bundle the Talaria MCP server reads (search_docs / get_doc):
// <out>/manifest.yaml, <out>/REVISION and one Markdown page per site/content page.
//
//   node scripts/mcp-bundle.mjs [outDir]      # default: site/mcp-bundle (gitignored)
//
// Point the server at it with TALARIA_DOCS_ROOT=<outDir>. Page paths mirror the
// site: content/a/b.md -> a/b.md, content/a/index.md -> a/README.md, the home
// page (lib/home.md) -> README.md. Ids are the slug with "/" -> "-" ("hub" for
// home). Site links (/sdk/php/#x) become bundle paths (sdk/php/README.md#x) so
// an agent can pass them straight to get_doc.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import matter from "gray-matter";

const root = process.cwd();
const content = path.join(root, "content");
const out = path.resolve(process.argv[2] ?? path.join(root, "mcp-bundle"));

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, acc);
    else if (e.name.endsWith(".md")) acc.push(full);
  }
  return acc;
}

const pages = [];
for (const file of walk(content)) {
  const rel = path.relative(content, file).replaceAll(path.sep, "/");
  const slug = rel.replace(/\/index\.md$/, "").replace(/\.md$/, "");
  const isIndex = rel.endsWith("/index.md");
  const { data, content: body } = matter(fs.readFileSync(file, "utf8"));
  pages.push({ slug, isIndex, data, body });
}
const indexSlugs = new Set(pages.filter((p) => p.isIndex).map((p) => p.slug));
const bundlePath = (slug) => (slug === "" ? "README.md" : indexSlugs.has(slug) ? `${slug}/README.md` : `${slug}.md`);
const toBundleLinks = (md) =>
  md.replace(/\]\(\/([^)\s#]*?)\/?(#[^)\s]*)?\)/g, (_, p, hash = "") => `](${bundlePath(p)}${hash})`);

const q = (s) => {
  const v = String(s ?? "").replace(/\s+/g, " ").trim();
  if (!v.includes('"')) return `"${v}"`;
  if (!v.includes("'")) return `'${v}'`;
  return `"${v.replaceAll('"', "")}"`;
};
const tagOf = (s) => s.toLowerCase().replace(/[^a-z0-9.-]+/g, "-").replace(/^-|-$/g, "");

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const entries = [];
const home = fs.readFileSync(path.join(root, "lib/home.md"), "utf8").trim();
fs.writeFileSync(path.join(out, "README.md"), toBundleLinks(home) + "\n");
entries.push({ id: "hub", path: "README.md", title: "Set up Talaria in your app", description: "Get a first event into Talaria, then add a collector, a feature, or a fix.", tags: ["hub", "get-started"] });

for (const p of pages.sort((a, b) => a.slug.localeCompare(b.slug))) {
  const dest = bundlePath(p.slug);
  const title = String(p.data.title ?? p.slug);
  fs.mkdirSync(path.dirname(path.join(out, dest)), { recursive: true });
  fs.writeFileSync(path.join(out, dest), `# ${title}\n\n` + toBundleLinks(p.body.trim()) + "\n");
  const segs = p.slug.split("/");
  const section = String(p.data.section ?? segs[0]);
  const tags = [...new Set([section, ...segs].map(tagOf).filter(Boolean))];
  entries.push({ id: segs.join("-"), path: dest, title, description: p.data.description ?? "", tags, sdk: segs[0] === "sdk" && segs[1] ? segs[1] : undefined });
}

let rev = "unknown";
try { rev = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(); } catch {}
const lines = [`revision: "v2-${rev.slice(0, 7)}"`, "pages:"];
for (const e of entries) {
  lines.push(`  - id: ${e.id}`, `    path: ${e.path}`, `    title: ${q(e.title)}`, `    description: ${q(e.description)}`);
  if (e.sdk) lines.push(`    sdk: ${e.sdk}`);
  lines.push(`    tags: [${e.tags.join(", ")}]`, "");
}
fs.writeFileSync(path.join(out, "manifest.yaml"), lines.join("\n"));
fs.writeFileSync(path.join(out, "REVISION"), `rev=${rev}\n`);
console.log(`mcp-bundle: ${entries.length} pages -> ${path.relative(root, out) || out} (rev ${rev.slice(0, 7)})`);
