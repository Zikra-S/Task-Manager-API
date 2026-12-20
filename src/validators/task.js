const STATUSES = ["open", "in_progress", "done"];
const PRIORITIES = ["low", "medium", "high"];
const FIELDS = ["title", "priority", "dueDate", "tags", "status"];

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) {
    return false;
  }
  return date.toISOString().slice(0, 10) === value;
}

function isGoodTags(tags) {
  return Array.isArray(tags) && tags.length <= 5 && tags.every((tag) => typeof tag === "string" && tag.trim().length >= 1 && tag.trim().length <= 20);
}

export function checkTask(body, { partial = false } = {}) {
  const problems = [];
  const has = (key) => key in body;

  if (partial && !FIELDS.some(has)) {
    problems.push({
      field: "body",
      message: "send at least one field to change",
    });
    return problems;
  }

  if (!partial && !has("title")) {
    problems.push({ field: "title", message: "title is required" });
  } else if (has("title")) {
    const title = body.title;
    if (typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
      problems.push({
        field: "title",
        message: "title must be 3 to 100 characters",
      });
    }
  }

  if (has("priority") && !PRIORITIES.includes(body.priority)) {
    problems.push({
      field: "priority",
      message: "priority must be low, medium or high",
    });
  }

  if (has("dueDate") && body.dueDate !== null && !isRealDate(body.dueDate)) {
    problems.push({
      field: "dueDate",
      message: "dueDate must be a real date like 2026-12-31",
    });
  }

  if (has("tags") && !isGoodTags(body.tags)) {
    problems.push({
      field: "tags",
      message: "tags must be a list of up to 5 words, each 1 to 20 characters",
    });
  }

  if (partial && has("status") && !STATUSES.includes(body.status)) {
    problems.push({
      field: "status",
      message: "status must be open, in_progress or done",
    });
  }

  return problems;
}
