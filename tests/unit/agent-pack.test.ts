import JSZip from "jszip";
import { beforeEach, describe, expect, it } from "vitest";
import { buildAgentPack } from "@/lib/agent-pack/builder";
import { repairPolicy, resetDemo, saveExpertCorrection, verifyLearning } from "@/lib/demo/state";

describe("Agent Pack generation", () => {
  beforeEach(() => resetDemo());

  it("contains the actual deployable policy, skill, evals, and summary", async () => {
    await saveExpertCorrection();
    repairPolicy();
    const pack = await buildAgentPack(verifyLearning());
    const zip = await JSZip.loadAsync(pack);
    const names = Object.keys(zip.files);
    expect(names).toEqual(
      expect.arrayContaining([
        "agent/policy.json",
        "agent/skill.md",
        "agent/api-contract.json",
        "agent/deployment.json",
        "evals/baseline.jsonl",
        "evals/regressions.jsonl",
        "tests/evaluation-summary.json",
        "CHANGELOG.md",
        "README.md",
      ]),
    );
    const policy = JSON.parse(await zip.file("agent/policy.json")!.async("string"));
    expect(policy.version).toBe("v2");
  });
});
