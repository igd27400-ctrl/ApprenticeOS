# ApprenticeOS delivery plan

## Phase 1 — Stable core

Status: complete.

- Define Zod-validated policy, decision, correction, and evaluation contracts.
- Create five fictional expert teaching cases and 29 fictional baseline evals.
- Implement deterministic policy v1, the intentional phrase-coverage gap, and policy v2.
- Persist a human correction as regression #30, prove 29/30 on v1, then 30/30 on v2.

## Phase 2 — Clickable demo

Status: complete.

- Build a focused landing page and a continuous Teach → Test → Correct → Repair → Verify → Deploy workspace.
- Connect every action to server routes and expose the real evaluation summary.
- Gate deployment on the evaluation result and generate a downloadable Agent Pack ZIP.

## Phase 3 — OpenAI mode

Status: complete.

- Use the server-only Responses API when `OPENAI_API_KEY` and `OPENAI_MODEL` are set.
- Request structured output, validate every model response with Zod, and fall back clearly.
- Keep local policy evaluation authoritative.

## Phase 4 — Codex repair

Status: complete.

- Provide a constrained local repair skill and repair goal.
- Only execute when the local CLI and an explicit opt-in are available.
- Otherwise generate a truthful Codex Repair Pack; never claim a repair ran.

## Phase 5 — Quality and submission

Status: complete.

- Cover policy loading, classification, evidence, correction, patching, runner, gate, ZIP, and full demo flow.
- Run typecheck, lint, tests, production build, and the complete verify command.
- Finish English/Chinese READMEs, architecture, 90-second demo script, Devpost copy, and recording checklist.
