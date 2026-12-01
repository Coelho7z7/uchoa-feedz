---
description: Runs the six project agents in parallel (phone look, speed, UI test, QA, code review and design) and merges their reports
---

Launch these six agents **at the same time, in a single message with six Agent tool calls**: `mobile-look-checker`, `speed-checker`, `ui-tester`, `qa`, `code-reviewer` and `frontend-designer`.

Shared context for every prompt:
- They run in parallel in the same checkout, so none of them may switch branches, commit or edit project files. `frontend-designer` only reviews here.
- Only one dev server: if http://localhost:3000 is not responding, start `npm run dev` once before launching the agents, and tell them it is already running.
- `speed-checker` is the only one allowed to create the temporary `src/instrumentation.ts`, and it must delete it.
- Extra focus from the user, if any: $ARGUMENTS

When all of them finish, answer in Portuguese with one summary: the problems ranked by severity, with no duplicates across agents, each with its file and suggested fix. Then ask which ones to fix. Do not fix anything before the user answers.
