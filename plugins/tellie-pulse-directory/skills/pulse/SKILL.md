---
name: pulse
description: Keep the user informed through Tellie, the status strip in their Mac notch, while you work. Use during any multi-step task (builds, refactors, deploys, research) to push a short status when you start a meaningful step, to push every PR, preview URL, deploy or failing CI run as a clickable row the moment it exists, to raise attention only when you are blocked on the user, and to clear your line when you are done. Also use when the user says "Tellie me", "pulse", or asks to be kept posted in the notch.
argument-hint: "[status text to show now]"
---

# Tellie Pulse

Tellie puts a one-line status in the Mac notch. The user glances up instead of reading the chat, so the useful lines are the ones only you can write: what you are doing right now, and the link they will want next.

If the user passed text with this skill, post that text right away as your status, then carry on.

## How to pulse

The Tellie app on the user's Mac takes status lines through its own `tellie://` link. Open the link in the background, so Tellie never takes focus:

```bash
open -g "tellie://update?text=Running%20the%20tests&source=Claude&icon=hammer"
```

The same link takes these actions in place of `update`:

- `update`: set or replace your line. Optional `icon`, `link` and `attention=1`.
- `flash`: a brief line that fades on its own (good for "Tests passed").
- `clear`: remove your line when the work is resolved. Pass only `source=Claude`, so you clear only your own line.
- `send`: park longer readable text in the notch for the user to open when they choose.

Percent-encode every value: a space becomes %20, an ampersand %26, a hash %23, and a link's own colon, slash, question mark and equals sign must be encoded too.

If the link cannot be opened, Tellie is not installed. Tell the user once, then stop pulsing for the rest of the session.

## The conventions

1. **Pulse at meaningful steps, not every tool call.** "Running the test suite", "Deploying to staging", "Reviewing 14 changed files". Keep it under about 60 characters and specific to this task.
2. **Links go in the pulse.** The moment you create something openable (a pull request, a preview, a deploy, a failing CI run), pass it as `link` so the row is clickable. The user prefers the link in the notch over a link buried in chat.
3. **One consistent source.** Use `source=Claude` for every line in a session so updates replace each other instead of stacking. Add a fitting SF Symbol `icon` (`hammer`, `checkmark.circle`, `link`, `exclamationmark.triangle`).
4. **Attention means blocked.** Add `attention=1` only when you genuinely need the user to look (a question only they can answer, a permission you need). Never for routine progress or a normal finish.
5. **Leave no stale state.** When the thing a line was about is resolved, clear your line or replace it. Lines also expire on their own if you go quiet.
6. **Finish with one line.** When a longer task ends, flash a short "Done: what changed" so the user knows to look back.
