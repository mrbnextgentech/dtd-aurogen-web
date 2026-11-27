import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SEED_PATHS, ORIGIN } from "./urls.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outBat = "C:\\Users\\Os\\AppData\\Local\\Temp\\auregon-dl\\run-all.bat";
const htmlDir = "C:\\Users\\Os\\AppData\\Local\\Temp\\auregon-dl\\html";
const copyDir = path.resolve(__dirname, "../content/raw-html");

function key(p) {
  if (!p || p === "/") return "index";
  return p.replace(/^\/|\/$/g, "").replace(/\//g, "__");
}

const paths = [...SEED_PATHS, "/this-page-should-404-xyz-auregon-mirror/"];
const lines = [
  "@echo off",
  "setlocal EnableDelayedExpansion",
  `if not exist "${htmlDir}" mkdir "${htmlDir}"`,
  `if not exist "${copyDir}" mkdir "${copyDir}"`,
  "set OK=0",
  "set FAIL=0",
];

for (const p of paths) {
  const k = key(p);
  const url = `${ORIGIN}${p === "/" ? "/" : p}`;
  const dest = `${htmlDir}\\${k}.html`;
  const copy = path.join(copyDir, `${k}.html`);
  lines.push(`echo Fetching ${p}`);
  lines.push(
    `curl.exe --http1.1 --ssl-no-revoke -sS -L -A "Mozilla/5.0" --retry 5 --retry-delay 2 --max-time 120 -o "${dest}" -w "%%{http_code}" "${url}" > "${htmlDir}\\${k}.code"`
  );
  lines.push(`set /p CODE=<"${htmlDir}\\${k}.code"`);
  lines.push(
    `if "!CODE!"=="200" (copy /Y "${dest}" "${copy}" >nul & echo OK ${p} & set /a OK+=1) else (echo FAIL ${p} code=!CODE! & set /a FAIL+=1)`
  );
  lines.push("ping -n 2 127.0.0.1 >nul");
}

lines.push("echo DONE ok=%OK% fail=%FAIL%");
fs.mkdirSync(path.dirname(outBat), { recursive: true });
fs.writeFileSync(outBat, lines.join("\r\n"), "utf8");
console.log(`Wrote ${outBat} (${paths.length} urls)`);
