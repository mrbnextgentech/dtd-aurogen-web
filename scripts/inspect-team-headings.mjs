import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(
  fs.readFileSync(path.join(root, "content/pages/creative-team.json"), "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const grid = $(".pxl-team-grid").first();
const section = grid.closest(".e-con.e-parent, .e-parent");
console.log(
  "section headings",
  section
    .find("h1,h2,h3,h4,.pxl-item--subtitle, .pxl-item--subtext")
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
    .get()
    .filter(Boolean)
    .slice(0, 15)
);
console.log(
  "section text start",
  section.text().replace(/\s+/g, " ").trim().slice(0, 350)
);

// testimonials slides count
console.log(
  "testimonial slides",
  $(".pxl-testimonial-carousel .pxl-swiper-slide, .pxl-testimonial .pxl-swiper-slide").length
);
$(".pxl-testimonial-carousel .pxl-item--desc, .pxl-testimonial .pxl-item--desc, .pxl-testimonial p").each(
  (i, el) => {
    if (i > 6) return;
    console.log("rev", i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
  }
);

// Feature labels in join
$("h1")
  .filter((_, e) => /Join Our Team/i.test($(e).text()))
  .closest(".e-con.e-parent")
  .find("h3,h4,.pxl-item--title, .pxl-list li, span")
  .each((i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && t.length < 40) console.log("join bit", t);
  });
