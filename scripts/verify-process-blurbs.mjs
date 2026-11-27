import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/home-ai-consulting.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

$("h4").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!/difficult|doing what|prove it|owns it/i.test(t)) return;
  const w = $(el).closest(".elementor-widget, .elementor-element");
  const para = w.find("p").first().text().replace(/\s+/g, " ").trim();
  console.log(`${t} => ${para.slice(0, 100)}`);
});
