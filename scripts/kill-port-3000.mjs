import { execSync } from "node:child_process";

try {
  const out = execSync("netstat -ano", { encoding: "utf8" });
  const pids = new Set();
  for (const line of out.split(/\r?\n/)) {
    if (!line.includes(":3000") || !line.includes("LISTENING")) continue;
    const parts = line.trim().split(/\s+/);
    const pid = parts[parts.length - 1];
    if (/^\d+$/.test(pid)) pids.add(pid);
  }
  for (const pid of pids) {
    try {
      execSync(`taskkill /PID ${pid} /F`, { stdio: "inherit" });
    } catch {
      console.log("could not kill", pid);
    }
  }
  if (!pids.size) console.log("no listener on 3000");
} catch (e) {
  console.error(e.message);
}
