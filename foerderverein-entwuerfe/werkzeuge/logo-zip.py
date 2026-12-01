"""Packt alle Logo-Dateien (SVG und PNG) mit einer kurzen Anleitung in assets/logo/freunde-ovmg-logo.zip."""
import os, zipfile
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'logo')
LIESMICH = """Logo – Freunde des OvMG e.V.
=============================

Formen
  quer      Hauptlogo: Turm links, Name rechts
  kopf      für Website-Kopfzeilen: Unterzeile in normaler Schrift, auch klein lesbar
  kompakt   ohne Unterzeile, für sehr kleine Flächen
  hoch      Turm oben, Name darunter
  zeichen   nur der Turm
  icon-…    App-Icon, favicon-… Browser-Symbol

Farben
  klar          Standard: feine Linien in Tinte, ohne Fläche
  klar-blau     Dunkelblau mit ziegelroter Linie
  klar-weiss    für dunkle Flächen und Fotos
  farbe         Turm weiß auf dunkelblauer Kachel
  blau          wie farbe, komplett einfarbig Dunkelblau
  schwarz       Turm weiß auf schwarzer Kachel
  negativ       für dunkelblaue Flächen
  weiss         für schwarze Flächen

Dateien
  SVG  für Druckerei, Website, Grafikprogramme (verlustfrei skalierbar)
  PNG  für Word, PowerPoint, E-Mail (transparenter Hintergrund, 1600 px)

Farbwerte
  Dunkelblau  #1C3D6E   RGB 28 61 110
  Ziegelrot   #9A4A26   RGB 154 74 38
  Tinte       #15202F   RGB 21 32 47
"""
# PNGs verlustarm verkleinern (Palette mit Transparenz)
from PIL import Image
for f in os.listdir(os.path.join(DIR, 'png')):
    pfad = os.path.join(DIR, 'png', f)
    im = Image.open(pfad).convert('RGBA')
    im.quantize(colors=96, method=Image.Quantize.FASTOCTREE).save(pfad, optimize=True)

ziel = os.path.join(DIR, 'freunde-ovmg-logo.zip')
with zipfile.ZipFile(ziel, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('LIESMICH.txt', LIESMICH)
    for f in sorted(os.listdir(DIR)):
        if f.endswith('.svg') and f != 'favicon.svg':
            z.write(os.path.join(DIR, f), 'SVG/' + f)
    for f in sorted(os.listdir(os.path.join(DIR, 'png'))):
        z.write(os.path.join(DIR, 'png', f), 'PNG/' + f)
print('ZIP:', round(os.path.getsize(ziel) / 1024), 'KB')
