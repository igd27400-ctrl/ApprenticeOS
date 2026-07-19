import { writeFile } from "node:fs/promises";
import { buildAgentPack } from "@/lib/agent-pack/builder";
import { repairPolicy, resetDemo, saveExpertCorrection, verifyLearning } from "@/lib/demo/state";

async function main() {
  resetDemo();
  await saveExpertCorrection();
  repairPolicy();
  const state = verifyLearning();
  const pack = await buildAgentPack(state);
  await writeFile("apprenticeos-agent-pack.zip", pack);
  console.log(`Generated apprenticeos-agent-pack.zip (${pack.byteLength} bytes).`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
