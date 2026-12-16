import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import BackButton from "../components/BackButton";
import {
  removeAgent,
  setAgents,
  setSelectedAgentId,
} from "../redux/slices/agentSlice";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getDescription(agent) {
  return (
    agent.description ||
    agent.instruction ||
    agent.instructions ||
    agent.knowledgeBase ||
    "No description provided."
  );
}

function AgentIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 7v5" />
      <circle cx="24" cy="5" r="2" />
      <rect x="10" y="13" width="28" height="25" rx="8" />
      <path d="M17 23h.01M31 23h.01M18 31c1.5 1.5 3.5 2.2 6 2.2s4.5-.7 6-2.2" />
    </svg>
  );
}

export default function Agent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const agents = useSelector((state) => state.agents.agents);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchAgents() {
      setError("");
      setIsLoading(true);
      try {
        const { data } = await axios.get(
          `${API_BASE_URL}/api/agent/get-all-agents`,
          { withCredentials: true },
        );

        if (active) dispatch(setAgents(data.agents));
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "We couldn't load your agents.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchAgents();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return agents;
    return agents.filter((agent) =>
      `${agent.name || ""} ${getDescription(agent)}`
        .toLowerCase()
        .includes(query),
    );
  }, [agents, search]);

  async function handleDelete(agentId) {
    setError("");
    setDeletingId(agentId);
    try {
      await axios.delete(
        `${API_BASE_URL}/api/agent/delete-agent/${agentId}`,
        { withCredentials: true },
      );

      dispatch(removeAgent(agentId));
      if (selectedAgent?._id === agentId) setSelectedAgent(null);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "We couldn't delete this agent.",
      );
    } finally {
      setDeletingId("");
    }
  }

  async function handleViewDetails(agentId) {
    setSelectedAgent(agents.find((agent) => agent._id === agentId) || null);
    setIsDetailLoading(true);
    setError("");
    try {
      const { data } = await axios.get(
        `${API_BASE_URL}/api/agent/get-agent/${agentId}`,
        { withCredentials: true },
      );

      setSelectedAgent(data.agent);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "We couldn't load this agent.",
      );
      setSelectedAgent(null);
    } finally {
      setIsDetailLoading(false);
    }
  }

  function handleUseAgent(agentId) {
    dispatch(setSelectedAgentId(agentId));
    navigate("/");
  }

  return (
    <main className="agents-page">
      <header className="agents-header">
        <BackButton fallback="/" />
        <Link className="agents-brand" to="/">
          <span className="agents-brand-mark" aria-hidden="true">
            A
          </span>
          <span>
            Automate <strong>AI</strong>
          </span>
        </Link>
        <Link className="agents-create-button" to="/create-agent">
          <span aria-hidden="true">+</span> Create agent
        </Link>
      </header>

      <section className="agents-content">
        <div className="agents-title-row">
          <div>
            <span className="agent-kicker">YOUR WORKSPACE</span>
            <h1>
              My agents <span className="agent-count">{agents.length}</span>
            </h1>
            <p>Purpose-built assistants, ready to take work off your plate.</p>
          </div>
          <div className="agents-orbit" aria-hidden="true">
            <AgentIcon />
          </div>
        </div>

        <label className="agent-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by agent name or description..."
            aria-label="Search agents by name or description"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </label>

        {error && (
          <div className="agent-alert" role="alert">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="agents-state" role="status">
            <span className="agent-spinner" />
            <p>Loading your agents...</p>
          </div>
        ) : filteredAgents.length ? (
          <div className="agent-grid">
            {filteredAgents.map((agent) => (
              <article className="agent-card" key={agent._id}>
                <div className="agent-card-top">
                  <div className="agent-card-icon">
                    <AgentIcon />
                  </div>
                  <span className="agent-status">
                    <span /> Active
                  </span>
                </div>
                <h2>{agent.name}</h2>
                <p className="agent-card-description">
                  {getDescription(agent)}
                </p>
                <div className="agent-card-tools">
                  {(agent.tools || []).length ? (
                    agent.tools.map((tool) => (
                      <span className="agent-tool-chip" key={tool}>
                        {tool.replaceAll("_", " ")}
                      </span>
                    ))
                  ) : (
                    <span className="agent-no-tools">No tools selected</span>
                  )}
                </div>
                <div className="agent-card-actions">
                  <button
                    className="agent-use-button"
                    type="button"
                    onClick={() => handleUseAgent(agent._id)}
                  >
                    Use agent
                  </button>
                  <button
                    className="agent-detail-button"
                    type="button"
                    onClick={() => handleViewDetails(agent._id)}
                  >
                    View details <span aria-hidden="true">→</span>
                  </button>
                  <button
                    className="agent-delete-button"
                    type="button"
                    onClick={() => handleDelete(agent._id)}
                    disabled={deletingId === agent._id}
                    aria-label={`Delete ${agent.name}`}
                  >
                    {deletingId === agent._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="agents-empty">
            <div className="agents-empty-icon">
              <AgentIcon />
            </div>
            <h2>{search ? "No matching agents" : "Your agents start here"}</h2>
            <p>
              {search
                ? "Try another name or description."
                : "Create your first agent and choose the tools it needs."}
            </p>
            {search ? (
              <button
                className="agent-empty-link"
                type="button"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            ) : (
              <Link className="agent-submit-button" to="/create-agent">
                Create your first agent <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        )}
      </section>

      {selectedAgent && (
        <div
          className="agent-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedAgent(null);
          }}
        >
          <section
            className="agent-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agent-modal-title"
          >
            <button
              className="agent-modal-close"
              type="button"
              onClick={() => setSelectedAgent(null)}
              aria-label="Close agent details"
            >
              ×
            </button>
            <div className="agent-card-icon">
              <AgentIcon />
            </div>
            <span className="agent-kicker">AGENT DETAILS</span>
            <h2 id="agent-modal-title">{selectedAgent.name}</h2>
            {isDetailLoading ? (
              <div className="agent-detail-loading">
                <span className="agent-spinner" /> Loading details...
              </div>
            ) : (
              <>
                <p className="agent-modal-description">
                  {getDescription(selectedAgent)}
                </p>
                <h3>Tools</h3>
                <div className="agent-card-tools">
                  {(selectedAgent.tools || []).length ? (
                    selectedAgent.tools.map((tool) => (
                      <span className="agent-tool-chip" key={tool}>
                        {tool.replaceAll("_", " ")}
                      </span>
                    ))
                  ) : (
                    <span className="agent-no-tools">No tools selected</span>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
