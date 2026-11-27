import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/contact.json"), "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const form = $(".wpcf7, .pxl-contact-form, form.wpcf7-form").first();
const wrap = form.closest(".e-con.e-child, .e-con");
console.log("form wrap data-id", wrap.attr("data-id"));
console.log(wrap.html()?.replace(/\s+/g, " ").slice(0, 2000));

// Find brand heading near form
wrap.parent().find("h1,h2,h3,h4,.pxl-item--title,p").each((i, el) => {
  console.log("near", i, $(el).prop("tagName"), $(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
});
