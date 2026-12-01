"""Erzeugt die Logofamilie „Modern“ (klare Strichfassung und Kachel) als SVG.
Aufruf: python3 werkzeuge/logo.py   (benötigt fonttools, brotli, uharfbuzz)"""
import re, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import textpfad as t

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SCHRIFT = os.path.join(ROOT, 'assets/schriften')
JOST5 = os.path.join(SCHRIFT, 'jost-latin-500-normal.woff2')
JOST4 = os.path.join(SCHRIFT, 'jost-latin-400-normal.woff2')
AUS = os.path.join(ROOT, 'assets/logo'); os.makedirs(AUS, exist_ok=True)

BLAU, ZIEGEL, TINTE, WEISS = '#1c3d6e', '#9a4a26', '#141414', '#ffffff'
ZIEGEL_HELL = '#e3a07f'

roh = open(os.path.join(ROOT, 'assets/logos/bildzeichen-schwarz.svg')).read()
innen = re.search(r'(<svg x="0\.00" y="0\.00"[^>]*>)(.*)</svg>\s*</svg>\s*$', roh, re.S).group(2)
VB = (27, 228, 1319, 1292)

def turm(x, y, w, farbe, staerke=0.0, praefix='t'):
    """Zeichnung des Turms; staerke = zusätzliche Linienstärke in Zeichnungseinheiten."""
    h = w * VB[3] / VB[2]
    body = innen.replace('#141414', farbe).replace('m1_', praefix + '_')
    if staerke:
        body = body.replace('<g fill="%s">' % farbe, '<g fill="%s" stroke="%s" stroke-width="%g" stroke-linejoin="round">' % (farbe, farbe, staerke), 1)
    return '<svg x="%.2f" y="%.2f" width="%.2f" height="%.2f" viewBox="%d %d %d %d" overflow="hidden">%s</svg>' % (x, y, w, h, *VB, body), h

def kachel(x, y, T, grund, linie, staerke=0.0, radius=0.0, praefix='t'):
    pad = T * 0.085
    inner, h = turm(x + pad, y + pad + ((T - 2 * pad) - (T - 2 * pad) * VB[3] / VB[2]) / 2, T - 2 * pad, linie, staerke, praefix)
    r = ' rx="%.2f"' % radius if radius else ''
    return '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f"%s fill="%s"/>' % (x, y, T, T, r, grund) + inner

WORT = 'Freunde des OvMG'
WORT_A, WORT_B = 'Freunde des ', 'OvMG'
UNTER = 'FÖRDERVEREIN · OSKAR-VON-MILLER-GYMNASIUM'
SPERRUNG = 0.15

def textblock(x, y_top, S, farbe_text, farbe_linie, mitte=False, unter=True):
    """Wortmarke + Linie + Unterzeile. y_top = Oberkante der Versalien. Liefert (svg, breite, unterkante)."""
    cap = 0.70 * S
    w_a = t.breite(JOST4, WORT_A, S); w_wort = w_a + t.breite(JOST5, WORT_B, S)
    s2 = S * 0.205
    # Sperrung so wählen, dass die Unterzeile exakt so breit ist wie die Wortmarke
    sp = SPERRUNG
    base1 = y_top + cap
    linie_y = base1 + S * 0.24
    lw = max(1.2, S * 0.026)
    base2 = linie_y + lw / 2 + S * 0.20 + 0.70 * s2
    x0 = x - w_wort / 2 if mitte else x
    da, _ = t.text(JOST4, WORT_A, S, x0, base1); db, _ = t.text(JOST5, WORT_B, S, x0 + w_a, base1); d1 = da + ' ' + db
    out = ['<path fill="%s" d="%s"/>' % (farbe_text, d1)]
    unten = base1
    if unter:
        w2 = t.breite(JOST5, UNTER, s2, sp)
        if w2 > w_wort: sp = sp - (w2 - w_wort) / (len(UNTER) - 1) / s2
        d2, _ = t.text(JOST5, UNTER, s2, x0, base2, sperrung=sp)
        out.append('<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="%s"/>' % (x0, linie_y - lw / 2, w_wort, lw, farbe_linie))
        out.append('<path fill="%s" d="%s"/>' % (farbe_text, d2))
        unten = base2
    return ''.join(out), w_wort, unten

def datei(name, w, h, inhalt, label='Freunde des OvMG – Förderverein Oskar-von-Miller-Gymnasium'):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 %.2f %.2f" width="%.0f" height="%.0f" role="img" aria-label="%s"><title>%s</title>%s</svg>'
           % (w, h, w, h, label, label, inhalt))
    open(os.path.join(AUS, name), 'w').write(svg)

SCHEMEN = {
    # name: (kachel, turm, text, linie)
    'farbe':   (BLAU, WEISS, BLAU, ZIEGEL),
    'blau':    (BLAU, WEISS, BLAU, BLAU),            # einfarbig Dunkelblau (Stempel, einfarbiger Druck)
    'schwarz': (TINTE, WEISS, TINTE, TINTE),
    'negativ': (WEISS, BLAU, WEISS, ZIEGEL_HELL),   # auf Dunkelblau oder Fotos
    'weiss':   (WEISS, TINTE, WEISS, WEISS),         # auf Schwarz
}

T = 120
for sch, (k, tu, tx, li) in SCHEMEN.items():
    # 1 quer (Hauptlogo)
    S = 62.0
    cap = 0.7 * S
    blk, ww, unten = textblock(0, 0, S, tx, li)
    hoehe_block = unten
    y_top = (T - hoehe_block) / 2
    gap = T * 0.25
    blk, ww, unten = textblock(T + gap, y_top, S, tx, li)
    W = T + gap + ww
    datei('quer-%s.svg' % sch, W, T, kachel(0, 0, T, k, tu, staerke=7, praefix='q') + blk)

    # 2 kompakt (Kachel + Wortmarke, für Kopfzeilen)
    S2 = T * 0.56
    blk, ww, _ = textblock(0, 0, S2, tx, li, unter=False)
    gap2 = T * 0.22
    blk, ww, _ = textblock(T + gap2, (T - 0.7 * S2) / 2, S2, tx, li, unter=False)
    datei('kompakt-%s.svg' % sch, T + gap2 + ww, T, kachel(0, 0, T, k, tu, staerke=9, praefix='k') + blk)

    # 3 hoch (zentriert)
    S3 = 64.0
    _, ww3, unten3 = textblock(0, 0, S3, tx, li, mitte=True)
    T3 = 150
    W3 = max(ww3, T3)
    y_text = T3 + 44
    blk, _, unten3 = textblock(W3 / 2, y_text, S3, tx, li, mitte=True)
    datei('hoch-%s.svg' % sch, W3, unten3 + 2, kachel((W3 - T3) / 2, 0, T3, k, tu, staerke=5, praefix='h') + blk)

    # 4 Bildzeichen (Kachel, eckig)
    datei('zeichen-%s.svg' % sch, T, T, kachel(0, 0, T, k, tu, staerke=6, praefix='z'), 'Turmzeichen – Freunde des OvMG')

def icon(name, T, staerke, radius, crop, praefix, grund=BLAU):
    body = innen.replace('#141414', WEISS).replace('m1_', praefix + '_')
    body = body.replace('<g fill="%s">' % WEISS, '<g fill="%s" stroke="%s" stroke-width="%g" stroke-linejoin="round">' % (WEISS, WEISS, staerke), 1)
    x, y, w = crop
    inner = '<svg x="0" y="0" width="%d" height="%d" viewBox="%g %g %g %g" overflow="hidden">%s</svg>' % (T, T, x, y, w, w, body)
    datei(name, T, T, '<rect width="%d" height="%d" rx="%g" fill="%s"/>' % (T, T, radius, grund) + inner, 'Freunde des OvMG')

icon('icon-turm.svg', 192, 14, 40, (560, 150, 880), 'a')
icon('favicon-turm.svg', 64, 30, 13, (600, 190, 800), 'b')
icon('icon-turm-tinte.svg', 192, 14, 40, (560, 150, 880), 'c', TINTE)
icon('favicon-turm-tinte.svg', 64, 30, 13, (600, 190, 800), 'd', TINTE)
# Strichfassung („klar“): historische Linienzeichnung ohne Kachel – Standard auf der Website
TW = T * VB[2] / VB[3]
KLAR = {
    'klar':        (TINTE, TINTE, TINTE),         # Standard: Tinte
    'klar-blau':   (BLAU, BLAU, ZIEGEL),          # Dunkelblau mit ziegelroter Linie
    'klar-weiss':  (WEISS, WEISS, WEISS),         # auf dunklen Flächen und Fotos
}
for sch, (tu, tx, li) in KLAR.items():
    # quer
    S = 62.0
    _, ww, unten = textblock(0, 0, S, tx, li)
    gap = T * 0.25
    blk, ww, _ = textblock(TW + gap, (T - unten) / 2, S, tx, li)
    datei('quer-%s.svg' % sch, TW + gap + ww, T, turm(0, 0, TW, tu, 4, 'q')[0] + blk)
    # kompakt (kräftigere Linien für kleine Größen)
    S2 = T * 0.56
    gap2 = T * 0.22
    blk, ww, _ = textblock(TW + gap2, (T - 0.7 * S2) / 2, S2, tx, li, unter=False)
    datei('kompakt-%s.svg' % sch, TW + gap2 + ww, T, turm(0, 0, TW, tu, 10, 'k')[0] + blk)
    # hoch
    S3 = 64.0
    _, ww3, _ = textblock(0, 0, S3, tx, li, mitte=True)
    T3 = 150; TW3 = T3 * VB[2] / VB[3]; W3 = max(ww3, TW3)
    blk, _, unten3 = textblock(W3 / 2, T3 + 44, S3, tx, li, mitte=True)
    datei('hoch-%s.svg' % sch, W3, unten3 + 2, turm((W3 - TW3) / 2, 0, TW3, tu, 3, 'h')[0] + blk)
    # Zeichen
    datei('zeichen-%s.svg' % sch, TW, T, turm(0, 0, TW, tu, 4, 'z')[0], 'Turmzeichen – Freunde des OvMG')

# Kopfzeilen-Fassung: Unterzeile in normaler Schreibweise und deutlich größer, damit sie auch bei ~50 px Höhe lesbar bleibt
UNTER_KOPF = 'Förderverein des Oskar-von-Miller-Gymnasiums'
def kopfblock(x, y_top, S, tx, li):
    w_a = t.breite(JOST4, WORT_A, S); ww = w_a + t.breite(JOST5, WORT_B, S)
    base1 = y_top + 0.7 * S
    lw = max(1.2, S * 0.03); linie_y = base1 + S * 0.2
    s2 = S * 0.44
    w2 = t.breite(JOST4, UNTER_KOPF, s2)
    base2 = linie_y + lw / 2 + S * 0.14 + 0.7 * s2
    da, _ = t.text(JOST4, WORT_A, S, x, base1); db, _ = t.text(JOST5, WORT_B, S, x + w_a, base1)
    d2, _ = t.text(JOST4, UNTER_KOPF, s2, x, base2)
    return ('<path fill="%s" d="%s %s"/>' % (tx, da, db) +
            '<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" fill="%s"/>' % (x, linie_y - lw / 2, max(ww, w2), lw, li) +
            '<path fill="%s" d="%s"/>' % (tx, d2)), max(ww, w2), base2 + 0.22 * s2

KOPF = {
    'klar':       ('strich', TINTE, TINTE, TINTE),
    'klar-blau':  ('strich', BLAU, BLAU, ZIEGEL),
    'klar-weiss': ('strich', WEISS, WEISS, WEISS),
    'farbe':      ('kachel', (BLAU, WEISS), BLAU, ZIEGEL),
    'blau':       ('kachel', (BLAU, WEISS), BLAU, BLAU),
    'schwarz':    ('kachel', (TINTE, WEISS), TINTE, TINTE),
    'negativ':    ('kachel', (WEISS, BLAU), WEISS, ZIEGEL_HELL),
    'weiss':      ('kachel', (WEISS, TINTE), WEISS, WEISS),
}
for sch, (art, tu, tx, li) in KOPF.items():
    S = 50.0
    _, ww, unten = kopfblock(0, 0, S, tx, li)
    if art == 'strich':
        zw = T * VB[2] / VB[3]; zeichen = turm(0, 0, zw, tu, 6, 'p')[0]
    else:
        zw = T; zeichen = kachel(0, 0, T, tu[0], tu[1], staerke=7, praefix='p')
    gap = T * 0.2
    blk, ww, _ = kopfblock(zw + gap, (T - unten) / 2, S, tx, li)
    datei('kopf-%s.svg' % sch, zw + gap + ww, T, zeichen + blk)

# App-Icon / Favicon: abgerundet, Linien kräftiger für kleine Größen
datei('icon-farbe.svg', 192, 192, kachel(0, 0, 192, BLAU, WEISS, staerke=9, radius=38, praefix='i'), 'Freunde des OvMG')

print('ok', sorted(os.listdir(AUS)))
