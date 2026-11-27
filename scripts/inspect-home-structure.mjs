import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "content/pages/home-ai-consulting.json"),
    "utf8"
  )
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const main = $("#pxl-main, main, .pxl-content-main").first();
const root = main.length ? main : $.root();

const sections = [];
root.find(".e-con.e-parent").each((i, el) => {
  const $el = $(el);
  const id = $el.attr("data-id") || "";
  const text = $el.text().replace(/\s+/g, " ").trim().slice(0, 280);
  const headings = [];
  $el.find(".pxl-heading, h1, h2, h3, h4, h5").each((_, h) => {
    const t = $(h).text().replace(/\s+/g, " ").trim();
    if (t) headings.push(t.slice(0, 120));
  });
  if (!text) return;
  sections.push({ i, id, headings: headings.slice(0, 8), preview: text });
});

fs.writeFileSync(
  path.join(process.cwd(), "scripts/.home-structure.json"),
  JSON.stringify({ sectionCount: sections.length, sections }, null, 2)
);
console.log(`Wrote ${sections.length} sections`);
