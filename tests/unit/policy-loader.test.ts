import { describe, expect, it } from "vitest";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { policySchema } from "@/lib/schemas";

describe("policy loader", () => {
  it("loads two distinct, schema-valid policies", () => {
    const v1 = policySchema.parse(loadPolicy("v1"));
    const v2 = policySchema.parse(loadPolicy("v2"));
    expect(v1.version).toBe("v1");
    expect(v2.version).toBe("v2");
    expect(v1.avoidancePhrases).toEqual([]);
    expect(v2.avoidancePhrases).toContain("cannot eat");
  });

  it("returns a copy rather than shared mutable state", () => {
    const first = loadPolicy("v2");
    first.avoidancePhrases.push("mutation");
    expect(loadPolicy("v2").avoidancePhrases).not.toContain("mutation");
  });
});
