# ApprenticeOS repository guidance

## Product scope

This repository contains one vertical: a fictional Food Aid Coordinator. Do not
generalize it into a multi-industry platform.

## Invariants

- Evaluation counts must come from `lib/evaluation/runner.ts`.
- Policy behavior must come from versioned policy data and the classifier.
- Every correction must be persisted as an eval before a repair is applied.
- Never enable deployment unless the complete active suite has zero failures.
- All external model output must pass Zod validation.
- Never expose `OPENAI_API_KEY` to client code.
- Never claim Codex executed a repair without process evidence.

## Verification

Run `npm run verify` before handoff. For changes to the learning loop, also run
`npm run test:demo`.
