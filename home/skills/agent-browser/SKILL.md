---
name: agent-browser
description: Controls a real Chrome browser from the shell with the agent-browser CLI. Use when a task needs a browser - open pages, click, fill forms, take screenshots, read console errors, check UI changes, or test the n8n editor UI in a local instance.
---

# agent-browser

The `agent-browser` CLI is installed (Homebrew). Chrome is in `~/.agent-browser/browsers/`.

## First step

Load the guide that matches the installed version. Do not guess flags.

```bash
agent-browser skills get core              # overview and common patterns
agent-browser skills get core --ref commands   # full command reference
agent-browser skills list                  # specialized guides
```

## Basic loop

```bash
agent-browser open <url>
agent-browser snapshot -i          # interactive elements with refs (@e1, @e2, ...)
agent-browser click @e1
agent-browser fill @e2 "text"
agent-browser snapshot -i          # take a new snapshot after the page changes; old refs can go stale
agent-browser screenshot /tmp/page.png   # then use the read tool to look at the image
agent-browser close
```

## Rules

- Use `snapshot -i` and refs before CSS selectors. Snapshot output is small.
- Take a new snapshot after navigation or a large DOM change.
- Use `agent-browser console` and `agent-browser errors` to debug a page.
- Write screenshots to `/tmp`, not to the repository.
- Always run `agent-browser close` when done.

## n8n

- A local backend runs at `http://localhost:5678`. The editor dev server (`pnpm dev:fe:editor`) usually runs at `http://localhost:8080`. Check which one is up before you open it.
- Prefer `data-test-id` values to find elements: `agent-browser find testid <id> click`.
