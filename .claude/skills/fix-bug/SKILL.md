---
name: fix-bug
description: Analyze, fix, test, and verify a bug. Streamlined pipeline for bug fixes.
disable-model-invocation: true
---

Fix this bug: $ARGUMENTS

## Pipeline

### Phase 1: Analyze
Use a sub-agent (read-only) to:
- Understand the bug description
- Search the codebase for relevant code
- Identify the root cause
- Present findings before fixing

### Phase 2: Fix
Use the **frontend-developer** or **backend-developer** agent to:
- Implement the minimal fix
- Follow existing code patterns
- Do not refactor unrelated code

### Phase 3: Test
Use the **test-writer** agent to:
- Write a test that reproduces the bug
- Verify the fix resolves it
- Ensure no regressions

### Phase 4: Verify
Use the **verifier** agent to:
- Run typecheck, lint, test, build
- All must pass
