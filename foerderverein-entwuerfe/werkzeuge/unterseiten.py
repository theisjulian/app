"""Baut website/satzung.html und website/impressum.html mit Kopf, Fuß und Entwurfsleiste der Startseite.
Danach: node drucksachen/erzeugen.js (füllt den Satzungstext ein)."""
import os, re
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'website')
s = open(os.path.join(W, 'index.html'), encoding='utf-8').read()

def teil(start, ende):
    a = s.index(start); b = s.index(ende, a) + len(ende); return s[a:b]

kopf = teil('<header class="kopf">', '</header>').replace('href="#start"', 'href="index.html"')
fuss = teil('<footer class="fuss">', '</footer>')
for a in ['verein', 'haus', 'foerderung', 'spenden', 'kontakt', 'mitglied']:
    kopf = kopf.replace('href="#%s"' % a, 'href="index.html#%s"' % a)
    fuss = fuss.replace('href="#%s"' % a, 'href="index.html#%s"' % a)
rest = teil('<button class="hoch"', '<script src="website.js"></script>')
head = s[:s.index('<body>')]

def seite(titel, beschreibung, inhalt, aktiv):
    h = re.sub(r'<title>.*?</title>', '<title>%s · Freunde des OvMG e.V.</title>' % titel, head)
    h = re.sub(r'<meta name="description" content=".*?">', '<meta name="description" content="%s">' % beschreibung, h)
    r = rest.replace('<a class="an" href="index.html" aria-current="page">Startseite</a>', '<a href="index.html">Startseite</a>')
    if aktiv: r = r.replace('<a href="%s">' % aktiv, '<a class="an" href="%s" aria-current="page">' % aktiv)
    return h + '<body>\n<div class="fortschritt" aria-hidden="true"></div>\n\n' + kopf + '\n\n' + inhalt + '\n\n' + fuss + '\n\n' + r + '\n</body>\n</html>\n'

SATZUNG = '''<main>
<section class="satzung-kopf">
  <div class="wrap">
    <div>
      <p class="ueber">Satzung</p>
      <h1 class="h1" style="font-size: clamp(36px, 4.4vw, 60px)">Satzung des Vereins der Freunde des <em>Oskar-von-Miller-Gymnasiums</em></h1>
      <p>Amtsgericht München VR 13730 · Fassung vom 7. April 2016</p>
    </div>
    <div class="knoepfe">
      <a class="knopf" href="dokumente/satzung.pdf" download><svg class="runter vorn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M7 11l5 5 5-5M5 20h14"/></svg>Als PDF laden</a>
    </div>
  </div>
</section>
<section class="satzung-inhalt">
  <div class="wrap">
    <nav class="toc" aria-label="Inhalt der Satzung"><h2>Inhalt</h2><!-- INHALT:START --><!-- INHALT:ENDE --></nav>
    <article class="satzung-text">
<!-- SATZUNG:START -->
<!-- SATZUNG:ENDE -->
    </article>
  </div>
</section>
</main>'''

IMPRESSUM = '''<main>
<section class="satzung-kopf">
  <div class="wrap">
    <div>
      <p class="ueber">Rechtliches</p>
      <h1 class="h1" style="font-size: clamp(36px, 4.4vw, 60px)">Impressum</h1>
      <p>Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)</p>
    </div>
  </div>
</section>
<section class="satzung-inhalt">
  <div class="wrap">
    <nav class="toc" aria-label="Inhalt"><h2>Inhalt</h2><ol>
      <li><a href="#anbieter">Anbieter</a></li>
      <li><a href="#vertretung">Vertretung</a></li>
      <li><a href="#kontaktdaten">Kontakt</a></li>
      <li><a href="#register">Registereintrag</a></li>
      <li><a href="#verantwortlich">Verantwortlich für den Inhalt</a></li>
      <li><a href="#website">Gestaltung und Umsetzung</a></li>
      <li><a href="#bilder">Bildnachweis</a></li>
    </ol></nav>
    <article class="satzung-text impressum">
      <section id="anbieter"><h2>Anbieter</h2>
        <p>Verein der Freunde des Oskar-von-Miller-Gymnasiums e.V.<br>c/o Oskar-von-Miller-Gymnasium<br>Siegfriedstraße 22<br>80803 München</p></section>
      <section id="vertretung"><h2>Vertreten durch den Vorstand</h2>
        <p>Christian J. Hartmann (Vorsitzender)<br>Maximilian Ring (stellvertretender Vorsitzender)</p>
        <p class="klein">Vorstand im Sinne des § 26 BGB; jedes Vorstandsmitglied ist einzelvertretungsberechtigt (§ 5 Abs. 2 und 3 der Satzung).</p></section>
      <section id="kontaktdaten"><h2>Kontakt</h2>
        <p>E-Mail: <a class="link" href="mailto:vorstand@freunde-ovmg.de">vorstand@freunde-ovmg.de</a><br>Telefon: <span class="platzhalter">[Telefonnummer]</span></p></section>
      <section id="register"><h2>Registereintrag</h2>
        <p>Eingetragen im Vereinsregister<br>Registergericht: Amtsgericht München<br>Registernummer: VR 13730</p></section>
      <section id="verantwortlich"><h2>Verantwortlich für den Inhalt</h2>
        <p>nach § 18 Abs. 2 Medienstaatsvertrag (MStV):<br>Christian J. Hartmann<br>Anschrift wie oben</p></section>
      <section id="website"><h2>Gestaltung und Umsetzung</h2>
        <p>Julian Theis<br><a class="link" href="https://theisapps.de" rel="noopener">theisapps.de</a></p></section>
      <section id="bilder"><h2>Bildnachweis</h2>
        <p>Fotos: Britta Mangold<br>Historische Aufnahme des Schulhauses: <span class="platzhalter">[Quelle]</span></p></section>
    </article>
  </div>
</section>
</main>'''

open(os.path.join(W, 'satzung.html'), 'w', encoding='utf-8').write(seite('Satzung', 'Satzung des Vereins der Freunde des Oskar-von-Miller-Gymnasiums e.V. in der Fassung vom 7. April 2016.', SATZUNG, 'satzung.html'))
open(os.path.join(W, 'impressum.html'), 'w', encoding='utf-8').write(seite('Impressum', 'Impressum des Vereins der Freunde des Oskar-von-Miller-Gymnasiums e.V.', IMPRESSUM, None))
print('Unterseiten gebaut')
