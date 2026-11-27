import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $r = cheerio.load(raw, { decodeEntities: false });

// Find left panel near 4.9+ Client Ratings counter in raw
const ratingRaw = $r("*")
  .filter((_, e) => $r(e).children().length === 0 && /98%|Happy Customers|Client Ratings|Satisfaction/i.test($r(e).text()))
  .first();
console.log("raw rating text", ratingRaw.text().trim());
const leftRaw = ratingRaw.closest(".e-con.e-child, .e-con");
console.log("raw left text", leftRaw.text().replace(/\s+/g, " ").trim().slice(0, 400));
console.log(
  "raw left headings",
  leftRaw
    .find("h1,h2,h3,h4")
    .map((_, e) => $r(e).text().replace(/\s+/g, " ").trim())
    .get()
);

const rating = $("*")
  .filter((_, e) => $(e).children().length === 0 && /4\.9\+ Client Ratings/i.test($(e).text()))
  .first();
const left = rating.closest(".e-con.e-child, .e-con");
console.log("\ncur left text", left.text().replace(/\s+/g, " ").trim().slice(0, 400));
console.log(
  "cur left headings",
  left
    .find("h1,h2,h3,h4,.pxl-item--title,.pxl-item--subtitle")
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
    .get()
);
console.log(
  "cur left html",
  left.html()?.replace(/\s+/g, " ").slice(0, 1500)
);

// Find Client Testimonials eyebrow
$("*, *").each(() => {});
$(".pxl-item--subtext, .pxl-item--subtitle, span").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Testimonial|Client/i.test(t) && t.length < 40) console.log("eyebrow", t);
});
