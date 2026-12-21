import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";

export const db = {
  nextProjectId: 1,
  nextTaskId: 1,
  projects: [],
  tasks: [],
};

function filePath() {
  return process.env.DATA_FILE || "data/db.json";
}

export async function load() {
  try {
    const text = await readFile(filePath(), "utf8");
    const saved = JSON.parse(text);
    db.nextProjectId = saved.nextProjectId ?? 1;
    db.nextTaskId = saved.nextTaskId ?? 1;
    db.projects = saved.projects ?? [];
    db.tasks = saved.tasks ?? [];
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
}

let pending = Promise.resolve();

async function write() {
  const file = filePath();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file + ".tmp", JSON.stringify(db, null, 2));
  await rename(file + ".tmp", file);
}

export function save() {
  pending = pending.catch(() => {}).then(write);
  return pending;
}
