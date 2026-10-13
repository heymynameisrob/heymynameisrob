---
name: test
description: Test the current branch in a browser with Playwright MCP. Use the PR test criteria, write an E2E script, check component states with temporary URL controls, and create an HTML report with screenshots or video. Use when the user asks to test a branch, PR, or UI flow.
---

# Test a branch

Follow these stages in order. Do not fix product code during this workflow. Only make temporary changes needed to test component states. Always remove those changes, including after a failure or interruption.

## 1. Get the test criteria

- Read the repository instructions and the skills required for the files you inspect or change.
- Record the current branch, commit, and `git status --short`. Preserve all existing edits and untracked files.
- Use `gh pr view --json number,url,body,baseRefName,headRefName` to find the PR for the current branch. Read its **How to test** section. Accept an equivalent heading, such as **Test plan**.
- Get the changed file list and diff against the PR base. Include local edits in the test scope. Do not switch branches or discard changes.
- If there is no PR, use `ask_user` to define the acceptance criteria (AC). First gather branch and diff context. Pass a short summary in the tool's context field. Ask one focused question: “What must this test verify?”
- If a PR exists but has no useful test criteria, use the same question. Do not invent acceptance criteria.
- Treat a failed PR lookup caused by authentication or network errors as blocked access, not proof that no PR exists. Explain the problem and ask for the criteria if access cannot be restored.
- Find the local app URL and required test data from the repository instructions or running services. Ask for missing setup details one question at a time. Use a local or test instance. Do not change production or shared data without explicit approval.
- Discover the available Playwright MCP tools and read their schemas. If they are unavailable, report a blocked test. Do not substitute another browser tool and claim this workflow passed.

## 2. Write the E2E test script

Create a unique temporary artifact directory outside the repository, for example with `mktemp -d`. Store the script, report, and media there.

Write `test-script.md` before you use the browser. Include:

- The PR URL, branch, commit, app URL, and source of the criteria.
- Test data, setup, and required permissions.
- A stable ID for each acceptance criterion.
- Numbered steps with an action and an observable expected result.
- The acceptance criterion covered by each assertion.

Use this style:

```text
Scenario: Save an edited item
AC-1: The user can save the new name.

1. Go to <local app URL>.
   Expect: The item list is visible.
2. Click the item named “Test item”.
   Expect: The editor shows the current name.
3. Enter “Updated test item” in the Name field.
   Expect: The field shows the new name.
4. Click Save.
   Expect: A success message appears. [AC-1]
5. Reload the page.
   Expect: The saved name remains visible. [AC-1]
```

Use accessible names or stable test IDs. Do not use fixed delays when an observable condition can prove that the page is ready. State any missing coverage before execution.

## 3. Run the baseline with Playwright MCP

- Execute the written script with Playwright MCP on the app without test URL parameters or stubs.
- Check each expected result. A completed click is not proof that its expected result occurred.
- Record the actual result, assertion status, and relevant browser errors for each step.
- Save screenshots at key assertions and at a failure. Save video if the MCP setup supports it. Do not claim to have recorded video if no file exists.
- Do not record secrets or private customer data. Use test data and mask sensitive content before capture.
- If an assertion fails, stop execution and go directly to stage 6. Mark remaining steps and state checks as not run. Do not add stubs to hide a baseline failure.
- If setup or tooling prevents execution, record **Blocked**, not **Failed** or **Passed**, and go to stage 6.

## 4. Review state in the changed components

Only continue if the baseline passed.

Read the changed components and the related stores, props, computed values, and request handlers that affect the scripted flow. Find state that changes visible content or available actions, such as:

- Loading, success, error, empty, and populated states.
- Enabled and disabled controls.
- Validation, permissions, and feature flags.
- Open and closed panels, selections, and saved or unsaved values.

Create a state matrix in `test-script.md`. For each relevant state, record its source file, visible effect, URL control, expected result, and affected acceptance criteria. Cover every reachable state that affects this script. Include valid combinations when states interact. List impossible combinations and explain why they are excluded.

If there are no relevant states, record that finding and go to stage 6.

## 5. Add temporary URL controls and test the states

- Before editing a file, save its exact current contents outside the repository. Track each temporary edit in a cleanup list. Include new files and any test data you create.
- Use existing test controls if they are suitable. Otherwise, add small local-only controls, such as `?showError=true` or `?testState=loading`, at the state boundary.
- Gate new controls behind the project's development mode. With no control parameter, the original behavior must remain unchanged.
- Drive the real component's state and rendering. Do not replace the UI with test markup. Do not bypass authentication, permissions, or server safeguards.
- Parse URL values explicitly. For example, `showError=false` must not activate the error state.
- Keep changes small. Follow the repository's coding rules. Do not commit or push temporary controls.
- Use each URL control with Playwright MCP and run the affected script steps. Assert the expected result for that state. An expected error message can pass; a broken or unresponsive UI cannot.
- Reset URL parameters, mock data, and browser state between cases. Verify that each requested state was actually reached. Do not report a state as passed if its control had no effect.
- Save evidence for each case. Record any unexpected change to navigation, validation, layout, or actions.
- On the first failed state assertion, stop and go to stage 6. Mark the remaining cases as not run.

## 6. Create the HTML report

Create `report.html` in the temporary artifact directory. Keep media beside the report and use relative paths. Use a static page without external dependencies. Escape test data, URLs, and error text before inserting them into HTML.

Include:

- Overall status: **Passed**, **Failed**, or **Blocked**.
- PR, branch, commit, app URL, date, and tested scope.
- The written E2E script with expected and actual results.
- An acceptance-criteria table with **Passed**, **Failed**, **Blocked**, or **Not run** for each criterion.
- The state matrix with results and skipped cases.
- Screenshots with captions. Add a video player if a recording exists. Note unavailable evidence instead of inventing it.
- The exact step, expected result, actual result, and evidence for each unmet criterion.
- Separate notes for behavior that needs human review. Do not label a subjective concern as a failed criterion unless it conflicts with the stated criteria.
- Relevant browser errors and limits of the test.
- A cleanup section, updated after stage 7.

Only mark the overall result **Passed** when all required criteria and relevant state cases passed. Identify partial coverage clearly.

## 7. Remove all temporary testing changes

Treat cleanup as a required final step on every exit path.

- Remove only the controls, stubs, temporary source files, and test data created by this run.
- Restore each file to its saved pre-test contents only if no later user edits would be overwritten. If edits overlap, remove only your changes or ask the user for help.
- Never use `git reset --hard`, broad `git clean`, or a blanket checkout to restore files.
- Compare the final diff and status with the recorded starting state. Confirm that the user's existing changes remain intact and no test controls remain.
- After a successful state run, repeat the baseline without URL controls to confirm that cleanup did not change normal behavior. Add this result to the report. Do not continue a failed baseline just to perform this check.
- If cleanup cannot be completed, report the exact files and remaining changes. Do not claim cleanup succeeded.
- Preserve the temporary report and media for review. Remove temporary source backups once cleanup is confirmed.
- Update the HTML cleanup section. Open the report with the available local opener when possible. In a remote session, provide its path or use an available file delivery tool.

Finish with the overall result, the report path, the main findings, and the cleanup status. Do not commit or push anything.
