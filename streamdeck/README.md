# Tellie for Stream Deck

Stream Deck buttons for [Tellie](https://tellieapp.com/?via=mkt-streamdeck), the teleprompter that lives in your Mac notch. Tellie follows your voice, waits while you ad-lib, and stays invisible to OBS, Zoom and screen recording, so your script is right under the camera and nowhere on stream.

## Buttons

| Button | What it does | tellie:// verb |
| --- | --- | --- |
| Send Clipboard | Parks the text on your clipboard in the notch, ready to read. | `send` |
| Pulse | Posts the one-line status you set in the button's settings ("Live in 5"), with an optional link and an optional orange attention pulse. | `update` |
| Clear Notch | Clears every line and any parked text. | `dismiss` |

Each press opens a local `tellie://` link in the background, so Tellie never takes focus from your stream or your slides. The key flashes a check on success and a warning triangle if Tellie is not installed or there is nothing to send.

## More keys with Stream Deck's Hotkey action

Tellie's keyboard shortcuts are global, so Stream Deck's built-in **Hotkey** action (System category) can fire them from any app:

| Shortcut | What it does |
| --- | --- |
| ⌘⇧P | Play or pause the prompter |
| ⌘⇧M | Listening (Voice Follow) on or off |
| ⌘⇧R | Back to the top |
| ⌘⇧E | Show or hide the prompter |
| F8 | Nudge: your next words in your earbuds (Tellie Pro, during a Nudge take) |
| F9 | Nudge: a key phrase |
| F7 | Nudge: hear it again |

The Nudge keys are the defaults; if you changed them in Tellie's Settings, use yours.

## Build

```bash
cd streamdeck
npm install
npm run build      # compiles src/ to com.tellieapp.tellie.sdPlugin/bin/plugin.js
npm run validate   # Elgato's manifest and asset checks
npm run pack       # writes dist/com.tellieapp.tellie.streamDeckPlugin for Maker Console
```

Double-clicking the packed `.streamDeckPlugin` file installs it into the Stream Deck app for a local test. For live reload while developing, `npx streamdeck link com.tellieapp.tellie.sdPlugin` then `npm run watch`.

The plugin UUID `com.tellieapp.tellie` can never change after the first Marketplace release.

Listing copy for Elgato's Maker Console is in [LISTING.md](LISTING.md).
