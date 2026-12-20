import express from "express";
import { requestId } from "./middleware/requestId.js";
import { logger } from "./middleware/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { HttpError } from "./errors.js";

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

app.get("/boom", () => {
  throw new Error("Something broke");
});

app.use(() => {
  throw new HttpError(404, "Not found");
});

app.use(errorHandler);

export default app;
