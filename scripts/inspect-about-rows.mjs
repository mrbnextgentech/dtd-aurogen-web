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

const titles = [
  "Website & App Development",
  "SEO & Social Media Marketing",
  "Graphics & Branding Design",
  "Healthcare & Financial Services",
];

for (const title of titles) {
  const el = $("h3,h4,h5")
    .filter((_, e) => $(e).text().replace(/\s+/g, " ").trim() === title)
    .first();
  if (!el.length) {
    console.log("MISSING", title);
    continue;
  }
  const wrap = el.closest(".pxl-item--inner, .elementor-widget-container, .e-con");
  const label = wrap
    .find(".pxl-item--year, .pxl-item--number, .pxl-item--label, .pxl-item--date, .pxl-item--subtitle")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  const desc = wrap
    .find(".pxl-item--description, .pxl-item--desc, p")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  console.log("---", title);
  console.log("label:", label || "(none)");
  console.log("desc:", (desc || "(none)").slice(0, 160));
  console.log("html:", wrap.html()?.replace(/\s+/g, " ").slice(0, 400));
}

// Check key DigiTechDev content presence
const checks = [
  "Welcome to DigiTechDev",
  "Innovating Digital Solutions for Business Growth",
  "Our Mission for Growth",
  "Our Vision for the Future",
  "Delivering Digital Solutions That Create Real Business Value",
  "Strategic Creativity",
  "Clear Communication",
  "Results-Driven Approach",
  "Scalable Solutions",
  "Completed Projects",
  "Happy Clients",
  "Years of Experience",
  "Client Rating",
  "Initial Client Acquisition",
  "Feature Expansion",
  "Technology Optimization",
  "Continuous Innovation",
  "Our Expertise",
  "Digital Solutions for Businesses of All Sizes",
  "Client Feedback",
  "Akif Sattar",
  "Supporting Digital Growth Across Diverse Industries",
  "Let's Connect and Build Your Digital Future",
  "Expert Guidance",
  "Tailored Solutions",
  "Reliable Support",
  "+61 431 887 100",
  "admin@digitechdev.com",
  "11 Glendale St",
];
for (const c of checks) {
  const ok = page.bodyHtml.includes(c) || page.bodyHtml.includes(c.replace(/&/g, "&amp;"));
  if (!ok) console.log("MISSING CONTENT:", c);
}
console.log("checks done");
