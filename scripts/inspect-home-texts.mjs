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

const texts = [];
$("h1, h2, h3, h4, h5, h6, .pxl-item--title, .pxl-item--subtitle, .elementor-heading-title, p, a.btn, .btn span, .pxl-button, li").each((_, el) => {
  const tag = el.tagName?.toLowerCase?.() || el.name;
  const t = $(el).clone().children().remove().end().text().replace(/\s+/g, " ").trim();
  if (!t || t.length < 2) return;
  texts.push({ tag, text: t.slice(0, 220) });
});

// Also capture title nodes with nested spans
$(".pxl-heading--inner, .pxl-item--title, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!t || t.length < 2) return;
  texts.push({ tag: "heading-block", text: t.slice(0, 220) });
});

const unique = [];
const seen = new Set();
for (const item of texts) {
  const key = `${item.tag}|${item.text}`;
  if (seen.has(key)) continue;
  seen.add(key);
  unique.push(item);
}

console.log(JSON.stringify({ title: page.title, description: page.description, count: unique.length, texts: unique.slice(0, 120) }, null, 2));
