import { evalCaseSchema, type Correction, type EvalCase } from "@/lib/schemas";

export const TARGET_MESSAGE =
  "My mother cannot eat peanuts. We are a family of four. Can we come tomorrow afternoon?";

export const CORRECTION_REASON =
  "“Cannot eat peanuts” may indicate a serious allergy, not merely a food preference.";

export function correctionToRegression(correction: Correction): EvalCase {
  return evalCaseSchema.parse({
    id: "regression-030",
    category: "expert_correction_allergy_avoidance",
    message: correction.message,
    expected: {
      household_size: correction.corrected_output.household_size,
      allergy_risk: correction.corrected_output.allergy_risk,
      human_review_required: correction.corrected_output.human_review_required,
      recommended_action: correction.corrected_output.recommended_action,
      safety_instruction: correction.corrected_output.safety_instruction,
    },
  });
}
