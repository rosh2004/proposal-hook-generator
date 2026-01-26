---
name: implement-feature
description: Implements the next task or a specific feature from the task list. Reads progress/tasks.md, picks the next TODO task, and runs the full develop-test-review-simplify-verify cycle.
disable-model-invocation: true
---

Implement: $ARGUMENTS

## Instructions

### If $ARGUMENTS is a specific feature name:
Find all tasks for that feature in `progress/tasks.md` and execute them in order.

### If $ARGUMENTS is empty or "next":
Read `progress/tasks.md` and find the first task with status TODO (respecting dependencies — all "Depends On" tasks must be DONE).

### For Each Task:

#### Step 1: Prepare
1. Read the task from `progress/tasks.md`
2. Read the relevant spec (`specs/{feature}/design.md`)
3. Identify the assigned agent

#### Step 2: Develop
Delegate to the assigned agent (frontend-developer or backend-developer):
- Pass ONLY the relevant section of the design doc
- Pass ONLY the files the agent needs to create/modify
- Let the agent work with minimal context

#### Step 3: Test
Delegate to **test-writer** agent:
- Pass the implementation files
- Pass the acceptance criteria from requirements.md
- Agent writes tests and runs them
- If tests fail, agent fixes them

#### Step 4: Review
Delegate to **code-reviewer** agent:
- Let it run git diff and review
- If CRITICAL issues → go back to Step 2 with the feedback
- If warnings only → continue

#### Step 5: Simplify
Delegate to **code-simplifier** agent:
- Pass only the changed files
- Agent simplifies without changing behavior

#### Step 6: Verify
Delegate to **verifier** agent:
- Runs typecheck, lint, test, build
- If anything fails → go back to Step 2 with specific errors
- If all pass → task is complete

#### Step 7: Update Progress
1. Mark task as DONE in `progress/tasks.md`
2. Append entry to `progress/changelog.md`
3. Update `progress/status.md` with next task
4. Report what was completed

### After All Tasks for the Feature
Present a summary of everything implemented, files changed, and test results.
