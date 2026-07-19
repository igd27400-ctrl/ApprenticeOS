import { resetDemo } from "@/lib/demo/state";

const state = resetDemo();
console.log(`Demo reset: ${state.currentSummary.passed}/${state.currentSummary.total} passed on ${state.policyVersion}.`);
