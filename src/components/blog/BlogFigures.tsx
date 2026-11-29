import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";

// One design system for every explanation block in the blog (static figures and walkthroughs).
export const figureClass = "my-8 rounded-xl border border-border bg-card/70 p-4 sm:p-6";
export const panelClass = "rounded-lg border border-border/70 bg-background/60";
export const labelClass = "font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground";
export const noteClass = "mb-0 mt-4 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground";

export function FigureCaption({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <figcaption className="mb-4">
      <span className={`block ${labelClass}`}>{kicker}</span>
      <span className="mt-1 block font-heading text-lg font-medium leading-snug text-foreground">{title}</span>
      {children && <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{children}</span>}
    </figcaption>
  );
}

/** Points down on phones and right from `sm` up, matching `sm:grid-cols-*` rows. */
function FlowArrow({ vertical = false }: { vertical?: boolean }) {
  return (
    <span className="mx-auto flex h-4 w-4 shrink-0 items-center justify-center text-primary/70" aria-hidden="true">
      <ArrowDown className={`h-4 w-4 ${vertical ? "" : "sm:hidden"}`} />
      {!vertical && <ArrowRight className="hidden h-4 w-4 sm:block" />}
    </span>
  );
}

export function ChunkingFigure() {
  const chunks = [
    { id: "01", start: "Models learn from data and store", overlap: "patterns." },
    { id: "02", start: "patterns. RAG retrieves", overlap: "relevant context." },
    { id: "03", start: "relevant context. The model uses it", overlap: "before generation." },
  ];
  return (
    <figure className={figureClass} aria-label="Overlapping text chunks preserve context at chunk boundaries">
      <FigureCaption kicker="Why chunk overlap matters" title="A little repeated text keeps an idea from being cut in half." />
      <div className="space-y-2">
        {chunks.map((chunk, index) => (
          <div key={chunk.id} className={`grid grid-cols-[3.75rem_minmax(0,1fr)] items-baseline gap-x-2 gap-y-1 p-3 sm:gap-x-3 ${panelClass}`}>
            <span className="font-mono text-[0.6875rem] text-muted-foreground">CHUNK {chunk.id}</span>
            <p className="mb-0 text-sm leading-relaxed text-foreground/85">
              {chunk.start}{" "}
              <span className="rounded bg-primary/10 px-1 py-0.5 font-medium text-primary">{chunk.overlap}</span>
            </p>
            {index < chunks.length - 1 && <span className="col-start-2 text-[0.6875rem] text-muted-foreground">shared with the next chunk →</span>}
          </div>
        ))}
      </div>
      <p className={`flex items-start gap-2 ${noteClass}`}>
        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>When a retrieved chunk starts mid-thought, its overlap carries the preceding context with it.</span>
      </p>
    </figure>
  );
}

const tokens = ["The", "cat", "sat", "down"];

const headWeights = [
  [0.12, 0.66, 0.12, 0.1],
  [0.08, 0.18, 0.62, 0.12],
  [0.52, 0.16, 0.12, 0.2],
];

export function MultiHeadFigure() {
  const heads = [
    { name: "Head 1", focus: "nearby words", color: "bg-sky-500" },
    { name: "Head 2", focus: "subject ↔ verb", color: "bg-violet-500" },
    { name: "Head h", focus: "learned relation", color: "bg-amber-500" },
  ];
  return (
    <figure className={figureClass} aria-label="Multi-head attention runs independent attention heads in parallel, then concatenates and projects their outputs">
      <FigureCaption kicker="Multi-head attention" title="Several learned views run in parallel, then become one representation." />
      <div className="grid gap-2 sm:grid-cols-3">
        {heads.map((head, headIndex) => (
          <div key={head.name} className={`min-w-0 p-3 ${panelClass}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-foreground">
                <span className={`h-1.5 w-1.5 rounded-full ${head.color}`} aria-hidden="true" />
                {head.name}
              </span>
              <span className="truncate text-[0.6875rem] text-muted-foreground">{head.focus}</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5 text-center" aria-hidden="true">
              {headWeights[headIndex].map((weight, index) => (
                <span key={index} className="h-7 rounded-md bg-primary" style={{ opacity: 0.12 + weight }} />
              ))}
              {tokens.map((token) => (
                <span key={token} className="text-[0.6875rem] text-muted-foreground">{token}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
        <div className="rounded-md border border-border bg-background/70 px-3 py-2 text-center text-xs text-foreground">Concatenate head outputs</div>
        <FlowArrow />
        <div className="rounded-md border border-primary/30 bg-primary/[0.08] px-3 py-2 text-center text-xs font-medium text-primary">Output projection W<sup>O</sup></div>
        <FlowArrow />
        <div className="rounded-md border border-border bg-background/70 px-3 py-2 text-center text-xs text-foreground">One d<sub>model</sub> representation</div>
      </div>
      <p className={noteClass}>Each head has its own Q, K and V projections. Three heads are shown for clarity; the original Transformer uses eight.</p>
    </figure>
  );
}

const embeddingRows = [
  [0.7, 0.2, 0.55, 0.35, 0.8, 0.15, 0.45, 0.6],
  [0.3, 0.85, 0.2, 0.65, 0.4, 0.75, 0.1, 0.5],
  [0.55, 0.4, 0.9, 0.25, 0.6, 0.3, 0.7, 0.2],
  [0.2, 0.6, 0.35, 0.8, 0.15, 0.55, 0.4, 0.9],
];
const positionRows = [
  [0.15, 0.75, 0.35, 0.92, 0.22, 0.64, 0.44, 0.82],
  [0.34, 0.62, 0.58, 0.72, 0.39, 0.85, 0.2, 0.55],
  [0.58, 0.42, 0.82, 0.33, 0.68, 0.2, 0.91, 0.38],
  [0.8, 0.24, 0.65, 0.48, 0.88, 0.32, 0.55, 0.72],
];
const combinedRows = embeddingRows.map((row, r) => row.map((value, c) => (value + positionRows[r][c]) / 2));

function ValueGrid({ rows, labels, tone }: { rows: number[][]; labels: string[]; tone: string }) {
  return (
    <div className="grid grid-cols-[2.25rem_repeat(8,minmax(0,1fr))] items-center gap-1" aria-hidden="true">
      {rows.flatMap((row, r) => [
        <span key={`l${r}`} className="text-[0.6875rem] leading-none text-muted-foreground">{labels[r]}</span>,
        ...row.map((value, c) => <span key={`${r}-${c}`} className={`h-3 rounded-[3px] ${tone}`} style={{ opacity: 0.15 + value * 0.85 }} />),
      ])}
    </div>
  );
}

export function PositionalEncodingFigure() {
  const parts = [
    { label: "Token embeddings", detail: "what each token means", rows: embeddingRows, labels: tokens, tone: "bg-muted-foreground", accent: false },
    { label: "Position signal", detail: "where each token appears", rows: positionRows, labels: ["pos 0", "pos 1", "pos 2", "pos 3"], tone: "bg-primary", accent: false },
    { label: "Position-aware input", detail: "meaning + order, ready for attention", rows: combinedRows, labels: tokens, tone: "bg-primary", accent: true },
  ];
  return (
    <figure className={figureClass} aria-label="Token embeddings are combined with a position-dependent sinusoidal signal so self-attention can use word order">
      <FigureCaption kicker="Adding order to the sequence" title="The same word at a different position gets a different input vector." />
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
        {parts.map((part, index) => [
          index > 0 && <span key={`op${index}`} className="flex items-center justify-center font-mono text-base text-primary" aria-hidden="true">{index === 1 ? "+" : "="}</span>,
          <div key={part.label} className={`flex min-w-0 flex-col gap-2.5 p-3 ${part.accent ? "rounded-lg border border-primary/30 bg-primary/[0.06]" : panelClass}`}>
            <span className={`font-mono text-[0.6875rem] uppercase tracking-[0.08em] ${part.accent ? "text-primary" : "text-muted-foreground"}`}>{part.label}</span>
            <ValueGrid rows={part.rows} labels={part.labels} tone={part.tone} />
            <span className="mt-auto text-[0.6875rem] text-muted-foreground">{part.detail}</span>
          </div>,
        ])}
      </div>
      <p className={noteClass}>
        <span className="block font-mono text-foreground/80">input = embedding + positional encoding</span>
        The position signal is a set of sinusoids across positions × dimensions; values are illustrative.
      </p>
    </figure>
  );
}

function SublayerRow({ label, core, add, formula }: { label: string; core: string; add: string; formula: string }) {
  return (
    <div className="rounded-lg border border-primary/25 bg-primary/[0.035] p-3">
      <div className={`mb-2 ${labelClass}`}>{label}</div>
      <div className="grid items-center gap-1.5 sm:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
        <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-muted-foreground">LayerNorm</span>
        <FlowArrow />
        <span className="rounded-md border border-primary/30 bg-primary/[0.08] px-2 py-2 text-center text-xs font-medium text-primary">{core}</span>
        <FlowArrow />
        <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-foreground">⊕ {add}</span>
      </div>
      <div className="mt-2 text-center font-mono text-[0.6875rem] text-muted-foreground">{formula}</div>
    </div>
  );
}

export function TransformerBlockFigure() {
  return (
    <figure className={figureClass} aria-label="Pre-layer-normalization Transformer encoder block with self-attention and feed-forward sublayers inside residual connections">
      <FigureCaption kicker="Inside one encoder block · Pre-LN" title="Two sublayers update the stream; each keeps a direct residual path." />
      <div className="mx-auto max-w-xl space-y-2">
        <div className="flex justify-center"><span className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground">Input x</span></div>
        <FlowArrow vertical />
        <SublayerRow label="Sublayer 1" core="Multi-head attention" add="add x" formula="x₁ = x + MHA(LN(x))" />
        <FlowArrow vertical />
        <SublayerRow label="Sublayer 2" core="Feed-forward network" add="add x₁" formula="x₂ = x₁ + FFN(LN(x₁))" />
        <FlowArrow vertical />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-md border border-primary/30 bg-primary/[0.08] px-3 py-1.5 text-xs font-medium text-primary">Output x₂</span>
          <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[0.6875rem] text-muted-foreground">repeat N times</span>
        </div>
      </div>
      <p className={noteClass}>The skip path lets each sublayer refine the representation without discarding what came before.</p>
    </figure>
  );
}

function StackColumn({ name, input, layers, output }: { name: string; input: string; layers: { text: string; accent?: boolean }[]; output: string }) {
  return (
    <div className={`flex min-w-0 flex-col p-3.5 ${panelClass}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-foreground">{name}</span>
        <span className="font-mono text-[0.6875rem] text-muted-foreground">× N layers</span>
      </div>
      <div className="rounded-md border border-border bg-card px-3 py-2 text-center text-xs text-muted-foreground">{input}</div>
      <div className="my-1"><FlowArrow vertical /></div>
      <div className="space-y-1.5 rounded-md border border-border/80 p-2">
        {layers.map((layer) => (
          <div key={layer.text} className={`rounded-md border px-2 py-1.5 text-center text-xs ${layer.accent ? "border-primary/30 bg-primary/[0.08] font-medium text-primary" : "border-border bg-background/70 text-muted-foreground"}`}>{layer.text}</div>
        ))}
      </div>
      <div className="my-1"><FlowArrow vertical /></div>
      <div className="rounded-md border border-primary/25 bg-primary/10 px-3 py-2 text-center text-xs font-medium text-primary">{output}</div>
    </div>
  );
}

export function EncoderDecoderFigure() {
  return (
    <figure className={figureClass} aria-label="Original Transformer sequence-to-sequence architecture: encoder self-attention produces memory, which decoder cross-attention reads while generating output">
      <FigureCaption kicker="Original encoder–decoder Transformer" title="The encoder reads the source; the decoder reads that memory while generating." />
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start">
        <StackColumn
          name="Encoder"
          input="Source tokens + positions"
          layers={[{ text: "Self-attention · reads source both ways", accent: true }, { text: "Feed-forward" }]}
          output="Encoder memory"
        />
        <div className="flex flex-col items-center justify-center gap-1 py-1 md:self-center">
          <ArrowDown className="h-5 w-5 text-primary md:hidden" aria-hidden="true" />
          <ArrowRight className="hidden h-5 w-5 text-primary md:block" aria-hidden="true" />
          <span className="max-w-24 text-center text-[0.6875rem] leading-snug text-muted-foreground">memory feeds cross-attention</span>
        </div>
        <StackColumn
          name="Decoder"
          input="Previous output tokens + positions"
          layers={[{ text: "Masked self-attention · no future tokens" }, { text: "Cross-attention · query memory", accent: true }, { text: "Feed-forward" }]}
          output="Next-token probabilities"
        />
      </div>
      <p className={noteClass}>Cross-attention uses decoder queries with encoder keys and values to choose which source details matter next.</p>
    </figure>
  );
}
