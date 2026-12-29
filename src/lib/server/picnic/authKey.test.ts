import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readAuthKey, shouldAdoptAuthKey, writeAuthKey } from './authKey';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 29, 12);

/** Token im Aufbau von Picnic (JWT); die Signatur prüft Proviant nicht. */
function key(claims: Record<string, unknown>): string {
	const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
	return `${part({ alg: 'RS256' })}.${part(claims)}.c2lnbmF0dXI`;
}

/** Token, das `days` Tage nach NOW abläuft. */
function keyFor(days: number, claims: Record<string, unknown> = {}): string {
	return key({ sub: 'konto-1', 'pc:2fa': 'VERIFIED', exp: (NOW + days * DAY) / 1000, ...claims });
}

describe('readAuthKey', () => {
	it('liest Ablauf, Konto und 2FA-Stand', () => {
		expect(readAuthKey(keyFor(180))).toEqual({
			expiresAt: NOW + 180 * DAY,
			account: 'konto-1',
			twoFactor: 'VERIFIED'
		});
	});

	it.each([
		['leer', ''],
		['kein JWT', 'irgendein-token'],
		['Nutzdaten kein JSON', 'YWJj.YWJj.YWJj'],
		['Nutzdaten null', key(null as never)],
		['abgeschnitten', keyFor(180).split('.').slice(0, 2).join('.')],
		['ohne Signatur', `${keyFor(180).split('.').slice(0, 2).join('.')}.`],
		['mit Zeilenumbruch', `${keyFor(180)}\nx`],
		['ohne Ablauf', key({ sub: 'konto-1' })],
		['Ablauf keine Zahl', key({ sub: 'konto-1', exp: '1814106013' })]
	])('gibt null zurück: %s', (_label, value) => {
		expect(readAuthKey(value)).toBeNull();
	});
});

describe('shouldAdoptAuthKey', () => {
	const decide = (current: string, offered: string, pending2FA = false) =>
		shouldAdoptAuthKey({ current, offered, pending2FA, now: NOW });

	it('übernimmt ein Token, das deutlich später abläuft', () => {
		expect(decide(keyFor(9), keyFor(180))).toBe(true);
	});

	// Fast jede Antwort bringt ein neues Token mit — geschrieben wird höchstens täglich
	it('übernimmt erst ab einem Tag Gewinn', () => {
		expect(decide(keyFor(179.01), keyFor(180))).toBe(false);
		expect(decide(keyFor(179), keyFor(180))).toBe(true);
	});

	it('übernimmt kein früher ablaufendes Token', () => {
		expect(decide(keyFor(180), keyFor(9))).toBe(false);
	});

	it('übernimmt nichts, solange die 2FA offen ist', () => {
		expect(decide(keyFor(9), keyFor(180), true)).toBe(false);
	});

	it('übernimmt kein unlesbares Token', () => {
		expect(decide(keyFor(9), 'kaputt')).toBe(false);
	});

	it('übernimmt kein bereits abgelaufenes Token', () => {
		expect(decide(keyFor(-10), keyFor(-1))).toBe(false);
	});

	// Ohne lesbaren Ablauf ist „später" nicht zu belegen; das alte tut es ja noch
	it('behält ein gespeichertes Token, dessen Ablauf nicht lesbar ist', () => {
		expect(decide('altes-format', keyFor(180))).toBe(false);
	});

	it('übernimmt kein Token eines anderen Kontos', () => {
		expect(decide(keyFor(9), keyFor(180, { sub: 'konto-2' }))).toBe(false);
	});

	it('tauscht kein bestätigtes Token gegen eines ohne 2FA', () => {
		expect(decide(keyFor(9), keyFor(180, { 'pc:2fa': 'NOT_VERIFIED' }))).toBe(false);
	});
});

describe('writeAuthKey', () => {
	let dir: string;
	let file: string;
	beforeEach(() => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'picnic-auth-key-'));
		file = path.join(dir, 'picnic-auth-key');
	});
	afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

	it('legt die Datei an', () => {
		writeAuthKey(file, 'neu');
		expect(fs.readFileSync(file, 'utf8')).toBe('neu');
	});

	it('ersetzt das alte Token und hinterlässt keine Zwischendatei', () => {
		fs.writeFileSync(file, 'ein deutlich längeres altes Token');
		writeAuthKey(file, 'neu');
		expect(fs.readFileSync(file, 'utf8')).toBe('neu');
		expect(fs.readdirSync(dir)).toEqual(['picnic-auth-key']);
	});

	// Ein Ordner am Zielort lässt das Umbenennen scheitern, nachdem geschrieben wurde
	it('wirft beim Fehlschlag und räumt die Zwischendatei weg', () => {
		fs.mkdirSync(file);
		expect(() => writeAuthKey(file, 'neu')).toThrow();
		expect(fs.readdirSync(dir)).toEqual(['picnic-auth-key']);
	});
});
