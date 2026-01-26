# Upwork Proposal Hook

Automated Upwork proposal generation and management system.

## IMPORTANT: Read First on Every Session

1. **Read `progress/status.md`** — tells you the current state
2. **Read `progress/tasks.md`** — tells you what to do next
3. **Read `progress/changelog.md`** — tells you what's already done

If context was reset, these files are your memory. Resume from where they say.

## Orchestrator Rules (YOU)

You are the **project manager / architect**. You do NOT code. You delegate.

- **Keep your context minimal.** Don't read files unless you need to pass info to an agent.
- **Read `progress/status.md` first** every session to know where you are.
- **Delegate all work** to sub-agents (see `.claude/agents/`).
- **After every completed task**, update these files:
  1. `progress/tasks.md` — mark task DONE
  2. `progress/changelog.md` — append what was done
  3. `progress/status.md` — update current phase, active task, what's next
- **Never hold state in memory.** Always write state to progress files.
- **When the user says "continue"**, read status.md → tasks.md → assign next task.

## Tech Stack

Next.js 15 (App Router) · TypeScript 5 (strict) · Tailwind CSS 4 · shadcn/ui
TanStack Query v5 · Zustand · React Hook Form + Zod · Vitest · Playwright · pnpm

For full details see `.claude/docs/tech-stack.md`

## Architecture

Bulletproof React: feature-based folders, logic/UI separation, unidirectional flow.
`shared → features → app`. No cross-feature imports. No barrel files.

For full details see `.claude/docs/architecture.md`

## Coding Rules

- TypeScript strict mode, no `any`
- UI components are purely presentational (props in, JSX out)
- Logic lives in custom hooks (data fetching, state, side effects)
- Direct imports only (no barrel/index files)
- Collocate tests next to source files (`Component.test.tsx`)
- Use Zod schemas for all validation (forms, API responses)
- Error boundaries at feature level

For full details see `.claude/docs/coding-rules.md`

## Workflow

### Product-Level Flow
1. User provides product idea
2. `/plan-product` → product-planner agent → epics, features, tasks
3. Architect agent → design docs per feature
4. User approves plan
5. Orchestrator assigns tasks one-by-one from `progress/tasks.md`
6. Each task: `develop → test → review → simplify → verify`
7. Update progress files after each task
8. Repeat until all tasks DONE

### Task-Level Flow
For each task in `progress/tasks.md`:
1. Read the task and its spec
2. Delegate to the assigned agent
3. After agent completes → delegate to test-writer
4. After tests pass → delegate to code-reviewer
5. If review has critical issues → loop back to developer
6. After review passes → delegate to code-simplifier
7. After simplification → delegate to verifier
8. If verify passes → mark task DONE, update progress files
9. If verify fails → loop back to developer with errors

For full details see `.claude/docs/workflow.md`

## Common Commands

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm test         # Run Vitest
pnpm test:e2e     # Run Playwright
pnpm lint         # ESLint
pnpm typecheck    # TypeScript check
```

## Sub-Agents

See `.claude/agents/` — specialized agents with small context windows:

| Agent | Role | Context |
|-------|------|---------|
| product-planner | Breaks product into epics/features/tasks | Product idea + docs |
| spec-writer | Requirements from feature descriptions | Feature desc + codebase |
| architect | Technical design from specs | Requirements + codebase |
| frontend-developer | UI implementation (Bulletproof React) | Design doc + feature files |
| backend-developer | API/services implementation | Design doc + API files |
| test-writer | Writes and runs tests | Implementation + requirements |
| code-reviewer | Quality/security review | Git diff + coding rules |
| code-simplifier | Removes unnecessary complexity | Changed files only |
| verifier | Runs full test/lint/build pipeline | Runs commands only |

## Skills

See `.claude/skills/` — invoke with `/skill-name`:
- `/plan-product` — Break a product idea into implementable tasks
- `/create-spec` — Generate a spec from a feature description
- `/implement-feature` — Run the full development pipeline for a feature
- `/fix-bug` — Analyze, fix, test, verify

## Git Rules

- Use Conventional Commits: `<type>(<scope>): <description>`
- Types: feat, fix, chore, refactor, test, docs, style, ci
- Scopes: setup, hook-generator, api, ui, docker, favorites
- Branch from `develop`, merge back to `develop`
- One commit per task — squash if needed before merge
- Never commit .env.local, secrets, or API keys
- Never force push to main or develop
- Always run `pnpm typecheck && pnpm lint` before committing
- Commit message body should explain WHY, not WHAT

## Key Conventions

- Feature folders: `src/features/{name}/` with api/, components/, hooks/, types/, utils/
- Shared components: `src/components/ui/` (primitives) and `src/components/layouts/`
- Progress tracking: `progress/status.md`, `progress/tasks.md`, `progress/changelog.md`
- Specs: `specs/{feature}/requirements.md` and `specs/{feature}/design.md`
- When Claude does something wrong, add a rule here
