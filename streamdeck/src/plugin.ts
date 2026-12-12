import streamDeck from "@elgato/streamdeck";

import { ClearNotch } from "./actions/clear";
import { Pulse } from "./actions/pulse";
import { SendClipboard } from "./actions/send-clipboard";

streamDeck.logger.setLevel("info");

streamDeck.actions.registerAction(new SendClipboard());
streamDeck.actions.registerAction(new Pulse());
streamDeck.actions.registerAction(new ClearNotch());

streamDeck.connect();
