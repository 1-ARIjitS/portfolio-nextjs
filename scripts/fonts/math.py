# /// script
# dependencies = ["fonttools[woff]"]
# ///
"""Cuts STIX Two Math (OFL) down to the signs the articles use: 36 KB instead of 1.5 MB. A sign that is missing here is set in
the visitor's own maths font, so add new ones to SIGNS after writing new formulas.

usage: uv run scripts/fonts/math.py STIXTwoMath-Regular.ttf   (from github.com/google/fonts, ofl/stixtwomath)
"""
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

SIGNS = "0123456789√()+,./01234568<=ABCEFGHKLMNOPQRSTUVWX[]abcdefghijklmnopqrstuvwxyz{| ×βγθμπσϵ…′⁡ℎℒℝ→∈∑−∗∞≥≪≫⊙⊤⋅𝐞𝐴𝐵𝐸𝐾𝑀𝑁𝑂𝑃𝑄𝑆𝑇𝑉𝑊𝑋𝑏𝑑𝑒𝑓𝑔𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑠𝑡𝑣𝑤𝑥𝑦𝑧𝛽𝛾𝜃𝜇𝜋𝜎𝜖"

font = TTFont(sys.argv[1])
options = subset.Options(layout_features=["ssty"], hinting=False)
cutter = subset.Subsetter(options)
cutter.populate(text=SIGNS)
cutter.subset(font)

# Only the small root sign stays: for every root Chrome keeps room for the widest one in the font, which leaves a gap behind
# small ones. A formula with something tall under its root needs the others back: remove these lines then.
variants = font["MATH"].table.MathVariants
root = font.getBestCmap()[ord("√")]
sizes = variants.VertGlyphConstruction[variants.VertGlyphCoverage.glyphs.index(root)]
sizes.MathGlyphVariantRecord = sizes.MathGlyphVariantRecord[:1]
sizes.VariantCount = 1
sizes.GlyphAssembly = None

font.flavor = "woff2"
font.save("src/app/fonts/math.woff2")
