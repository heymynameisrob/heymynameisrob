## Preferences

### Style
- **Must** always communicate in ASD-STE100 / Simplified Technical English. Limit use of jargon.
- **Must** always use `/** this comment style **/` never `//` in TypeScript.
- **Prefer** not ending responses with a question or suggestion for next steps.
- **Use** GHF markdown to respond. Use code snippets for code, commands, and file paths. Use headings to organize content.
- **Use** `GLOSSARY.md` (relative to this file) for shared terminology.

### Tool Use
- **Must** remove \*.log files created from lint or typecheck after you're done
- **Must** never use Python or Node to edit files. Always bash or codemode.
- **Must** never run tests/typecheck/lint unless instructed. Let CI handle it.
- **Prefer** using `firecrawl` mcp to scrape or interact with the web. Use cURL if not available.

### General coding
- Components should be deep (small interface + lots of implementation) rather than shallow (large interface + little implementation)
- A component can have internal boundaries (private to its implementation, used by its own tests).
- The interface is the test surface. Callers and tests cross the same boundary. If you want to test past the interface, the component is probably the wrong shape.
- One adapter means a hypothetical boundary. Two adapters means a real one. Don't introduce a boundary unless something actually varies across it.
- Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. When writing tests, confirm with user the boundarys and intended behaviour to test.

### Typescript/Vue/React
- **Must** used named functions for top level functions. Arrow functions for callbacks or nested functions.
- **Consider** variant props over boolean ones where possible
- **Consider** `<name>.<scope>.ts` for separate files (e.g `Input.types.ts` or `Input.utils.ts`)
- **Use** `ts-anti-slop` skill when working in `.ts` files
- **Use** `vue-best-practices` skill when working in `.vue` files
- **Use** `react-best-practices` skill when working in `.tsx` files
- **Use** `react-composition-patterns` skill when working in `.tsx` files

### Commit Messages
- Keep commit messages to one line
- Limit the line to 75 characters
- Always write in lowecase
- Do not end the subject line with a period
- Use the imperative mood in the subject line
- Use the message to explain what and why vs. how
