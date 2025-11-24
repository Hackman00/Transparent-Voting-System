// pollsStore.js
let polls = [];
let nextPollId = 1;
let nextOptionId = 1;

function createPoll(question, optionsTextArray) {
  const options = optionsTextArray
    .filter((t) => t && t.trim() !== "")
    .map((text) => ({
      id: String(nextOptionId++),
      text: text.trim(),
      votes: 0,
    }));

  const poll = {
    id: String(nextPollId++),
    question: question.trim(),
    options,
    createdAt: new Date().toISOString(),
  };

  polls.push(poll);
  return poll;
}

function getPolls() {
  return polls;
}

function getPollById(id) {
  return polls.find((p) => p.id === id) || null;
}

function vote(pollId, optionId) {
  const poll = getPollById(pollId);
  if (!poll) return null;
  const option = poll.options.find((o) => o.id === optionId);
  if (!option) return null;
  option.votes += 1;
  return poll;
}

module.exports = {
  createPoll,
  getPolls,
  getPollById,
  vote,
};
