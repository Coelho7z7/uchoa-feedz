# CLAUDE.md

These instructions apply to every task performed in this repository.

> [!IMPORTANT]
> **Never list Claude as a collaborator of this project.** No `Co-Authored-By` lines in commits, no "Generated with Claude Code" in PR descriptions, and no attribution to Claude anywhere in the repository.

## Git workflow

- `main` is the main branch and `dev` is the development branch.
- Create a new branch from `dev` for every change (e.g. `feature/...`, `fix/...`, `docs/...`) and merge it back into `dev`.

## General principles

- Prioritize clean, readable and maintainable code.
- Never overengineer. Prefer simplicity over cleverness.
- Keep changes as small as possible and focused on the requested task — no unrelated refactors.
- Avoid unnecessary dependencies.
- Respect the existing architecture and conventions. Do not introduce new patterns unless requested.

## Language

Source code is always in English: variables, functions, classes, types, filenames, folder names, database columns, etc. Never create new identifiers in Portuguese.

Portuguese is allowed only for user-facing text: UI, notifications, validation messages, emails and documentation intended for Brazilian users.

## Naming

Use descriptive names and avoid abbreviations or generic names like `data`, `list`, `temp`, `aux`, `obj`.

## Comments

Prefer self-documenting code. Only comment to explain business rules — never obvious code.

## Code style

- Prefer early returns and avoid deep nesting.
- Never silently ignore errors: no empty `catch` blocks; log useful information and return meaningful errors.
- Avoid unnecessary queries, renders and loops, but do not optimize prematurely.

## Diffs

Do not reorder imports or reformat unrelated files. Keep diffs as small as possible.

## Before finishing a task

- Code compiles and no obvious bugs were introduced.
- No duplicated code, dead code or unused imports remain.
- No unnecessary comments were added.

## Communication

When presenting changes, briefly explain why they were made, possible side effects and important decisions. If there were multiple approaches, say why the chosen one is preferred. Avoid unnecessary verbosity.
