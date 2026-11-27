import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "contact.json"
);

const INTRO_DESC =
  "We believe great communication is the foundation of successful projects. Our seamless, transparent approach makes it easy to collaborate from anywhere in the world, helping you connect, grow, and succeed without boundaries.";

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let html = page.bodyHtml;

// Exact HTML fragments with <br>
html = html.split("USA, New York – 1060<br> Str. First Avenue 1").join(
  "Head Office<br>11 Glendale St, Surrey Hills, VIC, Australia"
);
html = html.split("USA, New York – 1060<br/> Str. First Avenue 1").join(
  "Head Office<br>11 Glendale St, Surrey Hills, VIC, Australia"
);
html = html.split("Mon-sat: 7:00am - 9:00pm<br> Sun: 7:00am - 9:00pm").join(
  "Working Hours<br>Contact Our Team for Availability"
);
html = html.split("Mon-sat: 7:00am - 9:00pm<br/> Sun: 7:00am - 9:00pm").join(
  "Working Hours<br>Contact Our Team for Availability"
);

const $ = cheerio.load(html, { decodeEntities: false });

// Left intro description (not banner, not form, not CTA)
$("h1")
  .filter((_, el) => /Let's Connect And Create Something Great/i.test($(el).text()))
  .each((_, el) => {
    // Skip CTA in footer — use first occurrence in main
    const inFooter = $(el).closest("footer").length > 0;
    if (inFooter) return;
    const col = $(el).closest(".e-con.e-child, .e-con");
    col.find("p, .pxl-text-editor .pxl-item--inner").each((__, p) => {
      if ($(p).closest(".pxl-contact-form, .pxl-contact-meta, .pxl-icon-box").length) return;
      const t = $(p).text().replace(/\s+/g, " ").trim();
      if (t.length > 50 && /project in mind|great communication|AI-driven|impactful digital/i.test(t)) {
        if ($(p).is("p")) $(p).text(INTRO_DESC);
        else {
          const innerP = $(p).find("p").first();
          if (innerP.length) innerP.text(INTRO_DESC);
          else $(p).text(INTRO_DESC);
        }
        console.log("set intro desc");
      }
    });
  });

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $v.root().text().replace(/\s+/g, " ");
console.log({
  intro: /great communication is the foundation/.test(text),
  glendale: /Glendale/.test(text),
  headOffice: /Head Office/.test(text),
  workingHours: /Working Hours/.test(text),
  availability: /Contact Our Team for Availability/.test(text),
  newYorkGone: !/New York/.test(text),
  monSatGone: !/Mon-sat/.test(text),
});
console.log(
  "cards",
  $v(".elementor-widget-pxl_icon_box")
    .toArray()
    .slice(0, 4)
    .map((el) => $v(el).text().replace(/\s+/g, " ").trim().slice(0, 100))
);
