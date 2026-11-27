import fs from "node:fs";
import * as cheerio from "cheerio";

const j = JSON.parse(fs.readFileSync("content/pages/creative-team.json", "utf8"));
const $ = cheerio.load(j.bodyHtml);
const checks = {
  individually: j.bodyHtml.includes("Individually we contribute"),
  innovative: j.bodyHtml.includes("Innovative Thinking"),
  hear: j.bodyHtml.includes("Hear From Our Clients"),
  allMembers: $("select option").first().text().trim(),
  bill: j.bodyHtml.includes(">Bill<"),
  hamza: j.bodyHtml.includes("Syed Hamza"),
  cards: $(".pxl-grid-item").length,
  visible: $(".pxl-grid-item").not(".pxl-hidden").length,
  hidden: $(".pxl-grid-item.pxl-hidden").length,
  driven: j.bodyHtml.includes("Driven By Expertise"),
  years8: j.bodyHtml.includes(">8+<") || j.bodyHtml.includes(">8+</"),
  getQuote: j.bodyHtml.includes("Get a Quote"),
  startFree: j.bodyHtml.includes("Start Free Trial"),
};
console.log(JSON.stringify(checks, null, 2));
