import streamDeck, { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";

import { openTellie, SOURCE, tellieURL } from "../tellie";

/** Posts a one-line status to the notch, set in the button's settings. */
@action({ UUID: "com.tellieapp.tellie.pulse" })
export class Pulse extends SingletonAction<PulseSettings> {
	/** A new key starts with a real status, so it works on the first press and the settings page shows what it will post. */
	override async onWillAppear(ev: WillAppearEvent<PulseSettings>): Promise<void> {
		if (ev.payload.settings.text === undefined) {
			await ev.action.setSettings({ ...ev.payload.settings, text: DEFAULT_STATUS });
		}
	}

	override async onKeyDown(ev: KeyDownEvent<PulseSettings>): Promise<void> {
		const { text, link, attention } = ev.payload.settings;
		if (!text || !text.trim()) {
			await ev.action.showAlert();
			return;
		}
		try {
			await openTellie(
				tellieURL("update", {
					text: text.trim(),
					source: SOURCE,
					icon: "bolt",
					link: link && link.trim() ? link.trim() : undefined,
					attention: attention ? "1" : undefined,
				}),
			);
			await ev.action.showOk();
		} catch (error) {
			streamDeck.logger.error(`Pulse failed: ${String(error)}`);
			await ev.action.showAlert();
		}
	}
}

/** What a new Pulse key posts until you change it. */
const DEFAULT_STATUS = "Live in 5";

/** Settings for {@link Pulse}, edited in ui/pulse.html. */
type PulseSettings = {
	text?: string;
	link?: string;
	attention?: boolean;
};
