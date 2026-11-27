import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE_PATH = path.join(
  process.cwd(),
  "content/pages/home-ai-consulting.json"
);
const RAW_PATH = path.join(
  process.cwd(),
  "content/raw-html/home-ai-consulting.html"
);

const BLURBS = {
  "What is difficult today?":
    "Name one customer, one action and the point at which the current experience fails.",
  "Who is doing what?":
    "List deliverables, exclusions, approvals and the items your team will supply.",
  "What will prove it works?":
    "Test a real journey. For an enquiry, follow the message all the way to its recipient.",
  "Who owns it afterwards?":
    "Agree where files and accounts will live, who can edit them and what support is included.",
};

function fix(html) {
  const $ = cheerio.load(html, { decodeEntities: false });

  $(".pxl-item--inner, .pxl-text-carousel .swiper-slide, .pxl-item--wrapper").each(
    (_, el) => {
      const $slide = $(el);
      const title = $slide.find("h4").first().text().replace(/\s+/g, " ").trim();
      const blurb = BLURBS[title];
      if (!blurb) return;
      const $p = $slide.find("p").first();
      if ($p.length) $p.text(blurb);
    }
  );

  return $.root().html() || "";
}

const page = JSON.parse(fs.readFileSync(PAGE_PATH, "utf8"));
page.bodyHtml = fix(page.bodyHtml);
fs.writeFileSync(PAGE_PATH, JSON.stringify(page));
if (fs.existsSync(RAW_PATH)) {
  fs.writeFileSync(RAW_PATH, fix(fs.readFileSync(RAW_PATH, "utf8")));
}

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
$(".pxl-item--inner").each((_, el) => {
  const title = $(el).find("h4").first().text().replace(/\s+/g, " ").trim();
  if (!BLURBS[title]) return;
  const para = $(el).find("p").first().text().replace(/\s+/g, " ").trim();
  console.log(`${title} => ${para.slice(0, 90)}`);
});
