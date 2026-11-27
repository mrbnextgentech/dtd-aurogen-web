import fs from "fs";
import * as cheerio from "cheerio";
import crypto from "crypto";

function hash(s) {
  return crypto.createHash("md5").update(s || "").digest("hex").slice(0, 10);
}

function dump(file, label) {
  const page = JSON.parse(fs.readFileSync(file, "utf8"));
  const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
  const $sec = $('.e-con.e-parent[data-id="47a6f5e"]').first();
  console.log("\n====", label, "====");
  console.log("section html length", ($sec.html() || "").length);
  console.log("section class", $sec.attr("class"));

  $sec.find(".pxl-icon-box").each((i, el) => {
    const $b = $(el);
    const shape = $b.find(".pxl-item--shape").first().html() || "";
    const icon = $b.find(".pxl-item--icon").first().html() || "";
    const meta = $b.find(".pxl-item--meta").attr("class");
    const inner = $b.find(".pxl-item--inner").attr("class");
    console.log(`box${i} shapeHash=${hash(shape)} iconHash=${hash(icon)} meta=${meta} inner=${inner} shapeLen=${shape.length}`);
  });

  // parent containers of boxes
  $sec.find(".pxl-icon-box").each((i, el) => {
    const parents = $(el)
      .parents()
      .slice(0, 4)
      .map((_, p) => `${p.tagName}.${($(p).attr("class") || "").slice(0, 50)}`)
      .get();
    console.log(`box${i} parents:`, parents.join(" > "));
  });
}

dump("content/pages/home-ai-consulting.json", "ORIGINAL");
dump("content/pages/ai-consultancy.json", "CURRENT");
