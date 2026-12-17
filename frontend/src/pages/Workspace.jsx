import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import BackButton from "../components/BackButton";
import { clearUserData } from "../redux/slices/userSlice";
import { setAgents, setSelectedAgentId } from "../redux/slices/agentSlice";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function getResponseText(response) {
  if (typeof response === "string") return response;
  if (Array.isArray(response)) {
    return response
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .filter(Boolean)
      .join("\n");
  }
  if (response && typeof response === "object") {
    return response.text || JSON.stringify(response, null, 2);
  }
  return "The assistant returned an empty response.";
}

function AssistantIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 5v4" />
      <circle cx="16" cy="4" r="1.5" />
      <rect x="7" y="10" width="18" height="16" rx="5" />
      <path d="M12 16h.01M20 16h.01M12.5 21c1.8 1.5 5.2 1.5 7 0" />
    </svg>
  );
}

function HeaderMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={`workspace-menu${isOpen ? " is-open" : ""}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        className="workspace-menu-button"
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((open) => !open)}
        onFocus={() => setIsOpen(true)}
      >
        <span className="workspace-menu-dots" aria-hidden="true">
          •••
        </span>
        <span className="workspace-menu-label">Menu</span>
        <span className="workspace-menu-chevron" aria-hidden="true">
          ⌄
        </span>
      </button>
      <nav className="workspace-menu-panel" aria-label="Workspace navigation">
        <Link to="/create-agent" onClick={() => setIsOpen(false)}>
          <span aria-hidden="true">＋</span> Create agent
        </Link>
        <Link to="/my-agents" onClick={() => setIsOpen(false)}>
          <span aria-hidden="true">◇</span> My agents
        </Link>
        <Link to="/integration" onClick={() => setIsOpen(false)}>
          <span aria-hidden="true">⌘</span> Integrations
        </Link>
      </nav>
    </div>
  );
}

function AgentPicker({ agents, isLoading, selectedAgentId, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const selectedAgent = agents.find((agent) => agent._id === selectedAgentId);

  return (
    <div
      className={`workspace-agent-picker${isOpen ? " is-open" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        className="workspace-agent-picker-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls="workspace-agent-picker-menu"
        aria-haspopup="listbox"
        aria-label={
          selectedAgent
            ? `Selected agent: ${selectedAgent.name}`
            : "Choose an agent"
        }
        disabled={isLoading}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="workspace-agent-select-icon">
          <AssistantIcon />
        </span>
        <span className="workspace-agent-picker-copy">
          <strong>
            {isLoading
              ? "Loading agents..."
              : selectedAgent?.name || "Choose an agent"}
          </strong>
          <small>
            {selectedAgent
              ? "Use this agent for your next message"
              : "Personalize this conversation"}
          </small>
        </span>
        <span className="workspace-select-chevron" aria-hidden="true">
          ⌄
        </span>
      </button>

      {isOpen && (
        <div
          className="workspace-agent-picker-menu"
          id="workspace-agent-picker-menu"
          role="listbox"
          aria-label="Available agents"
        >
          <button
            className={`workspace-agent-option${selectedAgentId ? "" : " is-selected"}`}
            type="button"
            role="option"
            aria-selected={!selectedAgentId}
            onClick={() => {
              onSelect(null);
              setIsOpen(false);
            }}
          >
            <span className="workspace-agent-option-icon">✦</span>
            <span className="workspace-agent-option-copy">
              <strong>General assistant</strong>
              <small>Use the default AI assistant</small>
            </span>
            {!selectedAgentId && (
              <span className="workspace-agent-check">✓</span>
            )}
          </button>
          {agents.map((agent) => (
            <button
              className={`workspace-agent-option${selectedAgentId === agent._id ? " is-selected" : ""}`}
              type="button"
              role="option"
              aria-selected={selectedAgentId === agent._id}
              key={agent._id}
              onClick={() => {
                onSelect(agent._id);
                setIsOpen(false);
              }}
            >
              <span className="workspace-agent-option-icon">
                <AssistantIcon />
              </span>
              <span className="workspace-agent-option-copy">
                <strong>{agent.name}</strong>
                <small>
                  {agent.description ||
                    agent.instruction ||
                    "Your custom agent"}
                </small>
              </span>
              {selectedAgentId === agent._id && (
                <span className="workspace-agent-check">✓</span>
              )}
            </button>
          ))}
          {!isLoading && agents.length === 0 && (
            <div className="workspace-agent-empty">
              <span>No custom agents yet</span>
              <Link to="/create-agent" onClick={() => setIsOpen(false)}>
                Create an agent →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Workspace() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const agents = useSelector((state) => state.agents.agents);
  const selectedAgentId = useSelector((state) => state.agents.selectedAgentId);
  const selectedAgent = agents.find((agent) => agent._id === selectedAgentId);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isLoadingAgents, setIsLoadingAgents] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const messageListRef = useRef(null);
  const messageIdRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function fetchAgents() {
      try {
        const { data } = await axios.get(
          `${API_BASE_URL}/api/agent/get-all-agents`,
          { withCredentials: true },
        );
        if (active) {
          dispatch(setAgents(Array.isArray(data.agents) ? data.agents : []));
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Your agents couldn't be loaded.",
          );
        }
      } finally {
        if (active) setIsLoadingAgents(false);
      }
    }

    fetchAgents();
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (messageList) messageList.scrollTop = messageList.scrollHeight;
  }, [messages, isSending]);

  async function handleSend(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || isSending) return;

    setError("");
    setNotice("");
    setDraft("");
    const userMessage = {
      id: ++messageIdRef.current,
      role: "user",
      content: message,
    };
    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setIsSending(true);

    try {
      const requestMessage = selectedAgent?.instruction
        ? `Follow these instructions for the selected agent, ${selectedAgent.name}:\n${selectedAgent.instruction}\n\nUser message:\n${message}`
        : message;

      if (!selectedAgent) {
        const { data } = await axios.post(
          `${API_BASE_URL}/api/chat`,
          { message: requestMessage },
          { withCredentials: true },
        );

        console.log("thi sis data",data);
         setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: ++messageIdRef.current,
          role: "assistant",
          content: getResponseText(data.response),
        },
      ]);
      }

      else{
          const { data } = await axios.post(
        `${API_BASE_URL}/api/agent/agent-route`,
          { message: requestMessage ,  agent:selectedAgent },
          { withCredentials: true },
        );

             console.log("thi sis data",data);

        setMessages((prev)=>[...prev,{ id: ++messageIdRef.current,    role: "assistant",
          content: getResponseText(data. aiResponse)}])

      }


    } catch (requestError) {
      setMessages((currentMessages) =>
        currentMessages.filter((entry) => entry.id !== userMessage.id),
      );
      setDraft(message);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "The assistant couldn't respond. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  }

  async function handleLogout() {
    setError("");
    setIsLoggingOut(true);
    try {
      await axios.post(
        `${API_BASE_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );
      dispatch(clearUserData());
      dispatch(setAgents([]));
      dispatch(setSelectedAgentId(null));
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "We couldn't sign you out. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleInputKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const initials = (user?.name || user?.email || "U")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="workspace-chat-page">
      <header className="workspace-topbar">
        <div className="workspace-brand-group">
          <BackButton fallback="/my-agents" />
          <Link
            className="workspace-brand"
            to="/"
            aria-label="Automate AI home"
          >
            <span className="workspace-brand-mark">
              <AssistantIcon />
            </span>
            <span>
              Automate <strong>AI</strong>
            </span>
          </Link>
        </div>

        <div className="workspace-topbar-actions">
          <div
            className="workspace-credit"
            title="Credit balance is not available yet"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m10 2 2.1 5.9L18 10l-5.9 2.1L10 18l-2.1-5.9L2 10l5.9-2.1L10 2Z" />
            </svg>
            <span>Credits</span>
          </div>

          <HeaderMenu />

          <div
            className={`workspace-profile${isProfileOpen ? " is-open" : ""}`}
            onMouseEnter={() => setIsProfileOpen(true)}
            onMouseLeave={() => setIsProfileOpen(false)}
          >
            <button
              className="workspace-profile-button"
              type="button"
              aria-expanded={isProfileOpen}
              aria-label="Open profile menu"
              onClick={() => setIsProfileOpen((open) => !open)}
              onFocus={() => setIsProfileOpen(true)}
            >
              {user?.profileImage ? (
                <img src={user.profileImage} alt="" />
              ) : (
                <span className="workspace-profile-initials">{initials}</span>
              )}
              <span className="workspace-profile-chevron" aria-hidden="true">
                ⌄
              </span>
            </button>
            <div className="workspace-profile-panel">
              <div className="workspace-profile-details">
                <strong>{user?.name || "Your account"}</strong>
                <span>{user?.email || "Signed in"}</span>
              </div>
              <button
                className="workspace-logout-button"
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="workspace-chat" aria-label="AI chat">
        {messages.length === 0 ? (
          <div className="workspace-welcome">
            <div className="workspace-welcome-icon">
              <AssistantIcon />
            </div>
            <span className="workspace-kicker">YOUR AI WORKSPACE</span>
            <h1>How can I help you today?</h1>
            <p>
              Ask a question, explore an idea, or get help with your next task.
            </p>
            {selectedAgent && (
              <div className="workspace-selected-agent">
                <span className="workspace-agent-pulse" />
                Ready to chat with <strong>{selectedAgent.name}</strong>
              </div>
            )}
          </div>
        ) : (
          <div
            className="workspace-messages"
            ref={messageListRef}
            aria-live="polite"
          >
            {messages.map((message) => (
              <article
                className={`workspace-message workspace-message-${message.role}`}
                key={message.id}
              >
                {message.role === "assistant" && (
                  <span className="workspace-message-avatar">
                    <AssistantIcon />
                  </span>
                )}
                <div className="workspace-message-content">
                  <span className="workspace-message-author">
                    {message.role === "assistant" ? "Assistant" : "You"}
                  </span>
                  <p>{message.content}</p>
                </div>
              </article>
            ))}
            {isSending && (
              <div className="workspace-thinking" role="status">
                <span className="workspace-message-avatar">
                  <AssistantIcon />
                </span>
                <span className="workspace-thinking-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>Thinking...</span>
              </div>
            )}
          </div>
        )}

        <div className="workspace-composer-area">
          {(error || notice) && (
            <div
              className={`workspace-feedback${error ? " is-error" : ""}`}
              role={error ? "alert" : "status"}
            >
              <span>{error || notice}</span>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setNotice("");
                }}
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}
          <form className="workspace-composer" onSubmit={handleSend}>
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Message your assistant..."
              aria-label="Message your assistant"
              rows={1}
              maxLength={8000}
            />
            <div className="workspace-composer-toolbar">
              <div className="workspace-composer-options">
                <button
                  className="workspace-attach-button"
                  type="button"
                  title="Image attachments aren't supported by the chat API yet"
                  aria-label="Image attachments aren't supported by the chat API yet"
                  onClick={() =>
                    setNotice(
                      "Image attachments aren't supported by the chat API yet.",
                    )
                  }
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <rect x="2.5" y="3" width="15" height="14" rx="3" />
                    <circle cx="7" cy="8" r="1.5" />
                    <path d="m4 15 4-4 2.5 2.5 2-2L16 15" />
                  </svg>
                  <span>Image</span>
                </button>
                <AgentPicker
                  agents={agents}
                  isLoading={isLoadingAgents}
                  selectedAgentId={selectedAgentId}
                  onSelect={(agentId) => dispatch(setSelectedAgentId(agentId))}
                />
              </div>
              <button
                className="workspace-send-button"
                type="submit"
                disabled={!draft.trim() || isSending}
                aria-label="Send message"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3 10 17 3l-4.5 14-2.3-5-7.2-2Z" />
                  <path d="m10.2 12 3.2-3.2" />
                </svg>
                <span>{isSending ? "Sending" : "Send"}</span>
              </button>
            </div>
          </form>
          <p className="workspace-composer-note">
            Enter to send <span>·</span> Shift + Enter for a new line
          </p>
        </div>
      </section>
    </main>
  );
}
