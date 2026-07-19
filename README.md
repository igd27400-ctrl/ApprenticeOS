# ApprenticeOS

> Show it once. Correct it once. Deploy it everywhere.

ApprenticeOS is an evaluation-driven repair loop for a fictional **Food Aid
Coordinator**. It turns one expert correction into a permanent regression test,
applies a minimal policy repair, reruns the complete suite, and blocks deployment
until the repaired behavior has been explicitly verified.

- **OpenAI Build Week track:** Developer Tools
- **Live demo:** [apprenticeos.vercel.app](https://apprenticeos.vercel.app)
- **Source:** [github.com/igd27400-ctrl/ApprenticeOS](https://github.com/igd27400-ctrl/ApprenticeOS)

## What ApprenticeOS does

ApprenticeOS provides a small control plane for teaching, testing, correcting,
repairing, verifying, and packaging an agent workflow. The public demonstration
uses one focused safety case: policy v1 incorrectly treats “cannot eat peanuts”
as a preference. A human correction becomes regression test 30, a minimal policy
change creates policy v2, and a server-side gate refuses to build the Agent Pack
until the original failure is verified as high risk and routed to human review.

## The problem it solves

Agent corrections often disappear with the conversation. The same failure can
return because the correction was never converted into a durable acceptance
test. A team may also deploy a repaired agent after seeing a green aggregate
score without checking whether the exact reported failure was actually fixed.

ApprenticeOS makes the correction part of the release criteria. The system
retains the input, incorrect output, corrected result, expert reason, timestamp,
and executable expectation together.

## Teach → Test → Correct → Repair → Verify → Deploy

1. **Teach** — Five fictional expert examples establish the expected behavior.
2. **Test** — Policy v1 passes 29 baseline evaluations, then fails the new peanut case.
3. **Correct** — A human marks the case as high allergy risk and requires human review.
4. **Repair** — The correction is saved first as regression 30; policy v1 scores 29/30, then a narrow rule creates policy v2.
5. **Verify** — The complete suite scores 30/30, but the gate stays closed until the original request is re-evaluated successfully.
6. **Deploy** — Only the verified result can open the gate and generate the downloadable Agent Pack.

The verified result must contain `allergy_risk = high`,
`human_review = true`, and `action = escalate_to_human` under policy v2.

## Why expert corrections become permanent evaluations

A natural-language correction helps once. An executable regression test protects
every later release. ApprenticeOS will not apply a repair until the correction
has been persisted as an evaluation. That ordering prevents a polished demo from
silently changing behavior without leaving durable evidence of what was learned.

The 29/29, 29/30, and 30/30 counts all come from the same evaluation runner.
They are computed from versioned policy and evaluation data rather than being
hardcoded presentation states.

## Deterministic Demo Mode

The public demo runs in **Deterministic Demo Mode**. It needs no API key and makes
no claim that an online model is being called. Policy loading, classification,
correction capture, evaluation execution, state transitions, repair validation,
deployment gating, and ZIP generation still run as real application logic.
Reproducible local rules replace online language-model inference so judges can
repeat the complete workflow without paid services or private credentials.

The repository also contains an optional server-only OpenAI integration. It is
enabled only when both `OPENAI_API_KEY` and `OPENAI_MODEL` are configured. Any
external model output must pass Zod validation, and local policy checks remain
authoritative. No API key is configured for the current public demonstration.

## How Codex and GPT-5.6 were used

GPT-5.6 Sol, through Codex, participated in product architecture design for the
evaluation-driven learning loop. Codex created the Next.js project, evaluation
engine, versioned policies, deterministic classifier, deployment gate, repair
materials, and Agent Pack builder.

Codex repeatedly ran and repaired TypeScript checks, ESLint, unit tests,
integration tests, and production builds. Human acceptance testing then found
that the deployment gate opened before **Verify learning** and that policy
explanation text did not follow the current state. Codex used that feedback to
repair the state machine, enforce the same gate on the server, and add automated
coverage. Codex also completed WCAG contrast checks and targeted color, button,
hover, active, disabled, and keyboard-focus fixes without redesigning the page.
Finally, Codex assisted with repository preparation, GitHub publication, and
Vercel deployment.

GPT-5.6 and Codex were development tools, not actors inside the public runtime.
The demo does not claim that GPT-5.6 analyzes requests live or that Codex edits
code from the web interface. The public workflow remains deterministic and
repeatable without an API key.

## Human decisions and validation

Human decisions defined the product boundary and remained authoritative:

- selecting the single Food Aid Coordinator vertical and the peanut safety case;
- defining the expected high-risk decision and mandatory human escalation;
- requiring correction persistence before repair and explicit verification before deployment;
- approving the policy v1-to-v2 change and the contents of the Agent Pack;
- choosing the restrained green visual direction and reviewing mobile and desktop usability;
- manually finding the premature gate and stale-copy defects;
- deciding what evidence, limitations, and AI-assistance claims are appropriate for public release.

## Architecture

```mermaid
flowchart LR
  A[Expert examples] --> B[Policy v1]
  B --> C[New failure]
  C --> D[Human correction]
  D --> E[Regression 30]
  E --> F[Minimal policy repair]
  F --> G[Full evaluation suite]
  G --> H[Verify original failure]
  H -->|verified 30/30| I[Deployment gate]
  I --> J[Agent Pack]
  G -->|any failure| K[Deployment blocked]
  H -->|wrong result| K
```

- **Next.js App Router** serves the landing page, demo workspace, and API routes.
- **TypeScript and Zod** define and validate policy, decision, correction, and evaluation contracts.
- **Versioned JSON policies** drive the deterministic classifier.
- **One evaluation runner** computes every visible evaluation count.
- **A server-side state machine** enforces the learning sequence.
- **An independent Agent Pack check** repeats the deployment gate on the server.
- **Vitest** covers units and the complete learning loop.
- **JSZip** packages validated policy, evaluation, skill, and deployment artifacts.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the detailed data flow and repository
map.

## Installation

### Requirements

- Node.js 20 or newer
- npm 10 or newer

### Run locally

```bash
git clone https://github.com/igd27400-ctrl/ApprenticeOS.git
cd ApprenticeOS
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and select **Launch demo**.
No environment file is required for Deterministic Demo Mode.

Optional OpenAI mode is server-only. Copy `.env.example` to `.env.local` and set
the documented variables only if you intentionally want to test that mode.
Never expose `OPENAI_API_KEY` to client code.

## Supported platforms

- Current Chrome, Edge, Firefox, and Safari releases
- Desktop and responsive mobile layouts, including a 390 px viewport
- Windows, macOS, and Linux development environments supported by Node.js 20+
- Vercel for the hosted demonstration

The PowerShell video build helper is intended for Windows. The application itself
is cross-platform.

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
npm run codex:repair # prepare the constrained local Codex Repair Pack
```

## How judges can test it without rebuilding

1. Open [the public demo](https://apprenticeos.vercel.app/demo).
2. Confirm the initial evaluation suite shows **29 / 29** under policy v1.
3. Select **Test new request** and inspect the incorrect low-risk peanut decision.
4. Select **Save correction** and confirm regression 30 makes the suite **29 / 30**.
5. Select **Generate minimal repair** and confirm policy v2 reaches **30 / 30** while the screen still shows **Verification pending**, **Deployment blocked**, and **GATE CLOSED**.
6. Select **Verify learning** and confirm the result becomes high risk, requires human review, and opens the gate.
7. Select **Generate & download Agent Pack** and confirm the Deploy step completes.
8. Select **Reset demo** and confirm policy v1 and 29/29 are restored.

This workflow uses no paid API and requires no account, local checkout, or build.

## Agent Pack

The downloadable ZIP contains the validated policy, skill, API contract,
deployment metadata, baseline evaluations, saved regression, evaluation summary,
README, and changelog. The builder refuses to run unless all 30 active cases pass
and the verified peanut result meets the complete deployment gate.

## Safety and limitations

- All people, messages, and coordination data are fictional.
- The demonstration does not provide medical advice or replace trained staff.
- High-risk and uncertain cases are routed to human review.
- The deterministic parser intentionally covers this food-aid demonstration, not general language.
- In-memory demo state can reset on a serverless cold start and is not durable multi-user storage.
- Parallel visitors may not receive isolated sessions in this demonstration deployment.
- Online model behavior is not demonstrated on the public site.
- Local Codex execution is operator-mediated and is not exposed through a public endpoint.

## License

ApprenticeOS project source is available under the [MIT License](./LICENSE):
Copyright © 2026 Qing Chen.

Third-party dependencies retain their own licenses. The direct dependency set
uses permissive MIT, ISC, or Apache-2.0 terms, plus JSZip's MIT-compatible license
option. Transitive packages and optional platform binaries remain governed by
their included license notices; this project does not relicense them.
