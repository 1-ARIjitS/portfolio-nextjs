"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Medal } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import { ProjectMark, ProjectPoster } from "@/components/sections/ProjectArt";
import { TechChip } from "@/lib/tech-icons";
import { splitMedal, withFigures } from "@/lib/figures";
import { cn } from "@/lib/utils";

interface Project {
  id: string;
  title: string;
  period: string;
  category: string;
  status: string;
  description: string;
  technologies: string[];
  achievements: string[];
  links: {
    github?: string;
    demo?: string;
    consumerApp?: string;
    vendorApp?: string;
  };
  type: string;
}

const projectsData: Project[] = [
  {
    id: "oasis-os",
    title: "OASIS OS",
    period: "2024",
    category: "Agents, GUI-Automation, LLM, GEN-AI",
    status: "Completed",
    description:
      "Intelligent Workflow Automation Platform that transforms workspaces with AI-powered automation. Teach OASIS OS your workflows once, and watch it handle repetitive tasks forever. Features teach mode recording, cross-platform GUI automation, and modern web interface.",
    technologies: [
      "Python",
      "Next.js",
      "FastAPI",
      "GPT-4.1",
      "Groq",
      "Ollama",
      "whisper",
      "TypeScript",
      "LangGraph",
      "LangChain",
    ],
    achievements: [
      "Teach Mode: Record workflows with mouse/keyboard tracking and voice commands",
      "Cross-platform GUI automation (Windows, macOS, Linux) with visual debugging",
      "Extensible architecture with FastAPI backend and multiple AI model support",
      "Smart automation with workflow execution via simple commands",
      "Voice command integration with speech-to-text",
    ],
    links: {
      github: "https://github.com/1-ARIjitS/Oasis-OS",
    },
    type: "Personal Project",
  },
  {
    id: "revpoints-plus",
    title: "RevPoints+",
    period: "2024",
    category: "Agents, LLM, GEN-AI",
    status: "Completed",
    description:
      "AI-powered personalized point redemption system for Revolut users. Analyzes transaction history to proactively recommend partner vendors where users can spend points, while helping small businesses gain visibility through automated marketing campaigns using multimodal AI.",
    technologies: [
      "Python",
      "Streamlit",
      "Redis",
      "LangGraph",
      "LangChain",
      "Gemini-2.5-Pro",
      "Perplexity API",
    ],
    achievements: [
      "🥉 Winner at MLH HackUPC 2025",
      "End-to-end AI automation: Brochure upload to live campaign in under 2 minutes",
      "Real-time personalized feed updates using Redis Streams with <200ms latency",
      "Human-in-the-loop campaign refinement system for vendor control",
      "Automated vendor recruitment using Perplexity API for business enrichment",
      "Transaction-based user profiling with dynamic recommendation scoring",
      "Pub/Sub notification system for timely, targeted promotions",
    ],
    links: {
      demo: "https://devpost.com/software/revpoints",
      consumerApp: "https://revpoints-plus-consumer.streamlit.app",
      vendorApp: "https://revpoints-plus-vendor.streamlit.app",
    },
    type: "Hackathon",
  },
  {
    id: "splat-space-diffusion",
    title: "Splat Space Diffusion",
    period: "September 2024 – Present",
    category: "GEN-AI, CV, DL",
    status: "In Progress",
    description:
      "Advanced image generation project using Diffusion Models and 2D Gaussian Splatting. Training diffusion models on Gaussian representations in splat space instead of pixel or embedding space for enhanced image generation quality.",
    technologies: ["Python", "OpenCV", "PyTorch"],
    achievements: [
      "Novel approach to diffusion model training in splat space",
      "Enhanced image generation quality through Gaussian representations",
      "Innovative combination of diffusion models and Gaussian splatting",
    ],
    links: {
      demo: "https://drive.google.com/drive/folders/14F9iQK45AnOSNxvXk0qpHpVjC22lR4ks?usp=sharing",
    },
    type: "Research",
  },
  {
    id: "medireels",
    title: "MediReels",
    period: "October 2024",
    category: "LLM, GEN-AI",
    status: "Completed",
    description:
      "Mistral X Alan Hackathon project - A platform for generating engaging short videos on medical topics. Reduces content creation time from several days of research, creation, and editing to under 10 minutes.",
    technologies: [
      "Python",
      "Mistral-large",
      "GCP",
      "HuggingFace",
      "Streamlit",
      "FastAPI",
      "Edge-tts",
      "Langchain",
      "Moviepy",
      "FLUX.1-dev",
      "Tavily",
      "Asyncio",
      "Pydub",
    ],
    achievements: [
      "Reduced content creation time by 99% (days to minutes)",
      "Automated medical video generation pipeline",
    ],
    links: {
      github: "https://github.com/1-ARIjitS/MediReels",
    },
    type: "Hackathon",
  },
  {
    id: "spicybytes",
    title: "SpicyBytes",
    period: "February – July 2024",
    category: "BIG DATA, GEN-AI, VLM, LLM, DL, ML",
    status: "Completed",
    description:
      "Comprehensive platform aimed at reducing food waste for 200K+ students in Barcelona. Scraped 1M+ product listings from 15K+ stores across 60+ postal codes. Pitched as a startup at UPC.",
    technologies: [
      "Python",
      "Scikit-learn",
      "Selenium",
      "pySpark",
      "MLflow",
      "Streamlit",
      "BigQuery",
      "Minio",
      "GCS",
      "Airflow",
      "Neo4J",
      "GraphDB",
      "Looker Studio",
      "Llama",
      "Langchain",
      "Gemini",
    ],
    achievements: [
      "Scraped 1M+ product listings from 15K+ stores across 60+ postal codes",
      "Integrated multilingual OCR using Gemini-1.5-pro for inventory automation",
      "Forecasted sales trends using Facebook Prophet and implemented dynamic pricing",
      "Integrated Llama-based food recommendation engine and BERT sentiment analysis",
      "Pitched as startup at UPC for 200K+ students",
    ],
    links: {
      github: "https://github.com/1-ARIjitS/SpicyBytes",
    },
    type: "Startup",
  },
  {
    id: "klinic",
    title: "Klìnic",
    period: "May 2024",
    category: "LLM, KG, GEN-AI, DL",
    status: "Completed",
    description:
      "1st place winner at MLH HackUPC 2024. Platform to assist clinicians and researchers in navigating the landscape of previous clinical trials using knowledge graphs and RAG architecture.",
    technologies: [
      "Python",
      "LLM",
      "GPT-4",
      "LangChain",
      "InterSystems IRIS Vector Search",
      "RAG",
      "Streamlit",
    ],
    achievements: [
      "🥇 1st place at MLH HackUPC 2024",
      "Created knowledge graph with 500K+ entries from NIH MedGen and clinical trials",
      "Used KG embeddings in RAG to enhance query accuracy and reduce hallucinations",
      "Stored KG in IRIS vector DB with similarity-based disease matching",
      "Retrieved clinical trial info via API with GPT-4 summarization",
    ],
    links: {
      demo: "https://devpost.com/software/x-grmvsx",
    },
    type: "Hackathon",
  },
];

const linkLabels: { key: keyof Project["links"]; label: string }[] = [
  { key: "github", label: "GitHub" },
  { key: "demo", label: "Demo" },
  { key: "consumerApp", label: "Consumer" },
  { key: "vendorApp", label: "Vendor" },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function ProjectsSection() {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const total = projectsData.length;

  const go = useCallback(
    (next: number) => setIndex(((next % total) + total) % total),
    [total]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    touchX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (touchX.current === null) return;
    const dx = e.clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 48) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="section ground-ink">
      <div className="wrap">
        <SectionHeader
          id="projects-title"
          title="Featured Projects"
          lede="A showcase of my work in AI, Machine Learning, and Software Engineering"
        />

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured projects"
          onKeyDown={onKeyDown}
        >
          {/* Controls */}
          <div className="mb-8 flex items-center justify-between gap-6">
            <p className="figure text-[0.9375rem] text-muted-foreground" aria-live="polite">
              <span className="text-foreground">{pad(index + 1)}</span> / {pad(total)}
            </p>
            <div className="hidden h-px flex-1 bg-border sm:block" aria-hidden="true">
              <div
                className="h-px origin-left bg-foreground transition-transform duration-300 ease-crisp"
                style={{ transform: `scaleX(${(index + 1) / total})` }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(index - 1)}
                className="btn-icon h-12 w-12 text-foreground"
                aria-label="Previous project"
              >
                <ArrowLeft strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="btn-icon h-12 w-12 text-foreground"
                aria-label="Next project"
              >
                <ArrowRight strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Picker: a segmented track, one equal column per project.
              Nothing moves or grows, so nothing can be clipped. */}
          <nav aria-label="Choose a project" className="mb-12">
            <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 no-scrollbar lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
              {projectsData.map((project, i) => {
                const active = i === index;
                return (
                  <li key={project.id} className="w-[168px] flex-shrink-0 snap-start lg:w-auto lg:min-w-0">
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={active ? "true" : undefined}
                      aria-label={`Show ${project.title}`}
                      className="group relative flex h-full w-full items-start gap-3 border-t border-border pb-2 pt-4 text-left focus-visible:outline-offset-4"
                    >
                      {/* the segment fills when its project is showing */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute -top-px left-0 h-[2px] w-full origin-left transition-transform duration-300 ease-crisp",
                          active
                            ? "scale-x-100 bg-foreground"
                            : "scale-x-0 bg-foreground/40 group-hover:scale-x-100"
                        )}
                      />
                      <span
                        className={cn(
                          "h-11 w-11 flex-shrink-0 overflow-hidden rounded-[12px] transition-[box-shadow,opacity] duration-200",
                          active
                            ? "opacity-100 shadow-[0_0_0_2px_hsl(var(--background)),0_0_0_3.5px_hsl(var(--foreground))]"
                            : "opacity-70 group-hover:opacity-100"
                        )}
                      >
                        <ProjectMark id={project.id} />
                      </span>
                      <span className="min-w-0 pt-0.5">
                        <span className="figure block text-[0.75rem] text-muted-foreground">{pad(i + 1)}</span>
                        <span
                          className={cn(
                            "mt-0.5 block break-words text-[0.875rem] leading-snug transition-colors duration-200",
                            active ? "font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground"
                          )}
                        >
                          {project.title}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Stage: the active slide sets the height; the others sit on top of it while they fade */}
          <div className="relative" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            {projectsData.map((project, i) => {
              const active = i === index;
              const before = i < index;
              return (
                <article
                  key={project.id}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${total}: ${project.title}`}
                  aria-hidden={!active}
                  inert={!active}
                  className={cn(
                    "grid gap-10 transition-[opacity,transform,visibility] duration-300 ease-crisp lg:grid-cols-12 lg:gap-14",
                    active
                      ? "is-active visible relative translate-x-0 opacity-100"
                      : cn("invisible absolute inset-x-0 top-0 opacity-0", before ? "-translate-x-8" : "translate-x-8")
                  )}
                >
                  {/* Poster */}
                  <div className="lg:col-span-5">
                    <div
                      className={cn(
                        "mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-[calc(var(--radius)+4px)] sm:max-w-[440px] shadow-lift transition-transform duration-300 ease-crisp lg:aspect-auto lg:h-full lg:max-w-none",
                        active ? "scale-100" : "scale-[0.96]"
                      )}
                    >
                      <ProjectPoster id={project.id} active={active} />
                    </div>
                  </div>

                  {/* Story */}
                  <div className="min-w-0 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.875rem]">
                      <span className="inline-flex h-7 items-center rounded-full border border-border px-3 text-foreground">
                        {project.type}
                      </span>
                      <span
                        className={cn(
                          "inline-flex h-7 items-center rounded-full px-3",
                          project.status === "In Progress"
                            ? "bg-primary/10 text-primary"
                            : "bg-success/10 text-success"
                        )}
                      >
                        {project.status}
                      </span>
                      <span className="figure text-muted-foreground">{project.period}</span>
                    </div>

                    <h3 className="display-lg mt-6 text-foreground">{project.title}</h3>
                    <p className="mt-3 text-[0.9375rem] text-muted-foreground">{project.category}</p>

                    <p className="mt-6 max-w-prose text-[1.0625rem] leading-[1.75] text-foreground/80">
                      {project.description}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-2.5">
                      {linkLabels.map(({ key, label }, li) => {
                        const href = project.links[key];
                        if (!href) return null;
                        const first = linkLabels.findIndex(({ key: k }) => project.links[k]) === li;
                        return (
                          <a
                            key={key}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={first ? "btn-primary" : "btn-secondary"}
                          >
                            {key === "github" && <Github strokeWidth={1.6} aria-hidden="true" />}
                            {label}
                            {key !== "github" && <ArrowUpRight strokeWidth={1.6} aria-hidden="true" />}
                          </a>
                        );
                      })}
                    </div>

                    <h4 className="label mt-10">Key Achievements</h4>
                    <ul className="mt-3 divide-y divide-border border-y border-border">
                      {project.achievements.map((achievement, idx) => {
                        const { medal, rest } = splitMedal(achievement);
                        return (
                          <li
                            key={idx}
                            className="grid grid-cols-[20px_minmax(0,1fr)] gap-3 py-3 text-[0.9375rem] leading-relaxed text-foreground/75"
                          >
                            {medal ? (
                              <Medal className="mt-[0.2em] h-4 w-4 text-primary" strokeWidth={1.6} aria-hidden="true" />
                            ) : (
                              <span aria-hidden="true" className="mt-[0.62em] ml-1 h-1.5 w-1.5 rounded-full bg-foreground/45" />
                            )}
                            <span className={medal ? "font-medium text-foreground" : undefined}>
                              {withFigures(rest)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <h4 className="label mt-9">Technologies</h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <li key={tech}>
                          <TechChip name={tech} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

        </div>

        <div className="mt-14 flex justify-center">
          <a
            href="https://github.com/1-ARIjitS?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <Github strokeWidth={1.6} aria-hidden="true" />
            <span>View More Projects on GitHub</span>
          </a>
        </div>
      </div>
    </section>
  );
}
