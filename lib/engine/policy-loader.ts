import policyV1Data from "@/data/policies/policy.v1.json";
import policyV2Data from "@/data/policies/policy.v2.json";
import { type Policy, policySchema } from "@/lib/schemas";

const policies = {
  v1: policySchema.parse(policyV1Data),
  v2: policySchema.parse(policyV2Data),
} satisfies Record<Policy["version"], Policy>;

export function loadPolicy(version: Policy["version"]): Policy {
  return structuredClone(policies[version]);
}
