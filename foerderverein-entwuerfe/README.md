# Entwurfsmappe: Website der Freunde des OvMG e.V.

Passwortgeschützte Ansichtsseite für den Vorstand des Fördervereins des Oskar-von-Miller-Gymnasiums.

**Stand Dezember 2026:** Der Vorstand hat sich für das Website-Konzept **„Klassisch“** und das Logo **„Modern“**
entschieden. Die Übersicht zeigt nur diese beiden; alles Frühere liegt im Archiv (`konzepte/`, `logos.html`).
Standard-Logo ist die **klare Fassung** (Linien in Tinte, ohne Farbfläche); Blau und Kachel sind Varianten.

Reine statische Seite (HTML, CSS, JavaScript). Keine externen Abhängigkeiten, keine Verbindung zu Google:
Schriften liegen lokal in `assets/schriften/`.

## Aufbau

```
foerderverein-entwuerfe/
├── index.html              Anmeldung + Übersicht (Auswahl, Website, Logo, Drucksachen, offene Punkte, Archiv)
├── logo.html               Logo „Modern“: Vorher/Nachher, Baukasten (Form × Fassung × Hintergrund), Downloads
├── website/                ausgearbeitete Website „Klassisch“
│   ├── index.html          One-Pager (Logo-Variante per ?logo=klar|klar-blau|kachel|kachel-tinte)
│   ├── satzung.html        Satzung (Abschnitt wird aus drucksachen/satzung.json erzeugt)
│   ├── impressum.html      Impressum (zwei Platzhalter offen)
│   ├── website.css / .js   Gestaltung und Effekte
│   └── dokumente/          beitrittserklaerung.pdf (ausfüllbar), satzung.pdf
├── drucksachen/            Quellen der PDFs
│   ├── satzung.json        Satzungstext (wortgetreu, einzige Quelle für Web und PDF)
│   ├── beitrittserklaerung.html
│   ├── satzung-druck.html  (erzeugt)
│   ├── fragebogen.html     Fragen an den Vorstand → fragebogen.pdf (ausfüllbar)
│   ├── erzeugen.js         baut Satzungsseite und alle PDFs
│   └── formularfelder.py   macht Beitrittserklärung und Fragebogen ausfüllbar
├── werkzeuge/              Logo-Generator (logo.py), PNG-Export (logo-png.js), ZIP (logo-zip.py), Unterseiten (unterseiten.py)
├── konzepte/               Archiv: die fünf ersten Konzepte
├── logos.html              Archiv: erste Logo-Präsentation
└── assets/
    ├── logo/               Logofamilie „Modern“: SVG, png/ und freunde-ovmg-logo.zip
    │                       Formen quer|kopf|kompakt|hoch|zeichen × Fassungen klar|klar-blau|klar-weiss|farbe|blau|schwarz|negativ|weiss
    ├── logos/              Archiv: erste Logo-Varianten
    ├── zugang.js           Passwortabfrage (SHA-256-Vergleich), schützt auch konzepte/ und website/
    ├── mappe.css / .js     Übersicht und Logo-Seiten
    ├── bilder/             Fotos (Britta Mangold) und altes Schulhaus-Foto
    └── schriften/          Jost, Source Serif 4, Inter (SIL Open Font License)
```

## Effekte und ältere Geräte

Bewegung ist bewusst sparsam: Die Überschrift baut sich beim Laden einmal auf, das Titelbild blendet weich ein,
Inhalte erscheinen beim Scrollen mit einem kurzen Einblenden; dazu ruhige Hover-Rückmeldungen.
Die Website ist vollständig lesbar ohne JavaScript und ohne Effekte. Ein Prüfskript im `<head>` setzt die Klasse
`bewegung` nur, wenn der Browser IntersectionObserver, CSS-Variablen und clip-path beherrscht und „Bewegung reduzieren“
nicht eingeschaltet ist. Meldet sich `website.js` nicht innerhalb von 2,5 s, wird `bewegung` wieder entfernt.

## Logo neu erzeugen

```bash
python3 werkzeuge/logo.py && node werkzeuge/logo-png.js && python3 werkzeuge/logo-zip.py
```

## Unterseiten und Drucksachen neu erzeugen

Nach Änderungen an Kopf oder Fuß der Startseite: `python3 werkzeuge/unterseiten.py`, danach die Drucksachen.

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
