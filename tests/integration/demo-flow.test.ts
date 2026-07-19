import JSZip from "jszip";
import { beforeEach, describe, expect, it } from "vitest";
import { buildAgentPack } from "@/lib/agent-pack/builder";
import {
  getDemoState,
  markPackaged,
  repairPolicy,
  resetDemo,
  saveExpertCorrection,
  testTargetRequest,
  verifyLearning,
} from "@/lib/demo/state";
import {
  getPolicyExplanation,
  isDemoStepCompleted,
  POLICY_V1_EXPLANATION,
  POLICY_V2_PENDING_EXPLANATION,
  POLICY_V2_VERIFIED_EXPLANATION,
} from "@/lib/demo/presentation";

describe("complete ApprenticeOS demo flow", () => {
  beforeEach(() => resetDemo());

  it("proves the correction → eval → repair → verify → deploy loop", async () => {
    const baseline = getDemoState();
    expect(baseline.currentSummary).toMatchObject({ passed: 29, total: 29, failed: 0 });
    expect(baseline).toMatchObject({
      policyVersion: "v1",
      verificationCompleted: false,
      deployGateOpen: false,
      agentPackGenerated: false,
      flowStatus: "in_progress",
      deploymentStatus: "blocked",
    });
    expect(getPolicyExplanation(baseline)).toBe(POLICY_V1_EXPLANATION);

    const tested = testTargetRequest();
    expect(tested.currentDecision).toMatchObject({
      allergy_risk: "low",
      human_review_required: false,
    });

    const corrected = await saveExpertCorrection();
    expect(corrected.regression?.id).toBe("regression-030");
    expect(corrected.currentSummary).toMatchObject({ passed: 29, total: 30, failed: 1 });

    const repaired = repairPolicy();
    expect(repaired.policyVersion).toBe("v2");
    expect(repaired.currentSummary).toMatchObject({ passed: 30, total: 30, failed: 0 });
    expect(repaired.verificationCompleted).toBe(false);
    expect(repaired.deployGateOpen).toBe(false);
    expect(repaired.deploymentStatus).toBe("blocked");
    expect(getPolicyExplanation(repaired)).toBe(POLICY_V2_PENDING_EXPLANATION);
    await expect(buildAgentPack(repaired)).rejects.toThrow("verification");

    const verified = verifyLearning();
    expect(verified.verificationCompleted).toBe(true);
    expect(verified.deployGateOpen).toBe(true);
    expect(verified.deploymentStatus).toBe("ready");
    expect(verified.currentDecision).toMatchObject({
      household_size: 4,
      allergy_risk: "high",
      human_review_required: true,
      recommended_action: "escalate_to_human",
    });
    expect(verified.currentDecision?.evidence.some((item) => item.quote.includes("cannot eat peanuts"))).toBe(true);
    expect(getPolicyExplanation(verified)).toBe(POLICY_V2_VERIFIED_EXPLANATION);

    const pack = await buildAgentPack(verified);
    const zip = await JSZip.loadAsync(pack);
    expect(zip.file("tests/evaluation-summary.json")).not.toBeNull();

    const deployed = markPackaged();
    expect(deployed).toMatchObject({
      stage: "deployed",
      flowStatus: "completed",
      agentPackGenerated: true,
      deployGateOpen: true,
      deploymentStatus: "packaged",
    });
    expect(isDemoStepCompleted(deployed.stage, 5)).toBe(true);

    const reset = resetDemo();
    expect(reset).toMatchObject({
      stage: "baseline",
      flowStatus: "in_progress",
      policyVersion: "v1",
      verificationCompleted: false,
      deployGateOpen: false,
      agentPackGenerated: false,
      deploymentStatus: "blocked",
    });
    expect(reset.currentSummary).toMatchObject({ passed: 29, total: 29, failed: 0 });
    expect(isDemoStepCompleted(reset.stage, 5)).toBe(false);
  });
});
