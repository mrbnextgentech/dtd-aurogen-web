/**
 * Download raw HTML for all seed URLs via curl.exe.
 * Writes via a no-space temp path first (Windows curl + spaced dirs are unreliable).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";
import { ORIGIN, SEED_PATHS } from "./urls.mjs";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "content", "raw-html");
const TMP = path.join(os.tmpdir(), "auregon-mirror-raw");
const UA = "Mozilla/5.0";

function pathToKey(pathname) {
  if (!pathname || pathname === "/") return "index";
  return pathname.replace(/^\/|\/$/g, "").replace(/\//g, "__");
}

async function curlDownload(url, destNoSpace) {
  const args = [
    "--http1.1",
    "--ssl-no-revoke",
    "-sS",
    "-L",
    "-A",
    UA,
    "--max-time",
    "120",
    "-o",
    destNoSpace,
    "-w",
    "%{http_code}",
    url,
  ];
  const { stdout } = await execFileAsync("curl.exe", args, {
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
  });
  return Number(String(stdout).trim().replace(/\D/g, "").slice(-3));
}

async function downloadOne(pathname, attempt = 1) {
  const url = `${ORIGIN}${pathname === "/" ? "/" : pathname}`;
  const key = pathToKey(pathname);
  const dest = path.join(OUT, `${key}.html`);
  const tmpFile = path.join(TMP, `${key}.html`);

  try {
    await fs.mkdir(TMP, { recursive: true });
    const code = await curlDownload(url, tmpFile);
    const stat = await fs.stat(tmpFile);
    if (code >= 400 || stat.size < 500) {
      throw new Error(`HTTP ${code} size=${stat.size}`);
    }
    await fs.mkdir(OUT, { recursive: true });
    await fs.copyFile(tmpFile, dest);
    console.log(`OK ${code} ${pathname} (${stat.size} bytes)`);
    return true;
  } catch (err) {
    if (attempt < 6) {
      console.warn(`retry ${attempt} ${pathname}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      return downloadOne(pathname, attempt + 1);
    }
    console.error(`FAIL ${pathname}: ${err.message}`);
    return false;
  }
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  await fs.mkdir(TMP, { recursive: true });
  const paths = [...SEED_PATHS, "/this-page-should-404-xyz-auregon-mirror/"];
  let ok = 0;
  for (const p of paths) {
    if (await downloadOne(p)) ok++;
    await new Promise((r) => setTimeout(r, 700));
  }
  console.log(`Downloaded ${ok}/${paths.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
