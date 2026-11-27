import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "contact.json"
);
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// Find exact location / hours strings
$(".pxl-item--description, a, p, span, div").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/New York|First Avenue|Mon-|7:00|London|always here|AI-driven|great communication|impactful digital/i.test(t) && t.length < 200) {
    const html = $(el).html()?.slice(0, 180);
    console.log("TEXT:", JSON.stringify(t.slice(0, 120)));
    console.log(" HTML:", html);
    console.log("---");
  }
});

console.log("has en-dash", page.bodyHtml.includes("–"));
console.log("has New York", page.bodyHtml.includes("New York"));
const idx = page.bodyHtml.indexOf("New York");
if (idx >= 0) console.log("snippet", JSON.stringify(page.bodyHtml.slice(idx - 20, idx + 80)));
const idx2 = page.bodyHtml.indexOf("Mon");
if (idx2 >= 0) console.log("mon snippet", JSON.stringify(page.bodyHtml.slice(idx2, idx2 + 80)));
const idx3 = page.bodyHtml.indexOf("maps?q=");
if (idx3 >= 0) console.log("map", page.bodyHtml.slice(idx3, idx3 + 100));
