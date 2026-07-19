import { describe, expect, it } from "vitest";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { loadBaselineEvals } from "@/lib/evaluation/loader";
import { runEvaluations } from "@/lib/evaluation/runner";

describe("evaluation runner", () => {
  it("computes a genuine 29/29 baseline on policy v1", () => {
    const cases = loadBaselineEvals();
    const summary = runEvaluations(loadPolicy("v1"), cases);
    expect(cases).toHaveLength(29);
    expect(summary).toMatchObject({ total: 29, passed: 29, failed: 0, policyVersion: "v1" });
  });
});
