---
description: Write a component-*.md spec from pasted context
argument-hint: "[--file] <context>"
---

Write a component spec file from the context below.

Context:
$ARGUMENTS

## Output mode

- Default is print mode: print the spec in the reply. Do not create a file.
- If the context starts with `--file`, use file mode: save the spec to a file.
- Do not treat the flag as part of the context.

## Process

1. Read the context. Find the intended purpose: what the component does, for whom, and why.
2. Research. Check the codebase for the existing component, its consumers, props, design tokens, and file paths that the context mentions. Use `rg` and `read`. Find the matching Reka UI primitive and the WAI-ARIA APG pattern, if they exist.
3. Write the spec with the template below. Use ONLY this template. Do NOT copy the structure or style of existing `component-*.md` files.
4. Output the spec in the selected mode:
   - File mode: save it as `component-<kebab-name>.md`. If the context gives a target folder, use it. If not, ask me where to save it.
   - Print mode: show the full spec in one fenced `md` code block so I can copy it. Do not create or edit files.
5. Review the spec against the rules below. Fix problems before you show it.
6. Give a short summary: file path (file mode only), main decisions, and open questions.

## Template

````md
# <Component>

<!-- One line description of the component. For example: A button triggers an action or opens a link. -->

## API Contract

<!-- Add optional TLDR paragraph about anything not-obvious in the following contract -->

<!-- Use typescript to outline props/events/slots -->

```ts
interface ComponentProps {
  /** Explain reason for prop. Why its required/option. What the default is. */
  prop: boolean;
}

interface ComponentEvents {
  /** Explain what event does in a single sentence */
  "update:modelValue": [value: Value];
}

interface ComponentSlots {
  /** Explain what the slot is for in a single sentence. */
  default?: () => unknown;
}
```

## Behaviour

<Must/Should/Won't bullet list.>

<!-- List component behaviour using Mudt/Should/Won't in bullet list. Focus on what the component does rather than technical requirements. These should be verifiable with tests. -->

## Open questions

<!-- Bullet list of open questions to consider -->

## References

<!-- Links to the Reka UI base, APG guide for this component, and so on. -->
````

Template notes:

- Omit the Events or Slots section if the component has none. Write "None" only if the absence is important.
- Do not list obvious items, such as "Must be accessible". Be specific to this component. For example: "Must move focus to the first item when the menu opens with ArrowDown."
- Start each Behaviour item with **Must**, **Should**, or **Won't**.

## Rules

| Rule                     | Meaning                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Requirement levels**   | Use Must / Should / Won't for behaviour and definitions. Put each level on the correct item: do not mark a nice-to-have as Must.                 |
| **Clear and consistent** | Easy to understand. Use the same names and values everywhere. No contradictions.                                                                 |
| **Specific**             | Minimal ambiguity. Use code (types, props, short snippets) where possible.                                                                       |
| **Correct**              | No errors of fact. Paths, props, current behaviour, and library facts must match the codebase and docs.                                          |
| **Feasible**             | Possible with a small blast radius on existing code. If the change affects many consumers or public APIs, say so and give the approximate count. |
| **Flexible**             | Open to change when new information arrives. Do not lock in implementation details that do not need it. Put undecided items in Open questions.   |
| **Verifiable**           | Each Must item can be tested (unit, component, story, e2e, or manual check).                                                                     |
| **Goal-oriented**        | Give a good reason for the component and its main decisions. Put the reason in the one-line description or the contract notes.                   |

## Tone

- Be pragmatic, not pedantic. Casual language is OK. Some ambiguity is OK when a competent engineer can make a sensible choice.
- Never accept errors of fact, contradictions, or misleading requirements.
- Test for ambiguity: "Can two engineers read this and build materially different things?" If yes, make it specific or add it to Open questions.
- Do not invent requirements that the context does not support. If the context is missing information, add an open question. Do not guess.

## Open questions

Only add questions that are relevant to the purpose of this component. Examples: edge cases (empty, loading, error, overflow, long text), keyboard and focus behaviour, interaction with existing components, migration of consumers, i18n, and theming. Do not add a generic checklist.
