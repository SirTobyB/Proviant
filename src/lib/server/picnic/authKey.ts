/**
 * Verlängern des Picnic-Auth-Keys.
 *
 * Der Key ist ein JWT mit 180 Tagen Laufzeit. Picnic schickt zu einem älteren
 * Key mit fast jeder Antwort einen neuen mit (Header `x-picnic-auth`), den
 * picnic-api nur bei der Anmeldung auswertet. Ohne Übernahme liefe die
 * Verbindung nach einem halben Jahr ab und verlangte eine neue Anmeldung samt
 * SMS-Code. Abgefangen wird der Header in `renewingClient.ts`, hier fällt die
 * Entscheidung.
 *
 * Bewusst ohne SvelteKit-Import (der Pfad kommt als Parameter), damit
 * eigenständig testbar.
 */
import fs from 'node:fs';

/**
 * So viel später muss ein angebotener Key ablaufen. Weil Picnic jeden ab
 * „jetzt" ausstellt, wird damit höchstens einmal am Tag geschrieben — auch über
 * Neustarts hinweg und ohne sich den letzten Zeitpunkt zu merken.
 */
const MIN_GAIN_MS = 24 * 60 * 60 * 1000;

/** Drei Base64url-Teile, dazwischen Punkte */
const JWT = /^[\w-]+\.([\w-]+)\.[\w-]+$/;

export type AuthKeyInfo = {
	/** Ablauf in Millisekunden */
	expiresAt: number;
	account: string | null;
	/** Picnics 2FA-Stand, bestätigt ist `VERIFIED` */
	twoFactor: string | null;
};

const text = (value: unknown) => (typeof value === 'string' ? value : null);

/** Angaben aus dem Key; `null`, wenn er nicht wie erwartet aufgebaut ist. Die Signatur prüft nur Picnic. */
export function readAuthKey(key: string): AuthKeyInfo | null {
	const payload = JWT.exec(key)?.[1];
	if (!payload) return null;
	let claims: Record<string, unknown> | null;
	try {
		claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
	} catch {
		return null;
	}
	if (typeof claims?.exp !== 'number') return null;
	return { expiresAt: claims.exp * 1000, account: text(claims.sub), twoFactor: text(claims['pc:2fa']) };
}

/**
 * Soll der von Picnic mitgeschickte Key den bisherigen ersetzen? Im Zweifel
 * nein: Der bisherige funktioniert ja gerade, ein falscher kostete die
 * Verbindung.
 */
export function shouldAdoptAuthKey(options: {
	current: string;
	offered: string;
	/** 2FA offen — dann gilt erst der Key aus der Code-Eingabe */
	pending2FA: boolean;
	now: number;
}): boolean {
	if (options.pending2FA) return false;
	const current = readAuthKey(options.current);
	const offered = readAuthKey(options.offered);
	if (!current || !offered) return false;
	if (offered.account !== current.account || offered.twoFactor !== current.twoFactor) return false;
	return offered.expiresAt > options.now && offered.expiresAt - current.expiresAt >= MIN_GAIN_MS;
}

/**
 * Schreibt den Key unter einem Zwischennamen und benennt dann um: Ein
 * abgebrochener Schreibvorgang hinterließe sonst einen halben Key, und nach dem
 * nächsten Start wäre eine neue Anmeldung fällig. Wirft, wenn das nicht klappt;
 * der alte Key bleibt dann liegen.
 */
export function writeAuthKey(file: string, key: string): void {
	const temp = `${file}.tmp`;
	try {
		fs.writeFileSync(temp, key, { encoding: 'utf8', flush: true });
		fs.renameSync(temp, file);
	} catch (err) {
		fs.rmSync(temp, { force: true });
		throw err;
	}
}
