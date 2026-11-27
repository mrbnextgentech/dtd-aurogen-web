import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as cheerio from "cheerio";

const h = fs.readFileSync(path.join(os.tmpdir(), "contact-live.html"), "utf8");
const $ = cheerio.load(h);

// Visible only
$("script, style, noscript").remove();
const text = $.root().text().replace(/\s+/g, " ");
console.log("visible Start Free Trial", /Start Free Trial/.test(text));
console.log("visible Get a Quote", /Get a Quote/.test(text));

const raw = fs.readFileSync(path.join(os.tmpdir(), "contact-live.html"), "utf8");
let idx = 0;
let n = 0;
while ((idx = raw.indexOf("Start Free Trial", idx)) >= 0 && n < 5) {
  console.log("raw at", idx, JSON.stringify(raw.slice(idx - 40, idx + 60).replace(/\s+/g, " ")));
  idx += 1;
  n++;
}
if (n === 0) {
  // letter span form?
  console.log("contiguous phrase absent in raw HTML");
  console.log("has Start", raw.includes(">S</span>") && raw.includes("Free"));
}
