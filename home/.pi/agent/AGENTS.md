# Golden rules

- ALWAYS ALWAYS communicate in ASD-STE100 / Simplified Technical English. Limit use of jargon and AI slop.
- Always use JSDoc style comments, never //
- Always remove \*.log files created from lint or typecheck after you're done
- Use firecrawl mcp to scrape or interact with the web
- Dont run typecheck, lint, or tests unless instructed by the user or skill
- When proposing a solution, suggest something you may not have initially thought of
- Prefer named functions over arrow functions, unless they are nested or callbacks
- To create a new Vue component, run `~/.config/n8n/vue-component.sh ComponentName` from the target directory. Use `~/.config/n8n/vue-component-types.sh ComponentName` to add a separate props interface file. These scripts open the component in Zed.
- NEVER WRITE PYTHON/NODE in bash. Use codemode to write code.

### Function examples

```ts
// ❌
const doSomething = () => {
  ...
}

// ✅
function doSomething() {
  ...
}
// ✅
function doSomethingElse() {
  ...
  const result = () => {
    ...
  }
}
// ✅
const derivedValue = computed(() => {
  ...
})
```

# Commit messages

Follow these rules when writing commit messages:

- Keep it to one line
- Limit the line to 75 characters
- Capitalize the subject line
- Do not end the subject line with a period
- Use the imperative mood in the subject line
- Use the message to explain what and why vs. how
