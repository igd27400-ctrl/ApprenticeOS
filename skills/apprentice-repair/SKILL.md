---
name: apprentice-repair
description: Repair ApprenticeOS food-aid triage policy gaps by turning an expert correction into a minimal, test-validated policy change.
---

# ApprenticeOS constrained repair

1. Read only the supplied failure, correction, active policy, and evaluation summary.
2. Modify only `policies/`, `skills/`, `evals/`, or `tests/`.
3. Never read `.env`, secret files, home-directory files, or paths outside this project.
4. Prefer the smallest general rule that explains the expert correction.
5. Add the correction as a permanent regression before changing policy behavior.
6. Run `npm run test` and `npm run test:demo`.
7. Report the exact files changed and the before/after evaluation counts.
8. Never claim success if any evaluation fails.

## Learned rule

When a message pairs an avoidance phrase such as “cannot eat” or “must avoid”
with a known allergen such as peanuts, nuts, shellfish, or milk, classify the
allergy risk as high, require trained human review, and route to
`escalate_to_human`. Include an allergen and cross-contamination warning.
