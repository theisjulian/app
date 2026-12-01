/* Erzeugt die Drucksachen des Fördervereins.
   Aufruf aus dem Ordner foerderverein-entwuerfe:
     node drucksachen/erzeugen.js && python3 drucksachen/formularfelder.py
   1. Satzung (Text in drucksachen/satzung.json) -> website/satzung.html (Abschnitt zwischen den Markern)
                                                 -> drucksachen/satzung-druck.html -> website/dokumente/satzung.pdf
   2. drucksachen/beitrittserklaerung.html -> website/dokumente/beitrittserklaerung.pdf (+ Feldpositionen)
   3. drucksachen/fragebogen.html -> drucksachen/fragebogen.pdf (Fragen an den Vorstand)
   Benötigt Playwright mit Chromium. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const D = (p) => path.join(ROOT, p);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Paragrafen- und Absatzzeichen nicht vom Folgetext trennen
const fein = (s) => esc(s).replace(/§ /g, '§ ').replace(/Abs\. /g, 'Abs. ').replace(/EUR /g, 'EUR ');

const satzung = JSON.parse(fs.readFileSync(D('drucksachen/satzung.json'), 'utf8'));

function absatz(a) {
  if (typeof a === 'string') return '<p>' + fein(a) + '</p>';
  return '<p>' + fein(a.text) + '</p><ul>' + a.liste.map((l) => '<li>' + fein(l) + '</li>').join('') + '</ul>';
}
function paragraf(p) {
  let inhalt;
  if (p.absaetze) {
    inhalt = '<ol class="abs">' + p.absaetze.map((a, i) => '<li><i>(' + (i + 1) + ')</i><div>' + absatz(a) + '</div></li>').join('') + '</ol>';
  } else {
    inhalt = '<p>' + fein(p.text) + '</p><ul>' + p.liste.map((l) => '<li>' + fein(l) + '</li>').join('') + '</ul>';
  }
  return '<section id="p' + p.nr + '"><h2><span class="par">§ ' + p.nr + '</span>' + fein(p.titel) + '</h2>' + inhalt + '</section>';
}

/* 1a: Webseite */
const web = satzung.paragrafen.map(paragraf).join('\n') + '\n<p class="satzung-fuss">' + fein(satzung.stand) + '</p>';
const toc = '<ol>' + satzung.paragrafen.map((p) => '<li><a href="#p' + p.nr + '"><b>§ ' + p.nr + '</b>' + fein(p.titel) + '</a></li>').join('') + '</ol>';
let seite = fs.readFileSync(D('website/satzung.html'), 'utf8');
seite = seite.replace(/(<!-- SATZUNG:START -->)[\s\S]*?(<!-- SATZUNG:ENDE -->)/, '$1\n' + web + '\n$2');
seite = seite.replace(/(<!-- INHALT:START -->)[\s\S]*?(<!-- INHALT:ENDE -->)/, '$1' + toc + '$2');
fs.writeFileSync(D('website/satzung.html'), seite);

/* 1b: Druckfassung */
const druck = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">
<title>Satzung · Freunde des OvMG e.V.</title>
<link rel="stylesheet" href="../assets/schriften/schriften.css">
<style>
  @page { size: A4; margin: 17mm 17mm 19mm; }
  @page :first { margin-top: 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 400 8.9pt/1.5 'Source Serif 4', serif; color: #15202f; -webkit-print-color-adjust: exact; print-color-adjust: exact; hyphens: auto; }
  header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 5mm; border-bottom: .6pt solid #9a4a26; margin-bottom: 8mm; }
  header img { height: 13mm; }
  header span { font: 500 7pt/1.4 'Jost', sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #8a93a1; text-align: right; }
  h1 { margin: 0 0 1.5mm; font: 500 22pt/1.15 'Source Serif 4', serif; letter-spacing: -.01em; }
  h1 small { display: block; font: 400 italic 13pt/1.3 'Source Serif 4', serif; color: #1c3d6e; margin-top: 1mm; letter-spacing: 0; }
  .register { margin: 0 0 8mm; font: 500 7.6pt/1 'Jost', sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #9a4a26; }
  main { column-count: 2; column-gap: 9mm; }
  section { break-inside: auto; margin-bottom: 4.5mm; }
  h2 { break-after: avoid; display: flex; gap: 2.6mm; align-items: baseline; margin: 0 0 2.2mm; font: 600 10.4pt/1.3 'Source Serif 4', serif; }
  h2 .par { font: 500 8pt/1 'Jost', sans-serif; letter-spacing: .08em; color: #9a4a26; min-width: 7mm; }
  ol.abs { list-style: none; margin: 0; padding: 0; }
  ol.abs > li { display: grid; grid-template-columns: 7mm 1fr; margin-bottom: 1.6mm; break-inside: avoid-column; orphans: 3; widows: 3; }
  ol.abs > li > i { font: 500 7.6pt/1.75 'Jost', sans-serif; font-style: normal; color: #8a93a1; }
  p { margin: 0; text-align: justify; }
  ul { margin: 1mm 0 0; padding-left: 4mm; }
  ul li::marker { content: '– '; color: #8a93a1; }
  section > p, section > ul { margin-left: 9.6mm; }
  .fuss { column-span: all; margin-top: 6mm; padding-top: 3.5mm; border-top: .4pt solid #c9ced6; font: 400 7.6pt/1.5 'Inter', sans-serif; color: #5a6474; }
</style></head>
<body>
<header><img src="../assets/logo/quer-klar.svg" alt="Freunde des OvMG"><span>Fassung vom 7. April 2016</span></header>
<h1>Satzung<small>des „Vereins der Freunde des Oskar-von-Miller-Gymnasiums“</small></h1>
<p class="register">${esc(satzung.register)}</p>
<main>
${satzung.paragrafen.map(paragraf).join('\n')}
<p class="fuss">${fein(satzung.stand)}</p>
</main>
</body></html>`;
fs.writeFileSync(D('drucksachen/satzung-druck.html'), druck);

/* 2: PDFs rendern */
(async () => {
  fs.mkdirSync(D('website/dokumente'), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto('file://' + D('drucksachen/satzung-druck.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: D('website/dokumente/satzung.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;padding:0 17mm;font:7px Helvetica,Arial,sans-serif;color:#8a93a1;display:flex;justify-content:space-between"><span>Satzung · Verein der Freunde des Oskar-von-Miller-Gymnasiums e.V.</span><span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span></div>'
  });

  // Formulare: Felder je Seite vermessen (A4 = 1122,52 CSS-Pixel hoch)
  const formulare = [
    ['drucksachen/beitrittserklaerung.html', 'website/dokumente/beitrittserklaerung.pdf', 'drucksachen/felder.json'],
    ['drucksachen/fragebogen.html', 'drucksachen/fragebogen.pdf', 'drucksachen/felder-fragebogen.json'],
  ];
  let anzahl = 0;
  for (const [quelle, ziel, json] of formulare) {
    await page.goto('file://' + D(quelle));
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: 'print' });
    const felder = await page.evaluate(() => {
      const SEITE = 297 * 96 / 25.4;
      return Array.from(document.querySelectorAll('[data-feld]')).map((el) => {
        const r = el.getBoundingClientRect(), y = r.top + window.scrollY, s = Math.floor(y / SEITE);
        return { name: el.dataset.feld, typ: el.dataset.typ || 'text', seite: s, x: r.left, y: y - s * SEITE, w: r.width, h: r.height };
      });
    });
    await page.pdf({ path: D(ziel), format: 'A4', printBackground: true, preferCSSPageSize: true });
    fs.writeFileSync(D(json), JSON.stringify({ pdf: ziel, felder }, null, 1));
    anzahl += felder.length;
  }
  await browser.close();
  console.log('Satzung, Beitrittserklärung und Fragebogen erzeugt,', anzahl, 'Formularfelder vermessen.');
})();
