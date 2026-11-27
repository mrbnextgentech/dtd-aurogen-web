import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/creative-team.json");
const RAW = path.join(root, "content/raw-html/creative-team.html");

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const raw = fs.readFileSync(RAW, "utf8");
const $ = cheerio.load(raw, { decodeEntities: false });
page.bodyHtml = $("body").html();
page.title = "Creative team – Auregon";
page.description = "";
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("restored", page.bodyHtml.length, "has All Member", page.bodyHtml.includes(">All Member<"));
