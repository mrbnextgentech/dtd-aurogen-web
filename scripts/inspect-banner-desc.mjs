import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/creative-team.html", "utf8");
const $ = cheerio.load(raw);

const bd = $('[data-id="086dff0"]');
console.log("raw 086dff0", bd.length);
console.log(bd.html()?.slice(0, 800));

// find Creative team heading siblings / nearby text
$("h1,h2,h3").each((_, el) => {
  if (!/Creative team/i.test($(el).text())) return;
  const parent = $(el).closest("[data-id]");
  console.log("heading data-id", parent.attr("data-id"));
  const section = $(el).closest(".e-con.e-parent, .e-con");
  console.log("section texts:");
  section.find("p, .pxl-item--description, .pxl-text-editor").each((__, p) => {
    console.log(" -", $(p).text().replace(/\s+/g, " ").trim().slice(0, 160));
  });
});
