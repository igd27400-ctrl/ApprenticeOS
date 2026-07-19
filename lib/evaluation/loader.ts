import { readFileSync } from "node:fs";
import path from "node:path";
import { evalCaseSchema, type EvalCase } from "@/lib/schemas";

export function loadBaselineEvals(): EvalCase[] {
  const file = readFileSync(path.join(process.cwd(), "data", "evals", "baseline.jsonl"), "utf8");
  return file
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => evalCaseSchema.parse(JSON.parse(line)));
}
