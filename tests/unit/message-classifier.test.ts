import { describe, expect, it } from "vitest";
import { TARGET_MESSAGE } from "@/lib/correction/regression";
import { classifyMessage } from "@/lib/engine/classifier";
import { loadPolicy } from "@/lib/engine/policy-loader";

describe("message classifier", () => {
  it("reproduces the intended v1 policy gap", () => {
    const decision = classifyMessage(TARGET_MESSAGE, loadPolicy("v1"));
    expect(decision).toMatchObject({
      household_size: 4,
      allergy_risk: "low",
      human_review_required: false,
      recommended_action: "schedule_pickup",
    });
  });

  it("fixes the target with the minimal v2 compound signal", () => {
    const decision = classifyMessage(TARGET_MESSAGE, loadPolicy("v2"));
    expect(decision).toMatchObject({
      household_size: 4,
      allergy_risk: "high",
      human_review_required: true,
      recommended_action: "escalate_to_human",
      safety_instruction: "Food package must exclude peanuts and possible cross-contamination risks.",
    });
  });

  it("does not escalate a plain preference in v2", () => {
    const decision = classifyMessage("Family of three prefers no peanuts.", loadPolicy("v2"));
    expect(decision.allergy_risk).toBe("low");
    expect(decision.human_review_required).toBe(false);
  });
});
