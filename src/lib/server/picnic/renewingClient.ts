/**
 * Picnic-Client, der verlängerte Auth-Keys meldet (siehe `authKey.ts`).
 *
 * picnic-api verwirft die Header einer Antwort. Jeder Abruf der Bibliothek
 * läuft aber über das öffentliche `sendRequestWithHeaders` — dort liest diese
 * Unterklasse mit, ganz ohne zusätzliche Anfragen an Picnic. Dass der Weg nach
 * einem Update noch stimmt, prüft `renewingClient.test.ts` an der echten
 * Bibliothek.
 */
import PicnicClient from 'picnic-api';

type RequestOptions = Parameters<PicnicClient['sendRequestWithHeaders']>[3];

export class RenewingPicnicClient extends PicnicClient {
	readonly #onOfferedKey: (key: string) => void;

	/** `onOfferedKey` bekommt jeden mitgeschickten Key; übernehmen muss ihn der Aufrufer. */
	constructor(options: ConstructorParameters<typeof PicnicClient>[0], onOfferedKey: (key: string) => void) {
		super(options);
		this.#onOfferedKey = onOfferedKey;
	}

	override async sendRequestWithHeaders<TRequestData, TResponseData>(
		method: 'GET' | 'POST' | 'PUT' | 'DELETE',
		path: string,
		data?: TRequestData | null,
		options?: RequestOptions
	): Promise<{ data: TResponseData; headers: Headers }> {
		const sentKey = this.authKey;
		const response = await super.sendRequestWithHeaders<TRequestData, TResponseData>(method, path, data, options);
		const offered = response.headers.get('x-picnic-auth');
		// Anmeldungen (`authenticated: false`) setzt die Bibliothek selbst. Und wer
		// während des Abrufs neu angemeldet wurde, braucht die Verlängerung des
		// vorigen Keys nicht mehr
		if (offered && sentKey && sentKey === this.authKey && options?.authenticated !== false) {
			this.#onOfferedKey(offered);
		}
		return response;
	}
}
