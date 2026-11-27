import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $r = cheerio.load(raw, { decodeEntities: false });

console.log("page.title", page.title);
console.log("page.description", page.description?.slice(0, 120));

for (const [label, $doc] of [
  ["CUR", $],
  ["RAW", $r],
]) {
  console.log("\n", label, "headings with About:");
  $doc("h1,h2,h3,h4,.pxl-item--title").each((i, el) => {
    const t = $doc(el).text().replace(/\s+/g, " ").trim();
    if (/About/i.test(t) && t.length < 40) console.log($doc(el).prop("tagName"), t);
  });
  const idx = ($doc.root().html() || "").indexOf("streamline operations");
  console.log("streamline idx", idx);
  if (idx >= 0) console.log(($doc.root().html() || "").slice(idx - 120, idx + 100).replace(/\s+/g, " "));
}

// Breadcrumb
$(".pxl-breadcrumb, .breadcrumb, nav").each((i, el) => {
  console.log("bc", $(el).text().replace(/\s+/g, " ").trim().slice(0, 80));
});
