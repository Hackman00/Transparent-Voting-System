import React, { useEffect, useState } from "react";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

function App() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  // Load polls
  useEffect(() => {
    loadPolls();
  }, []);

  async function loadPolls() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_BASE}/polls`);
      if (!res.ok) throw new Error("Failed to fetch polls");
      const data = await res.json();
      setPolls(data);
    } catch (err) {
      console.error(err);
      setError("Could not load polls. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  function handleOptionChange(index, value) {
    setOptions((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  }

  function handleAddOption() {
    setOptions((prev) => [...prev, ""]);
  }

  function handleRemoveOption(index) {
    if (options.length <= 2) return; // keep at least 2
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleCreatePoll(e) {
    e.preventDefault();
    setError("");

    const trimmedQuestion = question.trim();
    const trimmedOptions = options
      .map((o) => o.trim())
      .filter((o) => o !== "");

    if (!trimmedQuestion) {
      setError("Question cannot be empty.");
      return;
    }
    if (trimmedOptions.length < 2) {
      setError("Please provide at least 2 options.");
      return;
    }

    try {
      setCreating(true);
      const res = await fetch(`${API_BASE}/polls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmedQuestion,
          options: trimmedOptions,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to create poll");
      }

      setQuestion("");
      setOptions(["", ""]);
      await loadPolls();
    } catch (err) {
      console.error(err);
      setError(err.message || "Unexpected error creating poll.");
    } finally {
      setCreating(false);
    }
  }

  async function handleVote(pollId, optionId) {
    try {
      setError("");
      const res = await fetch(`${API_BASE}/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to cast vote");
      }

      await loadPolls();
    } catch (err) {
      console.error(err);
      setError(err.message || "Unexpected error casting vote.");
    }
  }

  const sortedPolls = [...polls].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="page">
      <div className="bg-orbit" />
      <div className="bg-orbit bg-orbit-2" />

      <header className="header">
        <div className="badge">Project • Online Voting System</div>
        <h1>Real-time Voting Dashboard</h1>
        <p>
          Create polls, collect votes, and visualize results instantly. Built
          with React and a Node.js API.
        </p>
      </header>

      <main className="grid">
        <section className="card">
          <h2>Create a new poll</h2>
          <p className="card-subtitle">
            Perfect for quick decisions, team votes, or classroom demos.
          </p>

          <form onSubmit={handleCreatePoll} className="form">
            <label className="field">
              <span className="field-label">Question</span>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Who should be the next team lead?"
              />
            </label>

            <div className="field">
              <div className="field-label-row">
                <span className="field-label">Options</span>
                <button
                  type="button"
                  className="ghost-chip"
                  onClick={handleAddOption}
                >
                  + Add option
                </button>
              </div>

              <div className="options-editor">
                {options.map((opt, index) => (
                  <div key={index} className="option-edit-row">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      placeholder={`Option ${index + 1}`}
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleRemoveOption(index)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {error && <div className="error-banner">{error}</div>}

            <button
              type="submit"
              className="primary-btn"
              disabled={creating}
            >
              {creating ? "Creating…" : "Create poll"}
            </button>

            <p className="hint">
              Demo mode: data is stored in memory on the server. Restarting the
              backend resets everything.
            </p>
          </form>
        </section>

        <section className="card card-polls">
          <div className="card-header-row">
            <div>
              <h2>Live polls</h2>
              <p className="card-subtitle">
                Vote on any poll and watch the distribution animate in real
                time.
              </p>
            </div>
            <div className="pill">
              <span className="pill-dot" />
              {loading ? "Syncing…" : `${polls.length} active`}
            </div>
          </div>

          <div className="polls-list">
            {loading && <div className="empty">Loading polls…</div>}
            {!loading && sortedPolls.length === 0 && (
              <div className="empty">No polls yet. Be the first to create one.</div>
            )}
            {!loading &&
              sortedPolls.map((poll) => (
                <PollCard
                  key={poll.id}
                  poll={poll}
                  onVote={handleVote}
                />
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function PollCard({ poll, onVote }) {
  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
  const created = new Date(poll.createdAt);
  const createdLabel = created.toLocaleString();

  return (
    <article className="poll-card">
      <div className="poll-header-row">
        <h3>{poll.question}</h3>
        <div className="poll-meta">
          <span>#{poll.id}</span>
          <span>•</span>
          <span>{createdLabel}</span>
        </div>
      </div>

      <div className="poll-stats">
        <span className="stat-chip">
          {totalVotes} vote{totalVotes === 1 ? "" : "s"}
        </span>
      </div>

      <div className="poll-options">
        {poll.options.map((option) => {
          const pct =
            totalVotes === 0 ? 0 : Math.round((option.votes / totalVotes) * 100);
          return (
            <div key={option.id} className="poll-option-row">
              <div className="poll-option-main">
                <div className="poll-option-text">
                  <span className="option-label">{option.text}</span>
                  <span className="option-meta">
                    {option.votes} · {pct}%
                  </span>
                </div>
                <button
                  className="ghost-btn"
                  onClick={() => onVote(poll.id, option.id)}
                >
                  Vote
                </button>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default App;
