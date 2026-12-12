# Tellie Pulse for Claude Code

Watch Claude work from your Mac notch. Tellie Pulse turns [Tellie](https://tellieapp.com/?via=mkt-claude), the silent second screen that lives in the notch, into a live status strip for Claude Code. Claude posts a short line when it starts a meaningful step and hands you every pull request, preview URL and deploy as a clickable row the moment it exists. You keep your eyes on your own work and glance up when it matters.

## What you get

A `pulse` skill that teaches Claude when and how to pulse: descriptive status at meaningful steps, links in the pulse, one consistent source, attention only when blocked, and no stale lines left behind. Ask Claude to "Tellie me when the tests pass", or run `/tellie-pulse:pulse Shipping the fix` to post a line yourself.

Claude pulses by opening local `tellie://` links with `open -g`, so nothing takes focus and nothing needs installing beyond Tellie itself.

## Requirements

macOS with [Tellie](https://tellieapp.com/?via=mkt-claude) installed. Every `tellie://` link the skill uses is part of Tellie's free developer surface.

## Want it fully automatic?

The full **Tellie Pulse** plugin, in the Tellie marketplace, adds background notices on top of this skill: a quiet "Claude finished" after any long turn, an attention row when Claude Code needs you, and your line cleared when you start typing again. If you add it, you can remove this one, since it carries the same skill.

## Privacy

Everything stays on your Mac. The skill opens local `tellie://` links; nothing is sent to a server. Tellie's privacy policy: <https://tellieapp.com/privacy>.

## Maintainers

This folder is the skills-only build submitted to Anthropic's plugin directory. The full plugin lives in `plugins/tellie-pulse/`. When you change the skill there, carry the change here too (this copy speaks `tellie://` links). Keep this folder free of setup steps for anything outside the skill itself; the directory checks for that.

More: <https://tellieapp.com/developers?via=mkt-claude>
