---
name: code-review
description: >
  Review the changes since a fixed point (commit, branch, tag, or merge-base) against project rules and best practice standards. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".
disable-model-invocation: true
---

Perform deep code review focusing on findings critical bugs, repo violations and enforcing standards.

## References

Load the project/folder `AGENTS.md` to check for project violations. Refer to the below to enforce good quality code:

- Correctness: `rules/correctness.md`
- Complexity: `rules/complexity.md`
- Smells: `rules/code-smells.md`
- Blast Radius: `rules/blast-radius.md`
- If `.ts` changes, load `ts-best-practices` skill
- If `.vue` changes, load `vue-best-practices` skill
- If `.tsx` changes, load `vercel-react-best-practices` and `composition-patterns`

## Process

1. **Pin to a fix point**: Capture the diff command once (`git diff <fixed-point>...HEAD`) as well as the commit list (`git log <fixed-point>..HEAD --oneline`). Before going further, confirm the fixed point resolves (git rev-parse <fixed-point>) and the diff is non-empty.
2. **Get ticket context**: Use Linear tool to get ticket context. This step is optional. Use `ask-user` if they want to provide ticket context or skip this step.
3. **Check**: Run typecheck/lint/test on CHANGED files specifically, not on entire package/folder.
4. **Review**: Review the code using the references above

Finally, report findings, rating each issues from 0-100.

### Scoring

- **0-25**: Likely false positive or pre-existing issue
- **26-50**: Minor nitpick not explicitly in AGENTS.md
- **51-75**: Valid but low-impact issue
- **76-90**: Important issue requiring attention
- **91-100**: Critical bug or explicit AGENTS.md violation

**Only report issues with confidence ≥ 80**

Finally, output a report for each high-confidence issue. Include:

- Clear description and confidence score
- File path and line number
- Concrete fix suggestion

Group issues by severity (Critical: 90-100, Important: 80-89).
