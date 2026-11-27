import fs from "node:fs";
import * as cheerio from "cheerio";

const j = JSON.parse(fs.readFileSync("content/pages/creative-team.json", "utf8"));
const $ = cheerio.load(j.bodyHtml);

const banner = $('[data-id="ed0a794"], .pxl-page-title, .bd-page-title').first();
console.log("banner found", banner.length);
console.log("banner html snippet", (banner.html() || "").slice(0, 600));

$("h1").each((i, el) => {
  console.log(i, $(el).text().trim().slice(0, 80), "parent data-id", $(el).closest("[data-id]").attr("data-id"));
});

const bd = $('[data-id="086dff0"]');
console.log("desc widget", bd.length, bd.find("p").first().text().slice(0, 120));

// Footer service links
console.log("--- footer links ---");
$("footer a").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t && t.length < 40) console.log("-", t);
});
