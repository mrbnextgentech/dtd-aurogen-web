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

const expertise = [
  {
    label: "Development",
    title: "Website and App Development",
    desc: "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
  },
  {
    label: "Marketing",
    title: "SEO and Social Media Marketing",
    desc: "Helping businesses strengthen online visibility, engage audiences, and achieve measurable digital results.",
  },
  {
    label: "Creative",
    title: "Graphics and Branding Design",
    desc: "Creating visually engaging design solutions that communicate brand identity and support audience engagement.",
  },
  {
    label: "Operations",
    title: "Healthcare and Financial Services",
    desc: "Supporting businesses with medical billing, accounting, and financial management services.",
  },
];

// Find award/expertise items by description text or old titles
const descSet = new Set(expertise.map((e) => e.desc));
$("h4, h5, .pxl-item--title").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  const byDesc = expertise.find((e) => e.desc === t);
  const byTitle = expertise.find((e) => e.title === t || t.includes("Website") || t.includes("SEO"));
  // index-based fallback later
});

// Prefer structured list containers near "Our Expertise" / Digital Excellence
const sectionRoot = $("h1")
  .filter((_, el) => /Digital Excellence Across/i.test($(el).text()))
  .closest(".e-con, .elementor-element")
  .parent();

let items = sectionRoot.find(".pxl-item--inner").toArray();
if (items.length < 4) {
  items = $("h4, h5")
    .filter((_, el) => {
      const t = $(el).text();
      return (
        /Building responsive|Helping businesses strengthen|Creating visually|Supporting businesses with medical|Website|SEO|Graphics|Healthcare|Development|Innovation|Startup|SaaS|Tech for Good/i.test(
          t
        )
      );
    })
    .toArray()
    .map((el) => $(el).closest(".pxl-item--inner, .elementor-widget-container, .e-con").get(0))
    .filter(Boolean);
}

// Unique items
items = [...new Set(items)].slice(0, 4);
console.log("expertise items", items.length);

items.forEach((el, i) => {
  const row = expertise[i];
  if (!row || !el) return;
  const $el = $(el);
  $el.find(".pxl-item--year, .pxl-item--number, .pxl-item--label, .pxl-item--date").first().text(row.label);
  const title = $el.find("h3,h4,h5,.pxl-item--title").first();
  if (title.length) title.text(row.title);
  const desc = $el.find(".pxl-item--description, .pxl-item--desc, p").first();
  if (desc.length) desc.text(row.desc);
  else if (title.length) title.after(`<div class="pxl-item--description">${row.desc}</div>`);
  console.log(i, row.title);
});

// If still not found, plain replace remaining award titles
let html = $("body").html() || $.root().html();
const plain = [
  ["Website & App Development", "Website and App Development"],
  ["SEO & Social Media Marketing", "SEO and Social Media Marketing"],
  ["Graphics & Branding Design", "Graphics and Branding Design"],
  ["Healthcare & Financial Services", "Healthcare and Financial Services"],
];
for (const [a, b] of plain) html = html.split(a).join(b);

// Ensure expertise titles exist via direct string inject if missing
if (!html.includes("Website and App Development")) {
  html = html
    .split("Building responsive websites and mobile applications designed for functionality, performance, and user experience.")
    .join(
      "Website and App Development</h5><div class=\"pxl-item--description\">Building responsive websites and mobile applications designed for functionality, performance, and user experience."
    );
}

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log(
  "has Website and App",
  page.bodyHtml.includes("Website and App Development")
);
