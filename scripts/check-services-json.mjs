import fs from "node:fs";
import * as cheerio from "cheerio";

const files = [
  "content/pages/our-services.json",
  "content/pages/creative-team.json",
  "content/pages/about-us.json",
  "content/pages/contact.json",
];
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(f, "utf8"));
  const $ = cheerio.load(j.bodyHtml || "", { decodeEntities: false });
  console.log(f, {
    bytes: Buffer.byteLength(j.bodyHtml || ""),
    title: j.title,
    h1: $("h1").length,
    unclosedSuspect: (j.bodyHtml.match(/<a\b/gi) || []).length - (j.bodyHtml.match(/<\/a>/gi) || []).length,
  });
}

// try loading our-services like the app might
const page = JSON.parse(fs.readFileSync("content/pages/our-services.json", "utf8"));
const $ = cheerio.load(page.bodyHtml);
console.log("services sample ok", $("h1").first().text().trim());
console.log("has dtd-services-desc", $(".dtd-services-desc").length, $(".dtd-services-desc").text().slice(0, 80));
