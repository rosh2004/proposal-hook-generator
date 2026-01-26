---
name: plan-product
description: Takes a full product idea and produces a complete implementation plan with epics, features, tasks, and specs. Use when the user describes their product concept.
disable-model-invocation: true
---

Plan the following product:

$ARGUMENTS

## Instructions

### Phase 1: Product Breakdown

Use the **product-planner** agent to:
1. Analyze the product idea
2. Break it into Epics → Features → Tasks
3. Create `specs/product-overview.md`
4. Update `progress/tasks.md` with the full task breakdown
5. Create `specs/{feature}/requirements.md` for each feature

Present the plan summary to the user. Wait for approval.

### Phase 2: Architecture (per feature)

For each feature (in implementation order), use the **architect** agent to:
1. Read the feature requirements
2. Produce `specs/{feature}/design.md`

Present each design for user review.

### Phase 3: Update Status

After planning is approved, update `progress/status.md`:
- Set Current Phase to "IMPLEMENTATION"
- Set What's Next to the first task from `progress/tasks.md`
- Log the planning completion in `progress/changelog.md`

### After Planning

The user can now say "continue" or "start implementing" and the orchestrator will:
1. Read `progress/tasks.md` to find the next TODO task
2. Assign it to the specified agent
3. After completion, update task status to DONE
4. Update `progress/changelog.md`
5. Update `progress/status.md` with next task
6. Move to the next task

This continues until all tasks are DONE.
