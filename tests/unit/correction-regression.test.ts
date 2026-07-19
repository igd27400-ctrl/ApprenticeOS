import { describe, expect, it } from "vitest";
import { correctionToRegression, CORRECTION_REASON, TARGET_MESSAGE } from "@/lib/correction/regression";
import { classifyMessage } from "@/lib/engine/classifier";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { correctionSchema } from "@/lib/schemas";

describe("correction to regression", () => {
  it("creates permanent regression #30 with expert-controlled safety fields", () => {
    const correction = correctionSchema.parse({
      message: TARGET_MESSAGE,
      incorrect_output: classifyMessage(TARGET_MESSAGE, loadPolicy("v1")),
      corrected_output: classifyMessage(TARGET_MESSAGE, loadPolicy("v2")),
      reason: CORRECTION_REASON,
      created_at: new Date().toISOString(),
    });
    const regression = correctionToRegression(correction);
    expect(regression.id).toBe("regression-030");
    expect(regression.expected).toMatchObject({
      allergy_risk: "high",
      human_review_required: true,
      recommended_action: "escalate_to_human",
    });
  });
});
