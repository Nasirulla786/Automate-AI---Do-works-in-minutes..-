import { Link } from "react-router-dom";
import BackButton from "../components/BackButton";

export default function Integration() {
  return (
    <main className="agents-page integration-page">
      <header className="agents-header">
        <BackButton fallback="/" />
        <Link className="agents-brand" to="/">
          <span className="agents-brand-mark" aria-hidden="true">A</span>
          <span>Automate <strong>AI</strong></span>
        </Link>
        <span className="integration-header-label">WORKSPACE</span>
      </header>
      <section className="integration-content">
        <span className="agent-kicker">CONNECTED WORKFLOWS</span>
        <h1>Integrations</h1>
        <p>Bring your favorite tools into one focused workspace.</p>
        <div className="integration-empty-card">
          <div className="integration-empty-icon" aria-hidden="true">⌘</div>
          <h2>Your integrations, all in one place</h2>
          <p>Integration connections will appear here when they are available.</p>
          <Link className="agent-cancel-button" to="/">Back to workspace</Link>
        </div>
      </section>
    </main>
  );
}
