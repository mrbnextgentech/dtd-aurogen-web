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

$("a").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Quote|Trial|Services|Start|View All|Get/i.test(t) && t.length < 40) {
    console.log(i, JSON.stringify(t), $(el).attr("href"));
  }
});

console.log("raw includes Get a Quote", page.bodyHtml.includes("Get a Quote"));
console.log("raw includes Start", page.bodyHtml.includes("Start"));
console.log(
  "cta heading area",
  $("h1")
    .filter((_, e) => /Let's Connect/i.test($(e).text()))
    .last()
    .closest("footer, .e-parent")
    .find("a")
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim().slice(0, 40))
    .get()
    .slice(0, 10)
);
