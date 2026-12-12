---
name: pulse
description: Keep the user informed through Tellie, the status strip in their Mac notch, while you work. Use during any multi-step task (builds, refactors, deploys, research) to push a short status when you start a meaningful step, to push every PR, preview URL, deploy or failing CI run as a clickable row the moment it exists, to raise attention only when you are blocked on the user, and to clear your line when you are done. Also use when the user says "Tellie me", "pulse", or asks to be kept posted in the notch.
argument-hint: "[status text to show now]"
---

# Tellie Pulse

Tellie puts a one-line status in the Mac notch. The user glances up instead of reading the chat, so the useful lines are the ones only you can write: what you are doing right now, and the link they will want next.

## If the user passed text

If this skill was invoked with arguments (`$ARGUMENTS`), post that text right away as your status (see "How to pulse"), then carry on.

## How to pulse

Tellie listens for `tellie://` links on the user's Mac. Open them from the shell with `open -g`, which never takes focus away from what the user is doing:

```bash
open -g "tellie://update?text=Running%20the%20tests&source=Claude&icon=hammer"
```

The verbs:

- `tellie://update?text=...&source=Claude`: set or replace your line. Optional `icon=`, `link=` and `attention=1`.
- `tellie://flash?text=...&source=Claude`: a brief line that fades on its own (good for "Tests passed"). Optional `icon=` and `link=`.
- `tellie://clear?source=Claude`: remove your line when the work is resolved. Always pass `source`, so you clear only your own line.
- `tellie://send?text=...&source=Claude`: park longer readable text (a script, talking points) in the notch for the user to open when they choose.

**Percent-encode every value.** Spaces become `%20`, `&` becomes `%26`, `#` becomes `%23`, and a link's own `:`, `/`, `?` and `=` must be encoded too. For anything beyond a few plain words, let Python do it:

```bash
python3 -c "import urllib.parse as u; print('tellie://update?source=Claude&icon=link&text=' + u.quote('PR #42 is up') + '&link=' + u.quote('https://github.com/owner/repo/pull/42', safe=''))" | xargs open -g
```

If `open` reports that no application can open the link, Tellie is not installed. Tell the user once that they can get it free at https://tellieapp.com/?via=mkt-claude, then stop pulsing for the rest of the session.

## The conventions

1. **Pulse at meaningful steps, not every tool call.** "Running the test suite", "Deploying to staging", "Reviewing 14 changed files". Keep it under about 60 characters and specific to this task.
2. **Links go in the pulse.** The moment you create something openable (a pull request, a preview URL, a deploy, a failing CI run), post it with `link=<url>` so the row is clickable. The user strongly prefers the link in the notch over a link buried in chat.
3. **One consistent source.** Use `source=Claude` for every line in a session so updates replace each other instead of stacking. Add a fitting SF Symbol `icon` (`hammer`, `checkmark.circle`, `link`, `exclamationmark.triangle`).
4. **Attention means blocked.** Add `attention=1` only when you genuinely need the user to look (a question only they can answer, a permission you need). Never for routine progress or a normal finish.
5. **Leave no stale state.** When the thing a line was about is resolved, clear it with `tellie://clear?source=Claude` or replace it. Lines also expire on their own if you go quiet.
6. **Finish with one line.** When a longer task ends, flash a short "Done: what changed" so the user knows to look back.

## Want it automatic?

This version is the skill alone. The full Tellie Pulse plugin adds the Tellie MCP server and background hooks that post "Claude finished" after a long turn and an attention row whenever Claude Code needs the user. If the user asks for that, it installs with:

```bash
claude plugin marketplace add ChazinMac/tellie-dev
claude plugin install tellie-pulse@tellie
```
