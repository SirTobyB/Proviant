[English](README.md) · **Deutsch** · [Nederlands](README.nl.md)

# Proviant

Selbstgehostete Webapp zur Lebensmittelverwaltung der Familie: Lagerverwaltung
für Vorrat in Keller und Küche, Bestellvorschläge und Lieferungs-Check über den
Picnic-Lieferdienst sowie Verwaltung der Familienrezepte. Smartphone-optimiert
(PWA, hell & dunkel je nach Systemeinstellung), mit Desktop-Ansicht.

> **Für wen ist das?** Für Haushalte, die ihren Vorrat selbst verwalten wollen,
> ohne ihn einem fremden Dienst anzuvertrauen — alles läuft auf dem eigenen
> Server, die Daten liegen in einer SQLite-Datei. Die Picnic-Funktionen setzen
> ein Konto beim Lieferdienst [Picnic](https://picnic.app) voraus (Deutschland,
> Niederlande, Frankreich); ohne Picnic-Konto funktioniert alles andere — Lager,
> Inventur, Artikelstamm, Rezepte, Wochenplan, Journal — unverändert. Die
> Anbindung nutzt die inoffizielle Bibliothek
> [picnic-api](https://github.com/MRVDH/picnic-api); Picnic bietet keine
> offizielle Schnittstelle an, Änderungen dort können die Funktion jederzeit
> brechen. Bestellt wird bewusst nie automatisch.

📖 **[Benutzerhandbuch im Wiki](https://github.com/SirTobyB/Proviant/wiki)**
(englisch) — Installation, täglicher Umgang, Rezepte und Wochenplan, die
Picnic-Funktionen und eine FAQ zur Fehlersuche.

## Screenshots

<table>
  <tr>
    <td width="25%"><img src="doc/screenshots/lager_v1.2.0.png" alt="Lagerübersicht im Dark Theme" width="100%"></td>
    <td width="25%"><img src="doc/screenshots/lager_hell_v1.2.0.png" alt="Dieselbe Ansicht im hellen Theme" width="100%"></td>
    <td width="25%"><img src="doc/screenshots/rezepte_v1.2.0.png" alt="Rezeptliste mit Kochbarkeits-Markierung" width="100%"></td>
    <td width="25%"><img src="doc/screenshots/bestellen_picnic_v1.2.0.png" alt="Bestellvorschläge für den Picnic-Warenkorb" width="100%"></td>
  </tr>
  <tr>
    <td>Lager mit MHD-Warnung</td>
    <td>Helles Theme</td>
    <td>Rezepte, „kochbar" markiert</td>
    <td>Bestellvorschläge</td>
  </tr>
</table>

## Funktionen

- **Oberfläche auf Englisch, Deutsch oder Niederländisch** — je Benutzer auf
  der Konto-Seite gewählt und auf allen Geräten wirksam. Voreingestellt ist
  „Systemsprache": die App folgt der Einstellung des Browsers, sonst gilt
  Englisch. Datum, Wochentage, Zahlen, Preise und Ein-/Mehrzahl folgen der
  Sprache mit. Die eigenen Daten — Artikel, Tags, Rezepte und Lagerortnamen —
  bleiben genau so, wie sie eingegeben wurden.
- **Anmeldung & Benutzer** — Login mit Benutzername + Passwort (scrypt-Hashing),
  Rollen Benutzer/Admin. Wer die App benutzt, bleibt angemeldet; erst nach
  30 Tagen ohne Nutzung ist eine neue Anmeldung fällig. Nur Admins verwalten Benutzer; jeder kann sein eigenes
  Passwort ändern. Alle Datensätze tragen anlegenden/ändernden Benutzer und
  Zeitstempel (Audit). Die Konto-Seite zeigt unter **Version** die
  App-Version, Build-Zeitpunkt und Commit der laufenden Instanz — praktisch,
  um zu prüfen, ob der Server wirklich den erwarteten Stand fährt — und
  darunter den **Changelog** der Versionen.
- **Lagerverwaltung** — Bestände in frei pflegbaren Lagerorten (ab Werk
  Küchenschrank, Kühlschrank, Gefrierschrank, Vorratsregal, Getränkekeller),
  geführt als Chargen mit eigenem MHD. Ein-/Ausbuchen per Barcode-Scan (FEFO
  beim Ausbuchen), MHD-Ampel und „Läuft bald ab"-Ansicht. Schnelle
  +/−-Korrektur mit frei wählbarer Menge direkt in der Artikelliste, in der
  Lagerort-Ansicht je Charge mit einem Klick (0 löscht die Charge); Chargen
  lassen sich bearbeiten und zwischen Lagerorten umlagern.
- **Nächste Lieferung auf der Startseite** — die nächste offene
  Picnic-Lieferung mit Tag und demselben eingegrenzten Zeitfenster wie in der
  Picnic-App (sonst dem gebuchten Fenster), um den Tag zu planen. Am
  Liefertag tritt, sobald der Fahrer unterwegs ist, die genaue
  voraussichtliche Ankunft an ihre Stelle und aktualisiert sich alle zwei
  Minuten, solange die Seite offen ist.
- **Lagerorte** (Admin) — anlegen, umbenennen und in der Reihenfolge
  verschieben. Gelöscht wird nie, sondern **stillgelegt**: ein stillgelegter
  Lagerort erscheint nirgends mehr zur Auswahl, seine Bestandshistorie und die
  Journalzeilen bleiben aber lesbar. Stilllegen setzt voraus, dass der Lagerort
  leer ist; der Standard-Lagerort betroffener Artikel wird dabei entfernt.
- **Buchungsjournal** — jede Bestandsveränderung wird festgehalten: Zeitpunkt,
  Benutzer, Artikel, Menge und Lagerort, dazu die Herkunft der Buchung
  (Scanner, Inventur, Lieferung, Artikelliste, Charge). Zu- und Abgänge,
  Umlagerungen (mit Von-/Nach-Lagerort), Chargen-Korrekturen inklusive
  MHD-Änderungen und bestellte, aber **nicht gelieferte** Gebinde (ohne
  Bestandswirkung festgehalten); ein Abgang über mehrere Chargen erscheint je Charge mit
  ihrem Lagerort. Filterbar nach Artikel, Lagerort, Benutzer und Buchungsart.
  Gelöschte Artikel bleiben mit ihrem Namen lesbar.
- **Inventur** — kompakte Übersicht aller vorhandenen Bestände mit
  Lagerort-Aufschlüsselung. Gezählten Gesamtbestand eintragen, die Differenz
  wird automatisch gebucht (Mehrbestand in den Standard-Lagerort, Minderbestand
  FEFO ausgebucht). Filterbar nach Suche und Artikel-Tags.
- **Artikelstamm** — Name, Bild, Gebindegröße mit Maßeinheit, EAN, optionale
  Picnic-Artikel-ID (Suche oder Direkteingabe), Mindestbestand,
  Standard-Lagerort und frei vergebbare Tags (mit Filter in Artikelliste und
  Inventur; die Artikelliste zeigt auf Wunsch nur Artikel *ohne
  Standard-Lagerort* oder *im Angebot*). Marke, Herkunft und Bio übernimmt
  Proviant von Picnic (von Hand änderbar); die Artikelseite zeigt dazu Picnics
  Grundpreis und Nährwerttabelle, und ein „🛒 +1“-Knopf legt den Artikel in
  den Picnic-Warenkorb. Neuanlage per Barcode-Scan, Vorbefüllung über Open Food Facts und
  Picnic-Produktsuche. Die Artikelseite zeigt alle Chargen des Artikels über
  alle Lagerorte, direkt bearbeit- und umlagerbar. **Import aus Bestellungen:**
  übernimmt Produkte aus den letzten Picnic-Lieferungen — oder aus den
  **Picnic-Favoriten**, nach Gang gruppiert — samt Bild, Gebindegröße,
  Produktdaten und Verknüpfung (einzeln beim Auspacken oder gesammelt unter
  *Artikel → Picnic-Import*, nacheinander mit kurzer Pause und
  Fortschrittsanzeige, damit Picnic nicht überflutet wird; EAN liefert Picnic
  nicht).
- **Bestellvorschläge** — Artikel unter Mindestbestand landen auf der
  Vorschlagsliste und wandern nach Bestätigung in den Picnic-Warenkorb
  ([picnic-api](https://github.com/MRVDH/picnic-api), inoffiziell). Bestellt
  wird bewusst nie automatisch — der Checkout bleibt in der Picnic-App.
  Abgeglichen wird mit dem **Warenkorb und noch nicht gelieferten
  Bestellungen**, jeweils mengengenau: Was schon vorgemerkt oder unterwegs
  ist, wird nur noch als Fehlmenge vorgeschlagen (oder gar nicht mehr). Von
  Picnic stornierte Positionen gelten dabei nicht als unterwegs und werden
  wieder vorgeschlagen, statt bis zur nächsten Lieferung unsichtbar zu bleiben.
  Alle Vorschläge lassen sich mit einem Klick an- und abwählen. Würde genau
  eine Packung mehr eine günstigere Preisstaffel oder ein Mehrfachangebot
  erreichen, sagt der Vorschlag das („1 mehr kostet nur 1,99 € extra“) und
  bietet an, die Menge zu erhöhen — von selbst ändert sie sich nie.
- **Picnic-Warenkorb** — die Bestellseite zeigt den aktuellen Warenkorb: Mengen
  ändern, Produkte entfernen und Produkte, die Picnic nicht liefern kann,
  gegen einen von Picnics Ersatzvorschlägen tauschen. Dazu das gewählte
  Lieferfenster, der Abstand zum Mindestbestellwert und wann die nächste
  Lieferung kommt (siehe unten). Jede Änderung
  wird bei Picnic nachgeprüft und gemeldet, falls sie nicht angekommen ist;
  das Lieferfenster wird nur in der Picnic-App geändert.
- **Preise und Rabatte** — Bestellvorschläge, Rezepte, Rezeptliste, Wochenplan
  und Lieferungs-Check zeigen, was etwas kostet, auf Basis gecachter
  Picnic-Preise (ein HTTP-Aufruf je Produkt — Picnic bietet keinen
  Sammelabruf an, ein Preis kann deshalb bis zu einen Tag alt sein und fehlt,
  bis er zum ersten Mal abgerufen wurde). Bestellseite und Rezeptdetail
  frischen veraltete Preise automatisch auf, ein „Preise aktualisieren"-Knopf
  auf der Bestellseite erzwingt einen vollständigen Refresh; Rezeptliste und
  Wochenplan lesen nur aus dem Cache und nennen dafür das Datum des ältesten
  gezeigten Preises. Laufende Picnic-Angebote werden mit der
  erzielten Ersparnis in Euro angezeigt, je Artikel, je Portion und in
  Summe. Mehrfachangebote („2 für 4.99€“, „2+1 gratis“, „3 = 20%
  Rabatt“, „-50% auf 2. Artikel“) erscheinen als Stückpreis mit Streichpreis und
  zählen nur für volle Bündel. Die Seite **Angebote** listet alle eigenen Artikel, die gerade
  im Angebot sind, Artikel unter Mindestbestand zuerst; fehlt zu einer Zutat der verknüpfte Artikel oder ein gecachter
  Preis, erscheint die Summe als Untergrenze („ab …") statt stillschweigend
  als Null, und die ungepreisten Zutaten werden namentlich genannt.
- **Lieferungs-Check** — Beim Auspacken einer Picnic-Lieferung: Positionen per
  Barcode scannen (matcht über die Picnic-ID) und direkt in den Ziel-Lagerort
  einbuchen, per +-Taste einzeln bestätigen oder nach Sichtprüfung alle
  offenen Positionen auf einmal. Die −-Taste nimmt die letzte Buchung zurück
  und bucht sie wieder aus — genau von der Charge, aus der sie kam, damit im
  Journal der richtige Lagerort steht. Noch unbekannte Produkte werden dabei
  automatisch als Artikel angelegt (samt Bild und Gebindegröße) — allerdings
  erst, wenn für jeden ein Standard-Lagerort gewählt ist: Danach fragt der Check,
  bevor irgendetwas gebucht wird, damit neuer Bestand nicht versehentlich
  irgendwo landet. Von Picnic
  **stornierte** Positionen (nicht vorrätig, Qualität, nicht verladen) zählen
  nicht mehr zum Soll und stehen mit Grund als *nicht geliefert* in der Liste.
  Fehlt am Ende etwas, lässt sich die Prüfung bewusst abschließen: Die
  fehlenden Gebinde werden aufgelistet und als *nicht geliefert* ins Journal
  geschrieben — Bestand entsteht dafür keiner. Zeigt Produktbilder aus Picnic.
- **Rezepte** — warme Mahlzeiten und Kuchen, Zutaten verknüpft mit dem
  Artikelstamm oder als Freitext, freie Tags. Eine Zutat kann mehrere
  Alternativartikel akzeptieren (z.B. verschiedene Eier-Sorten) — der Bestand
  aller Alternativen wird zusammengezählt. Kochbarkeits-Check gegen den
  Bestand („Was kann ich heute kochen?"), Portionsskalierung und „Fehlende
  Zutaten in den Picnic-Warenkorb" (aufgerundet auf Gebindegrößen). Zufälliger
  Rezeptvorschlag mit 2-Wochen-Sperre für kürzlich Gekochtes, optional nach
  Tags. **Import aus Picnic:** übernimmt Picnic-Rezepte — von der
  Rezeptseite, aus den gespeicherten oder den eigenen Rezepten — mit
  Portionen, Zutatenmengen und Schritten (*Rezepte → Picnic-Import*). Die
  Mengen passen zu den importierten Portionen — den Standardportionen des
  Rezepts, sofern Picnic sie herausgibt; nennt Picnic zu einer Zutat keine
  Menge (etwa bei gerade nicht lieferbaren Produkten), kommt sie ohne Menge
  mit. Zutaten, deren Picnic-Produkt schon als Artikel geführt wird, sind
  gleich verknüpft, und Vorratszutaten (Salz, Öl …) nennt der
  Zubereitungstext. **Alle importieren** holt jedes noch fehlende Rezept einer
  Liste nacheinander mit kurzer Pause, damit Picnic nicht überflutet wird — mit
  Fortschritt und Abbrechen-Knopf. Rezeptfotos stellt Picnic nicht zur
  Verfügung.
- **Wochenplan** — Gerichte für die nächsten 7 Tage planen: Tage auswählen und
  Vorschläge würfeln (ohne Rezept-Wiederholung in der Woche), Tage manuell
  belegen, Portionen anpassen — und die fehlenden Zutaten **aller** geplanten
  Tage in einem Rutsch in den Picnic-Warenkorb legen. Der gemeinsame Vorrat
  wird dabei über die ganze Woche verrechnet (kein Doppelzählen, keine
  unnötigen Mehrfachbestellungen desselben Artikels).

## Versionierung

Die App folgt [Semantic Versioning](https://semver.org/lang/de/). Änderungen
werden in [CHANGELOG.md](CHANGELOG.md) nach dem Muster von
[Keep a Changelog](https://keepachangelog.com/de/1.1.0/) gepflegt; derselbe
Inhalt erscheint in der App auf der Konto-Seite.

## Stack

SvelteKit (adapter-node) · TypeScript · SQLite (better-sqlite3 + Drizzle ORM) ·
Tailwind CSS · PWA · Docker (amd64 + arm64)

Optimiert für schmale Smartphones (iPhone 13 mini, Galaxy A34): Safe-Areas
für Notch/Home-Indicator, 16px-Eingabefelder gegen den iOS-Auto-Zoom,
Homescreen-Icon für iOS und Android. Das Dark Theme folgt automatisch der
Systemeinstellung des Geräts. Ein erkannter Barcode quittiert mit kurzem
Signalton (per Web Audio erzeugt) und Vibration — Letztere ignoriert iOS,
deshalb der Ton. Steht das iPhone auf lautlos, kann iOS auch den Ton
unterdrücken.

## Entwicklung

Voraussetzung: **Node.js ≥ 26**.

```sh
cp .env.example .env      # Werte anpassen (siehe unten)
npm install
npm run dev
```

Die SQLite-Datenbank (`local.db`) wird beim ersten Start automatisch angelegt
und migriert. Fehlt ein Benutzer, wird aus `ADMIN_USERNAME`/`ADMIN_PASSWORD` ein
Admin angelegt — ohne diese Variablen kommt man nicht in die App.

Nützliche Skripte:

| Befehl               | Zweck                                               |
| -------------------- | --------------------------------------------------- |
| `npm run dev`        | Dev-Server (Port 5173)                              |
| `npm run build`      | Produktions-Build (adapter-node)                    |
| `npm run check`      | Typecheck (`svelte-check`)                          |
| `npm test`           | Tests der Logik-Module (Vitest)                     |
| `npm run db:generate`| Migration aus dem Schema erzeugen (nach Schema-Änderung) |

## Betrieb mit Docker

```sh
cp .env.example .env                              # Zugangsdaten und ersten Admin eintragen
docker compose up -d                              # lokal bauen
# oder produktiv das fertige GHCR-Image:
docker compose -f docker-compose.prod.yml up -d
```

Beide Compose-Dateien lesen Picnic- und Admin-Zugangsdaten aus der `.env` (in
Portainer: „Environment variables“), statt Beispielwerte zu enthalten — so
läuft niemand mit einem bekannten Standardpasswort.

Die App läuft auf Port 3000; alle persistenten Daten (Datenbank, Bilder,
Picnic-Auth-Key) liegen im Volume `./data`. Migrationen und der Lagerort-/Admin-
Seed laufen beim Containerstart automatisch.

Ins Container-Log (z.B. in Portainer sichtbar) schreibt die App beim Start eine
Zeile mit Commit und Build-Zeitpunkt — ein unbemerkter Neustart fällt dadurch
sofort auf. Jede Fehlerantwort ab Status 500 wird mit Zeitstempel, Pfad,
Benutzer und Dauer protokolliert; bei unerwarteten Ausnahmen zusätzlich mit
Stacktrace und einer kurzen Fehler-ID, die auch auf der Fehlerseite erscheint.
Bleibt das Log bei einem Fehler still, lag es nicht an der App. Images werden
per GitHub Actions für amd64 und arm64 nach GHCR veröffentlicht:
`ghcr.io/sirtobyb/proviant:latest`. Ein Release ist ein **Versions-Tag**, kein
Merge: Der Push eines `v*`-Tags baut das Image und setzt `:latest` neu, ein Push
auf `main` lässt nur die Prüfungen laufen. `docker compose pull` holt damit die
neueste veröffentlichte Version, nicht den aktuellen Stand des Branches.
`docker-compose.prod.yml` enthält Traefik-Labels (externes Netzwerk `proxy`,
websecure, Certresolver `tls_resolver`).

### Erste Picnic-Verbindung

Beim ersten Öffnen von **Bestellen** einmal mit Picnic verbinden (Login + SMS-2FA).
Der Auth-Key wird im Volume abgelegt und übersteht Neustarts; danach fällt 2FA
nur noch selten an. Ohne Verbindung funktionieren Bestellvorschläge, Lieferungs-
Check und Rezept-Warenkorb nicht.

### Umgebungsvariablen

| Variable          | Beschreibung                                            | Default (Container)           |
| ----------------- | ------------------------------------------------------- | ----------------------------- |
| `DATABASE_URL`    | Pfad zur SQLite-Datei                                   | `/data/lebensmittelkumpel.db` |
| `DATA_DIR`        | Verzeichnis für Bilder, Picnic-Bildcache und Auth-Key  | `/data`                       |
| `ORIGIN`          | Öffentliche URL der App (CSRF-Schutz von adapter-node) | —                             |
| `ADMIN_USERNAME`  | Erster Admin (nur beim Erststart ohne Benutzer)        | —                             |
| `ADMIN_PASSWORD`  | Passwort des ersten Admins (mindestens 12 Zeichen, sonst wird kein Admin angelegt) | — |
| `ADMIN_EMAIL`     | E-Mail des ersten Admins (optional)                    | —                             |
| `PICNIC_USERNAME` | Picnic-Zugangsdaten für Warenkorb, Lieferungen, Suche  | —                             |
| `PICNIC_PASSWORD` |                                                        | —                             |
| `BODY_SIZE_LIMIT` | Max. Request-Größe (Foto-Uploads!)                     | `15M`                         |
| `GIT_SHA` · `BUILD_TIME` | Werden beim CI-Build als Build-Args ins Image gesetzt und auf der Konto-Seite unter **Version** angezeigt — so lässt sich prüfen, ob der Server den erwarteten Stand fährt. Lokal ungesetzt → „lokaler Build". | — |

> **Passwörter mit Sonderzeichen** (`#`, `$` …) in der `.env` immer in
> einfache Anführungszeichen setzen, damit auch `$` nicht ersetzt wird — ein
> unquotiertes `#` wird sonst als Kommentar abgeschnitten. Alle Passwörter der
> App brauchen mindestens 12 Zeichen.

## Mitmachen

Fehlerberichte und Verbesserungsvorschläge gerne als
[Issue](https://github.com/SirTobyB/Proviant/issues). Vor einem Pull
Request bitte `npm run check`, `npm test` und `npm run build` laufen lassen.
Kommentare und Commit-Nachrichten sind deutsch; die Konventionen des Projekts
stehen in [CLAUDE.md](CLAUDE.md).

## Lizenz

[MIT](LICENSE) — Nutzung, Änderung und Weitergabe frei, ohne Gewährleistung.
Die verwendeten Icons stammen von [Heroicons](https://heroicons.com) (MIT).
