/**
 * Eigene Geräte-ID für Picnic (Header `x-picnic-did`).
 *
 * Ohne Angabe sendet picnic-api eine fest eingebaute ID, die sich alle Nutzer
 * der Bibliothek teilen — sperrt Picnic die, trifft es jeden (bei
 * python-picnic-api im Dezember 2026 passiert). Die App nimmt die Android-ID
 * des Telefons, und die ändert sich nie: Deshalb wird unsere einmal
 * ausgewürfelt und danach aus der Datei gelesen.
 *
 * Bewusst ohne SvelteKit-Import (der Pfad kommt als Parameter), damit
 * eigenständig testbar.
 */
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';

/** 16 Hex-Zeichen, Großbuchstaben wie beim Standardwert von picnic-api. */
const DEVICE_ID = /^[0-9A-F]{16}$/;

export function isValidDeviceId(id: string): boolean {
	return DEVICE_ID.test(id);
}

export function generateDeviceId(): string {
	return randomBytes(8).toString('hex').toUpperCase();
}

function readDeviceId(file: string): string | null {
	try {
		const id = fs.readFileSync(file, 'utf8').trim();
		return isValidDeviceId(id) ? id : null;
	} catch {
		return null;
	}
}

/**
 * Liest die Geräte-ID aus `file`; fehlt sie oder ist sie ungültig, entsteht
 * eine neue und wird dort abgelegt. Klappt das Ablegen nicht, gilt die neue ID
 * nur für diesen Prozess — Picnic soll daran nicht scheitern, der Aufrufer
 * erfährt es über `onWriteError`.
 */
export function loadDeviceId(file: string, onWriteError: (err: unknown) => void): string {
	const existing = readDeviceId(file);
	if (existing) return existing;
	const id = generateDeviceId();
	try {
		fs.writeFileSync(file, id, 'utf8');
	} catch (err) {
		onWriteError(err);
	}
	return id;
}
