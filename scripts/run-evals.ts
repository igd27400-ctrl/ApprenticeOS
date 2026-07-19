import { loadPolicy } from "@/lib/engine/policy-loader";
import { loadBaselineEvals } from "@/lib/evaluation/loader";
import { runEvaluations } from "@/lib/evaluation/runner";

const requested = process.argv[2] === "v2" ? "v2" : "v1";
const summary = runEvaluations(loadPolicy(requested), loadBaselineEvals());
console.log(JSON.stringify(summary, null, 2));
process.exitCode = summary.failed === 0 ? 0 : 1;
