import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// Prefer a backup / original about if present
const candidates = [
  "content/pages/about-us.json",
  "content/pages/_backup/about-us.json",
  "content/pages/backup/about-us.json",
  "mirror-cache/about-us.html",
];

for (const c of candidates) {
  const p = path.join(root, c);
  console.log(c, fs.existsSync(p));
}

// Look at git or any original mirrored content elsewhere
function walk(dir, depth = 0, out = []) {
  if (depth > 3) return out;
  let ents = [];
  try {
    ents = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of ents) {
    if (e.name === "node_modules" || e.name === ".next") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, depth + 1, out);
    else if (/about/i.test(e.name) && /\.(json|html)$/i.test(e.name)) out.push(p);
  }
  return out;
}

const aboutFiles = walk(root).slice(0, 30);
console.log("about files", aboutFiles.map((p) => path.relative(root, p)));

// Fetch live Auregon about awards structure via curl if needed
const liveHint = path.join(root, "tmp-auregon-about.html");
if (fs.existsSync(liveHint)) {
  const html = fs.readFileSync(liveHint, "utf8");
  const $ = cheerio.load(html);
  const item = $(".pxl-awards-list .pxl--item").first();
  console.log("live first item", item.html()?.replace(/\s+/g, " ")?.slice(0, 800));
}
