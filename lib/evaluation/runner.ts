import { classifyMessage } from "@/lib/engine/classifier";
import type { EvalCase, EvaluationSummary, Policy } from "@/lib/schemas";
import { evaluationSummarySchema } from "@/lib/schemas";

export function runEvaluations(policy: Policy, cases: EvalCase[]): EvaluationSummary {
  const results = cases.map((testCase) => {
    const actual = classifyMessage(testCase.message, policy);
    const mismatches = Object.entries(testCase.expected)
      .filter(([field, expected]) => {
        const value = actual[field as keyof typeof actual];
        return JSON.stringify(value) !== JSON.stringify(expected);
      })
      .map(([field, expected]) => ({
        field,
        expected,
        actual: actual[field as keyof typeof actual],
      }));
    return {
      id: testCase.id,
      passed: mismatches.length === 0,
      mismatches,
      actual,
    };
  });

  return evaluationSummarySchema.parse({
    policyVersion: policy.version,
    total: results.length,
    passed: results.filter((result) => result.passed).length,
    failed: results.filter((result) => !result.passed).length,
    results,
    generatedAt: new Date().toISOString(),
  });
}
