import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const $r = cheerio.load(raw, { decodeEntities: false });
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const leftRaw = $r('[data-id="58e9f6b"]');
console.log("RAW LEFT FULL:\n", leftRaw.html()?.replace(/\s+/g, " ").slice(0, 2500));
console.log("\n\nCUR LEFT FULL:\n", $('[data-id="58e9f6b"]').html()?.replace(/\s+/g, " ").slice(0, 2500));
