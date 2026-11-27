import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(
  fs.readFileSync(path.join(root, "content/pages/creative-team.json"), "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

console.log("title", page.title);
console.log("--- headings ---");
$("h1,h2,h3,h4").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t && t.length < 120) console.log(i, $(el).prop("tagName"), t);
});

console.log("\n--- team cards ---");
const cards = $(
  ".pxl-grid-item, .pxl-team, .pxl-post-team, .elementor-widget-pxl_post_grid .pxl-item--inner, .pxl-team-grid .pxl-item--inner"
);
console.log("card selectors count", cards.length);
$(".pxl-grid .pxl-grid-item, .pxl-posts .pxl-grid-item, .pxl-item--inner").each(
  (i, el) => {
    if (i > 20) return;
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (/CEO|Designer|Engineer|Manager|Director|Founder|Developer/i.test(t) || i < 12) {
      console.log(i, t.slice(0, 140));
    }
  }
);

console.log("\n--- filters / load more ---");
$("select option, .pxl-grid-filter, .filter-item, button, a").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Load More|All|filter|Search|Category/i.test(t) && t.length < 40) {
    console.log($(el).prop("tagName"), t, $(el).attr("class")?.slice(0, 40));
  }
});

console.log("\n--- join / culture ---");
$("*").each((_, el) => {
  if ($(el).children().length) return;
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Join Our Team|Years of|Experience|Innovative|Collaboration/i.test(t) && t.length < 80) {
    console.log(t);
  }
});

console.log("\n--- testimonials ---");
$(".pxl-testimonial, [class*=testimonial]").each((i, el) => {
  console.log(i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 200));
});

console.log("\n--- counters ---");
$(".pxl-counter").each((i, el) => {
  console.log(i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 120));
});

console.log("\n--- CTA ---");
$("a, span")
  .filter((_, e) => /Start Free|Get a Quote|View All/i.test($(e).text()))
  .each((i, el) => {
    if (i > 8) return;
    console.log($(el).text().replace(/\s+/g, " ").trim().slice(0, 40), $(el).attr("href"));
  });
