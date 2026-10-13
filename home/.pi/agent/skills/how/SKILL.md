---
name: how
description: >
  Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation. Use for "how does X work", code walkthroughs, and explaining sub-systems/data-flow/components.
disable-model-invocation: true
---

# How

Explore the codebase to answer "how does X work?" questions. Produce architectural explanations at the level of a senior engineer onboarding onto a subsystem, enough to build a working mental model, not so much that it reads like annotated source code.

## Workflow

1. **Explore**: Spawn sub-agent to explore the codebase, using `references/sub-agent-task.md` as a the base for the prompt.
2. **Synthesize**: One sub-agent returns findings, format response using `references/output-format.md`
3. **Present**: Present the explainer's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.

## Notes

The explanation uses the sections defined in `references/output-format.md`, dropping any that do not apply: Overview, Key Concepts, How It Works, Where Things Live, Gotchas.
