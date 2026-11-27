import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const raw = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "raw-html",
  "about-us.html"
);
const html = fs.readFileSync(raw, "utf8");
const $ = cheerio.load(html, { decodeEntities: false });
console.log("awards lists", $(".pxl-awards-list").length);
$(".pxl-awards-list .pxl--item").each((i, el) => {
  console.log("\nRAW ITEM", i);
  console.log($(el).html()?.replace(/\s+/g, " ")?.slice(0, 900));
});

// also check testimonial left heading + address in raw
console.log(
  "\nraw feedback headings",
  $("h1,h2,h3,h4")
    .filter((_, e) => /Client|Testimonial|Feedback|Edgar|Happy/i.test($(e).text()))
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
    .get()
);
const addr = html.match(/New York|First Avenue|Glendale|Innovation Street/g);
console.log("addresses", addr);
