import { Router } from "express";
import { db } from "../db.js";
import { HttpError } from "../errors.js";

const router = Router();

router.param("projectId", (req, res, next, id) => {
  req.project = db.projects.find((p) => p.id === Number(id));
  if (!req.project) throw new HttpError(404, "Project not found");
  next();
});

function readName(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 50) {
    throw new HttpError(400, "name must be 2 to 50 characters");
  }
  return name;
}

function checkUnique(name, ownId) {
  const taken = db.projects.some((p) => p.id !== ownId && p.name.toLowerCase() === name.toLowerCase());
  if (taken) {
    throw new HttpError(409, "A project with this name already exists");
  }
}

function withCounts(project) {
  const taskCounts = { open: 0, in_progress: 0, done: 0 };
  for (const task of db.tasks) {
    if (task.projectId === project.id) {
      taskCounts[task.status]++;
    }
  }
  return { ...project, taskCounts };
}

router.get("/", (req, res) => {
  res.json(db.projects);
});

router.post("/", (req, res) => {
  const name = readName(req.body);
  checkUnique(name);

  const project = {
    id: db.nextProjectId++,
    name,
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);

  res.status(201).location(`/projects/${project.id}`).json(project);
});

router.get("/:projectId", (req, res) => {
  res.json(withCounts(req.project));
});

router.patch("/:projectId", (req, res) => {
  const name = readName(req.body);
  checkUnique(name, req.project.id);

  req.project.name = name;
  res.json(req.project);
});

export default router;
