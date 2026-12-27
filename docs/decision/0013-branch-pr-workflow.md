# 0013 — Branch and PR workflow

## Context

Work was landing straight on `main` at the end of a session, without the user choosing when it reaches GitHub. That removes review and makes every session's diff public immediately.

## Decision

- `main` is protected by convention: nobody commits to it directly, and it is never pushed to or merged into locally.
- Each feature, fix, or session starts a branch off `main`: `<type>/<short-name>` (`feat/`, `fix/`, `docs/`, `chore/`).
- Pushing is gated on the user saying "push". Until then work stays local (branches and local commits are allowed).
- When the user says "push": push the branch and open a PR to `main`. The user reviews and merges the PR.
- The agent does not open PRs or push on its own initiative.

## Consequences

- `main` always reflects merged, reviewed work.
- A session may end with uncommitted or committed work on a branch; that is expected, not a missing step.
- Rules live in `docs/rules/tooling.md` and `AGENTS.md`.
