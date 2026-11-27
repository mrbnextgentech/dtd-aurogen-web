import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/creative-team.html", "utf8");
const j = JSON.parse(fs.readFileSync("content/pages/creative-team.json", "utf8"));
console.log("raw len", raw.length);
console.log("raw starts", raw.slice(0, 180));
console.log("raw has body", raw.includes("<body"));
console.log("json body starts", j.bodyHtml.slice(0, 120));
console.log("json slides", (j.bodyHtml.match(/pxl-swiper-slide/g) || []).length);

const $ = cheerio.load(j.bodyHtml);
console.log("testimonial slides", $(".pxl-swiper-slide").length);
console.log(
  "review names",
  $(".pxl-testimonial-carousel .pxl-item--title, .pxl-testimonial .pxl-item--title")
    .map((_, el) => $(el).text().trim())
    .get()
);
