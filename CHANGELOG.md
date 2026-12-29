# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei
dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unveröffentlicht]

## [2.9.0] - 2026-12-29

### Hinzugefügt

- Proviant versteht die Picnic-Angebotsform „3 = 20% Rabatt“ (ab drei Stück
  20 % günstiger). Solche Artikel fehlten bisher unter „Angebote“; jetzt
  erscheinen sie wie andere Mehrfachangebote mit Stückpreis und Mindestmenge
  und zählen in Bestellvorschlägen und Rezeptkosten für volle Bündel mit.

## [2.8.2] - 2026-12-29

### Behoben

- Die Verbindung zu Picnic läuft nicht mehr nach rund 180 Tagen ab. Picnic
  verlängert die Anmeldung laufend, Proviant hat das bisher ignoriert — nach
  einem halben Jahr wäre eine neue Anmeldung mit SMS-Code fällig gewesen. Jetzt
  übernimmt Proviant die Verlängerung von selbst, höchstens einmal am Tag. Nur
  wer Picnic in Proviant ein halbes Jahr lang gar nicht nutzt, muss sich neu
  anmelden.
- Der Import von Picnic-Rezepten funktioniert wieder. Picnic DE liefert die
  Rezeptseiten inzwischen in einem neuen Format (RSC), das die bisherige
  picnic-api nicht lesen konnte — jeder Import endete mit „Picnic hat die Seite
  in einem unerwarteten Format geliefert“.
- Beim Rezeptimport fehlen keine Hauptzutaten mehr, zu denen Picnic keine Menge
  nennt. Das trifft vor allem gerade nicht lieferbare Produkte: Die Flädlesuppe
  wäre sonst ohne Flädle angekommen. Solche Zutaten kommen jetzt ohne Menge mit.
- Rezepte, die Picnic nur mit einer festen Portionenzahl herausgibt (etwa weil
  sie dort schon im Korb liegen), lassen sich importieren — mit genau diesen
  Portionen und den dazu passenden Mengen, statt mit einer Fehlermeldung.
- In der Rezeptliste des Picnic-Imports stand bei manchen Rezepten das Etikett
  der Kachel als Name („Vorteilsrezept“ statt „Zucchini-Parmesan-Frittata“).

### Geändert

- picnic-api auf 5.13.0 angehoben. Die Bibliothek meldet sich bei Picnic damit
  als aktuelle App-Version (1.255.0) und liest neben den Rezepten auch die
  Rezeptliste und die Favoriten im neuen Seitenformat. Beide liefert Picnic DE
  noch im alten; stellt Picnic um, laufen sie ohne Änderung weiter.
- Der Barcode-Scanner nutzt auf dem iPhone die neue Fassung von ZXing
  (`zxing-wasm` 3.1.9) mit Sicherheits- und Erkennungskorrekturen, unter
  anderem für QR-Codes; Android nutzt weiterhin den eingebauten Scanner des
  Browsers.
- Proviant meldet sich bei Picnic jetzt mit einer eigenen Geräte-ID statt mit
  der, die sich alle Nutzer der picnic-api teilen. Sperrt Picnic diese
  gemeinsame ID, ist Proviant davon nicht betroffen. Die ID entsteht beim
  ersten Start von selbst und liegt als `picnic-device-id` neben dem Auth-Key
  im Datenordner; eine neue Anmeldung bei Picnic ist nicht nötig.

## [2.8.1] - 2026-12-07

### Geändert

- Das Container-Log nennt jetzt den Grund, wenn die Bestellseite den
  Picnic-Warenkorb oder die offenen Bestellungen nicht lesen kann — vorher
  stand dort nichts, die Seite meldete nur „konnte nicht gelesen werden“.
  Ebenso protokolliert werden fehlgeschlagene Preisabrufe (etwa nach
  „Preise aktualisieren“) und ausgefallene Angebotsgruppen, jeweils als eine
  Zeile mit der Fehlerart (z. B. `rateLimited`, wenn Picnic kurzzeitig drosselt).
- Picnic-Fehler im Log bleiben einzeilig: Eine von Picnic gelieferte
  HTML-Fehlerseite wird nicht mehr über mehrere Zeilen mitgeschrieben.
- picnic-api auf 5.8.0 angehoben. Die Bibliothek meldet sich bei Picnic damit
  als aktuelle App-Version (1.253.1) und liest die Angebotsseite im neuen
  Seitenformat (RSC) über einen gemeinsamen Leser; das Ergebnis bleibt laut
  Bibliothek gleich, und Picnic DE liefert die Seite ohnehin noch im alten
  Format.
- Der Barcode-Scanner nutzt auf dem iPhone die neue Fassung von ZXing
  (`zxing-wasm` 3.1.7) mit verbesserter Erkennung; Android nutzt weiterhin den
  eingebauten Scanner des Browsers.

## [2.8.0] - 2026-11-26

### Geändert

- Passwörter brauchen jetzt mindestens **12 Zeichen** statt 6 — beim Anlegen
  und Ändern von Benutzern und auf der Konto-Seite. Die Anmeldung steht im
  Internet, und erst die Länge macht gezieltes Raten aussichtslos. Bestehende
  Passwörter gelten weiter, bis sie geändert werden.
- Auch der erste Admin aus `ADMIN_USERNAME`/`ADMIN_PASSWORD` wird nur noch mit
  einem Passwort ab 12 Zeichen angelegt; sonst steht im Container-Log, warum
  kein Admin entstand.
- `docker-compose.prod.yml` und `docker-compose.yml` enthalten keine
  Beispiel-Zugangsdaten mehr (vorher u. a. `admin`/`bitte-aendern`), sondern
  lesen Picnic- und Admin-Zugangsdaten aus einer `.env` (Vorlage
  `.env.example`). Wer die Datei unverändert startet, bekommt damit keinen
  Admin mit bekanntem Passwort, sondern eine Warnung.

## [2.7.1] - 2026-11-20

### Geändert

- picnic-api auf 5.6.0 angehoben. Die neue Fassung liest Produkt- und
  Angebotsseiten auch in Picnics neuem Seitenformat (RSC). Picnic DE liefert
  beide noch im alten Format, stellt Picnic um, laufen Artikelseite,
  Artikelimport und Angebote ohne Änderung weiter.

### Behoben

- Die Lieferkarte zeigt jetzt dasselbe Fenster wie die Picnic-App: Picnics
  eingegrenzte Prognose (z.B. 15:44–16:04) statt nur des gebuchten
  2-Stunden-Fensters, das klein daneben steht. Die Bibliothek gab die
  Prognose bisher nicht weiter.
- Bio-Produkte hießen in den Picnic-Favoriten (Artikelimport) teils nur
  „Bio", bei anderen fehlte das „Bio" im Namen. Jetzt steht der volle Name
  da, z.B. „Bio Zitronen"; dasselbe gilt für Ersatzvorschläge im Warenkorb.

## [2.7.0] - 2026-11-20

Die Startseite zeigt jetzt, wann die nächste Picnic-Lieferung kommt — vorher
mit Tag und Lieferfenster, am Liefertag mit der Live-Ankunft des Fahrers.
Zu tun ist beim Aktualisieren nichts: `docker compose pull` genügt.

### Hinzugefügt

- Die Startseite zeigt die nächste offene Picnic-Lieferung: vorher mit Tag
  und gebuchtem Fenster, am Liefertag mit der genauen voraussichtlichen
  Ankunft des Fahrers, die sich alle zwei Minuten selbst aktualisiert. Die
  Startseite wartet dafür nicht auf Picnic, die Karte lädt nach.

### Geändert

- Der Lieferhinweis auf der Bestellseite erscheint jetzt ab der Bestellung
  (bisher nur bei laufender Tour) und nennt auch den Tag.

### Behoben

- Beim Import eigener Picnic-Rezepte wird die Notiz sauberer in Text
  umgewandelt: Maskierte Zeichen wie `&amp;lt;` werden nur noch einmal
  entschlüsselt, und Reste unvollständiger HTML-Tags fallen weg (Code-Scanning-
  Hinweise von CodeQL).

## [2.6.0] - 2026-11-01

Proviant importiert jetzt alle Picnic-Rezepte einer Liste auf einmal und
schont dabei Picnic und den eigenen Server: Rezept- und Artikelimporte laufen
gedrosselt, Picnic-Produktbilder kommen aus einem Cache. Damit sperrt
CrowdSec beim Öffnen der Favoriten nicht mehr die eigene IP aus. Zu tun ist
beim Aktualisieren nichts: `docker compose pull` genügt, der Bildcache legt
sich selbst unter `DATA_DIR/picnic-images` an.

### Hinzugefügt

- **„Alle importieren“ beim Rezeptimport.** Holt alle angezeigten Rezepte
  der gewählten Liste, die es noch nicht gibt (die Suche schränkt die Auswahl
  ein), mit Fortschrittsanzeige und Abbrechen-Knopf. Die Rezepte werden
  nacheinander abgerufen; der Server hält zwischen zwei Picnic-Rezeptabrufen
  zusätzlich eine Pause ein – auch wenn mehrere Familienmitglieder
  gleichzeitig importieren. Sperrt Picnic wegen zu vieler Anfragen oder läuft
  die Anmeldung ab, hört der Import sofort auf, statt weiter anzufragen.
  Bereits vorhandene Rezepte werden übersprungen, ein zweiter Durchlauf setzt
  also einfach fort.

### Geändert

- **Der Artikelimport aus Bestellungen und Favoriten ist gedrosselt.** Statt
  alle ausgewählten Produkte in einer langen Anfrage abzuarbeiten, holt die
  Seite sie nacheinander, mit Fortschrittsanzeige und Abbrechen-Knopf. Der
  Server lässt zwischen zwei Picnic-Produktabrufen mindestens eine Sekunde
  Pause; das gilt auch für neue Artikel aus dem Lieferungs-Check. Bei
  Ratelimit oder abgelaufener Picnic-Anmeldung hört der Import sofort auf.
  Artikel, deren Produktdaten Picnic nicht liefern konnte, werden am Ende
  genannt – die Daten lassen sich auf der Artikelseite nachladen.

- **„Rezept löschen“ steht jetzt oben** neben „Bearbeiten“, statt ganz am
  Ende der Rezeptseite unterzugehen; die Rückfrage erscheint direkt
  darunter.

### Behoben

- **Die Favoriten-Liste im Artikelimport sperrte die eigene IP aus.** Die
  Liste zeigt alle Favoriten – gut 500 Produkte – mit je einem Picnic-Bild.
  Ein vorgeschalteter CrowdSec wertete die vielen Bildabrufe ohne Dateiendung
  als Crawler und sperrte die IP für vier Stunden; die App war von dort aus
  nicht mehr erreichbar. Picnic-Bilder tragen jetzt die Endung `.png` und
  gelten damit als statische Dateien. Außerdem holt Proviant jedes Bild nur
  noch einmal bei Picnic (höchstens vier gleichzeitig), legt es unter
  `DATA_DIR/picnic-images` ab und liefert es danach von dort aus; der Browser
  hält es zusätzlich ein Jahr vor.

## [2.5.0] - 2026-11-01

Proviant zeigt jetzt den Picnic-Warenkorb, aktuelle Angebote und
Mengenrabatte, übernimmt mehr Produktdaten und importiert Rezepte mit den
richtigen Mengen. Zu tun ist beim Aktualisieren nichts: `docker compose pull`
genügt, die Datenbank wird beim Start automatisch erweitert. Wer lokal
entwickelt, braucht ab dieser Version Node.js 26.

### Hinzugefügt

- **Filter „Ohne Standard-Lagerort“ in der Artikelliste.** Zeigt nur Artikel,
  die keinen (oder einen stillgelegten) Standard-Lagerort haben, und lässt
  sich mit Suche und Tag kombinieren. Der Filter steht in der Adresse und
  kann als Lesezeichen gespeichert werden.
- **Der Picnic-Warenkorb in Proviant.** Die Bestellseite zeigt den
  Warenkorb als aufklappbaren Block über den Vorschlägen: Inhalt mit Menge
  und Preis, Mengen mit − und + ändern, Produkte entfernen. Nicht lieferbare
  Produkte stehen rot markiert oben, mit Picnics Ersatzvorschlägen und einem
  „Tauschen“-Knopf. Dazu kommen das gewählte Lieferfenster, der Abstand zum
  Mindestbestellwert und – wenn eine Lieferung unterwegs ist – die
  voraussichtliche Ankunftszeit. Bestellt wird weiterhin nur in der
  Picnic-App, auch das Lieferfenster wird dort geändert. Jede Änderung prüft
  Proviant anschließend nach und meldet, wenn Picnic sie nicht übernommen
  hat.
- **Artikel direkt in den Picnic-Warenkorb legen.** Artikelseite,
  Angebotsseite und (ab Tablet-Breite) die Artikelliste haben einen Knopf
  „🛒 +1“ und zeigen, wie viele Packungen schon im Warenkorb liegen.
- **Hinweis auf Mengenrabatte.** Fehlt genau eine Packung bis zu einer
  günstigeren Preisstaffel („ab 3 Stück je 2,19 €“) oder einem
  Mehrfachangebot, schlägt die Bestellseite das mit den Mehrkosten vor („1
  mehr kostet nur 1,99 € extra“); ein Klick erhöht die Menge. Von selbst
  ändert sich keine Menge. Summen rechnen Staffelpreise jetzt mit ein.
- **Picnic-Angebote für eure Artikel.** Die neue Seite „Angebote“ (in der
  Seitenleiste und über die Bestellseite erreichbar) listet alle eigenen
  Artikel, die bei Picnic gerade im Angebot sind – zuerst die, die ohnehin
  unter dem Mindestbestand liegen. Die Artikelliste zeigt ein
  Angebots-Abzeichen und hat einen Filter „Im Angebot“, die Artikelseite
  nennt das Angebot im Detail. Alle Angebote erscheinen einheitlich als
  Stückpreis mit Streichpreis: Mehrfachangebote wie „2 für 4.99€“, „2+1
  gratis“ oder „-50% auf 2. Artikel“ werden umgerechnet („je 2,50 € statt
  3,29 € · bei 2 Stück“). Bestellvorschläge und Rezeptkosten rechnen solche
  Angebote nur für volle Bündel an.
- **Mehr Produktdaten am Artikel: Marke, Herkunft, Bio und Nährwerte.**
  Beim Import aus Picnic werden sie gleich mit übernommen; bei schon
  verknüpften Artikeln holt sie der Knopf „Daten von Picnic aktualisieren“
  auf der Artikelseite nach. Marke, Herkunft und Bio lassen sich im
  Artikelformular auch von Hand pflegen. Die Artikelseite zeigt dazu den
  aktuellen Grundpreis (z.B. „€2.99/kg“) und die Nährwerttabelle. Die
  Herkunft gibt Picnic nur bei frischer Ware an (Obst, Gemüse); bei
  verarbeiteten Produkten bleibt das Feld leer.
- **Artikelimport aus den Picnic-Favoriten.** Neben den letzten Lieferungen
  bietet der Import jetzt die Favoriten aus der Picnic-App an – alle
  Produkte, die der Haushalt dort kauft, nach Gang gruppiert. Bereits
  angelegte Artikel sind markiert und werden nicht doppelt importiert.
- **Rezeptimport: gespeicherte und eigene Picnic-Rezepte.** Die Importseite
  hat drei Reiter – Picnics Rezeptseite, die in der Picnic-App gespeicherten
  und die selbst angelegten Rezepte.
- **Rezeptimport verknüpft Zutaten mit vorhandenen Artikeln.** Wird das
  Picnic-Produkt einer Zutat schon als Artikel geführt, ist es gleich als
  Zutat hinterlegt und zählt bei „Kochbar?“ mit. Vorratszutaten wie Salz, Öl
  oder Zwiebeln nennt der Zubereitungstext unter „Aus dem Vorrat“.

### Geändert

- **Laufzeit auf Node.js 26 angehoben.** Das Image baut jetzt auf
  `node:26-alpine` statt auf Node 22, das nur noch Sicherheitsfixes bekommt
  und im April 2027 ausläuft; Node 26 ist LTS und wird bis April 2029
  unterstützt. Für den Betrieb per Docker ändert sich nichts. Wer lokal
  entwickelt, braucht jetzt Node.js 26 — `npm ci` bricht mit älteren
  Versionen ab.
- **Picnic-Anbindung auf picnic-api 5.3 umgestellt.** Die neue Fassung der
  Bibliothek liest Warenkorb, Lieferungen und Produktpreise selbst aus; die
  App nutzt diese Daten jetzt direkt, statt Picnics Rohdaten nachzubauen.
  Für Anwender ändert sich nichts: Bestellvorschläge, Lieferungs-Check,
  Preise und Rabatte, Produktsuche und Rezeptimport funktionieren wie
  bisher (live gegen Picnic geprüft). Die Produktsuche bleibt dabei auch
  dann verfügbar, wenn Picnic die Suchseite in einem anderen Format
  ausliefert, als die Bibliothek erwartet.
- **Verständliche Meldungen bei Picnic-Fehlern.** Statt technischer
  Fehlertexte nennt die App jetzt den Grund in der eingestellten Sprache –
  etwa eine abgelaufene Anmeldung, falsche Zugangsdaten oder einen
  ungültigen SMS-Code, ein nicht mehr erhältliches Produkt oder dass Picnic
  gerade nicht erreichbar ist bzw. Anfragen bremst. Die Details landen
  weiterhin im Server-Log.

### Behoben

- **Rezeptimport mit falschen Mengen.** Picnic zeigt ein Rezept mit der
  Portionenzahl, die zuletzt in der App gewählt war. Der Import las die
  Portionen aber aus dem Zubereitungstext – so wurden etwa Mengen für 3
  Portionen als 4-Portionen-Rezept gespeichert. Jetzt stammen Portionen und
  Mengen aus Picnics strukturierten Rezeptdaten und passen immer zu den
  Standardportionen des Rezepts. Bereits importierte Rezepte bleiben
  unverändert.

## [2.4.1] - 2026-10-20

Die Anmeldung bleibt bestehen, solange die App benutzt wird. Zu tun ist beim
Aktualisieren nichts: `docker compose pull` genügt; bereits angemeldete Geräte
werden beim nächsten Aufruf automatisch umgestellt.

### Geändert

- **Die Anmeldung gleitet jetzt mit.** Bisher endete jede Sitzung genau
  30 Tage nach dem Login, auch wenn die App täglich benutzt wurde — auf dem
  Smartphone stand man dann unvermittelt wieder vor der Anmeldeseite. Jetzt
  verlängert jede Nutzung die Sitzung wieder auf 30 Tage; neu anmelden muss
  sich nur, wer die App 30 Tage lang nicht geöffnet hat.

## [2.4.0] - 2026-10-20

Neuer Unterbau (SvelteKit 3) und zwei kleine Korrekturen. Zu tun ist beim
Aktualisieren nichts: `docker compose pull` genügt, `ORIGIN` bleibt, wie es
ist.

### Geändert

- **Unterbau auf SvelteKit 3 und adapter-node 6 gehoben.** Für Anwender
  ändert sich nichts; beim Aktualisieren genügt weiterhin
  `docker compose pull`. Die Umgebungsvariable `ORIGIN` wirkt unverändert,
  obwohl adapter-node 6 sie nicht mehr kennt — der Container startet dafür
  über ein kleines Startskript (`server.js`), das sie weiterreicht. Ohne
  diesen Ersatz wäre beim Aufruf über `http://localhost:3000` jedes Formular
  mit „403" abgelehnt worden, auch die Anmeldung.
- Wer selbst baut, braucht jetzt **Node.js ≥ 22.17**.

### Behoben

- **Bildvorschau nach der EAN-Suche** im Artikelformular blieb leer: Der
  Browser blockte das Bild von Open Food Facts. Übernommen wurde es beim
  Speichern trotzdem, nur sah man vorher nichts.
- **Sprachauswahl auf der Konto-Seite** zeigt jetzt die Sprache, die
  tatsächlich gilt. Hatte das Konto selbst keine Sprache gewählt, galt aber
  eine gemerkte Wahl auf dem Gerät (etwa von einem anderen Familienmitglied),
  stand die Auswahl auf „Systemsprache" — obwohl die Seite in einer anderen
  Sprache erschien.

## [2.3.1] - 2026-09-02

Eine kleine Nachbesserung zu 2.3.0. Zu tun ist beim Aktualisieren nichts:
`docker compose pull` genügt.

### Geändert

- **Ein Versions-Tag legt jetzt auch den Release-Eintrag auf GitHub an.**
  Bisher baute er nur das Image; die Releases-Seite wurde von Hand gepflegt
  und blieb deshalb zweimal leer. Der Text kommt aus dem Changelog-Abschnitt
  der Version, damit beide nicht auseinanderlaufen.

### Behoben

- Der Bestellknopf zählt nur noch Zeilen, die wirklich im Warenkorb landen.
  Bisher richtete er sich allein nach den Häkchen: Wer ein Mengenfeld leerte,
  las „3 Artikel" über einer Summe von 0,00 €. Die Auswahl-Checkbox oben
  bleibt davon unberührt.

## [2.3.0] - 2026-09-02

Diese Fassung zeigt, was Dinge kosten und was man spart. Zu tun ist beim
Aktualisieren nichts: `docker compose pull` genügt, die neue Preis-Tabelle legt
die App beim Start selbst an.

Eines ist beim ersten Start zu erwarten: **Preise erscheinen nicht sofort.**
Picnic kennt keinen Sammelabruf, deshalb holt die App sie nach und nach — die
Bestell- und die Rezeptseite frischen beim Öffnen je bis zu 20 veraltete Preise
auf, „Preise aktualisieren" auf der Bestellseite holt alles auf einmal. Bis
dahin stehen die Kosten als Untergrenze („ab …") da, nie als stille Null.

### Hinzugefügt

- Bestellvorschlag zeigt Preise je Artikel, laufende Picnic-Angebote mit
  Ersparnis in Euro sowie Summe und Gesamtersparnis. Preise werden
  zwischengespeichert und lassen sich per Knopfdruck auffrischen.
- Rezepte zeigen die Kosten pro Portion und gesamt — getrennt für die noch zu
  kaufenden und für alle Zutaten —, jeweils samt Ersparnis durch laufende
  Angebote. Die Portionszahl ist mit 3 vorbelegt.
- Rezeptliste zeigt je Rezept den ungefähren Preis pro Portion, gerechnet mit
  der Portionszahl des Rezepts.
- Wochenplan zeigt die Summe der Einkaufsliste und daneben die Ersparnis
  gegenüber den Normalpreisen.
- Rezeptliste und Wochenplan nennen das Datum der ältesten Preise, die sie
  zeigen — beide frischen bewusst nicht auf und lesen nur den Cache.
- Lieferungs-Check weist die bei dieser Lieferung erzielte Ersparnis aus —
  je Position und in Summe.

## [2.2.0] - 2026-08-25

Diese Fassung sorgt dafür, dass beim Auspacken kein Artikel mehr ohne Zuhause
entsteht. Zu tun ist beim Aktualisieren nichts: keine Migration, keine neue
Einstellung — `docker compose pull` genügt. Bestehende Artikel ohne
Standard-Lagerort bleiben, wie sie sind, und laufen weiterhin über den
Sammel-Lagerort der Lieferungsseite.

### Hinzugefügt

- **Neue Artikel bekommen beim Lieferungs-Check sofort einen Standard-Lagerort.**
  Bisher entstanden Artikel beim Auspacken ohne Lagerort und landeten im
  Sammel-Fallback der Seite — ihr Bestand hatte damit dauerhaft kein Zuhause.
  Jetzt fragt der Check vorher: Beim Bestätigen aller offenen Positionen kommt
  ein Zwischenschritt, der jeden neu entstehenden Artikel mit Bild auflistet und
  je einen Lagerort verlangt; „+" und „+ Artikel" fragen direkt an der Zeile
  nach. Ohne Lagerort wird nichts angelegt und nichts gebucht — auch nicht am
  Server vorbei.

### Geändert

- **Ein neues Image entsteht nur noch beim Veröffentlichen einer Version.**
  Bisher baute jeder Push auf `main` sofort ein neues `:latest` — auch bei
  Zwischenständen, die gar nicht auf den Server sollten. Jetzt löst allein der
  Push eines Versions-Tags (`v*`) den Build aus; `main` wird weiterhin auf
  Typen, Tests und Build geprüft. Fürs Aktualisieren ändert sich nichts,
  `docker compose pull` holt wie gehabt die neueste veröffentlichte Fassung.

## [2.1.0] - 2026-08-15

Diese Fassung dreht sich um den Lieferungs-Check. Zu tun ist beim Aktualisieren
nichts: keine Migration, keine neue Einstellung — `docker compose pull` genügt.

### Hinzugefügt

- **Von Picnic stornierte Positionen werden erkannt.** Meldet Picnic, dass ein
  Artikel nicht mitkommt (nicht vorrätig, Qualität, nicht verladen), zählt er
  beim Lieferungs-Check nicht mehr zum Soll und steht mit Grund als „nicht
  geliefert" in der Liste. Auf der Bestellseite gilt er nicht länger als
  „unterwegs" und wird wieder zum Nachbestellen vorgeschlagen — vorher blieb er
  bis zur nächsten Lieferung unsichtbar, obwohl er nie ankam.
- **Abschluss der Lieferungsprüfung mit Fehlbestand.** Fehlt am Ende etwas,
  lässt sich die Prüfung jetzt bewusst abschließen: Die fehlenden Gebinde
  werden aufgelistet und nach Bestätigung als neue Buchungsart „Nicht
  geliefert" ins Journal geschrieben (ohne Bestandswirkung). Vorher endete eine
  unvollständige Lieferung ohne jeden Abschluss.

### Behoben

- **Die −-Taste beim Lieferungs-Check bucht wieder aus.** Sie korrigierte nur
  den Zähler auf der Seite, während die mit + eingebuchte Menge im Lager stehen
  blieb — die Seite zeigte „0 geprüft", der Bestand war trotzdem da.
  Zurückgenommen wird genau die zuvor gebuchte Charge (nicht per FEFO
  irgendeine andere), damit im Journal der richtige Lagerplatz steht.

## [2.0.0] - 2026-08-14

Die App heißt ab dieser Fassung **Proviant**. Für bestehende Installationen ist
das die einzige Stelle, die Handarbeit braucht: Der Image-Pfad lautet jetzt
`ghcr.io/sirtobyb/proviant`, ein `docker compose pull` gegen den alten Pfad
liefert ab hier keine Aktualisierungen mehr. Übernimm dazu die neue
`docker-compose.prod.yml` (der Container heißt darin ebenfalls `proviant`) und
trage deine Domain und die Picnic-Zugangsdaten wieder ein. Datenbank, Bilder und
der Picnic-Auth-Key im Volume bleiben unverändert — zu migrieren gibt es nichts.

### Hinzugefügt

- **Mehrsprachige Oberfläche: Englisch, Deutsch und Niederländisch.** Die
  Sprache wird auf der Konto-Seite gewählt, je Benutzer gespeichert und gilt
  auf allen Geräten. Voreingestellt ist „Systemsprache" — dann folgt die App
  der Spracheinstellung des Browsers, ansonsten gilt Englisch. Übersetzt sind
  **alle Seiten** samt Meldungen, Platzhaltern und Screenreader-Beschriftungen;
  Datum, Wochentage, Zahlen, Preise und Ein-/Mehrzahl folgen der Sprache
  (en-GB: 14/08/2026, 0.7 l, €1.69). Nicht übersetzt werden bewusst die eigenen
  Daten — Artikel, Tags, Rezepte und Lagerortnamen bleiben, wie sie eingegeben
  wurden — sowie dieser Changelog.

### Geändert

- **Die App heißt jetzt „Proviant".** Der bisherige Name war nur auf Deutsch
  verständlich, während die Oberfläche englisch voreingestellt ist; „Proviant"
  steht so im Deutschen wie im Niederländischen und ist für Englischsprachige
  erschließbar. Betroffen sind Oberfläche, Homescreen-Symbol, Repository und
  Image-Pfad (`ghcr.io/sirtobyb/proviant`). Der Dateiname der Datenbank im
  Volume bleibt bewusst unverändert — sonst legte die App beim nächsten Start
  eine leere Datenbank an.
- Die fünf **vorgegebenen Lagerorte** heißen bei einer Neuinstallation jetzt
  englisch (Kitchen cupboard, Fridge, Freezer, Pantry shelf, Drinks cellar) —
  passend zur Standardsprache. Bestehende Installationen bleiben unberührt,
  und umbenennen lässt sich jeder Lagerort ohnehin unter „Lagerorte".

### Sicherheit

- **Schutz gegen Durchprobieren von Passwörtern.** Nach fünf Fehlversuchen wird
  die Anmeldung für den betroffenen Benutzernamen gesperrt — zunächst eine
  Minute, mit jedem weiteren Fehlversuch doppelt so lang, höchstens eine
  Viertelstunde. Eine erfolgreiche Anmeldung setzt die Zählung zurück, ebenso
  eine Stunde ohne weiteren Versuch; ein Vertipper bleibt also folgenlos. Die
  Sperre gilt bewusst nur auf Zeit: Eine dauerhafte ließe sich missbrauchen, um
  Familienmitglieder auszusperren.
- **Anmeldung verrät nicht mehr, welche Benutzernamen es gibt.** Bei einem
  unbekannten Namen kam die Antwort bisher sofort, bei einem bekannten erst nach
  der Passwortprüfung — an diesem Zeitunterschied ließen sich vorhandene Konten
  ablesen. Beide Fälle brauchen jetzt gleich lang.
- **Bilder werden am Inhalt geprüft, nicht an der Angabe des Absenders.** Bisher
  entschied der vom Browser mitgeschickte Dateityp darüber, wie eine hochgeladene
  Datei abgelegt wird — der ist frei wählbar, und SVG war erlaubt. Damit ließ
  sich eine Datei mit `<script>` als Artikelbild hinterlegen, die beim direkten
  Aufruf ihrer Adresse im Browser lief und dort im Namen der angemeldeten Person
  handeln konnte. Erlaubt sind jetzt JPEG, PNG, GIF und WebP, erkannt an ihrer
  Signatur; SVG gar nicht mehr. Bereits abgelegte SVG-Dateien werden nicht mehr
  als Bild ausgeliefert.
- **Die Bild-URL beim Artikelanlegen ist auf Open Food Facts beschränkt.** Das
  Feld ging ungeprüft in einen Server-Aufruf. Wer es von Hand füllte, konnte den
  Server Adressen im Heimnetz abfragen lassen, die von außen nicht erreichbar
  sind, und an den Fehlermeldungen ablesen, was dort antwortet. Weiterleitungen
  führen aus der erlaubten Quelle nicht mehr heraus.
- **Schutzheader für jede Antwort**: Content-Security-Policy (mit Nonce für die
  von SvelteKit erzeugten Scripte), `X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options` und — nur bei Zugriff über TLS — HSTS.
- **Der Barcode-Scanner lädt seine WebAssembly-Datei aus dem eigenen Build.**
  Voreingestellt holt `zxing-wasm` sie zur Laufzeit von `fastly.jsdelivr.net`:
  die App führte damit Code aus einer fremden Quelle aus, jeder Scan meldete die
  IP-Adresse dorthin, und ohne Internetzugang blieb der Scanner überall dort
  stehen, wo es keinen eingebauten BarcodeDetector gibt (iPhone).
- Abhängigkeiten mit bekannten Schwachstellen aktualisiert (`@sveltejs/kit`,
  `postcss`, `nanoid`). Neue Abhängigkeiten hält ab jetzt Dependabot aktuell.

## [1.2.0] - 2026-08-14

### Hinzugefügt

- **Lagerorte als Stammdaten** unter „Lagerorte" (nur Admin): anlegen,
  umbenennen und in der Reihenfolge verschieben — bisher waren die fünf
  Lagerorte fest im Code hinterlegt. Statt zu löschen werden Lagerorte
  **stillgelegt**: sie verschwinden aus allen Auswahllisten und von der
  Startseite, ihre Bestandshistorie und die Journalzeilen bleiben aber
  lesbar. Stilllegen setzt einen leeren Lagerort voraus und entfernt den
  Standard-Lagerort bei betroffenen Artikeln. Der Lagerort-Filter im
  Buchungsjournal zeigt weiterhin auch stillgelegte Lagerorte, solange
  Buchungen zu ihnen existieren.

## [1.1.0] - 2026-08-14

### Hinzugefügt

- **Buchungsjournal** unter „Journal": Jede Bestandsveränderung wird mit
  Zeitpunkt, Benutzer, Artikel, Menge und Lagerort festgehalten — Zu- und
  Abgänge, Umlagerungen (mit Von-/Nach-Lagerort) und Chargen-Korrekturen
  inklusive MHD-Änderungen. Filterbar nach Artikel, Lagerort, Benutzer und
  Buchungsart; die Herkunft (Scanner, Inventur, Lieferung, Artikelliste,
  Charge) steht an jeder Zeile. Das Journal beginnt mit der Einführung —
  frühere Buchungen lassen sich nicht rekonstruieren, da sie nie
  gespeichert wurden.

## [1.0.0] - 2026-08-13

Erste versionierte Fassung — der bisherige Funktionsumfang als Ausgangspunkt.

### Hinzugefügt

- **Lagerverwaltung** mit fünf Lagerorten, geführt als Chargen mit eigenem MHD,
  MHD-Ampel und „Läuft bald ab"-Ansicht. Schnellkorrektur mit +/− in der
  Artikelliste und je Charge in der Lagerort-Ansicht, Umlagern zwischen
  Lagerorten.
- **Inventur** mit Lagerort-Aufschlüsselung: gezählten Bestand eintragen, die
  Differenz wird automatisch gebucht (Zugang in den Standard-Lagerort, Abgang
  nach nächstem MHD zuerst).
- **Artikelstamm** mit Bild, Gebindegröße, EAN, Mindestbestand,
  Standard-Lagerort und frei vergebbaren Tags. Neuanlage per Barcode-Scan,
  Vorbefüllung über Open Food Facts und Picnic.
- **Barcode-Scanner** zum Ein- und Ausbuchen, mit Signalton und Vibration bei
  erkanntem Code.
- **Bestellvorschläge** für Artikel unter Mindestbestand, abgeglichen mit dem
  Picnic-Warenkorb und noch nicht gelieferten Bestellungen. Bestellt wird nie
  automatisch — der Checkout bleibt in der Picnic-App.
- **Lieferungs-Check** zum Auspacken: Positionen scannen oder per Sichtprüfung
  bestätigen, noch unbekannte Produkte werden dabei automatisch als Artikel
  angelegt.
- **Rezepte** mit Zutaten aus dem Artikelstamm (mehrere Alternativartikel je
  Zutat möglich), Kochbarkeits-Prüfung gegen den Vorrat, Portionsskalierung,
  Tags, Zufallsvorschlag und Import aus Picnic.
- **Wochenplan** für sieben Tage mit gebündelter Einkaufsliste, die den Vorrat
  über die ganze Woche verrechnet.
- **Benutzerverwaltung** mit Rollen und Audit-Feldern auf allen Datensätzen.
- **Versionsanzeige** auf der Konto-Seite mit Build-Zeitpunkt und Commit,
  darunter dieser Changelog.
- **Fehlerprotokollierung** mit Zeitstempel, Pfad und Fehler-ID im
  Container-Log.

[Unveröffentlicht]: https://github.com/SirTobyB/Proviant/compare/v2.9.0...HEAD
[2.9.0]: https://github.com/SirTobyB/Proviant/compare/v2.8.2...v2.9.0
[2.8.2]: https://github.com/SirTobyB/Proviant/compare/v2.8.1...v2.8.2
[2.8.1]: https://github.com/SirTobyB/Proviant/compare/v2.8.0...v2.8.1
[2.8.0]: https://github.com/SirTobyB/Proviant/compare/v2.7.1...v2.8.0
[2.7.1]: https://github.com/SirTobyB/Proviant/compare/v2.7.0...v2.7.1
[2.7.0]: https://github.com/SirTobyB/Proviant/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/SirTobyB/Proviant/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/SirTobyB/Proviant/compare/v2.4.1...v2.5.0
[2.4.1]: https://github.com/SirTobyB/Proviant/compare/v2.4.0...v2.4.1
[2.4.0]: https://github.com/SirTobyB/Proviant/compare/v2.3.1...v2.4.0
[2.3.1]: https://github.com/SirTobyB/Proviant/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/SirTobyB/Proviant/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/SirTobyB/Proviant/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/SirTobyB/Proviant/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/SirTobyB/Proviant/compare/v1.2.0...v2.0.0
[1.2.0]: https://github.com/SirTobyB/Proviant/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/SirTobyB/Proviant/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/SirTobyB/Proviant/releases/tag/v1.0.0
