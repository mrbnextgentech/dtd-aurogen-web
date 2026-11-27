import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "about-us.json"
);
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $.root().text().replace(/\s+/g, " ");

const checks = {
  banner: text.includes("We turn ideas into impactful digital solutions"),
  welcome: text.includes("Welcome to DigiTechDev"),
  mission: text.includes("Our Mission for Growth"),
  vision: text.includes("Our Vision for the Future"),
  overview: text.includes("Delivering Digital Solutions That Create Real Business Value"),
  features: text.includes("Strategic Creativity") && text.includes("Scalable Solutions"),
  stats: text.includes("Completed Projects") && text.includes("Happy Clients"),
  journey: text.includes("Initial Client Acquisition") && text.includes("Continuous Innovation"),
  expertiseTitle: text.includes("Website & App Development"),
  expertiseDesc: text.includes("Building responsive websites"),
  marketingLabel: text.includes("Marketing"),
  feedback: text.includes("Client Feedback"),
  reviews: text.includes("Akif Sattar") && text.includes("Bilal Bukhari") && text.includes("Kashif"),
  rating49: text.includes("4.9"),
  partner: text.includes("Supporting Digital Growth Across Diverse Industries"),
  cta: text.includes("Let's Connect and Build Your Digital Future"),
  getQuote: $("a,span,button")
    .toArray()
    .some((el) => /^Get a Quote$/i.test($(el).text().replace(/\s+/g, " ").trim())),
  startFreeGone: !$("a,span,button")
    .toArray()
    .some((el) => /^Start Free Trial$/i.test($(el).text().replace(/\s+/g, " ").trim())),
  phone: text.includes("+61 431 887 100"),
  email: text.includes("admin@digitechdev.com"),
  address: text.includes("Glendale"),
  noFakeYears: !text.includes("Since 2005") && !/2020–2022|2020-2022/.test(text),
  auregonVisible: /Auregon/.test(text),
};

for (const [k, v] of Object.entries(checks)) {
  console.log(v ? "OK " : "MISS", k);
}

// Awards dump
$(".pxl-awards-list .pxl--item").each((i, el) => {
  console.log(
    "award",
    i,
    $(el).find("label.pxl-year").text().trim(),
    "|",
    $(el).find(".pxl-item--title").text().trim(),
    "|",
    $(el).find("h4.pxl-title").text().trim().slice(0, 60)
  );
});

console.log(
  "left counter title:",
  $('[data-id="58e9f6b"] .pxl-counter--title').text().trim()
);
