# Tellie Pulse for Claude Code

Watch Claude work from your Mac notch. Tellie Pulse turns [Tellie](https://tellieapp.com/?via=mkt-claude), the silent second screen that lives in the notch, into a live status strip for Claude Code. Claude posts a short line when it starts a meaningful step, hands you every pull request, preview URL and deploy as a clickable row the moment it exists, and taps the notch quietly when a long task finishes or needs you. You keep your eyes on your own work and glance up when it matters.

## What you get

- **A `pulse` skill** that teaches Claude when and how to pulse: descriptive status at meaningful steps, links in the pulse, one consistent source, attention only when blocked, and no stale lines left behind. Run `/tellie-pulse:pulse Shipping the fix` to post a line yourself.
- **The Tellie MCP server** (`@tellie/mcp`) with `update_status`, `flash_status`, `clear_notch`, `send_to_tellie`, `read_notch` and `read_log`.
- **Hooks** that post "Claude finished" when a turn of 45 seconds or more ends, show an attention row when Claude Code needs you, and clear Claude's line when you start typing again. They run in the background and never slow a prompt down.

## Requirements

- macOS with [Tellie](https://tellieapp.com/?via=mkt-claude) installed. The developer surface (every `tellie://` verb, the MCP server and the CLI) is free.
- Node.js 18 or later on your PATH (for the MCP server and the hooks).

## Install

```bash
claude plugin marketplace add ChazinMac/tellie-dev
claude plugin install tellie-pulse@tellie
```

Then restart Claude Code. Ask Claude to "Tellie me when the tests pass" to see it work.

## Already ran `tellie setup claude-code`?

That command installs the same finish and needs-you hooks into your own settings. Both copies write the same notch row, so nothing doubles up on screen, but you can remove the old one with `npx -y @tellie/cli setup claude-code --off`.

## Privacy

Everything stays on your Mac. The hooks and the MCP server open local `tellie://` URLs and append to Tellie's local feed file; nothing is sent to a server. Tellie's privacy policy: <https://tellieapp.com/privacy>.

## Maintainers

`scripts/tellie.mjs` is a verbatim copy of `cli/index.mjs` (the zero-dependency `@tellie/cli`), bundled so the hooks run with plain `node` and no install step. After changing the CLI, refresh it with `cp cli/index.mjs plugins/tellie-pulse/scripts/tellie.mjs` from the repo root. When a new `@tellie/mcp` ships, bump the pinned version in `.mcp.json` and the plugin `version`.

More: <https://tellieapp.com/developers?via=mkt-claude>
