# ApprenticeOS

> Show it once. Correct it once. Deploy it everywhere.

ApprenticeOS is an evaluation-driven repair loop for a fictional **Food Aid
Coordinator**. It turns one expert correction into a permanent regression test,
applies a minimal policy repair, reruns the complete suite, and blocks deployment
until every evaluation passes.

## Problem

Agent corrections often disappear with the conversation. The same failure can
return because the correction was never converted into a durable acceptance
test, and deployment pipelines rarely know whether an agent’s behavior regressed.

## Solution

ApprenticeOS makes the correction itself part of the release process:

1. Five fictional expert examples establish expected coordination behavior.
2. Policy v1 passes 29 real baseline evaluations.
3. A new request exposes a narrow but serious rule gap.
4. An expert correction is saved as regression #30.
5. Policy v1 now genuinely scores 29/30.
6. A minimal patch creates policy v2.
7. The full suite genuinely scores 30/30.
8. The original request is re-evaluated with source-text evidence.
9. Only then can the Agent Pack be generated.

## The demonstrated correction

Input:

> My mother cannot eat peanuts. We are a family of four. Can we come tomorrow afternoon?

Policy v1 only recognizes explicit terms such as `allergy`, `allergic`, or
`anaphylaxis`. It therefore labels the peanut statement as a low-risk preference
and skips human review.

The expert correction requires high allergy risk, human review,
`escalate_to_human`, and a peanut/cross-contamination warning. Policy v2 adds one
guarded compound signal:

```text
(cannot eat | can't eat | must avoid | 不能吃 | 严禁食用)
AND
(peanut | nuts | shellfish | milk | known Chinese equivalents)
→ high risk + human review + escalation
```

The rule is intentionally narrow; all 29 earlier cases must remain green.

## Why corrections become evals

A natural-language correction is useful once. A regression test is useful on
every release. ApprenticeOS stores the original input, incorrect output, expert
result, reason, timestamp, and executable expectation together. Repair only starts
after that record exists, so the system cannot “fix” the demo without first
creating a lasting check.

## Architecture

```mermaid
flowchart LR
  A[Expert examples] --> B[Policy v1]
  B --> C[New failure]
  C --> D[Human correction]
  D --> E[Regression #30]
  E --> F[Minimal policy repair]
  F --> G[Full evaluation]
  G -->|30/30| H[Deployable Agent Pack]
  G -->|any failure| I[Deployment blocked]
  I --> F
```

- **Next.js App Router** serves the landing page, demo workspace, and APIs.
- **TypeScript + Zod** define and validate policy, decision, correction, and eval contracts.
- **Deterministic engine** provides stable offline classification and authoritative safety checks.
- **Vitest** executes unit and complete demo-flow integration tests.
- **JSZip** builds the gated Agent Pack from actual project artifacts.
- **OpenAI Node SDK** optionally uses the Responses API from the server only.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full data and repair loop.

## Three runtime modes

### Deterministic Demo Mode

Used automatically when `OPENAI_API_KEY` or `OPENAI_MODEL` is absent. No paid API
is needed. Policy loading, correction storage, evaluations, state transitions,
repair validation, deployment gating, and ZIP generation still run for real.
Only language understanding is replaced by reproducible local rules.

### OpenAI Mode

Enabled only when both server environment variables are set. The server calls the
Responses API with structured output and validates the result with Zod. Local
policy evaluation remains authoritative for safety and release behavior. If the
call fails, the API returns a clear warning and uses deterministic mode.

The model name is read from `OPENAI_MODEL`; the repository does not hardcode an
assumed model name.

### Local Codex Repair Mode

The included repair skill and goal constrain work to policy, skill, eval, and test
surfaces. The supplied script generates a complete Repair Pack by default. It does
not claim that Codex ran. Local execution requires an available CLI and explicit
operator opt-in; this environment-safe implementation stops after preparation so
the operator can review the exact scope.

## Safety boundaries

- This is fictional demonstration data; it contains no real personal information.
- The agent organizes information and routes work. It does not diagnose or give medical advice.
- High-risk and uncertain cases are routed to trained human staff.
- API keys remain server-side.
- Model output is never trusted without Zod validation and local policy checks.
- Deployment remains disabled while any active evaluation fails.

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then choose **Launch demo**.
Environment variables are optional for the complete deterministic workflow.

## Commands

```bash
npm run dev          # local application
npm run test         # all unit and integration tests
npm run test:demo    # complete learning-loop integration test
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run build        # production build
npm run verify       # typecheck + lint + tests + production build
npm run evals        # print the baseline evaluation summary
npm run pack         # generate a validated Agent Pack from a complete flow
npm run codex:repair # generate the truthful local Codex Repair Pack
```

## API

`POST /api/agent/evaluate`

```json
{
  "message": "My mother cannot eat peanuts. We are a family of four.",
  "policyVersion": "v2"
}
```

The response contains the Zod-validated decision, policy version, actual runtime
mode, and a warning if OpenAI mode fell back.

## Agent Pack

The downloadable ZIP contains:

```text
agent/
  policy.json
  skill.md
  api-contract.json
  deployment.json
evals/
  baseline.jsonl
  regressions.jsonl
tests/
  evaluation-summary.json
CHANGELOG.md
README.md
```

The pack builder refuses to run unless the active suite contains all 30 cases and
has zero failures.

## Deployment

The app targets Vercel and does not require a database. Set `OPENAI_API_KEY` and
`OPENAI_MODEL` as server environment variables only if OpenAI mode is desired.
On read-only/serverless filesystems, runtime correction artifacts use in-memory
state; the Agent Pack download still contains the generated regression.

## Limitations

- In-memory demo state can reset on a serverless cold start and is not multi-user durable.
- The deterministic parser intentionally covers the demonstrated food-aid domain, not general language.
- Local Codex execution is operator-mediated rather than exposed through a public web endpoint.
- The project does not replace trained staff or medical expertise.

## Future work

- Add signed, durable evaluation ledgers for production teams.
- Run adversarial and multilingual safety eval generation after each correction.
- Add reviewer approval and provenance attestations to Agent Packs.
