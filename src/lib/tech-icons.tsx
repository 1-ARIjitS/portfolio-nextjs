import React from "react";
import { cn } from "@/lib/utils";
import { ConceptIcon, hasConceptIcon } from "@/lib/concept-icons";

/**
 * Real logos for real tools (public/icons/tech, credits in icons-credits.json).
 * Concepts with no mark (ML, NLP, DSA ...) get a serif monogram instead of a stock glyph.
 */
export interface TechAsset {
  src?: string;
  /** Black or near-black mark: inverted in dark theme so it stays legible. */
  ink?: boolean;
  /** Mark that needs a white ground in dark theme. */
  plaque?: boolean;
  /** Wordmark wider than tall. */
  wide?: boolean;
  /** Monogram shown when there is no mark. */
  mono?: string;
}

const TECH_MAP: Record<string, TechAsset> = {
  "C/C++": { src: "/icons/tech/c-plusplus.svg" },
  C: { src: "/icons/tech/c.svg" },
  Python: { src: "/icons/tech/python.svg" },
  Java: { src: "/icons/tech/java.svg" },
  Shell: { src: "/icons/tech/bash.svg", plaque: true },
  OOPs: { mono: "OOP" },
  DSA: { mono: "DSA" },

  ML: { mono: "ML" },
  DL: { mono: "DL" },
  NLP: { mono: "NLP" },
  CV: { mono: "CV" },
  LLM: { mono: "LLM" },
  Agents: { mono: "Ag" },
  LangChain: { src: "/icons/tech/langchain.svg", ink: true },
  LangGraph: {},
  PyTorch: { src: "/icons/tech/pytorch.svg" },
  TensorFlow: { src: "/icons/tech/tensorflow.svg" },
  "Scikit-learn": { src: "/icons/tech/scikitlearn.svg" },
  OpenCV: { src: "/icons/tech/opencv.svg" },

  NumPy: { src: "/icons/tech/numpy.svg" },
  Pandas: { src: "/icons/tech/pandas-icon.svg", plaque: true },
  Seaborn: { src: "/icons/tech/seaborn-icon.svg" },
  Matplotlib: { src: "/icons/tech/matplotlib-icon.svg" },
  SQL: { mono: "SQL" },
  PostgreSQL: { src: "/icons/tech/postgres.svg" },
  Neo4J: { src: "/icons/tech/neo4j.svg", plaque: true, wide: true },
  GraphDB: { mono: "G" },
  SPARQL: { src: "/icons/tech/sparql.svg" },
  Cypher: { src: "/icons/tech/file-neo4j.svg" },

  Streamlit: { src: "/icons/tech/streamlit.svg", wide: true },
  Airflow: { src: "/icons/tech/airflow.svg" },
  PySpark: { src: "/icons/tech/apachespark.svg" },
  Docker: { src: "/icons/tech/docker.svg" },
  GCS: { src: "/icons/tech/google-cloud.svg" },
  GCP: { src: "/icons/tech/google-cloud.svg" },
  Minio: { src: "/icons/tech/minio.svg" },
  "Big Data": { mono: "BD" },

  OracleDB: { src: "/icons/tech/oracle.svg", wide: true },
  "Google ADK": { src: "/icons/tech/google-cloud.svg" },
  FastAPI: { src: "/icons/tech/fastapi.svg" },
  FFI: { mono: "FFI" },
  "CI/CD": { mono: "CI" },
  "GitHub Actions": { src: "/icons/tech/github-actions.svg" },
  Mediapipe: { src: "/icons/tech/mediapipe.svg" },
  Keras: { src: "/icons/tech/keras.svg" },
  MATLAB: { src: "/icons/tech/matlab.svg" },
  YOLO: { src: "/icons/tech/ultralytics.svg", plaque: true },
  IoT: { mono: "IoT" },

  "Next.js": { src: "/icons/tech/nextjs.svg", ink: true },
  "GPT-4.1": { src: "/icons/tech/openai.svg", ink: true },
  "GPT-4": { src: "/icons/tech/openai.svg", ink: true },
  Groq: { src: "/icons/tech/groq.svg", wide: true, plaque: true },
  Ollama: { src: "/icons/tech/ollama.svg", ink: true },
  whisper: { src: "/icons/tech/openai.svg", ink: true },
  TypeScript: { src: "/icons/tech/typescript.svg" },
  Redis: { src: "/icons/tech/redis.svg" },
  "Gemini-2.5-Pro": { src: "/icons/tech/gemini.svg" },
  Gemini: { src: "/icons/tech/gemini.svg" },
  "Perplexity API": { src: "/icons/tech/perplexity.svg" },
  "Mistral-large": { src: "/icons/tech/mistral.svg" },
  HuggingFace: { src: "/icons/tech/hugging-face.svg" },
  Langchain: { src: "/icons/tech/langchain.svg", ink: true },
  Moviepy: { mono: "Mp" },
  "FLUX.1-dev": { mono: "Fx" },
  Tavily: { mono: "Tv" },
  "Edge-tts": { mono: "TTS" },
  Asyncio: { src: "/icons/tech/python.svg" },
  Pydub: { src: "/icons/tech/python.svg" },
  Selenium: { src: "/icons/tech/selenium.svg" },
  pySpark: { src: "/icons/tech/apachespark.svg" },
  MLflow: { src: "/icons/tech/mlflow.svg" },
  BigQuery: { src: "/icons/tech/googlebigquery.svg" },
  "Looker Studio": { src: "/icons/tech/looker.svg" },
  Llama: { src: "/icons/tech/meta.svg" },
  "InterSystems IRIS Vector Search": { mono: "IRIS" },
  RAG: { mono: "RAG" },
};

function monogramFor(name: string) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
  if (words.length > 1) return words.map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  return name.slice(0, 2);
}

export function getTechAsset(name: string): TechAsset {
  return TECH_MAP[name] ?? { mono: monogramFor(name) };
}

/** The mark alone, sized in px. Decorative: callers render the name as text. */
export function TechLogo({
  name,
  size = 16,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const asset = getTechAsset(name);

  if (!asset.src && hasConceptIcon(name)) {
    return <ConceptIcon name={name} size={size} className={className} />;
  }

  if (!asset.src) {
    const text = asset.mono ?? monogramFor(name);
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center justify-center flex-shrink-0 font-[family-name:var(--font-display)] leading-none text-foreground/80 select-none",
          className
        )}
        style={{
          width: size,
          height: size,
          fontSize: Math.round(size * (text.length > 2 ? 0.5 : 0.66)),
          letterSpacing: "-0.02em",
        }}
      >
        {text}
      </span>
    );
  }

  const w = asset.wide ? Math.round(size * 1.6) : size;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center flex-shrink-0",
        asset.plaque && "dark:rounded-[4px] dark:bg-white dark:p-[2px]",
        className
      )}
      style={{ width: asset.plaque ? undefined : w, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG marks; next/image adds no value here */}
      <img
        src={asset.src}
        alt=""
        width={w}
        height={size}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn("object-contain select-none max-h-full", asset.ink && "dark:invert")}
        style={{ width: asset.plaque ? Math.max(w - 4, 8) : w, height: asset.plaque ? size - 4 : size }}
      />
    </span>
  );
}

/** Logo + name, as one quiet pill. */
export function TechChip({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("chip", className)}>
      <TechLogo name={name} size={16} />
      <span>{name}</span>
    </span>
  );
}
