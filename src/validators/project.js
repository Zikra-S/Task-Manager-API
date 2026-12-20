export function checkProject(body, { partial = false } = {}) {
  const problems = [];

  if (partial && !("name" in body)) {
    problems.push({
      field: "body",
      message: "send at least one field to change",
    });
    return problems;
  }

  if (body.name === undefined) {
    problems.push({ field: "name", message: "name is required" });
  } else if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 50) {
    problems.push({
      field: "name",
      message: "name must be 2 to 50 characters",
    });
  }

  return problems;
}
