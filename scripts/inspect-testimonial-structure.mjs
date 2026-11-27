import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const $r = cheerio.load(raw, { decodeEntities: false });
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// Find the parent section containing testimonials carousel
const car = $r(".pxl-testimonial-carousel").first();
const parent = car.closest(".e-con.e-parent");
console.log("raw parent children widgets:");
parent.find("> .e-con-inner > .elementor-element, > .elementor-element").each((i, el) => {
  const $el = $r(el);
  console.log(
    i,
    $el.attr("data-id"),
    $el.attr("data-widget_type") || $el.attr("data-element_type"),
    $el.text().replace(/\s+/g, " ").trim().slice(0, 120)
  );
});

// deeper: left column of testimonial row
const row = car.closest(".e-con.e-child").parent();
console.log("\nrow children:");
row.children().each((i, el) => {
  console.log(i, $r(el).attr("data-id"), $r(el).text().replace(/\s+/g, " ").trim().slice(0, 160));
});

// Current equivalent
const car2 = $(".pxl-testimonial-carousel").first();
const row2 = car2.closest(".e-con.e-child").parent();
console.log("\ncurrent row children:");
row2.children().each((i, el) => {
  console.log(i, $(el).attr("data-id"), $(el).text().replace(/\s+/g, " ").trim().slice(0, 160));
});

// Footer contact column links
console.log("\nfooter Service/Explore sample:");
$("footer a").each((i, el) => {
  if (i > 40) return;
  console.log($(el).text().replace(/\s+/g, " ").trim(), $(el).attr("href"));
});
