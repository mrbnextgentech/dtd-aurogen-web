import fs from "fs";
import path from "path";
import os from "os";

const docXml = path.join(os.tmpdir(), "digitech-docx", "word", "document.xml");
let x = fs.readFileSync(docXml, "utf8");
x = x
  .replace(/<w:tab[^/]*\/>/g, "\t")
  .replace(/<w:br[^/]*\/>/g, "\n")
  .replace(/<\/w:p>/g, "\n")
  .replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

const out = path.join(os.tmpdir(), "digitech-home.txt");
fs.writeFileSync(out, x);
console.log(out);
console.log("---");
console.log(x);
