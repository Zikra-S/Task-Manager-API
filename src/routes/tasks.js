import { Router } from "express";
import { db, save } from "../db.js";
import { HttpError } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { requireKey } from "../middleware/requireKey.js";
import { checkTask } from "../validators/task.js";
import { cleanTags, canMove, withOverdue, listTasks } from "../lib/tasks.js";

const router = Router();

router.param("taskId", (req, res, next, id) => {
  req.task = db.tasks.find((task) => task.id === Number(id));
  if (!req.task) throw new HttpError(404, "Task not found");
  next();
});

router.get("/", (req, res) => {
  res.json(listTasks(db.tasks, req.query));
});

router.get("/:taskId", (req, res) => {
  res.json(withOverdue(req.task));
});

router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  async (req, res) => {
    const body = req.body;
    const task = req.task;

    if ("status" in body && !canMove(task.status, body.status)) {
      throw new HttpError(409, `Cannot move a task from ${task.status} to ${body.status}`);
    }

    if ("title" in body) task.title = body.title.trim();
    if ("priority" in body) task.priority = body.priority;
    if ("dueDate" in body) task.dueDate = body.dueDate;
    if ("tags" in body) task.tags = cleanTags(body.tags);

    if ("status" in body && body.status !== task.status) {
      task.completedAt = body.status === "done" ? new Date().toISOString() : null;
      task.status = body.status;
    }

    task.updatedAt = new Date().toISOString();
    await save();

    res.json(withOverdue(task));
  },
);

router.delete("/:taskId", requireKey, async (req, res) => {
  db.tasks.splice(db.tasks.indexOf(req.task), 1);
  await save();
  res.status(204).end();
});

export default router;
