import { HttpError } from "../errors.js";

export function validate(check) {
  return (req, res, next) => {
    const body = req.body ?? {};

    if (typeof body !== "object" || Array.isArray(body)) {
      throw new HttpError(400, "Validation failed", [{ field: "body", message: "body must be a JSON object" }]);
    }

    const problems = check(body);

    if (problems.length > 0) {
      throw new HttpError(400, "Validation failed", problems);
    }

    req.body = body;
    next();
  };
}
