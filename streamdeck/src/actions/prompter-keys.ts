import { action, type WillAppearEvent } from "@elgato/streamdeck";

import { PrompterKey, type PrompterSnapshot } from "../prompter";
import { tellieURL } from "../tellie";

/** Play opens the prompter if it is closed and starts the scroll; while it plays, the key pauses. */
@action({ UUID: "com.tellieapp.tellie.play-pause" })
export class PlayPause extends PrompterKey {
	protected readonly folder = "play-pause";
	protected override isOn(s: PrompterSnapshot): boolean {
		return s.playing;
	}
	protected urlFor(s: PrompterSnapshot | null): string | undefined {
		// While Voice Follow listens, your voice drives the scroll (Tellie dims its own Play button).
		if (s?.listening) return undefined;
		return tellieURL(s?.playing ? "pause" : "play");
	}
}

/** Voice Follow on or off. Lit while Tellie is listening. */
@action({ UUID: "com.tellieapp.tellie.voice-follow" })
export class VoiceFollow extends PrompterKey {
	protected readonly folder = "voice-follow";
	protected override isOn(s: PrompterSnapshot): boolean {
		return s.listening;
	}
	protected urlFor(s: PrompterSnapshot | null): string {
		return s ? tellieURL("listen", { state: s.listening ? "off" : "on" }) : tellieURL("listen");
	}
}

/** Back to the top of the script. */
@action({ UUID: "com.tellieapp.tellie.top" })
export class BackToTop extends PrompterKey {
	protected readonly folder = "top";
	protected urlFor(): string {
		return tellieURL("top");
	}
}

/** Opens or closes the prompter. Lit while it is open. */
@action({ UUID: "com.tellieapp.tellie.show-prompter" })
export class ShowPrompter extends PrompterKey {
	protected readonly folder = "show-prompter";
	protected override isOn(s: PrompterSnapshot): boolean {
		return s.open;
	}
	protected urlFor(s: PrompterSnapshot | null): string {
		return tellieURL(s ? (s.open ? "hide" : "show") : "show-hide");
	}
}

/** Floats the prompter free of the notch, or puts it back. Lit while it floats. */
@action({ UUID: "com.tellieapp.tellie.unpin" })
export class Unpin extends PrompterKey {
	protected readonly folder = "unpin";
	protected override isOn(s: PrompterSnapshot): boolean {
		return s.unpinned;
	}
	protected urlFor(s: PrompterSnapshot | null): string {
		return tellieURL(s?.unpinned ? "pin" : "unpin");
	}
}

/** One of the Nudge asks, chosen in the key's settings (Nudge on, during a take). */
@action({ UUID: "com.tellieapp.tellie.nudge" })
export class Nudge extends PrompterKey<NudgeSettings> {
	protected readonly folder = "nudge";
	override async onWillAppear(ev: WillAppearEvent<NudgeSettings>): Promise<void> {
		if (!ev.payload.settings.ask) await ev.action.setSettings({ ...ev.payload.settings, ask: "line" });
		await super.onWillAppear(ev);
	}
	protected urlFor(_s: PrompterSnapshot | null, settings: NudgeSettings): string {
		return tellieURL("nudge", { ask: settings.ask ?? "line" });
	}
}

/** Settings for {@link Nudge}, edited in ui/nudge.html. */
type NudgeSettings = {
	ask?: "line" | "key" | "again" | "back";
};

/** Scroll speed up 10 (the prompter's Up arrow). Shows the new speed for a moment. */
@action({ UUID: "com.tellieapp.tellie.faster" })
export class Faster extends PrompterKey {
	protected readonly folder = "faster";
	protected urlFor(s: PrompterSnapshot | null): string | undefined {
		return s?.listening ? undefined : tellieURL("faster");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return s.speed === undefined ? undefined : `Speed ${Math.round(s.speed)}`;
	}
}

/** Scroll speed down 10 (the prompter's Down arrow). */
@action({ UUID: "com.tellieapp.tellie.slower" })
export class Slower extends PrompterKey {
	protected readonly folder = "slower";
	protected urlFor(s: PrompterSnapshot | null): string | undefined {
		return s?.listening ? undefined : tellieURL("slower");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return s.speed === undefined ? undefined : `Speed ${Math.round(s.speed)}`;
	}
}

/** Text 2 points bigger (the prompter's + key). Shows the new size for a moment. */
@action({ UUID: "com.tellieapp.tellie.bigger" })
export class BiggerText extends PrompterKey {
	protected readonly folder = "bigger";
	protected urlFor(): string {
		return tellieURL("bigger");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return s.fontSize === undefined ? undefined : `${Math.round(s.fontSize)} pt`;
	}
}

/** Text 2 points smaller (the prompter's - key). */
@action({ UUID: "com.tellieapp.tellie.smaller" })
export class SmallerText extends PrompterKey {
	protected readonly folder = "smaller";
	protected urlFor(): string {
		return tellieURL("smaller");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return s.fontSize === undefined ? undefined : `${Math.round(s.fontSize)} pt`;
	}
}

/** Jump to the next section of the script (Tab in the prompter). Needs the prompter open. */
@action({ UUID: "com.tellieapp.tellie.next-section" })
export class NextSection extends PrompterKey {
	protected readonly folder = "next-section";
	protected urlFor(): string {
		return tellieURL("next-section");
	}
}

/** Back to the previous section (Shift-Tab in the prompter). */
@action({ UUID: "com.tellieapp.tellie.previous-section" })
export class PreviousSection extends PrompterKey {
	protected readonly folder = "previous-section";
	protected urlFor(): string {
		return tellieURL("previous-section");
	}
}

/** The next document in your script folder. Shows "2 of 5" after a press. */
@action({ UUID: "com.tellieapp.tellie.next-document" })
export class NextDocument extends PrompterKey {
	protected readonly folder = "next-document";
	protected urlFor(): string {
		return tellieURL("next-document");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return documentTitle(s);
	}
}

/** The previous document in your script folder. */
@action({ UUID: "com.tellieapp.tellie.previous-document" })
export class PreviousDocument extends PrompterKey {
	protected readonly folder = "previous-document";
	protected urlFor(): string {
		return tellieURL("previous-document");
	}
	protected override pressTitle(s: PrompterSnapshot): string | undefined {
		return documentTitle(s);
	}
}

/** "2 of 5", or a hint when no script folder is open. */
function documentTitle(s: PrompterSnapshot): string | undefined {
	if (s.documents === undefined) return undefined;
	return s.documents > 0 ? `${s.document} of ${s.documents}` : "Open a folder";
}
