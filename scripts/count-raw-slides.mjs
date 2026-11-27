import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/creative-team.html", "utf8");
const $ = cheerio.load(raw);
const slides = $(
  ".pxl-testimonial-carousel .pxl-swiper-slide, .pxl-testimonial .pxl-swiper-slide"
);
console.log("raw slides", slides.length);
slides.each((i, el) => {
  console.log(i, $(el).find("h3,h4,.pxl-item--title").first().text().trim());
});
console.log("team cards", $(".pxl-grid-item").length);
