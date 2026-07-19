# Recording and submission checklist

## Environment

- [ ] `npm install` completed.
- [ ] `npm run verify` is green.
- [ ] `.env.local` contains no value that may appear on screen.
- [ ] Browser is at 100% zoom with no unrelated tabs or notifications.
- [ ] The demo header truthfully reflects deterministic or OpenAI mode.

## Reset and baseline

- [ ] Click **Reset demo** immediately before recording.
- [ ] Confirm policy v1 and 29/29.
- [ ] Confirm deployment says blocked.
- [ ] Confirm five teaching cards contain fictional data.

## Correction loop

- [ ] Test the exact peanut request.
- [ ] Confirm v1 shows low risk, false human review, and schedule pickup.
- [ ] Save the expert correction.
- [ ] Confirm regression #30 and 29/30.
- [ ] Confirm deployment remains blocked.
- [ ] Generate the repair.
- [ ] Confirm the v1 → v2 diff and 30/30 with zero regressions.
- [ ] Verify learning and show original evidence.

## Deployment

- [ ] Confirm **Ready to deploy** only after 30/30.
- [ ] Download the Agent Pack.
- [ ] Open the ZIP and spot-check policy v2, skill, evals, and summary.
- [ ] Do not claim Codex ran; say “Codex repair pack generated” unless execution is proven.

## Visual and audio

- [ ] No horizontal overflow at 390px.
- [ ] No browser console errors.
- [ ] Buttons show loading, disabled, success, and failure states clearly.
- [ ] Cursor pauses on the score, incorrect fields, regression path, diff, and gate.
- [ ] Voiceover fits under 90 seconds without rushing.

## Submission

- [ ] README links and setup commands are correct.
- [ ] Devpost copy matches implemented behavior.
- [ ] No API keys, real personal data, or unimplemented claims are present.
