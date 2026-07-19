import JSZip from "jszip";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { isDeployGateOpen, type DemoState } from "@/lib/demo/state";

export async function buildAgentPack(state: DemoState): Promise<Buffer> {
  if (!isDeployGateOpen(state) || !state.deployGateOpen || !state.regression) {
    throw new Error("Agent Pack gate blocked: evaluation and verification must both pass.");
  }

  const [skill, baseline, changelog, readme] = await Promise.all([
    readFile(path.join(process.cwd(), "skills", "apprentice-repair", "SKILL.md"), "utf8"),
    readFile(path.join(process.cwd(), "data", "evals", "baseline.jsonl"), "utf8"),
    readFile(path.join(process.cwd(), "CHANGELOG.md"), "utf8"),
    readFile(path.join(process.cwd(), "README.md"), "utf8"),
  ]);

  const zip = new JSZip();
  zip.file("agent/policy.json", JSON.stringify(loadPolicy("v2"), null, 2));
  zip.file("agent/skill.md", skill);
  zip.file(
    "agent/api-contract.json",
    JSON.stringify(
      {
        endpoint: "/api/agent/evaluate",
        method: "POST",
        request: { message: "string", policyVersion: "v1 | v2 (optional, defaults to v2)" },
        response: { decision: "Decision", mode: "deterministic | openai", warning: "string (optional)" },
      },
      null,
      2,
    ),
  );
  zip.file(
    "agent/deployment.json",
    JSON.stringify(
      {
        status: "ready",
        policyVersion: "v2",
        evaluation: {
          passed: state.currentSummary.passed,
          total: state.currentSummary.total,
          failed: state.currentSummary.failed,
        },
        generatedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
  zip.file("evals/baseline.jsonl", baseline);
  zip.file("evals/regressions.jsonl", `${JSON.stringify(state.regression)}\n`);
  zip.file("tests/evaluation-summary.json", JSON.stringify(state.currentSummary, null, 2));
  zip.file("CHANGELOG.md", changelog);
  zip.file("README.md", readme);
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } });
}
