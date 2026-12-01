"""Text -> SVG-Pfad mit HarfBuzz-Kerning (fontTools + uharfbuzz)."""
import io, functools
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

@functools.lru_cache(None)
def lade(pfad):
    f = TTFont(pfad); b = io.BytesIO(); f.flavor = None; f.save(b)
    data = b.getvalue(); f = TTFont(io.BytesIO(data))
    face = hb.Face(data); font = hb.Font(face)
    return f, font

def metrik(pfad):
    f, _ = lade(pfad); upm = f['head'].unitsPerEm; os2 = f['OS/2']
    return dict(upm=upm, cap=os2.sCapHeight, x=os2.sxHeight, asc=f['hhea'].ascent, desc=f['hhea'].descent)

def text(pfad, s, groesse, x=0, y=0, sperrung=0.0, features=None):
    """liefert (d, breite). y = Grundlinie. sperrung in em."""
    f, font = lade(pfad); upm = f['head'].unitsPerEm; k = groesse / upm
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties()
    hb.shape(font, buf, features or {"kern": True, "liga": True})
    gs = f.getGlyphSet(); order = f.getGlyphOrder()
    d = []; cx = 0
    n = len(buf.glyph_infos)
    for i, (info, pos) in enumerate(zip(buf.glyph_infos, buf.glyph_positions)):
        name = order[info.codepoint]
        pen = SVGPathPen(gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
        tp = TransformPen(pen, (k, 0, 0, -k, x + (cx + pos.x_offset) * k, y - pos.y_offset * k))
        gs[name].draw(tp); d.append(pen.getCommands())
        cx += pos.x_advance + (sperrung * upm if i < n - 1 else 0)
    return ' '.join(p for p in d if p), cx * k

def breite(pfad, s, groesse, sperrung=0.0):
    return text(pfad, s, groesse, sperrung=sperrung)[1]
