/* Exportiert alle Logo-SVGs als PNG (transparent, lange Seite 1600 px) und packt alles in ein ZIP.
   Aufruf: node werkzeuge/logo-png.js   (danach: python3 werkzeuge/logo-zip.py) */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const DIR = path.join(__dirname, '..', 'assets', 'logo');
const AUS = path.join(DIR, 'png');
(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage();
  const dateien = fs.readdirSync(DIR).filter((f) => f.endsWith('.svg') && f !== 'favicon.svg');
  for (const f of dateien) {
    const svg = fs.readFileSync(path.join(DIR, f), 'utf8');
    const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const w = +m[1], h = +m[2], k = 1600 / Math.max(w, h);
    const W = Math.round(w * k), H = Math.round(h * k);
    await p.setViewportSize({ width: W, height: H });
    await p.setContent('<html><body style="margin:0;background:transparent">' + svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="' + W + '" height="' + H + '"') + '</body></html>');
    await p.screenshot({ path: path.join(AUS, f.replace('.svg', '.png')), omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  }
  await b.close();
  console.log(dateien.length, 'PNG-Dateien erzeugt');
})();
