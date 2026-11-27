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

const interesting = [];
$("a, button, .pxl-button, .btn, h1, h2, h3, h4, h5, p").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!t) return;
  if (
    /discuss|find a service|start your|journey|contact|call|email|newsletter|explore|company|service|browse|get in|footer|phone|\+61|admin@/i.test(
      t
    )
  ) {
    interesting.push({
      tag: el.tagName || el.name,
      href: $(el).attr("href") || "",
      class: ($(el).attr("class") || "").slice(0, 80),
      text: t.slice(0, 160),
    });
  }
});

console.log(JSON.stringify(interesting.slice(0, 80), null, 2));
