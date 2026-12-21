const STATUSES = ["open", "in_progress", "done"];
const PRIORITIES = ["low", "medium", "high"];
const SORTS = ["createdAt", "dueDate", "priority"];

function isWholeNumber(value) {
  return typeof value === "string" && /^\d+$/.test(value);
}

export function checkQuery(query) {
  const problems = [];
  const has = (key) => query[key] !== undefined;

  if (has("status") && !STATUSES.includes(query.status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }

  if (has("priority") && !PRIORITIES.includes(query.priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }

  if (has("tag") && typeof query.tag !== "string") {
    problems.push({ field: "tag", message: "tag must be one word" });
  }

  if (has("overdue") && query.overdue !== "true") {
    problems.push({ field: "overdue", message: "overdue must be true" });
  }

  if (has("q") && typeof query.q !== "string") {
    problems.push({ field: "q", message: "q must be text" });
  }

  if (has("sort")) {
    const field = typeof query.sort === "string" ? query.sort.replace(/^-/, "") : "";
    if (!SORTS.includes(field)) {
      problems.push({
        field: "sort",
        message: "sort must be createdAt, dueDate or priority",
      });
    }
  }

  if (has("page") && (!isWholeNumber(query.page) || Number(query.page) < 1)) {
    problems.push({
      field: "page",
      message: "page must be a whole number of 1 or more",
    });
  }

  if (has("limit") && (!isWholeNumber(query.limit) || Number(query.limit) < 1 || Number(query.limit) > 50)) {
    problems.push({
      field: "limit",
      message: "limit must be a whole number from 1 to 50",
    });
  }

  return problems;
}
