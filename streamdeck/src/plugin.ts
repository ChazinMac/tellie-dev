import streamDeck from "@elgato/streamdeck";

import { ClearNotch } from "./actions/clear";
import {
	BackToTop,
	BiggerText,
	Faster,
	NextDocument,
	NextSection,
	Nudge,
	PlayPause,
	PreviousDocument,
	PreviousSection,
	ShowPrompter,
	Slower,
	SmallerText,
	Unpin,
	VoiceFollow,
} from "./actions/prompter-keys";
import { Pulse } from "./actions/pulse";
import { SendClipboard } from "./actions/send-clipboard";
import { SendSelection } from "./actions/send-selection";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new SendSelection());
streamDeck.actions.registerAction(new SendClipboard());
streamDeck.actions.registerAction(new Pulse());
streamDeck.actions.registerAction(new ClearNotch());
streamDeck.actions.registerAction(new PlayPause());
streamDeck.actions.registerAction(new VoiceFollow());
streamDeck.actions.registerAction(new BackToTop());
streamDeck.actions.registerAction(new ShowPrompter());
streamDeck.actions.registerAction(new Unpin());
streamDeck.actions.registerAction(new Faster());
streamDeck.actions.registerAction(new Slower());
streamDeck.actions.registerAction(new BiggerText());
streamDeck.actions.registerAction(new SmallerText());
streamDeck.actions.registerAction(new NextSection());
streamDeck.actions.registerAction(new PreviousSection());
streamDeck.actions.registerAction(new NextDocument());
streamDeck.actions.registerAction(new PreviousDocument());
streamDeck.actions.registerAction(new Nudge());

streamDeck.connect();
