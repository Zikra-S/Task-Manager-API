# Task Manager API

A JSON API for a team task board, built with Express 5 and Node.js. Projects hold tasks, tasks move through a workflow, and clients can filter, search, sort and page through them. Data is saved to a JSON file, so it survives a restart.

## Features

- Projects and tasks, with tasks nested under projects
- Task workflow: `open`, `in_progress`, `done`, with rules about which moves are allowed
- Validation that reports every problem at once
- Filtering, search, sorting and pagination
- Computed fields (`overdue`, `taskCounts`) that are never stored
- Stats endpoint for a dashboard
- API key protection on delete routes
- Request IDs and request logging
- Data saved to disk with safe writes

## Requirements

- Node.js 20.6 or newer

## Getting started

```bash
git clone https://github.com/Zikra-S/Task-Manager-API.git
cd task-manager-api
npm install
```

Create a `.env` file in the project folder:

```
PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json
```

Start the server:

```bash
npm run dev
```

The server runs at `http://localhost:3000`.

## Endpoints

Routes marked with a key need the `x-api-key` header.

| Method | Path                         | Description                                                       | Success |
| ------ | ---------------------------- | ----------------------------------------------------------------- | ------- |
| GET    | `/health`                    | API status and uptime                                             | 200     |
| GET    | `/projects`                  | List all projects                                                 | 200     |
| POST   | `/projects`                  | Create a project                                                  | 201     |
| GET    | `/projects/:projectId`       | One project, with task counts                                     | 200     |
| PATCH  | `/projects/:projectId`       | Rename a project                                                  | 200     |
| DELETE | `/projects/:projectId`       | Delete a project (key). Add `?force=true` to delete its tasks too | 204     |
| GET    | `/projects/:projectId/tasks` | Tasks in one project                                              | 200     |
| POST   | `/projects/:projectId/tasks` | Create a task in a project                                        | 201     |
| GET    | `/tasks`                     | All tasks                                                         | 200     |
| GET    | `/tasks/:taskId`             | One task                                                          | 200     |
| PATCH  | `/tasks/:taskId`             | Change fields or status                                           | 200     |
| DELETE | `/tasks/:taskId`             | Delete a task (key)                                               | 204     |
| GET    | `/stats`                     | Totals for a dashboard                                            | 200     |

## Task fields

```json
{
  "id": 1,
  "projectId": 1,
  "title": "Design the home page",
  "status": "open",
  "priority": "high",
  "dueDate": "2026-12-31",
  "tags": ["design", "ui"],
  "createdAt": "2026-12-17T09:30:00.000Z",
  "updatedAt": "2026-12-17T09:30:00.000Z",
  "completedAt": null,
  "overdue": false
}
```

| Field      | Rule                                                              |
| ---------- | ----------------------------------------------------------------- |
| `title`    | Required on create. 3 to 100 characters                           |
| `priority` | `low`, `medium` or `high`. Default `medium`                       |
| `dueDate`  | `YYYY-MM-DD` or `null`. Must be a real date                       |
| `tags`     | Up to 5 words, each 1 to 20 characters. Lowercased, no duplicates |
| `status`   | Only on PATCH: `open`, `in_progress` or `done`                    |

The server sets `id`, `projectId`, `status` on create, and all date stamps.

## Status workflow

```
open  <->  in_progress  <->  done
```

Allowed moves: `open` to `in_progress`, `in_progress` to `open` or `done`, and `done` to `in_progress`. Any other move returns `409 Conflict`. Moving to `done` sets `completedAt`. Moving out of `done` clears it.

## Query parameters for task lists

These work on `GET /tasks` and `GET /projects/:projectId/tasks`.

| Name       | Accepts                            | Example           |
| ---------- | ---------------------------------- | ----------------- |
| `status`   | `open`, `in_progress`, `done`      | `?status=open`    |
| `priority` | `low`, `medium`, `high`            | `?priority=high`  |
| `tag`      | One tag                            | `?tag=design`     |
| `overdue`  | `true`                             | `?overdue=true`   |
| `q`        | Text in the title, any case        | `?q=login`        |
| `sort`     | `createdAt`, `dueDate`, `priority` | `?sort=-priority` |
| `page`     | 1 or more. Default 1               | `?page=2`         |
| `limit`    | 1 to 50. Default 10                | `?limit=20`       |

A `-` before the sort field reverses it. Parameters can be combined: `?status=open&sort=dueDate&limit=5`.

List response:

```json
{
  "data": [{ "id": 3 }],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

## Examples

Create a project:

```bash
curl -X POST localhost:3000/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Website"}'
```

Create a task:

```bash
curl -X POST localhost:3000/projects/1/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Design the home page","priority":"high","tags":["design"]}'
```

Start the task:

```bash
curl -X PATCH localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

List open tasks, highest priority first:

```bash
curl "localhost:3000/tasks?status=open&sort=-priority"
```

Delete a project and its tasks:

```bash
curl -X DELETE "localhost:3000/projects/1?force=true" \
  -H "x-api-key: s3cret"
```

## Errors

Every error is JSON with an `error` field.

```json
{ "error": "Task not found" }
```

Validation errors add `details`:

```json
{
  "error": "Validation failed",
  "details": [{ "field": "title", "message": "title must be 3 to 100 characters" }]
}
```

| Code | Meaning                                                             |
| ---- | ------------------------------------------------------------------- |
| 400  | Bad body, bad query, or broken JSON                                 |
| 401  | Missing or wrong API key                                            |
| 404  | No such project, task or path                                       |
| 409  | Valid request that breaks a rule                                    |
| 500  | Server error. The response has a `requestId` to find it in the logs |

## Project structure

```
src/
├── server.js           Loads data and starts listening
├── app.js              Builds the app
├── db.js               In-memory data, load and save
├── errors.js           HttpError class
├── middleware/
│   ├── requestId.js    Gives each request an id
│   ├── logger.js       Logs each request
│   ├── requireKey.js   Checks the API key
│   ├── validate.js     Runs a check on the body
│   └── errorHandler.js Sends every error as JSON
├── validators/
│   ├── project.js
│   ├── task.js
│   └── query.js
├── lib/
│   └── tasks.js        Workflow, overdue, list and sort
└── routes/
    ├── projects.js
    ├── projectTasks.js
    ├── tasks.js
    └── stats.js
```

## Notes

- `overdue` and `taskCounts` are worked out on every response and never stored, so they are always correct.
- Data is written to a temporary file and then renamed, so a crash cannot leave a half-written `db.json`.
- `.env` and `data/` are not committed.
