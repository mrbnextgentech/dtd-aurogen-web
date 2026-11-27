import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/home-ai-consulting.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

$("h4").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t !== "What is difficult today?") return;
  const $el = $(el);
  console.log("h4 parents:");
  $el.parents().slice(0, 8).each((i, p) => {
    console.log(
      i,
      p.tagName || p.name,
      ($(p).attr("class") || "").slice(0, 90),
      "data-id=" + ($(p).attr("data-id") || "")
    );
  });
  console.log("\nwidget html snippet:");
  const widget = $el.closest('[data-element_type="widget"]');
  console.log("widget found?", widget.length);
  console.log((widget.html() || "").slice(0, 500));
  console.log("\nparent e-con child:");
  const col = $el.closest(".e-con.e-child, .e-con");
  console.log("col class", (col.attr("class") || "").slice(0, 100));
  console.log(
    "col texts",
    col
      .find("h4,p")
      .map((_, n) => $(n).text().replace(/\s+/g, " ").trim().slice(0, 60))
      .get()
  );
});
