// server.js
const express = require("express");
const cors = require("cors");
const { createPoll, getPolls, getPollById, vote } = require("./pollsStore");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// get all polls
app.get("/api/polls", (req, res) => {
  res.json(getPolls());
});

// get single poll
app.get("/api/polls/:id", (req, res) => {
  const poll = getPollById(req.params.id);
  if (!poll) return res.status(404).json({ error: "Poll not found" });
  res.json(poll);
});

// create poll
app.post("/api/polls", (req, res) => {
  const { question, options } = req.body;

  if (!question || !Array.isArray(options) || options.length < 2) {
    return res
      .status(400)
      .json({ error: "Question and at least 2 options are required" });
  }

  const poll = createPoll(question, options);
  res.status(201).json(poll);
});

// vote on poll
app.post("/api/polls/:id/vote", (req, res) => {
  const { optionId } = req.body;
  if (!optionId) {
    return res.status(400).json({ error: "optionId is required" });
  }

  const updated = vote(req.params.id, optionId);
  if (!updated) {
    return res.status(404).json({ error: "Poll or option not found" });
  }

  res.json(updated);
});

app.listen(PORT, () => {
  console.log(`Voting API running at http://localhost:${PORT}`);
});
