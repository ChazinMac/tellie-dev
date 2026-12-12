import streamDeck, { action, KeyDownEvent, SingletonAction } from "@elgato/streamdeck";

import { openTellie, tellieURL } from "../tellie";

/** Clears every status line and any parked text from the notch. */
@action({ UUID: "com.tellieapp.tellie.clear" })
export class ClearNotch extends SingletonAction {
	override async onKeyDown(ev: KeyDownEvent): Promise<void> {
		try {
			await openTellie(tellieURL("dismiss"));
			await ev.action.showOk();
		} catch (error) {
			streamDeck.logger.error(`Clear Notch failed: ${String(error)}`);
			await ev.action.showAlert();
		}
	}
}
