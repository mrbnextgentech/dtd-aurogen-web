import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $r = cheerio.load(raw, { decodeEntities: false });

// Find text containing "4.9+ Client Ratings" and dump nearby HTML
const rating = $("*")
  .filter((_, e) => $(e).children().length === 0 && /4\.9\+ Client Ratings/i.test($(e).text()))
  .first();
const card = rating.closest(".e-con, .elementor-element");
console.log("rating parent classes", card.attr("class"));
console.log(
  "card text",
  card.parent().text().replace(/\s+/g, " ").trim().slice(0, 500)
);
console.log(
  "card headings html",
  card
    .parent()
    .find("h1,h2,h3,h4")
    .map((_, e) => $(e).prop("outerHTML")?.replace(/\s+/g, " ").slice(0, 250))
    .get()
);

// Search for Superior Value remnants
console.log(
  "has Superior",
  page.bodyHtml.includes("Superior Value"),
  page.bodyHtml.includes("Company Modification")
);
console.log(
  "measure success count",
  (page.bodyHtml.match(/measure success by client satisfaction/g) || []).length
);

// CTA buttons
$("a, .btn, button, span")
  .filter((_, e) => /Start Free Trial|Get a Quote|View All Services|Get Started/i.test($(e).text()))
  .each((i, el) => {
    if (i > 25) return;
    console.log(
      "CTA",
      $(el).prop("tagName"),
      $(el).text().replace(/\s+/g, " ").trim().slice(0, 60),
      $(el).attr("href") || ""
    );
  });

// Raw footer: any location-like strings
const locIdx = raw.search(/Location|Office|Address|Street|Avenue|York|Visit Us/i);
console.log("raw loc idx", locIdx);
if (locIdx >= 0) console.log(raw.slice(locIdx - 100, locIdx + 200).replace(/\s+/g, " "));

// Footer columns in raw
$r("footer .pxl-heading .pxl-item--title, footer h2, footer h3, footer h4, footer h5").each(
  (i, el) => {
    console.log("raw foot head", $r(el).text().replace(/\s+/g, " ").trim());
  }
);

$("footer .pxl-heading .pxl-item--title, footer h2, footer h3, footer h4, footer h5").each(
  (i, el) => {
    console.log("cur foot head", $(el).text().replace(/\s+/g, " ").trim());
  }
);
