---
description: Check that a design-system component in the app matches its Storybook render
argument-hint: "<ComponentName> [route...]"
---

Check that each rendered instance of `$1` in the running app has the same computed styles as the Storybook render with the same props.
Extra arguments are routes to check: `${@:2}`. If the arguments contain `--dev`, use dev mode (see step 1). Otherwise use production mode.

## Rules

- Work from the n8n repo root.
- NEVER read, print, or `cat` `~/.config/n8n/.env`. Only pass its path. The script reads it.
- Do not put credentials on the command line.
- Do not commit anything in `.ds-match/`. Git ignores it through `.git/info/exclude`.
- Do not change source files. This check is read-only. The only process that the check may stop is the n8n process on :5678 (production mode).
- Use codemode for multi-step work: batching shell calls, parsing JSON, and comparing lists.
- Write the final report in ASD-STE100 Simplified Technical English.

## Files

- Script: `~/.pi/agent/scripts/ds-match/ds-match.mjs <config.json>`
- Production setup: `~/.pi/agent/scripts/ds-match/prod-up.sh [--force]`. It builds `editor-ui` with Vue devtools support (no repo change) when the frontend source changed, restarts n8n on :5678 if it serves an older build, and waits until it is ready. Logs: `.ds-match/build.log`, `.ds-match/n8n.log`.
- Specs: `.ds-match/specs/<Component>.json` (what to compare)
- Config for a run: `.ds-match/config.<Component>.json` (spec + routes + run options)
- Output: `.ds-match/out/<Component>-<time>.md` and `.json`
- Session: `.ds-match/auth.json` (the script makes it)

## Steps

1. **Prepare the app.**
   - **Production mode (default):** run `~/.pi/agent/scripts/ds-match/prod-up.sh`. App URL: `http://localhost:5678`.
     Tell the user before you run it that it can stop and restart n8n on :5678. The new n8n runs in the background after the check.
     Exit code 1: build failed. Show the end of `.ds-match/build.log` and stop. Exit code 2: n8n did not start. Show the end of `.ds-match/n8n.log` and stop.
     A production build has the same CSS order as the real product. Caller files in the report come from file names, so two files with the same name show as `a | b`.
   - **Dev mode (`--dev`):** App URL: `http://localhost:8081`. Run `curl -s -o /dev/null -w '%{http_code}' http://localhost:8081/rest/settings`. If it is down, stop and ask the user to start it.
2. **Check Storybook.** Run `curl -s -o /dev/null -w '%{http_code}'` against:
   - `http://localhost:6006/index.json` (Storybook dev). If it is down, start it in the background with
     `pnpm --filter @n8n/storybook dev > .ds-match/storybook.log 2>&1 &` and wait until it responds.
     Storybook must be the dev server, not a static build. The script reads Vue props from the DOM.

3. **Find the story.** Get `http://localhost:6006/index.json` and find the story entries for the component, using `importPath` or `title`.
   Use the story with the most generic render, usually `--default`, where args go directly to the component.
   Read the story file. Make sure that the render uses `v-bind="args"`. If no story does this, stop and report it.

4. **Get or create the spec.** If `.ds-match/specs/$1.json` exists, use it.
   If not, create it from the component source:
   - `propKeys`: props that change how the component looks (variant, size, state flags). Leave out content props (label, text, data) and props that cannot go in a URL.
   - `parts`: the root (`"selector": null`) plus important inner elements. Use structural selectors with `:scope`, because CSS module class names are hashed.
   - `match` for each part: the CSS properties that the component's own styles set. Wildcards are allowed (`padding-*`, `border-*-radius`).
   - Leave out content-driven properties (`width`, auto `height`, text) and layout properties that the caller owns (`margin-*`, `position`, `flex-*`, `align-self`, `z-index`).
   - `debugVars`: the component's main CSS custom properties. They help to explain a failure.
   - `states`: `["default", "hover"]` for interactive components, otherwise `["default"]`.
   - `expectedValues`: for each prop in `propKeys` that has fixed options, the list from the story `argTypes` options or the prop type.
   - `componentSelectors`: regex sources that match the component's global class in a stylesheet, for example `"\\.button(?![\\w-])"`. The script uses them to find the source of a global leak.
   Show the spec to the user with `ask_user` and get approval before you continue.

5. **Select routes from props coverage.** If the user gave routes, use them. If not:
   - Use `rg` to find consumers of the component: direct use, and wrapper components in the design system that render it.
   - For each call site, read the static values of the props in `propKeys`. A missing prop has the default value from `withDefaults` in the component. Dynamic bindings (`:variant="x"`) are "unknown".
   - Map the consumer views to routes with `packages/frontend/editor-ui/src/app/router.ts` and the module route files.
   - Select routes so that each value in `expectedValues` is covered by at least `minInstancesPerGroup` call sites if possible. Prefer this over routes that only have many instances.
   - If the change under test targets one value (for example `variant=solid`), give that value the most coverage.
   - Route params `:workflowId`, `:projectId`, `:credentialId`, and `:executionId` are allowed. The script resolves them from the API. Leave out routes with other params.
   - When a consumer only shows after an interaction (modal, dropdown, hover reveal, tab), add `steps` to the route. Get the selectors from `data-test-id` attributes in the source:
     ```json
     { "path": "/home/workflows", "label": "workflows: create menu", "steps": [{ "click": "[data-test-id=add-resource]" }] }
     ```
     Step types: `click`, `hover`, `press` (a key), `waitFor` (a selector), `wait` (ms). The script blocks requests that change data, but do not add steps that save, delete, or execute.
   - Keep the full list of consumer files, with their props, for step 8.

6. **Write the run config** to `.ds-match/config.$1.json`. It is the spec plus:
   ```json
   { "routes": ["..."], "appUrl": "<app URL from step 1>", "storybookUrl": "http://localhost:6006",
     "envFile": "~/.config/n8n/.env", "emailVar": "N8N_EMAIL", "passwordVar": "N8N_PASSWORD" }
   ```
   If the user gave different env variable names, use them.

7. **Run the script:**
   `node ~/.pi/agent/scripts/ds-match/ds-match.mjs .ds-match/config.$1.json`
   - Exit code 0 means all instances pass. 1 means some instances failed. 2 means a setup error.
   - If login fails, do not try to debug the credentials. Report it to the user.
   - The oracle cache in `.ds-match/cache/` changes automatically when a design-system file changes. Delete it only if Storybook output looks wrong.
   - Useful options: `samplePerCaller` (default 2), `concurrency` (default 3), `minInstancesPerGroup` (default 3), `leakMinShare` (0.8), `leakMinCallers` (3).

8. **Analyze the results.** Read the Markdown report. Use the JSON file for details. Then:
   - For each failure, find the cause in the caller chain files: `:deep(...)`, a `class`/`style` on the component, or a global stylesheet. Give the file and line.
   - Compare the caller files in "Caller files reached" with the consumer list from step 5. List the consumers that the run did not reach.
   - For each "low confidence" group and each unseen value in the coverage section, try to add a route or steps from the consumer list, and run again once.
   - Report the hidden instances (opacity near 0) and states not reached. Add a `hover` step for reveal-on-hover parents if they matter for the change.
   - For "Global leaks", check the "Possible sources". If there are none, search the global styles for selectors that target the component.
   - Use the `debugVars` values to show which token differs between Storybook and the app.

9. **Report** with these sections:
   - Summary: number of instances checked, passed, and failed, the number sampled out, and the run time.
   - Coverage: low-confidence groups and unseen values that remain after the second run.
   - Failures, grouped by cause, with file:line, the property, and the Storybook and app values.
   - Global leaks.
   - Consumers that the run did not reach, with a reason if known (flag, modal, no data).
   - Spec gaps: props or parts that the check could not compare.
   Do not fix anything unless the user asks.

## After a fix

When the user or an agent fixes a failure, run step 1 again (production mode rebuilds only when the frontend source changed), then step 7 with the same config.
