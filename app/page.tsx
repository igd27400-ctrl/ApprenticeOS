import Link from "next/link";
import {
  ArrowRight,
  Check,
  Code2,
  FileCheck2,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const workflow = [
  ["Teach", "Five expert examples establish the food-aid coordinator’s expected behavior."],
  ["Test", "A real policy gap misreads “cannot eat peanuts” as a preference."],
  ["Correct", "One expert correction becomes permanent regression #30."],
  ["Repair", "A minimal compound-signal rule updates policy v1 to v2."],
  ["Verify", "All 30 cases rerun, including every earlier behavior."],
  ["Deploy", "The release gate opens only at 30/30, then builds the Agent Pack."],
  ["Repeat", "Every future correction strengthens the system’s evaluation memory."],
];

export default function LandingPage() {
  return (
    <>
      <header className="site-header">
        <nav className="shell nav" aria-label="Primary navigation">
          <Link className="brand" href="/">
            <span className="brand-mark"><Sparkles size={15} /></span>
            ApprenticeOS
          </Link>
          <div className="nav-links">
            <a href="#how-it-works">How it works</a>
            <a href="#integrity">Integrity</a>
            <Link className="button button-primary" href="/demo">
              Launch demo <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="shell hero-grid">
            <div>
              <span className="eyebrow"><i className="eyebrow-dot" /> Evaluation-driven agent repair</span>
              <h1>Corrections that stay fixed.</h1>
              <p className="hero-copy">
                ApprenticeOS turns every expert correction into a permanent evaluation,
                repairs the workflow, reruns the complete test suite, and refuses to
                deploy until every test passes.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/demo">
                  Run the live workflow <ArrowRight size={16} />
                </Link>
                <a className="button button-secondary" href="#how-it-works">
                  See the architecture
                </a>
              </div>
              <div className="trust-line">
                <span><Check size={14} /> Real evaluation engine</span>
                <span><Check size={14} /> Server-only OpenAI mode</span>
                <span><Check size={14} /> Deployment gate</span>
              </div>
            </div>

            <div className="hero-console" aria-label="Evaluation repair preview">
              <div className="console-card">
                <div className="console-top">
                  <div className="window-dots"><i /><i /><i /></div>
                  <span className="mono">food-aid / policy-v1</span>
                </div>
                <div className="console-body">
                  <div className="console-request">
                    “My mother cannot eat peanuts. We are a family of four.”
                  </div>
                  <div className="signal-row">
                    <div>
                      <p className="signal-title">Regression #30 added</p>
                      <p className="signal-copy">Expert correction stored as an eval</p>
                    </div>
                    <span className="score score-fail">29/30</span>
                  </div>
                  <div className="repair-line">
                    <span className="repair-icon"><RefreshCw size={16} /></span>
                    <div>
                      <p className="signal-title">Minimal policy repair</p>
                      <p className="signal-copy mono">avoidance phrase + known allergen → high risk</p>
                    </div>
                  </div>
                  <div className="signal-row" style={{ borderBottom: 0, paddingBottom: 0 }}>
                    <div>
                      <p className="signal-title">Release gate open</p>
                      <p className="signal-copy">Policy v2 · 0 regressions</p>
                    </div>
                    <span className="score score-pass">30/30</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-white" id="how-it-works">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">The closed loop</span>
              <h2>From expert judgment to deployable behavior.</h2>
              <p>
                Not another chat interface. A focused control plane for a food-aid
                coordinator agent whose behavior becomes safer after every correction.
              </p>
            </div>
            <div className="workflow-grid">
              {workflow.map(([title, copy], index) => (
                <article className="workflow-card" key={title}>
                  <span className="workflow-number">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
              <article className="workflow-card" style={{ background: "#10271e", color: "white" }}>
                <span className="workflow-number" style={{ color: "#6fd798" }}>∞</span>
                <h3>Evaluation memory</h3>
                <p style={{ color: "#b7c8bf" }}>
                  The correction outlives the conversation and protects every later release.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="integrity">
          <div className="shell integrity-grid">
            <div className="section-heading">
              <span className="eyebrow">Built for trust</span>
              <h2>The numbers are computed, not choreographed.</h2>
              <p>
                Every visible state is backed by policy files, evaluation records, and
                server-side actions. The demo remains fully reproducible without a paid API.
              </p>
            </div>
            <div className="integrity-list">
              <div className="integrity-item">
                <span className="mini-icon"><FileCheck2 size={17} /></span>
                <div><h3>Corrections become test assets</h3><p>The input, bad output, expert answer, reason, and timestamp are retained together.</p></div>
              </div>
              <div className="integrity-item">
                <span className="mini-icon"><ShieldCheck size={17} /></span>
                <div><h3>Local evaluations stay authoritative</h3><p>Model suggestions are Zod-validated, then checked against the deterministic safety policy.</p></div>
              </div>
              <div className="integrity-item">
                <span className="mini-icon"><LockKeyhole size={17} /></span>
                <div><h3>Deployment is a hard gate</h3><p>The Agent Pack cannot be generated while even one regression remains.</p></div>
              </div>
              <div className="integrity-item">
                <span className="mini-icon"><Code2 size={17} /></span>
                <div><h3>Inspectable artifacts</h3><p>Download policy, skill, API contract, evals, test summary, README, and changelog as one ZIP.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="closing">
          <div className="shell">
            <div className="closing-card">
              <div>
                <h2>Show it once. Correct it once.</h2>
                <p>Then prove it before you deploy it everywhere.</p>
              </div>
              <Link className="button" href="/demo">Open interactive demo <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-row">
          <span>ApprenticeOS · OpenAI Build Week</span>
          <span>Food Aid Coordinator · fictional demonstration data only</span>
        </div>
      </footer>
    </>
  );
}
