import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Check,
  Database,
  FileText,
  MessageSquareText,
  Search,
  Scissors,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const figureClass = "my-8 rounded-2xl border border-border bg-card/70 p-4 sm:p-6";
const labelClass = "text-[0.65rem] font-mono uppercase tracking-[0.16em] text-muted-foreground";

function FlowArrow({ vertical = false, switchAt = "sm" }: { vertical?: boolean; switchAt?: "sm" | "md" | "lg" }) {
  if (vertical) return <ArrowDown className="mx-auto h-4 w-4 shrink-0 text-primary/70" aria-hidden="true" />;
  const horizontal = switchAt === "sm" ? "sm:flex" : switchAt === "md" ? "md:flex" : "lg:flex";
  const verticalHidden = switchAt === "sm" ? "sm:hidden" : switchAt === "md" ? "md:hidden" : "lg:hidden";
  return (
    <span className="mx-auto flex h-4 w-4 shrink-0 items-center justify-center text-primary/70" aria-hidden="true">
      <ArrowDown className={`h-4 w-4 ${verticalHidden}`} />
      <ArrowRight className={`hidden h-4 w-4 ${horizontal}`} />
    </span>
  );
}

function Stage({
  number,
  title,
  detail,
  icon: Icon,
  accent = false,
}: {
  number: string;
  title: string;
  detail: string;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <div className={`min-w-0 rounded-xl border p-3.5 ${accent ? "border-primary/35 bg-primary/[0.07]" : "border-border/80 bg-background/70"}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-[0.65rem] text-muted-foreground">{number}</span>
        <Icon className={`h-4 w-4 ${accent ? "text-primary" : "text-muted-foreground"}`} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <div className="text-sm font-medium leading-snug text-foreground">{title}</div>
      <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</div>
    </div>
  );
}

export function RagFigure() {
  return (
    <figure className={figureClass} aria-label="How a RAG application turns source documents into a grounded answer">
      <figcaption className="mb-5">
        <span className={labelClass}>The full RAG story</span>
        <div className="mt-1 font-heading text-lg font-medium text-foreground">Prepare knowledge once. Retrieve it for every question.</div>
      </figcaption>

      <div className="rounded-xl border border-border/70 bg-background/45 p-3.5 sm:p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-secondary text-[0.65rem] text-muted-foreground">1</span>
          Index your documents
          <span className="ml-auto text-[0.65rem] font-normal text-muted-foreground">once, before a question arrives</span>
        </div>
        <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
          <Stage number="01 · LOAD" title="Source documents" detail="PDFs, notes, web pages" icon={FileText} />
          <FlowArrow />
          <Stage number="02 · SPLIT" title="Overlapping chunks" detail="Small passages keep their context" icon={Scissors} />
          <FlowArrow />
          <Stage number="03 · INDEX" title="Embeddings + vector store" detail="Meaning becomes searchable" icon={Database} accent />
        </div>
      </div>

      <div className="my-3 flex items-center justify-center gap-2 text-[0.62rem] font-mono text-muted-foreground" aria-hidden="true">
        <span className="h-px w-10 border-t border-dashed border-primary/40" />
        question time
        <span className="h-px w-10 border-t border-dashed border-primary/40" />
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/[0.035] p-3.5 sm:p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-foreground">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-primary/10 text-[0.65rem] text-primary">2</span>
          Answer with relevant evidence
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Stage number="01 · ASK" title="User question" detail="“What did the study find?”" icon={MessageSquareText} />
          <Stage number="02 · RETRIEVE" title="Top matching chunks" detail="Similarity search returns the best passages" icon={Search} accent />
          <Stage number="03 · PROMPT" title="Context + question" detail="Evidence is placed beside the question" icon={FileText} />
          <Stage number="04 · GENERATE" title="Grounded answer" detail="The model answers from that evidence" icon={BadgeCheck} accent />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-border/70 pt-3 text-[0.68rem] text-muted-foreground">
          <span className="font-medium text-foreground">Retrieved passages</span>
          <span aria-hidden="true">+</span>
          <span className="font-medium text-foreground">Question</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="font-medium text-primary">Answer grounded in your data</span>
        </div>
      </div>
    </figure>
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
      <figcaption className="mb-4">
        <span className={labelClass}>Why chunk overlap matters</span>
        <div className="mt-1 text-sm font-medium text-foreground">A little repeated text keeps an idea from being cut in half.</div>
      </figcaption>
      <div className="space-y-2">
        {chunks.map((chunk, index) => (
          <div key={chunk.id} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-2 rounded-lg border border-border/75 bg-background/60 p-2.5 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-3 sm:p-3">
            <span className="font-mono text-[0.65rem] text-muted-foreground">CHUNK {chunk.id}</span>
            <p className="mb-0 text-xs leading-relaxed text-foreground/85 sm:text-sm">
              {chunk.start}{" "}
              <span className="rounded bg-primary/10 px-1 py-0.5 font-medium text-primary">{chunk.overlap}</span>
            </p>
            {index < chunks.length - 1 && <span className="col-start-2 -mt-1 text-[0.62rem] text-muted-foreground">shared with the next chunk →</span>}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-secondary/45 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>When a retrieved chunk starts mid-thought, its overlap carries the preceding context with it.</span>
      </div>
    </figure>
  );
}

const attention = [0.07, 0.58, 0.26, 0.09];
const tokens = ["The", "cat", "sat", "down"];

export function AttentionFigure() {
  return (
    <figure className={figureClass} aria-label="Self-attention projects tokens into queries, keys and values, then weights values by softmax similarity">
      <figcaption className="mb-5">
        <span className={labelClass}>Scaled dot-product self-attention</span>
        <div className="mt-1 font-heading text-lg font-medium text-foreground">One token gathers the context it needs from the whole sequence.</div>
      </figcaption>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {tokens.map((token) => (
          <span key={token} className={`rounded-lg border px-3 py-1.5 text-xs ${token === "sat" ? "border-primary/35 bg-primary/10 font-medium text-primary" : "border-border bg-background/70 text-foreground/80"}`}>{token}</span>
        ))}
        <span className="ml-1 text-xs text-muted-foreground">input sequence X</span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[0.9fr_auto_1.25fr_auto_1fr] lg:items-center">
        <div className="rounded-xl border border-border/80 bg-background/60 p-3">
          <div className="mb-2 text-xs font-medium text-foreground">Learned projections</div>
          <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-xs">
            <div className="rounded-md border border-sky-500/20 bg-sky-500/[0.08] px-2 py-2 text-sky-600 dark:text-sky-300">Q <span className="block text-[0.58rem] opacity-75">query</span></div>
            <div className="rounded-md border border-violet-500/20 bg-violet-500/[0.08] px-2 py-2 text-violet-600 dark:text-violet-300">K <span className="block text-[0.58rem] opacity-75">key</span></div>
            <div className="rounded-md border border-amber-500/20 bg-amber-500/[0.08] px-2 py-2 text-amber-700 dark:text-amber-300">V <span className="block text-[0.58rem] opacity-75">value</span></div>
          </div>
          <div className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">Every token gets its own query, key and value vector.</div>
        </div>
        <FlowArrow switchAt="lg" />

        <div className="rounded-xl border border-border/80 bg-background/60 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">Compare one query</span>
            <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[0.62rem] text-primary">q<sub>sat</sub> · Kᵀ / √dₖ</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" aria-label="similarity scores">
            {tokens.map((token, index) => (
              <div key={token} className={`rounded-md px-1 py-2 text-center ${index === 1 ? "bg-primary/20 text-primary" : "bg-secondary/75 text-foreground/75"}`}>
                <span className="block text-[0.62rem]">{token}</span>
                <span className="mt-1 block font-mono text-[0.6rem]">{["0.00", "2.11", "1.31", "0.25"][index]}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-[0.68rem] text-muted-foreground">Scores measure how relevant each key is to “sat”.</div>
        </div>
        <FlowArrow switchAt="lg" />

        <div className="rounded-xl border border-primary/25 bg-primary/[0.045] p-3">
          <div className="mb-2 text-xs font-medium text-foreground">Softmax weights × values</div>
          <div className="space-y-1.5">
            {tokens.map((token, index) => (
              <div key={token} className="grid grid-cols-[2rem_minmax(0,1fr)_2.1rem] items-center gap-2 text-[0.62rem]">
                <span className="text-muted-foreground">{token}</span>
                <span className="h-2 overflow-hidden rounded-full bg-secondary"><span className="block h-full rounded-full bg-primary" style={{ width: `${attention[index] * 100}%`, opacity: 0.4 + attention[index] }} /></span>
                <span className="text-right font-mono text-foreground/75">{attention[index].toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 rounded-md border border-primary/20 bg-background/70 px-2 py-1.5 text-[0.68rem] text-primary">Weighted values → contextual “sat”</div>
        </div>
      </div>
      <div className="mt-4 border-t border-border/70 pt-3 text-center font-mono text-xs text-muted-foreground">
        softmax(QKᵀ / √dₖ) V <span className="px-1 text-primary">→</span> contextual representations
      </div>
    </figure>
  );
}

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
      <figcaption className="mb-4">
        <span className={labelClass}>Multi-head attention</span>
        <div className="mt-1 text-sm font-medium text-foreground">Several learned views run in parallel, then become one representation.</div>
      </figcaption>
      <div className="grid gap-2 sm:grid-cols-3">
        {heads.map((head, headIndex) => (
          <div key={head.name} className="rounded-xl border border-border/80 bg-background/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">{head.name}</span>
              <span className="text-[0.62rem] text-muted-foreground">{head.focus}</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {headWeights[headIndex].map((weight, index) => (
                <span key={index} className="h-7 rounded-md border border-border/50" style={{ backgroundColor: `hsl(var(--primary) / ${weight})` }} />
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[0.62rem] text-muted-foreground">
              <span className={`h-1.5 w-1.5 rounded-full ${head.color}`} /> independent Q, K, V projections
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
        <div className="rounded-lg border border-border bg-background/70 px-3 py-2 text-center text-xs text-foreground">Concatenate head outputs</div>
        <FlowArrow />
        <div className="rounded-lg border border-primary/30 bg-primary/[0.08] px-3 py-2 text-center text-xs font-medium text-primary">Output projection W<sup>O</sup></div>
        <FlowArrow />
        <div className="rounded-lg border border-border bg-background/70 px-3 py-2 text-center text-xs text-foreground">One d<sub>model</sub> representation</div>
      </div>
      <p className="mb-0 mt-3 text-center text-[0.65rem] text-muted-foreground">Three heads are shown for clarity; the original Transformer uses eight.</p>
    </figure>
  );
}

export function PositionalEncodingFigure() {
  const waves = [
    [0.15, 0.75, 0.35, 0.92, 0.22, 0.64, 0.44, 0.82],
    [0.34, 0.62, 0.58, 0.72, 0.39, 0.85, 0.2, 0.55],
    [0.58, 0.42, 0.82, 0.33, 0.68, 0.2, 0.91, 0.38],
    [0.8, 0.24, 0.65, 0.48, 0.88, 0.32, 0.55, 0.72],
  ];
  return (
    <figure className={figureClass} aria-label="Token embeddings are combined with a position-dependent sinusoidal signal so self-attention can use word order">
      <figcaption className="mb-4">
        <span className={labelClass}>Adding order to the sequence</span>
        <div className="mt-1 text-sm font-medium text-foreground">The same word at a different position gets a different input vector.</div>
      </figcaption>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1.2fr] sm:items-center">
        <div className="rounded-xl border border-border bg-background/60 p-3">
          <div className="mb-2 text-[0.65rem] font-mono text-muted-foreground">TOKEN EMBEDDINGS</div>
          <div className="flex flex-wrap gap-1.5">{["The", "cat", "sat", "down"].map((word) => <span key={word} className="rounded-md bg-secondary px-2 py-1 text-xs text-foreground">{word}</span>)}</div>
          <div className="mt-2 text-[0.65rem] text-muted-foreground">what each token means</div>
        </div>
        <div className="flex items-center justify-center text-lg text-primary">+</div>
        <div className="rounded-xl border border-border bg-background/60 p-3">
          <div className="mb-2 text-[0.65rem] font-mono text-muted-foreground">POSITION SIGNAL</div>
          <div className="space-y-1" aria-hidden="true">
            {waves.map((row, rowIndex) => <div key={rowIndex} className="grid grid-cols-[1rem_repeat(8,minmax(0,1fr))] gap-1"><span className="text-[0.5rem] text-muted-foreground">p{rowIndex}</span>{row.map((value, i) => <span key={i} className="h-2.5 rounded-sm bg-primary" style={{ opacity: value }} />)}</div>)}
          </div>
          <div className="mt-1.5 text-[0.58rem] font-mono text-muted-foreground">sinusoid across positions × dimensions</div>
          <div className="mt-1 text-[0.65rem] text-muted-foreground">where each token appears</div>
        </div>
        <div className="flex items-center justify-center text-lg text-primary">=</div>
        <div className="rounded-xl border border-primary/30 bg-primary/[0.06] p-3">
          <div className="mb-2 text-[0.65rem] font-mono text-primary">POSITION-AWARE INPUT</div>
          <div className="grid grid-cols-[2rem_repeat(8,minmax(0,1fr))] gap-1">
            {waves.flatMap((row, rowIndex) => [
              <span key={`label-${rowIndex}`} className="flex items-center text-[0.58rem] text-muted-foreground">{["The", "cat", "sat", "down"][rowIndex]}</span>,
              ...row.map((value, columnIndex) => <span key={`${rowIndex}-${columnIndex}`} className="h-3 rounded-[2px] bg-primary" style={{ opacity: value }} />),
            ])}
          </div>
          <div className="mt-2 text-[0.65rem] text-muted-foreground">meaning + order, ready for attention</div>
        </div>
      </div>
      <div className="mt-3 border-t border-border/70 pt-3 text-center font-mono text-xs text-muted-foreground">input = embedding + positional encoding</div>
    </figure>
  );
}

export function TransformerBlockFigure() {
  return (
    <figure className={figureClass} aria-label="Pre-layer-normalization Transformer encoder block with self-attention and feed-forward sublayers inside residual connections">
      <figcaption className="mb-4">
        <span className={labelClass}>Inside one encoder block · Pre-LN</span>
        <div className="mt-1 text-sm font-medium text-foreground">Two sublayers update the stream; each keeps a direct residual path.</div>
      </figcaption>
      <div className="mx-auto max-w-xl space-y-2">
        <div className="flex justify-center"><span className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground">Input x</span></div>
        <FlowArrow vertical />
        <div className="rounded-xl border border-primary/25 bg-primary/[0.035] p-3">
          <div className="mb-2 text-[0.62rem] font-mono uppercase tracking-wider text-muted-foreground">Sublayer 1</div>
          <div className="grid items-center gap-1.5 sm:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
            <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-muted-foreground">LayerNorm</span>
            <FlowArrow />
            <span className="rounded-md border border-primary/30 bg-primary/[0.08] px-2 py-2 text-center text-xs font-medium text-primary">Multi-head attention</span>
            <FlowArrow />
            <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-foreground">⊕ add x</span>
          </div>
          <div className="mt-2 text-center font-mono text-[0.65rem] text-muted-foreground">x₁ = x + MHA(LN(x))</div>
        </div>
        <FlowArrow vertical />
        <div className="rounded-xl border border-primary/25 bg-primary/[0.035] p-3">
          <div className="mb-2 text-[0.62rem] font-mono uppercase tracking-wider text-muted-foreground">Sublayer 2</div>
          <div className="grid items-center gap-1.5 sm:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
            <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-muted-foreground">LayerNorm</span>
            <FlowArrow />
            <span className="rounded-md border border-primary/30 bg-primary/[0.08] px-2 py-2 text-center text-xs font-medium text-primary">Feed-forward network</span>
            <FlowArrow />
            <span className="rounded-md border border-border bg-background px-2 py-2 text-center text-xs text-foreground">⊕ add x₁</span>
          </div>
          <div className="mt-2 text-center font-mono text-[0.65rem] text-muted-foreground">x₂ = x₁ + FFN(LN(x₁))</div>
        </div>
        <FlowArrow vertical />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-md border border-primary/30 bg-primary/[0.08] px-3 py-1.5 text-xs font-medium text-primary">Output x₂</span>
          <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[0.62rem] text-muted-foreground">repeat N times</span>
        </div>
      </div>
      <p className="mb-0 mt-4 border-t border-border/70 pt-3 text-center text-[0.68rem] text-muted-foreground">The skip path lets each sublayer refine the representation without discarding what came before.</p>
    </figure>
  );
}

export function EncoderDecoderFigure() {
  return (
    <figure className={figureClass} aria-label="Original Transformer sequence-to-sequence architecture: encoder self-attention produces memory, which decoder cross-attention reads while generating output">
      <figcaption className="mb-4">
        <span className={labelClass}>Original encoder–decoder Transformer</span>
        <div className="mt-1 text-sm font-medium text-foreground">The encoder reads the source; the decoder reads that memory while generating.</div>
      </figcaption>
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="rounded-xl border border-border bg-background/60 p-3.5">
          <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-foreground">ENCODER</span><span className="font-mono text-[0.62rem] text-muted-foreground">× N layers</span></div>
          <div className="rounded-lg border border-border bg-card px-3 py-2 text-center text-xs text-muted-foreground">Source tokens + positions</div>
          <div className="my-1 flex justify-center"><FlowArrow vertical /></div>
          <div className="space-y-1.5 rounded-lg border border-primary/25 bg-primary/[0.05] p-2">
            <div className="rounded-md border border-primary/20 bg-background/70 px-2 py-1.5 text-center text-xs text-foreground">Self-attention · reads source both ways</div>
            <div className="rounded-md border border-border bg-background/70 px-2 py-1.5 text-center text-xs text-muted-foreground">Feed-forward</div>
          </div>
          <div className="my-1 flex justify-center"><FlowArrow vertical /></div>
          <div className="rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-center text-xs font-medium text-primary">Encoder memory</div>
        </div>

        <div className="flex flex-col items-center gap-1 py-1">
          <ArrowDown className="h-5 w-5 text-primary md:hidden" aria-hidden="true" />
          <ArrowRight className="hidden h-5 w-5 text-primary md:block" aria-hidden="true" />
          <span className="max-w-20 text-center text-[0.6rem] leading-snug text-muted-foreground">memory feeds cross-attention</span>
        </div>

        <div className="rounded-xl border border-border bg-background/60 p-3.5">
          <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-foreground">DECODER</span><span className="font-mono text-[0.62rem] text-muted-foreground">× N layers</span></div>
          <div className="rounded-lg border border-border bg-card px-3 py-2 text-center text-xs text-muted-foreground">Previous output tokens + positions</div>
          <div className="my-1 flex justify-center"><FlowArrow vertical /></div>
          <div className="space-y-1.5 rounded-lg border border-border p-2">
            <div className="rounded-md border border-border bg-background/70 px-2 py-1.5 text-center text-xs text-muted-foreground">Masked self-attention · no future tokens</div>
            <div className="rounded-md border border-primary/30 bg-primary/[0.08] px-2 py-1.5 text-center text-xs font-medium text-primary">Cross-attention · query memory</div>
            <div className="rounded-md border border-border bg-background/70 px-2 py-1.5 text-center text-xs text-muted-foreground">Feed-forward</div>
          </div>
          <div className="my-1 flex justify-center"><FlowArrow vertical /></div>
          <div className="rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-center text-xs font-medium text-primary">Next-token probabilities</div>
        </div>
      </div>
      <p className="mb-0 mt-4 border-t border-border/70 pt-3 text-center text-[0.68rem] text-muted-foreground">Cross-attention uses decoder queries with encoder keys and values to choose which source details matter next.</p>
    </figure>
  );
}

type MapPoint = { x: number; y: number };
const projectWorld = (longitude: number, latitude: number): MapPoint => ({
  x: 20 + ((longitude + 180) / 360) * 960,
  y: 20 + ((82 - latitude) / 138) * 300,
});
const polygonPath = (coordinates: [number, number][]) => coordinates.map(([lon, lat], index) => {
  const point = projectWorld(lon, lat);
  return `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}).join(" ") + " Z";

const land = [
  [[-168, 68], [-151, 72], [-132, 71], [-118, 65], [-112, 60], [-126, 55], [-128, 50], [-124, 43], [-117, 32], [-107, 30], [-98, 25], [-91, 19], [-85, 16], [-81, 9], [-78, 8], [-77, 16], [-82, 22], [-82, 27], [-77, 31], [-75, 38], [-67, 44], [-59, 49], [-54, 55], [-64, 60], [-75, 63], [-83, 68], [-100, 72], [-122, 74], [-143, 72], [-160, 70]],
  [[-53, 82], [-37, 80], [-22, 73], [-28, 62], [-42, 58], [-54, 65]],
  [[-81, 12], [-72, 10], [-62, 6], [-50, 1], [-44, -6], [-39, -14], [-44, -23], [-49, -33], [-56, -43], [-67, -55], [-73, -49], [-75, -36], [-78, -24], [-81, -10]],
  [[-11, 36], [-10, 45], [-7, 52], [-2, 57], [7, 57], [14, 54], [22, 59], [27, 68], [36, 70], [45, 61], [56, 56], [64, 60], [80, 62], [96, 69], [114, 64], [129, 57], [143, 53], [156, 59], [171, 56], [179, 49], [165, 43], [153, 39], [144, 35], [137, 42], [128, 40], [122, 30], [116, 22], [108, 17], [104, 8], [98, 8], [93, 18], [85, 22], [80, 18], [73, 8], [66, 8], [57, 16], [49, 14], [43, 12], [39, 22], [33, 30], [28, 36], [20, 40], [15, 45], [7, 44], [2, 42], [-3, 43], [-8, 39]],
  [[-17, 35], [-4, 37], [9, 37], [22, 33], [31, 30], [35, 22], [43, 12], [50, 10], [46, -5], [40, -16], [34, -25], [28, -34], [18, -35], [12, -29], [8, -18], [3, -6], [-2, 5], [-8, 12], [-15, 16]],
  [[67, 24], [72, 21], [75, 15], [78, 8], [82, 7], [86, 17], [90, 22], [87, 27], [81, 30], [76, 34], [71, 31]],
  [[113, -11], [127, -12], [138, -16], [153, -25], [150, -38], [140, -43], [129, -36], [117, -34], [113, -24]],
  [[130, 33], [134, 36], [138, 41], [143, 45], [146, 42], [143, 35]],
] as [number, number][][];

export function JourneyFigure() {
  const fredericton = projectWorld(-66.64, 45.96);
  const europe = projectWorld(3.7, 48);
  const bhopal = projectWorld(77.41, 23.26);
  const inset = (longitude: number, latitude: number): MapPoint => ({
    x: 650 + ((longitude + 2) / 10) * 280,
    y: 258 + ((53 - latitude) / 14) * 72,
  });
  const brussels = inset(4.35, 50.85);
  const barcelona = inset(2.17, 41.39);
  const paris = inset(2.35, 48.86);
  return (
    <figure className="my-8 overflow-hidden rounded-2xl border border-border bg-card/70 p-2 sm:p-4" aria-label="Map of Bhopal, Fredericton, Brussels, Barcelona and Paris">
      <svg viewBox="0 0 1000 380" role="img" aria-labelledby="journey-map-title" className="block h-auto w-full">
        <title id="journey-map-title">Cities in Arijit’s study journey</title>
        <defs>
          <pattern id="journey-map-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" className="stroke-border" strokeOpacity=".32" strokeWidth=".8" />
          </pattern>
          <linearGradient id="journey-route" x1="0" x2="1">
            <stop offset="0" stopColor="hsl(var(--primary))" stopOpacity=".38" />
            <stop offset="1" stopColor="hsl(var(--primary))" stopOpacity=".95" />
          </linearGradient>
        </defs>
        <rect width="1000" height="380" rx="14" className="fill-background" />
        <rect width="1000" height="380" rx="14" fill="url(#journey-map-grid)" />
        {land.map((coordinates, index) => <path key={index} d={polygonPath(coordinates)} className="fill-secondary/75 stroke-border" strokeWidth="1.1" />)}

        <path d={`M${bhopal.x} ${bhopal.y} C 650 80 476 46 ${fredericton.x} ${fredericton.y} C 390 76 453 70 ${europe.x} ${europe.y}`} fill="none" stroke="url(#journey-route)" strokeWidth="2.3" strokeDasharray="5 6" strokeLinecap="round" />
        <circle cx={fredericton.x} cy={fredericton.y} r="8" className="fill-primary/15" />
        <circle cx={fredericton.x} cy={fredericton.y} r="3.5" className="fill-primary" />
        <text x={fredericton.x + 12} y={fredericton.y - 9} className="fill-foreground" style={{ fontSize: 12, fontWeight: 600 }}>Fredericton</text>
        <text x={fredericton.x + 12} y={fredericton.y + 5} className="fill-muted-foreground" style={{ fontSize: 9 }}>Canada</text>

        <circle cx={europe.x} cy={europe.y} r="9" className="fill-primary/15" />
        <circle cx={europe.x} cy={europe.y} r="3.5" className="fill-primary" />
        <text x={europe.x - 12} y={europe.y - 13} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 9 }}>EUROPE</text>
        <path d={`M${europe.x + 8} ${europe.y + 5} C 570 120 603 187 636 237`} fill="none" className="stroke-primary" strokeOpacity=".48" strokeWidth="1.2" strokeDasharray="3 4" />

        <circle cx={bhopal.x} cy={bhopal.y} r="8" className="fill-primary/15" />
        <circle cx={bhopal.x} cy={bhopal.y} r="3.5" className="fill-primary" />
        <text x={bhopal.x + 12} y={bhopal.y + 1} className="fill-foreground" style={{ fontSize: 12, fontWeight: 600 }}>Bhopal</text>
        <text x={bhopal.x + 12} y={bhopal.y + 15} className="fill-muted-foreground" style={{ fontSize: 9 }}>India</text>

        <rect x="634" y="232" width="340" height="132" rx="10" className="fill-background stroke-border" strokeWidth="1.2" />
        <text x="650" y="249" className="fill-muted-foreground" style={{ fontSize: 8, fontWeight: 600, letterSpacing: 1.2 }}>EUROPE · CLOSE-UP</text>
        <path d={`M${brussels.x} ${brussels.y} C 814 294 774 316 ${barcelona.x} ${barcelona.y} C 767 310 769 295 ${paris.x} ${paris.y}`} fill="none" className="stroke-primary" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
        {[{ point: brussels, name: "Brussels", country: "Belgium", labelX: brussels.x + 10, labelY: brussels.y - 5, anchor: "start" }, { point: barcelona, name: "Barcelona", country: "Spain", labelX: barcelona.x - 9, labelY: barcelona.y + 14, anchor: "end" }, { point: paris, name: "Paris", country: "France", labelX: paris.x - 10, labelY: paris.y - 7, anchor: "end" }].map((city) => (
          <g key={city.name}>
            <circle cx={city.point.x} cy={city.point.y} r="7" className="fill-primary/15" />
            <circle cx={city.point.x} cy={city.point.y} r="3" className="fill-primary" />
            <text x={city.labelX} y={city.labelY} textAnchor={city.anchor as "start" | "end"} className="fill-foreground" style={{ fontSize: 9, fontWeight: 600 }}>{city.name}</text>
            <text x={city.labelX} y={city.labelY + 10} textAnchor={city.anchor as "start" | "end"} className="fill-muted-foreground" style={{ fontSize: 7.5 }}>{city.country}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
