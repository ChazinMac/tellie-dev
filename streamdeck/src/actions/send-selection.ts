import streamDeck, { action, KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { openTellie, tellieURL } from "../tellie";

/**
 * Sends the text you have selected in the app you are in to the notch, the same as Tellie's
 * Control-Option-Command-T. Tellie copies the selection itself (it needs Accessibility for that;
 * without it, select and copy first). Free.
 */
@action({ UUID: "com.tellieapp.tellie.send-selection" })
export class SendSelection extends SingletonAction {
	override async onKeyDown(ev: KeyDownEvent): Promise<void> {
		try {
			await openTellie(tellieURL("send-selection"));
			await ev.action.showOk();
		} catch (error) {
			streamDeck.logger.error(`Send Selection failed: ${String(error)}`);
			await ev.action.showAlert();
		}
	}
}
