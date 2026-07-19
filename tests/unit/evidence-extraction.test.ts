import { describe, expect, it } from "vitest";
import { TARGET_MESSAGE } from "@/lib/correction/regression";
import { classifyMessage } from "@/lib/engine/classifier";
import { loadPolicy } from "@/lib/engine/policy-loader";

describe("evidence extraction", () => {
  it("keeps source quotes for household and the learned allergy signal", () => {
    const decision = classifyMessage(TARGET_MESSAGE, loadPolicy("v2"));
    const quotes = decision.evidence.map((item) => item.quote.toLowerCase());
    expect(quotes).toContain("family of four");
    expect(quotes.some((value) => value.includes("cannot eat peanuts"))).toBe(true);
  });
});
