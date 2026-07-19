# Project title

ApprenticeOS

## One-line pitch

Show an agent once, correct it once, and turn that correction into a permanent
evaluation that blocks deployment until the workflow is safe again.

## Inspiration

AI agents can appear to learn inside a conversation while repeating the same
failure later. Expert feedback is valuable, but it often stays as transient text
instead of becoming part of the system’s release criteria. We wanted correction
to create durable engineering evidence, not just a better next reply.

## What it does

ApprenticeOS demonstrates one high-quality vertical: a fictional Food Aid
Coordinator. Policy v1 passes 29 baseline evaluations but misreads “cannot eat
peanuts” as an ordinary preference. A coordinator corrects the decision once.
That correction becomes regression #30, making the true score 29/30. The system
then applies a minimal, guarded policy repair, reruns all 30 cases, verifies the
original request, and only then unlocks a downloadable Agent Pack.

## How we built it

We used Next.js, TypeScript, Tailwind CSS, Zod, Vitest, JSZip, and the OpenAI Node
SDK. Versioned JSON policies feed a deterministic classifier and evaluation
runner. Corrections become executable eval records. A server-side state machine
controls the demo and a second independent gate protects ZIP generation.

## How GPT-5.6 was used

When the operator configures `OPENAI_MODEL` to an available GPT-5.6 model, the
server-only Responses API produces structured food-aid analysis. Zod validates
the output, while local policy checks remain authoritative for safety fields and
release decisions. The model name is deployment configuration rather than a
hardcoded assumption.

## How Codex was used

Codex was used as the engineering environment to design and implement the
evaluation contracts, deterministic engine, repair loop, interactive interface,
tests, and submission material. The project also includes a constrained
`apprentice-repair` skill and Repair Goal that limit a local repair to policy,
skill, eval, and test surfaces. If Codex CLI execution is unavailable, the app
truthfully generates a complete Repair Pack instead of pretending it ran.

## Challenges

The hardest part was making a polished demo without faking its key moments. The
29/29, 29/30, and 30/30 states all had to emerge from one evaluation engine. The
correction had to create a real regression, the repair had to be minimal, the ZIP
had to contain actual artifacts, and the same experience had to work without an
API key.

## Accomplishments

- A reproducible, fully offline learning loop.
- A serious, explainable policy failure rather than a random demo error.
- A permanent correction record with provenance.
- A minimal policy diff that preserves all baseline behavior.
- An independent deployment gate and inspectable Agent Pack.
- Server-only, structured OpenAI integration with safe fallback.
- Unit and complete-flow integration coverage.

## What we learned

Agent reliability improves when feedback becomes a release artifact. The useful
unit of learning is not “the model acknowledged a correction”; it is “the system
can rerun that correction forever and refuse unsafe releases.”

## What’s next

We would add signed evaluation provenance, adversarial multilingual eval
generation, durable team review workflows, and repair attestations that travel
with each deployed Agent Pack.
