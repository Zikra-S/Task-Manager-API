import { Router } from "express";
import { db } from "../db.js";
import { withOverdue } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
  const byStatus = { open: 0, in_progress: 0, done: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };
  let overdue = 0;

  for (const task of db.tasks) {
    byStatus[task.status]++;
    byPriority[task.priority]++;
    if (withOverdue(task).overdue) overdue++;
  }

  const total = db.tasks.length;
  const completionRate = total === 0 ? 0 : Math.round((byStatus.done / total) * 100) / 100;

  res.json({
    projects: db.projects.length,
    tasks: total,
    byStatus,
    byPriority,
    overdue,
    completionRate,
  });
});

export default router;
