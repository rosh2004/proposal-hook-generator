# Workflow Details

> Main flow is in CLAUDE.md. This file covers what CLAUDE.md doesn't.

## Feedback Loops

- **Review finds critical issues** → back to developer agent with specific feedback
- **Verify fails** → back to developer agent with specific errors
- **Tests fail** → test-writer tries to fix, if can't → back to developer

## Context Reset Protocol

If the session is reset (context cleared, new conversation):

1. Orchestrator reads `progress/status.md` → knows current phase
2. Reads `progress/tasks.md` → knows what's done and what's next
3. Reads `progress/changelog.md` → knows what happened
4. Resumes from where it left off — no information lost

## Agent Context Rules

Each agent receives MINIMAL context:

| Agent | What It Gets |
|-------|-------------|
| product-planner | Product idea + tech-stack.md + architecture.md |
| architect | requirements.md + architecture.md + coding-rules.md + codebase exploration |
| frontend-developer | design.md (relevant section) + feature files only |
| backend-developer | design.md (relevant section) + API files only |
| test-writer | Implementation files + requirements.md |
| code-reviewer | git diff output + coding-rules.md + architecture.md |
| code-simplifier | Changed files only |
| verifier | Nothing (runs commands, reads output) |

The orchestrator keeps minimal context — reads files, delegates, updates progress, moves on.
