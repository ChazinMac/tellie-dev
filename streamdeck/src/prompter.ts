import { watchFile } from "node:fs";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

import type { JsonObject } from "@elgato/utils";
import streamDeck, {
	type Action,
	type KeyDownEvent,
	SingletonAction,
	type WillAppearEvent,
} from "@elgato/streamdeck";

import { openTellie } from "./tellie";

/** What Tellie says its prompter is doing, from the `prompter` half of state.json (Tellie 1.8+). */
export type PrompterSnapshot = {
	open: boolean;
	playing: boolean;
	listening: boolean;
	unpinned: boolean;
	pro: boolean;
	speed?: number;
	fontSize?: number;
	document?: number;
	documents?: number;
};

const STATE_FILE = join(homedir(), "Library", "Application Support", "Tellie", "state.json");

/**
 * Follows Tellie's state.json so the keys can light up (Play shows Pause while the prompter scrolls,
 * Voice Follow glows while Tellie listens). Tellie rewrites the file on every change; reading it never
 * touches Tellie. `undefined` = not read yet, `null` = no prompter state (Tellie older than 1.8, or
 * never run).
 */
class PrompterStateFile {
	snapshot: PrompterSnapshot | null | undefined;
	private watching = false;
	private readonly listeners = new Set<(s: PrompterSnapshot | null) => void>();

	start(): void {
		if (this.watching) return;
		this.watching = true;
		watchFile(STATE_FILE, { interval: 300 }, () => void this.refresh());
		void this.refresh();
	}

	onChange(listener: (s: PrompterSnapshot | null) => void): void {
		this.listeners.add(listener);
	}

	async refresh(): Promise<PrompterSnapshot | null> {
		let next: PrompterSnapshot | null = null;
		try {
			const parsed = JSON.parse(await readFile(STATE_FILE, "utf8")) as { prompter?: PrompterSnapshot };
			next = parsed.prompter ?? null;
		} catch {
			next = null;
		}
		const changed = JSON.stringify(next) !== JSON.stringify(this.snapshot);
		this.snapshot = next;
		if (changed) for (const listener of this.listeners) listener(next);
		return next;
	}
}

export const prompterState = new PrompterStateFile();

/**
 * A key that drives the prompter (Tellie 1.8+, Tellie Pro). State 0 is the resting image, state 1 the
 * orange "it's happening" image; a Free user after the trial sees the grayed, locked image.
 */
export abstract class PrompterKey<T extends JsonObject = JsonObject> extends SingletonAction<T> {
	/** Folder under imgs/actions holding key.svg, key-on.svg and key-locked.svg. */
	protected abstract readonly folder: string;

	/** The tellie:// URL to open for a press, given what the prompter is doing now. */
	protected abstract urlFor(state: PrompterSnapshot | null, settings: T): string | undefined;

	/** A word for the key's title right after a press (the new speed, the new size). */
	protected pressTitle(_state: PrompterSnapshot): string | undefined {
		return undefined;
	}

	/** Whether the key shows its lit state. */
	protected isOn(_state: PrompterSnapshot): boolean {
		return false;
	}

	private wired = false;

	override async onWillAppear(ev: WillAppearEvent<T>): Promise<void> {
		if (!this.wired) {
			this.wired = true;
			prompterState.onChange((s) => {
				for (const action of this.actions) void this.paint(action, s);
			});
		}
		prompterState.start();
		await this.paint(ev.action, prompterState.snapshot ?? (await prompterState.refresh()));
	}

	override async onKeyDown(ev: KeyDownEvent<T>): Promise<void> {
		const state = await prompterState.refresh();
		const url = this.urlFor(state, ev.payload.settings);
		if (!url) {
			await ev.action.showAlert();
			return;
		}
		try {
			await openTellie(url);
		} catch (error) {
			streamDeck.logger.error(`${this.folder} failed: ${String(error)}`);
			await ev.action.showAlert();
			return;
		}
		if (state === null) {
			// Tellie answered nothing about its prompter: it is older than 1.8 (these commands are new).
			await this.flashTitle(ev.action, "Needs Tellie 1.8");
		} else if (!state.pro) {
			// Tellie shows its own note; the key says why nothing moved.
			await this.flashTitle(ev.action, "Tellie Pro");
		} else {
			await new Promise((resolve) => setTimeout(resolve, 250));
			const after = await prompterState.refresh();
			const title = after ? this.pressTitle(after) : undefined;
			if (title) await this.flashTitle(ev.action, title);
		}
	}

	private async paint(action: Action<T>, state: PrompterSnapshot | null): Promise<void> {
		if (!action.isKey()) return;
		if (state && !state.pro) {
			await action.setImage(`imgs/actions/${this.folder}/key-locked.svg`);
			return;
		}
		await action.setImage();
		await action.setState(state && this.isOn(state) ? 1 : 0);
	}

	private async flashTitle(action: Action<T>, title: string): Promise<void> {
		if (!action.isKey()) return;
		await action.setTitle(title);
		setTimeout(() => void action.setTitle(), 2500);
	}
}
