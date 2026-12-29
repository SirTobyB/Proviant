# CLAUDE.md

Leitfaden für die Arbeit an diesem Repository (Claude Code & Mitentwickelnde).

## Projekt

Selbstgehostete Familien-Webapp zur Lebensmittelverwaltung: Lager (Chargen mit
MHD), Inventur, Artikelstamm (mit Tags), Rezepte (mit Alternativartikeln je
Zutat), Wochenplan und Picnic-Anbindung (Bestellvorschläge — abgeglichen mit
Warenkorb und offenen Bestellungen —, Lieferungs-Check mit Auto-Anlage
fehlender Artikel). SvelteKit + TypeScript + SQLite (Drizzle), als
Docker-Image für amd64/arm64. Kommentare und Commit-Messages sind **deutsch**,
die Oberfläche dagegen **dreisprachig** (Englisch als Standard, Deutsch,
Niederländisch) — neue Texte gehören deshalb nach `src/lib/i18n/messages/`
und nie fest in eine Komponente oder eine Server-Action.

## Befehle

```sh
npm run dev           # Dev-Server auf Port 5173
npm run build         # Produktions-Build (adapter-node)
npm run check         # Typecheck – nach Änderungen immer laufen lassen
npm test              # Vitest (reine Logik-Module), npm run test:watch zum Mitlaufen
npm run db:generate   # Migration aus dem Schema erzeugen (nach Schema-Änderung)
```

Voraussetzung: **Node.js ≥ 26** (aktuelle LTS). Die Version steht an drei Stellen,
die nur gemeinsam angehoben werden: `Dockerfile` (beide Stages), `ci.yml` und
`engines` in der `package.json` — wegen `engine-strict` in der `.npmrc` bricht
`npm ci` mit einer älteren Node-Version ab. Beim Anheben prüfen, ob
`better-sqlite3` vorkompilierte Binaries (`node-v<ABI>-linuxmusl-*`) für die
neue Version mitbringt, sonst kompiliert der Docker-Build. Verifikation vor dem Commit:
`npm run check` + `npm test` + `npm run build`; für UI-Änderungen den
Dev-Server starten und im Browser prüfen — Anmeldung mit
`ADMIN_USERNAME`/`ADMIN_PASSWORD` aus der `.env` (der Benutzername wird
**exakt** verglichen, „Admin" ≠ „admin"). Es gibt weder Prettier noch ESLint:
Formatierung von Hand am Stil der Datei ausrichten (Tabs).

**Tests** (`vitest.config.ts`, bewusst ohne SvelteKit-Plugin) decken die
reinen Logik-Module ab: `units.ts`, `suggest.ts`, `mhd.ts`, `format.ts`,
`journal.ts`, `i18n/` (Sprachaushandlung, Plurale, Vollständigkeit der
Wörterbücher), `picnic/unitQuantity.ts`, `picnic/checklist.ts`,
`picnic/price.ts`, `picnic/search.ts`, `picnic/errors.ts`,
`picnic/recipeMapping.ts`, `picnic/productFacts.ts`, `picnic/throttle.ts`,
`picnic/imageCache.ts`, `picnic/tiles.ts`, `picnic/deviceId.ts`,
`picnic/authKey.ts`, `picnic/renewingClient.ts`, `offers.ts`,
`priceTiers.ts`, `prices.ts`, `deliveryNewItems.ts`. Genau dort steckten die
schwersten Bugs — neue Rechenlogik gehört deshalb in ein solches Modul
**mit Test**, nicht in eine Route.

## Architektur

- **Routen** unter `src/routes/`. Server-Logik in `+page.server.ts` (Actions),
  UI in `+page.svelte`. JSON-Endpunkte unter `src/routes/api/`.
- **Serverseitige Module** in `src/lib/server/`:
  - `db/` – Drizzle-Setup und Schema. `db/index.ts` **wendet beim Start
    Migrationen an** (`migrate`) und seedet Lagerorte + ersten Admin (beides
    nur, solange die jeweilige Tabelle leer ist — siehe Fallstrick unten).
  - `picnic/` – **isolierter Adapter** um die inoffizielle `picnic-api`. Der
    Rest der App importiert Picnic **nur von hier**. Reine, eigenständig
    testbare Untermodule (ohne SvelteKit-Import): `checklist.ts`
    (Lieferdaten-Normalisierung), `recipeImport.ts` (Importformat und
    Zubereitungstext), `recipeMapping.ts` (`getRecipe()` → Importformat,
    Standardportionen),
    `search.ts` (Produkttreffer der Fusion-Suchseite), `price.ts`
    (Preisdeutung), `productFacts.ts` (Marke, Herkunft, Bio, Nährwerte),
    `errors.ts` (Fehler → `picnic.error.*`; Routen melden Picnic-Fehler nur
    über `describePicnicError`, nie per `err.message`), `unitQuantity.ts`
    (Gebindegrößen wie „6er Pack", „2 x 125g"), `throttle.ts` (prozessweite
    Drossel: Rezeptabrufe laufen nacheinander mit 1,5 s Mindestabstand,
    Produktseiten beim Artikelimport — `getProductDetails(id, { bulk: true })`,
    nur aus `articleImport.ts` — mit 1 s. Beide Import-Seiten arbeiten ihre
    Auswahl Stück für Stück ab (`?/importBulk` bzw. `?/importOne`) statt in
    einer langen Anfrage; die Artikelseite selbst ruft ungedrosselt ab).
  - `auth.ts` / `password.ts` – Sessions (DB-gestützt, httpOnly-Cookie) und
    scrypt-Hashing. `audit.ts` – Helfer für die Audit-Felder. `log.ts` –
    Zeilen-Logging mit Zeitstempel (siehe Fallstrick unten).
  - `stock.ts` (Buchungen, FEFO, **Journal-Erfassung** — siehe Fallstrick
    unten), `locations.ts` (Lagerort-Stammsatz inkl. Aktiv-Regel — siehe
    Fallstrick unten), `tags.ts` (Rezept-Tags), `articleTags.ts`
    (Artikel-Tags — **eigener Tag-Pool**, bewusst getrennt von den
    Rezept-`tags`, inkl. Bulk-Map `tagsForArticles` gegen N+1 auf
    Listenseiten), `recipeData.ts`, `mealPlan.ts` (Wochenplan-Einkaufsliste:
    verrechnet den gemeinsamen Vorrat über alle geplanten Tage per
    Artikel-Pool, Rundungs-Überschüsse werden zurückgebucht),
    `offers.ts` (Picnic-Angebote eigener Artikel, siehe Fallstrick unten),
    `cartActions.ts` (Warenkorb-Schreibaktionen **mit Gegenprobe**),
    `cartButton.ts` (Serverseite des `CartButton`),
    `articleForm.ts`, `recipeForm.ts`, `articleImport.ts` (Artikel aus
    Picnic-Produkt, **idempotent** per picnicId-Dedupe — wird auch vom
    Lieferungs-Check zum Auto-Anlegen fehlender Artikel genutzt), `images.ts`.
- **Sprachen** in `src/lib/i18n/`: `locales.ts` (Sprachliste, Aushandlung),
  `translate.ts` (`translator(locale)`), `messages/en.ts` als **Quelle der
  Wahrheit** — `de.ts`/`nl.ts` sind dagegen typisiert (`Messages`), ein
  fehlender Schlüssel bricht `npm run check`. Serverseitiges Drumherum
  (Cookie) in `server/locale.ts`. Siehe Fallstrick unten.
- **Reine Helfer** in `src/lib/` (client- und servertauglich): `units.ts`
  (Mengen/Einheiten; `coverageMulti` summiert Bestand über die
  Alternativartikel einer Zutat), `mhd.ts` (Restlaufzeit/Ampel), `suggest.ts`
  (gewichteter Rezeptvorschlag), `sound.ts` (Scan-Signalton per Web Audio),
  `format.ts` (`packageSize`, `formatPrice`, `tagFilterHref`,
  `articleFilterHref` — vor eigenen Formatierern erst hier nachsehen),
  `prices.ts` (`totalFor`/`savingsFor` — Mengen immer hierüber rechnen, nie
  `effectivePrice * n`: Mehrfachangebote gelten nur für volle Bündel,
  Staffeln erst ab ihrer Menge), `offers.ts` (Mehrfachangebot-Labels →
  Stückpreis, `discountPercent`, `sortOffers`), `priceTiers.ts`
  (Mengenrabatt-Hinweis: nur wenn **genau eine** Packung mehr eine Stufe
  erreicht — so vom Nutzer festgelegt), `stock.ts` (`sumQuantity`), `forms.ts`
  (`keepValues`, siehe Formular-Fallstrick unten), `journal.ts`
  (Beschriftungen der Buchungsarten/-herkünfte).
- **Wiederverwendbare Komponenten** in `src/lib/components/`: `ArticleForm`,
  `RecipeForm`, `OfferBadge` (einheitliche Angebotsanzeige), `CartPanel`
  (Warenkorb-Block der Bestellseite), `CartButton` (🛒 +1, braucht eine
  Action `?/addToCart`), `TagInput` (Chips + Autocomplete, rendert das
  `name="tags"`-Hiddenfield selbst), `BarcodeScanner`, `StockEntryRow`
  (Chargen-Zeile mit Schnellkorrektur/Bearbeiten/Umlagern — genutzt von der
  Lagerort- **und** der Artikelseite; die Server-Logik dazu liegt in
  `server/stock.ts` als `updateStockEntryFromForm`/`moveStockEntryFromForm`,
  parametrisiert über `{ articleId }` oder `{ locationId }`).
- **Auth-Enforcement** in `src/hooks.server.ts`: ohne Login → `/login`;
  `/benutzer` nur für Admins. `locals.user` (Typ in `src/app.d.ts`) trägt den
  angemeldeten Benutzer. Das Root-Layout zeigt die Navigation nur, wenn
  `data.user` gesetzt ist (deshalb rendert `/login` ohne App-Chrome). Dieselbe
  Datei protokolliert Fehler und schreibt die Startzeile.

## Wichtige Konventionen & Fallstricke

- **Audit-Felder:** Jede Tabelle hat `created_by/updated_by/created_at/updated_at`
  (Link-Tabelle nur Anlage). Bei **jedem** Insert/Update die Helfer aus
  `audit.ts` einspreizen und `locals.user?.username` durchreichen
  (`auditNew` / `auditEdit` / `auditLink`). Serverfunktionen wie `bookIn`,
  `bookOut`, `setRecipeTags` nehmen den Benutzernamen als Parameter.
- **Buchungsjournal:** `stock_movements` historisiert jede Bestandsänderung.
  Erfasst wird **ausschließlich in `server/stock.ts`** — dort liegen alle
  Schreibzugriffe auf `stock_entries`, dadurch ist das Journal lückenlos.
  Wer `stock_entries` künftig aus einer Route heraus schreibt, reißt genau
  dieses Loch. Jede Buchungsfunktion (`bookIn`, `bookOut`, `moveStockEntry`,
  `updateStockEntryFromForm`, `moveStockEntryFromForm`) nimmt dafür einen
  `source` (`scan` | `inventur` | `lieferung` | `artikelliste` | `charge`) —
  ohne den wäre im Journal nicht erkennbar, woher eine Buchung kam.
  Die Buchungsart `missing` (bestellt, aber nicht geliefert) schreibt
  **ausschließlich** ins Journal — Bestand entsteht dabei keiner, sonst wäre
  ein Fehlbestand nirgends nachweisbar. Rücknahmen einer gerade getätigten
  Buchung laufen über `bookOutEntry` (Charge per ID) statt über `bookOut`:
  FEFO träfe sonst irgendeine andere Charge und das Journal wiese einen
  Lagerplatz aus, an dem nie etwas passiert ist. Deshalb gibt `bookIn` die
  Chargen-ID zurück.
  `bookOut` schreibt **je verbrauchter Charge eine Zeile**, weil FEFO über
  mehrere Lagerorte laufen kann und „welcher Lagerplatz?" sonst nicht ehrlich
  zu beantworten wäre. Der Artikelname liegt als Schnappschuss in der Zeile
  und der FK steht auf `set null` (nicht `cascade` wie bei `stock_entries`),
  damit die Historie das Löschen eines Artikels überlebt.
- **Mehrsprachigkeit (en/de/nl):** Standard ist **Englisch**, `en-GB` beim
  Formatieren. Die geltende Sprache ermittelt `hooks.server.ts` einmal pro
  Anfrage (Benutzerwahl → Cookie → `Accept-Language` → Englisch) und legt sie
  in `locals.locale`; das Root-Layout reicht sie als `data.locale` weiter,
  Komponenten bilden daraus `translator(data.locale)`. Die Auswertung gehört
  **auf den Server** — im Browser (`navigator.language`) würde die Seite erst
  in der Standardsprache rendern und dann umspringen (Flackern plus
  Hydration-Abweichung). Die aktuelle Sprache darf **niemals** in einer
  Modul-Variablen liegen: Der Node-Prozess bedient alle Anfragen gleichzeitig,
  eine solche Variable vertauscht die Sprache zwischen parallelen Requests
  (fällt lokal nie auf). Server-Actions bilden ihren Übersetzer deshalb
  explizit aus `locals.locale`. `<html lang>` wird zweifach gepflegt: per
  `transformPageChunk` beim Server-Rendern **und** per `$effect` im Layout,
  weil ein Sprachwechsel ohne Neuladen sonst den alten Wert stehen ließe.
  Anwenderdaten (Artikel, Tags, Rezepte, Lagerortnamen) werden bewusst **nicht**
  übersetzt, ebenso wenig der Changelog.
- **Migrationen:** Nach Schema-Änderung `npm run db:generate`. SQLite erlaubt bei
  `ALTER TABLE ADD COLUMN` **keinen nicht-konstanten Default** (`unixepoch()`) —
  für nachgerüstete Zeitstempel-Spalten die generierte Migration von Hand auf
  `DEFAULT 0 NOT NULL` + `UPDATE … = unixepoch()` (Backfill) umstellen (siehe
  `drizzle/0002_*.sql`). Das Schema behält `default(sql\`(unixepoch())\`)`; da der
  Snapshot dem Schema entspricht, entsteht keine Drift.
- **Lagerorte** sind Stammdaten und werden unter `/lagerorte` gepflegt (nur
  Admin). Der Seed in `db/index.ts` greift **nur bei leerer Tabelle** — ein
  Abgleich über den Namen würde einen umbenannten Lagerort bei jedem Start
  unter seinem alten Namen zurückholen. Neue Lagerorte gehören deshalb in die
  App, nicht in die Seed-Liste. **Gelöscht wird nie**, sondern `active = 0`
  gesetzt: `stock_entries` und `stock_movements` verweisen auf Lagerorte, die
  Historie muss lesbar bleiben. Ein inaktiver Lagerort ist für den Anwender
  wie gelöscht — damit das lückenlos gilt, holt sich **jede** Auswahlliste
  ihre Lagerorte über `server/locations.ts` (`activeLocations`,
  `activeLocationsExcept`) und **jede** Buchung ihr Ziel über
  `activeLocation`/`bookingLocationId`; ausblenden allein genügt nicht, ein
  veraltetes Formular darf serverseitig nicht durchkommen. Stilllegen setzt
  einen leeren Lagerort voraus (sonst wäre Bestand unsichtbar, zählte aber in
  den Summen weiter) und leert den Standard-Lagerort betroffener Artikel.
  Einzige Ausnahme von der Ausblend-Regel ist der **Journal-Filter**: er
  listet die im Journal vorkommenden Lagerorte, sonst wäre die Historie eines
  stillgelegten Orts nicht mehr auffindbar. Ein Namens-Schnappschuss wie beim
  Artikel entfällt bewusst — derselbe physische Ort soll auch rückwirkend
  seinen aktuellen Namen zeigen.
- **Artikel-Neuanlage im Lieferungs-Check** verlangt einen Standard-Lagerort —
  ohne den entstünde ein Artikel, dessen Bestand dauerhaft im Fallback landet.
  Alle drei Wege (`confirmAll`, `bookOne`, `importArticle`) prüfen ihn
  serverseitig mit `activeLocation`; `confirmAll` prüft **alle** Positionen,
  bevor die erste gebucht wird (sonst bliebe die halbe Lieferung eingebucht
  zurück und ein zweiter Versuch buchte sie doppelt). Welche Position beim
  Buchen neu entsteht, entscheidet `lib/deliveryNewItems.ts` — Oberfläche und
  Server teilen sich dieses Modul bewusst.
- **Erster Admin** wird beim Start aus `ADMIN_USERNAME`/`ADMIN_PASSWORD`
  angelegt, solange kein Benutzer existiert.
- **Picnic:** Nur Warenkorb befüllen und bearbeiten, **nie automatisch
  bestellen** — der Checkout bleibt in der Picnic-App, und auch das
  **Lieferfenster wird nie gesetzt** (`setDeliverySlot` bleibt ungenutzt; DE
  belegt eins vor, `state: IMPLICIT`). Warenkorb-Schreibaktionen nur über
  `server/cartActions.ts` — jede liest den Korb danach gegen. Erststart braucht Login + SMS-2FA; der
  Auth-Key liegt in `DATA_DIR/picnic-auth-key` (übersteht Neustarts).
  Er ist ein JWT mit 180 Tagen Laufzeit. Picnic schickt zu einem älteren Key mit
  fast jeder Antwort einen neuen mit (Header `x-picnic-auth`; Warenkorb und
  Lieferungen ja, Suchseite nein, zu einem eben erst ausgestellten Key auch
  nicht), den picnic-api nur bei der Anmeldung liest. `picnic/renewingClient.ts`
  liest ihn über das öffentliche `sendRequestWithHeaders` mit — ohne
  zusätzliche Anfragen; geht die Bibliothek einmal andere Wege, schlägt der
  zugehörige Test an. `picnic/authKey.ts` entscheidet: nur bei mindestens einem
  Tag mehr Laufzeit (das ist zugleich die Schreibbremse), gleichem Konto und
  2FA-Stand, nie bei offener 2FA. Der alte Key bleibt daneben gültig (live
  geprüft, Dezember 2026). Die Datei nur über `writeAuthKey` schreiben
  (Zwischenname, dann umbenennen), und den Key nie loggen.
  Daneben liegt `DATA_DIR/picnic-device-id`, unsere eigene **Geräte-ID**
  (`picnic/deviceId.ts`, Header `x-picnic-did`): Ohne sie sendet picnic-api
  einen Standardwert, den sich alle Nutzer der Bibliothek teilen — bei
  python-picnic-api hat Picnic so eine geteilte ID im Dezember 2026 gesperrt.
  Einmal erzeugt, bleibt sie; nicht bei jedem Start neu auswürfeln. Sie muss
  **nicht** zum `pc:did` im Auth-Key passen (live geprüft, Dezember 2026:
  Warenkorb und Suchseite lesen mit altem Key und neuer ID), ein Wechsel
  erzwingt also keine neue Anmeldung.
  Grenzen der API (live geprüft): Suche findet **keine EANs**, Produktdetails
  enthalten **keine EAN/GTIN**, Rezept**bilder** sind nicht abrufbar
  (S3 403, auch mit Auth-Header und für alle Größen/Formate — November 2026
  erneut geprüft; die ID `recipes/<hash>` steht zwar an `getRecipe()`) —
  Produktbilder dagegen schon. Eigene Parser für Picnic-Seiten **defensiv**
  halten (lieber leer zurückgeben als Datenmüll importieren).
- **picnic-api ab 5.x** liefert fertige camelCase-Modelle (`Cart`, `Delivery`,
  `Product`, `Recipe`) statt Picnics Roh-JSON; die rohen Seitenabrufe der
  Dienste sind `private`, Deep-Imports (`lib/domains/…/helpers`) gibt es
  nicht mehr. Roh geht es nur noch über `app.getPage(pageId)` (gibt
  `{ format: 'fusion' | 'rsc' }` zurück — **immer das Format prüfen**, Picnic
  stellt Seiten nach und nach auf RSC um) und `sendRequest()`. Zwei Stellen
  bleiben bewusst roh: die **Lieferungsdetails** (das Modell lässt
  `delivery.decorators` weg, also die Stornos, siehe unten) und die
  **Suche**. Die liefert Picnic DE noch als
  Fusion (live geprüft, Dezember 2026) — deshalb die Format-Weiche in
  `searchProducts` mit eigenem Parser (`search.ts`). Die Bibliothek liest
  Fusion seit 5.3.1 zwar selbst, aber nur den kurzen Kachelnamen ohne Marke;
  unser Parser bleibt, damit Suchtreffer nicht anders heißen als bisher.
  Seit 5.5/5.6 liest die Bibliothek Produkt- und Angebotsseite auch als RSC
  (NL ist umgestellt, DE bei der Produktseite seit Dezember 2026), seit
  5.9–5.11 auch Rezeptliste, Favoriten und Rezeptdetails. Die **Rezeptdetails** hat Picnic DE
  im Dezember 2026 umgestellt — ohne Vorwarnung, der Import in 2.8.1 brach
  damit komplett (`UnexpectedPageFormatError`). Meldet die App „unerwartetes
  Format“, zuerst nach einer neueren picnic-api sehen.
- **Kachelnamen** (`ProductTile` aus Favoriten, Ersatzvorschlägen, Suche):
  Ein hervorgehobener Namensanfang („Bio") steht in `namePrefix`, `name` ist
  nur der Rest — Namen deshalb immer über `tileName()` aus `picnic/tiles.ts`
  bilden, sonst fehlt das „Bio" im Artikelnamen.
- **Angebote** (`server/offers.ts`): Angebotsseite plus jede Aktionsgruppe
  einzeln (`getPromotionGroup`) — live gut drei Dutzend Anfragen, über zehn
  Sekunden. Deshalb Modul-Cache mit **stale-while-revalidate** (1 h), und
  Listen streamen die Angebote nach, statt zu warten. Der Cache enthält nur
  sprachunabhängige Picnic-Daten — Anfrage- oder Sprachbezogenes gehört nie
  dort hinein. Treffer eigener Artikel landen zusätzlich in `picnic_prices`.
  **Einzelrabatte** („20% Rabatt“, „jetzt 2.22€“) nur über `originalPrice`
  deuten, nie aus dem Text: dort ist `displayPrice` schon rabattiert.
  **Mehrfachangebote** („2 für …“, „n+1 gratis“, „3 = 20% Rabatt“, „-x% auf
  2. Artikel“) haben keinen `originalPrice`; `displayPrice` ist dann der
  Normalpreis.
  Aktionsgruppen-Kacheln zeigen teils „jetzt 1.49€“ **ohne** Streichpreis —
  nicht deutbar, bewusst kein Angebot.
- **Rezeptimport** über `recipe.getRecipe()`: ohne Angabe rendert Picnic die
  zuletzt in der App gewählte Portionenzahl, deshalb mit `defaultPortions`
  nachladen. Manche Rezepte bleiben trotzdem bei ihrer Zahl (live: eines mit
  `inBasket`), `getRecipe()` wirft dann — `recipeAtDefaultPortions` nimmt in
  dem Fall den ersten Abruf. `neededText` („(0.75 EL benötigt)“) ist die
  benötigte Menge, `quantity` die Zahl der **Gebinde**. Nur `VARIATION` ist
  eine Abwandlung (z.B. vegan) und gehört nicht ins Rezept. Ein **fehlender**
  `neededText` heißt das nicht: Picnic lässt ihn bei nicht lieferbaren
  Produkten weg und bei Zutaten, die der Haushalt in der App selbst ergänzt
  hat. Aus so einem angepassten Rezept stammte die frühere, falsche Regel; sie
  kostete Hauptzutaten.
- **Produktdaten**: Herkunft steht nur in den Zusatzinformationen als
  „**Ursprungsland**“ (frische Ware); Bio nur aus dem Siegel in `labels`,
  als ganzes Wort. Der Grundpreis wird nicht gespeichert, sondern live
  angezeigt.
- **Picnic-Datenstrukturen** (alle live geprüft, sparen viel Rätselraten):
  - **Mengen stehen im `QUANTITY`-Decorator**, nie in der Länge von `items`:
    ein Produkt taucht je Zeile genau **einmal** auf. Vorkommen zählen ergibt
    also immer 1 — genau dieser Fehler steckte im ersten Warenkorb-Abgleich.
    `lineQuantity()` in `picnic/checklist.ts` macht es richtig.
  - **Warenkorb:** Seit picnic-api 5 trägt `cart.getCart()` je Zeile
    `productId` + `quantity` (aus dem Decorator gelesen, Overrides
    eingerechnet) — die frühere Auswertung von `analytics_context_data` bzw.
    der Decorators entfällt. `displayPrice`/`originalPrice` einer Zeile sind
    **Zeilen**preise. Die `replacements` einer nicht lieferbaren Zeile sind
    Platzhalter (Name „irrelevant“, Preis 0) — Namen und Preise nur über
    `cart.getReplacements(productId)`.
  - **Zwei Fenster je Lieferung:** `slot` ist das gebuchte 2-Stunden-Fenster,
    `eta2` Picnics eingegrenzte Prognose (~20 Minuten, steht schon vor der
    Tour) — die zeigt die Picnic-App. `getDeliverySummaries()` bildet daraus
    nur **ein** Fenster und nimmt zuerst den `slot`; die Prognose kommt
    deshalb aus der rohen Lieferung (`forecastWindow()` in
    `picnic/checklist.ts`). Die Fahrerposition (`getDeliveryPosition`) gibt
    es erst bei laufender Tour.
  - **Lieferungsliste enthält keine Positionen** (`getDeliverySummaries()`),
    die kommen erst per Detailabruf (bei uns roh, siehe oben). Offene Lieferungen deshalb per
    Ausschluss bestimmen (nicht `COMPLETED`/`CANCELLED`) und je Lieferung
    einzeln nachladen; auch Teilbestellungen können `CANCELLED` sein.
  - **Storno einzelner Positionen steht an der Lieferung, nicht an der
    Position:** `delivery.decorators` enthält einen `ARTICLE_DELIVERY_ISSUES`-
    Decorator (`issues[] = { article_id, quantity, reason.type, resolution.type,
    price }`, Gründe u.a. `PRODUCT_NOT_SHIPPED`, `PRODUCT_ABSENT`,
    `PRODUCT_LOW_QUALITY`). Die Bestellposition selbst sieht dagegen völlig
    unauffällig aus — voller `QUANTITY`-Decorator, voller Preis. Wer nur
    `orders[]` liest, hält eine nie gelieferte Position für erwartet (genau das
    war der Fall: Soll-Liste verlangte sie, und die Bestellseite zählte sie als
    „unterwegs", wodurch der Nachbestell-Vorschlag ausblieb). Das Feld fehlt in
    den Typen der `picnic-api` (dort steht nur ein anders geformtes
    `ARTICLE_DELIVERY_FAILURES`) — deshalb `deliveryIssues()` in
    `picnic/checklist.ts` **defensiv** halten: im Zweifel nichts melden, sonst
    verschwindet eine bestellte Position fälschlich aus der Prüfung.
  - **Unbekannte Produkt-IDs quittierte Picnic früher ohne Fehler** — es
    landete nichts im Warenkorb, die App meldete trotzdem Erfolg. Seit
    picnic-api 5.3 kommt dafür ein 404 `NOT_FOUND` (live geprüft, wird zu
    `productNotFound`); die Gegenprobe nach jedem Befüllen bleibt trotzdem
    (siehe `notInCart` und `server/cartActions.ts`). Dasselbe
    Produkt existiert im Katalog teils unter mehreren IDs.
  - **Preise und Rabatte folgen zwei gegenläufigen Regeln** (live geprüft):
    An der **ORDER_LINE** ist `line.price` der **Streichpreis** und der
    `PRICE`-Decorator (`display_price`) der tatsächlich gezahlte Preis, dazu
    ein `PROMO`-Decorator mit Beschriftung. Auf der **Katalogseite** ist es
    umgekehrt: `displayPrice` ist der **rabattierte** Preis, der Streichpreis
    steht seit picnic-api 5 als `originalPrice` an `catalog.getProduct()`
    (die Bibliothek liest ihn nur aus dem Hauptcontainer — vorher erfand ein
    Nachbarangebot „Ähnliche Produkte" sonst einen Rabatt). `originalPrice`
    ohne `promotion` kommt vor (live: Putenschnitzel 6,49 statt 8,49 €).
    Wer eine Regel auf die andere Quelle anwendet, verbucht den Rabatt als
    Aufschlag. Deshalb liegen sie in `picnic/price.ts` als **zwei getrennte
    Funktionen** (`lineSavings`, `catalogPrice`) nebeneinander.
    Weiteres: Die Fusion-Suchseite liefert **leere** `decorators` und ist für
    Rabatte unbrauchbar, und `ORDER_ARTICLE.price` ist ein Sentinel-Müllwert
    (`432199`) — der echte Preis steht an der Line. `line.price` ist zudem der
    **Zeilen**-Gesamtpreis, nicht der Stückpreis.
- **Anmeldung:** Fehlversuche zählt `login_attempts` **je eingegebenem
  Benutzernamen**, auch bei unbekannten — deshalb hat die Tabelle bewusst
  *keinen* Fremdschlüssel auf `users`: sonst wäre am Verhalten ablesbar, welche
  Namen existieren. Aus demselben Grund rechnet `authenticate` auch bei
  unbekanntem Namen einen Wegwerf-Hash durch (sonst verriete die Antwortzeit
  das Konto). Die Sperrregeln (Schwelle, Verdopplung, Deckel, Verfallsfenster)
  liegen als reines Modul in `lib/loginThrottle.ts` **mit Test**; gesperrt wird
  **nur auf Zeit**, eine dauerhafte Sperre wäre ein Weg, Familienmitglieder
  auszusperren. Die Prüfung gehört **vor** den Passwortvergleich, sonst ist sie
  nur eine Meldung und keine Bremse.
  Die Sitzung **gleitet** (30 Tage ab letzter Nutzung, Regel in
  `lib/sessionExpiry.ts` mit Test): `validateSession` schiebt den Ablauf höchstens
  einmal pro Tag vor — nicht bei jedem Request, sonst schriebe jedes Bild in
  die DB —, und `hooks.server.ts` muss das Cookie dann mitziehen, sonst verfiele
  es im Browser trotz gültiger Session. Cookies nur über `setSessionCookie`.
- **Bilder:** Der Dateityp wird in `server/images.ts` **aus dem Inhalt**
  bestimmt (Signatur der ersten Bytes), nie aus `File.type` oder einem
  `Content-Type` — beides kommt vom Absender und ist frei wählbar, das `accept`
  am Eingabefeld ist reine Oberfläche. **SVG ist bewusst nicht erlaubt**: es ist
  ein aktives Dokument und lief beim direkten Aufruf von `/api/images/…` auf der
  Origin der App. Externe Bild-URLs sind auf `openfoodfacts.org` beschränkt
  (`redirect: 'error'`, sonst führte eine Weiterleitung aus der Allowlist
  heraus) — sonst wäre der Server ein Sprungbrett ins Heimnetz.
- **Picnic-Produktbilder** laufen über `/api/picnic/image/<id>.png` — Links
  immer per `picnicImageSrc()` aus `format.ts` bauen. Die Endung ist Pflicht:
  Vor dem Server sitzt CrowdSec, dessen Szenario `http-crawl-non_statics`
  Pfade ohne Bildendung als Seitenabrufe zählt. Die Favoriten-Liste (~500
  Bilder) hat damit am 01.11.2026 die eigene IP für vier Stunden gesperrt —
  von dort sah es aus, als sei der ganze VPS tot (Ping, SSH, HTTPS weg), von
  außen lief alles. Diagnose: `sudo docker exec crowdsec cscli decisions list
  --ip <IP>`. Die Bilder selbst cacht `picnic/imageCache.ts` dauerhaft unter
  `DATA_DIR/picnic-images` (Bild-IDs sind Inhalts-Hashes) und holt höchstens
  vier gleichzeitig bei Picnic; `getImageAsDataUri` der Bibliothek bleibt
  ungenutzt.
- **CSP** steht in `vite.config.ts` unter `csp` (im `sveltekit()`-Plugin), **nicht** im Hook: nur dort
  bekommen SvelteKits Inline-Scripte ihren Nonce, ein selbst gesetzter Header
  müsste `'unsafe-inline'` erlauben und wäre wirkungslos. Die übrigen
  Schutzheader setzt `hooks.server.ts`. Neue externe Quellen (Schriften, Bilder,
  API-Aufrufe) brauchen dort einen Eintrag, sonst blockt der Browser sie
  stillschweigend. `wasm-unsafe-eval` ist für den Scanner nötig.
- **Barcode-Scanner:** `barcode-detector` (JS-Anbindung) und `zxing-wasm`
  (WASM-Datei) müssen **dieselbe Version** tragen; `zxing-wasm` ist nur deshalb
  eine direkte Abhängigkeit, weil die WASM-Datei mitgebaut statt von
  `fastly.jsdelivr.net` geladen wird. `src/lib/zxingVersion.test.ts` wacht
  darüber — ohne den Test fiele ein Auseinanderdriften erst am iPhone auf
  (Android Chrome nutzt den nativen BarcodeDetector und lädt gar kein WASM).
- **Dark Theme:** implementiert als gezielte Utility-Overrides in
  `src/routes/layout.css` unter `prefers-color-scheme: dark` (bewusst **nicht**
  die `--color-*`-Variablen global umbiegen — `text-white` auf Buttons muss
  hell bleiben). Neue Seiten in der bestehenden Farbwelt halten
  (gray/white/green/amber/red); neue Farbtöne brauchen einen Dark-Override.
  Vor jeder neuen Utility-Klasse in `layout.css` nachsehen, ob sie dort steht:
  Opazitätsvarianten sind **eigene** Klassen (`bg-green-50/50` hat einen
  Override, `bg-green-50/60` nicht), und Zwischenstufen wie `text-gray-800`
  kommen sonst nirgends vor — im Zweifel die benachbarte Stufe nehmen.
- **Mobile (iPhone 13 mini / Galaxy A34):** `viewport-fit=cover` +
  Safe-Area-Paddings im Layout; Eingabefelder unter 768px mindestens **16px**
  Schrift (sonst zoomt iOS-Safari beim Fokussieren). Foto-Uploads brauchen
  `BODY_SIZE_LIMIT` (Default 512K von adapter-node → im Image auf 15M gesetzt).
  Kopfbereiche mit Button-Gruppen: äußeren Container `flex-wrap` lassen und
  **kein `shrink-0`** auf die Gruppe — sonst ragt sie bei 375px über den Rand
  bzw. erzwingt horizontales Scrollen (ist zweimal passiert: Rezept- und
  Artikelliste).
- **Ton (`sound.ts`):** Browser erlauben Audio erst nach einer
  Nutzerinteraktion — der AudioContext wird deshalb beim Öffnen des Scanners
  und beim ersten Tap freigeschaltet. Auf dem iPhone kann der Stummschalter
  den Ton trotzdem unterdrücken; dagegen setzt das Modul
  `navigator.audioSession.type = 'playback'` (nur Safari ≥ 16.4,
  feature-detected). `navigator.vibrate` ignoriert iOS komplett — Ton und
  Vibration ergänzen sich also, ersetzen einander nicht.
- **Android-Installierbarkeit:** `static/service-worker.js` (Passthrough, kein
  Caching) ist **Pflicht**, nicht optional — ohne registrierten Service Worker
  erkennt Chrome die Seite nicht als vollwertige PWA (WebAPK) und installiert
  stattdessen einen alten Fallback-Wrapper. Symptome davon: „für ein älteres
  Android erstellt"-Warnung beim Hinzufügen zum Startbildschirm **und**
  Kamera-Zugriff (Scanner) scheitert ohne Berechtigungsabfrage, auch nicht
  manuell in den Android-Einstellungen nachrüstbar. Icons fürs Manifest als
  PNG (192/512, `purpose: "any maskable"`) bereithalten — SVG-only wird von
  manchen Android-WebAPK-Mintern nicht zuverlässig akzeptiert.
- **Env:** Passwörter mit `#`/`$` in `.env` und `docker-compose*.yml` **quoten**
  (unquotiertes `#` wird als Kommentar abgeschnitten). Die App liest die `.env`
  im Projektstamm. Erster Admin via `ADMIN_USERNAME`/`ADMIN_PASSWORD`.
  Seit SvelteKit 3 wird jede Variable in `src/env.ts` (`defineEnvVars`)
  deklariert und aus `$app/env/private` importiert — eine neue Variable
  fehlt sonst schlicht. Alle sind bewusst optional (`undefined` statt `''`),
  weil der Code per `??` auf Standardwerte zurückfällt.
- **`ORIGIN` und `server.js`:** adapter-node 6 kennt `ORIGIN` nicht mehr und
  will die Adresse beim Build (`paths.origin`) — beim fertigen Image steht sie
  aber erst zur Laufzeit fest. Der Container startet deshalb über `server.js`,
  das `ORIGIN` per eigener Header an adapter-node weiterreicht. Ohne das nähme
  adapter-node immer `https` an, und über `http://localhost:3000` scheiterte
  jedes Formular am CSRF-Abgleich (403). `node build` lokal ohne `ORIGIN`
  funktioniert weiterhin.
- **Imports:** `$lib` gibt es seit SvelteKit 3 nicht mehr; stattdessen
  `#lib/…` (Subpath-Import aus `package.json`) **mit Dateiendung** —
  `#lib/format.js` (auch für `.ts`), `#lib/i18n/index.js` für Ordner,
  Komponenten als `#lib/components/X.svelte`.
- **`overrides` in `package.json`:** Der Eintrag für `@esbuild-kit/core-utils`
  hebt dessen uraltes esbuild 0.18 auf ≥ 0.25 an (GHSA-67mh-4wv8-2f99, betrifft
  nur `esbuild serve`). Die Kette kommt über `drizzle-kit` →
  `@esbuild-kit/esm-loader` (deprecated, in `tsx` aufgegangen) und lässt sich
  nicht durch ein Upgrade auflösen. Der Override ist bewusst **eng gefasst** —
  ein globaler `"esbuild"`-Eintrag würde Vites eigenes, längst gepatchtes
  esbuild mit **herunter**ziehen. Betroffen ist nur das Laden von
  `drizzle.config.ts`, Verifikation deshalb per `npm run db:generate`.
  Fällt der `@esbuild-kit`-Zweig aus dem Baum, kann der Override weg.
- **Nicht committen:** `local.db*`, `/data`, `/images`, `picnic-auth-key*`,
  `picnic-device-id`, `.env` (alle gitignored). Testdaten in der lokalen DB nach
  Verifikation wieder aufräumen.
- **Versionierung & Changelog:** Die App folgt
  [Semantic Versioning](https://semver.org/lang/de/); die Version steht in
  `package.json` und wird auf der Konto-Seite angezeigt. **Jede nennenswerte
  Änderung gehört in `CHANGELOG.md`** (Format:
  [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), deutsche
  Kategorien „Hinzugefügt/Geändert/Behoben/…"): laufende Arbeit unter
  `## [Unveröffentlicht]`, beim Release daraus ein Versionsabschnitt mit Datum
  und `package.json` mitziehen. Der Eintrag gehört **in denselben Commit wie
  die Änderung** und ist ohne gesonderte Aufforderung zu pflegen (so vom
  Nutzer festgelegt) — reine Aufräumarbeiten ohne spürbare Wirkung bleiben
  außen vor. Die Datei wird per `?raw` ins Bundle gezogen
  und auf der Konto-Seite gerendert — das Docker-Image enthält nur `build/`,
  ein Lesen vom Dateisystem zur Laufzeit würde also fehlschlagen. Geparst wird
  mit `src/lib/changelog.ts` (bewusst eigener Mini-Parser, damit kein HTML aus
  der Datei in die Seite gelangt).
- **Doku wandert mit der Funktion:** Zu **jeder** Funktionsänderung oder
  -erweiterung gehören ohne gesonderte Aufforderung (so vom Nutzer festgelegt)
  drei Stellen — `CHANGELOG.md`, die **drei READMEs** (`README.md` englisch als
  Standard, `README.de.md`, `README.nl.md` — inhaltsgleich halten!) und das
  **Wiki**, sofern die Änderung für Anwender sichtbar ist. Reine
  Aufräumarbeiten ohne spürbare Wirkung bleiben überall außen vor. Das Wiki
  liegt in einem **eigenen Repository** (`Proviant.wiki.git`, klonen und
  pushen wie ein normales Repo) und ist **englisch**; es hat damit eine
  getrennte Historie und wandert nicht automatisch im selben Commit mit —
  genau deshalb steht es hier: es ist die Stelle, die beim Weiterbauen am
  leichtesten vergessen wird. Seitenstruktur: Home, Getting-started,
  Stock, Scanning, Stocktake, Items, Recipes, Meal-plan, Ordering,
  Delivery-check, Journal, Storage-locations, Users, Account, FAQ, dazu
  `_Sidebar.md` für die Navigation — eine neue Seite gehört auch dort hinein.
- **Deployment:** Das Multi-Arch-Image nach GHCR baut **allein der Push eines
  Version-Tags** (`v*`) — ein Push auf `main` löst **keinen** Release mehr aus,
  dort läuft nur `ci.yml`. Ein Release ist damit ein bewusster Schritt:
  `npm version X.Y.Z --no-git-tag-version` (zieht `package-lock.json` mit) und
  `CHANGELOG.md` auf die Version ziehen — dabei bleibt ein leerer
  `## [Unveröffentlicht]`-Kopf stehen und die Vergleichs-Links am Dateiende
  werden nachgezogen —, committen, pushen,
  dann `git tag v2.2.0 && git push origin v2.2.0`. Wer nach einem Merge auf den
  Server schaut und den Fix vermisst, hat meist schlicht **nicht getaggt** —
  das ist die neue Standard-Ursache für „läuft mein Fix schon?" (vorher: der
  noch laufende Build). `:latest` entsteht per `flavor: latest=auto` am
  Version-Tag, `docker-compose.prod.yml` zieht genau das; ein manueller
  `workflow_dispatch` bekommt nur ein `sha-…`-Tag und fasst `:latest` nicht an.
  Der Workflow reicht `GIT_SHA`/`BUILD_TIME` als Build-Args ins Image; die
  Konto-Seite zeigt beides unter **Version** an — bei Zweifeln über den
  laufenden Stand zuerst dort nachsehen. Ein einzelner Build dauert 3–6 Minuten;
  **parallele Runs blieben hängen** (gemeinsamer `type=gha`-Cache, überlappende
  GHCR-Tags) — einmal bis ins 6-Stunden-Timeout. Der Workflow serialisiert sich
  deshalb weiterhin per `concurrency`-Gruppe. **Denselben Hänger löst auch ein
  abgebrochener Lauf aus:** Wird ein Build mitten im Buildx-Schritt gecancelt,
  bleibt im `type=gha`-Cache eine unfertige Reservierung zurück, auf die der
  nächste Build blockiert — Symptom ist ein Lauf, der bei „Image bauen und
  pushen" stehenbleibt, statt nach 3–6 Minuten fertig zu sein. `gh cache list`
  hilft dabei **nicht**: dort stehen nur abgeschlossene Einträge, die Reservierung
  ist unsichtbar, und die vorhandenen Blobs sehen gesund aus. Erkennen lässt es
  sich nur durch Ausschluss — ein einfacher `gh run rerun` hängt erneut an
  derselben Stelle. Hilft: alle `buildkit-*`- und `index-buildkit-*`-Einträge
  löschen, dann neu starten; der Build läuft dann kalt, aber durch. Deshalb
  einen Buildx-Lauf **nicht mittendrin abbrechen** — ein versehentlich
  angestoßener `workflow_dispatch` richtet weniger Schaden an, wenn man ihn
  durchlaufen lässt (er fasst `:latest` ohnehin nicht an), als wenn man ihn
  killt. Passiert es doch, vor dem nächsten Version-Tag den Cache räumen.
  Der Tag legt seit 2.3.1 auch das **GitHub-Release** an (Notizen aus dem
  Changelog-Abschnitt der Version, per `gh` im Workflow); vorher wurde die
  Releases-Seite von Hand gepflegt und blieb bei 2.2.0 und 2.3.0 leer.
- **Logging:** Per `error()` geworfene Fehler gelten als „erwartet" und
  gingen ohne eigenes Logging spurlos raus (deshalb blieb ein 500er im Betrieb
  einmal unauffindbar). `hooks.server.ts` protokolliert deshalb **am
  Statuscode**: jede Antwort ab 500 landet mit Methode, Pfad, Benutzer und
  Dauer im Log. `handleError` bekommt seit SvelteKit 3 zwar **alle** Fehler
  (auch 404er), protokolliert aber nur `kind === 'unknown'` — dort ergänzt es
  Stacktrace und eine Fehler-ID, die auch auf der Fehlerseite steht; sonst
  stünde jeder Fehler doppelt im Log. Neue Log-Ausgaben über `logInfo`/`logWarn`/`logError`
  aus `server/log.ts`, nicht per nacktem `console.*` — sonst fehlt der
  Zeitstempel, und im Container-Log ist nichts mehr zuzuordnen.
- **Formulare:** `use:enhance` macht standardmäßig ein `form.reset()` nach
  erfolgreichem Absenden. Svelte setzt `value`/`checked` nur als DOM-Property
  (ohne HTML-Attribut), Felder fallen dadurch auf **leer** zurück. Überall,
  wo ein Formular Daten trägt, die das Absenden überleben müssen (Mengen,
  versteckte Felder), deshalb `use:enhance={keepValues}` aus `#lib/forms.js`
  verwenden. Fällt beim Testen leicht durchs Raster: nach direktem
  Seitenaufruf liefert SSR echte `value`-Attribute, der Fehler zeigt sich nur
  nach App-interner Navigation.
- **„Beim testen gefundene Bugs.md":** Kommunikationskanal des Nutzers — dort
  landen beim Testen gefundene Bugs und Feature-Wünsche. Beim Abarbeiten den
  Eintrag durchstreichen und mit **✅ Behoben/Umgesetzt** samt kurzer Erklärung
  versehen, nicht löschen. Die Datei ist **gitignored** und bleibt lokal (sie
  enthält persönliche Notizen und gehört nicht ins öffentliche Repo) — sie
  fehlt also in einem frischen Klon, das ist kein Fehler.
