import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RenewingPicnicClient } from './renewingClient';

/**
 * Läuft bewusst gegen einen echten lokalen Server und die echte Bibliothek:
 * Der Header kommt nur an, solange `sendRequest` über `sendRequestWithHeaders`
 * geht. Ändert picnic-api das, würde das Token sonst unbemerkt nie mehr
 * verlängert.
 */
describe('RenewingPicnicClient', () => {
	let server: http.Server;
	let url: string;
	let respond: (req: http.IncomingMessage, res: http.ServerResponse) => void;
	let offered: string[];

	beforeEach(async () => {
		offered = [];
		respond = (_req, res) => {
			res.writeHead(200, { 'x-picnic-auth': 'neu' });
			res.end('{"user_id":"1"}');
		};
		server = http.createServer((req, res) => respond(req, res));
		await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
		url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
	});
	afterEach(() => new Promise((resolve) => server.close(resolve)));

	const connect = (authKey?: string) =>
		new RenewingPicnicClient({ countryCode: 'DE', url, authKey }, (key) => offered.push(key));

	it('meldet das mitgeschickte Token bei Aufrufen über die Dienste der Bibliothek', async () => {
		const user = await connect('alt').user.getUser();
		expect(user).toEqual({ user_id: '1' });
		expect(offered).toEqual(['neu']);
	});

	it('meldet es auch bei direkten Abrufen per sendRequest', async () => {
		await connect('alt').sendRequest('GET', '/deliveries/1');
		expect(offered).toEqual(['neu']);
	});

	it('ändert das eigene Token nicht selbst', async () => {
		const client = connect('alt');
		await client.user.getUser();
		expect(client.authKey).toBe('alt');
	});

	it('meldet nichts, wenn die Antwort kein Token trägt', async () => {
		respond = (_req, res) => res.end('{}');
		await connect('alt').user.getUser();
		expect(offered).toEqual([]);
	});

	// Das Token der Anmeldung gilt erst nach der 2FA, darum kümmert sich login()
	it('meldet das Token einer Anmeldung nicht', async () => {
		const client = connect('alt');
		await client.auth.login('test', 'test');
		expect(client.authKey).toBe('neu');
		expect(offered).toEqual([]);
	});

	it('meldet nichts, wenn währenddessen neu angemeldet wurde', async () => {
		const client = connect('alt');
		respond = (_req, res) => {
			client.authKey = 'andere-anmeldung';
			res.writeHead(200, { 'x-picnic-auth': 'neu' });
			res.end('{}');
		};
		await client.user.getUser();
		expect(offered).toEqual([]);
	});

	it('reicht Fehler von Picnic unverändert weiter', async () => {
		respond = (_req, res) => {
			res.writeHead(403, { 'x-picnic-auth': 'neu' });
			res.end('{}');
		};
		await expect(connect('alt').user.getUser()).rejects.toMatchObject({ status: 403 });
		expect(offered).toEqual([]);
	});
});
