import fs from "node:fs";
import * as cheerio from "cheerio";

const PAGE = "content/pages/creative-team.json";
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const footerMap = {
  "What We Offer": "Home",
  "Case Studies": "About Us",
  "Blog & Insights": "Our Services",
  Resources: "Our Team",
  FAQs: "Contact Us",
  About: "About Us",
  Services: "Our Team",
  Testimonials: "Contact Us",
  Pricing: "Privacy Policy",
  "Web Development": "Website Development",
  "Deep learning": "Website Development",
  Development: "Digital Marketing",
  "Data Science": "Graphics Designing",
  "Graphic Design": "Graphics Designing",
  Prediction: "Mobile App Development",
};

$("#pxl-footer-elementor a, .pxl-footer a, footer a").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (footerMap[t]) $(el).text(footerMap[t]);
});

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const links = [];
const $v = cheerio.load(page.bodyHtml);
$v("footer a").each((_, el) => {
  const t = $v(el).text().replace(/\s+/g, " ").trim();
  if (t && t.length < 40) links.push(t);
});
console.log(links);
