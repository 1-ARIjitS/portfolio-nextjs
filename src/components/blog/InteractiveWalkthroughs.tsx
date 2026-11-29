"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const figureFrame = "my-8 rounded-2xl border border-border bg-card/70 p-4 sm:p-6";
const monoLabel = "font-mono text-[0.62rem] uppercase tracking-[0.15em] text-muted-foreground";

const attentionSteps = [
  {
    title: "Input tokens",
    short: "X",
    heading: "Start with the sequence",
    body: "Each token already has an embedding. Self-attention will update each one by looking across the same sequence.",
    formula: "X = [x₁, x₂, …, xₙ]",
  },
  {
    title: "Project Q, K, V",
    short: "Q · K · V",
    heading: "Give each token three roles",
    body: "Learned projections turn every input vector into a query (what it seeks), a key (what it offers), and a value (the information it carries).",
    formula: "Q = XWQ     K = XWK     V = XWV",
  },
  {
    title: "Score matches",
    short: "QKᵀ / √dₖ",
    heading: "Compare a query with every key",
    body: "For the token “sat”, its query is compared with all keys. The scale keeps scores in a useful range before softmax.",
    formula: "S = QKᵀ / √dₖ",
  },
  {
    title: "Softmax",
    short: "A",
    heading: "Turn scores into weights",
    body: "Softmax is applied across each row. The weights sum to one, so the model can distribute attention across the sequence.",
    formula: "A = softmax(S),   Σⱼ Aᵢⱼ = 1",
  },
  {
    title: "Mix values",
    short: "A · V",
    heading: "Gather the useful information",
    body: "Each attention weight scales a value vector. Their weighted sum lets “sat” carry forward information from the most relevant tokens.",
    formula: "zᵢ = Σⱼ Aᵢⱼ vⱼ",
  },
  {
    title: "Contextual output",
    short: "Z",
    heading: "Return a context-aware sequence",
    body: "The output keeps one vector per input token, now informed by its neighbors. The next sublayer can build on this representation.",
    formula: "Attention(Q, K, V) = softmax(QKᵀ / √dₖ)V",
  },
];

const tokenNames = ["The", "cat", "sat", "down"];
const logits = [0, 2.11, 1.31, 0.25];
const weights = [0.07, 0.58, 0.26, 0.09];

function AttentionStageArt({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="flex min-h-32 flex-col justify-center gap-3 rounded-xl border border-border/70 bg-background/65 p-4">
        <div className={monoLabel}>Sequence in order</div>
        <div className="flex flex-wrap gap-2">
          {tokenNames.map((token, i) => <span key={token} className={`rounded-lg border px-3 py-2 text-sm ${i === 2 ? "border-primary/40 bg-primary/10 font-medium text-primary" : "border-border bg-card text-foreground"}`}>{token}<span className="ml-1.5 text-[0.62rem] text-muted-foreground">x{i + 1}</span></span>)}
        </div>
        <div className="text-xs text-muted-foreground">One input vector per token · all positions can be processed in parallel</div>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div className="grid min-h-32 grid-cols-1 gap-2 rounded-xl border border-border/70 bg-background/65 p-3 sm:grid-cols-3">
        {[
          { key: "Q", name: "Query", text: "What am I looking for?", color: "border-sky-500/30 bg-sky-500/[0.07] text-sky-600 dark:text-sky-300" },
          { key: "K", name: "Key", text: "What can I be matched on?", color: "border-violet-500/30 bg-violet-500/[0.07] text-violet-600 dark:text-violet-300" },
          { key: "V", name: "Value", text: "What information do I carry?", color: "border-amber-500/30 bg-amber-500/[0.07] text-amber-700 dark:text-amber-300" },
        ].map((item) => <div key={item.key} className={`flex items-center gap-3 rounded-lg border p-3 ${item.color}`}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-background/80 font-mono text-sm">{item.key}</span><span><strong className="block text-xs font-medium">{item.name}</strong><span className="mt-0.5 block text-[0.65rem] leading-snug opacity-80">{item.text}</span></span></div>)}
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="min-h-32 rounded-xl border border-border/70 bg-background/65 p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className={monoLabel}>Scaled query–key scores</span><span className="rounded-md bg-primary/10 px-2 py-1 font-mono text-[0.67rem] text-primary">query = “sat”</span></div>
        <div className="grid grid-cols-[3.4rem_repeat(4,minmax(0,1fr))] gap-1.5 sm:gap-2">
          <span className="flex items-center text-[0.65rem] text-muted-foreground">key</span>
          {tokenNames.map((token) => <span key={token} className="text-center text-[0.65rem] text-muted-foreground">{token}</span>)}
          <span className="flex items-center font-mono text-xs text-primary">q_sat</span>
          {logits.map((score, i) => <span key={tokenNames[i]} className={`grid h-9 place-items-center rounded-md border font-mono text-xs ${i === 1 ? "border-primary/40 bg-primary/15 text-primary" : "border-border/70 bg-secondary/65 text-foreground/75"}`}>{score.toFixed(2)}</span>)}
        </div>
        <p className="mb-0 mt-2 text-[0.65rem] text-muted-foreground">The “cat” key scores highest for this illustrative query.</p>
      </div>
    );
  }
  if (step === 3) {
    return (
      <div className="min-h-32 rounded-xl border border-border/70 bg-background/65 p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2"><span className={monoLabel}>One row after softmax</span><span className="font-mono text-[0.67rem] text-muted-foreground">sum = 1.00</span></div>
        <div className="space-y-2">
          {tokenNames.map((token, i) => <div key={token} className="grid grid-cols-[3.4rem_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs"><span className="text-muted-foreground">{token}</span><span className="h-2.5 overflow-hidden rounded-full bg-secondary"><span className="block h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${weights[i] * 100}%`, opacity: 0.42 + weights[i] }} /></span><span className="text-right font-mono text-foreground/80">{weights[i].toFixed(2)}</span></div>)}
        </div>
      </div>
    );
  }
  if (step === 4) {
    return (
      <div className="flex min-h-32 flex-col justify-center gap-3 rounded-xl border border-border/70 bg-background/65 p-3 sm:p-4">
        <div className={monoLabel}>Weight each value, then sum</div>
        <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_auto_minmax(5rem,1fr)] items-center gap-1.5 text-center sm:gap-2">
          {tokenNames.map((token, i) => <div key={token} className="rounded-lg border border-border bg-card px-1 py-2"><div className="font-mono text-[0.64rem] text-muted-foreground">{weights[i].toFixed(2)} × V</div><div className={`mt-1 text-xs ${i === 1 ? "font-medium text-primary" : "text-foreground/80"}`}>{token}</div></div>)}
          <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
          <div className="rounded-lg border border-primary/30 bg-primary/[0.08] px-2 py-3 text-xs font-medium text-primary">sum → z_sat</div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-32 flex-col justify-center gap-3 rounded-xl border border-primary/25 bg-primary/[0.045] p-4">
      <div className={monoLabel}>Contextual output for “sat”</div>
      <div className="grid grid-cols-[repeat(8,minmax(0,1fr))] gap-1.5" aria-hidden="true">
        {[0.2, 0.78, 0.45, 0.9, 0.35, 0.62, 0.28, 0.72].map((value, i) => <span key={i} className="h-8 rounded-md bg-primary" style={{ opacity: value }} />)}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />New representation includes the useful context from “cat”.</div>
    </div>
  );
}

export function AttentionWalkthrough() {
  const [active, setActive] = useState(0);
  const step = attentionSteps[active];
  return (
    <figure id="self-attention-walkthrough" className={`${figureFrame} scroll-mt-24`} aria-label="Interactive self-attention walkthrough">
      <figcaption className="mb-4">
        <span className={monoLabel}>Explore the attention architecture</span>
        <div className="mt-1 font-heading text-lg font-medium text-foreground">Follow one token as it gathers context.</div>
        <p className="mb-0 mt-1 text-xs text-muted-foreground">Select a stage to highlight it and see what the model computes.</p>
      </figcaption>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
        {attentionSteps.map((item, index) => (
          <button key={item.title} type="button" onClick={() => setActive(index)} aria-pressed={active === index} aria-controls="attention-walkthrough-detail" className={`group min-h-[4.65rem] rounded-lg border p-2.5 text-left transition-[border-color,background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${active === index ? "border-primary/45 bg-primary/[0.09]" : "border-border/80 bg-background/60 hover:border-primary/30"}`}>
            <span className={`mb-1.5 block font-mono text-[0.59rem] ${active === index ? "text-primary" : "text-muted-foreground"}`}>0{index + 1} · {item.short}</span>
            <span className={`block text-xs leading-snug ${active === index ? "font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>{item.title}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="min-w-0"><AttentionStageArt step={active} /></div>
        <div id="attention-walkthrough-detail" aria-live="polite" className="flex min-w-0 flex-col justify-center rounded-xl border border-border/70 bg-background/65 p-4">
          <span className={monoLabel}>Step {active + 1} of {attentionSteps.length}</span>
          <h4 className="mb-2 mt-1 font-heading text-base font-medium text-foreground">{step.heading}</h4>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          <div className="rounded-lg border border-primary/20 bg-primary/[0.05] px-3 py-2.5 font-mono text-xs text-primary">{step.formula}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3 text-[0.65rem] text-muted-foreground">
        <span>Illustrative values · the learned weights vary by model and input</span>
        <span className="font-mono">{active + 1} / {attentionSteps.length}</span>
      </div>
    </figure>
  );
}

const ragSteps = [
  {
    title: "Load sources",
    label: "01 · LOAD",
    heading: "Start with the knowledge you trust",
    body: "Load files or other sources into documents. Each document keeps its source metadata so you can trace an answer back later.",
    code: 'PyPDFLoader("research_paper.pdf").load()',
    visual: "documents",
  },
  {
    title: "Split with overlap",
    label: "02 · CHUNK",
    heading: "Create passages that can be retrieved",
    body: "Split long documents into manageable chunks. A short overlap preserves the sentence context at each boundary.",
    code: "chunk_size=1000, chunk_overlap=200",
    visual: "chunks",
  },
  {
    title: "Embed + store",
    label: "03 · INDEX",
    heading: "Make every passage searchable by meaning",
    body: "An embedding model represents each chunk as a vector. Chroma stores those vectors alongside the original text.",
    code: "Chroma.from_documents(chunks, OpenAIEmbeddings(...))",
    visual: "index",
  },
  {
    title: "Retrieve matches",
    label: "04 · RETRIEVE",
    heading: "Find the passages most relevant to this question",
    body: "The retriever embeds the query, searches the stored vectors, and returns the top five matching chunks for this tutorial.",
    code: 'retriever.invoke("What did the study find?")',
    visual: "retrieval",
  },
  {
    title: "Build the prompt",
    label: "05 · CONTEXT",
    heading: "Give the model evidence beside the question",
    body: "Format the retrieved documents into context, then pass both context and question into the prompt template.",
    code: "Context: {context}   ·   Question: {question}",
    visual: "prompt",
  },
  {
    title: "Generate answer",
    label: "06 · ANSWER",
    heading: "Generate an answer grounded in the retrieved text",
    body: "The LLM answers from the supplied context. The prompt should tell it to say when the context does not contain the answer.",
    code: "ChatOpenAI(model=\"gpt-4o\", temperature=0)",
    visual: "answer",
  },
];

function RagStageArt({ visual }: { visual: string }) {
  if (visual === "documents") {
    return <div className="flex min-h-36 items-center justify-center gap-2 rounded-xl border border-border/70 bg-background/65 p-4">{["paper.pdf", "notes.txt", "data.csv"].map((file, i) => <div key={file} className={`rounded-lg border px-2.5 py-3 text-center ${i === 0 ? "border-primary/30 bg-primary/[0.08]" : "border-border bg-card"}`}><div className="mx-auto mb-2 grid h-8 w-7 place-items-center rounded border border-border bg-background text-[0.55rem] font-mono text-muted-foreground">{file.split(".")[1].toUpperCase()}</div><span className="block max-w-20 truncate text-[0.65rem] text-foreground/80">{file}</span></div>)}</div>;
  }
  if (visual === "chunks") {
    return <div className="min-h-36 space-y-2 rounded-xl border border-border/70 bg-background/65 p-3">{[
      ["CHUNK 01", "…the model learns from patterns", "that appear in the source."],
      ["CHUNK 02", "that appear in the source.", "The next idea begins here."],
      ["CHUNK 03", "The next idea begins here.", "…and continues with evidence."],
    ].map(([label, first, overlap]) => <div key={label} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-2 rounded-md border border-border/70 bg-card px-2 py-1.5"><span className="font-mono text-[0.58rem] text-muted-foreground">{label}</span><span className="text-[0.65rem] leading-relaxed text-foreground/80">{first} <mark className="rounded bg-primary/10 px-1 text-primary">{overlap}</mark></span></div>)}</div>;
  }
  if (visual === "index") {
    return <div className="flex min-h-36 flex-col justify-center gap-3 rounded-xl border border-border/70 bg-background/65 p-4"><div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2"><span className="rounded bg-secondary px-2 py-1 text-[0.62rem] font-mono text-muted-foreground">chunk</span><span className="text-xs text-foreground/80">“The study found …”</span><ArrowRight className="ml-auto h-4 w-4 text-primary" aria-hidden="true"/><span className="font-mono text-[0.65rem] text-primary">vector</span></div><div className="grid grid-cols-8 gap-1.5 pl-3" aria-hidden="true">{[.18,.66,.35,.85,.42,.72,.26,.58].map((v,i)=><span key={i} className="h-8 rounded-sm bg-primary" style={{opacity:v}}/>)}</div><div className="mx-auto rounded-lg border border-primary/25 bg-primary/[0.08] px-4 py-2 text-xs font-medium text-primary">vector store · searchable index</div></div>;
  }
  if (visual === "retrieval") {
    return <div className="flex min-h-36 flex-col justify-center gap-2 rounded-xl border border-border/70 bg-background/65 p-3"><div className="mb-1 flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/[0.07] px-3 py-2 text-xs text-primary"><span className="font-mono text-[0.62rem]">QUERY</span><span>“What did the study find?”</span></div>{["Closest match · study conclusion", "Related · evaluation results", "Related · methods section"].map((text,i)=><div key={text} className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[0.65rem] ${i===0?"border-primary/30 bg-primary/[0.07] text-foreground":"border-border bg-card text-muted-foreground"}`}><span className="font-mono text-primary">0{i+1}</span>{text}<span className="ml-auto text-primary">{["0.92","0.84","0.78"][i]}</span></div>)}</div>;
  }
  if (visual === "prompt") {
    return <div className="flex min-h-36 flex-col justify-center gap-2 rounded-xl border border-border/70 bg-background/65 p-3"><div className="rounded-lg border border-primary/25 bg-primary/[0.06] p-3"><span className={monoLabel}>CONTEXT · retrieved passages</span><p className="mb-0 mt-1 text-xs leading-relaxed text-foreground/80">The study found a 12% improvement in …</p></div><div className="rounded-lg border border-border bg-card p-3"><span className={monoLabel}>QUESTION</span><p className="mb-0 mt-1 text-xs text-foreground/80">What did the study find?</p></div></div>;
  }
  return <div className="flex min-h-36 flex-col justify-center gap-2 rounded-xl border border-primary/25 bg-primary/[0.045] p-4"><div className="mx-auto rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium text-foreground">LLM reads context + question</div><ArrowRight className="mx-auto h-4 w-4 rotate-90 text-primary" aria-hidden="true"/><div className="rounded-lg border border-primary/30 bg-background/75 p-3"><div className="flex items-center gap-2 text-xs font-medium text-primary"><Check className="h-3.5 w-3.5" aria-hidden="true"/>Answer with evidence</div><p className="mb-0 mt-1 text-xs leading-relaxed text-foreground/80">The study reported a 12% improvement, based on the retrieved results section.</p></div></div>;
}

export function RagWalkthrough() {
  const [active, setActive] = useState(0);
  const step = ragSteps[active];
  return (
    <figure id="rag-walkthrough" className={`${figureFrame} scroll-mt-24`} aria-label="Interactive walkthrough of a retrieval augmented generation application">
      <figcaption className="mb-4">
        <span className={monoLabel}>Build a RAG pipeline · select each stage</span>
        <div className="mt-1 font-heading text-lg font-medium text-foreground">From your documents to an answer with evidence.</div>
        <p className="mb-0 mt-1 text-xs text-muted-foreground">The example follows the LangChain components used below.</p>
      </figcaption>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {ragSteps.map((item, index) => (
          <button key={item.title} type="button" onClick={() => setActive(index)} aria-pressed={active === index} aria-controls="rag-walkthrough-detail" className={`min-h-[4.7rem] rounded-lg border p-2.5 text-left transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${active === index ? "border-primary/45 bg-primary/[0.09]" : "border-border/80 bg-background/60 hover:border-primary/30"}`}>
            <span className={`mb-1.5 block font-mono text-[0.58rem] ${active === index ? "text-primary" : "text-muted-foreground"}`}>{item.label}</span>
            <span className={`block text-xs leading-snug ${active === index ? "font-medium text-foreground" : "text-muted-foreground"}`}>{item.title}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <RagStageArt visual={step.visual} />
        <div id="rag-walkthrough-detail" aria-live="polite" className="flex min-w-0 flex-col justify-center rounded-xl border border-border/70 bg-background/65 p-4">
          <span className={monoLabel}>Step {active + 1} of {ragSteps.length}</span>
          <h4 className="mb-2 mt-1 font-heading text-base font-medium text-foreground">{step.heading}</h4>
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          <code className="block overflow-x-auto rounded-lg border border-primary/20 bg-primary/[0.05] px-3 py-2.5 font-mono text-[0.68rem] leading-relaxed text-primary">{step.code}</code>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3 text-[0.65rem] text-muted-foreground">
        <span>At question time, retrieval connects back to the stored index.</span>
        <span className="font-mono">{active + 1} / {ragSteps.length}</span>
      </div>
    </figure>
  );
}
