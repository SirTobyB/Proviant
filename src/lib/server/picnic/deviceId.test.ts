import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { generateDeviceId, isValidDeviceId, loadDeviceId } from './deviceId';

const OWN_ID = '0123456789ABCDEF';

describe('isValidDeviceId', () => {
	it('nimmt 16 Hex-Zeichen in Großbuchstaben', () => {
		expect(isValidDeviceId(OWN_ID)).toBe(true);
	});

	it.each([
		['leer', ''],
		['zu kurz', '0123456789ABCDE'],
		['zu lang', '0123456789ABCDEF0'],
		['Kleinbuchstaben', '0123456789abcdef'],
		['kein Hex', '0123456789ABCDEG'],
		['zweite Zeile', `${OWN_ID}\n${OWN_ID}`]
	])('lehnt ab: %s', (_label, id) => {
		expect(isValidDeviceId(id)).toBe(false);
	});
});

describe('generateDeviceId', () => {
	it('erzeugt jedes Mal eine andere, gültige ID', () => {
		const ids = Array.from({ length: 50 }, generateDeviceId);
		expect(ids.every(isValidDeviceId)).toBe(true);
		expect(new Set(ids).size).toBe(50);
	});
});

describe('loadDeviceId', () => {
	let dir: string;
	let file: string;
	beforeEach(() => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'picnic-device-id-'));
		file = path.join(dir, 'picnic-device-id');
	});
	afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

	/** Schreibfehler sind in diesen Fällen nie erwartet. */
	const unexpected = (err: unknown) => {
		throw err;
	};

	it('legt beim ersten Start eine ID an und bleibt danach dabei', () => {
		const first = loadDeviceId(file, unexpected);
		expect(isValidDeviceId(first)).toBe(true);
		expect(fs.readFileSync(file, 'utf8')).toBe(first);
		expect(loadDeviceId(file, unexpected)).toBe(first);
	});

	it('übernimmt eine vorhandene ID auch mit Zeilenumbruch am Ende', () => {
		fs.writeFileSync(file, `${OWN_ID}\r\n`);
		expect(loadDeviceId(file, unexpected)).toBe(OWN_ID);
	});

	it.each([
		['leere Datei', ''],
		['abgeschnittene ID', '01234567'],
		['fremder Inhalt', 'keine Geräte-ID']
	])('ersetzt ungültigen Inhalt dauerhaft: %s', (_label, content) => {
		fs.writeFileSync(file, content);
		const id = loadDeviceId(file, unexpected);
		expect(isValidDeviceId(id)).toBe(true);
		expect(fs.readFileSync(file, 'utf8')).toBe(id);
	});

	// Picnic soll nicht ausfallen, nur weil der Datenordner nicht beschreibbar ist
	it('liefert auch ohne beschreibbaren Ordner eine ID und meldet den Fehler', () => {
		const errors: unknown[] = [];
		const id = loadDeviceId(path.join(dir, 'fehlt', 'picnic-device-id'), (err) => errors.push(err));
		expect(isValidDeviceId(id)).toBe(true);
		expect(errors).toHaveLength(1);
		expect(errors[0]).toMatchObject({ code: 'ENOENT' });
	});
});
