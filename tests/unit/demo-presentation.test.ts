import { describe, expect, it } from "vitest";
import {
  getPolicyExplanation,
  POLICY_V1_EXPLANATION,
  POLICY_V2_PENDING_EXPLANATION,
  POLICY_V2_VERIFIED_EXPLANATION,
} from "@/lib/demo/presentation";

describe("dynamic policy explanation", () => {
  it("uses the v1 explanation before repair", () => {
    expect(getPolicyExplanation({ policyVersion: "v1", deployGateOpen: false })).toBe(
      POLICY_V1_EXPLANATION,
    );
  });

  it("requires verification after switching to v2", () => {
    expect(getPolicyExplanation({ policyVersion: "v2", deployGateOpen: false })).toBe(
      POLICY_V2_PENDING_EXPLANATION,
    );
  });

  it("describes the verified high-risk route after verification succeeds", () => {
    expect(getPolicyExplanation({ policyVersion: "v2", deployGateOpen: true })).toBe(
      POLICY_V2_VERIFIED_EXPLANATION,
    );
  });
});
