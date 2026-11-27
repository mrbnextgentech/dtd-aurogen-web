import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const h = fs.readFileSync(path.join(os.tmpdir(), "about-check.html"), "utf8");
const checks = [
  "Welcome to DigiTechDev",
  "Innovating Digital Solutions",
  "Strategic Creativity",
  "Initial Client Acquisition",
  "Completed Projects",
  "Akif Sattar",
  "Sana",
  "Let's Connect",
  "Website & App Development",
  "admin@digitechdev.com",
  "Auregon",
  "Since 2005",
];
for (const s of checks) console.log(s, h.includes(s));
