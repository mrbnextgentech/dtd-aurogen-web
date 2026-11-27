import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import https from "node:https";
import { URL } from "node:url";

const execFileAsync = promisify(execFile);

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36";

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function withRetry(fn, attempts = 8) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await sleep(1200 * (i + 1));
    }
  }
  throw lastErr;
}

function nodeGet(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 8) {
      reject(new Error(`Too many redirects for ${url}`));
      return;
    }
    const req = https.get(
      url,
      {
        headers: { "User-Agent": UA, Accept: "*/*" },
        timeout: 120000,
        servername: new URL(url).hostname,
      },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          const next = new URL(res.headers.location, url).href;
          res.resume();
          nodeGet(next, redirects + 1).then(resolve, reject);
          return;
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status,
            buffer: Buffer.concat(chunks),
            finalUrl: url,
          });
        });
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error(`Timeout ${url}`));
    });
  });
}

async function curlToFile(url, destPath, { failOnHttpError = true } = {}) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  const args = [
    "--http1.1",
    "--ssl-no-revoke",
    "-sS",
    "-L",
    "-A",
    UA,
    "--max-time",
    "180",
    "-w",
    "%{http_code}",
    "-o",
    destPath,
    url,
  ];
  const { stdout } = await execFileAsync("curl.exe", args, {
    maxBuffer: 2 * 1024 * 1024,
    encoding: "utf8",
  });
  const code = Number(String(stdout).trim().replace(/\D/g, "").slice(-3));
  if (failOnHttpError && code >= 400) {
    throw new Error(`HTTP ${code} for ${url}`);
  }
  return code || 200;
}

async function nodeToFile(url, destPath, { failOnHttpError = true } = {}) {
  const { status, buffer, finalUrl } = await nodeGet(url);
  if (failOnHttpError && status >= 400) {
    throw new Error(`HTTP ${status} for ${url}`);
  }
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buffer);
  return { status, finalUrl };
}

/**
 * Prefer curl; fall back to Node https on schannel failures.
 */
export async function curlGetText(url, { allowHttpError = false } = {}) {
  return withRetry(async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "auregon-html-"));
    const tmpFile = path.join(tmpDir, "page.html");
    try {
      try {
        await curlToFile(url, tmpFile, { failOnHttpError: !allowHttpError });
        const html = await fs.readFile(tmpFile, "utf8");
        return { html, finalUrl: url };
      } catch (curlErr) {
        const { finalUrl } = await nodeToFile(url, tmpFile, {
          failOnHttpError: !allowHttpError,
        });
        const html = await fs.readFile(tmpFile, "utf8");
        return { html, finalUrl: finalUrl || url };
      }
    } finally {
      try {
        await fs.rm(tmpDir, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
  });
}

export async function curlDownload(url, destPath) {
  return withRetry(async () => {
    try {
      await curlToFile(url, destPath, { failOnHttpError: true });
    } catch {
      await nodeToFile(url, destPath, { failOnHttpError: true });
    }
  });
}
