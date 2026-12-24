"""Cut Archivo down to the characters site.css asks for, and write public/fonts/Archivo.woff2.

    python3 -m venv .venv-fonts && .venv-fonts/bin/pip install fonttools==4.67.0 brotli==1.2.1
    .venv-fonts/bin/python scripts/font.py            # write the font
    .venv-fonts/bin/python scripts/font.py --check    # exit 1 if the font in public/ is not what this makes

The @font-face `unicode-range` in src/styles/site.css is the list of characters. tests/site.test.mjs fails when a page uses
one outside it: add it to the range, then run this. Same input, same bytes.
"""
import io
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables import ttProgram

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/fonts/Archivo.woff2"
PREP = b"\xb8\x01\xff\x85\xb0\x04\x8d"  # the dropout control unhinted Google fonts carry

css = re.sub(r"\s+", " ", (ROOT / "src/styles/site.css").read_text())
ranges = re.findall(r"U\+([0-9A-F]+)(?:-([0-9A-F]+))?", re.search(r"unicode-range: ([^;}]+)", css)[1])
wanted = {c for lo, hi in ranges for c in range(int(lo, 16), int(hi or lo, 16) + 1)}

# The original bounding box and glyph names stay: Chrome on macOS draws small text differently without them.
font = TTFont(ROOT / "scripts/Archivo.original.woff2", recalcBBoxes=False, recalcTimestamp=False)
o = subset.Options()
o.layout_features = sorted((set(o.layout_features) - {"frac", "numr", "dnom"}) | {"tnum"})  # tnum: tabular figures in site.css
o.hinting, o.glyph_names, o.notdef_outline, o.name_legacy, o.recalc_timestamp = False, True, True, True, False
o.name_IDs, o.name_languages, o.flavor = ["*"], ["*"], "woff2"
s = subset.Subsetter(o)
s.populate(unicodes=wanted)
s.subset(font)
font["prep"] = newTable("prep")
font["prep"].program = ttProgram.Program()
font["prep"].program.fromBytecode(PREP)
font.flavor = "woff2"
made = io.BytesIO()
font.save(made)

same = OUT.exists() and OUT.read_bytes() == made.getvalue()
print(f"{len(made.getvalue())} bytes,", "unchanged" if same else "different")
if "--check" in sys.argv:
    sys.exit(not same)
OUT.write_bytes(made.getvalue())
