import { HttpError } from "../errors.js";
import { checkQuery } from "../validators/query.js";

const MOVES = {
  open: ["in_progress"],
  in_progress: ["open", "done"],
  done: ["in_progress"],
};

const RANK = { low: 1, medium: 2, high: 3 };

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

function compareValues(x, y) {
  if (x < y) return -1;
  if (x > y) return 1;
  return 0;
}

function compareTasks(a, b, field, descending) {
  if (field === "dueDate") {
    if (a.dueDate === null && b.dueDate === null) return a.id - b.id;
    if (a.dueDate === null) return 1;
    if (b.dueDate === null) return -1;
  }

  let result;
  if (field === "priority") {
    result = compareValues(RANK[a.priority], RANK[b.priority]);
  } else {
    result = compareValues(a[field], b[field]);
  }

  if (descending) result = -result;
  return result || a.id - b.id;
}

export function listTasks(tasks, query) {
  const problems = checkQuery(query);
  if (problems.length > 0) {
    throw new HttpError(400, "Validation failed", problems);
  }

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);

  let list = tasks.map(withOverdue);

  if (query.status !== undefined) {
    list = list.filter((task) => task.status === query.status);
  }

  if (query.priority !== undefined) {
    list = list.filter((task) => task.priority === query.priority);
  }

  if (query.tag !== undefined) {
    const tag = query.tag.trim().toLowerCase();
    list = list.filter((task) => task.tags.includes(tag));
  }

  if (query.overdue === "true") {
    list = list.filter((task) => task.overdue);
  }

  if (query.q !== undefined) {
    const text = query.q.toLowerCase();
    list = list.filter((task) => task.title.toLowerCase().includes(text));
  }

  if (query.sort !== undefined) {
    const descending = query.sort.startsWith("-");
    const field = descending ? query.sort.slice(1) : query.sort;
    list.sort((a, b) => compareTasks(a, b, field, descending));
  }

  const total = list.length;

  return {
    data: list.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
