# Tellie for Stream Deck

Run your teleprompter from your Stream Deck. [Tellie](https://tellieapp.com/?via=mkt-streamdeck) is the Mac teleprompter that sits in your notch, right under your camera: it follows your voice, waits while you ad-lib, and stays invisible to OBS, Zoom and screen recording. These keys play and pause it, turn Voice Follow on and off, change the speed and text size, jump between sections, and light up so you can see what Tellie is doing at a glance.

## Keys

**Prompter keys** (Tellie 1.8 or later, Tellie Pro). A key lights up while its thing is happening: Play turns orange and shows Pause while the prompter scrolls, Voice Follow turns green while Tellie listens.

| Key | What it does | tellie:// command |
| --- | --- | --- |
| Play / Pause | Opens the prompter if it is closed and starts the scroll; press again to pause. While Voice Follow listens, your voice drives the scroll, so Play, Faster and Slower rest (the key flashes a warning). | `play`, `pause` |
| Voice Follow | Tellie follows your voice, or stops. Green while listening. | `listen?state=on/off` |
| Back to Top | Back to the top of the script. | `top` |
| Show Prompter | Opens or closes the prompter. | `show`, `hide` |
| Unpin | Floats the prompter free of the notch; press again to pin it back. | `unpin`, `pin` |
| Faster / Slower | Scroll speed up or down 10. The key shows the new speed. | `faster`, `slower` |
| Bigger Text / Smaller Text | Text 2 points bigger or smaller. The key shows the new size. | `bigger`, `smaller` |
| Next Section / Previous Section | Jump between the sections of your script. | `next-section`, `previous-section` |
| Next Document / Previous Document | The next or previous script in your script folder. The key shows "2 of 5". | `next-document`, `previous-document` |
| Nudge | Your next line, a key phrase, the last words again, or one sentence back, in your earbuds (pick one in the key's settings; during a take with Nudge on). | `nudge?ask=…` |

**Notch keys** (free). For before you go live.

| Key | What it does | tellie:// command |
| --- | --- | --- |
| Send Selection | Sends the text you have selected in any app to the notch, ready to read (the same as Tellie's ⌃⌥⌘T). | `send-selection` |
| Send Clipboard | Parks the text on your clipboard in the notch. | `send` |
| Pulse | Posts a status line you set in the key's settings ("Live in 5"), with an optional link. | `update` |
| Clear Notch | Clears every line and any parked text from the notch. | `dismiss` |

Every press opens a local `tellie://` link in the background, so Tellie never takes focus from your stream or your slides. The keys light from Tellie's local `~/Library/Application Support/Tellie/state.json`; nothing goes over the network.

**Pricing.** Every Tellie download includes Tellie Pro free for 10 days. After that Tellie stays free as a basic teleprompter and the notch keys keep working; the prompter keys gray out with a lock until you get Tellie Pro ($29 once, no subscription). On a Tellie older than 1.8 a prompter key says "Needs Tellie 1.8".

## Key art

The key images are drawn in code, in the style of Tellie's own prompter buttons: `marketplace/keys.py` holds every drawing, and `python3 marketplace/write_keys.py` rewrites `com.tellieapp.tellie.sdPlugin/imgs/actions/*` and checks each SVG strictly (Stream Deck refuses an SVG with a repeated attribute, which browsers forgive).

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
