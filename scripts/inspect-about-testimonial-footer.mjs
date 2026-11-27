import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");

function inspect(label, html) {
  const $ = cheerio.load(html, { decodeEntities: false });
  console.log("\n====", label, "====");

  // Find testimonial widget
  const testimonial = $(".pxl-testimonial, .pxl-testimonial-carousel, [class*=testimonial]").first();
  console.log("testimonial roots", $("[class*=testimonial]").length);
  const section = testimonial.closest(".e-con.e-parent, .e-parent");
  console.log(
    "section headings:",
    section
      .find("h1,h2,h3,h4,.pxl-item--subtitle, .pxl-item--subtext")
      .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
      .get()
      .filter(Boolean)
      .slice(0, 20)
  );

  // Look for left heading patterns
  $("h1,h2,h3,h4").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (/Focus is on|Client Feedback|Happy|Superior Value|Edgar|4\.9\+/i.test(t)) {
      console.log("HEAD:", t.slice(0, 140));
    }
  });

  // Footer contact / location icon boxes
  $("footer, #pxl-footer, .pxl-footer, [data-elementor-type='footer']").each((i, el) => {
    console.log("footer block", i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 300));
  });

  // icon boxes near Call us / Email
  $(".pxl-icon-box, .elementor-widget-pxl_icon_box").each((i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (/Call us|Email|Location|Address|Visit|Office|Newsletter/i.test(t)) {
      console.log("iconbox", i, t.slice(0, 180));
    }
  });
}

inspect("CURRENT", page.bodyHtml);
inspect("RAW", raw);
