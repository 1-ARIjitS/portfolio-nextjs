"""Transformer encoder-decoder diagram with exact, shared coordinates.

usage: python3 transformer-diagram.py cover <out.svg>     # 1600x900 blog cover
       python3 transformer-diagram.py video <out.js>      # grouped SVG as window.ARCH_SVG for the video pages
"""
import json
import re
import sys

CE, CD = 750, 1250          # encoder / decoder column centres
HW = 140                    # half box width
RES = 160                   # residual rail offset from centre
PAD = 175                   # half panel width
GAP_X = 1000                # memory route through the gap between stacks

out = []
w = out.append
VIDEO = sys.argv[1] == "video"

def g(name):
    if VIDEO: w(f'<g id="{name}">')

def eg():
    if VIDEO: w('</g>')

def box(c, y, h, cls, label, sub=None):
    w(f'<rect x="{c-HW}" y="{y}" width="{2*HW}" height="{h}" rx="9" class="{cls}"/>')
    w(f'<text x="{c}" y="{y+h/2+6.5}" text-anchor="middle" class="lbl">{label}</text>')

def arrow(d, cls="flow"):
    w(f'<path d="{d}" class="{cls}"/>')

def dot(x, y, cls="jd"):
    w(f'<circle cx="{x}" cy="{y}" r="3.5" class="{cls}"/>')

def pe(c, side):
    # positional-encoding sinusoid joined to the ⊕ node
    ix = c + side * 72
    w(f'<path d="M{c + side*54} 692H{c + side*14}" class="flow"/>')
    w(f'<circle cx="{ix}" cy="692" r="18" class="pe"/>')
    w(f'<path d="M{ix-11} 692C{ix-7} 680 {ix-3} 680 {ix} 692S{ix+7} 704 {ix+11} 692" class="sine"/>')
    tx, anchor = (ix + side*28, "end" if side < 0 else "start")
    w(f'<text x="{tx}" y="687" text-anchor="{anchor}" class="sm">Positional</text>')
    w(f'<text x="{tx}" y="706" text-anchor="{anchor}" class="sm">encoding</text>')
    w(f'<circle cx="{c}" cy="692" r="14" class="add"/>')
    w(f'<path d="M{c-7} 692H{c+7}M{c} 685V699" class="plus"/>')

def qkv(c):
    # stream from ⊕ splits into Q, K, V
    arrow(f"M{c} 678V604")
    arrow(f"M{c} 628H{c-80}V604")
    arrow(f"M{c} 628H{c+80}V604")
    dot(c, 628)

def res1(c, side):
    # residual branch peels off below the split
    arrow(f"M{c} 644H{c+side*RES}V517H{c+side*HW}", "res")
    dot(c, 644, "rd")

w('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-labelledby="t d">')
w('<title id="t">The Transformer encoder–decoder architecture</title>')
w('<desc id="d">Encoder: input embedding plus positional encoding, then N layers of multi-head self-attention and feed-forward, each followed by add and norm with a residual connection. Decoder: output embedding plus positional encoding, then N layers of masked multi-head self-attention, multi-head cross-attention over the encoder output, and feed-forward, each followed by add and norm. A final linear layer and softmax give output probabilities.</desc>')
w('''<defs>
<marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0a0a0a"/></marker>
<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#948e84"/></marker>
<marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0a0a0a"/></marker>
<style>
text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Helvetica,Arial,sans-serif;fill:#0a0a0a}
.eb{font-size:15px;font-weight:600;letter-spacing:2.6px;fill:#5a554d}
.h1{font-size:52px;font-weight:650;letter-spacing:-1.4px}
.h1m{font-size:52px;font-weight:650;letter-spacing:-1.4px;fill:#948e84}
.lead{font-size:19px;fill:#5a554d}
.lbl{font-size:18.5px;font-weight:600}
.sm{font-size:14.5px;fill:#5a554d}
.tag{font-size:13px;font-weight:700;letter-spacing:1.6px;fill:#5a554d}
.qkv{font-size:13px;font-weight:700;fill:#0a0a0a;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.nx{font-size:24px;font-weight:650;fill:#0a0a0a}
.panel{fill:#fdfcf9;stroke:#d8d2c6;stroke-width:1.75}
.att{fill:#e8e3d8;stroke:#aaa294;stroke-width:1.75}
.ffn{fill:#f4ecda;stroke:#cfb98a;stroke-width:1.75}
.norm{fill:#ffffff;stroke:#cbc4b7;stroke-width:1.75}
.emb{fill:#efebe1;stroke:#cbc4b7;stroke-width:1.75}
.head{fill:#ebe6db;stroke:#bcb5a8;stroke-width:1.75}
.flow{fill:none;stroke:#0a0a0a;stroke-width:2;stroke-linejoin:round;marker-end:url(#ai)}
.res{fill:none;stroke:#948e84;stroke-width:1.75;stroke-linejoin:round;marker-end:url(#ar)}
.mem{fill:none;stroke:#0a0a0a;stroke-width:2.5;stroke-linejoin:round;marker-end:url(#ab)}
.jd{fill:#0a0a0a}.rd{fill:#948e84}.bd{fill:#0a0a0a}
.add{fill:#ffffff;stroke:#0a0a0a;stroke-width:2}
.plus{stroke:#0a0a0a;stroke-width:2;stroke-linecap:round}
.pe{fill:#ffffff;stroke:#cbc4b7;stroke-width:1.75}
.sine{fill:none;stroke:#0a0a0a;stroke-width:2;stroke-linecap:round}
</style>
</defs>''')
if not VIDEO:
    w('<rect width="1600" height="900" fill="#f9f7f0"/>')
    # ---- left editorial column
    w('<text x="72" y="150" class="eb">ARCHITECTURE NOTES</text>')
    w('<text x="72" y="214" class="h1">The Transformer,</text>')
    w('<text x="72" y="274" class="h1m">end to end</text>')
    for i, line in enumerate(["An encoder turns the source sentence into", "memory; a decoder attends to that memory", "while it generates one token at a time."]):
        w(f'<text x="72" y="{334 + i*28}" class="lead">{line}</text>')
    legend = [("att", "Multi-head attention"), ("ffn", "Position-wise feed-forward"), ("norm", "Add &amp; Norm (residual + LayerNorm)")]
    for i, (cls, label) in enumerate(legend):
        y = 452 + i * 38
        w(f'<rect x="72" y="{y}" width="30" height="20" rx="5" class="{cls}"/>')
        w(f'<text x="116" y="{y+15}" class="sm">{label}</text>')
    for i, (cls, label) in enumerate([("res", "Residual connection"), ("mem", "Encoder output → decoder keys &amp; values")]):
        y = 452 + (3 + i) * 38 + 10
        w(f'<path d="M72 {y}H100" class="{cls}"/>')
        w(f'<text x="116" y="{y+5}" class="sm">{label}</text>')
    w('<text x="72" y="842" class="sm">After Vaswani et al., “Attention Is All You Need” (2017), post-LN.</text>')

w('<g transform="translate(0 12)">')

# ---- panels and repeat counts
g("s-encstack")
w(f'<rect x="{CE-PAD}" y="354" width="{2*PAD}" height="306" rx="18" class="panel"/>')
w(f'<text x="{CE-PAD-16}" y="{(354+660)/2+8}" text-anchor="end" class="nx">N×</text>')
eg(); g("s-decstack")
w(f'<rect x="{CD-PAD}" y="192" width="{2*PAD}" height="468" rx="18" class="panel"/>')
w(f'<text x="{CD+PAD+16}" y="{(192+660)/2+8}" class="nx">×N</text>')
eg()

# ---- encoder (bottom → top)
g("s-inputs")
w(f'<text x="{CE}" y="830" text-anchor="middle" class="tag">INPUTS</text>')
arrow(f"M{CE} 812V772")
box(CE, 728, 44, "emb", "Input embedding")
arrow(f"M{CE} 728V706")
eg(); g("s-encpe")
pe(CE, -1)
eg(); g("s-encatt")
qkv(CE)
box(CE, 556, 48, "att", "Multi-head attention")
eg(); g("s-encan1")
res1(CE, -1)
arrow(f"M{CE} 556V534")
box(CE, 500, 34, "norm", "Add &amp; Norm")
eg(); g("s-encffn")
arrow(f"M{CE} 500V470")
arrow(f"M{CE} 485H{CE-RES}V389H{CE-HW}", "res"); dot(CE, 485, "rd")
box(CE, 428, 42, "ffn", "Feed forward")
arrow(f"M{CE} 428V406")
box(CE, 372, 34, "norm", "Add &amp; Norm")
eg()

# ---- encoder memory → decoder cross-attention (V, K)
g("s-memory")
arrow(f"M{CE} 372V320H{GAP_X}V470H{CD-40}V442", "mem")
arrow(f"M{CD-100} 470V442", "mem"); dot(CD-100, 470, "bd")
w(f'<text x="{(CE+GAP_X)/2}" y="308" text-anchor="middle" class="tag" style="fill:#0a0a0a">ENCODER OUTPUT</text>')
for x, t in ((CD-100, "V"), (CD-40, "K")):
    w(f'<text x="{x+7}" y="462" class="qkv">{t}</text>')
eg()

# ---- decoder (bottom → top)
g("s-decin")
w(f'<text x="{CD}" y="830" text-anchor="middle" class="tag">OUTPUTS (SHIFTED RIGHT)</text>')
arrow(f"M{CD} 812V772")
box(CD, 728, 44, "emb", "Output embedding")
arrow(f"M{CD} 728V706")
pe(CD, 1)
eg(); g("s-decmask")
qkv(CD)
box(CD, 556, 48, "att", "Masked multi-head attention")
res1(CD, 1)
arrow(f"M{CD} 556V534")
box(CD, 500, 34, "norm", "Add &amp; Norm")
eg(); g("s-deccross")
arrow(f"M{CD} 500V486H{CD+60}V442")               # query from the decoder stream
arrow(f"M{CD+60} 486H{CD+RES}V355H{CD+HW}", "res"); dot(CD+60, 486, "rd")
w(f'<text x="{CD+67}" y="468" class="qkv" style="fill:#0a0a0a">Q</text>')
box(CD, 394, 48, "att", "Multi-head attention")
arrow(f"M{CD} 394V372")
box(CD, 338, 34, "norm", "Add &amp; Norm")
eg(); g("s-decffn")
arrow(f"M{CD} 338V308")
arrow(f"M{CD} 323H{CD+RES}V227H{CD+HW}", "res"); dot(CD, 323, "rd")
box(CD, 266, 42, "ffn", "Feed forward")
arrow(f"M{CD} 266V244")
box(CD, 210, 34, "norm", "Add &amp; Norm")
eg(); g("s-head")
arrow(f"M{CD} 210V174")
box(CD, 138, 36, "head", "Linear")
arrow(f"M{CD} 138V118")
box(CD, 82, 36, "head", "Softmax")
arrow(f"M{CD} 82V58")
w(f'<text x="{CD}" y="46" text-anchor="middle" class="tag">OUTPUT PROBABILITIES</text>')
eg()

if VIDEO:
    # invisible tracks for the moving "token" pulse, one per walkthrough step
    tracks = {
        "inputs": f"M{CE} 812V706", "encpe": f"M{CE-54} 692H{CE}V630", "encatt": f"M{CE} 678V628H{CE-80}V580",
        "encan1": f"M{CE} 644H{CE-RES}V517H{CE-60}", "encffn": f"M{CE} 534V372", "encstack": f"M{CE} 700V372",
        "memory": f"M{CE} 372V320H{GAP_X}V470H{CD-40}V430", "decin": f"M{CD} 812V692H{CD+54}M{CD} 692V640",
        "decmask": f"M{CD} 678V628H{CD+80}V517", "deccross": f"M{GAP_X} 470H{CD-100}V420",
        "decffn": f"M{CD} 372V210", "head": f"M{CD} 210V46",
        "outro": f"M{CE} 812V320H{GAP_X}V470H{CD-40}V442M{CD} 442V46",
    }
    for k, d in tracks.items():
        w(f'<path id="tr-{k}" d="{d}" fill="none" stroke="none"/>')
    w('<circle id="halo" r="15" fill="#0a0a0a" opacity="0"/><circle id="pulse" r="7" fill="#0a0a0a" stroke="#fff" stroke-width="2.5" opacity="0"/>')

w('</g></svg>')
if VIDEO:
    out[0] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="510 20 1000 880" width="1000" height="880" id="arch">'
svg = "\n".join(out) + "\n"
if VIDEO:
    # the videos colour it with the tokens in common.css, set it in the site's type and keep its corners square
    tokens = {"0a0a0a": "ink", "948e84": "faint", "5a554d": "muted", "fdfcf9": "panel", "d8d2c6": "line", "e8e3d8": "att", "aaa294": "att-s", "f4ecda": "ffn",
              "cfb98a": "ffn-s", "ffffff": "card", "cbc4b7": "soft", "efebe1": "wash", "ebe6db": "head", "bcb5a8": "head-s"}
    svg = re.sub(r"#([0-9a-f]{6})\b", lambda m: f"var(--{tokens[m[1]]})", svg).replace('stroke="#fff"', 'stroke="var(--paper)"')
    svg = re.sub(r' rx="\d+"', "", svg)
    svg = svg.replace("font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",\"Helvetica Neue\",Helvetica,Arial,sans-serif;", "").replace("ui-monospace,SFMono-Regular,Menlo,Consolas,monospace", "IBM Plex Mono")
    svg = svg.replace("font-weight:600", "font-weight:500").replace(".tag{font-size:13px;font-weight:700;letter-spacing:1.6px;", ".tag{font-size:16px;font-weight:500;")
    for old, new in {"ENCODER OUTPUT": "Encoder output", "OUTPUT PROBABILITIES": "Output probabilities", "OUTPUTS (SHIFTED RIGHT)": "Outputs (shifted right)", "INPUTS": "Inputs"}.items():
        svg = svg.replace(old, new)
with open(sys.argv[2], "w") as f:
    f.write(f"window.ARCH_SVG = {json.dumps(svg)};\n" if VIDEO else svg)
