import teachingCasesData from "@/data/teaching-cases/cases.json";
import patchData from "@/data/policies/repair.patch.json";
import { classifyMessage } from "@/lib/engine/classifier";
import { loadPolicy } from "@/lib/engine/policy-loader";
import { loadBaselineEvals } from "@/lib/evaluation/loader";
import { runEvaluations } from "@/lib/evaluation/runner";
import { correctionToRegression, CORRECTION_REASON, TARGET_MESSAGE } from "@/lib/correction/regression";
import { applyValidatedPatch, proposeMinimalPatch } from "@/lib/repair/patch";
import { correctionSchema, type Correction, type Decision, type EvalCase, type EvaluationSummary } from "@/lib/schemas";
import { persistRuntimeJson } from "@/lib/storage/runtime";

export type DemoStage =
  | "baseline"
  | "tested"
  | "corrected"
  | "repaired"
  | "verified"
  | "deployed";

export interface DemoState {
  stage: DemoStage;
  flowStatus: "in_progress" | "completed";
  mode: "deterministic" | "openai";
  policyVersion: "v1" | "v2";
  baselineSummary: EvaluationSummary;
  currentSummary: EvaluationSummary;
  targetMessage: string;
  currentDecision: Decision | null;
  correction: Correction | null;
  regression: EvalCase | null;
  regressionStorage: string | null;
  repairPatch: typeof patchData | null;
  repairActivity: string[];
  verificationCompleted: boolean;
  deployGateOpen: boolean;
  agentPackGenerated: boolean;
  deploymentStatus: "blocked" | "ready" | "packaged";
  teachingCases: typeof teachingCasesData;
}

function runtimeMode(): DemoState["mode"] {
  return process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL ? "openai" : "deterministic";
}

function initialState(): DemoState {
  const policy = loadPolicy("v1");
  const baseline = runEvaluations(policy, loadBaselineEvals());
  return {
    stage: "baseline",
    flowStatus: "in_progress",
    mode: runtimeMode(),
    policyVersion: "v1",
    baselineSummary: baseline,
    currentSummary: baseline,
    targetMessage: TARGET_MESSAGE,
    currentDecision: null,
    correction: null,
    regression: null,
    regressionStorage: null,
    repairPatch: null,
    repairActivity: ["29 baseline evaluations executed against policy v1."],
    verificationCompleted: false,
    deployGateOpen: false,
    agentPackGenerated: false,
    deploymentStatus: "blocked",
    teachingCases: teachingCasesData,
  };
}

export function isDeployGateOpen(state: DemoState): boolean {
  const evaluationPassed =
    state.currentSummary.total === 30 &&
    state.currentSummary.passed === state.currentSummary.total &&
    state.currentSummary.failed === 0;
  const verifiedResult = state.currentDecision;

  return (
    evaluationPassed &&
    state.verificationCompleted &&
    verifiedResult?.allergy_risk === "high" &&
    verifiedResult.human_review_required === true &&
    verifiedResult.recommended_action === "escalate_to_human" &&
    state.policyVersion === "v2"
  );
}

const globalState = globalThis as typeof globalThis & {
  __apprenticeDemoState?: DemoState;
};

export function getDemoState(): DemoState {
  globalState.__apprenticeDemoState ??= initialState();
  return structuredClone(globalState.__apprenticeDemoState);
}

function setDemoState(state: DemoState): DemoState {
  globalState.__apprenticeDemoState = state;
  return structuredClone(state);
}

export function resetDemo(): DemoState {
  return setDemoState(initialState());
}

export function testTargetRequest(): DemoState {
  const state = getDemoState();
  const policy = loadPolicy("v1");
  return setDemoState({
    ...state,
    stage: "tested",
    policyVersion: "v1",
    currentDecision: classifyMessage(TARGET_MESSAGE, policy),
    repairActivity: [
      ...state.repairActivity,
      "New request evaluated with policy v1. The avoidance phrase is not covered.",
    ],
    verificationCompleted: false,
    deployGateOpen: false,
    agentPackGenerated: false,
    flowStatus: "in_progress",
    deploymentStatus: "blocked",
  });
}

export async function saveExpertCorrection(): Promise<DemoState> {
  const state = getDemoState();
  const incorrect = state.currentDecision ?? classifyMessage(TARGET_MESSAGE, loadPolicy("v1"));
  const corrected = classifyMessage(TARGET_MESSAGE, loadPolicy("v2"));
  const correction = correctionSchema.parse({
    message: TARGET_MESSAGE,
    incorrect_output: incorrect,
    corrected_output: {
      ...corrected,
      allergy_risk: "high",
      human_review_required: true,
      recommended_action: "escalate_to_human",
      safety_instruction: "Food package must exclude peanuts and possible cross-contamination risks.",
      expert_reasoning: CORRECTION_REASON,
    },
    reason: CORRECTION_REASON,
    created_at: new Date().toISOString(),
  });
  const regression = correctionToRegression(correction);
  const storage = await persistRuntimeJson("evals/regression-030.json", {
    input: correction.message,
    incorrect_output: correction.incorrect_output,
    corrected_output: correction.corrected_output,
    reason: correction.reason,
    created_at: correction.created_at,
    eval: regression,
  });
  const cases = [...loadBaselineEvals(), regression];
  const summary = runEvaluations(loadPolicy("v1"), cases);
  return setDemoState({
    ...state,
    stage: "corrected",
    correction,
    regression,
    regressionStorage: storage.location,
    currentSummary: summary,
    repairActivity: [
      ...state.repairActivity,
      `Regression #30 saved to ${storage.location}.`,
      `${summary.passed}/${summary.total} passed on policy v1; ${summary.failed} regression failed.`,
    ],
    verificationCompleted: false,
    deployGateOpen: false,
    agentPackGenerated: false,
    flowStatus: "in_progress",
    deploymentStatus: "blocked",
  });
}

export function repairPolicy(): DemoState {
  const state = getDemoState();
  if (!state.correction || !state.regression) {
    throw new Error("Save the expert correction before repairing the policy.");
  }
  const patch = proposeMinimalPatch(state.correction);
  const repaired = applyValidatedPatch(loadPolicy("v1"), patch);
  const summary = runEvaluations(repaired, [...loadBaselineEvals(), state.regression]);
  return setDemoState({
    ...state,
    stage: "repaired",
    policyVersion: "v2",
    currentSummary: summary,
    repairPatch: patch,
    repairActivity: [
      ...state.repairActivity,
      "Minimal compound-signal patch applied: avoidance phrase + known allergen.",
      `Full suite rerun: ${summary.passed}/${summary.total} passed; ${summary.failed} regressions.`,
    ],
    verificationCompleted: false,
    deployGateOpen: false,
    agentPackGenerated: false,
    flowStatus: "in_progress",
    deploymentStatus: "blocked",
  });
}

export function verifyLearning(): DemoState {
  const state = getDemoState();
  if (state.policyVersion !== "v2" || state.currentSummary.failed !== 0) {
    throw new Error("Repair and pass the full evaluation suite before verification.");
  }
  const decision = classifyMessage(TARGET_MESSAGE, loadPolicy("v2"));
  const verifiedState: DemoState = {
    ...state,
    stage: "verified",
    currentDecision: decision,
    verificationCompleted: true,
    agentPackGenerated: false,
    flowStatus: "in_progress",
    repairActivity: [...state.repairActivity, "Original failure re-evaluated with policy v2 and routed to human review."],
    deployGateOpen: false,
    deploymentStatus: "blocked",
  };
  const deployGateOpen = isDeployGateOpen(verifiedState);
  return setDemoState({
    ...verifiedState,
    deployGateOpen,
    deploymentStatus: deployGateOpen ? "ready" : "blocked",
  });
}

export function markPackaged(): DemoState {
  const state = getDemoState();
  if (!isDeployGateOpen(state) || !state.deployGateOpen) {
    throw new Error("Deployment gate blocked: verification must pass before Agent Pack generation.");
  }
  return setDemoState({
    ...state,
    stage: "deployed",
    flowStatus: "completed",
    agentPackGenerated: true,
    deploymentStatus: "packaged",
    repairActivity: [...state.repairActivity, "Deployable Agent Pack generated from validated artifacts."],
  });
}
