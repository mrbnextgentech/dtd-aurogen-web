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

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// Dump contact cards structure near intro
$("h1")
  .filter((_, el) => /Let's Connect And Create Something Great/i.test($(el).text()))
  .first()
  .closest(".e-con.e-parent, .e-parent")
  .find(".elementor-widget-pxl_icon_box")
  .each((i, el) => {
    if (i > 7) return;
    console.log("\nCARD", i);
    console.log($(el).html()?.replace(/\s+/g, " ").slice(0, 500));
  });
