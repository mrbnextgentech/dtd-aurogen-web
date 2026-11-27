import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as cheerio from "cheerio";

const h = fs.readFileSync(path.join(os.tmpdir(), "about-live.html"), "utf8");
const $ = cheerio.load(h);
const text = $.root().text().replace(/\s+/g, " ");

const checks = [
  ["banner", /sustainable growth/i.test(text)],
  ["welcome", /Welcome to DigiTechDev/i.test(text)],
  ["mission", /Our Mission for Growth/i.test(text)],
  ["expertise", /Website & App Development/i.test(text)],
  ["expertiseDesc", /Building responsive websites/i.test(text)],
  ["marketing", /Marketing/i.test(text)],
  ["journey", /Initial Client Acquisition/i.test(text)],
  ["feedback", /Client Feedback/i.test(text)],
  ["akif", /Akif Sattar/i.test(text)],
  ["getQuote", /Get a Quote/i.test(text)],
  ["startFreeGone", !/Start Free Trial/i.test(text)],
  ["cta", /Let's Connect and Build Your Digital Future/i.test(text)],
  ["phone", /\+61 431 887 100/.test(text)],
  ["glendale", /Glendale/i.test(text)],
  ["auregonText", !/Auregon/.test(text)],
  ["aiDrivenGone", !/AI-driven platforms that automate/i.test(text)],
  ["fakeYearGone", !/Since 2005/i.test(text)],
];

for (const [k, v] of checks) console.log(v ? "OK " : "MISS", k);

console.log(
  "awards",
  $(".pxl-awards-list .pxl--item")
    .map((_, el) =>
      [
        $(el).find("label.pxl-year").text().trim(),
        $(el).find(".pxl-item--title").text().trim(),
      ].join(":")
    )
    .get()
);
console.log("bc", $(".pxl-breadcrumb").first().text().replace(/\s+/g, " ").trim());
console.log("h1", $("h1").first().text().replace(/\s+/g, " ").trim());
