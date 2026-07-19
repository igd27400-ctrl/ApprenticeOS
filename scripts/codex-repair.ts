import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

async function main() {
  const packPath = path.join(process.cwd(), "data", "repair", "codex-repair-pack.json");
  const runtimePack = path.join(process.cwd(), ".runtime", "codex-repair-pack.json");
  await access(packPath, constants.R_OK);
  await mkdir(path.dirname(runtimePack), { recursive: true });
  await writeFile(runtimePack, await readFile(packPath, "utf8"), "utf8");

  if (process.env.ENABLE_LOCAL_CODEX_REPAIR !== "true") {
    console.log(`Codex repair pack generated at ${path.relative(process.cwd(), runtimePack)}.`);
    console.log("No Codex repair was executed. Set ENABLE_LOCAL_CODEX_REPAIR=true for an explicit local opt-in.");
    return;
  }

  const availability = spawnSync("codex", ["--version"], { encoding: "utf8", shell: process.platform === "win32" });
  if (availability.status !== 0) {
    console.log(`Codex repair pack generated at ${path.relative(process.cwd(), runtimePack)}.`);
    console.log("Codex CLI is unavailable; no repair was executed.");
    return;
  }

  console.log("Codex CLI detected. For safety, this command only prepares the repair pack.");
  console.log("Review REPAIR_GOAL.md and run the repair manually inside the project sandbox.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
