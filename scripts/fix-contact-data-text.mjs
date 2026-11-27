import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "contact.json"
);
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = page.bodyHtml
  .split('data-text="Start Free Trial"')
  .join('data-text="Get a Quote"')
  .split("data-text='Start Free Trial'")
  .join("data-text='Get a Quote'");
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("remaining", (page.bodyHtml.match(/Start Free Trial/g) || []).length);
