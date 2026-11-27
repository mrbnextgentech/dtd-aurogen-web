import fs from "node:fs";
import * as cheerio from "cheerio";

const j = JSON.parse(fs.readFileSync("content/pages/creative-team.json", "utf8"));
const $ = cheerio.load(j.bodyHtml);
const bd = $('[data-id="086dff0"]');
console.log("html:", bd.html());
console.log("includes banner desc:", j.bodyHtml.includes("A focused team combining"));
console.log("includes AI-driven:", j.bodyHtml.includes("AI-driven platforms"));
