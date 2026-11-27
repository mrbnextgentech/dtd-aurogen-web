import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/home-ai-consulting.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const btn = $('.e-con.e-parent[data-id="6870bd7"] .pxl-button').eq(0);
console.log(btn.html());
