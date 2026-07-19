# ApprenticeOS 90-second demo script

| Time | English narration and action | 中文提示 |
| --- | --- | --- |
| 0–10s | **Landing page.** “Most AI agents forget corrections. ApprenticeOS turns one expert correction into a permanent evaluation and blocks deployment until every test passes.” Click **Run the live workflow**. | 先讲痛点和核心差异，不展开技术细节。 |
| 10–25s | **Teach + baseline.** “Five food-aid staff examples establish the expected behavior. The real local evaluation engine runs 29 fictional cases against policy v1: 29 out of 29 pass.” Point to the score and policy badge. | 强调 29/29 来自真实评测函数。 |
| 25–40s | **Test.** Click **Test new request**. “Now a mother cannot eat peanuts. Policy v1 only recognizes explicit allergy words, so it calls this low risk and skips human review. That is plausible—and dangerous.” Point to the red fields and source evidence. | 停留在错误字段，突出不是随机失败。 |
| 40–55s | **Correct.** “A coordinator corrects it once: high risk, human review, escalate, exclude peanuts and cross-contamination.” Click **Save correction**. “The input, wrong answer, expert answer, reason, and timestamp become regression number 30.” Show 29/30 and closed gate. | 展示新回归文件位置和 29/30。 |
| 55–70s | **Repair.** Click **Generate minimal repair**. “ApprenticeOS adds one guarded rule: avoidance language plus a known allergen means high risk. Then it reruns everything.” Point to the diff. “Thirty out of thirty. Zero regressions. Policy v2.” | 强调最小修复没有破坏原 29 条。 |
| 70–82s | **Verify.** Click **Verify learning**. “The same message is now correctly routed to a trained human, with the original phrase as evidence and a peanut cross-contamination warning.” | 展示 evidence chip 和绿色安全提示。 |
| 82–90s | **Deploy.** Click **Generate & download Agent Pack**. “Only now is the release gate open. The ZIP contains the real policy, skill, API contract, evals, test summary, changelog, and README. Show it once. Correct it once. Deploy it everywhere.” | 下载 ZIP，以 slogan 收尾。 |

## Recording notes

- Reset immediately before recording.
- Keep the browser at 1440×900 or wider and zoom at 100%.
- Do not claim an online model call unless the header says OpenAI mode configured.
- Do not claim Codex executed the repair; say the constrained repair pack is ready.
