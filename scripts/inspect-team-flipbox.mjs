import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(
  fs.readFileSync(path.join(root, "content/pages/creative-team.json"), "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const item = $(".pxl-grid-item").first();
console.log(item.html()?.replace(/\s+/g, " ").slice(0, 2500));
console.log("\n--- social ---");
item.find("a").each((i, el) => {
  console.log(i, $(el).attr("href"), $(el).attr("aria-label"), $(el).attr("class")?.slice(0, 40));
});

console.log("\nitems", $(".pxl-grid-inner .pxl-grid-item").length);
$(".pxl-grid-inner .pxl-grid-item").each((i, el) => {
  console.log(
    i,
    $(el).hasClass("pxl-hidden"),
    $(el).attr("class")?.replace(/col-\S+/g, "").trim(),
    $(el).find("h4").first().text().trim()
  );
});
