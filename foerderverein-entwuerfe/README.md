# Entwurfsmappe: Website der Freunde des OvMG e.V.

Passwortgeschützte Ansichtsseite für den Vorstand des Fördervereins des Oskar-von-Miller-Gymnasiums.

**Stand Dezember 2026:** Der Vorstand hat sich für das Website-Konzept **„Klassisch“** und das Logo **„Modern“**
entschieden. Beides ist ausgearbeitet; die übrigen Entwürfe liegen als Archiv weiter in `konzepte/` und `logos.html`.

Reine statische Seite (HTML, CSS, JavaScript). Keine externen Abhängigkeiten, keine Verbindung zu Google:
Schriften liegen lokal in `assets/schriften/`.

## Aufbau

```
foerderverein-entwuerfe/
├── index.html              Anmeldung + Übersicht (Auswahl, Website, Logo, Drucksachen, offene Punkte, Archiv)
├── logo.html               Logo „Modern“, überarbeitet: Vorher/Nachher, Varianten, Farben, Schriften, Anwendung
├── website/                ausgearbeitete Website „Klassisch“
│   ├── index.html          Startseite
│   ├── satzung.html        Satzung (Abschnitt wird aus drucksachen/satzung.json erzeugt)
│   ├── impressum.html      Impressum (zwei Platzhalter offen)
│   ├── website.css / .js   Gestaltung und Effekte
│   └── dokumente/          beitrittserklaerung.pdf (ausfüllbar), satzung.pdf
├── drucksachen/            Quellen der PDFs
│   ├── satzung.json        Satzungstext (wortgetreu, einzige Quelle für Web und PDF)
│   ├── beitrittserklaerung.html
│   ├── satzung-druck.html  (erzeugt)
│   ├── erzeugen.js         baut Satzungsseite und beide PDFs
│   └── formularfelder.py   macht die Beitrittserklärung ausfüllbar
├── konzepte/               Archiv: die fünf ersten Konzepte
├── logos.html              Archiv: erste Logo-Präsentation
└── assets/
    ├── logo/               neue Logofamilie „Modern“ (quer, kompakt, hoch, Zeichen, Icons; Farbe/Schwarz/negativ/Weiß)
    ├── logos/              Archiv: erste Logo-Varianten
    ├── zugang.js           Passwortabfrage (SHA-256-Vergleich), schützt auch konzepte/ und website/
    ├── mappe.css / .js     Übersicht und Logo-Seiten
    ├── bilder/             Fotos (Britta Mangold) und altes Schulhaus-Foto
    └── schriften/          Jost, Source Serif 4, Inter (SIL Open Font License)
```

## Drucksachen neu erzeugen

Nach Änderungen an `drucksachen/satzung.json` oder `drucksachen/beitrittserklaerung.html`:

```bash
node drucksachen/erzeugen.js && python3 drucksachen/formularfelder.py
```

Benötigt Node mit Playwright (Chromium) und Python mit `pypdf`. Der Satzungstext ist wortgetreu aus dem
Original übernommen; einzige Korrektur: „Abs. l“ (kleines L) in § 5 Abs. 4 → „Abs. 1“.

Das Logo wurde aus der historischen Turmzeichnung (`assets/logos/bildzeichen-schwarz.svg`) erzeugt;
die Wortmarke ist in Jost gesetzt und in Pfade umgewandelt.

## Veröffentlichen

Den Ordner `foerderverein-entwuerfe/` ins Repository legen, committen und pushen.
Alle Pfade sind relativ, die Seite funktioniert in jedem Unterordner. Nicht in eine Sitemap aufnehmen.

Lokal testen:

```bash
python3 -m http.server 8000
# dann http://localhost:8000/foerderverein-entwuerfe/ öffnen
```

Die Anmeldung braucht https oder localhost.

## Passwort

Ändern: SHA-256 des neuen Passworts erzeugen und in `assets/zugang.js` bei `HASH` eintragen.

```bash
printf '%s' 'neues-passwort' | shasum -a 256
```

Das ist ein Sichtschutz, keine echte Sicherheit. Alle Dateien liegen offen auf dem Server und,
bei einem öffentlichen Repository, auch dort. Die Seiten sind mit `noindex` markiert.

## Hinweise

- Fotos: Britta Mangold. Nutzung für den Förderverein voraussichtlich möglich, schriftliche Bestätigung offen.
- Turmzeichen: Nutzung durch die Schule zugesichert.
- Offene Punkte stehen in der Übersicht unter „Offene Punkte“ (u. a. Telefonnummer im Impressum, Datenschutzerklärung).
