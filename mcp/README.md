# @tellie/mcp

An MCP server that lets AI clients (Claude Desktop, etc.) push text to
**Tellie's silent second screen** in the Mac notch, read it back, and (with
Tellie 1.8 and Tellie Pro) drive the teleprompter itself. It wraps the public
`tellie://` URL scheme (documented in Tellie's INTEGRATIONS.md), so it needs
no private API and works against any installed Tellie build.

## Tools

- **`update_status(text, source?, icon?, attention?)`** — set/replace a
  glanceable status line in the notch (build step, tokens, a timer,
  anything). Replaces the previous line from the same source; never steals
  focus. `attention: true` is the "look up / needs you" cue. `icon` is an
  SF Symbol name (`hammer`, `checkmark.circle`, `bolt`) or an emoji.
- **`flash_status(text, source?, icon?)`** — a brief status that auto-clears
  (one-off pings / milestones).
- **`clear_notch(source?)`** — remove one source's line (sign off) with
  `source`, or clear everything without it.
- **`send_to_tellie(text, source?)`** — load readable content as a
  teleprompter script (click the notch to read it full).
- **`read_notch()`**: the live notch (each source's line, any parked send) and,
  with Tellie 1.8, a `prompter` block: open, playing, listening (Voice Follow),
  unpinned, speed, fontSize, document, documents, and pro. Starts with a plain
  summary line such as `Prompter: open, playing, Voice Follow on, speed 90,
  text 18 pt`. Free.
- **`read_log(source?, sinceHours?, limit?)`**: the notch history (Tellie Pro
  records it).
- **`control_prompter(command, state?, ask?)`**: drive the prompter. Needs
  Tellie 1.8 or later and **Tellie Pro**, the same rule as Tellie's global
  shortcuts (without Pro, Tellie shows the user a short note and nothing
  changes). `command` is one of `play`, `pause`, `play-pause`, `top`, `show`,
  `hide`, `show-hide`, `listen` (`state: "on"` or `"off"`, or omit to toggle),
  `faster`, `slower`, `bigger`, `smaller`, `next-section`, `previous-section`,
  `next-document`, `previous-document`, `unpin`, `pin`, `nudge` (`ask: "line"`,
  `"key"`, `"again"` or `"back"`). Returns what the prompter is doing afterward,
  read back from Tellie's state file.
- **`send_selection()`**: sends the text selected in the app the user is in to
  the notch, like Control-Option-Command-T. Free, Tellie 1.8 or later.

## Run / test locally

```bash
cd tellie-dev/mcp
npm install
node test-client.mjs   # lists the tool, calls it; Tellie should show the strip
```

(Tellie must be installed and running.)

## Wire into Claude Desktop

Add this to `~/Library/Application Support/Claude/claude_desktop_config.json`
(create the file if it doesn't exist), then fully quit and reopen Claude
Desktop:

```json
{
  "mcpServers": {
    "tellie": {
      "command": "npx",
      "args": ["-y", "@tellie/mcp"]
    }
  }
}
```

That uses the published package; npm fetches and runs it for you, no clone needed.

Prefer to run from a local clone? Point `command` at `node` and `args` at the
absolute path to `mcp/index.mjs`:

```json
{
  "mcpServers": {
    "tellie": {
      "command": "node",
      "args": ["/absolute/path/to/tellie-dev/mcp/index.mjs"]
    }
  }
}
```

Then ask Claude, in Claude Desktop: *"Send 'testing one two three' to Tellie."*
It should call `send_to_tellie` and the text should appear in your notch.

## Listed in the MCP Registry

This server is published to the official [MCP Registry](https://registry.modelcontextprotocol.io)
as `io.github.ChazinMac/tellie`, so MCP clients and directories that read the
registry can find and install it by name. Get Tellie itself at
<https://tellieapp.com/?via=mkt-mcp>.

### Maintainers: publishing a new version

`server.json` (in this folder) is the registry entry. Its `version` and
`packages[0].version` must match `package.json`, and `package.json` must keep
`"mcpName": "io.github.ChazinMac/tellie"` (the registry checks it on npm).

```bash
cd mcp
npm publish --access public          # the registry only stores metadata; npm comes first
mcp-publisher login github           # one-time device login as ChazinMac
mcp-publisher publish                # reads ./server.json
```
