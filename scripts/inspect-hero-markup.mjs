import fs from "fs";
import * as cheerio from "cheerio";

function dumpHero(label, file) {
  const page = JSON.parse(fs.readFileSync(file, "utf8"));
  const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
  const $hero = $('.e-con.e-parent[data-id="6870bd7"]').first();
  console.log("\n====", label, "====");
  const $h1 = $hero.find("h1").first();
  console.log("H1 outer HTML:\n", ($h1.parent().html() || "").slice(0, 1200));
  console.log("\n--- buttons ---");
  $hero.find(".pxl-button").each((i, el) => {
    console.log(`\nBTN ${i}:\n`, $(el).html()?.slice(0, 800));
  });
  console.log("\n--- subtitle ---");
  console.log($hero.find(".pxl-item--subtitle").first().html()?.slice(0, 400));
}

dumpHero("ORIGINAL home-ai-consulting", "content/pages/home-ai-consulting.json");
dumpHero("CURRENT ai-consultancy", "content/pages/ai-consultancy.json");
