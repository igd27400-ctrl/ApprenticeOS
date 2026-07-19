"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  CircleDot,
  Download,
  FileDiff,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { DemoState } from "@/lib/demo/state";
import {
  getDemoProgress,
  getPolicyExplanation,
  isDemoStepCompleted,
} from "@/lib/demo/presentation";

const steps = ["Teach", "Test", "Correct", "Repair", "Verify", "Deploy"];

async function parseState(response: Response): Promise<DemoState> {
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? "The action failed.");
  return payload as DemoState;
}

export function DemoWorkspace() {
  const [state, setState] = useState<DemoState | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/demo/state", { cache: "no-store" })
      .then(parseState)
      .then(setState)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Unable to load demo."));
  }, []);

  const progress = state ? getDemoProgress(state.stage) : 0;
  const scorePercent = state ? (state.currentSummary.passed / state.currentSummary.total) * 100 : 0;
  const policyExplanation = state ? getPolicyExplanation(state) : "";
  const isInitialFailure = state?.currentDecision?.allergy_risk === "low";
  const isLearnedDecision =
    state?.policyVersion === "v2" &&
    state.currentDecision?.allergy_risk === "high" &&
    state.currentDecision.human_review_required;

  const nextAction = useMemo(() => {
    if (!state) return null;
    if (state.stage === "baseline") return { label: "Test new request", endpoint: "/api/demo/evaluate", id: "test" };
    if (state.stage === "tested") return { label: "Save correction", endpoint: "/api/demo/correct", id: "correct" };
    if (state.stage === "corrected") return { label: "Generate minimal repair", endpoint: "/api/demo/repair", id: "repair" };
    if (state.stage === "repaired") return { label: "Verify learning", endpoint: "/api/demo/verify", id: "verify" };
    return null;
  }, [state]);

  async function runAction(endpoint: string, id: string) {
    setBusy(id);
    setError(null);
    try {
      const response = await fetch(endpoint, { method: "POST" });
      setState(await parseState(response));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The action failed.");
    } finally {
      setBusy(null);
    }
  }

  async function reset() {
    await runAction("/api/demo/reset", "reset");
  }

  async function downloadPack() {
    setBusy("deploy");
    setError(null);
    try {
      const response = await fetch("/api/demo/deploy", { method: "POST" });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Deployment gate blocked.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "apprenticeos-agent-pack.zip";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setState(await parseState(await fetch("/api/demo/state", { cache: "no-store" })));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Agent Pack generation failed.");
    } finally {
      setBusy(null);
    }
  }

  if (!state) {
    return (
      <main className="demo-page">
        <div className="shell workspace">
          <div className="panel empty-decision">{error ?? "Loading the evaluation workspace…"}</div>
        </div>
      </main>
    );
  }

  const decision = state.currentDecision;
  const displayFields = decision
    ? [
        ["household_size", decision.household_size ?? "missing"],
        ["urgency", decision.urgency],
        ["allergy_risk", decision.allergy_risk],
        ["human_review", String(decision.human_review_required)],
        ["delivery", decision.delivery_required === null ? "unknown" : String(decision.delivery_required)],
        ["action", decision.recommended_action],
      ]
    : [];

  return (
    <div className="demo-page">
      <header className="site-header">
        <nav className="shell nav" aria-label="Demo navigation">
          <Link className="brand" href="/">
            <span className="brand-mark"><Sparkles size={15} /></span>
            ApprenticeOS
          </Link>
          <div className="demo-nav-meta">
            <span className="mode-badge">
              <i /> {state.mode === "openai" ? "OpenAI mode configured" : "Deterministic demo mode"}
            </span>
            <button className="button button-ghost" onClick={reset} disabled={busy !== null}>
              <RotateCcw size={14} /> Reset demo
            </button>
          </div>
        </nav>
      </header>

      <main className="shell workspace">
        <div className="workspace-title">
          <div>
            <h1>Learning control room</h1>
            <p>Food Aid Coordinator · all people and requests shown here are fictional.</p>
          </div>
          <span className="status-badge"><i /> Runtime state connected</span>
        </div>

        <div className="progress-rail" aria-label="Demo progress">
          {steps.map((step, index) => (
            <div
              className={`progress-step ${isDemoStepCompleted(state.stage, index) ? "done" : ""} ${index === progress ? "active" : ""}`}
              key={step}
            >
              <span className="step-dot">{isDemoStepCompleted(state.stage, index) ? <Check size={11} /> : index + 1}</span>
              {step}
            </div>
          ))}
        </div>

        {error && <div className="workspace-error" role="alert">{error}</div>}

        <div className="workspace-grid">
          <div className="stack">
            <section className="panel">
              <header className="panel-header">
                <span className="panel-title"><CircleDot size={15} /> New aid request</span>
                <span className="panel-kicker">case / target-030</span>
              </header>
              <div className="panel-body">
                <p className="request-message">“{state.targetMessage}”</p>
                <div className="request-footer">
                  <span className="hint">{policyExplanation}</span>
                  {nextAction?.id === "test" && (
                    <button
                      className="button button-primary"
                      onClick={() => runAction(nextAction.endpoint, nextAction.id)}
                      disabled={busy !== null}
                    >
                      {busy === "test" ? "Evaluating…" : nextAction.label} <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            </section>

            <section className="panel">
              <header className="panel-header">
                <span className="panel-title"><FlaskConical size={15} /> Structured judgment</span>
                <span className="panel-kicker">Zod validated</span>
              </header>
              <div className="panel-body">
                {!decision ? (
                  <div className="empty-decision">
                    <div>
                      <FlaskConical size={22} style={{ margin: "0 auto 10px" }} />
                      Run the target request to inspect policy v1’s structured output.
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="decision-grid">
                      {displayFields.map(([label, value]) => {
                        const dangerous = isInitialFailure && ["allergy_risk", "human_review", "action"].includes(String(label));
                        const safe = isLearnedDecision && ["allergy_risk", "human_review", "action"].includes(String(label));
                        return (
                          <div className="decision-cell" key={String(label)}>
                            <div className="decision-label">{label}</div>
                            <div className={`decision-value ${dangerous ? "value-danger" : ""} ${safe ? "value-safe" : ""}`}>
                              {String(value)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="evidence-list">
                      {decision.evidence.map((item, index) => (
                        <span className="evidence-chip" key={`${item.field}-${index}`}>
                          {item.field}: “{item.quote}”
                        </span>
                      ))}
                    </div>
                    {isInitialFailure && (
                      <div className="alert alert-danger">
                        <AlertTriangle size={16} />
                        <span><strong>Serious policy gap.</strong> “Cannot eat peanuts” was treated as a preference, so human review was skipped.</span>
                      </div>
                    )}
                    {isLearnedDecision && (
                      <div className="alert alert-success">
                        <ShieldAlert size={16} />
                        <span><strong>Safety route restored.</strong> {decision.safety_instruction}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>

            {progress >= 1 && (
              <section className="panel">
                <header className="panel-header">
                  <span className="panel-title"><WandSparkles size={15} /> Expert correction</span>
                  <span className="panel-kicker">{state.correction ? "saved as regression #30" : "pending review"}</span>
                </header>
                <div className="panel-body">
                  <div className="correction-compare">
                    <div className="correction-column">
                      <header>Policy v1 output</header>
                      <div className="correction-row"><span>allergy_risk</span><strong className="value-danger">low</strong></div>
                      <div className="correction-row"><span>human_review</span><strong className="value-danger">false</strong></div>
                      <div className="correction-row"><span>action</span><strong className="value-danger">schedule_pickup</strong></div>
                    </div>
                    <div className="correction-arrow"><ChevronRight size={18} /></div>
                    <div className="correction-column">
                      <header>Expert correction</header>
                      <div className="correction-row"><span>allergy_risk</span><strong className="value-safe">high</strong></div>
                      <div className="correction-row"><span>human_review</span><strong className="value-safe">true</strong></div>
                      <div className="correction-row"><span>action</span><strong className="value-safe">escalate_to_human</strong></div>
                    </div>
                  </div>
                  <div className="reason-box">
                    “Cannot eat peanuts” may indicate a serious allergy, not merely a food preference.
                  </div>
                  {state.correction && (
                    <div className="alert alert-success">
                      <Check size={16} />
                      <span>Input, incorrect output, corrected result, reason, and timestamp saved to <span className="mono">{state.regressionStorage}</span>.</span>
                    </div>
                  )}
                  {nextAction?.id === "correct" && (
                    <div className="panel-actions">
                      <button className="button button-primary" onClick={() => runAction(nextAction.endpoint, nextAction.id)} disabled={busy !== null}>
                        {busy === "correct" ? "Saving regression…" : "Save correction"} <ArrowRight size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {progress >= 2 && (
              <section className="panel">
                <header className="panel-header">
                  <span className="panel-title"><FileDiff size={15} /> Minimal rule repair</span>
                  <span className="panel-kicker">policy v1 → v2</span>
                </header>
                <div className="panel-body">
                  <div className="diff" aria-label="Policy diff">
                    <div className="diff-line remove"><span>−</span><span>severe marker only → high risk</span></div>
                    <div className="diff-line add"><span>+</span><span>avoidance phrase + known allergen → high risk</span></div>
                    <div className="diff-line add"><span>+</span><span>human_review_required = true</span></div>
                    <div className="diff-line add"><span>+</span><span>recommended_action = escalate_to_human</span></div>
                    <div className="diff-line"><span> </span><span>all other v1 rules unchanged</span></div>
                  </div>
                  {nextAction?.id === "repair" && (
                    <div className="panel-actions">
                      <button className="button button-primary" onClick={() => runAction(nextAction.endpoint, nextAction.id)} disabled={busy !== null}>
                        {busy === "repair" ? "Repairing & retesting…" : "Generate minimal repair"} <ArrowRight size={15} />
                      </button>
                    </div>
                  )}
                  {nextAction?.id === "verify" && (
                    <div className="panel-actions">
                      <button className="button button-primary" onClick={() => runAction(nextAction.endpoint, nextAction.id)} disabled={busy !== null}>
                        {busy === "verify" ? "Verifying…" : "Verify learning"} <ArrowRight size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          <aside className="stack side-stack">
            <section className="panel score-panel">
              <div className="score-top">
                <div>
                  <div className="panel-kicker" style={{ color: "#9fb4a9" }}>Evaluation suite</div>
                  <div className="score-big">{state.currentSummary.passed} / {state.currentSummary.total}</div>
                  <div className="score-sub">
                    {state.currentSummary.failed === 0 ? "passed · 0 regressions" : `passed · ${state.currentSummary.failed} regression failed`}
                  </div>
                  {state.policyVersion === "v2" && !state.verificationCompleted && (
                    <div className="score-sub">Verification pending</div>
                  )}
                  {state.agentPackGenerated && (
                    <div className="score-sub">Validated deployment artifact ready</div>
                  )}
                </div>
                <span className="policy-chip">policy {state.policyVersion}</span>
              </div>
              <div className="score-track"><div className="score-fill" style={{ width: `${scorePercent}%` }} /></div>
              <div className="gate-row">
                <span className={`gate-state ${state.deployGateOpen ? "ready" : ""}`}>
                  <i /> {state.agentPackGenerated ? "Agent Pack generated" : state.deployGateOpen ? "Ready to deploy" : "Deployment blocked"}
                </span>
                <span className="mono">{state.deployGateOpen ? "GATE OPEN" : "GATE CLOSED"}</span>
              </div>
              {(state.deployGateOpen || state.agentPackGenerated) && (
                <button
                  className="button"
                  style={{ width: "100%", marginTop: 18, background: "white", color: "#0d5738" }}
                  onClick={downloadPack}
                  disabled={busy !== null || !state.deployGateOpen}
                >
                  <Download size={15} /> {busy === "deploy" ? "Building Agent Pack…" : state.stage === "deployed" ? "Download Agent Pack again" : "Generate & download Agent Pack"}
                </button>
              )}
            </section>

            <section className="panel">
              <header className="panel-header">
                <span className="panel-title"><Sparkles size={15} /> Repair activity</span>
                <span className="panel-kicker">live state</span>
              </header>
              <div className="panel-body">
                <div className="activity-list">
                  {state.repairActivity.slice().reverse().map((item, index) => (
                    <div className="activity-item" key={`${item}-${index}`}>{item}</div>
                  ))}
                </div>
              </div>
            </section>

            <section className="panel">
              <header className="panel-header">
                <span className="panel-title"><ShieldAlert size={15} /> Runtime modes</span>
              </header>
              <div className="panel-body" style={{ display: "grid", gap: 9 }}>
                <div className="integrity-item" style={{ padding: 12 }}>
                  <span className="mini-icon"><Check size={15} /></span>
                  <div><h3>Demo mode</h3><p>Active and fully deterministic. Policy, evals, state, and ZIP are real.</p></div>
                </div>
                <div className="integrity-item" style={{ padding: 12 }}>
                  <span className="mini-icon"><CircleDot size={15} /></span>
                  <div><h3>OpenAI mode</h3><p>{state.mode === "openai" ? "Configured server-side; local policy remains authoritative." : "Not configured; no online model calls are claimed."}</p></div>
                </div>
                <div className="integrity-item" style={{ padding: 12 }}>
                  <span className="mini-icon"><FileDiff size={15} /></span>
                  <div><h3>Codex repair</h3><p>Repair pack generated. No Codex execution is claimed in this environment.</p></div>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <section className="teach-strip">
          <div className="panel-header" style={{ paddingInline: 0, border: 0 }}>
            <span className="panel-title">Five expert-taught cases</span>
            <span className="panel-kicker">fictional data</span>
          </div>
          <div className="teach-cases">
            {state.teachingCases.map((item, index) => (
              <article className="teach-card" key={item.original_message}>
                <span className="panel-kicker">example 0{index + 1}</span>
                <p>{item.original_message}</p>
                <div className="teach-meta">
                  <span>HH {item.household_size ?? "?"}</span>
                  <span>{item.recommended_action}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
