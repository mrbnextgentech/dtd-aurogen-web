import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import * as cheerio from "cheerio";

const execFileAsync = promisify(execFile);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "content/raw-html/dtd-our-team.html");

await execFileAsync(
  "curl",
  ["-sL", "--http1.1", "--ssl-no-revoke", "https://digitechdev.com.au/our-team/", "-o", out],
  { windowsHide: true }
);

const html = fs.readFileSync(out, "utf8");
const $ = cheerio.load(html);
const members = [];

// Elementor team / portfolio style cards
$("img").each((_, el) => {
  const src = $(el).attr("src") || $(el).attr("data-src") || "";
  const alt = ($(el).attr("alt") || "").trim();
  if (!/uploads/i.test(src)) return;
  if (/logo|icon|favicon|placeholder/i.test(src + alt)) return;
  members.push({ alt, src: src.split("?")[0] });
});

console.log("images", members.length);
for (const m of members.slice(0, 40)) console.log(m.alt || "(no alt)", m.src);

// Also print article/team blocks
$(".elementor-widget-theme-post-title, .elementor-heading-title, h2, h3").each(
  (i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (
      /^(Aki|Bill|Alex|Hannah|Sophie|Daniel|Zeeshan|Muhammad Tahir|Kashif|Syed Hamza)$/i.test(
        t
      )
    ) {
      console.log("NAME", t);
    }
  }
);
