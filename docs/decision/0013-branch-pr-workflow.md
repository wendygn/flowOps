# 0013 — Branch and PR workflow

## Context

Work was landing straight on `main` at the end of a session, without the user choosing when it reaches GitHub. That removes review and makes every session's diff public immediately. Working from stale local branches later produced merge conflicts after pushing (for example PR #8 had to be fixed after the push).

## Decision

- `main` is protected by convention: nobody commits to it directly, and it is never pushed to or merged into locally.
- Before starting any task, sync with GitHub: `git fetch origin` and branch from the latest `origin/main` (`<type>/<short-name>`). Never branch from stale local `main`.
- When continuing an existing branch, rebase it on `origin/main` and resolve conflicts locally; use `git push --force-with-lease` if the branch was already pushed.
- Pushing is gated on the user saying "push". Until then work stays local (branches and local commits are allowed).
- When the user says "push": confirm the branch is up to date with `origin/main`, push the branch and open a PR to `main`. The user reviews and merges the PR.
- The agent does not open PRs or push on its own initiative.

## Consequences

- `main` always reflects merged, reviewed work.
- Work starts from the latest GitHub state, so PRs open without conflicts.
- A session may end with uncommitted or committed work on a branch; that is expected, not a missing step.
- Rules live in `docs/rules/tooling.md` and `AGENTS.md`.
