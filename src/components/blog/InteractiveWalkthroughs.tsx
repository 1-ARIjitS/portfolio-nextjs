"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { FigureCaption, figureClass, labelClass, noteClass, panelClass } from "./BlogFigures";

type Step = { title: string; heading: string; body: string; code: ReactNode; art: ReactNode };

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card";
const chip = "rounded-md border border-border bg-card";
const navButton = `grid h-8 w-8 place-items-center rounded-md border border-border text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-35 ${focusRing}`;

/**
 * Every step's art and text is rendered into the same grid cell and only the active one is visible,
 * so the block is always as tall as its tallest step and never jumps when the reader switches steps.
 */
function Walkthrough({ id, label, kicker, title, hint, note, steps }: { id: string; label: string; kicker: string; title: string; hint: string; note: string; steps: Step[] }) {
  const [active, setActive] = useState(0);
  const stacked = (render: (step: Step) => ReactNode) =>
    steps.map((step, index) => (
      <div key={step.title} aria-hidden={index !== active} className={`col-start-1 row-start-1 min-w-0 ${index === active ? "" : "invisible"}`}>
        {render(step)}
      </div>
    ));
  return (
    <figure id={id} className={`${figureClass} scroll-mt-24`} aria-label={label}>
      <FigureCaption kicker={kicker} title={title}>{hint}</FigureCaption>
      <ol className="grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label="Steps">
        {steps.map((step, index) => {
          const current = index === active;
          return (
            <li key={step.title} className="min-w-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={current ? "step" : undefined}
                className={`flex h-full w-full flex-col items-start gap-1 rounded-md border px-2.5 py-2 text-left transition-colors duration-150 ${focusRing} ${current ? "border-primary/45 bg-primary/[0.09] text-foreground" : "border-border/80 bg-background/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"}`}
              >
                <span className={`font-mono text-[0.6875rem] ${current ? "text-primary" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                {/* no bold on the active step: a wider label could re-wrap and shift the layout */}
                <span className="text-xs leading-snug">{step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className={`mt-3 ${panelClass}`}>
        <div className="grid p-3 sm:p-4">{stacked((step) => step.art)}</div>
        <div className="grid border-t border-border/70 p-4">
          {stacked((step) => (
            <>
              <p className="mb-0 font-heading text-base font-medium leading-snug text-foreground">{step.heading}</p>
              <p className="mb-3 mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              <code className="block rounded-md border border-primary/20 bg-primary/[0.05] px-3 py-2 font-mono whitespace-pre-wrap text-[0.6875rem] leading-relaxed sm:text-xs text-primary [overflow-wrap:anywhere]">{step.code}</code>
            </>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">Step {active + 1} of {steps.length}: {steps[active].heading}</p>
      <div className={`flex items-center justify-between gap-3 ${noteClass}`}>
        <span className="min-w-0">{note}</span>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={() => setActive(active - 1)} disabled={active === 0} aria-label="Previous step" className={navButton}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="w-10 text-center font-mono tabular-nums">{active + 1} / {steps.length}</span>
          <button type="button" onClick={() => setActive(active + 1)} disabled={active === steps.length - 1} aria-label="Next step" className={navButton}>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </figure>
  );
}

/* ---------- Self-attention ---------- */

const tokenNames = ["The", "cat", "sat", "down"];
const logits = [0, 2.11, 1.31, 0.25];
const weights = [0.07, 0.58, 0.26, 0.09];
const artClass = "flex h-full flex-col justify-center gap-3";

const attentionSteps: Step[] = [
  {
    title: "Input tokens",
    heading: "Start with the sequence",
    body: "Each token already has an embedding. Self-attention will update each one by looking across the same sequence.",
    code: "X = [x₁, x₂, …, xₙ]",
    art: (
      <div className={artClass}>
        <span className={labelClass}>Sequence in order</span>
        <div className="flex flex-wrap gap-2">
          {tokenNames.map((token, i) => (
            <span key={token} className={`rounded-md border px-3 py-1.5 text-sm ${i === 2 ? "border-primary/40 bg-primary/10 font-medium text-primary" : "border-border bg-card text-foreground"}`}>
              {token}<span className="ml-1.5 font-mono text-[0.6875rem] text-muted-foreground">x{i + 1}</span>
            </span>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">One input vector per token; all positions are processed in parallel. We follow “sat”.</span>
      </div>
    ),
  },
  {
    title: "Project Q, K, V",
    heading: "Give each token three roles",
    body: "Learned projections turn every input vector into a query (what it seeks), a key (what it offers), and a value (the information it carries).",
    code: <>Q = XW<sup>Q</sup>   K = XW<sup>K</sup>   V = XW<sup>V</sup></>,
    art: (
      <div className={`${artClass} sm:grid sm:grid-cols-3 sm:content-center sm:gap-2`}>
        {[
          { key: "Q", name: "Query", text: "What am I looking for?", color: "border-sky-500/30 bg-sky-500/[0.07] text-sky-700 dark:text-sky-300" },
          { key: "K", name: "Key", text: "What can I be matched on?", color: "border-violet-500/30 bg-violet-500/[0.07] text-violet-700 dark:text-violet-300" },
          { key: "V", name: "Value", text: "What information do I carry?", color: "border-amber-500/30 bg-amber-500/[0.07] text-amber-800 dark:text-amber-300" },
        ].map((item) => (
          <div key={item.key} className={`flex items-center gap-3 rounded-md border p-2.5 ${item.color}`}>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-background/80 font-mono text-sm">{item.key}</span>
            <span className="min-w-0">
              <span className="block text-xs font-medium">{item.name}</span>
              <span className="mt-0.5 block text-[0.6875rem] leading-snug opacity-85">{item.text}</span>
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Score matches",
    heading: "Compare a query with every key",
    body: "For the token “sat”, its query is compared with all keys. The scale keeps scores in a useful range before softmax.",
    code: "S = QKᵀ / √dₖ",
    art: (
      <div className={artClass}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={labelClass}>Scaled query–key scores</span>
          <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[0.6875rem] text-primary">query = “sat”</span>
        </div>
        <div className="grid grid-cols-[3rem_repeat(4,minmax(0,1fr))] gap-1.5">
          <span className="self-end text-[0.6875rem] text-muted-foreground">key</span>
          {tokenNames.map((token) => <span key={token} className="text-center text-[0.6875rem] text-muted-foreground">{token}</span>)}
          <span className="flex items-center font-mono text-xs text-primary">q<sub>sat</sub></span>
          {logits.map((score, i) => (
            <span key={tokenNames[i]} className={`grid h-9 place-items-center rounded-md border font-mono text-xs ${i === 1 ? "border-primary/40 bg-primary/15 text-primary" : "border-border/70 bg-secondary/65 text-foreground/75"}`}>{score.toFixed(2)}</span>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">The “cat” key scores highest for this illustrative query.</span>
      </div>
    ),
  },
  {
    title: "Softmax",
    heading: "Turn scores into weights",
    body: "Softmax is applied across each row. The weights sum to one, so the model can distribute attention across the sequence.",
    code: "A = softmax(S),   Σⱼ Aᵢⱼ = 1",
    art: (
      <div className={artClass}>
        <div className="flex items-center justify-between gap-2">
          <span className={labelClass}>The “sat” row after softmax</span>
          <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">sum = 1.00</span>
        </div>
        <div className="space-y-2">
          {tokenNames.map((token, i) => (
            <div key={token} className="grid grid-cols-[3rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs">
              <span className="text-muted-foreground">{token}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-secondary">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${weights[i] * 100}%`, opacity: 0.42 + weights[i] }} />
              </span>
              <span className="text-right font-mono text-foreground/80">{weights[i].toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Mix values",
    heading: "Gather the useful information",
    body: "Each attention weight scales a value vector. Their weighted sum lets “sat” carry forward information from the most relevant tokens.",
    code: "zᵢ = Σⱼ Aᵢⱼ vⱼ",
    art: (
      <div className={artClass}>
        <span className={labelClass}>Weight each value, then sum</span>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {tokenNames.map((token, i) => (
            <div key={token} className={`${chip} px-1 py-2 ${i === 1 ? "border-primary/40" : ""}`}>
              <div className="font-mono text-[0.6875rem] text-muted-foreground">{weights[i].toFixed(2)}·v</div>
              <div className={`mt-0.5 text-xs ${i === 1 ? "font-medium text-primary" : "text-foreground/80"}`}>{token}</div>
            </div>
          ))}
        </div>
        <ArrowDown className="mx-auto h-4 w-4 text-primary/70" aria-hidden="true" />
        <div className="mx-auto rounded-md border border-primary/30 bg-primary/[0.08] px-3 py-1.5 text-xs font-medium text-primary">sum → z<sub>sat</sub></div>
      </div>
    ),
  },
  {
    title: "Contextual output",
    heading: "Return a context-aware sequence",
    body: "The output keeps one vector per input token, now informed by its neighbors. The next sublayer can build on this representation.",
    code: "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V",
    art: (
      <div className={artClass}>
        <span className={labelClass}>Contextual output for “sat”</span>
        <div className="grid grid-cols-8 gap-1.5" aria-hidden="true">
          {[0.2, 0.78, 0.45, 0.9, 0.35, 0.62, 0.28, 0.72].map((value, i) => <span key={i} className="h-8 rounded-md bg-primary" style={{ opacity: value }} />)}
        </div>
        <span className="flex items-start gap-2 text-xs text-muted-foreground">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          The new vector for “sat” now includes useful context from “cat”.
        </span>
      </div>
    ),
  },
];

export function AttentionWalkthrough() {
  return (
    <Walkthrough
      id="self-attention-walkthrough"
      label="Interactive self-attention walkthrough"
      kicker="Self-attention, step by step"
      title="Follow one token as it gathers context."
      hint="Select a step, or use the arrows, to see what the model computes."
      note="Illustrative values; learned weights vary by model and input."
      steps={attentionSteps}
    />
  );
}

/* ---------- RAG pipeline ---------- */

const ragSteps: Step[] = [
  {
    title: "Load sources",
    heading: "Start with the knowledge you trust",
    body: "Load files or other sources into documents. Each document keeps its source metadata so you can trace an answer back later.",
    code: 'PyPDFLoader("research_paper.pdf").load()',
    art: (
      <div className="mx-auto grid h-full w-full max-w-xs grid-cols-3 content-center gap-2">
        {["paper.pdf", "notes.txt", "data.csv"].map((file, i) => (
          <div key={file} className={`min-w-0 rounded-md border px-2 py-3 text-center ${i === 0 ? "border-primary/30 bg-primary/[0.08]" : "border-border bg-card"}`}>
            <div className="mx-auto mb-2 grid h-9 w-8 place-items-center rounded border border-border bg-background font-mono text-[0.625rem] text-muted-foreground">{file.split(".")[1].toUpperCase()}</div>
            <span className="block truncate text-xs text-foreground/80">{file}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Split with overlap",
    heading: "Create passages that can be retrieved",
    body: "Split long documents into manageable chunks. A short overlap preserves the sentence context at each boundary.",
    code: "chunk_size=1000, chunk_overlap=200",
    art: (
      <div className="flex h-full flex-col justify-center gap-1.5">
        {[
          ["01", "…the model learns from patterns", "that appear in the source."],
          ["02", "that appear in the source.", "The next idea begins here."],
          ["03", "The next idea begins here.", "…and continues with evidence."],
        ].map(([id, first, overlap]) => (
          <div key={id} className={`grid grid-cols-[3.75rem_minmax(0,1fr)] items-baseline gap-2 px-2.5 py-1.5 ${chip}`}>
            <span className="font-mono text-[0.6875rem] text-muted-foreground">CHUNK {id}</span>
            <span className="text-xs leading-relaxed text-foreground/80">{first} <span className="rounded bg-primary/10 px-1 text-primary">{overlap}</span></span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Embed + store",
    heading: "Make every passage searchable by meaning",
    body: "An embedding model represents each chunk as a vector. Chroma stores those vectors alongside the original text.",
    code: "Chroma.from_documents(chunks, OpenAIEmbeddings(...))",
    art: (
      <div className={artClass}>
        <div className={`flex min-w-0 items-center gap-2 px-3 py-2 ${chip}`}>
          <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">chunk</span>
          <span className="min-w-0 truncate text-xs text-foreground/80">“The study found …”</span>
          <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="shrink-0 font-mono text-[0.6875rem] text-primary">vector</span>
        </div>
        <div className="grid grid-cols-8 gap-1.5" aria-hidden="true">
          {[0.18, 0.66, 0.35, 0.85, 0.42, 0.72, 0.26, 0.58].map((v, i) => <span key={i} className="h-7 rounded-sm bg-primary" style={{ opacity: v }} />)}
        </div>
        <div className="mx-auto rounded-md border border-primary/25 bg-primary/[0.08] px-3 py-1.5 text-xs font-medium text-primary">vector store · searchable index</div>
      </div>
    ),
  },
  {
    title: "Retrieve matches",
    heading: "Find the passages most relevant to this question",
    body: "The retriever embeds the query, searches the stored vectors, and returns the top five matching chunks for this tutorial.",
    code: 'retriever.invoke("What did the study find?")',
    art: (
      <div className="flex h-full flex-col justify-center gap-1.5">
        <div className="mb-1 flex min-w-0 items-center gap-2 rounded-md border border-primary/25 bg-primary/[0.07] px-3 py-2 text-xs text-primary">
          <span className="shrink-0 font-mono text-[0.6875rem]">QUERY</span>
          <span className="min-w-0 truncate">“What did the study find?”</span>
        </div>
        {[["Closest match · study conclusion", "0.92"], ["Related · evaluation results", "0.84"], ["Related · methods section", "0.78"]].map(([text, score], i) => (
          <div key={text} className={`flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs ${i === 0 ? "border-primary/30 bg-primary/[0.07] text-foreground" : "border-border bg-card text-muted-foreground"}`}>
            <span className="shrink-0 font-mono text-primary">0{i + 1}</span>
            <span className="min-w-0 truncate">{text}</span>
            <span className="ml-auto shrink-0 font-mono text-primary">{score}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Build the prompt",
    heading: "Give the model evidence beside the question",
    body: "Format the retrieved documents into context, then pass both context and question into the prompt template.",
    code: "Context: {context}   ·   Question: {question}",
    art: (
      <div className="flex h-full flex-col justify-center gap-2">
        <div className="rounded-md border border-primary/25 bg-primary/[0.06] p-3">
          <span className={labelClass}>Context · retrieved passages</span>
          <p className="mb-0 mt-1 text-xs leading-relaxed text-foreground/80">The study found a 12% improvement in …</p>
        </div>
        <div className={`p-3 ${chip}`}>
          <span className={labelClass}>Question</span>
          <p className="mb-0 mt-1 text-xs text-foreground/80">What did the study find?</p>
        </div>
      </div>
    ),
  },
  {
    title: "Generate answer",
    heading: "Generate an answer grounded in the retrieved text",
    body: "The LLM answers from the supplied context. The prompt should tell it to say when the context does not contain the answer.",
    code: 'ChatOpenAI(model="gpt-4o", temperature=0)',
    art: (
      <div className="flex h-full flex-col justify-center gap-2">
        <div className={`mx-auto px-3 py-1.5 text-xs font-medium text-foreground ${chip}`}>LLM reads context + question</div>
        <ArrowDown className="mx-auto h-4 w-4 text-primary/70" aria-hidden="true" />
        <div className="rounded-md border border-primary/30 bg-primary/[0.06] p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-primary"><Check className="h-3.5 w-3.5" aria-hidden="true" />Answer with evidence</div>
          <p className="mb-0 mt-1 text-xs leading-relaxed text-foreground/80">The study reported a 12% improvement, based on the retrieved results section.</p>
        </div>
      </div>
    ),
  },
];

export function RagWalkthrough() {
  return (
    <Walkthrough
      id="rag-walkthrough"
      label="Interactive walkthrough of a retrieval augmented generation application"
      kicker="A RAG pipeline, step by step"
      title="From your documents to an answer with evidence."
      hint="Select a step, or use the arrows. The example follows the LangChain components used below."
      note="Steps 1–3 run once to build the index; steps 4–6 run for every question."
      steps={ragSteps}
    />
  );
}
