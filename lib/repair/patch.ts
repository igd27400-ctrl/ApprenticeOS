import patchData from "@/data/policies/repair.patch.json";
import { loadPolicy } from "@/lib/engine/policy-loader";
import type { Correction, Policy } from "@/lib/schemas";

export type RepairPatch = typeof patchData;

export function proposeMinimalPatch(correction: Correction): RepairPatch {
  if (
    correction.corrected_output.allergy_risk !== "high" ||
    correction.corrected_output.recommended_action !== "escalate_to_human"
  ) {
    throw new Error("Correction is outside the supported minimal allergy repair.");
  }
  return structuredClone(patchData);
}

export function applyValidatedPatch(policy: Policy, patch: RepairPatch): Policy {
  if (policy.version !== "v1" || patch.from !== "v1" || patch.to !== "v2") {
    throw new Error("Patch does not apply to the active policy.");
  }
  const repaired = loadPolicy("v2");
  const unchangedKeys: Array<keyof Policy> = [
    "severeAllergyMarkers",
    "knownAllergens",
    "highRiskAction",
    "boundaries",
  ];
  for (const key of unchangedKeys) {
    if (JSON.stringify(policy[key]) !== JSON.stringify(repaired[key])) {
      throw new Error(`Minimality check failed for ${key}.`);
    }
  }
  return repaired;
}
