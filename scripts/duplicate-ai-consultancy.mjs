import fs from "fs";
import path from "path";

const root = process.cwd();
const srcPath = path.join(root, "content/pages/home-ai-consulting.json");
const destPage = path.join(root, "content/pages/ai-consultancy.json");
const destRaw = path.join(root, "content/raw-html/ai-consultancy.html");
const manifestPath = path.join(root, "content/manifest.json");

const src = JSON.parse(fs.readFileSync(srcPath, "utf8"));

const dup = {
  ...src,
  path: "/ai-consultancy/",
  sourceUrl: "https://auregon.bravisthemes.com/ai-consultancy/",
  finalUrl: "https://auregon.bravisthemes.com/ai-consultancy/",
  title: "DigiTechDev | Digital Services — AI Consultancy",
  mirroredAt: new Date().toISOString(),
};

fs.writeFileSync(destPage, JSON.stringify(dup));
fs.writeFileSync(destRaw, dup.bodyHtml);

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const exists = (manifest.pages || []).some((p) => p.path === "/ai-consultancy/");
if (!exists) {
  manifest.pages.push({
    path: "/ai-consultancy/",
    slug: "ai-consultancy.json",
    title: dup.title,
    file: "ai-consultancy.json",
  });
  manifest.pages.sort((a, b) => a.path.localeCompare(b.path));
  manifest.count = manifest.pages.length;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

console.log("Duplicated home-ai-consulting -> /ai-consultancy/");
console.log("Page file:", destPage);
console.log("Title:", dup.title);
