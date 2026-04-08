---
description: "Stage changes and create a git commit with an auto-drafted message."
argument-hint: "[message]"
---

# Commit

Create a git commit for the current changes. If a message is provided as `$ARGUMENTS`, use it directly. Otherwise, inspect the diff and draft an appropriate message.

## Steps

1. Run `git status --short` to see what's changed.

2. Run `git diff HEAD` (staged + unstaged) to understand the nature of the changes.

3. Run `git log --oneline -10` to understand recent history — what has been worked on, the commit message style, and how this change fits into the narrative. Use this context to write a more meaningful commit message, not just to copy the format.

4. If `$ARGUMENTS` is provided, use it as the commit message. Otherwise draft a message:
   - First line: concise summary under 72 chars (`type: description`)
   - Use conventional commit prefixes: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`
   - Add a body only if the change needs explanation

5. Stage the relevant files. Prefer staging specific files over `git add -A`. Never stage:
   - `.env` files or anything containing secrets
   - Large binary files unless clearly intentional

6. Create the commit:
   ```bash
   git commit -m "$(cat <<'EOF'
   <message here>
   EOF
   )"
   ```

7. Run `git status` to confirm the commit succeeded and show the result to the user.

## Notes

- If the working tree is clean, report that there is nothing to commit.
- If there are untracked files that look unintentional (e.g. temp files, build artifacts), flag them but do not stage them.
- Never use `--no-verify` unless the user explicitly asks.
- Never amend a commit unless the user explicitly asks.
