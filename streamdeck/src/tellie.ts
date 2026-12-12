import { execFile } from "node:child_process";

/** The label shown beside this plugin's lines in the notch. */
export const SOURCE = "Stream Deck";

/**
 * Builds a tellie:// URL. Values are encoded with encodeURIComponent so spaces
 * become %20, which is what Tellie documents.
 */
export function tellieURL(verb: string, params: Record<string, string | undefined> = {}): string {
	const query = Object.entries(params)
		.filter(([, value]) => value !== undefined && value !== "")
		.map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
		.join("&");
	return query ? `tellie://${verb}?${query}` : `tellie://${verb}`;
}

/**
 * Opens a tellie:// URL in the background (`open -g`) so Tellie never takes
 * focus from your stream or your slides. Rejects if no app handles tellie://
 * (Tellie is not installed).
 */
export function openTellie(url: string): Promise<void> {
	return new Promise((resolve, reject) => {
		execFile("open", ["-g", url], (error) => (error ? reject(error) : resolve()));
	});
}

/** Reads the clipboard as plain text. */
export function readClipboard(): Promise<string> {
	return new Promise((resolve, reject) => {
		execFile("pbpaste", [], { maxBuffer: 8 * 1024 * 1024 }, (error, stdout) => (error ? reject(error) : resolve(stdout)));
	});
}
