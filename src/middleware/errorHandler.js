import { HttpError } from "../errors.js";

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    const body = { error: err.message };
    if (err.details) {
      body.details = err.details;
    }
    return res.status(err.status).json(body);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  console.error(`${req.id.slice(0, 8)} ERROR`, err);
  res.status(500).json({ error: "Internal server error", requestId: req.id });
}
