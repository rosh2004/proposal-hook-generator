---
name: create-spec
description: Generate a structured requirements spec from a feature description. Use when the user describes a new feature they want to build.
disable-model-invocation: true
---

Create a spec for the following feature:

$ARGUMENTS

## Instructions

1. Use the **spec-writer** sub-agent to generate requirements
2. The agent will:
   - Explore the existing codebase for context
   - Read architecture and tech stack docs
   - Produce a structured requirements document
3. Output goes to `specs/{feature-name}/requirements.md`
4. After the spec is created, present a summary to the user for review
5. Do NOT proceed to implementation until the user approves the spec
