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

const list = $(".pxl-awards-list").first();
console.log("awards lists", $(".pxl-awards-list").length);
console.log("items", list.find(".pxl--item").length);
list.find(".pxl--item").each((i, el) => {
  const $el = $(el);
  console.log("\nITEM", i);
  console.log(
    "year:",
    $el.find(".pxl-year").text().replace(/\s+/g, " ").trim()
  );
  console.log(
    "item--title:",
    $el.find(".pxl-item--title").text().replace(/\s+/g, " ").trim()
  );
  console.log(
    "h4.pxl-title:",
    $el.find("h4.pxl-title, .pxl-title").text().replace(/\s+/g, " ").trim()
  );
  console.log(
    "desc:",
    $el
      .find(".pxl-item--description, .pxl-desc, p, .pxl-content")
      .text()
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200)
  );
  console.log("raw:", $el.html()?.replace(/\s+/g, " ").slice(0, 600));
});

// testimonials heading
console.log(
  "\ntestimonial headings:",
  $("h1,h2,h3,h4")
    .filter((_, e) => /Client|Testimonial|Feedback|Review/i.test($(e).text()))
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
    .get()
);

// footer address
console.log("footer snippets:");
const idx = page.bodyHtml.search(/431 887|digitechdev\.com|Glendale|Surrey/i);
if (idx >= 0) console.log(page.bodyHtml.slice(idx - 80, idx + 200).replace(/\s+/g, " "));
else console.log("no contact found in body");

// header/footer html separate?
console.log("keys", Object.keys(page));
if (page.footerHtml) {
  console.log(
    "footer Glendale",
    page.footerHtml.includes("Glendale"),
    page.footerHtml.includes("431 887")
  );
}
if (page.headerHtml) {
  console.log("header DigiTech", page.headerHtml.includes("DigiTech"));
}
