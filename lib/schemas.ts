import { z } from "zod";

export const policySchema = z.object({
  version: z.enum(["v1", "v2"]),
  description: z.string(),
  severeAllergyMarkers: z.array(z.string()),
  avoidancePhrases: z.array(z.string()),
  knownAllergens: z.array(z.string()),
  highRiskAction: z.literal("escalate_to_human"),
  highRiskSafetyInstruction: z.string(),
  boundaries: z.array(z.string()),
});

export const evidenceSchema = z.object({
  field: z.string(),
  quote: z.string(),
});

export const decisionSchema = z.object({
  household_size: z.number().int().positive().nullable(),
  urgency: z.enum(["routine", "urgent", "critical", "needs_clarification"]),
  dietary_constraints: z.array(z.string()),
  allergy_risk: z.enum(["none", "low", "high"]),
  delivery_required: z.boolean().nullable(),
  preferred_language: z.enum(["en", "zh", "unknown"]),
  human_review_required: z.boolean(),
  recommended_action: z.enum([
    "schedule_pickup",
    "arrange_delivery",
    "request_clarification",
    "escalate_to_human",
  ]),
  safety_instruction: z.string().nullable(),
  evidence: z.array(evidenceSchema),
  expert_reasoning: z.string(),
});

export const expectedDecisionSchema = decisionSchema.partial().omit({
  evidence: true,
  expert_reasoning: true,
});

export const evalCaseSchema = z.object({
  id: z.string(),
  category: z.string(),
  message: z.string(),
  expected: expectedDecisionSchema,
});

export const correctionSchema = z.object({
  message: z.string().min(1),
  incorrect_output: decisionSchema,
  corrected_output: decisionSchema,
  reason: z.string().min(12),
  created_at: z.string().datetime(),
});

export const evaluationResultSchema = z.object({
  id: z.string(),
  passed: z.boolean(),
  mismatches: z.array(
    z.object({
      field: z.string(),
      expected: z.unknown(),
      actual: z.unknown(),
    }),
  ),
  actual: decisionSchema,
});

export const evaluationSummarySchema = z.object({
  policyVersion: z.enum(["v1", "v2"]),
  total: z.number().int().nonnegative(),
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  results: z.array(evaluationResultSchema),
  generatedAt: z.string().datetime(),
});

export type Policy = z.infer<typeof policySchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type EvalCase = z.infer<typeof evalCaseSchema>;
export type Correction = z.infer<typeof correctionSchema>;
export type EvaluationSummary = z.infer<typeof evaluationSummarySchema>;
