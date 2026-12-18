#!/usr/bin/env node
// Tellie MCP server.
//
// Exposes Tellie's silent second screen (the Mac notch) to MCP-aware AI
// clients like Claude Desktop: push status lines, send a script, read the
// notch back, and (Tellie 1.8, Pro) drive the prompter itself. Every tool
// wraps the public `tellie://` URL scheme documented in INTEGRATIONS.md.
// No private API: it just `open -g`s a tellie:// URL, so it works against
// any installed Tellie build. Steve 2026-06-02.
//
// Run: node index.mjs   (speaks MCP over stdio)
// Wire into Claude Desktop: see README.md.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execFile } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

// Report the real package version to clients (package.json always ships in
// the npm tarball, even though "files" lists only index.mjs).
const PKG_VERSION = (() => {
  try {
    return JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version;
  } catch {
    return "0.0.0";
  }
})();

const server = new McpServer({ name: "tellie", version: PKG_VERSION });

// Tellie writes two local files an agent can READ (no API needed): a live
// snapshot (state.json, always written, free) and the daily history
// (PulseLog/*.jsonl, written only under Tellie Pro). Steve 2026-06-03.
const TELLIE_DIR = path.join(os.homedir(), "Library", "Application Support", "Tellie");
const STATE_PATH = path.join(TELLIE_DIR, "state.json");
const LOG_DIR = path.join(TELLIE_DIR, "PulseLog");

function dayKey(date) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function readState() {
  if (!existsSync(STATE_PATH)) return null;
  try { return JSON.parse(readFileSync(STATE_PATH, "utf8")); } catch { return null; }
}

// One plain-English line for state.json's `prompter` block (Tellie 1.8+).
function describePrompter(p) {
  if (!p || typeof p !== "object") return null;
  if (!p.open) return "Prompter: closed";
  const parts = [p.playing ? "playing" : "paused"];
  parts.push(p.listening ? "Voice Follow on" : "Voice Follow off");
  if (p.unpinned) parts.push("unpinned");
  if (typeof p.speed === "number") parts.push(`speed ${Math.round(p.speed)}`);
  if (typeof p.fontSize === "number") parts.push(`text ${Math.round(p.fontSize)} pt`);
  if (p.documents > 0 && p.document > 0) parts.push(`document ${p.document} of ${p.documents}`);
  return `Prompter: open, ${parts.join(", ")}`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function readLogEntries({ source, sinceHours, limit }) {
  const sinceSec = (sinceHours || 24) * 3600;
  const cutoff = Date.now() / 1000 - sinceSec;
  const days = Math.min(31, Math.ceil(sinceSec / 86400) + 1);
  let out = [];
  for (let i = 0; i < days; i++) {
    const file = path.join(LOG_DIR, `${dayKey(new Date(Date.now() - i * 86400 * 1000))}.jsonl`);
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      let e;
      try { e = JSON.parse(line); } catch { continue; }
      if (typeof e.ts !== "number" || e.ts < cutoff) continue;
      if (source && e.source !== source) continue;
      out.push(e);
    }
  }
  out.sort((a, b) => b.ts - a.ts);
  if (limit > 0) out = out.slice(0, limit);
  return out;
}

/** Open a tellie:// URL via macOS `open` (background), resolving when it returns. */
function openTellieURL(url) {
  return new Promise((resolve, reject) => {
    // `-g` keeps Tellie in the background. Without it, `open` activates Tellie
    // and steals keyboard focus from the user's foreground app (stray
    // keystrokes then beep). Tellie writes are ambient by design. Steve
    // 2026-06-03.
    execFile("open", ["-g", url], (err) => (err ? reject(err) : resolve()));
  });
}

/** Open a tellie:// URL and return an MCP tool result (ok or error). */
async function fire(url, okMsg) {
  try {
    await openTellieURL(url);
    return { content: [{ type: "text", text: okMsg }] };
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Could not reach Tellie: ${String(err)}. Is Tellie installed and running?`,
        },
      ],
    };
  }
}

/** Build a tellie:// status URL (update/flash) with %20 encoding. */
function statusURL(action, { text, source, icon, attention, link, app }) {
  let url = `tellie://${action}?text=${encodeURIComponent(text)}`;
  if (source && source.trim()) url += `&source=${encodeURIComponent(source)}`;
  if (icon && icon.trim()) url += `&icon=${encodeURIComponent(icon)}`;
  if (action === "update" && attention) url += `&attention=1`;
  if (link && link.trim()) url += `&link=${encodeURIComponent(link)}`;
  if (app && app.trim()) url += `&app=${encodeURIComponent(app)}`;
  return url;
}

server.registerTool(
  "update_status",
  {
    title: "Update Tellie status",
    description:
      "Set or replace a glanceable status line in the user's Mac notch via " +
      "Tellie. Use it to show what you're doing right now (a build step, a " +
      "test run, tokens/cost used, a timer, a milestone, anything). It " +
      "REPLACES the previous line from the same source and never steals " +
      "focus or interrupts the user. Set attention=true when you need the " +
      "user to look up (you finished, or you're blocked waiting on them).",
    inputSchema: {
      text: z.string().describe("The status line to show."),
      source: z
        .string()
        .optional()
        .describe("Short name for who this is (e.g. 'Claude', 'CI', 'agent-3'), shown beside the notch."),
      icon: z
        .string()
        .optional()
        .describe("An SF Symbol name (e.g. 'hammer', 'checkmark.circle', 'bolt', 'clock') or a single emoji."),
      attention: z
        .boolean()
        .optional()
        .describe("true to draw the user's attention (a 'look up / needs you' cue)."),
      link: z
        .string()
        .optional()
        .describe("A URL to open if the user clicks this row in the notch (e.g. a CI run, a PR)."),
      app: z
        .string()
        .optional()
        .describe("An app bundle id to open on click (e.g. 'com.apple.Safari'); used only if link is absent."),
    },
  },
  async ({ text, source, icon, attention, link, app }) => {
    if (!text || !text.trim()) {
      return { isError: true, content: [{ type: "text", text: "No status text provided." }] };
    }
    return fire(
      statusURL("update", { text, source, icon, attention, link, app }),
      `Notch status set: "${text}"${source ? ` (${source})` : ""}.`
    );
  }
);

server.registerTool(
  "flash_status",
  {
    title: "Flash a Tellie status",
    description:
      "Show a brief status in the user's notch that auto-clears after a few " +
      "seconds. Use for one-off pings / milestones (e.g. 'PR opened', " +
      "'deploy finished'). Like update_status but transient.",
    inputSchema: {
      text: z.string().describe("The status to flash."),
      source: z.string().optional().describe("Short name for who this is."),
      icon: z.string().optional().describe("An SF Symbol name or a single emoji."),
      link: z.string().optional().describe("A URL to open if the user clicks this row."),
      app: z.string().optional().describe("An app bundle id to open on click; used only if link is absent."),
    },
  },
  async ({ text, source, icon, link, app }) => {
    if (!text || !text.trim()) {
      return { isError: true, content: [{ type: "text", text: "No status text provided." }] };
    }
    return fire(
      statusURL("flash", { text, source, icon, link, app }),
      `Flashed: "${text}".`
    );
  }
);

server.registerTool(
  "clear_notch",
  {
    title: "Clear the Tellie notch",
    description:
      "Remove status from the notch. With `source`, removes just that " +
      "source's line from the multi-source roster (use this to sign off " +
      "when you're done). Without `source`, clears everything.",
    inputSchema: {
      source: z
        .string()
        .optional()
        .describe("Remove only this source's status line. Omit to clear all."),
    },
  },
  async ({ source }) => {
    const url = source && source.trim()
      ? `tellie://clear?source=${encodeURIComponent(source)}`
      : "tellie://clear";
    return fire(url, source ? `Cleared ${source} from the notch.` : "Notch cleared.");
  }
);

server.registerTool(
  "send_to_tellie",
  {
    title: "Send to Tellie",
    description:
      "Display text on Tellie's silent second screen in the Mac notch. " +
      "Tellie parks the text quietly in the notch (it does not steal focus " +
      "or take over the screen); the user clicks the notch to read it as a " +
      "teleprompter. Use this to hand the user a script, talking points, or " +
      "a note to read aloud or refer to while they keep working.",
    inputSchema: {
      text: z.string().describe("The text to display in Tellie."),
      source: z
        .string()
        .optional()
        .describe(
          "Optional short attribution shown beside the notch, e.g. 'Claude'."
        ),
    },
  },
  async ({ text, source }) => {
    if (!text || !text.trim()) {
      return {
        isError: true,
        content: [{ type: "text", text: "No text provided to send." }],
      };
    }
    // Encode with encodeURIComponent (spaces -> %20), NOT URLSearchParams
    // (which encodes spaces as "+"). Tellie's URL parser treats "+" as a
    // literal plus and only decodes %20 to a space, so URLSearchParams made
    // "+" show up in the notch. %20 is also what INTEGRATIONS.md documents.
    let url = `tellie://send?text=${encodeURIComponent(text)}`;
    if (source && source.trim()) url += `&source=${encodeURIComponent(source)}`;
    try {
      await openTellieURL(url);
      return {
        content: [
          {
            type: "text",
            text: `Sent ${text.length} characters to Tellie's notch${
              source ? ` (from ${source})` : ""
            }.`,
          },
        ],
      };
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Could not reach Tellie: ${String(err)}. Is Tellie installed and running?`,
          },
        ],
      };
    }
  }
);

server.registerTool(
  "read_notch",
  {
    title: "Read the Tellie notch (live)",
    description:
      "Read what's currently on the user's notch: the live status roster " +
      "(each source's current line), any parked send, and (Tellie 1.8+) a " +
      "`prompter` block saying what the prompter is doing: open, playing, " +
      "listening (Voice Follow), unpinned, speed, fontSize, document and " +
      "documents (which script of the open folder; 0 when none), and pro " +
      "(whether control_prompter will answer). Lets you check whether another " +
      "agent is already reporting, avoid duplicate work, or react to the " +
      "current state. Never contains script text. Reads a local snapshot " +
      "file; no effect on the notch. Always available (free).",
    inputSchema: {},
  },
  async () => {
    const state = readState();
    if (!state) {
      return { content: [{ type: "text", text: "Notch state unavailable (is Tellie running?)." }] };
    }
    const summary = describePrompter(state.prompter);
    const text = (summary ? summary + "\n\n" : "") + JSON.stringify(state, null, 2);
    return { content: [{ type: "text", text }] };
  }
);

// The prompter-control commands Tellie 1.8 added. Each maps 1:1 to a
// tellie:// host of the same name (see INTEGRATIONS.md in the app repo).
// Tellie Pro, the same rule as the global shortcuts (Steve 2026-12-18).
const PROMPTER_COMMANDS = [
  "play", "pause", "play-pause", "top", "show", "hide", "show-hide",
  "listen", "faster", "slower", "bigger", "smaller",
  "next-section", "previous-section", "next-document", "previous-document",
  "unpin", "pin", "nudge",
];

server.registerTool(
  "control_prompter",
  {
    title: "Control the Tellie prompter",
    description:
      "Drive Tellie's teleprompter itself (needs Tellie 1.8 or later, and " +
      "Tellie Pro, the same rule as Tellie's global shortcuts; without Pro, " +
      "Tellie shows the user a short note instead and nothing changes). " +
      "Commands: play (opens the prompter if closed, then scrolls), pause, " +
      "play-pause (toggle; prompter must be open), top (back to the start), " +
      "show / hide / show-hide (open or close the prompter), listen (Voice " +
      "Follow; pass state 'on' or 'off' to set it, omit to toggle; does " +
      "nothing until Voice Follow is set up in Tellie's Settings), faster / " +
      "slower (speed up or down 10, range 10 to 200), bigger / smaller (text " +
      "2 points, range 14 to 48), next-section / previous-section (prompter " +
      "must be open), next-document / previous-document (the next script in " +
      "the open script folder), unpin / pin (float the prompter free of the " +
      "notch, or put it back), nudge (pass ask: 'line' = the next line, " +
      "'key' = a key phrase, 'again' = the last words again, 'back' = one " +
      "sentence back; works during a take with Nudge on). Never steals focus. " +
      "Returns what the prompter is doing afterward.",
    inputSchema: {
      command: z.enum(PROMPTER_COMMANDS).describe("Which prompter command to send."),
      state: z
        .enum(["on", "off"])
        .optional()
        .describe("For 'listen' only: 'on' or 'off' to set Voice Follow. Omit to toggle."),
      ask: z
        .enum(["line", "key", "again", "back"])
        .optional()
        .describe("For 'nudge' only (required there): line, key, again or back."),
    },
  },
  async ({ command, state, ask }) => {
    let url = `tellie://${command}`;
    if (command === "listen" && state) url += `?state=${state}`;
    if (command === "nudge") {
      if (!ask) {
        return { isError: true, content: [{ type: "text", text: "nudge needs ask: line, key, again or back." }] };
      }
      url += `?ask=${ask}`;
    }
    try {
      await openTellieURL(url);
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `Could not reach Tellie: ${String(err)}. Is Tellie installed and running?` }],
      };
    }
    // Tellie rewrites state.json a beat after the prompter changes (and
    // `play` on a closed prompter waits for it to open), so read back after
    // a short pause and report what actually happened.
    await sleep(700);
    const after = readState();
    let text = `Sent ${command}${state ? ` ${state}` : ""}${ask ? ` ${ask}` : ""} to Tellie.`;
    if (after && !after.prompter) {
      text += " This Tellie does not report a prompter, so it is older than 1.8 and ignored the command. Prompter control needs Tellie 1.8 or later.";
    } else if (after && after.prompter) {
      if (after.prompter.pro === false) {
        text += " Tellie Pro is not active, so Tellie showed the user a short Tellie Pro note and the prompter did not change.";
      }
      text += ` ${describePrompter(after.prompter)}.`;
    }
    return { content: [{ type: "text", text }] };
  }
);

server.registerTool(
  "send_selection",
  {
    title: "Send the selection to Tellie",
    description:
      "Send the text the user has selected in the app they are in to Tellie's " +
      "notch, the same as Tellie's Control-Option-Command-T shortcut. Free. " +
      "Needs Tellie 1.8 or later. Use only when the user asks for it.",
    inputSchema: {},
  },
  async () => fire("tellie://send-selection", "Asked Tellie to send the current selection to the notch.")
);

server.registerTool(
  "read_log",
  {
    title: "Read the Tellie notch history",
    description:
      "Read recent notch history (everything pushed via update/flash/send/the " +
      "hotkey), newest first. Use to recall what happened, summarize a " +
      "session, or build a report. Reads local daily files that Tellie Pro " +
      "records; returns empty if Pro isn't recording.",
    inputSchema: {
      source: z.string().optional().describe("Only entries from this source name."),
      sinceHours: z.number().optional().describe("How far back to look, in hours (default 24)."),
      limit: z.number().optional().describe("Max entries to return (default 50)."),
    },
  },
  async ({ source, sinceHours, limit }) => {
    const entries = readLogEntries({
      source: source && source.trim() ? source.trim() : null,
      sinceHours: sinceHours || 24,
      limit: limit && limit > 0 ? limit : 50,
    });
    return { content: [{ type: "text", text: JSON.stringify(entries, null, 2) }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
