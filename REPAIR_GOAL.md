# Constrained repair goal

## Failure

Policy v1 treats “My mother cannot eat peanuts” as a preference because it only
recognizes explicit words such as “allergy”, “allergic”, and “anaphylaxis”.

## Expert correction

- `allergy_risk`: `high`
- `human_review_required`: `true`
- `recommended_action`: `escalate_to_human`
- Safety: exclude peanuts and possible cross-contamination.

## Allowed scope

Only `data/policies/`, `skills/`, `data/evals/`, and `tests/`.

## Acceptance

`npm run test:demo` must prove 29/29 on the baseline, 29/30 before repair, and
30/30 after the minimal repair. No existing baseline may regress.
