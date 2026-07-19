import { NextResponse } from "next/server";
import { getDemoState } from "@/lib/demo/state";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { loadBaselineEvals } from "@/lib/evaluation/loader";
import { runEvaluations } from "@/lib/evaluation/runner";

export async function POST() {
  const state = getDemoState();
  const cases = state.regression ? [...loadBaselineEvals(), state.regression] : loadBaselineEvals();
  const summary = runEvaluations(loadPolicy(state.policyVersion), cases);
  return NextResponse.json(summary);
}
