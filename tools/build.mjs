// Injects shared partials into every page between marker comments.
//   <!-- @head --> ... <!-- /@head -->
//   <!-- @header --> ... <!-- /@header -->
//   <!-- @footer --> ... <!-- /@footer -->
// The active nav link is taken from <body data-page="...">.
// Usage: node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const partial = (n) => readFileSync(join(root, "_partials", `${n}.html`), "utf8").trim();
const parts = { head: partial("head"), header: partial("header"), footer: partial("footer") };

const pages = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (f.startsWith(".") || f.startsWith("_") || f === "node_modules" || f === "assets" || f === "tools") continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html")) pages.push(p);
  }
})(root);

for (const file of pages) {
  let html = readFileSync(file, "utf8");
  const page = (html.match(/<body[^>]*data-page="([^"]+)"/) || [])[1];
  for (const [name, body] of Object.entries(parts)) {
    let content = body;
    if (name === "header" && page) {
      content = content.replaceAll(`data-nav="${page}"`, `data-nav="${page}" aria-current="page"`);
    }
    const re = new RegExp(`<!-- @${name} -->[\\s\\S]*?<!-- /@${name} -->`);
    html = html.replace(re, `<!-- @${name} -->\n${content}\n<!-- /@${name} -->`);
  }
  writeFileSync(file, html);
  console.log("built", file.replace(root + "/", ""));
}
