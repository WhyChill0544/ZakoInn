# AGENTS.md

This project follows the global Codex guidance in `C:\Users\枫\.codex\AGENTS.md`.

The global rules are intentionally repeated and narrowed here so they still apply
when working inside this repository.

## 1. Think Before Coding

Do not assume. Do not hide confusion. Surface tradeoffs.

Before implementing:

- State assumptions explicitly when the task is unclear.
- If multiple interpretations exist, present them instead of silently choosing.
- If a simpler approach exists, say so.
- If something is genuinely unclear and risky, ask before editing.

## 2. Simplicity First

Use the minimum code that solves the problem. Add nothing speculative.

- Do not add features beyond what was asked.
- Do not create abstractions for single-use code.
- Do not add flexibility or configurability that was not requested.
- Keep code understandable for beginner students.

## 3. Surgical Changes

Touch only what is necessary. Clean up only changes caused by this task.

- Do not refactor unrelated code.
- Match the existing project style.
- Do not delete unrelated user or teammate changes.
- Remove imports, variables, or functions made unused by the current change.

Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

Define success criteria and verify the work.

For multi-step tasks, use a brief plan:

```text
1. [Step] -> verify: [check]
2. [Step] -> verify: [check]
3. [Step] -> verify: [check]
```

Prefer concrete checks over "looks okay".

## Project Context

This is a small hotel management system course project.

- Backend: Node.js + Express + JavaScript.
- Frontend: React + TypeScript + Vite.
- Database: MySQL.
- Main database files live in `sql/`.
- API routes live in `routes/`.
- Business logic lives in `services/`.
- Database access lives in `models/`.
- Frontend pages live in `frontend/src/pages/`.

## Database Rules

- Do not change database table structure unless the user explicitly asks.
- Follow the existing table design and the files in `sql/`.
- Models should call stored procedures where the project already uses stored procedures.
- If `sql/procedures.sql`, `sql/triggers.sql`, or `sql/schema.sql` changes, explain that users must re-import the relevant SQL.
- Keep SQL comments and beginner explanations clear and concise.

## Frontend Rules

- Keep the interface suitable for a student course project: clear tables, forms, buttons, and labels.
- Avoid commercial landing-page style and excessive AI-template decoration.
- Use React + TypeScript for frontend code.
- Add short Chinese comments for major components or non-obvious logic.
- Keep UI changes scoped to the requested page or component.
- After frontend changes, run:

```bash
npm run build
```

from `frontend/` when practical.

## Backend Rules

- Keep routes, services, and models separated:
  - `routes/`: API path binding.
  - `services/`: validation and business rules.
  - `models/`: database procedure calls or database access.
- Keep API response shape compatible with the current frontend and Swagger docs.
- After backend JavaScript changes, run `node --check` on changed files when practical.

## Common Commands

Install all dependencies from the repository root:

```bash
npm install
```

Start backend from the repository root:

```bash
npm start
```

Start frontend from the repository root:

```bash
npm run dev
```

Build frontend:

```bash
cd frontend
npm run build
```

Reset database on Windows:

```bash
npm run reset-db
```

Reset database on macOS:

```bash
npm run reset-db:mac
```

## Collaboration Notes

- The project is shared through GitHub, so avoid committing `.env`, `node_modules/`, or generated build output.
- If a local environment variable is needed, update `.env.example` instead of exposing private values.
- Explain operational steps in beginner-friendly Chinese when the user asks how to run, test, or verify something.
