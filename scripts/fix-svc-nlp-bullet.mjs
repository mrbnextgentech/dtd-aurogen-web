import fs from "fs";
import path from "path";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));

const pairs = [
  [
    "AI-Powered Computer Vision &amp; NLP",
    "Paid advertising is a separate scope",
  ],
  [
    "AI-Powered Computer Vision & NLP",
    "Paid advertising is a separate scope",
  ],
];

let html = page.bodyHtml;
for (const [from, to] of pairs) {
  const n = html.split(from).length - 1;
  if (n) {
    html = html.split(from).join(to);
    console.log(`replaced x${n}: ${from}`);
  }
}

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) fs.writeFileSync(RAW, html);

console.log(
  "remaining vision?",
  html.includes("Computer Vision"),
  "has paid?",
  html.includes("Paid advertising is a separate scope"),
);
