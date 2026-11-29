# Usage: python3 scripts/covers/rag-cover.py public/images/blog-covers/building-rag-applications.svg
# Builds the RAG cover (1600x900) in the same visual system as the Transformer cover.
import sys

INK, MUTED, FAINT, BLUE = "#1b2133", "#5d6270", "#8b909c", "#2446c5"

out = []
def add(s): out.append(s)

def box(x, y, w, h, cls, tag, label, subs, mono=()):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" class="{cls}"/>')
    cx = x + w / 2
    add(f'<text x="{cx}" y="{y + 27}" text-anchor="middle" class="tag">{tag}</text>')
    add(f'<text x="{cx}" y="{y + 57}" text-anchor="middle" class="lbl">{label}</text>')
    for i, s in enumerate(subs):
        c = "mono" if i in mono else "sm"
        add(f'<text x="{cx}" y="{y + 81 + i * 19}" text-anchor="middle" class="{c}">{s}</text>')

def arrow(d, cls="flow"):
    add(f'<path d="{d}" class="{cls}"/>')

# ── left column ──
add('<text x="72" y="150" class="eb">TUTORIAL · LANGCHAIN</text>')
add('<text x="72" y="214" class="h1">Retrieve first,</text>')
add('<text x="72" y="274" class="h1m">then generate</text>')
lead = ["Index your documents once. At question", "time, fetch the most relevant chunks and",
        "hand them to the LLM as context, so its", "answers stay grounded in your data."]
for i, l in enumerate(lead):
    add(f'<text x="72" y="{334 + i * 28}" class="lead">{l}</text>')

legend = [("ffn", "Indexing: runs once, offline"), ("att", "Query path: runs for every question"),
          ("head", "Language model"), ("emb", "Conversation memory")]
for i, (cls, t) in enumerate(legend):
    y = 490 + i * 38
    add(f'<rect x="72" y="{y - 15}" width="30" height="20" rx="5" class="{cls}"/>')
    add(f'<text x="116" y="{y}" class="sm">{t}</text>')
y = 490 + 4 * 38
add(f'<path d="M72 {y - 5}H100" class="flow"/><text x="116" y="{y}" class="sm">Data flow</text>')
y += 38
add(f'<path d="M72 {y - 5}H100" class="ctx"/><text x="116" y="{y}" class="sm">Retrieved context</text>')

add('<text x="72" y="826" class="sm">Settings from the post: chunk_size 1000 · chunk_overlap 200 · k = 5 · gpt-4o at temperature 0.</text>')

# ── lane 1: indexing ──
add('<rect x="540" y="110" width="1000" height="222" rx="16" class="panel"/>')
add('<text x="564" y="142" class="tag">1 · INDEXING — RUNS ONCE</text>')
W1, G1, X1, Y1, H1 = 210, 40, 560, 164, 128
lane1 = [("STEP 1", "Documents", ["PDFs, pages, files", "PyPDFLoader"], {1}),
         ("STEP 2", "Text splitter", ["chunks of 1,000 chars", "200-char overlap"], set()),
         ("STEP 3", "Embeddings", ["one vector per chunk", "text-embedding-3-small"], {1}),
         ("STEP 3", "Vector store", ["chunk + vector + metadata", "Chroma"], {1})]
for i, (tag, lbl, subs, mono) in enumerate(lane1):
    x = X1 + i * (W1 + G1)
    box(x, Y1, W1, H1, "ffn", tag, lbl, subs, mono)
    if i:
        arrow(f"M{x - G1 + 4} {Y1 + H1 / 2}H{x - 4}")

# ── lane 2: query ──
add('<rect x="540" y="434" width="1000" height="332" rx="16" class="panel"/>')
add('<text x="564" y="466" class="tag">2 · QUERY — EVERY QUESTION</text>')
W2, G2, X2, Y2, H2 = 168, 30, 560, 494, 128
lane2 = [("INPUT", "Question", ["from the user", "“What is the main…”"], "att", set()),
         ("STEP 4", "Retriever", ["embeds the query", "top k = 5 · sim / MMR"], "att", set()),
         ("STEP 5", "Prompt", ["retrieved context", "+ the question"], "att", set()),
         ("STEP 5", "LLM", ["reads the prompt", "gpt-4o, temp 0"], "head", {1}),
         ("OUTPUT", "Answer", ["grounded in the", "retrieved chunks"], "norm", set())]
xs = []
for i, (tag, lbl, subs, cls, mono) in enumerate(lane2):
    x = X2 + i * (W2 + G2)
    xs.append(x)
    box(x, Y2, W2, H2, cls, tag, lbl, subs, mono)
    if i:
        arrow(f"M{x - G2 + 4} {Y2 + H2 / 2}H{x - 4}", "ctx" if i == 2 else "flow")

# store -> retriever: the similarity search
sx = X1 + 3 * (W1 + G1) + W1 / 2
rx = xs[1] + W2 / 2
arrow(f"M{sx} {Y1 + H1}V384H{rx}V{Y2 - 4}", "ctx")
add(f'<text x="{(sx + rx) / 2}" y="374" text-anchor="middle" class="ctxl">SIMILARITY SEARCH → TOP-5 CHUNKS</text>')

# question also goes into the prompt (under the lane)
qx, px = xs[0] + W2 / 2, xs[2] + 54
arrow(f"M{qx} {Y2 + H2}V{Y2 + H2 + 28}H{px}V{Y2 + H2 + 4}", "res")
add(f'<text x="{(qx + px) / 2}" y="{Y2 + H2 + 22}" text-anchor="middle" class="sm">question</text>')

# chat history -> prompt
hx = xs[2] + W2 - 50
add(f'<rect x="{xs[2] - 6}" y="{Y2 + H2 + 52}" width="{W2 + 12}" height="54" rx="10" class="emb"/>')
add(f'<text x="{xs[2] + W2 / 2}" y="{Y2 + H2 + 75}" text-anchor="middle" class="tag">STEP 6</text>')
add(f'<text x="{xs[2] + W2 / 2}" y="{Y2 + H2 + 96}" text-anchor="middle" class="sm">chat history</text>')
arrow(f"M{hx} {Y2 + H2 + 52}V{Y2 + H2 + 4}", "res")

body = "\n".join(out)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-labelledby="t d">
<title id="t">How a RAG application works</title>
<desc id="d">Indexing, run once: documents are loaded with PyPDFLoader, split into 1,000-character chunks with 200-character overlap, embedded with text-embedding-3-small and stored in Chroma. At query time: the question is embedded, the retriever runs a similarity or MMR search for the top 5 chunks, the chunks and the question (plus chat history) form the prompt, and gpt-4o at temperature 0 writes an answer grounded in the retrieved chunks.</desc>
<defs>
<marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L10 5L0 10Z" fill="{INK}"/></marker>
<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0L10 5L0 10Z" fill="{FAINT}"/></marker>
<marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0 0L10 5L0 10Z" fill="{BLUE}"/></marker>
<style>
text{{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Helvetica,Arial,sans-serif;fill:{INK}}}
.eb{{font-size:15px;font-weight:600;letter-spacing:2.6px;fill:{MUTED}}}
.h1{{font-size:52px;font-weight:650;letter-spacing:-1.4px}}
.h1m{{font-size:52px;font-weight:650;letter-spacing:-1.4px;fill:{FAINT}}}
.lead{{font-size:19px;fill:{MUTED}}}
.lbl{{font-size:18.5px;font-weight:600}}
.sm{{font-size:14.5px;fill:{MUTED}}}
.mono{{font-size:13.5px;fill:{MUTED};font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}}
.tag{{font-size:12.5px;font-weight:700;letter-spacing:1.6px;fill:{MUTED}}}
.ctxl{{font-size:12.5px;font-weight:700;letter-spacing:1.6px;fill:{BLUE}}}
.panel{{fill:#fdfdfb;stroke:#d3d4ce;stroke-width:1.75}}
.att{{fill:#e6ebfc;stroke:#93a6e6;stroke-width:1.75}}
.ffn{{fill:#f4ecda;stroke:#cfb98a;stroke-width:1.75}}
.norm{{fill:#ffffff;stroke:#1b2133;stroke-width:1.75}}
.emb{{fill:#f6f6f3;stroke:#8b909c;stroke-width:1.5;stroke-dasharray:5 4}}
.head{{fill:#ebeee9;stroke:#b9bdb6;stroke-width:1.75}}
.flow{{fill:none;stroke:{INK};stroke-width:2;stroke-linejoin:round;marker-end:url(#ai)}}
.res{{fill:none;stroke:{FAINT};stroke-width:1.75;stroke-linejoin:round;marker-end:url(#ar)}}
.ctx{{fill:none;stroke:{BLUE};stroke-width:2.5;stroke-linejoin:round;marker-end:url(#ab)}}
</style>
</defs>
<rect width="1600" height="900" fill="#f6f6f3"/>
{body}
</svg>
'''
open(sys.argv[1], "w").write(svg)
print(f"wrote {sys.argv[1]} {len(svg) / 1024:.1f} KB")
