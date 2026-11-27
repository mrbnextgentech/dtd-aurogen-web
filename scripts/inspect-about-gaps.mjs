import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "about-us.json"
);
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

console.log("=== testimonials section headings near Akif ===");
const akif = $("*")
  .filter((_, e) => $(e).children().length === 0 && /Akif/i.test($(e).text()))
  .first();
const near = akif.closest(".e-con-parent, .e-parent, .elementor");
near.find("h1,h2,h3,h4,.pxl-item--title,.pxl-item--subtitle").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t) console.log(i, t.slice(0, 120));
});

console.log("\n=== rating / satisfaction ===");
$("*")
  .filter((_, e) => /4\.9|98%|Satisfaction|Client Rating/i.test($(e).text()) && $(e).children().length === 0)
  .each((i, el) => {
    if (i > 20) return;
    console.log($(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
  });

console.log("\n=== footer / contact blocks ===");
$("a[href^='tel'], a[href^='mailto']").each((i, el) => {
  console.log(i, $(el).attr("href"), $(el).text().trim());
});
$("p, .pxl-item--description, .pxl-item--desc, li, span, div")
  .filter((_, e) => {
    const t = $(e).text();
    return /New York|First Avenue|Glendale|Surrey|Tech City|Innovation Street|address/i.test(t) && t.length < 200;
  })
  .each((i, el) => {
    if (i > 15) return;
    console.log("addr-ish", $(el).prop("tagName"), $(el).text().replace(/\s+/g, " ").trim().slice(0, 120));
  });

console.log("\n=== partner heading ===");
$("h1,h2,h3,h4,p")
  .filter((_, e) => /Supporting Digital|Powering the|partner|industrie/i.test($(e).text()))
  .each((i, el) => console.log($(el).text().replace(/\s+/g, " ").trim().slice(0, 140)));

console.log("\n=== newsletter ===");
$("*")
  .filter((_, e) => /newsletter|subscribe|inbox/i.test($(e).text()) && $(e).text().length < 120)
  .each((i, el) => {
    if (i > 10) return;
    console.log($(el).text().replace(/\s+/g, " ").trim());
  });
