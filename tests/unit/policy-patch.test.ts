import { describe, expect, it } from "vitest";
import { correctionSchema } from "@/lib/schemas";
import { TARGET_MESSAGE, CORRECTION_REASON } from "@/lib/correction/regression";
import { classifyMessage } from "@/lib/engine/classifier";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { applyValidatedPatch, proposeMinimalPatch } from "@/lib/repair/patch";

describe("policy patch", () => {
  it("changes only the approved compound allergy behavior", () => {
    const v1 = loadPolicy("v1");
    const correction = correctionSchema.parse({
      message: TARGET_MESSAGE,
      incorrect_output: classifyMessage(TARGET_MESSAGE, v1),
      corrected_output: classifyMessage(TARGET_MESSAGE, loadPolicy("v2")),
      reason: CORRECTION_REASON,
      created_at: new Date().toISOString(),
    });
    const v2 = applyValidatedPatch(v1, proposeMinimalPatch(correction));
    expect(v2.version).toBe("v2");
    expect(v2.avoidancePhrases).toContain("cannot eat");
    expect(v2.knownAllergens).toEqual(v1.knownAllergens);
    expect(v2.severeAllergyMarkers).toEqual(v1.severeAllergyMarkers);
    expect(v2.boundaries).toEqual(v1.boundaries);
  });
});
