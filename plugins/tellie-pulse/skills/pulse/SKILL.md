---
name: pulse
description: Keep the user informed through Tellie, the status strip in their Mac notch, while you work. Use during any multi-step task (builds, refactors, deploys, research) to push a short status when you start a meaningful step, to push every PR, preview URL, deploy or failing CI run as a clickable row the moment it exists, to raise attention only when you are blocked on the user, and to clear your line when you are done. Also use when the user says "Tellie me", "pulse", or asks to be kept posted in the notch.
argument-hint: "[status text to show now]"
---

# Tellie Pulse

Tellie puts a one-line status in the Mac notch. The user glances up instead of reading the chat, so the useful lines are the ones only you can write: what you are doing right now, and the link they will want next.

## If the user passed text

If this skill was invoked with arguments (`$ARGUMENTS`), post that text right away as your status with the `update_status` tool, then carry on.

## How to pulse

Use the `tellie` MCP server tools that ship with this plugin:

- `update_status(text, source, icon?, link?, attention?)`: set or replace your line. It never steals focus.
- `flash_status(text, source, icon?, link?)`: a brief line that fades on its own (good for "Tests passed").
- `clear_notch(source)`: remove your line when the work is resolved.
- `send_to_tellie(text, source?)`: park longer readable text (a script, talking points) for the user to open.
- `read_notch()`: see what else is already on the notch before you add to it.

If the MCP tools are not available, the same verbs work from a shell: `open -g "tellie://update?text=Running%20tests&source=Claude&icon=hammer"` (percent-encode the values, and always pass `-g` so Tellie never takes focus).

## The conventions

1. **Pulse at meaningful steps, not every tool call.** "Running the test suite", "Deploying to staging", "Reviewing 14 changed files". Keep it under about 60 characters and specific to this task.
2. **Links go in the pulse.** The moment you create something openable (a pull request, a preview URL, a deploy, a failing CI run), post it with `link=<url>` so the row is clickable. The user strongly prefers the link in the notch over a link buried in chat.
3. **One consistent source.** Use `source: "Claude"` for every line in a session so updates replace each other instead of stacking. Add a fitting SF Symbol `icon` (`hammer`, `checkmark.circle`, `link`, `exclamationmark.triangle`).
4. **Attention means blocked.** Set `attention: true` only when you genuinely need the user to look (a question only they can answer, a permission you need). Never for routine progress or a normal finish.
5. **Leave no stale state.** When the thing a line was about is resolved, clear it with `clear_notch(source: "Claude")` or replace it. Lines also expire on their own if you go quiet.

## What the plugin already does for you

The plugin's hooks quietly post "Claude finished" when a turn that ran 45 seconds or longer ends, and an attention row when Claude Code needs the user (a permission prompt, an idle question). You do not need to pulse those yourself; focus on the descriptive lines and the links.
