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

const reviews = [
  {
    name: "Akif Sattar",
    quote:
      "Great experience with this company. Professional team, clear communication, and excellent service. Highly recommended",
  },
  {
    name: "Bilal Bukhari",
    quote:
      "Impressed by DigiTechDev’s professionalism and timely delivery. A reliable team that consistently meets expectations.",
  },
  {
    name: "Kashif",
    quote:
      "Working with this team was a game-changer for our business. They understood our vision and delivered high-performing website.",
  },
  {
    name: "Sana",
    quote:
      "They delivered a fast WordPress site with clean UI and proper structure. Support after launch has been excellent.",
  },
];

const slides = $(".pxl-testimonial-carousel .pxl-swiper-slide");
console.log("slides", slides.length);
slides.each((i, el) => {
  const r = reviews[i % reviews.length];
  $(el).find("h3,h4,.pxl-item--title").first().text(r.name);
  $(el).find(".pxl-item--position").first().text("Client");
  $(el)
    .find(".pxl-item--desc, .pxl-item--description, p")
    .first()
    .text(r.quote);
  console.log(i, r.name);
});

$("*").each((_, el) => {
  if ($(el).children().length === 0 && $(el).text().trim() === "Ai Chatbot") {
    $(el).text("Services");
  }
});

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("Sana present", page.bodyHtml.includes("Sana"));
