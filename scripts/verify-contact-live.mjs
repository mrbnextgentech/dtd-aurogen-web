import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as cheerio from "cheerio";

const file = path.join(os.tmpdir(), "contact-live.html");
const h = fs.readFileSync(file, "utf8");
const $ = cheerio.load(h);
const text = $.root().text().replace(/\s+/g, " ");

const checks = [
  ["banner", /Reach out today and let's turn your ideas/i.test(text)],
  ["intro", /great communication is the foundation/i.test(text)],
  ["heading", /Let's Connect And Create Something Great/i.test(text)],
  ["phone", /\+61 431 887 100/.test(text)],
  ["email", /admin@digitechdev\.com/.test(text)],
  ["address", /Glendale/.test(text)],
  ["hours", /Contact Our Team for Availability/.test(text)],
  ["formIntro", /DigiTechDev \| Reach out/.test(text)],
  ["svcWeb", /Website Development/.test(text)],
  ["svcHealth", /Healthcare Services/.test(text)],
  ["cta", /Business Growth/.test(text) && /Digital Solutions/.test(text)],
  ["getQuote", /Get a Quote/.test(text)],
  ["startFreeGone", !/Start Free Trial/.test(text)],
  ["londonGone", !/London Eye/.test(h)],
  ["newYorkGone", !/New York/.test(text)],
  ["mapSurrey", /Surrey/.test(h)],
];
for (const [k, v] of checks) console.log(v ? "OK " : "MISS", k);
console.log("bc", $(".pxl-breadcrumb").first().text().replace(/\s+/g, " ").trim());
console.log("h1", $("h1").first().text().replace(/\s+/g, " ").trim());
console.log(
  "options",
  $("select option")
    .map((_, el) => $(el).text())
    .get()
);
