import { beforeEach, describe, expect, it } from "vitest";
import { buildAgentPack } from "@/lib/agent-pack/builder";
import { POST as deployAgentPack } from "@/app/api/demo/deploy/route";
import {
  getDemoState,
  repairPolicy,
  resetDemo,
  saveExpertCorrection,
  verifyLearning,
} from "@/lib/demo/state";

describe("deployment gate", () => {
  beforeEach(() => resetDemo());

  it("blocks packaging before all 30 evaluations pass", async () => {
    await expect(buildAgentPack(getDemoState())).rejects.toThrow("gate blocked");
  });

  it("stays closed after 30/30 repair until verification completes", async () => {
    await saveExpertCorrection();
    const repaired = repairPolicy();
    expect(repaired.currentSummary).toMatchObject({ passed: 30, total: 30, failed: 0 });
    expect(repaired.verificationCompleted).toBe(false);
    expect(repaired.deployGateOpen).toBe(false);
    expect(repaired.deploymentStatus).toBe("blocked");
    await expect(buildAgentPack(repaired)).rejects.toThrow("verification");

    const response = await deployAgentPack();
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("verification"),
    });
  });

  it("opens only after the verified result satisfies every safety condition", async () => {
    await saveExpertCorrection();
    repairPolicy();
    const verified = verifyLearning();

    expect(verified.verificationCompleted).toBe(true);
    expect(verified.deployGateOpen).toBe(true);
    expect(verified.deploymentStatus).toBe("ready");
    expect(verified.currentDecision).toMatchObject({
      allergy_risk: "high",
      human_review_required: true,
      recommended_action: "escalate_to_human",
    });
    await expect(buildAgentPack(verified)).resolves.toBeInstanceOf(Buffer);
  });
});
