const MOVES = {
  open: ["in_progress"],
  in_progress: ["open", "done"],
  done: ["in_progress"],
};

export function cleanTags(tags) {
  return [...new Set(tags.map((tag) => tag.trim().toLowerCase()))];
}

export function canMove(from, to) {
  return from === to || MOVES[from].includes(to);
}

export function withOverdue(task) {
  const today = new Date().toISOString().slice(0, 10);
  const overdue = task.dueDate !== null && task.dueDate < today && task.status !== "done";
  return { ...task, overdue };
}
