import { Router } from "express";
import { db } from "../db.js";
import { HttpError } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { checkTask } from "../validators/task.js";
import { cleanTags } from "../lib/tasks.js";

const router = Router();

router.param("taskId", (req, res, next, id) => {
  req.task = db.tasks.find((task) => task.id === Number(id));
  if (!req.task) throw new HttpError(404, "Task not found");
  next();
});

router.get("/:taskId", (req, res) => {
  res.json(req.task);
});

router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  (req, res) => {
    const body = req.body;
    const task = req.task;

    if ("title" in body) task.title = body.title.trim();
    if ("priority" in body) task.priority = body.priority;
    if ("dueDate" in body) task.dueDate = body.dueDate;
    if ("tags" in body) task.tags = cleanTags(body.tags);

    task.updatedAt = new Date().toISOString();
    res.json(task);
  },
);

router.delete("/:taskId", (req, res) => {
  db.tasks.splice(db.tasks.indexOf(req.task), 1);
  res.status(204).end();
});

export default router;
