import fs from "fs";
import * as cheerio from "cheerio";

function boxes(file, label) {
  const page = JSON.parse(fs.readFileSync(file, "utf8"));
  const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
  const $sec = $('.e-con.e-parent[data-id="47a6f5e"]').first();
  console.log("\n====", label, "====");
  $sec.find(".pxl-icon-box").each((i, el) => {
    const $b = $(el);
    console.log(`\nBOX ${i}`);
    console.log("outer class:", ($b.attr("class") || "").slice(0, 80));
    console.log("inner html length:", ($b.html() || "").length);
    console.log(
      "title html:",
      $b.find(".pxl-item--title").first().html()?.slice(0, 200)
    );
    console.log(
      "desc html:",
      $b.find(".pxl-item--description").first().html()?.slice(0, 300)
    );
    console.log(
      "has icon svg:",
      $b.find(".pxl-item--icon svg, .pxl-item--icon i").length
    );
    console.log(
      "structure classes:",
      $b
        .find("[class]")
        .map((_, n) => $(n).attr("class"))
        .get()
        .slice(0, 12)
    );
  });
}

boxes("content/pages/home-ai-consulting.json", "ORIGINAL");
boxes("content/pages/ai-consultancy.json", "CURRENT");
