"""Macht die Formulare (Beitrittserklärung, Fragebogen) am Computer ausfüllbar.
Liest die von erzeugen.js vermessenen Positionen aus drucksachen/felder*.json."""
import json, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import (ArrayObject, BooleanObject, DictionaryObject, FloatObject, NameObject,
                           NumberObject, TextStringObject, DecodedStreamObject)

HIER = os.path.dirname(os.path.abspath(__file__))
PX = 0.75                      # 1 CSS-Pixel = 0,75 pt
HOEHE = 841.89                 # A4 in pt
TOOLTIP = {
    'titel': 'Titel', 'vorname': 'Vorname', 'name': 'Name', 'strasse': 'Straße und Hausnummer', 'plz': 'PLZ',
    'ort': 'Ort', 'geburtsdatum': 'Geburtsdatum', 'beruf': 'Beruf', 'email': 'E-Mail-Adresse',
    'berufstaetig': 'Berufstätig – Jahresbeitrag 30 €', 'in_ausbildung': 'In Ausbildung – Jahresbeitrag 10 €',
    'ort_datum': 'Ort, Datum',
}

def ausfuellbar(quelle):
    daten = json.load(open(quelle))
    PDF = os.path.join(HIER, '..', daten['pdf'])
    felder = daten['felder']
    w = PdfWriter(clone_from=PdfReader(PDF))

    def stream(writer, inhalt, bbox, ressourcen=None):
        s = DecodedStreamObject()
        s.set_data(inhalt.encode('latin-1'))
        s.update({NameObject('/Type'): NameObject('/XObject'), NameObject('/Subtype'): NameObject('/Form'),
                  NameObject('/BBox'): ArrayObject([FloatObject(v) for v in bbox])})
        if ressourcen is not None:
            s[NameObject('/Resources')] = ressourcen
        return writer._add_object(s)

    helv = DictionaryObject({NameObject('/Type'): NameObject('/Font'), NameObject('/Subtype'): NameObject('/Type1'),
                             NameObject('/BaseFont'): NameObject('/Helvetica'), NameObject('/Encoding'): NameObject('/WinAnsiEncoding')})
    zadb = DictionaryObject({NameObject('/Type'): NameObject('/Font'), NameObject('/Subtype'): NameObject('/Type1'),
                             NameObject('/BaseFont'): NameObject('/ZapfDingbats')})
    zadb_ref = w._add_object(zadb)
    dr = DictionaryObject({NameObject('/Font'): DictionaryObject({NameObject('/Helv'): w._add_object(helv), NameObject('/ZaDb'): zadb_ref})})
    haken_res = DictionaryObject({NameObject('/Font'): DictionaryObject({NameObject('/ZaDb'): zadb_ref})})

    refs = ArrayObject()
    for f in felder:
        seite = w.pages[f.get('seite', 0)]
        annots = seite.get('/Annots') or ArrayObject()
        x0 = f['x'] * PX; x1 = (f['x'] + f['w']) * PX
        y1 = HOEHE - f['y'] * PX; y0 = HOEHE - (f['y'] + f['h']) * PX
        if f['typ'] in ('text', 'mehrzeilig'):
            y0 += 1.2                                                   # über der Linie bleiben
            rect = [x0, y0, x1, y1]
            feld = DictionaryObject({
                NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Widget'),
                NameObject('/FT'): NameObject('/Tx'), NameObject('/T'): TextStringObject(f['name']),
                NameObject('/TU'): TextStringObject(TOOLTIP.get(f['name'], f['name'])),
                NameObject('/Rect'): ArrayObject([FloatObject(v) for v in rect]),
                NameObject('/F'): NumberObject(4), NameObject('/Ff'): NumberObject(4096 if f['typ'] == 'mehrzeilig' else 0),
                NameObject('/DA'): TextStringObject('/Helv %s Tf 0.08 0.13 0.18 rg' % ('9.5' if f['typ'] == 'mehrzeilig' else '10.5')),
                NameObject('/MK'): DictionaryObject(),
                NameObject('/P'): seite.indirect_reference,
            })
        else:
            pad = 0.6
            rect = [x0 + pad, y0 + pad, x1 - pad, y1 - pad]
            b = rect[2] - rect[0]; hh = rect[3] - rect[1]
            # Haken als Vektorpfad – sieht in jedem PDF-Programm gleich aus
            an = stream(w, 'q 0.11 0.24 0.43 RG 1.6 w 1 J 1 j %.2f %.2f m %.2f %.2f l %.2f %.2f l S Q'
                        % (b * 0.2, hh * 0.52, b * 0.42, hh * 0.26, b * 0.82, hh * 0.78), [0, 0, b, hh], haken_res)
            aus = stream(w, '', [0, 0, b, hh])
            feld = DictionaryObject({
                NameObject('/Type'): NameObject('/Annot'), NameObject('/Subtype'): NameObject('/Widget'),
                NameObject('/FT'): NameObject('/Btn'), NameObject('/T'): TextStringObject(f['name']),
                NameObject('/TU'): TextStringObject(TOOLTIP.get(f['name'], f['name'])),
                NameObject('/Rect'): ArrayObject([FloatObject(v) for v in rect]),
                NameObject('/F'): NumberObject(4), NameObject('/V'): NameObject('/Off'), NameObject('/AS'): NameObject('/Off'),
                NameObject('/DA'): TextStringObject('/ZaDb 0 Tf 0.11 0.24 0.43 rg'),
                NameObject('/MK'): DictionaryObject({NameObject('/CA'): TextStringObject('4')}),
                NameObject('/AP'): DictionaryObject({NameObject('/N'): DictionaryObject({NameObject('/Ja'): an, NameObject('/Off'): aus})}),
                NameObject('/P'): seite.indirect_reference,
            })
        ref = w._add_object(feld)
        annots.append(ref); refs.append(ref)
        seite[NameObject('/Annots')] = annots

    w._root_object[NameObject('/AcroForm')] = DictionaryObject({
        NameObject('/Fields'): refs, NameObject('/NeedAppearances'): BooleanObject(True),
        NameObject('/DR'): dr, NameObject('/DA'): TextStringObject('/Helv 10.5 Tf 0 g'),
    })
    w.add_metadata({'/Title': daten.get('titel', os.path.basename(PDF)), '/Author': 'Verein der Freunde des Oskar-von-Miller-Gymnasiums e.V.'})
    with open(PDF, 'wb') as fh:
        w.write(fh)
    print(os.path.basename(PDF) + ':', len(refs), 'Formularfelder')


for name in sorted(os.listdir(HIER)):
    if name.startswith('felder') and name.endswith('.json'):
        ausfuellbar(os.path.join(HIER, name))
