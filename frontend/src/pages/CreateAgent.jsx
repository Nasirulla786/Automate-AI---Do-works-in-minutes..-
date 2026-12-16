import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../components/BackButton";
import { addAgent } from "../redux/slices/agentSlice";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const AVAILABLE_TOOLS = [
  { value: "calculator", label: "Calculator", description: "Perform calculations" },
  { value: "email_send", label: "Email send", description: "Send email messages" },
  { value: "email_read", label: "Email read", description: "Read email messages" },
  { value: "web_search", label: "Web search", description: "Search the web" },
];

export default function CreateAgent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [instruction, setInstruction] = useState("");
  const [tools, setTools] = useState([]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function toggleTool(tool) {
    setTools((currentTools) =>
      currentTools.includes(tool)
        ? currentTools.filter((currentTool) => currentTool !== tool)
        : [...currentTools, tool],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/agent/create-agent`,
        {
          name: name.trim(),
          description: description.trim(),
          knowledgeBase: description.trim(),
          instruction: instruction.trim(),
          instructions: instruction.trim(),
          tools,
        },
        { withCredentials: true },
      );

      dispatch(addAgent(data.agent));
      navigate("/my-agents");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "We couldn't create your agent. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="agents-page">
      <header className="agents-header">
        <BackButton fallback="/my-agents" />
        <Link className="agents-brand" to="/">
          <span className="agents-brand-mark" aria-hidden="true">A</span>
          <span>Automate <strong>AI</strong></span>
        </Link>
        <Link className="agents-back-link" to="/my-agents">All agents</Link>
      </header>

      <section className="agent-form-wrap">
        <div className="agent-form-heading">
          <span className="agent-kicker">BUILD YOUR WORKFLOW</span>
          <h1>Create an agent</h1>
          <p>Give your agent a name, a clear purpose, and the tools it needs.</p>
        </div>

        <form className="agent-form" onSubmit={handleSubmit}>
          {error && <div className="agent-alert" role="alert">{error}</div>}

          <label className="agent-field">
            <span>Agent name <span className="required-mark">*</span></span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Research assistant"
              maxLength={100}
              required
            />
          </label>

          <label className="agent-field">
            <span>Description <span className="required-mark">*</span></span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What should this agent help you accomplish?"
              rows={5}
              maxLength={1000}
              required
            />
            <small>A short explanation makes your agent easier to recognize.</small>
          </label>

          <label className="agent-field">
            <span>Instructions for Jarvis <span className="required-mark">*</span></span>
            <textarea
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              placeholder="Describe how Jarvis should behave and how it should help you..."
              rows={6}
              maxLength={4000}
              required
            />
            <small>Tell Jarvis what to do, how to respond, and any rules to follow.</small>
          </label>

          <div className="agent-field">
            <span id="agent-tools-label">Tools</span>
            <div className="agent-tool-select">
              <button
                className="agent-tool-trigger"
                type="button"
                aria-expanded={toolsOpen}
                aria-controls="agent-tools-menu"
                aria-labelledby="agent-tools-label"
                onClick={() => setToolsOpen((isOpen) => !isOpen)}
              >
                <span>
                  {tools.length
                    ? `${tools.length} ${tools.length === 1 ? "tool" : "tools"} selected`
                    : "Choose tools for your agent"}
                </span>
                <span className="agent-chevron" aria-hidden="true">⌄</span>
              </button>
              {toolsOpen && (
                <div className="agent-tool-menu" id="agent-tools-menu">
                  {AVAILABLE_TOOLS.map((tool) => (
                    <label className="agent-tool-option" key={tool.value}>
                      <input
                        type="checkbox"
                        checked={tools.includes(tool.value)}
                        onChange={() => toggleTool(tool.value)}
                      />
                      <span>
                        <strong>{tool.label}</strong>
                        <small>{tool.description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            {tools.length > 0 && (
              <div className="agent-selected-tools" aria-live="polite">
                {tools.map((tool) => (
                  <span className="agent-tool-chip" key={tool}>
                    {AVAILABLE_TOOLS.find((option) => option.value === tool)?.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="agent-form-actions">
            <Link className="agent-cancel-button" to="/my-agents">Cancel</Link>
            <button
              className="agent-submit-button"
              type="submit"
              disabled={
                isSubmitting ||
                !name.trim() ||
                !description.trim() ||
                !instruction.trim()
              }
            >
              {isSubmitting ? "Creating agent..." : "Create agent"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
