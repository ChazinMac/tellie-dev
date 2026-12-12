import streamDeck, { action, KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { openTellie, readClipboard, SOURCE, tellieURL } from "../tellie";

/** Parks the clipboard text in the notch, ready to read as a teleprompter. */
@action({ UUID: "com.tellieapp.tellie.send-clipboard" })
export class SendClipboard extends SingletonAction {
	override async onKeyDown(ev: KeyDownEvent): Promise<void> {
		try {
			const text = await readClipboard();
			if (!text.trim()) {
				await ev.action.showAlert();
				return;
			}
			await openTellie(tellieURL("send", { text, source: SOURCE }));
			await ev.action.showOk();
		} catch (error) {
			streamDeck.logger.error(`Send Clipboard failed: ${String(error)}`);
			await ev.action.showAlert();
		}
	}
}
