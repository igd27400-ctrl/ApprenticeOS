# ApprenticeOS

## Project name

ApprenticeOS

## One-line pitch

Turn expert corrections into permanent evaluations for safer, test-gated AI
agent releases.

## Track

Developer Tools

## Inspiration

Agents can acknowledge a correction in one conversation and repeat the same
failure later. Expert feedback is valuable, but it often remains transient text
instead of becoming part of the release criteria. We wanted a correction to
create durable engineering evidence: an executable evaluation that can block
every unsafe future release.

## What it does

ApprenticeOS demonstrates one focused vertical, a fictional Food Aid Coordinator.
Policy v1 passes 29 baseline evaluations but incorrectly treats “cannot eat
peanuts” as a normal preference. A human corrects the structured result to high
allergy risk with mandatory human review.

The correction becomes regression test 30 before any repair is allowed. Policy
v1 then scores 29/30. A minimal compound-signal rule creates policy v2 and the
complete suite reaches 30/30. The deployment gate remains closed until the
original request is explicitly re-evaluated and produces the correct high-risk
escalation. Only then can ApprenticeOS generate an inspectable Agent Pack.

## How we built it

The application uses Next.js App Router, React, TypeScript, Zod, Vitest, JSZip,
and versioned JSON data. A deterministic classifier reads the active policy. One
evaluation runner computes all visible scores. A server-side state machine
enforces Teach → Test → Correct → Repair → Verify → Deploy, while the Agent Pack
endpoint independently repeats the deployment gate.

The downloadable pack includes the validated policy, skill, API contract,
deployment metadata, baseline evaluations, permanent regression, evaluation
summary, README, and changelog.

## How Codex was used

Codex was the engineering environment used to create the Next.js project,
evaluation contracts, deterministic engine, policy versions, repair workflow,
interactive demo, test suites, and Agent Pack builder. It repeatedly ran and
fixed TypeScript, ESLint, unit tests, integration tests, and production builds.

Human acceptance testing found two important issues: the gate opened after
Repair instead of after Verify, and policy explanation text did not follow the
current state. Codex implemented the human-requested fixes, enforced the gate
again at the server endpoint, and added automated regression coverage. Codex
also performed WCAG contrast checks and targeted accessibility fixes, then
assisted with GitHub publication and Vercel deployment.

The repository includes constrained Codex repair materials, but the public web
demo does not claim that Codex edits code or performs a live repair.

## How GPT-5.6 was used

GPT-5.6 Sol, through Codex, participated in product architecture design and the
engineering work described above. It helped reason about evaluation permanence,
state-machine invariants, server-side deployment enforcement, testing strategy,
documentation, and submission preparation.

GPT-5.6 is not claimed as the public demo's runtime model. The current deployment
uses Deterministic Demo Mode and needs no API key. It does not imply that GPT-5.6
is analyzing the peanut request or changing code in real time.

## Human decisions and validation

Humans selected the Food Aid Coordinator vertical, defined the peanut safety
case, approved the expected high-risk escalation, and required correction
persistence before repair plus explicit verification before deployment. Humans
also chose the product's restrained green design, reviewed mobile and desktop
usability, performed acceptance testing, identified the premature gate and stale
copy defects, and decided which AI-assistance claims were accurate enough for
public release.

## Challenges

The main challenge was creating a short, polished demonstration without faking
its critical states. The 29/29, 29/30, and 30/30 numbers had to come from one
evaluation runner. The correction had to exist before the repair. A green suite
could not open the gate until the exact original failure was verified. The same
experience also had to run without paid APIs or private credentials.

## Accomplishments

- A reproducible expert-correction loop that works without an API key
- A permanent regression created before repair
- Real 29/29, 29/30, and 30/30 evaluation transitions
- A minimal versioned policy change that preserves earlier behavior
- Frontend and server-side deployment gates
- Explicit verification of the originally reported failure
- A downloadable, inspectable Agent Pack
- Unit, integration, lint, type, build, and accessibility validation

## What we learned

The useful unit of agent learning is not “the model acknowledged a correction.”
It is “the system can rerun that correction forever and refuse unsafe releases.”
Evaluation memory, explicit verification, and deployable evidence make expert
feedback operational.

## What's next

We would add durable per-user evaluation ledgers, signed reviewer approvals,
adversarial multilingual evaluation generation, repair provenance attestations,
and production-grade isolation for concurrent teams.

## Demo URL

https://apprenticeos.vercel.app

## GitHub URL

https://github.com/igd27400-ctrl/ApprenticeOS

## Testing instructions

1. Open `https://apprenticeos.vercel.app/demo`.
2. Confirm policy v1 starts at 29/29.
3. Test the peanut request and inspect the incorrect low-risk result.
4. Save the correction and confirm regression 30 makes the score 29/30.
5. Generate the repair and confirm policy v2 reaches 30/30 while the gate remains closed.
6. Verify learning and confirm high risk, human review, escalation, and an open gate.
7. Generate the Agent Pack and confirm the Deploy step completes.
8. Reset the demo and confirm the initial state returns.

No rebuild, account, API key, or paid service is required.

## Safety and limitations

All people and requests shown are fictional. ApprenticeOS does not diagnose
allergies or replace trained staff; high-risk and uncertain cases are routed to
human review. The deterministic parser covers the demonstrated food-aid domain,
not arbitrary language. Demo state is in-memory, can reset on a serverless cold
start, and is not durable multi-user storage. The public site does not demonstrate
online model inference or public live Codex execution.
