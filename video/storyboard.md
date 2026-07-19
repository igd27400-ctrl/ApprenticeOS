# ApprenticeOS Build Week video storyboard

Target duration: **1:58**. Final narration is in `narration-en.txt`; the shortened
on-screen subtitle phrasing is in `subtitles-en.srt`.

| Time | Browser or screen | Action | What to highlight | Narration | Codex or test evidence |
|---|---|---|---|---|---|
| 00:00–00:09 | Landing page hero | No click; begin with the product name and headline visible | “Corrections that stay fixed” and the evaluation-driven repair label | The problem: corrections can disappear and need durable evidence | No |
| 00:09–00:16 | Landing page workflow preview | Slowly move the pointer across the preview | Regression, repair, release gate, and 30/30 are part of one loop | ApprenticeOS turns corrections into release-blocking evaluations | No |
| 00:16–00:21 | `/demo`, freshly reset | Click **Reset demo** before recording this shot; do not click during the shot | Deterministic Demo Mode, policy v1, **29 / 29**, **GATE CLOSED** | The demo begins with 29 passing baseline evaluations | No |
| 00:21–00:31 | `/demo` request card | Click **Test new request** | Peanut wording, `allergy_risk low`, `human_review false`, and the serious policy gap | The new peanut request is misclassified | No |
| 00:31–00:38 | `/demo` expert correction panel | Pause on the side-by-side results, then click **Save correction** near the end | Expert result: high risk, human review, `escalate_to_human` | A food-aid expert supplies the corrected structured result | No |
| 00:38–00:47 | `/demo` corrected state | No click for the first six seconds; click **Generate minimal repair** near 00:45 | “saved as regression #30” and **29 / 30** before Repair | The correction becomes a permanent regression before repair | No |
| 00:47–00:54 | `/demo` repair diff | Let the policy diff remain readable | policy v1 → policy v2; avoidance phrase + known allergen | One narrow policy rule creates v2 | No |
| 00:54–01:04 | `/demo` repaired state | Do not click Verify until the end of the shot | **30 / 30**, **Verification pending**, **Deployment blocked**, **GATE CLOSED** all visible together | A green suite alone does not open the gate | No |
| 01:04–01:13 | `/demo` verified decision | Click **Verify learning** at the start | `allergy_risk high`, `human_review true`, `action escalate_to_human` | The original case is re-evaluated correctly | No |
| 01:13–01:20 | `/demo` deploy card | Click **Generate & download Agent Pack** | **Ready to deploy**, **GATE OPEN**, then completed Deploy step | The gate opens and validated artifacts become an Agent Pack | No |
| 01:20–01:25 | Downloaded ZIP opened in File Explorer or an archive viewer | Expand only the top-level folders; do not expose local usernames in the address bar | `agent/`, `evals/`, `tests/`, README, and changelog | The pack contains inspectable deployment evidence | No |
| 01:25–01:42 | Split sequence: Codex task history, then terminal | Scroll a short, already-prepared Codex development thread; cut to a terminal showing the completed `npm.cmd run verify` summary | Visible evidence of architecture work, gate fix, tests, lint, and production build; hide account data and absolute paths | GPT-5.6 Sol and Codex helped design, build, test, and fix the project | **Yes** |
| 01:42–01:58 | Landing page or clean end card | Show the public URL and GitHub URL as large browser tabs or editor text | Deterministic demo, no API key, human decisions, both public links | Human decisions stayed authoritative; invite judges to try and inspect | Optional final green test summary in a corner |

## Editing notes

- Use straight cuts or short crossfades only. Avoid animated templates.
- Keep the browser at 100% zoom and the pointer movement deliberate.
- Crop or blur any operating-system area that contains a real name, local path,
  notification, email address, or account token.
- Do not show a Vercel settings page, `.env` file, authentication screen, or CLI token.
- The gate-closed shot after Repair is the most important proof point; hold it
  long enough for all four labels to be read.
- The Codex shot is development evidence, not a claim of runtime code editing.
