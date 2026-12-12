---
name: code-review
description: >
  Review the changes since a fixed point (commit, branch, tag, or merge-base) against project rules and best practice standards. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".
disable-model-invocation: true
---

Perform deep code review focusing on findings critical bugs, repo violations and enforcing standards.

## Rules

- Project and global `AGENTS.md` file
- Complexity: `rules/complexity.md`
- Smells: `rules/code-smells.md`
- Typescript: `rules/ts.md`
- Tests: `rules/tests.md`
- Design: `rules/design.md`

## Workflow
Always follow this workflow: 

1. **Pin to a fix point**: Capture the diff command once (`git diff <fixed-point>...HEAD`) as well as the commit list (`git log <fixed-point>..HEAD --oneline`). Before going further, confirm the fixed point resolves (git rev-parse <fixed-point>) and the diff is non-empty.
2. **Get ticket context**: Use Linear tool to get ticket context. This step is optional. Use `ask-user` if they want to provide ticket context or skip this step.
3. **Prep**: Run typecheck/lint/test on CHANGED files specifically. Stop if tests/type/lint fails.
4. **Review**: ALWAYS start parrallel sub-agents with fresh context window. Dont skip this step.:
    - Conventions: Use AGENTS.md files
    - Rules: Use code rules from `/rules` folder (relative to this skill)
    - UI: Use `ui-review` and `vue-best-practices` skill    
5. **Check**: Main agent checks if findings are valid, elminating false positives. 

Finally, report findings, rating each issues from 0-100.

### Scoring

- **0-25**: Likely false positive or pre-existing issue
- **26-50**: Minor nitpick not explicitly in rules
- **51-75**: Valid but low-impact issue
- **76-90**: Important issue requiring attention
- **91-100**: Critical bug or rules violation

**Only report issues with confidence ≥ 80**

Finally, output a report for each high-confidence issue. Include:

- Clear description and confidence score
- File path and line number
- What ruleset it broke
- Concrete fix suggestion

Group issues by severity (Critical: 90-100, Important: 80-89).
