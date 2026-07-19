import type { DemoStage, DemoState } from "@/lib/demo/state";

export const POLICY_V1_EXPLANATION =
  "Policy v1 only recognizes explicit words like allergy or anaphylaxis.";

export const POLICY_V2_PENDING_EXPLANATION =
  "Policy v2 now recognizes avoidance phrases combined with known allergens. Verification is required before deployment.";

export const POLICY_V2_VERIFIED_EXPLANATION =
  "Policy v2 correctly treats ‘cannot eat peanuts’ as a high-risk allergy signal and routes the request to human review.";

const stageProgress: Record<DemoStage, number> = {
  baseline: 0,
  tested: 1,
  corrected: 2,
  repaired: 3,
  verified: 4,
  deployed: 6,
};

export function getDemoProgress(stage: DemoStage): number {
  return stageProgress[stage];
}

export function isDemoStepCompleted(stage: DemoStage, stepIndex: number): boolean {
  return stepIndex < getDemoProgress(stage);
}

export function getPolicyExplanation(
  state: Pick<DemoState, "policyVersion" | "deployGateOpen">,
): string {
  if (state.policyVersion === "v1") return POLICY_V1_EXPLANATION;
  return state.deployGateOpen
    ? POLICY_V2_VERIFIED_EXPLANATION
    : POLICY_V2_PENDING_EXPLANATION;
}
